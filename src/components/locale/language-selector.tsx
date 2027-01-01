"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { localeNames, supportedLocales } from "@/i18n/locales";
import { Link, usePathname } from "@/i18n/navigation";

export function LanguageSelector({ overlay = false }: { overlay?: boolean }) {
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations("LanguageSelector");
  const query = Object.fromEntries(
    Array.from(new Set(searchParams.keys()), (key) => [
      key,
      searchParams.getAll(key),
    ]),
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={
            overlay
              ? "min-w-10 px-2 text-primary-foreground hover:bg-foreground/15"
              : "min-w-10 px-2"
          }
          aria-label={t("changeLanguage", { language: localeNames[locale] })}
        >
          <Globe aria-hidden="true" />
          <span className="hidden sm:inline" lang={locale}>
            {localeNames[locale]}
          </span>
          <ChevronDown aria-hidden="true" className="hidden sm:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" aria-label={t("languages")}>
        {supportedLocales.map((language) => (
          <DropdownMenuItem asChild key={language}>
            <Link
              href={{ pathname, query }}
              locale={language}
              prefetch={false}
              lang={language}
              hrefLang={language}
              aria-current={language === locale ? "true" : undefined}
              className="justify-between"
            >
              {localeNames[language]}
              {language === locale && <Check aria-hidden="true" />}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
