import { GoogleGenAI } from '@google/genai';

export interface GeminiErrorDiagnosis {
  code:
    | 'MISSING_KEY'
    | 'API_DISABLED'
    | 'INVALID_KEY'
    | 'QUOTA_EXCEEDED'
    | 'MODEL_NOT_FOUND'
    | 'NETWORK_ERROR'
    | 'UNKNOWN_ERROR';
  messagePt: string;
  rawMessage: string;
  isFatalKeyError: boolean;
}

export function resolveGeminiApiKey(customApiKey?: string | null): string {
  const raw = (customApiKey || process.env.GEMINI_API_KEY || '').trim();
  return raw.replace(/^['"]|['"]$/g, '');
}

export function useVertexMode(): boolean {
  return process.env.GEMINI_USE_VERTEXAI === 'true';
}

export function createGeminiClient(apiKey: string): GoogleGenAI {
  const cleanKey = resolveGeminiApiKey(apiKey);
  // Google AI Studio issues both AIza... and AQ.... keys for the Gemini Developer API.
  // Only route through Vertex AI when explicitly configured via GEMINI_USE_VERTEXAI=true.
  if (useVertexMode()) {
    return new GoogleGenAI({ apiKey: cleanKey, vertexai: true });
  }
  return new GoogleGenAI({ apiKey: cleanKey });
}

export function getTextModelCandidates(): string[] {
  const configured = process.env.GEMINI_TEXT_MODEL?.trim();
  const defaults = [
    'gemini-3.8-flash',
    'gemini-3.5-flash',
    'gemini-3.5-flash-lite',
    'gemini-flash-latest',
  ];
  return configured ? [configured, ...defaults.filter((m) => m !== configured)] : defaults;
}

export function getImageModelCandidates(): string[] {
  const configured = process.env.GEMINI_IMAGE_MODEL?.trim();
  const defaults = [
    'gemini-3.1-flash-lite-image',
    'gemini-nano-banana-3',
    'gemini-3.1-flash-image',
    'gemini-nano-banana-2.1',
    'gemini-2.5-flash-image',
  ];
  return configured ? [configured, ...defaults.filter((m) => m !== configured)] : defaults;
}

export function diagnoseGeminiError(err: unknown): GeminiErrorDiagnosis {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
      ? err
      : JSON.stringify(err || 'Erro desconhecido');
  const lower = raw.toLowerCase();

  if (
    lower.includes('has not been used in project') ||
    lower.includes('service_disabled') ||
    lower.includes('is disabled')
  ) {
    return {
      code: 'API_DISABLED',
      messagePt:
        'A API do Gemini está desabilitada neste projeto Google Cloud. Ative a Generative Language API ou gere uma nova chave no Google AI Studio.',
      rawMessage: raw,
      isFatalKeyError: true,
    };
  }

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('invalid api key') ||
    lower.includes('unauthenticated') ||
    lower.includes('401') ||
    lower.includes('permission_denied')
  ) {
    return {
      code: 'INVALID_KEY',
      messagePt:
        'Chave Gemini inválida ou sem permissão. Verifique sua chave no Google AI Studio (aistudio.google.com/api-keys).',
      rawMessage: raw,
      isFatalKeyError: true,
    };
  }

  if (
    lower.includes('429') ||
    lower.includes('quota') ||
    lower.includes('resource_exhausted') ||
    lower.includes('rate limit')
  ) {
    const isFreeTierZero =
      lower.includes('limit: 0') || lower.includes('check your plan and billing');
    return {
      code: 'QUOTA_EXCEEDED',
      messagePt: isFreeTierZero
        ? 'Cota de geração de imagens indisponível no plano gratuito (HTTP 429). Ative o faturamento (Billing / Pay-as-you-go) no Google AI Studio para liberar os modelos de imagem (Nano Banana / Gemini Image).'
        : 'Limite de requisições da API Gemini atingido temporariamente (HTTP 429). Aguarde alguns segundos e clique em Regerar.',
      rawMessage: raw,
      isFatalKeyError: isFreeTierZero,
    };
  }

  if (
    lower.includes('404') ||
    lower.includes('not_found') ||
    lower.includes('not found') ||
    lower.includes('no longer available')
  ) {
    return {
      code: 'MODEL_NOT_FOUND',
      messagePt: 'Modelo Gemini solicitado não está disponível para esta chave/região.',
      rawMessage: raw,
      isFatalKeyError: false,
    };
  }

  if (
    lower.includes('fetch failed') ||
    lower.includes('enotfound') ||
    lower.includes('network') ||
    lower.includes('econnrefused')
  ) {
    return {
      code: 'NETWORK_ERROR',
      messagePt: 'Falha de conexão com os servidores do Google Gemini. Verifique sua conexão de internet.',
      rawMessage: raw,
      isFatalKeyError: true,
    };
  }

  return {
    code: 'UNKNOWN_ERROR',
    messagePt: `Erro ao chamar a API Gemini: ${raw.slice(0, 180)}`,
    rawMessage: raw,
    isFatalKeyError: false,
  };
}
