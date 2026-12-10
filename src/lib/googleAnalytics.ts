/** Server-only reader for the Google Analytics Data API. */
import { getAccessToken, getGoogleCredentials, type GoogleCredentials } from "@/lib/googleAuth";

export interface AnalyticsReport {
  visitors: number;
  visits: number;
  pageViews: number;
  /** Share of visits that left without doing anything, 0 to 1 */
  bounceRate: number;
  /** Average visit length in seconds */
  avgDuration: number;
  daily: { date: string; visitors: number; pageViews: number }[];
  sources: { label: string; value: number }[];
  devices: { label: string; value: number }[];
  countries: { label: string; value: number }[];
  topPages: { title: string; path: string; views: number; visitors: number }[];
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
  metadata?: { timeZone?: string };
}

const rowsOf = (report: ApiReport | undefined) =>
  (report?.rows ?? []).map((row) => ({
    dims: (row.dimensionValues ?? []).map((d) => d.value),
    values: (row.metricValues ?? []).map((m) => Number(m.value)),
  }));

const toList = (report: ApiReport | undefined) =>
  rowsOf(report).map((r) => ({ label: r.dims[0] ?? "(unknown)", value: r.values[0] ?? 0 }));

export async function fetchAnalyticsReport(
  config: AnalyticsConfig,
  days: number
): Promise<AnalyticsReport> {
  const token = await getAccessToken(config);
  const dateRanges = [{ startDate: `${days - 1}daysAgo`, endDate: "today" }];
  const metrics = (...names: string[]) => names.map((name) => ({ name }));
  const topBy = (dimension: string, metric: string, limit: number) => ({
    dateRanges,
    dimensions: [{ name: dimension }],
    metrics: metrics(metric),
    orderBys: [{ metric: { metricName: metric }, desc: true }],
    limit,
  });

  const run = async (requests: object[]) => {
    const res = await fetch(
      `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(
        config.propertyId
      )}:batchRunReports`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ requests }),
      }
    );
    const data = (await res.json()) as { reports?: ApiReport[]; error?: { message?: string } };
    if (!res.ok) {
      throw new Error(data.error?.message || "Could not read Google Analytics.");
    }
    return data.reports ?? [];
  };

  // Google allows at most five reports per request
  const [[totals, byDay, sources, devices, countries], [pages]] = await Promise.all([
    run([
      {
        dateRanges,
        metrics: metrics(
          "activeUsers",
          "sessions",
          "screenPageViews",
          "bounceRate",
          "averageSessionDuration"
        ),
      },
      {
        dateRanges,
        dimensions: [{ name: "date" }],
        metrics: metrics("activeUsers", "screenPageViews"),
        limit: 400,
      },
      topBy("sessionDefaultChannelGroup", "sessions", 8),
      topBy("deviceCategory", "activeUsers", 4),
      topBy("country", "activeUsers", 5),
    ]),
    run([
      {
        dateRanges,
        dimensions: [{ name: "pagePath" }, { name: "pageTitle" }],
        metrics: metrics("screenPageViews", "activeUsers"),
        orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
        limit: 10,
      },
    ]),
  ]);

  const total = rowsOf(totals)[0]?.values ?? [];

  // Google leaves out days with no visits, so build the full calendar in its time zone
  const timeZone = byDay?.metadata?.timeZone || "Asia/Kolkata";
  const found = new Map(rowsOf(byDay).map((r) => [r.dims[0], r.values]));
  const daily = Array.from({ length: days }, (_, i) => {
    const date = new Date(Date.now() - (days - 1 - i) * 86_400_000).toLocaleDateString("en-CA", {
      timeZone,
    });
    const values = found.get(date.replace(/-/g, ""));
    return { date, visitors: values?.[0] ?? 0, pageViews: values?.[1] ?? 0 };
  });

  return {
    visitors: total[0] ?? 0,
    visits: total[1] ?? 0,
    pageViews: total[2] ?? 0,
    bounceRate: total[3] ?? 0,
    avgDuration: total[4] ?? 0,
    daily,
    sources: toList(sources),
    devices: toList(devices),
    countries: toList(countries),
    topPages: rowsOf(pages).map((r) => ({
      path: r.dims[0] ?? "/",
      title: r.dims[1] || r.dims[0] || "/",
      views: r.values[0] ?? 0,
      visitors: r.values[1] ?? 0,
    })),
  };
}
