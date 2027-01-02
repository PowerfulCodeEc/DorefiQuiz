import type { Translations } from "../i18n";

export const en = {
  participant: "Player",
  pin: "Game PIN",
  name: "Your name",
  join: "Join game",
  language: "Display language",
  rank: "Leaderboard",
  leave: "Leave game",
  waiting: "Waiting for the host…",
  waitingSub: "The game starts as soon as the host hits start.",
  look: "Look at the host screen",
  sent: "Answer submitted!",
  sentSub: "Waiting for the other players…",
  finished: "Game over!",
  correct: "Correct answer",
  time: "Time",
  question: "Question",
  of: "of",
  players: "players",
  youAre: "You're in",
  ready: "Get ready",
  go: "GO!",
  right: "Correct!",
  wrong: "Wrong",
  noAnswer: "No answer",
  points: "pts",
  yourRank: "Your rank",
  music: "Music",
  answered: "answered",
  pinShare: "Game PIN",
  podium: "Final podium",

  app: {
    join: "Join",
    host: "Host",
    navigation: "Main navigation",
    offline: "Offline · Retry",
    connecting: "Connecting…",
    connected: "Connected",
    retry: "Retry",
    connectionFailed: "Could not connect. Check your internet connection.",
    returningToRoom: "Returning to your game…",
    pendingGame: "You have a game to resume",
    room: "Room",
    checkingRecovery: "Checking whether your game can be recovered…",
    continueGame: "Resume my game",
    newGame: "Create a new game",
    previousGame: "You can resume your previous game.",

    hostTitle: "Create a learning experience",
    hostDescription:
      "Design interactive quizzes, customize your game, and turn every question into an opportunity to learn together.",

    privacyTitle: "Free to learn and share",
    privacyDescription:
      "DorefiQuiz is a free project created to make learning together fun. Game rooms are temporary, and their data is deleted when the host closes the room or after 24 hours of host inactivity.",

    footer: "A fun way to learn together.",

    playerRoomMissing:
      "Your previous game is no longer available. You can join another room.",
    recoveryError:
      "We couldn't check your game. Check your connection and try again.",
    hostRoomMissing:
      "Your previous room no longer exists. You can create a new game.",
    identityError:
      "We couldn't verify that you're the original host. You can create a new game.",
        hostName: "Host",
  },

  // WAITING ROOM
  lobby: {
    joinWithPin: "Join with the game PIN",
    scanOrEnter: "Scan the QR code or enter the PIN to join",
    copyCode: "Copy PIN",
    codeCopied: "Copied!",
    copyLink: "Copy invitation link",
    linkCopied: "Link copied!",
    player: "player",
    players: "players",
    waitingPlayers: "Waiting for players to join…",
    questions: "questions",
    individualMode: "Individual mode",
    classicMode: "Classic mode",
    automaticAdvance: "Automatic progression",
    manualAdvance: "Manual progression",
    speedScoring: "Speed-based scoring",
    correctScoring: "Correct-answer scoring",
    startGame: "Start game",
        minimumPlayers: "You need at least 1 player to start.",
  },

  // HOST
  host: {
    // Step 1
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
    languagesHint:
      "Spanish and English are always included. E.g. NL, PT, FR",

    // Step 2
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

    // Step 3
    step3: "Step 3",
    settingsLaunch: "Settings and launch",
    gameMode: "Game mode",
    individual: "Individual",
    individualDescription:
      "Everyone sees everything on their phone",
    classic: "Classic",
    classicDescription:
      "Questions appear on the host's screen",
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
    roomDescription:
      "You will receive a 6-digit code to share.",
        moreErrors: "more",
  },

  // HOST NOTIFICATIONS
  notices: {
    questionsLoaded: (count: number) =>
      `${count} questions loaded.`,

    invalidFile: "Select a .txt file up to 1 MB.",

    promptCopied: "AI prompt copied successfully.",

    promptError: "Could not copy the AI prompt.",

    txtExported: "TXT file exported successfully.",

    connectionError:
      "No connection to Firebase. Check your internet connection and try again.",

    roomCodeError:
      "Could not generate a room code. Please try again.",
  },
} satisfies Translations;