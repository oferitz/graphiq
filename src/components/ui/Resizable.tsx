import { useCallback, useRef, useState, type ReactNode } from "react";
import { cn } from "../../lib/cn";

interface ResizableProps {
  direction: "horizontal" | "vertical";
  first: ReactNode;
  second: ReactNode;
  defaultRatio?: number;
  minRatio?: number;
  maxRatio?: number;
  className?: string;
}

export function Resizable({
  direction,
  first,
  second,
  defaultRatio = 0.5,
  minRatio = 0.2,
  maxRatio = 0.8,
  className,
}: ResizableProps) {
  const [ratio, setRatio] = useState(defaultRatio);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      isDragging.current = true;
      const target = e.currentTarget as HTMLElement;
      target.setPointerCapture(e.pointerId);

      const handlePointerMove = (moveEvent: PointerEvent) => {
        if (!isDragging.current || !containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const newRatio = direction === "horizontal"
          ? (moveEvent.clientX - rect.left) / rect.width
          : (moveEvent.clientY - rect.top) / rect.height;
        setRatio(Math.min(maxRatio, Math.max(minRatio, newRatio)));
      };

      const handlePointerUp = () => {
        isDragging.current = false;
        target.removeEventListener("pointermove", handlePointerMove);
        target.removeEventListener("pointerup", handlePointerUp);
      };

      target.addEventListener("pointermove", handlePointerMove);
      target.addEventListener("pointerup", handlePointerUp);
    },
    [direction, minRatio, maxRatio],
  );

  const isHorizontal = direction === "horizontal";

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex overflow-hidden h-full",
        isHorizontal ? "flex-row" : "flex-col",
        className,
      )}
    >
      <div
        className="overflow-hidden flex flex-col"
        style={{ flexBasis: `${ratio * 100}%`, flexShrink: 0 }}
      >
        {first}
      </div>

      <div
        onPointerDown={handlePointerDown}
        className={cn(
          "flex-shrink-0 relative z-10",
          isHorizontal
            ? "w-px cursor-col-resize hover:w-[2px] bg-gq-border hover:bg-gq-accent transition-all"
            : "h-px cursor-row-resize hover:h-[2px] bg-gq-border hover:bg-gq-accent transition-all",
        )}
      />

      <div
        className="overflow-hidden flex flex-col flex-1"
        style={{ flexBasis: `${(1 - ratio) * 100}%` }}
      >
        {second}
      </div>
    </div>
  );
}
