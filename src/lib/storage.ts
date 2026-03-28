import type { StorageAPI } from "../types/store";

const PREFIX = "graphiq:";

export function createStorage(backend?: StorageAPI): StorageAPI {
  const store = backend ?? (typeof window !== "undefined" ? localStorage : createMemoryStorage());

  return {
    getItem(key: string) {
      return store.getItem(PREFIX + key);
    },
    setItem(key: string, value: string) {
      store.setItem(PREFIX + key, value);
    },
    removeItem(key: string) {
      store.removeItem(PREFIX + key);
    },
  };
}

function createMemoryStorage(): StorageAPI {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key) as unknown as void,
  };
}
