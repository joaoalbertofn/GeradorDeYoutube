# 🎬 YouTube AI Studio — Gerador de Canais Estratégicos

O **YouTube AI Studio** é uma aplicação web de alta conversão projetada para ajudar profissionais, consultores, advogados, médicos, programadores e especialistas de diversos nichos a posicionarem sua autoridade no YouTube de forma automática.

Através de formulários estratégicos, inteligência artificial (Google Gemini) e uma réplica interativa em tempo real da interface do YouTube, a aplicação estrutura a promessa principal do canal, identidade visual, títulos magnéticos de vídeos e gera um dossiê pronto em PDF para o especialista.

---

## ✨ Funcionalidades Atuais (Versão Inicial)

### 📝 1. Formulário Estratégico de Posicionamento
- **Campos Guiados de Alta Conversão**: Coleta de nicho, especialização, principal dor do público, maior desejo, diferenciais de mercado, cliente ideal e mitos do setor.
- **💡 Pop-over de Sugestões Estratégicas por IA**: Sugestões pré-formatadas prontas para uso por nicho (Nutrição/Saúde, Advocacia/Direito, Programação/Tecnologia e Serviços Gerais).
- **🪄 Preenchimento Rápido Demo**: Botão no cabeçalho que preenche instantaneamente o formulário com um caso de teste real para demonstração.
- **💾 Salvamento Automático (LocalStorage Auto-Save)**: Rascunho do formulário e estado do canal mantidos no navegador para evitar perda de dados.

### 🧠 2. Motor de IA Inteligente & Base de Conhecimento
- **Integração com Google Gemini 1.5 Flash**: Prompt especializado de posicionamento estratégico com resposta estruturada em JSON.
- **🔑 Suporte a Chave de API Própria (BYOK)**: Modal de configuração direta no cabeçalho para inserção da chave Gemini pelo usuário.
- **📚 Treinamento Few-Shot Dinâmico (`knowledge-base/`)**: Sistema que lê dinamicamente exemplos em JSON da pasta `knowledge-base/` para guiar o modelo de IA.
- **⚡ Fallback Inteligente Offline**: Motor local integrado que simula a geração com alta qualidade mesmo sem conexão com a API.

### 📺 3. Réplica Interativa do YouTube (Visualização em Tempo Real)
- **Interface Dark Mode Fiel ao YouTube**: Cabeçalho, foto de perfil, handle (`@canal`), contagem de inscritos e botão "Inscrever-se".
- **Capa do Canal (Banner) de Impacto**: Promessa principal e título em caixa alta formatados para banner de autoridade.
- **8 Títulos Magnéticos de Alta Conversão**:
  - Limite rigoroso de 45 a 60 caracteres por título (evita quebras no layout).
  - Tags estratégicas (`ALERTA DE MERCADO`, `ESTRATÉGIA REVELADA`, `PASSO A PASSO`, etc.).
  - Mapeamento visual com tempo de duração, contagem de visualizações e data.
- **🍿 Efeito Popcorn (Revelação de Thumbnails)**: Animação em lote que revela as capas dos vídeos uma a uma com efeito de iluminação e transição suave.

### 📄 4. Exportação e Dossiê Estratégico
- **Modal Dossiê Completo**: Visão geral do posicionamento estratégico e plano de produção.
- **📥 Exportação para PDF**: Geração de documento PDF profissional utilizando `html2pdf.js` acompanhada de efeito de celebração (Confetti).
- **📄 Exportação para TXT**: Download simplificado do plano em texto puro.

### 📱 5. Design Responsivo
- Alternador de abas mobile (*Formulário Estratégico* vs. *Visualização do Canal*) otimizado para navegação fluida em smartphones e tablets.

---

## 🔮 Funcionalidades a Serem Implementadas (Roadmap)

Aqui estão as próximas funcionalidades planejadas para as futuras versões da aplicação:

- [ ] **🖼️ Geração Real de Thumbnails & Banners por IA (ImageGen)**
  - Integração com APIs como Flux, Replicate ou Google Imagen 3 para gerar imagens realistas a partir dos prompts visuais em inglês (`imagePromptEn`) com o rosto do próprio especialista.
- [ ] **📩 Automação de E-mail & Captação de Leads (CRM)**
  - Envio automático do Dossiê Estratégico em PDF diretamente para o e-mail cadastrado usando Resend, ActiveCampaign ou Webhooks (n8n/Make).
  - Integração com banco de dados (Supabase/PostgreSQL) para armazenamento de leads.
- [ ] **✏️ Editor Visual Inline de Capas e Títulos**
  - Edição direta de textos, cores do banner, paletas de gradiente e fontes na própria réplica do YouTube.
- [ ] **📚 Gestor de Base de Conhecimento (UI)**
  - Interface visual para cadastrar novos nichos e exemplos no treinamento few-shot da IA sem precisar editar os arquivos JSON da pasta `/knowledge-base`.
- [ ] **📝 Gerador de Roteiros e Scripts de Vídeos (Módulo 2)**
  - Modal ao clicar em qualquer um dos 8 vídeos gerados para exibir o roteiro completo (Gancho dos primeiros 15s, Introdução, Conteúdo Principal, CTA e Script para Teleprompter).
- [ ] **📊 Dashboard Multicanal & Testes A/B**
  - Painel para salvar múltiplos canais, comparar posicionamentos e testar diferentes promessas de mercado.

---

## 🛠️ Tecnologias Utilizadas

- **Framework**: [Next.js 14 / 15](https://nextjs.org/) (App Router, TypeScript)
- **Estilização**: [Tailwind CSS](https://tailwindcss.com/)
- **Ícones**: [Lucide React](https://lucide.dev/)
- **Integração de IA**: [@google/generative-ai](https://www.npmjs.com/package/@google/generative-ai) (Gemini 1.5 Flash)
- **Geração de PDF**: `html2pdf.js`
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
├── knowledge-base/        # Exemplos JSON para Few-Shot Training da IA
├── src/
│   ├── app/               # Rotas Next.js (App Router & API Route)
│   ├── components/        # Componentes UI (Formulário, Replica YouTube, Header, Modal)
│   ├── hooks/             # Custom Hooks (useFormCache / Auto-Save)
│   ├── lib/               # Lógicas de IA, fallback e leitura de knowledge-base
│   └── types/             # Interfaces e tipos TypeScript
├── .env.example           # Modelo de variáveis de ambiente
├── .gitignore             # Arquivos ignorados pelo Git
└── README.md              # Documentação do projeto
```

---

<p center>Criado com 🚀 para acelerar o crescimento de canais de autoridade no YouTube.</p>
