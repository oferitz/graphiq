import { Play, Stop } from "@phosphor-icons/react";
import { cn } from "../../lib/cn";
import { graphiqVariants } from "../../styles/variants";

interface ExecuteButtonProps {
  isLoading: boolean;
  onExecute: () => void;
  onCancel: () => void;
  className?: string;
}

export function ExecuteButton({
  isLoading,
  onExecute,
  onCancel,
  className,
}: ExecuteButtonProps) {
  const slots = graphiqVariants();

  return (
    <button
      type="button"
      onClick={isLoading ? onCancel : onExecute}
      className={cn(
        slots.executeButton(),
        isLoading && "bg-gq-error hover:bg-gq-error/80",
        className,
      )}
      title={isLoading ? "Cancel (Esc)" : "Execute (Ctrl+Enter)"}
    >
      {isLoading ? (
        <Stop size={11} weight="fill" />
      ) : (
        <Play size={11} weight="fill" />
      )}
    </button>
  );
}
