import { createStore } from "zustand";

export interface UIState {
  activeSidebarPanel: string | null;
  editorToolsTab: "variables" | "headers";
  toggleSidebarPanel: (panel: string) => void;
  setEditorToolsTab: (tab: "variables" | "headers") => void;
}

export function createUIStore() {
  return createStore<UIState>((set) => ({
    activeSidebarPanel: null,
    editorToolsTab: "variables",
    toggleSidebarPanel: (panel) =>
      set((state) => ({
        activeSidebarPanel:
          state.activeSidebarPanel === panel ? null : panel,
      })),
    setEditorToolsTab: (tab) => set({ editorToolsTab: tab }),
  }));
}
