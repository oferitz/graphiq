import { Info } from "@phosphor-icons/react";
import type { Plugin } from "graphiq";

export const infoPlugin: Plugin = {
  name: "info",
  title: "Query Info",
  icon: <Info size={16} />,
  content: ({ query, schema }) => {
    const lineCount = query.split("\n").length;
    const charCount = query.length;
    const typeCount = schema
      ? Object.keys(schema.getTypeMap()).filter((t) => !t.startsWith("__")).length
      : 0;

    return (
      <div style={{ padding: 12, fontSize: 12, fontFamily: "var(--gq-font-mono)" }}>
        <div style={{ marginBottom: 8, fontFamily: "var(--gq-font-display)", fontStyle: "italic", fontSize: 14, color: "var(--gq-text-secondary)" }}>
          Query Info
        </div>
        <div style={{ color: "var(--gq-text-secondary)", lineHeight: 2 }}>
          <div>Lines: <span style={{ color: "var(--gq-text)" }}>{lineCount}</span></div>
          <div>Characters: <span style={{ color: "var(--gq-text)" }}>{charCount}</span></div>
          <div>Schema types: <span style={{ color: "var(--gq-text)" }}>{typeCount}</span></div>
        </div>
      </div>
    );
  },
};
