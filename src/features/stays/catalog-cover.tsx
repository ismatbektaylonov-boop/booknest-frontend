"use client";

import { Building2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { ImageAttribution } from "./catalog-media";

export function CatalogCover({
  image,
  fallback,
  creditLabel,
  derivativeLabel,
  eager,
}: {
  image?: { src: string; alt: string; credit?: ImageAttribution };
  fallback?: string;
  creditLabel?: string;
  derivativeLabel?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const cover = failed ? undefined : image;
  if (!cover && !fallback) return null;

  return (
    <figure className="m-0">
      <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
        {cover ? (
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            unoptimized
            loading={eager ? "eager" : "lazy"}
            referrerPolicy="no-referrer"
            sizes="(min-width: 1024px) 420px, (min-width: 640px) 45vw, 90vw"
            className="object-cover"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="absolute inset-0 grid place-content-center justify-items-center gap-2 bg-linear-to-br from-muted to-secondary p-4 text-center text-muted-foreground">
            <Building2
              aria-hidden="true"
              className="size-7 text-primary/70"
              strokeWidth={1.35}
            />
            <span className="text-caption">{fallback}</span>
          </div>
        )}
      </div>
      {cover?.credit && creditLabel && (
        <figcaption className="border-b border-border bg-muted/60 px-4 py-1.5 text-caption text-muted-foreground">
          <details>
            <summary className="w-fit cursor-pointer underline-offset-2 hover:underline">
              {creditLabel}
            </summary>
            <p className="mt-1 wrap-break-word">
              <a
                href={cover.credit.source}
                className="underline underline-offset-2"
              >
                {cover.credit.attribution}
              </a>
              {" · "}
              <a
                href={cover.credit.licenseUrl}
                className="underline underline-offset-2"
              >
                {cover.credit.license}
              </a>
              {cover.credit.derivative && derivativeLabel
                ? " · " + derivativeLabel
                : null}
            </p>
          </details>
        </figcaption>
      )}
    </figure>
  );
}
