const STORAGE_MUTE_KEY = 'yzg_xmas_2026_muted_v1';

class XmasSoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean;

  constructor() {
    let initialMuted = false;
    try {
      initialMuted = localStorage.getItem(STORAGE_MUTE_KEY) === '1';
    } catch {
      initialMuted = false;
    }
    this.muted = initialMuted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(next: boolean): void {
    this.muted = next;
    try {
      localStorage.setItem(STORAGE_MUTE_KEY, next ? '1' : '0');
    } catch {
      // ignore
    }
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playTap();
    }
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.055);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /**
   * 8-bit 椰诞铃铛连音（投票成功）
   */
  playVoteSuccess(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // E5 - E5 - E5 - G5 - C6 (Jingle Bells snippet)
    const notes = [
      { freq: 659.25, t: 0, dur: 0.11 },
      { freq: 659.25, t: 0.12, dur: 0.11 },
      { freq: 659.25, t: 0.24, dur: 0.18 },
      { freq: 783.99, t: 0.43, dur: 0.12 },
      { freq: 1046.5, t: 0.56, dur: 0.28 },
    ];
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(n.freq, now + n.t);
      gain.gain.setValueAtTime(0.065, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.dur + 0.02);
    }
  }

  /**
   * 弹幕发射“咻-啵”音效
   */
  playDanmakuSend(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.16);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /**
   * 恶搞黑魂礼盒：“YOU DIED / 传火”魂味低沉铜管轰鸣和弦
   */
  playDarkSoulsPrank(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 低沉的魂味不协和低音铜管 + 幽冥泛音
    const voices = [
      { freq: 73.42, type: 'sawtooth' as OscillatorType, gainPeak: 0.16 }, // D2
      { freq: 110.0, type: 'sawtooth' as OscillatorType, gainPeak: 0.12 }, // A2
      { freq: 155.56, type: 'triangle' as OscillatorType, gainPeak: 0.09 }, // Eb3 (tritone/minor gloom)
      { freq: 293.66, type: 'sine' as OscillatorType, gainPeak: 0.06 }, // D4 shimmer
    ];

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 1.45);
    filter.connect(ctx.destination);

    for (const v of voices) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = v.type;
      osc.frequency.setValueAtTime(v.freq * 1.015, now);
      osc.frequency.exponentialRampToValueAtTime(v.freq * 0.97, now + 1.45);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(v.gainPeak, now + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.5);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + 1.55);
    }
  }

  /**
   * 生成海报快门 + 闪光音
   */
  playPosterSnap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [880, 1174.66, 1567.98];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.075, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }
}

export const xmasSound = new XmasSoundEngine();
