import {
  onValue,
  ref,
  remove,
  runTransaction,
  set,
  update,
  serverTimestamp,
} from "firebase/database";
import clsx from "clsx";
import {
  DoorOpen,
  Loader2,
  Users,
  Maximize,
  Minimize,
  AlertTriangle,
  Trash2,
} from "lucide-react";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Backend } from "../lib/firebase";
import { strings } from "../lib/i18n";
import { music } from "../lib/music";
import { LANG_NAMES, downloadFile, type Letter } from "../lib/quiz";
import { getAnswers, points, sortedPlayers, type RoomData, type Session } from "../lib/room";
import { Countdown, Finished, Lobby, QuestionStage } from "./RoomViews";
import { Equalizer, Logo, MusicControl } from "./ui";
import { downloadPdfReport } from "../lib/pdfReport";

const LEAD_MS = 3000;
const AUTO_ADVANCE_MS = 10000;

export default function Room({
  backend,
  session,
  onLeave,
  onClosed,
}: {
  backend: Backend;
  session: Session;
  onLeave: () => void;
  onClosed: () => void;
}) {
  const { db, uid } = backend;
  const { code, host: isHost } = session;
  const serverNow = useCallback(() => Date.now() + backend.getOffset(), [backend]);

  const [room, setRoom] = useState<RoomData | null | undefined>(undefined);
  const [error, setError] = useState("");
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [leavingRoom, setLeavingRoom] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [closingRoom, setClosingRoom] = useState(false);
  const [lang, setLang] = useState(session.lang === "both" ? "both" : session.lang);
  const [now, setNow] = useState(serverNow);
  const [intro, setIntro] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const [picked, setPicked] = useState<{ idx: number; choice: Letter } | null>(null);

  const roomRef = useRef<RoomData | null | undefined>(undefined);
  const scoredRef = useRef(-1);
  const pendingRef = useRef(false);
  const prevCounting = useRef(false);
  const prevPlayers = useRef(0);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Suscripción a Firebase
  useEffect(() => {
    const r = ref(db, "rooms/" + code);
    const off = onValue(
      r,
      (snapshot) => {
        const value = snapshot.val() as RoomData | null;
        roomRef.current = value;
        setRoom(value);
      },
      (e) => setError(e.message)
    );

    return () => off();
  }, [db, code]);

  // Registrar actividad del organizador cada 60 segundos
  useEffect(() => {
    if (!isHost || room === null || room === undefined) return;

    let active = true;

    const updateActivity = async () => {
      if (!active || document.visibilityState !== "visible") return;

      try {
        await update(ref(db, `rooms/${code}`), {
          lastHostActivity: serverTimestamp(),
        });
      } catch (error) {
        console.warn("No se pudo actualizar la actividad:", error);
      }
    };

    // Registrar actividad al entrar o recuperar la sala
    void updateActivity();

    // Actualizar cada minuto
    const interval = window.setInterval(() => {
      void updateActivity();
    }, 60000);

    // Actualizar al regresar a la pestaña
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void updateActivity();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [db, code, isHost, room !== null && room !== undefined]);

  // Configuración inicial de audio según el rol.
  useEffect(() => {
    const preferenceKey = isHost
      ? "dorefiquiz-host-music"
      : "dorefiquiz-player-music";

    const savedPreference =
      localStorage.getItem(preferenceKey);

    // Organizador: música activada por defecto.
    // Participante: música desactivada por defecto.
    const musicEnabled =
      savedPreference === null
        ? isHost
        : savedPreference === "1";

    music.setMusicEnabled(musicEnabled);

    // Los efectos están activados por defecto,
    // pero se respeta la elección guardada.
    const savedEffects = localStorage.getItem(
      "dorefiquiz-sfx-enabled"
    );

    music.setSfxEnabled(savedEffects !== "0");

    // Música y efectos se controlan por separado.
    // No modificamos el silencio general guardado.
  }, [isHost]);

  // Desbloquear audio
  useEffect(() => {
    const unlock = () => music.unlock();
    music.unlock();

    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setIntro(false), 2700);
    return () => clearTimeout(id);
  }, []);

  const meta = room?.meta;
  const phase = meta?.phase;
  const idx = meta?.index ?? -1;
  const quizQs = room?.quiz?.questions;
  const q = quizQs && idx >= 0 ? quizQs[idx] : undefined;
  const total = quizQs?.length ?? 0;

  const ranked = useMemo(() => (room ? sortedPlayers(room) : []), [room]);
  const answers = room && idx >= 0 ? getAnswers(room, idx) : {};
  const answeredCount = Object.keys(answers).length;
  const playerCount = ranked.length;

  // Reloj
  useEffect(() => {
    if (phase !== "question") return;

    setNow(serverNow());
    const id = setInterval(() => setNow(serverNow()), 200);
    return () => clearInterval(id);
  }, [phase, idx, serverNow]);

  const startedAt = meta?.startedAt ?? 0;
  const counting = phase === "question" && now < startedAt;
  const countNum = counting ? Math.ceil((startedAt - now) / 1000) : 0;

  const remainingMs =
    q && phase === "question" && !counting
      ? Math.max(0, startedAt + q.time * 1000 - now)
      : 0;

  const remaining = Math.ceil(remainingMs / 1000);
  const hot = phase === "question" && !counting && remaining > 0 && remaining <= 5;

  // Música dinámica
  useEffect(() => {
    if (!phase) return;

    if (phase === "lobby") music.setScene("lobby");
    else if (phase === "question") music.setScene(counting ? "off" : "question");
    else if (phase === "reveal") music.setScene("reveal");
    else if (phase === "finished") music.setScene("finished");
  }, [phase, counting]);

  useEffect(() => () => music.setScene("off"), []);

  useEffect(() => {
    if (phase !== "question" || counting || remaining <= 0) {
      music.setIntensity(0);
    } else if (remaining <= 5) {
      music.setIntensity(1);
    } else if (remaining <= 10) {
      music.setIntensity(0.6);
    } else {
      music.setIntensity(0.2);
    }
  }, [phase, counting, remaining]);

  // Efectos de sonido
  useEffect(() => {
    if (countNum > 0) music.sfx("beep");
  }, [countNum]);

  useEffect(() => {
    if (prevCounting.current && !counting && phase === "question") {
      music.sfx("go");
    }
    prevCounting.current = counting;
  }, [counting, phase]);

  useEffect(() => {
    if (hot) music.sfx("tick");
  }, [hot, remaining]);

  useEffect(() => {
    if (!phase) return;

    if (phase === "reveal" && q) {
      if (isHost) {
        music.sfx("whoosh");
      } else {
        const mine = answers[uid]?.choice;
        if (mine) music.sfx(mine === q.correct ? "correct" : "wrong");
      }
    }

    if (phase === "finished") music.sfx("fanfare");
    if (phase === "question") setPicked(null);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, idx]);

  useEffect(() => {
    if (phase === "lobby" && playerCount > prevPlayers.current) {
      music.sfx("join");
    }
    prevPlayers.current = playerCount;
  }, [playerCount, phase]);

  // Mantener pantalla activa
  useEffect(() => {
    if (!isHost || !phase || phase === "finished") return;

    let wakeLock: WakeLockSentinel | null = null;
    let active = true;

    const requestWakeLock = async () => {
      if (!("wakeLock" in navigator)) return;

      try {
        wakeLock = await navigator.wakeLock.request("screen");

        if (!active) {
          await wakeLock.release();
          wakeLock = null;
        }
      } catch (e) {
        console.warn("Wake Lock no disponible:", e);
      }
    };

    void requestWakeLock();

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && active) {
        void requestWakeLock();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      active = false;
      document.removeEventListener("visibilitychange", handleVisibility);
      if (wakeLock) void wakeLock.release();
    };
  }, [isHost, phase]);

  // Acciones del organizador
  const reveal = useCallback(async () => {
    if (!isHost) return;

    try {
      await set(ref(db, `rooms/${code}/meta/phase`), "reveal");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [db, code, isHost]);

  const advance = useCallback(async () => {
    const r = roomRef.current;
    if (!isHost || !r || r.meta.phase !== "reveal") return;

    const next = r.meta.index + 1;

    try {
      if (next >= r.quiz.questions.length) {
        await set(ref(db, `rooms/${code}/meta/phase`), "finished");
      } else {
        await update(ref(db, `rooms/${code}/meta`), {
          phase: "question",
          index: next,
          startedAt: serverNow() + LEAD_MS,
        });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [db, code, isHost, serverNow]);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch (e) {
      console.warn("No se pudo cambiar la pantalla completa:", e);
    }
  };

  const start = async () => {
    music.unlock();

    if (!isHost || room?.meta.phase !== "lobby") return;

    try {
      await update(ref(db, `rooms/${code}/meta`), {
        phase: "question",
        index: 0,
        startedAt: serverNow() + LEAD_MS,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  // Revelar cuando termina el tiempo
  useEffect(() => {
    if (!isHost || phase !== "question" || !q) return;

    const allIn = playerCount > 0 && answeredCount >= playerCount;
    const end = startedAt + q.time * 1000;

    const delay = allIn
      ? Math.max(900, startedAt - serverNow() + 900)
      : end - serverNow();

    const id = setTimeout(reveal, Math.max(0, delay));
    return () => clearTimeout(id);
  }, [isHost, phase, idx, startedAt, q, answeredCount, playerCount, reveal, serverNow]);

  // Puntuar y avanzar
  useEffect(() => {
    if (!isHost || phase !== "reveal") return;

    const timers: ReturnType<typeof setTimeout>[] = [];

    if (scoredRef.current !== idx) {
      scoredRef.current = idx;
      const index = idx;

      timers.push(
        setTimeout(async () => {
          const r = roomRef.current;
          const qq = r?.quiz.questions[index];
          if (!r || !qq) return;

          await Promise.all(
            Object.entries(getAnswers(r, index)).map(async ([id, answer]) => {
              const pts = points(r.meta, qq, answer);
              if (!pts) return;

              try {
                await runTransaction(
                  ref(db, `rooms/${code}/players/${id}/score`),
                  (value) => (value || 0) + pts
                );
              } catch (e) {
                setError(
                  "Error de puntuación: " +
                  (e instanceof Error ? e.message : String(e))
                );
              }
            })
          );
        }, 1200)
      );
    }

    if (meta?.advance === "auto") {
      timers.push(setTimeout(advance, AUTO_ADVANCE_MS));
    }

    return () => timers.forEach(clearTimeout);
  }, [isHost, phase, idx, meta?.advance, advance, db, code]);

  // Respuesta del participante
  async function pick(choice: Letter) {
    if (isHost || pendingRef.current || !room || !q || room.meta.phase !== "question") return;

    const t0 = serverNow();
    if (answers[uid] || t0 < startedAt || t0 > startedAt + q.time * 1000 + 300) return;

    pendingRef.current = true;
    setPicked({ idx, choice });
    music.sfx("answer");

    try {
      const elapsed = Math.max(0, Math.min(q.time * 1000, t0 - startedAt));

      await set(ref(db, `rooms/${code}/answers/${idx}/${uid}`), {
        choice,
        elapsed,
      });
    } catch (e) {
      setPicked(null);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      pendingRef.current = false;
    }
  }

  // Abrir la confirmación de cierre.
  function closeRoom() {
    if (!isHost || closingRoom) return;

    setShowCloseConfirm(true);
  }

  // Confirmar y eliminar definitivamente la sala.
  async function confirmCloseRoom() {
    if (!isHost || closingRoom) return;

    setClosingRoom(true);

    try {
      await remove(ref(db, `rooms/${code}`));

      music.setScene("off");

      setShowCloseConfirm(false);
      onClosed();
    } catch (e) {
      setError(
        "No se pudo cerrar la sala: " +
        (e instanceof Error ? e.message : String(e))
      );

      setShowCloseConfirm(false);
    } finally {
      setClosingRoom(false);
    }
  }

  // Mostrar la confirmación de salida.
  function leave() {
    if (leavingRoom) return;

    setShowLeaveConfirm(true);
  }

  // Confirmar la salida del participante.
  async function confirmLeave() {
    if (leavingRoom || isHost) return;

    setLeavingRoom(true);

    try {
      // En la sala de espera eliminamos al participante.
      if (phase === "lobby") {
        await remove(
          ref(db, `rooms/${code}/players/${uid}`)
        );
      }

      // Durante una partida iniciada conservamos
      // el registro para permitir la reconexión.
      setShowLeaveConfirm(false);
      onLeave();
    } catch (e) {
      setError(
        "No se pudo completar la salida. " +
        "Comprueba tu conexión e inténtalo nuevamente."
      );

      console.error("Error al salir de la sala:", e);
      setShowLeaveConfirm(false);
    } finally {
      setLeavingRoom(false);
    }
  }
  // Exportar clasificación
  function exportCsv() {
    const quote = (value: string | number) =>
      '"' + String(value).replace(/"/g, '""') + '"';

    const csv =
      "Posición,Nombre,Puntos\r\n" +
      ranked
        .map((p, i) =>
          [i + 1, p.name, p.score].map(quote).join(",")
        )
        .join("\r\n");

    downloadFile(
      csv,
      `DorefiQuiz-resultados-${code}.csv`,
      "text/csv;charset=utf-8"
    );
  }

  function exportPdf() {
    if (!room) return;

    downloadPdfReport({
      room,
      code,
      lang,
      ...(isHost
        ? {}
        : {
          uid,
          participantName: session.name,
        }),
    });
  }

  const shareUrl = useMemo(() => {
    const url = new URL(location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("room", code);
    return url.toString();
  }, [code]);

  const t = strings(lang === "both" ? "es" : lang);

  const langOptions = useMemo(() => {
    const codes = room?.quiz?.codes || ["ES", "EN"];

    return [
      { v: "both", label: "ES + EN" },
      ...codes.map((c) => ({
        v: c.toLowerCase(),
        label: LANG_NAMES[c] || c,
      })),
    ];
  }, [room?.quiz?.codes]);

  if (room === undefined) {
    return (
      <div className="arena grid place-items-center">
        <Loader2 className="animate-spin text-white" size={40} />
      </div>
    );
  }

  if (room === null) {
    return (
      <div className="arena grid place-items-center px-4 text-center">
        <div className="relative z-10">
          <p className="text-2xl font-extrabold">Sala no disponible</p>
          <p className="mt-2 text-indigo-200">
            El código {code} ya no existe.
          </p>

          <button
            onClick={onLeave}
            className="mt-6 rounded-xl bg-white px-6 py-3 font-bold text-violet-900"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  const inGame = phase === "question" || phase === "reveal";

  return (
    <div className={clsx("arena", hot && "hot")}>
      <div className="arena-orb -left-20 top-40 h-80 w-80 bg-violet-600" />
      <div
        className="arena-orb -right-20 bottom-10 h-96 w-96 bg-fuchsia-600"
        style={{ animationDelay: "-5s" }}
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-4 pb-6 pt-4">
        <header className="mb-4 grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap xl:flex-nowrap">
          <div className="min-w-0">
            <Logo dark />
          </div>

          <div className="glass flex min-w-0 items-center justify-center gap-2 rounded-xl px-2 py-2 text-sm sm:px-3.5">
            <span className="hidden font-semibold text-indigo-200 sm:inline">
              {t.pinShare}
            </span>

            <span className="text-base font-black tracking-[0.12em] sm:text-lg sm:tracking-[0.2em]">
              {code}
            </span>
          </div>

          <div className="glass hidden items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold sm:flex">
            <Users size={16} className="text-fuchsia-300" />
            {playerCount}
          </div>

          <span
            className={clsx(
              "hidden rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider sm:inline",
              isHost
                ? "bg-amber-400/90 text-amber-950"
                : "bg-emerald-400/90 text-emerald-950"
            )}
          >
            {isHost ? "Host" : t.participant}
          </span>

          {inGame && (
            <span className="flex w-fit justify-self-start items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold tracking-wider text-emerald-200 sm:gap-2 sm:px-3 sm:text-xs">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              LIVE
            </span>
          )}

          <div className="col-span-2 flex flex-wrap items-center justify-center gap-2 sm:ml-auto sm:flex-nowrap">

            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              aria-label={t.language}
              className="glass h-10 rounded-xl bg-transparent px-3 text-sm font-semibold text-white outline-none [&>option]:text-slate-900"
            >
              {langOptions.map((option) => (
                <option key={option.v} value={option.v}>
                  {option.label}
                </option>
              ))}
            </select>

            <MusicControl isHost={isHost} />

            {isHost && (
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={
                  isFullscreen
                    ? "Salir de pantalla completa"
                    : "Activar pantalla completa"
                }
                title={
                  isFullscreen
                    ? "Salir de pantalla completa"
                    : "Pantalla completa"
                }
                className="glass flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition-all duration-200 hover:scale-105 hover:bg-white/15 active:scale-95"
              >
                {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}

                <span className="hidden lg:inline">
                  {isFullscreen
                    ? "Salir de pantalla completa"
                    : "Pantalla completa"}
                </span>
              </button>
            )}

            {isHost ? (
              <button
                type="button"
                onClick={closeRoom}
                className="glass flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-rose-200 transition-all duration-200 hover:scale-105 hover:bg-rose-500/30 active:scale-95"
              >
                <DoorOpen size={18} />
                <span className="hidden sm:inline">
                  Finalizar y cerrar sala
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={leave}
                className="glass flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition hover:bg-rose-500/30"
                aria-label={t.leave}
              >
                <DoorOpen size={18} />
                <span className="hidden sm:inline">{t.leave}</span>
              </button>
            )}
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-3 flex items-center justify-between gap-3 rounded-xl bg-rose-500/25 px-4 py-2.5 text-sm font-medium ring-1 ring-rose-300/40"
          >
            {error}
            <button onClick={() => setError("")} className="font-bold underline">
              OK
            </button>
          </div>
        )}

        {phase === "lobby" && (
          <Lobby
            room={room}
            code={code}
            isHost={isHost}
            uid={uid}
            t={t}
            ranked={ranked}
            shareUrl={shareUrl}
            onStart={start}
          />
        )}

        {phase === "question" && q && counting && (
          <Countdown
            n={countNum}
            index={idx}
            total={total}
            title={room.quiz.title}
            t={t}
          />
        )}

        {(phase === "reveal" || (phase === "question" && !counting)) && q && (
          <QuestionStage
            room={room}
            q={q}
            index={idx}
            phase={phase}
            remainingMs={remainingMs}
            lang={lang}
            t={t}
            isHost={isHost}
            uid={uid}
            answers={answers}
            picked={picked && picked.idx === idx ? picked.choice : null}
            onPick={pick}
            ranked={ranked}
            onReveal={reveal}
            onNext={advance}
            isLast={idx + 1 >= total}
          />
        )}

        {phase === "finished" && (
          <Finished
            ranked={ranked}
            uid={uid}
            isHost={isHost}
            t={t}
            room={room}
            lang={lang}
            onExport={exportCsv}
            onExportPdf={exportPdf}
            onLeave={isHost ? closeRoom : leave}
          />
        )}
      </div>

      {/* Confirmación de cierre definitivo */}
      {showCloseConfirm && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !closingRoom
            ) {
              setShowCloseConfirm(false);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="close-room-title"
            aria-describedby="close-room-description"
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#1b123d] p-6 text-white shadow-2xl sm:p-8"
          >
            {/* Icono de advertencia */}
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/20">
              <AlertTriangle
                size={32}
                strokeWidth={1.8}
              />
            </div>

            {/* Título */}
            <h2
              id="close-room-title"
              className="mt-5 text-center text-2xl font-black"
            >
              ¿Finalizar y cerrar la sala?
            </h2>

            {/* Descripción */}
            <p
              id="close-room-description"
              className="mt-3 text-center text-sm leading-relaxed text-indigo-200"
            >
              Estás a punto de cerrar esta partida y eliminar
              permanentemente toda su información.
            </p>

            {/* Datos que se eliminarán */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="mb-3 text-sm font-bold text-white">
                Se eliminarán permanentemente:
              </p>

              <ul className="space-y-2 text-sm text-indigo-100">
                {[
                  "El cuestionario",
                  "Los participantes",
                  "Las respuestas",
                  "Las puntuaciones",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3"
                  >
                    <Trash2
                      size={15}
                      className="shrink-0 text-rose-400"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Recordatorio importante */}
            <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/10 p-4">
              <p className="text-sm leading-relaxed text-amber-100">
                <strong>Antes de continuar:</strong>{" "}
                asegúrate de descargar los reportes PDF o CSV.
                Esta acción no se puede deshacer.
              </p>
            </div>

            {/* Botones de acción */}
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
              {/* Cancelar */}
              <button
                type="button"
                onClick={() => setShowCloseConfirm(false)}
                disabled={closingRoom}
                className="flex-1 rounded-xl border border-white/15 bg-white/10 px-5 py-3 font-bold text-white transition hover:bg-white/15 disabled:opacity-50"
              >
                Cancelar
              </button>

              {/* Confirmar eliminación */}
              <button
                type="button"
                onClick={() => void confirmCloseRoom()}
                disabled={closingRoom}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 font-bold text-white transition hover:bg-rose-500 disabled:opacity-50"
              >
                {closingRoom ? (
                  <>
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                    Cerrando...
                  </>
                ) : (
                  <>
                    <Trash2 size={18} />
                    Sí, finalizar y eliminar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Confirmación de salida del participante */}
      {showLeaveConfirm && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !leavingRoom
            ) {
              setShowLeaveConfirm(false);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="leave-room-title"
            aria-describedby="leave-room-description"
            className="w-full max-w-sm rounded-3xl border border-white/15 bg-[#1b123d] p-6 text-white shadow-2xl sm:p-8"
          >
            {/* Icono */}
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/20 text-violet-200 ring-1 ring-violet-400/30">
              <DoorOpen size={32} strokeWidth={1.8} />
            </div>

            {/* Título */}
            <h2
              id="leave-room-title"
              className="mt-5 text-center text-2xl font-black"
            >
              ¿Quieres salir de la sala?
            </h2>

            {/* Descripción */}
            <p
              id="leave-room-description"
              className="mt-3 text-center text-sm leading-relaxed text-indigo-200"
            >
              {phase === "lobby"
                ? "Si sales ahora, abandonarás la sala de espera. Podrás volver a participar utilizando el código de la sala."
                : "Puedes salir y regresar mientras la sala siga disponible. Tus puntos y respuestas anteriores se conservarán."}
            </p>

            {/* Código de la sala */}
            <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                Código de sala
              </p>

              <p className="mt-1 text-2xl font-black tracking-[0.2em] text-white">
                {code}
              </p>
            </div>

            {/* Botones */}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setShowLeaveConfirm(false)}
                disabled={leavingRoom}
                className="flex-1 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15 disabled:opacity-50"
              >
                Seguir participando
              </button>

              <button
                type="button"
                onClick={() => void confirmLeave()}
                disabled={leavingRoom}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-violet-500 disabled:opacity-50"
              >
                {leavingRoom ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Saliendo...
                  </>
                ) : (
                  <>
                    <DoorOpen size={17} />
                    Sí, salir
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {intro && (
        <div
          className="intro-overlay fixed inset-0 z-50 grid place-items-center text-center"
          style={{
            background:
              "radial-gradient(circle at center,#4c2bd6 0%,#0c0828 70%)",
          }}
        >
          <div>
            <div className="pop-in mx-auto mb-4 grid h-24 w-24 place-items-center rounded-3xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-5xl shadow-2xl shadow-fuchsia-500/40">
              🎮
            </div>

            <p className="fade-up text-sm font-bold uppercase tracking-[0.4em] text-fuchsia-300">
              {isHost ? "Sala creada" : t.youAre}
            </p>

            <p
              className="neon-text pop-in mt-3 text-6xl font-black tracking-[0.2em] sm:text-8xl"
              style={{ animationDelay: "0.2s" }}
            >
              {code}
            </p>

            <p
              className="fade-up mt-4 text-lg font-semibold text-indigo-100"
              style={{ animationDelay: "0.4s" }}
            >
              {isHost
                ? room.quiz.title
                : `${session.name} · ${room.quiz.title}`}
            </p>

            <div className="mt-5 flex justify-center">
              <Equalizer className="!h-7" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}