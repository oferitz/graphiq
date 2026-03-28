import { useStore } from "zustand";
import { useGraphiQContext } from "../stores/create-store";

export function useQuery() {
  const { execution } = useGraphiQContext();

  const response = useStore(execution, (s) => s.response);
  const isLoading = useStore(execution, (s) => s.isLoading);
  const error = useStore(execution, (s) => s.error);
  const duration = useStore(execution, (s) => s.duration);
  const cancel = useStore(execution, (s) => s.cancel);

  return { response, isLoading, error, duration, cancel };
}
