import React from "react";
import { redirect } from "next/navigation";
import { getAuthSessionContext } from "@/lib/supabase/session";
import AnnouncementsDashboard from "@/components/AnnouncementsDashboard";
import { privateMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = privateMetadata("Dashboard");

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getAuthSessionContext();

  if (!ctx) {
    redirect("/login?next=/dashboard");
  }

  if (ctx.profile.role !== "admin" && (!ctx.profile.phone || !ctx.profile.district)) {
    redirect("/onboarding");
  }

  return (
    <>
      <AnnouncementsDashboard initialProfile={ctx.profile} />
      <div className="hidden" aria-hidden="true">
        {children}
      </div>
    </>
  );
}
