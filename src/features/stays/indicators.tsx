import {
  CarFront,
  Coffee,
  Dumbbell,
  PawPrint,
  Star,
  Waves,
  Wifi,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const amenities = {
  wifi: Wifi,
  pool: Waves,
  breakfast: Coffee,
  parking: CarFront,
  fitness: Dumbbell,
  petFriendly: PawPrint,
};

export type Amenity = { kind: keyof typeof amenities; label: string };

export function AmenityIcon({ kind, label }: Amenity) {
  const Icon = amenities[kind];
  return (
    <span className="inline-flex min-w-0 items-center gap-2 text-small text-muted-foreground">
      <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
      <span>{label}</span>
    </span>
  );
}

export type HotelStarRating = 1 | 2 | 3 | 4 | 5;

export function HotelStars({
  stars,
  label,
}: {
  stars: HotelStarRating;
  label: string;
}) {
  return (
    <span
      role="img"
      aria-label={label}
      className="inline-flex gap-0.5 text-primary"
    >
      {Array.from({ length: stars }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className="size-3.5 fill-current"
        />
      ))}
    </span>
  );
}

const statusVariants = {
  HELD: "warning",
  CONFIRMED: "success",
  CANCELLED: "destructive",
  EXPIRED: "neutral",
  COMPLETED: "outline",
} as const;

export type BookingStatus = keyof typeof statusVariants;

export function BookingStatusIndicator({
  status,
  label,
}: {
  status: BookingStatus;
  label: string;
}) {
  return <Badge variant={statusVariants[status]}>{label}</Badge>;
}
