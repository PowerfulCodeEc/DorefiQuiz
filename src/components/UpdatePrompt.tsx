import { useEffect, useState } from "react";
import { RefreshCw, X } from "lucide-react";
import { useRegisterSW } from "virtual:pwa-register/react";

const messages = {
  es: {
    title: "Nueva versión disponible",
    description:
      "Hay una nueva versión de DorefiQuiz disponible. Actualiza para disfrutar de las últimas mejoras.",
    update: "Actualizar ahora",
    later: "Más tarde",
    warning:
      "Tienes una partida abierta. Te recomendamos actualizar después de terminarla para evitar interrupciones.",
  },
  en: {
    title: "New version available",
    description:
      "A new version of DorefiQuiz is available. Update to enjoy the latest improvements.",
    update: "Update now",
    later: "Later",
    warning:
      "You have an active game. We recommend updating after finishing to avoid interruptions.",
  },
  nl: {
    title: "Nieuwe versie beschikbaar",
    description:
      "Er is een nieuwe versie van DorefiQuiz beschikbaar. Werk de app bij voor de nieuwste verbeteringen.",
    update: "Nu bijwerken",
    later: "Later",
    warning:
      "Je hebt een actieve spelsessie. Werk de app bij nadat het spel is afgelopen om onderbrekingen te voorkomen.",
  },
};

export default function UpdatePrompt() {
  const [dismissed, setDismissed] = useState(false);
  const [updating, setUpdating] = useState(false);

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,

    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;

      // Buscar nuevas versiones cada 30 minutos.
      const checkUpdate = () => {
        if (navigator.onLine) {
          void registration.update().catch((error) => {
            console.warn(
              "No se pudo comprobar la actualización:",
              error
            );
          });
        }
      };

      const interval = window.setInterval(
        checkUpdate,
        30 * 60 * 1000
      );

      // Comprobar al volver a abrir la PWA.
      const handleVisibility = () => {
        if (document.visibilityState === "visible") {
          checkUpdate();
        }
      };

      document.addEventListener(
        "visibilitychange",
        handleVisibility
      );

      // Comprobación inicial.
      checkUpdate();

      // El intervalo permanece asociado a esta página.
      window.addEventListener(
        "pagehide",
        () => window.clearInterval(interval),
        { once: true }
      );
    },

    onRegisterError(error) {
      console.warn(
        "Error al registrar la PWA:",
        error
      );
    },
  });

  // Mostrar un nuevo aviso cuando aparezca otra actualización.
  useEffect(() => {
    if (needRefresh) {
      setDismissed(false);
    }
  }, [needRefresh]);

  const savedLang = localStorage.getItem("tq-lang");

  const lang =
    savedLang === "en" || savedLang === "nl"
      ? savedLang
      : "es";

  const t = messages[lang];

  if (!needRefresh || dismissed) {
    return null;
  }

  const handleUpdate = async () => {
  // No interrumpir partidas activas.
  const activeSession = sessionStorage.getItem("tq-session");

  if (activeSession) {
    window.alert(t.warning);
    return;
  }

  if (updating) return;

  setUpdating(true);

  try {
    // Solicitar la activación de la nueva versión.
    // Si tarda demasiado, permitir volver a intentarlo.
    await Promise.race([
      updateServiceWorker(true),

      new Promise<never>((_, reject) => {
        window.setTimeout(() => {
          reject(
            new Error("La actualización está tardando demasiado.")
          );
        }, 10000);
      }),
    ]);
  } catch (error) {
    console.warn("No se pudo completar la actualización:", error);

    setUpdating(false);

    window.alert(
      "La actualización está tardando más de lo esperado. " +
      "Cierra otras pestañas de DorefiQuiz y vuelve a intentarlo."
    );
  }
};

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 right-4 z-[100] mx-auto max-w-md rounded-2xl border border-violet-200 bg-white p-5 text-slate-900 shadow-2xl sm:left-auto sm:right-6 sm:mx-0"
    >
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-700">
          <RefreshCw size={22} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-base font-extrabold">
            {t.title}
          </h2>

          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            {t.description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={t.later}
          className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
        >
          <X size={19} />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void handleUpdate()}
          disabled={updating}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-violet-700 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={updating ? "animate-spin" : ""}
          />

          {updating
             ? lang === "en"
                ? "Updating..."
                : lang === "nl"
                    ? "Bijwerken..."
                    : "Actualizando..."
        : t.update}
        
        </button>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
        >
          {t.later}
        </button>
      </div>
    </div>
  );
}