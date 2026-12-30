import { Router } from "express";
import type { DatabaseStatus } from "../config/database.js";
import { createHealthController } from "../controllers/health.controller.js";

interface HealthRouterDeps {
  getDatabaseStatus: () => DatabaseStatus;
  environment: string;
  version: string;
}

export function createHealthRouter(deps: HealthRouterDeps): Router {
  const router = Router();
  router.get("/health", createHealthController(deps));
  return router;
}
