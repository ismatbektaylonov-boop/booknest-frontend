"use client";

import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";

export function RetryCatalog() {
  const t = useTranslations("Common");
  const router = useRouter();
  const [loading, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      loading={loading}
      onClick={() => startTransition(router.refresh)}
    >
      {t("retry")}
    </Button>
  );
}
