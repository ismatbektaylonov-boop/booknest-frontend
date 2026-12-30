import Image from "next/image";
import { BookNestLogo } from "@/components/brand/booknest-logo";
import {
  Container,
  PageHeader,
  ResponsiveGrid,
  Section,
  SectionHeading,
} from "@/components/layout/primitives";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/layout/states";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  DestinationCard,
  HotelCard,
  RoomOfferCard,
} from "@/features/stays/cards";
import { BookingStatusIndicator } from "@/features/stays/indicators";
import { InteractionPreview } from "./interactive";
import retreat from "./retreat.webp";

const sections = [
  { id: "brand", label: "Brand" },
  { id: "typography", label: "Typography" },
  { id: "controls", label: "Controls" },
  { id: "patterns", label: "Patterns" },
] as const;

const palette = [
  ["Background", "#FAF9F6", "bg-background text-foreground"],
  ["Secondary", "#EDE8DF", "bg-secondary text-foreground"],
  ["Deep Green", "#183B35", "bg-primary text-primary-foreground"],
  ["Champagne Gold", "#C3A36B", "bg-accent text-accent-foreground"],
  ["Text", "#202724", "bg-foreground text-background"],
] as const;

const typeScale = [
  ["Display", "text-display"],
  ["Heading 1", "text-h1"],
  ["Heading 2", "text-h2"],
  ["Heading 3", "text-h3"],
  ["Heading 4", "text-h4"],
  ["Heading 5", "text-h5"],
  ["Heading 6", "text-h6"],
] as const;

const languageSamples = [
  { lang: "en", name: "English", text: "Discover somewhere new" },
  { lang: "uz", name: "O‘zbekcha", text: "Yangi joylarni kashf eting" },
  { lang: "ko", name: "한국어", text: "새로운 여행지를 만나보세요" },
  { lang: "ru", name: "Русский", text: "Откройте для себя новые места" },
  { lang: "ja", name: "日本語", text: "新しい旅先を見つけましょう" },
] as const;

const nightly = {
  locale: "en",
  currency: "EUR",
  currencyMinorUnits: 2,
  unitLabel: "per night",
};

export function DesignSystemPreview() {
  return (
    <>
      <a
        href="#main-content"
        className="fixed start-5 top-3 z-60 -translate-y-24 rounded-md bg-surface px-4 py-2 text-primary focus:translate-y-0"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <Container className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 sm:min-h-17">
          <BookNestLogo size="sm" />
          <nav
            aria-label="Design system sections"
            className="order-3 flex w-full justify-between gap-x-2 sm:order-0 sm:w-auto sm:gap-x-5"
          >
            {sections.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                className="inline-flex min-h-10 items-center rounded-sm px-1 text-caption font-semibold text-primary underline-offset-4 hover:underline sm:text-small"
              >
                {label}
              </a>
            ))}
          </nav>
          <span className="text-caption text-muted-foreground">
            Development preview
          </span>
        </Container>
      </header>
      <main id="main-content" tabIndex={-1}>
        <Container className="pt-5 sm:pt-8">
          <div
            data-surface="dark"
            className="grid overflow-hidden rounded-lg bg-primary text-primary-foreground md:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)]"
          >
            <PageHeader
              title="Design system"
              description="Brand, typography and reusable components for BookNest."
              className="px-6 py-10 sm:px-10 md:min-h-[25rem] lg:px-14 lg:py-14"
            >
              <span aria-hidden="true" className="h-px w-12 bg-accent" />
            </PageHeader>
            <div className="relative min-h-48 sm:min-h-60 md:min-h-full">
              <Image
                src={retreat}
                alt="Illustrative limestone retreat with olive trees and a long courtyard pool"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover object-center"
                preload
              />
            </div>
          </div>
        </Container>

        <Container>
          <Section id="brand" aria-labelledby="brand-heading">
            <SectionHeading
              id="brand-heading"
              title="Brand essentials"
              description="A warm neutral palette, anchored by Deep Green and finished with Champagne Gold."
            />
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {palette.map(([name, value, swatch]) => (
                <li
                  key={name}
                  className={`flex min-h-27 min-w-0 flex-col justify-end gap-0.5 rounded-md border border-border p-3.5 sm:min-h-32 sm:p-4 ${swatch}`}
                >
                  <span className="text-label font-semibold">{name}</span>
                  <code className="text-caption tabular-nums">{value}</code>
                </li>
              ))}
            </ul>
            <ResponsiveGrid columns={2} className="mt-5">
              <div className="grid min-h-23 grid-cols-[1fr_auto] items-center gap-3 rounded-md border border-border bg-surface p-4 sm:px-5">
                <BookNestLogo variant="primary" />
                <BookNestLogo
                  variant="primary"
                  size="sm"
                  showWordmark={false}
                />
                <p className="col-span-2 text-caption text-muted-foreground">
                  Deep Green on a light surface
                </p>
              </div>
              <div className="grid min-h-23 grid-cols-[1fr_auto] items-center gap-3 rounded-md bg-primary p-4 sm:px-5">
                <BookNestLogo variant="gold" />
                <BookNestLogo variant="gold" size="sm" showWordmark={false} />
                <p className="col-span-2 text-caption text-primary-foreground">
                  Champagne Gold on Deep Green
                </p>
              </div>
            </ResponsiveGrid>
          </Section>
          <Separator />

          <Section id="typography" aria-labelledby="typography-heading">
            <SectionHeading id="typography-heading" title="Typography" />
            <ResponsiveGrid columns={2} className="items-start">
              <Card>
                <CardContent className="grid gap-4">
                  <h3 className="text-label font-semibold text-muted-foreground">
                    Playfair Display
                  </h3>
                  {typeScale.map(([label, size]) => (
                    <div
                      key={label}
                      className="grid gap-1 border-b border-border pb-3 last:border-b-0 last:pb-0"
                    >
                      <span className="text-caption text-muted-foreground">
                        {label}
                      </span>
                      <p
                        className={`break-words font-display text-primary ${size}`}
                      >
                        A place to stay
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Card>
                <CardContent className="grid gap-5">
                  <h3 className="text-label font-semibold text-muted-foreground">
                    Inter
                  </h3>
                  <div className="grid gap-2">
                    <p className="text-body">
                      Body text for descriptions, instructions, and longer
                      reading.
                    </p>
                    <p className="text-small">
                      Small text for supporting details.
                    </p>
                    <p className="text-label font-semibold">
                      Labels for form controls
                    </p>
                    <p className="text-caption text-muted-foreground">
                      Captions and image credits
                    </p>
                  </div>
                  <Separator />
                  <ul className="grid gap-3">
                    {languageSamples.map(({ lang, name, text }) => (
                      <li key={lang} lang={lang} className="grid gap-0.5">
                        <span className="text-caption text-muted-foreground">
                          {name}
                        </span>
                        <span className="font-display text-h5 text-primary">
                          {text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </ResponsiveGrid>
          </Section>
          <Separator />

          <Section id="controls" aria-labelledby="controls-heading">
            <SectionHeading
              id="controls-heading"
              title="Interactive components"
            />
            <InteractionPreview />
          </Section>
          <Separator />

          <Section id="patterns" aria-labelledby="patterns-heading">
            <SectionHeading
              id="patterns-heading"
              title="Booking patterns"
              description="Development-only examples for hotel discovery, room offers and booking states."
            />
            <ResponsiveGrid>
              <HotelCard
                name="Illustrative hotel"
                location="Hillside retreat"
                image={{
                  src: retreat,
                  alt: "Pool and limestone guest rooms in a fictional retreat",
                }}
                rating={{ stars: 4, label: "Four-star example" }}
                price={{ ...nightly, amountMinor: 24900 }}
              />
              <DestinationCard
                name="Illustrative destination"
                detail="A quiet Mediterranean hillside"
                image={{
                  src: retreat,
                  alt: "Limestone architecture and olive trees on a fictional hillside",
                  position: "top",
                }}
              />
              <RoomOfferCard
                name="Terrace room"
                description="Illustrative offer for two guests with a private terrace."
                amenities={[
                  { kind: "wifi", label: "Wi-Fi" },
                  { kind: "breakfast", label: "Breakfast" },
                ]}
                price={{ ...nightly, amountMinor: 18450 }}
              />
            </ResponsiveGrid>
            <div
              className="my-5 flex flex-wrap gap-2"
              aria-label="Booking status examples"
              role="group"
            >
              <BookingStatusIndicator status="HELD" label="Held" />
              <BookingStatusIndicator status="CONFIRMED" label="Confirmed" />
              <BookingStatusIndicator status="CANCELLED" label="Cancelled" />
              <BookingStatusIndicator status="EXPIRED" label="Expired" />
              <BookingStatusIndicator status="COMPLETED" label="Completed" />
            </div>
            <ResponsiveGrid>
              <LoadingState label="Loading stay examples" />
              <EmptyState
                title="No stays found"
                description="Try a different destination or date range."
              />
              <ErrorState
                title="Availability unavailable"
                description="Check your connection and try again."
              />
            </ResponsiveGrid>
          </Section>
        </Container>
      </main>
      <footer
        data-surface="dark"
        className="bg-primary text-primary-foreground"
      >
        <Container className="flex flex-wrap items-center justify-between gap-3 py-7">
          <BookNestLogo variant="gold" size="sm" />
          <p className="text-caption">Development preview</p>
        </Container>
      </footer>
    </>
  );
}
