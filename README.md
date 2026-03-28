# graphiq

A modern, lightweight GraphQL IDE component for React. Drop-in replacement for GraphiQL with a fraction of the bundle size.

## Features

- **Lightweight** — ~200KB gzipped (vs GraphiQL ~2MB)
- **CodeMirror 6** — Fast editor with GraphQL syntax highlighting, autocomplete, and error markers
- **Hybrid headless** — Use the full IDE or compose your own with hooks
- **Fully customizable** — Override every CSS variable and class via `classNames` prop
- **Multi-tab** — Work on multiple queries simultaneously
- **Schema explorer** — Browse types, fields, and arguments from introspected schema
- **Query history** — Auto-saved with favorites
- **Plugin system** — Extend the sidebar with custom panels
- **Keyboard shortcuts** — Cmd+Enter (execute), Cmd+Shift+P (prettify), Esc (cancel)
- **Request cancellation** — AbortController-backed with response timing

## Install

```bash
npm install graphiq react react-dom graphql
```

## Quick Start

```tsx
import { GraphiQ } from "graphiq";
import "graphiq/style.css";

function App() {
  return (
    <GraphiQ endpoint="https://your-api.com/graphql" />
  );
}
```

## Headless Mode

Use the provider and hooks to build a completely custom UI:

```tsx
import { GraphiQProvider, useGraphiQ, useSchema, useQuery } from "graphiq";

function MyEditor() {
  const { query, setQuery, prettify } = useGraphiQ();
  const { schema } = useSchema();
  const { response, isLoading, execute } = useQuery();

  // Build your own UI with full access to state
}

function App() {
  return (
    <GraphiQProvider endpoint="https://your-api.com/graphql">
      <MyEditor />
    </GraphiQProvider>
  );
}
```

## Individual Components

Mix and match components for custom layouts:

```tsx
import {
  GraphiQProvider,
  QueryEditor,
  VariablesEditor,
  ResponseViewer,
  SchemaExplorer,
  Toolbar,
  TabBar,
} from "graphiq";
```

## Props

### `<GraphiQ />`

| Prop | Type | Description |
|------|------|-------------|
| `endpoint` | `string` | GraphQL endpoint URL (required) |
| `headers` | `Record<string, string>` | Default headers sent with every request |
| `defaultQuery` | `string` | Initial query string |
| `schema` | `GraphQLSchema` | Pre-loaded schema (skips introspection) |
| `fetcher` | `GraphiQFetcher` | Custom fetcher replacing built-in fetch |
| `plugins` | `Plugin[]` | Sidebar plugin panels |
| `storage` | `StorageAPI` | Custom storage backend (default: localStorage) |
| `defaultTabs` | `Tab[]` | Initial tabs |
| `enableHeaders` | `boolean` | Show headers editor (default: true) |
| `showHistory` | `boolean` | Show history in sidebar (default: true) |
| `showSchemaExplorer` | `boolean` | Show schema explorer in sidebar (default: true) |
| `classNames` | `Partial<GraphiQSlots>` | Per-slot class overrides |
| `className` | `string` | Root element class |
| `onEditQuery` | `(query: string) => void` | Callback when query changes |
| `onEditVariables` | `(variables: string) => void` | Callback when variables change |
| `onEditHeaders` | `(headers: string) => void` | Callback when headers change |
| `onExecute` | `(params) => void` | Callback when query is executed |

## Theming

GraphiQ ships a beautiful default theme but **every token is a CSS variable** you can override. No forced dark/light — you control the theme entirely.

```css
:root {
  --gq-bg: #1e1e2e;
  --gq-text: #cdd6f4;
  --gq-accent: #6366f1;
  --gq-border: #45475a;
  --gq-font-mono: "Fira Code", monospace;
  --gq-radius: 8px;
}
```

### Available CSS Variables

| Variable | Description |
|----------|-------------|
| `--gq-bg` | Primary background |
| `--gq-bg-secondary` | Editor/panel background |
| `--gq-bg-tertiary` | Toolbar/tab background |
| `--gq-bg-elevated` | Hover states, popovers |
| `--gq-text` | Primary text |
| `--gq-text-secondary` | Secondary text |
| `--gq-text-tertiary` | Muted text, placeholders |
| `--gq-accent` | Primary accent (buttons, links) |
| `--gq-accent-hover` | Accent hover state |
| `--gq-border` | Borders and dividers |
| `--gq-success` / `--gq-error` / `--gq-warning` | Semantic colors |
| `--gq-font-display` | Display font family |
| `--gq-font-sans` | UI font family |
| `--gq-font-mono` | Code font family |
| `--gq-radius` | Border radius |
| `--gq-panel-gap` | Gap between panels |
| `--gq-syn-*` | Syntax highlighting colors |

### `classNames` Slots

Override individual component classes with Tailwind or any CSS:

```tsx
<GraphiQ
  endpoint="..."
  classNames={{
    root: "rounded-xl shadow-2xl",
    editor: "border border-zinc-800",
    toolbar: "backdrop-blur bg-black/50",
    response: "bg-zinc-950",
    executeButton: "bg-indigo-500 hover:bg-indigo-400",
    sidebar: "bg-zinc-900",
    tabs: "bg-zinc-900",
  }}
/>
```

## Plugins

Extend GraphiQ with custom sidebar panels:

```tsx
import type { Plugin } from "graphiq";

const myPlugin: Plugin = {
  name: "my-plugin",
  title: "My Plugin",
  icon: <MyIcon />,
  content: ({ query, schema, variables, execute }) => (
    <div>Custom panel content</div>
  ),
};

<GraphiQ endpoint="..." plugins={[myPlugin]} />
```

## Custom Fetcher

Replace the built-in fetch for authentication, logging, or custom protocols:

```tsx
const customFetcher = async (params, signal) => {
  const res = await fetch("/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(params),
    signal,
  });
  return res.json();
};

<GraphiQ endpoint="/graphql" fetcher={customFetcher} />
```

## Development

```bash
bun install          # Install dependencies
bun run dev          # Start playground on localhost:5005
bun run build        # Build library
bun run test         # Run tests
bun run typecheck    # Type check
bun run lint         # Lint with oxlint
```

## License

MIT
