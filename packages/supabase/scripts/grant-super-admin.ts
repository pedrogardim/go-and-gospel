#!/usr/bin/env tsx
/**
 * Script to grant super admin privileges to a user by email
 * Usage: pnpm db:grant-super-admin <email>
 */

import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import * as path from "path";
import * as fs from "fs";

// Load environment variables from project root
// Try multiple path resolution strategies
const possibleRoots = [
  path.resolve(process.cwd(), ".."), // If running from packages/supabase
  path.resolve(process.cwd(), "../.."), // If running from packages/supabase/scripts
  process.cwd(), // Current directory
  path.resolve(__dirname || process.cwd(), "../.."), // Using __dirname if available
];

let projectRoot = possibleRoots[0];
for (const root of possibleRoots) {
  const envPath = path.join(root, ".env");
  if (fs.existsSync(envPath)) {
    projectRoot = root;
    break;
  }
}

// Load .env files
const envPath = path.join(projectRoot, ".env");
const envLocalPath = path.join(projectRoot, ".env.local");

if (!fs.existsSync(envPath)) {
  console.warn(`⚠️  Warning: .env file not found at ${envPath}`);
  console.warn(`   Trying to load from current directory...`);
  // Try loading from current directory as fallback
  dotenv.config();
} else {
  const envResult = dotenv.config({ path: envPath });
  if (envResult.error && envResult.error.code !== "ENOENT") {
    console.warn(`⚠️  Warning: Could not load .env file: ${envResult.error.message}`);
  }
}

if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
}

const supabaseUrl = process.env.EXPO_PUBLIC_SB_API_REST_URL || process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  console.error("❌ Error: EXPO_PUBLIC_SB_API_REST_URL or VITE_SUPABASE_URL environment variable is required");
  process.exit(1);
}

if (!supabaseServiceKey) {
  console.error("❌ Error: SUPABASE_SERVICE_ROLE_KEY environment variable is required");
  console.error("   This key is needed to bypass RLS and update user privileges.");
  console.error("   You can find it in: Supabase Dashboard > Settings > API > service_role key");
  process.exit(1);
}

// Create Supabase client with service role key (bypasses RLS)
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function grantSuperAdmin(email: string) {
  try {
    console.log(`🔍 Looking up user with email: ${email}...`);

    // Use Supabase Auth Admin API via REST (more reliable than JS client)
    const adminApiUrl = `${supabaseUrl}/auth/v1/admin/users`;
    const response = await fetch(`${adminApiUrl}?email=${encodeURIComponent(email)}`, {
      method: 'GET',
      headers: {
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Error finding user: ${response.status} ${response.statusText}`);
      console.error(`   Details: ${errorText}`);
      process.exit(1);
    }

    const usersData = await response.json();
    let authUser: any = null;

    // The API might return users array or a single user object
    if (usersData.users && Array.isArray(usersData.users)) {
      authUser = usersData.users.find((u: any) => u.email?.toLowerCase() === email.toLowerCase());
    } else if (usersData.user) {
      authUser = usersData.user;
    } else if (usersData.id) {
      authUser = usersData;
    }

    if (!authUser) {
      console.error(`❌ User with email ${email} not found`);
      process.exit(1);
    }

    const userId = authUser.id || authUser.user?.id;
    const userEmail = authUser.email || authUser.user?.email;

    if (!userId) {
      console.error(`❌ Could not extract user ID from response`);
      process.exit(1);
    }

    console.log(`✅ Found user: ${userEmail} (ID: ${userId})`);

    // Check if user exists in public.users table
    const { data: publicUser, error: publicUserError } = await supabase
      .from("users")
      .select("id, is_super_admin")
      .eq("id", userId)
      .single();

    if (publicUserError && publicUserError.code !== "PGRST116") {
      // PGRST116 = not found, which is okay - we'll create the record
      console.error(`❌ Error checking public.users: ${publicUserError.message}`);
      process.exit(1);
    }

    if (publicUser?.is_super_admin) {
      console.log(`ℹ️  User ${email} already has super admin privileges`);
      process.exit(0);
    }

    // Update or insert the user record with super admin privileges
    const { data: updatedUser, error: updateError } = await supabase
      .from("users")
      .upsert(
        {
          id: userId,
          is_super_admin: true,
        },
        {
          onConflict: "id",
        }
      )
      .select()
      .single();

    if (updateError) {
      console.error(`❌ Error updating user: ${updateError.message}`);
      process.exit(1);
    }

    console.log(`✅ Successfully granted super admin privileges to ${email}`);
    console.log(`   User ID: ${userId}`);
    console.log(`   Super Admin: ${updatedUser.is_super_admin}`);
  } catch (error) {
    console.error(`❌ Unexpected error: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}

// Get email from command line arguments
const email = process.argv[2];

if (!email) {
  console.error("❌ Error: Email is required");
  console.error("Usage: pnpm db:grant-super-admin <email>");
  process.exit(1);
}

// Validate email format
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(email)) {
  console.error(`❌ Error: Invalid email format: ${email}`);
  process.exit(1);
}

grantSuperAdmin(email);

