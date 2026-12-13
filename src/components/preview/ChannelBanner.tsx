'use client';

import React from 'react';
import { GeneratedChannel, GenerationPhase } from '../../types';
import { Sparkles, Download, RefreshCw, Loader2 } from 'lucide-react';
import { downloadBannerPng } from '@/lib/bannerCompositor';

interface ChannelBannerProps {
  channel: GeneratedChannel | null;
  phase: GenerationPhase;
  userPhoto: string | null;
  onRegenerateBanner?: () => void;
}

export const ChannelBanner: React.FC<ChannelBannerProps> = ({
  channel,
  phase,
  onRegenerateBanner,
}) => {
  const isBannerStage =
    phase === 'phase2_banner' ||
    phase === 'phase3_popcorn' ||
    phase === 'complete';

  const isGeneratingBanner =
    channel?.bannerStatus === 'generating' ||
    (phase === 'phase2_banner' && !channel?.bannerUrl);

  if (!channel || !isBannerStage) {
    return (
      <div className="w-full aspect-[16/3.2] min-h-[128px] md:min-h-[176px] bg-[#161618] rounded-b-xl flex items-center justify-center border-b border-[#2a2a2a]">
        <div className="flex items-center space-x-2 text-neutral-500 text-xs font-medium">
          <Sparkles className="w-4 h-4 text-neutral-500" />
          <span>
            {phase === 'idle'
              ? 'Banner oficial YouTube (2560×1440) aparecerá aqui'
              : 'Preparando estratégia e direção visual do banner...'}
          </span>
        </div>
      </div>
    );
  }

  if (isGeneratingBanner || !channel.bannerUrl) {
    return (
      <div className="w-full aspect-[16/3.2] min-h-[128px] md:min-h-[176px] bg-[#121215] animate-pulse rounded-b-xl flex items-center justify-center border-b border-[#2a2a2a]">
        <div className="flex items-center space-x-2.5 text-neutral-300 text-xs font-medium">
          <Loader2 className="w-4 h-4 animate-spin text-red-500" />
          <span>Renderizando banner oficial YouTube 2560×1440...</span>
        </div>
      </div>
    );
  }

  const handleDownload = () => {
    if (channel.bannerUrl) {
      downloadBannerPng(channel.bannerUrl, channel.channelName || 'YouTube');
    }
  };

  return (
    <div className="w-full aspect-[16/3.2] min-h-[136px] md:min-h-[184px] rounded-b-xl bg-[#08080a] relative overflow-hidden shadow-2xl border-b border-[#222] group">
      {/* Official 2560x1440 PNG cropped vertically to center desktop safe area (exact YouTube behavior) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={channel.bannerUrl}
        alt="Capa do Canal no YouTube (2560x1440)"
        className="w-full h-full object-cover object-center select-none"
      />

      {/* Top Right Actions */}
      <div className="absolute top-2.5 right-3 flex items-center space-x-2">
        {onRegenerateBanner && (
          <button
            type="button"
            onClick={onRegenerateBanner}
            className="bg-black/75 hover:bg-neutral-800 text-neutral-200 hover:text-white border border-white/15 px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-lg transition-all flex items-center space-x-1 cursor-pointer backdrop-blur-md"
            title="Regerar capa do canal"
          >
            <RefreshCw className="w-3 h-3" />
            <span className="hidden sm:inline">Regerar</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleDownload}
          className="bg-black/75 hover:bg-red-600 text-white border border-white/20 hover:border-red-500 px-3 py-1 rounded-full text-[11px] font-semibold shadow-lg transition-all flex items-center space-x-1.5 cursor-pointer backdrop-blur-md"
          title="Baixar banner oficial pronto para o YouTube Studio (PNG 2560×1440)"
        >
          <Download className="w-3 h-3" />
          <span>Baixar PNG (2560×1440)</span>
        </button>

        <div
          className={`hidden md:flex backdrop-blur-md border px-2.5 py-1 rounded-full text-[10px] font-semibold items-center space-x-1 shadow-md pointer-events-none ${
            channel.bannerIsRealAI
              ? 'bg-emerald-950/75 border-emerald-500/40 text-emerald-300'
              : 'bg-black/70 border-white/10 text-neutral-300'
          }`}
        >
          <Sparkles className="w-2.5 h-2.5" />
          <span>{channel.bannerIsRealAI ? 'Ícone IA + Safe Area' : 'Estúdio Safe Area'}</span>
        </div>
      </div>
    </div>
  );
};
