"use client";

import { Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ShareProperty({ name }: { name: string }) {
  const t = useTranslations("Property");
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("");

  async function share() {
    const url = window.location.href;
    setLink("");
    setMessage("");
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: name, url });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }

    try {
      await navigator.clipboard.writeText(url);
      setMessage(t("copied"));
    } catch {
      setLink(url);
    }
  }

  return (
    <div className="relative min-w-0">
      <Button variant="outline" onClick={share}>
        <Share2 aria-hidden="true" /> {t("share")}
      </Button>
      {message && (
        <p role="status" className="mt-1 text-caption text-muted-foreground">
          {message}
        </p>
      )}
      {link && (
        <input
          aria-label={t("shareLink")}
          readOnly
          value={link}
          onFocus={(event) => event.target.select()}
          className="mt-2 block w-full rounded-sm border border-input bg-surface p-2 text-caption"
        />
      )}
    </div>
  );
}
