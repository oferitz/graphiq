import { useMemo } from "react";
import { json } from "@codemirror/lang-json";
import type { Extension } from "@codemirror/state";
import { useStore } from "zustand";
import { cn } from "../../lib/cn";
import { useGraphiQContext } from "../../stores/create-store";
import { useCodeMirror } from "./use-codemirror";

interface HeadersEditorProps {
  className?: string;
}

export function HeadersEditor({ className }: HeadersEditorProps) {
  const { editor } = useGraphiQContext();
  const headers = useStore(editor, (s) => s.headers);
  const setHeaders = useStore(editor, (s) => s.setHeaders);

  const extensions = useMemo<Extension[]>(() => [json()], []);

  const { containerRef } = useCodeMirror({
    value: headers,
    onChange: setHeaders,
    extensions,
    placeholder: '{ "Authorization": "Bearer ..." }',
  });

  return (
    <div
      ref={containerRef}
      className={cn("flex-1 overflow-auto", className)}
    />
  );
}
