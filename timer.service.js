/**
 * PRISMA IA - Timer Service
 * ==========================
 * Motor de sincronização para análise no segundo 57 da vela M1
 */

class TimerService {
    constructor() {
        this.isRunning = false;
        this.intervalId = null;
        this.currentSecond = 0;
        this.candleInterval = CONFIG.timer.candleInterval; // 60 segundos
        this.scanTriggerSecond = CONFIG.timer.scanTriggerSecond; // 57 segundos
        this.preScanSeconds = CONFIG.timer.preScanSeconds; // [30]
        this.onScanTrigger = null;
        this.onPreScanTrigger = null;
        this.onTick = null;
        this.scanHistory = [];
    }

    /**
     * Inicia o timer sincronizado com velas M1
     */
    start() {
        if (this.isRunning) {
            console.warn('⚠️ Timer já está rodando');
            return;
        }

        console.log('⏱️ Iniciando Timer Service...');
        console.log(`🎯 Scan trigger: Segundo ${this.scanTriggerSecond}`);
        console.log(`🔍 Pre-scan: Segundo ${this.preScanSeconds.join(', ')}`);

        this.isRunning = true;

        // Sincroniza com o relógio real para pegar o início da vela M1
        this.syncWithClock();

        // Atualiza a cada segundo
        this.intervalId = setInterval(() => {
            this.tick();
        }, 1000);

        console.log('✅ Timer Service iniciado');
    }

    /**
     * Para o timer
     */
    stop() {
        if (!this.isRunning) {
            return;
        }

        console.log('🛑 Parando Timer Service...');

        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }

        this.isRunning = false;
        this.currentSecond = 0;

        console.log('✅ Timer Service parado');
    }

    /**
     * Sincroniza o timer com o relógio do sistema
     * Garante que o segundo 0 do timer coincida com o segundo 0 da vela M1
     */
    syncWithClock() {
        const now = new Date();
        const seconds = now.getSeconds();
        
        // Calcula em qual segundo da vela M1 estamos
        this.currentSecond = seconds % this.candleInterval;

        console.log(`🔄 Timer sincronizado: Segundo ${this.currentSecond} da vela M1`);
    }

    /**
     * Tick do timer (chamado a cada segundo)
     */
    tick() {
        // Sincroniza novamente para garantir precisão
        this.syncWithClock();

        // Atualiza o display do timer
        this.updateDisplay();

        // Chama o callback de tick se existir
        if (this.onTick) {
            this.onTick(this.currentSecond, this.getRemainingSeconds());
        }

        // Verifica se é momento de pré-scan
        if (this.preScanSeconds.includes(this.currentSecond)) {
            console.log(`🔍 Pre-scan trigger no segundo ${this.currentSecond}`);
            if (this.onPreScanTrigger) {
                this.onPreScanTrigger(this.currentSecond);
            }
        }

        // Verifica se é momento do scan principal
        if (this.currentSecond === this.scanTriggerSecond) {
            console.log(`🎯 SCAN TRIGGER no segundo ${this.currentSecond}`);
            this.triggerScan();
        }

        // Reseta no início de nova vela
        if (this.currentSecond === 0) {
            console.log('🕐 Nova vela M1 iniciada');
        }
    }

    /**
     * Dispara o evento de scan
     */
    triggerScan() {
        const scanTime = new Date();
        
        const scanEvent = {
            timestamp: scanTime.toISOString(),
            second: this.currentSecond,
            candleClose: this.getRemainingSeconds()
        };

        // Adiciona ao histórico
        this.scanHistory.push(scanEvent);
        
        // Mantém apenas os últimos 50 scans
        if (this.scanHistory.length > 50) {
            this.scanHistory.shift();
        }

        // Chama o callback se existir
        if (this.onScanTrigger) {
            this.onScanTrigger(scanEvent);
        }
    }

    /**
     * Atualiza o display do timer na UI
     */
    updateDisplay() {
        const remaining = this.getRemainingSeconds();
        const minutes = Math.floor(remaining / 60);
        const seconds = remaining % 60;
        
        const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        const timerElement = document.getElementById('candleTimer');
        if (timerElement) {
            timerElement.textContent = display;
            
            // Adiciona efeito visual quando próximo do scan
            if (remaining <= 5) {
                timerElement.style.color = 'var(--danger-color)';
                timerElement.style.fontWeight = '800';
            } else if (remaining <= 10) {
                timerElement.style.color = 'var(--warning-color)';
                timerElement.style.fontWeight = '700';
            } else {
                timerElement.style.color = 'var(--warning-color)';
                timerElement.style.fontWeight = '700';
            }
        }
    }

    /**
     * Calcula quantos segundos faltam até o próximo scan
     */
    getRemainingSeconds() {
        return this.candleInterval - this.currentSecond;
    }

    /**
     * Retorna o segundo atual da vela
     */
    getCurrentSecond() {
        return this.currentSecond;
    }

    /**
     * Verifica se é momento de scan
     */
    isScanMoment() {
        return this.currentSecond === this.scanTriggerSecond;
    }

    /**
     * Verifica se é momento de pré-scan
     */
    isPreScanMoment() {
        return this.preScanSeconds.includes(this.currentSecond);
    }

    /**
     * Registra callback para o trigger de scan
     */
    setScanTriggerCallback(callback) {
        this.onScanTrigger = callback;
        console.log('✅ Callback de scan registrado');
    }

    /**
     * Registra callback para o pré-scan
     */
    setPreScanCallback(callback) {
        this.onPreScanTrigger = callback;
        console.log('✅ Callback de pré-scan registrado');
    }

    /**
     * Registra callback para cada tick
     */
    setTickCallback(callback) {
        this.onTick = callback;
    }

    /**
     * Atualiza o momento do scan trigger
     */
    setScanTriggerSecond(second) {
        if (second < 1 || second >= this.candleInterval) {
            console.error('❌ Segundo inválido para scan trigger:', second);
            return false;
        }

        this.scanTriggerSecond = second;
        CONFIG.timer.scanTriggerSecond = second;
        console.log(`✅ Scan trigger atualizado para segundo ${second}`);
        return true;
    }

    /**
     * Obtém histórico de scans
     */
    getScanHistory() {
        return this.scanHistory;
    }

    /**
     * Obtém estatísticas do timer
     */
    getStats() {
        return {
            isRunning: this.isRunning,
            currentSecond: this.currentSecond,
            remainingSeconds: this.getRemainingSeconds(),
            scanTriggerSecond: this.scanTriggerSecond,
            totalScans: this.scanHistory.length,
            lastScan: this.scanHistory.length > 0 
                ? this.scanHistory[this.scanHistory.length - 1] 
                : null
        };
    }

    /**
     * Força um scan imediato (para testes)
     */
    forceScan() {
        console.log('⚡ Forçando scan imediato...');
        this.triggerScan();
    }

    /**
     * Reseta o histórico de scans
     */
    resetHistory() {
        this.scanHistory = [];
        console.log('🗑️ Histórico de scans resetado');
    }

    /**
     * Retorna informações formatadas do timer
     */
    getFormattedTime() {
        const remaining = this.getRemainingSeconds();
        const minutes = Math.floor(remaining / 60);
        const seconds = remaining % 60;
        
        return {
            minutes,
            seconds,
            display: `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`,
            percentage: (this.currentSecond / this.candleInterval) * 100
        };
    }
}

// Cria instância global do serviço
window.timerService = new TimerService();

console.log('✅ Timer Service inicializado');
