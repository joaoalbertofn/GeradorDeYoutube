'use client';

import { useState, useEffect, useCallback } from 'react';
import { FormData, GeneratedChannel, GenerationPhase } from '../types';

const FORM_CACHE_KEY = 'yt_studio_form_cache_v1';
const CHANNEL_CACHE_KEY = 'yt_studio_channel_cache_v1';
const PHASE_CACHE_KEY = 'yt_studio_phase_cache_v1';
const TEST_PROFILE_KEY = 'yt_studio_test_profile_v1';

// Default example test profile to facilitate initial testing if no custom profile is saved yet
export const DEFAULT_TEST_PROFILE: FormData = {
  profilePhoto: null,
  fullName: 'João Alberto',
  email: 'joao@exemplo.com',
  niche: 'Desenvolvimento Pessoal & Produtividade',
  specialization: 'Ajudo profissionais e empreendedores a organizarem sua rotina, dominarem o foco e acelerarem resultados sem burnout.',
  mainPain: 'Falta de tempo, excesso de informação, desorganização na rotina e a sensação de estar sempre correndo sem sair do lugar.',
  mainDesire: 'Ter uma rotina de alta performance com clareza total das prioridades, mais tempo livre e resultados consistentes.',
  knownFor: 'Método de Organização Minimalista e Sistemas Práticos de Execução Diária.',
  idealClient: 'Profissionais de tecnologia, empreendedores e conhecimento-workers que buscam alta performance.',
  marketMyth: 'Dizem que para ter sucesso você precisa trabalhar 14 horas por dia e sacrificar sua saúde e vida pessoal.',
};

export function useFormCache(initialForm: FormData) {
  const [formData, setFormData] = useState<FormData>(initialForm);
  const [channelData, setChannelData] = useState<GeneratedChannel | null>(null);
  const [phase, setPhase] = useState<GenerationPhase>('idle');
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasSavedProfile, setHasSavedProfile] = useState(false);

  // Helper to safely save item into localStorage and sessionStorage
  const safeSaveStorage = (key: string, data: any) => {
    const jsonString = JSON.stringify(data);
    
    // Try LocalStorage first
    try {
      localStorage.setItem(key, jsonString);
    } catch (e) {
      console.warn(`LocalStorage quota exceeded for ${key}. Attempting fallback without profilePhoto...`, e);
      // Fallback: If quota exceeded (e.g. large photo), save text fields without profilePhoto
      if (data && typeof data === 'object' && 'profilePhoto' in data) {
        try {
          const fallbackData = { ...data, profilePhoto: null };
          localStorage.setItem(key, JSON.stringify(fallbackData));
        } catch (err) {
          console.error(`Failed to save fallback data for ${key}`, err);
        }
      }
    }

    // Mirror to SessionStorage as backup for active browser session
    try {
      sessionStorage.setItem(key, jsonString);
    } catch (e) {
      // ignore
    }
  };

  // Helper to safely read item from storage (tries localStorage then sessionStorage)
  const safeReadStorage = (key: string): string | null => {
    try {
      const localVal = localStorage.getItem(key);
      if (localVal) return localVal;
    } catch (e) {
      // ignore
    }
    try {
      const sessionVal = sessionStorage.getItem(key);
      if (sessionVal) return sessionVal;
    } catch (e) {
      // ignore
    }
    return null;
  };

  // Check on mount if a custom test profile is saved
  useEffect(() => {
    const saved = safeReadStorage(TEST_PROFILE_KEY);
    setHasSavedProfile(!!saved);
  }, []);

  // Load state from storage on initial render
  useEffect(() => {
    try {
      const cachedForm = safeReadStorage(FORM_CACHE_KEY);
      if (cachedForm) {
        setFormData(JSON.parse(cachedForm));
      }

      const cachedChannel = safeReadStorage(CHANNEL_CACHE_KEY);
      if (cachedChannel) {
        setChannelData(JSON.parse(cachedChannel));
      }

      const cachedPhase = safeReadStorage(PHASE_CACHE_KEY);
      if (cachedPhase && cachedPhase !== 'idle') {
        const parsedPhase = JSON.parse(cachedPhase) as GenerationPhase;
        if (parsedPhase === 'complete') {
          setPhase('complete');
        }
      }
    } catch (e) {
      console.warn('Unable to load from storage cache', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save formData to storage whenever it changes
  useEffect(() => {
    if (!isLoaded) return;
    safeSaveStorage(FORM_CACHE_KEY, formData);
  }, [formData, isLoaded]);

  // Save channelData to storage whenever it changes
  useEffect(() => {
    if (!isLoaded) return;
    if (channelData) {
      safeSaveStorage(CHANNEL_CACHE_KEY, channelData);
    } else {
      try {
        localStorage.removeItem(CHANNEL_CACHE_KEY);
        sessionStorage.removeItem(CHANNEL_CACHE_KEY);
      } catch (e) {}
    }
  }, [channelData, isLoaded]);

  // Save phase to storage
  useEffect(() => {
    if (!isLoaded) return;
    safeSaveStorage(PHASE_CACHE_KEY, phase);
  }, [phase, isLoaded]);

  // Save current formData as user's test profile preset
  const saveTestProfile = useCallback(() => {
    safeSaveStorage(TEST_PROFILE_KEY, formData);
    setHasSavedProfile(true);
  }, [formData]);

  // Load saved test profile preset (or default test profile if none saved yet)
  const loadTestProfile = useCallback(() => {
    const saved = safeReadStorage(TEST_PROFILE_KEY);
    if (saved) {
      try {
        setFormData(JSON.parse(saved));
        return true;
      } catch (e) {
        console.warn('Unable to parse saved test profile', e);
      }
    }
    // Fallback to default test profile if user hasn't custom-saved one yet
    setFormData(DEFAULT_TEST_PROFILE);
    return false;
  }, []);

  // Clear cache function
  const clearCache = useCallback(() => {
    try {
      localStorage.removeItem(FORM_CACHE_KEY);
      localStorage.removeItem(CHANNEL_CACHE_KEY);
      localStorage.removeItem(PHASE_CACHE_KEY);
      sessionStorage.removeItem(FORM_CACHE_KEY);
      sessionStorage.removeItem(CHANNEL_CACHE_KEY);
      sessionStorage.removeItem(PHASE_CACHE_KEY);
    } catch (e) {
      // ignore
    }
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
    clearCache,
    saveTestProfile,
    loadTestProfile,
    hasSavedProfile,
    isLoaded,
  };
}

