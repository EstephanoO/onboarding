import { randomUUID } from "crypto";
import type { PoolClient } from "pg";
import { usersSeed } from "@/src/db/users/seed";
import { mapStatus, mapUserRoleName, slugify } from "@/src/db/seed/utils";

export const seedUsers = async (
  client: PoolClient,
  organizationId: string,
  userIdMap: Map<string, string>,
) => {
  for (const user of usersSeed) {
    const id = userIdMap.get(user.id) ?? randomUUID();
    const email = user.email ?? `${slugify(user.name || "usuario")}@maquina.local`;
    await client.query(
      `
        INSERT INTO users (
          id,
          organization_id,
          name,
          email,
          phone,
          avatar_url,
          status,
          profile,
          created_at,
          updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      `,
      [
        id,
        organizationId,
        user.name,
        email,
        user.phone ?? null,
        user.avatarUrl ?? null,
        mapStatus(user.status),
        {
          position: user.position,
          team: user.team,
          role: user.role,
        },
        user.createdAt,
        user.updatedAt ?? user.createdAt,
      ],
    );
  }
};

export const seedOrgMemberships = async (
  client: PoolClient,
  organizationId: string,
  userIdMap: Map<string, string>,
  roleMap: Map<string, string>,
) => {
  for (const user of usersSeed) {
    const userId = userIdMap.get(user.id);
    if (!userId) continue;
    const roleName = mapUserRoleName(user.role);
    const roleId = roleMap.get(`org:${roleName}`) ?? null;
    await client.query(
      `
        INSERT INTO org_memberships (organization_id, user_id, role_id, status, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6)
      `,
      [
        organizationId,
        userId,
        roleId,
        "active",
        user.createdAt,
        user.updatedAt ?? user.createdAt,
      ],
    );
  }
};
