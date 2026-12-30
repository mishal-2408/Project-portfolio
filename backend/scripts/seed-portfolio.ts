import { pathToFileURL } from "node:url";
import {
  connectDatabase,
  disconnectDatabase,
  formatSafeDatabaseError,
} from "../src/config/database.js";
import { env } from "../src/config/env.js";
import {
  AchievementModel,
  CertificationModel,
  EducationModel,
  ExperienceModel,
  HackathonModel,
  ProfileModel,
  ProjectModel,
  ResumeModel,
  SettingModel,
  SkillModel,
} from "../src/models/index.js";
import {
  SEED_ACHIEVEMENTS,
  SEED_CERTIFICATIONS,
  SEED_EDUCATION,
  SEED_EXPERIENCES,
  SEED_HACKATHONS,
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_RESUME,
  SEED_SETTINGS,
  SEED_SKILLS,
} from "./portfolio-seed-data.js";

export interface SeedCounts {
  collection: string;
  inserted: number;
  existing: number;
}

/**
 * Non-destructive idempotent seed using $setOnInsert so owner edits made later
 * via the Admin dashboard are NEVER overwritten when re-running `npm run seed`.
 */
export async function runPortfolioSeed(): Promise<SeedCounts[]> {
  const results: SeedCounts[] = [];

  const profileRes = await ProfileModel.updateOne(
    { key: SEED_PROFILE.key },
    { $setOnInsert: SEED_PROFILE },
    { upsert: true },
  );
  results.push({
    collection: "profiles",
    inserted: profileRes.upsertedCount,
    existing: profileRes.matchedCount,
  });

  const settingsRes = await SettingModel.updateOne(
    { key: SEED_SETTINGS.key },
    { $setOnInsert: SEED_SETTINGS },
    { upsert: true },
  );
  results.push({
    collection: "settings",
    inserted: settingsRes.upsertedCount,
    existing: settingsRes.matchedCount,
  });

  const seedList = async <T extends { slug: string }>(
    collection: string,
    items: T[],
    upsert: (item: T) => Promise<{ upsertedCount: number; matchedCount: number }>,
  ) => {
    const outcomes = await Promise.all(items.map((item) => upsert(item)));
    let inserted = 0;
    let existing = 0;
    for (const res of outcomes) {
      inserted += res.upsertedCount;
      existing += res.matchedCount;
    }
    results.push({ collection, inserted, existing });
  };

  await seedList("skills", SEED_SKILLS, (item) =>
    SkillModel.updateOne({ slug: item.slug }, { $setOnInsert: item }, { upsert: true }),
  );
  await seedList("projects", SEED_PROJECTS, (item) =>
    ProjectModel.updateOne({ slug: item.slug }, { $setOnInsert: item }, { upsert: true }),
  );
  await seedList("experiences", SEED_EXPERIENCES, (item) =>
    ExperienceModel.updateOne({ slug: item.slug }, { $setOnInsert: item }, { upsert: true }),
  );
  await seedList("education", SEED_EDUCATION, (item) =>
    EducationModel.updateOne({ slug: item.slug }, { $setOnInsert: item }, { upsert: true }),
  );
  await seedList("hackathons", SEED_HACKATHONS, (item) =>
    HackathonModel.updateOne({ slug: item.slug }, { $setOnInsert: item }, { upsert: true }),
  );
  await seedList("achievements", SEED_ACHIEVEMENTS, (item) =>
    AchievementModel.updateOne({ slug: item.slug }, { $setOnInsert: item }, { upsert: true }),
  );
  await seedList("certifications", SEED_CERTIFICATIONS, (item) =>
    CertificationModel.updateOne({ slug: item.slug }, { $setOnInsert: item }, { upsert: true }),
  );

  const resumeRes = await ResumeModel.updateOne(
    { key: SEED_RESUME.key },
    { $setOnInsert: SEED_RESUME },
    { upsert: true },
  );
  results.push({
    collection: "resumes",
    inserted: resumeRes.upsertedCount,
    existing: resumeRes.matchedCount,
  });

  return results;
}

const isDirectExecution =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  (async () => {
    try {
      await connectDatabase(env.MONGODB_URI);
      const summary = await runPortfolioSeed();
      console.log("[seed] Non-destructive portfolio seed finished:");
      for (const row of summary) {
        console.log(
          `  - ${row.collection.padEnd(16)} inserted=${row.inserted} existing=${row.existing}`,
        );
      }
      console.log(
        "[seed] Note: admins, sessions, media, and messages are NOT seeded.",
      );
    } catch (error) {
      console.error(`[seed] Failed: ${formatSafeDatabaseError(error)}`);
      process.exitCode = 1;
    } finally {
      await disconnectDatabase();
    }
  })();
}
