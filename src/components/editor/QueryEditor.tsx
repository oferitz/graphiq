import { useMemo } from "react";
import type { Extension } from "@codemirror/state";
import { graphql } from "cm6-graphql";
import { useStore } from "zustand";
import { cn } from "../../lib/cn";
import { useGraphiQContext } from "../../stores/create-store";
import { useCodeMirror } from "./use-codemirror";

interface QueryEditorProps {
  className?: string;
}

export function QueryEditor({ className }: QueryEditorProps) {
  const { editor, schema: schemaStore } = useGraphiQContext();
  const query = useStore(editor, (s) => s.query);
  const setQuery = useStore(editor, (s) => s.setQuery);
  const schema = useStore(schemaStore, (s) => s.schema);

  const extensions = useMemo<Extension[]>(
    () => [graphql(schema ?? undefined)],
    [schema],
  );

  const { containerRef } = useCodeMirror({
    value: query,
    onChange: setQuery,
    extensions,
    placeholder: "# Write your GraphQL query here...",
  });

  return (
    <div
      ref={containerRef}
      className={cn("flex-1 overflow-auto", className)}
    />
  );
}
