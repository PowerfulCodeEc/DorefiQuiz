import { ref, runTransaction, serverTimestamp } from "firebase/database";
import clsx from "clsx";
import {
  CheckCircle2,
  Circle,
  Download,
  FileUp,
  Loader2,
  Plus,
  Rocket,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type { Backend } from "../lib/firebase";
import { music } from "../lib/music";
import type { Meta, Session } from "../lib/room";
import {
  EXAMPLE_TXT,
  TIMES,
  blankQuestion,
  downloadFile,
  emptyDraft,
  langStatus,
  langsError,
  LANG_NAMES,
  parseLangs,
  parseTxt,
  shuffle,
  toTxt,
  validateDraft,
  type QuizDraft,
} from "../lib/quiz";
import QuestionEditor from "./QuestionEditor";
import { Btn, Card, Field, inputCls } from "./ui";
import { QUIZ_AI_PROMPT } from "../lib/quizPrompt";
import type { UILang } from "../lib/i18n";

function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { v: T; label: string; sub?: string }[];
}) {
  return (
    <div
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0,1fr))` }}
    >
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange(o.v)}
          aria-pressed={value === o.v}
          className={clsx(
            "rounded-xl border px-3 py-2.5 text-left transition",
            value === o.v
              ? "border-violet-500 bg-violet-50 ring-4 ring-violet-500/10"
              : "border-slate-200 bg-white hover:border-slate-300",
          )}
        >
          <span
            className={clsx(
              "block text-sm font-bold",
              value === o.v ? "text-violet-700" : "text-slate-700",
            )}
          >
            {o.label}
          </span>
          {o.sub && <span className="block text-[11px] leading-tight text-slate-500">{o.sub}</span>}
        </button>
      ))}
    </div>
  );
}

const hostTranslations = {
  es: {
    // PASO 1: PREPARAR CUESTIONARIO
    step1: "Paso 1",
    prepareQuiz: "Prepara tu cuestionario",
    prepareDescription:
      "Importa un cuestionario desde un archivo TXT o crea uno nuevo. Tus cambios se guardan automáticamente en este navegador.",
    importTxt: "Importar TXT",
    loadExample: "Cargar ejemplo",
    copyPrompt: "Copiar prompt para IA",
    exportTxt: "Exportar TXT",
    quizTitle: "Título del cuestionario",
    quizTitlePlaceholder: "Ej. Capacitación de seguridad",
    questionTime: "Tiempo por pregunta",
    seconds: "segundos",
    quizDescription: "Descripción del cuestionario (opcional)",
    quizDescriptionPlaceholder: "De qué trata este juego",
    questionOrder: "Orden de las preguntas",
    original: "Original",
    random: "Aleatorio",
    additionalLanguages: "Idiomas adicionales (opcional)",
    languagesHint: "Español e inglés siempre están. Ej: NL, PT, FR",

    // PASO 2: PREGUNTAS
    step2: "Paso 2",
    questions: "Preguntas",
    clear: "Limpiar",
    addQuestion: "Añadir pregunta",
    addAnotherQuestion: "Añadir otra pregunta",
    editingIn: "Editando en:",
    noQuestions: "Aún no hay preguntas",
    noQuestionsDescription:
      "Añade tu primera pregunta, importa un archivo TXT o carga el ejemplo para ver cómo funciona.",
    confirmClear: "¿Borrar todo el cuestionario?",
    confirmDeleteQuestion: "¿Eliminar la pregunta",

    // PASO 3: AJUSTES Y LANZAMIENTO
    step3: "Paso 3",
    settingsLaunch: "Ajustes y lanzamiento",
    gameMode: "Modo de juego",
    individual: "Individual",
    individualDescription: "Cada quien ve todo en su móvil",
    classic: "Clásico",
    classicDescription: "Preguntas en pantalla del organizador",
    advance: "Avance",
    automatic: "Automático",
    automaticDescription: "Sigue a los 10 s",
    manual: "Manual",
    manualDescription: "Tú pulsas siguiente",
    scoring: "Puntuación",
    speed: "Rapidez",
    speedDescription: "500–1000 pts",
    flat: "Aciertos",
    flatDescription: "1000 pts fijos",
    quizTitleCheck: "Título del cuestionario",
    minimumQuestion: "Al menos 1 pregunta",
    completeQuestions: "Preguntas completas en ES",
    serverConnected: "Conectado al servidor",
    createRoom: "Crear sala",
    roomDescription: "Al crearla recibirás un código de 6 dígitos para compartir.",
    moreErrors: "más",
  },

  en: {
    // STEP 1: PREPARE QUIZ
    step1: "Step 1",
    prepareQuiz: "Prepare your quiz",
    prepareDescription:
      "Import a quiz from a TXT file or create a new one. Your changes are automatically saved in this browser.",
    importTxt: "Import TXT",
    loadExample: "Load example",
    copyPrompt: "Copy AI prompt",
    exportTxt: "Export TXT",
    quizTitle: "Quiz title",
    quizTitlePlaceholder: "E.g. Safety training",
    questionTime: "Time per question",
    seconds: "seconds",
    quizDescription: "Quiz description (optional)",
    quizDescriptionPlaceholder: "What this quiz is about",
    questionOrder: "Question order",
    original: "Original",
    random: "Random",
    additionalLanguages: "Additional languages (optional)",
    languagesHint: "Spanish and English are always included. E.g. NL, PT, FR",

    // STEP 2: QUESTIONS
    step2: "Step 2",
    questions: "Questions",
    clear: "Clear",
    addQuestion: "Add question",
    addAnotherQuestion: "Add another question",
    editingIn: "Editing in:",
    noQuestions: "No questions yet",
    noQuestionsDescription:
      "Add your first question, import a TXT file, or load the example to see how it works.",
    confirmClear: "Delete the entire quiz?",
    confirmDeleteQuestion: "Delete question",

    // STEP 3: SETTINGS AND LAUNCH
    step3: "Step 3",
    settingsLaunch: "Settings and launch",
    gameMode: "Game mode",
    individual: "Individual",
    individualDescription: "Everyone sees everything on their phone",
    classic: "Classic",
    classicDescription: "Questions appear on the host's screen",
    advance: "Progression",
    automatic: "Automatic",
    automaticDescription: "Continues after 10 seconds",
    manual: "Manual",
    manualDescription: "You press Next",
    scoring: "Scoring",
    speed: "Speed",
    speedDescription: "500–1000 pts",
    flat: "Correct answers",
    flatDescription: "1000 fixed pts",
    quizTitleCheck: "Quiz title",
    minimumQuestion: "At least 1 question",
    completeQuestions: "Questions completed in Spanish",
    serverConnected: "Connected to server",
    createRoom: "Create room",
    roomDescription: "You will receive a 6-digit code to share.",
    moreErrors: "more",
  },

  nl: {
    // STAP 1: QUIZ VOORBEREIDEN
    step1: "Stap 1",
    prepareQuiz: "Bereid je quiz voor",
    prepareDescription:
      "Importeer een quiz uit een TXT-bestand of maak een nieuwe. Je wijzigingen worden automatisch opgeslagen in deze browser.",
    importTxt: "TXT importeren",
    loadExample: "Voorbeeld laden",
    copyPrompt: "AI-prompt kopiëren",
    exportTxt: "TXT exporteren",
    quizTitle: "Titel van de quiz",
    quizTitlePlaceholder: "Bijv. Veiligheidstraining",
    questionTime: "Tijd per vraag",
    seconds: "seconden",
    quizDescription: "Beschrijving van de quiz (optioneel)",
    quizDescriptionPlaceholder: "Waar deze quiz over gaat",
    questionOrder: "Volgorde van de vragen",
    original: "Origineel",
    random: "Willekeurig",
    additionalLanguages: "Extra talen (optioneel)",
    languagesHint: "Spaans en Engels zijn altijd inbegrepen. Bijv. NL, PT, FR",

    // STAP 2: VRAGEN
    step2: "Stap 2",
    questions: "Vragen",
    clear: "Wissen",
    addQuestion: "Vraag toevoegen",
    addAnotherQuestion: "Nog een vraag toevoegen",
    editingIn: "Bewerken in:",
    noQuestions: "Nog geen vragen",
    noQuestionsDescription:
      "Voeg je eerste vraag toe, importeer een TXT-bestand of laad het voorbeeld om te zien hoe het werkt.",
    confirmClear: "De hele quiz verwijderen?",
    confirmDeleteQuestion: "Vraag verwijderen",

    // STAP 3: INSTELLINGEN EN STARTEN
    step3: "Stap 3",
    settingsLaunch: "Instellingen en starten",
    gameMode: "Spelmodus",
    individual: "Individueel",
    individualDescription: "Iedereen ziet alles op zijn eigen telefoon",
    classic: "Klassiek",
    classicDescription: "Vragen verschijnen op het scherm van de spelleider",
    advance: "Voortgang",
    automatic: "Automatisch",
    automaticDescription: "Gaat na 10 seconden verder",
    manual: "Handmatig",
    manualDescription: "Je drukt op Volgende",
    scoring: "Puntentelling",
    speed: "Snelheid",
    speedDescription: "500–1000 punten",
    flat: "Juiste antwoorden",
    flatDescription: "1000 vaste punten",
    quizTitleCheck: "Titel van de quiz",
    minimumQuestion: "Minstens 1 vraag",
    completeQuestions: "Vragen volledig ingevuld in het Spaans",
    serverConnected: "Verbonden met de server",
    createRoom: "Spelruimte aanmaken",
    roomDescription: "Je ontvangt een code van 6 cijfers om te delen.",
    moreErrors: "meer",
  },
};

const noticeTranslations = {
  es: {
    questionsLoaded: (count: number) => `${count} preguntas cargadas.`,

    invalidFile: "Selecciona un archivo .txt de hasta 1 MB.",

    promptCopied: "Prompt copiado correctamente.",

    promptError: "No se pudo copiar el prompt.",

    txtExported: "TXT exportado correctamente.",

    connectionError: "No hay conexión con Firebase. Comprueba tu internet e inténtalo nuevamente.",

    roomCodeError: "No se pudo generar un código de sala. Inténtalo de nuevo.",
  },

  en: {
    questionsLoaded: (count: number) => `${count} questions loaded.`,

    invalidFile: "Select a .txt file up to 1 MB.",

    promptCopied: "AI prompt copied successfully.",

    promptError: "Could not copy the AI prompt.",

    txtExported: "TXT file exported successfully.",

    connectionError: "No connection to Firebase. Check your internet connection and try again.",

    roomCodeError: "Could not generate a room code. Please try again.",
  },

  nl: {
    questionsLoaded: (count: number) => `${count} vragen geladen.`,

    invalidFile: "Selecteer een .txt-bestand van maximaal 1 MB.",

    promptCopied: "AI-prompt succesvol gekopieerd.",

    promptError: "Kan de AI-prompt niet kopiëren.",

    txtExported: "TXT-bestand succesvol geëxporteerd.",

    connectionError:
      "Geen verbinding met Firebase. Controleer je internetverbinding en probeer het opnieuw.",

    roomCodeError: "Kan geen spelcode genereren. Probeer het opnieuw.",
  },
};

export default function HostView({
  backend,
  draft,
  setDraft,
  onCreated,
  isOnline,
  lang,
}: {
  backend: Backend | null;
  draft: QuizDraft;
  setDraft: (d: QuizDraft | ((p: QuizDraft) => QuizDraft)) => void;
  onCreated: (s: Session) => void;
  isOnline: boolean;
  lang: UILang;
}) {
  const ht = hostTranslations[lang];
  const nt = noticeTranslations[lang];
  const fileRef = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [mode, setMode] = useState<Meta["mode"]>("individual");
  const [advance, setAdvance] = useState<Meta["advance"]>("auto");
  const [scoring, setScoring] = useState<Meta["scoring"]>("speed");
  const [creating, setCreating] = useState(false);
  const [editLang, setEditLang] = useState("ES");

  const codes = useMemo(() => parseLangs(draft.extraLangs), [draft.extraLangs]);
  const activeLang = codes.includes(editLang) ? editLang : "ES";
  const validation = useMemo(() => validateDraft(draft, lang), [draft, lang]);

  const langErr = langsError(draft.extraLangs, lang);

  const flash = (text: string, error = false) => {
    setNotice({ text, error });
    window.setTimeout(() => setNotice((n) => (n?.text === text ? null : n)), 5000);
  };

  const patch = (p: Partial<QuizDraft>) => setDraft((d) => ({ ...d, ...p }));

  function loadText(text: string) {
    try {
      const d = parseTxt(text);

      setDraft(d);
      setOpenIdx(0);

      flash(nt.questionsLoaded(d.questions.length));
    } catch (e) {
      flash(e instanceof Error ? e.message : String(e), true);
    }
  }

  async function onFile(f?: File) {
    if (!f) return;

    if (!f.name.toLowerCase().endsWith(".txt") || f.size > 1024 * 1024) {
      return flash(nt.invalidFile, true);
    }

    loadText(await f.text());
  }

  function addQuestion() {
    setDraft((d) => ({
      ...d,
      questions: [...d.questions, blankQuestion(parseLangs(d.extraLangs), d.time)],
    }));
    setOpenIdx(draft.questions.length);
    setTimeout(
      () =>
        document
          .getElementById("q-list-end")
          ?.scrollIntoView({ behavior: "smooth", block: "center" }),
      80,
    );
  }

  async function create() {
    music.unlock();
    if (!backend || !isOnline) {
      return flash(nt.connectionError, true);
    }
    if (!validation.ok || !validation.data) return;
    setCreating(true);
    try {
      const quiz = { ...validation.data };
      if (quiz.order === "ALEATORIO") quiz.questions = shuffle(quiz.questions);
      for (let i = 0; i < 10; i++) {
        const code = String(Math.floor(100000 + Math.random() * 900000));
        const meta: Meta = { phase: "lobby", index: -1, mode, advance, scoring, startedAt: 0 };
        const res = await runTransaction(
          ref(backend.db, "rooms/" + code),
          (cur) =>
            cur === null
              ? {
                  host: backend.uid,
                  quiz,
                  meta,
                  createdAt: serverTimestamp(),
                  lastHostActivity: serverTimestamp(),
                }
              : undefined,
          { applyLocally: false },
        );
        if (res.committed) {
          onCreated({ code, host: true, name: "Organizador", lang });
          return;
        }
      }
      throw new Error(nt.roomCodeError);
    } catch (e) {
      flash(e instanceof Error ? e.message : String(e), true);
    } finally {
      setCreating(false);
    }
  }

  const completeCount = draft.questions.filter((q) => langStatus(q, "ES") === "complete").length;
  const totalSeconds = draft.questions.reduce((s, q) => s + q.time + 8, 0);
  const checks = [
    {
      ok: !!draft.title.trim(),
      label: ht.quizTitleCheck,
    },
    {
      ok: draft.questions.length > 0,
      label: ht.minimumQuestion,
    },
    {
      ok: draft.questions.length > 0 && completeCount === draft.questions.length && !langErr,
      label: ht.completeQuestions,
    },
    {
      ok: isOnline,
      label: ht.serverConnected,
    },
  ];

  return (
    <div className="grid items-start gap-6 grid-cols-1">
      <div className="space-y-6">
        {/* 1. Datos */}
        <Card>
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-violet-600">
                {ht.step1}
              </p>

              <h2 className="text-xl font-extrabold tracking-tight">{ht.prepareQuiz}</h2>

              <p className="mt-0.5 text-sm text-slate-500">{ht.prepareDescription}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                ref={fileRef}
                type="file"
                accept=".txt,text/plain"
                className="hidden"
                onChange={(e) => {
                  void onFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />

              <Btn variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
                <FileUp size={16} />
                {ht.importTxt}
              </Btn>

              <Btn variant="secondary" size="sm" onClick={() => loadText(EXAMPLE_TXT)}>
                <Sparkles size={16} />
                {ht.loadExample}
              </Btn>

              <Btn
                variant="secondary"
                size="sm"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(QUIZ_AI_PROMPT);
                    flash(nt.promptCopied);
                  } catch {
                    flash(nt.promptError, true);
                  }
                }}
              >
                <Sparkles size={16} />
                {ht.copyPrompt}
              </Btn>

              <Btn
                variant="secondary"
                size="sm"
                disabled={!validation.ok}
                onClick={() => {
                  downloadFile(
                    toTxt(draft),
                    "dorefiquiz-cuestionario.txt",
                    "text/plain;charset=utf-8",
                  );
                  flash(nt.txtExported);
                }}
              >
                <Download size={16} />
                {ht.exportTxt}
              </Btn>
            </div>
          </div>

          {notice && (
            <div
              role="status"
              className={clsx(
                "mb-4 rounded-xl px-4 py-3 text-sm font-medium",
                notice.error ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700",
              )}
            >
              {notice.text}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-6">
            <Field label={ht.quizTitle} className="sm:col-span-4">
              <input
                className={inputCls}
                maxLength={100}
                value={draft.title}
                onChange={(e) => patch({ title: e.target.value })}
                placeholder={ht.quizTitlePlaceholder}
              />
            </Field>

            <Field label={ht.questionTime} className="sm:col-span-2">
              <select
                className={inputCls}
                value={draft.time}
                onChange={(e) => patch({ time: Number(e.target.value) })}
              >
                {TIMES.map((time) => (
                  <option key={time} value={time}>
                    {time} {ht.seconds}
                  </option>
                ))}
              </select>
            </Field>

            <Field label={ht.quizDescription} className="sm:col-span-6">
              <input
                className={inputCls}
                maxLength={300}
                value={draft.description}
                onChange={(e) => patch({ description: e.target.value })}
                placeholder={ht.quizDescriptionPlaceholder}
              />
            </Field>

            <Field label={ht.questionOrder} className="sm:col-span-2">
              <select
                className={inputCls}
                value={draft.order}
                onChange={(e) => patch({ order: e.target.value as QuizDraft["order"] })}
              >
                <option value="ORIGINAL">{ht.original}</option>
                <option value="ALEATORIO">{ht.random}</option>
              </select>
            </Field>

            <Field label={ht.additionalLanguages} hint={ht.languagesHint} className="sm:col-span-4">
              <input
                className={clsx(inputCls, langErr && "!border-rose-400")}
                value={draft.extraLangs}
                onChange={(e) => patch({ extraLangs: e.target.value })}
                placeholder="NL, PT, FR"
              />

              {langErr && (
                <span className="mt-1 block text-xs font-medium text-rose-600">{langErr}</span>
              )}
            </Field>
          </div>
        </Card>

        {/* 2. Preguntas */}
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-violet-600">
                {ht.step2}
              </p>

              <h2 className="text-xl font-extrabold tracking-tight">
                {ht.questions}{" "}
                <span className="ml-1 rounded-full bg-violet-100 px-2.5 py-0.5 text-sm text-violet-700">
                  {draft.questions.length}
                </span>
              </h2>
            </div>

            <div className="flex gap-2">
              {draft.questions.length > 0 && (
                <Btn
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (confirm(ht.confirmClear)) {
                      setDraft(emptyDraft());
                      setOpenIdx(null);
                    }
                  }}
                >
                  <Trash2 size={16} />
                  {ht.clear}
                </Btn>
              )}

              <Btn size="sm" onClick={addQuestion}>
                <Plus size={16} />
                {ht.addQuestion}
              </Btn>
            </div>
          </div>

          {/* Pestañas de idiomas del cuestionario */}
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl bg-slate-100 p-1.5">
            <span className="px-2 text-xs font-semibold text-slate-500">{ht.editingIn}</span>

            {codes.map((c) => {
              const done = draft.questions.filter((q) => langStatus(q, c) === "complete").length;

              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setEditLang(c)}
                  className={clsx(
                    "rounded-lg px-3 py-1.5 text-sm font-bold transition",
                    activeLang === c
                      ? "bg-white text-violet-700 shadow"
                      : "text-slate-600 hover:bg-white/60",
                  )}
                >
                  {LANG_NAMES[c] || c}

                  {draft.questions.length > 0 && (
                    <span
                      className={clsx(
                        "ml-1.5 text-xs font-semibold",
                        done === draft.questions.length ? "text-emerald-600" : "text-slate-400",
                      )}
                    >
                      {done}/{draft.questions.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Mensaje cuando no existen preguntas */}
          {draft.questions.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-slate-200 px-6 py-12 text-center">
              <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-violet-100 text-2xl">
                📝
              </div>

              <p className="font-bold text-slate-800">{ht.noQuestions}</p>

              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                {ht.noQuestionsDescription}
              </p>

              <div className="mt-5 flex justify-center gap-2">
                <Btn onClick={addQuestion}>
                  <Plus size={16} />
                  {ht.addQuestion}
                </Btn>

                <Btn variant="secondary" onClick={() => loadText(EXAMPLE_TXT)}>
                  <Sparkles size={16} />
                  {ht.loadExample}
                </Btn>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Lista de preguntas */}
              {draft.questions.map((q, i) => (
                <QuestionEditor
                  key={i}
                  q={q}
                  index={i}
                  total={draft.questions.length}
                  lang={activeLang}
                  codes={codes}
                  uiLang={lang}
                  open={openIdx === i}
                  onToggle={() => setOpenIdx(openIdx === i ? null : i)}
                  onChange={(nq) =>
                    setDraft((d) => ({
                      ...d,
                      questions: d.questions.map((x, j) => (j === i ? nq : x)),
                    }))
                  }
                  onDelete={() => {
                    if (!confirm(`${ht.confirmDeleteQuestion} ${i + 1}?`)) {
                      return;
                    }

                    setDraft((d) => ({
                      ...d,
                      questions: d.questions.filter((_, j) => j !== i),
                    }));

                    setOpenIdx(null);
                  }}
                  onDuplicate={() => {
                    setDraft((d) => ({
                      ...d,
                      questions: [
                        ...d.questions.slice(0, i + 1),
                        JSON.parse(JSON.stringify(q)),
                        ...d.questions.slice(i + 1),
                      ],
                    }));

                    setOpenIdx(i + 1);
                  }}
                  onMove={(dir) => {
                    setDraft((d) => {
                      const arr = [...d.questions];

                      [arr[i], arr[i + dir]] = [arr[i + dir], arr[i]];

                      return {
                        ...d,
                        questions: arr,
                      };
                    });

                    setOpenIdx(i + dir);
                  }}
                />
              ))}

              <div id="q-list-end" />

              {/* Botón para añadir otra pregunta */}
              <button
                type="button"
                onClick={addQuestion}
                className="w-full rounded-2xl border-2 border-dashed border-slate-200 py-3.5 text-sm font-bold text-slate-500 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
              >
                + {ht.addAnotherQuestion}
              </button>
            </div>
          )}
        </Card>
      </div>

      {/* 3. Lanzar */}
      <aside className="space-y-4">
        <Card className="!p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-violet-600">{ht.step3}</p>

          <h2 className="text-xl font-extrabold tracking-tight">{ht.settingsLaunch}</h2>

          <div className="mt-4 space-y-4">
            {/* Modo de juego */}
            <div>
              <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">
                {ht.gameMode}
              </span>

              <Segmented
                value={mode}
                onChange={setMode}
                options={[
                  {
                    v: "individual",
                    label: ht.individual,
                    sub: ht.individualDescription,
                  },
                  {
                    v: "clasico",
                    label: ht.classic,
                    sub: ht.classicDescription,
                  },
                ]}
              />
            </div>

            {/* Avance */}
            <div>
              <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">
                {ht.advance}
              </span>

              <Segmented
                value={advance}
                onChange={setAdvance}
                options={[
                  {
                    v: "auto",
                    label: ht.automatic,
                    sub: ht.automaticDescription,
                  },
                  {
                    v: "manual",
                    label: ht.manual,
                    sub: ht.manualDescription,
                  },
                ]}
              />
            </div>

            {/* Puntuación */}
            <div>
              <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">
                {ht.scoring}
              </span>

              <Segmented
                value={scoring}
                onChange={setScoring}
                options={[
                  {
                    v: "speed",
                    label: ht.speed,
                    sub: ht.speedDescription,
                  },
                  {
                    v: "flat",
                    label: ht.flat,
                    sub: ht.flatDescription,
                  },
                ]}
              />
            </div>
          </div>

          {/* Comprobaciones antes de crear la sala */}
          <div className="mt-5 rounded-xl bg-slate-50 p-4">
            <ul className="space-y-2">
              {checks.map((c) => (
                <li
                  key={c.label}
                  className={clsx(
                    "flex items-center gap-2 text-sm font-medium",
                    c.ok ? "text-emerald-700" : "text-slate-500",
                  )}
                >
                  {c.ok ? <CheckCircle2 size={17} /> : <Circle size={17} />}
                  {c.label}
                </li>
              ))}
            </ul>

            {draft.questions.length > 0 && (
              <p className="mt-3 border-t border-slate-200 pt-3 text-xs text-slate-500">
                {draft.questions.length} {ht.questions} · ~
                {Math.max(1, Math.round(totalSeconds / 60))} min · {codes.join(" / ")}
              </p>
            )}
          </div>

          {/* Errores de validación */}
          {!validation.ok && draft.questions.length > 0 && (
            <ul className="mt-3 max-h-32 space-y-1 overflow-auto rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
              {validation.errors.slice(0, 6).map((e) => (
                <li key={e}>• {e}</li>
              ))}

              {validation.errors.length > 6 && (
                <li>
                  … {validation.errors.length - 6} {ht.moreErrors}
                </li>
              )}
            </ul>
          )}

          {/* Crear sala */}
          <Btn
            variant="success"
            size="lg"
            className="mt-5 w-full"
            disabled={!validation.ok || !isOnline || creating}
            onClick={create}
          >
            {creating ? <Loader2 className="animate-spin" /> : <Rocket size={20} />}
            {ht.createRoom}
          </Btn>

          <p className="mt-2 text-center text-xs text-slate-500">{ht.roomDescription}</p>
        </Card>
      </aside>
    </div>
  );
}
