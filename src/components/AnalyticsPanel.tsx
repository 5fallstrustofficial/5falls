"use client";

import React from "react";
import GoogleReportPanel from "@/components/GoogleReportPanel";
import type { AnalyticsReport } from "@/lib/googleAnalytics";

export default function AnalyticsPanel({ days }: { days: number }) {
  return (
    <GoogleReportPanel<AnalyticsReport>
      title={`Website traffic, last ${days} days`}
      endpoint={`/api/analytics?days=${days}`}
      linkLabel="Google Analytics"
      linkHref="https://analytics.google.com/"
      setupHint="Google Analytics is not connected yet. Add GA_PROPERTY_ID, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REFRESH_TOKEN to your environment variables."
      toView={(r) => ({
        stats: [
          { label: "Visitors", value: r.visitors.toLocaleString("en-IN") },
          { label: "Visits", value: r.visits.toLocaleString("en-IN") },
          { label: "Page views", value: r.pageViews.toLocaleString("en-IN") },
        ],
        lists: [
          { title: "Most viewed pages", empty: "No visits recorded yet.", rows: r.topPages },
          { title: "Where visitors come from", empty: "No visits recorded yet.", rows: r.sources },
        ],
      })}
    />
  );
}
