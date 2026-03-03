import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { getPool } from "@/src/db/sql";

const buildSocialInsights = async (clientId: string) => {
  const pool = getPool();
  const [
    insightsResult,
    postsResult,
    commentsResult,
    avgScoreResult,
    competitorResult,
  ] = await Promise.all([
    pool.query(
      `
        SELECT payload
        FROM insights_snapshots
        WHERE client_id = $1
        ORDER BY updated_at DESC
        LIMIT 1
      `,
      [clientId],
    ),
    pool.query(
      "SELECT COUNT(*)::int AS total FROM social_posts WHERE client_id = $1",
      [clientId],
    ),
    pool.query(
      `
        SELECT COUNT(*)::int AS total
        FROM social_comments
        JOIN social_posts ON social_posts.id = social_comments.post_id
        WHERE social_posts.client_id = $1
      `,
      [clientId],
    ),
    pool.query(
      `
        SELECT COALESCE(AVG((payload->>'score')::float), 0) AS avg_score
        FROM social_analysis
        JOIN social_posts ON social_posts.id = social_analysis.post_id
        WHERE social_posts.client_id = $1
      `,
      [clientId],
    ),
    pool.query(
      `
        SELECT COUNT(*)::int AS total
        FROM competitor_profiles
        JOIN competitor_snapshots ON competitor_snapshots.id = competitor_profiles.snapshot_id
        WHERE competitor_snapshots.client_id = $1
      `,
      [clientId],
    ),
  ]);
  const insights = insightsResult.rows[0]?.payload ?? null;

  const overview = {
    totalPosts: postsResult.rows[0]?.total ?? 0,
    totalComments: commentsResult.rows[0]?.total ?? 0,
    avgScore: Math.round(Number(avgScoreResult.rows[0]?.avg_score ?? 0)),
    competitorCount: competitorResult.rows[0]?.total ?? 0,
  };

  return { insights, overview };
};

const getSocialInsights = (clientId: string) =>
  unstable_cache(() => buildSocialInsights(clientId), ["admin-social", clientId], {
    revalidate: 15,
    tags: ["admin-social", `admin-social:${clientId}`],
  })();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  let clientId = searchParams.get("clientId");

  if (!clientId) {
    const pool = getPool();
    const clientResult = await pool.query(
      "SELECT id FROM clients ORDER BY updated_at DESC LIMIT 1",
    );
    clientId = clientResult.rows[0]?.id ?? null;
  }

  if (!clientId) {
    return NextResponse.json(
      { insights: null, overview: null },
      { headers: { "Cache-Control": "private, max-age=0, no-store" } },
    );
  }

  const { insights, overview } = await getSocialInsights(clientId);

  return NextResponse.json(
    { insights, overview },
    { headers: { "Cache-Control": "private, max-age=15, stale-while-revalidate=30" } },
  );
}
