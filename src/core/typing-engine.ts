import type { TypingState, TypingMode, Keystroke, SessionStatus } from '../types';

export interface TypingEngineOptions {
  timeLimitSeconds?: number;
  wordLimit?: number;
}

export class TypingEngine {
  private targetText: string;
  private options: TypingEngineOptions;
  // mode reserved for future mode-specific behavior
  private status: SessionStatus = 'idle';
  private currentIndex: number = 0;
  private correctChars: number = 0;
  private errors: number = 0;
  private startTime: number | null = null;
  /** Accumulated elapsed time up to the most recent pause (ms). */
  private accumulatedMs: number = 0;
  private keystrokes: Keystroke[] = [];
  private mistakeIndices: Set<number> = new Set();
  private lastKeyTime: number | null = null;
  /** 正确键入的完整单词数（以空格/换行为分隔） */
  private wordCount: number = 0;
  /** 上一个被计为"完成单词"的字符索引，避免重复计数 */
  private lastWordEndIndex: number = -1;

  constructor(targetText: string, mode: TypingMode, options?: TypingEngineOptions) {
    this.targetText = targetText;
    this.options = options || {};
    void mode; // reserved for future mode-specific behavior
  }

  handleKey(key: string): TypingState {
    if (this.status === 'finished' || this.status === 'paused') {
      return this.getState();
    }

    // Start timer on first keystroke
    if (this.status === 'idle') {
      this.status = 'running';
      this.startTime = Date.now();
    }

    const expected = this.targetText[this.currentIndex];
    const isCorrect = key === expected;
    const now = Date.now();
    const latency = this.lastKeyTime ? now - this.lastKeyTime : 0;
    this.lastKeyTime = now;

    const keystroke: Keystroke = {
      sessionId: 0, // will be set when saved
      expectedChar: expected,
      typedChar: key,
      isCorrect,
      latency,
      timestamp: now,
    };

    this.keystrokes.push(keystroke);

    if (isCorrect) {
      this.correctChars++;
      // Check word boundary: space, newline, or reached end of text
      if (key === ' ' || key === '\n' || this.currentIndex + 1 >= this.targetText.length) {
        if (this.currentIndex > this.lastWordEndIndex) {
          this.wordCount++;
          this.lastWordEndIndex = this.currentIndex;
        }
      }
    } else {
      this.errors++;
      this.mistakeIndices.add(this.currentIndex);
    }

    this.currentIndex++;

    // Check time limit (after registering current keystroke)
    if (this.options.timeLimitSeconds && this.startTime) {
      const elapsed = this.accumulatedMs + (Date.now() - this.startTime);
      if (elapsed >= this.options.timeLimitSeconds * 1000) {
        this.status = 'finished';
        if (this.startTime) {
          this.accumulatedMs += Date.now() - this.startTime;
        }
        return this.getState();
      }
    }

    // Check word limit
    if (this.options.wordLimit && this.wordCount >= this.options.wordLimit) {
      this.status = 'finished';
      if (this.startTime) {
        this.accumulatedMs += Date.now() - this.startTime;
      }
      return this.getState();
    }

    // Natural end of text
    if (this.currentIndex >= this.targetText.length) {
      this.status = 'finished';
      this.accumulatedMs += Date.now() - this.startTime!;
    }

    return this.getState();
  }

  /** Undo the last keystroke. Returns to idle if at index 0. */
  handleBackspace(): TypingState {
    if (this.currentIndex === 0) return this.getState();
    if (this.status === 'finished') return this.getState();

    const lastKs = this.keystrokes.pop();
    this.currentIndex--;

    if (lastKs) {
      if (lastKs.isCorrect) {
        this.correctChars--;
      } else {
        this.errors--;
        this.mistakeIndices.delete(this.currentIndex);
      }
    }

    // If back to index 0, reset to idle
    if (this.currentIndex === 0) {
      this.status = 'idle';
      this.startTime = null;
      this.accumulatedMs = 0;
      this.lastKeyTime = null;
      this.wordCount = 0;
      this.lastWordEndIndex = -1;
    }

    return this.getState();
  }

  pause(): void {
    if (this.status === 'running') {
      // Capture the elapsed time so far into accumulatedMs
      this.accumulatedMs += Date.now() - this.startTime!;
      this.status = 'paused';
    }
  }

  resume(): void {
    if (this.status === 'paused') {
      this.status = 'running';
      // Reset startTime so that subsequent elapsed is measured from now
      this.startTime = Date.now();
    }
  }

  getState(): TypingState {
    const elapsed = this.getElapsedMs();
    const totalChars = this.correctChars + this.errors;
    const wpm = elapsed > 0
      ? Math.round((this.correctChars / 5) / (elapsed / 60000))
      : 0;
    const accuracy = totalChars > 0
      ? Math.round((this.correctChars / totalChars) * 100)
      : 100;

    return {
      status: this.status,
      currentIndex: this.currentIndex,
      totalChars: this.targetText.length,
      correctChars: this.correctChars,
      errors: this.errors,
      startTime: this.startTime,
      elapsedMs: elapsed,
      wpm,
      accuracy,
      lastKeystroke: this.keystrokes.length > 0 ? this.keystrokes[this.keystrokes.length - 1] : null,
      keystrokes: [...this.keystrokes],
      mistakeIndices: new Set(this.mistakeIndices),
    };
  }

  getWordCount(): number {
    return this.wordCount;
  }

  private getElapsedMs(): number {
    if (!this.startTime) return 0;
    if (this.status === 'paused' || this.status === 'finished') {
      return this.accumulatedMs;
    }
    // Running: accumulated + current run duration
    return this.accumulatedMs + (Date.now() - this.startTime);
  }
}

export function createTypingSession(
  targetText: string,
  mode: TypingMode,
  options?: TypingEngineOptions
): TypingEngine {
  return new TypingEngine(targetText, mode, options);
}
