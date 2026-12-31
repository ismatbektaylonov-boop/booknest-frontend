# BookNest frontend

BookNest is an international hotel booking platform. The frontend includes a localized homepage, hotel discovery, and a development-only design system preview.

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

The NestJS backend runs separately from the sibling `booknest-backend` directory. Its [README](https://github.com/ismatbektaylonov-boop/booknest-backend) covers setup and GraphQL operations. Check liveness at `http://localhost:7005/health` and MongoDB readiness at `http://localhost:7005/health/ready`. GraphQL uses `POST http://localhost:7005/graphql` and the backend's local CORS origin is `http://localhost:7006`. The homepage reads featured destinations, stay categories, and featured hotels at request time. It provides localized loading, empty, and retryable error states when catalog data is unavailable.

## Architecture

The foundation uses the Next.js App Router, React, strict TypeScript, Tailwind CSS with Turbopack, ESLint, and Prettier. The `@/*` alias resolves to `src/*`. Pages and layouts are Server Components by default. Use Client Components for state, browser APIs, and event handlers.

| Directory        | Responsibility                                  |
| ---------------- | ----------------------------------------------- |
| `src/app`        | App Router routes, layouts, and route metadata  |
| `src/config`     | Environment validation and application config   |
| `src/i18n`       | Locale routing, message loading, and navigation |
| `src/styles`     | Global CSS and brand tokens                     |
| `src/components` | Shared UI components                            |
| `src/features`   | Domain code for search, hotels, and bookings    |
| `src/graphql`    | GraphQL operations and generated types          |
| `src/hooks`      | Shared React hooks                              |
| `src/lib`        | Shared utilities and integration helpers        |
| `src/providers`  | App-wide React providers                        |
| `src/types`      | Shared types used across features               |

Add directories as their first modules are needed. The design system uses shadcn/ui conventions, Radix primitives, and Lucide React.

## Internationalization

The App Router uses `src/app/[locale]` for public pages. Supported routes are `/en`, `/uz`, `/ko`, `/ru`, and `/ja`. The localized root layout sets the HTML language and page metadata. English is the fallback.

The Next.js proxy and next-intl prefer the explicit URL locale, then the `NEXT_LOCALE` cookie, then a supported match to the browser's `Accept-Language` header. A root request with no match redirects to `/en`. An unsupported language prefix such as `/fr` returns HTTP 404. API routes, framework assets, files such as the favicon and logos, and the development preview bypass locale redirects.

Use the navigation helpers from `@/i18n/navigation` for localized links. The shared language selector preserves the current pathname and query parameters, including repeated values, and remembers the selection for up to 180 days in the browser's locale cookie. It presents each language by its native name.

Keep English and the four translated dictionaries in `messages/` aligned by namespace and key. Use ICU syntax for interpolations and plurals. next-intl types message keys against the English dictionary at compile time. Run `npm run i18n:check` to check key parity and format the initial interpolated and plural messages in all five languages.

## GraphQL integration

The server client uses Apollo's official Next.js integration to create one client per React Server Component request. Interactive destination suggestions use a separate browser client scoped to the locale. Changing locale remounts the provider and creates a new normalized cache, including when localized records share the same IDs. Catalog, suggestions, and search use request-time rendering, Apollo `no-cache`, and HTTP `no-store`. Both transports send `Accept-Language` from the current route and omit credentials. Future authentication will need a session-scoped browser cache and a server-only credential mechanism.

Public catalog queries cover countries, featured countries, cities, featured cities, categories, amenities, hotels, and featured hotels. Search suggestions, hotel search, room offers, and availability checks use typed documents in `src/graphql/operations`. Pass date-only stay inputs and let the backend apply visibility, capacity, inventory, sorting, and pagination. Prices remain in minor units. For display precision, use the currency metadata provided with room offers. The standalone availability response includes a currency code and nullable price estimates.

Use `extensions.code` and HTTP status to select localized errors from `messages/`. Server diagnostics record the operation, locale, and safe codes or status, with raw response details kept outside customer UI. A successful empty list renders the empty state. The catalog remains retryable after a network or service failure. Published hotel results can be empty.

### Schema and generation

Refresh `src/graphql/schema.graphql` with `npm run graphql:schema` against a development backend with GraphQL introspection enabled. Run `npm run graphql:generate` from the snapshot, review both changes, and commit the schema and generated documents together. Run `npm run graphql:check` to detect drift. The client preset maps `DateTime` to strings and `MinorUnitAmount` to numbers, retaining schema nullability. Edit the source operations and regenerate when changing their types. Production builds use the committed snapshot and generated files with the backend offline.

## Homepage and navigation

The localized layout provides the sticky header, navigation drawer, and footer. The home header overlays the full-bleed hero, then switches to Ivory and Deep Green when scrolling. The three-image slideshow loads its first frame eagerly and subsequent frames on demand. The controls support keyboard navigation, and the slideshow stays manual when reduced motion is requested.

GraphQL supplies the destination and category references and their localized labels. Featured hotels and search results use published inventory and its catalog images. Empty featured inventory has a dedicated state. The original editorial photography and its provenance are listed in the [image asset manifest](IMAGE-ASSETS.md). The collection is editorial travel inspiration. Account access is planned for a later phase, and the localized sign-in link explains current availability.

## Hotel search handoff

The homepage search submits to `/{locale}/search`, which runs the typed `SearchHotels` query and displays results or a localized empty or error state. The route is the handoff for the full search experience in Phase 08.5.

| Query parameter               | Meaning                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------ |
| `destination`                 | Display or free-text destination, up to 80 characters                                            |
| `countrySlug`, `citySlug`     | Stable catalog filters. City selections include the parent country.                              |
| `hotelName`                   | Hotel suggestion filter. Structured destination or hotel filters take precedence over free text. |
| `categoryId`                  | One public category identifier, sent to GraphQL as `categoryIds`.                                |
| `checkIn`, `checkOut`         | Optional date pair in `YYYY-MM-DD`.                                                              |
| `adults`, `children`, `rooms` | Integers. Omitted values default to 2, 0, and 1.                                                 |

Changing the form updates the current URL draft so language switching preserves the inputs. On the results page, submit the form to refresh results for the draft. The frontend permits 1–8 rooms, up to 160 guests including up to 152 children, and at least one adult per room. It accepts stays up to the backend’s current 30-night default and defers hotel-local availability and capacity to the backend. Suggestions are debounced, canceled on a new input, and fetched using the current route locale.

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

| Command                     | Purpose                                                         |
| --------------------------- | --------------------------------------------------------------- |
| `npm run dev`               | Start development on port 7006                                  |
| `npm run build`             | Create the production build                                     |
| `npm start`                 | Serve the production build on port 7006                         |
| `npm run lint`              | Run ESLint                                                      |
| `npm run typecheck`         | Generate route types and check TypeScript                       |
| `npm run format`            | Format project files with Prettier                              |
| `npm run format:check`      | Check formatting                                                |
| `npm run i18n:check`        | Verify translations in all five languages                       |
| `npm run graphql:schema`    | Refresh the snapshot from a development GraphQL server          |
| `npm run graphql:generate`  | Generate typed operations from the committed schema             |
| `npm run graphql:check`     | Verify generated output against the committed schema            |
| `npm run test:integration`  | Run the isolated frontend, GraphQL fixture, and Chrome checks   |
| `npm run test:catalog:live` | Read current public catalog and search results from the backend |
| `npm audit`                 | Audit all dependencies                                          |
| `npm audit --omit=dev`      | Audit production dependencies                                   |

The integration test uses an installed Google Chrome and starts Next.js on port 7016. Stop any development server for this checkout first. Set `BOOKNEST_BROWSER_EXECUTABLE` to use a different Chromium executable. The fixture tests five locales, three viewport widths, locale isolation, navbar and drawer behavior, slideshow, search validation and handoff, published and empty inventory, and error recovery without contacting the backend. The separate live check expects the existing localized Japan catalog record and sends query operations only.

## Git workflow

Work on `develop`. Run the verification commands and review staged changes for secrets before committing locally. Stop after the requested local commits and get explicit owner approval to push to `origin/develop`. Leave `master` untouched and never force-push.
