export interface FetcherParams {
  query: string;
  variables?: Record<string, unknown>;
  operationName?: string;
  headers?: Record<string, string>;
}

export interface FetcherError {
  message: string;
  locations?: Array<{ line: number; column: number }>;
  path?: Array<string | number>;
  [key: string]: unknown;
}

export interface FetcherResponse {
  data?: unknown;
  errors?: FetcherError[];
}

export type FetcherResult =
  | FetcherResponse
  | AsyncIterableIterator<FetcherResponse>;

export type GraphiQFetcher = (
  params: FetcherParams,
  signal?: AbortSignal,
) => Promise<FetcherResult>;
