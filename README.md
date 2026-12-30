# BookNest frontend

BookNest is an international hotel booking platform. The frontend includes the branded starter page and a development-only design system preview.

## Local setup

Use Node.js 22.13 or newer in the Node.js 22 line and npm.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open [http://localhost:7006](http://localhost:7006). Development and production both use port 7006. Stop the development server before running `npm run build` and `npm start` to serve a production build on the same port.

## Environment and backend

| Variable                  | Local value                     |
| ------------------------- | ------------------------------- |
| `NEXT_PUBLIC_GRAPHQL_URL` | `http://localhost:7005/graphql` |

Set this variable in `.env.local` or the deployment environment before running Next.js commands. Configuration loading requires an absolute HTTP(S) endpoint with no embedded credentials, query string, or fragment. Next.js can expose `NEXT_PUBLIC_` values to the browser and inline them at build time. Keep MongoDB credentials, JWT secrets, and other backend credentials in the backend environment or secret manager. Git tracks `.env.example` and ignores private environment files.

The NestJS backend runs separately from the sibling `booknest-backend` directory. Its [README](https://github.com/ismatbektaylonov-boop/booknest-backend) covers setup and GraphQL operations. Check liveness at `http://localhost:7005/health` and MongoDB readiness at `http://localhost:7005/health/ready`. GraphQL uses `POST http://localhost:7005/graphql` and the backend's local CORS origin is `http://localhost:7006`. The starter page renders independently of the backend.

## Architecture

The foundation uses the Next.js App Router, React, strict TypeScript, Tailwind CSS with Turbopack, ESLint, and Prettier. The `@/*` alias resolves to `src/*`. Pages and layouts are Server Components by default. Use Client Components for state, browser APIs, and event handlers.

| Directory        | Responsibility                                 |
| ---------------- | ---------------------------------------------- |
| `src/app`        | App Router routes, layouts, and route metadata |
| `src/config`     | Environment validation and application config  |
| `src/i18n`       | Locale definitions                             |
| `src/styles`     | Global CSS and brand tokens                    |
| `src/components` | Shared UI components                           |
| `src/features`   | Domain code for search, hotels, and bookings   |
| `src/graphql`    | GraphQL operations and generated types         |
| `src/hooks`      | Shared React hooks                             |
| `src/lib`        | Shared utilities and integration helpers       |
| `src/providers`  | App-wide React providers                       |
| `src/types`      | Shared types used across features              |

Add directories as their first modules are needed. The locale list includes English (`en`, default), Uzbek (`uz`), Korean (`ko`), Russian (`ru`), and Japanese (`ja`). This phase uses English for the document language.

The design system uses shadcn/ui conventions, Radix primitives, and Lucide React. Later phases will add Apollo Client and GraphQL Code Generator, next-intl, Zustand, Motion, React Hook Form and Zod, and Vitest and Playwright.

## Brand

| Role       | Value     |
| ---------- | --------- |
| Background | `#FAF9F6` |
| Secondary  | `#EDE8DF` |
| Primary    | `#183B35` |
| Accent     | `#C3A36B` |
| Text       | `#202724` |

Playfair Display is used for headings and Inter for body and UI text. Both font families are served locally and include Cyrillic subsets. Language-tagged Korean and Japanese text uses local platform font stacks for Hangul and Japanese glyphs. Apply the appropriate `lang` attribute to language changes. Use `font-display` with `text-display` or `text-h1` through `text-h6`. Use `text-body`, `text-small`, `text-label`, and `text-caption` for UI and supporting text. Use heading elements according to the page outline.

Use the green variant of `BookNestLogo` on light surfaces and the gold variant on dark surfaces. Set `showWordmark={false}` for an icon-only presentation and use `sm`, `md`, or `lg` for contextual sizing. The image keeps its source proportions and gets an accessible name in icon-only mode. The component uses the approved transparent files at `public/logos/booknest-green.png` and `public/logos/booknest-gold.png`. The favicon contains 16px, 32px, and 48px renders of the green logo on its original transparent canvas.

## Design system

Run `npm run dev` and open [the design system preview](http://localhost:7006/design-system). Its development-only route is omitted from production builds and public navigation. Illustrative prices, stay details, and photography live with the preview and are independent of the backend.

`src/styles/globals.css` defines the brand hex values once and maps them to semantic Tailwind v4 tokens. Use `background`, `surface`, `foreground`, `muted-foreground`, `border`, `input`, `ring`, `primary`, and paired foreground tokens. Use `destructive`, `warning`, and `success` with their matching surfaces. Inactive controls use `disabled` and `disabled-foreground`. Use Champagne Gold for trim, selected decorative details, and high-contrast accents on Deep Green.

| Location                | Inventory                                                                                                                                                 |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/ui`     | Button, Input, Textarea, Label, Select, Checkbox, Radio Group, Card, Badge, Dialog, Dropdown Menu, Sheet, Separator, Skeleton, Tooltip, Alert, Pagination |
| `src/components/layout` | Container, Section, SectionHeading, ResponsiveGrid, PageHeader, EmptyState, ErrorState, LoadingState                                                      |
| `src/features/stays`    | Hotel, Destination and Room Offer cards, PriceDisplay, HotelStars, AmenityIcon and BookingStatusIndicator                                                 |

The shadcn registry configuration is in `components.json`. Keep component styles tied to semantic tokens when adapting additional registry items. Use Container for the 80rem-wide layout with 20px, 32px, and 48px gutters. ResponsiveGrid starts at one column and grows at the Tailwind breakpoints. Section supplies mobile-first vertical rhythm. Keep actions and labels usable at narrow widths and let copy wrap.

Use accessible names for icon-only controls, associated labels for fields, and `aria-describedby` for field error messages. Keep keyboard focus visible and pair status colors with text or icons that have accessible names. Give each modal a title and description, preserve focus return, and respect reduced-motion preferences. Use typed amounts in minor units and supply the backend currency precision and the active locale to PriceDisplay.

## Development commands

| Command                | Purpose                                   |
| ---------------------- | ----------------------------------------- |
| `npm run dev`          | Start development on port 7006            |
| `npm run build`        | Create the production build               |
| `npm start`            | Serve the production build on port 7006   |
| `npm run lint`         | Run ESLint                                |
| `npm run typecheck`    | Generate route types and check TypeScript |
| `npm run format`       | Format project files with Prettier        |
| `npm run format:check` | Check formatting                          |
| `npm audit`            | Audit all dependencies                    |
| `npm audit --omit=dev` | Audit production dependencies             |

## Git workflow

Work on `develop`. Run the verification commands and review staged changes for secrets before committing locally. Stop after the local commit and get explicit owner approval to push to `origin/develop`. Leave `master` untouched and never force-push.
