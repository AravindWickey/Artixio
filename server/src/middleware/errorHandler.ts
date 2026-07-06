import { Request, Response, NextFunction } from "express";

interface ApiError {
  status: number;
  message: string;
  code: string;
  details?: unknown;
}

export class AppError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
    this.name = "AppError";
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err.constructor.name === "PrismaClientKnownRequestError") {
    const prismaErr = err as Error & { code: string; meta?: Record<string, unknown> };

    if (prismaErr.code === "P2025") {
      res.status(404).json({
        status: 404,
        code: "NOT_FOUND",
        message: "The requested record was not found",
      } satisfies ApiError);
      return;
    }

    if (prismaErr.code === "P2002") {
      res.status(409).json({
        status: 409,
        code: "CONFLICT",
        message: "A record with this value already exists",
        details: prismaErr.meta,
      } satisfies ApiError);
      return;
    }
  }

  if (err instanceof AppError) {
    res.status(err.status).json({
      status: err.status,
      code: err.code,
      message: err.message,
      details: err.details,
    } satisfies ApiError);
    return;
  }

  console.error("Unhandled error:", err);
  res.status(500).json({
    status: 500,
    code: "INTERNAL_ERROR",
    message: "An unexpected error occurred",
  } satisfies ApiError);
}
