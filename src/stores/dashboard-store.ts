import { create } from 'zustand';
import type { DailySummary, WeaknessItem, Recommendation, TrendPoint } from '../types';
import { storageManager } from '../core/storage-manager';
import { AnalysisEngine } from '../core/analysis-engine';

interface DashboardState {
  todaySummary: DailySummary | null;
  weaknesses: WeaknessItem[];
  recommendations: Recommendation[];
  trend: TrendPoint[];
  loading: boolean;

  loadData: () => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  todaySummary: null,
  weaknesses: [],
  recommendations: [],
  trend: [],
  loading: false,

  loadData: async () => {
    set({ loading: true });
    try {
      const today = new Date().toISOString().slice(0, 10);

      const allSessions = await storageManager.getAllSessions(200);
      const allKeystrokes = await storageManager.getAllKeystrokes();

      // Today summary
      const todayStart = new Date(today).getTime();
      const tomorrowStart = todayStart + 86400000;
      const todaySessions = allSessions.filter(
        s => s.startedAt >= todayStart && s.startedAt < tomorrowStart
      );
      const todaySummary = AnalysisEngine.buildDailySummary(todaySessions, today);

      // Weaknesses
      const weaknesses = AnalysisEngine.analyzeWeaknesses(allKeystrokes, allSessions);
      const recommendations = AnalysisEngine.generateRecommendations(weaknesses);

      // Trend
      const trend = AnalysisEngine.computeTrend(allSessions, 7);

      set({ todaySummary, weaknesses, recommendations, trend, loading: false });
    } catch {
      set({ loading: false });
    }
  },
}));
