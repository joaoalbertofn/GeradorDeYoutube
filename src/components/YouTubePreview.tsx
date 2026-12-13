'use client';

import React from 'react';
import { GeneratedChannel, GenerationPhase } from '../types';
import { ChannelBanner } from './preview/ChannelBanner';
import { ChannelHeader } from './preview/ChannelHeader';
import { NavigationTabs } from './preview/NavigationTabs';
import { VideoGrid } from './preview/VideoGrid';
import { Monitor, RefreshCw, AlertTriangle, CheckCircle2, KeyRound } from 'lucide-react';

interface YouTubePreviewProps {
  channel: GeneratedChannel | null;
  phase: GenerationPhase;
  userPhoto: string | null;
  onRegenerateBanner?: () => void;
  onRegenerateThumbnail?: (videoId: number) => void;
  onOpenApiKeyModal?: () => void;
}

export const YouTubePreview: React.FC<YouTubePreviewProps> = ({
  channel,
  phase,
  userPhoto,
  onRegenerateBanner,
  onRegenerateThumbnail,
  onOpenApiKeyModal,
}) => {
  const isIdle = phase === 'idle';
  const aiImageCount = channel
    ? channel.videos.filter((v) => v.thumbnailIsRealAI).length
    : 0;
  const firstThumbnailError = channel?.videos.find((v) => !v.thumbnailIsRealAI && v.thumbnailError)?.thumbnailError;
  const allThumbnailsReady =
    Boolean(channel) &&
    channel!.videos.length > 0 &&
    channel!.videos.every((v) => v.thumbnailStatus === 'ready');
  const showImageWarning =
    Boolean(channel?.isRealAI) && allThumbnailsReady && aiImageCount === 0 && Boolean(firstThumbnailError);

  return (
    <div className="h-full flex flex-col bg-[#0f0f0f] text-neutral-100 overflow-y-auto relative selection:bg-red-500 selection:text-white">
      {/* Top Preview Bar */}
      <div className="h-10 bg-[#161616] border-b border-[#272727] px-4 flex items-center justify-between text-xs text-neutral-400 shrink-0 sticky top-0 z-20 shadow-sm">
        <div className="flex items-center space-x-2 min-w-0">
          <Monitor className="w-3.5 h-3.5 text-red-500 shrink-0" />
          <span className="font-semibold text-neutral-200 truncate">Pré-visualização do YouTube Real</span>
          {channel?.isRealAI && (
            <span className="hidden sm:inline-flex items-center space-x-1 bg-emerald-950/60 border border-emerald-700/50 text-[10px] text-emerald-300 px-2 py-0.5 rounded font-semibold shrink-0">
              <CheckCircle2 className="w-3 h-3" />
              <span>Gemini Real ({channel.textModelUsed || 'AI'})</span>
            </span>
          )}
          {channel && channel.isRealAI === false && (
            <span className="hidden sm:inline-flex items-center space-x-1 bg-amber-950/60 border border-amber-700/50 text-[10px] text-amber-300 px-2 py-0.5 rounded font-semibold shrink-0">
              <AlertTriangle className="w-3 h-3" />
              <span>Modo Fallback Local</span>
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2 text-[11px] shrink-0">
          {phase === 'complete' && (
            <span className="text-emerald-400 font-semibold flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>
                {aiImageCount > 0 ? `Canal + ${aiImageCount}/8 Thumbs IA` : 'Canal Renderizado'}
              </span>
            </span>
          )}
          {phase !== 'idle' && phase !== 'complete' && (
            <span className="text-amber-400 font-medium flex items-center space-x-1">
              <RefreshCw className="w-3 h-3 animate-spin text-amber-400" />
              <span>Gerando ao vivo...</span>
            </span>
          )}
          {isIdle && <span className="text-neutral-500">Aguardando formulário</span>}
        </div>
      </div>

      {/* Honest AI Diagnostic Alert when fallback was triggered */}
      {channel && (channel.aiWarning || channel.isRealAI === false) && (
        <div className="mx-4 mt-3 p-3 rounded-xl bg-amber-950/35 border border-amber-600/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <div className="flex items-start space-x-2.5 text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-300">
                IA Gemini indisponível — exibindo modo Estúdio/Fallback local
              </p>
              <p className="text-[11px] text-amber-100/80 mt-0.5 leading-relaxed">
                {channel.aiWarning ||
                  'Configure uma chave válida da API Google Gemini (AI Studio) para gerar copy, ícones e thumbnails fotorrealistas por IA.'}
              </p>
            </div>
          </div>
          {onOpenApiKeyModal && (
            <button
              type="button"
              onClick={onOpenApiKeyModal}
              className="shrink-0 inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-[11px] transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Configurar API Key</span>
            </button>
          )}
        </div>
      )}

      {/* Honest Image AI Diagnostic Alert when text succeeded via Gemini but image models hit quota/error */}
      {showImageWarning && (
        <div className="mx-4 mt-3 p-3 rounded-xl bg-amber-950/30 border border-amber-600/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <div className="flex items-start space-x-2.5 text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-300">
                Texto gerado com Gemini Real, mas a geração de imagens pela IA não foi liberada pela cota da API
              </p>
              <p className="text-[11px] text-amber-100/80 mt-0.5 leading-relaxed">
                {firstThumbnailError}
              </p>
            </div>
          </div>
          {onOpenApiKeyModal && (
            <button
              type="button"
              onClick={onOpenApiKeyModal}
              className="shrink-0 inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-[11px] transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Ver API Key</span>
            </button>
          )}
        </div>
      )}

      {/* Main YouTube Layout Replica */}
      <div className="flex-1 max-w-6xl w-full mx-auto pb-12">
        <ChannelBanner
          channel={channel}
          phase={phase}
          userPhoto={userPhoto}
          onRegenerateBanner={onRegenerateBanner}
        />

        <ChannelHeader channel={channel} phase={phase} userPhoto={userPhoto} />

        <NavigationTabs />

        <VideoGrid
          channel={channel}
          phase={phase}
          userPhoto={userPhoto}
          onRegenerateThumbnail={onRegenerateThumbnail}
        />
      </div>
    </div>
  );
};
