// ========== 枚举 ==========

export type TypingMode = 'EN' | 'ZH' | 'CODE';
export type SessionType = 'lesson' | 'challenge' | 'import';
export type SessionStatus = 'idle' | 'running' | 'paused' | 'finished';
export type LessonStatus = 'locked' | 'unlocked' | 'completed';
export type ThemeMode = 'light' | 'dark';
export type KeyboardLayout = 'qwerty' | 'dvorak' | 'colemak';
export type ChallengeMode = 'timed' | 'fixed' | 'endless';

// ========== 数据模型 ==========

export interface Session {
  id?: number;
  mode: TypingMode;
  type: SessionType;
  contentId: string;
  startedAt: number;       // timestamp ms
  duration: number;         // ms
  totalChars: number;
  correctChars: number;
  wpm: number;
  accuracy: number;         // 0-100
  mistakeCount: number;
}

export interface Keystroke {
  id?: number;
  sessionId: number;
  expectedChar: string;
  typedChar: string;
  isCorrect: boolean;
  latency: number;          // ms since previous keystroke
  timestamp: number;
}

export interface MistakePattern {
  pattern: string;          // e.g. "th→te" (part of compound primary key)
  key: string;              // affected physical key (part of compound primary key)
  count: number;
  lastUpdated: number;
}

export interface LessonProgress {
  courseId: string;
  lessonId: string;
  status: LessonStatus;
  bestWpm: number;
  bestAccuracy: number;
  attempts: number;
}

export interface CustomContent {
  id?: number;
  title: string;
  content: string;
  language: TypingMode;
  createdAt: number;
}

export interface DailySummary {
  date: string;             // YYYY-MM-DD
  totalDuration: number;
  totalSessions: number;
  avgWpm: number;
  avgAccuracy: number;
  modeBreakdown: Record<TypingMode, number>;
}

// ========== 课程定义 ==========

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  content: string;          // 打字目标文本
  targetWpm: number;        // 达标 WPM
  targetAccuracy: number;   // 达标正确率
  order: number;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  mode: TypingMode;
  lessons: Lesson[];
}

// ========== 内容库 ==========

export interface ChallengeContent {
  id: string;
  title: string;
  author: string;
  content: string;
  mode: TypingMode;
  difficulty: 'easy' | 'medium' | 'hard';
}

// ========== TypingArea Props ==========

export interface TypingEngineOptions {
  timeLimitSeconds?: number;
  wordLimit?: number;
}

export interface TypingAreaConfig {
  targetText: string;
  mode: TypingMode;
  sessionType: SessionType;
  contentId: string;
  challengeMode?: ChallengeMode;              // NEW
  engineOptions?: TypingEngineOptions;         // NEW — passed through to engine
  onSessionEnd: (session: Session, keystrokes: Keystroke[]) => void;
  onPause?: () => void;
  onResume?: () => void;
}

// ========== TypingEngine 返回 ==========

export interface TypingState {
  status: SessionStatus;
  currentIndex: number;     // 当前打到第几个字符
  totalChars: number;
  correctChars: number;
  errors: number;
  startTime: number | null;
  elapsedMs: number;
  wpm: number;
  accuracy: number;
  lastKeystroke: Keystroke | null;
  keystrokes: Keystroke[];
  mistakeIndices: Set<number>;
}

// ========== AnalysisEngine 返回 ==========

export interface WeaknessItem {
  key: string;
  errorRate: number;        // 0-1
  totalAttempts: number;
  mistakes: number;
}

export interface TrendPoint {
  date: string;
  wpm: number;
  accuracy: number;
  duration: number;
}

export interface Recommendation {
  title: string;
  description: string;
  targetKeys: string[];
  suggestedContent: string;
}
