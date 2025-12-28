/**
 * PRISMA IA - Gemini AI Service
 * ==============================
 * Integração com Gemini 1.5 Flash para análise de Price Action
 */

class GeminiService {
    constructor() {
        this.apiKey = CONFIG.gemini.apiKey;
        this.model = CONFIG.gemini.model;
        this.temperature = CONFIG.gemini.temperature;
        this.isProcessing = false;
        this.requestCount = 0;
        this.totalResponseTime = 0;
    }

    /**
     * Analisa uma imagem de captura de tela com Gemini AI
     * @param {string} imageBase64 - Imagem em formato base64
     * @returns {Promise<Object>} - Análise do Price Action
     */
    async analyzeChart(imageBase64) {
        if (!this.apiKey || this.apiKey.trim() === '') {
            throw new Error('API Key do Gemini não configurada. Configure nas Configurações.');
        }

        if (this.isProcessing) {
            console.warn('⚠️ Já existe uma análise em andamento');
            return null;
        }

        this.isProcessing = true;
        const startTime = Date.now();

        try {
            console.log('🧠 Iniciando análise com Gemini AI...');
            console.log(`📊 Modelo: ${this.model}`);
            console.log(`🌡️ Temperatura: ${this.temperature}`);

            // Remove o prefixo "data:image/jpeg;base64," se existir
            const base64Data = imageBase64.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');

            // Prepara o prompt de análise
            const timestamp = new Date().toISOString();
            const analysisPrompt = CONFIG.prompts.analysisPrompt(timestamp);

            // Constrói o payload para a API do Gemini
            const payload = {
                contents: [
                    {
                        parts: [
                            {
                                text: analysisPrompt
                            },
                            {
                                inline_data: {
                                    mime_type: "image/jpeg",
                                    data: base64Data
                                }
                            }
                        ]
                    }
                ],
                systemInstruction: {
                    parts: [
                        {
                            text: CONFIG.prompts.systemInstruction
                        }
                    ]
                },
                generationConfig: {
                    temperature: this.temperature,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: CONFIG.gemini.maxTokens,
                    responseMimeType: "application/json"
                },
                safetySettings: [
                    {
                        category: "HARM_CATEGORY_HARASSMENT",
                        threshold: "BLOCK_NONE"
                    },
                    {
                        category: "HARM_CATEGORY_HATE_SPEECH",
                        threshold: "BLOCK_NONE"
                    },
                    {
                        category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                        threshold: "BLOCK_NONE"
                    },
                    {
                        category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                        threshold: "BLOCK_NONE"
                    }
                ]
            };

            // Faz a chamada para a API do Gemini
            const apiUrl = `${CONFIG.gemini.apiEndpoint}/${this.model}:generateContent?key=${this.apiKey}`;
            
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('❌ Erro na API do Gemini:', errorData);
                
                let errorMessage = 'Erro ao comunicar com Gemini AI';
                
                if (response.status === 400) {
                    errorMessage = 'Requisição inválida. Verifique a imagem capturada.';
                } else if (response.status === 401 || response.status === 403) {
                    errorMessage = 'API Key inválida. Verifique suas configurações.';
                } else if (response.status === 429) {
                    errorMessage = 'Limite de requisições excedido. Aguarde alguns segundos.';
                } else if (response.status === 500) {
                    errorMessage = 'Erro interno do Gemini. Tente novamente.';
                }
                
                throw new Error(errorMessage);
            }

            const data = await response.json();

            // Extrai o texto da resposta
            if (!data.candidates || data.candidates.length === 0) {
                throw new Error('Gemini não retornou nenhuma análise');
            }

            const responseText = data.candidates[0].content.parts[0].text;
            
            // Parse JSON response
            let analysis;
            try {
                analysis = JSON.parse(responseText);
            } catch (parseError) {
                console.error('❌ Erro ao fazer parse da resposta:', responseText);
                throw new Error('Resposta do Gemini em formato inválido');
            }

            // Validação da estrutura da resposta
            const requiredFields = ['signal', 'confidence', 'pattern', 'analysis'];
            const missingFields = requiredFields.filter(field => !(field in analysis));
            
            if (missingFields.length > 0) {
                console.error('❌ Campos faltando na resposta:', missingFields);
                throw new Error('Resposta incompleta do Gemini');
            }

            // Calcula tempo de resposta
            const responseTime = Date.now() - startTime;
            this.requestCount++;
            this.totalResponseTime += responseTime;
            const avgResponseTime = Math.round(this.totalResponseTime / this.requestCount);

            console.log('✅ Análise concluída com sucesso');
            console.log(`⏱️ Tempo de resposta: ${responseTime}ms`);
            console.log(`📊 Tempo médio: ${avgResponseTime}ms`);
            console.log(`🎯 Sinal: ${analysis.signal} (${analysis.confidence}%)`);
            console.log(`📈 Padrão: ${analysis.pattern}`);

            // Adiciona metadados à análise
            analysis.metadata = {
                timestamp: new Date().toISOString(),
                responseTime: responseTime,
                model: this.model,
                temperature: this.temperature
            };

            return analysis;

        } catch (error) {
            console.error('❌ Erro na análise:', error);
            throw error;
        } finally {
            this.isProcessing = false;
        }
    }

    /**
     * Valida se a API Key está configurada
     */
    validateApiKey() {
        return this.apiKey && this.apiKey.trim() !== '';
    }

    /**
     * Atualiza a API Key
     */
    setApiKey(apiKey) {
        this.apiKey = apiKey;
        CONFIG.gemini.apiKey = apiKey;
    }

    /**
     * Atualiza a temperatura
     */
    setTemperature(temperature) {
        this.temperature = temperature;
        CONFIG.gemini.temperature = temperature;
    }

    /**
     * Verifica se está processando
     */
    isBusy() {
        return this.isProcessing;
    }

    /**
     * Obtém estatísticas de uso
     */
    getStats() {
        return {
            requestCount: this.requestCount,
            averageResponseTime: this.requestCount > 0 
                ? Math.round(this.totalResponseTime / this.requestCount) 
                : 0,
            isProcessing: this.isProcessing
        };
    }

    /**
     * Teste de conexão com a API
     */
    async testConnection() {
        try {
            console.log('🔌 Testando conexão com Gemini AI...');

            const testPrompt = "Responda apenas: OK";
            const apiUrl = `${CONFIG.gemini.apiEndpoint}/${this.model}:generateContent?key=${this.apiKey}`;
            
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: testPrompt
                                }
                            ]
                        }
                    ],
                    generationConfig: {
                        temperature: 0.1,
                        maxOutputTokens: 10
                    }
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('❌ Teste falhou:', errorData);
                return {
                    success: false,
                    error: 'API Key inválida ou erro de conexão'
                };
            }

            console.log('✅ Conexão com Gemini AI bem-sucedida');
            return {
                success: true,
                message: 'Gemini AI conectado e operacional'
            };

        } catch (error) {
            console.error('❌ Erro no teste de conexão:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Reseta estatísticas
     */
    resetStats() {
        this.requestCount = 0;
        this.totalResponseTime = 0;
        console.log('📊 Estatísticas resetadas');
    }
}

// Cria instância global do serviço
window.geminiService = new GeminiService();

console.log('✅ Gemini Service inicializado');
