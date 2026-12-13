import { NextRequest, NextResponse } from 'next/server';
import { FormData, GeneratedChannel, VideoItem } from '@/types';
import {
  generateChannelData as generateFallbackData,
  getGradientByNiche,
  getVisualDirectionByNiche,
} from '@/lib/aiSimulation';
import { getFormattedKnowledgeBasePrompt } from '@/lib/knowledgeBase';
import { saveLeadToGoogleSheets } from '@/lib/saveLead';
import {
  createGeminiClient,
  diagnoseGeminiError,
  getTextModelCandidates,
  resolveGeminiApiKey,
} from '@/lib/geminiClient';
import {
  ChannelResponseSchema,
  extractJsonFromText,
  GEMINI_CHANNEL_RESPONSE_SCHEMA,
  normalizeBannerNote,
  normalizeBannerSubtitle,
  normalizeThumbnailText,
} from '@/lib/channelSchema';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const formData: FormData = body.formData;
    const apiKey = resolveGeminiApiKey(body.apiKey);

    if (!formData || !formData.fullName || !formData.niche) {
      return NextResponse.json(
        { error: 'Preencha pelo menos Nome Completo e Nicho de Atuação.' },
        { status: 400 }
      );
    }

    // Save lead asynchronously (non-blocking)
    saveLeadToGoogleSheets(formData).catch((err) => {
      console.error('⚠️ [API] Erro em background ao salvar lead:', err);
    });

    const fallback = generateFallbackData(formData);

    if (!apiKey || apiKey.length < 15) {
      return NextResponse.json({
        channel: {
          ...fallback,
          isRealAI: false,
          aiErrorCode: 'MISSING_KEY',
          aiWarning:
            'Nenhuma chave Gemini configurada. Exibindo geração local. Clique em "API Key" no topo para ativar a IA real.',
        },
        isRealAI: false,
        aiErrorCode: 'MISSING_KEY',
        aiWarning:
          'Nenhuma chave Gemini configurada. Exibindo geração local. Clique em "API Key" no topo para ativar a IA real.',
      });
    }

    const kbPrompt = getFormattedKnowledgeBasePrompt(formData.niche, formData.specialization);
    const prompt = `
Você é um estrategista mundial de crescimento no YouTube e diretor criativo especialista em Posicionamento de Autoridade de Altíssima Conversão.
Com base nos dados estratégicos fornecidos pelo especialista abaixo, crie a estratégia completa, identidade visual coesa e os 8 vídeos iniciais do canal.

${kbPrompt}

DADOS REAIS DO ESPECIALISTA ATUAL (RESPEITE 100% O NICHO E AS PALAVRAS DESTE CLIENTE — NUNCA MISTURE COM OUTROS NICHOS):
- Nome Completo: ${formData.fullName}
- Nicho de Atuação: ${formData.niche}
- Especialização / O que faz: ${formData.specialization}
- Principal Dor do Cliente: ${formData.mainPain}
- Principal Desejo Resolvido: ${formData.mainDesire}
- Diferencial / Pelo que é conhecido(a): ${formData.knownFor}
- Perfil do Cliente Ideal: ${formData.idealClient}
- Maior Mito do Mercado: ${formData.marketMyth}
- Website: ${formData.website || 'Não informado'}
- Instagram: ${formData.instagram || 'Não informado'}

REGRAS OBRIGATÓRIAS DA METODOLOGIA:
1. SLOGAN DO BANNER (bannerSubtitle): DEVE começar obrigatoriamente com "Se inscreva para [desejo principal concreto da audiência]", curto e direto (máx. 62 caracteres).
2. SUBNOTA DO BANNER (bannerNote): Uma frase curta entre parênteses em 1ª pessoa do singular reforçando o método (ex: "(Te mostro o passo a passo exato sem dietas malucas)").
3. ÍCONE DO BANNER (bannerIconConcept + bannerImagePromptEn): Defina UM ÚNICO ícone/símbolo minimalista que represente o nicho/método do especialista (NÃO use ícone do YouTube se o nicho for Nutrição, Finanças, Advocacia, Odontologia, Tecnologia ou Produtividade!). No bannerImagePromptEn, descreva esse ícone minimalista iluminado isolado sobre fundo escuro fosco #08080A, SEM TEXTO.
4. EXATAMENTE 8 VÍDEOS ESTRATÉGICOS (videos):
   - Cada título (title) deve ter ESTRITAMENTE entre 45 e 60 caracteres para caber em 2 linhas no YouTube sem cortes.
   - Cubra 8 pilares distintos: QUEBRA DE MITO, DOR URGENTE, MÉTODO REVELADO, FAQ DO NICHO, CASE REAL, AULA PRÁTICA, ERRO FATAL e MASTERCLASS.
   - 100% focado no nicho "${formData.niche}" — NUNCA fale de "Instagram", "tráfego pago" ou "vender no YouTube" a menos que o nicho do especialista seja Marketing Digital!
5. THUMBNAILS CINEMATOGRÁFICAS (thumbnailTextPt e imagePromptEn):
   - thumbnailTextPt: 2 a 3 PALAVRAS EM PORTUGUÊS EM CAIXA ALTA de altíssimo impacto que complementam (sem repetir literalmente) o título.
   - imagePromptEn: Prompt visual extremamente detalhado em INGLÊS para geração de imagem 16:9 fotorrealista:
     * Especialista posicionado no TERÇO DIREITO com expressão facial marcante coerente com o tema do vídeo.
     * Cenário de estúdio escuro sofisticado e 1–2 elementos visuais concretos do nicho "${formData.niche}".
     * Terço ESQUERDO com fundo escuro limpo (negative space) para receber tipografia depois.
     * Termine explicitamente com "strictly NO text, NO words, NO letters, NO logos".
6. DIREÇÃO VISUAL COESA (visualDirection): Defina uma paleta hexadecimal (paletteHex e secondaryHex), iluminação e estética de estúdio que unifiquem visualmente as 8 thumbnails do canal.
7. TOM DE VOZ (1ª PESSOA DO SINGULAR):
   - NUNCA use "Nós", "Ajudamos", "Entregamos", "Nossa equipe".
   - Use ESTRITAMENTE "Eu", "Te ajudo a", "Eu te entrego", "Meu método", "Te mostro como".
8. DESCRIÇÃO COMPLETA (descriptionFull): Estruture com boas-vindas em 1ª pessoa, 🚀 MEU POSICIONAMENTO ESTRATÉGICO, 📌 A GRANDE TRANSFORMAÇÃO QUE EU TE ENTREGO, 🎯 PARA QUEM É ESTE CANAL, 💡 MEU DIFERENCIAL & METODOLOGIA, 🔔 CTA para inscrição e 📱 REDES SOCIAIS E CONTATO (usando os dados reais de e-mail, Instagram e website informados).
`.trim();

    const ai = createGeminiClient(apiKey);
    const modelCandidates = getTextModelCandidates();
    let lastDiagnosis = null;

    for (const modelName of modelCandidates) {
      try {
        const result = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: GEMINI_CHANNEL_RESPONSE_SCHEMA,
            temperature: 0.75,
          },
        });

        const rawText = result.text || '';
        if (!rawText.trim()) {
          throw new Error('Resposta vazia retornada pelo modelo Gemini.');
        }

        const jsonStr = extractJsonFromText(rawText);
        const parsedJson = JSON.parse(jsonStr);
        const validated = ChannelResponseSchema.parse(parsedJson);

        const visualDirection = validated.visualDirection || getVisualDirectionByNiche(formData.niche);
        const normalizedVideos: VideoItem[] = validated.videos.slice(0, 8).map((vid, idx) => ({
          id: idx + 1,
          title: vid.title.trim(),
          views: vid.views || fallback.videos[idx]?.views || '5.420 visualizações',
          publishedAt: vid.publishedAt || fallback.videos[idx]?.publishedAt || 'há 1 semana',
          duration: vid.duration || fallback.videos[idx]?.duration || '15:20',
          tag: (vid.tag || 'ESTRATÉGIA').toUpperCase().trim(),
          thumbnailTextPt: normalizeThumbnailText(vid.thumbnailTextPt),
          imagePromptEn: vid.imagePromptEn.trim(),
          thumbnailUrl: undefined,
          isThumbnailRevealed: false,
          thumbnailStatus: 'idle' as const,
          thumbnailIsRealAI: false,
        }));

        // Pad to 8 videos if model returned fewer
        while (normalizedVideos.length < 8) {
          const idx = normalizedVideos.length;
          normalizedVideos.push({
            ...fallback.videos[idx],
            id: idx + 1,
            thumbnailStatus: 'idle' as const,
            thumbnailIsRealAI: false,
            thumbnailUrl: undefined,
            isThumbnailRevealed: false,
          });
        }

        const mergedChannel: GeneratedChannel = {
          channelName: validated.channelName.trim(),
          handle: validated.handle.startsWith('@') ? validated.handle.trim() : `@${validated.handle.trim()}`,
          subscribers: validated.subscribers,
          videoCount: validated.videoCount,
          totalViews: validated.totalViews,
          joinedDate: validated.joinedDate,
          country: validated.country || 'Brasil',
          email: formData.email?.trim() || undefined,
          website: formData.website?.trim() || undefined,
          instagram: formData.instagram?.trim() || undefined,
          descriptionShort: validated.descriptionShort.trim(),
          descriptionFull: validated.descriptionFull.trim(),
          bannerTitle: validated.bannerTitle.trim(),
          bannerSubtitle: normalizeBannerSubtitle(validated.bannerSubtitle),
          bannerNote: normalizeBannerNote(validated.bannerNote),
          bannerAccentColor: validated.bannerAccentColor || visualDirection.paletteHex,
          bannerIconConcept: validated.bannerIconConcept,
          bannerImagePromptEn: validated.bannerImagePromptEn,
          bannerGradient: getGradientByNiche(formData.niche),
          bannerUrl: undefined,
          bannerStatus: 'idle',
          bannerIsRealAI: false,
          visualDirection,
          isRealAI: true,
          textModelUsed: modelName,
          videos: normalizedVideos,
        };

        return NextResponse.json({
          channel: mergedChannel,
          isRealAI: true,
          modelUsed: modelName,
        });
      } catch (err) {
        const diag = diagnoseGeminiError(err);
        lastDiagnosis = diag;
        console.warn(`[API /generate-channel] Modelo ${modelName} falhou (${diag.code}):`, diag.rawMessage.slice(0, 220));
        if (diag.isFatalKeyError) break;
      }
    }

    const warningMessage =
      lastDiagnosis?.messagePt || 'Falha ao conectar à IA Gemini. Exibindo geração local de contingência.';

    return NextResponse.json({
      channel: {
        ...fallback,
        isRealAI: false,
        aiWarning: warningMessage,
        aiErrorCode: lastDiagnosis?.code || 'UNKNOWN_ERROR',
      },
      isRealAI: false,
      aiWarning: warningMessage,
      aiErrorCode: lastDiagnosis?.code || 'UNKNOWN_ERROR',
    });
  } catch (error: unknown) {
    const diag = diagnoseGeminiError(error);
    console.error('[API /generate-channel] Erro interno:', diag.rawMessage);
    return NextResponse.json(
      { error: diag.messagePt || 'Erro interno ao gerar canal' },
      { status: 500 }
    );
  }
}
