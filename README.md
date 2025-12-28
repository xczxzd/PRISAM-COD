# 🤖 PRISMA IA - Trading Bot com Visão Computacional

![Status](https://img.shields.io/badge/status-active-success.svg)
![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

**PRISMA IA** é um robô de trading inteligente que utiliza visão computacional e inteligência artificial (Gemini 1.5 Flash) para analisar gráficos de trading em tempo real e gerar sinais de Price Action com precisão cirúrgica.

---

## 🎯 Características Principais

### ✨ Funcionalidades Implementadas

- ✅ **Captura de Tela em Tempo Real**: Usa `getDisplayMedia API` para monitorar gráficos de corretoras
- ✅ **Análise com Gemini AI 1.5 Flash**: Inteligência artificial treinada em Price Action puro
- ✅ **Sincronização Perfeita**: Timer sincronizado para análise no segundo 57 da vela M1
- ✅ **Síntese de Voz**: Anúncios em português dos sinais gerados
- ✅ **Histórico de Sinais**: Rastreamento completo de todas as operações
- ✅ **Dashboard Profissional**: Interface moderna e responsiva
- ✅ **Configurações Avançadas**: Ajuste fino de todos os parâmetros

### 🎨 Interface

- Interface dark mode profissional
- Dashboard com métricas em tempo real
- Visualização de captura de tela ao vivo
- Painel de análise detalhada
- Histórico visual de sinais
- Modal de configurações completo

---

## 🚀 Como Funciona

### Ciclo de Operação (Vela M1)

```
Segundo 00 → Nova vela inicia
Segundo 30 → Pré-análise (preparação)
Segundo 57 → 📸 CAPTURA + 🧠 ANÁLISE
Segundo 59 → 🔊 ANÚNCIO DO SINAL
Segundo 00 → Próxima vela
```

### Fluxo de Análise

1. **Captura**: Sistema captura frame do gráfico em 1280x720px
2. **Processamento**: Imagem é enviada para Gemini 1.5 Flash
3. **Análise**: IA analisa padrões de Price Action:
   - Rejeições (pavios longos em suporte/resistência)
   - Fluxo (velas de força)
   - Padrões clássicos (Pin Bar, Engolfo, Doji)
4. **Sinal**: Sistema gera sinal com confiança (0-100%)
5. **Anúncio**: Voz anuncia o sinal em português
6. **Registro**: Sinal é salvo no histórico

---

## 📋 Pré-requisitos

### Navegador

- ✅ **Chrome** 94+ (Recomendado)
- ✅ **Edge** 94+
- ✅ **Firefox** 93+
- ❌ Safari (suporte limitado à `getDisplayMedia`)

### APIs Necessárias

1. **Gemini API Key** (Google AI Studio)
   - Acesse: https://aistudio.google.com/app/apikey
   - Crie uma API Key gratuita
   - Configure no sistema

### Corretora

- Qualquer plataforma de trading com gráficos web
- Exemplos: IQ Option, Quotex, Pocket Option, TradingView, MetaTrader Web

---

## 🛠️ Instalação e Uso

### Opção 1: Deploy Online (Recomendado)

#### Netlify

1. Faça fork/clone deste repositório
2. Conecte ao Netlify
3. Configure as variáveis:
   ```bash
   NODE_VERSION=20
   ```
4. Deploy automático!

#### Vercel

1. Faça fork/clone deste repositório
2. Importe no Vercel
3. Configure:
   ```bash
   NODE_VERSION=20
   ```
4. Deploy em segundos!

### Opção 2: Execução Local

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/prisma-ia.git

# Entre no diretório
cd prisma-ia

# Abra com um servidor HTTP simples
# Python 3
python -m http.server 8000

# Ou Python 2
python -m SimpleHTTPServer 8000

# Ou Node.js (http-server)
npx http-server -p 8000

# Acesse no navegador
http://localhost:8000
```

---

## 📖 Manual de Uso

### 1. Configuração Inicial

1. **Abra o PRISMA IA** no navegador
2. Clique em **Configurações** (ícone de engrenagem)
3. **Insira sua API Key** do Gemini
4. Ajuste parâmetros (opcional):
   - Temperatura: 0.1 (padrão - recomendado)
   - Resolução: 1280x720 (padrão)
   - Momento do Scan: Segundo 57
   - Confiança Mínima: 70%
5. **Salve as Configurações**

### 2. Iniciar Operação

1. **Abra sua corretora** em uma aba separada
2. Configure o gráfico para **M1 (1 minuto)**
3. No PRISMA IA, clique em **Iniciar Captura**
4. **Selecione a aba da corretora** quando solicitado
5. Sistema começa a monitorar automaticamente

### 3. Durante a Operação

- **Timer**: Mostra tempo até próxima análise
- **Captura ao Vivo**: Visualiza o que o sistema está "vendo"
- **Sinais**: Aparecem automaticamente no painel direito
- **Voz**: Sistema anuncia sinais detectados
- **Histórico**: Todos os sinais são registrados

### 4. Interpretando Sinais

#### Sinal de COMPRA (BUY)
```
🟢 COMPRA - EURUSD
Confiança: 87%
Padrão: Rejeição em Suporte
Tendência: BULLISH
```

#### Sinal de VENDA (SELL)
```
🔴 VENDA - GBPUSD
Confiança: 92%
Padrão: Fluxo de Força Vendedora
Tendência: BEARISH
```

#### Sinal NEUTRO
```
⚪ NEUTRO
Confiança: 58% (abaixo do mínimo)
Aguarde nova oportunidade
```

---

## ⚙️ Configurações Avançadas

### Gemini AI

| Parâmetro | Padrão | Descrição |
|-----------|--------|-----------|
| **Modelo** | gemini-1.5-flash | Modelo de IA (não alterar) |
| **Temperatura** | 0.1 | Precisão técnica (0.0-1.0) |
| **Max Tokens** | 2048 | Tamanho máximo da resposta |

### Captura de Tela

| Parâmetro | Padrão | Descrição |
|-----------|--------|-----------|
| **Resolução** | 1280x720 | Qualidade da captura |
| **Frame Rate** | 30 FPS | Taxa de atualização |

### Timer (Vela M1)

| Parâmetro | Padrão | Descrição |
|-----------|--------|-----------|
| **Intervalo** | 60s | Duração da vela M1 |
| **Scan Trigger** | 57s | Momento da análise |
| **Pré-scan** | 30s | Preparação (opcional) |

### Estratégia Price Action

| Parâmetro | Padrão | Descrição |
|-----------|--------|-----------|
| **Rejeições** | ✅ Ativo | Detecta pavios longos |
| **Fluxo** | ✅ Ativo | Detecta velas de força |
| **Confiança Mín.** | 70% | Threshold para operar |

### Voz

| Parâmetro | Padrão | Descrição |
|-----------|--------|-----------|
| **Habilitada** | ✅ Sim | Anúncios por voz |
| **Volume** | 80% | Volume do áudio |
| **Idioma** | pt-BR | Português brasileiro |

---

## 🧠 Como o PRISMA IA Analisa

### Metodologia Price Action

O PRISMA IA foi treinado para detectar padrões técnicos puros:

#### 1. Rejeição (Reversão)
- **Pavio longo em suporte** = COMPRA
- **Pavio longo em resistência** = VENDA
- Indica que o preço foi rejeitado

#### 2. Fluxo (Continuidade)
- **Vela de força sem pavio** = Continuação
- **Corpo grande** = Momentum forte
- Indica força compradora/vendedora

#### 3. Padrões Clássicos
- **Pin Bar**: Pavio grande + corpo pequeno
- **Engolfo**: Vela engole a anterior
- **Doji**: Corpo muito pequeno (indecisão)

#### 4. Zonas de Preço
- Identifica suportes e resistências
- Analisa topos e fundos anteriores
- Avalia força de rompimentos

### Níveis de Confiança

| Confiança | Interpretação | Ação |
|-----------|---------------|------|
| **90-100%** | ⭐⭐⭐ Padrão perfeito | Operar com confiança |
| **75-89%** | ⭐⭐ Padrão claro | Operar com cautela |
| **60-74%** | ⭐ Padrão identificável | Considerar contexto |
| **< 60%** | ❌ Baixa confiança | NÃO operar |

---

## 📊 Estrutura do Projeto

```
prisma-ia/
├── index.html                  # Página principal
├── css/
│   └── style.css              # Estilos completos
├── js/
│   ├── config.js              # Configurações centralizadas
│   ├── screen-capture.service.js  # Captura de tela
│   ├── gemini.service.js      # Integração Gemini AI
│   ├── timer.service.js       # Sincronização M1
│   ├── voice.service.js       # Síntese de voz
│   ├── signal-history.service.js  # Histórico
│   └── app.js                 # Controlador principal
├── netlify.toml               # Config Netlify
├── vercel.json                # Config Vercel
├── _redirects                 # Redirects Netlify
├── .gitignore                 # Git ignore
└── README.md                  # Esta documentação
```

---

## 🔒 Segurança

### ⚠️ IMPORTANTE: API Keys

**NUNCA** commite sua API Key no código!

1. **Configuração Segura**:
   - API Key é armazenada no `localStorage` do navegador
   - Nunca é enviada para servidor (apenas para Gemini API)
   - Use variáveis de ambiente em produção

2. **Boas Práticas**:
   ```javascript
   // ❌ ERRADO - Nunca faça isso
   const API_KEY = "AIzaSyC..."; // hard-coded
   
   // ✅ CERTO - Use configurações
   const API_KEY = ConfigManager.loadApiKey();
   ```

3. **Proteção**:
   - Não compartilhe sua API Key
   - Regenere se exposta
   - Use limites de requisição do Google

---

## 🐛 Troubleshooting

### Problemas Comuns

#### 1. Captura de tela não inicia
- **Causa**: Permissão negada
- **Solução**: Autorize compartilhamento de tela quando solicitado
- **Dica**: Use Chrome/Edge para melhor compatibilidade

#### 2. Erro de API Key inválida
- **Causa**: API Key incorreta ou sem permissões
- **Solução**: Verifique a chave em https://aistudio.google.com/app/apikey
- **Dica**: Gere uma nova chave se necessário

#### 3. Timer dessincronizado
- **Causa**: Relógio do sistema incorreto
- **Solução**: Sincronize data/hora do computador
- **Dica**: O timer se ajusta automaticamente a cada segundo

#### 4. Voz não funciona
- **Causa**: Navegador não suporta Speech Synthesis
- **Solução**: Use Chrome, Edge ou Firefox
- **Dica**: Verifique volume do sistema

#### 5. Análise demora muito
- **Causa**: Conexão lenta ou API sobrecarregada
- **Solução**: Aguarde ou tente novamente
- **Dica**: Reduza resolução de captura nas configurações

#### 6. Sinais imprecisos
- **Causa**: Gráfico muito pequeno ou ilegível
- **Solução**: Maximize a janela da corretora
- **Dica**: Use timeframe M1 com zoom adequado

---

## 🎓 Dicas de Uso

### Melhores Práticas

1. **Preparação**:
   - Configure o gráfico em M1 antes de iniciar
   - Maximize a janela da corretora
   - Certifique-se de ter boa conexão

2. **Operação**:
   - Opere apenas sinais com confiança ≥ 75%
   - Use gestão de risco adequada
   - Não opere todos os sinais (seja seletivo)

3. **Análise**:
   - Revise o histórico de sinais
   - Identifique padrões recorrentes
   - Ajuste configurações conforme necessário

4. **Otimização**:
   - Teste diferentes ativos
   - Ajuste confiança mínima conforme seu perfil
   - Use pré-scan para preparação mental

### Recomendações de Ativos

**Melhores para Price Action M1**:
- ✅ EUR/USD (Forex)
- ✅ GBP/USD (Forex)
- ✅ USD/JPY (Forex)
- ✅ BTC/USD (Cripto)
- ✅ Índices (S&P 500, DAX)

**Evite**:
- ❌ Ativos com baixa liquidez
- ❌ Horários de baixo volume
- ❌ Momentos de alta volatilidade (notícias)

---

## 📈 Estatísticas e Histórico

### Recursos de Análise

- **Histórico Completo**: Todos os sinais são registrados
- **Estatísticas**: Total, compras, vendas, confiança média
- **Filtros**: Por tipo, ativo, data
- **Exportação**: JSON e CSV para análise externa

### Interpretação de Dados

```javascript
// Estatísticas Disponíveis
{
  total: 150,              // Total de sinais
  buy: 75,                 // Sinais de compra
  sell: 68,                // Sinais de venda
  neutral: 7,              // Sinais neutros
  avgConfidence: 78,       // Confiança média
  highConfidence: 95,      // Sinais > 80%
  buyPercentage: 50,       // % de compras
  sellPercentage: 45       // % de vendas
}
```

---

## 🚧 Próximos Passos

### Funcionalidades Planejadas

- [ ] Integração com APIs de corretoras (execução automática)
- [ ] Sistema de backtesting com dados históricos
- [ ] Múltiplos timeframes simultâneos
- [ ] Detecção de divergências RSI/MACD
- [ ] Sistema de alertas via Telegram/WhatsApp
- [ ] Machine Learning para otimização contínua
- [ ] Modo multi-ativo (análise simultânea)
- [ ] Relatórios de performance detalhados

### Melhorias Técnicas

- [ ] WebSocket para comunicação mais rápida
- [ ] Cache inteligente de análises
- [ ] Compressão de imagens antes do envio
- [ ] Sistema de retry automático
- [ ] Modo offline com sincronização posterior

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Para contribuir:

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

---

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

---

## ⚠️ Disclaimer

**IMPORTANTE**: Este software é fornecido para fins educacionais e de pesquisa. Trading envolve riscos significativos e você pode perder todo o capital investido. 

- ❌ Não garantimos lucros
- ❌ Não somos responsáveis por perdas
- ✅ Opere com responsabilidade
- ✅ Use gestão de risco adequada
- ✅ Nunca opere com dinheiro que não pode perder

**PRISMA IA** é uma ferramenta de auxílio à decisão, não um sistema de trading automatizado completo. Todas as decisões finais devem ser suas.

---

## 📞 Suporte

Para dúvidas, sugestões ou problemas:

- **GitHub Issues**: [Criar Issue](https://github.com/seu-usuario/prisma-ia/issues)
- **Email**: suporte@prisma-ia.com
- **Documentação**: [Wiki do Projeto](https://github.com/seu-usuario/prisma-ia/wiki)

---

## 🎉 Agradecimentos

- **Google Gemini AI**: Pela poderosa API de análise visual
- **Comunidade de Traders**: Pelas técnicas de Price Action
- **Contribuidores Open Source**: Por tornarem este projeto possível

---

## 📌 Versão

**Versão Atual**: 1.0.0  
**Data de Lançamento**: Dezembro 2024  
**Status**: 🟢 Produção

---

<div align="center">

**Desenvolvido com ❤️ para traders que buscam precisão**

[⭐ Star no GitHub](https://github.com/seu-usuario/prisma-ia) • [🐛 Reportar Bug](https://github.com/seu-usuario/prisma-ia/issues) • [💡 Sugerir Feature](https://github.com/seu-usuario/prisma-ia/issues)

</div>
