import { Star, Trash } from "@phosphor-icons/react";
import { useStore } from "zustand";
import { cn } from "../../lib/cn";
import { useGraphiQContext } from "../../stores/create-store";

interface QueryHistoryProps {
  className?: string;
}

export function QueryHistory({ className }: QueryHistoryProps) {
  const { history, editor } = useGraphiQContext();
  const entries = useStore(history, (s) => s.entries);
  const removeEntry = useStore(history, (s) => s.removeEntry);
  const toggleFavorite = useStore(history, (s) => s.toggleFavorite);
  const clearHistory = useStore(history, (s) => s.clearHistory);
  const setQuery = useStore(editor, (s) => s.setQuery);
  const setVariables = useStore(editor, (s) => s.setVariables);
  const setHeaders = useStore(editor, (s) => s.setHeaders);

  const loadEntry = (entry: (typeof entries)[number]) => {
    setQuery(entry.query);
    setVariables(entry.variables);
    setHeaders(entry.headers);
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {entries.length > 0 && (
        <div className="flex items-center justify-end px-2 py-1 border-b border-gq-border">
          <button
            type="button"
            onClick={clearHistory}
            className="text-[10px] font-gq-mono text-gq-text-tertiary hover:text-gq-error transition-colors"
          >
            Clear
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {entries.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gq-text-tertiary text-[11px] font-gq-mono">
            No history
          </div>
        ) : (
          <ul>
            {entries.map((entry) => (
              <li key={entry.id} className="group relative border-b border-gq-border">
                <button
                  type="button"
                  onClick={() => loadEntry(entry)}
                  className="w-full text-left px-2 py-1.5 hover:bg-gq-bg-elevated transition-colors"
                >
                  <pre className="text-[10px] font-gq-mono text-gq-text-secondary truncate leading-relaxed">
                    {entry.query.trim().slice(0, 60)}
                  </pre>
                  <span className="text-[9px] text-gq-text-tertiary font-gq-mono">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </span>
                </button>
                <div className="absolute right-1 top-1/2 -translate-y-1/2 hidden group-hover:flex gap-0.5">
                  <button
                    type="button"
                    onClick={() => toggleFavorite(entry.id)}
                    className={cn(
                      "p-0.5 transition-colors",
                      entry.favorite ? "text-gq-warning" : "text-gq-text-tertiary hover:text-gq-warning",
                    )}
                  >
                    <Star size={10} weight={entry.favorite ? "fill" : "regular"} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeEntry(entry.id)}
                    className="p-0.5 text-gq-text-tertiary hover:text-gq-error transition-colors"
                  >
                    <Trash size={10} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
