import { TypingDB, db as defaultDb } from '../db/schema';
import type { Session, Keystroke, MistakePattern, LessonProgress, CustomContent, DailySummary } from '../types';

export class StorageManager {
  private db: TypingDB;

  constructor(dbName?: string) {
    this.db = dbName ? new TypingDB(dbName) : defaultDb;
  }

  // ===== Sessions =====
  async saveSession(session: Session): Promise<number> {
    return this.db.sessions.add(session);
  }

  async getSession(id: number): Promise<Session | undefined> {
    return this.db.sessions.get(id);
  }

  async getAllSessions(limit = 100): Promise<Session[]> {
    return this.db.sessions.orderBy('startedAt').reverse().limit(limit).toArray();
  }

  async getSessionsInRange(from: number, to: number): Promise<Session[]> {
    return this.db.sessions.where('startedAt').between(from, to, true, true).toArray();
  }

  // ===== Keystrokes =====
  async saveKeystrokes(keystrokes: Keystroke[]): Promise<number> {
    return this.db.keystrokes.bulkAdd(keystrokes);
  }

  async getKeystrokesBySession(sessionId: number): Promise<Keystroke[]> {
    return this.db.keystrokes.where('sessionId').equals(sessionId).toArray();
  }

  async getAllKeystrokes(): Promise<Keystroke[]> {
    return this.db.keystrokes.toArray();
  }

  // ===== MistakePatterns =====
  async upsertMistakePattern(expected: string, typed: string, key: string): Promise<void> {
    const pattern = `${expected}→${typed}`;
    const existing = await this.db.mistakePatterns
      .filter(item => item.pattern === pattern && item.key === key)
      .first();
    if (existing) {
      await this.db.mistakePatterns.update(existing.id!, {
        count: existing.count + 1,
        lastUpdated: Date.now(),
      });
    } else {
      await this.db.mistakePatterns.add({ pattern, key, count: 1, lastUpdated: Date.now() });
    }
  }

  async getAllMistakePatterns(): Promise<MistakePattern[]> {
    return this.db.mistakePatterns.orderBy('count').reverse().toArray();
  }

  async clearMistakePatterns(): Promise<void> {
    await this.db.mistakePatterns.clear();
  }

  // ===== LessonProgress =====
  async saveLessonProgress(progress: LessonProgress): Promise<void> {
    await this.db.lessonProgress.put(progress);
  }

  async getLessonProgress(courseId: string, lessonId: string): Promise<LessonProgress | undefined> {
    return this.db.lessonProgress.get([courseId, lessonId]);
  }

  async getAllLessonProgress(): Promise<LessonProgress[]> {
    return this.db.lessonProgress.toArray();
  }

  // ===== CustomContent =====
  async saveCustomContent(content: CustomContent): Promise<number> {
    return this.db.customContents.add(content);
  }

  async getAllCustomContents(): Promise<CustomContent[]> {
    return this.db.customContents.orderBy('createdAt').reverse().toArray();
  }

  async deleteCustomContent(id: number): Promise<void> {
    await this.db.customContents.delete(id);
  }

  // ===== DailySummary =====
  async upsertDailySummary(summary: DailySummary): Promise<void> {
    await this.db.dailySummaries.put(summary);
  }

  async getDailySummaryByDate(date: string): Promise<DailySummary | undefined> {
    return this.db.dailySummaries.get(date);
  }

  async getDailySummariesInRange(dates: string[]): Promise<DailySummary[]> {
    return this.db.dailySummaries.where('date').anyOf(dates).toArray();
  }

  async getAllDailySummaries(): Promise<DailySummary[]> {
    return this.db.dailySummaries.orderBy('date').reverse().toArray();
  }

  // ===== Utilities =====
  async clearAll(): Promise<void> {
    await Promise.all([
      this.db.sessions.clear(),
      this.db.keystrokes.clear(),
      this.db.mistakePatterns.clear(),
      this.db.lessonProgress.clear(),
      this.db.customContents.clear(),
      this.db.dailySummaries.clear(),
    ]);
  }

  async close(): Promise<void> {
    this.db.close();
  }
}

export const storageManager = new StorageManager();
