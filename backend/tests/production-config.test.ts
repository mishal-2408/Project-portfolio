import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { isR2Configured, parseEnv } from "../src/config/env.js";
import { createStorageServiceFromEnv } from "../src/services/storage/r2-storage.service.js";
import { validateStorageKey } from "../src/services/storage/storage.service.js";

describe("Production configuration & storage guards", () => {
  it("parses optional HOST, TRUST_PROXY, and STORAGE_PROVIDER=r2 settings", () => {
    const config = parseEnv({
      NODE_ENV: "production",
      PORT: "10000",
      HOST: "0.0.0.0",
      TRUST_PROXY: "2",
      MONGODB_URI: "mongodb+srv://user:pass@cluster.example.mongodb.net/mishal_portfolio",
      FRONTEND_ORIGIN: "https://mishal-portfolio.vercel.app/",
      STORAGE_PROVIDER: "r2",
      R2_ACCOUNT_ID: "acct123",
      R2_ACCESS_KEY_ID: "key123",
      R2_SECRET_ACCESS_KEY: "secret123",
      R2_BUCKET_NAME: "mishal-private-media",
      R2_KEY_PREFIX: "portfolio",
    });

    expect(config.HOST).toBe("0.0.0.0");
    expect(config.TRUST_PROXY).toBe(2);
    expect(config.FRONTEND_ORIGIN).toBe("https://mishal-portfolio.vercel.app");
    expect(config.STORAGE_PROVIDER).toBe("r2");
    expect(isR2Configured(config)).toBe(true);
  });

  it("reports R2 unconfigured and fails closed when required R2 fields are missing", () => {
    const config = parseEnv({
      NODE_ENV: "production",
      STORAGE_PROVIDER: "r2",
      R2_ACCOUNT_ID: "acct123",
    });

    expect(isR2Configured(config)).toBe(false);
    expect(() => createStorageServiceFromEnv(config, "./uploads")).toThrow(
      /STORAGE_PROVIDER=r2/,
    );
  });

  it("selects local storage by default in development", () => {
    const config = parseEnv({ NODE_ENV: "development" });
    const storage = createStorageServiceFromEnv(config, "./uploads");
    expect(storage.provider).toBe("local");
  });

  it("validates storage keys strictly against traversal and disallowed chars", () => {
    expect(validateStorageKey("550e8400-e29b-41d4-a716-446655440000.png")).toBe(
      "550e8400-e29b-41d4-a716-446655440000.png",
    );
    expect(() => validateStorageKey("../secret.png")).toThrow();
    expect(() => validateStorageKey("/abs/path.png")).toThrow();
    expect(() => validateStorageKey("nested/file.png")).toThrow();
    expect(() => validateStorageKey("bad\0name.png")).toThrow();
    expect(() => validateStorageKey("bad name.png")).toThrow();
  });

  it("enables trust proxy automatically in production and respects overrides", () => {
    const prodDefault = createApp({
      config: parseEnv({
        NODE_ENV: "production",
        FRONTEND_ORIGIN: "https://example.vercel.app",
      }),
      getDatabaseStatus: () => ({ status: "connected", name: "mishal_portfolio" }),
    });
    expect(prodDefault.get("trust proxy")).toBe(1);

    const prodOverride = createApp({
      config: parseEnv({
        NODE_ENV: "production",
        TRUST_PROXY: "2",
        FRONTEND_ORIGIN: "https://example.vercel.app",
      }),
      getDatabaseStatus: () => ({ status: "connected", name: "mishal_portfolio" }),
    });
    expect(prodOverride.get("trust proxy")).toBe(2);

    const devDefault = createApp({
      config: parseEnv({ NODE_ENV: "development" }),
      getDatabaseStatus: () => ({ status: "connected", name: "mishal_portfolio" }),
    });
    expect(devDefault.get("trust proxy")).toBeFalsy();
  });
});
