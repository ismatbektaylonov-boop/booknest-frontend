import { defineRouting } from "next-intl/routing";
import { defaultLocale, supportedLocales } from "./locales";

export const routing = defineRouting({
  locales: supportedLocales,
  defaultLocale,
  localePrefix: "always",
  localeCookie: { maxAge: 60 * 60 * 24 * 180 },
});
