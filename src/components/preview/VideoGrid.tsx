'use client';

import React from 'react';
import { GeneratedChannel, GenerationPhase, VideoItem } from '../../types';
import { Play, Sparkles, CheckCircle2 } from 'lucide-react';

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
          ? channel.videos.map((video, idx) => (
              <VideoCard
                key={video.id}
                video={video}
                index={idx}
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
  index: number;
  channelName: string;
  isTitlesRevealed: boolean;
  userPhoto: string | null;
}

const VideoCard: React.FC<VideoCardProps> = ({
  video,
  index,
  channelName,
  isTitlesRevealed,
  userPhoto,
}) => {
  // Check if thumbnailUrl is a real AI generated base64 image (from Gemini API)
  const isBase64Ai = video.thumbnailUrl && (video.thumbnailUrl.startsWith('data:image/jpeg') || video.thumbnailUrl.startsWith('data:image/png'));
  
  // Text overlay to display (2-3 words in PT-BR)
  const textOverlay = (video.thumbnailTextPt || '').trim().toUpperCase() || 'MÉTODO REVELADO';

  // Fallback background image if thumbnailUrl is missing or data URI
  const bgImage = (video.thumbnailUrl && !video.thumbnailUrl.startsWith('data:image/svg+xml'))
    ? video.thumbnailUrl
    : 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80';

  return (
    <div className="group flex flex-col space-y-2.5 cursor-pointer">
      {/* Thumbnail Area */}
      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#18181b] border border-[#272727] group-hover:border-red-500/60 transition-all shadow-lg">
        {video.isThumbnailRevealed ? (
          <div className="relative w-full h-full animate-fadeIn select-none">
            {isBase64Ai ? (
              /* Real AI Generated Image from Gemini */
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              /* Contextual Wes McDowell Wes Composite Thumbnail (Native HTML) */
              <div className="relative w-full h-full overflow-hidden">
                {/* 1. Contextual Background Image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={bgImage}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-90"
                />

                {/* 2. High Contrast Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/30" />

                {/* 3. User Selfie Portrait (Right side) */}
                {userPhoto && (
                  <div className="absolute right-2 top-2 bottom-2 w-[38%] rounded-lg overflow-hidden border-2 border-red-500/80 shadow-2xl bg-neutral-900 z-10 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={userPhoto}
                      alt="Avatar"
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}

                {/* 4. Bold Portuguese Impact Text (Left side) */}
                <div className="absolute left-3 top-5 bottom-3 right-[42%] flex flex-col justify-center space-y-0.5 z-10">
                  <span className="text-white font-black text-xs sm:text-sm md:text-base leading-tight uppercase tracking-tight drop-shadow-[0_3px_6px_rgba(0,0,0,0.95)] font-sans">
                    {textOverlay}
                  </span>
                </div>

                {/* 5. Tag Badge Top Left */}
                <div className="absolute top-2 left-2 bg-red-600/90 backdrop-blur-sm text-white text-[9px] font-black px-2 py-0.5 rounded shadow z-10">
                  {video.tag}
                </div>

                {/* 6. Duration Tag Bottom Right */}
                <div className="absolute bottom-2 right-2 bg-black/80 text-white text-[9px] font-mono px-1.5 py-0.5 rounded z-10">
                  {video.duration}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Thumbnail Skeleton Pulse */
          <div className="w-full h-full bg-[#282828] animate-pulse flex items-center justify-center">
            <div className="flex flex-col items-center space-y-1 text-neutral-500 text-[10px]">
              <Sparkles className="w-4 h-4 animate-spin text-red-500" style={{ animationDuration: '3s' }} />
              <span className="font-medium">Criando thumbnail estratégica...</span>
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
