import type { UILang } from "./i18n";

export const appTranslations: Record<
  UILang,
  {
    join: string;
    host: string;
    navigation: string;
    offline: string;
    connecting: string;
    connected: string;
    retry: string;
    connectionFailed: string;
    returningToRoom: string;
    pendingGame: string;
    room: string;
    checkingRecovery: string;
    continueGame: string;
    newGame: string;
    previousGame: string;
    hostTitle: string;
    hostDescription: string;
    privacyTitle: string;
    privacyDescription: string;
    footer: string;
    playerRoomMissing: string;
    recoveryError: string;
    hostRoomMissing: string;
    identityError: string;
    hostName: string;
  }
> = {
  es: {
    join: "Participar",
    host: "Organizar",
    navigation: "Navegación principal",
    offline: "Sin conexión · Reintentar",
    connecting: "Conectando…",
    connected: "Conectado",
    retry: "Reintentar",
    connectionFailed: "No se pudo conectar. Revisa tu internet.",
    returningToRoom: "Volviendo a la sala…",
    pendingGame: "Tienes una partida pendiente",
    room: "Sala",
    checkingRecovery: "Comprobando si podemos recuperar tu partida…",
    continueGame: "Continuar mi partida",
    newGame: "Crear nueva partida",
    previousGame: "Puedes continuar tu partida anterior.",

    hostTitle: "Crea una experiencia de aprendizaje",
    hostDescription:
      "Diseña cuestionarios interactivos, configura tu partida y transforma cada pregunta en una oportunidad para aprender juntos.",

    privacyTitle: "Gratis para aprender y compartir",
    privacyDescription:
      "DorefiQuiz es un proyecto gratuito creado para disfrutar del aprendizaje en equipo. Las partidas son temporales y sus datos se eliminan al cerrar la sala o después de 24 horas de inactividad del organizador.",

    footer: "Una forma divertida de aprender juntos.",

    playerRoomMissing:
      "Tu partida anterior ya no está disponible. Puedes participar en otra sala.",
    recoveryError:
      "No pudimos comprobar tu partida. Revisa tu conexión e inténtalo nuevamente.",
    hostRoomMissing:
      "La sala anterior ya no existe. Puedes crear una nueva partida.",
    identityError:
      "No podemos verificar que seas el organizador original. Puedes crear una nueva partida.",
    hostName: "Organizador",
  },

  en: {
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

  nl: {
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
};