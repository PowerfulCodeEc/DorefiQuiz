import clsx from "clsx";
import { Check, ChevronDown, Copy, Trash2, ArrowUp, ArrowDown, Clock } from "lucide-react";

import { LETTERS, TIMES, langStatus, type Letter, type Question } from "../lib/quiz";

import type { UILang } from "../lib/i18n";
import { Btn, inputCls } from "./ui";

export const SHAPES: Record<Letter, string> = {
  A: "▲",
  B: "◆",
  C: "●",
  D: "■",
};

export const COLORS: Record<Letter, string> = {
  A: "bg-[#e21b3c]",
  B: "bg-[#1368ce]",
  C: "bg-[#d89e00]",
  D: "bg-[#26890c]",
};

// Traducciones de la interfaz del editor.
const editorTranslations = {
  es: {
    untitled: "Pregunta sin título",
    incomplete: "incompleta",
    question: "Pregunta",
    questionPlaceholder: "Escribe aquí la pregunta…",
    answers: "Respuestas",
    correctHint: "marca con ✓ la correcta",
    answer: "Respuesta",
    markCorrect: "Marcar como correcta la respuesta",
    explanation: "Explicación",
    explanationHint: "opcional, se muestra al revelar",
    explanationPlaceholder: "Ej. Quito es la capital desde 1830…",
    time: "Tiempo",
    moveUp: "Subir pregunta",
    moveDown: "Bajar pregunta",
    duplicate: "Duplicar",
    delete: "Eliminar",
  },

  en: {
    untitled: "Untitled question",
    incomplete: "incomplete",
    question: "Question",
    questionPlaceholder: "Write your question here…",
    answers: "Answers",
    correctHint: "select the correct answer with ✓",
    answer: "Answer",
    markCorrect: "Mark as correct answer",
    explanation: "Explanation",
    explanationHint: "optional, shown when revealing the answer",
    explanationPlaceholder: "E.g. Quito has been the capital since 1830…",
    time: "Time",
    moveUp: "Move question up",
    moveDown: "Move question down",
    duplicate: "Duplicate",
    delete: "Delete",
  },

  nl: {
    untitled: "Vraag zonder titel",
    incomplete: "onvolledig",
    question: "Vraag",
    questionPlaceholder: "Schrijf hier je vraag…",
    answers: "Antwoorden",
    correctHint: "selecteer het juiste antwoord met ✓",
    answer: "Antwoord",
    markCorrect: "Markeer als juist antwoord",
    explanation: "Uitleg",
    explanationHint: "optioneel, zichtbaar bij het tonen van het antwoord",
    explanationPlaceholder: "Bijv. Quito is sinds 1830 de hoofdstad…",
    time: "Tijd",
    moveUp: "Vraag omhoog verplaatsen",
    moveDown: "Vraag omlaag verplaatsen",
    duplicate: "Dupliceren",
    delete: "Verwijderen",
  },
};

interface Props {
  q: Question;
  index: number;
  total: number;

  // Idioma del contenido de las preguntas.
  lang: string;

  // Idioma de la interfaz.
  uiLang: UILang;

  codes: string[];
  open: boolean;
  onToggle: () => void;
  onChange: (q: Question) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMove: (dir: -1 | 1) => void;
}

export default function QuestionEditor({
  q,
  index,
  total,
  lang,
  uiLang,
  codes,
  open,
  onToggle,
  onChange,
  onDelete,
  onDuplicate,
  onMove,
}: Props) {
  const et = editorTranslations[uiLang];

  const tr = q.t[lang] || {
    q: "",
    A: "",
    B: "",
    C: "",
    D: "",
    explanation: "",
  };

  const setTr = (patch: Partial<typeof tr>) =>
    onChange({
      ...q,
      t: {
        ...q.t,
        [lang]: {
          ...tr,
          ...patch,
        },
      },
    });

  const questionText = (q.t[lang]?.q || q.t.ES?.q || "").trim();

  const preview = questionText || et.untitled;

  const missingES = langStatus(q, "ES") !== "complete";

  return (
    <article
      className={clsx(
        "overflow-hidden rounded-2xl border transition",
        open
          ? "border-violet-300 bg-white shadow-lg shadow-violet-500/10"
          : "border-slate-200 bg-white hover:border-slate-300",
      )}
    >
      {/* Encabezado de la pregunta */}
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
        aria-expanded={open}
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-100 text-sm font-extrabold text-violet-700">
          {index + 1}
        </span>

        <span className="min-w-0 flex-1">
          <span
            className={clsx(
              "block truncate text-[15px] font-semibold",
              !questionText ? "text-slate-400" : "text-slate-800",
            )}
          >
            {preview}
          </span>

          <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
            {codes.map((c) => {
              const status = langStatus(q, c);

              return (
                <span
                  key={c}
                  className={clsx(
                    "rounded-md px-1.5 py-0.5 font-bold",
                    status === "complete" && "bg-emerald-100 text-emerald-700",
                    status === "partial" && "bg-amber-100 text-amber-700",
                    status === "empty" && "bg-slate-100 text-slate-400",
                  )}
                >
                  {c}
                </span>
              );
            })}

            <span className="flex items-center gap-1 text-slate-500">
              <Clock size={12} />
              {q.time}s
            </span>

            {missingES && <span className="font-semibold text-rose-500">· {et.incomplete}</span>}
          </span>
        </span>

        <ChevronDown
          size={20}
          className={clsx("shrink-0 text-slate-400 transition", open && "rotate-180")}
        />
      </button>

      {/* Editor de la pregunta */}
      {open && (
        <div className="space-y-4 border-t border-slate-100 bg-slate-50/60 px-4 py-5">
          {/* Enunciado */}
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold text-slate-700">
              {et.question} ({lang})
            </label>

            <textarea
              rows={2}
              maxLength={500}
              value={tr.q}
              onChange={(e) =>
                setTr({
                  q: e.target.value.replace(/\n/g, " "),
                })
              }
              placeholder={et.questionPlaceholder}
              className={clsx(inputCls, "resize-y text-base")}
            />
          </div>

          {/* Respuestas */}
          <div>
            <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">
              {et.answers} ({lang}){" "}
              <span className="font-normal text-slate-500">· {et.correctHint}</span>
            </span>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {LETTERS.map((k) => (
                <div
                  key={k}
                  className="flex items-stretch overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-500/15"
                >
                  <span
                    className={clsx(
                      "grid w-11 shrink-0 place-items-center text-lg font-bold text-white",
                      COLORS[k],
                    )}
                    title={`${et.answer} ${k}`}
                  >
                    {SHAPES[k]}
                  </span>

                  <input
                    value={tr[k]}
                    maxLength={200}
                    onChange={(e) =>
                      setTr({
                        [k]: e.target.value,
                      } as Partial<typeof tr>)
                    }
                    placeholder={`${et.answer} ${k}`}
                    className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[15px] outline-none placeholder:text-slate-400"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...q,
                        correct: k,
                      })
                    }
                    aria-label={`${et.markCorrect} ${k}`}
                    aria-pressed={q.correct === k}
                    className={clsx(
                      "grid w-11 shrink-0 place-items-center border-l border-slate-200 transition",
                      q.correct === k
                        ? "bg-emerald-500 text-white"
                        : "text-slate-300 hover:bg-emerald-50 hover:text-emerald-500",
                    )}
                  >
                    <Check size={20} strokeWidth={3} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Explicación */}
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold text-slate-700">
              {et.explanation} ({lang}){" "}
              <span className="font-normal text-slate-500">· {et.explanationHint}</span>
            </label>

            <input
              value={tr.explanation}
              maxLength={300}
              onChange={(e) =>
                setTr({
                  explanation: e.target.value.replace(/\n/g, " "),
                })
              }
              className={inputCls}
              placeholder={et.explanationPlaceholder}
            />
          </div>

          {/* Tiempo y acciones */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-slate-500" />

              <span className="text-[13px] font-semibold text-slate-700">{et.time}</span>

              <div className="flex gap-1">
                {TIMES.map((tm) => (
                  <button
                    key={tm}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...q,
                        time: tm,
                      })
                    }
                    className={clsx(
                      "rounded-lg px-2.5 py-1.5 text-xs font-bold transition",
                      q.time === tm
                        ? "bg-violet-600 text-white"
                        : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100",
                    )}
                  >
                    {tm}s
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-1.5">
              <Btn
                variant="secondary"
                size="sm"
                onClick={() => onMove(-1)}
                disabled={index === 0}
                aria-label={et.moveUp}
              >
                <ArrowUp size={15} />
              </Btn>

              <Btn
                variant="secondary"
                size="sm"
                onClick={() => onMove(1)}
                disabled={index === total - 1}
                aria-label={et.moveDown}
              >
                <ArrowDown size={15} />
              </Btn>

              <Btn variant="secondary" size="sm" onClick={onDuplicate}>
                <Copy size={15} />
                {et.duplicate}
              </Btn>

              <Btn variant="danger" size="sm" onClick={onDelete}>
                <Trash2 size={15} />
                {et.delete}
              </Btn>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
