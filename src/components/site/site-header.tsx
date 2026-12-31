"use client";

import { Menu, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense, useSyncExternalStore } from "react";
import { BookNestLogo } from "@/components/brand/booknest-logo";
import { LanguageSelector } from "@/components/locale/language-selector";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

function subscribeToScroll(update: () => void) {
  window.addEventListener("scroll", update, { passive: true });
  return () => window.removeEventListener("scroll", update);
}

function isScrolled() {
  return window.scrollY > 32;
}

export function SiteHeader() {
  const t = useTranslations("Navigation");
  const home = usePathname() === "/";
  const scrolled = useSyncExternalStore(
    subscribeToScroll,
    isScrolled,
    () => false,
  );
  const overlay = home && !scrolled;
  const navigation = [
    { href: "/", label: t("home") },
    { href: "/#destinations", label: t("destinations") },
    { href: "/search", label: t("search") },
    { href: "/#collection", label: t("collection") },
    { href: "/help", label: t("help") },
    { href: "/sign-in", label: t("signIn") },
  ];

  return (
    <header
      data-surface={overlay ? "dark" : undefined}
      data-navbar-tone={overlay ? "overlay" : "ivory"}
      className={cn(
        "sticky top-0 z-40 h-[var(--site-header-height)] border-b transition-colors duration-300 motion-reduce:transition-none",
        home && "-mb-[var(--site-header-height)]",
        overlay
          ? "border-primary-foreground/30 text-primary-foreground"
          : "border-border bg-background/95 text-primary backdrop-blur-md",
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-primary"
      >
        {t("skip")}
      </a>
      <nav
        aria-label={t("primary")}
        className="mx-auto grid h-full max-w-[100rem] grid-cols-[1fr_auto_1fr] items-center gap-1 px-3 sm:gap-4 sm:px-8 xl:px-13"
      >
        <div className="flex items-center gap-1 sm:gap-4 lg:gap-7">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                className="min-w-10 gap-2 px-2.5 text-inherit lg:px-3 hover:bg-foreground/10 data-[state=open]:bg-foreground/10"
                aria-label={t("menu")}
              >
                <Menu aria-hidden="true" />
                <span className="hidden lg:inline">{t("menu")}</span>
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="bg-background px-7 pt-8 sm:px-10"
              closeLabel={t("closeMenu")}
            >
              <BookNestLogo />
              <SheetTitle className="mt-10">{t("menu")}</SheetTitle>
              <SheetDescription className="sr-only">
                {t("menuDescription")}
              </SheetDescription>
              <nav aria-label={t("drawer")} className="mt-5 grid">
                {navigation.map(({ href, label }) => (
                  <SheetClose asChild key={href}>
                    <Link
                      href={href}
                      className="border-b border-border py-4 font-display text-h5 text-primary hover:underline"
                    >
                      {label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
          <Link
            href="/#destinations"
            className="hidden min-h-10 items-center gap-1.5 text-label font-semibold underline-offset-4 hover:underline md:inline-flex"
          >
            {t("destinations")}
          </Link>
        </div>

        <Link
          href="/"
          aria-label={t("brandHome")}
          className="flex h-12 items-center"
        >
          <BookNestLogo variant={overlay ? "gold" : "primary"} />
        </Link>

        <div className="flex items-center justify-end gap-0.5 sm:gap-2 lg:gap-4">
          <Suspense>
            <LanguageSelector overlay={overlay} />
          </Suspense>
          <Link
            href="/sign-in"
            aria-label={t("signIn")}
            className={cn(
              "inline-flex min-h-10 min-w-9 items-center justify-center rounded-sm px-2 text-label font-semibold underline-offset-4 hover:underline sm:min-w-0 sm:px-3",
              overlay && "sm:border sm:border-primary-foreground/50",
            )}
          >
            <UserRound className="size-4 sm:hidden" aria-hidden="true" />
            <span className="hidden sm:inline">{t("signIn")}</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
