import { useEffect, useRef } from "react";
import { Compartment, EditorState, type Extension } from "@codemirror/state";
import { EditorView, placeholder as cmPlaceholder } from "@codemirror/view";
import { basicSetup } from "codemirror";
import { graphiqSyntaxHighlighting } from "../../styles/codemirror-theme";

interface UseCodeMirrorOptions {
  value: string;
  onChange?: (value: string) => void;
  extensions?: Extension[];
  readOnly?: boolean;
  placeholder?: string;
}

export function useCodeMirror({
  value,
  onChange,
  extensions = [],
  readOnly = false,
  placeholder,
}: UseCodeMirrorOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // Compartment for dynamic extensions (schema-aware, etc.)
  const dynamicCompartment = useRef(new Compartment());

  // Create editor on mount
  useEffect(() => {
    if (!containerRef.current) return;

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        onChangeRef.current?.(update.state.doc.toString());
      }
    });

    const theme = EditorView.theme({
      "&": {
        height: "100%",
      },
      ".cm-content": {
        fontFamily: "var(--gq-font-mono)",
        fontSize: "var(--gq-editor-font-size, 13px)",
        lineHeight: "var(--gq-editor-line-height, 1.6)",
      },
      ".cm-gutters": {
        backgroundColor: "transparent",
        borderRight: "1px solid var(--gq-border)",
        color: "var(--gq-text-tertiary)",
        fontSize: "11px",
        minWidth: "36px",
      },
      ".cm-activeLineGutter": {
        backgroundColor: "transparent",
        color: "var(--gq-text-secondary)",
      },
      ".cm-activeLine": {
        backgroundColor: "rgba(255, 255, 255, 0.02)",
      },
      ".cm-cursor": {
        borderLeftColor: "var(--gq-accent)",
        borderLeftWidth: "1.5px",
      },
      ".cm-selectionBackground": {
        backgroundColor: "var(--gq-accent-subtle) !important",
      },
      "&.cm-focused .cm-selectionBackground": {
        backgroundColor: "var(--gq-accent-muted) !important",
      },
      ".cm-tooltip": {
        backgroundColor: "var(--gq-bg-elevated)",
        border: "1px solid var(--gq-border-active)",
        borderRadius: "var(--gq-radius)",
        color: "var(--gq-text)",
        fontSize: "12px",
        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.5)",
      },
      ".cm-tooltip-autocomplete": {
        "& > ul": {
          fontFamily: "var(--gq-font-mono)",
          fontSize: "12px",
        },
        "& > ul > li": {
          padding: "2px 8px",
        },
        "& > ul > li[aria-selected]": {
          backgroundColor: "var(--gq-accent-subtle)",
          color: "var(--gq-accent)",
        },
      },
      ".cm-completionLabel": {
        fontFamily: "var(--gq-font-mono)",
      },
      ".cm-completionDetail": {
        fontFamily: "var(--gq-font-mono)",
        color: "var(--gq-text-tertiary)",
        fontSize: "10px",
        fontStyle: "normal",
      },
    });

    const editorExtensions: Extension[] = [
      basicSetup,
      graphiqSyntaxHighlighting,
      theme,
      updateListener,
      dynamicCompartment.current.of(extensions),
    ];

    if (readOnly) {
      editorExtensions.push(EditorState.readOnly.of(true));
      editorExtensions.push(EditorView.editable.of(false));
    }

    if (placeholder) {
      editorExtensions.push(cmPlaceholder(placeholder));
    }

    const state = EditorState.create({
      doc: value,
      extensions: editorExtensions,
    });

    const view = new EditorView({
      state,
      parent: containerRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update dynamic extensions when they change (e.g., schema arrives)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    view.dispatch({
      effects: dynamicCompartment.current.reconfigure(extensions),
    });
  }, [extensions]);

  // Sync external value changes
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    const currentValue = view.state.doc.toString();
    if (currentValue !== value) {
      view.dispatch({
        changes: {
          from: 0,
          to: currentValue.length,
          insert: value,
        },
      });
    }
  }, [value]);

  return { containerRef, viewRef };
}
