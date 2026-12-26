import clsx from "clsx";
import { Music2, Volume2, VolumeX } from "lucide-react";
import { useState, useSyncExternalStore, type ButtonHTMLAttributes, type ReactNode } from "react";
import { music } from "../lib/music";

export function Logo({ dark = false, size = "md" }: { dark?: boolean; size?: "md" | "lg" }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={clsx(
          "grid place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/30",
          size === "lg" ? "h-12 w-12 text-2xl" : "h-9 w-9 text-lg"
        )}
      >
        <span className="font-black leading-none">D</span>
      </div>

      <span
        className={clsx(
          "font-extrabold tracking-tight",
          size === "lg" ? "text-3xl" : "text-xl",
          dark ? "text-white" : "text-slate-900"
        )}
      >
        Dorefi<span className="text-violet-500">Quiz</span>
      </span>
    </div>
  );
}

type Variant = "primary" | "secondary" | "danger" | "ghost" | "light" | "success";
const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-600/25 hover:from-violet-500 hover:to-indigo-500",
  secondary: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm",
  danger: "bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100",
  ghost: "bg-transparent text-slate-600 hover:bg-slate-100",
  light: "bg-white/10 text-white border border-white/20 hover:bg-white/20",
  success: "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/25 hover:from-emerald-400 hover:to-teal-400",
};

export function Btn({
  variant = "primary",
  size = "md",
  className,
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md" | "lg" }) {
  return (
    <button
      type="button"
      {...p}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400",
        size === "sm" && "px-3 py-2 text-sm",
        size === "md" && "px-4 py-2.5 text-sm",
        size === "lg" && "px-6 py-4 text-lg",
        variants[variant],
        className
      )}
    />
  );
}

export const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 placeholder:text-slate-400 transition focus:border-violet-500 focus:outline-none focus:ring-4 focus:ring-violet-500/15";

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={clsx("block", className)}>
      <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={clsx("rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgba(30,40,100,0.06)] sm:p-6", className)}>{children}</section>;
}

/* ----- control de música (se usa dentro de la sala) ----- */
export function useMusic() {
  return useSyncExternalStore(
    (cb) => music.subscribe(cb),
    () => `${music.muted}|${music.volume}`
  );
}

export function MusicControl() {
  useMusic();
  const [open, setOpen] = useState(false);
  const muted = music.muted;
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          music.unlock();
          setOpen((o) => !o);
        }}
        aria-label="Música y volumen"
        className="glass flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-white transition hover:bg-white/15"
      >
        {muted ? <VolumeX size={18} /> : <Music2 size={18} className="text-fuchsia-300" />}
        {!muted && <Equalizer />}
      </button>
      {open && (
        <div className="glass absolute right-0 top-12 z-50 w-60 rounded-2xl p-4 shadow-2xl" style={{ background: "rgba(20,12,60,0.92)" }}>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-bold">Música</span>
            <button
              type="button"
              onClick={() => {
                music.unlock();
                music.setMuted(!muted);
              }}
              className={clsx("rounded-lg px-2.5 py-1 text-xs font-bold", muted ? "bg-rose-500/80" : "bg-emerald-500/80")}
            >
              {muted ? "Silenciada" : "Activa"}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <Volume2 size={16} className="text-white/70" />
            <input
              className="vol w-full"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : music.volume}
              onChange={(e) => music.setVolume(Number(e.target.value))}
              aria-label="Volumen"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function Equalizer({ className }: { className?: string }) {
  return (
    <span className={clsx("flex h-4 items-end gap-[3px]", className)} aria-hidden>
      {[0, 0.25, 0.1, 0.4].map((d, i) => (
        <span key={i} className="eq-bar block w-[3px] rounded-full bg-fuchsia-300" style={{ height: "100%", animationDelay: `${d}s` }} />
      ))}
    </span>
  );
}
