"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const slides = [
  { src: "/images/booknest/hero-coast.webp", position: "object-[54%_center]" },
  { src: "/images/booknest/hero-mountain.webp", position: "object-center" },
  { src: "/images/booknest/hero-desert.webp", position: "object-center" },
];

const reducedMotion = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(update: () => void) {
  const query = window.matchMedia(reducedMotion);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

function prefersReducedMotion() {
  return window.matchMedia(reducedMotion).matches;
}

type SlideState = { current: number; pending: number | null; ready: number[] };

function requestSlide(state: SlideState, index: number): SlideState {
  return state.ready.includes(index) || index === 0
    ? { ...state, current: index, pending: null }
    : { ...state, pending: index };
}

export function HeroSlideshow({ children }: { children: ReactNode }) {
  const t = useTranslations("Homepage");
  const reduce = useSyncExternalStore(
    subscribeToMotion,
    prefersReducedMotion,
    () => false,
  );
  const [paused, setPaused] = useState(false);
  const [state, setState] = useState<SlideState>({
    current: 0,
    pending: null,
    ready: [],
  });
  const playing = !reduce && !paused;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (
        document.visibilityState !== "visible" ||
        window.scrollY >= window.innerHeight
      )
        return;
      setState((old) =>
        old.pending === null
          ? requestSlide(old, (old.current + 1) % slides.length)
          : old,
      );
    }, 9000);
    return () => window.clearInterval(timer);
  }, [playing]);

  function step(direction: number) {
    setPaused(true);
    setState((old) =>
      requestSlide(
        old,
        ((old.pending ?? old.current) + direction + slides.length) %
          slides.length,
      ),
    );
  }

  const buttonClass =
    "size-10 rounded-full border border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground/15";

  return (
    <section
      data-surface="dark"
      className="relative isolate flex min-h-svh flex-col bg-primary text-primary-foreground"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 overflow-hidden"
      >
        {slides.map(
          ({ src, position }, index) =>
            (index === 0 ||
              state.pending === index ||
              state.ready.includes(index)) && (
              <Image
                key={src}
                src={src}
                alt=""
                fill
                sizes="100vw"
                loading="eager"
                fetchPriority={index === 0 ? "high" : "low"}
                onLoad={() =>
                  setState((old) => ({
                    current: old.pending === index ? index : old.current,
                    pending: old.pending === index ? null : old.pending,
                    ready: old.ready.includes(index)
                      ? old.ready
                      : [...old.ready, index],
                  }))
                }
                onError={() =>
                  setState((old) =>
                    old.pending === index ? { ...old, pending: null } : old,
                  )
                }
                data-slide-active={state.current === index}
                className={cn(
                  "object-cover transition-opacity duration-[1600ms] ease-in-out motion-reduce:transition-none",
                  position,
                  state.current === index ? "opacity-100" : "opacity-0",
                )}
              />
            ),
        )}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,25,22,.68)_0%,rgba(10,25,22,.45)_31%,rgba(10,25,22,.47)_59%,rgba(10,25,22,.81)_100%)]" />
      </div>
      <div className="mx-auto flex w-full max-w-[83rem] grow flex-col px-4 pt-[calc(var(--site-header-height)+1.75rem)] pb-4 sm:px-8 sm:pb-6 lg:px-12">
        {children}
        <div
          role="group"
          aria-label={t("slideshow")}
          className="mt-3 flex items-center justify-center gap-2 sm:mt-5"
          onFocus={(event) => {
            if (
              !event.currentTarget.contains(event.relatedTarget) &&
              event.target.matches(":focus-visible")
            )
              setPaused(true);
          }}
        >
          <Button
            variant="ghost"
            size="icon"
            className={buttonClass}
            aria-label={t("previousSlide")}
            onClick={() => step(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <span
            aria-live={playing ? "off" : "polite"}
            className="min-w-12 text-center text-caption tabular-nums"
          >
            <span aria-hidden="true">
              {state.current + 1} / {slides.length}
            </span>
            <span className="sr-only">
              {t("slideCount", {
                current: state.current + 1,
                total: slides.length,
              })}
            </span>
          </span>
          <Button
            variant="ghost"
            size="icon"
            className={buttonClass}
            aria-label={t("nextSlide")}
            onClick={() => step(1)}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
          {!reduce && (
            <Button
              variant="ghost"
              size="icon"
              className={buttonClass}
              aria-label={paused ? t("playSlides") : t("pauseSlides")}
              onClick={() => setPaused((old) => !old)}
            >
              {paused ? (
                <Play aria-hidden="true" />
              ) : (
                <Pause aria-hidden="true" />
              )}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
