export type DirectiveCategory =
  | "LABELING"
  | "MANUFACTURING"
  | "CLINICAL_TRIALS"
  | "POST_MARKET"
  | "SAFETY_ALERT"
  | "GUIDANCE"
  | "REGISTRATION"
  | "PHARMACOVIGILANCE";

export type Severity =
  | "CRITICAL"
  | "HIGH"
  | "MEDIUM"
  | "LOW"
  | "INFORMATIONAL";

export type DirectiveStatus =
  | "DRAFT"
  | "ACTIVE"
  | "UNDER_REVIEW"
  | "SUPERSEDED"
  | "WITHDRAWN"
  | "EXPIRED";

export type Priority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export type ActionItemStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "ESCALATED"
  | "DISMISSED";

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

export interface RegulatoryAuthority {
  id: string;
  name: string;
  abbreviation: string;
  country: string;
  region: string | null;
  jurisdictionCode: string | null;
  contactEmail: string | null;
  websiteUrl: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { directives: number };
}

export interface ComplianceDirective {
  id: string;
  authorityId: string;
  referenceNumber: string | null;
  title: string;
  description: string | null;
  category: DirectiveCategory;
  severity: Severity;
  issuedDate: string | null;
  effectiveDate: string | null;
  expirationDate: string | null;
  status: DirectiveStatus;
  documentUrl: string | null;
  createdAt: string;
  updatedAt: string;
  authority?: {
    id: string;
    name: string;
    abbreviation: string;
    country: string;
  };
  _count?: { actionItems: number };
  dataQuality?: DataQualityResult;
}

export interface ActionItem {
  id: string;
  directiveId: string;
  title: string;
  description: string | null;
  priority: Priority;
  status: ActionItemStatus;
  assignee: string | null;
  dueDate: string | null;
  completedDate: string | null;
  resolutionNotes: string | null;
  flagged: boolean;
  flagReason: string | null;
  createdAt: string;
  updatedAt: string;
  directive?: ComplianceDirective & {
    authority?: RegulatoryAuthority;
  };
  dataQuality?: DataQualityResult;
}

export interface AuditLogEntry {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  field: string | null;
  oldValue: string | null;
  newValue: string | null;
  performedBy: string;
  timestamp: string;
}

export interface PaginationInfo {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationInfo;
}

export interface StatsResponse {
  data: {
    actionItems: {
      total: number;
      flagged: number;
      critical: number;
      overdue: number;
      byStatus: {
        pending: number;
        inProgress: number;
        resolved: number;
        escalated: number;
      };
    };
    directives: { total: number };
    authorities: { total: number };
  };
}

export interface ActionItemFilters {
  status?: string;
  priority?: string;
  authorityId?: string;
  flagged?: string;
  search?: string;
  overdue?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}
