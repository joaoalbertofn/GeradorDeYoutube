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
    saveTestProfile,
    loadTestProfile,
    hasSavedProfile,
    isLoaded,
  } = useFormCache(INITIAL_FORM_DATA);

  const [buttonText, setButtonText] = useState('Gerar Meu Canal');
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  
  // Track visual message feedback when saving/loading test profile
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSaveTestProfile = () => {
    saveTestProfile();
    showToast('Perfil salvo como seu padrão de testes!');
  };

  const handleLoadTestProfile = () => {
    const isCustom = loadTestProfile();
    showToast(isCustom ? 'Perfil de teste personalizado carregado!' : 'Formulário preenchido com dados de teste padrão!');
  };

  // Main AI Generation Orchestration Logic
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'idle' && phase !== 'complete') return;

    // Start Phase
    setPhase('saving_lead');
    setButtonText('Salvando lead...');

    // Fetch from Gemini API or Intelligent Fallback
    let generated: GeneratedChannel;
    try {
      const res = await fetch('/api/generate-channel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formData }),
      });
      const data = await res.json();
      if (data.channel) {
        generated = data.channel;
      } else {
        generated = generateChannelData(formData);
      }
    } catch (err) {
      generated = generateChannelData(formData);
    }

    setChannelData(generated);

    // Timeline Step 1: Saving lead (0.7s) -> Analyzing audience
    setTimeout(() => {
      setPhase('analyzing_aud');
      setButtonText('Analisando audiência com IA...');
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

      // Fire background AI thumbnail generation requests for each video
      if (generated && generated.videos) {
        generated.videos.forEach(async (vid, idx) => {
          try {
            const res = await fetch('/api/generate-thumbnail', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                videoTitle: vid.title,
                thumbnailTextPt: vid.thumbnailTextPt,
                niche: formData.niche,
                imagePromptEn: vid.imagePromptEn,
                userPhoto: formData.profilePhoto,
                tag: vid.tag,
                index: idx,
              }),
            });
            const data = await res.json();
            if (data.thumbnailUrl) {
              setChannelData((prev) => {
                if (!prev) return null;
                const updatedVideos = prev.videos.map((v) =>
                  v.id === vid.id ? { ...v, thumbnailUrl: data.thumbnailUrl } : v
                );
                return { ...prev, videos: updatedVideos };
              });
            }
          } catch (err) {
            console.warn(`[Thumbnails] Fallback mantido para vídeo ${vid.id}:`, err);
          }
        });
      }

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
          setButtonText('Regerar Canal');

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
      {/* Header Bar with ONLY PDF Download button on top right */}
      <Header
        isGenerating={phase !== 'idle' && phase !== 'complete'}
        onDownloadDossier={() => setIsDossierOpen(true)}
        hasGeneratedChannel={!!channelData && phase === 'complete'}
      />

      {/* Optimized Layout: Form (4 cols / ~33%) vs YouTube Preview (8 cols / ~67%) */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Left Column: Strategic Form (4/12 width Desktop) */}
        <div className="lg:col-span-4 h-full overflow-y-auto border-b lg:border-b-0 border-[#272727]">
          <StrategicForm
            formData={formData}
            setFormData={setFormData}
            phase={phase}
            buttonText={buttonText}
            onSubmit={handleSubmit}
            onClearCache={clearCache}
            onSaveTestProfile={handleSaveTestProfile}
            onLoadTestProfile={handleLoadTestProfile}
            hasSavedProfile={hasSavedProfile}
            toastMessage={toastMessage}
          />
        </div>

        {/* Right Column: YouTube Replica Preview (8/12 width Desktop - Wide & Expansive) */}
        <div className="lg:col-span-8 h-full overflow-y-auto bg-[#0f0f0f]">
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
