import type { PoolClient } from "pg";

export const truncateTables = async (client: PoolClient) => {
  await client.query(`
    TRUNCATE TABLE
      card_labels,
      labels,
      checklist_items,
      checklists,
      card_attachments,
      card_comments,
      card_assignees,
      cards,
      lists,
      boards,
      taggables,
      tags,
      audit_logs,
      scrape_runs,
      scrape_jobs,
      social_metrics_ts,
      social_analysis,
      social_comments,
      social_posts,
      social_accounts,
      competitor_metrics_ts,
      competitor_snapshots,
      competitors,
      insights_snapshots,
      onboarding_records,
      client_workers,
      client_memberships,
      org_memberships,
      roles,
      users,
      clients,
      organizations
    RESTART IDENTITY CASCADE;
  `);
};
