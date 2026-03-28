import { createStore } from "zustand";
import type { FetcherParams, FetcherResponse, GraphiQFetcher } from "../types/fetcher";

export interface ExecutionState {
  response: string | null;
  isLoading: boolean;
  error: Error | null;
  duration: number | null;
  abortController: AbortController | null;
  execute: (fetcher: GraphiQFetcher, params: FetcherParams) => Promise<void>;
  cancel: () => void;
}

export function createExecutionStore() {
  return createStore<ExecutionState>((set, get) => ({
    response: null,
    isLoading: false,
    error: null,
    duration: null,
    abortController: null,

    execute: async (fetcher, params) => {
      const current = get();
      if (current.abortController) {
        current.abortController.abort();
      }

      const abortController = new AbortController();
      set({ isLoading: true, error: null, abortController });

      const start = performance.now();
      try {
        const result = await fetcher(params, abortController.signal);
        const duration = Math.round(performance.now() - start);

        const response = JSON.stringify(result as FetcherResponse, null, 2);
        set({ response, isLoading: false, duration, abortController: null });
      } catch (error) {
        if ((error as Error).name === "AbortError") {
          set({ isLoading: false, abortController: null });
          return;
        }
        set({
          error: error instanceof Error ? error : new Error(String(error)),
          isLoading: false,
          duration: Math.round(performance.now() - start),
          abortController: null,
        });
      }
    },

    cancel: () => {
      const { abortController } = get();
      if (abortController) {
        abortController.abort();
        set({ isLoading: false, abortController: null });
      }
    },
  }));
}
