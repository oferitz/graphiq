import type { FetcherParams, FetcherResponse, GraphiQFetcher } from "../types/fetcher";

export function createDefaultFetcher(
  endpoint: string,
  defaultHeaders?: Record<string, string>,
): GraphiQFetcher {
  return async (params: FetcherParams, signal?: AbortSignal) => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...defaultHeaders,
      ...params.headers,
    };

    const body: Record<string, unknown> = { query: params.query };
    if (params.variables) body.variables = params.variables;
    if (params.operationName) body.operationName = params.operationName;

    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const result = (await response.json()) as FetcherResponse;
    return result;
  };
}
