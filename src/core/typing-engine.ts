import type { TypingState, TypingMode, Keystroke, SessionStatus } from '../types';

export class TypingEngine {
  private targetText: string;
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

  constructor(targetText: string, mode: TypingMode) {
    this.targetText = targetText;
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
    } else {
      this.errors++;
      this.mistakeIndices.add(this.currentIndex);
    }

    this.currentIndex++;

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

  private getElapsedMs(): number {
    if (!this.startTime) return 0;
    if (this.status === 'paused' || this.status === 'finished') {
      return this.accumulatedMs;
    }
    // Running: accumulated + current run duration
    return this.accumulatedMs + (Date.now() - this.startTime);
  }
}

export function createTypingSession(targetText: string, mode: TypingMode): TypingEngine {
  return new TypingEngine(targetText, mode);
}
