import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { getPool } from "@/src/db/sql";
import { mapClientStatus } from "@/src/onboarding/services/client-status";

const getAdminClients = unstable_cache(
  async () => {
    const pool = getPool();
    const result = await pool.query(`
      SELECT
        id,
        status,
        political_level,
        political_role,
        political_party,
        first_name,
        last_name,
        residence,
        primary_strategy,
        created_at,
        updated_at
      FROM clients
      ORDER BY updated_at DESC
    `);

    return result.rows.map((row) => ({
      id: row.id,
      status: mapClientStatus(row.status),
      politicalLevel: row.political_level,
      politicalRole: row.political_role,
      politicalParty: row.political_party,
      firstName: row.first_name,
      lastName: row.last_name,
      residence: row.residence,
      primaryStrategy: row.primary_strategy,
      createdAt: row.created_at,
      lastUpdated: row.updated_at,
    }));
  },
  ["admin-clients"],
  { revalidate: 20, tags: ["admin-clients"] },
);

export async function GET() {
  const clients = await getAdminClients();

  return NextResponse.json(
    { clients },
    { headers: { "Cache-Control": "private, max-age=20, stale-while-revalidate=40" } },
  );
}
