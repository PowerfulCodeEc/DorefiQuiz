import { jsPDF } from "jspdf";
import type { RoomData } from "./room";
import { getAnswers, showText } from "./room";
import { LETTERS, type Letter } from "./quiz";

type ReportOptions = {
  room: RoomData;
  code: string;
  lang: string;
  uid?: string;
  participantName?: string;
};

const W = 210;
const H = 297;
const M = 17;
const CW = W - M * 2;
const BOTTOM = 278;

const C = {
  purple: [91, 33, 182] as const,
  dark: [30, 20, 65] as const,
  gray: [100, 110, 130] as const,
  light: [246, 244, 252] as const,
  green: [22, 125, 83] as const,
  greenBg: [232, 247, 239] as const,
  red: [185, 45, 65] as const,
  redBg: [255, 239, 241] as const,
  amber: [145, 100, 20] as const,
  amberBg: [255, 248, 225] as const,
  border: [225, 225, 235] as const,
};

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
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const questions = room.quiz.questions;
  const player = uid ? room.players?.[uid] : undefined;

  const name =
    participantName ||
    player?.name ||
    "Participante";

  const results = questions.map((q, index) => {
    const answer = uid
      ? getAnswers(room, index)[uid]
      : undefined;

    const selected = LETTERS.includes(
      answer?.choice as Letter
    )
      ? (answer!.choice as Letter)
      : null;

    const status = !selected
      ? "Sin responder"
      : selected === q.correct
        ? "Correcta"
        : "Incorrecta";

    return {
      q,
      index,
      selected,
      status,
    };
  });

  const correct = results.filter(
    (r) => r.status === "Correcta"
  ).length;

  const wrong = results.filter(
    (r) => r.status === "Incorrecta"
  ).length;

  const unanswered = results.filter(
    (r) => r.status === "Sin responder"
  ).length;

  const toReview = results.filter(
    (r) => r.status !== "Correcta"
  );

  let y = 0;

  // ---------- UTILIDADES ----------

  function color(
    rgb: readonly [number, number, number]
  ) {
    pdf.setTextColor(rgb[0], rgb[1], rgb[2]);
  }

  function fill(
    rgb: readonly [number, number, number]
  ) {
    pdf.setFillColor(rgb[0], rgb[1], rgb[2]);
  }

  function font(size = 10, bold = false) {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);
  }

  function header() {
    fill(C.purple);
    pdf.rect(0, 0, W, 28, "F");

    pdf.setTextColor(255, 255, 255);
    font(19, true);
    pdf.text("DorefiQuiz", M, 18);

    font(8);
    pdf.text(
      "Una forma divertida de aprender juntos",
      W - M,
      17,
      { align: "right" }
    );

    y = 39;
  }

  function newPage() {
    pdf.addPage();
    header();
  }

  function ensure(height: number) {
    if (y + height > BOTTOM) {
      newPage();
    }
  }

  function text(
    value: string,
    options: {
      size?: number;
      bold?: boolean;
      width?: number;
      textColor?: readonly [number, number, number];
      indent?: number;
      gap?: number;
    } = {}
  ) {
    const size = options.size ?? 10;
    const width = options.width ?? CW;
    const indent = options.indent ?? 0;
    const gap = options.gap ?? 3;

    font(size, options.bold ?? false);
    color(options.textColor ?? C.dark);

    const lines = pdf.splitTextToSize(
      value || " ",
      width
    ) as string[];

    const lineHeight = size * 0.43 + 1;

    for (const line of lines) {
      ensure(lineHeight + 2);

      pdf.text(line, M + indent, y);
      y += lineHeight;
    }

    y += gap;
  }

  function sectionTitle(title: string) {
    ensure(18);

    fill(C.light);
    pdf.roundedRect(
      M,
      y - 5,
      CW,
      13,
      3,
      3,
      "F"
    );

    font(12, true);
    color(C.purple);

    pdf.text(title, M + 5, y + 3);

    y += 17;
  }

  function info(label: string, value: string) {
    text(`${label}: ${value}`, {
      size: 10,
      gap: 2,
    });
  }

  function metric(
    label: string,
    value: string | number,
    x: number,
    width: number,
    background: readonly [number, number, number],
    foreground: readonly [number, number, number]
  ) {
    fill(background);
    pdf.roundedRect(
      x,
      y,
      width,
      23,
      3,
      3,
      "F"
    );

    color(foreground);
    font(17, true);

    pdf.text(String(value), x + width / 2, y + 10, {
      align: "center",
    });

    font(8, true);

    pdf.text(label, x + width / 2, y + 17, {
      align: "center",
    });
  }

  function badge(status: string) {
    const background =
      status === "Correcta"
        ? C.greenBg
        : status === "Incorrecta"
          ? C.redBg
          : C.amberBg;

    const foreground =
      status === "Correcta"
        ? C.green
        : status === "Incorrecta"
          ? C.red
          : C.amber;

    ensure(12);

    fill(background);

    pdf.roundedRect(
      M,
      y - 4,
      42,
      10,
      2,
      2,
      "F"
    );

    font(9, true);
    color(foreground);

    pdf.text(status, M + 4, y + 2.5);

    y += 13;
  }

  // ---------- PORTADA / RESUMEN ----------

  header();

  text(
    individual
      ? "Mi reporte de aprendizaje"
      : "Guía de estudio",
    {
      size: 19,
      bold: true,
      textColor: C.dark,
      gap: 7,
    }
  );

  info("Cuestionario", room.quiz.title);
  info("Código de sala", code);

  info(
    "Fecha",
    new Date().toLocaleDateString("es-ES")
  );

  if (individual) {
    info("Participante", name);
    info(
      "Puntuación",
      (player?.score ?? 0).toLocaleString("es-ES")
    );
  }

  y += 8;

  if (individual) {
    sectionTitle("Resumen de resultados");

    const gap = 3;
    const width = (CW - gap * 2) / 3;

    metric(
      "Aciertos",
      correct,
      M,
      width,
      C.greenBg,
      C.green
    );

    metric(
      "Errores",
      wrong,
      M + width + gap,
      width,
      C.redBg,
      C.red
    );

    metric(
      "Sin responder",
      unanswered,
      M + (width + gap) * 2,
      width,
      C.amberBg,
      C.amber
    );

    y += 32;

    const percentage = questions.length
      ? Math.round(
          (correct / questions.length) * 100
        )
      : 0;

    text(
      `Has respondido correctamente ${correct} de ${questions.length} preguntas (${percentage} %).`,
      {
        size: 10,
        gap: 8,
      }
    );

    sectionTitle("Preguntas para repasar");

    if (toReview.length === 0) {
      text(
        "¡Excelente trabajo! Has respondido correctamente todas las preguntas.",
        {
          textColor: C.green,
          gap: 8,
        }
      );
    } else {
      text(
        `Te recomendamos repasar estas ${toReview.length} preguntas:`,
        {
          gap: 4,
        }
      );

      text(
        toReview
          .map((r) => String(r.index + 1))
          .join(", "),
        {
          bold: true,
          textColor: C.purple,
          gap: 8,
        }
      );
    }
  } else {
    sectionTitle("Contenido del cuestionario");

    text(
      `Esta guía contiene ${questions.length} preguntas con sus respuestas correctas.`,
      {
        gap: 8,
      }
    );
  }

  // ---------- DETALLE DE PREGUNTAS ----------

  sectionTitle(
    individual
      ? "Detalle de tus respuestas"
      : "Preguntas y respuestas"
  );

  results.forEach((result) => {
    const { q, index, selected, status } = result;

    ensure(35);

    // Separador
    pdf.setDrawColor(...C.border);

    pdf.line(
      M,
      y,
      W - M,
      y
    );

    y += 9;

    text(
      `PREGUNTA ${index + 1}`,
      {
        size: 9,
        bold: true,
        textColor: C.purple,
        gap: 3,
      }
    );

    text(
      showText(q, "q", lang),
      {
        size: 12,
        bold: true,
        gap: 7,
      }
    );

    if (individual) {
      badge(status);

      if (selected) {
        text(
          `Tu respuesta: ${selected}. ${showText(q, selected, lang)}`,
          {
            size: 10,
            textColor:
              status === "Correcta"
                ? C.green
                : C.red,
            gap: 5,
          }
        );
      } else {
        text(
          "Tu respuesta: Sin responder",
          {
            textColor: C.gray,
            gap: 5,
          }
        );
      }
    } else {
      for (const option of LETTERS) {
        const isCorrect = option === q.correct;

        text(
          `${option}. ${showText(q, option, lang)}`,
          {
            size: 10,
            bold: isCorrect,
            textColor: isCorrect
              ? C.green
              : C.dark,
            gap: 3,
          }
        );
      }

      y += 3;
    }

    text(
      `Respuesta correcta: ${q.correct}. ${showText(q, q.correct, lang)}`,
      {
        size: 10,
        bold: true,
        textColor: C.green,
        gap: 5,
      }
    );

    const explanation = showText(
      q,
      "explanation",
      lang
    );

    if (explanation.trim()) {
      text(
        `Explicación: ${explanation}`,
        {
          size: 9,
          textColor: C.gray,
          gap: 5,
        }
      );
    }

    y += 7;
  });

  // ---------- PIE DE PÁGINA ----------

  const pages = pdf.getNumberOfPages();

  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page);

    pdf.setDrawColor(...C.border);

    pdf.line(
      M,
      285,
      W - M,
      285
    );

    font(8);
    color(C.gray);

    pdf.text(
      "DorefiQuiz · Una forma divertida de aprender juntos",
      M,
      290
    );

    pdf.text(
      `Página ${page} de ${pages}`,
      W - M,
      290,
      { align: "right" }
    );
  }

  // ---------- DESCARGA ----------

  const fileName = individual
    ? `DorefiQuiz-Repaso-${safeName(name)}-${code}.pdf`
    : `DorefiQuiz-Guia-${safeName(room.quiz.title)}-${code}.pdf`;

  pdf.save(fileName);
}