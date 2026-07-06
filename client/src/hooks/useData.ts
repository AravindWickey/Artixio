import { useQuery } from "@tanstack/react-query";
import { fetchAuthorities, fetchAuditLog } from "../api/client";

export function useAuthorities() {
  return useQuery({
    queryKey: ["authorities"],
    queryFn: fetchAuthorities,
    staleTime: 60_000,
  });
}

export function useAuditLog(entityType?: string, entityId?: string) {
  return useQuery({
    queryKey: ["auditLog", entityType, entityId],
    queryFn: () => fetchAuditLog(entityType, entityId),
    enabled: !!entityId,
  });
}
