// Quỷ Cẩu Anime - Web Audio Cinematic Synthesizer & Soundscape Engine

class AnimeAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private destNode: MediaStreamAudioDestinationNode | null = null;

  // Active oscillators & intervals
  private activeTheme: string = '';
  private bgmLoopInterval: number | null = null;
  private droneOscs: OscillatorNode[] = [];
  private droneGains: GainNode[] = [];

  // Volumes (0 - 1)
  private masterVolume: number = 0.8;
  private bgmVolume: number = 0.7;
  private sfxVolume: number = 0.8;
  private isMuted: boolean = false;
  private isVoiceEnabled: boolean = true;
  private voiceLang: 'vi' | 'ja' = 'vi';

  // Last spoken subtitle id to prevent repeated speech
  private lastSpokenSubId: string | null = null;

  public init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      // Destination for video recording
      this.destNode = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.destNode);
      this.masterGain.connect(this.ctx.destination);
    } catch {
      console.warn("Web Audio API not supported in this environment");
    }
  }

  public getAudioStream(): MediaStreamTrack | null {
    if (!this.destNode) return null;
    return this.destNode.stream.getAudioTracks()[0] || null;
  }

  public resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMasterVolume(v: number) {
    this.masterVolume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.05);
    }
  }

  public setBgmVolume(v: number) {
    this.bgmVolume = Math.max(0, Math.min(1, v));
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(this.bgmVolume, this.ctx.currentTime, 0.05);
    }
  }

  public setSfxVolume(v: number) {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.05);
    }
  }

  public setMute(mute: boolean) {
    this.isMuted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : this.masterVolume, this.ctx.currentTime, 0.05);
    }
    if (mute && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public setVoiceEnabled(enabled: boolean) {
    this.isVoiceEnabled = enabled;
    if (!enabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public setVoiceLang(lang: 'vi' | 'ja') {
    this.voiceLang = lang;
  }

  public stopAllBgm() {
    if (this.bgmLoopInterval !== null) {
      window.clearInterval(this.bgmLoopInterval);
      this.bgmLoopInterval = null;
    }
    this.droneOscs.forEach(osc => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore
      }
    });
    this.droneOscs = [];
    this.droneGains = [];
    this.activeTheme = '';
  }

  // Play Theme corresponding to Act
  public playActTheme(theme: string) {
    this.init();
    this.resume();
    if (!this.ctx || !this.bgmGain) return;
    if (this.activeTheme === theme) return;

    this.stopAllBgm();
    this.activeTheme = theme;

    const t = this.ctx.currentTime;

    switch (theme) {
      case 'eerie_ambient': {
        // Dark deep drone + high whistling eerie flute harmonic
        const drone = this.ctx.createOscillator();
        const droneG = this.ctx.createGain();
        drone.type = 'sawtooth';
        drone.frequency.setValueAtTime(55, t); // A1 sub-bass
        droneG.gain.setValueAtTime(0.08, t);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(140, t);

        drone.connect(filter);
        filter.connect(droneG);
        droneG.connect(this.bgmGain);
        drone.start();

        // Ghostly whistling sine
        const whistle = this.ctx.createOscillator();
        const whistleG = this.ctx.createGain();
        whistle.type = 'sine';
        whistle.frequency.setValueAtTime(440, t);
        whistleG.gain.setValueAtTime(0.03, t);
        whistle.connect(whistleG);
        whistleG.connect(this.bgmGain);
        whistle.start();

        this.droneOscs.push(drone, whistle);
        this.droneGains.push(droneG, whistleG);

        // Slow ominous heartbeat interval
        let step = 0;
        this.bgmLoopInterval = window.setInterval(() => {
          if (step % 4 === 0) {
            this.playHeartbeat();
          }
          step++;
        }, 800);
        break;
      }

      case 'supernatural_omen': {
        // Eerie dissonant chords + roof footsteps
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const g1 = this.ctx.createGain();
        const g2 = this.ctx.createGain();

        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(110, t); // A2
        g1.gain.setValueAtTime(0.12, t);

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(155.56, t); // Eb3 tritone / diabolus in musica
        g2.gain.setValueAtTime(0.08, t);

        osc1.connect(g1);
        osc2.connect(g2);
        g1.connect(this.bgmGain);
        g2.connect(this.bgmGain);

        osc1.start();
        osc2.start();
        this.droneOscs.push(osc1, osc2);
        this.droneGains.push(g1, g2);

        // Distant spooky howls every 6 seconds
        this.bgmLoopInterval = window.setInterval(() => {
          this.playHowl();
        }, 6000);
        break;
      }

      case 'horror_suspense': {
        // Rapid pulse + rising dissonance
        const root = this.ctx.createOscillator();
        const rootG = this.ctx.createGain();
        root.type = 'sawtooth';
        root.frequency.setValueAtTime(73.42, t); // D2
        rootG.gain.setValueAtTime(0.15, t);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(320, t);

        root.connect(filter);
        filter.connect(rootG);
        rootG.connect(this.bgmGain);
        root.start();

        this.droneOscs.push(root);
        this.droneGains.push(rootG);

        let pulse = 0;
        this.bgmLoopInterval = window.setInterval(() => {
          this.playTensionPulse(pulse % 2 === 0 ? 130 : 146.83);
          pulse++;
        }, 450);
        break;
      }

      case 'epic_battle': {
        // Driving shonen battle taiko drums + soaring brass synth
        const bass = this.ctx.createOscillator();
        const bassG = this.ctx.createGain();
        bass.type = 'sawtooth';
        bass.frequency.setValueAtTime(65.41, t); // C2
        bassG.gain.setValueAtTime(0.16, t);
        bass.connect(bassG);
        bassG.connect(this.bgmGain);
        bass.start();

        this.droneOscs.push(bass);
        this.droneGains.push(bassG);

        const notes = [261.63, 293.66, 311.13, 392.00, 466.16, 523.25]; // C minor pentatonic
        let noteIdx = 0;
        this.bgmLoopInterval = window.setInterval(() => {
          this.playBattleBeat();
          if (noteIdx % 2 === 0) {
            this.playEpicLeadNote(notes[noteIdx % notes.length]);
          }
          noteIdx++;
        }, 280);
        break;
      }

      case 'peaceful_dawn': {
        // Soothing warm pad + pentatonic wind bells
        const warm1 = this.ctx.createOscillator();
        const warm2 = this.ctx.createOscillator();
        const g1 = this.ctx.createGain();
        const g2 = this.ctx.createGain();

        warm1.type = 'sine';
        warm1.frequency.setValueAtTime(130.81, t); // C3
        g1.gain.setValueAtTime(0.14, t);

        warm2.type = 'triangle';
        warm2.frequency.setValueAtTime(196.00, t); // G3
        g2.gain.setValueAtTime(0.1, t);

        warm1.connect(g1);
        warm2.connect(g2);
        g1.connect(this.bgmGain);
        g2.connect(this.bgmGain);

        warm1.start();
        warm2.start();
        this.droneOscs.push(warm1, warm2);
        this.droneGains.push(g1, g2);

        const bellNotes = [523.25, 587.33, 659.25, 783.99, 880.00]; // Pentatonic bells
        let bellStep = 0;
        this.bgmLoopInterval = window.setInterval(() => {
          const freq = bellNotes[bellStep % bellNotes.length];
          this.playSpiritBell(freq);
          bellStep++;
        }, 1200);
        break;
      }
    }
  }

  // SFX: Heartbeat thump
  public playHeartbeat() {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(60, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.15);
    g.gain.setValueAtTime(0.4, t);
    g.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  // SFX: Supernatural Howl
  public playHowl() {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(520, t + 1.2);
    osc.frequency.exponentialRampToValueAtTime(220, t + 2.4);

    g.gain.setValueAtTime(0.01, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.8);
    g.gain.exponentialRampToValueAtTime(0.001, t + 2.5);

    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 2.5);
  }

  // SFX: Tension pulse
  public playTensionPulse(freq: number) {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.01, t + 0.35);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.35);
  }

  // SFX: Battle percussion hit
  public playBattleBeat() {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(35, t + 0.18);
    g.gain.setValueAtTime(0.45, t);
    g.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  // SFX: Epic brass lead
  public playEpicLeadNote(freq: number) {
    if (!this.ctx || !this.bgmGain || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.01, t + 0.5);
    osc.connect(g);
    g.connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + 0.5);
  }

  // SFX: Spirit bell chime
  public playSpiritBell(freq: number) {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 1.2);
  }

  // SFX: Sword slash / impact
  public playSwordSlash() {
    this.init();
    this.resume();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const t = this.ctx.currentTime;

    // White noise swoosh + high ping
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, t);
    filter.frequency.exponentialRampToValueAtTime(400, t + 0.2);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.01, t + 0.2);

    noise.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    noise.start(t);
  }

  // SFX: Thunderclap
  public playThunderclap() {
    this.init();
    this.resume();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const t = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 1.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(120, t);
    filter.frequency.linearRampToValueAtTime(80, t + 1.5);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.7, t);
    g.gain.exponentialRampToValueAtTime(0.01, t + 1.5);

    noise.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    noise.start(t);
  }

  // Voice Narration trigger
  public speakSubtitle(subId: string, textVi: string, textEn: string, speaker: string) {
    if (!this.isVoiceEnabled || this.isMuted || !('speechSynthesis' in window)) return;
    if (this.lastSpokenSubId === subId) return;
    this.lastSpokenSubId = subId;

    try {
      window.speechSynthesis.cancel(); // Stop current speech
      const textToSpeak = this.voiceLang === 'vi' ? textVi : textEn;
      const utterance = new SpeechSynthesisUtterance(textToSpeak);

      utterance.rate = speaker === 'Quỷ Cẩu' ? 0.85 : 1.0;
      utterance.pitch = speaker === 'Quỷ Cẩu' ? 0.6 : (speaker === 'Khôi' ? 1.1 : 0.95);
      utterance.lang = this.voiceLang === 'vi' ? 'vi-VN' : 'en-US';

      // Pick matching voice if available
      const voices = window.speechSynthesis.getVoices();
      const targetLang = this.voiceLang === 'vi' ? 'vi' : 'en';
      const matchedVoice = voices.find(v => v.lang.toLowerCase().includes(targetLang));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      // ignore
    }
  }

  public resetLastSpoken() {
    this.lastSpokenSubId = null;
  }
}

export const animeAudio = new AnimeAudioEngine();
