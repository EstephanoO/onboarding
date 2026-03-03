import { NextResponse } from "next/server";
import { revalidateTag, unstable_cache } from "next/cache";
import { OnboardingProfileSchema } from "@/src/onboarding/schema";
import { getOnboardingProfile, updateOnboardingProfile } from "@/src/db/queries/onboarding";
import { deleteAdminClient } from "@/src/db/queries/admin";

type RouteContext = { params: Promise<{ userId: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { userId } = await context.params;
  const profile = await unstable_cache(
    () => getOnboardingProfile(userId),
    ["admin-onboarding", "profile", userId],
    {
      revalidate: 15,
      tags: ["admin-onboarding", `admin-onboarding:${userId}`],
    },
  )();
  return NextResponse.json(
    { profile },
    { headers: { "Cache-Control": "private, max-age=15, stale-while-revalidate=30" } },
  );
}

export async function PUT(request: Request, context: RouteContext) {
  const { userId } = await context.params;
  const body = await request.json();
  const parsed = OnboardingProfileSchema.safeParse(body.profile);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Payload invalido" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }
  const updated = await updateOnboardingProfile(userId, parsed.data);
  revalidateTag("admin-onboarding", "default");
  revalidateTag(`admin-onboarding:${userId}`, "default");

  return NextResponse.json(
    { profile: updated },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { userId } = await context.params;
  const deleted = await deleteAdminClient(userId);
  revalidateTag("admin-onboarding", "default");
  revalidateTag(`admin-onboarding:${userId}`, "default");

  return NextResponse.json(
    { deleted },
    { headers: { "Cache-Control": "no-store" } },
  );
}
