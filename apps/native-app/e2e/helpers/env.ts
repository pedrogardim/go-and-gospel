import fs from "fs";
import path from "path";
import dotenv from "dotenv";

const envCandidates = [
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "../../.env"),
  path.resolve(__dirname, "../../.env"),
  path.resolve(__dirname, "../../../../.env"),
];

for (const file of envCandidates) {
  if (fs.existsSync(file)) {
    dotenv.config({ path: file });
  }
}

export const supabaseUrl = process.env.EXPO_PUBLIC_SB_API_REST_URL || "";
export const supabaseAnonKey = process.env.EXPO_PUBLIC_SB_API_KEY || "";
export const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export const users = {
  volunteer: {
    email: process.env.E2E_VOLUNTEER_EMAIL || "volunteer1@example.com",
    password: process.env.E2E_VOLUNTEER_PASSWORD || "password123",
  },
  organization: {
    email: process.env.E2E_ORG_EMAIL || "org1@example.com",
    password: process.env.E2E_ORG_PASSWORD || "password123",
  },
};

export const storageKey = () => {
  if (!supabaseUrl) {
    throw new Error("EXPO_PUBLIC_SB_API_REST_URL is missing. Check the repo-root .env file.");
  }
  const ref = new URL(supabaseUrl).hostname.split(".")[0];
  return `sb-${ref}-auth-token`;
};
