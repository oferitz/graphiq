import { tv } from "tailwind-variants";

export const graphiqVariants = tv({
  slots: {
    root: "gq-root flex h-full w-full bg-gq-bg text-gq-text font-gq-sans text-[13px] overflow-hidden",
    sidebar:
      "gq-sidebar flex flex-col items-center gap-0.5 py-1.5 bg-gq-bg border-r border-gq-border",
    sidebarPanel:
      "gq-sidebar-panel bg-gq-bg border-r border-gq-border overflow-y-auto",
    editor: "gq-editor flex flex-col flex-1 min-w-0 bg-gq-bg-secondary",
    toolbar:
      "gq-toolbar flex items-center gap-1.5 px-2 bg-gq-bg border-b border-gq-border",
    response:
      "gq-response flex flex-col flex-1 min-w-0 bg-gq-bg-secondary",
    executeButton:
      "gq-execute inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-gq bg-gq-accent text-gq-bg font-gq-sans text-xs font-medium transition-all hover:bg-gq-accent-hover active:scale-[0.97]",
    tabs: "gq-tabs flex items-center gap-0 border-b border-gq-border bg-gq-bg",
    variablesEditor:
      "gq-variables flex flex-col bg-gq-bg-secondary",
    headersEditor:
      "gq-headers flex flex-col bg-gq-bg-secondary",
  },
});

export type GraphiQVariantSlots = keyof ReturnType<typeof graphiqVariants>;
