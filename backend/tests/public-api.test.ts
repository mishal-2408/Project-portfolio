import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { runPortfolioSeed } from "../scripts/seed-portfolio.js";
import { createApp } from "../src/app.js";
import { parseEnv } from "../src/config/env.js";
import {
  EducationModel,
  HackathonModel,
  MediaModel,
  ProjectModel,
} from "../src/models/index.js";

const TEST_DB_URI = "mongodb://127.0.0.1:27017/mishal_portfolio_test";

const testConfig = parseEnv({
  NODE_ENV: "test",
  PORT: "4000",
  MONGODB_URI: TEST_DB_URI,
  FRONTEND_ORIGIN: "http://localhost:3000",
  UPLOAD_DIR: "./uploads",
});

function assertSafeTestDatabase() {
  if (!mongoose.connection.name.endsWith("_test")) {
    throw new Error(
      `Refusing to mutate non-test database: ${mongoose.connection.name}`,
    );
  }
}

describe("Public Portfolio API & Idempotent Seed (isolated _test DB)", () => {
  const app = createApp({ config: testConfig });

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
  });

  afterAll(async () => {
    assertSafeTestDatabase();
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it("seeds idempotently and never overwrites owner edits", async () => {
    const first = await runPortfolioSeed();
    expect(first.find((r) => r.collection === "projects")?.inserted).toBe(3);
    expect(first.find((r) => r.collection === "skills")?.inserted).toBe(34);

    await ProjectModel.updateOne(
      { slug: "lumapath" },
      { $set: { title: "LumaPath (Owner Edited)" } },
    );

    const second = await runPortfolioSeed();
    for (const row of second) {
      expect(row.inserted).toBe(0);
    }

    const updated = await ProjectModel.findOne({ slug: "lumapath" }).lean();
    expect(updated?.title).toBe("LumaPath (Owner Edited)");
  }, 15000);

  it("serves published portfolio collections cleanly without leaking private fields", async () => {
    await runPortfolioSeed();

    const [
      profileRes,
      settingsRes,
      skillsRes,
      projectsRes,
      lumaRes,
      expRes,
      eduRes,
      hackRes,
      achRes,
      certRes,
      resumeRes,
    ] = await Promise.all([
      request(app).get("/api/public/profile"),
      request(app).get("/api/public/settings"),
      request(app).get("/api/public/skills"),
      request(app).get("/api/public/projects"),
      request(app).get("/api/public/projects/lumapath"),
      request(app).get("/api/public/experience"),
      request(app).get("/api/public/education"),
      request(app).get("/api/public/hackathons"),
      request(app).get("/api/public/achievements"),
      request(app).get("/api/public/certifications"),
      request(app).get("/api/public/resume"),
    ]);

    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.name).toBe("Mishal S");
    expect(profileRes.body.data.socials).toHaveLength(2);
    expect(profileRes.body.data._id).toBeUndefined();

    expect(settingsRes.status).toBe(200);
    expect(settingsRes.body.data.socialLinks).toHaveLength(2);

    expect(skillsRes.status).toBe(200);
    expect(skillsRes.body.data).toHaveLength(8);
    const prog = skillsRes.body.data.find((c: { id: string }) => c.id === "programming");
    const java = prog.items.find((s: { name: string }) => s.name === "Java");
    expect(java.labelNote).toBe("Basic");

    expect(projectsRes.status).toBe(200);
    expect(projectsRes.body.data).toHaveLength(3);

    expect(lumaRes.status).toBe(200);
    expect(lumaRes.body.data.liveUrl).toBe("https://luma-path-child.vercel.app");
    expect(lumaRes.body.data.disclaimer).toContain("not a validated medical diagnosis");

    expect(expRes.status).toBe(200);
    expect(expRes.body.data).toHaveLength(2);

    expect(eduRes.status).toBe(200);
    expect(eduRes.body.data).toHaveLength(3);
    expect(JSON.stringify(eduRes.body)).not.toContain("7.8");
    expect(eduRes.body.data[0].score).toBeUndefined();

    expect(hackRes.status).toBe(200);
    expect(hackRes.body.data).toHaveLength(2);

    expect(achRes.status).toBe(200);
    expect(achRes.body.data).toHaveLength(2);

    expect(certRes.status).toBe(200);
    expect(certRes.body.data).toHaveLength(5);

    expect(resumeRes.status).toBe(200);
    expect(resumeRes.body.data).toEqual({ available: false, resume: null });
  });

  it("hides draft projects, validates slugs, and gates academic score by showScore", async () => {
    await runPortfolioSeed();

    await ProjectModel.updateOne({ slug: "raksha-ai" }, { $set: { status: "draft" } });

    const listRes = await request(app).get("/api/public/projects");
    expect(listRes.body.data).toHaveLength(2);

    const draftRes = await request(app).get("/api/public/projects/raksha-ai");
    expect(draftRes.status).toBe(404);

    const badSlugRes = await request(app).get("/api/public/projects/Bad_Slug!");
    expect(badSlugRes.status).toBe(400);
    expect(badSlugRes.body.error.code).toBe("VALIDATION_ERROR");

    await EducationModel.updateOne(
      { slug: "rajalakshmi-engineering-college-btech" },
      { $set: { showScore: true } },
    );
    const eduApproved = await request(app).get("/api/public/education");
    expect(eduApproved.body.data[0].score).toBe("7.8/10 (through fourth semester)");
  });

  it("filters private media out of public hackathon galleries and never leaks storageKey", async () => {
    await runPortfolioSeed();

    const privateMedia = await MediaModel.create({
      filename: "priv-123.jpg",
      originalName: "secret.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 1024,
      storageProvider: "local",
      storageKey: "uploads/priv-123.jpg",
      category: "hackathon",
      altText: "Draft photo",
      caption: "Internal",
      visibility: "private",
    });

    const publicMedia = await MediaModel.create({
      filename: "pub-456.jpg",
      originalName: "team.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 2048,
      storageProvider: "local",
      storageKey: "uploads/pub-456.jpg",
      category: "hackathon",
      altText: "Award stage photo",
      caption: "SmartAbility award moment",
      visibility: "public",
    });

    await HackathonModel.updateOne(
      { slug: "smartability-hackathon-2026" },
      { $set: { galleryMediaIds: [privateMedia._id, publicMedia._id] } },
    );

    const res = await request(app).get("/api/public/hackathons");
    const smart = res.body.data.find(
      (h: { id: string }) => h.id === "smartability-hackathon-2026",
    );

    expect(smart.gallery).toHaveLength(1);
    expect(smart.gallery[0].caption).toBe("SmartAbility award moment");
    expect(smart.gallery[0].src).toBe(`/media/${publicMedia._id.toString()}`);
    expect(JSON.stringify(res.body)).not.toContain("storageKey");
    expect(JSON.stringify(res.body)).not.toContain("priv-123");
  });

  it("does not expose private admin, session, challenge, or message collections", async () => {
    for (const path of [
      "/api/public/admins",
      "/api/public/sessions",
      "/api/public/loginChallenges",
      "/api/public/messages",
    ]) {
      const res = await request(app).get(path);
      expect(res.status).toBe(404);
    }
  });
});
