import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DocumentShell } from "@/app/document-shell";
import { isLocale } from "@/i18n/locales";

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Homepage" });

  return { title: t("metadataTitle"), description: t("metadataDescription") };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  return (
    <DocumentShell locale={locale}>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </DocumentShell>
  );
}
