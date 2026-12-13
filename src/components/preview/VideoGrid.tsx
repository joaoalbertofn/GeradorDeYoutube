'use client';

import React from 'react';
import { GeneratedChannel, GenerationPhase, VideoItem } from '../../types';
import { Play, Sparkles, CheckCircle2, RefreshCw, Download, Loader2 } from 'lucide-react';
import { downloadThumbnailAsPng } from '@/lib/thumbnailCompositor';

interface VideoGridProps {
  channel: GeneratedChannel | null;
  phase: GenerationPhase;
  userPhoto: string | null;
  onRegenerateThumbnail?: (videoId: number) => void;
}

export const VideoGrid: React.FC<VideoGridProps> = ({
  channel,
  phase,
  userPhoto,
  onRegenerateThumbnail,
}) => {
  const isTitlesRevealed =
    phase === 'phase1_text' ||
    phase === 'phase2_banner' ||
    phase === 'phase3_popcorn' ||
    phase === 'complete';

  const placeholderSlots = Array.from({ length: 8 }, (_, i) => i + 1);
  const readyCount = channel
    ? channel.videos.filter((v) => v.isThumbnailRevealed && v.thumbnailUrl).length
    : 0;

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Section Header Title */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white flex items-center space-x-2">
          <Play className="w-4 h-4 text-red-600 fill-red-600" />
          <span>Vídeos em Destaque</span>
        </h3>
        <span className="text-xs text-neutral-400 font-medium">
          {channel ? `${readyCount} de ${channel.videos.length} thumbnails prontas` : '8 Vídeos Estratégicos'}
        </span>
      </div>

      {/* Grid of 8 Video Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        {channel
          ? channel.videos.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                channelName={channel.channelName}
                isTitlesRevealed={isTitlesRevealed}
                userPhoto={userPhoto}
                onRegenerateThumbnail={onRegenerateThumbnail}
              />
            ))
          : placeholderSlots.map((id) => <VideoCardSkeleton key={id} />)}
      </div>
    </div>
  );
};

interface VideoCardProps {
  video: VideoItem;
  channelName: string;
  isTitlesRevealed: boolean;
  userPhoto: string | null;
  onRegenerateThumbnail?: (videoId: number) => void;
}

const VideoCard: React.FC<VideoCardProps> = ({
  video,
  channelName,
  isTitlesRevealed,
  userPhoto,
  onRegenerateThumbnail,
}) => {
  const isGenerating = video.thumbnailStatus === 'generating';
  const hasImage =
    Boolean(video.thumbnailUrl) &&
    (video.thumbnailUrl!.startsWith('data:image/png') ||
      video.thumbnailUrl!.startsWith('data:image/jpeg') ||
      video.thumbnailUrl!.startsWith('data:image/webp') ||
      video.thumbnailUrl!.startsWith('http'));

  return (
    <div className="group flex flex-col space-y-2.5">
      {/* Thumbnail 16:9 Area */}
      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#18181b] border border-[#272727] group-hover:border-red-500/60 transition-all shadow-lg">
        {video.isThumbnailRevealed && hasImage && !isGenerating ? (
          <div className="relative w-full h-full select-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={video.thumbnailUrl}
              alt={video.title}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            />

            {/* Source Badge (Top Right) */}
            <div
              className={`absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-bold backdrop-blur-md border pointer-events-none ${
                video.thumbnailIsRealAI
                  ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                  : 'bg-black/70 border-white/15 text-neutral-300'
              }`}
            >
              {video.thumbnailIsRealAI ? 'IA 16:9' : 'Estúdio'}
            </div>

            {/* Duration Tag Bottom Right */}
            <div className="absolute bottom-2 right-2 bg-black/85 text-white text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded z-10 pointer-events-none">
              {video.duration}
            </div>

            {/* Hover Action Overlay: Regenerate & Download PNG */}
            <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 z-20">
              {onRegenerateThumbnail && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRegenerateThumbnail(video.id);
                  }}
                  className="bg-neutral-900/90 hover:bg-neutral-800 text-white border border-white/20 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center space-x-1 shadow-lg cursor-pointer"
                  title="Regerar esta thumbnail"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Regerar</span>
                </button>
              )}

              {video.thumbnailUrl?.startsWith('data:image') && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    downloadThumbnailAsPng(video.thumbnailUrl!, video.title);
                  }}
                  className="bg-red-600/95 hover:bg-red-600 text-white border border-red-400/30 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center space-x-1 shadow-lg cursor-pointer"
                  title="Baixar thumbnail em PNG 1280×720"
                >
                  <Download className="w-3 h-3" />
                  <span>PNG</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Generating / Queued Skeleton */
          <div className="w-full h-full bg-[#1e1e22] flex items-center justify-center p-3">
            <div className="flex flex-col items-center text-center space-y-1.5 text-neutral-400 text-[10px]">
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-red-500" />
                  <span className="font-semibold text-neutral-200">Gerando thumbnail #{video.id}...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-neutral-500" />
                  <span>Na fila de geração...</span>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Video Details & Meta */}
      <div className="flex items-start space-x-2.5">
        <div className="relative shrink-0 mt-0.5">
          {userPhoto ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={userPhoto} alt={channelName} className="w-7 h-7 rounded-full object-cover" />
          ) : (
            <div className="w-7 h-7 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center text-xs font-bold text-white">
              {channelName.charAt(0)}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-1">
          {isTitlesRevealed ? (
            <>
              <h4
                className="text-xs font-semibold text-white leading-snug line-clamp-2 group-hover:text-red-400 transition-colors"
                title={video.title}
              >
                {video.title}
              </h4>
              <p className="text-[11px] text-neutral-400 font-medium truncate flex items-center space-x-1">
                <span>{channelName}</span>
                <CheckCircle2 className="w-3 h-3 text-neutral-500 fill-neutral-500 inline shrink-0" />
              </p>
              <p className="text-[10px] text-neutral-500 font-normal">
                {video.views} • {video.publishedAt}
              </p>
            </>
          ) : (
            <div className="space-y-1.5 pt-0.5">
              <div className="h-3 w-full bg-[#282828] animate-pulse rounded" />
              <div className="h-3 w-3/4 bg-[#282828] animate-pulse rounded" />
              <div className="h-2.5 w-1/2 bg-[#282828] animate-pulse rounded" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const VideoCardSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col space-y-2.5">
      <div className="aspect-video w-full rounded-xl bg-[#222] animate-pulse" />
      <div className="flex items-start space-x-2.5">
        <div className="w-7 h-7 rounded-full bg-[#222] animate-pulse shrink-0" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3 w-full bg-[#222] animate-pulse rounded" />
          <div className="h-3 w-2/3 bg-[#222] animate-pulse rounded" />
          <div className="h-2.5 w-1/2 bg-[#222] animate-pulse rounded" />
        </div>
      </div>
    </div>
  );
};
