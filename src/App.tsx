import clsx from "clsx";
import { Gamepad2, Loader2, PencilRuler, Wifi, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import HostView from "./components/HostView";
import JoinView from "./components/JoinView";
import Room from "./components/Room";
import { Logo } from "./components/ui";
import { connectBackend, type Backend } from "./lib/firebase";
import { emptyDraft, parseTxt, type QuizDraft } from "./lib/quiz";
import type { Session } from "./lib/room";

const DRAFT_KEY = "teamquiz-draft-v2";
const SESSION_KEY = "tq-session";

function loadDraft(): QuizDraft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) return { ...emptyDraft(), ...JSON.parse(raw) };
    const old = localStorage.getItem("teamquiz-bilingual-draft");
    if (old) return parseTxt(old);
  } catch {
    /* borrador dañado */
  }
  return emptyDraft();
}

function loadSession(): Session | null {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

export default function App() {
  const incoming = new URLSearchParams(location.search).get("room") || "";
  const initialCode = /^\d{6}$/.test(incoming) ? incoming : "";

  const [backend, setBackend] = useState<Backend | null>(null);
  const [status, setStatus] = useState<"connecting" | "online" | "error">("connecting");
  const [view, setView] = useState<"join" | "host">("join");

  useEffect(() => {
  if (!initialCode) return;

  const timer = window.setTimeout(() => {
    document.getElementById("pin")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    document.getElementById("pname")?.focus({
      preventScroll: true,
    });
  }, 400);

  return () => window.clearTimeout(timer);
}, [initialCode]);

  const [session, setSession] = useState<Session | null>(loadSession);
  const [draft, setDraft] = useState<QuizDraft>(loadDraft);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setStatus("connecting");
    connectBackend()
      .then((b) => {
        if (!alive) return;
        setBackend(b);
        setStatus("online");
      })
      .catch(() => alive && setStatus("error"));
    return () => {
      alive = false;
    };
  }, [attempt]);

  // autoguardado del borrador
  useEffect(() => {
    const id = setTimeout(() => localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)), 400);
    return () => clearTimeout(id);
  }, [draft]);

  const enter = (s: Session) => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
    setSession(s);
    window.scrollTo(0, 0);
  };
  const leave = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
    history.replaceState(null, "", location.pathname);
    setView("join");
  };

  if (session) {
    if (!backend) {
      return (
        <div className="arena grid place-items-center text-center">
          <div className="relative z-10 flex flex-col items-center gap-4">
            <Loader2 className="animate-spin" size={40} />
            <p className="font-semibold">{status === "error" ? "No se pudo conectar. Revisa tu internet." : "Volviendo a la sala…"}</p>
            {status === "error" && (
              <button onClick={() => setAttempt((a) => a + 1)} className="rounded-xl bg-white px-5 py-2.5 font-bold text-violet-900">
                Reintentar
              </button>
            )}
            <button onClick={leave} className="text-sm text-indigo-200 underline">
              Cancelar
            </button>
          </div>
        </div>
      );
    }
    return <Room backend={backend} session={session} onLeave={leave} />;
  }

  const tabs = [
    { id: "join" as const, label: "Participar / Join", icon: Gamepad2 },
    { id: "host" as const, label: "Organizar / Host", icon: PencilRuler },
  ];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
          <Logo />
          <nav className="order-3 flex w-full gap-1 rounded-2xl bg-slate-100 p-1 sm:order-none sm:w-auto" aria-label="Navegación principal">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                aria-current={view === tab.id}
                className={clsx(
                  "flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition sm:flex-none",
                  view === tab.id ? "bg-white text-violet-700 shadow" : "text-slate-500 hover:text-slate-800"
                )}
              >
                <tab.icon size={17} /> {tab.label}
              </button>
            ))}
          </nav>
          <div className="ml-auto">
            {status === "error" ? (
              <button onClick={() => setAttempt((a) => a + 1)} className="flex items-center gap-2 rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-700 ring-1 ring-rose-200" title="Reintentar conexión">
                <WifiOff size={14} /> Sin conexión · Reintentar
              </button>
            ) : status === "connecting" ? (
              <span className="flex items-center gap-2 rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-700 ring-1 ring-amber-200">
                <Loader2 size={14} className="animate-spin" /> Conectando…
              </span>
            ) : (
              <span className="flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                <Wifi size={14} /> Conectado
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        {view === "join" ? (
          <JoinView backend={backend} initialCode={initialCode} onEnter={enter} onGoHost={() => setView("host")} />
        ) : (
          <>
            <div className="mb-6">
              <h1 className="text-3xl font-black tracking-tight">Organizar / Host</h1>
              <p className="mt-1 text-slate-500">Edita tu cuestionario, ajusta el juego y abre la sala. Todo en un solo lugar.</p>
            </div>
            <HostView backend={backend} draft={draft} setDraft={setDraft} onCreated={enter} />
          </>
        )}
      </main>

      <footer className="px-4 pb-8 pt-2 text-center text-xs text-slate-400">DorefiQuiz · Una forma divertida de aprender juntos.</footer>
    </div>
  );
}
