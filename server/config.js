// Central place for configuration read from environment variables (.env).
import dotenv from "dotenv";

dotenv.config();

export const PORT = process.env.PORT || 3001;
export const MONGODB_URI = process.env.MONGODB_URI || "";
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:3000";

// Read lazily so tests can set it before use.
export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set. Copy .env.example to .env and fill it in.");
  }
  return secret;
}
