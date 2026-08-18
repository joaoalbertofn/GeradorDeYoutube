'use client';

import React, { useState } from 'react';
import { GeneratedChannel, GenerationPhase } from '../../types';
import { ChevronDown, ChevronUp, Bell, CheckCircle2, UserCheck, Share2 } from 'lucide-react';

interface ChannelHeaderProps {
  channel: GeneratedChannel | null;
  phase: GenerationPhase;
  userPhoto: string | null;
}

export const ChannelHeader: React.FC<ChannelHeaderProps> = ({
  channel,
  phase,
  userPhoto,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const isTextRevealed = 
    phase === 'phase1_text' || 
    phase === 'phase2_banner' || 
    phase === 'phase3_popcorn' || 
    phase === 'complete';

  return (
    <div className="p-4 md:p-6 space-y-4 border-b border-[#272727]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Profile Avatar & Info */}
        <div className="flex items-start md:items-center space-x-4">
          {/* Avatar Circle */}
          <div className="relative shrink-0">
            {!isTextRevealed ? (
              <div className="w-16 h-16 md:w-24 md:h-24 rounded-full bg-[#282828] animate-pulse" />
            ) : userPhoto ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={userPhoto}
                alt={channel?.channelName}
                className="w-16 h-16 md:w-24 md:h-24 rounded-full object-cover border-2 border-red-500 shadow-md"
              />
            ) : (
              <div className="w-16 h-16 md:w-24 md:h-24 rounded-full bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-white font-bold text-xl md:text-3xl border-2 border-white/20 shadow-md">
                {channel?.channelName?.charAt(0) || 'Y'}
              </div>
            )}
          </div>

          {/* Name & Metadata */}
          <div className="space-y-1 min-w-0 flex-1">
            {!isTextRevealed ? (
              <div className="space-y-2">
                <div className="h-6 w-48 bg-[#282828] animate-pulse rounded" />
                <div className="h-4 w-32 bg-[#282828] animate-pulse rounded" />
                <div className="h-4 w-64 bg-[#282828] animate-pulse rounded" />
              </div>
            ) : (
              <>
                <div className="flex items-center space-x-2">
                  <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight truncate">
                    {channel?.channelName}
                  </h1>
                  <CheckCircle2 className="w-4 h-4 text-neutral-400 fill-neutral-400 text-black shrink-0" />
                </div>
                <p className="text-xs text-neutral-400 font-medium">
                  {channel?.handle} • <span className="text-white font-semibold">{channel?.subscribers}</span> • {channel?.videoCount}
                </p>

                {/* Short Description & Ler Mais toggle */}
                <div className="pt-1">
                  <p className="text-xs text-neutral-300 leading-relaxed max-w-xl">
                    {isExpanded ? channel?.descriptionFull : channel?.descriptionShort}
                  </p>
                  
                  <button
                    type="button"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="inline-flex items-center space-x-1 text-xs text-neutral-400 hover:text-white font-semibold mt-1 transition-colors group"
                  >
                    <span>{isExpanded ? 'Mostrar menos' : '...mais'}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white" />
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Buttons / Actions */}
        <div className="flex items-center space-x-2 shrink-0 self-start md:self-center">
          {!isTextRevealed ? (
            <div className="h-9 w-32 bg-[#282828] animate-pulse rounded-full" />
          ) : (
            <>
              <button
                type="button"
                className="bg-white hover:bg-neutral-200 text-black font-semibold text-xs px-4 py-2 rounded-full flex items-center space-x-1.5 transition-all shadow active:scale-95"
              >
                <Bell className="w-3.5 h-3.5 text-black" />
                <span>Inscrito</span>
              </button>
              <button
                type="button"
                className="bg-[#272727] hover:bg-[#333333] border border-[#3f3f3f] text-neutral-200 font-semibold text-xs px-3.5 py-2 rounded-full transition-all active:scale-95"
              >
                <span>Seja membro</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Expanded Description Modal Box if open */}
      {isExpanded && isTextRevealed && channel && (
        <div className="mt-3 p-4 bg-[#1f1f1f] border border-[#333] rounded-xl space-y-2 animate-fadeIn text-xs text-neutral-200 whitespace-pre-line leading-relaxed">
          <div className="flex items-center justify-between border-b border-[#333] pb-2 font-bold text-white">
            <span>Estratégia Completa de Posicionamento</span>
            <span className="text-[10px] text-red-400 bg-red-950/50 px-2 py-0.5 rounded border border-red-800/40">Gerado por IA</span>
          </div>
          {channel.descriptionFull}
        </div>
      )}
    </div>
  );
};
