'use client';

import { useState, useEffect, useCallback } from 'react';
import { FormData, GeneratedChannel, GenerationPhase, ThumbnailRenderMode } from '../types';
import {
  clearChannelMediaAssets,
  getAllMediaAssets,
  saveMediaAsset,
} from '@/lib/mediaStorage';

const FORM_CACHE_KEY = 'yt_studio_form_cache_v2';
const CHANNEL_CACHE_KEY = 'yt_studio_channel_cache_v2';
const PHASE_CACHE_KEY = 'yt_studio_phase_cache_v2';
const TEST_PROFILE_KEY = 'yt_studio_test_profile_v2';
const API_KEY_STORAGE_KEY = 'yt_studio_gemini_api_key_v1';
const RENDER_MODE_STORAGE_KEY = 'yt_studio_render_mode_v1';

export const DEFAULT_TEST_PROFILE: FormData = {
  profilePhoto: null,
  fullName: 'João Alberto',
  email: 'joao@exemplo.com',
  niche: 'Desenvolvimento Pessoal & Produtividade',
  specialization: 'Ajudo profissionais e empreendedores a organizarem sua rotina, dominarem o foco e acelerarem resultados sem burnout.',
  mainPain: 'Falta de tempo, excesso de informação, desorganização na rotina e a sensação de estar sempre correndo sem sair do lugar.',
  mainDesire: 'Ter uma rotina de alta performance com clareza total das prioridades, mais tempo livre e resultados consistentes.',
  knownFor: 'Método de Organização Minimalista e Sistemas Práticos de Execução Diária.',
  idealClient: 'Profissionais de tecnologia, empreendedores e trabalhadores do conhecimento que buscam alta performance.',
  marketMyth: 'Dizem que para ter sucesso você precisa trabalhar 14 horas por dia e sacrificar sua saúde e vida pessoal.',
  instagram: '@joaoalberto.produtividade',
  website: 'https://joaoalberto.com.br',
};

function safeSetLocal(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    console.warn(`[Cache] Não foi possível salvar ${key} no localStorage:`, err);
  }
}

function safeGetLocal(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function useFormCache(initialForm: FormData) {
  const [formData, setFormData] = useState<FormData>(initialForm);
  const [channelData, setChannelData] = useState<GeneratedChannel | null>(null);
  const [phase, setPhase] = useState<GenerationPhase>('idle');
  const [apiKey, setApiKeyState] = useState<string>('');
  const [renderMode, setRenderModeState] = useState<ThumbnailRenderMode>('hybrid');
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasSavedProfile, setHasSavedProfile] = useState(false);

  // Hydrate lightweight metadata from localStorage + heavy images from IndexedDB
  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        const savedProfile = safeGetLocal(TEST_PROFILE_KEY);
        if (active) setHasSavedProfile(Boolean(savedProfile));

        const savedKey = safeGetLocal(API_KEY_STORAGE_KEY);
        if (active && savedKey) setApiKeyState(savedKey);

        const savedMode = safeGetLocal(RENDER_MODE_STORAGE_KEY);
        if (active && (savedMode === 'hybrid' || savedMode === 'full_ai')) {
          setRenderModeState(savedMode);
        }

        const mediaMap = await getAllMediaAssets();

        const cachedFormStr = safeGetLocal(FORM_CACHE_KEY);
        if (cachedFormStr && active) {
          const parsedForm = JSON.parse(cachedFormStr) as FormData;
          setFormData({
            ...initialForm,
            ...parsedForm,
            profilePhoto: mediaMap['profile_photo'] || parsedForm.profilePhoto || null,
          });
        }

        const cachedChannelStr = safeGetLocal(CHANNEL_CACHE_KEY);
        if (cachedChannelStr && active) {
          const parsedChannel = JSON.parse(cachedChannelStr) as GeneratedChannel;
          const hydratedVideos = (parsedChannel.videos || []).map((v) => ({
            ...v,
            thumbnailUrl: mediaMap[`thumb_${v.id}`] || v.thumbnailUrl,
          }));
          setChannelData({
            ...parsedChannel,
            bannerUrl: mediaMap['banner'] || parsedChannel.bannerUrl,
            videos: hydratedVideos,
          });
        }

        const cachedPhaseStr = safeGetLocal(PHASE_CACHE_KEY);
        if (cachedPhaseStr && active) {
          const parsedPhase = JSON.parse(cachedPhaseStr) as GenerationPhase;
          if (parsedPhase === 'complete') {
            setPhase('complete');
          }
        }
      } catch (e) {
        console.warn('Erro ao restaurar cache local:', e);
      } finally {
        if (active) setIsLoaded(true);
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, [initialForm]);

  // Persist lightweight form fields to localStorage & HD profile photo to IndexedDB
  useEffect(() => {
    if (!isLoaded) return;
    const { profilePhoto, ...textFields } = formData;
    safeSetLocal(FORM_CACHE_KEY, JSON.stringify({ ...textFields, profilePhoto: null }));
    saveMediaAsset('profile_photo', profilePhoto || null).catch(() => {});
  }, [formData, isLoaded]);

  // Persist lightweight channel metadata to localStorage & images to IndexedDB
  useEffect(() => {
    if (!isLoaded) return;
    if (channelData) {
      const strippedChannel: GeneratedChannel = {
        ...channelData,
        bannerUrl: channelData.bannerUrl?.startsWith('data:') ? undefined : channelData.bannerUrl,
        videos: channelData.videos.map((v) => ({
          ...v,
          thumbnailUrl: v.thumbnailUrl?.startsWith('data:') ? undefined : v.thumbnailUrl,
        })),
      };
      safeSetLocal(CHANNEL_CACHE_KEY, JSON.stringify(strippedChannel));

      if (channelData.bannerUrl?.startsWith('data:')) {
        saveMediaAsset('banner', channelData.bannerUrl).catch(() => {});
      }
      channelData.videos.forEach((v) => {
        if (v.thumbnailUrl?.startsWith('data:')) {
          saveMediaAsset(`thumb_${v.id}`, v.thumbnailUrl).catch(() => {});
        }
      });
    } else {
      try {
        localStorage.removeItem(CHANNEL_CACHE_KEY);
      } catch {}
    }
  }, [channelData, isLoaded]);

  // Persist phase
  useEffect(() => {
    if (!isLoaded) return;
    safeSetLocal(PHASE_CACHE_KEY, JSON.stringify(phase));
  }, [phase, isLoaded]);

  const setApiKey = useCallback((nextKey: string) => {
    const clean = nextKey.trim();
    setApiKeyState(clean);
    if (clean) {
      safeSetLocal(API_KEY_STORAGE_KEY, clean);
    } else {
      try {
        localStorage.removeItem(API_KEY_STORAGE_KEY);
      } catch {}
    }
  }, []);

  const setRenderMode = useCallback((mode: ThumbnailRenderMode) => {
    setRenderModeState(mode);
    safeSetLocal(RENDER_MODE_STORAGE_KEY, mode);
  }, []);

  const saveTestProfile = useCallback(() => {
    const { profilePhoto, ...textFields } = formData;
    safeSetLocal(TEST_PROFILE_KEY, JSON.stringify({ ...textFields, profilePhoto: null }));
    if (profilePhoto) {
      saveMediaAsset('test_profile_photo', profilePhoto).catch(() => {});
    }
    setHasSavedProfile(true);
  }, [formData]);

  const loadTestProfile = useCallback(async () => {
    const saved = safeGetLocal(TEST_PROFILE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as FormData;
        const mediaMap = await getAllMediaAssets();
        setFormData({
          ...initialForm,
          ...parsed,
          profilePhoto: mediaMap['test_profile_photo'] || formData.profilePhoto || null,
        });
        return true;
      } catch (e) {
        console.warn('Não foi possível ler perfil salvo:', e);
      }
    }
    setFormData((prev) => ({
      ...DEFAULT_TEST_PROFILE,
      profilePhoto: prev.profilePhoto,
    }));
    return false;
  }, [initialForm, formData.profilePhoto]);

  const clearCache = useCallback(() => {
    try {
      localStorage.removeItem(FORM_CACHE_KEY);
      localStorage.removeItem(CHANNEL_CACHE_KEY);
      localStorage.removeItem(PHASE_CACHE_KEY);
    } catch {}
    clearChannelMediaAssets().catch(() => {});
    setFormData(initialForm);
    setChannelData(null);
    setPhase('idle');
  }, [initialForm]);

  return {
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
  };
}
