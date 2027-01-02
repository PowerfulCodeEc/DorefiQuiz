import { UI, type UILang } from "./i18n";

export const appTranslations = {
  es: UI.es.app,
  en: UI.en.app,
  nl: UI.nl.app,
} satisfies Record<UILang, typeof UI.es.app>;