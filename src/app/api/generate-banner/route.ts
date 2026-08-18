import { NextRequest, NextResponse } from 'next/server';
import { generateBannerImageDataUrl } from '@/lib/bannerImageGenerator';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sloganText, subtextNote, niche, apiKey, profilePhoto } = body;

    if (!sloganText) {
      return NextResponse.json({ error: 'Texto do slogan é obrigatório' }, { status: 400 });
    }

    // Generate pure image Data URL matching exact aesthetic of reference images
    const bannerImageDataUrl = generateBannerImageDataUrl({
      sloganText,
      subtextNote,
      niche,
    });

    return NextResponse.json({
      bannerUrl: bannerImageDataUrl,
      isRealImage: true,
      promptUsed: `Minimalist dark YouTube channel banner, main slogan "${sloganText}", handwritten subtext "${subtextNote}", matching ambient glow lighting.`,
    });
  } catch (error: any) {
    console.error('Erro na rota de geração de imagem do banner:', error);
    return NextResponse.json({ error: error?.message || 'Erro ao gerar imagem do banner' }, { status: 500 });
  }
}
