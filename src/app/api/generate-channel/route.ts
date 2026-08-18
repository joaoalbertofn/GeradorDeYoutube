import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { FormData, GeneratedChannel } from '@/types';
import { generateChannelData as generateFallbackData } from '@/lib/aiSimulation';
import { getFormattedKnowledgeBasePrompt } from '@/lib/knowledgeBase';
import { generateBannerImageDataUrl } from '@/lib/bannerImageGenerator';
import { saveLeadToGoogleSheets } from '@/lib/saveLead';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const formData: FormData = body.formData;
    const apiKey: string = body.apiKey || process.env.GEMINI_API_KEY || '';

    if (!formData) {
      return NextResponse.json({ error: 'Dados do formulário inválidos' }, { status: 400 });
    }

    // Save lead to Google Sheets asynchronously (non-blocking for resilient UX)
    saveLeadToGoogleSheets(formData).catch((err) => {
      console.error('⚠️ [API] Erro em background ao salvar lead:', err);
    });

    // Load Few-Shot examples dynamically from /knowledge-base/*.md files
    const kbPrompt = getFormattedKnowledgeBasePrompt();


    // If Gemini API Key is provided, use Google Generative AI
    if (apiKey && apiKey.trim().length > 10) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
          model: 'gemini-1.5-flash',
          generationConfig: { responseMimeType: 'application/json' },
        });

        const prompt = `
Você é um estrategista mundial de crescimento no YouTube e especialista em Posicionamento de Autoridade de Altíssima Conversão.
Com base nos dados estratégicos fornecidos pelo especialista e nas DIRETRIZES DE OURO contidas nos exemplos da nossa base de conhecimento, gere os dados JSON de um canal irresistível.

${kbPrompt}

DADOS DO CLIENTE ATUAL:
- Nome Completo: ${formData.fullName}
- Nicho de Atuação: ${formData.niche}
- Especialização / O que faz: ${formData.specialization}
- Principal Dor do Cliente: ${formData.mainPain}
- Principal Desejo Resolvido: ${formData.mainDesire}
- Diferencial / Pelo que é conhecido(a): ${formData.knownFor}
- Perfil do Cliente Ideal: ${formData.idealClient}
- Maior Mito do Mercado: ${formData.marketMyth}

REGRAS DE NEGÓCIO DA METODOLOGIA (OBRIGATÓRIAS):
1. REGRA DO SLOGAN DO BANNER (bannerSubtitle): DEVE iniciar OBRIGATORIAMENTE com a estrutura "Se inscreva para [desejo principal da audiência]".
   Exemplos de Ouro de Slogan:
   - "Se inscreva para perder 10kg em 90 dias"
   - "Se inscreva para conquistar seus próximos 100 clientes"
   - "Se inscreva para conquistar uma vaga remota"
   - "Se inscreva para se aposentar em 12 meses"

2. REGRA DO PROMPT DE IMAGEM DO BANNER (bannerImagePromptEn): No prompt em inglês para a IA de imagem do banner, inclua a frase do banner e especifique UM ÚNICO elemento simples de ilustração visual relacionado ao método usado para alcançar o desejo ou ao próprio desejo (ex: ícone do YouTube brilhando, ilustração minimalista de fita métrica/balança, ícone minimalista de gráfico subindo ou ícone de código).

3. REGRA DOS TÍTULOS DOS VÍDEOS (title): 
   - Devem ter ESTRITAMENTE ENTRE 45 E 60 CARACTERES para encaixarem perfeitamente em 2 linhas no layout do YouTube sem cortes.
   - Devem ser distribuídos entre os pilares: FAQs do Nicho, Case Real de Sucesso, Quebra de Mitos do Mercado, Método Prático, Aula Prática e Masterclass.

4. REGRA DAS THUMBNAILS (imagePromptEn e thumbnailTextPt): Para cada um dos 8 vídeos:
   - imagePromptEn: crie uma descrição visual detalhada em inglês (prompt para IA de imagem), descrevendo a expressão facial marcante do especialista, elementos visuais do nicho e iluminação profissional de estúdio.
   - thumbnailTextPt: crie uma expressão impactante de 2 a 3 PALAVRAS EM PORTUGUÊS (em caixa alta) para ser renderizada na thumbnail como texto principal em destaque (ex: "O GRANDE ERRO", "VENDAS 10X", "NÃO FAÇA ISSO", "SECRETO!").

5. REGRA DE OURO DE TOM DE VOZ (1ª PESSOA DO SINGULAR - ESPECIALISTA / PROFISSIONAL LIBERAL):
   - O proprietário do canal é um profissional liberal/expert individual (consultor, médico, advogado, nutricionista, dev, mentor).
   - NUNCA use linguagem corporativa ou no plural como "Nós", "Ajudamos", "Entregamos", "Estamos prontos", "Nossa equipe", "O que entregamos".
   - Use ESTRITAMENTE a 1ª pessoa do singular ("Eu", "Te ajudo a", "Eu te entrego", "Meu método", "Possuo a solução para", "Te mostro como").
   - A fala na descrição DEVE transmitir autoridade individual: "Eu sou a solução para o seu problema", "Possuo o método definitivo", "Te entrego o caminho prático".

6. ESTRUTURA OBRIGATÓRIA DA DESCRIÇÃO DO CANAL (descriptionFull):
   - Boas-vindas em 1ª pessoa: "Bem-vindo(a) ao meu canal oficial! Eu sou [Nome]..."
   - 🚀 MEU POSICIONAMENTO ESTRATÉGICO: "Te ajudo a [desejo/superar dor]..."
   - 📌 A GRANDE TRANSFORMAÇÃO QUE TE ENTREGO: Tópicos usando "Como eu te ajudo a..." / "Como você alcança..."
   - 🎯 PARA QUEM É ESTE CANAL: "Para você que é [perfil do cliente ideal]..."
   - 💡 MEU DIFERENCIAL & METODOLOGIA: "Possuo o método [diferencial/método]..." ou "Meu foco é..."
   - 🔔 Chamada em 1ª pessoa para se inscrever.
   - 📱 REDES SOCIAIS E CONTATO (Instagram, E-mail, Mentoria/Link).

Retorne ESTRITAMENTE um JSON com o formato exato abaixo:
{
  "channelName": "NOME COMPLETO | NICHO EM CAIXA ALTA",
  "handle": "@nomedocanal",
  "subscribers": "14,8 mil inscritos",
  "videoCount": "124 vídeos",
  "descriptionShort": "Frase curta persuasiva de boas-vindas ao meu canal com autoridade em 1ª pessoa (ex: Eu sou [Nome] e te ajudo a...).",
  "descriptionFull": "Descrição completa em 1ª pessoa do singular (Eu, Te ajudo a, Eu te entrego, Meu método), estruturada com emojis, tópicos de autoridade, para quem é o canal, diferenciais e chamada para redes sociais.",
  "bannerTitle": "NOME | ESPECIALIZAÇÃO PRINCIPAL EM CAIXA ALTA",
  "bannerSubtitle": "Se inscreva para [Desejo Principal da Audiência]",
  "bannerImagePromptEn": "Minimalist dark YouTube channel banner header, text reading 'Se inscreva para [desejo]', single simple glowing icon illustration related to method on the right side...",
  "videos": [
    {
      "id": 1,
      "title": "Título magnético irresistível de 45 a 60 caracteres exatos",
      "views": "4.892 visualizações",
      "publishedAt": "há 3 dias",
      "duration": "14:25",
      "tag": "ALERTA DE MERCADO",
      "thumbnailTextPt": "TEXTO EM CAIXA ALTA",
      "imagePromptEn": "YouTube thumbnail scene of a person with expressive face pointing at floating visual element..."
    }
  ]
}
`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const parsed = JSON.parse(text);

        // Fallback images & gradient & banner URL
        const fallback = generateFallbackData(formData);
        const generatedBannerUrl = generateBannerImageDataUrl({
          sloganText: parsed.bannerSubtitle || 'Se inscreva para conquistar seus próximos 100 clientes',
          subtextNote: parsed.bannerNote || '(Te mostro a estratégia exata passo a passo)',
          niche: formData.niche,
        });

        const mergedChannel: GeneratedChannel = {
          ...parsed,
          bannerUrl: parsed.bannerUrl || generatedBannerUrl,
          bannerGradient: fallback.bannerGradient,
          bannerImagePromptEn: parsed.bannerImagePromptEn || 'Professional YouTube banner background with studio lighting',
          videos: parsed.videos.map((vid: any, idx: number) => ({
            ...vid,
            thumbnailTextPt: vid.thumbnailTextPt || fallback.videos[idx % fallback.videos.length]?.thumbnailTextPt || 'MÉTODO REVELADO',
            thumbnailUrl: fallback.videos[idx % fallback.videos.length]?.thumbnailUrl,
            isThumbnailRevealed: false,
          })),
        };

        return NextResponse.json({ channel: mergedChannel, isRealAI: true });
      } catch (geminiError: any) {
        console.warn('Gemini API call warning, fallback to intelligent simulation:', geminiError?.message);
      }
    }

    // Fallback to intelligent local generator
    const channel = generateFallbackData(formData);
    return NextResponse.json({ channel, isRealAI: false });

  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro interno ao gerar canal' }, { status: 500 });
  }
}
