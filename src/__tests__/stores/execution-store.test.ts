import { describe, expect, it, vi } from "vitest";
import { createExecutionStore } from "../../stores/execution-store";
import type { FetcherResult, GraphiQFetcher } from "../../types/fetcher";

describe("execution-store", () => {
  const mockFetcher: GraphiQFetcher = vi.fn(async () => ({
    data: { hello: "world" },
  }));

  it("initializes with idle state", () => {
    const store = createExecutionStore();
    const state = store.getState();
    expect(state.response).toBeNull();
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.duration).toBeNull();
  });

  it("executes a query and stores response", async () => {
    const store = createExecutionStore();
    await store.getState().execute(mockFetcher, { query: "{ hello }" });

    const state = store.getState();
    expect(state.response).toContain("hello");
    expect(state.isLoading).toBe(false);
    expect(state.duration).toBeGreaterThanOrEqual(0);
  });

  it("handles fetch errors", async () => {
    const failingFetcher: GraphiQFetcher = vi.fn(async () => {
      throw new Error("Network error");
    });

    const store = createExecutionStore();
    await store.getState().execute(failingFetcher, { query: "{ fail }" });

    const state = store.getState();
    expect(state.error?.message).toBe("Network error");
    expect(state.isLoading).toBe(false);
  });

  it("cancels in-flight requests", async () => {
    const slowFetcher: GraphiQFetcher = vi.fn(
      (_params, signal): Promise<FetcherResult> =>
        new Promise((resolve, reject) => {
          const timeout = setTimeout(() => resolve({ data: {} }), 5000);
          signal?.addEventListener("abort", () => {
            clearTimeout(timeout);
            reject(new DOMException("Aborted", "AbortError"));
          });
        }),
    );

    const store = createExecutionStore();
    const promise = store.getState().execute(slowFetcher, { query: "{ slow }" });
    expect(store.getState().isLoading).toBe(true);

    store.getState().cancel();
    await promise;

    expect(store.getState().isLoading).toBe(false);
    expect(store.getState().error).toBeNull();
  });
});
