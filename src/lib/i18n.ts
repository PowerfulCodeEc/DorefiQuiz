import { es } from "./locales/es";
import { en } from "./locales/en";
import { nl } from "./locales/nl";

export type UILang = "es" | "en" | "nl";

export type Strings = typeof es;

export const UI: Record<UILang, Strings> = {
  es,
  en,
  nl,
};

export function strings(lang: string): Strings {
  const normalized = lang.toLowerCase();

  if (
    normalized === "es" ||
    normalized === "en" ||
    normalized === "nl"
  ) {
    return UI[normalized];
  }

  return UI.es;
}