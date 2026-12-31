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

type CardImage = {
  src: StaticImageData | string;
  alt: string;
  position?: "center" | "top" | "bottom";
  remote?: boolean;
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
  rating?: { stars: HotelStarRating; label: string };
  price?: Money & { locale: string; unitLabel?: string };
};

export function HotelCard({
  name,
  location,
  image,
  href,
  rating,
  price,
}: HotelCardProps) {
  return (
    <article className="min-w-0">
      <Card className="h-full overflow-hidden">
        {image && <StayImage {...image} />}
        <CardHeader>
          <h3 className="break-words font-display text-h4 text-primary">
            {href ? (
              <a href={href} className="underline-offset-4 hover:underline">
                {name}
              </a>
            ) : (
              name
            )}
          </h3>
          {location && (
            <p className="flex items-center gap-1.5 text-small text-muted-foreground">
              <MapPin aria-hidden="true" className="size-4 shrink-0" />{" "}
              {location}
            </p>
          )}
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          {rating && <HotelStars {...rating} />}
          {price && <PriceDisplay {...price} />}
        </CardContent>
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
