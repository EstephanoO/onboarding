import { randomUUID } from "crypto";
import type { PoolClient } from "pg";
import { clients as clientSeeds } from "@/src/db/constants/clients";
import { usersSeed } from "@/src/db/users/seed";
import { mapStatus, mapUserRoleName } from "@/src/db/seed/utils";

export type DbClientRow = (typeof clientSeeds)[number];

export const seedClients = async (
  db: PoolClient,
  organizationId: string,
  clientIdMap: Map<string, string>,
) => {
  for (const client of clientSeeds) {
    const id = clientIdMap.get(client.id) ?? randomUUID();
    await db.query(
      `
        INSERT INTO clients (
          id,
          organization_id,
          status,
          political_level,
          political_role,
          political_party,
          first_name,
          last_name,
          birth_date,
          gender,
          birth_place,
          residence,
          primary_strategy,
          strategy_combination,
          settings,
          created_at,
          updated_at
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17
        )
      `,
      [
        id,
        organizationId,
        mapStatus(client.status),
        client.politicalLevel ?? null,
        client.politicalRole ?? null,
        client.politicalParty ?? null,
        client.firstName ?? "",
        client.lastName ?? "",
        client.birthDate ?? null,
        client.gender ?? null,
        client.birthPlace ?? null,
        client.residence ?? null,
        client.primaryStrategy ?? null,
        client.strategyCombination ?? null,
        {},
        client.createdAt,
        client.lastUpdated ?? client.createdAt,
      ],
    );
  }
};

export const seedClientMemberships = async (
  db: PoolClient,
  clientIdMap: Map<string, string>,
  userIdMap: Map<string, string>,
  roleMap: Map<string, string>,
) => {
  for (const user of usersSeed) {
    if (!user.clientId) continue;
    const clientId = clientIdMap.get(user.clientId);
    const userId = userIdMap.get(user.id);
    if (!clientId || !userId) continue;
    const roleName = mapUserRoleName(user.role);
    const roleId = roleMap.get(`client:${roleName}`) ?? null;
    await db.query(
      `
        INSERT INTO client_memberships (
          id,
          client_id,
          user_id,
          role_id,
          status,
          permissions_override,
          created_at,
          updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      `,
      [
        randomUUID(),
        clientId,
        userId,
        roleId,
        "active",
        {},
        user.createdAt,
        user.updatedAt ?? user.createdAt,
      ],
    );
  }
};

export const seedClientWorkers = async (
  db: PoolClient,
  clientIdMap: Map<string, string>,
  userIdMap: Map<string, string>,
) => {
  for (const user of usersSeed) {
    if (user.role !== "trabajador" || !user.clientId) continue;
    const clientId = clientIdMap.get(user.clientId);
    const userId = userIdMap.get(user.id);
    if (!clientId || !userId) continue;
    await db.query(
      `
        INSERT INTO client_workers (id, client_id, user_id, role, created_at)
        VALUES ($1,$2,$3,$4,$5)
      `,
      [randomUUID(), clientId, userId, "member", user.createdAt],
    );
  }
};
