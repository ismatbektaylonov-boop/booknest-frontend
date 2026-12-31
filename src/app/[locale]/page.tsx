import { ArrowRight, CalendarCheck, Compass, Languages } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import {
  Container,
  Section,
  SectionHeading,
} from "@/components/layout/primitives";
import { buttonVariants } from "@/components/ui/button";
import retreat from "@/features/design-system/retreat.webp";
import {
  CatalogLoading,
  Destinations,
  DiscoverySection,
  FeaturedHotels,
  StayTypes,
} from "@/features/home/home-catalog";
import { HeroSlideshow } from "@/features/home/hero-slideshow";
import { HotelSearch } from "@/features/hotel-search/hotel-search";
import { readSearch } from "@/features/hotel-search/search-params";
import { GraphQLProvider } from "@/graphql/client/provider";
import { isLocale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export default async function Home({
  params,
  searchParams,
}: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const [homepage, query] = await Promise.all([
    getTranslations("Homepage"),
    searchParams,
  ]);
  const draft = readSearch(query);
  const benefits = [
    {
      Icon: Compass,
      title: homepage("whyDestinations"),
      copy: homepage("whyDestinationsCopy"),
    },
    {
      Icon: Languages,
      title: homepage("whyLanguages"),
      copy: homepage("whyLanguagesCopy"),
    },
    {
      Icon: CalendarCheck,
      title: homepage("whyBooking"),
      copy: homepage("whyBookingCopy"),
    },
  ];

  return (
    <main id="main-content" tabIndex={-1}>
      <HeroSlideshow>
        <div className="grid grow content-center justify-items-center gap-4 py-9 text-center sm:gap-6 md:py-16">
          <h1 className="max-w-[15ch] font-display text-display leading-[1.07] text-balance text-primary-foreground [text-shadow:0_2px_26px_#0b201a]">
            {homepage("heroHeadline")}
          </h1>
          <p className="max-w-[45ch] text-small font-medium text-primary-foreground sm:text-body">
            {homepage("heroSubtitle")}
          </p>
        </div>
        <div id="search" className="scroll-mt-21">
          <GraphQLProvider locale={locale}>
            <HotelSearch
              key={JSON.stringify(draft)}
              initial={draft}
              tone="hero"
            />
          </GraphQLProvider>
        </div>
      </HeroSlideshow>

      <DiscoverySection
        id="destinations"
        title={homepage("destinationsTitle")}
        description={homepage("destinationsDescription")}
      >
        <Suspense fallback={<CatalogLoading />}>
          <Destinations />
        </Suspense>
      </DiscoverySection>

      <DiscoverySection
        id="stay-types"
        title={homepage("staysTitle")}
        description={homepage("staysDescription")}
        shaded
      >
        <Suspense fallback={<CatalogLoading />}>
          <StayTypes />
        </Suspense>
      </DiscoverySection>

      <DiscoverySection id="featured-hotels" title={homepage("featuredTitle")}>
        <Suspense fallback={<CatalogLoading />}>
          <FeaturedHotels />
        </Suspense>
      </DiscoverySection>

      <Section
        id="collection"
        aria-labelledby="collection-heading"
        data-surface="dark"
        className="bg-primary text-primary-foreground"
      >
        <Container className="grid items-center gap-9 md:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div className="max-w-lg py-2 md:py-7">
            <p className="mb-4 text-label font-semibold tracking-wide text-accent">
              {homepage("collectionLabel")}
            </p>
            <h2
              id="collection-heading"
              className="max-w-[13ch] font-display text-h1 text-balance"
            >
              {homepage("collectionTitle")}
            </h2>
            <p className="mt-5 max-w-[42ch] text-body text-primary-foreground/90">
              {homepage("collectionCopy")}
            </p>
            <Link
              href="/#destinations"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "mt-6 border-accent bg-transparent text-accent hover:bg-accent/15",
              )}
            >
              {homepage("viewDestinations")} <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <figure>
            <div className="relative aspect-[6/5] overflow-hidden rounded-sm">
              <Image
                src={retreat}
                alt=""
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="pt-2 text-end text-caption text-primary-foreground/85">
              {homepage("illustrative")}
            </figcaption>
          </figure>
        </Container>
      </Section>

      <Section id="why-booknest" aria-labelledby="why-heading">
        <Container>
          <SectionHeading id="why-heading" title={homepage("whyTitle")} />
          <ul className="grid gap-6 sm:grid-cols-3 xl:gap-10">
            {benefits.map(({ Icon, title, copy }) => (
              <li key={title} className="border-t border-border pt-5">
                <Icon aria-hidden="true" className="mb-4 size-6 text-primary" />
                <h3 className="font-display text-h4 text-primary">{title}</h3>
                <p className="mt-2 max-w-[37ch] text-small text-muted-foreground">
                  {copy}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
    </main>
  );
}
