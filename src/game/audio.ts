class SurvivalAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastStepTime = 0;

  public init(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number
  ): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    const jitter = 0.92 + Math.random() * 0.16;
    osc.frequency.setValueAtTime(freqStart * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(25, freqEnd * jitter),
      now + duration
    );
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playFootstep(isSprint: boolean): void {
    const now = performance.now();
    const minGap = isSprint ? 240 : 370;
    if (now - this.lastStepTime < minGap) return;
    this.lastStepTime = now;
    this.playTone(95, 48, 0.07, 'triangle', 0.045);
  }

  public playJump(): void {
    this.playTone(170, 340, 0.14, 'sine', 0.08);
  }

  public playSwing(): void {
    this.playTone(320, 110, 0.13, 'sawtooth', 0.06);
  }

  public playHit(heavy = false): void {
    this.playTone(heavy ? 130 : 185, 42, heavy ? 0.18 : 0.11, 'square', heavy ? 0.11 : 0.07);
  }

  public playGather(): void {
    this.playTone(260, 440, 0.12, 'triangle', 0.08);
  }

  public playCraft(): void {
    this.playTone(392, 523, 0.16, 'triangle', 0.08);
    window.setTimeout(() => this.playTone(523, 659, 0.18, 'triangle', 0.07), 90);
  }

  public playBuild(): void {
    this.playTone(140, 90, 0.15, 'square', 0.09);
    window.setTimeout(() => this.playTone(220, 330, 0.18, 'triangle', 0.07), 110);
  }

  public playHurt(): void {
    this.playTone(160, 62, 0.22, 'sawtooth', 0.11);
  }

  public playLevelUp(): void {
    const notes = [440, 554, 659, 880];
    notes.forEach((f, idx) => {
      window.setTimeout(() => this.playTone(f, f * 1.01, 0.22, 'triangle', 0.08), idx * 85);
    });
  }
}

export const gameAudio = new SurvivalAudioEngine();
