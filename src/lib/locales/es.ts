export const es = {
  participant: "Participante",
  pin: "Código de sala",
  name: "Tu nombre",
  join: "Entrar a la sala",
  language: "Idioma de mi pantalla",
  rank: "Clasificación",
  leave: "Salir de la sala",
  waiting: "Esperando al organizador…",
  waitingSub: "El juego comenzará en cuanto el organizador pulse iniciar.",
  look: "Mira la pantalla del organizador",
  sent: "¡Respuesta enviada!",
  sentSub: "Esperando al resto de jugadores…",
  finished: "¡Partida finalizada!",
  correct: "Respuesta correcta",
  time: "Tiempo",
  question: "Pregunta",
  of: "de",
  players: "jugadores",
  youAre: "Estás dentro",
  ready: "Prepárate",
  go: "¡YA!",
  right: "¡Correcto!",
  wrong: "Incorrecto",
  noAnswer: "Sin respuesta",
  points: "pts",
  yourRank: "Tu posición",
  music: "Música",
  answered: "han respondido",
  pinShare: "Código de sala",
  podium: "Podio final",

  app: {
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

  // SALA DE ESPERA
  lobby: {
    joinWithPin: "Únete con el código de sala",
    scanOrEnter: "Escanea el QR o introduce el código para participar",
    copyCode: "Copiar código",
    codeCopied: "¡Copiado!",
    copyLink: "Copiar enlace de invitación",
    linkCopied: "¡Enlace copiado!",
    player: "jugador",
    players: "jugadores",
    waitingPlayers: "Esperando a que los jugadores entren…",
    questions: "preguntas",
    individualMode: "Modo individual",
    classicMode: "Modo clásico",
    automaticAdvance: "Avance automático",
    manualAdvance: "Avance manual",
    speedScoring: "Puntos por rapidez",
    correctScoring: "Puntos por aciertos",
    startGame: "Iniciar juego",
        minimumPlayers: "Necesitas al menos 1 jugador para empezar.",
  },

  // ORGANIZADOR
  host: {
    // Paso 1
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

    // Paso 2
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

    // Paso 3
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
    roomDescription:
      "Al crearla recibirás un código de 6 dígitos para compartir.",
        moreErrors: "más",
  },

  // NOTIFICACIONES DEL ORGANIZADOR
  notices: {
    questionsLoaded: (count: number) =>
      `${count} preguntas cargadas.`,

    invalidFile: "Selecciona un archivo .txt de hasta 1 MB.",

    promptCopied: "Prompt copiado correctamente.",

    promptError: "No se pudo copiar el prompt.",

    txtExported: "TXT exportado correctamente.",

    connectionError:
      "No hay conexión con Firebase. Comprueba tu internet e inténtalo nuevamente.",

    roomCodeError:
      "No se pudo generar un código de sala. Inténtalo de nuevo.",
  },
};