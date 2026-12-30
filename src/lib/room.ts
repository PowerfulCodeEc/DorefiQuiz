import type { QuizData, Question } from "./quiz";

export interface Meta {
  phase: "lobby" | "question" | "reveal" | "finished";
  index: number;
  mode: "individual" | "clasico";
  advance: "manual" | "auto";
  scoring: "speed" | "flat";
  startedAt: number;
}
export interface Player {
  name: string;
  score?: number;
}
export interface Answer {
  choice: string;
  elapsed: number;
}
export interface RoomData {
  host: string;
  quiz: QuizData;
  meta: Meta;
  players?: Record<string, Player>;
  answers?: Record<string, Record<string, Answer>> | Record<string, Answer>[];
}

export function getAnswers(room: RoomData, index: number): Record<string, Answer> {
  const a = room.answers as Record<string, Record<string, Answer>> | undefined;
  return a?.[index] ?? {};
}

export function points(meta: Meta, q: Question, a: Answer): number {
  if (a.choice !== q.correct) return 0;
  if (meta.scoring === "flat") return 1000;
  return Math.round(500 + 500 * Math.max(0, 1 - a.elapsed / (q.time * 1000)));
}

/** Texto de una pregunta según el idioma de pantalla elegido */
export function showText(q: Question, key: "q" | "A" | "B" | "C" | "D" | "explanation", mode: string): string {
  const look = (c: string) => q.t?.[c]?.[key] || "";
  if (mode === "both") {
    const a = look("ES");
    const b = look("EN");
    return a && b && a !== b ? a + " / " + b : a || b || "";
  }
  return look(mode.toUpperCase()) || look("EN") || look("ES") || "";
}

export function sortedPlayers(room: RoomData) {
  return Object.entries(room.players || {})
    .map(([id, p]) => ({ id, name: p.name, score: p.score || 0 }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

/**
 * Clasificación individual de una pregunta.
 *
 * No utiliza las puntuaciones acumuladas.
 * Calcula los puntos obtenidos únicamente
 * en la pregunta indicada.
 */
export function questionRanking(
  room: RoomData,
  index: number
) {
  const question = room.quiz.questions[index];

  if (!question) return [];

  const answers = getAnswers(room, index);

  return Object.entries(room.players || {})
    .map(([id, player]) => {
      const answer = answers[id];

      return {
        id,
        name: player.name,
        score: answer
          ? points(room.meta, question, answer)
          : 0,
      };
    })
    .filter((player) => player.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.name.localeCompare(b.name)
    );
}

export interface Session {
  code: string;
  host: boolean;
  name: string;
  /** idioma de pantalla inicial: both | es | en | nl ... */
  lang: string;
}
