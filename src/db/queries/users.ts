import { getPool } from "@/src/db/sql";

export type UserRecord = {
  id: string;
  email: string;
  phone: string | null;
  created_at: string;
  password_hash: string | null;
};

const getDefaultOrganizationId = async () => {
  const pool = getPool();
  const result = await pool.query<{ id: string }>(
    "SELECT id FROM organizations ORDER BY created_at ASC LIMIT 1",
  );
  return result.rows[0]?.id ?? null;
};

const getDefaultRoleId = async (organizationId: string) => {
  const pool = getPool();
  const result = await pool.query<{ id: string }>(
    "SELECT id FROM roles WHERE organization_id = $1 AND scope = 'org' AND name = 'viewer' LIMIT 1",
    [organizationId],
  );
  return result.rows[0]?.id ?? null;
};

export async function findUserByEmail(email: string) {
  const pool = getPool();
  const result = await pool.query<UserRecord>(
    "SELECT id, email, phone, (profile->>'passwordHash') AS password_hash, created_at FROM users WHERE email = $1",
    [email],
  );
  return result.rows[0] ?? null;
}

export async function findUserByPhone(phone: string) {
  const pool = getPool();
  const result = await pool.query<UserRecord>(
    "SELECT id, email, phone, (profile->>'passwordHash') AS password_hash, created_at FROM users WHERE phone = $1",
    [phone],
  );
  return result.rows[0] ?? null;
}

export async function findUserByEmailOrPhone(email: string, phone: string) {
  const pool = getPool();
  const result = await pool.query<UserRecord>(
    "SELECT id, email, phone, (profile->>'passwordHash') AS password_hash, created_at FROM users WHERE email = $1 OR phone = $2",
    [email, phone],
  );
  return result.rows[0] ?? null;
}

export async function findUserByIdentifier(identifier: string) {
  if (identifier.includes("@")) {
    return findUserByEmail(identifier);
  }
  return findUserByPhone(identifier);
}

export async function createUser(
  email: string,
  passwordHash: string,
  phone: string | null,
) {
  const pool = getPool();
  const name = email.split("@")[0] ?? "usuario";
  const organizationId = await getDefaultOrganizationId();
  if (!organizationId) {
    throw new Error("No organization available for users");
  }
  const roleId = await getDefaultRoleId(organizationId);
  const result = await pool.query<UserRecord>(
    "INSERT INTO users (organization_id, name, email, phone, status, profile) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, email, phone, (profile->>'passwordHash') AS password_hash, created_at",
    [organizationId, name, email, phone, "active", { passwordHash }],
  );
  const user = result.rows[0];
  if (user) {
    await pool.query(
      "INSERT INTO org_memberships (organization_id, user_id, role_id, status) VALUES ($1, $2, $3, $4)",
      [organizationId, user.id, roleId, "active"],
    );
  }
  return user;
}

export async function findWorkerClient(userId: string) {
  const pool = getPool();
  const result = await pool.query<{ client_id: string }>(
    "SELECT client_id FROM client_workers WHERE user_id = $1 LIMIT 1",
    [userId],
  );
  return result.rows[0]?.client_id ?? null;
}
