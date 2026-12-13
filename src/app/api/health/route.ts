import { NextRequest, NextResponse } from 'next/server';
import {
  createGeminiClient,
  diagnoseGeminiError,
  getTextModelCandidates,
  resolveGeminiApiKey,
  useVertexMode,
} from '@/lib/geminiClient';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const apiKey = resolveGeminiApiKey(body?.apiKey);

    if (!apiKey || apiKey.length < 15) {
      return NextResponse.json({
        ok: false,
        hasKey: false,
        code: 'MISSING_KEY',
        message: 'Nenhuma chave GEMINI_API_KEY configurada. Insira uma chave do Google AI Studio ou configure .env.local.',
      });
    }

    const ai = createGeminiClient(apiKey);
    const keyMode = useVertexMode() ? 'vertex_ai' : 'ai_studio';
    const models = getTextModelCandidates();

    let lastDiagnosis = null;
    for (const model of models) {
      try {
        const res = await ai.models.generateContent({
          model,
          contents: 'Responda apenas JSON: {"ok": true}',
          config: { responseMimeType: 'application/json' },
        });
        if (res.text) {
          return NextResponse.json({
            ok: true,
            hasKey: true,
            keyMode,
            modelUsed: model,
            message: `Conexão com Gemini validada com sucesso (${model}).`,
          });
        }
      } catch (err) {
        const diag = diagnoseGeminiError(err);
        lastDiagnosis = diag;
        if (diag.isFatalKeyError) {
          return NextResponse.json({
            ok: false,
            hasKey: true,
            keyMode,
            code: diag.code,
            message: diag.messagePt,
          });
        }
      }
    }

    return NextResponse.json({
      ok: false,
      hasKey: true,
      keyMode,
      code: lastDiagnosis?.code || 'UNKNOWN_ERROR',
      message: lastDiagnosis?.messagePt || 'Não foi possível validar nenhum modelo Gemini.',
    });
  } catch (error: unknown) {
    const diag = diagnoseGeminiError(error);
    return NextResponse.json(
      { ok: false, code: diag.code, message: diag.messagePt },
      { status: 500 }
    );
  }
}

export async function GET() {
  const apiKey = resolveGeminiApiKey();
  return NextResponse.json({
    hasServerKey: apiKey.length >= 15,
    keyMode: apiKey ? (useVertexMode() ? 'vertex_ai' : 'ai_studio') : 'none',
    textModels: getTextModelCandidates(),
  });
}
