// Web Audio Documentary Score Synthesizer + Human-Like Gemini TTS Audio Engine
import { BgmTheme, VoiceProfileId } from './timeline';

type VoiceStatusListener = (status: {
  state: 'idle' | 'loading' | 'speaking' | 'fallback' | 'error';
  message?: string;
}) => void;

class DocumentaryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private destNode: MediaStreamAudioDestinationNode | null = null;

  private activeTheme = '';
  private bgmLoopInterval: number | null = null;
  private droneOscs: OscillatorNode[] = [];
  private droneGains: GainNode[] = [];

  private masterVolume = 0.88;
  private bgmBaseVolume = 0.36;
  private sfxVolume = 0.5;
  private voiceVolume = 1.0;
  private isMuted = false;
  private isVoiceEnabled = true;
  private voiceLang: 'vi' | 'en' = 'vi';
  private voiceProfile: VoiceProfileId = 'Charon';

  private lastSpokenSubId: string | null = null;
  private activeVoiceSource: AudioBufferSourceNode | null = null;
  private speechAbortController: AbortController | null = null;

  // Client-side decoded AudioBuffer cache & error cooldown guards
  private audioBufferCache = new Map<string, AudioBuffer>();
  private inflightFetches = new Map<string, Promise<AudioBuffer | null>>();
  private failedKeys = new Map<string, number>();
  private ttsCooldownUntil = 0;
  private statusListener: VoiceStatusListener | null = null;

  public setStatusListener(listener: VoiceStatusListener | null) {
    this.statusListener = listener;
  }

  private emitStatus(
    state: 'idle' | 'loading' | 'speaking' | 'fallback' | 'error',
    message?: string
  ) {
    this.statusListener?.({ state, message });
  }

  public init() {
    if (this.ctx) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(
        this.isMuted ? 0 : this.masterVolume,
        this.ctx.currentTime
      );

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(this.bgmBaseVolume, this.ctx.currentTime);
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.setValueAtTime(this.voiceVolume, this.ctx.currentTime);
      this.voiceGain.connect(this.masterGain);

      this.destNode = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.destNode);
      this.masterGain.connect(this.ctx.destination);
    } catch {
      console.warn('Web Audio API unavailable');
    }
  }

  public getAudioStream(): MediaStreamTrack | null {
    if (!this.destNode) return null;
    return this.destNode.stream.getAudioTracks()[0] || null;
  }

  public resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMasterVolume(v: number) {
    this.masterVolume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setTargetAtTime(
        this.masterVolume,
        this.ctx.currentTime,
        0.05
      );
    }
  }

  public setMute(mute: boolean) {
    this.isMuted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        mute ? 0 : this.masterVolume,
        this.ctx.currentTime,
        0.05
      );
    }
    if (mute) {
      this.stopVoicePlayback();
    }
  }

  public setVoiceEnabled(enabled: boolean) {
    this.isVoiceEnabled = enabled;
    if (!enabled) {
      this.stopVoicePlayback();
      this.emitStatus('idle');
    }
  }

  public setVoiceLang(lang: 'vi' | 'en') {
    if (this.voiceLang !== lang) {
      this.voiceLang = lang;
      this.lastSpokenSubId = null;
      this.stopVoicePlayback();
    }
  }

  public setVoiceProfile(profile: VoiceProfileId) {
    if (this.voiceProfile !== profile) {
      this.voiceProfile = profile;
      this.lastSpokenSubId = null;
      this.stopVoicePlayback();
    }
  }

  private duckBgm(ducked: boolean) {
    if (!this.bgmGain || !this.ctx) return;
    const target = ducked ? this.bgmBaseVolume * 0.42 : this.bgmBaseVolume;
    this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
  }

  public stopVoicePlayback() {
    if (this.speechAbortController) {
      this.speechAbortController.abort();
      this.speechAbortController = null;
    }
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.stop();
        this.activeVoiceSource.disconnect();
      } catch {
        // ignore
      }
      this.activeVoiceSource = null;
    }
    this.duckBgm(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public stopAllBgm() {
    if (this.bgmLoopInterval !== null) {
      window.clearInterval(this.bgmLoopInterval);
      this.bgmLoopInterval = null;
    }
    this.droneOscs.forEach((osc) => {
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

  public playActTheme(theme: BgmTheme) {
    this.init();
    this.resume();
    if (!this.ctx || !this.bgmGain) return;
    if (this.activeTheme === theme) return;

    this.stopAllBgm();
    this.activeTheme = theme;
    const t = this.ctx.currentTime;

    switch (theme) {
      case 'winter_elegy': {
        const bass = this.ctx.createOscillator();
        const bassG = this.ctx.createGain();
        bass.type = 'triangle';
        bass.frequency.setValueAtTime(73.42, t);
        bassG.gain.setValueAtTime(0.11, t);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(190, t);

        bass.connect(filter);
        filter.connect(bassG);
        bassG.connect(this.bgmGain);
        bass.start();

        this.droneOscs.push(bass);
        this.droneGains.push(bassG);

        const notes = [293.66, 349.23, 329.63, 220.0];
        let step = 0;
        this.bgmLoopInterval = window.setInterval(() => {
          this.playSoftStringNote(notes[step % notes.length], 2.2, 0.08);
          step++;
        }, 2400);
        break;
      }

      case 'requisition_tension': {
        const osc1 = this.ctx.createOscillator();
        const g1 = this.ctx.createGain();
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(65.41, t);
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(160, t);
        g1.gain.setValueAtTime(0.09, t);

        osc1.connect(filter);
        filter.connect(g1);
        g1.connect(this.bgmGain);
        osc1.start();

        this.droneOscs.push(osc1);
        this.droneGains.push(g1);

        let tick = 0;
        this.bgmLoopInterval = window.setInterval(() => {
          this.playMutedPulse(tick % 2 === 0 ? 130.81 : 138.59);
          tick++;
        }, 1100);
        break;
      }

      case 'exodus_lament': {
        const pad1 = this.ctx.createOscillator();
        const pad2 = this.ctx.createOscillator();
        const g1 = this.ctx.createGain();
        const g2 = this.ctx.createGain();

        pad1.type = 'sine';
        pad1.frequency.setValueAtTime(110, t);
        g1.gain.setValueAtTime(0.11, t);

        pad2.type = 'triangle';
        pad2.frequency.setValueAtTime(164.81, t);
        g2.gain.setValueAtTime(0.06, t);

        pad1.connect(g1);
        pad2.connect(g2);
        g1.connect(this.bgmGain);
        g2.connect(this.bgmGain);
        pad1.start();
        pad2.start();

        this.droneOscs.push(pad1, pad2);
        this.droneGains.push(g1, g2);

        const lamentNotes = [440, 392, 329.63, 293.66, 261.63];
        let idx = 0;
        this.bgmLoopInterval = window.setInterval(() => {
          this.playSoftStringNote(lamentNotes[idx % lamentNotes.length], 2.6, 0.09);
          idx++;
        }, 2600);
        break;
      }

      case 'solidarity_warmth': {
        const warm = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        warm.type = 'sine';
        warm.frequency.setValueAtTime(146.83, t);
        g.gain.setValueAtTime(0.1, t);
        warm.connect(g);
        g.connect(this.bgmGain);
        warm.start();

        this.droneOscs.push(warm);
        this.droneGains.push(g);

        const notes = [293.66, 369.99, 440, 587.33];
        let idx = 0;
        this.bgmLoopInterval = window.setInterval(() => {
          this.playSoftStringNote(notes[idx % notes.length], 1.8, 0.1);
          idx++;
        }, 1600);
        break;
      }

      case 'memorial_dawn': {
        const pad1 = this.ctx.createOscillator();
        const pad2 = this.ctx.createOscillator();
        const g1 = this.ctx.createGain();
        const g2 = this.ctx.createGain();

        pad1.type = 'sine';
        pad1.frequency.setValueAtTime(130.81, t);
        g1.gain.setValueAtTime(0.12, t);

        pad2.type = 'triangle';
        pad2.frequency.setValueAtTime(196.0, t);
        g2.gain.setValueAtTime(0.08, t);

        pad1.connect(g1);
        pad2.connect(g2);
        g1.connect(this.bgmGain);
        g2.connect(this.bgmGain);
        pad1.start();
        pad2.start();

        this.droneOscs.push(pad1, pad2);
        this.droneGains.push(g1, g2);

        const dawnNotes = [523.25, 587.33, 659.25, 783.99, 880];
        let step = 0;
        this.bgmLoopInterval = window.setInterval(() => {
          this.playMemorialChime(dawnNotes[step % dawnNotes.length]);
          step++;
        }, 1800);
        break;
      }
    }
  }

  private playSoftStringNote(freq: number, duration: number, peak: number) {
    if (!this.ctx || !this.bgmGain || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.35);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(g);
    g.connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + duration);
  }

  private playMutedPulse(freq: number) {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.45);
  }

  private playMemorialChime(freq: number) {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 1.5);
  }

  private getCacheKey(subId: string, voice: VoiceProfileId, lang: 'vi' | 'en') {
    return `${subId}:${voice}:${lang}`;
  }

  private async fetchNaturalSpeechBuffer(
    subId: string,
    text: string,
    speaker: string,
    signal?: AbortSignal
  ): Promise<AudioBuffer | null> {
    this.init();
    if (!this.ctx) return null;

    const key = this.getCacheKey(subId, this.voiceProfile, this.voiceLang);
    const cached = this.audioBufferCache.get(key);
    if (cached) return cached;

    if (Date.now() < this.ttsCooldownUntil) return null;
    const failedAt = this.failedKeys.get(key);
    if (failedAt && Date.now() - failedAt < 60_000) return null;

    const existingFlight = this.inflightFetches.get(key);
    if (existingFlight) return existingFlight;

    const fetchPromise = (async (): Promise<AudioBuffer | null> => {
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            speaker,
            voiceName: this.voiceProfile,
            lang: this.voiceLang
          }),
          signal
        });

        if (!res.ok) {
          const errPayload = await res.json().catch(() => ({}));
          this.failedKeys.set(key, Date.now());
          if (res.status === 400 || res.status === 401 || res.status === 403 || res.status === 404 || res.status === 503) {
            this.ttsCooldownUntil = Date.now() + 30_000;
          }
          throw new Error(errPayload.error || `HTTP ${res.status}`);
        }

        const data = (await res.json()) as { audioBase64?: string };
        if (!data.audioBase64 || !this.ctx) return null;

        const binary = atob(data.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }

        const decoded = await this.ctx.decodeAudioData(bytes.buffer.slice(0));
        this.failedKeys.delete(key);
        this.audioBufferCache.set(key, decoded);
        return decoded;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return null;
        }
        this.failedKeys.set(key, Date.now());
        throw err;
      } finally {
        this.inflightFetches.delete(key);
      }
    })();

    this.inflightFetches.set(key, fetchPromise);
    return fetchPromise;
  }

  // Prefetch next narration segment silently so transitions have zero pause
  public prefetchSubtitle(
    subId: string,
    textVi: string,
    textEn: string,
    speaker: string
  ) {
    if (!this.isVoiceEnabled || this.isMuted) return;
    if (Date.now() < this.ttsCooldownUntil) return;
    const key = this.getCacheKey(subId, this.voiceProfile, this.voiceLang);
    const failedAt = this.failedKeys.get(key);
    if (failedAt && Date.now() - failedAt < 60_000) return;
    if (this.audioBufferCache.has(key) || this.inflightFetches.has(key)) return;
    const text = this.voiceLang === 'vi' ? textVi : textEn;
    this.fetchNaturalSpeechBuffer(subId, text, speaker).catch(() => {});
  }

  public async speakSubtitle(
    subId: string,
    textVi: string,
    textEn: string,
    speaker: string
  ) {
    if (!this.isVoiceEnabled || this.isMuted) return;
    if (this.lastSpokenSubId === subId) return;
    this.lastSpokenSubId = subId;

    this.stopVoicePlayback();
    this.init();
    this.resume();

    const text = this.voiceLang === 'vi' ? textVi : textEn;
    const controller = new AbortController();
    this.speechAbortController = controller;

    this.emitStatus('loading');

    try {
      const buffer = await this.fetchNaturalSpeechBuffer(
        subId,
        text,
        speaker,
        controller.signal
      );

      // Verify user didn't seek away or pause while fetching
      if (
        controller.signal.aborted ||
        !this.isVoiceEnabled ||
        this.isMuted ||
        this.lastSpokenSubId !== subId ||
        !this.ctx ||
        !this.voiceGain
      ) {
        return;
      }

      if (buffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(this.voiceGain);
        this.activeVoiceSource = src;
        this.duckBgm(true);
        this.emitStatus('speaking');

        src.onended = () => {
          if (this.activeVoiceSource === src) {
            this.activeVoiceSource = null;
            this.duckBgm(false);
            this.emitStatus('idle');
          }
        };
        src.start();
        return;
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      const msg = err instanceof Error ? err.message : 'Không thể tải giọng AI';
      this.emitStatus('error', msg);
    }

    // Graceful fallback only if server TTS fails
    this.speakBrowserFallback(text, speaker);
  }

  private speakBrowserFallback(text: string, speaker: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speaker === 'Nhân chứng lịch sử' ? 0.94 : 0.98;
      utterance.pitch = 0.95;
      utterance.lang = this.voiceLang === 'vi' ? 'vi-VN' : 'en-US';
      const voices = window.speechSynthesis.getVoices();
      const targetLang = this.voiceLang === 'vi' ? 'vi' : 'en';
      const matched = voices.find((v) =>
        v.lang.toLowerCase().includes(targetLang)
      );
      if (matched) utterance.voice = matched;
      this.emitStatus('fallback');
      window.speechSynthesis.speak(utterance);
    } catch {
      // ignore
    }
  }

  public resetLastSpoken() {
    this.lastSpokenSubId = null;
    this.stopVoicePlayback();
  }
}

export const documentaryAudio = new DocumentaryAudioEngine();
