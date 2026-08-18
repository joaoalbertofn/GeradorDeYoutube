'use client';

import React from 'react';
import { GeneratedChannel, GenerationPhase } from '../types';
import { ChannelBanner } from './preview/ChannelBanner';
import { ChannelHeader } from './preview/ChannelHeader';
import { NavigationTabs } from './preview/NavigationTabs';
import { VideoGrid } from './preview/VideoGrid';
import { Youtube, Sparkles, Monitor, RefreshCw } from 'lucide-react';

interface YouTubePreviewProps {
  channel: GeneratedChannel | null;
  phase: GenerationPhase;
  userPhoto: string | null;
}

export const YouTubePreview: React.FC<YouTubePreviewProps> = ({
  channel,
  phase,
  userPhoto,
}) => {
  const isIdle = phase === 'idle';

  return (
    <div className="h-full flex flex-col bg-[#0f0f0f] text-neutral-100 overflow-y-auto relative selection:bg-red-500 selection:text-white">
      {/* Top Preview Bar */}
      <div className="h-10 bg-[#161616] border-b border-[#272727] px-4 flex items-center justify-between text-xs text-neutral-400 shrink-0 sticky top-0 z-20 shadow-sm">
        <div className="flex items-center space-x-2">
          <Monitor className="w-3.5 h-3.5 text-red-500" />
          <span className="font-semibold text-neutral-200">Pré-visualização do YouTube Real</span>
          <span className="hidden sm:inline-block bg-[#282828] text-[10px] text-neutral-300 px-2 py-0.5 rounded">
            Dark Mode (Desktop 100% Height)
          </span>
        </div>

        <div className="flex items-center space-x-2 text-[11px]">
          {phase === 'complete' && (
            <span className="text-emerald-400 font-semibold flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Canal Renderizado!</span>
            </span>
          )}
          {phase !== 'idle' && phase !== 'complete' && (
            <span className="text-amber-400 font-medium flex items-center space-x-1">
              <RefreshCw className="w-3 h-3 animate-spin text-amber-400" />
              <span>Construindo ao vivo...</span>
            </span>
          )}
          {isIdle && (
            <span className="text-neutral-500">Aguardando formulário</span>
          )}
        </div>
      </div>

      {/* Main YouTube Layout Replica */}
      <div className="flex-1 max-w-6xl w-full mx-auto pb-12">
        {/* Banner Section */}
        <ChannelBanner channel={channel} phase={phase} userPhoto={userPhoto} />

        {/* Channel Header (Avatar, Title, Subscribers, Ler Mais) */}
        <ChannelHeader channel={channel} phase={phase} userPhoto={userPhoto} />

        {/* Navigation Tabs (Início, Vídeos, Shorts...) */}
        <NavigationTabs />

        {/* Video Grid */}
        <VideoGrid channel={channel} phase={phase} userPhoto={userPhoto} />
      </div>
    </div>
  );
};
