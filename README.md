# Counterplot

Counterplot is a social-intrigue RPG about investigating competing stories, protecting allies, and exposing a villain before the final Toast. Its data-driven rules and dialogue are being built toward a small GDevelop vertical slice.

## Status

The repository contains the numbered design specifications, validated game data, a pure JavaScript gameplay core, and an interactive browser tracker. The GDevelop project itself has not been created or tested in the editor yet.

The numbered specifications at the repository root are the source of truth. The former long-form design document is archived in [`docs/archive/`](docs/archive/).

## Repository map

- `01-*.md`–`21-*.md` — numbered design and implementation specifications.
- `data/` — path rules, cast roster, dialogue, design tokens, and lookup text.
- `src/core.js` — pure game-state logic shared by Node tests and the browser tracker.
- `src/data.js` — generated browser data bundle for disk-openable HTML.
- `tools/` — data validation and browser-bundle generation scripts.
- `test/` — Node.js tests for gameplay logic and tracker behavior.
- `docs/gdevelop-build.md` — click-by-click guide for the minimal GDevelop slice.
- `docs/archive/` — superseded long-form design material.
- `counterplot-interactive-architecture-sprint-tracker.html` — standalone project tracker and simulator.

## Validate and test

Requires Node.js; no package installation is needed.

```sh
node tools/validate.js
node --test
```

After changing a JSON data source, regenerate the browser bundle before opening the tracker:

```sh
node tools/generate-browser-data.js
```

Open `counterplot-interactive-architecture-sprint-tracker.html` directly in a browser. Tracker progress is stored in that browser's `localStorage`.
