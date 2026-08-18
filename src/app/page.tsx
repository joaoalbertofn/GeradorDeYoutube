'use client';

import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { StrategicForm } from '@/components/StrategicForm';
import { YouTubePreview } from '@/components/YouTubePreview';
import { DossierModal } from '@/components/preview/DossierModal';
import { FormData, GeneratedChannel, GenerationPhase } from '@/types';
import { generateChannelData } from '@/lib/aiSimulation';
import { useFormCache } from '@/hooks/useFormCache';
import confetti from 'canvas-confetti';

const INITIAL_FORM_DATA: FormData = {
  profilePhoto: null,
  fullName: '',
  email: '',
  niche: '',
  specialization: '',
  mainPain: '',
  mainDesire: '',
  knownFor: '',
  idealClient: '',
  marketMyth: '',
};

const DEMO_FORM_DATA: FormData = {
  profilePhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  fullName: 'João Alberto',
  email: 'joao.alberto@exemplo.com',
  niche: 'Marketing Digital & Vendas no YouTube',
  specialization: 'Eu ajudo profissionais e experts no seu nicho a atrair novos clientes e vendas no digital através de vídeos no youtube.',
  mainPain: 'Falta de clientes, vendas diárias e depender de indicações ou tráfego pago sem retorno.',
  mainDesire: 'Ter uma agenda lotada, demanda alta de clientes batendo na sua porta e ver vendas digitais acontecendo todos os dias sem gastar com tráfego pago, fazendo o mínimo de esforço (1 vídeo no youtube por semana).',
  knownFor: 'Sou conhecido por orientar quais vídeos exatos devem ser feitos para trazer clientes/vendas de verdade ao invés de métricas de vaidade.',
  idealClient: 'Meu cliente ideal assistiu meus vídeos no youtube, entende minha metodologia e está disposto a investir para crescer rápido.',
  marketMyth: 'É necessário estar em todas as redes sociais e postar todo santo dia para conseguir vender.',
};

export default function Home() {
  // Use persistent LocalStorage Auto-Save Hook
  const {
    formData,
    setFormData,
    channelData,
    setChannelData,
    phase,
    setPhase,
    clearCache,
    isLoaded,
  } = useFormCache(INITIAL_FORM_DATA);

  const [buttonText, setButtonText] = useState('Gerar Meu Canal');
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [userApiKey, setUserApiKey] = useState('');
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');

  // Auto fill demo values
  const handleAutoFill = () => {
    setFormData(DEMO_FORM_DATA);
  };

  // Main AI Generation Orchestration Logic
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'idle' && phase !== 'complete') return;

    // Switch to preview tab on mobile so user sees output
    setMobileTab('preview');

    // Reset channel state
    setPhase('saving_lead');
    setButtonText('Salvando lead...');

    // Generate simulated data structure
    const generated = generateChannelData(formData);
    setChannelData(generated);

    // Timeline Step 1: Saving lead (0.7s) -> Analyzing audience
    setTimeout(() => {
      setPhase('analyzing_aud');
      setButtonText('Analisando audiência...');
    }, 700);

    // Timeline Step 2: Creating magnetic titles (1.4s) -> Rendering
    setTimeout(() => {
      setPhase('creating_titles');
      setButtonText('Criando títulos magnéticos...');
    }, 1400);

    // Timeline Step 3: Phase 1 (2s) - Reveal Identity & Text (Name, Desc, 8 Titles, Views)
    setTimeout(() => {
      setPhase('phase1_text');
      setButtonText('Renderizando seu canal...');
    }, 2000);

    // Timeline Step 4: Phase 2 (4s) - Reveal Banner
    setTimeout(() => {
      setPhase('phase2_banner');
      setButtonText('Gerando capa do canal...');
    }, 3800);

    // Timeline Step 5: Phase 3 (5s) - Popcorn Effect (thumbnails 1 by 1)
    setTimeout(() => {
      setPhase('phase3_popcorn');
      setButtonText('Revelando thumbnails por IA...');

      // Reveal 8 thumbnails with 650ms interval between each
      let revealedCount = 0;
      const interval = setInterval(() => {
        revealedCount++;
        setChannelData((prev) => {
          if (!prev) return null;
          const updatedVideos = prev.videos.map((vid, idx) => {
            if (idx < revealedCount) {
              return { ...vid, isThumbnailRevealed: true };
            }
            return vid;
          });
          return { ...prev, videos: updatedVideos };
        });

        if (revealedCount >= 8) {
          clearInterval(interval);
          setPhase('complete');
          setButtonText('Baixar meu Dossiê');

          // Trigger Confetti!
          try {
            confetti({
              particleCount: 120,
              spread: 80,
              origin: { y: 0.5 },
            });
          } catch (err) {
            // ignore fallback
          }
        }
      }, 650);
    }, 5000);
  };

  if (!isLoaded) {
    return (
      <div className="h-screen w-screen bg-[#0f0f0f] flex items-center justify-center text-neutral-400 text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          <span>Restaurando rascunho salvo...</span>
        </div>
      </div>
    );
  }

  return (
    <main className="h-screen w-screen flex flex-col bg-[#0f0f0f] text-neutral-100 overflow-hidden font-sans">
      {/* Header Bar */}
      <Header
        onAutoFill={handleAutoFill}
        isGenerating={phase !== 'idle' && phase !== 'complete'}
        userApiKey={userApiKey}
        setUserApiKey={setUserApiKey}
      />

      {/* Mobile View Switcher (Visible only on mobile / small screens < lg) */}
      <div className="lg:hidden flex bg-[#161616] border-b border-[#272727] p-1.5 shrink-0 select-none">
        <button
          type="button"
          onClick={() => setMobileTab('form')}
          className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg flex items-center justify-center space-x-2 transition-all ${
            mobileTab === 'form'
              ? 'bg-red-600 text-white shadow-md'
              : 'text-neutral-400 hover:text-white hover:bg-[#222]'
          }`}
        >
          <span>📝 Formulário Estratégico</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg flex items-center justify-center space-x-2 transition-all relative ${
            mobileTab === 'preview'
              ? 'bg-red-600 text-white shadow-md'
              : 'text-neutral-400 hover:text-white hover:bg-[#222]'
          }`}
        >
          <span>📺 Visualização do Canal</span>
          {phase !== 'idle' && phase !== 'complete' && (
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping absolute top-2.5 right-3" />
          )}
        </button>
      </div>

      {/* Main Container: ~30-33% Desktop Form / ~67-70% YouTube Preview & Mobile Tabbed View */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden min-h-0">
        {/* Left Column: Strategic Form (~33% Desktop width, Mobile controlled by Tab) */}
        <div
          className={`h-full overflow-y-auto overflow-x-hidden border-b lg:border-b-0 lg:border-r border-[#272727] lg:col-span-4 xl:col-span-4 ${
            mobileTab === 'form' ? 'block' : 'hidden lg:block'
          }`}
        >
          <StrategicForm
            formData={formData}
            setFormData={setFormData}
            phase={phase}
            buttonText={buttonText}
            onSubmit={handleSubmit}
            onDownloadDossier={() => setIsDossierOpen(true)}
            onClearCache={clearCache}
          />
        </div>

        {/* Right Column: YouTube Replica Preview (~67% Desktop width, Mobile controlled by Tab) */}
        <div
          className={`h-full overflow-y-auto overflow-x-hidden bg-[#0f0f0f] lg:col-span-8 xl:col-span-8 ${
            mobileTab === 'preview' ? 'block' : 'hidden lg:block'
          }`}
        >
          <YouTubePreview
            channel={channelData}
            phase={phase}
            userPhoto={formData.profilePhoto}
          />
        </div>
      </div>

      {/* Strategic Dossier Modal */}
      <DossierModal
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        channel={channelData}
        formData={formData}
      />
    </main>
  );
}
