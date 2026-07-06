import { useQuery } from "@tanstack/react-query";
import { fetchStats } from "../api/client";

export function useStats() {
  return useQuery({
    queryKey: ["stats"],
    queryFn: fetchStats,
    staleTime: 15_000,
    refetchInterval: 30_000,
  });
}
