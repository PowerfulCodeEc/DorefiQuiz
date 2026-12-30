import clsx from "clsx";
import {
  Gamepad2,
  Loader2,
  PencilRuler,
  Wifi,
  WifiOff,
  RotateCcw,
  Plus,
  HeartHandshake,
} from "lucide-react";


import { useEffect, useState } from "react";
import { get, onValue, ref } from "firebase/database";

import HostView from "./components/HostView";
import JoinView from "./components/JoinView";
import Room from "./components/Room";

import { Logo } from "./components/ui";
import { connectBackend, type Backend } from "./lib/firebase";

import {
  emptyDraft,
  parseTxt,
  type QuizDraft,
} from "./lib/quiz";

import type { Session } from "./lib/room";

const DRAFT_KEY = "teamquiz-draft-v2";
const SESSION_KEY = "tq-session";
const HOST_RECOVERY_KEY = "dorefiquiz-host-recovery";
const PLAYER_RECOVERY_KEY = "dorefiquiz-player-recovery";

type RecoveryStatus =
  | "checking"
  | "available"
  | "missing"
  | "identity"
  | "error"
  | "none";

type RecoveryReference = {
  code: string;
  host: true;
};

function loadDraft(): QuizDraft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);

    if (raw) {
      return {
        ...emptyDraft(),
        ...JSON.parse(raw),
      };
    }

    const old = localStorage.getItem(
      "teamquiz-bilingual-draft"
    );

    if (old) return parseTxt(old);
  } catch {
    // Borrador dañado.
  }

  return emptyDraft();
}

function loadSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);

    if (!raw) return null;

    const session = JSON.parse(raw) as Session;

    if (!/^\d{6}$/.test(session.code)) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

function loadHostRecovery(): RecoveryReference | null {
  try {
    const raw = localStorage.getItem(
      HOST_RECOVERY_KEY
    );

    if (!raw) return null;

    const data = JSON.parse(raw);

    if (
      data.host === true &&
      typeof data.code === "string" &&
      /^\d{6}$/.test(data.code)
    ) {
      return {
        code: data.code,
        host: true,
      };
    }
  } catch {
    // Referencia inválida.
  }

  return null;
}

// Recuperar la referencia de un participante.
function loadPlayerRecovery(): Session | null {
  try {
    const raw = localStorage.getItem(PLAYER_RECOVERY_KEY);

    if (!raw) return null;

    const data = JSON.parse(raw) as Session;

    if (
      data.host === false &&
      typeof data.code === "string" &&
      /^\d{6}$/.test(data.code) &&
      typeof data.name === "string" &&
      data.name.trim().length > 0 &&
      typeof data.lang === "string"
    ) {
      return data;
    }
  } catch {
    // Referencia inválida.
  }

  return null;
}

export default function App() {
  const incoming =
    new URLSearchParams(location.search).get("room") || "";

  const initialCode = /^\d{6}$/.test(incoming)
    ? incoming
    : "";

  const [backend, setBackend] =
    useState<Backend | null>(null);

  const [status, setStatus] = useState<
    "connecting" | "online" | "error"
  >("connecting");

  const [view, setView] = useState<
    "join" | "host"
  >("join");

  const [session, setSession] =
    useState<Session | null>(null);

  const [draft, setDraft] =
    useState<QuizDraft>(loadDraft);

  const [appLang, setAppLang] = useState(() => {
  const saved = localStorage.getItem("tq-lang");
  return saved === "en" || saved === "nl" ? saved : "es";
});

const changeAppLanguage = (language: string) => {
  setAppLang(language);
  localStorage.setItem("tq-lang", language);
};

  const [attempt, setAttempt] = useState(0);

  const [recovery, setRecovery] = useState(
    loadHostRecovery
  );

  const [recoveryStatus, setRecoveryStatus] =
    useState<RecoveryStatus>(
      recovery ? "checking" : "none"
    );

  const [recoveryAttempt, setRecoveryAttempt] =
    useState(0);

  const [recoveryMessage, setRecoveryMessage] =
    useState("");

  // Conexión con Firebase.
  useEffect(() => {
    let alive = true;

    setStatus("connecting");

    connectBackend()
  .then((b) => {
    if (!alive) return;

    setBackend(b);

    // Esperar a que Firebase confirme la conexión real.
    setStatus("connecting");
  })
      .catch(() => {
        if (!alive) return;

        setStatus("error");
      });

    return () => {
      alive = false;
    };
  }, [attempt]);

  // Detectar la conexión real con Firebase Realtime Database.
useEffect(() => {
  if (!backend) return;

  const connectionRef = ref(backend.db, ".info/connected");

  const unsubscribe = onValue(
    connectionRef,
    (snapshot) => {
      const connected = snapshot.val() === true;

      setStatus(connected ? "online" : "error");
    },
    (error) => {
      console.warn("Error al comprobar la conexión:", error);
      setStatus("error");
    }
  );

  return () => {
    unsubscribe();
  };
}, [backend]);

  // Guardar automáticamente el borrador.
  useEffect(() => {
    const id = window.setTimeout(() => {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify(draft)
      );
    }, 400);

    return () => window.clearTimeout(id);
  }, [draft]);

  // Entrar a una sala.
  const enter = (s: Session) => {
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify(s)
  );

  if (!s.host) {
    localStorage.setItem(
      PLAYER_RECOVERY_KEY,
      JSON.stringify(s)
    );
  } else {
    localStorage.removeItem(PLAYER_RECOVERY_KEY);
  }

  if (s.host) {
      const reference: RecoveryReference = {
        code: s.code,
        host: true,
      };

      localStorage.setItem(
        HOST_RECOVERY_KEY,
        JSON.stringify(reference)
      );

      setRecovery(reference);
      setRecoveryStatus("none");
    }

    setSession(s);
    window.scrollTo(0, 0);
  };

  // Salir de la sesión actual.
const leave = () => {
  sessionStorage.removeItem(SESSION_KEY);

  // No intentar recuperar una partida que el participante abandonó.
  localStorage.removeItem(PLAYER_RECOVERY_KEY);

  setSession(null);

  history.replaceState(
    null,
    "",
    location.pathname
  );

  setView("join");
};

  // Cerrar definitivamente la sala.
const closedRoom = () => {
  // Eliminar la referencia de recuperación del organizador.
  localStorage.removeItem(HOST_RECOVERY_KEY);

  // Eliminar cualquier referencia de participante.
  localStorage.removeItem(PLAYER_RECOVERY_KEY);

  // Eliminar la sesión temporal.
  sessionStorage.removeItem(SESSION_KEY);

  // Limpiar los estados de recuperación.
  setRecovery(null);
  setRecoveryStatus("none");
  setSession(null);

  // Quitar el código de sala de la dirección.
  history.replaceState(
    null,
    "",
    location.pathname
  );

  // Regresar a la pantalla principal.
  setView("join");
};

  // Recuperar una partida existente.
  useEffect(() => {
    if (!backend) return;

    let active = true;

    async function recover() {
      if (!backend || !active) return;

      const savedSession = loadSession();
      const savedHost = loadHostRecovery();
      const savedPlayer = loadPlayerRecovery();

      // Un enlace QR tiene prioridad para los participantes.
      if (initialCode) {
        setRecoveryStatus(
          savedHost ? "available" : "none"
        );

        return;
      }

      const code =
        savedHost?.code ||
        (savedSession?.host
          ? savedSession.code
          : "");

      if (!code) {
  const player =
    savedPlayer ||
    (savedSession && !savedSession.host
      ? savedSession
      : null);

  if (player) {
    try {
      // Comprobar que la sala todavía existe.
      const roomSnapshot = await get(
        ref(backend.db, `rooms/${player.code}`)
      );

      if (!active) return;

      // Comprobar que el participante sigue registrado.
      const registered = roomSnapshot
        .child("players")
        .child(backend.uid)
        .exists();

      if (roomSnapshot.exists() && registered) {
        enter(player);
      } else {
        localStorage.removeItem(PLAYER_RECOVERY_KEY);
        sessionStorage.removeItem(SESSION_KEY);

        setSession(null);
        setRecoveryMessage(
          "Tu partida anterior ya no está disponible. Puedes participar en otra sala."
        );
        setRecoveryStatus("missing");
      }
    } catch {
      if (!active) return;

      setRecoveryMessage(
        "No pudimos comprobar tu partida. Revisa tu conexión e inténtalo nuevamente."
      );
      setRecoveryStatus("error");
    }
  } else {
    setRecoveryStatus("none");
  }

  return;
}

      setRecoveryStatus("checking");
      setRecoveryMessage("");

      try {
        const snapshot = await get(
          ref(backend.db, `rooms/${code}`)
        );

        if (!active) return;

        if (!snapshot.exists()) {
          localStorage.removeItem(
            HOST_RECOVERY_KEY
          );

          sessionStorage.removeItem(
            SESSION_KEY
          );

          setRecovery(null);
          setRecoveryStatus("missing");

          setRecoveryMessage(
            "La sala anterior ya no existe. Puedes crear una nueva partida."
          );

          return;
        }

        const hostUid = snapshot.child("host").val();

        if (hostUid !== backend.uid) {
          localStorage.removeItem(
            HOST_RECOVERY_KEY
          );

          sessionStorage.removeItem(
            SESSION_KEY
          );

          setRecovery(null);
          setRecoveryStatus("identity");

          setRecoveryMessage(
            "No podemos verificar que seas el organizador original. Puedes crear una nueva partida."
          );

          return;
        }

        const restored: Session = {
          code,
          host: true,
          name: "Organizador",
          lang: "es",
        };

        enter(restored);
      } catch {
        if (!active) return;

        setRecoveryStatus("error");

        setRecoveryMessage(
          "No pudimos comprobar tu partida. Revisa tu conexión e inténtalo nuevamente."
        );
      }
    }

    void recover();

    return () => {
      active = false;
    };
  }, [backend, recoveryAttempt, initialCode]);

  // Reintentar recuperación.
  const retryRecovery = () => {
    if (!backend) {
      setAttempt((a) => a + 1);
    }

    setRecoveryAttempt((a) => a + 1);
  };

  // Empezar otra partida.
  const createNew = () => {
    localStorage.removeItem(
      HOST_RECOVERY_KEY
    );

    sessionStorage.removeItem(
      SESSION_KEY
    );

    setRecovery(null);
    setRecoveryStatus("none");
    setRecoveryMessage("");
    setSession(null);
    setView("host");
  };

  // Desplazar al formulario cuando se escanea un QR.
  useEffect(() => {
    if (!initialCode || session) return;

    const timer = window.setTimeout(() => {
      document
        .getElementById("pin")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

      document
        .getElementById("pname")
        ?.focus({
          preventScroll: true,
        });
    }, 400);

    return () => window.clearTimeout(timer);
  }, [initialCode, session]);

  // Mostrar la sala activa.
  if (session) {
    if (!backend) {
      return (
        <div className="arena grid place-items-center text-center">
          <div className="relative z-10 flex flex-col items-center gap-4">
            <Loader2
              className="animate-spin"
              size={40}
            />

            <p className="font-semibold">
              {status === "error"
                ? "No se pudo conectar. Revisa tu internet."
                : "Volviendo a la sala…"}
            </p>

            {status === "error" && (
              <button
                onClick={() =>
                  setAttempt((a) => a + 1)
                }
                className="rounded-xl bg-white px-5 py-2.5 font-bold text-violet-900"
              >
                Reintentar
              </button>
            )}
          </div>
        </div>
      );
    }

    return (
      <Room
        backend={backend}
        session={session}
        onLeave={leave}
        onClosed={closedRoom}
      />
    );
  }

  const tabs = [
    {
      id: "join" as const,
      label: "Participar / Join",
      icon: Gamepad2,
    },
    {
      id: "host" as const,
      label: "Organizar / Host",
      icon: PencilRuler,
    },
  ];

  const showRecovery =
  !initialCode &&
  recovery &&
  (recoveryStatus === "error" ||
    recoveryStatus === "available" ||
    recoveryStatus === "checking");

// Traducciones del anuncio de privacidad
const privacyMessages = {
  es: {
    title: "Gratis para aprender y compartir",
    description:
      "DorefiQuiz es un proyecto gratuito creado para disfrutar del aprendizaje en equipo. Las partidas son temporales y sus datos se eliminan al cerrar la sala o después de 24 horas de inactividad del organizador.",
  },

  en: {
    title: "Free to learn and share",
    description:
      "DorefiQuiz is a free project created to make learning together fun. Game rooms are temporary, and their data is deleted when the host closes the room or after 24 hours of host inactivity.",
  },

  nl: {
    title: "Gratis leren en delen",
    description:
      "DorefiQuiz is een gratis project om samen leren leuk te maken. Spelkamers zijn tijdelijk en de gegevens worden verwijderd wanneer de organisator de kamer sluit of na 24 uur inactiviteit van de organisator.",
  },
};

// Elegir la traducción según el idioma seleccionado
const privacy =
  privacyMessages[appLang as keyof typeof privacyMessages] ??
  privacyMessages.es;

return (
  <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
          <Logo />

          <nav
            className="order-3 flex w-full gap-1 rounded-2xl bg-slate-100 p-1 sm:order-none sm:w-auto"
            aria-label="Navegación principal"
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setView(tab.id)
                }
                aria-current={view === tab.id}
                className={clsx(
                  "flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition sm:flex-none",
                  view === tab.id
                    ? "bg-white text-violet-700 shadow"
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                <tab.icon size={17} />
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto">
            {status === "error" ? (
              <button
                onClick={() =>
                  setAttempt((a) => a + 1)
                }
                className="flex items-center gap-2 rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-700 ring-1 ring-rose-200"
              >
                <WifiOff size={14} />
                Sin conexión · Reintentar
              </button>
            ) : status === "connecting" ? (
              <span className="flex items-center gap-2 rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-700 ring-1 ring-amber-200">
                <Loader2
                  size={14}
                  className="animate-spin"
                />
                Conectando…
              </span>
            ) : (
              <span className="flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                <Wifi size={14} />
                Conectado
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">

        {showRecovery && (
          <div className="mb-6 rounded-2xl border border-violet-200 bg-violet-50 p-5 shadow-sm">
            <h2 className="text-xl font-extrabold text-violet-900">
              Tienes una partida pendiente
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Sala: {recovery.code}
            </p>

            <p className="mt-2 text-sm text-slate-600">
              {recoveryStatus === "checking"
                ? "Comprobando si podemos recuperar tu partida…"
                : recoveryMessage ||
                  "Puedes continuar tu partida anterior."}
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={retryRecovery}
                disabled={
                  recoveryStatus === "checking"
                }
                className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-bold text-white transition hover:bg-violet-500 disabled:opacity-50"
              >
                {recoveryStatus === "checking" ? (
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <RotateCcw size={18} />
                )}

                Continuar mi partida
              </button>

              <button
                type="button"
                onClick={createNew}
                className="flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-5 py-3 font-bold text-violet-700 transition hover:bg-violet-100"
              >
                <Plus size={18} />
                Crear nueva partida
              </button>
            </div>
          </div>
        )}

        {!showRecovery &&
          recoveryMessage &&
          recoveryStatus !== "none" && (
            <div
              role="status"
              className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
            >
              {recoveryMessage}

              <button
                type="button"
                onClick={createNew}
                className="ml-3 font-bold underline"
              >
                Crear nueva partida
              </button>
            </div>
          )}

        {view === "join" ? (
          <JoinView
  backend={backend}
  initialCode={initialCode}
  onEnter={enter}
  onGoHost={() => setView("host")}
  lang={appLang}
  onLanguageChange={changeAppLanguage}
/>
        ) : (
          <>
            <div className="mb-6">
              <h1 className="text-3xl font-black tracking-tight">
                Organizar / Host
              </h1>

              <p className="mt-1 text-slate-500">
                Edita tu cuestionario, ajusta el juego
                y abre la sala. Todo en un solo lugar.
              </p>
            </div>

            <HostView
              backend={backend}
              draft={draft}
              setDraft={setDraft}
              onCreated={enter}
              isOnline={status === "online" && navigator.onLine}
            />
          </>
        )}
            </main>

      {/* Mensaje sobre el proyecto y la privacidad */}
      <section
  aria-labelledby="dorefiquiz-privacy-title"
  className="mx-auto max-w-6xl px-4 pb-6"
>
  <div className="flex flex-col items-center gap-4 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 to-fuchsia-50 px-6 py-5 text-center shadow-sm sm:flex-row sm:text-left">

    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-violet-600 shadow-sm">
      <HeartHandshake size={26} strokeWidth={1.8} />
    </div>

    <div>
      <h2
        id="dorefiquiz-privacy-title"
        className="text-base font-extrabold text-violet-900"
      >
        {privacy.title}
      </h2>

      <p className="mt-1 text-sm leading-relaxed text-slate-600">
        {privacy.description}
      </p>
    </div>

  </div>
</section>

      <footer className="px-4 pb-8 pt-2 text-center text-xs text-slate-400">
        DorefiQuiz · Una forma divertida de aprender juntos.
      </footer>
    </div>
  );
}