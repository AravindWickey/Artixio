import axios from "axios";
import type {
  ActionItem,
  ActionItemFilters,
  AuditLogEntry,
  PaginatedResponse,
  RegulatoryAuthority,
  StatsResponse,
} from "../types";

const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

export async function fetchAuthorities(): Promise<RegulatoryAuthority[]> {
  const { data } = await api.get<{ data: RegulatoryAuthority[] }>("/authorities");
  return data.data;
}

export async function fetchActionItems(
  filters: ActionItemFilters = {}
): Promise<PaginatedResponse<ActionItem>> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== null) {
      params.set(key, String(value));
    }
  });
  const { data } = await api.get<PaginatedResponse<ActionItem>>(
    `/action-items?${params.toString()}`
  );
  return data;
}

export async function fetchActionItem(id: string): Promise<ActionItem> {
  const { data } = await api.get<{ data: ActionItem }>(`/action-items/${id}`);
  return data.data;
}

export async function updateActionItemStatus(
  id: string,
  status: string,
  performedBy: string,
  resolutionNotes?: string
): Promise<ActionItem> {
  const { data } = await api.patch<{ data: ActionItem }>(
    `/action-items/${id}/status`,
    { status, performedBy, resolutionNotes }
  );
  return data.data;
}

export async function updateActionItem(
  id: string,
  updates: {
    assignee?: string | null;
    resolutionNotes?: string | null;
    performedBy: string;
  }
): Promise<ActionItem> {
  const { data } = await api.patch<{ data: ActionItem }>(`/action-items/${id}`, updates);
  return data.data;
}

export async function fetchStats(): Promise<StatsResponse["data"]> {
  const { data } = await api.get<StatsResponse>("/stats");
  return data.data;
}

export async function fetchAuditLog(
  entityType?: string,
  entityId?: string
): Promise<AuditLogEntry[]> {
  const params = new URLSearchParams();
  if (entityType) params.set("entityType", entityType);
  if (entityId) params.set("entityId", entityId);
  const { data } = await api.get<{ data: AuditLogEntry[] }>(`/audit-log?${params.toString()}`);
  return data.data;
}
