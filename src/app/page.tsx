'use client';

import React, { useState, useCallback, useRef } from 'react';
import { Header } from '@/components/Header';
import { StrategicForm } from '@/components/StrategicForm';
import { YouTubePreview } from '@/components/YouTubePreview';
import { DossierModal } from '@/components/preview/DossierModal';
import { FormData, GeneratedChannel, VideoItem } from '@/types';
import { generateChannelData } from '@/lib/aiSimulation';
import { useFormCache } from '@/hooks/useFormCache';
import { compositeBannerCanvas } from '@/lib/bannerCompositor';
import { compositeThumbnailCanvas } from '@/lib/thumbnailCompositor';
import confetti from 'canvas-confetti';
import { SlidersHorizontal, Youtube } from 'lucide-react';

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
  website: '',
  instagram: '',
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function Home() {
  const {
    formData,
    setFormData,
    channelData,
    setChannelData,
    phase,
    setPhase,
    apiKey,
    setApiKey,
    renderMode,
    setRenderMode,
    clearCache,
    saveTestProfile,
    loadTestProfile,
    hasSavedProfile,
    isLoaded,
  } = useFormCache(INITIAL_FORM_DATA);

  const [buttonText, setButtonText] = useState('Gerar Meu Canal');
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const activeRunIdRef = useRef<number>(0);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSaveTestProfile = () => {
    saveTestProfile();
    showToast('Perfil salvo como seu padrão de testes!');
  };

  const handleLoadTestProfile = async () => {
    const isCustom = await loadTestProfile();
    showToast(
      isCustom
        ? 'Perfil de teste personalizado carregado!'
        : 'Formulário preenchido com dados de teste padrão!'
    );
  };

  /**
   * Generates (or regenerates) the official 2560x1440 YouTube banner
   * by requesting a bespoke AI icon from /api/generate-banner and compositing
   * with real Inter + Caveat typography via Canvas.
   */
  const generateBannerForChannel = useCallback(
    async (channel: GeneratedChannel, currentForm: FormData): Promise<GeneratedChannel> => {
      setChannelData((prev) =>
        prev ? { ...prev, bannerStatus: 'generating', bannerError: undefined } : prev
      );

      let aiIconDataUrl: string | null = null;
      let bannerIsRealAI = false;
      let bannerError: string | undefined;

      try {
        const res = await fetch('/api/generate-banner', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sloganText: channel.bannerSubtitle,
            subtextNote: channel.bannerNote,
            niche: currentForm.niche,
            accentColor: channel.bannerAccentColor || channel.visualDirection?.paletteHex || '#FF0033',
            iconConcept: channel.bannerIconConcept,
            bannerImagePromptEn: channel.bannerImagePromptEn,
            apiKey: apiKey || undefined,
          }),
        });
        const data = await res.json();
        if (data.iconDataUrl) {
          aiIconDataUrl = data.iconDataUrl;
          bannerIsRealAI = Boolean(data.isRealAI);
        } else if (data.aiError) {
          bannerError = data.aiError;
        }
      } catch (err) {
        bannerError = err instanceof Error ? err.message : 'Erro de rede ao gerar banner';
      }

      const bannerPngUrl = await compositeBannerCanvas({
        sloganText: channel.bannerSubtitle,
        subtextNote: channel.bannerNote,
        niche: currentForm.niche,
        accentColor: channel.bannerAccentColor || channel.visualDirection?.paletteHex || '#FF0033',
        aiIconDataUrl,
      });

      const updated: GeneratedChannel = {
        ...channel,
        bannerUrl: bannerPngUrl,
        bannerStatus: 'ready',
        bannerIsRealAI,
        bannerError,
      };

      setChannelData((prev) =>
        prev
          ? {
              ...prev,
              bannerUrl: bannerPngUrl,
              bannerStatus: 'ready',
              bannerIsRealAI,
              bannerError,
            }
          : updated
      );

      return updated;
    },
    [apiKey, setChannelData]
  );

  /**
   * Generates a single 1280x720 thumbnail with 1 automatic backoff retry on 429 rate-limit.
   */
  const generateSingleThumbnail = useCallback(
    async (
      video: VideoItem,
      index: number,
      channel: GeneratedChannel,
      currentForm: FormData
    ): Promise<void> => {
      setChannelData((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          videos: prev.videos.map((v) =>
            v.id === video.id ? { ...v, thumbnailStatus: 'generating', thumbnailError: undefined } : v
          ),
        };
      });

      let payloadData: {
        thumbnailUrl?: string;
        isRealAI?: boolean;
        modelUsed?: string;
        needsTextOverlay?: boolean;
        aiError?: string;
        aiErrorCode?: string;
      } = {};

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const res = await fetch('/api/generate-thumbnail', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              videoTitle: video.title,
              thumbnailTextPt: video.thumbnailTextPt,
              niche: currentForm.niche,
              imagePromptEn: video.imagePromptEn,
              userPhoto: currentForm.profilePhoto,
              tag: video.tag,
              index,
              apiKey: apiKey || undefined,
              renderMode,
              visualDirection: channel.visualDirection,
            }),
          });
          payloadData = await res.json();
          const isBillingBlock = Boolean(payloadData.aiError?.includes('Billing'));
          if (payloadData.isRealAI || payloadData.aiErrorCode !== 'QUOTA_EXCEEDED' || isBillingBlock) {
            break;
          }
          // Backoff on 429 quota/RPM limit
          await sleep(1800 * (attempt + 1));
        } catch (err) {
          payloadData = {
            aiError: err instanceof Error ? err.message : 'Erro de rede',
          };
        }
      }

      const rawImageUrl =
        payloadData.thumbnailUrl ||
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1280&q=85';
      const isRealAI = Boolean(payloadData.isRealAI);
      const needsOverlay =
        payloadData.needsTextOverlay !== undefined
          ? payloadData.needsTextOverlay
          : !isRealAI || renderMode === 'hybrid';

      const finalThumbnailUrl = needsOverlay
        ? await compositeThumbnailCanvas({
            baseImageUrl: rawImageUrl,
            isRealAIScene: isRealAI,
            headlinePt: video.thumbnailTextPt || 'MÉTODO REVELADO',
            tag: video.tag,
            accentColor: channel.visualDirection?.paletteHex || channel.bannerAccentColor || '#DC2626',
            secondaryColor: channel.visualDirection?.secondaryHex || '#FACC15',
            userPhoto: currentForm.profilePhoto,
          })
        : rawImageUrl;

      setChannelData((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          videos: prev.videos.map((v) =>
            v.id === video.id
              ? {
                  ...v,
                  thumbnailUrl: finalThumbnailUrl,
                  isThumbnailRevealed: true,
                  thumbnailStatus: 'ready',
                  thumbnailIsRealAI: isRealAI,
                  thumbnailModelUsed: payloadData.modelUsed,
                  thumbnailError: payloadData.aiError,
                }
              : v
          ),
        };
      });
    },
    [apiKey, renderMode, setChannelData]
  );

  // Main Real Async Generation Orchestration (Zero fake setTimeouts)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'idle' && phase !== 'complete') return;

    const runId = Date.now();
    activeRunIdRef.current = runId;

    // Switch to preview automatically on mobile
    setMobileTab('preview');
    setPhase('analyzing_aud');
    setButtonText('Gerando estratégia e 8 títulos com IA...');

    // Step 1: Channel Strategy + Copy + Visual Prompts
    let generated: GeneratedChannel;
    try {
      const res = await fetch('/api/generate-channel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formData, apiKey: apiKey || undefined }),
      });
      const data = await res.json();
      if (data.channel) {
        generated = data.channel;
      } else {
        generated = {
          ...generateChannelData(formData),
          aiWarning: data.error || 'Falha na resposta da API.',
        };
      }
    } catch {
      generated = {
        ...generateChannelData(formData),
        aiWarning: 'Erro de rede ao contactar /api/generate-channel.',
      };
    }

    if (activeRunIdRef.current !== runId) return;

    // If AI failed due to missing/invalid/disabled key, stop immediately and prompt user to fix key
    // instead of generating 8 fake fallback thumbnails with repeated selfies
    if (
      generated.isRealAI === false &&
      (generated.aiErrorCode === 'API_DISABLED' ||
        generated.aiErrorCode === 'INVALID_KEY' ||
        generated.aiErrorCode === 'MISSING_KEY')
    ) {
      setChannelData(generated);
      setPhase('idle');
      setButtonText('Gerar Meu Canal');
      setIsApiModalOpen(true);
      showToast('A IA Gemini não pôde rodar: configure uma chave válida para gerar conteúdo e imagens reais.');
      return;
    }

    setChannelData(generated);
    setPhase('phase1_text');

    // Step 2: Generate Real 2560x1440 Banner
    setPhase('phase2_banner');
    setButtonText('Criando banner oficial 2560×1440...');
    const channelWithBanner = await generateBannerForChannel(generated, formData);

    if (activeRunIdRef.current !== runId) return;

    // Step 3: Controlled Concurrency Queue (2 thumbnails at a time)
    setPhase('phase3_popcorn');
    const totalVideos = channelWithBanner.videos.length;
    let completedCount = 0;
    setButtonText(`Gerando thumbnails (0/${totalVideos})...`);

    const queue = channelWithBanner.videos.map((video, index) => ({ video, index }));
    const CONCURRENCY = 2;

    const worker = async () => {
      while (queue.length > 0 && activeRunIdRef.current === runId) {
        const nextItem = queue.shift();
        if (!nextItem) break;
        await generateSingleThumbnail(
          nextItem.video,
          nextItem.index,
          channelWithBanner,
          formData
        );
        completedCount++;
        if (activeRunIdRef.current === runId) {
          setButtonText(`Gerando thumbnails (${completedCount}/${totalVideos})...`);
        }
      }
    };

    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

    if (activeRunIdRef.current !== runId) return;

    setPhase('complete');
    setButtonText('Regerar Canal');

    try {
      confetti({
        particleCount: 110,
        spread: 75,
        origin: { y: 0.55 },
      });
    } catch {
      // ignore
    }
  };

  const handleRegenerateBanner = async () => {
    if (!channelData) return;
    await generateBannerForChannel(channelData, formData);
    showToast('Capa do canal atualizada!');
  };

  const handleRegenerateThumbnail = async (videoId: number) => {
    if (!channelData) return;
    const idx = channelData.videos.findIndex((v) => v.id === videoId);
    if (idx === -1) return;
    await generateSingleThumbnail(channelData.videos[idx], idx, channelData, formData);
    showToast(`Thumbnail #${idx + 1} atualizada!`);
  };

  if (!isLoaded) {
    return (
      <div className="h-screen w-screen bg-[#0f0f0f] flex items-center justify-center text-neutral-400 text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          <span>Restaurando rascunho e imagens salvas...</span>
        </div>
      </div>
    );
  }

  return (
    <main className="h-screen w-screen flex flex-col bg-[#0f0f0f] text-neutral-100 overflow-hidden font-sans">
      <Header
        isGenerating={phase !== 'idle' && phase !== 'complete'}
        onDownloadDossier={() => setIsDossierOpen(true)}
        hasGeneratedChannel={Boolean(channelData) && phase === 'complete'}
        apiKey={apiKey}
        onSaveApiKey={setApiKey}
        isApiModalOpen={isApiModalOpen}
        setIsApiModalOpen={setIsApiModalOpen}
        isRealAI={channelData?.isRealAI}
      />

      {/* Mobile Tab Switcher */}
      <div className="lg:hidden flex border-b border-[#272727] bg-[#141414] shrink-0">
        <button
          type="button"
          onClick={() => setMobileTab('form')}
          className={`flex-1 py-2.5 text-xs font-bold flex items-center justify-center space-x-1.5 border-b-2 transition-colors ${
            mobileTab === 'form'
              ? 'border-red-500 text-white bg-[#1a1a1a]'
              : 'border-transparent text-neutral-400'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Formulário</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex-1 py-2.5 text-xs font-bold flex items-center justify-center space-x-1.5 border-b-2 transition-colors ${
            mobileTab === 'preview'
              ? 'border-red-500 text-white bg-[#1a1a1a]'
              : 'border-transparent text-neutral-400'
          }`}
        >
          <Youtube className="w-3.5 h-3.5 text-red-500" />
          <span>Preview do Canal</span>
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden min-h-0">
        {/* Left Column: Strategic Form */}
        <div
          className={`${
            mobileTab === 'form' ? 'block' : 'hidden'
          } lg:block lg:col-span-4 h-full overflow-y-auto border-r border-[#272727] min-h-0`}
        >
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
            renderMode={renderMode}
            setRenderMode={setRenderMode}
          />
        </div>

        {/* Right Column: YouTube Replica Preview */}
        <div
          className={`${
            mobileTab === 'preview' ? 'block' : 'hidden'
          } lg:block lg:col-span-8 h-full overflow-y-auto bg-[#0f0f0f] min-h-0`}
        >
          <YouTubePreview
            channel={channelData}
            phase={phase}
            userPhoto={formData.profilePhoto}
            onRegenerateBanner={handleRegenerateBanner}
            onRegenerateThumbnail={handleRegenerateThumbnail}
            onOpenApiKeyModal={() => setIsApiModalOpen(true)}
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
