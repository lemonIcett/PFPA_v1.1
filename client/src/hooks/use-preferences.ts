import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type Preference } from "@shared/routes";
import { insertPreferenceSchema } from "@shared/schema";
import type { z } from "zod";

export function usePreferences() {
  return useQuery({
    queryKey: [api.preferences.get.path],
    queryFn: async () => {
      const res = await fetch(api.preferences.get.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch preferences");
      return await res.json() as Preference;
    },
  });
}

export function useUpdatePreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: Partial<z.infer<typeof insertPreferenceSchema>>) => {
      const res = await fetch(api.preferences.update.path, {
        method: api.preferences.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to update preferences");
      return await res.json() as Preference;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.preferences.get.path] });
    },
  });
}
