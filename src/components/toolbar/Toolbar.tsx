import { useStore } from "zustand";
import { cn } from "../../lib/cn";
import { useGraphiQContext } from "../../stores/create-store";
import { graphiqVariants } from "../../styles/variants";
import { ExecuteButton } from "./ExecuteButton";
import { PrettifyButton } from "./PrettifyButton";

interface ToolbarProps {
  onExecute: () => void;
  className?: string;
}

export function Toolbar({ onExecute, className }: ToolbarProps) {
  const { execution, editor } = useGraphiQContext();
  const isLoading = useStore(execution, (s) => s.isLoading);
  const cancel = useStore(execution, (s) => s.cancel);
  const prettify = useStore(editor, (s) => s.prettify);
  const duration = useStore(execution, (s) => s.duration);
  const slots = graphiqVariants();

  return (
    <div
      className={cn(slots.toolbar(), className)}
      style={{ height: "var(--gq-toolbar-height)" }}
    >
      <div className="flex items-center gap-1.5 mr-auto">
        <ExecuteButton
          isLoading={isLoading}
          onExecute={onExecute}
          onCancel={cancel}
        />
        <PrettifyButton onPrettify={prettify} />
      </div>

      {duration !== null && (
        <span className="text-[10px] font-gq-mono text-gq-text-tertiary tabular-nums">
          {duration}ms
        </span>
      )}
    </div>
  );
}
