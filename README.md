# 🎬 YouTube AI Studio — Gerador de Canais Estratégicos

O **YouTube AI Studio** é uma aplicação web de alta conversão projetada para ajudar profissionais, consultores, advogados, médicos, programadores e especialistas de diversos nichos a posicionarem sua autoridade no YouTube de forma automática.

Através de formulários estratégicos, inteligência artificial (Google Gemini) e uma réplica interativa em tempo real da interface do YouTube, a aplicação estrutura a promessa principal do canal, identidade visual, capas (banners e thumbnails) personalizadas e gera um dossiê pronto em PDF para o especialista.

---

## ✨ Funcionalidades Atuais

### 📝 1. Formulário Estratégico de Posicionamento & Captura de Leads
- **Campos Guiados de Alta Conversão**: Coleta de nicho, especialização, principal dor do público, maior desejo, diferenciais de mercado, cliente ideal, mitos do setor, foto do especialista e links/redes sociais (Instagram e Website).
- **💡 Pop-over de Sugestões Estratégicas por IA**: Sugestões pré-formatadas prontas para uso por nicho (Nutrição/Saúde, Advocacia/Direito, Programação/Tecnologia e Serviços Gerais).
- **🪄 Preenchimento Rápido Demo**: Botão no cabeçalho que preenche instantaneamente o formulário com um caso de teste real para demonstração.
- **💾 Salvamento Automático (LocalStorage Auto-Save)**: Rascunho do formulário e estado do canal mantidos no navegador para evitar perda de dados.
- **📩 Captura & Gestão de Leads (`saveLead`)**: Estrutura preparada para salvar e persistir os dados dos especialistas (e-mail, redes, respostas do formulário).

### 🧠 2. Motor de IA Inteligente & Base de Conhecimento Multi-Nicho
- **Integração com Google Gemini 1.5 Flash**: Prompt especializado de posicionamento estratégico com resposta estruturada em JSON.
- **🔑 Suporte a Chave de API Própria (BYOK)**: Modal de configuração direta no cabeçalho para inserção da chave Gemini pelo usuário.
- **📚 Base de Conhecimento Markdown (`knowledge-base/*.md`)**: Leitura dinâmica e recursiva de diretrizes de ouro em Markdown para 6 nichos estratégicos (Marketing Digital, Nutrição, Finanças, Advocacia, Odontologia e Tecnologia), servindo como treinamento *few-shot* de alta precisão.
- **⚡ Fallback Inteligente Offline**: Motor local integrado que simula a geração com alta qualidade mesmo sem conexão com a API.

### 📺 3. Réplica Interativa do YouTube & Geração Dinâmica de Imagens
- **Interface Dark Mode Fiel ao YouTube**: Cabeçalho, foto de perfil, handle (`@canal`), contagem de inscritos e botão "Inscrever-se".
- **🎨 Gerador Interno de Banners e Thumbnails (HTML Canvas / Data URL)**:
  - Geração automática de capas visuais com promessa do canal, slogans, tags estratégicas e texto em destaque.
  - Inserção da foto real do especialista diretamente nas thumbnails dos vídeos.
  - Endpoints dedicados (`/api/generate-banner` e `/api/generate-thumbnail`).
- **ℹ️ Modal "Sobre" o Canal (YouTube About Modal)**: Réplica completa da aba "Sobre" com estatísticas (data de criação, total de visualizações, país), links de Instagram/Website e e-mail comercial.
- **8 Títulos Magnéticos de Alta Conversão**:
  - Limite rigoroso de 45 a 60 caracteres por título (evita quebras no layout).
  - Tags estratégicas (`ALERTA DE MERCADO`, `ESTRATÉGIA REVELADA`, `PASSO A PASSO`, etc.).
  - Mapeamento visual com tempo de duração, contagem de visualizações e data.
- **🍿 Efeito Popcorn (Revelação de Thumbnails)**: Animação em lote que revela as capas dos vídeos uma a uma com efeito de iluminação e transição suave.

### 📄 4. Exportação e Dossiê Estratégico em PDF
- **Modal Dossiê Completo**: Visão geral do posicionamento estratégico e plano de produção.
- **🖼️ Template Paginado de Alta Definição (`PDFDocumentTemplate.tsx`)**: Layout visual rico em PDF incluindo capas, visualização dos 8 vídeos, estatísticas do canal, pilares de conteúdo e recomendações práticas (`pdfConfig.ts`).
- **📥 Exportação em PDF & TXT**: Download direto com suporte a `html2pdf.js` e animação de celebração com confetes (`canvas-confetti`).

### 📱 5. Design Responsivo
- Alternador de abas mobile (*Formulário Estratégico* vs. *Visualização do Canal*) otimizado para navegação fluida em smartphones e tablets.

---

## 🔮 Funcionalidades a Serem Implementadas (Roadmap)

- [x] **🖼️ Geração Dinâmica de Banners e Thumbnails com Foto do Especialista**
- [x] **ℹ️ Modal "Sobre" com Links Redes Sociais e Métricas Fictícias de Autoridade**
- [x] **📄 Template de PDF Profissional Formatado com Estatísticas e Miniaturas**
- [ ] **🤖 Integração com Modelos de Difusão Externa (Imagen 3 / Flux)**
  - Suporte opcional a geração de arte por difusão via API para estilos artísticos ou fotorrealistas ultra-avançados.
- [ ] **📩 Automação de E-mail CRM (Resend / ActiveCampaign)**
  - Disparo automático do PDF Dossiê para o e-mail do lead após o preenchimento.
- [ ] **✏️ Editor Visual Inline de Capas e Títulos**
  - Edição direta de textos, cores do banner, paletas de gradiente e fontes na própria réplica do YouTube.
- [ ] **📝 Gerador de Roteiros e Scripts de Vídeos (Módulo 2)**
  - Modal ao clicar em qualquer um dos 8 vídeos gerados para exibir o roteiro completo (Gancho dos primeiros 15s, Introdução, Conteúdo Principal, CTA e Script para Teleprompter).

---

## 🛠️ Tecnologias Utilizadas

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router, TypeScript)
- **Estilização**: [Tailwind CSS](https://tailwindcss.com/)
- **Ícones**: [Lucide React](https://lucide.dev/)
- **Integração de IA**: [@google/generative-ai](https://www.npmjs.com/package/@google/generative-ai) (Gemini 1.5 Flash)
- **Geração de Imagens**: HTML Canvas & SVG Data URLs (Motor nativo + API Routes)
- **Geração de PDF**: `html2pdf.js` com suporte a templates React renderizados em HTML
- **Efeitos de Animação**: `canvas-confetti`

---

## 🚀 Como Executar o Projeto Localmente

1. **Clone o repositório**:
   ```bash
   git clone https://github.com/joaoalbertofn/GeradorDeYoutube.git
   cd GeradorDeYoutube
   ```

2. **Instale as dependências**:
   ```bash
   npm install
   ```

3. **Configuração de Variáveis de Ambiente (Opcional)**:
   Copie o arquivo `.env.example` para `.env.local` e insira sua chave da API do Gemini (ou configure diretamente na interface do app):
   ```bash
   cp .env.example .env.local
   ```

4. **Execute o servidor de desenvolvimento**:
   ```bash
   npm run dev
   ```

5. **Acesse a aplicação**:
   Abra [http://localhost:3000](http://localhost:3000) no seu navegador.

---

## 📁 Estrutura do Projeto

```
GeradorDeYoutube/
├── docs/                  # Especificações técnicas (ex: pdf_export_spec.md)
├── knowledge-base/        # Diretrizes de Ouro em Markdown (.md) para Few-Shot Training da IA
├── src/
│   ├── app/               # App Router & Endpoints de API (/api/generate-channel, /generate-banner, /generate-thumbnail)
│   ├── components/        # Componentes UI (Formulário, Réplica YouTube, Modais e PDF Template)
│   │   ├── pdf/           # Template de renderização do Dossiê em PDF
│   │   └── preview/       # Componentes da Réplica do YouTube (Banner, Header, Grid, AboutModal, DossierModal)
│   ├── config/            # Configurações do sistema (ex: pdfConfig.ts)
│   ├── hooks/             # Custom Hooks (useFormCache / Auto-Save)
│   ├── lib/               # Motores de IA, fallback, geradores de imagem (Canvas) e saveLead
│   └── types/             # Interfaces e tipos TypeScript
├── .env.example           # Modelo de variáveis de ambiente
├── .gitignore             # Arquivos ignorados pelo Git
└── README.md              # Documentação do projeto
```

---

<p align="center">Criado com 🚀 para acelerar o crescimento de canais de autoridade no YouTube.</p>
