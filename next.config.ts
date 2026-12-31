import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import createNextIntlPlugin from "next-intl/plugin";
import { validateGraphQLUrl } from "./src/config/env";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default function config(phase: string): NextConfig {
  validateGraphQLUrl(process.env.NEXT_PUBLIC_GRAPHQL_URL);

  if (phase === PHASE_DEVELOPMENT_SERVER) {
    return withNextIntl({
      ...nextConfig,
      pageExtensions: ["dev.tsx", "tsx", "ts", "jsx", "js"],
    });
  }

  return withNextIntl(nextConfig);
}
