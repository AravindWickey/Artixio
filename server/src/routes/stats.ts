import { Router, Request, Response, NextFunction } from "express";
import prisma from "../lib/prisma";

const router = Router();

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [
      totalItems, flaggedItems, criticalItems, overdueItems,
      pendingItems, inProgressItems, resolvedItems, escalatedItems,
      totalDirectives, totalAuthorities,
    ] = await Promise.all([
      prisma.actionItem.count(),
      prisma.actionItem.count({ where: { flagged: true } }),
      prisma.actionItem.count({ where: { priority: "CRITICAL" } }),
      prisma.actionItem.count({
        where: {
          dueDate: { lt: new Date() },
          status: { in: ["PENDING", "IN_PROGRESS"] },
        },
      }),
      prisma.actionItem.count({ where: { status: "PENDING" } }),
      prisma.actionItem.count({ where: { status: "IN_PROGRESS" } }),
      prisma.actionItem.count({ where: { status: "RESOLVED" } }),
      prisma.actionItem.count({ where: { status: "ESCALATED" } }),
      prisma.complianceDirective.count(),
      prisma.regulatoryAuthority.count(),
    ]);

    res.json({
      data: {
        actionItems: {
          total: totalItems,
          flagged: flaggedItems,
          critical: criticalItems,
          overdue: overdueItems,
          byStatus: {
            pending: pendingItems,
            inProgress: inProgressItems,
            resolved: resolvedItems,
            escalated: escalatedItems,
          },
        },
        directives: { total: totalDirectives },
        authorities: { total: totalAuthorities },
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
