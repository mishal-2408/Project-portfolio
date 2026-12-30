import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { parseEnv } from "../src/config/env.js";
import { AdminModel, ProjectModel, SessionModel } from "../src/models/index.js";
import { getCookieNames, hashPassword } from "../src/services/auth/auth.utils.js";

const TEST_DB_URI = "mongodb://127.0.0.1:27017/mishal_portfolio_auth_test";
const ORIGIN = "http://localhost:3000";
const DUMMY_USERNAME = "test-owner";
const DUMMY_PASSWORD = "TestOnlyStrongPassword!2026";
const DUMMY_SECRET = "test-only-session-secret-not-used-in-prod-32chars";

const configuredEnv = parseEnv({
  NODE_ENV: "test",
  PORT: "4000",
  MONGODB_URI: TEST_DB_URI,
  FRONTEND_ORIGIN: ORIGIN,
  UPLOAD_DIR: "./uploads",
  SESSION_SECRET: DUMMY_SECRET,
  ADMIN_USERNAME: DUMMY_USERNAME,
});

function assertSafeTestDatabase() {
  if (!mongoose.connection.name.endsWith("_test")) {
    throw new Error(`Refusing to mutate non-test database: ${mongoose.connection.name}`);
  }
}

function extractCookies(res: request.Response): string[] {
  const raw = res.headers["set-cookie"];
  if (!raw) return [];
  return Array.isArray(raw) ? raw : [raw];
}

function cookiePair(cookies: string[], name: string): string | undefined {
  return cookies.find((c) => c.startsWith(`${name}=`))?.split(";")[0];
}

describe("Admin Auth (Username + Password Session) & CRUD Security", () => {
  const cookieNames = getCookieNames(configuredEnv);

  beforeAll(async () => {
    mongoose.set("strictQuery", true);
    await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 5000 });
    assertSafeTestDatabase();
  });

  beforeEach(async () => {
    assertSafeTestDatabase();
    const collections = await mongoose.connection.db!.collections();
    for (const col of collections) {
      await col.deleteMany({});
    }
    await AdminModel.create({
      ownerKey: "owner",
      username: DUMMY_USERNAME,
      passwordHash: await hashPassword(DUMMY_PASSWORD),
      passwordChangedAt: new Date(),
    });
  });

  afterAll(async () => {
    assertSafeTestDatabase();
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it("fails closed when SESSION_SECRET or ADMIN_USERNAME is missing", async () => {
    const emptyEnv = parseEnv({
      NODE_ENV: "test",
      MONGODB_URI: TEST_DB_URI,
      FRONTEND_ORIGIN: ORIGIN,
    });
    const app = createApp({ config: emptyEnv });

    const res = await request(app)
      .post("/api/auth/login")
      .set("Origin", ORIGIN)
      .send({ username: DUMMY_USERNAME, password: DUMMY_PASSWORD });

    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe("AUTH_NOT_CONFIGURED");
  });

  it("rejects invalid credentials generically and creates no session", async () => {
    const app = createApp({ config: configuredEnv });

    const badPass = await request(app)
      .post("/api/auth/login")
      .set("Origin", ORIGIN)
      .send({ username: DUMMY_USERNAME, password: "wrong-password" });
    expect(badPass.status).toBe(401);
    expect(badPass.body.error.code).toBe("INVALID_CREDENTIALS");

    const badUser = await request(app)
      .post("/api/auth/login")
      .set("Origin", ORIGIN)
      .send({ username: "unknown-user", password: DUMMY_PASSWORD });
    expect(badUser.status).toBe(401);
    expect(badUser.body.error.code).toBe("INVALID_CREDENTIALS");
    expect(await SessionModel.countDocuments()).toBe(0);
  });

  it("supports password sign-in, session rotation, CSRF/Origin checks, CRUD visibility, password change, and logout", async () => {
    const app = createApp({ config: configuredEnv });

    // Unauthenticated public visitor blocked from admin API
    expect((await request(app).get("/api/admin/projects")).status).toBe(401);

    // Valid login returns HttpOnly session cookie + CSRF token
    const loginRes = await request(app)
      .post("/api/auth/login")
      .set("Origin", ORIGIN)
      .send({ username: DUMMY_USERNAME, password: DUMMY_PASSWORD });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.authenticated).toBe(true);
    const csrfToken = loginRes.body.data.csrfToken as string;
    const sidCookie = cookiePair(extractCookies(loginRes), cookieNames.session)!;
    expect(sidCookie).toBeDefined();

    // Missing CSRF or bad Origin denied on mutations
    const projectPayload = {
      slug: "test-project",
      title: "Test Project",
      subtitle: "Draft subtitle",
      summary: "Summary text",
      problem: "Problem text",
      solution: "Solution text",
      features: ["Feature A"],
      contribution: "Full-stack",
      projectStatus: "Prototype",
      statusTone: "amber",
      liveUrl: "https://example.com",
      techStack: [{ name: "React.js", iconSlug: "react" }],
      architecture: [{ layer: "UI", label: "React", detail: "Web" }],
      order: 0,
      status: "draft",
    };

    expect(
      (
        await request(app)
          .post("/api/admin/projects")
          .set("Origin", ORIGIN)
          .set("Cookie", sidCookie)
          .send(projectPayload)
      ).status,
    ).toBe(403);

    expect(
      (
        await request(app)
          .post("/api/admin/projects")
          .set("Origin", "https://evil.example")
          .set("Cookie", sidCookie)
          .set("X-CSRF-Token", csrfToken)
          .send(projectPayload)
      ).status,
    ).toBe(403);

    // Create draft project -> hidden from public API
    const createRes = await request(app)
      .post("/api/admin/projects")
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken)
      .send(projectPayload);
    expect(createRes.status).toBe(201);
    const createdId = createRes.body.data.id as string;

    expect((await request(app).get("/api/public/projects")).body.data).toHaveLength(0);

    // Duplicate slug rejected
    const dupRes = await request(app)
      .post("/api/admin/projects")
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken)
      .send(projectPayload);
    expect(dupRes.status).toBe(409);

    // Publish + clear optional liveUrl ($unset verification)
    const patchRes = await request(app)
      .patch(`/api/admin/projects/${createdId}`)
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken)
      .send({ ...projectPayload, status: "published", liveUrl: "" });
    expect(patchRes.status).toBe(200);
    expect((await ProjectModel.findById(createdId).lean())?.liveUrl).toBeUndefined();
    expect((await request(app).get("/api/public/projects")).body.data).toHaveLength(1);

    // Delete project
    const delRes = await request(app)
      .delete(`/api/admin/projects/${createdId}`)
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken);
    expect(delRes.status).toBe(200);
    expect((await request(app).get("/api/public/projects")).body.data).toHaveLength(0);

    // Password change requires valid current password
    const badChange = await request(app)
      .post("/api/auth/change-password")
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken)
      .send({ currentPassword: "wrong", newPassword: "AnotherStrongPassword!99" });
    expect(badChange.status).toBe(401);

    const okChange = await request(app)
      .post("/api/auth/change-password")
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken)
      .send({
        currentPassword: DUMMY_PASSWORD,
        newPassword: "AnotherStrongPassword!99",
      });
    expect(okChange.status).toBe(200);

    // Re-login rotates session cookie (fixation protection)
    const relogin = await request(app)
      .post("/api/auth/login")
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .send({ username: DUMMY_USERNAME, password: "AnotherStrongPassword!99" });
    expect(relogin.status).toBe(200);
    const sidCookie2 = cookiePair(extractCookies(relogin), cookieNames.session)!;
    const csrf2 = relogin.body.data.csrfToken as string;
    expect(sidCookie2).not.toBe(sidCookie);
    expect(
      (await request(app).get("/api/admin/overview").set("Cookie", sidCookie)).status,
    ).toBe(401);

    // Logout revokes new session server-side
    const logoutRes = await request(app)
      .post("/api/auth/logout")
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie2)
      .set("X-CSRF-Token", csrf2);
    expect(logoutRes.status).toBe(200);
    expect(
      (await request(app).get("/api/admin/overview").set("Cookie", sidCookie2)).status,
    ).toBe(401);
  }, 20000);

  it("updates live site theme via CSRF-protected PATCH /api/admin/theme", async () => {
    const app = createApp({ config: configuredEnv });
    const loginRes = await request(app)
      .post("/api/auth/login")
      .set("Origin", ORIGIN)
      .send({ username: DUMMY_USERNAME, password: DUMMY_PASSWORD });
    const csrfToken = loginRes.body.data.csrfToken as string;
    const sidCookie = cookiePair(extractCookies(loginRes), cookieNames.session)!;

    const bad = await request(app)
      .patch("/api/admin/theme")
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken)
      .send({ theme: "invalid-theme" });
    expect(bad.status).toBe(400);

    const ok = await request(app)
      .patch("/api/admin/theme")
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken)
      .send({ theme: "emerald-teal" });
    expect(ok.status).toBe(200);
    expect(ok.body.data.theme).toBe("emerald-teal");

    const pub = await request(app).get("/api/public/settings");
    expect(pub.status).toBe(200);
    expect(pub.body.data.theme).toBe("emerald-teal");
  });

  it("does not expose removed OTP routes", async () => {
    const app = createApp({ config: configuredEnv });
    expect((await request(app).post("/api/auth/verify").send({ code: "123456" })).status).toBe(404);
    expect((await request(app).post("/api/auth/resend").send({})).status).toBe(404);
  });
});
