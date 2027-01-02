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
} satisfies Translations;