# interface-web-library: agent guide

Read the workspace guide first, [`../sharadox-tool/AGENTS.md`](https://github.com/Sharadox/sharadox-tool/blob/index/AGENTS.md): its rules are never broken, and its topic files in `../sharadox-tool/agent/topic/` (`library.md` and `engineering-standard.md` here) hold the details. This file holds only what is particular to this repository.

## What it is for

Accessible, themable interface pieces for web applications (buttons, cards, dialogs, one-time code boxes, switches, text, number and date fields, selects, tips, copy buttons, skeletons, notifications, status badges, encryption badges, progress bars, timelines, tabs, steppers, filter bars, data tables, detail panels, side menus, search dialogs, calendars and empty states) and the screen helpers applications are made with (actions answered by a notification, optimistic lists, lists a page at a time, editable panels).

## Layout

The standard layout (see `engineering-standard.md`), and:

- `playwright.config.ts`: the visual tests: each piece's fixture (`source/<piece>/test-fixture/index.tsx`) served by Vite from `source/test-fixture/visual-harness/` and screenshotted by its `end-to-end-test.ts` in two looks, on a desktop, a phone and at 320 px

## Commands

`pnpm install`, then `pnpm verify` runs every quick check (format, lint, type check, unit tests, build); `ship` runs it before pushing. Also:

- **Test:** `pnpm test:unit` (Vitest, 100% coverage), `pnpm test:benchmark`, `pnpm test:end-to-end` (Playwright visual tests; `PORT=<yours>` when running beside others; `--update-snapshots` keeps new screenshots, look at them before committing). `pnpm visual:start` serves the fixtures (`/?piece=<folder>&theme=plain|decorated`).
- **Build:** `pnpm build`.
- **Documentation:** `pnpm documentation:build` (`documentation-generate`: `documentation.json`, `llms.txt` and the README from the JSDoc and `source/guide/index.md`; never edit those three by hand, `pnpm lint` fails while they are stale).

## Particular to it

- Every new piece gets a fixture and a visual test beside its unit test, and works at 320 px.

## Specialist

An agent opened here is this repository's specialist (the workspace guide's "Agents and worktrees"): it changes only this repository, ships with `ship`, `check` and `merge`, and reports back to the orchestrator.

## License

Sharadox Open Source License (Licença de Código Aberto Sharadox), version 0.3.0 (`LICENSE.md`; see `license.md`).
