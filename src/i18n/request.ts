import { getRequestConfig } from "next-intl/server";
import { defaultLocale, isLocale, type Locale } from "./locales";

const messages = {
  en: () => import("../../messages/en.json"),
  uz: () => import("../../messages/uz.json"),
  ko: () => import("../../messages/ko.json"),
  ru: () => import("../../messages/ru.json"),
  ja: () => import("../../messages/ja.json"),
} satisfies Record<Locale, () => Promise<{ default: unknown }>>;

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = isLocale(requested) ? requested : defaultLocale;

  return { locale, messages: (await messages[locale]()).default };
});
