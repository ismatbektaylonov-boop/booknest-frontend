import Image, { type StaticImageData } from "next/image";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  AmenityIcon,
  HotelStars,
  type Amenity,
  type HotelStarRating,
} from "./indicators";
import { PriceDisplay, type Money } from "./price-display";
import { CatalogCover } from "./catalog-cover";
import type { ImageAttribution } from "./catalog-media";

type CardImage = {
  src: StaticImageData | string;
  alt: string;
  position?: "center" | "top" | "bottom";
  remote?: boolean;
  credit?: ImageAttribution;
};

const imagePositions = {
  center: "object-center",
  top: "object-top",
  bottom: "object-bottom",
};

function StayImage({ src, alt, position = "center", remote }: CardImage) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized={remote}
        referrerPolicy={remote ? "no-referrer" : undefined}
        sizes="(min-width: 1024px) 365px, (min-width: 640px) 45vw, 90vw"
        className={`object-cover ${imagePositions[position]}`}
      />
    </div>
  );
}

type HotelCardProps = {
  name: string;
  location?: string;
  image?: CardImage;
  href?: string;
  nameLink?: ReactNode;
  category?: string;
  amenitySummary?: ReactNode;
  offer?: ReactNode;
  heading?: "h2" | "h3";
  catalogMedia?: {
    fallback?: string;
    creditLabel: string;
    derivativeLabel: string;
    eager?: boolean;
  };
  rating?: { stars: HotelStarRating; label: string };
  price?: Money & { locale: string; unitLabel?: string };
};

export function HotelCard({
  name,
  location,
  image,
  href,
  nameLink,
  category,
  amenitySummary,
  offer,
  heading: Heading = "h3",
  catalogMedia,
  rating,
  price,
}: HotelCardProps) {
  return (
    <article className="min-w-0">
      <Card
        className={
          catalogMedia?.fallback
            ? "flex h-full flex-col overflow-hidden shadow-sm"
            : "h-full overflow-hidden"
        }
      >
        {catalogMedia ? (
          <CatalogCover
            key={String(image?.src ?? "")}
            image={
              image && typeof image.src === "string"
                ? { ...image, src: image.src }
                : undefined
            }
            {...catalogMedia}
          />
        ) : (
          image && <StayImage {...image} />
        )}
        <CardHeader>
          {category && (
            <p className="wrap-break-word text-caption font-semibold tracking-wide text-muted-foreground">
              {category}
            </p>
          )}
          <Heading className="break-words font-display text-h4 text-primary">
            {nameLink ??
              (href ? (
                <a href={href} className="underline-offset-4 hover:underline">
                  {name}
                </a>
              ) : (
                name
              ))}
          </Heading>
          {location && (
            <p className="flex items-center gap-1.5 text-small text-muted-foreground">
              <MapPin aria-hidden="true" className="size-4 shrink-0" />{" "}
              {location}
            </p>
          )}
        </CardHeader>
        <CardContent
          className={`flex flex-wrap items-center justify-between gap-3 ${Heading === "h2" ? "py-3 sm:py-4" : ""}`}
        >
          {rating && <HotelStars {...rating} />}
          {price && <PriceDisplay {...price} />}
        </CardContent>
        {amenitySummary && (
          <CardContent className="pt-0 pb-4 sm:pt-0 sm:pb-4">
            {amenitySummary}
          </CardContent>
        )}
        {offer && (
          <CardFooter className="mt-auto border-t border-border bg-muted/40">
            {offer}
          </CardFooter>
        )}
      </Card>
    </article>
  );
}

type DestinationCardProps = {
  name: string;
  detail: string;
  image: CardImage;
  href?: string;
};

export function DestinationCard({
  name,
  detail,
  image,
  href,
}: DestinationCardProps) {
  return (
    <article className="min-w-0">
      <Card className="h-full overflow-hidden">
        <StayImage {...image} />
        <CardContent className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="break-words font-display text-h4 text-primary">
              {href ? (
                <a href={href} className="underline-offset-4 hover:underline">
                  {name}
                </a>
              ) : (
                name
              )}
            </h3>
            <p className="mt-1 text-small text-muted-foreground">{detail}</p>
          </div>
          {href && (
            <ArrowUpRight
              aria-hidden="true"
              className="size-5 shrink-0 text-primary"
            />
          )}
        </CardContent>
      </Card>
    </article>
  );
}

type RoomOfferCardProps = {
  name: string;
  description: string;
  amenities: readonly Amenity[];
  price: Money & { locale: string; unitLabel?: string };
  action?: ReactNode;
};

export function RoomOfferCard({
  name,
  description,
  amenities,
  price,
  action,
}: RoomOfferCardProps) {
  return (
    <article className="min-w-0">
      <Card className="flex h-full flex-col">
        <CardHeader>
          <h3 className="break-words font-display text-h4 text-primary">
            {name}
          </h3>
          <p className="text-small text-muted-foreground">{description}</p>
        </CardHeader>
        <CardContent className="flex grow flex-wrap content-start gap-x-4 gap-y-2">
          {amenities.map((amenity) => (
            <AmenityIcon key={amenity.kind} {...amenity} />
          ))}
        </CardContent>
        <CardFooter>
          <PriceDisplay {...price} />
          {action}
        </CardFooter>
      </Card>
    </article>
  );
}
