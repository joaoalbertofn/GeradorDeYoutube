'use client';

import React from 'react';
import { GeneratedChannel, GenerationPhase } from '../../types';
import { Sparkles, Download } from 'lucide-react';
import { generateBannerImageDataUrl, downloadBannerAsPng } from '@/lib/bannerImageGenerator';

interface ChannelBannerProps {
  channel: GeneratedChannel | null;
  phase: GenerationPhase;
  userPhoto: string | null;
}

export const ChannelBanner: React.FC<ChannelBannerProps> = ({
  channel,
  phase,
}) => {
  const isBannerRevealed = 
    phase === 'phase2_banner' || 
    phase === 'phase3_popcorn' || 
    phase === 'complete';

  if (!isBannerRevealed || !channel) {
    return (
      <div className="w-full h-32 md:h-44 bg-[#181818] animate-pulse rounded-b-xl flex items-center justify-center border-b border-[#3f3f3f]/30">
        <div className="flex items-center space-x-2 text-neutral-500 text-xs font-medium">
          <Sparkles className="w-4 h-4 text-neutral-400" />
          <span>Renderizando imagem estática do banner com IA...</span>
        </div>
      </div>
    );
  }

  // Pure static image Data URL matching YouTube banner spec
  const bannerImageUrl = channel.bannerUrl || generateBannerImageDataUrl({
    sloganText: channel.bannerSubtitle || 'Se inscreva para conquistar seus próximos 100 clientes',
    subtextNote: channel.bannerNote || '(Te mostro o método exato passo a passo)',
    niche: channel.bannerTitle || '',
  });

  const handleDownload = () => {
    downloadBannerAsPng(bannerImageUrl, channel.channelName || 'YouTube');
  };

  return (
    <div className="w-full h-36 md:h-48 rounded-b-xl bg-[#08080a] relative overflow-hidden shadow-2xl border-b border-[#222] group">
      {/* 100% PURE STATIC IMAGE ELEMENT (Zero blinking) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={bannerImageUrl}
        alt="Capa do Canal no YouTube (Gerada por IA)"
        className="w-full h-full object-cover object-center select-none"
      />

      {/* Top Right Badges & Download Action Button */}
      <div className="absolute top-2.5 right-3 flex items-center space-x-2">
        <button
          type="button"
          onClick={handleDownload}
          className="bg-black/70 hover:bg-red-600 text-white border border-white/20 hover:border-red-500 px-3 py-1 rounded-full text-xs font-semibold shadow-lg transition-all flex items-center space-x-1.5 cursor-pointer backdrop-blur-md"
          title="Baixar imagem da capa do banner em alta resolução (PNG 2560x700)"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Baixar Capa (PNG)</span>
        </button>

        <div className="hidden sm:flex bg-black/60 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-full text-[9px] text-neutral-300 font-medium items-center space-x-1 shadow-md pointer-events-none">
          <Sparkles className="w-2.5 h-2.5 text-amber-400" />
          <span>Imagem Estática IA</span>
        </div>
      </div>
    </div>
  );
};
