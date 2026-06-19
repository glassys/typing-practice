import { create } from 'zustand';
import type { ChallengeContent, ChallengeMode, TypingMode } from '../types';
import { ContentManager } from '../core/content-manager';

interface ChallengeState {
  contents: ChallengeContent[];
  selectedContent: ChallengeContent | null;
  challengeMode: ChallengeMode;
  filterMode: TypingMode | 'ALL';
  viewingResult: boolean;
  lastResult: { wpm: number; accuracy: number } | null;

  loadContents: () => void;
  setFilter: (mode: TypingMode | 'ALL') => void;
  selectContent: (content: ChallengeContent) => void;
  setChallengeMode: (mode: ChallengeMode) => void;
  endChallenge: (wpm: number, accuracy: number) => void;
  reset: () => void;
}

export const useChallengeStore = create<ChallengeState>((set) => ({
  contents: [],
  selectedContent: null,
  challengeMode: 'timed',
  filterMode: 'ALL',
  viewingResult: false,
  lastResult: null,

  loadContents: () => {
    const contents = ContentManager.getChallengeContents();
    set({ contents });
  },
  setFilter: (mode) => set({ filterMode: mode }),
  selectContent: (content) => set({ selectedContent: content }),
  setChallengeMode: (mode) => set({ challengeMode: mode }),
  endChallenge: (wpm, accuracy) => set({
    viewingResult: true,
    lastResult: { wpm, accuracy },
  }),
  reset: () => set({
    selectedContent: null,
    viewingResult: false,
    lastResult: null,
  }),
}));
