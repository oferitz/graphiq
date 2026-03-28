export interface Tab {
  id: string;
  name: string;
  query: string;
  variables: string;
  headers: string;
  response: string | null;
}

export interface StorageAPI {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface HistoryEntry {
  id: string;
  query: string;
  variables: string;
  headers: string;
  operationName: string | null;
  timestamp: number;
  favorite: boolean;
}
