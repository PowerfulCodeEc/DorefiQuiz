import { es } from "./locales/es";
import { en } from "./locales/en";
import { nl } from "./locales/nl";

export type UILang = "es" | "en" | "nl";

// Traducciones generales utilizadas por los componentes.
export type Strings = Omit<
  typeof es,
  "app" | "lobby" | "host" | "notices"
>;

// Estructura completa de las traducciones.
export type Translations = typeof es;

// Comprobar que los tres idiomas tengan la misma estructura.
export const UI: Record<UILang, Translations> = {
  es,
  en,
  nl,
};

// Mantener compatibilidad con los componentes existentes.
export function strings(lang: string): Strings {
  const normalized = lang.toLowerCase();

  const selected =
    normalized === "en"
      ? UI.en
      : normalized === "nl"
        ? UI.nl
        : UI.es;

  const {
  app: _app,
  lobby: _lobby,
  host: _host,
  notices: _notices,
  ...general
} = selected;

  return general;
}