# 📘 GUIA DE INSTALAÇÃO - PRISMA IA

Este guia passo a passo te ajudará a colocar o PRISMA IA no ar em minutos.

---

## 🎯 Escolha Seu Método de Deploy

### ✅ Método 1: Netlify (Mais Fácil - Recomendado)

#### Passo 1: Preparação
1. Crie uma conta gratuita no [Netlify](https://netlify.com)
2. Instale o [Git](https://git-scm.com/) no seu computador

#### Passo 2: Obter o Código
```bash
# Clone o repositório
git clone https://github.com/seu-usuario/prisma-ia.git

# Entre no diretório
cd prisma-ia
```

#### Passo 3: Deploy no Netlify

**Opção A: Via Interface Web**
1. Acesse [app.netlify.com](https://app.netlify.com)
2. Clique em "Add new site" > "Import an existing project"
3. Conecte seu GitHub/GitLab
4. Selecione o repositório `prisma-ia`
5. Configure:
   - **Build command**: (deixe vazio)
   - **Publish directory**: `.` (ponto)
   - **Environment variables**: `NODE_VERSION = 20`
6. Clique em "Deploy site"

**Opção B: Via Netlify CLI**
```bash
# Instale o Netlify CLI
npm install -g netlify-cli

# Entre no diretório do projeto
cd prisma-ia

# Faça login no Netlify
netlify login

# Inicialize o site
netlify init

# Deploy
netlify deploy --prod
```

#### Passo 4: Configuração Final
1. Aguarde o deploy (1-2 minutos)
2. Acesse a URL gerada (ex: `https://prisma-ia-xxxxx.netlify.app`)
3. Configure sua API Key do Gemini

✅ **Pronto!** Seu PRISMA IA está online!

---

### ✅ Método 2: Vercel (Rápido)

#### Passo 1: Conta no Vercel
1. Crie uma conta em [vercel.com](https://vercel.com)
2. Conecte com GitHub

#### Passo 2: Import do Projeto
1. No Vercel, clique em "New Project"
2. Importe o repositório `prisma-ia`
3. Configure:
   - **Framework Preset**: Other
   - **Build Command**: (deixe vazio)
   - **Output Directory**: `.`
   - **Environment Variables**: `NODE_VERSION = 20`
4. Clique em "Deploy"

#### Passo 3: Aguarde
- Deploy leva ~30 segundos
- Acesse a URL gerada
- Configure API Key

✅ **PRISMA IA no ar via Vercel!**

---

### ✅ Método 3: GitHub Pages (Grátis)

#### Passo 1: Preparação
1. Fork o repositório no GitHub
2. Clone seu fork localmente

#### Passo 2: Configuração
```bash
# Entre no diretório
cd prisma-ia

# Crie branch gh-pages
git checkout -b gh-pages

# Push para GitHub
git push origin gh-pages
```

#### Passo 3: Ativar GitHub Pages
1. Acesse: `https://github.com/seu-usuario/prisma-ia/settings/pages`
2. Em "Source", selecione: `gh-pages` branch
3. Clique em "Save"
4. Aguarde 1-2 minutos

#### Passo 4: Acesse
URL: `https://seu-usuario.github.io/prisma-ia/`

✅ **PRISMA IA no GitHub Pages!**

---

### ✅ Método 4: Servidor Local (Desenvolvimento)

#### Passo 1: Clone o Projeto
```bash
git clone https://github.com/seu-usuario/prisma-ia.git
cd prisma-ia
```

#### Passo 2: Escolha um Servidor HTTP

**Opção A: Python 3**
```bash
python -m http.server 8000
```

**Opção B: Python 2**
```bash
python -m SimpleHTTPServer 8000
```

**Opção C: Node.js**
```bash
# Instale http-server globalmente (uma vez)
npm install -g http-server

# Execute
http-server -p 8000
```

**Opção D: PHP**
```bash
php -S localhost:8000
```

#### Passo 3: Acesse
Abra no navegador: `http://localhost:8000`

✅ **PRISMA IA rodando localmente!**

---

## 🔑 Configurar Gemini API Key

### Passo 1: Obter API Key

1. Acesse [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Faça login com sua conta Google
3. Clique em "Create API Key"
4. **Copie a chave** (começa com `AIzaSy...`)

### Passo 2: Configurar no PRISMA IA

1. Abra o PRISMA IA no navegador
2. Clique no botão **"Configurações"** (⚙️)
3. Cole sua API Key no campo "API Key do Gemini"
4. Clique em **"Salvar Configurações"**

✅ **API Key configurada!**

### ⚠️ Importante: Segurança da API Key

- **NUNCA** compartilhe sua API Key
- **NUNCA** commite no Git
- Se exposta, **regenere imediatamente**
- Configure limites de uso no Google Cloud

---

## 🧪 Testar o Sistema

### Teste Rápido (5 minutos)

1. **Abra o PRISMA IA**
2. **Clique em "Configurações"**
   - Verifique se API Key está configurada
   - Ajuste configurações (opcional)
3. **Abra sua corretora** em outra aba
   - Configure gráfico em M1 (1 minuto)
   - Maximize a janela
4. **No PRISMA IA, clique "Iniciar Captura"**
5. **Selecione a aba da corretora** quando solicitado
6. **Aguarde o timer** chegar ao segundo 57
7. **Sistema fará análise automática**

✅ **Se ouvir a voz anunciando um sinal, está tudo funcionando!**

---

## 🔧 Troubleshooting na Instalação

### Problema: Deploy falha no Netlify

**Solução**:
```bash
# Verifique o arquivo netlify.toml
cat netlify.toml

# Deve conter NODE_VERSION = "20"
```

### Problema: API Key não salva

**Solução**:
- Verifique se o navegador permite localStorage
- Tente em modo anônimo
- Limpe cache e cookies

### Problema: Captura de tela não funciona

**Solução**:
- Use HTTPS (obrigatório para getDisplayMedia)
- Teste em Chrome/Edge
- Verifique permissões do navegador

### Problema: Erro CORS

**Solução**:
- Gemini API não tem CORS issues
- Se usar servidor local, use http-server com CORS:
```bash
http-server -p 8000 --cors
```

### Problema: Site não carrega CSS/JS

**Solução**:
```bash
# Verifique estrutura de arquivos
ls -la
# Deve ter: index.html, css/, js/

# Verifique permissões
chmod -R 755 .
```

---

## 📦 Deploy Avançado

### Docker (Opcional)

```dockerfile
# Dockerfile
FROM nginx:alpine

# Copiar arquivos
COPY . /usr/share/nginx/html

# Expor porta
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

```bash
# Build
docker build -t prisma-ia .

# Run
docker run -d -p 8080:80 prisma-ia
```

### Variáveis de Ambiente (Produção)

Para proteger API Keys em produção, use variáveis de ambiente:

**Netlify**:
```bash
# netlify.toml
[build.environment]
  GEMINI_API_KEY = "sua-chave"
```

**Vercel**:
```bash
# vercel.json
{
  "env": {
    "GEMINI_API_KEY": "@gemini-key"
  }
}
```

**GitHub Actions**:
```yaml
# .github/workflows/deploy.yml
env:
  GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
```

---

## ✅ Checklist Pós-Instalação

- [ ] Site está acessível via HTTPS
- [ ] API Key do Gemini configurada
- [ ] Captura de tela funciona
- [ ] Timer sincroniza corretamente
- [ ] Voz anuncia sinais
- [ ] Histórico salva dados
- [ ] Configurações persistem após refresh

---

## 🆘 Precisa de Ajuda?

Se tiver problemas:

1. **Consulte o README.md** (documentação completa)
2. **Verifique os logs do navegador** (F12 > Console)
3. **Abra uma Issue** no GitHub
4. **Contate o suporte**: suporte@prisma-ia.com

---

## 🎉 Instalação Completa!

Parabéns! Seu PRISMA IA está configurado e pronto para uso.

**Próximos passos**:
1. Leia o README.md completo
2. Familiarize-se com a interface
3. Ajuste configurações conforme seu perfil
4. Comece a operar com responsabilidade

---

<div align="center">

**Boa sorte nos seus trades! 🚀📈**

[← Voltar ao README](README.md)

</div>
