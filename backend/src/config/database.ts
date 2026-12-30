import mongoose from "mongoose";

export type DatabaseConnectionState =
  | "disconnected"
  | "connected"
  | "connecting"
  | "disconnecting";

export interface DatabaseStatus {
  status: DatabaseConnectionState;
  name: string | null;
}

const STATE_MAP: Record<number, DatabaseConnectionState> = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

export function getDatabaseStatus(): DatabaseStatus {
  const status = STATE_MAP[mongoose.connection.readyState] ?? "disconnected";
  const name =
    status === "connected" && mongoose.connection.name
      ? mongoose.connection.name
      : null;

  return { status, name };
}

export async function connectDatabase(uri: string): Promise<void> {
  mongoose.set("strictQuery", true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function formatSafeDatabaseError(error: unknown): string {
  if (error instanceof Error) {
    // Strip credentials if a driver error ever echoes a MongoDB URI.
    return error.message.replace(
      /mongodb(\+srv)?:\/\/[^@\s]+@/gi,
      "mongodb$1://[redacted]@",
    );
  }
  return "Unknown database error";
}
