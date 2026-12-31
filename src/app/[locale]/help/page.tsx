import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Container, Section } from "@/components/layout/primitives";
import { isLocale } from "@/i18n/locales";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/help">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Pages" });
  return { title: t("helpTitle") + " · BookNest" };
}

export default async function HelpPage() {
  const t = await getTranslations("Pages");
  return (
    <main id="main-content" tabIndex={-1}>
      <Section className="min-h-[46svh]">
        <Container>
          <h1 className="font-display text-h1 text-primary">
            {t("helpTitle")}
          </h1>
          <div className="mt-7 grid max-w-3xl gap-6">
            <div>
              <h2 className="font-display text-h3 text-primary">
                {t("helpSearch")}
              </h2>
              <p className="mt-2 text-body text-muted-foreground">
                {t("helpSearchCopy")}
              </p>
            </div>
            <div>
              <h2 className="font-display text-h3 text-primary">
                {t("helpLanguage")}
              </h2>
              <p className="mt-2 text-body text-muted-foreground">
                {t("helpLanguageCopy")}
              </p>
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}
