import type { RequestHandler } from "express";
import { getDatabaseStatus } from "../config/database.js";

export const requireDatabase: RequestHandler = (_req, res, next) => {
  const { status } = getDatabaseStatus();
  if (status !== "connected") {
    res.status(503).json({
      error: {
        code: "DATABASE_UNAVAILABLE",
        message: "The database is temporarily unavailable. Please try again shortly.",
      },
    });
    return;
  }
  next();
};
