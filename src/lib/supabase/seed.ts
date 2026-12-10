import type { createAdminClient } from "@/lib/supabase/admin";

/**
 * Claims the one-time right to insert sample content. Returns false if it was
 * already claimed, so content an admin has deleted does not come back.
 */
export async function claimSeed(
  admin: ReturnType<typeof createAdminClient>,
  key: "gallery" | "updates"
): Promise<boolean> {
  const { error } = await admin.from("content_seeds").insert({ key });
  // 23505 = already claimed. Any other error (table not created yet) still seeds.
  return error?.code !== "23505";
}
