import { PlantType } from './types';

class GardenAudioEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.08,
    delay = 0,
    freqEnd?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPlant() {
    this.playTone(220, 0.09, 'triangle', 0.09, 0, 330);
    this.playTone(392, 0.11, 'sine', 0.06, 0.04, 440);
  }

  playDig() {
    this.playTone(180, 0.12, 'triangle', 0.07, 0, 110);
  }

  playShoot(chills = false) {
    const pitchJitter = 0.94 + Math.random() * 0.12;
    if (chills) {
      this.playTone(620 * pitchJitter, 0.08, 'sine', 0.045, 0, 420);
    } else {
      this.playTone(340 * pitchJitter, 0.07, 'triangle', 0.045, 0, 210);
    }
  }

  playHit(armored = false) {
    const pitchJitter = 0.92 + Math.random() * 0.16;
    if (armored) {
      this.playTone(540 * pitchJitter, 0.06, 'square', 0.03, 0, 310);
    } else {
      this.playTone(170 * pitchJitter, 0.06, 'sine', 0.045, 0, 95);
    }
  }

  playPickup(isPlantFood = false) {
    if (isPlantFood) {
      this.playTone(523.25, 0.12, 'sine', 0.08, 0);
      this.playTone(659.25, 0.14, 'sine', 0.08, 0.06);
      this.playTone(783.99, 0.18, 'triangle', 0.09, 0.12);
    } else {
      this.playTone(587.33, 0.09, 'sine', 0.06, 0, 880);
    }
  }

  playPlantFoodSkill(type: PlantType) {
    // Sparkling rising arpeggio customized by plant type
    const chords: Record<PlantType, number[]> = {
      sunflower: [523.25, 659.25, 783.99, 1046.5, 1318.5],
      peashooter: [440, 554.37, 659.25, 880, 1108.73],
      snowpea: [587.33, 739.99, 880, 1174.66, 1479.98],
      wallnut: [392, 493.88, 587.33, 783.99, 987.77],
      snapdragon: [349.23, 440, 523.25, 698.46, 880],
    };
    const notes = chords[type];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.24, idx === notes.length - 1 ? 'triangle' : 'sine', 0.075, idx * 0.055);
    });
  }

  playMower() {
    this.playTone(130, 0.45, 'sawtooth', 0.06, 0, 240);
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      this.playTone(freq, 0.3, 'triangle', 0.09, i * 0.11);
    });
  }

  playDefeat() {
    [330, 293.66, 261.63, 196].forEach((freq, i) => {
      this.playTone(freq, 0.35, 'sawtooth', 0.06, i * 0.14);
    });
  }
}

export const gardenAudio = new GardenAudioEngine();
