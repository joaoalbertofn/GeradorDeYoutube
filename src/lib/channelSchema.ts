import { z } from 'zod';
import { Type, Schema } from '@google/genai';

export const VideoItemSchema = z.object({
  id: z.number().int().min(1).max(20).optional(),
  title: z.string().min(15).max(110),
  views: z.string().min(3).default('4.820 visualizações'),
  publishedAt: z.string().min(2).default('há 1 semana'),
  duration: z.string().min(3).default('14:20'),
  tag: z.string().min(2).max(32).default('ESTRATÉGIA'),
  thumbnailTextPt: z.string().min(2).max(40),
  imagePromptEn: z.string().min(20),
});

export const VisualDirectionSchema = z.object({
  paletteHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/).catch('#DC2626'),
  secondaryHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/).catch('#FACC15'),
  lightingMood: z.string().min(3).default('Dramatic dark studio rim lighting'),
  studioStyle: z.string().min(3).default('High-contrast cinematic YouTube authority studio'),
  nicheVisualMotifs: z.string().min(3).default('Subtle clean floating props matching the niche'),
});

export const ChannelResponseSchema = z.object({
  channelName: z.string().min(2).max(80),
  handle: z.string().min(2).max(40),
  subscribers: z.string().min(2).default('12,4 mil inscritos'),
  videoCount: z.string().min(2).default('64 vídeos'),
  totalViews: z.string().min(2).default('418.920 visualizações'),
  joinedDate: z.string().min(4).default('Inscreveu-se em 14 de mar. de 2024'),
  country: z.string().min(2).default('Brasil'),
  descriptionShort: z.string().min(20).max(260),
  descriptionFull: z.string().min(80),
  bannerTitle: z.string().min(3).max(90),
  bannerSubtitle: z.string().min(10).max(110),
  bannerNote: z.string().min(5).max(110).default('(Te mostro o método exato passo a passo)'),
  bannerAccentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).catch('#FF0000'),
  bannerIconConcept: z.string().min(3).max(120).default('Minimalist glowing emblem representing the niche'),
  bannerImagePromptEn: z.string().min(20),
  visualDirection: VisualDirectionSchema.optional(),
  videos: z.array(VideoItemSchema).min(4).max(12),
});

export type ValidatedChannelResponse = z.infer<typeof ChannelResponseSchema>;

export const GEMINI_CHANNEL_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: [
    'channelName',
    'handle',
    'subscribers',
    'videoCount',
    'totalViews',
    'joinedDate',
    'country',
    'descriptionShort',
    'descriptionFull',
    'bannerTitle',
    'bannerSubtitle',
    'bannerNote',
    'bannerAccentColor',
    'bannerIconConcept',
    'bannerImagePromptEn',
    'visualDirection',
    'videos',
  ],
  properties: {
    channelName: { type: Type.STRING, description: 'Nome profissional do canal no formato NOME | ESPECIALIDADE' },
    handle: { type: Type.STRING, description: 'Handle sem espaços começando com @' },
    subscribers: { type: Type.STRING, description: 'Ex: 14,8 mil inscritos' },
    videoCount: { type: Type.STRING, description: 'Ex: 68 vídeos' },
    totalViews: { type: Type.STRING, description: 'Ex: 482.190 visualizações' },
    joinedDate: { type: Type.STRING, description: 'Ex: Inscreveu-se em 18 de ago. de 2024' },
    country: { type: Type.STRING, description: 'Brasil' },
    descriptionShort: { type: Type.STRING, description: 'Frase persuasiva curta em 1ª pessoa do singular' },
    descriptionFull: { type: Type.STRING, description: 'Descrição completa estruturada com emojis em 1ª pessoa do singular' },
    bannerTitle: { type: Type.STRING, description: 'Título de autoridade do canal' },
    bannerSubtitle: { type: Type.STRING, description: 'OBRIGATORIAMENTE começa com: Se inscreva para [desejo principal]' },
    bannerNote: { type: Type.STRING, description: 'Subnota manuscrita entre parênteses em 1ª pessoa, ex: (Te mostro o passo a passo sem enrolação)' },
    bannerAccentColor: { type: Type.STRING, description: 'Cor hexadecimal de destaque coerente com o nicho, ex: #FF0000, #10B981, #F59E0B, #3B82F6' },
    bannerIconConcept: { type: Type.STRING, description: 'Descrição curta de 1 único ícone minimalista relacionado ao nicho/método' },
    bannerImagePromptEn: { type: Type.STRING, description: 'Prompt em inglês para geração do ícone/arte minimalista do banner dark' },
    visualDirection: {
      type: Type.OBJECT,
      required: ['paletteHex', 'secondaryHex', 'lightingMood', 'studioStyle', 'nicheVisualMotifs'],
      properties: {
        paletteHex: { type: Type.STRING },
        secondaryHex: { type: Type.STRING },
        lightingMood: { type: Type.STRING },
        studioStyle: { type: Type.STRING },
        nicheVisualMotifs: { type: Type.STRING },
      },
    },
    videos: {
      type: Type.ARRAY,
      description: 'Exatamente 8 vídeos estratégicos cobrindo pilares distintos do nicho',
      items: {
        type: Type.OBJECT,
        required: [
          'id',
          'title',
          'views',
          'publishedAt',
          'duration',
          'tag',
          'thumbnailTextPt',
          'imagePromptEn',
        ],
        properties: {
          id: { type: Type.INTEGER },
          title: { type: Type.STRING, description: 'Título magnético estritamente entre 45 e 60 caracteres' },
          views: { type: Type.STRING },
          publishedAt: { type: Type.STRING },
          duration: { type: Type.STRING },
          tag: { type: Type.STRING, description: 'Pilar em caixa alta, ex: QUEBRA DE MITO, MÉTODO, CASE REAL, AULA PRÁTICA' },
          thumbnailTextPt: { type: Type.STRING, description: '2 a 3 palavras impactantes em PT-BR em CAIXA ALTA para a thumbnail' },
          imagePromptEn: { type: Type.STRING, description: 'Prompt visual cinematográfico detalhado em inglês para cena 16:9 com o especialista à direita e espaço negativo limpo à esquerda (sem texto na cena)' },
        },
      },
    },
  },
};

export function normalizeBannerSubtitle(subtitle: string): string {
  const clean = subtitle.trim().replace(/[.!]+$/, '');
  if (/^(se inscreva para|inscreva-se para)\b/i.test(clean)) {
    return clean;
  }
  return `Se inscreva para ${clean.charAt(0).toLowerCase()}${clean.slice(1)}`;
}

export function normalizeBannerNote(note: string): string {
  const clean = note.trim();
  if (!clean) return '(Te mostro o método exato passo a passo)';
  if (clean.startsWith('(') && clean.endsWith(')')) return clean;
  return `(${clean.replace(/^[()]+|[()]+$/g, '')})`;
}

export function normalizeThumbnailText(text: string): string {
  const words = text
    .trim()
    .replace(/["'“”]/g, '')
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean);
  return words.slice(0, 4).join(' ') || 'MÉTODO REVELADO';
}

export function extractJsonFromText(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) return trimmed;
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) return fenced[1].trim();
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}
