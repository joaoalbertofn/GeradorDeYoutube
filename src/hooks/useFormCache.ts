'use client';

import { useState, useEffect } from 'react';
import { FormData, GeneratedChannel, GenerationPhase } from '../types';

const FORM_CACHE_KEY = 'yt_studio_form_cache_v1';
const CHANNEL_CACHE_KEY = 'yt_studio_channel_cache_v1';
const PHASE_CACHE_KEY = 'yt_studio_phase_cache_v1';

export function useFormCache(initialForm: FormData) {
  const [formData, setFormData] = useState<FormData>(initialForm);
  const [channelData, setChannelData] = useState<GeneratedChannel | null>(null);
  const [phase, setPhase] = useState<GenerationPhase>('idle');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load state from localStorage on initial render
  useEffect(() => {
    try {
      const cachedForm = localStorage.getItem(FORM_CACHE_KEY);
      if (cachedForm) {
        setFormData(JSON.parse(cachedForm));
      }

      const cachedChannel = localStorage.getItem(CHANNEL_CACHE_KEY);
      if (cachedChannel) {
        setChannelData(JSON.parse(cachedChannel));
      }

      const cachedPhase = localStorage.getItem(PHASE_CACHE_KEY);
      if (cachedPhase && cachedPhase !== 'idle') {
        // Restore phase if channel was complete
        const parsedPhase = JSON.parse(cachedPhase) as GenerationPhase;
        if (parsedPhase === 'complete') {
          setPhase('complete');
        }
      }
    } catch (e) {
      console.warn('Unable to load from localStorage cache', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save formData to localStorage whenever it changes
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(FORM_CACHE_KEY, JSON.stringify(formData));
    } catch (e) {
      console.warn('Unable to save formData to localStorage', e);
    }
  }, [formData, isLoaded]);

  // Save channelData to localStorage whenever it changes
  useEffect(() => {
    if (!isLoaded) return;
    try {
      if (channelData) {
        localStorage.setItem(CHANNEL_CACHE_KEY, JSON.stringify(channelData));
      } else {
        localStorage.removeItem(CHANNEL_CACHE_KEY);
      }
    } catch (e) {
      console.warn('Unable to save channelData to localStorage', e);
    }
  }, [channelData, isLoaded]);

  // Save phase to localStorage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(PHASE_CACHE_KEY, JSON.stringify(phase));
    } catch (e) {
      console.warn('Unable to save phase to localStorage', e);
    }
  }, [phase, isLoaded]);

  // Clear cache function
  const clearCache = () => {
    try {
      localStorage.removeItem(FORM_CACHE_KEY);
      localStorage.removeItem(CHANNEL_CACHE_KEY);
      localStorage.removeItem(PHASE_CACHE_KEY);
    } catch (e) {
      // ignore
    }
    setFormData(initialForm);
    setChannelData(null);
    setPhase('idle');
  };

  return {
    formData,
    setFormData,
    channelData,
    setChannelData,
    phase,
    setPhase,
    clearCache,
    isLoaded,
  };
}
