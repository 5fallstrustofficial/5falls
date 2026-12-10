"use client";

import React from "react";
import GoogleReportPanel from "@/components/GoogleReportPanel";
import type { SearchReport } from "@/lib/searchConsole";

export default function SearchConsolePanel({ days }: { days: number }) {
  return (
    <GoogleReportPanel<SearchReport>
      title={`Google Search, last ${days} days`}
      endpoint={`/api/search-console?days=${days}`}
      linkLabel="Search Console"
      linkHref="https://search.google.com/search-console"
      setupHint="Search Console is not connected yet. Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REFRESH_TOKEN to your environment variables."
      toView={(r) => ({
        stats: [
          { label: "Clicks from Google", value: r.clicks.toLocaleString("en-IN") },
          { label: "Times shown", value: r.impressions.toLocaleString("en-IN") },
          { label: "Click rate", value: `${(r.ctr * 100).toFixed(1)}%` },
          { label: "Average position", value: r.impressions ? r.position.toFixed(1) : "–" },
        ],
        lists: [
          { title: "Top searches (clicks)", empty: "No search data yet.", rows: r.topQueries },
          { title: "Top pages in search (clicks)", empty: "No search data yet.", rows: r.topPages },
        ],
      })}
    />
  );
}
