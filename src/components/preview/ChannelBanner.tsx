'use client';

import React from 'react';
import { GeneratedChannel, GenerationPhase } from '../../types';
import { Sparkles, Youtube } from 'lucide-react';

interface ChannelBannerProps {
  channel: GeneratedChannel | null;
  phase: GenerationPhase;
  userPhoto: string | null;
}

export const ChannelBanner: React.FC<ChannelBannerProps> = ({
  channel,
  phase,
  userPhoto,
}) => {
  const isBannerRevealed = 
    phase === 'phase2_banner' || 
    phase === 'phase3_popcorn' || 
    phase === 'complete';

  if (!isBannerRevealed || !channel) {
    return (
      <div className="w-full h-32 md:h-44 bg-[#282828] animate-pulse rounded-b-xl flex items-center justify-center border-b border-[#3f3f3f]/30">
        <div className="flex items-center space-x-2 text-neutral-600 text-xs font-medium">
          <Sparkles className="w-4 h-4" />
          <span>Aguardando geração da capa do canal...</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full h-36 md:h-48 rounded-b-xl bg-gradient-to-r ${channel.bannerGradient} relative overflow-hidden flex flex-col items-center justify-center text-center px-4 shadow-xl border-b border-neutral-700/50 transition-all duration-700 animate-fadeIn`}
    >
      {/* Background Subtle Tech Grid Pattern */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

      {/* AI Banner Badge */}
      <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-full text-[10px] text-white/80 font-medium flex items-center space-x-1.5 shadow-md">
        <Sparkles className="w-3 h-3 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
        <span>Banner Gerado por IA</span>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-2xl mx-auto space-y-1.5">
        <div className="inline-flex items-center space-x-2 bg-red-600/90 text-white text-[10px] md:text-xs font-bold px-3 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
          <Youtube className="w-3.5 h-3.5" />
          <span>Canal Oficial</span>
        </div>

        <h2 className="text-lg md:text-2xl font-black text-white tracking-wide uppercase drop-shadow-md">
          {channel.bannerTitle}
        </h2>

        <p className="text-xs md:text-sm text-neutral-200 font-medium drop-shadow max-w-lg mx-auto">
          {channel.bannerSubtitle}
        </p>
      </div>

      {/* Watermark avatar in corner */}
      {userPhoto && (
        <div className="absolute bottom-2 right-4 hidden md:flex items-center space-x-2 bg-black/50 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={userPhoto} alt="Rosto Autor" className="w-6 h-6 rounded-full object-cover border border-red-500" />
          <span className="text-[10px] text-neutral-300 font-medium">Rosto Integrado</span>
        </div>
      )}
    </div>
  );
};
