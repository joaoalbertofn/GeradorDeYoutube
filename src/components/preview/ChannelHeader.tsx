'use client';

import React, { useState } from 'react';
import { GeneratedChannel, GenerationPhase } from '../../types';
import { ChevronRight, Bell, CheckCircle2 } from 'lucide-react';
import { ChannelAboutModal } from './ChannelAboutModal';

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
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);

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

                {/* Short Description & ...mais trigger modal YouTube real */}
                <div className="pt-1">
                  <div className="text-xs text-neutral-300 leading-relaxed max-w-xl line-clamp-2">
                    {channel?.descriptionShort}
                  </div>
                  
                  <button
                    type="button"
                    onClick={() => setIsAboutModalOpen(true)}
                    className="inline-flex items-center space-x-1 text-xs text-neutral-400 hover:text-white font-bold mt-1 transition-colors group cursor-pointer"
                  >
                    <span>...mais</span>
                    <ChevronRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white" />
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
                className="bg-white hover:bg-neutral-200 text-black font-semibold text-xs px-4 py-2 rounded-full flex items-center space-x-1.5 transition-all shadow active:scale-95 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5 text-black" />
                <span>Inscrito</span>
              </button>
              <button
                type="button"
                className="bg-[#272727] hover:bg-[#333333] border border-[#3f3f3f] text-neutral-200 font-semibold text-xs px-3.5 py-2 rounded-full transition-all active:scale-95 cursor-pointer"
              >
                <span>Seja membro</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* YouTube Real "Sobre / About" Modal */}
      <ChannelAboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
        channel={channel}
        userPhoto={userPhoto}
      />
    </div>
  );
};
