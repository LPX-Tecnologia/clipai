import { useState, useEffect, useCallback } from 'react';
import { storage } from '../utils/storage';

const KEY = 'config';

const DEFAULT_CONFIG = {
  clipDuration: 30,        // 5–60s
  startTime: 0,            // em segundos
  subtitleStyle: 'modern', // 'modern' | 'classic' | 'animated' | 'minimal'
  subtitleColor: '#ffffff',
  subtitleSize: 56,        // 24-96
  subtitleAnimation: 'fade', // 'fade' | 'pop' | 'slide' | 'typewriter'
  hashtags: ['fyp', 'viral', 'paravoce'],
  description: '',
  platforms: { tiktok: true, youtube: false },
  youtubeApi: '' // endpoint customizado p/ download
};

export function useConfig() {
  const [config, setConfig] = useState(() => storage.get(KEY, DEFAULT_CONFIG));

  useEffect(() => {
    storage.set(KEY, config);
  }, [config]);

  const update = useCallback((patch) => {
    setConfig(prev => ({ ...prev, ...patch }));
  }, []);

  const updateNested = useCallback((path, value) => {
    setConfig(prev => {
      const next = { ...prev };
      const keys = path.split('.');
      let cursor = next;
      for (let i = 0; i < keys.length - 1; i++) {
        cursor[keys[i]] = { ...cursor[keys[i]] };
        cursor = cursor[keys[i]];
      }
      cursor[keys[keys.length - 1]] = value;
      return next;
    });
  }, []);

  const reset = useCallback(() => setConfig(DEFAULT_CONFIG), []);

  return { config, update, updateNested, reset };
}

export { DEFAULT_CONFIG };
