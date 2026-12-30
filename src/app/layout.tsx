import type { Metadata } from "next";
import { defaultLocale } from "@/i18n/locales";
import "@fontsource-variable/inter";
import "@fontsource-variable/playfair-display";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "BookNest",
  description: "BookNest is an international hotel booking platform.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={defaultLocale}>
      <body>{children}</body>
    </html>
  );
}
