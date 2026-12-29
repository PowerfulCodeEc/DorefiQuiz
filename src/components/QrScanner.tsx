import { useEffect, useRef, useState } from "react";
import { Camera, Loader2, X } from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";

type Props = {
  lang: string;
  onScan: (code: string) => void;
  onClose: () => void;
};

const messages = {
  es: {
    title: "Escanear código QR",
    instruction: "Apunta la cámara al código QR del organizador.",
    loading: "Activando cámara...",
    invalid: "Este QR no corresponde a una sala de DorefiQuiz.",
    error: "No se pudo abrir la cámara. Revisa los permisos.",
    close: "Cerrar",
  },
  en: {
    title: "Scan QR code",
    instruction: "Point your camera at the host's QR code.",
    loading: "Starting camera...",
    invalid: "This QR does not belong to a DorefiQuiz room.",
    error: "Could not open the camera. Check camera permissions.",
    close: "Close",
  },
  nl: {
    title: "QR-code scannen",
    instruction: "Richt je camera op de QR-code van de organisator.",
    loading: "Camera starten...",
    invalid: "Deze QR-code hoort niet bij een DorefiQuiz-kamer.",
    error: "Kan de camera niet openen. Controleer de machtigingen.",
    close: "Sluiten",
  },
};

function extractRoomCode(text: string): string | null {
  const value = text.trim();

  if (/^\d{6}$/.test(value)) {
    return value;
  }

  try {
    const url = new URL(value);

    if (url.origin !== window.location.origin) {
      return null;
    }

    if (url.pathname !== window.location.pathname) {
      return null;
    }

    const code = url.searchParams.get("room");

    return code && /^\d{6}$/.test(code) ? code : null;
  } catch {
    return null;
  }
}

export default function QrScanner({
  lang,
  onScan,
  onClose,
}: Props) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;

  const t = messages[lang as keyof typeof messages] ?? messages.es;

  useEffect(() => {
    let disposed = false;
    let detected = false;

    const scanner = new Html5Qrcode("dorefiquiz-qr-reader", {
      verbose: false,
    });

    const startCamera = async () => {
      try {
        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: (width, height) => {
              const size = Math.min(250, width * 0.75, height * 0.75);

              return {
                width: Math.floor(size),
                height: Math.floor(size),
              };
            },
          },
          (decodedText) => {
            if (disposed || detected) return;

            const code = extractRoomCode(decodedText);

            if (!code) {
              setError(
                messages[lang as keyof typeof messages]?.invalid ??
                  messages.es.invalid
              );
              return;
            }

            detected = true;
            onScanRef.current(code);
          },
          () => {
            // No mostrar errores mientras busca un QR.
          }
        );

        if (!disposed) {
          setLoading(false);
        } else {
          await scanner.stop();
        }
      } catch {
        if (!disposed) {
          setLoading(false);
          setError(
            messages[lang as keyof typeof messages]?.error ??
              messages.es.error
          );
        }
      }
    };

    void startCamera();

    return () => {
      disposed = true;

      const stopCamera = async () => {
        try {
          await scanner.stop();
        } catch {
          // La cámara puede estar detenida.
        }

        try {
          scanner.clear();
        } catch {
          // Ignorar si ya se limpió.
        }
      };

      void stopCamera();
    };
  }, [lang]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-scanner-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="qr-scanner-title"
              className="flex items-center gap-2 text-xl font-extrabold text-slate-900"
            >
              <Camera size={22} className="text-violet-600" />
              {t.title}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {t.instruction}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={22} />
          </button>
        </div>

        <div className="mt-5 overflow-hidden rounded-2xl bg-slate-950">
          <div
            id="dorefiquiz-qr-reader"
            className="w-full"
          />
        </div>

        {loading && (
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-violet-700">
            <Loader2 size={17} className="animate-spin" />
            {t.loading}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800"
          >
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-slate-100 px-5 py-3 font-bold text-slate-700 hover:bg-slate-200"
        >
          {t.close}
        </button>
      </div>
    </div>
  );
}