import readline from "node:readline";
import {
  connectDatabase,
  disconnectDatabase,
  formatSafeDatabaseError,
} from "../src/config/database.js";
import { env } from "../src/config/env.js";
import { AdminModel } from "../src/models/index.js";
import { hashPassword } from "../src/services/auth/auth.utils.js";

function promptLine(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

function promptHidden(question: string): Promise<string> {
  if (!process.stdin.isTTY) {
    throw new Error(
      "Interactive terminal (TTY) required for private password entry. Do not pass passwords via pipes or CLI flags.",
    );
  }

  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    const stdout = process.stdout;
    let value = "";

    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener("data", onData);
          stdout.write("\n");
          resolve(value);
          return;
        }
        if (ch === "\u0003") {
          // Ctrl+C
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener("data", onData);
          stdout.write("\n");
          reject(new Error("Setup cancelled."));
          return;
        }
        if (ch === "\u007f" || ch === "\b") {
          if (value.length > 0) {
            value = value.slice(0, -1);
            stdout.write("\b \b");
          }
          continue;
        }
        value += ch;
        stdout.write("*");
      }
    };

    stdin.on("data", onData);
  });
}

async function main() {
  try {
    await connectDatabase(env.MONGODB_URI);

    const existing = await AdminModel.findOne({ ownerKey: "owner" }).lean();
    if (existing) {
      console.error(
        "[admin:setup] An owner account already exists. Refusing to overwrite existing credentials.",
      );
      console.error(
        "[admin:setup] Use the authenticated password-change flow, or see docs/DEPLOYMENT.md for safe local recovery.",
      );
      process.exitCode = 1;
      return;
    }

    let username = (env.ADMIN_USERNAME ?? "").trim().toLowerCase();
    if (!username) {
      username = (await promptLine("Owner username: ")).toLowerCase();
    } else {
      console.log("[admin:setup] Using ADMIN_USERNAME configured in backend/.env.");
    }

    if (username.length < 3 || username.length > 80) {
      console.error("[admin:setup] Username must be between 3 and 80 characters.");
      process.exitCode = 1;
      return;
    }

    const password = await promptHidden("Enter strong owner password (min 12 chars): ");
    if (password.length < 12 || password.length > 128) {
      console.error("[admin:setup] Password must be between 12 and 128 characters.");
      process.exitCode = 1;
      return;
    }

    const confirm = await promptHidden("Confirm owner password: ");
    if (password !== confirm) {
      console.error("[admin:setup] Passwords do not match. No account was created.");
      process.exitCode = 1;
      return;
    }

    const passwordHash = await hashPassword(password);
    await AdminModel.create({
      ownerKey: "owner",
      username,
      passwordHash,
      passwordChangedAt: new Date(),
    });

    console.log("[admin:setup] Single owner account created successfully.");
    console.log(
      "[admin:setup] Next: ensure SESSION_SECRET (32+ chars) and ADMIN_USERNAME are set privately in backend/.env before signing in.",
    );
  } catch (error) {
    console.error(`[admin:setup] Failed: ${formatSafeDatabaseError(error)}`);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

void main();
