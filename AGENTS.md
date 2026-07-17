# AGENTS.md

## Structure

- Root directory is a **wrapper** — it has its own `package.json` with a stale `next.js` dep. Ignore it.
- All app code lives in **`toxiscan-app/`**. Run all commands from that directory.

## Dev commands (run from `toxiscan-app/`)

```bash
npm run dev      # Start dev server (localhost:3000)
npm run build    # Production build
npm run start    # Serve production build
npm run lint     # ESLint (next/core-web-vitals)
```

No TypeScript, no test suite, no formatter config.

## Tech stack

- **Next.js 14.2.7** — App Router, JavaScript only (no TypeScript)
- **Clerk** (`@clerk/nextjs`) — authentication; middleware wraps all routes
- **MUI v6** (`@mui/material`, `@emotion/react`) — UI components
- **react-icons** — icon library
- **Path alias:** `@/*` → project root (configured in `jsconfig.json`)

## Current state

- `app/page.js` imports `./components/Theme` and `./components/CustomAppBar` which **do not exist yet**. The app will not build until these are created.
- `app/page.js` references `public/images/gradient2.png` which does not exist.
- Only one route exists: the landing page (`app/page.js`). No `/scanner` or `/sign-in` routes yet despite navigation logic referencing them.
- `.env.local` contains Clerk test keys — already committed.

## Conventions

- Client components use `"use client"` directive (the only page uses it)
- Components go in `app/components/`
- Theme is defined in `app/components/Theme.js` (to be created)
- Auth-gated navigation pattern: check `useAuth().isSignedIn`, redirect to `/sign-in` if false
