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

Keep routes and layouts in `src/app`, startup configuration in `src/config`, locale settings in `src/i18n`, and global styles in `src/styles`. Keep reusable UI in `src/components/ui`, brand and layout primitives in `src/components/brand` and `src/components/layout`, stay presentation in `src/features/stays`, and shared helpers in `src/lib`. Add `graphql`, `hooks`, `providers`, and `types` under `src/` as real consumers appear. The [README](README.md#architecture) defines each directory's responsibilities and the planned integrations. Use Server Components by default. Add Client Components at the boundaries that need state, event handlers, or browser APIs.

## Environment and checks

Use Node.js 22.13 or newer in the Node.js 22 line and npm. Run `npm ci` and copy `.env.example` to `.env.local`. The public GraphQL URL defaults in the example to `http://localhost:7005/graphql`. Keep backend secrets and database credentials in the backend environment. Commit only the frontend example environment file.

`npm run dev` and `npm start` use port 7006. Run `npm run build` before starting production. The backend uses port 7005 and allows `http://localhost:7006` for local CORS. Use `GET /health` and `GET /health/ready` to check backend liveness and database readiness.

Run `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`, `npm audit`, and `npm audit --omit=dev` before completing the foundation. Use `npm run format` to format project files.

## Brand

Use Playfair Display for headings and Inter for body and UI text. The approved palette is background `#FAF9F6`, secondary `#EDE8DF`, primary `#183B35`, accent `#C3A36B`, and text `#202724`. Serve type locally and tag multilingual content with its language. Preserve English as the default and support Uzbek, Korean, Russian, and Japanese. Use the transparent PNGs at `public/logos/booknest-green.png` and `public/logos/booknest-gold.png` through BookNestLogo. Use green on light backgrounds and gold on dark backgrounds. Preserve the original proportions and derive any favicon from approved artwork.

## Design system

Use semantic Tailwind tokens from `src/styles/globals.css` for surfaces, text, borders, focus, status, and disabled states. Keep gold mainly for decorative accents. Adapt new shadcn/Radix primitives to the BookNest tokens. The README lists available components and responsive conventions.

Use the Container and responsive grids for mobile-first layout. Provide visible focus, associated labels, accessible names, announced errors, and reduced-motion support. Exercise keyboard behavior and check representative mobile, tablet, and desktop widths. The development-only `/design-system` preview uses illustrative data and is excluded from the production routes. Keep prices in minor units at component boundaries.

## Git workflow

Work on `develop`. Review staged changes for secrets before committing. Stop after the requested local commits and get explicit owner approval before pushing to `origin/develop`. Leave `master` untouched and never force-push.
