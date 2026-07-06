import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchActionItems,
  fetchActionItem,
  updateActionItemStatus,
  updateActionItem,
} from "../api/client";
import type { ActionItemFilters } from "../types";

export function useActionItems(filters: ActionItemFilters = {}) {
  return useQuery({
    queryKey: ["actionItems", filters],
    queryFn: () => fetchActionItems(filters),
    staleTime: 30_000,
  });
}

export function useActionItem(id: string | null) {
  return useQuery({
    queryKey: ["actionItem", id],
    queryFn: () => fetchActionItem(id!),
    enabled: !!id,
  });
}

export function useUpdateActionItemStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
      performedBy,
      resolutionNotes,
    }: {
      id: string;
      status: string;
      performedBy: string;
      resolutionNotes?: string;
    }) => updateActionItemStatus(id, status, performedBy, resolutionNotes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["actionItems"] });
      queryClient.invalidateQueries({ queryKey: ["actionItem"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      queryClient.invalidateQueries({ queryKey: ["auditLog"] });
    },
  });
}

export function useUpdateActionItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      ...updates
    }: {
      id: string;
      assignee?: string | null;
      resolutionNotes?: string | null;
      performedBy: string;
    }) => updateActionItem(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["actionItems"] });
      queryClient.invalidateQueries({ queryKey: ["actionItem"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
