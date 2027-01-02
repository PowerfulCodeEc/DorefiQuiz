import { get, ref, set } from "firebase/database";
import {
  ArrowRight,
  Headphones,
  KeyRound,
  Languages,
  Loader2,
  Trophy,
  UserRound,
  Zap,
  QrCode,
} from "lucide-react";
import { useState } from "react";
import clsx from "clsx";

import type { Backend } from "../lib/firebase";
import { strings, type UILang } from "../lib/i18n";
import { music } from "../lib/music";
import type { Meta, Session } from "../lib/room";

import { Btn, Card, inputCls } from "./ui";
import QrScanner from "./QrScanner";

const LANGS = [
  { id: "en", label: "English" },
  { id: "es", label: "Español" },
  { id: "nl", label: "Nederlands" },
] as const;

// Traducciones de la pantalla de ingreso.
const joinTranslations = {
  es: {
    liveQuiz: "Cuestionario en vivo",
    heroTitle: "Aprende jugando",
    heroSubtitle: "Desafía tus conocimientos",

    heroDescription:
      "Participa en cuestionarios interactivos, pon a prueba tus conocimientos y disfruta aprendiendo junto a otros.",

    instruction1: "Escribe el código de 6 dígitos",
    instruction1Sub: "Te lo comparte el organizador",

    instruction2: "Prepara tu dispositivo",
    instruction2Sub: "Activa el sonido si deseas escuchar la música del juego",

    instruction3: "Responde y gana puntos",
    instruction3Sub: "Acumula puntos respondiendo correctamente",

    joinSection: "Participar",
    scanQr: "Escanear código QR",
    namePlaceholder: "Ej. Ana",

    createQuestion: "¿Quieres crear tu propio juego?",
    createGame: "Organizar",

    // Errores
    connectionError: "Aún no hay conexión con el servidor. Espera un momento.",

    missingFields: "Escribe el código de 6 dígitos y tu nombre.",

    roomNotFound: "No encontramos esa sala. Revisa el código.",

    gameStarted: "Esa partida ya comenzó. Pide al organizador una nueva sala.",

    unexpectedError: "No pudimos entrar a la sala. Comprueba tu conexión e inténtalo nuevamente.",
  },

  en: {
    liveQuiz: "Live quiz",
    heroTitle: "Learn through play",
    heroSubtitle: "Challenge your knowledge",

    heroDescription:
      "Join interactive quizzes, test your knowledge, and enjoy learning together with others.",

    instruction1: "Enter the 6-digit game code",
    instruction1Sub: "The host will share it with you",

    instruction2: "Get your device ready",
    instruction2Sub: "Enable sound if you want to hear the game music",

    instruction3: "Answer questions and earn points",
    instruction3Sub: "Earn points by answering correctly",

    joinSection: "Join game",
    scanQr: "Scan QR code",
    namePlaceholder: "E.g. Alex",

    createQuestion: "Want to create your own game?",
    createGame: "Host a game",

    // Errors
    connectionError: "Not connected to the server yet. Please wait a moment.",

    missingFields: "Enter the 6-digit game code and your name.",

    roomNotFound: "We couldn't find that room. Check the code.",

    gameStarted: "This game has already started. Ask the host to create a new room.",

    unexpectedError: "We couldn't join the room. Check your connection and try again.",
  },

  nl: {
    liveQuiz: "Livequiz",
    heroTitle: "Leer spelenderwijs",
    heroSubtitle: "Test je kennis",

    heroDescription:
      "Doe mee aan interactieve quizzen, test je kennis en ontdek hoe leuk samen leren kan zijn.",

    instruction1: "Voer de spelcode van 6 cijfers in",
    instruction1Sub: "Je krijgt de code van de spelleider",

    instruction2: "Maak je apparaat klaar",
    instruction2Sub: "Zet het geluid aan als je de spelmuziek wilt horen",

    instruction3: "Beantwoord vragen en verdien punten",
    instruction3Sub: "Verdien punten door juiste antwoorden te geven",

    joinSection: "Deelnemen",
    scanQr: "QR-code scannen",
    namePlaceholder: "Bijv. Alex",

    createQuestion: "Wil je je eigen spel maken?",
    createGame: "Spel organiseren",

    // Foutmeldingen
    connectionError: "Er is nog geen verbinding met de server. Even geduld.",

    missingFields: "Voer de spelcode van 6 cijfers en je naam in.",

    roomNotFound: "We kunnen deze spelruimte niet vinden. Controleer de code.",

    gameStarted: "Dit spel is al begonnen. Vraag de spelleider om een nieuwe spelruimte te maken.",

    unexpectedError: "Deelnemen is niet gelukt. Controleer je verbinding en probeer het opnieuw.",
  },
};

export default function JoinView({
  backend,
  initialCode,
  onEnter,
  onGoHost,
  lang,
  onLanguageChange,
}: {
  backend: Backend | null;
  initialCode: string;
  onEnter: (s: Session) => void;
  onGoHost: () => void;
  lang: string;
  onLanguageChange: (lang: string) => void;
}) {
  const [code, setCode] = useState(initialCode);

  const [name, setName] = useState(() => localStorage.getItem("tq-name") || "");

  const [busy, setBusy] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [error, setError] = useState("");

  const uiLang: UILang = lang === "en" || lang === "nl" ? lang : "es";

  const t = strings(uiLang);
  const jt = joinTranslations[uiLang];

  // Ingresar a una partida.
  async function join() {
    music.unlock();

    setError("");

    if (!backend) {
      setError(jt.connectionError);
      return;
    }

    if (!/^\d{6}$/.test(code) || !name.trim()) {
      setError(jt.missingFields);
      return;
    }

    setBusy(true);

    try {
      const metaSnap = await get(ref(backend.db, `rooms/${code}/meta`));

      if (!metaSnap.exists()) {
        setError(jt.roomNotFound);
        return;
      }

      const meta = metaSnap.val() as Meta;

      if (meta.phase !== "lobby") {
        let existing = false;

        try {
          existing = (await get(ref(backend.db, `rooms/${code}/players/${backend.uid}`))).exists();
        } catch {
          // Si falla la consulta, no se permite un ingreso nuevo.
        }

        if (!existing) {
          setError(jt.gameStarted);
          return;
        }
      } else {
        // Registrar al participante en la sala de espera.
        await set(ref(backend.db, `rooms/${code}/players/${backend.uid}`), {
          name: name.trim().slice(0, 35),
          score: 0,
        });
      }

      // Conservar las preferencias del participante.
      localStorage.setItem("tq-name", name.trim());
      localStorage.setItem("tq-lang", uiLang);

      onEnter({
        code,
        host: false,
        name: name.trim(),
        lang: uiLang,
      });
    } catch {
      setError(jt.unexpectedError);
    } finally {
      setBusy(false);
    }
  }

  const instructions = [
    {
      icon: KeyRound,
      title: jt.instruction1,
      description: jt.instruction1Sub,
    },
    {
      icon: Headphones,
      title: jt.instruction2,
      description: jt.instruction2Sub,
    },
    {
      icon: Trophy,
      title: jt.instruction3,
      description: jt.instruction3Sub,
    },
  ];

  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-[1.05fr_1fr]">
      {/* Panel de presentación */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1b0f4a] via-[#2d1a8f] to-[#7a1fa2] p-8 text-white shadow-xl sm:p-10">
        <div className="arena-orb -right-10 -top-10 h-56 w-56 bg-fuchsia-500" />

        <div className="arena-orb -bottom-16 left-10 h-56 w-56 bg-indigo-400" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-fuchsia-200">
            <Zap size={14} />
            {jt.liveQuiz}
          </span>

          <h2 className="mt-5 text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl">
            {jt.heroTitle}

            <span className="mt-2 block bg-gradient-to-r from-amber-300 to-fuchsia-300 bg-clip-text text-transparent">
              {jt.heroSubtitle}
            </span>
          </h2>

          <p className="mt-4 max-w-md text-[15px] text-indigo-100/90">{jt.heroDescription}</p>

          <ul className="mt-8 space-y-4 text-sm">
            {instructions.map((item, index) => {
              const Icon = item.icon;

              return (
                <li key={index} className="flex items-center gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/20">
                    <Icon size={20} />
                  </span>

                  <span>
                    <b className="block text-[15px]">{item.title}</b>

                    <span className="text-indigo-200">{item.description}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Formulario de ingreso */}
      <Card className="flex flex-col justify-center !p-7 sm:!p-9">
        <p className="text-xs font-bold uppercase tracking-widest text-violet-600">
          {jt.joinSection}
        </p>

        <h2 className="mt-1 text-2xl font-extrabold tracking-tight">{t.participant}</h2>

        <div className="mt-6 space-y-5">
          {/* Código de sala */}
          <div>
            <label htmlFor="pin" className="mb-1.5 block text-[13px] font-semibold text-slate-700">
              {t.pin}
            </label>

            <div className="relative">
              <KeyRound
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="pin"
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                className={clsx(
                  inputCls,
                  "!py-4 !pl-12 text-center text-3xl font-black tracking-[0.35em] text-violet-700",
                )}
              />
            </div>
          </div>

          {/* Lector QR */}
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-violet-200 bg-violet-50 px-4 py-3 font-bold text-violet-700 transition hover:bg-violet-100"
          >
            <QrCode size={20} />
            {jt.scanQr}
          </button>

          {/* Nombre del participante */}
          <div>
            <label
              htmlFor="pname"
              className="mb-1.5 block text-[13px] font-semibold text-slate-700"
            >
              {t.name}
            </label>

            <div className="relative">
              <UserRound
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="pname"
                maxLength={35}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !busy) {
                    void join();
                  }
                }}
                placeholder={jt.namePlaceholder}
                className={clsx(inputCls, "!pl-11")}
              />
            </div>
          </div>

          {/* Selector de idioma */}
          <div>
            <span className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-slate-700">
              <Languages size={15} />
              {t.language}
            </span>

            <div className="grid grid-cols-3 gap-2">
              {LANGS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    setError("");
                    onLanguageChange(l.id);
                  }}
                  aria-pressed={uiLang === l.id}
                  className={clsx(
                    "rounded-xl border px-2 py-2.5 text-sm font-semibold transition",
                    uiLang === l.id
                      ? "border-violet-500 bg-violet-50 text-violet-700 ring-4 ring-violet-500/10"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mensajes de error */}
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          {/* Botón de ingreso */}
          <Btn
            size="lg"
            className="w-full"
            onClick={join}
            disabled={busy || code.length !== 6 || !name.trim()}
          >
            {busy && <Loader2 className="animate-spin" />}

            {t.join}

            {!busy && <ArrowRight size={20} />}
          </Btn>
        </div>

        {/* Invitación a organizar */}
        <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
          {jt.createQuestion}{" "}
          <button
            type="button"
            onClick={onGoHost}
            className="font-bold text-violet-600 hover:underline"
          >
            {jt.createGame}
          </button>
        </p>
      </Card>

      {/* Escáner QR */}
      {scannerOpen && (
        <QrScanner
          lang={uiLang}
          onScan={(scannedCode) => {
            setCode(scannedCode);
            setScannerOpen(false);

            window.setTimeout(() => {
              document.getElementById("pname")?.focus();
            }, 150);
          }}
          onClose={() => setScannerOpen(false)}
        />
      )}
    </div>
  );
}
