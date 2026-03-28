# GraphiQ

Modern, lightweight GraphQL IDE React library. npm package consumed via `import { GraphiQ } from "graphiq"`.

## Stack

- **Runtime/PM**: Bun (`bun install`, `bun run <script>`)
- **Build**: Vite library mode (vite.config.ts) + playground (vite.playground.config.ts)
- **Language**: TypeScript strict
- **UI**: React 19, Tailwind CSS v4, tailwind-variants, Phosphor Icons
- **Editor**: CodeMirror 6 + cm6-graphql
- **State**: Zustand 5 (per-provider instance via React Context)
- **Lint**: oxlint (NOT eslint)
- **Test**: Vitest + Testing Library (unit/component), Playwright (E2E)
- **Versioning**: Changesets

## Commands

```bash
bun run dev          # Playground on localhost:5005
bun run build        # Library build (ESM + CJS + types)
bun run test         # Vitest
bun run typecheck    # tsc --noEmit
bun run lint         # oxlint
```

## Architecture

- **Hybrid headless**: `<GraphiQ />` (styled drop-in) or `<GraphiQProvider>` + hooks (headless)
- **No forced theme**: All styling via `--gq-*` CSS variables, overridable by consumers
- **Styling**: HeroUI v3 pattern — tailwind-variants slots + `cn()` (clsx + tailwind-merge) + CSS vars
- **Stores**: 6 Zustand stores (editor, schema, execution, tabs, history, ui) created per provider instance
- **Plugin system**: `Plugin` interface renders in sidebar panel

## Key Directories

- `src/` — library source (published to npm)
- `playground/` — dev app (NOT published)
- `e2e/` — Playwright tests
- `dist/` — build output (gitignored)
