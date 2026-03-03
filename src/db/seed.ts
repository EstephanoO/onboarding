import { config } from "dotenv";
import { getPool } from "@/src/db/sql";
import { clients as clientSeeds } from "@/src/db/constants/clients";
import { usersSeed } from "@/src/db/users/seed";
import { buildIdMap } from "@/src/db/seed/utils";
import { truncateTables } from "@/src/db/seed/truncate";
import { seedOrganizations, seedRoles } from "@/src/db/seed/organizations";
import { seedUsers, seedOrgMemberships } from "@/src/db/seed/users";
import {
  seedClients,
  seedClientMemberships,
  seedClientWorkers,
} from "@/src/db/seed/clients";
import { seedBoards } from "@/src/db/seed/agenda";
import { seedSocial, seedCompetitors, seedInsights } from "@/src/db/seed/social";

config({ path: ".env.local" });

type DbClientRow = (typeof clientSeeds)[number];
type DbUserSeed = (typeof usersSeed)[number];

const run = async () => {
  const pool = getPool();
  const clientIdMap = buildIdMap(clientSeeds as DbClientRow[]);
  const userIdMap = buildIdMap(usersSeed as DbUserSeed[]);
  const startedAt = Date.now();

  const logStep = (label: string, stepStart: number) => {
    const elapsed = Date.now() - stepStart;
    console.info(`[seed] ${label} (${elapsed}ms)`);
  };

  try {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      let stepStart = Date.now();
      await truncateTables(client);
      logStep("truncate", stepStart);

      stepStart = Date.now();
      const organizationId = await seedOrganizations(client);
      const roleMap = await seedRoles(client, organizationId);
      logStep("organizations + roles", stepStart);

      stepStart = Date.now();
      await seedUsers(client, organizationId, userIdMap);
      await seedOrgMemberships(client, organizationId, userIdMap, roleMap);
      logStep("users + org memberships", stepStart);

      stepStart = Date.now();
      await seedClients(client, organizationId, clientIdMap);
      await seedClientMemberships(client, clientIdMap, userIdMap, roleMap);
      await seedClientWorkers(client, clientIdMap, userIdMap);
      logStep("clients + memberships + workers", stepStart);

      stepStart = Date.now();
      await seedBoards(client, organizationId, clientIdMap, userIdMap);
      logStep("agenda", stepStart);

      stepStart = Date.now();
      await seedSocial(client, clientIdMap);
      await seedCompetitors(client, clientIdMap);
      await seedInsights(client, clientIdMap);
      logStep("social + competitors + insights", stepStart);

      await client.query("COMMIT");
      console.info(`[seed] done (${Date.now() - startedAt}ms)`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    throw error;
  } finally {
    await pool.end();
  }
};

run().catch((error) => {
  console.error("Seed failed", error);
  process.exit(1);
});
