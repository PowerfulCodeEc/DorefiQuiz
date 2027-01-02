import { QRCodeSVG } from "qrcode.react";
import clsx from "clsx";
import {
  Check,
  Copy,
  Crown,
  Download,
  Flag,
  Link2,
  Play,
  SkipForward,
  Users,
  X,
  Zap,
  BookOpen,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import type { Strings, UILang } from "../lib/i18n";
import { roomViewTranslations } from "../lib/roomViewTranslations";
import { LETTERS, type Letter, type Question } from "../lib/quiz";
import { showText, questionRanking, type Answer, type Meta, type RoomData } from "../lib/room";
import { COLORS, SHAPES } from "./QuestionEditor";
import { Equalizer } from "./ui";
import ReviewAnswers from "./ReviewAnswers";

type Ranked = { id: string; name: string; score: number };

const AVATARS = [
  "#f43f5e",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#0ea5e9",
  "#6366f1",
  "#a855f7",
  "#ec4899",
];
function colorOf(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AVATARS[h % AVATARS.length];
}

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full font-black text-white shadow-md ring-2 ring-white/30"
      style={{ width: size, height: size, background: colorOf(name), fontSize: size * 0.42 }}
    >
      {(name.trim()[0] || "?").toUpperCase()}
    </span>
  );
}

/* ------------------------------------------------------------------ LOBBY */
export function Lobby({
  room,
  code,
  isHost,
  uid,
  t,
  ranked,
  shareUrl,
  onStart,
}: {
  room: RoomData;
  code: string;
  isHost: boolean;
  uid: string;
  t: Strings;
  ranked: Ranked[];
  shareUrl: string;
  onStart: () => void;
}) {
  const uiLang: UILang = t.join === "Join game" ? "en" : t.join === "Deelnemen" ? "nl" : "es";

  const rt = roomViewTranslations[uiLang];
  const [copied, setCopied] = useState("");
  const me = ranked.find((p) => p.id === uid);
  const copy = async (what: "link" | "code") => {
    try {
      await navigator.clipboard.writeText(what === "link" ? shareUrl : code);
      setCopied(what);
      setTimeout(() => setCopied(""), 1800);
    } catch {
      setCopied("");
    }
  };
  const m = room.meta;

  return (
    <div className="fade-up mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-start py-4 text-center sm:justify-center sm:py-6">
      {isHost ? (
        <>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-fuchsia-300">
            {room.quiz.title}
          </p>
          <p className="mt-6 text-sm font-semibold text-indigo-200">{rt.joinWithPin}</p>
          <div className="glass pop-in mt-3 rounded-3xl px-8 py-5 sm:px-14">
            <span className="neon-text text-6xl font-black tracking-[0.18em] sm:text-8xl">
              {code}
            </span>
          </div>
          {/* Código QR para unirse a la sala */}
          <div className="mt-6 flex flex-col items-center gap-3">
            <div className="rounded-2xl bg-white p-4 shadow-xl shadow-violet-950/30">
              <QRCodeSVG
                value={shareUrl}
                size={180}
                level="H"
                bgColor="#ffffff"
                fgColor="#1b0f4a"
                marginSize={0}
              />
            </div>

            <p className="mt-6 text-sm font-semibold text-indigo-200">{rt.scanOrEnter}</p>
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              onClick={() => copy("code")}
              className="glass flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-white/15"
            >
              {copied === "code" ? (
                <Check size={16} className="text-emerald-300" />
              ) : (
                <Copy size={16} />
              )}{" "}
              {copied === "code" ? rt.codeCopied : rt.copyCode}
            </button>
            <button
              onClick={() => copy("link")}
              className="glass flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-white/15"
            >
              {copied === "link" ? (
                <Check size={16} className="text-emerald-300" />
              ) : (
                <Link2 size={16} />
              )}{" "}
              {copied === "link" ? rt.linkCopied : rt.copyLink}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="float mb-2 text-5xl sm:text-6xl">🎮</div>
          <h1 className="neon-text text-4xl font-black tracking-tight sm:text-6xl">{t.youAre}!</h1>
          <p className="mt-3 text-lg text-indigo-100">{room.quiz.title}</p>
          {me && (
            <div className="glass pop-in mt-6 flex items-center gap-3 rounded-2xl py-2.5 pl-2.5 pr-6">
              <Avatar name={me.name} size={48} />
              <span className="text-left">
                <span className="block text-xs font-semibold uppercase tracking-wider text-indigo-200">
                  {t.participant}
                </span>
                <span className="text-xl font-extrabold">{me.name}</span>
              </span>
            </div>
          )}
          <div className="mt-4 flex items-center gap-3 text-indigo-100 sm:mt-6">
            <Equalizer className="!h-6" />
            <span className="font-semibold">{t.waiting}</span>
          </div>
          <p className="mt-1 text-sm text-indigo-300">{t.waitingSub}</p>
        </>
      )}

      {/* jugadores */}
      <div className="mt-5 w-full sm:mt-8">
        <div className="mb-3 flex items-center justify-center gap-2 text-sm font-bold text-indigo-100">
          <Users size={17} />
          {ranked.length} {ranked.length === 1 ? rt.player : rt.players}
        </div>
        {ranked.length === 0 ? (
          <p className="text-indigo-300/80">{rt.waitingPlayers}</p>
        ) : (
          <div className="flex flex-wrap justify-center gap-2.5">
            {ranked.map((p) => (
              <span
                key={p.id}
                className={clsx(
                  "pop-in glass flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-bold",
                  p.id === uid && "!border-fuchsia-300 bg-fuchsia-500/20",
                )}
              >
                <Avatar name={p.name} size={28} /> {p.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {isHost && (
        <div className="mt-8 flex flex-col items-center gap-4">
          <div className="flex flex-wrap justify-center gap-2 text-xs font-semibold text-indigo-100">
            {[
              `${room.quiz.questions.length} ${rt.questions}`,
              m.mode === "individual" ? rt.individualMode : rt.classicMode,
              m.advance === "auto" ? rt.automaticAdvance : rt.manualAdvance,
              m.scoring === "speed" ? rt.speedScoring : rt.correctScoring,
            ].map((c) => (
              <span key={c} className="glass rounded-full px-3 py-1">
                {c}
              </span>
            ))}
          </div>
          <button
            onClick={onStart}
            disabled={ranked.length === 0}
            className="group flex items-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 px-10 py-4 text-xl font-black text-emerald-950 shadow-xl shadow-emerald-500/30 transition hover:scale-[1.04] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
          >
            <Play fill="currentColor" size={24} /> {rt.startGame}
          </button>
          {ranked.length === 0 && <p className="text-xs text-indigo-300">{rt.minimumPlayers}</p>}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- COUNTDOWN */
export function Countdown({
  n,
  index,
  total,
  title,
  t,
}: {
  n: number;
  index: number;
  total: number;
  title: string;
  t: Strings;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center">
      <p className="fade-up text-sm font-bold uppercase tracking-[0.35em] text-fuchsia-300">
        {t.question} {index + 1} {t.of} {total}
      </p>
      <p className="mt-2 text-indigo-200">{title}</p>
      <div
        key={n}
        className="count-pop neon-text mt-6 text-[9rem] font-black leading-none sm:text-[14rem]"
      >
        {n}
      </div>
      <p className="text-xl font-bold uppercase tracking-widest text-indigo-100">{t.ready}…</p>
    </div>
  );
}

/* ---------------------------------------------------------------- TIMER */
function TimerRing({ ms, total, hot }: { ms: number; total: number; hot: boolean }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, ms / (total * 1000)));
  return (
    <div className={clsx("relative h-[72px] w-[72px] shrink-0", hot && "shake")}>
      <svg viewBox="0 0 64 64" className="-rotate-90">
        <circle cx="32" cy="32" r={r} stroke="rgba(255,255,255,.15)" strokeWidth="6" fill="none" />
        <circle
          cx="32"
          cy="32"
          r={r}
          stroke={hot ? "#ff3b5c" : "#a78bfa"}
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          style={{ transition: "stroke-dashoffset .25s linear, stroke .3s" }}
        />
      </svg>
      <span
        className={clsx(
          "absolute inset-0 grid place-items-center text-2xl font-black tabular-nums",
          hot && "text-rose-300",
        )}
      >
        {Math.ceil(ms / 1000)}
      </span>
    </div>
  );
}

function Header({
  t,
  index,
  total,
  right,
}: {
  t: Strings;
  index: number;
  total: number;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-4">
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between text-sm font-bold">
          <span className="rounded-full bg-white/10 px-3 py-1 text-fuchsia-200">
            {t.question} {index + 1} {t.of} {total}
          </span>
        </div>
        <div className="mt-2.5 flex gap-1">
          {Array.from({ length: total }).map((_, i) => (
            <span
              key={i}
              className={clsx(
                "h-1.5 flex-1 rounded-full transition-colors",
                i < index ? "bg-fuchsia-400" : i === index ? "bg-white" : "bg-white/15",
              )}
            />
          ))}
        </div>
      </div>
      {right}
    </div>
  );
}

/* ------------------------------------------------------- PREGUNTA / REVELAR */
export function QuestionStage({
  room,
  q,
  index,
  phase,
  remainingMs,
  lang,
  t,
  isHost,
  uid,
  answers,
  picked,
  onPick,
  ranked,
  onReveal,
  onNext,
  isLast,
}: {
  room: RoomData;
  q: Question;
  index: number;
  phase: Meta["phase"];
  remainingMs: number;
  lang: string;
  t: Strings;
  isHost: boolean;
  uid: string;
  answers: Record<string, Answer>;
  picked: string | null;
  onPick: (k: Letter) => void;
  ranked: Ranked[];
  onReveal: () => void;
  onNext: () => void;
  isLast: boolean;
}) {
  const reveal = phase === "reveal";
  const total = room.quiz.questions.length;
  const showFull = isHost || room.meta.mode === "individual";
  const players = ranked.length;
  const answeredCount = Object.keys(answers).length;
  const mine = answers[uid];
  const myChoice = mine?.choice ?? picked;
  const hot = !reveal && remainingMs <= 5000;
  const counts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
  Object.values(answers).forEach((a) => (counts[a.choice] = (counts[a.choice] || 0) + 1));
  const maxCount = Math.max(1, ...Object.values(counts));
  const correct = myChoice === q.correct;
  const pts =
    mine && correct
      ? room.meta.scoring === "flat"
        ? 1000
        : Math.round(500 + 500 * Math.max(0, 1 - mine.elapsed / (q.time * 1000)))
      : 0;
  const explanation = showText(q, "explanation", lang);

  // Puntuación acumulada del participante actual.
  const myPlayer = ranked.find((player) => player.id === uid);
  const myTotalPoints = myPlayer?.score ?? 0;
  // Clasificación exclusiva de la pregunta actual.
  const currentRanking = questionRanking(room, index);

  // Mayor puntuación obtenida en esta pregunta.
  const highestScore = currentRanking[0]?.score ?? 0;

  // Participantes empatados en el primer lugar.
  const questionWinners = currentRanking.filter((player) => player.score === highestScore);

  return (
    <div className="fade-up mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 py-2">
      <Header
        t={t}
        index={index}
        total={total}
        right={!reveal ? <TimerRing ms={remainingMs} total={q.time} hot={hot} /> : undefined}
      />

      {/* enunciado */}
      <div className="glass rounded-3xl px-6 py-6 text-center sm:py-8">
        <h2
          className={clsx(
            "mx-auto max-w-3xl font-extrabold leading-snug",
            showFull ? "text-2xl sm:text-4xl" : "text-xl sm:text-2xl text-indigo-100",
          )}
        >
          {showFull ? showText(q, "q", lang) : t.look}
        </h2>
      </div>

      {/* host: progreso de respuestas */}
      {isHost && !reveal && (
        <div className="flex items-center gap-3">
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-500"
              style={{ width: `${players ? (answeredCount / players) * 100 : 0}%` }}
            />
          </div>
          <span className="text-sm font-bold tabular-nums text-indigo-100">
            {answeredCount}/{players} {t.answered}
          </span>
          <button
            onClick={onReveal}
            className="glass flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold hover:bg-white/15"
          >
            <Flag size={15} /> Revelar
          </button>
        </div>
      )}
      {/* Puntuación acumulada privada en la interfaz del participante */}
      {!isHost && (
        <div className="glass flex items-center justify-between gap-4 rounded-2xl px-5 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-200">
              {lang === "en"
                ? "My total points"
                : lang === "nl"
                  ? "Mijn totale punten"
                  : "Mis puntos acumulados"}
            </p>

            <p className="mt-1 text-3xl font-black tabular-nums text-amber-300">
              {myTotalPoints.toLocaleString()}
            </p>
          </div>

          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-400/15">
            <Zap size={26} className="text-amber-300" />
          </div>
        </div>
      )}
      {/* resultado jugador */}
      {reveal && !isHost && (
        <div
          className={clsx(
            "pop-in flex items-center justify-center gap-4 rounded-2xl px-5 py-4 text-center",
            !myChoice
              ? "bg-slate-500/30"
              : correct
                ? "bg-emerald-500/25 ring-1 ring-emerald-300/50"
                : "bg-rose-500/25 ring-1 ring-rose-300/50",
          )}
        >
          <span
            className={clsx(
              "grid h-12 w-12 place-items-center rounded-full",
              !myChoice ? "bg-slate-500" : correct ? "bg-emerald-500" : "bg-rose-500",
            )}
          >
            {!myChoice ? (
              <Flag size={24} />
            ) : correct ? (
              <Check size={28} strokeWidth={3.5} />
            ) : (
              <X size={28} strokeWidth={3.5} />
            )}
          </span>
          <div className="text-left">
            <p className="text-2xl font-black">
              {!myChoice ? t.noAnswer : correct ? t.right : t.wrong}
            </p>
            {correct && (
              <p className="flex items-center gap-1 font-bold text-amber-300">
                <Zap size={16} fill="currentColor" /> +{pts} {t.points}
              </p>
            )}
          </div>
        </div>
      )}

      {/* respuestas */}
      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
        {LETTERS.map((k) => {
          const isCorrect = q.correct === k;
          const isMine = myChoice === k;
          const locked = isHost || phase !== "question" || !!myChoice;
          const dim = (reveal && !isCorrect) || (!reveal && !!myChoice && !isMine);
          return (
            <button
              key={k}
              type="button"
              disabled={locked}
              onClick={() => onPick(k)}
              className={clsx(
                "ans-btn flex items-center gap-4 rounded-2xl px-5 text-left font-bold text-white",
                showFull
                  ? "min-h-[84px] py-4 text-lg sm:text-2xl"
                  : "min-h-[110px] py-6 text-3xl sm:min-h-[150px]",
                COLORS[k],
                dim && "opacity-30 saturate-50",
                reveal && isCorrect && "ring-4 ring-white scale-[1.02]",
                isMine && !reveal && "ring-4 ring-white",
              )}
            >
              <span className={clsx("shrink-0 text-white/90", showFull ? "text-3xl" : "text-6xl")}>
                {SHAPES[k]}
              </span>
              <span className="min-w-0 flex-1 break-words leading-tight">
                {showFull ? showText(q, k, lang) : k}
              </span>
              {reveal && (
                <span className="flex shrink-0 flex-col items-end gap-1">
                  {isCorrect ? (
                    <Check size={32} strokeWidth={4} />
                  ) : isMine ? (
                    <X size={30} strokeWidth={4} />
                  ) : null}
                  <span
                    className="rounded-md bg-black/25 px-2 py-0.5 text-xs font-bold tabular-nums"
                    style={{ minWidth: 28, textAlign: "center" }}
                  >
                    {counts[k]}
                  </span>
                </span>
              )}
              {reveal && (
                <span
                  className="absolute bottom-0 left-0 h-1.5 bg-white/60"
                  style={{ width: `${(counts[k] / maxCount) * 100}%`, transition: "width .8s" }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* estado después de responder */}
      {!reveal && !isHost && myChoice && (
        <div className="pop-in glass flex items-center justify-center gap-3 rounded-2xl px-5 py-3.5 text-center">
          <Equalizer className="!h-5" />
          <div>
            <p className="font-extrabold">{t.sent}</p>
            <p className="text-sm text-indigo-200">{t.sentSub}</p>
          </div>
        </div>
      )}

      {/* revelación: correcta + explicación + top */}
      {reveal && (
        <div className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
          <div className="glass rounded-2xl p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">
              {t.correct}
            </p>
            <p className="mt-1 text-xl font-extrabold">
              {q.correct}. {showText(q, q.correct, lang)}
            </p>
            {explanation && (
              <p className="mt-3 border-t border-white/10 pt-3 text-[15px] text-indigo-100">
                {explanation}
              </p>
            )}
          </div>
          <div className="glass rounded-2xl p-5">
            <p className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-fuchsia-300">
              <Crown size={16} />
              Ganador de esta pregunta
            </p>

            {questionWinners.length > 0 ? (
              <div className="space-y-3">
                {questionWinners.map((winner) => (
                  <div
                    key={winner.id}
                    className="pop-in flex items-center gap-3 rounded-xl bg-amber-400/15 p-3 ring-1 ring-amber-300/30"
                  >
                    <Avatar name={winner.name} size={44} />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-lg font-extrabold text-white">{winner.name}</p>

                      <p className="text-sm text-amber-200">
                        {winner.score.toLocaleString()} puntos
                      </p>
                    </div>

                    <Crown size={25} className="shrink-0 text-amber-300" />
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-4 text-center text-sm text-indigo-200">
                Nadie respondió correctamente esta pregunta.
              </p>
            )}

            <p className="mt-4 border-t border-white/10 pt-3 text-center text-xs text-indigo-300">
              La clasificación general se revelará al finalizar.
            </p>
          </div>
        </div>
      )}

      {reveal && isHost && (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            onClick={onNext}
            className="flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-violet-400 to-fuchsia-400 px-8 py-3.5 text-lg font-black text-violet-950 shadow-xl shadow-fuchsia-500/30 transition hover:scale-105 active:scale-95"
          >
            {isLast ? (
              <>
                <Flag size={22} /> Ver resultados finales
              </>
            ) : (
              <>
                <SkipForward size={22} /> Siguiente pregunta
              </>
            )}
          </button>
          {room.meta.advance === "auto" && (
            <span className="text-sm text-indigo-200">Avance automático en unos segundos…</span>
          )}
        </div>
      )}
      {reveal && !isHost && <p className="pb-2 text-center text-sm text-indigo-200">{t.waiting}</p>}
    </div>
  );
}

/* ---------------------------------------------------------- LEADERBOARD */
export function Leaderboard({
  ranked,
  uid,
  compact = false,
  t,
}: {
  ranked: Ranked[];
  uid: string;
  compact?: boolean;
  t: Strings;
}) {
  const medal = ["🥇", "🥈", "🥉"];
  return (
    <ol className="space-y-1.5">
      {ranked.map((p, i) => (
        <li
          key={p.id}
          className={clsx(
            "flex items-center gap-3 rounded-xl px-3 font-bold",
            compact ? "py-1.5 text-sm" : "py-2.5 text-base",
            p.id === uid ? "bg-fuchsia-500/25 ring-1 ring-fuchsia-300/60" : "bg-white/[0.06]",
            i === 0 && "!bg-amber-400/20",
          )}
          style={{ animation: `fade-up .4s ease ${i * 0.05}s both` }}
        >
          <span className="w-7 text-center tabular-nums text-indigo-200">
            {i < 3 ? medal[i] : i + 1}
          </span>
          <Avatar name={p.name} size={compact ? 24 : 32} />
          <span className="min-w-0 flex-1 truncate">{p.name}</span>
          <span className="tabular-nums text-amber-200">
            {p.score.toLocaleString()}{" "}
            <span className="text-xs font-semibold text-indigo-300">{t.points}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ---------------------------------------------------------------
   FINAL: REVELACIÓN SORPRESA
---------------------------------------------------------------- */

export function Finished({
  ranked,
  uid,
  isHost,
  t,
  onExport,
  onExportPdf,
  onLeave,
  room,
  lang,
}: {
  ranked: Ranked[];
  uid: string;
  isHost: boolean;
  t: Strings;
  onExport: () => void;
  onExportPdf: () => void;
  onLeave: () => void;
  room: RoomData;
  lang: string;
}) {
  const [stage, setStage] = useState(0);
  const [showReview, setShowReview] = useState(false);

  const top = ranked.slice(0, 3);

  const myRank = ranked.findIndex((player) => player.id === uid);

  const confetti = Array.from({ length: 28 });

  // Revelación rápida y emocionante: 6 segundos.
  useEffect(() => {
    const timers = [
      window.setTimeout(() => setStage(1), 1000),
      window.setTimeout(() => setStage(2), 2500),
      window.setTimeout(() => setStage(3), 4000),
      window.setTimeout(() => setStage(4), 6000),
    ];

    return () => {
      timers.forEach(window.clearTimeout);
    };
  }, []);

  const messages = {
    es: {
      suspense: "¡Llegó el momento de conocer a los ganadores!",
      third: "¡Tercer lugar!",
      second: "¡Segundo lugar!",
      first: "¡Tenemos un campeón!",
      complete: "Clasificación final",
      congratulations: "¡Felicitaciones a todos los participantes!",
      waiting: "Preparando la clasificación final...",
    },
    en: {
      suspense: "It's time to reveal the winners!",
      third: "Third place!",
      second: "Second place!",
      first: "We have a champion!",
      complete: "Final leaderboard",
      congratulations: "Congratulations to all participants!",
      waiting: "Preparing the final leaderboard...",
    },
    nl: {
      suspense: "Tijd om de winnaars bekend te maken!",
      third: "Derde plaats!",
      second: "Tweede plaats!",
      first: "We hebben een kampioen!",
      complete: "Eindklassement",
      congratulations: "Gefeliciteerd aan alle deelnemers!",
      waiting: "Het eindklassement wordt voorbereid...",
    },
  };

  // Se utilizará el idioma del sistema de traducciones.
  // Por ahora conservamos el español como idioma de esta animación.
  const m = messages.es;

  const visiblePositions = [
    { index: 2, stage: 1 },
    { index: 1, stage: 2 },
    { index: 0, stage: 3 },
  ].filter((position) => stage >= position.stage && top[position.index]);

  const heights = ["h-44 sm:h-56", "h-32 sm:h-40", "h-24 sm:h-28"];

  return (
    <div className="fade-up relative mx-auto flex w-full max-w-4xl flex-1 flex-col items-center py-6 text-center">
      {/* Confeti al revelar el campeón */}
      {stage >= 3 && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden"
          aria-hidden="true"
        >
          {confetti.map((_, i) => (
            <span
              key={i}
              className="absolute -top-6 block h-3 w-2 rounded-sm"
              style={{
                left: `${(i * 37) % 100}%`,
                background: AVATARS[i % AVATARS.length],
                animation: `confetti ${3.5 + (i % 5)}s linear ${(i % 7) * 0.35}s infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Título */}
      <div className="relative z-10">
        <div className="float text-6xl">{stage >= 3 ? "🏆" : "✨"}</div>

        <h1 className="neon-text mt-4 text-3xl font-black sm:text-5xl">
          {stage === 0
            ? m.suspense
            : stage === 1
              ? m.third
              : stage === 2
                ? m.second
                : stage === 3
                  ? m.first
                  : m.congratulations}
        </h1>
      </div>

      {/* Podio progresivo */}
      <div className="relative z-10 mt-10 flex w-full items-end justify-center gap-3 sm:gap-5">
        {[1, 0, 2].map((i) => {
          const player = top[i];

          if (!player) {
            return <div key={i} className="w-1/3 max-w-[200px]" />;
          }

          const visible = visiblePositions.some((position) => position.index === i);

          return (
            <div key={player.id} className="flex w-1/3 max-w-[200px] flex-col items-center">
              {visible ? (
                <div className="pop-in mb-3 flex flex-col items-center">
                  {i === 0 && (
                    <Crown className="mb-2 text-amber-300" size={34} fill="currentColor" />
                  )}

                  <Avatar name={player.name} size={i === 0 ? 64 : 52} />

                  <p className="mt-3 max-w-full truncate text-base font-extrabold sm:text-lg">
                    {player.name}
                  </p>

                  <p className="text-sm font-bold text-amber-200">
                    {player.score.toLocaleString()} {t.points}
                  </p>
                </div>
              ) : (
                <div className="mb-3 flex h-28 items-center justify-center">
                  <span className="text-4xl font-black text-white/30">?</span>
                </div>
              )}

              <div
                className={clsx(
                  "grid w-full place-items-start rounded-t-2xl pt-3 text-4xl font-black transition-all duration-700",
                  heights[i],
                  visible
                    ? i === 0
                      ? "bg-gradient-to-b from-amber-300 to-amber-500 text-amber-900"
                      : i === 1
                        ? "bg-gradient-to-b from-slate-200 to-slate-400 text-slate-700"
                        : "bg-gradient-to-b from-orange-300 to-orange-600 text-orange-950"
                    : "bg-white/10 text-white/30",
                )}
              >
                <span className="mx-auto">{visible ? i + 1 : "?"}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Clasificación completa después del podio */}
      {stage >= 4 ? (
        <div className="pop-in relative z-10 mt-8 w-full">
          <div className="glass rounded-3xl p-4 text-left sm:p-6">
            <h2 className="mb-5 text-center text-xl font-black text-fuchsia-200">{m.complete}</h2>

            <Leaderboard ranked={ranked} uid={uid} t={t} />
          </div>

          {!isHost && myRank >= 0 && (
            <p className="mt-5 text-lg font-bold text-amber-200">
              {t.yourRank}: #{myRank + 1} · {ranked[myRank].score.toLocaleString()} {t.points}
            </p>
          )}
        </div>
      ) : (
        <p className="relative z-10 mt-6 text-sm font-semibold text-indigo-200">{m.waiting}</p>
      )}

      {/* Exportaciones y cierre */}
      {stage >= 4 && (
        <div className="relative z-10 mt-8 flex flex-wrap justify-center gap-3">
          {isHost && (
            <button
              type="button"
              onClick={onExport}
              className="glass flex items-center gap-2 rounded-xl px-5 py-3 font-bold transition hover:bg-white/15"
            >
              <Download size={18} />
              Exportar CSV
            </button>
          )}

          {!isHost && (
            <button
              type="button"
              onClick={() => setShowReview((value) => !value)}
              aria-expanded={showReview}
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-bold text-emerald-950 transition hover:bg-emerald-400"
            >
              <BookOpen size={18} />

              {showReview
                ? lang === "en"
                  ? "Hide my review"
                  : lang === "nl"
                    ? "Mijn overzicht sluiten"
                    : "Ocultar mi repaso"
                : lang === "en"
                  ? "Review my answers"
                  : lang === "nl"
                    ? "Mijn antwoorden bekijken"
                    : "Revisar mis respuestas"}
            </button>
          )}

          <button
            type="button"
            onClick={onExportPdf}
            className="glass flex items-center gap-2 rounded-xl px-5 py-3 font-bold transition hover:bg-white/15"
          >
            <Download size={18} />
            {isHost ? "Descargar guía de estudio PDF" : "Descargar mi repaso PDF"}
          </button>

          <button
            type="button"
            onClick={onLeave}
            className="rounded-xl bg-white px-6 py-3 font-extrabold text-violet-900 transition hover:scale-105"
          >
            {t.leave}
          </button>
        </div>
      )}

      {/* Repaso interactivo del participante */}
      {stage >= 4 && showReview && !isHost && (
        <div className="relative z-10 mt-8 w-full">
          <ReviewAnswers room={room} uid={uid} lang={lang} />
        </div>
      )}
    </div>
  );
}
