import { useEffect, useMemo, useRef } from "react";
import { createDefaultFetcher } from "../lib/fetcher";
import { GraphiQContext, type GraphiQStores } from "../stores/create-store";
import { createEditorStore } from "../stores/editor-store";
import { createExecutionStore } from "../stores/execution-store";
import { createHistoryStore } from "../stores/history-store";
import { createSchemaStore } from "../stores/schema-store";
import { createTabsStore } from "../stores/tabs-store";
import { createUIStore } from "../stores/ui-store";
import type { GraphiQProviderProps } from "../types/props";

export function GraphiQProvider({
  endpoint,
  headers,
  defaultQuery,
  defaultTabs,
  schema,
  fetcher,
  storage: _storage,
  children,
}: GraphiQProviderProps) {
  const resolvedFetcher = useMemo(
    () => fetcher ?? createDefaultFetcher(endpoint, headers),
    [fetcher, endpoint, headers],
  );

  const storesRef = useRef<GraphiQStores | null>(null);
  if (!storesRef.current) {
    storesRef.current = {
      editor: createEditorStore(defaultQuery),
      schema: createSchemaStore(schema),
      execution: createExecutionStore(),
      tabs: createTabsStore(defaultTabs),
      history: createHistoryStore(),
      ui: createUIStore(),
    };
  }

  const stores = storesRef.current;

  // Fetch schema on mount if not provided
  useEffect(() => {
    if (!schema) {
      stores.schema.getState().fetchSchema(resolvedFetcher);
    }
  }, [schema, resolvedFetcher, stores.schema]);

  // Update schema if prop changes
  useEffect(() => {
    if (schema) {
      stores.schema.getState().setSchema(schema);
    }
  }, [schema, stores.schema]);

  return (
    <GraphiQContext.Provider value={stores}>{children}</GraphiQContext.Provider>
  );
}
