/**
 * Motor de música y efectos de TeamQuiz (Web Audio, sin archivos externos).
 * Escenas: lobby (ambiente de espera), question (competitiva, sube de ritmo),
 * reveal (tensión baja), finished (victoria).
 */
export type Scene = "off" | "lobby" | "question" | "reveal" | "finished";
export type Sfx = "join" | "go" | "tick" | "beep" | "correct" | "wrong" | "answer" | "fanfare" | "whoosh";

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

interface Chord {
  root: number; // midi (bajo)
  minor: boolean;
}

const PROG: Record<Exclude<Scene, "off">, Chord[]> = {
  lobby: [
    { root: 45, minor: true },
    { root: 41, minor: false },
    { root: 36, minor: false },
    { root: 43, minor: false },
  ],
  question: [
    { root: 33, minor: true },
    { root: 33, minor: true },
    { root: 29, minor: false },
    { root: 31, minor: false },
    { root: 33, minor: true },
    { root: 36, minor: false },
    { root: 29, minor: false },
    { root: 28, minor: false },
  ],
  reveal: [
    { root: 36, minor: false },
    { root: 43, minor: false },
    { root: 45, minor: true },
    { root: 41, minor: false },
  ],
  finished: [
    { root: 36, minor: false },
    { root: 41, minor: false },
    { root: 43, minor: false },
    { root: 36, minor: false },
  ],
};

// Variaciones musicales para DorefiQuiz
const MELODIES = {
  lobby: [
    [0, 4, 7, 12, 7, 4, 2, 4],
    [0, 2, 5, 9, 7, 5, 2, 0],
    [0, 7, 9, 12, 9, 7, 4, 2],
  ],

  question: [
    [0, 3, 7, 10, 7, 3, 5, 7],
    [0, 7, 12, 10, 7, 5, 3, 5],
    [0, 5, 7, 12, 10, 7, 5, 3],
    [0, 3, 5, 7, 10, 12, 7, 5],
    [0, 7, 5, 3, 7, 10, 12, 7],
  ],
};

class MusicEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private noise!: AudioBuffer;
  private scene: Scene = "off";
  private step = 0;
  private nextTime = 0;
  private timer: number | null = null;
  private intensity = 0;
  private melodyIndex = 0;
  private lastMelodyIndex = -1;
  private _muted = localStorage.getItem("tq-muted") === "1";
  private _volume = Number(localStorage.getItem("tq-volume") ?? "0.7");
  private listeners = new Set<() => void>();

  nextMelody() {
  const melodies =
    this.scene === "lobby"
      ? MELODIES.lobby
      : MELODIES.question;

  if (melodies.length <= 1) return;

  let next = this.melodyIndex;

  do {
    next = Math.floor(Math.random() * melodies.length);
  } while (next === this.lastMelodyIndex);

  this.melodyIndex = next;
  this.lastMelodyIndex = next;
}

  get muted() {
    return this._muted;
  }
  get volume() {
    return this._volume;
  }
  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private emit() {
    this.listeners.forEach((l) => l());
  }

  /** Debe llamarse desde un clic del usuario (política de autoplay) */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      const comp = this.ctx.createDynamicsCompressor();
      this.musicBus = this.ctx.createGain();
      this.sfxBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.55;
      this.sfxBus.gain.value = 0.9;
      this.musicBus.connect(this.master);
      this.sfxBus.connect(this.master);
      this.master.connect(comp);
      comp.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.applyVolume();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    if (this.scene !== "off") this.startLoop();
  }

  private applyVolume() {
    if (!this.ctx) return;
    this.master.gain.setTargetAtTime(this._muted ? 0 : this._volume, this.ctx.currentTime, 0.05);
  }

  setMuted(m: boolean) {
    this._muted = m;
    localStorage.setItem("tq-muted", m ? "1" : "0");
    this.applyVolume();
    this.emit();
  }
  setVolume(v: number) {
    this._volume = v;
    localStorage.setItem("tq-volume", String(v));
    if (v > 0 && this._muted) this.setMuted(false);
    this.applyVolume();
    this.emit();
  }

  setScene(s: Scene) {
    if (s === this.scene) return;
    this.scene = s;
    this.step = 0;
    if (s === "lobby" || s === "question") {
    this.nextMelody();
  }
    if (s === "off") {
      this.stopLoop();
      return;
    }
    if (this.ctx) {
      this.nextTime = this.ctx.currentTime + 0.08;
      this.startLoop();
    }
  }

  /** 0..1: sube el ritmo y añade capas */
  setIntensity(i: number) {
    this.intensity = Math.max(0, Math.min(1, i));
  }

  private startLoop() {
    if (!this.ctx || this.timer !== null) return;
    this.nextTime = Math.max(this.nextTime, this.ctx.currentTime + 0.05);
    this.timer = window.setInterval(() => this.pump(), 40);
  }
  private stopLoop() {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
  }

  private bpm() {
    switch (this.scene) {
      case "question":
        return 132 + this.intensity * 34;
      case "lobby":
        return 100;
      case "reveal":
        return 96;
      case "finished":
        return 124;
      default:
        return 100;
    }
  }

  private pump() {
    if (!this.ctx || this.scene === "off") return;
    while (this.nextTime < this.ctx.currentTime + 0.16) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += 60 / this.bpm() / 4;
      this.step++;
    }
  }

  // ---- voces ----
  private tone(freq: number, t: number, dur: number, type: OscillatorType, vol: number, cutoff = 4000, bus?: GainNode, attack = 0.005) {
    const c = this.ctx!;
    const o = c.createOscillator();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    f.type = "lowpass";
    f.frequency.value = cutoff;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(bus ?? this.musicBus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  private kick(t: number, vol = 0.9) {
    const c = this.ctx!;
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g).connect(this.musicBus);
    o.start(t);
    o.stop(t + 0.25);
  }
  private noiseHit(t: number, dur: number, vol: number, hp: number) {
    const c = this.ctx!;
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    s.buffer = this.noise;
    f.type = "highpass";
    f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(this.musicBus);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.02);
  }

  private playStep(step: number, t: number) {
    const sc = this.scene as Exclude<Scene, "off">;
    const prog = PROG[sc];
    const s = step % 16;
    const chord = prog[Math.floor(step / 16) % prog.length];
    const tri = chord.minor ? [0, 3, 7] : [0, 4, 7];
    const sd = 60 / this.bpm() / 4;
    const I = this.intensity;

    if (sc === "question") {
      if (s % 4 === 0) this.kick(t, 0.95);
      if (s === 4 || s === 12) this.noiseHit(t, 0.14, 0.32, 1800);
      if (s % 2 === 1) this.noiseHit(t, 0.04, 0.12, 8000);
      if (I > 0.5 && s % 2 === 0) this.noiseHit(t, 0.03, 0.07, 9000);
      if (I > 0.5 && (s === 14 || s === 15)) this.noiseHit(t, 0.1, 0.25, 2500);
      // bajo
      if (s % 2 === 0) {
        const oct = s === 6 || s === 14 ? 12 : 0;
        this.tone(mtof(chord.root + oct), t, sd * 1.8, "sawtooth", 0.24, 420 + I * 500);
      }
      // Melodía variable durante las preguntas
const melody = MELODIES.question[this.melodyIndex];

if (s % 2 === 0 || I > 0.5) {
  const note = melody[Math.floor(s / 2) % melody.length];
  const n = note + 36 + (s >= 8 && I > 0.3 ? 12 : 0);

  this.tone(
    mtof(chord.root + n),
    t,
    sd * 1.4,
    "square",
    0.045 + I * 0.02,
    2600
  );
}
      // pad tenso
      if (s === 0) {
        for (const iv of tri) this.tone(mtof(chord.root + 24 + iv), t, sd * 15, "sawtooth", 0.025, 1200, undefined, 0.2);
      }
    } else if (sc === "lobby") {
      if (s % 8 === 0) this.kick(t, 0.5);
      if (s % 4 === 2) this.noiseHit(t, 0.03, 0.07, 8500);
      if (s === 8) this.noiseHit(t, 0.1, 0.15, 2000);
      if (s % 2 === 0) this.tone(mtof(chord.root), t, sd * 3, "triangle", 0.2, 600);
      const melody = MELODIES.lobby[this.melodyIndex];
const note = melody[Math.floor(s / 2) % melody.length];

this.tone(
  mtof(chord.root + 24 + note),
  t,
  sd * 2.4,
  "triangle",
  0.09,
  3000
);
      if (s === 0) for (const iv of tri) this.tone(mtof(chord.root + 24 + iv), t, sd * 15, "sine", 0.05, 1500, undefined, 0.3);
    } else if (sc === "reveal") {
      if (s % 8 === 0) this.kick(t, 0.45);
      if (s % 4 === 0) this.tone(mtof(chord.root), t, sd * 3.5, "triangle", 0.2, 500);
      if (s % 4 === 2) this.tone(mtof(chord.root + 24 + tri[(s >> 2) % 3]), t, sd * 3, "sine", 0.1, 3000);
      if (s === 0) for (const iv of tri) this.tone(mtof(chord.root + 12 + iv), t, sd * 15, "triangle", 0.045, 1400, undefined, 0.15);
    } else {
      // finished: victoria
      if (s % 4 === 0) this.kick(t, 0.8);
      if (s === 4 || s === 12) this.noiseHit(t, 0.12, 0.25, 2000);
      if (s % 2 === 1) this.noiseHit(t, 0.04, 0.1, 8000);
      if (s % 2 === 0) this.tone(mtof(chord.root), t, sd * 1.8, "sawtooth", 0.2, 600);
      const pat = [0, 1, 2, 1, 2, 1, 2, 1];
      this.tone(mtof(chord.root + 36 + [0, 4, 7][pat[s % 8] % 3]), t, sd * 1.6, "triangle", 0.1, 3500);
      if (s === 0) for (const iv of [0, 4, 7]) this.tone(mtof(chord.root + 24 + iv), t, sd * 15, "sawtooth", 0.03, 1800, undefined, 0.1);
    }
  }

  // ---- efectos ----
  sfx(kind: Sfx) {
    if (!this.ctx || this._muted) return;
    const c = this.ctx;
    const t = c.currentTime + 0.01;
    const b = this.sfxBus;
    const seq = (notes: number[], gap: number, type: OscillatorType, vol: number, dur = 0.25, cutoff = 5000) =>
      notes.forEach((n, i) => this.tone(mtof(n), t + i * gap, dur, type, vol, cutoff, b));
    switch (kind) {
      case "join":
        seq([72, 76, 79, 84], 0.09, "triangle", 0.3, 0.35);
        break;
      case "go":
        seq([69, 81], 0.0, "square", 0.2, 0.5);
        this.tone(mtof(93), t, 0.6, "sawtooth", 0.15, 4000, b);
        break;
      case "beep":
        this.tone(mtof(76), t, 0.14, "square", 0.18, 3000, b);
        break;
      case "tick":
        this.tone(mtof(88), t, 0.07, "square", 0.16, 4000, b);
        break;
      case "answer":
        seq([67, 74], 0.07, "triangle", 0.3, 0.2);
        break;
      case "correct":
        seq([72, 76, 79, 84, 88], 0.08, "triangle", 0.35, 0.4);
        seq([60, 64, 67], 0.0, "sine", 0.2, 0.7);
        break;
      case "wrong":
        seq([55, 51, 46], 0.14, "sawtooth", 0.22, 0.35, 900);
        break;
      case "fanfare":
        seq([67, 67, 67, 72, 76, 79, 76, 79, 84], 0.13, "square", 0.17, 0.3, 3500);
        seq([48, 48, 48, 53, 55, 60, 55, 60, 64], 0.13, "sawtooth", 0.12, 0.3, 900);
        break;
      case "whoosh": {
        const s = c.createBufferSource();
        const f = c.createBiquadFilter();
        const g = c.createGain();
        s.buffer = this.noise;
        f.type = "bandpass";
        f.frequency.setValueAtTime(400, t);
        f.frequency.exponentialRampToValueAtTime(4000, t + 0.4);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.25, t + 0.2);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
        s.connect(f).connect(g).connect(b);
        s.start(t);
        s.stop(t + 0.55);
        break;
      }
    }
  }
}

export const music = new MusicEngine();
