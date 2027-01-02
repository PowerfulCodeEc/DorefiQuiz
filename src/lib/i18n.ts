import { es } from "./locales/es";
import { en } from "./locales/en";
import { nl } from "./locales/nl";

export type UILang = "es" | "en" | "nl";

// Traducciones generales utilizadas por los componentes.
export type Strings = Omit<typeof es, "app">;

// Estructura completa de las traducciones.
export type Translations = typeof es;

export const UI: Record<UILang, Translations> = {
  es,
  en,
  nl,
};

export function strings(lang: string): Strings {
  const normalized = lang.toLowerCase();

  const selected =
    normalized === "en"
      ? UI.en
      : normalized === "nl"
        ? UI.nl
        : UI.es;

  const { app: _app, ...general } = selected;

  return general;
}