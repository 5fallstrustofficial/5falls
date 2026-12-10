import { NextResponse } from "next/server";
import { getAuthSessionContext } from "@/lib/supabase/session";
import { getGoogleCredentials } from "@/lib/googleAuth";
import { fetchSearchReport } from "@/lib/searchConsole";

export async function GET(request: Request) {
  const ctx = await getAuthSessionContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (ctx.profile.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const credentials = getGoogleCredentials();
  if (!credentials) {
    return NextResponse.json({ configured: false });
  }

  const requested = Number(new URL(request.url).searchParams.get("days"));
  const days = [7, 30, 90, 365].includes(requested) ? requested : 30;

  try {
    const report = await fetchSearchReport(credentials, days);
    return NextResponse.json({ configured: true, report });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not read Search Console." },
      { status: 502 }
    );
  }
}
