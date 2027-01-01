/**
 * DorefiQuiz - Motor musical
 *
 * Música electrónica competitiva y profesional.
 * Generada mediante Web Audio API.
 *
 * Características:
 * - 7 pistas musicales para las preguntas.
 * - Rotación aleatoria sin repeticiones consecutivas.
 * - Transiciones suaves entre escenas.
 * - Intensidad dinámica según el tiempo restante.
 * - Controles independientes de música y efectos.
 * - Sin archivos de audio externos.
 */

export type Scene =
  | "off"
  | "lobby"
  | "question"
  | "reveal"
  | "finished";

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

type Note = number | null;

interface Chord {
  root: number;
  minor: boolean;
}

interface Track {
  name: string;
  bpm: number;
  prog: Chord[];
  kick: number[];
  snare: number[];
  hatEvery: number;
  bass: Note[];
  lead: Note[];
  instrument: OscillatorType;
  volume: number;
}

const mtof = (note: number) =>
  440 * Math.pow(2, (note - 69) / 12);

const minor = (root: number): Chord => ({
  root,
  minor: true,
});

const major = (root: number): Chord => ({
  root,
  minor: false,
});

const REST: null = null;

const TRANSITION_SECONDS = 0.25;

/* ============================================================
   PROGRESIONES MUSICALES
============================================================ */

const PROG: Record<
  Exclude<Scene, "off" | "question">,
  Chord[]
> = {
  lobby: [
    minor(45),
    major(41),
    major(36),
    major(43),
  ],

  reveal: [
    major(36),
    major(43),
    minor(45),
    major(41),
  ],

  finished: [
    major(36),
    major(41),
    major(43),
    major(36),
  ],
};

/* ============================================================
   SIETE PISTAS COMPETITIVAS
============================================================ */

const TRACKS: Track[] = [
  {
    name: "Show de preguntas",
    bpm: 122,
    prog: [
      minor(34),
      minor(34),
      major(30),
      major(32),
    ],
    kick: [0, 7, 8],
    snare: [4, 12],
    hatEvery: 2,
    bass: [
      0, REST, REST, 12,
      REST, REST, 7, REST,
      0, REST, REST, 12,
      REST, 10, REST, 7,
    ],
    lead: [
      12, REST, REST, 15,
      REST, REST, 10, REST,
      REST, REST, 7, 10,
      REST, REST, 5, REST,
    ],
    instrument: "triangle",
    volume: 0.13,
  },

  {
    name: "Cuenta regresiva",
    bpm: 128,
    prog: [
      minor(33),
      minor(33),
      major(29),
      major(31),
    ],
    kick: [0, 4, 8, 12],
    snare: [4, 12],
    hatEvery: 2,
    bass: [
      0, REST, 0, REST,
      0, REST, 12, REST,
      0, REST, 0, REST,
      0, REST, 12, REST,
    ],
    lead: [
      0, REST, 7, REST,
      3, REST, 7, REST,
      0, REST, 7, REST,
      10, REST, 7, REST,
    ],
    instrument: "square",
    volume: 0.06,
  },

  {
    name: "Final de campeonato",
    bpm: 140,
    prog: [
      minor(38),
      major(34),
      major(29),
      major(36),
    ],
    kick: [0, 4, 8, 12, 14],
    snare: [4, 12],
    hatEvery: 1,
    bass: [
      0, 0, 12, 0,
      0, 0, 12, 0,
      0, 0, 12, 0,
      0, 12, 7, 12,
    ],
    lead: [
      12, REST, REST, 7,
      REST, REST, 12, REST,
      15, REST, 14, REST,
      12, REST, 7, REST,
    ],
    instrument: "sawtooth",
    volume: 0.055,
  },

  {
    name: "Arcade turbo",
    bpm: 150,
    prog: [
      minor(36),
      major(32),
      major(34),
      minor(36),
    ],
    kick: [0, 6, 8, 14],
    snare: [4, 12],
    hatEvery: 2,
    bass: [
      0, REST, 12, 0,
      REST, 0, 12, REST,
      0, REST, 12, 0,
      REST, 0, 7, 10,
    ],
    lead: [
      0, 3, 7, 12,
      0, 3, 7, 12,
      3, 7, 10, 15,
      3, 7, 10, 15,
    ],
    instrument: "square",
    volume: 0.035,
  },

  {
    name: "Duelo",
    bpm: 118,
    prog: [
      minor(40),
      major(36),
      major(38),
      major(35),
    ],
    kick: [0, 3, 8, 11],
    snare: [4, 12, 15],
    hatEvery: 1,
    bass: [
      0, REST, REST, 0,
      REST, REST, 0, REST,
      0, REST, REST, 0,
      REST, REST, 1, REST,
    ],
    lead: [
      12, REST, 12, 12,
      REST, 10, REST, 7,
      REST, REST, 8, REST,
      7, REST, 3, REST,
    ],
    instrument: "sawtooth",
    volume: 0.055,
  },

  {
    name: "Sprint",
    bpm: 160,
    prog: [
      minor(31),
      minor(31),
      major(27),
      major(29),
    ],
    kick: [0, 8, 10],
    snare: [4, 12],
    hatEvery: 1,
    bass: [
      0, REST, 0, REST,
      REST, REST, 0, 0,
      REST, REST, 0, REST,
      REST, 0, 12, REST,
    ],
    lead: [
      7, REST, REST, REST,
      10, REST, 12, REST,
      REST, REST, 7, REST,
      5, REST, 3, REST,
    ],
    instrument: "triangle",
    volume: 0.13,
  },

  {
    name: "Suspenso",
    bpm: 112,
    prog: [
      minor(33),
      major(34),
      minor(33),
      major(32),
    ],
    kick: [0, 2, 8, 10],
    snare: [12],
    hatEvery: 4,
    bass: [
      0, REST, 0, REST,
      REST, REST, REST, REST,
      0, REST, 0, REST,
      REST, REST, REST, REST,
    ],
    lead: [
      12, REST, 13, REST,
      12, REST, 13, REST,
      12, REST, 15, REST,
      13, REST, 12, REST,
    ],
    instrument: "triangle",
    volume: 0.11,
  },
];

/* ============================================================
   MOTOR DE AUDIO
============================================================ */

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

  private trackIndex = -1;
  private trackQueue: number[] = [];

  private melodyIndex = -1;
  private melodyStartedAt = 0;

  private transitionTimer: number | null = null;

  private _muted =
    localStorage.getItem("tq-muted") === "1";

  private _volume = Math.max(
    0,
    Math.min(
      1,
      Number(localStorage.getItem("tq-volume") ?? "0.7") || 0
    )
  );

  private _musicEnabled = true;
  private _sfxEnabled = true;

  // Volúmenes independientes de música y efectos.
  private _musicVolume = this.readVolume(
    "dorefiquiz-music-volume",
    0.5
  );

  private _sfxVolume = this.readVolume(
    "dorefiquiz-sfx-volume",
    0.8
  );

  // Leer una preferencia guardada de forma segura.
  private readVolume(key: string, defaultValue: number): number {
    const saved = localStorage.getItem(key);

    if (saved === null) return defaultValue;

    const value = Number(saved);

    if (!Number.isFinite(value)) return defaultValue;

    return Math.max(0, Math.min(1, value));
  }

  private listeners = new Set<() => void>();

  get muted() {
    return this._muted;
  }

  get volume() {
    return this._volume;
  }

  get musicEnabled() {
    return this._musicEnabled;
  }

  get sfxEnabled() {
    return this._sfxEnabled;
  }

  get musicVolume() {
    return this._musicVolume;
  }

  get sfxVolume() {
    return this._sfxVolume;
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

  /* ==========================================================
     INICIALIZACIÓN
  ========================================================== */

  unlock() {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (
          window as unknown as {
            webkitAudioContext: typeof AudioContext;
          }
        ).webkitAudioContext;

      if (!AC) return;

      this.ctx = new AC();

      this.master = this.ctx.createGain();
      this.musicBus = this.ctx.createGain();
      this.sfxBus = this.ctx.createGain();

      const compressor =
        this.ctx.createDynamicsCompressor();

      this.musicBus.gain.value = 0.45;
      this.sfxBus.gain.value = 0.8;

      this.musicBus.connect(this.master);
      this.sfxBus.connect(this.master);

      this.master.connect(compressor);
      compressor.connect(this.ctx.destination);

      this.noise = this.ctx.createBuffer(
        1,
        this.ctx.sampleRate,
        this.ctx.sampleRate
      );

      const data = this.noise.getChannelData(0);

      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      this.applyVolume();
      this.applyAudioPreferences();
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    if (this.scene !== "off") {
      this.startLoop();
    }
  }

  /* ==========================================================
     VOLUMEN
  ========================================================== */

  private applyVolume() {
    if (!this.ctx) return;

    this.master.gain.setTargetAtTime(
      this._muted ? 0 : this._volume,
      this.ctx.currentTime,
      0.05
    );
  }

  private applyAudioPreferences() {
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // Música: interruptor y volumen independientes.
    this.musicBus.gain.setTargetAtTime(
      this._musicEnabled
        ? 0.45 * this._musicVolume
        : 0,
      now,
      0.05
    );

    // Efectos: interruptor y volumen independientes.
    this.sfxBus.gain.setTargetAtTime(
      this._sfxEnabled
        ? 0.8 * this._sfxVolume
        : 0,
      now,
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

    this._volume = Math.max(
      0,
      Math.min(1, value)
    );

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

  setMusicEnabled(value: boolean) {
    this._musicEnabled = value;
    this.applyAudioPreferences();
    this.emit();
  }

  setSfxEnabled(value: boolean) {
    this._sfxEnabled = value;
    this.applyAudioPreferences();
    this.emit();
  }

  // Cambiar el volumen de la música.
  setMusicVolume(value: number) {
    if (!Number.isFinite(value)) return;

    this._musicVolume = Math.max(
      0,
      Math.min(1, value)
    );

    localStorage.setItem(
      "dorefiquiz-music-volume",
      String(this._musicVolume)
    );

    this.applyAudioPreferences();
    this.emit();
  }

  // Cambiar el volumen de los efectos.
  setSfxVolume(value: number) {
    if (!Number.isFinite(value)) return;

    this._sfxVolume = Math.max(
      0,
      Math.min(1, value)
    );

    localStorage.setItem(
      "dorefiquiz-sfx-volume",
      String(this._sfxVolume)
    );

    this.applyAudioPreferences();
    this.emit();
  }

  /* ==========================================================
     SELECCIÓN DE PISTAS
  ========================================================== */

  private shuffleTracks() {
    const indices = TRACKS.map(
      (_, index) => index
    );

    // Fisher-Yates: mezcla uniforme.
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(
        Math.random() * (i + 1)
      );

      [indices[i], indices[j]] = [
        indices[j],
        indices[i],
      ];
    }

    // Evitar repetir la última pista.
    if (
      indices.length > 1 &&
      indices[0] === this.trackIndex
    ) {
      [indices[0], indices[1]] = [
        indices[1],
        indices[0],
      ];
    }

    this.trackQueue = indices;
  }

  private nextTrack() {
    if (this.trackQueue.length === 0) {
      this.shuffleTracks();
    }

    this.trackIndex = this.trackQueue.shift()!;

    this.step = 0;

    if (this.ctx) {
      this.melodyStartedAt = this.ctx.currentTime;
    }
  }

  nextMelody() {
    if (this.scene === "question") {
      this.nextTrack();
      return;
    }

    if (this.scene !== "lobby") return;

    let next = this.melodyIndex;

    while (next === this.melodyIndex) {
      next = Math.floor(Math.random() * 3);
    }

    this.melodyIndex = next;
    this.step = 0;

    if (this.ctx) {
      this.melodyStartedAt = this.ctx.currentTime;
    }
  }

  /* ==========================================================
     ESCENAS Y TRANSICIONES
  ========================================================== */

  setScene(scene: Scene) {
    if (scene === this.scene) return;

    if (this.transitionTimer !== null) {
      clearTimeout(this.transitionTimer);
      this.transitionTimer = null;
    }

    // Detener el programador anterior.
    this.stopLoop();

    if (this.ctx) {
      const now = this.ctx.currentTime;

      // Desvanecer la música anterior.
      this.musicBus.gain.cancelScheduledValues(now);

      this.musicBus.gain.setTargetAtTime(
        0,
        now,
        0.06
      );
    }

    this.scene = scene;
    this.step = 0;

    if (scene === "off") {
      return;
    }

    if (scene === "question") {
      this.nextTrack();
    }

    if (scene === "lobby") {
      this.nextMelody();
    }

    if (!this.ctx) return;

    // Esperar brevemente antes de comenzar la nueva escena.
    this.transitionTimer = window.setTimeout(() => {
      this.transitionTimer = null;

      if (!this.ctx || this.scene !== scene) {
        return;
      }

      const now = this.ctx.currentTime;

      this.nextTime = now + 0.05;
      this.melodyStartedAt = now;

      this.musicBus.gain.cancelScheduledValues(now);

      this.musicBus.gain.setTargetAtTime(
        this._musicEnabled
          ? 0.45 * this._musicVolume
          : 0,
        now,
        TRANSITION_SECONDS / 3
      );

      this.startLoop();
    }, TRANSITION_SECONDS * 1000);
  }

  setIntensity(value: number) {
    if (!Number.isFinite(value)) return;

    this.intensity = Math.max(
      0,
      Math.min(1, value)
    );
  }

  /* ==========================================================
     PROGRAMADOR MUSICAL
  ========================================================== */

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
      window.clearInterval(this.timer);
    }

    this.timer = null;
  }

  private bpm() {
    switch (this.scene) {
      case "question":
        return (
          TRACKS[Math.max(0, this.trackIndex)].bpm +
          this.intensity * 28
        );

      case "lobby":
        return 104;

      case "reveal":
        return 96;

      case "finished":
        return 124;

      default:
        return 100;
    }
  }

  private pump() {
    if (!this.ctx || this.scene === "off") {
      return;
    }

    if (this.ctx.state !== "running") {
      return;
    }

    const elapsed =
      this.ctx.currentTime - this.melodyStartedAt;

    // Cambiar melodía de espera cada 30 segundos.
    if (
      this.scene === "lobby" &&
      elapsed >= 30
    ) {
      this.nextMelody();
    }

    // Mantener la pista durante cada pregunta.
    // La siguiente pregunta seleccionará otra pista.
    while (
      this.nextTime <
      this.ctx.currentTime + 0.16
    ) {
      this.playStep(
        this.step,
        this.nextTime
      );

      this.nextTime +=
        60 / this.bpm() / 4;

      this.step++;
    }
  }

  /* ==========================================================
     SÍNTESIS DE SONIDOS
  ========================================================== */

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
    if (!this.ctx) return;

    const c = this.ctx;

    const oscillator = c.createOscillator();
    const filter = c.createBiquadFilter();
    const gain = c.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(
      freq,
      t
    );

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

  private kick(t: number, vol = 0.8) {
    if (!this.ctx) return;

    const c = this.ctx;

    const oscillator = c.createOscillator();
    const gain = c.createGain();

    oscillator.frequency.setValueAtTime(
      160,
      t
    );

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
    if (!this.ctx) return;

    const c = this.ctx;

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

    source.start(
      t,
      Math.random() * 0.5
    );

    source.stop(t + dur + 0.02);
  }

  /* ==========================================================
     REPRODUCCIÓN DE PATRONES
  ========================================================== */

  private playStep(step: number, t: number) {
    if (this.scene === "off") return;

    const sc = this.scene;

    const track =
      TRACKS[Math.max(0, this.trackIndex)];

    const prog =
      sc === "question"
        ? track.prog
        : PROG[sc];

    const s = step % 16;

    const chord =
      prog[Math.floor(step / 16) % prog.length];

    const tri = chord.minor
      ? [0, 3, 7]
      : [0, 4, 7];

    const sd = 60 / this.bpm() / 4;

    const intensity = this.intensity;

    if (sc === "question") {
      // Percusión propia de cada pista.
      if (track.kick.includes(s)) {
        this.kick(t, 0.75);
      }

      if (track.snare.includes(s)) {
        this.noiseHit(
          t,
          0.14,
          0.28,
          1800
        );
      }

      if (s % track.hatEvery === 0) {
        this.noiseHit(
          t,
          0.04,
          s % 4 === 2 ? 0.11 : 0.06,
          8000
        );
      }

      // Redoble de batería.
      const fill =
        Math.floor(step / 16) % 4 === 3 &&
        s >= 12;

      if (
        fill ||
        (intensity >= 0.95 && s % 2 === 1)
      ) {
        this.noiseHit(
          t,
          0.05,
          0.14,
          2500
        );
      }

      // Bajo.
      const bass = track.bass[s];

      if (bass !== null) {
        this.tone(
          mtof(chord.root + bass),
          t,
          sd * 1.8,
          "sawtooth",
          0.19,
          420 + intensity * 500
        );
      }

      // Melodía principal.
      const note = track.lead[s];

      if (note !== null) {
        const octaveBoost =
          intensity > 0.5 && s >= 8
            ? 12
            : 0;

        const fitted =
          !chord.minor && note % 12 === 3
            ? note + 1
            : note;

        this.tone(
          mtof(
            chord.root +
            36 +
            fitted +
            octaveBoost
          ),
          t,
          sd * 1.7,
          track.instrument,
          track.volume,
          2600 + intensity * 1000
        );
      }

      // Acordes de fondo.
      if (s === 0) {
        for (const interval of tri) {
          this.tone(
            mtof(
              chord.root + 24 + interval
            ),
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

      // Tensión en los últimos segundos.
      if (
        intensity >= 0.95 &&
        s % 2 === 0
      ) {
        this.tone(
          mtof(
            84 + (s % 4 === 0 ? 0 : 3)
          ),
          t,
          sd * 0.7,
          "square",
          0.035,
          3500
        );
      }
    }

    /* ========================================================
       SALA DE ESPERA
    ======================================================== */

    else if (sc === "lobby") {
      if (s % 8 === 0) {
        this.kick(t, 0.4);
      }

      if (s % 4 === 2) {
        this.noiseHit(
          t,
          0.03,
          0.06,
          8500
        );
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

      const melodies = [
        [0, 4, 7, 12, 7, 4, 2, 4],
        [0, 2, 5, 9, 7, 5, 2, 0],
        [0, 7, 9, 12, 9, 7, 4, 2],
      ];

      const melody =
        melodies[Math.max(0, this.melodyIndex)];

      if (s % 2 === 0) {
        const position =
          Math.floor(s / 2) %
          melody.length;

        this.tone(
          mtof(
            chord.root +
            36 +
            melody[position]
          ),
          t,
          sd * 1.8,
          "triangle",
          0.09,
          3000
        );
      }

      if (s === 0) {
        for (const interval of tri) {
          this.tone(
            mtof(
              chord.root + 24 + interval
            ),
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
    }

    /* ========================================================
       REVELACIÓN
    ======================================================== */

    else if (sc === "reveal") {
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
            mtof(
              chord.root + 12 + interval
            ),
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
    }

    /* ========================================================
       RESULTADOS FINALES
    ======================================================== */

    else if (sc === "finished") {
      if (s % 4 === 0) {
        this.kick(t, 0.7);
      }

      if (s === 4 || s === 12) {
        this.noiseHit(
          t,
          0.12,
          0.2,
          2000
        );
      }

      if (s % 2 === 1) {
        this.noiseHit(
          t,
          0.04,
          0.09,
          8000
        );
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

      const pattern = [
        0, 1, 2, 1,
        2, 1, 2, 1,
      ];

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
            mtof(
              chord.root + 24 + interval
            ),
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

  /* ==========================================================
     EFECTOS DE SONIDO
  ========================================================== */

  sfx(kind: Sfx) {
    if (
      !this.ctx ||
      this._muted ||
      !this._sfxEnabled
    ) {
      return;
    }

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
        seq(
          [72, 76, 79, 84],
          0.09,
          "triangle",
          0.3,
          0.35
        );
        break;

      case "go":
        seq(
          [69, 81],
          0,
          "square",
          0.2,
          0.5
        );

        this.tone(
          mtof(93),
          t,
          0.6,
          "sawtooth",
          0.15,
          4000,
          bus
        );
        break;

      case "beep":
        this.tone(
          mtof(76),
          t,
          0.14,
          "square",
          0.18,
          3000,
          bus
        );
        break;

      case "tick":
        this.tone(
          mtof(88),
          t,
          0.07,
          "square",
          0.16,
          4000,
          bus
        );
        break;

      case "answer":
        seq(
          [67, 74],
          0.07,
          "triangle",
          0.3,
          0.2
        );
        break;

      case "correct":
        seq(
          [72, 76, 79, 84, 88],
          0.08,
          "triangle",
          0.35,
          0.4
        );

        seq(
          [60, 64, 67],
          0,
          "sine",
          0.2,
          0.7
        );
        break;

      case "wrong":
        seq(
          [55, 51, 46],
          0.14,
          "sawtooth",
          0.22,
          0.35,
          900
        );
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
        const source =
          c.createBufferSource();

        const filter =
          c.createBiquadFilter();

        const gain =
          c.createGain();

        source.buffer = this.noise;

        filter.type = "bandpass";

        filter.frequency.setValueAtTime(
          400,
          t
        );

        filter.frequency.exponentialRampToValueAtTime(
          4000,
          t + 0.4
        );

        gain.gain.setValueAtTime(
          0.0001,
          t
        );

        gain.gain.linearRampToValueAtTime(
          0.25,
          t + 0.2
        );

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