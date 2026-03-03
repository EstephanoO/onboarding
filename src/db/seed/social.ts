import { randomUUID } from "crypto";
import type { PoolClient } from "pg";
import posts from "@/src/db/constants/posts.json";
import comments from "@/src/db/constants/comments.json";
import analysis from "@/src/db/constants/analysis.json";
import { competitorSnapshots } from "@/src/db/constants/competitors";
import { insightsSeed } from "@/src/db/social/insights";
import { clients as clientSeeds } from "@/src/db/constants/clients";
import { mapPlatform, toIso } from "@/src/db/seed/utils";

type DbClientRow = (typeof clientSeeds)[number];

export const seedSocial = async (db: PoolClient, clientIdMap: Map<string, string>) => {
  const postIdMap = new Map<number, string>();
  const accountMap = new Map<string, string>();
  const clients = [...clientIdMap.values()];
  const primaryClientId = clients[0];

  if (!primaryClientId) return;

  for (const post of posts as typeof posts) {
    const id = randomUUID();
    const platform = mapPlatform(post.platform);
    postIdMap.set(post.id, id);

    let accountId = accountMap.get(platform);
    if (!accountId) {
      accountId = randomUUID();
      accountMap.set(platform, accountId);
      await db.query(
        `
          INSERT INTO social_accounts (
            id,
            client_id,
            platform,
            handle,
            external_id,
            url,
            tokens,
            meta,
            created_at,
            updated_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
        `,
        [
          accountId,
          primaryClientId,
          platform,
          `seed-${platform}`,
          null,
          null,
          {},
          {},
          toIso(post.created_at) ?? new Date().toISOString(),
          toIso(post.updated_at) ?? new Date().toISOString(),
        ],
      );
    }

    await db.query(
      `
        INSERT INTO social_posts (
          id,
          client_id,
          social_account_id,
          platform,
          external_id,
          url,
          content,
          author,
          published_at,
          scraped_at,
          raw,
          created_at,
          updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
      `,
      [
        id,
        primaryClientId,
        accountId,
        platform,
        post.post_id ?? String(post.id),
        post.url,
        post.content ?? null,
        post.author ?? null,
        toIso(post.published_at),
        toIso(post.scraped_at),
        { metrics: post.metrics ?? {} },
        toIso(post.created_at) ?? new Date().toISOString(),
        toIso(post.updated_at) ?? new Date().toISOString(),
      ],
    );

    if (post.metrics) {
      const metrics = post.metrics as {
        likes?: number;
        comments?: number;
        shares?: number;
        views?: number;
      };
      const ts = toIso(post.published_at) ?? toIso(post.scraped_at) ?? new Date().toISOString();
      await db.query(
        `
          INSERT INTO social_metrics_ts (
            id,
            post_id,
            ts,
            likes,
            comments,
            shares,
            views,
            extra,
            created_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        `,
        [
          randomUUID(),
          id,
          ts,
          metrics.likes ?? 0,
          metrics.comments ?? 0,
          metrics.shares ?? 0,
          metrics.views ?? 0,
          {},
          new Date().toISOString(),
        ],
      );
    }
  }

  for (const comment of comments as typeof comments) {
    const postId = postIdMap.get(comment.post_id);
    if (!postId) continue;
    await db.query(
      `
        INSERT INTO social_comments (
          id,
          post_id,
          sentiment,
          score,
          comment,
          created_at
        ) VALUES ($1,$2,$3,$4,$5,$6)
      `,
      [
        randomUUID(),
        postId,
        comment.sentiment ?? null,
        comment.score ?? null,
        comment.comment,
        new Date().toISOString(),
      ],
    );
  }

  for (const row of analysis as typeof analysis) {
    const postId = postIdMap.get(row.post_id);
    if (!postId) continue;
    await db.query(
      `
        INSERT INTO social_analysis (
          id,
          post_id,
          model,
          model_version,
          status,
          payload,
          analyzed_at,
          expires_at,
          created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      `,
      [
        randomUUID(),
        postId,
        "seed",
        "v1",
        "done",
        row.ai_analysis ?? {},
        toIso(row.analyzed_at),
        toIso(row.expires_at),
        toIso(row.created_at) ?? new Date().toISOString(),
      ],
    );
  }
};

export const seedCompetitors = async (db: PoolClient, clientIdMap: Map<string, string>) => {

  for (const snapshot of competitorSnapshots) {
    const clientId = clientIdMap.get(snapshot.clientId);
    if (!clientId) continue;

    for (const profile of snapshot.competitors) {
      const competitorId = randomUUID();
      await db.query(
        `
          INSERT INTO competitors (
            id,
            client_id,
            name,
            party,
            level,
            socials,
            meta,
            created_at,
            updated_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        `,
        [
          competitorId,
          clientId,
          profile.name,
          profile.party ?? null,
          null,
          profile.socials ?? {},
          { focus: profile.focus ?? null },
          snapshot.updatedAt,
          snapshot.updatedAt,
        ],
      );

      await db.query(
        `
          INSERT INTO competitor_snapshots (
            id,
            competitor_id,
            source,
            model_version,
            payload,
            created_at
          ) VALUES ($1,$2,$3,$4,$5,$6)
        `,
        [
          randomUUID(),
          competitorId,
          "seed",
          null,
          profile,
          snapshot.updatedAt,
        ],
      );

      await db.query(
        `
          INSERT INTO competitor_metrics_ts (
            id,
            competitor_id,
            ts,
            metrics,
            created_at
          ) VALUES ($1,$2,$3,$4,$5)
        `,
        [
          randomUUID(),
          competitorId,
          snapshot.updatedAt,
          profile.metrics ?? {},
          snapshot.updatedAt,
        ],
      );
    }
  }
};

export const seedInsights = async (db: PoolClient, clientIdMap: Map<string, string>) => {
  for (const client of clientSeeds as DbClientRow[]) {
    const clientId = clientIdMap.get(client.id);
    if (!clientId) continue;
    await db.query(
      `
        INSERT INTO insights_snapshots (
          id,
          client_id,
          source,
          model_version,
          "window",
          payload,
          created_at,
          updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      `,
      [
        randomUUID(),
        clientId,
        "seed",
        null,
        "weekly",
        insightsSeed,
        new Date().toISOString(),
        new Date().toISOString(),
      ],
    );
  }
};
