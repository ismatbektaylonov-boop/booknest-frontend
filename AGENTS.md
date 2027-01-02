<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## BookNest frontend

This project uses the Next.js App Router, React, strict TypeScript, Tailwind CSS through Turbopack, ESLint, Prettier, and npm. Imports starting with `@/` resolve to `src/`.

Keep routes and layouts in `src/app`, startup configuration in `src/config`, locale settings in `src/i18n`, and global styles in `src/styles`. Keep reusable UI in `src/components/ui`, brand and layout primitives in `src/components/brand` and `src/components/layout`, stay presentation in `src/features/stays`, and shared helpers in `src/lib`. Keep GraphQL transport, schema, operations, and generated documents in `src/graphql`. Add `hooks`, `providers`, and `types` under `src/` as real consumers appear. The [README](README.md#architecture) defines each directory's responsibilities and the planned integrations. Use Server Components by default. Add Client Components at the boundaries that need state, event handlers, or browser APIs.

## Environment and checks

Use Node.js 22.13 or newer in the Node.js 22 line and npm. Run `npm ci` and copy `.env.example` to `.env.local`. The public GraphQL URL defaults in the example to `http://localhost:7005/graphql`. Keep backend secrets and database credentials in the backend environment. Commit only the frontend example environment file.

`npm run dev` and `npm start` use port 7006. Run `npm run build` before starting production. The backend uses port 7005 and allows `http://localhost:7006` for local CORS. Use `GET /health` and `GET /health/ready` to check backend liveness and database readiness.

Run `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`, `npm audit`, and `npm audit --omit=dev` before completing changes. Use `npm run format` to format project files.

## Internationalization and GraphQL

Put public pages under `src/app/[locale]`. Use the shared next-intl definitions and navigation helpers in `src/i18n`. Keep English as the fallback for `en`, `uz`, `ko`, `ru`, and `ja`. Preserve the explicit path locale before cookie and browser language detection. Keep all dictionaries aligned and run `npm run i18n:check` for message changes. Preserve the design preview and static assets outside locale redirects.

Use the request-scoped Apollo server client for Server Components and a locale-keyed browser provider for interactive GraphQL queries. Both use validated public configuration and the route locale as `Accept-Language`. Keep the public transport credential-free and preserve request-time, uncached reads for availability and booking information. Show localized error states from machine-readable codes and treat successful empty responses as data.

Run `npm run graphql:schema` against the development backend to refresh the schema, then `npm run graphql:generate` and `npm run graphql:check`. Keep generated files and the schema snapshot in Git so production builds work offline. Run `npm run test:integration` with the checkout's dev server stopped. Use `npm run test:catalog:live` for read-only checks against the existing catalog.

## Homepage and search

Use the localized site layout for the shared header, navigation drawer, and footer. Preserve the homepage hero’s full-bleed viewport composition and keep slideshow playback optional and manual under reduced motion. Document editorial media and image provenance in `IMAGE-ASSETS.md`. Use only backend catalog images on published hotel cards.

Maintain the `/{locale}/search` handoff and documented parameters. Preserve homepage draft fields and applied search parameters when switching locale. Keep filter edits local until submission, use URL history for committed results, and cancel stale autocomplete requests. Use the backend to decide availability and treat empty public results as normal. Any displayed hotel image must match the reviewed provenance registry for that hotel. Keep demo offer labels visible. The account link points to a localized availability notice until authentication is implemented.

## Hotel details and room selection

Keep the localized `/{locale}/hotels/{slug}` route on the public slug contract. Carry dates, guests, rooms, and currency from hotel links and preserve the applied stay when switching language. Use a localized 404 for absent or inaccessible published records. Keep transport failures retryable.

Use the published room catalog before dates are applied, the public dated offers after validation, and a fresh public availability check before displaying a selected quote. Cancel stale checks, honor the hotel-local calendar, keep prices in integer minor units, and render backend-authoritative totals and demo disclosures. Use the typed checkout selection as the future handoff. Keep fixture data in the browser test harness. Show room photographs only when the reviewed registry matches both the hotel and room-type identity.

## Brand

Use Playfair Display for headings and Inter for body and UI text. The approved palette is background `#FAF9F6`, secondary `#EDE8DF`, primary `#183B35`, accent `#C3A36B`, and text `#202724`. Serve type locally and tag multilingual content with its language. Preserve English as the default and support Uzbek, Korean, Russian, and Japanese. Use the transparent PNGs at `public/logos/booknest-green.png` and `public/logos/booknest-gold.png` through BookNestLogo. Use green on light backgrounds and gold on dark backgrounds. Preserve the original proportions and derive any favicon from approved artwork.

## Design system

Use semantic Tailwind tokens from `src/styles/globals.css` for surfaces, text, borders, focus, status, and disabled states. Keep gold mainly for decorative accents. Adapt new shadcn/Radix primitives to the BookNest tokens. The README lists available components and responsive conventions.

Use the Container and responsive grids for mobile-first layout. Provide visible focus, associated labels, accessible names, announced errors, and reduced-motion support. Exercise keyboard behavior and check representative mobile, tablet, and desktop widths. The development-only `/design-system` preview uses illustrative data and is excluded from the production routes. Keep prices in minor units at component boundaries.

## Git workflow

Work on `develop`. Review staged changes for secrets before committing. Stop after the requested local commits and get explicit owner approval before pushing to `origin/develop`. Leave `master` untouched and never force-push.
