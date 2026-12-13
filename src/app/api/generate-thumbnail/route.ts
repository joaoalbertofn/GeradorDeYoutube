import { NextRequest, NextResponse } from 'next/server';
import {
  createGeminiClient,
  diagnoseGeminiError,
  getImageModelCandidates,
  resolveGeminiApiKey,
} from '@/lib/geminiClient';
import { ThumbnailRenderMode, VisualDirection } from '@/types';

export const dynamic = 'force-dynamic';

// Unique, curated studio/niche backdrops (8 distinct photos per niche so no 2 videos repeat)
const CONTEXT_BACKGROUNDS: Record<string, string[]> = {
  marketing: [
    'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1533750349088-cd871a92f312?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1280&q=85',
  ],
  financas: [
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1579532537598-459ecdaf39cc?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1565514020179-026b92b84bb6?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1607863680198-23d4b2565df0?auto=format&fit=crop&w=1280&q=85',
  ],
  saude: [
    'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1280&q=85',
  ],
  advocacia: [
    'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1521791055366-0d553872125f?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1280&q=85',
  ],
  odontologia: [
    'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=1280&q=85',
  ],
  tecnologia: [
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1280&q=85',
  ],
  produtividade: [
    'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1280&q=85',
  ],
  default: [
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1280&q=85',
    'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1280&q=85',
  ],
};

function selectNicheCategory(niche: string): string {
  const n = (niche || '').toLowerCase();
  if (n.includes('market') || n.includes('venda') || n.includes('negóci') || n.includes('negoci') || n.includes('youtube')) return 'marketing';
  if (n.includes('finan') || n.includes('invest') || n.includes('dinheiro') || n.includes('patrim')) return 'financas';
  if (n.includes('saúde') || n.includes('saude') || n.includes('nutri') || n.includes('fit') || n.includes('emagre')) return 'saude';
  if (n.includes('advoc') || n.includes('direito') || n.includes('juríd') || n.includes('trabalh')) return 'advocacia';
  if (n.includes('odonto') || n.includes('dent') || n.includes('sorriso')) return 'odontologia';
  if (n.includes('tecnol') || n.includes('program') || n.includes('dev') || n.includes('soft') || /\b(ti|ia)\b/.test(n)) return 'tecnologia';
  if (n.includes('produtiv') || n.includes('desenvolv') || n.includes('foco') || n.includes('rotina')) return 'produtividade';
  return 'default';
}

function buildThumbnailPrompt(params: {
  videoTitle: string;
  thumbnailTextPt: string;
  niche: string;
  imagePromptEn: string;
  hasPhoto: boolean;
  tag: string;
  renderMode: ThumbnailRenderMode;
  visualDirection?: VisualDirection;
}): string {
  const {
    videoTitle,
    thumbnailTextPt,
    niche,
    imagePromptEn,
    hasPhoto,
    tag,
    renderMode,
    visualDirection,
  } = params;

  const palette = visualDirection?.paletteHex || '#DC2626';
  const lighting = visualDirection?.lightingMood || 'Dramatic high-contrast studio rim lighting';
  const studio = visualDirection?.studioStyle || 'Sleek dark YouTube authority studio with shallow depth of field';
  const motifs = visualDirection?.nicheVisualMotifs || `subtle visual cues from ${niche}`;

  const subjectDirective = hasPhoto
    ? 'Use the EXACT person from the attached reference photo as the subject on the RIGHT THIRD of the 16:9 frame (chest-up portrait, sharp focus, preserving facial identity, hair, glasses/features accurately, expressive engaging facial expression matching the video theme, crisp rim light separating them from the background).'
    : `Feature a charismatic, trustworthy Brazilian specialist in ${niche} on the RIGHT THIRD of the 16:9 frame (chest-up portrait, sharp focus, expressive engaging reaction, studio rim light).`;

  const sceneCore = imagePromptEn?.trim()
    ? `Scene direction: ${imagePromptEn.trim()}`
    : `Scene direction: High-converting YouTube video thumbnail representing "${videoTitle}" in the ${niche} niche (${tag}).`;

  if (renderMode === 'full_ai') {
    return [
      'Create a high-CTR, professional 16:9 YouTube thumbnail photograph.',
      subjectDirective,
      sceneCore,
      `Visual cohesion: ${studio}; ${lighting}; accent glow color ${palette}; ${motifs}.`,
      `Typography on the LEFT HALF: Render ultra-bold, condensed, high-contrast uppercase Brazilian Portuguese text reading EXACTLY "${thumbnailTextPt}" (spelled with 100% accuracy, clean white and yellow letters with deep black drop shadow, super legible at mobile size).`,
      'Composition: Rule of thirds, zero clutter, no watermarks, no YouTube UI chrome, photorealistic 8K commercial look.',
    ].join('\n');
  }

  // Hybrid mode (recommended): AI generates spotless 16:9 cinematic scene + expert with clean negative space on left
  return [
    'Create a high-CTR, photorealistic 16:9 YouTube thumbnail background & portrait photograph.',
    subjectDirective,
    sceneCore,
    `Visual cohesion: ${studio}; ${lighting}; accent glow color ${palette}; ${motifs}.`,
    'CRITICAL COMPOSITION RULE: Keep the LEFT 45% of the frame clean, dark, atmospheric negative space with smooth depth-of-field bokeh so bold typography can be placed there cleanly afterward.',
    'STRICT NEGATIVE RULE: Generate ZERO text, ZERO words, ZERO letters, ZERO numbers, ZERO watermarks, ZERO logos, ZERO UI buttons anywhere in the image.',
  ].join('\n');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      videoTitle = '',
      thumbnailTextPt = 'MÉTODO REVELADO',
      niche = 'geral',
      imagePromptEn = '',
      userPhoto = null,
      tag = 'ESTRATÉGIA',
      index = 0,
      apiKey: customApiKey,
      renderMode = 'hybrid',
      visualDirection,
    } = body as {
      videoTitle?: string;
      thumbnailTextPt?: string;
      niche?: string;
      imagePromptEn?: string;
      userPhoto?: string | null;
      tag?: string;
      index?: number;
      apiKey?: string;
      renderMode?: ThumbnailRenderMode;
      visualDirection?: VisualDirection;
    };

    const apiKey = resolveGeminiApiKey(customApiKey);
    const category = selectNicheCategory(niche);
    const bgList = CONTEXT_BACKGROUNDS[category] || CONTEXT_BACKGROUNDS.default;
    // Always use unique index so the 8 videos never share the same fallback photo
    const contextualBgUrl = bgList[Math.abs(Number(index) || 0) % bgList.length];

    if (!apiKey || apiKey.length < 15) {
      return NextResponse.json({
        thumbnailUrl: contextualBgUrl,
        isRealAI: false,
        renderMode,
        needsTextOverlay: true,
        aiErrorCode: 'MISSING_KEY',
        aiError: 'Chave Gemini não configurada.',
      });
    }

    const ai = createGeminiClient(apiKey);
    const modelsToTry = getImageModelCandidates();

    const photoMatch =
      typeof userPhoto === 'string' && userPhoto.startsWith('data:image')
        ? userPhoto.match(/^data:(image\/[\w+.-]+);base64,(.+)$/)
        : null;

    const promptText = buildThumbnailPrompt({
      videoTitle,
      thumbnailTextPt,
      niche,
      imagePromptEn,
      hasPhoto: Boolean(photoMatch),
      tag,
      renderMode,
      visualDirection,
    });

    const contents: Array<string | { inlineData: { mimeType: string; data: string } }> = [];
    if (photoMatch) {
      contents.push({
        inlineData: {
          mimeType: photoMatch[1],
          data: photoMatch[2],
        },
      });
    }
    contents.push(promptText);

    let lastDiagnosis = null;

    for (const modelName of modelsToTry) {
      try {
        const res = await ai.models.generateContent({
          model: modelName,
          contents,
          config: {
            responseModalities: ['IMAGE'],
            imageConfig: {
              aspectRatio: '16:9',
            },
          },
        });

        const parts = res.candidates?.[0]?.content?.parts || [];
        const imgPart = parts.find((p) => p.inlineData?.data);
        if (imgPart?.inlineData?.data) {
          const mimeType = imgPart.inlineData.mimeType || 'image/png';
          return NextResponse.json({
            thumbnailUrl: `data:${mimeType};base64,${imgPart.inlineData.data}`,
            isRealAI: true,
            modelUsed: modelName,
            renderMode,
            needsTextOverlay: renderMode === 'hybrid',
          });
        }
        console.warn(`[API /generate-thumbnail] Modelo ${modelName} respondeu sem inlineData de imagem.`);
      } catch (err) {
        const diag = diagnoseGeminiError(err);
        lastDiagnosis = diag;
        console.warn(
          `[API /generate-thumbnail] Modelo ${modelName} falhou (${diag.code}):`,
          diag.rawMessage.slice(0, 220)
        );
        if (diag.isFatalKeyError) break;
      }
    }

    return NextResponse.json({
      thumbnailUrl: contextualBgUrl,
      isRealAI: false,
      renderMode,
      needsTextOverlay: true,
      aiErrorCode: lastDiagnosis?.code || 'UNKNOWN_ERROR',
      aiError: lastDiagnosis?.messagePt || 'Falha ao gerar thumbnail por IA.',
    });
  } catch (error: unknown) {
    const diag = diagnoseGeminiError(error);
    console.error('[API /generate-thumbnail] Erro interno:', diag.rawMessage);
    return NextResponse.json(
      { error: diag.messagePt || 'Erro ao gerar thumbnail' },
      { status: 500 }
    );
  }
}
