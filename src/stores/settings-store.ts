import { create } from 'zustand';
import type { ThemeMode, KeyboardLayout } from '../types';

interface SettingsState {
  theme: ThemeMode;
  keyboardLayout: KeyboardLayout;
  soundEnabled: boolean;
  soundVolume: number; // 0-1

  setTheme: (theme: ThemeMode) => void;
  setKeyboardLayout: (layout: KeyboardLayout) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSoundVolume: (volume: number) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  theme: (localStorage.getItem('theme') as ThemeMode) || 'light',
  keyboardLayout: (localStorage.getItem('keyboardLayout') as KeyboardLayout) || 'qwerty',
  soundEnabled: localStorage.getItem('soundEnabled') !== 'false',
  soundVolume: parseFloat(localStorage.getItem('soundVolume') || '0.5'),

  setTheme: (theme) => {
    localStorage.setItem('theme', theme);
    set({ theme });
  },
  setKeyboardLayout: (layout) => {
    localStorage.setItem('keyboardLayout', layout);
    set({ keyboardLayout: layout });
  },
  setSoundEnabled: (enabled) => {
    localStorage.setItem('soundEnabled', String(enabled));
    set({ soundEnabled: enabled });
  },
  setSoundVolume: (volume) => {
    localStorage.setItem('soundVolume', String(volume));
    set({ soundVolume: volume });
  },
}));
