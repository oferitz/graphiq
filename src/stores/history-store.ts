import { createStore } from "zustand";
import type { HistoryEntry } from "../types/store";

export interface HistoryState {
  entries: HistoryEntry[];
  addEntry: (entry: Omit<HistoryEntry, "id" | "timestamp" | "favorite">) => void;
  removeEntry: (id: string) => void;
  toggleFavorite: (id: string) => void;
  clearHistory: () => void;
}

const MAX_ENTRIES = 100;

export function createHistoryStore() {
  return createStore<HistoryState>((set) => ({
    entries: [],

    addEntry: (entry) =>
      set((state) => {
        const newEntry: HistoryEntry = {
          ...entry,
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          favorite: false,
        };
        const entries = [newEntry, ...state.entries].slice(0, MAX_ENTRIES);
        return { entries };
      }),

    removeEntry: (id) =>
      set((state) => ({
        entries: state.entries.filter((e) => e.id !== id),
      })),

    toggleFavorite: (id) =>
      set((state) => ({
        entries: state.entries.map((e) =>
          e.id === id ? { ...e, favorite: !e.favorite } : e,
        ),
      })),

    clearHistory: () =>
      set((state) => ({
        entries: state.entries.filter((e) => e.favorite),
      })),
  }));
}
