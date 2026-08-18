import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const CONTEXT_BACKGROUNDS: Record<string, string[]> = {
  marketing: [
    'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80', // Meeting/Strategy
    'https://images.unsplash.com/photo-1533750349088-cd871a92f312?auto=format&fit=crop&w=800&q=80', // Laptop analytics
    'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80', // Presentation
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80', // Team/Client
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80', // Planning desk
    'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?auto=format&fit=crop&w=800&q=80', // Whiteboard/Workspace
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80', // Professional studio
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80', // Growth charts
  ],
  financas: [
    'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1579532537598-459ecdaf39cc?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1565514020179-026b92b84bb6?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1607863680198-23d4b2565df0?auto=format&fit=crop&w=800&q=80',
  ],
  saude: [
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
  ],
  default: [
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=800&q=80',
  ],
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      videoTitle = '',
      thumbnailTextPt = '',
      niche = 'geral',
      imagePromptEn = '',
      userPhoto = null,
      tag = 'ESTRATÉGIA',
      index = 0,
      apiKey: customApiKey,
    } = body;

    const apiKey = customApiKey || process.env.GEMINI_API_KEY || '';
    const textOverlay = thumbnailTextPt || 'MÉTODO REVELADO';

    // Select topic-relevant contextual background image
    const n = niche.toLowerCase();
    let category = 'default';
    if (n.includes('finan') || n.includes('invest') || n.includes('dinheiro')) category = 'financas';
    else if (n.includes('saúde') || n.includes('nutri') || n.includes('fit')) category = 'saude';
    else if (n.includes('market') || n.includes('venda') || n.includes('negóci')) category = 'marketing';

    const bgList = CONTEXT_BACKGROUNDS[category] || CONTEXT_BACKGROUNDS.default;
    
    // Topic keyword matching
    const titleLower = (videoTitle + ' ' + textOverlay + ' ' + tag).toLowerCase();
    let bgIdx = Math.abs(index) % bgList.length;
    if (titleLower.includes('mito') || titleLower.includes('erro') || titleLower.includes('alerta')) bgIdx = 0;
    else if (titleLower.includes('vendas') || titleLower.includes('cliente') || titleLower.includes('tráfego')) bgIdx = 1;
    else if (titleLower.includes('semana') || titleLower.includes('passo') || titleLower.includes('planej')) bgIdx = 4;
    else if (titleLower.includes('aula') || titleLower.includes('método') || titleLower.includes('prática')) bgIdx = 5;
    else if (titleLower.includes('masterclass') || titleLower.includes('guia') || titleLower.includes('definitivo')) bgIdx = 6;

    const contextualBgUrl = bgList[bgIdx];

    // Attempt Gemini AI Image Generation if API Key is available
    if (apiKey && apiKey.trim().length > 10) {
      const modelsToTry = ['gemini-2.5-flash-image', 'nano-banana-pro-preview', 'gemini-3.1-flash-image'];

      for (const modelName of modelsToTry) {
        try {
          const hasPhoto = userPhoto && typeof userPhoto === 'string' && userPhoto.startsWith('data:image');
          const parts: any[] = [];

          if (hasPhoto) {
            const match = userPhoto.match(/^data:(image\/\w+);base64,(.+)$/);
            if (match) {
              parts.push({
                inlineData: {
                  mimeType: match[1],
                  data: match[2],
                },
              });
            }
          }

          parts.push({
            text: `High conversion 16:9 YouTube video thumbnail in Wes McDowell dark studio aesthetic for video titled "${videoTitle}". Feature the expert face from photo on the right side, with bold uppercase Portuguese text reading "${textOverlay}".`,
          });

          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts }],
                generationConfig: {
                  responseModalities: ['IMAGE', 'TEXT'],
                },
              }),
            }
          );

          if (response.ok) {
            const resData = await response.json();
            const candidateParts = resData.candidates?.[0]?.content?.parts;
            if (candidateParts) {
              for (const p of candidateParts) {
                if (p.inlineData) {
                  return NextResponse.json({
                    thumbnailUrl: `data:${p.inlineData.mimeType};base64,${p.inlineData.data}`,
                    isRealAI: true,
                  });
                }
              }
            }
          }
        } catch (genError: any) {
          console.warn(`[API] Gemini image model ${modelName} warning:`, genError?.message);
        }
      }
    }

    // Fallback: Return rich contextual photo URL
    return NextResponse.json({
      thumbnailUrl: contextualBgUrl,
      isRealAI: false,
    });

  } catch (error: any) {
    console.error('Erro na API de geração de thumbnail:', error);
    return NextResponse.json(
      { error: error?.message || 'Erro ao gerar thumbnail' },
      { status: 500 }
    );
  }
}
