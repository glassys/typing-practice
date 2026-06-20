export class SoundManager {
  private static ctx: AudioContext | null = null;
  private static enabled: boolean = true;
  private static volume: number = 0.5;

  private static getContext(): AudioContext | null {
    if (SoundManager.ctx) return SoundManager.ctx;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return null;
      SoundManager.ctx = new AudioCtx();
      return SoundManager.ctx;
    } catch {
      return null;
    }
  }

  static init(): void {
    SoundManager.getContext();
  }

  /** Short burst of filtered noise — mechanical keypress feel */
  static playKeypress(): void {
    if (!SoundManager.enabled) return;
    const ctx = SoundManager.getContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') ctx.resume();

    const duration = 0.05; // 50ms
    const now = ctx.currentTime;

    // Create noise buffer
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    // Bandpass filter 2-6kHz
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 4000;
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.value = 0.08 * SoundManager.volume;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration);
  }

  /** Low frequency sine — gentle error buzz */
  static playError(): void {
    if (!SoundManager.enabled) return;
    const ctx = SoundManager.getContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 200;
    gain.gain.value = 0.06 * SoundManager.volume;

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    osc.start(now);
    osc.stop(now + 0.08); // 80ms
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  }

  /** Two ascending tones C5→E5 — completion chime */
  static playComplete(): void {
    if (!SoundManager.enabled) return;
    const ctx = SoundManager.getContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;
    [523, 659].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.value = 0.1 * SoundManager.volume;

      osc.connect(gain);
      gain.connect(ctx.destination);

      const startTime = now + i * 0.1;
      osc.start(startTime);
      osc.stop(startTime + 0.08);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    });
  }

  static setEnabled(enabled: boolean): void {
    SoundManager.enabled = enabled;
  }

  static setVolume(volume: number): void {
    SoundManager.volume = Math.max(0, Math.min(1, volume));
  }
}
