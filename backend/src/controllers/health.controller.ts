import type { RequestHandler } from "express";
import type { DatabaseStatus } from "../config/database.js";

export interface HealthResponse {
  status: "ok" | "degraded";
  service: "mishal-portfolio-api";
  version: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
  database: DatabaseStatus;
}

interface HealthControllerDeps {
  getDatabaseStatus: () => DatabaseStatus;
  environment: string;
  version: string;
}

export function createHealthController({
  getDatabaseStatus,
  environment,
  version,
}: HealthControllerDeps): RequestHandler {
  return (_req, res) => {
    const database = getDatabaseStatus();
    const isHealthy = database.status === "connected";

    const payload: HealthResponse = {
      status: isHealthy ? "ok" : "degraded",
      service: "mishal-portfolio-api",
      version,
      environment,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      database,
    };

    res.status(isHealthy ? 200 : 503).json(payload);
  };
}
