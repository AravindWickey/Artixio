import {
  ActionItemStatus,
  DirectiveStatus,
  Priority,
  ComplianceDirective,
  ActionItem,
} from "@prisma/client";

export type FlagReason =
  | "DATE_CONFLICT"
  | "STATUS_MISMATCH"
  | "UNASSIGNED_CRITICAL"
  | "FUTURE_COMPLETION"
  | "OVERDUE"
  | "MISSING_DATES"
  | "POTENTIAL_DUPLICATE";

export type DataQualityStatus = "CLEAN" | "WARNING" | "ERROR";

export interface DataQualityFlag {
  reason: FlagReason;
  severity: DataQualityStatus;
  message: string;
}

export interface DataQualityResult {
  status: DataQualityStatus;
  flags: DataQualityFlag[];
}

export function assessDirectiveQuality(
  directive: ComplianceDirective
): DataQualityResult {
  const flags: DataQualityFlag[] = [];

  if (!directive.effectiveDate) {
    flags.push({
      reason: "MISSING_DATES",
      severity: "WARNING",
      message: "Missing effective date — compliance timeline unclear",
    });
  }

  if (directive.effectiveDate && directive.expirationDate) {
    if (
      new Date(directive.expirationDate) < new Date(directive.effectiveDate)
    ) {
      flags.push({
        reason: "DATE_CONFLICT",
        severity: "ERROR",
        message: `Expiration date (${directive.expirationDate.toISOString().split("T")[0]}) is before effective date (${directive.effectiveDate.toISOString().split("T")[0]})`,
      });
    }
  }

  if (!directive.issuedDate) {
    flags.push({
      reason: "MISSING_DATES",
      severity: "WARNING",
      message: "Missing issued date — origin timeline unknown",
    });
  }

  return { status: deriveStatus(flags), flags };
}

export function assessActionItemQuality(
  item: ActionItem & { directive?: ComplianceDirective | null }
): DataQualityResult {
  const flags: DataQualityFlag[] = [];

  if (
    !item.assignee &&
    (item.priority === Priority.CRITICAL || item.priority === Priority.HIGH)
  ) {
    flags.push({
      reason: "UNASSIGNED_CRITICAL",
      severity: "ERROR",
      message: `${item.priority} priority item has no assignee`,
    });
  }

  if (item.completedDate && new Date(item.completedDate) > new Date()) {
    flags.push({
      reason: "FUTURE_COMPLETION",
      severity: "ERROR",
      message: `Completed date (${item.completedDate.toISOString().split("T")[0]}) is in the future`,
    });
  }

  if (
    item.dueDate &&
    new Date(item.dueDate) < new Date() &&
    (item.status === ActionItemStatus.PENDING ||
      item.status === ActionItemStatus.IN_PROGRESS)
  ) {
    flags.push({
      reason: "OVERDUE",
      severity: "WARNING",
      message: `Past due date (${item.dueDate.toISOString().split("T")[0]}) — status still ${item.status}`,
    });
  }

  if (item.directive) {
    const withdrawn =
      item.directive.status === DirectiveStatus.WITHDRAWN ||
      item.directive.status === DirectiveStatus.EXPIRED;
    const active =
      item.status === ActionItemStatus.IN_PROGRESS ||
      item.status === ActionItemStatus.PENDING;
    if (withdrawn && active) {
      flags.push({
        reason: "STATUS_MISMATCH",
        severity: "ERROR",
        message: `Action item is ${item.status} but parent directive is ${item.directive.status}`,
      });
    }
  }

  if (!item.dueDate) {
    flags.push({
      reason: "MISSING_DATES",
      severity: "WARNING",
      message: "No due date set — cannot track compliance deadline",
    });
  }

  return { status: deriveStatus(flags), flags };
}

export function detectPotentialDuplicates(
  directives: ComplianceDirective[]
): Map<string, string[]> {
  const duplicateGroups = new Map<string, string[]>();
  const titleMap = new Map<string, string[]>();

  for (const d of directives) {
    const normalized = d.title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    const key = `${d.authorityId}::${normalized}`;
    if (!titleMap.has(key)) {
      titleMap.set(key, []);
    }
    titleMap.get(key)!.push(d.id);
  }

  for (const [key, ids] of titleMap.entries()) {
    if (ids.length > 1) {
      duplicateGroups.set(key, ids);
    }
  }

  return duplicateGroups;
}

function deriveStatus(flags: DataQualityFlag[]): DataQualityStatus {
  if (flags.some((f) => f.severity === "ERROR")) return "ERROR";
  if (flags.some((f) => f.severity === "WARNING")) return "WARNING";
  return "CLEAN";
}
