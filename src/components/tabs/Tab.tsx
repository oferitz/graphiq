import { X } from "@phosphor-icons/react";
import { cn } from "../../lib/cn";

interface TabProps {
  name: string;
  isActive: boolean;
  canClose: boolean;
  onClick: () => void;
  onClose: () => void;
}

export function Tab({ name, isActive, canClose, onClick, onClose }: TabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex items-center gap-1 px-2.5 h-[var(--gq-toolbar-height)] text-[11px] font-gq-mono transition-colors",
        isActive
          ? "text-gq-text"
          : "text-gq-text-tertiary hover:text-gq-text-secondary",
      )}
    >
      <span>{name}</span>

      {canClose && (
        <span
          role="button"
          tabIndex={-1}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.stopPropagation();
              onClose();
            }
          }}
          className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-gq-error"
        >
          <X size={9} />
        </span>
      )}

      {isActive && (
        <span className="absolute bottom-0 left-2.5 right-2.5 h-px bg-gq-accent" />
      )}
    </button>
  );
}
