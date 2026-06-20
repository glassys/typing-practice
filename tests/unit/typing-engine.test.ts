import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createTypingSession } from '../../src/core/typing-engine';

describe('TypingEngine', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  describe('initial state', () => {
    it('should start with idle status and index 0', () => {
      const engine = createTypingSession('hello', 'EN');
      const state = engine.getState();
      expect(state.status).toBe('idle');
      expect(state.currentIndex).toBe(0);
      expect(state.totalChars).toBe(5);
      expect(state.wpm).toBe(0);
      expect(state.accuracy).toBe(100);
    });
  });

  describe('handling keystrokes', () => {
    it('should advance on correct character', () => {
      const engine = createTypingSession('abc', 'EN');
      vi.advanceTimersByTime(100);
      const state1 = engine.handleKey('a');
      expect(state1.status).toBe('running');
      expect(state1.currentIndex).toBe(1);
      expect(state1.lastKeystroke?.isCorrect).toBe(true);
    });

    it('should count errors on incorrect character', () => {
      const engine = createTypingSession('abc', 'EN');
      engine.handleKey('a'); // correct - starts session
      const state = engine.handleKey('x'); // wrong, expected 'b'
      expect(state.currentIndex).toBe(2);
      expect(state.errors).toBe(1);
      expect(state.mistakeIndices.has(1)).toBe(true);
    });

    it('should calculate WPM correctly', () => {
      const engine = createTypingSession('hello world', 'EN');
      // Type all 11 chars correctly, each 200ms apart
      for (let i = 0; i < 11; i++) {
        vi.advanceTimersByTime(200);
        engine.handleKey('hello world'[i]);
      }
      const state = engine.getState();
      // 11 chars in 2200ms = 5 chars/min = 60 WPM (char-based)
      expect(state.wpm).toBeGreaterThan(0);
      expect(state.correctChars).toBe(11);
      expect(state.errors).toBe(0);
    });

    it('should track accuracy', () => {
      const engine = createTypingSession('abcde', 'EN');
      engine.handleKey('a');
      engine.handleKey('x'); // wrong (expected 'b')
      engine.handleKey('c');
      engine.handleKey('y'); // wrong (expected 'd')
      engine.handleKey('e');
      const state = engine.getState();
      expect(state.correctChars).toBe(3);
      expect(state.errors).toBe(2);
      expect(state.accuracy).toBe(60);
    });

    it('should finish when all chars are typed', () => {
      const engine = createTypingSession('ab', 'EN');
      engine.handleKey('a');
      const state = engine.handleKey('b');
      expect(state.status).toBe('finished');
      expect(state.currentIndex).toBe(2);
    });
  });

  describe('pause and resume', () => {
    it('should pause and not process keystrokes', () => {
      const engine = createTypingSession('abc', 'EN');
      engine.handleKey('a');
      engine.pause();
      expect(engine.getState().status).toBe('paused');
      const state = engine.handleKey('b');
      expect(state.currentIndex).toBe(1); // unchanged
    });

    it('should resume and process keystrokes again', () => {
      const engine = createTypingSession('abc', 'EN');
      engine.handleKey('a');
      engine.pause();
      engine.resume();
      expect(engine.getState().status).toBe('running');
      const state = engine.handleKey('b');
      expect(state.currentIndex).toBe(2);
    });
  });

  describe('Chinese input mode', () => {
    it('should handle multi-char expected values for Chinese', () => {
      const engine = createTypingSession('你好世界', 'ZH');
      engine.handleKey('你');
      expect(engine.getState().currentIndex).toBe(1);
      engine.handleKey('好');
      expect(engine.getState().currentIndex).toBe(2);
    });

    it('should skip IME composition characters', () => {
      const engine = createTypingSession('你好', 'ZH');
      // Simulate IME: typing "nihao" then selecting 你好
      // In ZH mode, the engine should only compare final committed characters
      const state = engine.handleKey('你');
      expect(state.lastKeystroke?.isCorrect).toBe(true);
    });
  });

  describe('getWordCount', () => {
    it('should count correct words separated by spaces', () => {
      const engine = createTypingSession('a b c', 'EN');
      engine.handleKey('a');
      engine.handleKey(' ');
      engine.handleKey('b');
      expect(engine.getWordCount()).toBe(1); // only 'a' is a complete word
      engine.handleKey(' ');
      expect(engine.getWordCount()).toBe(2); // 'b' now complete
    });

    it('should count words separated by newlines', () => {
      const engine = createTypingSession('hello\nworld', 'EN');
      engine.handleKey('h');
      engine.handleKey('e');
      engine.handleKey('l');
      engine.handleKey('l');
      engine.handleKey('o');
      engine.handleKey('\n');
      expect(engine.getWordCount()).toBe(1);
    });
  });

  describe('time limit', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    it('should finish when time limit is reached', () => {
      const engine = createTypingSession('hello world test', 'EN', { timeLimitSeconds: 2 });
      engine.handleKey('h'); // starts timer
      vi.advanceTimersByTime(500);
      engine.handleKey('e');
      // Not yet expired — 2s not passed
      expect(engine.getState().status).toBe('running');
      // Advance past 2 seconds, next keystroke should trigger finish
      vi.advanceTimersByTime(1600);
      const state = engine.handleKey('l');
      expect(state.status).toBe('finished');
      expect(state.elapsedMs).toBeGreaterThanOrEqual(2000);
    });

    it('should finish exactly when time limit expires during typing', () => {
      const engine = createTypingSession('abc', 'EN', { timeLimitSeconds: 1 });
      engine.handleKey('a');
      vi.advanceTimersByTime(1100);
      const state = engine.handleKey('b');
      expect(state.status).toBe('finished');
      expect(state.currentIndex).toBe(2); // 'b' was still registered
    });
  });

  describe('word limit', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    it('should finish when word limit is reached', () => {
      const engine = createTypingSession('one two three four five', 'EN', { wordLimit: 2 });
      engine.handleKey('o');
      engine.handleKey('n');
      engine.handleKey('e');
      engine.handleKey(' '); // word 1 complete
      engine.handleKey('t');
      engine.handleKey('w');
      engine.handleKey('o');
      engine.handleKey(' '); // word 2 complete → should finish
      expect(engine.getState().status).toBe('finished');
      expect(engine.getWordCount()).toBe(2);
    });

    it('should count final word without trailing space', () => {
      const engine = createTypingSession('hello world', 'EN', { wordLimit: 2 });
      engine.handleKey('h');
      engine.handleKey('e');
      engine.handleKey('l');
      engine.handleKey('l');
      engine.handleKey('o');
      engine.handleKey(' ');
      engine.handleKey('w');
      engine.handleKey('o');
      engine.handleKey('r');
      engine.handleKey('l');
      const state = engine.handleKey('d'); // last char, word complete
      expect(state.status).toBe('finished');
      expect(engine.getWordCount()).toBe(2);
    });
  });

  describe('backward compatible (no options)', () => {
    it('should behave as before when no options are passed', () => {
      const engine = createTypingSession('abc', 'EN');
      engine.handleKey('a');
      engine.handleKey('b');
      engine.handleKey('c');
      expect(engine.getState().status).toBe('finished');
    });
  });

  describe('Code mode', () => {
    it('should handle special characters', () => {
      const engine = createTypingSession('{()}[]', 'CODE');
      engine.handleKey('{');
      expect(engine.getState().currentIndex).toBe(1);
      engine.handleKey('(');
      engine.handleKey(')');
      engine.handleKey('}');
      engine.handleKey('[');
      const state = engine.handleKey(']');
      expect(state.status).toBe('finished');
    });

    it('should handle newlines and indentation', () => {
      const engine = createTypingSession('if (x) {\n  return;\n}', 'CODE');
      engine.handleKey('i');
      engine.handleKey('f');
      engine.handleKey(' ');
      engine.handleKey('(');
      engine.handleKey('x');
      engine.handleKey(')');
      engine.handleKey(' ');
      engine.handleKey('{');
      engine.handleKey('\n');
      engine.handleKey(' ');
      engine.handleKey(' ');
      engine.handleKey('r');
      expect(engine.getState().currentIndex).toBe(12);
    });
  });
});
