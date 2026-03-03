import { getPool } from "@/src/db/sql";
import type { OnboardingProfile } from "@/src/onboarding/schema";

export type OnboardingProfileRecord = {
  user_id: string;
  profile: OnboardingProfile;
  updated_at: string;
};

const getDefaultClientId = async () => {
  const pool = getPool();
  const result = await pool.query<{ id: string }>(
    "SELECT id FROM clients ORDER BY updated_at DESC LIMIT 1",
  );
  return result.rows[0]?.id ?? null;
};

export async function upsertOnboardingProfile(
  userId: string,
  profile: OnboardingProfile,
) {
  const pool = getPool();
  const existing = await pool.query<OnboardingProfileRecord>(
    "SELECT created_by_user_id AS user_id, context AS profile, updated_at FROM onboarding_records WHERE created_by_user_id = $1 ORDER BY updated_at DESC LIMIT 1",
    [userId],
  );

  if (existing.rows[0]) {
    const result = await pool.query<OnboardingProfileRecord>(
      "UPDATE onboarding_records SET context = $2, updated_at = now() WHERE created_by_user_id = $1 RETURNING created_by_user_id AS user_id, context AS profile, updated_at",
      [userId, profile],
    );
    return result.rows[0];
  }

  const clientId = await getDefaultClientId();
  if (!clientId) {
    throw new Error("No client available for onboarding");
  }

  const result = await pool.query<OnboardingProfileRecord>(
    "INSERT INTO onboarding_records (client_id, created_by_user_id, status, context, plan, notes) VALUES ($1, $2, 'draft', $3, '{}', '{}') RETURNING created_by_user_id AS user_id, context AS profile, updated_at",
    [clientId, userId, profile],
  );
  return result.rows[0];
}

export async function getOnboardingProfile(userId: string) {
  const pool = getPool();
  const result = await pool.query<OnboardingProfileRecord>(
    "SELECT created_by_user_id AS user_id, context AS profile, updated_at FROM onboarding_records WHERE created_by_user_id = $1 ORDER BY updated_at DESC LIMIT 1",
    [userId],
  );
  return result.rows[0] ?? null;
}

export async function listOnboardingProfiles() {
  const pool = getPool();
  const result = await pool.query<OnboardingProfileRecord>(
    "SELECT created_by_user_id AS user_id, context AS profile, updated_at FROM onboarding_records ORDER BY updated_at DESC",
  );
  return result.rows;
}

export async function updateOnboardingProfile(
  userId: string,
  profile: OnboardingProfile,
) {
  const pool = getPool();
  const result = await pool.query<OnboardingProfileRecord>(
    "UPDATE onboarding_records SET context = $2, updated_at = now() WHERE created_by_user_id = $1 RETURNING created_by_user_id AS user_id, context AS profile, updated_at",
    [userId, profile],
  );
  return result.rows[0] ?? null;
}

export async function deleteOnboardingProfile(userId: string) {
  const pool = getPool();
  const result = await pool.query<OnboardingProfileRecord>(
    "DELETE FROM onboarding_records WHERE created_by_user_id = $1 RETURNING created_by_user_id AS user_id, context AS profile, updated_at",
    [userId],
  );
  return result.rows[0] ?? null;
}
