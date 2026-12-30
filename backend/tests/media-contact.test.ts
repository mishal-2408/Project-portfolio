import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { parseEnv } from "../src/config/env.js";
import {
  AdminModel,
  HackathonModel,
  MediaModel,
  MessageModel,
  ResumeModel,
} from "../src/models/index.js";
import { getCookieNames, hashPassword } from "../src/services/auth/auth.utils.js";
import { createLocalStorageService } from "../src/services/storage/storage.service.js";

const TEST_DB_URI = "mongodb://127.0.0.1:27017/mishal_portfolio_media_test";
const ORIGIN = "http://localhost:3000";
const DUMMY_USER = "media-owner";
const DUMMY_PASS = "TestMediaStrongPass!2026";

const MINIMAL_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49,
  0x48, 0x44, 0x52,
]);
const MINIMAL_PDF = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF\n", "ascii");

const config = parseEnv({
  NODE_ENV: "test",
  PORT: "4000",
  MONGODB_URI: TEST_DB_URI,
  FRONTEND_ORIGIN: ORIGIN,
  UPLOAD_DIR: "./uploads",
  SESSION_SECRET: "media-test-only-secret-key-at-least-32-chars",
  ADMIN_USERNAME: DUMMY_USER,
});

function assertSafeTestDatabase() {
  if (!mongoose.connection.name.endsWith("_test")) {
    throw new Error(`Refusing to mutate non-test database: ${mongoose.connection.name}`);
  }
}

function getCookies(res: request.Response): string[] {
  const raw = res.headers["set-cookie"];
  if (!raw) return [];
  return Array.isArray(raw) ? raw : [raw];
}

function pickCookie(cookies: string[], name: string): string {
  return cookies.find((c) => c.startsWith(`${name}=`))!.split(";")[0];
}

async function loginAsAdmin(app: ReturnType<typeof createApp>) {
  const names = getCookieNames(config);
  const loginRes = await request(app)
    .post("/api/auth/login")
    .set("Origin", ORIGIN)
    .send({ username: DUMMY_USER, password: DUMMY_PASS });

  return {
    sidCookie: pickCookie(getCookies(loginRes), names.session),
    csrfToken: loginRes.body.data.csrfToken as string,
  };
}

describe("Media Uploads, Authorized Streaming & Contact Messages", () => {
  let tmpUploadDir = "";

  beforeAll(async () => {
    tmpUploadDir = await fs.mkdtemp(path.join(os.tmpdir(), "mp-media-test-"));
    mongoose.set("strictQuery", true);
    await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 5000 });
    assertSafeTestDatabase();
  });

  beforeEach(async () => {
    assertSafeTestDatabase();
    const cols = await mongoose.connection.db!.collections();
    for (const col of cols) {
      await col.deleteMany({});
    }
    await AdminModel.create({
      ownerKey: "owner",
      username: DUMMY_USER,
      passwordHash: await hashPassword(DUMMY_PASS),
      passwordChangedAt: new Date(),
    });
  });

  afterAll(async () => {
    assertSafeTestDatabase();
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    if (tmpUploadDir) {
      await fs.rm(tmpUploadDir, { recursive: true, force: true });
    }
  });

  it("blocks path traversal keys in local storage service", async () => {
    const storage = createLocalStorageService(tmpUploadDir);
    await expect(storage.putObject("../escape.png", MINIMAL_PNG)).rejects.toThrow();
    await expect(storage.exists("..\\escape.png")).rejects.toThrow();
    await expect(storage.exists("/etc/passwd")).rejects.toThrow();
  });

  it("validates uploads via magic bytes, enforces private default, attaches cleanly, and detaches on delete", async () => {
    const storage = createLocalStorageService(tmpUploadDir);
    const app = createApp({ config, storageService: storage });
    const { sidCookie, csrfToken } = await loginAsAdmin(app);

    const hackathon = await HackathonModel.create({
      slug: "smartability-test",
      event: "SmartAbility Test",
      date: "August 2026",
      organizer: "NIPMED",
      result: "1st Place",
      scaleNote: "200+ teams",
      description: "Test hackathon",
      galleryMediaIds: [],
      order: 0,
      status: "published",
    });

    await ResumeModel.create({
      key: "primary",
      label: "Resume PDF",
      mediaId: null,
      isApprovedPublic: false,
      status: "draft",
    });

    // Unauthenticated upload denied
    const unauth = await request(app)
      .post("/api/admin/media")
      .field("category", "hackathon")
      .attach("file", MINIMAL_PNG, "photo.png");
    expect(unauth.status).toBe(401);

    // Missing CSRF denied
    const noCsrf = await request(app)
      .post("/api/admin/media")
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .field("category", "hackathon")
      .attach("file", MINIMAL_PNG, "photo.png");
    expect(noCsrf.status).toBe(403);

    // Spoofed .jpg containing HTML/SVG rejected
    const fakeSvg = await request(app)
      .post("/api/admin/media")
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken)
      .field("category", "hackathon")
      .attach("file", Buffer.from("<svg><script>alert(1)</script></svg>"), "fake.jpg");
    expect(fakeSvg.status).toBe(400);
    expect(fakeSvg.body.error.code).toBe("UNSUPPORTED_FILE_TYPE");

    // Category mismatch: PNG uploaded to resume slot rejected
    const mismatch = await request(app)
      .post("/api/admin/media")
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken)
      .field("category", "resume")
      .attach("file", MINIMAL_PNG, "resume.png");
    expect(mismatch.status).toBe(400);
    expect(mismatch.body.error.code).toBe("CATEGORY_FILE_MISMATCH");

    // Valid PNG uploaded (defaults private) and attached to hackathon gallery
    const upRes = await request(app)
      .post("/api/admin/media")
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken)
      .field("category", "hackathon")
      .field("altText", "Team photo")
      .field("caption", "Award stage")
      .field("targetType", "hackathon-gallery")
      .field("targetId", hackathon._id.toString())
      .attach("file", MINIMAL_PNG, "stage.png");
    expect(upRes.status).toBe(201);
    expect(upRes.body.data.visibility).toBe("private");
    expect(upRes.body.data.storageKey).toBeUndefined();
    const mediaId = upRes.body.data.id as string;

    // Private media denied to unauthenticated visitors and hidden from public API
    expect((await request(app).get(`/media/${mediaId}`)).status).toBe(403);
    expect((await request(app).get("/api/public/hackathons")).body.data[0].gallery).toHaveLength(0);

    // Authenticated admin CAN preview private media with nosniff
    const adminStream = await request(app).get(`/media/${mediaId}`).set("Cookie", sidCookie);
    expect(adminStream.status).toBe(200);
    expect(adminStream.headers["content-type"]).toBe("image/png");
    expect(adminStream.headers["x-content-type-options"]).toBe("nosniff");

    // Toggle to public -> streams to public and appears on /api/public/hackathons
    const pubToggle = await request(app)
      .patch(`/api/admin/media/${mediaId}`)
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken)
      .send({ visibility: "public" });
    expect(pubToggle.status).toBe(200);

    expect((await request(app).get(`/media/${mediaId}`)).status).toBe(200);
    expect((await request(app).get("/api/public/hackathons")).body.data[0].gallery).toHaveLength(1);

    // Valid Resume PDF upload + publish + public availability
    const pdfRes = await request(app)
      .post("/api/admin/media")
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken)
      .field("category", "resume")
      .field("visibility", "public")
      .field("targetType", "resume-pdf")
      .attach("file", MINIMAL_PDF, "mishal-public.pdf");
    expect(pdfRes.status).toBe(201);
    const pdfId = pdfRes.body.data.id as string;

    expect((await request(app).get("/api/public/resume")).body.data.available).toBe(false);
    await request(app)
      .patch("/api/admin/resume")
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken)
      .send({
        label: "Public Resume PDF",
        isApprovedPublic: true,
        updatedNote: "Redacted",
        status: "published",
      });
    const resumePub = await request(app).get("/api/public/resume");
    expect(resumePub.body.data.available).toBe(true);
    expect(resumePub.body.data.resume.url).toBe(`/media/${pdfId}`);

    // Deleting media removes file from disk and detaches refs cleanly
    const delImg = await request(app)
      .delete(`/api/admin/media/${mediaId}`)
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken);
    expect(delImg.status).toBe(200);
    expect(await MediaModel.countDocuments({ _id: mediaId })).toBe(0);
    expect((await request(app).get("/api/public/hackathons")).body.data[0].gallery).toHaveLength(0);

    await request(app)
      .delete(`/api/admin/media/${pdfId}`)
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken);
    expect((await request(app).get("/api/public/resume")).body.data.available).toBe(false);
  }, 20000);

  it("validates, persists, rate-limits, and privately manages contact messages", async () => {
    const storage = createLocalStorageService(tmpUploadDir);
    const app = createApp({ config, storageService: storage });
    const { sidCookie, csrfToken } = await loginAsAdmin(app);

    // Invalid payload rejected
    const bad = await request(app).post("/api/public/contact").send({
      name: "A",
      email: "invalid",
      subject: "Hi",
      message: "Short",
    });
    expect(bad.status).toBe(400);

    // Honeypot bot submission silently ignored (not saved)
    const bot = await request(app).post("/api/public/contact").send({
      name: "Bot Name",
      email: "bot@example.com",
      subject: "Spam offer",
      message: "Buy things from this automated spam message.",
      website: "https://spam.example",
    });
    expect(bot.status).toBe(201);
    expect(await MessageModel.countDocuments()).toBe(0);

    // Valid submission persisted
    const validMsg = {
      name: "Recruiter",
      email: "recruiter@example.com",
      subject: "Internship opportunity",
      message: "We would love to discuss an AI/ML internship role.",
    };
    const ok = await request(app).post("/api/public/contact").send(validMsg);
    expect(ok.status).toBe(201);
    expect(ok.body.data.received).toBe(true);
    const msgId = ok.body.data.id as string;

    // Public GET messages does not exist
    expect((await request(app).get("/api/public/messages")).status).toBe(404);

    // Admin lists messages without ipHash, marks read, and deletes
    const listRes = await request(app).get("/api/admin/messages").set("Cookie", sidCookie);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(1);
    expect(listRes.body.data[0].ipHash).toBeUndefined();
    expect(listRes.body.data[0].isRead).toBe(false);

    const markRead = await request(app)
      .patch(`/api/admin/messages/${msgId}`)
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken)
      .send({ isRead: true });
    expect(markRead.status).toBe(200);
    expect(markRead.body.data.isRead).toBe(true);

    const delMsg = await request(app)
      .delete(`/api/admin/messages/${msgId}`)
      .set("Origin", ORIGIN)
      .set("Cookie", sidCookie)
      .set("X-CSRF-Token", csrfToken);
    expect(delMsg.status).toBe(200);
    expect(await MessageModel.countDocuments()).toBe(0);

    // Rate limit enforced (limit is 5 requests/15m; 3 requests already used above)
    await request(app).post("/api/public/contact").send(validMsg);
    await request(app).post("/api/public/contact").send(validMsg);
    const limited = await request(app).post("/api/public/contact").send(validMsg);
    expect(limited.status).toBe(429);
  }, 20000);
});
