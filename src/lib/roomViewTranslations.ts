import { UI, type UILang } from "./i18n";

export const roomViewTranslations = {
  es: UI.es.lobby,
  en: UI.en.lobby,
  nl: UI.nl.lobby,
} satisfies Record<UILang, typeof UI.es.lobby>;