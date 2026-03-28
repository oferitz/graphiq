import type { GraphQLSchema } from "graphql";
import type React from "react";
import type { GraphiQFetcher } from "./fetcher";
import type { Plugin } from "./plugin";
import type { StorageAPI, Tab } from "./store";

export interface GraphiQSlots {
  root: string;
  sidebar: string;
  sidebarPanel: string;
  editor: string;
  toolbar: string;
  response: string;
  executeButton: string;
  tabs: string;
  variablesEditor: string;
  headersEditor: string;
}

export interface GraphiQProps {
  endpoint: string;
  headers?: Record<string, string>;
  defaultQuery?: string;
  schema?: GraphQLSchema;
  fetcher?: GraphiQFetcher;
  plugins?: Plugin[];
  storage?: StorageAPI;
  defaultTabs?: Tab[];
  onEditQuery?: (query: string) => void;
  onEditVariables?: (variables: string) => void;
  onEditHeaders?: (headers: string) => void;
  onExecute?: (params: { query: string; variables: string }) => void;
  showHistory?: boolean;
  showSchemaExplorer?: boolean;
  enableHeaders?: boolean;
  classNames?: Partial<GraphiQSlots>;
  className?: string;
}

export interface GraphiQProviderProps {
  endpoint: string;
  headers?: Record<string, string>;
  defaultQuery?: string;
  defaultTabs?: Tab[];
  schema?: GraphQLSchema;
  fetcher?: GraphiQFetcher;
  storage?: StorageAPI;
  children: React.ReactNode;
}
