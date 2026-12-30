import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { isAdminAuthConfigured, parseEnv } from "../src/config/env.js";

const testConfig = parseEnv({
  NODE_ENV: "test",
  PORT: "4000",
  MONGODB_URI: "mongodb://127.0.0.1:27017/mishal_portfolio",
  FRONTEND_ORIGIN: "http://localhost:3000",
  UPLOAD_DIR: "./uploads",
});

describe("GET /api/health", () => {
  it("returns 200 ok when database is connected", async () => {
    const app = createApp({
      config: testConfig,
      getDatabaseStatus: () => ({ status: "connected", name: "mishal_portfolio" }),
    });

    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
    expect(response.body.service).toBe("mishal-portfolio-api");
    expect(response.body.database).toEqual({
      status: "connected",
      name: "mishal_portfolio",
    });
    expect(response.headers["x-powered-by"]).toBeUndefined();
    expect(response.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("returns 503 degraded when database is disconnected", async () => {
    const app = createApp({
      config: testConfig,
      getDatabaseStatus: () => ({ status: "disconnected", name: null }),
    });

    const response = await request(app).get("/api/health");

    expect(response.status).toBe(503);
    expect(response.body.status).toBe("degraded");
    expect(response.body.database).toEqual({ status: "disconnected", name: null });
  });
});

describe("API baseline security & error handling", () => {
  it("returns consistent 404 JSON for unknown endpoints", async () => {
    const app = createApp({
      config: testConfig,
      getDatabaseStatus: () => ({ status: "connected", name: "mishal_portfolio" }),
    });

    const response = await request(app).get("/api/does-not-exist");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: "NOT_FOUND",
        message: "The requested endpoint was not found.",
      },
    });
  });

  it("allows configured frontend origin and does not reflect untrusted origins", async () => {
    const app = createApp({
      config: testConfig,
      getDatabaseStatus: () => ({ status: "connected", name: "mishal_portfolio" }),
    });

    const allowed = await request(app)
      .get("/api/health")
      .set("Origin", "http://localhost:3000");
    expect(allowed.headers["access-control-allow-origin"]).toBe(
      "http://localhost:3000",
    );

    const blocked = await request(app)
      .get("/api/health")
      .set("Origin", "https://untrusted.example");
    expect(blocked.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("fails admin auth configuration check closed when secrets are blank", () => {
    const config = parseEnv({
      NODE_ENV: "test",
      SESSION_SECRET: "",
      ADMIN_USERNAME: "",
    });

    expect(isAdminAuthConfigured(config)).toBe(false);
  });
});
