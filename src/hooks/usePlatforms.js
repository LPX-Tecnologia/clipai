import { useState, useEffect, useCallback } from 'react';
import { storage } from '../utils/storage';
import { authenticatePlatform, postToPlatform } from '../services/platformPoster';

const KEY = 'platforms';

const DEFAULT_PLATFORMS = {
  tiktok: { connected: false, account: null, accessToken: null, refreshToken: null, expiresAt: null },
  youtube: { connected: false, account: null, accessToken: null, refreshToken: null, expiresAt: null }
};

export function usePlatforms() {
  const [platforms, setPlatforms] = useState(() => storage.get(KEY, DEFAULT_PLATFORMS));

  useEffect(() => {
    storage.set(KEY, platforms);
  }, [platforms]);

  const connect = useCallback(async (platform) => {
    const auth = await authenticatePlatform(platform);
    setPlatforms(prev => ({
      ...prev,
      [platform]: {
        connected: true,
        account: auth.account,
        accessToken: auth.accessToken,
        refreshToken: auth.refreshToken,
        expiresAt: auth.expiresAt
      }
    }));
    return auth;
  }, []);

  const disconnect = useCallback((platform) => {
    setPlatforms(prev => ({
      ...prev,
      [platform]: { ...DEFAULT_PLATFORMS[platform] }
    }));
  }, []);

  const post = useCallback(async (platform, payload) => {
    const plat = platforms[platform];
    if (!plat || !plat.connected) {
      return { success: false, error: 'Plataforma não conectada' };
    }
    return postToPlatform({
      platform,
      accessToken: plat.accessToken,
      ...payload
    });
  }, [platforms]);

  return { platforms, connect, disconnect, post };
}
