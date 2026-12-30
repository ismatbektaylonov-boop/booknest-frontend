import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DesignSystemPreview } from "@/features/design-system/preview";

export const metadata: Metadata = {
  title: "Design system · BookNest",
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <DesignSystemPreview />;
}
