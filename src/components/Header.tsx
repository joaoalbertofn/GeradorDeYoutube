'use client';

import React, { useState } from 'react';
import { Youtube, Sparkles, Wand2, Key, Check } from 'lucide-react';

interface HeaderProps {
  onAutoFill: () => void;
  isGenerating: boolean;
  userApiKey?: string;
  setUserApiKey?: (key: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onAutoFill,
  isGenerating,
  userApiKey = '',
  setUserApiKey,
}) => {
  const [showKeyModal, setShowKeyModal] = useState(false);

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

      {/* Action / Auto-fill demo button & Key setup */}
      <div className="flex items-center space-x-3">
        <button
          type="button"
          onClick={onAutoFill}
          disabled={isGenerating}
          className="flex items-center space-x-2 text-xs bg-[#212121] hover:bg-[#333333] border border-[#3f3f3f] text-neutral-200 px-3 py-1.5 rounded-lg transition-all disabled:opacity-50 active:scale-95 shadow-sm"
          title="Preencher com dados de teste de exemplo completo"
        >
          <Wand2 className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden md:inline font-medium">Preenchimento Rápido Exemplo</span>
          <span className="md:hidden font-medium">Demo</span>
        </button>

        {setUserApiKey && (
          <button
            type="button"
            onClick={() => setShowKeyModal(!showKeyModal)}
            className={`flex items-center space-x-1 text-xs px-2.5 py-1.5 rounded-lg border transition-all ${
              userApiKey
                ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
                : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
            }`}
            title="Configurar chave da API Gemini"
          >
            <Key className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-semibold">{userApiKey ? 'Chave Gemini Ativa' : 'API Gemini'}</span>
          </button>
        )}

        <div className="hidden lg:flex items-center space-x-1 bg-neutral-900 border border-neutral-800 text-neutral-300 text-xs px-2.5 py-1.5 rounded-lg">
          <Sparkles className="w-3.5 h-3.5 text-red-500 animate-pulse" />
          <span className="font-semibold text-white">IA 2026 Ready</span>
        </div>
      </div>

      {/* API Key Modal / Popover */}
      {showKeyModal && setUserApiKey && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181818] border border-[#333] p-5 rounded-2xl max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#333] pb-3">
              <h3 className="font-bold text-white text-sm flex items-center space-x-2">
                <Key className="w-4 h-4 text-amber-400" />
                <span>Configurar Chave API Gemini</span>
              </h3>
              <button
                onClick={() => setShowKeyModal(false)}
                className="text-xs text-neutral-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-neutral-400">
              Cole sua chave da API do Google Gemini (`AIza...`) para personalizar a geração.
            </p>
            <input
              type="password"
              placeholder="Cole sua GEMINI_API_KEY aqui..."
              value={userApiKey}
              onChange={(e) => setUserApiKey(e.target.value)}
              className="w-full bg-[#111] border border-[#333] rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-red-500 font-mono"
            />
            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowKeyModal(false)}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all flex items-center space-x-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Salvar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
