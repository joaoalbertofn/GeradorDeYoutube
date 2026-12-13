import { NextRequest, NextResponse } from 'next/server';
import {
  createGeminiClient,
  diagnoseGeminiError,
  getImageModelCandidates,
  resolveGeminiApiKey,
} from '@/lib/geminiClient';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      sloganText = '',
      subtextNote = '',
      niche = '',
      accentColor = '#FF0000',
      iconConcept = '',
      bannerImagePromptEn = '',
      apiKey: customApiKey,
    } = body;

    if (!sloganText) {
      return NextResponse.json({ error: 'Texto do slogan é obrigatório' }, { status: 400 });
    }

    const apiKey = resolveGeminiApiKey(customApiKey);
    const effectiveConcept =
      iconConcept?.trim() ||
      `minimalist glowing icon symbol representing ${niche || 'YouTube strategy'}`;

    const iconPrompt = [
      bannerImagePromptEn?.trim()
        ? `Generate a single centered minimalist glowing 3D/flat emblem icon inspired by: ${bannerImagePromptEn.trim()}`
        : `Generate a single centered minimalist glowing emblem icon of: ${effectiveConcept}.`,
      `Style: Pure solid matte dark charcoal background (#08080A) filling the entire square edge-to-edge so it blends seamlessly onto a dark banner.`,
      `Lighting: Sleek soft neon aura glow in ${accentColor} around the single centered emblem, modern luxury tech aesthetic matching Wes McDowell's minimalist YouTube banner style.`,
      `STRICT RULES: Centered single icon occupying ~55% of frame with generous pure #08080A margin on all sides. Strictly ZERO text, ZERO letters, ZERO numbers, ZERO watermarks, ZERO borders.`,
    ].join('\n');

    if (!apiKey || apiKey.length < 15) {
      return NextResponse.json({
        iconDataUrl: null,
        isRealAI: false,
        aiErrorCode: 'MISSING_KEY',
        aiError: 'Chave Gemini não configurada. Usando ícone vetorial temático do nicho.',
        promptUsed: iconPrompt,
      });
    }

    const ai = createGeminiClient(apiKey);
    const models = getImageModelCandidates();
    let lastDiagnosis = null;

    for (const modelName of models) {
      try {
        const res = await ai.models.generateContent({
          model: modelName,
          contents: iconPrompt,
          config: {
            responseModalities: ['IMAGE'],
            imageConfig: {
              aspectRatio: '1:1',
            },
          },
        });

        const parts = res.candidates?.[0]?.content?.parts || [];
        const imgPart = parts.find((p) => p.inlineData?.data);
        if (imgPart?.inlineData?.data) {
          const mimeType = imgPart.inlineData.mimeType || 'image/png';
          return NextResponse.json({
            iconDataUrl: `data:${mimeType};base64,${imgPart.inlineData.data}`,
            isRealAI: true,
            modelUsed: modelName,
            promptUsed: iconPrompt,
            sloganText,
            subtextNote,
          });
        }
      } catch (err) {
        const diag = diagnoseGeminiError(err);
        lastDiagnosis = diag;
        console.warn(
          `[API /generate-banner] Modelo ${modelName} falhou (${diag.code}):`,
          diag.rawMessage.slice(0, 220)
        );
        if (diag.isFatalKeyError) break;
      }
    }

    return NextResponse.json({
      iconDataUrl: null,
      isRealAI: false,
      aiErrorCode: lastDiagnosis?.code || 'UNKNOWN_ERROR',
      aiError: lastDiagnosis?.messagePt || 'Falha ao gerar ícone do banner por IA.',
      promptUsed: iconPrompt,
    });
  } catch (error: unknown) {
    const diag = diagnoseGeminiError(error);
    console.error('[API /generate-banner] Erro interno:', diag.rawMessage);
    return NextResponse.json(
      { error: diag.messagePt || 'Erro ao gerar banner' },
      { status: 500 }
    );
  }
}
