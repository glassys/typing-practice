import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import Dexie from 'dexie';
import { StorageManager } from '../../src/core/storage-manager';
import type { Session, Keystroke, DailySummary } from '../../src/types';

describe('StorageManager', () => {
  let storage: StorageManager;

  beforeAll(async () => {
    await Dexie.delete('test-db');
  });

  beforeEach(async () => {
    storage = new StorageManager('test-db');
    await storage.clearAll();
  });

  afterEach(async () => {
    await storage.clearAll();
    await storage.close();
  });

  describe('Sessions', () => {
    it('should save and retrieve a session', async () => {
      const session: Session = {
        mode: 'EN',
        type: 'challenge',
        contentId: 'test-1',
        startedAt: Date.now(),
        duration: 60000,
        totalChars: 200,
        correctChars: 190,
        wpm: 60,
        accuracy: 95,
        mistakeCount: 10,
      };

      const id = await storage.saveSession(session);
      expect(id).toBeGreaterThan(0);

      const retrieved = await storage.getSession(id);
      expect(retrieved).toBeDefined();
      expect(retrieved!.wpm).toBe(60);
      expect(retrieved!.mode).toBe('EN');
    });

    it('should return all sessions ordered by date desc', async () => {
      await storage.saveSession(makeSession({ wpm: 50, startedAt: 1000 }));
      await storage.saveSession(makeSession({ wpm: 60, startedAt: 2000 }));
      const all = await storage.getAllSessions();
      expect(all).toHaveLength(2);
      expect(all[0].startedAt).toBeGreaterThan(all[1].startedAt);
    });
  });

  describe('Keystrokes', () => {
    it('should save and retrieve keystrokes by session', async () => {
      const sessionId = await storage.saveSession(makeSession({}));
      const ks: Keystroke[] = [
        { sessionId, expectedChar: 'a', typedChar: 'a', isCorrect: true, latency: 100, timestamp: Date.now() },
        { sessionId, expectedChar: 'b', typedChar: 'c', isCorrect: false, latency: 120, timestamp: Date.now() + 100 },
      ];
      await storage.saveKeystrokes(ks);

      const retrieved = await storage.getKeystrokesBySession(sessionId);
      expect(retrieved).toHaveLength(2);
      expect(retrieved[0].isCorrect).toBe(true);
      expect(retrieved[1].isCorrect).toBe(false);
    });
  });

  describe('MistakePatterns', () => {
    it('should upsert mistake patterns', async () => {
      await storage.upsertMistakePattern('th', 'te', 'h');
      await storage.upsertMistakePattern('th', 'te', 'h');
      const all = await storage.getAllMistakePatterns();
      expect(all).toHaveLength(1);
      expect(all[0].count).toBe(2);
    });
  });

  describe('DailySummary', () => {
    it('should upsert daily summary', async () => {
      const summary: DailySummary = {
        date: '2026-06-18',
        totalDuration: 3600000,
        totalSessions: 3,
        avgWpm: 55,
        avgAccuracy: 94,
        modeBreakdown: { EN: 3000000, ZH: 600000, CODE: 0 },
      };
      await storage.upsertDailySummary(summary);
      const retrieved = await storage.getDailySummaryByDate('2026-06-18');
      expect(retrieved).toBeDefined();
      expect(retrieved!.avgWpm).toBe(55);
    });
  });
});

function makeSession(overrides: Partial<Session>): Session {
  return {
    mode: 'EN', type: 'challenge', contentId: 'c1', startedAt: Date.now(),
    duration: 60000, totalChars: 100, correctChars: 90,
    wpm: 50, accuracy: 90, mistakeCount: 10,
    ...overrides,
  };
}
