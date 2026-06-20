import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock AudioContext
class MockOscillatorNode {
  type = 'sine';
  frequency = { value: 440 };
  connect = vi.fn();
  start = vi.fn();
  stop = vi.fn();
}
class MockGainNode {
  gain = { value: 0.1 };
  connect = vi.fn();
}
class MockBufferSourceNode {
  buffer = null;
  connect = vi.fn();
  start = vi.fn();
  stop = vi.fn();
}
class MockAudioBuffer {
  getChannelData = vi.fn(() => new Float32Array(100));
}
class MockAudioContext {
  state = 'suspended';
  currentTime = 0;
  destination = {};
  sampleRate = 44100;
  createOscillator = vi.fn(() => new MockOscillatorNode());
  createGain = vi.fn(() => new MockGainNode());
  createBiquadFilter = vi.fn(() => ({ connect: vi.fn(), frequency: { value: 1000 }, Q: { value: 1 }, type: 'bandpass' }));
  createBuffer = vi.fn(() => new MockAudioBuffer());
  createBufferSource = vi.fn(() => new MockBufferSourceNode());
  resume = vi.fn(() => Promise.resolve());
  close = vi.fn(() => Promise.resolve());
}

// Mock global AudioContext
globalThis.AudioContext = MockAudioContext as any;
(globalThis as any).webkitAudioContext = MockAudioContext;

import { SoundManager } from '../../src/core/sound-manager';

describe('SoundManager', () => {
  beforeEach(() => {
    // Reset singleton state between tests
    SoundManager.setEnabled(true);
    SoundManager.setVolume(0.5);
  });

  it('should initialize AudioContext on first use', () => {
    expect(SoundManager['ctx']).toBeNull();
    SoundManager.playKeypress(); // triggers lazy init
    expect(SoundManager['ctx']).toBeInstanceOf(MockAudioContext);
  });

  it('should not play sounds when disabled', () => {
    SoundManager.setEnabled(false);
    SoundManager.playKeypress();
    // No oscillator created because sound is disabled
    const ctx = SoundManager['ctx'] || new MockAudioContext();
    expect(ctx.createOscillator).not.toHaveBeenCalled();
  });

  it('should apply volume setting', () => {
    SoundManager.setVolume(0.3);
    SoundManager.playKeypress();
    expect(SoundManager['volume']).toBe(0.3);
  });

  it('should not throw when AudioContext is unavailable', () => {
    const original = globalThis.AudioContext;
    delete (globalThis as any).AudioContext;
    expect(() => SoundManager.playKeypress()).not.toThrow();
    globalThis.AudioContext = original;
  });
});
