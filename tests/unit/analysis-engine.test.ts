import { describe, it, expect } from 'vitest';
import { AnalysisEngine } from '../../src/core/analysis-engine';
import type { Keystroke, Session } from '../../src/types';

describe('AnalysisEngine', () => {
  describe('analyzeWeaknesses', () => {
    it('should identify keys with high error rates', () => {
      const keystrokes: Keystroke[] = [
        { sessionId: 1, expectedChar: 'a', typedChar: 'a', isCorrect: true, latency: 100, timestamp: 1 },
        { sessionId: 1, expectedChar: 'b', typedChar: 'x', isCorrect: false, latency: 100, timestamp: 2 },
        { sessionId: 1, expectedChar: 'b', typedChar: 'y', isCorrect: false, latency: 100, timestamp: 3 },
        { sessionId: 1, expectedChar: 'b', typedChar: 'b', isCorrect: true, latency: 100, timestamp: 4 },
        { sessionId: 1, expectedChar: 'c', typedChar: 'c', isCorrect: true, latency: 100, timestamp: 5 },
      ];

      const weaknesses = AnalysisEngine.analyzeWeaknesses(keystrokes, []);
      const bWeak = weaknesses.find(w => w.key === 'b');
      expect(bWeak).toBeDefined();
      expect(bWeak!.errorRate).toBeCloseTo(2 / 3, 1);
      expect(bWeak!.totalAttempts).toBe(3);
      expect(bWeak!.mistakes).toBe(2);
    });

    it('should return empty array for no data', () => {
      expect(AnalysisEngine.analyzeWeaknesses([], [])).toEqual([]);
    });
  });

  describe('generateRecommendations', () => {
    it('should generate targeted practice recommendations', () => {
      const weaknesses = [
        { key: 'p', errorRate: 0.5, totalAttempts: 20, mistakes: 10 },
        { key: ';', errorRate: 0.3, totalAttempts: 30, mistakes: 9 },
      ];

      const recs = AnalysisEngine.generateRecommendations(weaknesses);
      expect(recs.length).toBeGreaterThan(0);
      expect(recs[0].targetKeys).toContain('p');
      expect(recs[0].suggestedContent).toBeTruthy();
    });
  });

  describe('computeTrend', () => {
    it('should compute daily trend points from sessions', () => {
      const now = Date.now();
      const day = 86400000;
      const sessions: Session[] = [
        { mode: 'EN', type: 'challenge', contentId: 'x', startedAt: now - day * 2, duration: 120000, totalChars: 300, correctChars: 285, wpm: 50, accuracy: 95, mistakeCount: 15 },
        { mode: 'EN', type: 'challenge', contentId: 'x', startedAt: now - day * 2, duration: 60000, totalChars: 200, correctChars: 180, wpm: 55, accuracy: 90, mistakeCount: 20 },
        { mode: 'EN', type: 'challenge', contentId: 'x', startedAt: now - day, duration: 180000, totalChars: 500, correctChars: 490, wpm: 60, accuracy: 98, mistakeCount: 10 },
      ];

      const trend = AnalysisEngine.computeTrend(sessions, 7);
      expect(trend.length).toBeGreaterThan(0);
      const day2 = trend.find(t => t.date === formatDate(new Date(now - day * 2)));
      expect(day2).toBeDefined();
      expect(day2!.wpm).toBeGreaterThan(0);
    });
  });

  describe('buildDailySummary', () => {
    it('should aggregate sessions into daily summary', () => {
      const today = formatDate(new Date());
      const sessions: Session[] = [
        { mode: 'EN', type: 'challenge', contentId: 'x', startedAt: Date.now(), duration: 60000, totalChars: 100, correctChars: 90, wpm: 50, accuracy: 90, mistakeCount: 10 },
        { mode: 'ZH', type: 'challenge', contentId: 'y', startedAt: Date.now(), duration: 120000, totalChars: 80, correctChars: 76, wpm: 30, accuracy: 95, mistakeCount: 4 },
      ];

      const summary = AnalysisEngine.buildDailySummary(sessions, today);
      expect(summary.date).toBe(today);
      expect(summary.totalSessions).toBe(2);
      expect(summary.totalDuration).toBe(180000);
      expect(summary.avgWpm).toBe(40);
      expect(summary.avgAccuracy).toBeCloseTo(92.5);
      expect(summary.modeBreakdown.EN).toBe(60000);
      expect(summary.modeBreakdown.ZH).toBe(120000);
    });
  });

  describe('detectMistakePatterns', () => {
    it('should detect frequent mistake patterns', () => {
      const keystrokes: Keystroke[] = [
        { sessionId: 1, expectedChar: 't', typedChar: 't', isCorrect: true, latency: 100, timestamp: 1 },
        { sessionId: 1, expectedChar: 'h', typedChar: 'e', isCorrect: false, latency: 100, timestamp: 2 },
        { sessionId: 1, expectedChar: 'e', typedChar: 'e', isCorrect: true, latency: 100, timestamp: 3 },
        { sessionId: 2, expectedChar: 't', typedChar: 't', isCorrect: true, latency: 100, timestamp: 4 },
        { sessionId: 2, expectedChar: 'h', typedChar: 'e', isCorrect: false, latency: 100, timestamp: 5 },
      ];

      const patterns = AnalysisEngine.detectMistakePatterns(keystrokes);
      expect(patterns.length).toBeGreaterThan(0);
      const thPattern = patterns.find(p => p.pattern.includes('t') && p.pattern.includes('h'));
      expect(thPattern).toBeDefined();
      expect(thPattern!.count).toBe(2);
    });
  });
});

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}
