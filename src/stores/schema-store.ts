import type { GraphQLSchema } from "graphql";
import { createStore } from "zustand";
import type { GraphiQFetcher } from "../types/fetcher";
import { fetchSchema as fetchSchemaFromEndpoint } from "../lib/introspection";

export interface SchemaState {
  schema: GraphQLSchema | null;
  isLoading: boolean;
  error: Error | null;
  fetchSchema: (fetcher: GraphiQFetcher) => Promise<void>;
  setSchema: (schema: GraphQLSchema) => void;
}

export function createSchemaStore(initialSchema?: GraphQLSchema) {
  return createStore<SchemaState>((set) => ({
    schema: initialSchema ?? null,
    isLoading: false,
    error: null,
    fetchSchema: async (fetcher) => {
      set({ isLoading: true, error: null });
      try {
        const schema = await fetchSchemaFromEndpoint(fetcher);
        set({ schema, isLoading: false });
      } catch (error) {
        set({
          error: error instanceof Error ? error : new Error(String(error)),
          isLoading: false,
        });
      }
    },
    setSchema: (schema) => set({ schema, error: null }),
  }));
}
