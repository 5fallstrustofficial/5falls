/** Server-only reader for the Google Analytics Data API. */
import { getAccessToken, getGoogleCredentials, type GoogleCredentials } from "@/lib/googleAuth";

export interface AnalyticsReport {
  visitors: number;
  visits: number;
  pageViews: number;
  topPages: { label: string; value: number }[];
  sources: { label: string; value: number }[];
}

export interface AnalyticsConfig extends GoogleCredentials {
  propertyId: string;
}

export function getAnalyticsConfig(): AnalyticsConfig | null {
  const propertyId = process.env.GA_PROPERTY_ID?.trim();
  const credentials = getGoogleCredentials();
  if (!propertyId || !credentials) return null;
  return { propertyId, ...credentials };
}

interface ApiReport {
  rows?: { dimensionValues?: { value: string }[]; metricValues?: { value: string }[] }[];
}

function toList(report: ApiReport | undefined) {
  return (report?.rows ?? []).map((row) => ({
    label: row.dimensionValues?.[0]?.value ?? "(unknown)",
    value: Number(row.metricValues?.[0]?.value ?? 0),
  }));
}

export async function fetchAnalyticsReport(
  config: AnalyticsConfig,
  days: number
): Promise<AnalyticsReport> {
  const token = await getAccessToken(config);
  const dateRanges = [{ startDate: `${days - 1}daysAgo`, endDate: "today" }];
  const topBy = (dimension: string, metric: string) => ({
    dateRanges,
    dimensions: [{ name: dimension }],
    metrics: [{ name: metric }],
    orderBys: [{ metric: { metricName: metric }, desc: true }],
    limit: 5,
  });

  const res = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(
      config.propertyId
    )}:batchRunReports`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        requests: [
          {
            dateRanges,
            metrics: [{ name: "activeUsers" }, { name: "sessions" }, { name: "screenPageViews" }],
          },
          topBy("pagePath", "screenPageViews"),
          topBy("sessionDefaultChannelGroup", "sessions"),
        ],
      }),
    }
  );
  const data = (await res.json()) as { reports?: ApiReport[]; error?: { message?: string } };
  if (!res.ok) {
    throw new Error(data.error?.message || "Could not read Google Analytics.");
  }

  const [totals, pages, sources] = data.reports ?? [];
  const metric = (i: number) => Number(totals?.rows?.[0]?.metricValues?.[i]?.value ?? 0);
  return {
    visitors: metric(0),
    visits: metric(1),
    pageViews: metric(2),
    topPages: toList(pages),
    sources: toList(sources),
  };
}
