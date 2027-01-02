"use client";

import { Building2, ChevronLeft, ChevronRight, Images } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef, useState, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CatalogPhoto } from "@/features/stays/catalog-media";
import { cn } from "@/lib/utils";

function GalleryFrame({
  photo,
  sizes,
  eager,
  viewer,
}: {
  photo?: CatalogPhoto;
  sizes: string;
  eager?: boolean;
  viewer?: boolean;
}) {
  const t = useTranslations("SearchResults");
  const [failed, setFailed] = useState(false);
  return photo && !failed ? (
    <Image
      src={photo.src}
      alt={photo.alt}
      fill
      sizes={sizes}
      unoptimized={
        viewer || !photo.src.startsWith("https://upload.wikimedia.org/")
      }
      loading={eager ? "eager" : "lazy"}
      referrerPolicy="no-referrer"
      className={viewer ? "object-contain" : "object-cover"}
      onError={() => setFailed(true)}
    />
  ) : (
    <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 bg-linear-to-br from-muted to-secondary px-4 text-center text-primary">
      <Building2 aria-hidden="true" className="size-9" strokeWidth={1.25} />
      <span className="text-small">{t("noImage")}</span>
    </div>
  );
}

function Credit({ photo }: { photo: CatalogPhoto }) {
  const t = useTranslations("SearchResults");
  return (
    <>
      <a href={photo.credit.source} className="underline underline-offset-2">
        {photo.credit.attribution}
      </a>
      {" · "}
      <a
        href={photo.credit.licenseUrl}
        className="underline underline-offset-2"
      >
        {photo.credit.license}
      </a>
      {photo.credit.derivative ? " · " + t("imageDerivative") : null}
    </>
  );
}

export function PropertyGallery({
  name,
  photos,
}: {
  name: string;
  photos: CatalogPhoto[];
}) {
  const t = useTranslations("Property");
  const labels = useTranslations("SearchResults");
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const total = photos.length;
  const current = photos[index];

  function show(event: MouseEvent<HTMLButtonElement>, at: number) {
    opener.current = event.currentTarget;
    setIndex(at);
    setOpen(true);
  }

  function move(step: number) {
    setIndex((value) => (value + step + total) % total);
  }

  if (!total)
    return (
      <div className="relative aspect-[16/7] min-h-40 overflow-hidden rounded-lg border border-border">
        <GalleryFrame sizes="100vw" />
      </div>
    );

  const previews = photos.slice(0, 3);
  return (
    <div className="min-w-0">
      <div
        className={cn(
          "relative grid gap-2 overflow-hidden rounded-lg",
          total > 1 && "sm:grid-cols-[2fr_1fr]",
        )}
      >
        {previews.map((photo, at) => (
          <button
            key={photo.src}
            type="button"
            onClick={(event) => show(event, at)}
            aria-label={t("openPhoto", { number: at + 1 })}
            className={cn(
              "relative min-w-0 overflow-hidden bg-secondary focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ring",
              at === 0
                ? "aspect-[16/10] sm:row-span-2 sm:aspect-[16/9] lg:aspect-[16/8]"
                : "hidden min-h-24 sm:block",
              at === 1 && previews.length === 2 && "sm:row-span-2",
            )}
          >
            <GalleryFrame
              photo={photo}
              sizes={
                at === 0
                  ? "(min-width: 1280px) 850px, (min-width: 640px) 62vw, 94vw"
                  : "(min-width: 1280px) 390px, 34vw"
              }
              eager={at === 0}
            />
          </button>
        ))}
        <Button
          variant="outline"
          className="absolute bottom-3 end-3 shadow-sm sm:bottom-4 sm:end-4"
          onClick={(event) => show(event, 0)}
        >
          <Images aria-hidden="true" /> {t("photos", { count: total })}
        </Button>
      </div>
      <details className="mt-2 text-caption text-muted-foreground">
        <summary className="w-fit cursor-pointer underline-offset-2 hover:underline">
          {labels("imageCredit")}
        </summary>
        <ul className="mt-2 grid gap-1 wrap-break-word">
          {photos.map((photo) => (
            <li key={photo.src}>
              <Credit photo={photo} />
            </li>
          ))}
        </ul>
      </details>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-h-[calc(100dvh-1rem)] max-w-6xl w-[calc(100%-1rem)] p-3 sm:p-5"
          closeLabel={t("close")}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener.current?.focus();
          }}
          onKeyDown={(event) => {
            if (
              total < 2 ||
              (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
            )
              return;
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }}
        >
          <DialogTitle>{name}</DialogTitle>
          <DialogDescription className="mb-3">
            {t("photoPosition", { page: index + 1, count: total })}
          </DialogDescription>
          <div
            className="relative h-[min(54dvh,44rem)] touch-pan-y overflow-hidden rounded-md bg-primary"
            onTouchStart={(event) => {
              const start = event.touches[0];
              touch.current = start
                ? { x: start.clientX, y: start.clientY }
                : null;
            }}
            onTouchEnd={(event) => {
              const start = touch.current;
              const end = event.changedTouches[0];
              touch.current = null;
              if (!start || !end || total < 2) return;
              const x = end.clientX - start.x;
              if (
                Math.abs(x) > 55 &&
                Math.abs(x) > Math.abs(end.clientY - start.y)
              )
                move(x < 0 ? 1 : -1);
            }}
          >
            <GalleryFrame
              key={current?.src}
              photo={current}
              sizes="(min-width: 1152px) 1100px, 96vw"
              viewer
              eager
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="min-w-0 flex-1 wrap-break-word text-caption text-muted-foreground">
              {current && <Credit photo={current} />}
            </p>
            {total > 1 && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={t("previousPhoto")}
                  onClick={() => move(-1)}
                >
                  <ChevronLeft aria-hidden="true" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={t("nextPhoto")}
                  onClick={() => move(1)}
                >
                  <ChevronRight aria-hidden="true" />
                </Button>
              </div>
            )}
          </div>
          <p role="status" className="sr-only">
            {t("photoPosition", { page: index + 1, count: total })}
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
