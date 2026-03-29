import { useState, useCallback } from 'react';

export interface PrivacySettings {
  privacyEnabled: boolean;
  autoActivate: boolean;
  showNotificationContent: boolean;
  reduceBlueLight: boolean;
  quickToggle: boolean;
  blurBadges: boolean;
  darkModeSync: boolean;
  privacyOnLock: boolean;
  hideLockContent: boolean;
  intensity: number;       // 0–100
  viewingAngle: number;    // 10–90 degrees
}

const DEFAULT_SETTINGS: PrivacySettings = {
  privacyEnabled: false,
  autoActivate: false,
  showNotificationContent: true,
  reduceBlueLight: false,
  quickToggle: true,
  blurBadges: false,
  darkModeSync: true,
  privacyOnLock: false,
  hideLockContent: false,
  intensity: 75,
  viewingAngle: 30,
};

export function usePrivacySettings() {
  const [settings, setSettings] = useState<PrivacySettings>(DEFAULT_SETTINGS);

  const updateSetting = useCallback(
    <K extends keyof PrivacySettings>(key: K, value: PrivacySettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return { settings, updateSetting, resetSettings };
}
