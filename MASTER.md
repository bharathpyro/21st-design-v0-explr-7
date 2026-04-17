# MASTER.md — Agent entry point

> AI agents: read this first. Fetch other docs only when this file points to them.
> Updated when project documentation changes.

## 0. Orientation

| Field | Value |
| --- | --- |
| Project | my-project (`package.json`) |
| Version | 0.1.1 |
| Phase | Exploration / local dev |
| Active focus | Figma MCP html-to-design gallery capture (hash presets + script) |
| Last MASTER update | 2026-04-18 |

## 1. Hard rules

1. Log API and data contract changes in `docs/engineering/API-Contracts.md` when that file exists and endpoints are added or changed.
2. After dependency upgrades, update `docs/engineering/Tech-Stack.md` when that file exists.
3. Append to `docs/memory/Changelog.md` for every shipped or documented behavior change (Keep-a-Changelog categories).
4. `docs/memory/Changelog.md` and `docs/memory/Decisions.md` are append-only once established.
5. Prefer facts from code and committed docs over chat history.

## 2. Doc index

| Doc | Purpose | Status | Last updated | Fetch when… |
| --- | --- | --- | --- | --- |
| `docs/engineering/Environment.md` | Local setup, scripts, env quirks | stable | 2026-04-18 | Running, debugging, or documenting dev/build |
| `docs/memory/Changelog.md` | Versioned change log | stable | 2026-04-18 | After any shipped or documented change |

## 3. Source-of-truth order

1. `docs/memory/Decisions.md` (when present)
2. `docs/engineering/Architecture.md` (when present)
3. Code (`package.json`, `next.config.mjs`, app source)
4. Chat history

## 4. Task router

| Task type | Read first |
| --- | --- |
| Local dev / `npm run dev` issues | `docs/engineering/Environment.md` |
| Release notes / what changed | `docs/memory/Changelog.md` |
| Figma html-to-design capture | §9 below, `lib/gallery-capture-hash.ts`, `scripts/figma-gallery-capture-url.sh` |

## 5. Current state

**Recently documented**

- Figma MCP html-to-design: capture script in `app/layout.tsx`, gallery hash presets, `GalleryHome` hydration, helper shell script (Changelog `0.1.1`).
- Development server: `npm run dev` uses `next dev --webpack` (see `docs/engineering/Environment.md`). Changelog `0.1.0`.

**Open questions**

- None for documentation.

**Stale docs**

- None tracked beyond the index above.

## 6. MASTER update protocol

Update this file when: doc paths or status change, project version or phase changes, or §5 “Current state” needs to match the latest Changelog entry.

## 7. Report format

End documentation passes with the standard report block (see team conventions).

## 8. Token discipline

Read this file fully first. Load other docs only when the task requires them.

## 9. Figma capture (MCP html-to-design)

- **`app/layout.tsx`** loads Figma’s capture helper via `next/script` from `https://mcp.figma.com/mcp/html-to-design/capture.js`.
- **`lib/gallery-capture-hash.ts`** defines `g.*` hash query keys (alongside Figma’s `#figmacapture=…&figmaendpoint=…&figmadelay=…`) to drive `GalleryHome` into a fixed UI for screenshots—for example `g.screen`, `g.light`, `g.media`, `g.industry`, `g.category`, `g.components`, `g.sort`, `g.sortmenu`, `g.drawer`, `g.element` (see file for parsing rules and any additional keys).
- **`components/gallery-home.tsx`** reads those hashes on load: hydrates UI from the preset, skips the tab-reset effect once during hydration, and supports opening the Sort facet via `g.sortmenu` (`figmaOpenSortMenu` / `FacetDropdown` `initialOpen` on Sort).
- **`scripts/figma-gallery-capture-url.sh`** prints and opens macOS default browser to `http://localhost:${PORT}/#…` with `figmacapture`, encoded `figmaendpoint`, and optional extra hash fragment (second argument). Override delay with `FIGMA_DELAY`, port with `PORT`.
