/**
 * PRISMA IA - Screen Capture Service
 * ===================================
 * Gerencia a captura de tela em tempo real usando getDisplayMedia API
 */

class ScreenCaptureService {
    constructor() {
        this.mediaStream = null;
        this.videoElement = document.getElementById('screenVideo');
        this.canvas = document.getElementById('captureCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.isCapturing = false;
        this.lastFrameTime = 0;
        this.frameCount = 0;
        this.fps = 0;
        this.captureCallback = null;
    }

    /**
     * Inicia a captura de tela
     */
    async startCapture() {
        try {
            console.log('🎥 Iniciando captura de tela...');

            // Solicita permissão para capturar a tela
            this.mediaStream = await navigator.mediaDevices.getDisplayMedia({
                video: {
                    width: { ideal: CONFIG.capture.resolution.width },
                    height: { ideal: CONFIG.capture.resolution.height },
                    frameRate: { ideal: CONFIG.capture.frameRate }
                },
                audio: false
            });

            // Configura o elemento de vídeo
            this.videoElement.srcObject = this.mediaStream;
            this.videoElement.play();

            // Configura o canvas com a resolução especificada
            this.canvas.width = CONFIG.capture.resolution.width;
            this.canvas.height = CONFIG.capture.resolution.height;

            this.isCapturing = true;

            // Esconde o overlay
            document.getElementById('videoOverlay').style.display = 'none';

            // Monitora o fim da captura (quando o usuário clica em "Parar de Compartilhar")
            this.mediaStream.getVideoTracks()[0].onended = () => {
                console.log('🛑 Usuário parou o compartilhamento');
                this.stopCapture();
            };

            // Inicia o monitoramento de FPS
            this.startFPSMonitoring();

            console.log('✅ Captura iniciada com sucesso');
            console.log(`📐 Resolução: ${this.canvas.width}x${this.canvas.height}`);

            return { success: true };

        } catch (error) {
            console.error('❌ Erro ao iniciar captura:', error);
            
            let errorMessage = 'Erro desconhecido ao iniciar captura';
            
            if (error.name === 'NotAllowedError') {
                errorMessage = 'Permissão negada. Por favor, autorize o compartilhamento de tela.';
            } else if (error.name === 'NotFoundError') {
                errorMessage = 'Nenhuma tela disponível para captura.';
            } else if (error.name === 'NotSupportedError') {
                errorMessage = 'Seu navegador não suporta captura de tela. Use Chrome, Edge ou Firefox.';
            }

            return { 
                success: false, 
                error: errorMessage 
            };
        }
    }

    /**
     * Para a captura de tela
     */
    stopCapture() {
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
            this.mediaStream = null;
        }

        if (this.videoElement) {
            this.videoElement.srcObject = null;
        }

        this.isCapturing = false;
        this.fps = 0;

        // Mostra o overlay novamente
        document.getElementById('videoOverlay').style.display = 'flex';

        console.log('🛑 Captura de tela parada');
    }

    /**
     * Captura um frame específico da tela
     * Retorna a imagem em formato base64
     */
    captureFrame() {
        if (!this.isCapturing || !this.videoElement.readyState === 4) {
            console.warn('⚠️ Vídeo não está pronto para captura');
            return null;
        }

        try {
            // Desenha o frame atual do vídeo no canvas
            this.ctx.drawImage(
                this.videoElement,
                0, 0,
                this.canvas.width,
                this.canvas.height
            );

            // Converte o canvas para base64 (JPEG com qualidade 95%)
            const imageData = this.canvas.toDataURL('image/jpeg', 0.95);

            // Atualiza estatísticas
            this.frameCount++;
            const now = new Date();
            document.getElementById('lastCapture').textContent = now.toLocaleTimeString('pt-BR');

            console.log('📸 Frame capturado:', {
                timestamp: now.toISOString(),
                size: `${(imageData.length / 1024).toFixed(2)} KB`,
                resolution: `${this.canvas.width}x${this.canvas.height}`
            });

            // Mostra indicador visual de scan
            this.showScanIndicator();

            return imageData;

        } catch (error) {
            console.error('❌ Erro ao capturar frame:', error);
            return null;
        }
    }

    /**
     * Mostra indicador visual de scan
     */
    showScanIndicator() {
        const indicator = document.getElementById('scanIndicator');
        indicator.classList.add('active');
        
        setTimeout(() => {
            indicator.classList.remove('active');
        }, 1000);
    }

    /**
     * Monitora e calcula FPS
     */
    startFPSMonitoring() {
        let frameCounter = 0;
        let lastTime = Date.now();

        const updateFPS = () => {
            if (!this.isCapturing) return;

            frameCounter++;
            const now = Date.now();
            const elapsed = now - lastTime;

            if (elapsed >= 1000) {
                this.fps = Math.round((frameCounter * 1000) / elapsed);
                document.getElementById('fps').textContent = this.fps;
                
                frameCounter = 0;
                lastTime = now;
            }

            requestAnimationFrame(updateFPS);
        };

        requestAnimationFrame(updateFPS);
    }

    /**
     * Registra callback para ser chamado a cada captura
     */
    onCapture(callback) {
        this.captureCallback = callback;
    }

    /**
     * Verifica se a captura está ativa
     */
    isActive() {
        return this.isCapturing;
    }

    /**
     * Obtém informações da captura atual
     */
    getInfo() {
        return {
            isCapturing: this.isCapturing,
            resolution: {
                width: this.canvas.width,
                height: this.canvas.height
            },
            fps: this.fps,
            frameCount: this.frameCount
        };
    }

    /**
     * Atualiza a resolução da captura
     * Nota: Requer reiniciar a captura para ter efeito
     */
    setResolution(width, height) {
        CONFIG.capture.resolution.width = width;
        CONFIG.capture.resolution.height = height;
        
        if (this.isCapturing) {
            console.log('⚠️ Resolução será aplicada ao reiniciar a captura');
        }
    }

    /**
     * Captura e salva uma imagem para debug
     */
    downloadFrame() {
        const imageData = this.captureFrame();
        if (!imageData) return;

        const link = document.createElement('a');
        link.href = imageData;
        link.download = `prisma-ia-capture-${Date.now()}.jpg`;
        link.click();

        console.log('💾 Frame salvo');
    }
}

// Cria instância global do serviço
window.screenCaptureService = new ScreenCaptureService();

console.log('✅ Screen Capture Service inicializado');
