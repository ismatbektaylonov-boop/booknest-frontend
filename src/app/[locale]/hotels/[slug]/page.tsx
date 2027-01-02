import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Container } from "@/components/layout/primitives";
import { ErrorState } from "@/components/layout/states";
import { getProperty } from "@/features/hotel-details/property-data";
import { isPropertySlug } from "@/features/hotel-details/property-path";
import { PropertyView } from "@/features/hotel-details/property-view";
import { readStay } from "@/features/hotel-details/stay-selection";
import { RetryCatalog } from "@/features/home/retry-catalog";
import { isLocale } from "@/i18n/locales";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/hotels/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Property");
  const result = isPropertySlug(slug) ? await getProperty(slug) : null;
  const hotel =
    result?.ok && result.data.hotelStatus === "ACTIVE" ? result.data : null;
  return {
    title: (hotel?.hotelName ?? t("title")) + " · BookNest",
    description: hotel?.hotelDescription ?? undefined,
  };
}

export default async function HotelPage({
  params,
  searchParams,
}: PageProps<"/[locale]/hotels/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isPropertySlug(slug)) notFound();
  setRequestLocale(locale);
  const [result, query] = await Promise.all([getProperty(slug), searchParams]);

  if (!result.ok) {
    if (["notFound", "forbidden", "unauthorized"].includes(result.error))
      notFound();
    const [t, errors] = await Promise.all([
      getTranslations("Property"),
      getTranslations("Errors"),
    ]);
    return (
      <main id="main-content" tabIndex={-1}>
        <Container className="py-10">
          <ErrorState
            title={t("serviceError")}
            description={errors(result.error)}
            action={<RetryCatalog />}
          />
        </Container>
      </main>
    );
  }
  if (result.data.hotelStatus !== "ACTIVE") notFound();
  const { draft, malformed } = readStay(query);
  return (
    <PropertyView
      hotel={result.data}
      locale={locale}
      initial={draft}
      malformed={malformed}
    />
  );
}
