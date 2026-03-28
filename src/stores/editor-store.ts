import { createStore } from "zustand";
import { formatQuery } from "../lib/formatter";

export interface EditorState {
  query: string;
  variables: string;
  headers: string;
  setQuery: (query: string) => void;
  setVariables: (variables: string) => void;
  setHeaders: (headers: string) => void;
  prettify: () => void;
}

export function createEditorStore(defaultQuery?: string) {
  return createStore<EditorState>((set) => ({
    query: defaultQuery ?? "",
    variables: "",
    headers: "",
    setQuery: (query) => set({ query }),
    setVariables: (variables) => set({ variables }),
    setHeaders: (headers) => set({ headers }),
    prettify: () =>
      set((state) => ({ query: formatQuery(state.query) })),
  }));
}
