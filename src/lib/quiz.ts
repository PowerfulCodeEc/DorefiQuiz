import type { UILang } from "./i18n";
export const LETTERS = ["A", "B", "C", "D"] as const;
export type Letter = (typeof LETTERS)[number];
export const TIMES = [10, 15, 20, 30, 60];

export const LANG_NAMES: Record<string, string> = {
  ES: "Español",
  EN: "English",
  NL: "Nederlands",
  PT: "Português",
  FR: "Français",
  DE: "Deutsch",
  IT: "Italiano",
};

export interface Translation {
  q: string;
  A: string;
  B: string;
  C: string;
  D: string;
  explanation: string;
}

export interface Question {
  t: Record<string, Translation>;
  correct: Letter;
  time: number;
}

export interface QuizDraft {
  title: string;
  description: string;
  time: number;
  order: "ORIGINAL" | "ALEATORIO";
  extraLangs: string;
  questions: Question[];
}

export interface QuizData {
  title: string;
  description: string;
  time: number;
  order: string;
  codes: string[];
  questions: Question[];
}

export const emptyTranslation = (): Translation => ({ q: "", A: "", B: "", C: "", D: "", explanation: "" });

export const emptyDraft = (): QuizDraft => ({
  title: "",
  description: "",
  time: 30,
  order: "ORIGINAL",
  extraLangs: "",
  questions: [],
});

export function parseLangs(extra: string): string[] {
  const raw = extra
    .toUpperCase()
    .split(/[,\s]+/)
    .map((x) => x.trim())
    .filter(Boolean);
  const valid = raw.filter((x) => /^[A-Z]{2}$/.test(x));
  return ["ES", "EN", ...new Set(valid.filter((x) => x !== "ES" && x !== "EN"))];
}

const validationTranslations = {
  es: {
    invalidLanguages:
      "Usa códigos de dos letras, por ejemplo NL, PT, FR.",
    titleRequired: "Escribe un título para el cuestionario.",
    titleTooLong: "El título no puede superar 100 caracteres.",
    questionsRequired: "Añade al menos una pregunta.",
    tooManyQuestions: "Máximo 100 preguntas.",
    missingQuestion: (n: number, code: string) =>
      `Pregunta ${n}: falta el enunciado en ${code}.`,
    missingAnswers: (n: number, code: string) =>
      `Pregunta ${n}: faltan respuestas en ${code}.`,
    invalidLine: (n: number, code: string) =>
      `Pregunta ${n} (${code}): una sola línea por campo y sin "---".`,
    textTooLong: (n: number, code: string) =>
      `Pregunta ${n} (${code}): texto demasiado largo.`,
  },

  en: {
    invalidLanguages:
      "Use two-letter language codes, such as NL, PT, FR.",
    titleRequired: "Enter a title for the quiz.",
    titleTooLong: "The title cannot exceed 100 characters.",
    questionsRequired: "Add at least one question.",
    tooManyQuestions: "Maximum 100 questions.",
    missingQuestion: (n: number, code: string) =>
      `Question ${n}: the question text is missing in ${code}.`,
    missingAnswers: (n: number, code: string) =>
      `Question ${n}: some answers are missing in ${code}.`,
    invalidLine: (n: number, code: string) =>
      `Question ${n} (${code}): use one line per field and do not use "---".`,
    textTooLong: (n: number, code: string) =>
      `Question ${n} (${code}): text is too long.`,
  },

  nl: {
    invalidLanguages:
      "Gebruik taalcodes van twee letters, zoals NL, PT, FR.",
    titleRequired: "Voer een titel voor de quiz in.",
    titleTooLong: "De titel mag maximaal 100 tekens bevatten.",
    questionsRequired: "Voeg minstens één vraag toe.",
    tooManyQuestions: "Maximaal 100 vragen.",
    missingQuestion: (n: number, code: string) =>
      `Vraag ${n}: de vraagtekst ontbreekt in ${code}.`,
    missingAnswers: (n: number, code: string) =>
      `Vraag ${n}: er ontbreken antwoorden in ${code}.`,
    invalidLine: (n: number, code: string) =>
      `Vraag ${n} (${code}): gebruik één regel per veld en niet "---".`,
    textTooLong: (n: number, code: string) =>
      `Vraag ${n} (${code}): de tekst is te lang.`,
  },
};

export function langsError(
  extra: string,
  lang: UILang = "es",
): string | null {
  const raw = extra
    .toUpperCase()
    .split(/[,\s]+/)
    .map((x) => x.trim())
    .filter(Boolean);

  const invalid = raw.some(
    (x) => !/^[A-Z]{2}$/.test(x),
  );

  return invalid
    ? validationTranslations[lang].invalidLanguages
    : null;
}

export function blankQuestion(codes: string[], time: number): Question {
  const t: Record<string, Translation> = {};
  for (const c of codes) t[c] = emptyTranslation();
  return { t, correct: "A", time };
}

export const EXAMPLE_TXT = `DOREFIQUIZ: 3.0
TITULO: Capacitación bilingüe
DESCRIPCION: Ejemplo de DorefiQuiz
IDIOMAS: ES, EN
TIEMPO_DEFAULT: 30
ORDEN: ORIGINAL

---

PREGUNTA_ES: ¿Cuál es la capital de Ecuador?
PREGUNTA_EN: What is the capital of Ecuador?
A_ES: Quito
A_EN: Quito
B_ES: Guayaquil
B_EN: Guayaquil
C_ES: Cuenca
C_EN: Cuenca
D_ES: Loja
D_EN: Loja
CORRECTA: A
TIEMPO: 20
EXPLICACION_ES: Quito es la capital de Ecuador.
EXPLICACION_EN: Quito is the capital of Ecuador.

---

PREGUNTA_ES: ¿Cuánto es cinco más cinco?
PREGUNTA_EN: What is five plus five?
A_ES: Ocho
A_EN: Eight
B_ES: Nueve
B_EN: Nine
C_ES: Diez
C_EN: Ten
D_ES: Once
D_EN: Eleven
CORRECTA: C
EXPLICACION_ES: Cinco más cinco es diez.
EXPLICACION_EN: Five plus five equals ten.

---

PREGUNTA_ES: ¿Qué planeta es conocido como el planeta rojo?
PREGUNTA_EN: Which planet is known as the red planet?
A_ES: Venus
A_EN: Venus
B_ES: Marte
B_EN: Mars
C_ES: Júpiter
C_EN: Jupiter
D_ES: Saturno
D_EN: Saturn
CORRECTA: B
TIEMPO: 15
EXPLICACION_ES: Marte se ve rojizo por el óxido de hierro en su superficie.
EXPLICACION_EN: Mars looks red because of iron oxide on its surface.`;

/** Lee un archivo TXT TeamQuiz 1.0 / 2.0 / 3.0 */
export function parseTxt(text: string): QuizDraft {
  const sections = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split(/^---\s*$/m);

  function fields(part: string) {
    const o: Record<string, string> = {};
    for (const line of part.split("\n")) {
      if (!line.trim()) continue;
      const m = line.match(/^([A-Za-z_]+):\s*(.*)$/);
      if (!m) throw new Error("Línea TXT inválida: " + line);
      const k = m[1].toUpperCase();
      if (Object.prototype.hasOwnProperty.call(o, k)) throw new Error("Campo duplicado: " + k);
      o[k] = m[2].trim();
    }
    return o;
  }

  const meta = fields(sections.shift() || "");
  const v = meta.DOREFIQUIZ || meta.TEAMQUIZ;
  if (!["1.0", "2.0", "3.0"].includes(v))
  throw new Error("Formato TXT no compatible. Utiliza DorefiQuiz 3.0.");
  if (!meta.TITULO || meta.TITULO.length > 100) throw new Error("TITULO es obligatorio (máx. 100 caracteres)");
  const codes =
    v === "3.0" ? (meta.IDIOMAS || "ES, EN").split(",").map((x) => x.trim().toUpperCase()) : ["ES", "EN"];
  if (codes.some((x) => !/^[A-Z]{2}$/.test(x))) throw new Error("IDIOMAS inválidos");
  const all = [...new Set(["ES", "EN", ...codes])];
  const defTime = Number(meta.TIEMPO_DEFAULT || (v === "1.0" ? 20 : 30));

  const questions: Question[] = sections
    .filter((x) => x.trim())
    .map((part) => {
      const f = fields(part);
      const t: Record<string, Translation> = {};
      for (const code of all) {
        const s = v === "1.0" ? "" : "_" + code;
        const tr = emptyTranslation();
        tr.q = f["PREGUNTA" + s] || "";
        tr.explanation = f["EXPLICACION" + s] || "";
        for (const k of LETTERS) tr[k] = f[k + s] || "";
        t[code] = tr;
      }
      const correct = (f.CORRECTA || "A").toUpperCase() as Letter;
      return { t, correct: LETTERS.includes(correct) ? correct : "A", time: Number(f.TIEMPO || defTime) };
    });
  if (!questions.length) throw new Error("No hay preguntas en el archivo");

  return {
    title: meta.TITULO,
    description: meta.DESCRIPCION || "",
    time: TIMES.includes(defTime) ? defTime : 30,
    order: meta.ORDEN === "ALEATORIO" ? "ALEATORIO" : "ORIGINAL",
    extraLangs: all.filter((x) => x !== "ES" && x !== "EN").join(", "),
    questions,
  };
}

/** Exporta a TXT TeamQuiz 3.0 */
export function toTxt(d: QuizDraft): string {
  const codes = parseLangs(d.extraLangs);
  const h = `DOREFIQUIZ: 3.0\nTITULO: ${d.title}\nDESCRIPCION: ${d.description}\nIDIOMAS: ${codes.join(", ")}\nTIEMPO_DEFAULT: ${d.time}\nORDEN: ${d.order}`;
  const body = d.questions.map((q) => {
    let t = "";
    for (const code of codes) {
      const v = q.t[code] || emptyTranslation();
      t += `PREGUNTA_${code}: ${v.q}\n`;
      for (const k of LETTERS) t += `${k}_${code}: ${v[k]}\n`;
      if (v.explanation) t += `EXPLICACION_${code}: ${v.explanation}\n`;
    }
    return t + `CORRECTA: ${q.correct}\nTIEMPO: ${q.time}`;
  });
  return [h, ...body].join("\n\n---\n\n") + "\n";
}

export interface Validation {
  ok: boolean;
  errors: string[];
  data?: QuizData;
}

/** Estado de completitud de una pregunta en un idioma */
export function langStatus(q: Question, code: string): "complete" | "partial" | "empty" {
  const t = q.t[code];
  if (!t) return "empty";
  const vals = [t.q, t.A, t.B, t.C, t.D];
  const filled = vals.filter((v) => v.trim()).length;
  if (filled === 0) return "empty";
  return filled === 5 ? "complete" : "partial";
}

export function validateDraft(
  d: QuizDraft,
  lang: UILang = "es",
): Validation {
  const vt = validationTranslations[lang];
  const errors: string[] = [];

  const le = langsError(d.extraLangs, lang);

  if (le) {
    errors.push(le);
  }

  const codes = parseLangs(d.extraLangs);
  const title = d.title.trim();

  if (!title) {
    errors.push(vt.titleRequired);
  }

  if (title.length > 100) {
    errors.push(vt.titleTooLong);
  }

  if (!d.questions.length) {
    errors.push(vt.questionsRequired);
  }

  if (d.questions.length > 100) {
    errors.push(vt.tooManyQuestions);
  }

  d.questions.forEach((q, i) => {
    const n = i + 1;

    for (const code of codes) {
      const t = q.t[code] || emptyTranslation();

      const anyFilled = [
        t.q,
        t.A,
        t.B,
        t.C,
        t.D,
      ].some((v) => v.trim());

      const required = code === "ES" || anyFilled;

      if (!required) continue;

      if (!t.q.trim()) {
        errors.push(vt.missingQuestion(n, code));
      } else if (!LETTERS.every((k) => t[k].trim())) {
        errors.push(vt.missingAnswers(n, code));
      }

      for (const v of [
        t.q,
        ...LETTERS.map((k) => t[k]),
        t.explanation,
      ]) {
        if (v.includes("\n") || v.trim() === "---") {
          errors.push(vt.invalidLine(n, code));
          break;
        }
      }

      if (
        t.q.length > 500 ||
        t.explanation.length > 1000
      ) {
        errors.push(vt.textTooLong(n, code));
      }
    }
  });

  if (errors.length) {
    return {
      ok: false,
      errors: [...new Set(errors)],
    };
  }

  const questions: Question[] = d.questions.map((q) => {
    const t: Record<string, Translation> = {};

    for (const c of codes) {
      t[c] = {
        ...emptyTranslation(),
        ...(q.t[c] || {}),
      };
    }

    return {
      t,
      correct: q.correct,
      time: Number(q.time),
    };
  });

  return {
    ok: true,
    errors: [],
    data: {
      title,
      description: d.description.trim(),
      time: d.time,
      order: d.order,
      codes,
      questions,
    },
  };
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function downloadFile(content: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob(["\uFEFF" + content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
