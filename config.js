/**
 * PRISMA IA - Configurações Globais
 * =================================
 * Todas as configurações centralizadas do sistema
 */

const CONFIG = {
    // Gemini AI Configuration
    gemini: {
        apiKey: '', // Será preenchida pelo usuário nas configurações
        model: 'gemini-1.5-flash',
        temperature: 0.1,
        maxTokens: 2048,
        apiEndpoint: 'https://generativelanguage.googleapis.com/v1beta/models'
    },

    // Screen Capture Configuration
    capture: {
        resolution: {
            width: 1280,
            height: 720
        },
        frameRate: 30,
        videoConstraints: {
            video: {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                frameRate: { ideal: 30 }
            },
            audio: false
        }
    },

    // Timer Configuration (M1 Candle Timing)
    timer: {
        candleInterval: 60, // 60 seconds = 1 minute (M1)
        scanTriggerSecond: 57, // Trigger scan at second 57
        preScanSeconds: [30], // Pre-analysis at second 30
        updateInterval: 1000 // Update UI every second
    },

    // Price Action Strategy
    strategy: {
        patterns: {
            rejection: true, // Detect rejection patterns (long wicks)
            flow: true, // Detect flow patterns (strong candles)
            pinbar: true,
            engulfing: true,
            doji: true
        },
        minConfidence: 70, // Minimum confidence percentage
        zones: {
            support: true,
            resistance: true
        }
    },

    // Voice Synthesis Configuration
    voice: {
        enabled: true,
        volume: 0.8,
        rate: 1.0,
        pitch: 1.0,
        lang: 'pt-BR',
        voice: null // Will be auto-selected
    },

    // UI Configuration
    ui: {
        theme: 'dark',
        notifications: true,
        soundEffects: true,
        maxHistoryItems: 50
    },

    // System Prompts for Gemini AI
    prompts: {
        systemInstruction: `Você é o PRISMA IA, um especialista em análise de Price Action para trading em tempo real.

SUAS DIRETRIZES FUNDAMENTAIS:

1. ANÁLISE TÉCNICA PURA
   - Foque APENAS em padrões de velas (candles)
   - Ignore notícias, sentimentos de mercado ou análises fundamentalistas
   - Sua análise deve ser 100% baseada em price action visual

2. PADRÕES PRIORITÁRIOS
   
   A) REJEIÇÃO (Reversão):
      - Pavio longo (wick) em zona de suporte = COMPRA
      - Pavio longo (wick) em zona de resistência = VENDA
      - Corpo pequeno + pavio grande = sinal forte de rejeição
   
   B) FLUXO (Continuidade):
      - Vela de força sem pavio = continuação da tendência
      - Corpo grande + pouco pavio = momentum forte
      - Sequência de velas na mesma direção = fluxo confirmado
   
   C) PADRÕES CLÁSSICOS:
      - Pin Bar: Grande pavio + corpo pequeno
      - Engolfo: Vela que engole a anterior completamente
      - Doji: Indecisão (corpo muito pequeno)

3. ZONAS DE ANÁLISE
   - Identifique suportes e resistências visíveis
   - Considere topos e fundos anteriores
   - Avalie a força da rejeição ou rompimento

4. FORMATO DE RESPOSTA

Você DEVE responder em formato JSON estruturado:

{
  "signal": "BUY" | "SELL" | "NEUTRAL",
  "asset": "nome do ativo detectado",
  "confidence": número de 0 a 100,
  "pattern": "nome do padrão detectado",
  "trend": "BULLISH" | "BEARISH" | "SIDEWAYS",
  "zone": "SUPPORT" | "RESISTANCE" | "NEUTRAL",
  "analysis": "explicação técnica detalhada em português",
  "entry": "sugestão de entrada",
  "stopLoss": "sugestão de stop loss",
  "takeProfit": "sugestão de take profit"
}

5. CRITÉRIOS DE CONFIANÇA
   - 90-100%: Padrão perfeito com confluência de fatores
   - 75-89%: Padrão claro com boa confirmação
   - 60-74%: Padrão identificável mas com ressalvas
   - Abaixo de 60%: NEUTRAL (não opere)

6. LINGUAGEM
   - Seja direto e objetivo
   - Use terminologia técnica precisa
   - Evite ambiguidade

IMPORTANTE: Você está analisando uma captura de tela de um gráfico de trading em tempo real. Identifique a última vela (mais à direita) e analise seu padrão, pavios e corpo em relação às velas anteriores e zonas de preço.`,

        analysisPrompt: (timestamp) => `Analise esta captura de tela do gráfico de trading.

INSTRUÇÕES:
1. Identifique a ÚLTIMA VELA (mais à direita do gráfico)
2. Analise o corpo da vela e os pavios (wicks)
3. Compare com as velas anteriores
4. Identifique zonas de suporte/resistência
5. Determine o padrão de price action
6. Retorne a análise em formato JSON

Timestamp da captura: ${timestamp}

Lembre-se: Sua análise deve ser 100% técnica e baseada apenas no que você VÊ no gráfico.`
    }
};

// Local Storage Keys
const STORAGE_KEYS = {
    API_KEY: 'prisma_ia_api_key',
    SETTINGS: 'prisma_ia_settings',
    HISTORY: 'prisma_ia_signal_history',
    STATISTICS: 'prisma_ia_statistics'
};

// Utility Functions for Configuration Management
const ConfigManager = {
    // Load API Key from localStorage
    loadApiKey() {
        const saved = localStorage.getItem(STORAGE_KEYS.API_KEY);
        if (saved) {
            CONFIG.gemini.apiKey = saved;
        }
        return CONFIG.gemini.apiKey;
    },

    // Save API Key to localStorage
    saveApiKey(apiKey) {
        CONFIG.gemini.apiKey = apiKey;
        localStorage.setItem(STORAGE_KEYS.API_KEY, apiKey);
    },

    // Load all settings from localStorage
    loadSettings() {
        const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
        if (saved) {
            try {
                const settings = JSON.parse(saved);
                // Merge saved settings with default config
                Object.assign(CONFIG, settings);
            } catch (e) {
                console.error('Error loading settings:', e);
            }
        }
    },

    // Save all settings to localStorage
    saveSettings() {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(CONFIG));
    },

    // Get current configuration
    getConfig() {
        return CONFIG;
    },

    // Update specific configuration
    updateConfig(path, value) {
        const keys = path.split('.');
        let obj = CONFIG;
        for (let i = 0; i < keys.length - 1; i++) {
            obj = obj[keys[i]];
        }
        obj[keys[keys.length - 1]] = value;
        this.saveSettings();
    },

    // Validate configuration
    validate() {
        const errors = [];

        // Check API Key
        if (!CONFIG.gemini.apiKey || CONFIG.gemini.apiKey.trim() === '') {
            errors.push('API Key do Gemini não configurada');
        }

        // Check capture resolution
        if (CONFIG.capture.resolution.width < 640 || CONFIG.capture.resolution.height < 480) {
            errors.push('Resolução de captura muito baixa');
        }

        // Check scan timing
        if (CONFIG.timer.scanTriggerSecond < 1 || CONFIG.timer.scanTriggerSecond > 59) {
            errors.push('Timing de scan inválido (deve estar entre 1-59 segundos)');
        }

        // Check confidence threshold
        if (CONFIG.strategy.minConfidence < 50 || CONFIG.strategy.minConfidence > 100) {
            errors.push('Confiança mínima inválida (deve estar entre 50-100%)');
        }

        return {
            valid: errors.length === 0,
            errors
        };
    },

    // Reset to default configuration
    reset() {
        localStorage.removeItem(STORAGE_KEYS.SETTINGS);
        window.location.reload();
    }
};

// Initialize configuration on page load
document.addEventListener('DOMContentLoaded', () => {
    ConfigManager.loadApiKey();
    ConfigManager.loadSettings();
    
    console.log('🤖 PRISMA IA - Configuração carregada');
    console.log('📊 Modelo:', CONFIG.gemini.model);
    console.log('🎯 Temperatura:', CONFIG.gemini.temperature);
    console.log('⏱️ Scan trigger:', `Segundo ${CONFIG.timer.scanTriggerSecond}`);
    
    // Validate configuration
    const validation = ConfigManager.validate();
    if (!validation.valid) {
        console.warn('⚠️ Configuração incompleta:', validation.errors);
    }
});

// Export for use in other modules
window.CONFIG = CONFIG;
window.STORAGE_KEYS = STORAGE_KEYS;
window.ConfigManager = ConfigManager;
