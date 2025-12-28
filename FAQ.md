# ❓ FAQ - Perguntas Frequentes

## 📋 Índice

- [Geral](#geral)
- [Instalação e Configuração](#instalação-e-configuração)
- [Uso do Sistema](#uso-do-sistema)
- [Análise e Sinais](#análise-e-sinais)
- [Problemas Técnicos](#problemas-técnicos)
- [Trading e Estratégia](#trading-e-estratégia)

---

## Geral

### O que é o PRISMA IA?

PRISMA IA é um robô de trading que usa visão computacional e inteligência artificial (Gemini 1.5 Flash) para analisar gráficos de trading em tempo real e gerar sinais de Price Action.

### É gratuito?

Sim, o sistema é 100% gratuito e open-source. Você só precisa de uma API Key gratuita do Google Gemini.

### Funciona em mobile?

Não. O sistema requer a API `getDisplayMedia` que não está disponível em navegadores móveis. Use desktop/notebook.

### Posso usar em qualquer corretora?

Sim! O PRISMA IA funciona com qualquer plataforma que tenha gráficos web: IQ Option, Quotex, Pocket Option, TradingView, MetaTrader Web, etc.

---

## Instalação e Configuração

### Como obtenho a API Key do Gemini?

1. Acesse https://aistudio.google.com/app/apikey
2. Faça login com sua conta Google
3. Clique em "Create API Key"
4. Copie a chave gerada

### Onde coloco a API Key?

No PRISMA IA:
1. Clique em "Configurações" (⚙️)
2. Cole a chave no campo "API Key do Gemini"
3. Clique em "Salvar Configurações"

### Preciso instalar algo?

Não! É um site estático. Basta acessar via navegador (Chrome/Edge recomendados).

### Funciona offline?

Não. É necessário internet para:
- Capturar a tela da corretora (online)
- Enviar imagens para análise do Gemini
- Receber os sinais

### Qual navegador usar?

**Recomendados**:
- ✅ Chrome 94+
- ✅ Edge 94+
- ✅ Firefox 93+

**Não recomendado**:
- ❌ Safari (suporte limitado)

---

## Uso do Sistema

### Como funciona o fluxo básico?

1. Abra sua corretora em uma aba
2. Configure gráfico em M1 (1 minuto)
3. No PRISMA IA, clique "Iniciar Captura"
4. Selecione a aba da corretora
5. Sistema analisa automaticamente no segundo 57 de cada vela

### Preciso ficar trocando de aba?

Não! Depois de selecionar a aba da corretora, você pode ficar no PRISMA IA. Ele monitora a outra aba automaticamente.

### Como sei que está funcionando?

Você verá:
- Timer contando regressivamente
- Vídeo da corretora aparecendo no painel
- No segundo 57, sistema faz "scan"
- Voz anuncia o sinal
- Sinal aparece no painel direito

### Posso usar em múltiplos ativos?

Atualmente, não. O sistema analisa um gráfico por vez. Para analisar múltiplos ativos, abra múltiplas instâncias do PRISMA IA.

### Posso pausar e continuar?

Sim! Clique em "Parar" para pausar. Clique em "Iniciar Captura" novamente para continuar.

---

## Análise e Sinais

### O que significa cada tipo de sinal?

- **BUY (COMPRA)**: IA detectou padrão de alta (rejeição em suporte, fluxo comprador)
- **SELL (VENDA)**: IA detectou padrão de baixa (rejeição em resistência, fluxo vendedor)
- **NEUTRAL**: Padrão não claro ou confiança abaixo do mínimo

### O que é "confiança"?

É a certeza da IA sobre o sinal, de 0% a 100%:
- **90-100%**: Padrão perfeito ⭐⭐⭐
- **75-89%**: Padrão claro ⭐⭐
- **60-74%**: Padrão identificável ⭐
- **<60%**: Sistema marca como NEUTRAL

### Devo operar todos os sinais?

**NÃO!** Recomendações:
- Opere apenas sinais com confiança ≥ 75%
- Considere contexto do mercado
- Use gestão de risco
- Seja seletivo

### Quanto tempo leva a análise?

- Captura: <100ms
- Análise IA: 1.5s - 2.5s
- Total: ~3 segundos

### Por que às vezes demora mais?

Possíveis causas:
- Conexão lenta
- API do Gemini sobrecarregada
- Imagem muito grande
- Rate limit atingido

---

## Problemas Técnicos

### Erro: "API Key inválida"

**Soluções**:
1. Verifique se copiou a chave completa
2. Gere nova chave em https://aistudio.google.com/app/apikey
3. Certifique-se de que a API está ativa

### Captura de tela não inicia

**Soluções**:
1. Use Chrome ou Edge
2. Certifique-se de estar em HTTPS
3. Autorize compartilhamento quando solicitado
4. Tente recarregar a página

### Voz não funciona

**Soluções**:
1. Verifique volume do sistema
2. Habilite voz nas Configurações
3. Use Chrome/Edge/Firefox
4. Teste em: chrome://settings/content/sound

### Timer dessincronizado

**Soluções**:
1. Sincronize data/hora do computador
2. Recarregue a página
3. O timer se ajusta automaticamente

### Erro: "Rate limit exceeded"

**Causa**: Excedeu limite da API gratuita do Gemini (60 req/min)

**Solução**: Aguarde 1 minuto e tente novamente

### Análise retorna erro

**Soluções**:
1. Verifique conexão com internet
2. Tente capturar novamente
3. Maximize janela da corretora
4. Use resolução menor nas configurações

---

## Trading e Estratégia

### PRISMA IA garante lucro?

**NÃO!** Trading envolve riscos. O sistema é uma ferramenta de auxílio, não garantia de lucro.

### Qual a taxa de acerto?

Depende de vários fatores:
- Ativo negociado
- Momento do mercado
- Configurações usadas
- Gestão de risco

Recomendamos **testar em conta demo** primeiro.

### Qual o melhor timeframe?

O sistema foi otimizado para **M1 (1 minuto)**. Outros timeframes não foram testados.

### Quais ativos funcionam melhor?

**Recomendados para Price Action M1**:
- Forex: EUR/USD, GBP/USD, USD/JPY
- Cripto: BTC/USD, ETH/USD
- Índices: S&P 500, DAX

**Evite**:
- Ativos de baixa liquidez
- Pares exóticos
- Horários de baixo volume

### Como gerenciar risco?

**Essencial**:
1. Nunca arrisque mais de 2-3% do capital por operação
2. Use stop loss SEMPRE
3. Defina take profit
4. Não opere mais de 5-10 sinais por dia
5. Mantenha registro de todas operações

### Posso automatizar completamente?

Atualmente, **não**. O sistema gera sinais, mas você executa manualmente na corretora.

**Futuro**: Planejamos integração com APIs de corretoras para execução automática.

### Funciona em mercado lateral?

Price Action funciona melhor em tendências. Em mercado lateral (sideways), sinais podem ser menos confiáveis.

### Devo operar em notícias?

**NÃO!** Price Action puro ignora notícias, mas alta volatilidade em eventos pode gerar sinais falsos. Evite:
- NFP (Non-Farm Payrolls)
- Decisões de juros
- Grandes anúncios econômicos

---

## Custos e Limites

### Existe algum custo?

**Software**: Gratuito
**Gemini API**: Free tier com limites:
- 60 requisições/minuto
- 1.000.000 tokens/dia
- 1.000 imagens/dia

**Corretora**: Depende da sua corretora (depósito mínimo, spreads, etc.)

### O que acontece se exceder limites?

O sistema retornará erro "Rate limit exceeded". Aguarde 1 minuto ou considere upgrade para tier pago do Gemini.

### Quantas operações posso fazer por dia?

**Tecnicamente**: ~1.440 (1 por minuto durante 24h)
**Recomendado**: 5-10 operações/dia (seja seletivo!)

### Posso usar comercialmente?

Sim, desde que respeite os limites da API do Gemini e não revenda o software (licença MIT).

---

## Segurança e Privacidade

### Meus dados são salvos em servidor?

**NÃO!** Tudo é processado localmente no seu navegador. Apenas a imagem é enviada para o Gemini para análise.

### A API Key é segura?

Ela é armazenada no `localStorage` do seu navegador. **Nunca** é enviada para nossos servidores (não temos servidores!).

**IMPORTANTE**: Em produção, use variáveis de ambiente.

### PRISMA IA tem acesso à minha corretora?

**NÃO!** O sistema apenas "vê" o que aparece na tela. Não tem acesso a credenciais, saldo ou execução de ordens.

---

## Suporte e Comunidade

### Como reportar bugs?

Abra uma Issue no GitHub: [GitHub Issues](https://github.com/seu-usuario/prisma-ia/issues)

### Como sugerir melhorias?

- GitHub Discussions
- Pull Requests
- Email: suporte@prisma-ia.com

### Existe comunidade?

Planejamos criar grupos no:
- Discord
- Telegram
- WhatsApp

Acompanhe o GitHub para atualizações.

### Vídeo tutorial disponível?

Em breve! Acompanhe nosso canal no YouTube.

---

## Desenvolvimento

### Posso contribuir com código?

Sim! O projeto é open-source. Veja [CONTRIBUTING.md](CONTRIBUTING.md) para diretrizes.

### Como rodar localmente?

```bash
git clone https://github.com/seu-usuario/prisma-ia.git
cd prisma-ia
python -m http.server 8000
# Acesse: http://localhost:8000
```

### Quais tecnologias são usadas?

- HTML5 / CSS3 / JavaScript (Vanilla)
- Gemini AI 1.5 Flash API
- getDisplayMedia API
- Speech Synthesis API
- LocalStorage

### Por que não usa React/Vue/Angular?

Para manter simplicidade, zero dependências e fácil deploy. Pode ser migrado no futuro.

---

## Licença e Legal

### Qual a licença?

MIT License - Open source e gratuito.

### Posso modificar o código?

Sim! Você pode modificar, distribuir e até comercializar (desde que mantenha créditos).

### Há garantias?

**NÃO!** Software fornecido "AS IS" sem garantias. Trading envolve riscos. Use por sua conta e risco.

---

## Próximos Passos

### O que vem por aí?

- Integração com APIs de corretoras
- Backtesting engine
- Modo multi-ativo
- Sistema de alertas (Telegram/WhatsApp)
- Machine Learning otimizado

Acompanhe as [Releases](https://github.com/seu-usuario/prisma-ia/releases) no GitHub.

---

## Ainda tem dúvidas?

- 📧 Email: suporte@prisma-ia.com
- 💬 GitHub Discussions
- 🐛 GitHub Issues
- 📖 Leia [README.md](README.md) completo
- 🔬 Veja [TECHNICAL.md](TECHNICAL.md) para detalhes técnicos

---

<div align="center">

**Bons trades! 🚀📈**

[← Voltar ao README](README.md)

</div>
