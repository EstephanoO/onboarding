import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getPool } from "@/src/db/sql";

const mapIncomingStatus = (value: string | null) => {
  if (value === "inactivo") return "paused";
  if (value === "archivado") return "archived";
  return "active";
};

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const body = (await request.json()) as { status?: string };
  const status = mapIncomingStatus(body.status ?? null);
  const pool = getPool();
  const result = await pool.query(
    `UPDATE clients SET status = $2, updated_at = now() WHERE id = $1 RETURNING id`,
    [id, status],
  );

  if (!result.rowCount) {
    return NextResponse.json(
      { error: "not_found" },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  revalidateTag("admin-clients", "default");

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const pool = getPool();
  const result = await pool.query(`DELETE FROM clients WHERE id = $1`, [id]);
  if (!result.rowCount) {
    return NextResponse.json(
      { error: "not_found" },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  revalidateTag("admin-clients", "default");

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
