'use client';

import React, { useState } from 'react';
import {
  Youtube,
  Download,
  KeyRound,
  X,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ExternalLink,
  Trash2,
} from 'lucide-react';

interface HeaderProps {
  onDownloadDossier?: () => void;
  hasGeneratedChannel?: boolean;
  isGenerating?: boolean;
  apiKey: string;
  onSaveApiKey: (key: string) => void;
  isApiModalOpen: boolean;
  setIsApiModalOpen: (open: boolean) => void;
  isRealAI?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onDownloadDossier,
  hasGeneratedChannel = false,
  isGenerating = false,
  apiKey,
  onSaveApiKey,
  isApiModalOpen,
  setIsApiModalOpen,
  isRealAI,
}) => {
  const [draftKey, setDraftKey] = useState(apiKey);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'ok' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState<string>('');

  const handleOpenModal = () => {
    setDraftKey(apiKey);
    setTestStatus('idle');
    setTestMessage('');
    setIsApiModalOpen(true);
  };

  const handleTestKey = async (keyToTest: string) => {
    setTestStatus('testing');
    setTestMessage('Testando conexão com a API Gemini...');
    try {
      const res = await fetch('/api/health', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: keyToTest.trim() || undefined }),
      });
      const data = await res.json();
      if (data.ok) {
        setTestStatus('ok');
        setTestMessage(data.message || 'Conexão validada com sucesso!');
      } else {
        setTestStatus('error');
        setTestMessage(data.message || 'Falha na validação da chave.');
      }
    } catch {
      setTestStatus('error');
      setTestMessage('Erro de rede ao testar conexão com o servidor.');
    }
  };

  const handleSave = async () => {
    onSaveApiKey(draftKey.trim());
    await handleTestKey(draftKey.trim());
  };

  const handleClearKey = () => {
    setDraftKey('');
    onSaveApiKey('');
    setTestStatus('idle');
    setTestMessage('Chave customizada removida. O app usará a variável GEMINI_API_KEY do servidor (.env.local).');
  };

  return (
    <>
      <header className="h-16 bg-[#0f0f0f] border-b border-[#272727] px-4 md:px-6 flex items-center justify-between z-30 shrink-0 select-none">
        {/* Brand / Logo */}
        <div className="flex items-center space-x-3 min-w-0">
          <div className="flex items-center space-x-1.5 bg-red-600/10 border border-red-500/30 px-2.5 py-1 rounded-full text-red-500 font-semibold text-xs tracking-wider uppercase shrink-0">
            <Youtube className="w-4 h-4 fill-red-600 text-white" />
            <span>YouTube AI Studio</span>
          </div>
          <span className="hidden md:inline-block text-xs text-neutral-400 font-medium border-l border-neutral-700 pl-3 truncate">
            Gerador de Canais Estratégicos
          </span>
        </div>

        {/* Header Right: API Key Status + PDF Download Button */}
        <div className="flex items-center space-x-2.5 shrink-0">
          <button
            type="button"
            onClick={handleOpenModal}
            className={`flex items-center space-x-1.5 text-xs font-semibold px-3 py-2 rounded-lg border transition-all cursor-pointer ${
              isRealAI === true
                ? 'bg-emerald-950/40 border-emerald-700/50 text-emerald-300 hover:bg-emerald-900/50'
                : isRealAI === false
                ? 'bg-amber-950/50 border-amber-600/60 text-amber-300 hover:bg-amber-900/60'
                : apiKey
                ? 'bg-[#1f1f1f] border-emerald-600/40 text-emerald-300 hover:bg-[#2a2a2a]'
                : 'bg-[#1a1a1a] border-[#333] text-neutral-300 hover:bg-[#262626] hover:text-white'
            }`}
            title="Configurar e testar chave da API do Google Gemini"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{apiKey ? 'API Key Ativa' : 'Configurar IA'}</span>
          </button>

          {onDownloadDossier && (
            <button
              type="button"
              onClick={onDownloadDossier}
              disabled={!hasGeneratedChannel || isGenerating}
              className={`flex items-center space-x-2 text-xs font-bold px-3.5 sm:px-4 py-2 rounded-lg transition-all shadow-md active:scale-95 ${
                hasGeneratedChannel && !isGenerating
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-900/40 border border-emerald-500/40 cursor-pointer'
                  : 'bg-neutral-800 text-neutral-500 border border-neutral-700 cursor-not-allowed opacity-60'
              }`}
              title={
                hasGeneratedChannel
                  ? 'Baixar Dossiê Estratégico em PDF'
                  : 'Gere seu canal primeiro para liberar o Dossiê'
              }
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Baixar Dossiê (PDF)</span>
              <span className="sm:hidden">PDF</span>
            </button>
          )}
        </div>
      </header>

      {/* API Key Configuration & Diagnostics Modal */}
      {isApiModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsApiModalOpen(false)}
        >
          <div
            className="bg-[#181818] border border-[#333] rounded-2xl max-w-lg w-full text-neutral-100 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-[#2c2c2c] flex items-center justify-between bg-[#141414]">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-600/15 border border-red-500/30 flex items-center justify-center text-red-400">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">Configuração da API Google Gemini</h2>
                  <p className="text-[11px] text-neutral-400">
                    Suporta Google AI Studio (<code className="text-neutral-200">AIza...</code>) e Vertex Express (<code className="text-neutral-200">AQ....</code>)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsApiModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-[#2a2a2a]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-200 block">
                  Sua Gemini API Key (opcional — sobrescreve o .env.local)
                </label>
                <input
                  type="password"
                  value={draftKey}
                  onChange={(e) => setDraftKey(e.target.value)}
                  placeholder="AIzaSy... ou deixe vazio para testar a chave do .env.local"
                  className="w-full bg-[#111] border border-[#3a3a3a] focus:border-red-500 rounded-lg px-3 py-2.5 text-xs text-white font-mono outline-none"
                />
                <div className="flex items-center justify-between pt-1">
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 text-[11px] text-sky-400 hover:underline"
                  >
                    <span>Gerar chave gratuita no Google AI Studio</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  {apiKey && (
                    <button
                      type="button"
                      onClick={handleClearKey}
                      className="inline-flex items-center space-x-1 text-[11px] text-neutral-400 hover:text-red-400"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Limpar chave</span>
                    </button>
                  )}
                </div>
              </div>

              {testStatus !== 'idle' && (
                <div
                  className={`p-3 rounded-xl border text-xs flex items-start space-x-2.5 ${
                    testStatus === 'testing'
                      ? 'bg-neutral-900 border-neutral-700 text-neutral-300'
                      : testStatus === 'ok'
                      ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-300'
                      : 'bg-red-950/40 border-red-800/60 text-red-200'
                  }`}
                >
                  {testStatus === 'testing' && <Loader2 className="w-4 h-4 animate-spin shrink-0 mt-0.5" />}
                  {testStatus === 'ok' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
                  {testStatus === 'error' && <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />}
                  <span className="leading-relaxed">{testMessage}</span>
                </div>
              )}

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-[#2c2c2c]">
                <button
                  type="button"
                  onClick={() => handleTestKey(draftKey)}
                  disabled={testStatus === 'testing'}
                  className="px-3.5 py-2 rounded-lg border border-[#3a3a3a] text-xs font-semibold text-neutral-200 hover:bg-[#262626] disabled:opacity-50"
                >
                  Testar Conexão
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={testStatus === 'testing'}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold disabled:opacity-50"
                >
                  Salvar e Validar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
