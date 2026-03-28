import { useStore } from "zustand";
import { useGraphiQContext } from "../stores/create-store";

export function useSchema() {
  const { schema: schemaStore } = useGraphiQContext();

  const schema = useStore(schemaStore, (s) => s.schema);
  const isLoading = useStore(schemaStore, (s) => s.isLoading);
  const error = useStore(schemaStore, (s) => s.error);

  return { schema, isLoading, error };
}
