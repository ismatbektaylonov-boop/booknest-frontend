import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/primitives";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function HotelNotFound() {
  const t = await getTranslations("Property");
  return (
    <main id="main-content" tabIndex={-1}>
      <Container className="py-12 sm:py-16">
        <section className="max-w-3xl rounded-lg border border-border bg-surface p-7 sm:p-12">
          <h1 className="font-display text-h2 text-primary">{t("notFound")}</h1>
          <p className="mt-3 text-small text-muted-foreground">
            {t("notFoundCopy")}
          </p>
          <Link
            href="/search"
            className={buttonVariants({ className: "mt-5" })}
          >
            {t("backToSearch")}
          </Link>
        </section>
      </Container>
    </main>
  );
}
