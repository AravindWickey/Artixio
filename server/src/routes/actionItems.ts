import { Router, Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import prisma from "../lib/prisma";
import { validateQuery, validateBody } from "../middleware/validate";
import {
  ActionItemFilterSchema,
  UpdateActionItemStatusSchema,
  UpdateActionItemSchema,
} from "../schemas";
import { sanitizeRecord } from "../services/sanitizer";
import { assessActionItemQuality } from "../services/dataQuality";

const router = Router();

const SANITIZE_FIELDS = ["title", "description", "resolutionNotes"] as const;

router.get(
  "/",
  validateQuery(ActionItemFilterSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        page, pageSize, sortBy, sortOrder,
        status, priority, authorityId, directiveId,
        flagged, assignee, search, overdue,
      } = req.query as Record<string, string>;

      const pageNum = Number(page) || 1;
      const size = Number(pageSize) || 25;
      const where: Prisma.ActionItemWhereInput = {};

      if (status) {
        where.status = { in: status.split(",") as Prisma.EnumActionItemStatusFilter["in"] };
      }
      if (priority) {
        where.priority = { in: priority.split(",") as Prisma.EnumPriorityFilter["in"] };
      }
      if (authorityId) {
        where.directive = { authorityId };
      }
      if (directiveId) {
        where.directiveId = directiveId;
      }
      if (flagged === "true") {
        where.flagged = true;
      }
      if (assignee) {
        where.assignee = assignee === "unassigned"
          ? null
          : { contains: assignee, mode: "insensitive" };
      }
      if (search) {
        where.OR = [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          { assignee: { contains: search, mode: "insensitive" } },
        ];
      }
      if (overdue === "true") {
        where.dueDate = { lt: new Date() };
        where.status = { in: ["PENDING", "IN_PROGRESS"] };
      }

      const validSortFields = ["title", "priority", "status", "dueDate", "assignee", "createdAt", "flagged"];
      const orderByField = validSortFields.includes(sortBy) ? sortBy : "createdAt";
      const orderBy = { [orderByField]: sortOrder === "asc" ? "asc" : "desc" };

      const [items, total] = await Promise.all([
        prisma.actionItem.findMany({
          where,
          include: {
            directive: {
              include: {
                authority: {
                  select: { id: true, name: true, abbreviation: true, country: true },
                },
              },
            },
          },
          orderBy,
          skip: (pageNum - 1) * size,
          take: size,
        }),
        prisma.actionItem.count({ where }),
      ]);

      const enriched = items.map((item) => ({
        ...sanitizeRecord(item, [...SANITIZE_FIELDS]),
        dataQuality: assessActionItemQuality(item),
      }));

      res.json({
        data: enriched,
        pagination: { page: pageNum, pageSize: size, total, totalPages: Math.ceil(total / size) },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const item = await prisma.actionItem.findUnique({
      where: { id },
      include: { directive: { include: { authority: true } } },
    });

    if (!item) {
      res.status(404).json({ status: 404, code: "NOT_FOUND", message: "Action item not found" });
      return;
    }

    res.json({
      data: {
        ...sanitizeRecord(item, [...SANITIZE_FIELDS]),
        dataQuality: assessActionItemQuality(item),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch(
  "/:id/status",
  validateBody(UpdateActionItemStatusSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const { status, performedBy, resolutionNotes } = req.body;

      const current = await prisma.actionItem.findUnique({ where: { id } });
      if (!current) {
        res.status(404).json({ status: 404, code: "NOT_FOUND", message: "Action item not found" });
        return;
      }

      const [updated] = await prisma.$transaction([
        prisma.actionItem.update({
          where: { id },
          data: {
            status,
            resolutionNotes: resolutionNotes ?? current.resolutionNotes,
            completedDate:
              status === "RESOLVED" || status === "DISMISSED"
                ? new Date()
                : current.completedDate,
          },
          include: { directive: { include: { authority: true } } },
        }),
        prisma.auditLog.create({
          data: {
            entityType: "ActionItem",
            entityId: id as string,
            action: "STATUS_CHANGE",
            field: "status",
            oldValue: current.status,
            newValue: status as string,
            performedBy: performedBy as string,
          },
        }),
        ...(resolutionNotes && resolutionNotes !== current.resolutionNotes
          ? [
              prisma.auditLog.create({
                data: {
                  entityType: "ActionItem",
                  entityId: id as string,
                  action: "UPDATE",
                  field: "resolutionNotes",
                  oldValue: current.resolutionNotes,
                  newValue: resolutionNotes,
                  performedBy: performedBy as string,
                },
              }),
            ]
          : []),
      ]);

      res.json({ data: { ...updated, dataQuality: assessActionItemQuality(updated) } });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  "/:id",
  validateBody(UpdateActionItemSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const { assignee, resolutionNotes, performedBy } = req.body;

      const current = await prisma.actionItem.findUnique({ where: { id } });
      if (!current) {
        res.status(404).json({ status: 404, code: "NOT_FOUND", message: "Action item not found" });
        return;
      }

      const updateData: Prisma.ActionItemUpdateInput = {};
      const auditLogs: Prisma.AuditLogCreateInput[] = [];

      if (assignee !== undefined) {
        updateData.assignee = assignee;
        auditLogs.push({
          entityType: "ActionItem",
          entityId: id as string,
          action: "UPDATE",
          field: "assignee",
          oldValue: current.assignee,
          newValue: assignee,
          performedBy: performedBy as string,
        });
      }

      if (resolutionNotes !== undefined) {
        updateData.resolutionNotes = resolutionNotes;
        auditLogs.push({
          entityType: "ActionItem",
          entityId: id as string,
          action: "UPDATE",
          field: "resolutionNotes",
          oldValue: current.resolutionNotes,
          newValue: resolutionNotes,
          performedBy: performedBy as string,
        });
      }

      const [updated] = await prisma.$transaction([
        prisma.actionItem.update({
          where: { id },
          data: updateData,
          include: { directive: { include: { authority: true } } },
        }),
        ...auditLogs.map((log) => prisma.auditLog.create({ data: log })),
      ]);

      res.json({ data: { ...updated, dataQuality: assessActionItemQuality(updated) } });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
