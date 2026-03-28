import { useCallback } from "react";
import { useStore } from "zustand";
import { createDefaultFetcher } from "../lib/fetcher";
import { useGraphiQContext } from "../stores/create-store";

export function useGraphiQ() {
  const stores = useGraphiQContext();

  const query = useStore(stores.editor, (s) => s.query);
  const variables = useStore(stores.editor, (s) => s.variables);
  const headers = useStore(stores.editor, (s) => s.headers);
  const setQuery = useStore(stores.editor, (s) => s.setQuery);
  const setVariables = useStore(stores.editor, (s) => s.setVariables);
  const setHeaders = useStore(stores.editor, (s) => s.setHeaders);
  const prettify = useStore(stores.editor, (s) => s.prettify);

  const schema = useStore(stores.schema, (s) => s.schema);
  const response = useStore(stores.execution, (s) => s.response);
  const isLoading = useStore(stores.execution, (s) => s.isLoading);
  const error = useStore(stores.execution, (s) => s.error);
  const duration = useStore(stores.execution, (s) => s.duration);

  const activeTab = useStore(stores.tabs, (s) => {
    const tab = s.tabs.find((t) => t.id === s.activeTabId);
    return tab ?? s.tabs[0]!;
  });
  const tabs = useStore(stores.tabs, (s) => s.tabs);

  return {
    query,
    variables,
    headers,
    setQuery,
    setVariables,
    setHeaders,
    prettify,
    schema,
    response,
    isLoading,
    error,
    duration,
    activeTab,
    tabs,
  };
}

export function useExecute(endpoint: string, headers?: Record<string, string>) {
  const stores = useGraphiQContext();

  return useCallback(async () => {
    const { query, variables, headers: editorHeaders } = stores.editor.getState();
    const fetcher = createDefaultFetcher(endpoint, headers);

    let parsedVariables: Record<string, unknown> | undefined;
    try {
      parsedVariables = variables ? JSON.parse(variables) : undefined;
    } catch {
      // Invalid JSON, send as-is
    }

    let parsedHeaders: Record<string, string> | undefined;
    try {
      parsedHeaders = editorHeaders ? JSON.parse(editorHeaders) : undefined;
    } catch {
      // Invalid JSON
    }

    await stores.execution.getState().execute(fetcher, {
      query,
      variables: parsedVariables,
      headers: parsedHeaders,
    });

    stores.history.getState().addEntry({
      query,
      variables,
      headers: editorHeaders,
      operationName: null,
    });
  }, [stores, endpoint, headers]);
}
