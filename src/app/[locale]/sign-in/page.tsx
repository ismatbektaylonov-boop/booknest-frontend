import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Container, Section } from "@/components/layout/primitives";
import { buttonVariants } from "@/components/ui/button";
import { isLocale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/sign-in">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Pages" });
  return { title: t("signInTitle") };
}

export default async function SignInPage() {
  const [t, nav] = await Promise.all([
    getTranslations("Pages"),
    getTranslations("Navigation"),
  ]);
  return (
    <main id="main-content" tabIndex={-1}>
      <Section className="min-h-[46svh]">
        <Container>
          <h1 className="font-display text-h1 text-primary">
            {t("signInTitle")}
          </h1>
          <p className="mt-4 max-w-prose text-body text-muted-foreground">
            {t("signInUnavailable")}
          </p>
          <Link
            href="/search"
            className={buttonVariants({ className: "mt-6" })}
          >
            {nav("search")}
          </Link>
        </Container>
      </Section>
    </main>
  );
}
