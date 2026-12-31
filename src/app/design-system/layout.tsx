import type { ReactNode } from "react";
import { DocumentShell } from "@/app/document-shell";
import { defaultLocale } from "@/i18n/locales";

export default function DesignSystemLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <DocumentShell locale={defaultLocale}>{children}</DocumentShell>;
}
