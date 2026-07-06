import { Router, Request, Response, NextFunction } from "express";
import prisma from "../lib/prisma";
import { validateQuery } from "../middleware/validate";
import { AuditLogFilterSchema } from "../schemas";

const router = Router();

router.get(
  "/",
  validateQuery(AuditLogFilterSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { entityType, entityId } = req.query as Record<string, string>;

      const where: Record<string, string> = {};
      if (entityType) where.entityType = entityType;
      if (entityId) where.entityId = entityId;

      const logs = await prisma.auditLog.findMany({
        where,
        orderBy: { timestamp: "desc" },
        take: 100,
      });

      res.json({ data: logs, total: logs.length });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
