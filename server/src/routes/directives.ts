import { Router, Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import prisma from "../lib/prisma";
import { validateQuery } from "../middleware/validate";
import { DirectiveFilterSchema } from "../schemas";
import { sanitizeRecord } from "../services/sanitizer";
import { assessDirectiveQuality } from "../services/dataQuality";

const router = Router();

const SANITIZE_FIELDS = ["title", "description"] as const;

router.get(
  "/",
  validateQuery(DirectiveFilterSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        page, pageSize, sortBy, sortOrder,
        status, category, severity, authorityId, search,
      } = req.query as Record<string, string>;

      const pageNum = Number(page) || 1;
      const size = Number(pageSize) || 25;
      const where: Prisma.ComplianceDirectiveWhereInput = {};

      if (status) {
        where.status = { in: status.split(",") as Prisma.EnumDirectiveStatusFilter["in"] };
      }
      if (category) {
        where.category = { in: category.split(",") as Prisma.EnumDirectiveCategoryFilter["in"] };
      }
      if (severity) {
        where.severity = { in: severity.split(",") as Prisma.EnumSeverityFilter["in"] };
      }
      if (authorityId) {
        where.authorityId = authorityId;
      }
      if (search) {
        where.OR = [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          { referenceNumber: { contains: search, mode: "insensitive" } },
        ];
      }

      const validSortFields = ["title", "issuedDate", "effectiveDate", "severity", "status", "createdAt"];
      const orderByField = validSortFields.includes(sortBy) ? sortBy : "createdAt";
      const orderBy = { [orderByField]: sortOrder === "asc" ? "asc" : "desc" };

      const [directives, total] = await Promise.all([
        prisma.complianceDirective.findMany({
          where,
          include: {
            authority: {
              select: { id: true, name: true, abbreviation: true, country: true },
            },
            _count: { select: { actionItems: true } },
          },
          orderBy,
          skip: (pageNum - 1) * size,
          take: size,
        }),
        prisma.complianceDirective.count({ where }),
      ]);

      const enriched = directives.map((d) => ({
        ...sanitizeRecord(d, [...SANITIZE_FIELDS]),
        dataQuality: assessDirectiveQuality(d),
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
    const directive = await prisma.complianceDirective.findUnique({
      where: { id },
      include: {
        authority: true,
        actionItems: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!directive) {
      res.status(404).json({ status: 404, code: "NOT_FOUND", message: "Compliance directive not found" });
      return;
    }

    res.json({
      data: {
        ...sanitizeRecord(directive, [...SANITIZE_FIELDS]),
        dataQuality: assessDirectiveQuality(directive),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
