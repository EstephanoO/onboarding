import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { listAdminOnboardingProfiles } from "@/src/db/queries/admin";

const getAdminOnboardingProfiles = unstable_cache(
  async () => listAdminOnboardingProfiles(),
  ["admin-onboarding", "list"],
  { revalidate: 20, tags: ["admin-onboarding"] },
);

export async function GET() {
  const profiles = await getAdminOnboardingProfiles();
  return NextResponse.json(
    { profiles },
    { headers: { "Cache-Control": "private, max-age=20, stale-while-revalidate=40" } },
  );
}
