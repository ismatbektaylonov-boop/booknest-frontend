export const defaultLocale = "en";
export const supportedLocales = [
  defaultLocale,
  "uz",
  "ko",
  "ru",
  "ja",
] as const;

export type Locale = (typeof supportedLocales)[number];

export const localeNames: Record<Locale, string> = {
  en: "English",
  uz: "O‘zbekcha",
  ko: "한국어",
  ru: "Русский",
  ja: "日本語",
};

export function isLocale(value: string | undefined): value is Locale {
  return supportedLocales.some((locale) => locale === value);
}
