/**
 * Motor musical de DorefiQuiz.
 * Música generada con Web Audio API, sin archivos externos.
 */

export type Scene = "off" | "lobby" | "question" | "reveal" | "finished";

export type Sfx =
  | "join"
  | "go"
  | "tick"
  | "beep"
  | "correct"
  | "wrong"
  | "answer"
  | "fanfare"
  | "whoosh";

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

interface Chord {
  root: number;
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

interface Melody {
  notes: number[];
  instrument: OscillatorType;
  rhythm: number;
  volume: number;
  octave: number;
}

const MELODIES: {
  lobby: Melody[];
  question: Melody[];
} = {
  lobby: [
    {
      notes: [0, 4, 7, 12, 7, 4, 2, 4],
      instrument: "triangle",
      rhythm: 2,
      volume: 0.09,
      octave: 24,
    },
    {
      notes: [0, 2, 5, 9, 7, 5, 2, 0],
      instrument: "sine",
      rhythm: 2,
      volume: 0.13,
      octave: 36,
    },
    {
      notes: [0, 7, 9, 12, 9, 7, 4, 2],
      instrument: "square",
      rhythm: 4,
      volume: 0.045,
      octave: 36,
    },
  ],

  question: [
    {
      notes: [0, 3, 7, 10, 7, 3, 5, 7],
      instrument: "square",
      rhythm: 2,
      volume: 0.065,
      octave: 36,
    },
    {
      notes: [0, 7, 12, 10, 7, 5, 3, 5],
      instrument: "sawtooth",
      rhythm: 4,
      volume: 0.055,
      octave: 36,
    },
    {
      notes: [0, 5, 7, 12, 10, 7, 5, 3],
      instrument: "triangle",
      rhythm: 2,
      volume: 0.12,
      octave: 36,
    },
    {
      notes: [0, 3, 5, 7, 10, 12, 7, 5],
      instrument: "square",
      rhythm: 1,
      volume: 0.035,
      octave: 48,
    },
    {
      notes: [0, 7, 5, 3, 7, 10, 12, 7],
      instrument: "sine",
      rhythm: 2,
      volume: 0.13,
      octave: 36,
    },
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

  private melodyIndex = -1;
  private melodyStartedAt = 0;

  private _muted = localStorage.getItem("tq-muted") === "1";

  private _volume = Math.max(
    0,
    Math.min(1, Number(localStorage.getItem("tq-volume") ?? "0.7") || 0)
  );

  private listeners = new Set<() => void>();

  get muted() {
    return this._muted;
  }

  get volume() {
    return this._volume;
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    this.listeners.forEach((listener) => listener());
  }

  unlock() {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as {
          webkitAudioContext: typeof AudioContext;
        }).webkitAudioContext;

      if (!AC) return;

      this.ctx = new AC();

      this.master = this.ctx.createGain();
      this.musicBus = this.ctx.createGain();
      this.sfxBus = this.ctx.createGain();

      const compressor = this.ctx.createDynamicsCompressor();

      this.musicBus.gain.value = 0.45;
      this.sfxBus.gain.value = 0.8;

      this.musicBus.connect(this.master);
      this.sfxBus.connect(this.master);
      this.master.connect(compressor);
      compressor.connect(this.ctx.destination);

      const length = this.ctx.sampleRate;

      this.noise = this.ctx.createBuffer(
        1,
        length,
        this.ctx.sampleRate
      );

      const data = this.noise.getChannelData(0);

      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      this.applyVolume();
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    if (this.scene !== "off") {
      this.startLoop();
    }
  }

  private applyVolume() {
    if (!this.ctx) return;

    this.master.gain.setTargetAtTime(
      this._muted ? 0 : this._volume,
      this.ctx.currentTime,
      0.05
    );
  }

  setMuted(value: boolean) {
    this._muted = value;

    localStorage.setItem(
      "tq-muted",
      value ? "1" : "0"
    );

    this.applyVolume();
    this.emit();
  }

  setVolume(value: number) {
    if (!Number.isFinite(value)) return;

    this._volume = Math.max(0, Math.min(1, value));

    localStorage.setItem(
      "tq-volume",
      String(this._volume)
    );

    if (this._volume > 0 && this._muted) {
      this.setMuted(false);
    }

    this.applyVolume();
    this.emit();
  }

  /**
   * Selecciona una melodía distinta de la anterior.
   */
  nextMelody() {
    if (this.scene !== "lobby" && this.scene !== "question") {
      return;
    }

    const melodies = MELODIES[this.scene];

    if (melodies.length < 2) return;

    let next = this.melodyIndex;

    while (next === this.melodyIndex) {
      next = Math.floor(Math.random() * melodies.length);
    }

    this.melodyIndex = next;

    if (this.ctx) {
      this.melodyStartedAt = this.ctx.currentTime;
    }

    this.step = 0;
  }

  setScene(scene: Scene) {
    if (scene === this.scene) return;

    this.scene = scene;
    this.step = 0;

    if (scene === "off") {
      this.stopLoop();
      return;
    }

    if (scene === "lobby" || scene === "question") {
      this.nextMelody();
    }

    if (this.ctx) {
      this.nextTime = this.ctx.currentTime + 0.08;
      this.melodyStartedAt = this.ctx.currentTime;
      this.startLoop();
    }
  }

  setIntensity(value: number) {
    if (!Number.isFinite(value)) return;

    this.intensity = Math.max(0, Math.min(1, value));
  }

  private startLoop() {
    if (!this.ctx || this.timer !== null) return;

    this.nextTime = Math.max(
      this.nextTime,
      this.ctx.currentTime + 0.05
    );

    this.timer = window.setInterval(() => {
      this.pump();
    }, 40);
  }

  private stopLoop() {
    if (this.timer !== null) {
      clearInterval(this.timer);
    }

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

    const elapsed =
      this.ctx.currentTime - this.melodyStartedAt;

    if (this.scene === "lobby" && elapsed >= 30) {
      this.nextMelody();
    }

    if (this.scene === "question" && elapsed >= 20) {
      this.nextMelody();
    }

    while (
      this.nextTime < this.ctx.currentTime + 0.16
    ) {
      this.playStep(this.step, this.nextTime);

      this.nextTime += 60 / this.bpm() / 4;
      this.step++;
    }
  }

  private tone(
    freq: number,
    t: number,
    dur: number,
    type: OscillatorType,
    vol: number,
    cutoff = 4000,
    bus?: GainNode,
    attack = 0.005
  ) {
    const c = this.ctx!;

    const oscillator = c.createOscillator();
    const filter = c.createBiquadFilter();
    const gain = c.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, t);

    filter.type = "lowpass";
    filter.frequency.value = cutoff;

    const safeAttack = Math.min(
      Math.max(0.001, attack),
      dur * 0.5
    );

    gain.gain.setValueAtTime(0.0001, t);

    gain.gain.linearRampToValueAtTime(
      vol,
      t + safeAttack
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      t + dur
    );

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(bus ?? this.musicBus);

    oscillator.start(t);
    oscillator.stop(t + dur + 0.05);
  }

  private kick(t: number, vol = 0.9) {
    const c = this.ctx!;

    const oscillator = c.createOscillator();
    const gain = c.createGain();

    oscillator.frequency.setValueAtTime(160, t);

    oscillator.frequency.exponentialRampToValueAtTime(
      42,
      t + 0.12
    );

    gain.gain.setValueAtTime(vol, t);

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      t + 0.22
    );

    oscillator.connect(gain);
    gain.connect(this.musicBus);

    oscillator.start(t);
    oscillator.stop(t + 0.25);
  }

  private noiseHit(
    t: number,
    dur: number,
    vol: number,
    hp: number
  ) {
    const c = this.ctx!;

    const source = c.createBufferSource();
    const filter = c.createBiquadFilter();
    const gain = c.createGain();

    source.buffer = this.noise;

    filter.type = "highpass";
    filter.frequency.value = hp;

    gain.gain.setValueAtTime(vol, t);

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      t + dur
    );

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);

    source.start(t, Math.random() * 0.5);
    source.stop(t + dur + 0.02);
  }

  private playStep(step: number, t: number) {
    if (this.scene === "off") return;

    const sc = this.scene;
    const prog = PROG[sc];

    const s = step % 16;

    const chord =
      prog[Math.floor(step / 16) % prog.length];

    const tri = chord.minor
      ? [0, 3, 7]
      : [0, 4, 7];

    const sd = 60 / this.bpm() / 4;
    const intensity = this.intensity;

    if (sc === "question") {
      const melody =
        MELODIES.question[
          Math.max(0, this.melodyIndex)
        ];

      if (s % 4 === 0) {
        this.kick(t, 0.75);
      }

      if (s === 4 || s === 12) {
        this.noiseHit(t, 0.14, 0.28, 1800);
      }

      if (s % 2 === 1) {
        this.noiseHit(t, 0.04, 0.1, 8000);
      }

      if (intensity > 0.5 && s % 2 === 0) {
        this.noiseHit(t, 0.03, 0.07, 9000);
      }

      if (s % 2 === 0) {
        const octave =
          s === 6 || s === 14 ? 12 : 0;

        this.tone(
          mtof(chord.root + octave),
          t,
          sd * 1.8,
          "sawtooth",
          0.19,
          420 + intensity * 500
        );
      }

      if (s % melody.rhythm === 0) {
        const position =
          Math.floor(s / melody.rhythm) %
          melody.notes.length;

        const note = melody.notes[position];

        const octaveBoost =
          intensity > 0.5 && s >= 8 ? 12 : 0;

        this.tone(
          mtof(
            chord.root +
            melody.octave +
            note +
            octaveBoost
          ),
          t,
          sd * melody.rhythm * 0.85,
          melody.instrument,
          melody.volume,
          2600 + intensity * 1000
        );
      }

      if (s === 0) {
        for (const interval of tri) {
          this.tone(
            mtof(chord.root + 24 + interval),
            t,
            sd * 15,
            "sawtooth",
            0.02,
            1200,
            undefined,
            0.2
          );
        }
      }

      if (intensity >= 0.95) {
        if (s % 2 === 0) {
          this.tone(
            mtof(84 + (s % 4 === 0 ? 0 : 3)),
            t,
            sd * 0.7,
            "square",
            0.035,
            3500
          );
        }
      }

    } else if (sc === "lobby") {
      const melody =
        MELODIES.lobby[
          Math.max(0, this.melodyIndex)
        ];

      if (s % 8 === 0) {
        this.kick(t, 0.4);
      }

      if (s % 4 === 2) {
        this.noiseHit(t, 0.03, 0.06, 8500);
      }

      if (s % 2 === 0) {
        this.tone(
          mtof(chord.root),
          t,
          sd * 3,
          "triangle",
          0.16,
          600
        );
      }

      if (s % melody.rhythm === 0) {
        const position =
          Math.floor(s / melody.rhythm) %
          melody.notes.length;

        this.tone(
          mtof(
            chord.root +
            melody.octave +
            melody.notes[position]
          ),
          t,
          sd * melody.rhythm * 0.9,
          melody.instrument,
          melody.volume,
          3000
        );
      }

      if (s === 0) {
        for (const interval of tri) {
          this.tone(
            mtof(chord.root + 24 + interval),
            t,
            sd * 15,
            "sine",
            0.04,
            1500,
            undefined,
            0.3
          );
        }
      }

    } else if (sc === "reveal") {
      if (s % 8 === 0) {
        this.kick(t, 0.4);
      }

      if (s % 4 === 0) {
        this.tone(
          mtof(chord.root),
          t,
          sd * 3.5,
          "triangle",
          0.16,
          500
        );
      }

      if (s % 4 === 2) {
        this.tone(
          mtof(
            chord.root +
            24 +
            tri[(s >> 2) % 3]
          ),
          t,
          sd * 3,
          "sine",
          0.09,
          3000
        );
      }

      if (s === 0) {
        for (const interval of tri) {
          this.tone(
            mtof(chord.root + 12 + interval),
            t,
            sd * 15,
            "triangle",
            0.04,
            1400,
            undefined,
            0.15
          );
        }
      }

    } else if (sc === "finished") {
      if (s % 4 === 0) {
        this.kick(t, 0.7);
      }

      if (s === 4 || s === 12) {
        this.noiseHit(t, 0.12, 0.2, 2000);
      }

      if (s % 2 === 1) {
        this.noiseHit(t, 0.04, 0.09, 8000);
      }

      if (s % 2 === 0) {
        this.tone(
          mtof(chord.root),
          t,
          sd * 1.8,
          "sawtooth",
          0.18,
          600
        );
      }

      const pattern = [0, 1, 2, 1, 2, 1, 2, 1];

      this.tone(
        mtof(
          chord.root +
          36 +
          [0, 4, 7][pattern[s % 8] % 3]
        ),
        t,
        sd * 1.6,
        "triangle",
        0.09,
        3500
      );

      if (s === 0) {
        for (const interval of [0, 4, 7]) {
          this.tone(
            mtof(chord.root + 24 + interval),
            t,
            sd * 15,
            "sawtooth",
            0.025,
            1800,
            undefined,
            0.1
          );
        }
      }
    }
  }

  sfx(kind: Sfx) {
    if (!this.ctx || this._muted) return;

    const c = this.ctx;
    const t = c.currentTime + 0.01;
    const bus = this.sfxBus;

    const seq = (
      notes: number[],
      gap: number,
      type: OscillatorType,
      vol: number,
      dur = 0.25,
      cutoff = 5000
    ) => {
      notes.forEach((note, i) => {
        this.tone(
          mtof(note),
          t + i * gap,
          dur,
          type,
          vol,
          cutoff,
          bus
        );
      });
    };

    switch (kind) {
      case "join":
        seq([72, 76, 79, 84], 0.09, "triangle", 0.3, 0.35);
        break;

      case "go":
        seq([69, 81], 0, "square", 0.2, 0.5);
        this.tone(mtof(93), t, 0.6, "sawtooth", 0.15, 4000, bus);
        break;

      case "beep":
        this.tone(mtof(76), t, 0.14, "square", 0.18, 3000, bus);
        break;

      case "tick":
        this.tone(mtof(88), t, 0.07, "square", 0.16, 4000, bus);
        break;

      case "answer":
        seq([67, 74], 0.07, "triangle", 0.3, 0.2);
        break;

      case "correct":
        seq([72, 76, 79, 84, 88], 0.08, "triangle", 0.35, 0.4);
        seq([60, 64, 67], 0, "sine", 0.2, 0.7);
        break;

      case "wrong":
        seq([55, 51, 46], 0.14, "sawtooth", 0.22, 0.35, 900);
        break;

      case "fanfare":
        seq(
          [67, 67, 67, 72, 76, 79, 76, 79, 84],
          0.13,
          "square",
          0.17,
          0.3,
          3500
        );
        seq(
          [48, 48, 48, 53, 55, 60, 55, 60, 64],
          0.13,
          "sawtooth",
          0.12,
          0.3,
          900
        );
        break;

      case "whoosh": {
        const source = c.createBufferSource();
        const filter = c.createBiquadFilter();
        const gain = c.createGain();

        source.buffer = this.noise;

        filter.type = "bandpass";
        filter.frequency.setValueAtTime(400, t);
        filter.frequency.exponentialRampToValueAtTime(
          4000,
          t + 0.4
        );

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.25, t + 0.2);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          t + 0.5
        );

        source.connect(filter);
        filter.connect(gain);
        gain.connect(bus);

        source.start(t);
        source.stop(t + 0.55);
        break;
      }
    }
  }
}

export const music = new MusicEngine();