"use client";

/**
 * Procedural sound engine — Web Audio API only, zero external audio files.
 *
 *  - soft pad swell on intro
 *  - tick per frame during count-ups
 *  - whoosh on scene transitions
 *  - chime on the final card (+ confetti moment)
 *  - optional subtle lo-fi beat (oscillator kick / hat / bass) under the story
 *
 * Autoplay-safe: the AudioContext is created lazily on the first user tap
 * and everything is procedural, so there are no buffers to load. Mute
 * preference persists in localStorage ("ghw:muted").
 */

type EngineState = "idle" | "armed" | "running";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private beatGain: GainNode | null = null;
  private beatTimer: ReturnType<typeof setInterval> | null = null;
  private beatStep = 0;
  private state: EngineState = "idle";
  private muted = false;
  private lastTick = 0;

  constructor() {
    if (typeof window !== "undefined") {
      this.muted = window.localStorage.getItem("ghw:muted") === "1";
    }
  }

  /** Create the AudioContext — call from a user-gesture handler only. */
  arm(): void {
    if (this.state !== "idle" || this.muted) return;
    try {
      const AC: typeof AudioContext | undefined =
        typeof AudioContext !== "undefined"
          ? AudioContext
          : (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.85;
      this.master.connect(this.ctx.destination);
      // Separate bus for the background beat so it can duck under accents.
      this.beatGain = this.ctx.createGain();
      this.beatGain.gain.value = 0.0;
      this.beatGain.connect(this.master);
      this.state = "armed";
      if (this.ctx.state === "suspended") void this.ctx.resume();
    } catch {
      // Web Audio unavailable — everything below becomes a no-op.
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(m: boolean): void {
    this.muted = m;
    if (typeof window !== "undefined") {
      window.localStorage.setItem("ghw:muted", m ? "1" : "0");
    }
    if (m) {
      this.stopBeat();
      if (this.beatGain && this.ctx) {
        this.beatGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
    } else if (this.state === "running") {
      this.startBeat();
    }
  }

  private ready(): boolean {
    return !this.muted && this.ctx !== null && this.state !== "idle";
  }

  /** envelope helper: osc → gain envelope → master */
  private tone(
    type: OscillatorType,
    freq: number,
    dur: number,
    peak = 0.15,
    when = 0,
    endFreq?: number,
    destination?: AudioNode
  ): void {
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(destination ?? this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  private noise(dur: number, peak = 0.1, hp = 800, when = 0): void {
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = hp;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(peak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }

  /* ── public cues ── */

  /** Soft pad swell — scene 1 intro / story start. */
  padSwell(): void {
    if (!this.ready()) return;
    this.state = "running";
    // C major-ish pad: root, fifth, octave, drifting up a semitone
    const freqs = [130.81, 196.0, 261.63, 329.63];
    freqs.forEach((f, i) => {
      if (!this.ctx || !this.master) return;
      const t0 = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, t0);
      osc.frequency.linearRampToValueAtTime(f * 1.01, t0 + 2.4);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.05, t0 + 0.5 + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.6);
      osc.connect(gain).connect(this.master);
      osc.start(t0);
      osc.stop(t0 + 2.8);
    });
    this.startBeat();
  }

  /** Tick for count-ups — rate-limited to ~25/sec max. */
  tick(): void {
    if (!this.ready()) return;
    const now = performance.now();
    if (now - this.lastTick < 40) return;
    this.lastTick = now;
    this.tone("square", 2400 + Math.random() * 400, 0.02, 0.025);
  }

  /** Whoosh on scene transitions. */
  whoosh(): void {
    if (!this.ready()) return;
    this.noise(0.28, 0.06, 500);
    this.tone("sine", 320, 0.22, 0.05, 0, 90);
  }

  /** Rising confirm blip (format pick, badge reveal). */
  blip(): void {
    if (!this.ready()) return;
    this.tone("sine", 660, 0.09, 0.08);
    this.tone("sine", 880, 0.12, 0.08, 0.07);
  }

  /** Victory chime + confetti moment — final card. */
  chime(): void {
    if (!this.ready()) return;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((f, i) => this.tone("sine", f, 0.5, 0.12, i * 0.09));
    this.tone("triangle", 130.81, 0.7, 0.08, 0); // root underneath
  }

  /** Slam hit — tier name reveal. */
  slam(): void {
    if (!this.ready()) return;
    this.tone("sine", 150, 0.3, 0.22, 0, 40);
    this.noise(0.18, 0.12, 200);
  }

  /** Soft UI tap. */
  tap(): void {
    if (!this.ready()) return;
    this.tone("sine", 500, 0.05, 0.06);
  }

  /* ── background lo-fi beat (oscillator kick / hat / bass) ── */

  startBeat(): void {
    if (!this.ready() || !this.beatGain || this.beatTimer) return;
    this.state = "running";
    this.beatGain.gain.setTargetAtTime(0.5, this.ctx!.currentTime, 0.6);

    const BPM = 76;
    const stepMs = (60_000 / BPM) / 2; // 8th notes
    const bassNotes = [65.41, 65.41, 73.42, 58.27]; // C2 C2 D2 Bb1 — one per bar

    this.beatStep = 0;
    this.beatTimer = setInterval(() => {
      if (!this.beatGain) return;
      const s = this.beatStep % 8;
      const bar = Math.floor(this.beatStep / 8) % 4;
      if (s === 0 || s === 4) {
        // kick — sine drop
        this.tone("sine", 110, 0.16, 0.32, 0, 45, this.beatGain);
      }
      if (s === 2 || s === 6) {
        // hat — short filtered noise
        if (this.ctx && this.master) {
          const t0 = this.ctx.currentTime;
          const len = Math.floor(this.ctx.sampleRate * 0.05);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          const f = this.ctx.createBiquadFilter();
          f.type = "highpass";
          f.frequency.value = 7000;
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.10, t0);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05);
          src.connect(f).connect(g).connect(this.beatGain);
          src.start(t0);
        }
      }
      if (s === 0) {
        // bass — one note per bar
        this.tone("triangle", bassNotes[bar], 0.9, 0.16, 0, undefined, this.beatGain);
      }
      this.beatStep++;
    }, stepMs);
  }

  stopBeat(): void {
    if (this.beatTimer) {
      clearInterval(this.beatTimer);
      this.beatTimer = null;
    }
  }

  /** Fully stop everything (unmount). */
  dispose(): void {
    this.stopBeat();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.state = "idle";
  }
}

/** Singleton — one engine per page. */
export const sound = typeof window !== "undefined" ? new SoundEngine() : ({} as SoundEngine);
