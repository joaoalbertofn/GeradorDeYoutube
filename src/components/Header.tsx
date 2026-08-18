'use client';

import React from 'react';
import { Youtube, Download } from 'lucide-react';

interface HeaderProps {
  onDownloadDossier?: () => void;
  hasGeneratedChannel?: boolean;
  isGenerating?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onDownloadDossier,
  hasGeneratedChannel = false,
  isGenerating = false,
}) => {
  return (
    <header className="h-16 bg-[#0f0f0f] border-b border-[#272727] px-4 md:px-6 flex items-center justify-between z-30 shrink-0 select-none">
      {/* Brand / Logo */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-1.5 bg-red-600/10 border border-red-500/30 px-2.5 py-1 rounded-full text-red-500 font-semibold text-xs tracking-wider uppercase">
          <Youtube className="w-4 h-4 fill-red-600 text-white" />
          <span>YouTube AI Studio</span>
        </div>
        <span className="hidden sm:inline-block text-xs text-neutral-400 font-medium border-l border-neutral-700 pl-3">
          Gerador de Canais Estratégicos
        </span>
      </div>

      {/* Header Right: ONLY the PDF Download Button */}
      <div className="flex items-center">
        {onDownloadDossier && (
          <button
            type="button"
            onClick={onDownloadDossier}
            disabled={!hasGeneratedChannel || isGenerating}
            className={`flex items-center space-x-2 text-xs font-bold px-4 py-2 rounded-lg transition-all shadow-md active:scale-95 ${
              hasGeneratedChannel && !isGenerating
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-900/40 border border-emerald-500/40 cursor-pointer animate-pulse'
                : 'bg-neutral-800 text-neutral-500 border border-neutral-700 cursor-not-allowed opacity-60'
            }`}
            title={hasGeneratedChannel ? 'Baixar Dossiê Estratégico em PDF' : 'Gere seu canal primeiro para liberar o Dossiê'}
          >
            <Download className="w-4 h-4" />
            <span>Baixar Dossiê (PDF)</span>
          </button>
        )}
      </div>
    </header>
  );
};
