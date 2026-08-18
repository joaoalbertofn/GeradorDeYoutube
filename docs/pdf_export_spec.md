# Especificação Técnica e Estrutural do PDF Exportado (Dossier do Canal)

Este documento define a estrutura, visual e estratégia de controle para a exportação em PDF do **Dossiê Estratégico de Canal do YouTube**.

---

## 1. Objetivos do Dossiê em PDF

- **Autoridade e Profissionalismo**: Entregar um relatório visualmente impecável, parecendo uma consultoria estratégica personalizada.
- **Previsualização Realista**: Exibir na 1ª página como o canal ficará visualmente (Banner, Foto de Perfil, Nome, Handle e Métricas).
- **Entregável Prático**: Lista ordenada dos 8 títulos magnéticos prontos para gravação.
- **Conversão de Clientes (Pitch de Vendas)**: Conectar o resultado da ferramenta a uma oferta de acompanhamento/consultoria individual, reforçada com prova social (caso de sucesso de aluno).

---

## 2. Arquitetura das Páginas (Layout A4)

O PDF é projetado no formato **A4 Portrait** (210mm x 297mm), com margens controladas e quebra de página explícita (`page-break-after: always`).

```
+-------------------------------------------------------+
| PÁGINA 1: VISUAL DO CANAL & TÍTULOS MAGNÉTICOS        |
| - Cabeçalho Executivo (Cliente, Nicho, Data)          |
| - Mockup do YouTube (Banner + Perfil + Métricas)      |
| - Tabela/Grid dos 8 Títulos de Alta Conversão         |
+-------------------------------------------------------+
| QUEBRA DE PÁGINA (page-break-after: always)           |
+-------------------------------------------------------+
| PÁGINA 2: DIRETRIIZES, CASO DE SUCESSO & CONSULTORIA  |
| - Diretrizes da IA para Gravação e Publicação         |
| - Card Dinâmico: Caso de Sucesso de Aluno (Prova)     |
| - Banner de Agendamento: Consultoria Individual (CTA) |
| - QR Code + Botão/Link Clicável para Agendamento      |
+-------------------------------------------------------+
```

### Detalhamento da Página 1
1. **Header do Relatório**:
   - Logo / Badge: "DOSSIÊ ESTRATÉGICO YOUTUBE | GERADO VIA IA"
   - Dados do Especialista: Nome, E-mail, Nicho e Especialização.
2. **Preview Visual do Canal (YouTube Mockup)**:
   - Capa / Banner com gradiente ou imagem gerada e os textos (`bannerTitle` e `bannerSubtitle`).
   - Avatar / Foto de Perfil redonda.
   - Nome do Canal e `@handle`.
   - Métricas (ex: Inscreveu-se, Vídeos previstos, Visualizações estimadas).
3. **Grade dos 8 Títulos Magnéticos**:
   - Numeração de 1 a 8.
   - Título do Vídeo.
   - Tag de Categoria (ex: *Atração*, *Retenção*, *Conversão*).
   - Duração estimada.

### Detalhamento da Página 2
1. **Plano de Ação e Produção (Diretrizes IA)**:
   - Frequência ideal de publicação.
   - Estrutura dos primeiros 15 segundos (Hook).
   - Posicionamento da chamada para ação nos vídeos.
2. **Seção "Caso de Sucesso de Aluno" (Dinâmica)**:
   - Foto do Aluno / Avatar.
   - Nome e Nicho do Aluno.
   - Resultado Alcançado (ex: *"Gerou R$ 45.000 em vendas nos primeiros 90 dias com estratégia de canal magnético"*).
   - Depoimento em aspas.
3. **Seção de Oferta & Agendamento (CTA Consultoria)**:
   - Título: *"Quer Atrair Clientes Organicamente com Acompanhamento Individual?"*
   - Texto Explicativo da Consultoria / Mentoria.
   - Botão Clicável no PDF: `[ Agendar Minha Consultoria Estratégica ]`.
   - **QR Code Integrado**: Para leitura via celular caso o PDF seja impresso ou lido em tela secundária.

---

## 3. Estratégia de Controle e Personalização Dinâmica

Para garantir que a estrutura do PDF possa **mudar, crescer e ser facilmente configurada** sem refatorar o componente de renderização a cada alteração, adotamos o padrão **Config-Driven PDF Generation**.

### 3.1. Arquivo de Configuração (`src/config/pdfConfig.ts`)

Criamos um arquivo de configuração centralizado que permite ao usuário ou administrador:
- Alterar as informações do Caso de Sucesso (ou cadastrar múltiplos casos para alternar por nicho).
- Alterar o Link de Agendamento da Consultoria (Calendly, WhatsApp, Typeform, etc.).
- Ativar/Desativar seções dinâmicas (ex: `showStudentCase: true`, `showConsultingCTA: true`).
- Personalizar cores de destaque (branding) e textos de apoio.

```typescript
export interface StudentCase {
  id: string;
  name: string;
  niche: string;
  result: string;
  testimonial: string;
  avatarUrl?: string;
}

export interface PDFExportConfig {
  branding: {
    primaryColor: string; // Ex: '#DC2626' (Vermelho YouTube)
    accentColor: string;  // Ex: '#F59E0B' (Âmbar/Dourado)
    showLogo: boolean;
  };
  studentCase: {
    enabled: boolean;
    activeCase: StudentCase;
  };
  consultingCTA: {
    enabled: boolean;
    title: string;
    description: string;
    buttonText: string;
    bookingUrl: string;
    qrCodeEnabled: boolean;
  };
}
```

### 3.2. Estratégia de Renderização (HTML/Tailwind Print Template)

1. **Contêiner Dedicado de Impressão (`PDFDocumentTemplate.tsx`)**:
   - Componente React invisível na tela normal, mas montado no momento da exportação com dimensões exatas em milímetros (`w-[210mm]`).
   - Evita problemas de responsividade do modal na tela afetando o layout da página impressa.
2. **Controle Estrito de Quebra de Página**:
   - Classes CSS como `break-after-page` e `page-break-inside-avoid` garantem que o banner de consultoria não fique cortado ao meio entre páginas.
3. **Preservação de Visualização em Alta Resolução**:
   - `html2canvas` configurado com `scale: 2` e `useCORS: true` para renderizar imagens de perfil e banners com nitidez cristalina.
   - Links HTML mantidos clicáveis ou backup via QR Code.

---

## 4. Próximos Passos para Implementação

1. **Criar Configuração**: Implementar `src/config/pdfConfig.ts` com dados padrão editáveis.
2. **Criar Componente Template A4**: Construir `src/components/pdf/PDFDocumentTemplate.tsx` com visualização de 2 páginas.
3. **Integrar QR Code**: Adicionar geração de QR Code dinâmico para o link da consultoria.
4. **Atualizar `DossierModal.tsx`**: Fazer a ponte entre os dados do canal gerados e a nova estrutura do PDF.
