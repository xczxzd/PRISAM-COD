/**
 * PRISMA IA - Main Application Controller
 * ========================================
 * Orquestra todos os serviços e gerencia o fluxo principal
 */

class PrismaIAApp {
    constructor() {
        this.isRunning = false;
        this.currentAnalysis = null;
        
        // Referências aos serviços
        this.screenCapture = window.screenCaptureService;
        this.gemini = window.geminiService;
        this.timer = window.timerService;
        this.voice = window.voiceService;
        this.history = window.signalHistoryService;
        
        // Inicializa
        this.init();
    }

    /**
     * Inicializa a aplicação
     */
    init() {
        console.log('🚀 Inicializando PRISMA IA...');
        
        // Carrega configurações
        ConfigManager.loadSettings();
        
        // Configura event listeners
        this.setupEventListeners();
        
        // Configura callbacks dos serviços
        this.setupServiceCallbacks();
        
        // Atualiza UI inicial
        this.updateUIState();
        
        // Atualiza histórico
        this.history.updateUI();
        
        console.log('✅ PRISMA IA inicializado com sucesso');
        
        // Verifica se tem API Key configurada
        this.checkApiKeyStatus();
    }

    /**
     * Configura os event listeners da UI
     */
    setupEventListeners() {
        // Botão Iniciar
        document.getElementById('startBtn').addEventListener('click', () => {
            this.start();
        });

        // Botão Parar
        document.getElementById('stopBtn').addEventListener('click', () => {
            this.stop();
        });

        // Botão Configurações
        document.getElementById('settingsBtn').addEventListener('click', () => {
            this.openSettings();
        });

        // Modal de configurações
        document.getElementById('closeSettings').addEventListener('click', () => {
            this.closeSettings();
        });

        document.getElementById('cancelSettings').addEventListener('click', () => {
            this.closeSettings();
        });

        document.getElementById('saveSettings').addEventListener('click', () => {
            this.saveSettings();
        });

        // Controle de voz
        document.getElementById('voiceEnabled').addEventListener('change', (e) => {
            this.voice.setEnabled(e.target.checked);
        });

        document.getElementById('volumeControl').addEventListener('input', (e) => {
            const volume = e.target.value / 100;
            this.voice.setVolume(volume);
            document.getElementById('volumeValue').textContent = `${e.target.value}%`;
        });

        // Atualização de temperatura
        document.getElementById('temperature').addEventListener('input', (e) => {
            document.getElementById('tempValue').textContent = e.target.value;
        });

        // Atualização de confiança mínima
        document.getElementById('minConfidence').addEventListener('input', (e) => {
            document.getElementById('minConfValue').textContent = `${e.target.value}%`;
        });

        // Fechar modal ao clicar fora
        document.getElementById('settingsModal').addEventListener('click', (e) => {
            if (e.target.id === 'settingsModal') {
                this.closeSettings();
            }
        });

        console.log('✅ Event listeners configurados');
    }

    /**
     * Configura callbacks dos serviços
     */
    setupServiceCallbacks() {
        // Callback do timer para disparar scan
        this.timer.setScanTriggerCallback((scanEvent) => {
            console.log('🎯 Trigger de scan recebido');
            this.performScan();
        });

        // Callback para pré-scan (opcional)
        this.timer.setPreScanCallback((second) => {
            console.log(`🔍 Pré-scan no segundo ${second}`);
            // Pode ser usado para preparar a captura ou alertar o usuário
        });

        console.log('✅ Callbacks dos serviços configurados');
    }

    /**
     * Inicia o sistema PRISMA IA
     */
    async start() {
        if (this.isRunning) {
            console.warn('⚠️ Sistema já está rodando');
            return;
        }

        console.log('🚀 Iniciando PRISMA IA...');

        // Valida configuração
        const validation = ConfigManager.validate();
        if (!validation.valid) {
            alert('⚠️ Configuração incompleta:\n' + validation.errors.join('\n'));
            this.openSettings();
            return;
        }

        try {
            // 1. Inicia captura de tela
            const captureResult = await this.screenCapture.startCapture();
            
            if (!captureResult.success) {
                alert('❌ ' + captureResult.error);
                return;
            }

            // 2. Inicia o timer
            this.timer.start();

            // 3. Atualiza estado
            this.isRunning = true;
            this.updateUIState();

            // 4. Anuncia por voz
            this.voice.announceStatus('started');

            console.log('✅ PRISMA IA iniciado com sucesso');

        } catch (error) {
            console.error('❌ Erro ao iniciar:', error);
            alert('❌ Erro ao iniciar: ' + error.message);
            this.stop();
        }
    }

    /**
     * Para o sistema PRISMA IA
     */
    stop() {
        if (!this.isRunning) {
            return;
        }

        console.log('🛑 Parando PRISMA IA...');

        // Para todos os serviços
        this.screenCapture.stopCapture();
        this.timer.stop();
        
        // Atualiza estado
        this.isRunning = false;
        this.updateUIState();

        // Anuncia por voz
        this.voice.announceStatus('stopped');

        console.log('✅ PRISMA IA parado');
    }

    /**
     * Realiza um scan e análise
     */
    async performScan() {
        if (!this.isRunning) {
            console.warn('⚠️ Sistema não está rodando');
            return;
        }

        console.log('📸 Iniciando scan...');

        try {
            // 1. Captura o frame
            const imageData = this.screenCapture.captureFrame();
            
            if (!imageData) {
                console.error('❌ Falha ao capturar frame');
                return;
            }

            // 2. Anuncia que está analisando
            this.voice.announceStatus('scanning');

            // 3. Envia para análise do Gemini
            const analysis = await this.gemini.analyzeChart(imageData);

            if (!analysis) {
                console.error('❌ Falha na análise');
                return;
            }

            // 4. Processa o resultado
            this.processAnalysis(analysis);

        } catch (error) {
            console.error('❌ Erro no scan:', error);
            
            // Notifica o erro
            this.showError(error.message);
            
            // Se for erro de API Key, para o sistema
            if (error.message.includes('API Key')) {
                this.stop();
                this.openSettings();
            }
        }
    }

    /**
     * Processa o resultado da análise
     */
    processAnalysis(analysis) {
        console.log('📊 Processando análise:', analysis);

        this.currentAnalysis = analysis;

        // Verifica confiança mínima
        if (analysis.confidence < CONFIG.strategy.minConfidence) {
            console.log(`⚠️ Confiança ${analysis.confidence}% abaixo do mínimo ${CONFIG.strategy.minConfidence}%`);
            analysis.signal = 'NEUTRAL';
        }

        // Atualiza UI com o sinal
        this.displaySignal(analysis);

        // Adiciona ao histórico
        this.history.addSignal(analysis);

        // Anuncia por voz
        this.voice.announceSignal(
            analysis.signal, 
            analysis.confidence, 
            analysis.asset
        );

        console.log('✅ Análise processada com sucesso');
    }

    /**
     * Exibe o sinal na UI
     */
    displaySignal(analysis) {
        const signalBox = document.getElementById('signalBox');
        const signalContent = document.getElementById('signalContent');
        const signalTime = document.getElementById('signalTime');

        // Remove classes antigas
        signalBox.classList.remove('buy-signal', 'sell-signal');

        // Adiciona classe do novo sinal
        if (analysis.signal === 'BUY') {
            signalBox.classList.add('buy-signal');
        } else if (analysis.signal === 'SELL') {
            signalBox.classList.add('sell-signal');
        }

        // Atualiza horário
        signalTime.textContent = new Date().toLocaleTimeString('pt-BR');

        // Renderiza o conteúdo do sinal
        if (analysis.signal === 'NEUTRAL') {
            signalContent.innerHTML = `
                <div class="no-signal">
                    <i class="fas fa-chart-line"></i>
                    <p>Sinal neutro - Aguardar melhor oportunidade</p>
                    <small>Confiança: ${analysis.confidence}% (mínimo: ${CONFIG.strategy.minConfidence}%)</small>
                </div>
            `;
        } else {
            signalContent.innerHTML = `
                <div class="signal-display">
                    <div class="signal-action ${analysis.signal.toLowerCase()}">
                        <div class="action-type">${analysis.signal}</div>
                        <div class="asset-name">${analysis.asset}</div>
                    </div>
                    <div class="signal-confidence">
                        <div class="confidence-value">${analysis.confidence}%</div>
                        <div class="confidence-label">Confiança</div>
                    </div>
                </div>
            `;
        }

        // Atualiza detalhes da análise
        document.getElementById('pattern').textContent = analysis.pattern;
        document.getElementById('trend').textContent = analysis.trend || '--';
        document.getElementById('zone').textContent = analysis.zone || '--';
        document.getElementById('analysisText').textContent = analysis.analysis;

        // Atualiza barra de confiança
        const confidenceFill = document.getElementById('confidenceFill');
        const confidenceSpan = document.getElementById('confidence');
        confidenceFill.style.width = `${analysis.confidence}%`;
        confidenceSpan.textContent = `${analysis.confidence}%`;
    }

    /**
     * Exibe erro na UI
     */
    showError(message) {
        const signalContent = document.getElementById('signalContent');
        signalContent.innerHTML = `
            <div class="no-signal" style="color: var(--danger-color);">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Erro na análise</p>
                <small>${message}</small>
            </div>
        `;
    }

    /**
     * Atualiza estado da UI
     */
    updateUIState() {
        const statusBadge = document.getElementById('statusBadge');
        const startBtn = document.getElementById('startBtn');
        const stopBtn = document.getElementById('stopBtn');
        const aiIndicator = document.getElementById('aiIndicator');

        if (this.isRunning) {
            statusBadge.textContent = 'Online';
            statusBadge.classList.add('online');
            startBtn.style.display = 'none';
            stopBtn.style.display = 'flex';
            aiIndicator.classList.add('active');
        } else {
            statusBadge.textContent = 'Offline';
            statusBadge.classList.remove('online');
            startBtn.style.display = 'flex';
            stopBtn.style.display = 'none';
            aiIndicator.classList.remove('active');
        }
    }

    /**
     * Abre modal de configurações
     */
    openSettings() {
        const modal = document.getElementById('settingsModal');
        
        // Carrega valores atuais
        document.getElementById('apiKey').value = CONFIG.gemini.apiKey || '';
        document.getElementById('temperature').value = CONFIG.gemini.temperature;
        document.getElementById('tempValue').textContent = CONFIG.gemini.temperature;
        
        const resolution = `${CONFIG.capture.resolution.width}x${CONFIG.capture.resolution.height}`;
        document.getElementById('captureResolution').value = resolution;
        
        document.getElementById('scanTiming').value = CONFIG.timer.scanTriggerSecond;
        document.getElementById('rejectionPattern').checked = CONFIG.strategy.patterns.rejection;
        document.getElementById('flowPattern').checked = CONFIG.strategy.patterns.flow;
        document.getElementById('minConfidence').value = CONFIG.strategy.minConfidence;
        document.getElementById('minConfValue').textContent = `${CONFIG.strategy.minConfidence}%`;
        
        modal.classList.add('active');
    }

    /**
     * Fecha modal de configurações
     */
    closeSettings() {
        const modal = document.getElementById('settingsModal');
        modal.classList.remove('active');
    }

    /**
     * Salva configurações
     */
    saveSettings() {
        // API Key
        const apiKey = document.getElementById('apiKey').value.trim();
        if (apiKey) {
            ConfigManager.saveApiKey(apiKey);
            this.gemini.setApiKey(apiKey);
        }

        // Temperatura
        const temperature = parseFloat(document.getElementById('temperature').value);
        CONFIG.gemini.temperature = temperature;
        this.gemini.setTemperature(temperature);

        // Resolução
        const resolution = document.getElementById('captureResolution').value.split('x');
        CONFIG.capture.resolution.width = parseInt(resolution[0]);
        CONFIG.capture.resolution.height = parseInt(resolution[1]);

        // Timing do scan
        const scanTiming = parseInt(document.getElementById('scanTiming').value);
        CONFIG.timer.scanTriggerSecond = scanTiming;

        // Padrões
        CONFIG.strategy.patterns.rejection = document.getElementById('rejectionPattern').checked;
        CONFIG.strategy.patterns.flow = document.getElementById('flowPattern').checked;

        // Confiança mínima
        CONFIG.strategy.minConfidence = parseInt(document.getElementById('minConfidence').value);

        // Salva tudo
        ConfigManager.saveSettings();

        console.log('✅ Configurações salvas');
        alert('✅ Configurações salvas com sucesso!');

        this.closeSettings();
    }

    /**
     * Verifica status da API Key
     */
    checkApiKeyStatus() {
        if (!this.gemini.validateApiKey()) {
            console.warn('⚠️ API Key não configurada');
            
            // Mostra aviso após 2 segundos
            setTimeout(() => {
                if (confirm('⚠️ API Key do Gemini não configurada.\n\nDeseja configurar agora?')) {
                    this.openSettings();
                }
            }, 2000);
        } else {
            console.log('✅ API Key configurada');
        }
    }

    /**
     * Força um scan manual (para testes)
     */
    forceScan() {
        if (!this.isRunning) {
            alert('⚠️ Inicie o sistema primeiro');
            return;
        }

        console.log('⚡ Forçando scan manual...');
        this.performScan();
    }
}

// Inicializa a aplicação quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎯 DOM carregado, inicializando aplicação...');
    window.prismaIA = new PrismaIAApp();
    
    // Disponibiliza globalmente para debug
    window.forceScan = () => window.prismaIA.forceScan();
    
    console.log('✨ PRISMA IA pronto para uso!');
    console.log('💡 Dica: Para forçar um scan manual, digite forceScan() no console');
});
