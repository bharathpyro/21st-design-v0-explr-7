---
title: Environment
status: stable
last_updated: 2026-04-18
version: 0.1.0
links_to: [../../MASTER.md, ../memory/Changelog.md]
---

## Local development

- **Install:** use `npm install` (or your usual package manager) in the project root.
- **Dev server:** `npm run dev` runs `next dev --webpack`.

### Why `--webpack`

Next.js 16 defaults to Turbopack for `next dev` on supported platforms. On some machines—especially with `node_modules` on **Google Drive** (or similar sync)—the native SWC package (`@next/swc-darwin-arm64` on Apple silicon) can end up **missing or corrupted**, which breaks the Turbopack / native toolchain path.

Forcing the **webpack** dev bundler avoids that path so `npm run dev` stays usable without reinstalling or moving the repo off sync folders.

> To return to Turbopack later (for example after a clean install outside sync), change the `dev` script back to `next dev` and verify SWC loads correctly.

## Other scripts

| Script | Command | Notes |
| --- | --- | --- |
| `build` | `next build` | Production build |
| `start` | `next start` | Serves production build |
| `lint` | `eslint .` | Lint |

## Environment variables

> ❓ TODO: confirm — document required `.env` keys when the app defines them.
