import { get, ref, set } from "firebase/database";
import { ArrowRight, Headphones, KeyRound, Languages, Loader2, Trophy, UserRound, Zap } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";
import type { Backend } from "../lib/firebase";
import { strings } from "../lib/i18n";
import { music } from "../lib/music";
import type { Meta, Session } from "../lib/room";
import { Btn, Card, inputCls } from "./ui";
import { QrCode } from "lucide-react";
import QrScanner from "./QrScanner";

const LANGS = [
  { id: "en", label: "English"},
  { id: "es", label: "Español"},
  { id: "nl", label: "Nederlands"},
];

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
  const t = strings(lang);

  async function join() {
    music.unlock(); // el clic habilita el audio del juego
    setError("");
    if (!backend) return setError("Aún no hay conexión con el servidor. Espera un momento.");
    if (!/^\d{6}$/.test(code) || !name.trim()) return setError("Escribe el código de 6 dígitos y tu nombre.");
    setBusy(true);
    try {
      const metaSnap = await get(ref(backend.db, `rooms/${code}/meta`));
      if (!metaSnap.exists()) throw new Error("No encontramos esa sala. Revisa el código.");
      const meta = metaSnap.val() as Meta;
      if (meta.phase !== "lobby") {
        let existing = false;
        try {
          existing = (await get(ref(backend.db, `rooms/${code}/players/${backend.uid}`))).exists();
        } catch {
          /* ignorar */
        }
        if (!existing) throw new Error("Esa partida ya comenzó. Pide al organizador una nueva sala.");
      } else {
        await set(ref(backend.db, `rooms/${code}/players/${backend.uid}`), { name: name.trim().slice(0, 35), score: 0 });
      }
      localStorage.setItem("tq-name", name.trim());
      localStorage.setItem("tq-lang", lang);
      onEnter({ code, host: false, name: name.trim(), lang });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-[1.05fr_1fr]">
      {/* Panel hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1b0f4a] via-[#2d1a8f] to-[#7a1fa2] p-8 text-white shadow-xl sm:p-10">
        <div className="arena-orb -right-10 -top-10 h-56 w-56 bg-fuchsia-500" />
        <div className="arena-orb -bottom-16 left-10 h-56 w-56 bg-indigo-400" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-fuchsia-200">
            <Zap size={14} /> Quiz en vivo · Live quiz
          </span>
          <h2 className="mt-5 text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl">
            Aprende jugando
            <span className="mt-2 block bg-gradient-to-r from-amber-300 to-fuchsia-300 bg-clip-text text-transparent">
              Desafía tus conocimientos
            </span>
          </h2>
          <p className="mt-4 max-w-md text-[15px] text-indigo-100/90">
            Participa en cuestionarios interactivos, pon a prueba tus conocimientos y disfruta aprendiendo junto a otros.
          </p>
          <ul className="mt-8 space-y-4 text-sm">
            {[
              [KeyRound, "Escribe el código de 6 dígitos", "Te lo comparte el organizador"],
              [Headphones, "Sube el volumen", "Habrá música competitiva mientras juegan"],
              [Trophy, "Responde y escala el ranking", "Más rápido = más puntos"],
            ].map(([Icon, a, b], i) => {
              const I = Icon as typeof KeyRound;
              return (
                <li key={i} className="flex items-center gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/20">
                    <I size={20} />
                  </span>
                  <span>
                    <b className="block text-[15px]">{a as string}</b>
                    <span className="text-indigo-200">{b as string}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Formulario */}
      <Card className="flex flex-col justify-center !p-7 sm:!p-9">
        <p className="text-xs font-bold uppercase tracking-widest text-violet-600">Participar / Join</p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight">{t.participant}</h2>

        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="pin" className="mb-1.5 block text-[13px] font-semibold text-slate-700">
              {t.pin}
            </label>
            <div className="relative">
              <KeyRound size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="pin"
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                className={clsx(inputCls, "!py-4 !pl-12 text-center text-3xl font-black tracking-[0.35em] text-violet-700")}
              />
            </div>
          </div>

          <button
  type="button"
  onClick={() => setScannerOpen(true)}
  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-violet-200 bg-violet-50 px-4 py-3 font-bold text-violet-700 transition hover:bg-violet-100"
>
  <QrCode size={20} />

  {lang === "en"
    ? "Scan QR code"
    : lang === "nl"
      ? "QR-code scannen"
      : "Escanear código QR"}
</button>

          <div>
            <label htmlFor="pname" className="mb-1.5 block text-[13px] font-semibold text-slate-700">
              {t.name}
            </label>
            <div className="relative">
              <UserRound size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="pname"
                maxLength={35}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && join()}
                placeholder="Ej. Ana"
                className={clsx(inputCls, "!pl-11")}
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-slate-700">
              <Languages size={15} /> {t.language}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {LANGS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onLanguageChange(l.id)}
                  aria-pressed={lang === l.id}
                  className={clsx(
                    "rounded-xl border px-2 py-2.5 text-sm font-semibold transition",
                    lang === l.id ? "border-violet-500 bg-violet-50 text-violet-700 ring-4 ring-violet-500/10" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {error && <div role="alert" className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}

          <Btn size="lg" className="w-full" onClick={join} disabled={busy || code.length !== 6 || !name.trim()}>
            {busy ? <Loader2 className="animate-spin" /> : null}
            {t.join}
            {!busy && <ArrowRight size={20} />}
          </Btn>
        </div>

        <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
          ¿Quieres crear tu propio juego?{" "}
          <button type="button" onClick={onGoHost} className="font-bold text-violet-600 hover:underline">
            Organizar / Host
          </button>
        </p>
      </Card>
      {scannerOpen && (
  <QrScanner
    lang={lang}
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
