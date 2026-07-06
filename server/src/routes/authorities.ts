import { Router, Request, Response, NextFunction } from "express";
import prisma from "../lib/prisma";

const router = Router();

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const authorities = await prisma.regulatoryAuthority.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: { select: { directives: true } },
      },
    });

    res.json({ data: authorities, total: authorities.length });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const authority = await prisma.regulatoryAuthority.findUnique({
      where: { id },
      include: {
        directives: {
          orderBy: { createdAt: "desc" },
          take: 20,
        },
        _count: { select: { directives: true } },
      },
    });

    if (!authority) {
      res.status(404).json({
        status: 404,
        code: "NOT_FOUND",
        message: "Regulatory authority not found",
      });
      return;
    }

    res.json({ data: authority });
  } catch (err) {
    next(err);
  }
});

export default router;
