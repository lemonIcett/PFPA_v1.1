import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type PredictionWithAction, type Prediction } from "@shared/schema";

export function usePredictions() {
  return useQuery({
    queryKey: [api.predictions.list.path],
    queryFn: async () => {
      const res = await fetch(api.predictions.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch predictions");
      // Validate with Zod schema if needed, or cast since we know the shape from route definition
      return await res.json() as PredictionWithAction[];
    },
    refetchInterval: 5000, // Poll every 5s for "live" feel
  });
}

export function useActOnPrediction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, action }: { id: number; action: 'approve' | 'reject' }) => {
      const url = buildUrl(api.predictions.act.path, { id });
      const res = await fetch(url, {
        method: api.predictions.act.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to act on prediction");
      return await res.json() as Prediction;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.predictions.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.actions.history.path] });
    },
  });
}

export function useActionHistory() {
  return useQuery({
    queryKey: [api.actions.history.path],
    queryFn: async () => {
      const res = await fetch(api.actions.history.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch history");
      return await res.json();
    },
  });
}
