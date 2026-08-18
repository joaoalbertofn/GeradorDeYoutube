'use client';

import React from 'react';
import { GeneratedChannel, GenerationPhase, VideoItem } from '../../types';
import { Play, Sparkles, CheckCircle2, Eye, Flame } from 'lucide-react';

interface VideoGridProps {
  channel: GeneratedChannel | null;
  phase: GenerationPhase;
  userPhoto: string | null;
}

export const VideoGrid: React.FC<VideoGridProps> = ({
  channel,
  phase,
  userPhoto,
}) => {
  const isTitlesRevealed = 
    phase === 'phase1_text' || 
    phase === 'phase2_banner' || 
    phase === 'phase3_popcorn' || 
    phase === 'complete';

  // Array of 8 placeholder slots for skeletons if channel is null
  const placeholderSlots = Array.from({ length: 8 }, (_, i) => i + 1);

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Section Header Title */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white flex items-center space-x-2">
          <Play className="w-4 h-4 text-red-600 fill-red-600" />
          <span>Vídeos em Destaque</span>
        </h3>
        <span className="text-xs text-neutral-400 font-medium">
          8 de 8 Vídeos Estratégicos
        </span>
      </div>

      {/* Grid of 8 Video Cards (4 Cols Desktop, 1-2 Mobile) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        {channel
          ? channel.videos.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                channelName={channel.channelName}
                isTitlesRevealed={isTitlesRevealed}
                userPhoto={userPhoto}
              />
            ))
          : placeholderSlots.map((id) => (
              <VideoCardSkeleton key={id} />
            ))}
      </div>
    </div>
  );
};

interface VideoCardProps {
  video: VideoItem;
  channelName: string;
  isTitlesRevealed: boolean;
  userPhoto: string | null;
}

const VideoCard: React.FC<VideoCardProps> = ({
  video,
  channelName,
  isTitlesRevealed,
  userPhoto,
}) => {
  return (
    <div className="group flex flex-col space-y-2.5 cursor-pointer">
      {/* Thumbnail Area */}
      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#282828] border border-[#272727] group-hover:border-red-500/50 transition-all shadow-md">
        {video.isThumbnailRevealed ? (
          <div className="relative w-full h-full animate-fadeIn">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={video.thumbnailUrl}
              alt={video.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            
            {/* Dark Gradient Overlay for Thumbnail High Contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

            {/* Tag Badge Top Left */}
            <div className="absolute top-2 left-2 bg-red-600/90 backdrop-blur-sm text-white text-[9px] font-extrabold px-2 py-0.5 rounded shadow">
              {video.tag}
            </div>

            {/* Duration Tag Bottom Right */}
            <div className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-mono px-1.5 py-0.5 rounded">
              {video.duration}
            </div>

            {/* Integrated Avatar Badge Bottom Left */}
            <div className="absolute bottom-2 left-2 flex items-center space-x-1 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/20">
              {userPhoto ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={userPhoto} alt="Rosto" className="w-4 h-4 rounded-full object-cover" />
              ) : (
                <div className="w-4 h-4 rounded-full bg-red-600 flex items-center justify-center text-[9px] font-bold text-white">
                  {channelName.charAt(0)}
                </div>
              )}
              <span className="text-[9px] text-white font-medium truncate max-w-[80px]">
                {channelName}
              </span>
            </div>
          </div>
        ) : (
          /* Thumbnail Skeleton Pulse */
          <div className="w-full h-full bg-[#282828] animate-pulse flex items-center justify-center">
            <div className="flex flex-col items-center space-y-1 text-neutral-600 text-[10px]">
              <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '4s' }} />
              <span>Gerando thumb...</span>
            </div>
          </div>
        )}
      </div>

      {/* Video Details & Meta */}
      <div className="flex items-start space-x-2.5">
        {/* Small Channel Avatar Icon */}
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

        {/* Title & Metadata */}
        <div className="flex-1 min-w-0 space-y-1">
          {isTitlesRevealed ? (
            <>
              <h4 className="text-xs font-semibold text-white leading-snug line-clamp-2 group-hover:text-red-400 transition-colors">
                {video.title}
              </h4>
              <p className="text-[11px] text-neutral-400 font-medium truncate flex items-center space-x-1">
                <span>{channelName}</span>
                <CheckCircle2 className="w-3 h-3 text-neutral-500 fill-neutral-500 inline" />
              </p>
              <p className="text-[10px] text-neutral-500 font-normal">
                {video.views} • {video.publishedAt}
              </p>
            </>
          ) : (
            /* Title & Views Skeletons */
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
      <div className="aspect-video w-full rounded-xl bg-[#282828] animate-pulse" />
      <div className="flex items-start space-x-2.5">
        <div className="w-7 h-7 rounded-full bg-[#282828] animate-pulse shrink-0" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3 w-full bg-[#282828] animate-pulse rounded" />
          <div className="h-3 w-2/3 bg-[#282828] animate-pulse rounded" />
          <div className="h-2.5 w-1/2 bg-[#282828] animate-pulse rounded" />
        </div>
      </div>
    </div>
  );
};
