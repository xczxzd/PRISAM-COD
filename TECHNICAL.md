# 🔬 DOCUMENTAÇÃO TÉCNICA - PRISMA IA

## Arquitetura do Sistema

### Visão Geral

```
┌─────────────────────────────────────────────────────────┐
│                    PRISMA IA SYSTEM                      │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌─────────────┐    ┌──────────────┐   ┌─────────────┐ │
│  │   Browser   │───▶│Screen Capture│──▶│   Canvas    │ │
│  │  (Corretora)│    │   Service    │   │ (1280x720)  │ │
│  └─────────────┘    └──────────────┘   └──────┬──────┘ │
│                                                 │        │
│                                                 ▼        │
│                                        ┌─────────────┐  │
│                                        │  Base64 IMG │  │
│                                        └──────┬──────┘  │
│                                                │        │
│  ┌─────────────┐                              ▼        │
│  │Timer Service│                    ┌──────────────┐   │
│  │  (M1 Sync)  │                    │Gemini Service│   │
│  │  Segundo 57 │────────────────────▶│ 1.5 Flash   │   │
│  └─────────────┘                    │  (API Call)  │   │
│                                     └──────┬───────┘   │
│                                            │           │
│                                            ▼           │
│                                   ┌─────────────────┐  │
│                                   │  Price Action   │  │
│                                   │    Analysis     │  │
│                                   │  (JSON Result)  │  │
│                                   └────────┬────────┘  │
│                                            │           │
│         ┌──────────────────────────────────┼───────┐  │
│         ▼                                  ▼       ▼  │
│  ┌────────────┐                   ┌─────────┐ ┌────┐ │
│  │Voice Service│                  │History  │ │ UI │ │
│  │(Speech API)│                  │ Service │ │    │ │
│  └────────────┘                   └─────────┘ └────┘ │
│                                                        │
└────────────────────────────────────────────────────────┘
```

---

## Módulos Principais

### 1. Screen Capture Service (`screen-capture.service.js`)

**Responsabilidade**: Gerenciar captura de tela em tempo real

**APIs Utilizadas**:
- `navigator.mediaDevices.getDisplayMedia()`
- HTML5 Canvas API

**Métodos Principais**:
```javascript
startCapture()      // Inicia captura com permissão do usuário
stopCapture()       // Para captura e libera recursos
captureFrame()      // Captura frame atual em base64
```

**Fluxo de Captura**:
```
1. getDisplayMedia() → Solicita permissão
2. MediaStream → Conecta ao <video>
3. Canvas.drawImage() → Captura frame
4. toDataURL('image/jpeg', 0.95) → Converte para base64
5. Return base64 string
```

**Otimizações**:
- Resolução fixa 1280x720 (balanço entre qualidade e performance)
- JPEG quality 95% (reduz tamanho sem perda visual significativa)
- FPS monitoring para debug

---

### 2. Gemini Service (`gemini.service.js`)

**Responsabilidade**: Integração com Gemini AI para análise

**Endpoint**:
```
POST https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent
```

**Payload Structure**:
```json
{
  "contents": [{
    "parts": [
      { "text": "prompt de análise" },
      { "inline_data": { 
          "mime_type": "image/jpeg",
          "data": "base64_string"
        }
      }
    ]
  }],
  "systemInstruction": {
    "parts": [{ "text": "instruções do sistema" }]
  },
  "generationConfig": {
    "temperature": 0.1,
    "topK": 40,
    "topP": 0.95,
    "maxOutputTokens": 2048,
    "responseMimeType": "application/json"
  }
}
```

**Response Esperada**:
```json
{
  "signal": "BUY|SELL|NEUTRAL",
  "asset": "EURUSD",
  "confidence": 87,
  "pattern": "Rejeição em Suporte",
  "trend": "BULLISH",
  "zone": "SUPPORT",
  "analysis": "Análise detalhada...",
  "entry": "1.0850",
  "stopLoss": "1.0830",
  "takeProfit": "1.0900"
}
```

**Tratamento de Erros**:
```javascript
400 → Requisição inválida (imagem corrompida)
401/403 → API Key inválida
429 → Rate limit excedido
500 → Erro interno do Gemini
```

**Latência Esperada**:
- Média: 1.5s - 2.5s
- Máxima aceitável: 5s
- Timeout: 30s

---

### 3. Timer Service (`timer.service.js`)

**Responsabilidade**: Sincronização com velas M1

**Algoritmo de Sincronização**:
```javascript
// Sincroniza com relógio do sistema
const now = new Date();
const seconds = now.getSeconds();
const currentSecond = seconds % 60; // Posição na vela M1

// Calcula tempo até próximo scan
const remaining = 60 - currentSecond;
```

**Eventos Disparados**:
```javascript
// Segundo 30 - Pré-scan (preparação)
onPreScanTrigger(30)

// Segundo 57 - Scan principal
onScanTrigger({ 
  timestamp: "2024-12-28T10:15:57Z",
  second: 57,
  candleClose: 3
})
```

**Precisão**:
- Atualização: 1000ms (1 segundo)
- Re-sincronização: A cada tick
- Margin of error: ±50ms

---

### 4. Voice Service (`voice.service.js`)

**Responsabilidade**: Síntese de voz para anúncios

**API Utilizada**:
```javascript
window.speechSynthesis
```

**Padrão de Anúncio**:
```javascript
// Sinal de COMPRA
"Sinal de COMPRA no EURUSD. Confiança: 87 por cento."

// Sinal de VENDA
"Sinal de VENDA no GBPUSD. Confiança: 92 por cento."

// Sinal NEUTRO
"Sinal NEUTRO no BTCUSD. Aguarde nova análise."
```

**Configurações de Voz**:
```javascript
{
  volume: 0.8,     // 80%
  rate: 1.0,       // Velocidade normal
  pitch: 1.0,      // Tom normal
  lang: 'pt-BR'    // Português brasileiro
}
```

**Queue Management**:
- Limpa fila anterior ao anunciar novo sinal
- Prioriza sinais sobre mensagens de status
- Maximum queue size: 5 messages

---

### 5. Signal History Service (`signal-history.service.js`)

**Responsabilidade**: Armazenamento e gestão de histórico

**Estrutura de Dados**:
```javascript
{
  id: "signal_1703771820000_abc123",
  timestamp: "2024-12-28T10:17:00.000Z",
  signal: "BUY",
  asset: "EURUSD",
  confidence: 87,
  pattern: "Rejeição em Suporte",
  trend: "BULLISH",
  zone: "SUPPORT",
  analysis: "Análise completa...",
  metadata: {
    responseTime: 1850,
    model: "gemini-1.5-flash",
    temperature: 0.1
  }
}
```

**Armazenamento**:
```javascript
// LocalStorage
localStorage.setItem('prisma_ia_signal_history', JSON.stringify(signals))

// Limit: 50 sinais
// Size per signal: ~2KB
// Total storage: ~100KB
```

**Operações**:
```javascript
addSignal(analysis)           // Adiciona novo sinal
getAll()                      // Retorna todos
filterByType('BUY')          // Filtra por tipo
filterByAsset('EURUSD')      // Filtra por ativo
getStatistics()              // Estatísticas gerais
exportToJSON()               // Exporta para arquivo
exportToCSV()                // Exporta como CSV
```

---

## Performance e Otimizações

### Métricas de Performance

| Operação | Target | Máximo Aceitável |
|----------|--------|------------------|
| Captura de Frame | <100ms | 200ms |
| Análise Gemini | 1.5s - 2.5s | 5s |
| Renderização UI | <16ms (60fps) | 33ms |
| Anúncio de Voz | <500ms | 1s |
| Total (Scan completo) | <3s | 7s |

### Otimizações Implementadas

1. **Canvas Caching**: Canvas é criado uma vez e reutilizado
2. **Image Compression**: JPEG 95% reduz tamanho em 70%
3. **Lazy Loading**: Módulos carregam sob demanda
4. **LocalStorage**: Cache de configurações e histórico
5. **Debouncing**: UI atualiza apenas quando necessário

### Memory Management

```javascript
// Cleanup ao parar captura
stopCapture() {
  this.mediaStream.getTracks().forEach(track => track.stop());
  this.videoElement.srcObject = null;
  // GC recolhe automaticamente
}
```

---

## Segurança

### API Key Protection

**❌ NUNCA faça**:
```javascript
// Hard-coded no código
const API_KEY = "AIzaSyC..."; 
```

**✅ Faça**:
```javascript
// Armazenado em localStorage
const API_KEY = localStorage.getItem('prisma_ia_api_key');

// Ou variável de ambiente (produção)
const API_KEY = process.env.GEMINI_API_KEY;
```

### Content Security Policy

```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' 'unsafe-inline'; 
               connect-src 'self' https://generativelanguage.googleapis.com;
               img-src 'self' data:;">
```

### HTTPS Required

- `getDisplayMedia()` só funciona em contexto HTTPS
- Exceção: `localhost` para desenvolvimento

---

## Testing

### Unit Tests (Planejado)

```javascript
describe('ScreenCaptureService', () => {
  it('should capture frame in correct resolution', () => {
    const frame = service.captureFrame();
    expect(frame.width).toBe(1280);
    expect(frame.height).toBe(720);
  });
});
```

### Integration Tests

```javascript
describe('Full Scan Cycle', () => {
  it('should complete scan in under 5 seconds', async () => {
    const start = Date.now();
    await prismaIA.performScan();
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(5000);
  });
});
```

### Manual Testing Checklist

- [ ] Captura de tela funciona em Chrome/Edge/Firefox
- [ ] Timer sincroniza corretamente
- [ ] Gemini retorna análise válida
- [ ] Voz anuncia em português
- [ ] Histórico persiste após refresh
- [ ] Configurações salvam corretamente

---

## Browser Compatibility

| Feature | Chrome | Edge | Firefox | Safari |
|---------|--------|------|---------|--------|
| getDisplayMedia | ✅ 94+ | ✅ 94+ | ✅ 93+ | ⚠️ 13+ (limitado) |
| Speech Synthesis | ✅ | ✅ | ✅ | ✅ |
| Canvas API | ✅ | ✅ | ✅ | ✅ |
| LocalStorage | ✅ | ✅ | ✅ | ✅ |
| Fetch API | ✅ | ✅ | ✅ | ✅ |

---

## API Rate Limits

### Gemini AI Free Tier

- **Requests**: 60 req/min
- **Tokens**: 1M tokens/day
- **Images**: 1000 images/day

**Cálculo para M1**:
- 1 scan/minuto = 1440 scans/dia
- Excede limite free (usar com moderação)

**Recomendação**:
- Opere apenas em horários específicos
- Não deixe rodando 24h
- Considere upgrade para tier pago

---

## Troubleshooting Técnico

### Debug Mode

```javascript
// Habilite no console
localStorage.setItem('debug', 'true');

// Force um scan
window.forceScan();

// Veja estatísticas
console.log(geminiService.getStats());
console.log(timerService.getStats());
```

### Logs Importantes

```javascript
// Captura
🎥 Iniciando captura de tela...
✅ Captura iniciada com sucesso
📐 Resolução: 1280x720

// Análise
🧠 Iniciando análise com Gemini AI...
📊 Modelo: gemini-1.5-flash
🌡️ Temperatura: 0.1
✅ Análise concluída com sucesso
⏱️ Tempo de resposta: 1850ms

// Timer
⏱️ Iniciando Timer Service...
🎯 Scan trigger: Segundo 57
🔄 Timer sincronizado: Segundo 23 da vela M1
```

---

## Roadmap Técnico

### v1.1 (Q1 2025)
- [ ] WebSocket para real-time updates
- [ ] IndexedDB para histórico maior
- [ ] Service Worker para offline mode
- [ ] Progressive Web App (PWA)

### v1.2 (Q2 2025)
- [ ] Multi-asset parallel analysis
- [ ] WebAssembly para image processing
- [ ] Machine Learning local model
- [ ] Advanced caching strategies

### v2.0 (Q3 2025)
- [ ] Broker API integration
- [ ] Automated trading execution
- [ ] Backtesting engine
- [ ] Real-time performance analytics

---

## Contribuindo

Para contribuir com melhorias técnicas:

1. Fork o repositório
2. Crie branch: `git checkout -b feature/technical-improvement`
3. Mantenha padrões de código
4. Adicione testes
5. Documente mudanças
6. Abra Pull Request

---

## Contato Técnico

- **Issues**: [GitHub Issues](https://github.com/seu-usuario/prisma-ia/issues)
- **Discussões**: [GitHub Discussions](https://github.com/seu-usuario/prisma-ia/discussions)
- **Email**: tech@prisma-ia.com

---

<div align="center">

**Desenvolvido com precisão técnica e paixão por trading** 🔬📊

[← Voltar ao README](README.md)

</div>
