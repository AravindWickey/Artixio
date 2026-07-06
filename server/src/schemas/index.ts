import { z } from "zod";

export const DirectiveCategorySchema = z.enum([
  "LABELING",
  "MANUFACTURING",
  "CLINICAL_TRIALS",
  "POST_MARKET",
  "SAFETY_ALERT",
  "GUIDANCE",
  "REGISTRATION",
  "PHARMACOVIGILANCE",
]);

export const SeveritySchema = z.enum([
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
  "INFORMATIONAL",
]);

export const DirectiveStatusSchema = z.enum([
  "DRAFT",
  "ACTIVE",
  "UNDER_REVIEW",
  "SUPERSEDED",
  "WITHDRAWN",
  "EXPIRED",
]);

export const PrioritySchema = z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]);

export const ActionItemStatusSchema = z.enum([
  "PENDING",
  "IN_PROGRESS",
  "RESOLVED",
  "ESCALATED",
  "DISMISSED",
]);

export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

export const SortSchema = z.object({
  sortBy: z.string().optional(),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
});

export const DirectiveFilterSchema = PaginationSchema.merge(SortSchema).extend({
  status: z.string().optional(),
  category: z.string().optional(),
  severity: z.string().optional(),
  authorityId: z.string().uuid().optional(),
  search: z.string().optional(),
});

export const ActionItemFilterSchema = PaginationSchema.merge(SortSchema).extend({
  status: z.string().optional(),
  priority: z.string().optional(),
  authorityId: z.string().uuid().optional(),
  directiveId: z.string().uuid().optional(),
  flagged: z.enum(["true", "false"]).optional(),
  assignee: z.string().optional(),
  search: z.string().optional(),
  overdue: z.enum(["true", "false"]).optional(),
});

export const UpdateActionItemStatusSchema = z.object({
  status: ActionItemStatusSchema,
  performedBy: z.string().min(1, "Performer identity is required"),
  resolutionNotes: z.string().optional(),
});

export const UpdateActionItemSchema = z.object({
  assignee: z.string().nullable().optional(),
  resolutionNotes: z.string().nullable().optional(),
  performedBy: z.string().min(1, "Performer identity is required"),
});

export const AuditLogFilterSchema = z.object({
  entityType: z.string().optional(),
  entityId: z.string().uuid().optional(),
});
