import type { GraphQLSchema } from "graphql";
import type React from "react";

export interface PluginContext {
  schema: GraphQLSchema | null;
  query: string;
  variables: string;
  execute: () => Promise<void>;
}

export interface Plugin {
  name: string;
  icon?: React.ReactNode;
  title?: string;
  content: (context: PluginContext) => React.ReactNode;
}
