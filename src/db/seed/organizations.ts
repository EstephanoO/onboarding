import { randomUUID } from "crypto";
import type { PoolClient } from "pg";

export const seedOrganizations = async (client: PoolClient) => {
  const orgId = randomUUID();
  await client.query(
    `
      INSERT INTO organizations (id, name, plan, status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6)
    `,
    [orgId, "Maquina Electoral", "pro", "active", new Date().toISOString(), new Date().toISOString()],
  );
  return orgId;
};

export const seedRoles = async (client: PoolClient, organizationId: string) => {
  const roleMap = new Map<string, string>();
  const roles = ["owner", "admin", "strategist", "viewer"];

  for (const scope of ["org", "client"] as const) {
    for (const name of roles) {
      const id = randomUUID();
      roleMap.set(`${scope}:${name}`, id);
      await client.query(
        `
          INSERT INTO roles (id, organization_id, scope, name, permissions, created_at, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
        `,
        [id, organizationId, scope, name, {}, new Date().toISOString(), new Date().toISOString()],
      );
    }
  }

  return roleMap;
};
