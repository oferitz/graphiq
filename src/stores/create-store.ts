import { createContext, useContext } from "react";
import type { StoreApi } from "zustand";
import { useStore } from "zustand";
import type { EditorState } from "./editor-store";
import type { ExecutionState } from "./execution-store";
import type { HistoryState } from "./history-store";
import type { SchemaState } from "./schema-store";
import type { TabsState } from "./tabs-store";
import type { UIState } from "./ui-store";

export interface GraphiQStores {
  editor: StoreApi<EditorState>;
  schema: StoreApi<SchemaState>;
  execution: StoreApi<ExecutionState>;
  tabs: StoreApi<TabsState>;
  history: StoreApi<HistoryState>;
  ui: StoreApi<UIState>;
}

export const GraphiQContext = createContext<GraphiQStores | null>(null);

export function useGraphiQContext(): GraphiQStores {
  const stores = useContext(GraphiQContext);
  if (!stores) {
    throw new Error(
      "GraphiQ hooks must be used within a <GraphiQProvider>",
    );
  }
  return stores;
}

export function useGraphiQStore<T, U>(
  selector: (stores: GraphiQStores) => StoreApi<T>,
  storeSelector: (state: T) => U,
): U {
  const stores = useGraphiQContext();
  const store = selector(stores);
  return useStore(store, storeSelector);
}
