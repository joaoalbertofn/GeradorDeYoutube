import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { FormData, GeneratedChannel } from '@/types';
import { generateChannelData as generateFallbackData } from '@/lib/aiSimulation';
import { getFormattedKnowledgeBasePrompt } from '@/lib/knowledgeBase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const formData: FormData = body.formData;
    const apiKey: string = body.apiKey || process.env.GEMINI_API_KEY || '';

    if (!formData) {
      return NextResponse.json({ error: 'Dados do formulário inválidos' }, { status: 400 });
    }

    // Load Few-Shot examples from /knowledge-base folder dynamically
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
Com base nos dados estratégicos fornecidos pelo especialista e nos exemplos da nossa base de conhecimento, gere os dados JSON de um canal irresistível.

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

REGRAS DE FORMATAÇÃO E LIMITES CRÍTICOS:
1. Títulos dos Vídeos: Devem ter ENTRE 45 E 60 CARACTERES para caberem perfeitamente em 2 linhas no layout do YouTube sem cortes feios.
2. Prompts de Imagem (English): Para cada vídeo e para o banner, crie uma descrição visual detalhada em inglês (prompt de cena para IA de imagem como Replicate/FaceID), descrevendo a expressão facial do especialista, elementos do nicho e iluminação profissional de estúdio.

Retorne ESTRITAMENTE um JSON com o seguinte formato exato:
{
  "channelName": "Nome do canal (ex: ${formData.fullName} | ${formData.niche})",
  "handle": "@nomedocanal",
  "subscribers": "14,8 mil inscritos",
  "videoCount": "124 vídeos",
  "descriptionShort": "Frase curta persuasiva de boas-vindas ao canal.",
  "descriptionFull": "Descrição completa, estruturada com emojis, tópicos de autoridade, para quem é o canal, diferenciais e chamada para redes sociais.",
  "bannerTitle": "TÍTULO DA CAPA EM CAIXA ALTA",
  "bannerSubtitle": "Promessa principal de valor no banner",
  "bannerImagePromptEn": "High resolution professional youtube channel banner cinematic header for person in niche...",
  "videos": [
    {
      "id": 1,
      "title": "Título magnético com 45 a 60 caracteres exatos",
      "views": "4.892 visualizações",
      "publishedAt": "há 3 dias",
      "duration": "14:25",
      "tag": "ALERTA DE MERCADO",
      "imagePromptEn": "Youtube thumbnail scene of a person with expressive face pointing at a floating chart..."
    }
  ]
}
`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const parsed = JSON.parse(text);

        // Fallback images & gradient
        const fallback = generateFallbackData(formData);
        const mergedChannel: GeneratedChannel = {
          ...parsed,
          bannerGradient: fallback.bannerGradient,
          bannerImagePromptEn: parsed.bannerImagePromptEn || 'Professional YouTube banner background with studio lighting',
          videos: parsed.videos.map((vid: any, idx: number) => ({
            ...vid,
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
