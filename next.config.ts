import type { NextConfig } from "next";
import { validateGraphQLUrl } from "./src/config/env";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default function config(): NextConfig {
  validateGraphQLUrl(process.env.NEXT_PUBLIC_GRAPHQL_URL);
  return nextConfig;
}
