import { createStore } from "zustand";
import type { Tab } from "../types/store";

export interface TabsState {
  tabs: Tab[];
  activeTabId: string;
  addTab: () => void;
  removeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateTab: (id: string, patch: Partial<Tab>) => void;
}

let tabCounter = 0;

function createTab(name?: string): Tab {
  tabCounter++;
  return {
    id: crypto.randomUUID(),
    name: name ?? `Query ${tabCounter}`,
    query: "",
    variables: "",
    headers: "",
    response: null,
  };
}

export function createTabsStore(defaultTabs?: Tab[]) {
  const initialTabs = defaultTabs?.length ? defaultTabs : [createTab()];
  const initialActiveId = initialTabs[0]!.id;

  return createStore<TabsState>((set, get) => ({
    tabs: initialTabs,
    activeTabId: initialActiveId,

    addTab: () => {
      const tab = createTab();
      set((state) => ({
        tabs: [...state.tabs, tab],
        activeTabId: tab.id,
      }));
    },

    removeTab: (id) => {
      const { tabs, activeTabId } = get();
      if (tabs.length <= 1) return;

      const index = tabs.findIndex((t) => t.id === id);
      const newTabs = tabs.filter((t) => t.id !== id);
      const newActiveId =
        activeTabId === id
          ? (newTabs[Math.min(index, newTabs.length - 1)]?.id ?? newTabs[0]!.id)
          : activeTabId;

      set({ tabs: newTabs, activeTabId: newActiveId });
    },

    setActiveTab: (id) => set({ activeTabId: id }),

    updateTab: (id, patch) =>
      set((state) => ({
        tabs: state.tabs.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      })),
  }));
}
