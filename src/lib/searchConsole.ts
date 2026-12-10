/** Server-only reader for the Google Search Console API. */
import { getAccessToken, type GoogleCredentials } from "@/lib/googleAuth";
import { SITE_URL } from "@/lib/seo";

interface SearchRow {
  label: string;
  clicks: number;
  impressions: number;
}

export interface SearchReport {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  daily: { date: string; clicks: number; impressions: number }[];
  topQueries: SearchRow[];
  topPages: SearchRow[];
}

interface Row {
  keys?: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

const API = "https://www.googleapis.com/webmasters/v3/sites";

async function call<T>(url: string, token: string, body?: object): Promise<T> {
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = (await res.json()) as T & { error?: { message?: string } };
  if (!res.ok) {
    throw new Error(data.error?.message || "Could not read Search Console.");
  }
  return data;
}

export async function fetchSearchReport(
  credentials: GoogleCredentials,
  days: number
): Promise<SearchReport> {
  const token = await getAccessToken(credentials);

  // The property can be registered as a domain or as a URL prefix, so look it up
  const host = new URL(SITE_URL).hostname;
  const { siteEntry = [] } = await call<{ siteEntry?: { siteUrl: string }[] }>(API, token);
  const candidates = [`sc-domain:${host}`, `${SITE_URL}/`, `https://www.${host}/`];
  const site = candidates.find((c) => siteEntry.some((s) => s.siteUrl === c));
  if (!site) {
    throw new Error(
      `The signed-in Google account has no access to ${host} in Search Console.`
    );
  }

  const isoDay = (daysAgo: number) =>
    new Date(Date.now() - daysAgo * 86_400_000).toISOString().slice(0, 10);
  const query = async (dimensions: string[], rowLimit: number) => {
    const data = await call<{ rows?: Row[] }>(
      `${API}/${encodeURIComponent(site)}/searchAnalytics/query`,
      token,
      { startDate: isoDay(days - 1), endDate: isoDay(0), dimensions, rowLimit }
    );
    return data.rows ?? [];
  };

  const [totals, byDay, queries, pages] = await Promise.all([
    query([], 1),
    query(["date"], 400),
    query(["query"], 10),
    query(["page"], 10),
  ]);
  const toList = (rows: Row[]) =>
    rows.map((r) => ({
      label: r.keys?.[0] ?? "(unknown)",
      clicks: r.clicks,
      impressions: r.impressions,
    }));

  // Search data arrives a few days late, so the chart stops at the newest day Google has
  const found = new Map(byDay.map((r) => [r.keys?.[0] ?? "", r]));
  const newest = Array.from(found.keys()).sort().pop();
  const daily = newest
    ? Array.from({ length: days }, (_, i) => isoDay(days - 1 - i))
        .filter((date) => date <= newest)
        .map((date) => ({
          date,
          clicks: found.get(date)?.clicks ?? 0,
          impressions: found.get(date)?.impressions ?? 0,
        }))
    : [];

  return {
    clicks: totals[0]?.clicks ?? 0,
    impressions: totals[0]?.impressions ?? 0,
    ctr: totals[0]?.ctr ?? 0,
    position: totals[0]?.position ?? 0,
    daily,
    topQueries: toList(queries),
    topPages: toList(pages).map((p) => ({
      ...p,
      label: p.label.replace(/^https?:\/\/[^/]+/, "") || "/",
    })),
  };
}
