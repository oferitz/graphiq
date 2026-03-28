import { useMemo } from "react";
import { json } from "@codemirror/lang-json";
import type { Extension } from "@codemirror/state";
import { useStore } from "zustand";
import { cn } from "../../lib/cn";
import { useGraphiQContext } from "../../stores/create-store";
import { useCodeMirror } from "./use-codemirror";

interface ResponseViewerProps {
  className?: string;
}

export function ResponseViewer({ className }: ResponseViewerProps) {
  const { execution } = useGraphiQContext();
  const response = useStore(execution, (s) => s.response);
  const error = useStore(execution, (s) => s.error);

  const displayValue = error
    ? JSON.stringify({ error: error.message }, null, 2)
    : (response ?? "");

  const extensions = useMemo<Extension[]>(() => [json()], []);

  const { containerRef } = useCodeMirror({
    value: displayValue,
    extensions,
    readOnly: true,
    placeholder: "Response will appear here...",
  });

  return (
    <div
      ref={containerRef}
      className={cn("flex-1 overflow-auto", className)}
    />
  );
}
