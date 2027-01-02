import type { Translations } from "../i18n";

export const nl = {
  participant: "Deelnemer",
  pin: "Spelcode",
  name: "Je naam",
  join: "Deelnemen",
  language: "Weergavetaal",
  rank: "Ranglijst",
  leave: "Spel verlaten",
  waiting: "Wachten op de spelleider…",
  waitingSub: "Het spel start zodra de spelleider op start drukt.",
  look: "Kijk naar het scherm van de spelleider",
  sent: "Antwoord verzonden!",
  sentSub: "Wachten op de andere spelers…",
  finished: "Spel afgelopen!",
  correct: "Juiste antwoord",
  time: "Tijd",
  question: "Vraag",
  of: "van",
  players: "spelers",
  youAre: "Je bent binnen",
  ready: "Maak je klaar",
  go: "START!",
  right: "Goed!",
  wrong: "Fout",
  noAnswer: "Geen antwoord",
  points: "pnt",
  yourRank: "Jouw positie",
  music: "Muziek",
  answered: "hebben geantwoord",
  pinShare: "Spelcode",
  podium: "Eindpodium",

  app: {
    join: "Deelnemen",
    host: "Organiseren",
    navigation: "Hoofdnavigatie",
    offline: "Geen verbinding · Opnieuw proberen",
    connecting: "Verbinden…",
    connected: "Verbonden",
    retry: "Opnieuw proberen",
    connectionFailed: "Kan geen verbinding maken. Controleer je internetverbinding.",
    returningToRoom: "Terugkeren naar je spel…",
    pendingGame: "Je hebt nog een spel openstaan",
    room: "Spelruimte",
    checkingRecovery: "Controleren of je spel kan worden hersteld…",
    continueGame: "Mijn spel hervatten",
    newGame: "Nieuw spel aanmaken",
    previousGame: "Je kunt je vorige spel hervatten.",

    hostTitle: "Creëer een leerervaring",
    hostDescription:
      "Maak interactieve quizzen, stel je spel in en maak van elke vraag een kans om samen te leren.",

    privacyTitle: "Gratis leren en delen",
    privacyDescription:
      "DorefiQuiz is een gratis project om samen leren leuk te maken. Spelkamers zijn tijdelijk en de gegevens worden verwijderd wanneer de organisator de kamer sluit of na 24 uur inactiviteit van de organisator.",

    footer: "Een leuke manier om samen te leren.",

    playerRoomMissing:
      "Je vorige spel is niet meer beschikbaar. Je kunt deelnemen aan een andere spelruimte.",
    recoveryError:
      "We konden je spel niet controleren. Controleer je verbinding en probeer het opnieuw.",
    hostRoomMissing:
      "Je vorige spelruimte bestaat niet meer. Je kunt een nieuw spel aanmaken.",
    identityError:
      "We kunnen niet bevestigen dat je de oorspronkelijke spelleider bent. Je kunt een nieuw spel aanmaken.",
        hostName: "Spelleider",
  },

  // WACHTKAMER
  lobby: {
    joinWithPin: "Doe mee met de spelcode",
    scanOrEnter: "Scan de QR-code of voer de spelcode in om mee te doen",
    copyCode: "Spelcode kopiëren",
    codeCopied: "Gekopieerd!",
    copyLink: "Uitnodigingslink kopiëren",
    linkCopied: "Link gekopieerd!",
    player: "speler",
    players: "spelers",
    waitingPlayers: "Wachten tot spelers deelnemen…",
    questions: "vragen",
    individualMode: "Individuele modus",
    classicMode: "Klassieke modus",
    automaticAdvance: "Automatisch doorgaan",
    manualAdvance: "Handmatig doorgaan",
    speedScoring: "Punten op basis van snelheid",
    correctScoring: "Punten voor juiste antwoorden",
    startGame: "Spel starten",
        minimumPlayers: "Je hebt minstens 1 speler nodig om te starten.",
  },

  // ORGANISATOR
  host: {
    // Stap 1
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
    languagesHint:
      "Spaans en Engels zijn altijd inbegrepen. Bijv. NL, PT, FR",

    // Stap 2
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

    // Stap 3
    step3: "Stap 3",
    settingsLaunch: "Instellingen en starten",
    gameMode: "Spelmodus",
    individual: "Individueel",
    individualDescription:
      "Iedereen ziet alles op zijn eigen telefoon",
    classic: "Klassiek",
    classicDescription:
      "Vragen verschijnen op het scherm van de spelleider",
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
    completeQuestions:
      "Vragen volledig ingevuld in het Spaans",
    serverConnected: "Verbonden met de server",
    createRoom: "Spelruimte aanmaken",
    roomDescription:
      "Je ontvangt een code van 6 cijfers om te delen.",
        moreErrors: "meer",
  },

  // MELDINGEN VOOR DE SPELLEIDER
  notices: {
    questionsLoaded: (count: number) =>
      `${count} vragen geladen.`,

    invalidFile:
      "Selecteer een .txt-bestand van maximaal 1 MB.",

    promptCopied: "AI-prompt succesvol gekopieerd.",

    promptError: "Kan de AI-prompt niet kopiëren.",

    txtExported: "TXT-bestand succesvol geëxporteerd.",

    connectionError:
      "Geen verbinding met Firebase. Controleer je internetverbinding en probeer het opnieuw.",

    roomCodeError:
      "Kan geen spelcode genereren. Probeer het opnieuw.",
  },
} satisfies Translations;