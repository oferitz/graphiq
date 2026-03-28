# Contributing to GraphiQ

Thanks for your interest in contributing!

## Development Setup

```bash
git clone https://github.com/oferitz/graphiq.git
cd graphiq
bun install
bun run dev
```

The playground runs on `http://localhost:5005` and hot-reloads changes from `src/`.

## Scripts

| Command | Description |
|---------|-------------|
| `bun run dev` | Start playground dev server |
| `bun run build` | Build the library |
| `bun run test` | Run unit tests |
| `bun run test:watch` | Run tests in watch mode |
| `bun run typecheck` | TypeScript type check |
| `bun run lint` | Lint with oxlint |

## Project Structure

```
src/
├── components/     # React components
├── hooks/          # Public hooks (useGraphiQ, useSchema, useQuery)
├── stores/         # Zustand stores
├── lib/            # Utilities (fetcher, formatter, cn)
├── styles/         # CSS + tailwind-variants
└── types/          # TypeScript type definitions
playground/         # Dev playground (not published)
```

## Pull Requests

1. Fork the repo and create a branch from `main`
2. Write tests for any new functionality
3. Ensure `bun run typecheck && bun run lint && bun run test` passes
4. Create a changeset: `bun run changeset`
5. Open a PR with a clear description

## Changesets

We use [Changesets](https://github.com/changesets/changesets) for versioning. When your PR includes user-facing changes:

```bash
bun run changeset
```

Select the change type (patch/minor/major) and describe the change.

## Code Style

- TypeScript strict mode
- Linting: oxlint
- No `any` types
- Prefer named exports
- Tests alongside source in `src/__tests__/`
