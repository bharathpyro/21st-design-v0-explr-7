---
title: Changelog
status: stable
last_updated: 2026-04-18
version: 0.1.1
links_to: [../engineering/Environment.md, ../../MASTER.md]
---

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.1] — 2026-04-18

### Added

- Figma MCP html-to-design: `next/script` loads `capture.js` in `app/layout.tsx`.
- Gallery capture URL hash presets (`g.*` keys) in `lib/gallery-capture-hash.ts` to drive `GalleryHome` for captures.
- `GalleryHome` hash hydration, one-shot skip of tab reset on hydrate, and Sort menu open path for capture (`g.sortmenu` / `FacetDropdown` `initialOpen`).
- `scripts/figma-gallery-capture-url.sh` helper to build the capture URL and open it in the default macOS browser.

### Changed

- Documented the above in `MASTER.md` §9.

## [0.1.0] — 2026-04-18

### Changed

- `package.json` `dev` script: `next dev` → `next dev --webpack` so development works when Turbopack / native SWC is unavailable (for example a corrupted `@next/swc-darwin-arm64` binary under Google Drive–synced `node_modules`).

### Added

- Documentation baseline: `MASTER.md`, `docs/memory/Changelog.md`, `docs/engineering/Environment.md`.
