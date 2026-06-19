import { create } from 'zustand';
import type { TrendPoint, MistakePattern, WeaknessItem } from '../types';
import { storageManager } from '../core/storage-manager';
import { AnalysisEngine } from '../core/analysis-engine';

type RangeKey = '7d' | '30d' | '90d';

interface AnalyticsState {
  range: RangeKey;
  trend: TrendPoint[];
  mistakes: MistakePattern[];
  weaknesses: WeaknessItem[];
  modeBreakdown: { EN: { wpm: number; sessions: number }; ZH: { wpm: number; sessions: number }; CODE: { wpm: number; sessions: number } };
  loading: boolean;

  setRange: (r: RangeKey) => void;
  loadData: () => Promise<void>;
}

const RANGE_DAYS: Record<RangeKey, number> = { '7d': 7, '30d': 30, '90d': 90 };

export const useAnalyticsStore = create<AnalyticsState>((set, get) => ({
  range: '7d',
  trend: [],
  mistakes: [],
  weaknesses: [],
  modeBreakdown: { EN: { wpm: 0, sessions: 0 }, ZH: { wpm: 0, sessions: 0 }, CODE: { wpm: 0, sessions: 0 } },
  loading: false,

  setRange: (range) => {
    set({ range });
    get().loadData();
  },

  loadData: async () => {
    set({ loading: true });
    const { range } = get();
    const days = RANGE_DAYS[range];

    const allSessions = await storageManager.getAllSessions(500);
    const allKeystrokes = await storageManager.getAllKeystrokes();
    const mistakePatterns = await storageManager.getAllMistakePatterns();

    const trend = AnalysisEngine.computeTrend(allSessions, days);
    const weaknesses = AnalysisEngine.analyzeWeaknesses(allKeystrokes, allSessions);

    // Mode breakdown
    const modeData = { EN: { wpm: 0, sessions: 0 }, ZH: { wpm: 0, sessions: 0 }, CODE: { wpm: 0, sessions: 0 } };
    for (const s of allSessions) {
      if (modeData[s.mode]) {
        modeData[s.mode].wpm += s.wpm;
        modeData[s.mode].sessions++;
      }
    }
    for (const mode of ['EN', 'ZH', 'CODE'] as const) {
      if (modeData[mode].sessions > 0) {
        modeData[mode].wpm = Math.round(modeData[mode].wpm / modeData[mode].sessions);
      }
    }

    set({ trend, mistakes: mistakePatterns, weaknesses, modeBreakdown: modeData, loading: false });
  },
}));
