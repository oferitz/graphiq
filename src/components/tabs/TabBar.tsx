import { Plus } from "@phosphor-icons/react";
import { useStore } from "zustand";
import { cn } from "../../lib/cn";
import { useGraphiQContext } from "../../stores/create-store";
import { graphiqVariants } from "../../styles/variants";
import { Tab } from "./Tab";

interface TabBarProps {
  className?: string;
}

export function TabBar({ className }: TabBarProps) {
  const { tabs: tabsStore } = useGraphiQContext();
  const tabs = useStore(tabsStore, (s) => s.tabs);
  const activeTabId = useStore(tabsStore, (s) => s.activeTabId);
  const addTab = useStore(tabsStore, (s) => s.addTab);
  const removeTab = useStore(tabsStore, (s) => s.removeTab);
  const setActiveTab = useStore(tabsStore, (s) => s.setActiveTab);
  const slots = graphiqVariants();

  return (
    <div className={cn(slots.tabs(), className)}>
      {tabs.map((tab) => (
        <Tab
          key={tab.id}
          name={tab.name}
          isActive={tab.id === activeTabId}
          canClose={tabs.length > 1}
          onClick={() => setActiveTab(tab.id)}
          onClose={() => removeTab(tab.id)}
        />
      ))}
      <button
        type="button"
        onClick={addTab}
        className="flex items-center justify-center w-6 h-6 text-gq-text-tertiary hover:text-gq-text-secondary transition-colors"
        title="New Tab"
      >
        <Plus size={10} />
      </button>
    </div>
  );
}
