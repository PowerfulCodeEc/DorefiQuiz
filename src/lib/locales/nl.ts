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
} satisfies Translations;