import Dexie, { type Table } from 'dexie';
import type { Session, Keystroke, MistakePattern, LessonProgress, CustomContent, DailySummary } from '../types';

export class TypingDB extends Dexie {
  sessions!: Table<Session, number>;
  keystrokes!: Table<Keystroke, number>;
  mistakePatterns!: Table<MistakePattern, number>;
  lessonProgress!: Table<LessonProgress, [string, string]>;
  customContents!: Table<CustomContent, number>;
  dailySummaries!: Table<DailySummary, string>;

  constructor(dbName: string = 'typing-practice') {
    super(dbName);
    this.version(1).stores({
      sessions: '++id, mode, type, startedAt',
      keystrokes: '++id, sessionId, isCorrect',
      mistakePatterns: '++id, key, pattern, count',
      lessonProgress: '[courseId+lessonId], courseId, status',
      customContents: '++id, language, createdAt',
      dailySummaries: 'date',
    });
  }
}

export const db = new TypingDB();
