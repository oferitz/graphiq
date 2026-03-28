import { useMemo } from "react";
import { json } from "@codemirror/lang-json";
import type { Extension } from "@codemirror/state";
import { useStore } from "zustand";
import { cn } from "../../lib/cn";
import { useGraphiQContext } from "../../stores/create-store";
import { useCodeMirror } from "./use-codemirror";

interface VariablesEditorProps {
  className?: string;
}

export function VariablesEditor({ className }: VariablesEditorProps) {
  const { editor } = useGraphiQContext();
  const variables = useStore(editor, (s) => s.variables);
  const setVariables = useStore(editor, (s) => s.setVariables);

  const extensions = useMemo<Extension[]>(() => [json()], []);

  const { containerRef } = useCodeMirror({
    value: variables,
    onChange: setVariables,
    extensions,
    placeholder: '{ "key": "value" }',
  });

  return (
    <div
      ref={containerRef}
      className={cn("flex-1 overflow-auto", className)}
    />
  );
}
