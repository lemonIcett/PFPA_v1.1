import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type ContextLog } from "@shared/routes";
import { insertContextLogSchema } from "@shared/schema";
import type { z } from "zod";

export function useContextLogs(limit = 20) {
  return useQuery({
    queryKey: [api.context.list.path, limit],
    queryFn: async () => {
      const url = `${api.context.list.path}?limit=${limit}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch context logs");
      return await res.json() as ContextLog[];
    },
    refetchInterval: 3000, // Poll frequently for context updates
  });
}

export function useIngestContext() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: z.infer<typeof insertContextLogSchema>) => {
      const res = await fetch(api.context.ingest.path, {
        method: api.context.ingest.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to ingest context");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.context.list.path] });
    },
  });
}
