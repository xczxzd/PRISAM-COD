/**
 * PRISMA IA - Voice Service
 * ==========================
 * Sistema de síntese de voz para anúncios de sinais
 */

class VoiceService {
    constructor() {
        this.synth = window.speechSynthesis;
        this.enabled = CONFIG.voice.enabled;
        this.volume = CONFIG.voice.volume;
        this.rate = CONFIG.voice.rate;
        this.pitch = CONFIG.voice.pitch;
        this.lang = CONFIG.voice.lang;
        this.selectedVoice = null;
        this.queue = [];
        this.isSpeaking = false;
        
        // Aguarda carregamento das vozes
        this.initVoices();
    }

    /**
     * Inicializa as vozes disponíveis
     */
    initVoices() {
        // Carrega vozes disponíveis
        const loadVoices = () => {
            const voices = this.synth.getVoices();
            
            // Procura por voz em português brasileiro
            this.selectedVoice = voices.find(voice => 
                voice.lang === 'pt-BR' || voice.lang.startsWith('pt-')
            );

            // Se não encontrar, usa a primeira voz disponível
            if (!this.selectedVoice && voices.length > 0) {
                this.selectedVoice = voices[0];
            }

            if (this.selectedVoice) {
                console.log('🔊 Voz selecionada:', this.selectedVoice.name);
                console.log('🌍 Idioma:', this.selectedVoice.lang);
            } else {
                console.warn('⚠️ Nenhuma voz disponível');
            }
        };

        // Chrome precisa esperar o evento voiceschanged
        if (this.synth.onvoiceschanged !== undefined) {
            this.synth.onvoiceschanged = loadVoices;
        }
        
        // Tenta carregar imediatamente
        loadVoices();
    }

    /**
     * Anuncia um sinal de trading por voz
     */
    announceSignal(signal, confidence, asset = 'ATIVO') {
        if (!this.enabled) {
            console.log('🔇 Voz desabilitada');
            return;
        }

        // Limpa a fila de áudio anterior (apenas o último sinal importa)
        this.clearQueue();

        let message = '';

        if (signal === 'BUY') {
            message = `Sinal de COMPRA no ${asset}. Confiança: ${confidence} por cento.`;
        } else if (signal === 'SELL') {
            message = `Sinal de VENDA no ${asset}. Confiança: ${confidence} por cento.`;
        } else {
            message = `Sinal NEUTRO no ${asset}. Aguarde nova análise.`;
        }

        console.log('📢 Anunciando:', message);
        this.speak(message, true); // priority = true para sinal
    }

    /**
     * Fala um texto
     */
    speak(text, priority = false) {
        if (!this.enabled) {
            return;
        }

        if (!this.synth) {
            console.error('❌ Speech Synthesis não suportado');
            return;
        }

        // Se for prioridade, cancela fala atual
        if (priority && this.isSpeaking) {
            this.synth.cancel();
            this.queue = [];
        }

        const utterance = new SpeechSynthesisUtterance(text);
        
        // Configurações
        utterance.voice = this.selectedVoice;
        utterance.volume = this.volume;
        utterance.rate = this.rate;
        utterance.pitch = this.pitch;
        utterance.lang = this.lang;

        // Event handlers
        utterance.onstart = () => {
            this.isSpeaking = true;
            console.log('🔊 Iniciando fala...');
        };

        utterance.onend = () => {
            this.isSpeaking = false;
            console.log('✅ Fala concluída');
            
            // Processa próximo item da fila
            if (this.queue.length > 0) {
                const next = this.queue.shift();
                this.speak(next.text, next.priority);
            }
        };

        utterance.onerror = (event) => {
            console.error('❌ Erro na síntese de voz:', event);
            this.isSpeaking = false;
        };

        // Se já está falando, adiciona à fila
        if (this.isSpeaking && !priority) {
            this.queue.push({ text, priority });
            console.log('📝 Adicionado à fila de voz');
        } else {
            this.synth.speak(utterance);
        }
    }

    /**
     * Para a fala atual
     */
    stop() {
        if (this.synth && this.isSpeaking) {
            this.synth.cancel();
            this.isSpeaking = false;
            this.queue = [];
            console.log('🛑 Fala interrompida');
        }
    }

    /**
     * Limpa a fila de mensagens
     */
    clearQueue() {
        this.queue = [];
        console.log('🗑️ Fila de voz limpa');
    }

    /**
     * Habilita/desabilita a voz
     */
    setEnabled(enabled) {
        this.enabled = enabled;
        CONFIG.voice.enabled = enabled;
        
        if (!enabled) {
            this.stop();
        }
        
        console.log(enabled ? '🔊 Voz habilitada' : '🔇 Voz desabilitada');
    }

    /**
     * Ajusta o volume (0.0 a 1.0)
     */
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        CONFIG.voice.volume = this.volume;
        console.log(`🔊 Volume ajustado para ${Math.round(this.volume * 100)}%`);
    }

    /**
     * Ajusta a velocidade da fala (0.1 a 10)
     */
    setRate(rate) {
        this.rate = Math.max(0.1, Math.min(10, rate));
        CONFIG.voice.rate = this.rate;
        console.log(`⚡ Velocidade ajustada para ${this.rate}x`);
    }

    /**
     * Ajusta o pitch da voz (0 a 2)
     */
    setPitch(pitch) {
        this.pitch = Math.max(0, Math.min(2, pitch));
        CONFIG.voice.pitch = this.pitch;
        console.log(`🎵 Pitch ajustado para ${this.pitch}`);
    }

    /**
     * Testa a voz
     */
    test() {
        const testMessages = [
            'PRISMA IA iniciado e operacional.',
            'Sistema de voz funcionando corretamente.',
            'Aguardando sinais de trading.'
        ];

        const randomMessage = testMessages[Math.floor(Math.random() * testMessages.length)];
        this.speak(randomMessage);
    }

    /**
     * Anuncia status do sistema
     */
    announceStatus(status, details = '') {
        if (!this.enabled) return;

        let message = '';

        switch (status) {
            case 'started':
                message = 'PRISMA IA iniciado. Captura de tela ativa.';
                break;
            case 'stopped':
                message = 'PRISMA IA parado.';
                break;
            case 'scanning':
                message = 'Analisando gráfico...';
                break;
            case 'error':
                message = `Erro detectado. ${details}`;
                break;
            case 'ready':
                message = 'Sistema pronto para operar.';
                break;
            default:
                message = details;
        }

        if (message) {
            this.speak(message);
        }
    }

    /**
     * Anuncia contagem regressiva
     */
    announceCountdown(seconds) {
        if (!this.enabled) return;

        if (seconds === 10) {
            this.speak('10 segundos para o scan');
        } else if (seconds === 5) {
            this.speak('5 segundos');
        } else if (seconds === 3) {
            this.speak('3');
        } else if (seconds === 2) {
            this.speak('2');
        } else if (seconds === 1) {
            this.speak('1');
        }
    }

    /**
     * Obtém vozes disponíveis
     */
    getAvailableVoices() {
        return this.synth.getVoices();
    }

    /**
     * Seleciona uma voz específica
     */
    setVoice(voiceName) {
        const voices = this.getAvailableVoices();
        const voice = voices.find(v => v.name === voiceName);
        
        if (voice) {
            this.selectedVoice = voice;
            console.log('🔊 Voz alterada para:', voice.name);
            return true;
        }
        
        console.warn('⚠️ Voz não encontrada:', voiceName);
        return false;
    }

    /**
     * Verifica se está falando
     */
    isBusy() {
        return this.isSpeaking;
    }

    /**
     * Obtém configurações atuais
     */
    getSettings() {
        return {
            enabled: this.enabled,
            volume: this.volume,
            rate: this.rate,
            pitch: this.pitch,
            lang: this.lang,
            voice: this.selectedVoice ? this.selectedVoice.name : null,
            queueSize: this.queue.length,
            isSpeaking: this.isSpeaking
        };
    }

    /**
     * Verifica suporte do navegador
     */
    isSupported() {
        return 'speechSynthesis' in window;
    }
}

// Cria instância global do serviço
window.voiceService = new VoiceService();

// Testa suporte
if (!window.voiceService.isSupported()) {
    console.error('❌ Speech Synthesis não suportado neste navegador');
} else {
    console.log('✅ Voice Service inicializado');
}
