import { MagicWand } from "@phosphor-icons/react";
import { cn } from "../../lib/cn";

interface PrettifyButtonProps {
  onPrettify: () => void;
  className?: string;
}

export function PrettifyButton({ onPrettify, className }: PrettifyButtonProps) {
  return (
    <button
      type="button"
      onClick={onPrettify}
      className={cn(
        "inline-flex items-center justify-center p-1 rounded-gq text-gq-text-tertiary",
        "transition-colors hover:text-gq-text-secondary hover:bg-gq-bg-elevated",
        className,
      )}
      title="Prettify (Ctrl+Shift+P)"
    >
      <MagicWand size={13} />
    </button>
  );
}
