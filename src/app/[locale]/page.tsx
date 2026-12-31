import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { BookNestLogo } from "@/components/brand/booknest-logo";
import {
  Container,
  ResponsiveGrid,
  Section,
  SectionHeading,
} from "@/components/layout/primitives";
import { LoadingState } from "@/components/layout/states";
import { LanguageSelector } from "@/components/locale/language-selector";
import { CatalogPreview } from "@/features/catalog/catalog-preview";
import { isLocale } from "@/i18n/locales";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const [homepage, loading] = await Promise.all([
    getTranslations("Homepage"),
    getTranslations("Loading"),
  ]);

  return (
    <main>
      <Container className="max-w-5xl pt-5 sm:pt-8">
        <div className="mb-4 flex justify-end">
          <Suspense>
            <LanguageSelector />
          </Suspense>
        </div>
        <div
          data-surface="dark"
          className="grid min-h-56 place-content-center rounded-lg border border-accent bg-primary px-4 py-10 text-center text-primary-foreground sm:min-h-64"
        >
          <h1>
            <BookNestLogo
              variant="gold"
              size="lg"
              className="flex-wrap justify-center"
            />
          </h1>
          <p className="mt-4 text-body">{homepage("tagline")}</p>
        </div>
        <Section
          aria-labelledby="catalog-heading"
          className="pt-8 sm:pt-10 lg:pt-12"
        >
          <SectionHeading
            id="catalog-heading"
            title={homepage("catalogTitle")}
          />
          <Suspense
            fallback={
              <ResponsiveGrid columns={2}>
                <LoadingState label={loading("catalog")} />
                <LoadingState label={loading("catalog")} />
              </ResponsiveGrid>
            }
          >
            <CatalogPreview locale={locale} />
          </Suspense>
        </Section>
      </Container>
    </main>
  );
}
