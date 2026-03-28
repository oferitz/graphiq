import {
  ClockCounterClockwise,
  Compass,
  TreeStructure,
} from "@phosphor-icons/react";
import { useStore } from "zustand";
import { cn } from "../../lib/cn";
import { useGraphiQContext } from "../../stores/create-store";
import { graphiqVariants } from "../../styles/variants";
import type { Plugin } from "../../types/plugin";

interface SidebarProps {
  showHistory?: boolean;
  showSchemaExplorer?: boolean;
  plugins?: Plugin[];
  className?: string;
}

function SidebarButton({
  icon,
  title,
  isActive,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={cn(
        "flex items-center justify-center w-7 h-7 rounded-[3px] transition-colors",
        isActive
          ? "text-gq-accent bg-gq-accent-subtle"
          : "text-gq-text-tertiary hover:text-gq-text-secondary",
      )}
    >
      {icon}
    </button>
  );
}

export function Sidebar({
  showHistory = true,
  showSchemaExplorer = true,
  plugins = [],
  className,
}: SidebarProps) {
  const { ui } = useGraphiQContext();
  const activeSidebarPanel = useStore(ui, (s) => s.activeSidebarPanel);
  const toggleSidebarPanel = useStore(ui, (s) => s.toggleSidebarPanel);
  const slots = graphiqVariants();

  return (
    <div
      className={cn(slots.sidebar(), className)}
      style={{ width: "var(--gq-sidebar-width)" }}
    >
      <SidebarButton
        icon={<Compass size={16} />}
        title="Explorer"
        isActive={activeSidebarPanel === "explorer"}
        onClick={() => toggleSidebarPanel("explorer")}
      />
      {showSchemaExplorer && (
        <SidebarButton
          icon={<TreeStructure size={16} />}
          title="Schema"
          isActive={activeSidebarPanel === "schema"}
          onClick={() => toggleSidebarPanel("schema")}
        />
      )}
      {showHistory && (
        <SidebarButton
          icon={<ClockCounterClockwise size={16} />}
          title="History"
          isActive={activeSidebarPanel === "history"}
          onClick={() => toggleSidebarPanel("history")}
        />
      )}
      {plugins.map((plugin) => (
        <SidebarButton
          key={plugin.name}
          icon={plugin.icon ?? <span className="text-[9px] font-gq-mono">{plugin.name[0]}</span>}
          title={plugin.title ?? plugin.name}
          isActive={activeSidebarPanel === plugin.name}
          onClick={() => toggleSidebarPanel(plugin.name)}
        />
      ))}
    </div>
  );
}
