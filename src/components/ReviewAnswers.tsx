import { useState } from "react";
import clsx from "clsx";
import {
  CheckCircle2,
  XCircle,
  CircleHelp,
  BookOpen,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { LETTERS } from "../lib/quiz";
import {
  getAnswers,
  showText,
  type RoomData,
} from "../lib/room";

type Filter = "all" | "correct" | "wrong";

type Props = {
  room: RoomData;
  uid: string;
  lang: string;
};

const translations = {
  es: {
    title: "Mi repaso personal",
    subtitle: "Descubre qué acertaste y qué puedes mejorar.",
    correct: "Correctas",
    wrong: "Incorrectas",
    unanswered: "Sin responder",
    accuracy: "Porcentaje de aciertos",
    all: "Todas",
    onlyCorrect: "Aciertos",
    onlyWrong: "Errores y sin responder",
    question: "Pregunta",
    yourAnswer: "Tu respuesta",
    rightAnswer: "Respuesta correcta",
    explanation: "Explicación",
    noAnswer: "No respondiste esta pregunta",
    noResults: "No hay preguntas en esta categoría.",
  },
  en: {
    title: "My personal review",
    subtitle: "See what you got right and what you can improve.",
    correct: "Correct",
    wrong: "Incorrect",
    unanswered: "Unanswered",
    accuracy: "Accuracy",
    all: "All",
    onlyCorrect: "Correct answers",
    onlyWrong: "Incorrect and unanswered",
    question: "Question",
    yourAnswer: "Your answer",
    rightAnswer: "Correct answer",
    explanation: "Explanation",
    noAnswer: "You did not answer this question",
    noResults: "No questions in this category.",
  },
  nl: {
    title: "Mijn persoonlijke overzicht",
    subtitle: "Bekijk wat je goed hebt en wat je kunt verbeteren.",
    correct: "Goed",
    wrong: "Fout",
    unanswered: "Niet beantwoord",
    accuracy: "Percentage goed",
    all: "Alle",
    onlyCorrect: "Goed beantwoord",
    onlyWrong: "Fout en niet beantwoord",
    question: "Vraag",
    yourAnswer: "Jouw antwoord",
    rightAnswer: "Juiste antwoord",
    explanation: "Uitleg",
    noAnswer: "Je hebt deze vraag niet beantwoord",
    noResults: "Geen vragen in deze categorie.",
  },
};

export default function ReviewAnswers({
  room,
  uid,
  lang,
}: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [expanded, setExpanded] = useState<number | null>(null);

  const language =
    lang === "en" || lang === "nl" ? lang : "es";

  const t = translations[language];

  const results = room.quiz.questions.map((question, index) => {
    const answer = getAnswers(room, index)[uid];

    const choice = answer?.choice ?? null;

    const status =
      !choice
        ? "unanswered"
        : choice === question.correct
          ? "correct"
          : "wrong";

    return {
      index,
      question,
      choice,
      status,
    };
  });

  const total = results.length;

  const correctCount = results.filter(
    (result) => result.status === "correct"
  ).length;

  const wrongCount = results.filter(
    (result) => result.status === "wrong"
  ).length;

  const unansweredCount = results.filter(
    (result) => result.status === "unanswered"
  ).length;

  const accuracy =
    total > 0
      ? Math.round((correctCount / total) * 100)
      : 0;

  const filteredResults = results.filter((result) => {
    if (filter === "correct") {
      return result.status === "correct";
    }

    if (filter === "wrong") {
      return result.status !== "correct";
    }

    return true;
  });

  return (
    <section className="w-full space-y-5 text-left">
      <div className="text-center">
        <BookOpen
          size={32}
          className="mx-auto text-fuchsia-300"
        />

        <h2 className="mt-3 text-2xl font-black text-white">
          {t.title}
        </h2>

        <p className="mt-2 text-sm text-indigo-200">
          {t.subtitle}
        </p>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="rounded-2xl bg-emerald-500/15 p-3 text-center">
          <CheckCircle2
            className="mx-auto text-emerald-300"
            size={22}
          />

          <p className="mt-2 text-2xl font-black">
            {correctCount}
          </p>

          <p className="text-xs text-emerald-200">
            {t.correct}
          </p>
        </div>

        <div className="rounded-2xl bg-rose-500/15 p-3 text-center">
          <XCircle
            className="mx-auto text-rose-300"
            size={22}
          />

          <p className="mt-2 text-2xl font-black">
            {wrongCount}
          </p>

          <p className="text-xs text-rose-200">
            {t.wrong}
          </p>
        </div>

        <div className="rounded-2xl bg-slate-400/15 p-3 text-center">
          <CircleHelp
            className="mx-auto text-slate-300"
            size={22}
          />

          <p className="mt-2 text-2xl font-black">
            {unansweredCount}
          </p>

          <p className="text-xs text-slate-200">
            {t.unanswered}
          </p>
        </div>
      </div>

      {/* Porcentaje */}
      <div className="glass rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-bold">
            {t.accuracy}
          </span>

          <span className="text-xl font-black text-amber-300">
            {accuracy}%
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all"
            style={{ width: `${accuracy}%` }}
          />
        </div>
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-3 gap-2">
        {([
          ["all", t.all],
          ["correct", t.onlyCorrect],
          ["wrong", t.onlyWrong],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setFilter(value);
              setExpanded(null);
            }}
            aria-pressed={filter === value}
            className={clsx(
              "rounded-xl px-2 py-3 text-xs font-bold transition sm:text-sm",
              filter === value
                ? "bg-violet-500 text-white"
                : "bg-white/10 text-indigo-200 hover:bg-white/15"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Preguntas */}
      <div className="space-y-3">
        {filteredResults.length === 0 && (
          <p className="py-6 text-center text-sm text-indigo-200">
            {t.noResults}
          </p>
        )}

        {filteredResults.map((result) => {
          const {
            index,
            question,
            choice,
            status,
          } = result;

          const isExpanded = expanded === index;

          const correct = status === "correct";
          const unanswered = status === "unanswered";

          const explanation = showText(
            question,
            "explanation",
            lang
          );

          return (
            <div
              key={index}
              className="glass overflow-hidden rounded-2xl"
            >
              <button
                type="button"
                onClick={() =>
                  setExpanded(isExpanded ? null : index)
                }
                aria-expanded={isExpanded}
                className="flex w-full items-center gap-3 p-4 text-left"
              >
                {correct ? (
                  <CheckCircle2
                    size={23}
                    className="shrink-0 text-emerald-300"
                  />
                ) : unanswered ? (
                  <CircleHelp
                    size={23}
                    className="shrink-0 text-slate-300"
                  />
                ) : (
                  <XCircle
                    size={23}
                    className="shrink-0 text-rose-300"
                  />
                )}

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase text-indigo-300">
                    {t.question} {index + 1}
                  </p>

                  <p className="mt-1 break-words font-semibold text-white">
                    {showText(question, "q", lang)}
                  </p>
                </div>

                {isExpanded ? (
                  <ChevronUp size={20} />
                ) : (
                  <ChevronDown size={20} />
                )}
              </button>

              {isExpanded && (
                <div className="space-y-4 border-t border-white/10 p-4">
                  <div>
                    <p className="text-xs font-bold uppercase text-indigo-300">
                      {t.yourAnswer}
                    </p>

                    <p
                      className={clsx(
                        "mt-2 rounded-xl p-3 font-semibold",
                        correct
                          ? "bg-emerald-500/20 text-emerald-100"
                          : "bg-rose-500/20 text-rose-100"
                      )}
                    >
                      {choice && LETTERS.some((letter) => letter === choice)
                        ? `${choice}. ${showText(
                            question,
                            choice as (typeof LETTERS)[number],
                            lang
                          )}`
                        : t.noAnswer}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase text-indigo-300">
                      {t.rightAnswer}
                    </p>

                    <p className="mt-2 rounded-xl bg-emerald-500/20 p-3 font-semibold text-emerald-100">
                      {question.correct}.{" "}
                      {showText(
                        question,
                        question.correct,
                        lang
                      )}
                    </p>
                  </div>

                  {explanation && (
                    <div>
                      <p className="text-xs font-bold uppercase text-indigo-300">
                        {t.explanation}
                      </p>

                      <p className="mt-2 text-sm leading-relaxed text-indigo-100">
                        {explanation}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}