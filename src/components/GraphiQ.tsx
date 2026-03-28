import { useCallback, useEffect } from "react";
import { useStore } from "zustand";
import { cn } from "../lib/cn";
import { createDefaultFetcher } from "../lib/fetcher";
import { useGraphiQContext } from "../stores/create-store";
import { graphiqVariants } from "../styles/variants";
import type { GraphiQProps } from "../types/props";
import { HeadersEditor } from "./editor/HeadersEditor";
import { QueryEditor } from "./editor/QueryEditor";
import { ResponseViewer } from "./editor/ResponseViewer";
import { VariablesEditor } from "./editor/VariablesEditor";
import { QueryExplorer } from "./explorer/QueryExplorer";
import { GraphiQProvider } from "./GraphiQProvider";
import { QueryHistory } from "./history/QueryHistory";
import { SchemaExplorer } from "./schema/SchemaExplorer";
import { Sidebar } from "./sidebar/Sidebar";
import { TabBar } from "./tabs/TabBar";
import { Toolbar } from "./toolbar/Toolbar";
import { Resizable } from "./ui/Resizable";

function PanelLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center px-2 h-7 border-b border-gq-border">
      <span className="text-[10px] font-gq-mono text-gq-text-tertiary uppercase tracking-widest">
        {children}
      </span>
    </div>
  );
}

function GraphiQInner({
  endpoint,
  headers,
  enableHeaders = true,
  showHistory = true,
  showSchemaExplorer = true,
  plugins = [],
  onEditQuery,
  onEditVariables,
  onEditHeaders,
  onExecute,
  classNames,
  className,
}: Omit<GraphiQProps, "schema" | "fetcher" | "storage" | "defaultQuery" | "defaultTabs">) {
  const stores = useGraphiQContext();
  const activeSidebarPanel = useStore(stores.ui, (s) => s.activeSidebarPanel);
  const isLoading = useStore(stores.execution, (s) => s.isLoading);
  const slots = graphiqVariants();

  useEffect(() => {
    if (!onEditQuery) return;
    return stores.editor.subscribe((state) => onEditQuery(state.query));
  }, [stores.editor, onEditQuery]);

  useEffect(() => {
    if (!onEditVariables) return;
    return stores.editor.subscribe((state) => onEditVariables(state.variables));
  }, [stores.editor, onEditVariables]);

  useEffect(() => {
    if (!onEditHeaders) return;
    return stores.editor.subscribe((state) => onEditHeaders(state.headers));
  }, [stores.editor, onEditHeaders]);

  const execute = useCallback(async () => {
    const { query, variables, headers: editorHeaders } = stores.editor.getState();
    const fetcher = createDefaultFetcher(endpoint, headers);

    let parsedVariables: Record<string, unknown> | undefined;
    try {
      parsedVariables = variables ? JSON.parse(variables) : undefined;
    } catch { /* invalid JSON */ }

    let parsedHeaders: Record<string, string> | undefined;
    try {
      parsedHeaders = editorHeaders ? JSON.parse(editorHeaders) : undefined;
    } catch { /* invalid JSON */ }

    onExecute?.({ query, variables });

    await stores.execution.getState().execute(fetcher, {
      query,
      variables: parsedVariables,
      headers: parsedHeaders,
    });

    stores.history.getState().addEntry({
      query,
      variables,
      headers: editorHeaders,
      operationName: null,
    });
  }, [stores, endpoint, headers, onExecute]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === "Enter") {
        e.preventDefault();
        if (!isLoading) execute();
        else stores.execution.getState().cancel();
      }
      if (mod && e.shiftKey && e.key === "p") {
        e.preventDefault();
        stores.editor.getState().prettify();
      }
      if (e.key === "Escape" && isLoading) {
        stores.execution.getState().cancel();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [execute, isLoading, stores]);

  return (
    <div className={cn(slots.root(), classNames?.root, className)}>
      <Sidebar
        showHistory={showHistory}
        showSchemaExplorer={showSchemaExplorer}
        plugins={plugins}
        className={classNames?.sidebar}
      />

      {activeSidebarPanel && (
        <div
          className={cn(slots.sidebarPanel(), classNames?.sidebarPanel)}
          style={{ width: 260 }}
        >
          {activeSidebarPanel === "explorer" && <QueryExplorer />}
          {activeSidebarPanel === "schema" && <SchemaExplorer />}
          {activeSidebarPanel === "history" && <QueryHistory />}
          {plugins.map(
            (plugin) =>
              activeSidebarPanel === plugin.name && (
                <div key={plugin.name} className="h-full">
                  {plugin.content({
                    schema: stores.schema.getState().schema,
                    query: stores.editor.getState().query,
                    variables: stores.editor.getState().variables,
                    execute,
                  })}
                </div>
              ),
          )}
        </div>
      )}

      <Resizable
        direction="horizontal"
        className="flex-1"
        defaultRatio={0.5}
        first={
          <div className={cn("flex flex-col h-full", slots.editor(), classNames?.editor)}>
            <TabBar className={classNames?.tabs} />
            <Toolbar onExecute={execute} className={classNames?.toolbar} />
            <Resizable
              direction="vertical"
              className="flex-1"
              defaultRatio={0.7}
              minRatio={0.3}
              first={<QueryEditor />}
              second={
                enableHeaders ? (
                  <Resizable
                    direction="horizontal"
                    className="h-full"
                    defaultRatio={0.5}
                    first={
                      <div className={cn("flex flex-col h-full border-t border-gq-border", classNames?.variablesEditor)}>
                        <PanelLabel>Variables</PanelLabel>
                        <VariablesEditor />
                      </div>
                    }
                    second={
                      <div className={cn("flex flex-col h-full border-t border-gq-border", classNames?.headersEditor)}>
                        <PanelLabel>Headers</PanelLabel>
                        <HeadersEditor />
                      </div>
                    }
                  />
                ) : (
                  <div className={cn("flex flex-col h-full border-t border-gq-border", classNames?.variablesEditor)}>
                    <PanelLabel>Variables</PanelLabel>
                    <VariablesEditor />
                  </div>
                )
              }
            />
          </div>
        }
        second={
          <div className={cn("flex flex-col h-full", slots.response(), classNames?.response)}>
            <ResponseHeader />
            <ResponseViewer />
          </div>
        }
      />
    </div>
  );
}

function ResponseHeader() {
  const { execution } = useGraphiQContext();
  const isLoading = useStore(execution, (s) => s.isLoading);
  const duration = useStore(execution, (s) => s.duration);

  return (
    <div className="flex items-center px-2 h-7 border-b border-gq-border relative overflow-hidden">
      <span className="text-[10px] font-gq-mono text-gq-text-tertiary uppercase tracking-widest">
        Response
      </span>
      {duration !== null && !isLoading && (
        <span className="ml-auto text-[10px] font-gq-mono text-gq-text-tertiary tabular-nums">
          {duration}ms
        </span>
      )}
      {isLoading && (
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gq-border overflow-hidden">
          <div className="h-full w-1/4 bg-gq-accent animate-[gq-shimmer_1s_ease-in-out_infinite]" />
        </div>
      )}
    </div>
  );
}

export function GraphiQ({
  endpoint,
  headers,
  defaultQuery,
  schema,
  fetcher,
  storage,
  defaultTabs,
  ...rest
}: GraphiQProps) {
  return (
    <GraphiQProvider
      endpoint={endpoint}
      headers={headers}
      defaultQuery={defaultQuery}
      defaultTabs={defaultTabs}
      schema={schema}
      fetcher={fetcher}
      storage={storage}
    >
      <GraphiQInner endpoint={endpoint} headers={headers} {...rest} />
    </GraphiQProvider>
  );
}
