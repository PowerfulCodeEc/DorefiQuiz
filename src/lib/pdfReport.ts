import { jsPDF } from "jspdf";
import type { RoomData } from "./room";
import { getAnswers, showText } from "./room";
import type { Letter } from "./quiz";

type ReportOptions = {
  room: RoomData;
  code: string;
  lang: string;
  uid?: string;
  participantName?: string;
};

const PAGE_WIDTH = 210;
const MARGIN = 18;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

function safeName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .slice(0, 50);
}

export function downloadPdfReport({
  room,
  code,
  lang,
  uid,
  participantName,
}: ReportOptions) {
  const individual = Boolean(uid);
  const pdf = new jsPDF();

  let y = 20;

  function newPageIfNeeded(height = 12) {
    if (y + height > 280) {
      pdf.addPage();
      y = 20;
    }
  }

  function line(text: string, size = 11, bold = false) {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);

    const lines = pdf.splitTextToSize(
      text,
      CONTENT_WIDTH
    ) as string[];

    newPageIfNeeded(lines.length * size * 0.48 + 5);

    pdf.text(lines, MARGIN, y);
    y += lines.length * size * 0.48 + 5;
  }

  pdf.setTextColor(75, 35, 150);
  line("DorefiQuiz", 22, true);

  pdf.setTextColor(40, 40, 40);
  line(
    individual
      ? "Mi reporte de aprendizaje"
      : "Guía de estudio",
    16,
    true
  );

  line(`Cuestionario: ${room.quiz.title}`);
  line(`Código de sala: ${code}`);
  line(`Fecha: ${new Date().toLocaleDateString("es-ES")}`);

  if (individual && uid) {
    const player = room.players?.[uid];

    line(`Participante: ${participantName || player?.name || "Participante"}`);
    line(`Puntuación: ${player?.score || 0}`);

    let correct = 0;
    let wrong = 0;
    let unanswered = 0;

    room.quiz.questions.forEach((q, index) => {
      const answer = getAnswers(room, index)[uid];

      if (!answer) unanswered++;
      else if (answer.choice === q.correct) correct++;
      else wrong++;
    });

    line(`Aciertos: ${correct}`);
    line(`Errores: ${wrong}`);
    line(`Sin responder: ${unanswered}`);
  }

  y += 5;

  room.quiz.questions.forEach((q, index) => {
    newPageIfNeeded(35);

    pdf.setDrawColor(220, 220, 230);
    pdf.line(MARGIN, y, PAGE_WIDTH - MARGIN, y);
    y += 8;

    line(
      `Pregunta ${index + 1}: ${showText(q, "q", lang)}`,
      12,
      true
    );

    const answer =
      individual && uid
        ? getAnswers(room, index)[uid]
        : undefined;

    if (individual) {
      const selected = answer?.choice as Letter | undefined;

      line(
        selected
          ? `Tu respuesta: ${selected}. ${showText(q, selected, lang)}`
          : "Tu respuesta: Sin responder"
      );

      line(
        `Resultado: ${
          !selected
            ? "Sin responder"
            : selected === q.correct
              ? "Correcta"
              : "Incorrecta"
        }`
      );
    } else {
      for (const option of ["A", "B", "C", "D"] as const) {
        line(`${option}. ${showText(q, option, lang)}`);
      }
    }

    line(
      `Respuesta correcta: ${q.correct}. ${showText(q, q.correct, lang)}`,
      11,
      true
    );

    const explanation = showText(q, "explanation", lang);

    if (explanation.trim()) {
      line(`Explicación: ${explanation}`);
    }

    y += 5;
  });

  const fileName = individual
    ? `DorefiQuiz-Repaso-${safeName(participantName || "participante")}-${code}.pdf`
    : `DorefiQuiz-Guia-${safeName(room.quiz.title)}-${code}.pdf`;

  pdf.save(fileName);
}