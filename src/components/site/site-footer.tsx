import { getTranslations } from "next-intl/server";
import { BookNestLogo } from "@/components/brand/booknest-logo";
import { Container } from "@/components/layout/primitives";
import { Link } from "@/i18n/navigation";

export async function SiteFooter() {
  const t = await getTranslations("Footer");
  const groups = [
    {
      title: t("explore"),
      links: [
        { href: "/#destinations", text: t("destinations") },
        { href: "/#stay-types", text: t("stayTypes") },
        { href: "/search", text: t("search") },
      ],
    },
    {
      title: t("booknest"),
      links: [
        { href: "/#collection", text: t("collection") },
        { href: "/#why-booknest", text: t("about") },
      ],
    },
    {
      title: t("support"),
      links: [
        { href: "/help", text: t("help") },
        { href: "/sign-in", text: t("signIn") },
      ],
    },
  ];

  return (
    <footer data-surface="dark" className="bg-primary text-primary-foreground">
      <Container className="pt-12 pb-7 md:pt-16">
        <div className="grid gap-10 md:grid-cols-[1fr_1.45fr] xl:gap-20">
          <div className="grid content-start gap-4">
            <Link href="/" className="w-fit">
              <BookNestLogo variant="gold" />
            </Link>
            <p className="max-w-[30ch] text-small text-primary-foreground/90">
              {t("description")}
            </p>
          </div>
          <nav
            aria-label={t("navigation")}
            className="grid grid-cols-2 gap-7 sm:grid-cols-3"
          >
            {groups.map(({ title, links }) => (
              <div key={title} className="min-w-0">
                <h2 className="mb-3 font-display text-h5 text-accent">
                  {title}
                </h2>
                <ul className="grid gap-2">
                  {links.map(({ href, text }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="inline-flex min-h-8 items-center text-small underline-offset-4 hover:underline"
                      >
                        {text}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-10 border-t border-primary-foreground/25 pt-5 text-caption text-primary-foreground/80">
          {t("copyright", { year: new Date().getUTCFullYear() })}
        </div>
      </Container>
    </footer>
  );
}
