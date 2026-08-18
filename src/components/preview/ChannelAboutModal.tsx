'use client';

import React, { useState } from 'react';
import { GeneratedChannel } from '../../types';
import { 
  X, 
  Globe, 
  Mail, 
  Users, 
  PlaySquare, 
  TrendingUp, 
  Share2, 
  Check, 
  Youtube,
  Calendar
} from 'lucide-react';

interface ChannelAboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  channel: GeneratedChannel | null;
  userPhoto: string | null;
}

export const ChannelAboutModal: React.FC<ChannelAboutModalProps> = ({
  isOpen,
  onClose,
  channel,
}) => {
  const [showEmail, setShowEmail] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  if (!isOpen || !channel) return null;

  // Sanitize links
  const rawWebsite = channel.website?.trim() || '';
  const cleanWebsite = rawWebsite.replace(/^https?:\/\//i, '').replace(/\/$/, '');
  const websiteUrl = rawWebsite.startsWith('http') ? rawWebsite : `https://${cleanWebsite}`;

  const rawInstagram = channel.instagram?.trim() || '';
  const cleanInsta = rawInstagram.replace(/^@/, '').trim();
  const instagramUrl = `https://instagram.com/${cleanInsta}`;

  const hasLinks = Boolean(cleanWebsite || cleanInsta);

  const handleShare = () => {
    const channelUrl = `https://www.youtube.com/${channel.handle}`;
    navigator.clipboard.writeText(channelUrl).catch(() => {});
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      {/* YouTube Dark Modal Window Box */}
      <div 
        className="bg-[#212121] text-white border border-[#383838] rounded-2xl w-full max-w-[560px] max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-scaleUp font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#333] shrink-0">
          <h2 className="text-xl font-bold text-white tracking-tight">
            {channel.channelName}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1.5 rounded-full hover:bg-[#333] transition-colors cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1 text-sm text-[#f1f1f1]">
          {/* Section 1: Description */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-white tracking-tight">
              Descrição
            </h3>
            <div className="text-sm text-[#f1f1f1] leading-relaxed whitespace-pre-line font-normal antialiased">
              {channel.descriptionFull || channel.descriptionShort}
            </div>
          </div>

          {/* Section 2: Links (Only show links provided in the form) */}
          {hasLinks && (
            <div className="space-y-3 pt-4 border-t border-[#333]">
              <h3 className="text-sm font-bold text-white tracking-tight">
                Links
              </h3>
              <div className="space-y-3.5">
                {cleanWebsite && (
                  <div className="flex items-start space-x-3.5">
                    <div className="w-5 h-5 rounded-full bg-[#333] flex items-center justify-center text-neutral-300 shrink-0 mt-0.5">
                      <Globe className="w-3.5 h-3.5" />
                    </div>
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">Meu Site</p>
                      <a
                        href={websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-[#3ea6ff] hover:underline font-normal block truncate max-w-[420px]"
                      >
                        {cleanWebsite}
                      </a>
                    </div>
                  </div>
                )}

                {cleanInsta && (
                  <div className="flex items-start space-x-3.5">
                    <div className="w-5 h-5 rounded-full bg-[#333] flex items-center justify-center text-neutral-300 shrink-0 mt-0.5">
                      <Globe className="w-3.5 h-3.5" />
                    </div>
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">Meu Instagram</p>
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-[#3ea6ff] hover:underline font-normal block truncate max-w-[420px]"
                      >
                        instagram.com/{cleanInsta}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Section 3: More Info / Mais informações */}
          <div className="space-y-3 pt-4 border-t border-[#333]">
            <h3 className="text-sm font-bold text-white tracking-tight">
              Mais informações
            </h3>

            <div className="space-y-3.5 text-sm text-[#f1f1f1]">
              {/* Email Address Button / Reverter */}
              <div className="flex items-center space-x-3.5">
                <Mail className="w-5 h-5 text-neutral-400 shrink-0" />
                {showEmail ? (
                  <span className="text-sm text-white font-mono bg-[#161616] px-3 py-1 rounded border border-[#333]">
                    {channel.email || 'contato@' + channel.handle.replace('@', '') + '.com'}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowEmail(true)}
                    className="bg-[#272727] hover:bg-[#383838] border border-[#383838] px-3 py-1.5 rounded-full text-xs font-semibold text-white transition-all cursor-pointer"
                  >
                    Ver endereço de e-mail
                  </button>
                )}
              </div>

              {/* YouTube Channel Handle URL */}
              <div className="flex items-center space-x-3.5">
                <Globe className="w-5 h-5 text-neutral-400 shrink-0" />
                <span className="text-[#f1f1f1]">
                  www.youtube.com/{channel.handle}
                </span>
              </div>

              {/* Country */}
              <div className="flex items-center space-x-3.5">
                <Globe className="w-5 h-5 text-neutral-400 shrink-0" />
                <span className="text-[#f1f1f1]">{channel.country || 'Brasil'}</span>
              </div>

              {/* Joined Date */}
              <div className="flex items-center space-x-3.5">
                <Calendar className="w-5 h-5 text-neutral-400 shrink-0" />
                <span className="text-[#f1f1f1]">{channel.joinedDate || 'Inscreveu-se em 18 de ago. de 2025'}</span>
              </div>

              {/* Subscribers */}
              <div className="flex items-center space-x-3.5">
                <Users className="w-5 h-5 text-neutral-400 shrink-0" />
                <span className="text-[#f1f1f1]">{channel.subscribers}</span>
              </div>

              {/* Video Count */}
              <div className="flex items-center space-x-3.5">
                <PlaySquare className="w-5 h-5 text-neutral-400 shrink-0" />
                <span className="text-[#f1f1f1]">{channel.videoCount}</span>
              </div>

              {/* Total Views */}
              <div className="flex items-center space-x-3.5">
                <TrendingUp className="w-5 h-5 text-neutral-400 shrink-0" />
                <span className="text-[#f1f1f1]">{channel.totalViews}</span>
              </div>

              {/* Share Channel Pill Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="bg-[#272727] hover:bg-[#383838] border border-[#3f3f3f] px-4 py-2 rounded-full text-xs font-semibold text-white flex items-center space-x-2 transition-all active:scale-95 cursor-pointer"
                >
                  {copiedShare ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Link copiado!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-white" />
                      <span>Compartilhar canal</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
