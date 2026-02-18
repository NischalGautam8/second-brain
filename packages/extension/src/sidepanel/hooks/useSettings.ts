// useSettings hook - manages extension settings

import { useState, useEffect, useCallback } from 'react';

interface Settings {
  authToken: string;
  excludePatterns: string[];
  daemonPort: number;
}

const DEFAULT_SETTINGS: Settings = {
  authToken: '',
  excludePatterns: [],
  daemonPort: 21100,
};

interface UseSettingsReturn {
  settings: Settings;
  updateSettings: (updates: Partial<Settings>) => Promise<void>;
  isLoading: boolean;
}

export function useSettings(): UseSettingsReturn {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void chrome.storage.local.get(['authToken', 'excludePatterns', 'daemonPort']).then(
      (stored) => {
        setSettings({
          authToken: (stored['authToken'] as string) ?? '',
          excludePatterns: (stored['excludePatterns'] as string[]) ?? [],
          daemonPort: (stored['daemonPort'] as number) ?? 21100,
        });
        setIsLoading(false);
      },
    );
  }, []);

  const updateSettings = useCallback(async (updates: Partial<Settings>) => {
    const newSettings = { ...settings, ...updates };
    await chrome.storage.local.set(updates);
    setSettings(newSettings);
  }, [settings]);

  return { settings, updateSettings, isLoading };
}
