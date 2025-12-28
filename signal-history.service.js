/**
 * PRISMA IA - Signal History Service
 * ===================================
 * Gerencia o histórico de sinais e estatísticas
 */

class SignalHistoryService {
    constructor() {
        this.signals = [];
        this.maxSignals = CONFIG.ui.maxHistoryItems || 50;
        this.loadFromStorage();
    }

    /**
     * Adiciona um novo sinal ao histórico
     */
    addSignal(analysis) {
        const signal = {
            id: this.generateId(),
            timestamp: new Date().toISOString(),
            signal: analysis.signal,
            asset: analysis.asset || 'DESCONHECIDO',
            confidence: analysis.confidence,
            pattern: analysis.pattern,
            trend: analysis.trend || 'SIDEWAYS',
            zone: analysis.zone || 'NEUTRAL',
            analysis: analysis.analysis,
            entry: analysis.entry || null,
            stopLoss: analysis.stopLoss || null,
            takeProfit: analysis.takeProfit || null,
            metadata: analysis.metadata || {}
        };

        // Adiciona ao início do array
        this.signals.unshift(signal);

        // Mantém apenas os últimos N sinais
        if (this.signals.length > this.maxSignals) {
            this.signals.pop();
        }

        // Salva no localStorage
        this.saveToStorage();

        // Atualiza a UI
        this.updateUI();

        console.log('📝 Sinal adicionado ao histórico:', signal.id);

        return signal;
    }

    /**
     * Obtém todos os sinais
     */
    getAll() {
        return this.signals;
    }

    /**
     * Obtém um sinal por ID
     */
    getById(id) {
        return this.signals.find(signal => signal.id === id);
    }

    /**
     * Filtra sinais por tipo
     */
    filterByType(type) {
        return this.signals.filter(signal => signal.signal === type);
    }

    /**
     * Filtra sinais por asset
     */
    filterByAsset(asset) {
        return this.signals.filter(signal => 
            signal.asset.toLowerCase().includes(asset.toLowerCase())
        );
    }

    /**
     * Obtém estatísticas gerais
     */
    getStatistics() {
        const total = this.signals.length;
        const buy = this.signals.filter(s => s.signal === 'BUY').length;
        const sell = this.signals.filter(s => s.signal === 'SELL').length;
        const neutral = this.signals.filter(s => s.signal === 'NEUTRAL').length;

        const avgConfidence = total > 0
            ? Math.round(this.signals.reduce((sum, s) => sum + s.confidence, 0) / total)
            : 0;

        const highConfidence = this.signals.filter(s => s.confidence >= 80).length;
        const mediumConfidence = this.signals.filter(s => s.confidence >= 60 && s.confidence < 80).length;
        const lowConfidence = this.signals.filter(s => s.confidence < 60).length;

        return {
            total,
            buy,
            sell,
            neutral,
            avgConfidence,
            highConfidence,
            mediumConfidence,
            lowConfidence,
            buyPercentage: total > 0 ? Math.round((buy / total) * 100) : 0,
            sellPercentage: total > 0 ? Math.round((sell / total) * 100) : 0
        };
    }

    /**
     * Limpa o histórico
     */
    clear() {
        this.signals = [];
        this.saveToStorage();
        this.updateUI();
        console.log('🗑️ Histórico de sinais limpo');
    }

    /**
     * Remove um sinal específico
     */
    removeSignal(id) {
        const index = this.signals.findIndex(signal => signal.id === id);
        if (index !== -1) {
            this.signals.splice(index, 1);
            this.saveToStorage();
            this.updateUI();
            console.log('🗑️ Sinal removido:', id);
            return true;
        }
        return false;
    }

    /**
     * Exporta o histórico como JSON
     */
    exportToJSON() {
        const data = {
            exportDate: new Date().toISOString(),
            totalSignals: this.signals.length,
            statistics: this.getStatistics(),
            signals: this.signals
        };

        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `prisma-ia-historico-${Date.now()}.json`;
        link.click();

        console.log('💾 Histórico exportado');
    }

    /**
     * Exporta o histórico como CSV
     */
    exportToCSV() {
        const headers = ['Data/Hora', 'Sinal', 'Ativo', 'Confiança', 'Padrão', 'Tendência', 'Zona', 'Análise'];
        const rows = this.signals.map(signal => [
            new Date(signal.timestamp).toLocaleString('pt-BR'),
            signal.signal,
            signal.asset,
            `${signal.confidence}%`,
            signal.pattern,
            signal.trend,
            signal.zone,
            `"${signal.analysis.replace(/"/g, '""')}"`
        ]);

        const csv = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `prisma-ia-historico-${Date.now()}.csv`;
        link.click();

        console.log('💾 Histórico exportado como CSV');
    }

    /**
     * Atualiza a interface com o histórico
     */
    updateUI() {
        const historyList = document.getElementById('historyList');
        if (!historyList) return;

        // Atualiza estatísticas
        const stats = this.getStatistics();
        document.getElementById('totalSignals').textContent = stats.total;
        document.getElementById('buySignals').textContent = stats.buy;
        document.getElementById('sellSignals').textContent = stats.sell;
        document.getElementById('neutralSignals').textContent = stats.neutral;

        // Se não houver sinais, mostra mensagem
        if (this.signals.length === 0) {
            historyList.innerHTML = `
                <div class="no-history">
                    <i class="fas fa-inbox"></i>
                    <p>Nenhum sinal registrado ainda</p>
                </div>
            `;
            return;
        }

        // Renderiza a lista de sinais
        historyList.innerHTML = this.signals.map(signal => this.renderSignalItem(signal)).join('');
    }

    /**
     * Renderiza um item do histórico
     */
    renderSignalItem(signal) {
        const signalClass = signal.signal.toLowerCase();
        const icon = signal.signal === 'BUY' ? 'fa-arrow-up' : 
                     signal.signal === 'SELL' ? 'fa-arrow-down' : 
                     'fa-minus';
        
        const time = new Date(signal.timestamp).toLocaleTimeString('pt-BR');
        const date = new Date(signal.timestamp).toLocaleDateString('pt-BR');

        return `
            <div class="history-item ${signalClass}" data-signal-id="${signal.id}">
                <div class="history-icon">
                    <i class="fas ${icon}"></i>
                </div>
                <div class="history-info">
                    <h4>${signal.signal} - ${signal.asset}</h4>
                    <p>${signal.pattern} | ${signal.trend}</p>
                </div>
                <div class="history-confidence">
                    <div class="confidence-percent">${signal.confidence}%</div>
                    <div class="confidence-text">Confiança</div>
                </div>
                <div class="history-time">
                    <div>${time}</div>
                    <small>${date}</small>
                </div>
            </div>
        `;
    }

    /**
     * Salva no localStorage
     */
    saveToStorage() {
        try {
            localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(this.signals));
        } catch (error) {
            console.error('❌ Erro ao salvar histórico:', error);
        }
    }

    /**
     * Carrega do localStorage
     */
    loadFromStorage() {
        try {
            const saved = localStorage.getItem(STORAGE_KEYS.HISTORY);
            if (saved) {
                this.signals = JSON.parse(saved);
                console.log(`📚 ${this.signals.length} sinais carregados do histórico`);
            }
        } catch (error) {
            console.error('❌ Erro ao carregar histórico:', error);
            this.signals = [];
        }
    }

    /**
     * Gera um ID único para o sinal
     */
    generateId() {
        return `signal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Obtém o último sinal
     */
    getLastSignal() {
        return this.signals.length > 0 ? this.signals[0] : null;
    }

    /**
     * Obtém sinais das últimas N horas
     */
    getRecentSignals(hours = 24) {
        const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
        return this.signals.filter(signal => 
            new Date(signal.timestamp) >= cutoff
        );
    }

    /**
     * Calcula taxa de acerto (se houver dados de resultado)
     */
    calculateWinRate() {
        const signalsWithResult = this.signals.filter(s => s.result !== undefined);
        if (signalsWithResult.length === 0) return null;

        const wins = signalsWithResult.filter(s => s.result === 'WIN').length;
        return Math.round((wins / signalsWithResult.length) * 100);
    }

    /**
     * Marca um sinal como vencedor ou perdedor (para análise futura)
     */
    markSignalResult(id, result) {
        const signal = this.getById(id);
        if (signal) {
            signal.result = result; // 'WIN' ou 'LOSS'
            signal.resultTimestamp = new Date().toISOString();
            this.saveToStorage();
            console.log(`✅ Sinal ${id} marcado como ${result}`);
        }
    }
}

// Cria instância global do serviço
window.signalHistoryService = new SignalHistoryService();

console.log('✅ Signal History Service inicializado');
