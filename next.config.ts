import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import createNextIntlPlugin from "next-intl/plugin";
import { validateGraphQLUrl } from "./src/config/env";
import { getMediaOrigin } from "./src/config/media";
import imageCredits from "./src/features/stays/image-credits.json";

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

  const mediaOrigin = getMediaOrigin(
    process.env.NEXT_PUBLIC_GRAPHQL_URL,
    process.env.NEXT_PUBLIC_MEDIA_BASE_URL,
  );
  const config: NextConfig = {
    ...nextConfig,
    images: {
      maximumRedirects: 0,
      remotePatterns: [
        ...Object.keys(imageCredits)
          .filter((source) => source.startsWith("https://"))
          .map((source) => new URL(source)),
        ...(mediaOrigin
          ? Object.keys(imageCredits)
              .filter((source) => /^\/uploads\/(hotels|rooms)\//.test(source))
              .map((source) => new URL(source, mediaOrigin))
          : []),
      ],
    },
  };

  if (phase === PHASE_DEVELOPMENT_SERVER) {
    return withNextIntl({
      ...config,
      pageExtensions: ["dev.tsx", "tsx", "ts", "jsx", "js"],
    });
  }

  return withNextIntl(config);
}
