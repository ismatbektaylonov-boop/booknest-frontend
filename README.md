# BookNest frontend

BookNest is an international hotel booking platform. Phase 08.1 provides the frontend foundation and a branded starter page.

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

Later phases will add Apollo Client and GraphQL Code Generator, next-intl, shadcn/ui and Lucide React, Zustand, Motion, React Hook Form and Zod, and Vitest and Playwright.

## Brand

| Role       | Value     |
| ---------- | --------- |
| Background | `#FAF9F6` |
| Secondary  | `#EDE8DF` |
| Primary    | `#183B35` |
| Accent     | `#C3A36B` |
| Text       | `#202724` |

Playfair Display is used for headings and Inter for body and UI text. Both font families are served locally. Phase 08.2 introduces the approved green and gold logos and the next round of design work after owner approval.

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
