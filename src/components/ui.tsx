import clsx from "clsx";
import { Music2, VolumeX, RotateCcw } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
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

/* ----- Estado reactivo del motor de audio ----- */

export function useMusic() {
  return useSyncExternalStore(
    (callback) => music.subscribe(callback),
    () =>
      [
        music.muted,
        music.volume,
        music.musicEnabled,
        music.sfxEnabled,
        music.musicVolume,
        music.sfxVolume,
      ].join("|")
  );
}

/* ----- Control independiente de música y efectos ----- */

export function MusicControl({
  isHost = false,
}: {
  isHost?: boolean;
}) {
  useMusic();

  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Cerrar el panel al hacer clic fuera o presionar Escape.
useEffect(() => {
  if (!open) return;

  const handlePointerDown = (event: PointerEvent) => {
    if (
      panelRef.current &&
      !panelRef.current.contains(event.target as Node)
    ) {
      setOpen(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      setOpen(false);
    }
  };

  document.addEventListener("pointerdown", handlePointerDown);
  document.addEventListener("keydown", handleKeyDown);

  return () => {
    document.removeEventListener("pointerdown", handlePointerDown);
    document.removeEventListener("keydown", handleKeyDown);
  };
}, [open]);

  const musicEnabled = music.musicEnabled;
  const sfxEnabled = music.sfxEnabled;
  const muted = music.muted;

  const musicVolume = music.musicVolume;
  const sfxVolume = music.sfxVolume;

  const preferenceKey = isHost
    ? "dorefiquiz-host-music"
    : "dorefiquiz-player-music";

  const toggleMusic = () => {
    music.unlock();

    const enabled = !musicEnabled;

    music.setMusicEnabled(enabled);

    localStorage.setItem(
      preferenceKey,
      enabled ? "1" : "0"
    );
  };

  const toggleEffects = () => {
    music.unlock();

    const enabled = !sfxEnabled;

    music.setSfxEnabled(enabled);

    localStorage.setItem(
      "dorefiquiz-sfx-enabled",
      enabled ? "1" : "0"
    );
  };

  // Restablecer las preferencias de audio.
const resetAudioSettings = () => {
  // Música según el tipo de usuario.
  music.setMusicEnabled(isHost);

  // Efectos activados.
  music.setSfxEnabled(true);

  // Volúmenes recomendados.
  music.setMusicVolume(0.5);
  music.setSfxVolume(0.8);

  // Quitar el silencio general antiguo.
  music.setMuted(false);

  // Guardar las preferencias.
  localStorage.setItem(
    preferenceKey,
    isHost ? "1" : "0"
  );

  localStorage.setItem(
    "dorefiquiz-sfx-enabled",
    "1"
  );
};

  return (
  <div ref={panelRef} className="relative">
      {/* Botón principal */}
      <button
        type="button"
        onClick={() => {
          music.unlock();
          setOpen((previous) => !previous);
        }}
        aria-label="Configuración de audio"
        aria-expanded={open}
        className="glass flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-white transition hover:bg-white/15"
      >
        {musicEnabled && !muted ? (
          <Music2
            size={18}
            className="text-fuchsia-300"
          />
        ) : (
          <VolumeX
            size={18}
            className="text-indigo-200"
          />
        )}

        {musicEnabled && !muted && <Equalizer />}
      </button>

      {/* Panel de configuración */}
      {open && (
  <div
    className="
      glass
      fixed left-1/2 top-1/2 z-[100]
      w-[calc(100vw-32px)] max-w-sm
      max-h-[85dvh] overflow-y-auto
      -translate-x-1/2 -translate-y-1/2
      rounded-2xl p-5 text-white shadow-2xl
      sm:absolute sm:left-auto sm:right-0 sm:top-12
      sm:w-72 sm:max-w-none sm:max-h-none
      sm:translate-x-0 sm:translate-y-0
    "
    style={{
      background: "rgba(20,12,60,0.98)",
    }}
  >

          <h3 className="mb-5 text-sm font-extrabold">
            Configuración de audio
          </h3>

          {/* Música de fondo */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold">
                Música de fondo
              </p>

              <p className="text-xs text-indigo-200">
                {musicEnabled
                  ? "Música activada"
                  : "Música desactivada"}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={musicEnabled}
              aria-label="Activar música de fondo"
              onClick={toggleMusic}
              className={clsx(
                "relative h-7 w-12 shrink-0 rounded-full transition-colors",
                musicEnabled
                  ? "bg-emerald-500"
                  : "bg-slate-500"
              )}
            >
              <span
                className={clsx(
                  "absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all",
                  musicEnabled
                    ? "left-6"
                    : "left-1"
                )}
              />
            </button>
          </div>

          {/* Efectos de sonido */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold">
                Efectos de sonido
              </p>

              <p className="text-xs text-indigo-200">
                {sfxEnabled
                  ? "Efectos activados"
                  : "Efectos desactivados"}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={sfxEnabled}
              aria-label="Activar efectos de sonido"
              onClick={toggleEffects}
              className={clsx(
                "relative h-7 w-12 shrink-0 rounded-full transition-colors",
                sfxEnabled
                  ? "bg-emerald-500"
                  : "bg-slate-500"
              )}
            >
              <span
                className={clsx(
                  "absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all",
                  sfxEnabled
                    ? "left-6"
                    : "left-1"
                )}
              />
            </button>
          </div>

          {/* Volúmenes independientes */}
          <div className="space-y-5 border-t border-white/10 pt-4">

            {/* Volumen de música */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="dorefiquiz-music-volume"
                  className="text-sm font-bold"
                >
                  Volumen de música
                </label>

                <span className="text-sm font-bold text-fuchsia-300">
                  {Math.round(musicVolume * 100)}%
                </span>
              </div>

              <input
                id="dorefiquiz-music-volume"
                className="vol w-full"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={musicVolume}
                onChange={(event) => {
                  music.unlock();
                  music.setMusicVolume(
                    Number(event.target.value)
                  );
                }}
              />
            </div>

            {/* Volumen de efectos */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="dorefiquiz-sfx-volume"
                  className="text-sm font-bold"
                >
                  Volumen de efectos
                </label>

                <span className="text-sm font-bold text-emerald-300">
                  {Math.round(sfxVolume * 100)}%
                </span>
              </div>

              <input
                id="dorefiquiz-sfx-volume"
                className="vol w-full"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={sfxVolume}
                onChange={(event) => {
                  music.unlock();
                  music.setSfxVolume(
                    Number(event.target.value)
                  );
                }}
              />
            </div>
          </div>

          {/* Restablecer preferencias de audio */}
<div className="mt-5 border-t border-white/10 pt-4">
  <button
    type="button"
    onClick={resetAudioSettings}
    className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-indigo-100 transition hover:bg-white/10"
    title="Restablecer la configuración de audio"
  >
    <RotateCcw size={15} />
    Restablecer valores
  </button>
</div>

          {/* Información */}
          <p className="mt-5 border-t border-white/10 pt-3 text-xs leading-relaxed text-indigo-200">
            {isHost
              ? "Puedes ajustar la música y los efectos de forma independiente."
              : "La música es opcional. Puedes activarla y ajustar su volumen cuando quieras."}
          </p>

          <p className="mt-2 text-xs leading-relaxed text-indigo-300">
            El volumen general de tu dispositivo se controla por separado.
          </p>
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
