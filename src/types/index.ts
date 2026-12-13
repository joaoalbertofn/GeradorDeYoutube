export interface FormData {
  profilePhoto: string | null;
  fullName: string;
  email: string;
  niche: string;
  specialization: string;
  mainPain: string;
  mainDesire: string;
  knownFor: string;
  idealClient: string;
  marketMyth: string;
  website?: string;
  instagram?: string;
}

export type AssetStatus = 'idle' | 'generating' | 'ready' | 'error';
export type ThumbnailRenderMode = 'hybrid' | 'full_ai';

export interface VisualDirection {
  paletteHex: string;
  secondaryHex: string;
  lightingMood: string;
  studioStyle: string;
  nicheVisualMotifs: string;
}

export interface VideoItem {
  id: number;
  title: string;
  views: string;
  publishedAt: string;
  thumbnailUrl?: string;
  duration: string;
  isThumbnailRevealed: boolean;
  thumbnailStatus?: AssetStatus;
  thumbnailIsRealAI?: boolean;
  thumbnailModelUsed?: string;
  thumbnailError?: string;
  tag: string;
  imagePromptEn?: string;
  thumbnailTextPt?: string;
}

export interface GeneratedChannel {
  channelName: string;
  handle: string;
  subscribers: string;
  videoCount: string;
  totalViews: string;
  joinedDate: string;
  country: string;
  email?: string;
  website?: string;
  instagram?: string;
  descriptionShort: string;
  descriptionFull: string;
  bannerTitle: string;
  bannerSubtitle: string;
  bannerNote?: string;
  bannerAccentColor?: string;
  bannerIconConcept?: string;
  bannerGradient: string;
  bannerImagePromptEn?: string;
  bannerUrl?: string;
  bannerStatus?: AssetStatus;
  bannerIsRealAI?: boolean;
  bannerError?: string;
  visualDirection?: VisualDirection;
  isRealAI?: boolean;
  textModelUsed?: string;
  aiWarning?: string;
  aiErrorCode?: string;
  videos: VideoItem[];
}

export type GenerationPhase =
  | 'idle'
  | 'saving_lead'      // "Salvando lead..."
  | 'analyzing_aud'    // "Analisando audiência..."
  | 'creating_titles'  // "Criando títulos magnéticos..."
  | 'rendering'        // "Renderizando seu canal..."
  | 'phase1_text'      // Text & identity loaded
  | 'phase2_banner'    // Banner generating/revealed
  | 'phase3_popcorn'   // Thumbnails generating in controlled queue
  | 'complete';        // All done!
