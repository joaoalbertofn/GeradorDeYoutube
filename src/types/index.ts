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
}

export interface VideoItem {
  id: number;
  title: string;
  views: string;
  publishedAt: string;
  thumbnailUrl?: string;
  duration: string;
  isThumbnailRevealed: boolean;
  tag: string;
  imagePromptEn?: string;
}

export interface GeneratedChannel {
  channelName: string;
  handle: string;
  subscribers: string;
  videoCount: string;
  descriptionShort: string;
  descriptionFull: string;
  bannerTitle: string;
  bannerSubtitle: string;
  bannerGradient: string;
  bannerImagePromptEn?: string;
  videos: VideoItem[];
}

export type GenerationPhase = 
  | 'idle'
  | 'saving_lead'      // "Salvando lead..."
  | 'analyzing_aud'    // "Analisando audiência..."
  | 'creating_titles'  // "Criando títulos magnéticos..."
  | 'rendering'        // "Renderizando seu canal..."
  | 'phase1_text'      // Text & identity loaded
  | 'phase2_banner'    // Banner revealed
  | 'phase3_popcorn'   // Thumbnails popping 1 by 1
  | 'complete';        // All done!
