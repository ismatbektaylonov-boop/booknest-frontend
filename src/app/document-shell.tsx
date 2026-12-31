import type { ReactNode } from "react";
import type { Locale } from "@/i18n/locales";
import "@fontsource-variable/inter";
import "@fontsource-variable/playfair-display";
import "@/styles/globals.css";

export function DocumentShell({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return (
    <html lang={locale}>
      <body>{children}</body>
    </html>
  );
}
