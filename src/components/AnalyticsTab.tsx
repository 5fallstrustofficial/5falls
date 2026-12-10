"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  Activity,
  Eye,
  LogOut,
  Clock,
  MousePointerClick,
  Target,
  Search,
  Info,
  Loader2,
  ExternalLink,
  type LucideIcon,
} from "lucide-react";
import TrendChart from "@/components/TrendChart";
import type { AnalyticsReport } from "@/lib/googleAnalytics";
import type { SearchReport } from "@/lib/searchConsole";

const CARD = "bg-white rounded-2xl border border-[#dce2ea] shadow-2xs";
const BLUE = "#006aff";
const ORANGE = "#eb6834";

const VIEWS = [
  { id: "visitors", label: "Website visitors" },
  { id: "search", label: "Google Search" },
] as const;
type View = (typeof VIEWS)[number]["id"];

const RANGES = [
  { days: 7, label: "7 days", phrase: "7 days" },
  { days: 30, label: "30 days", phrase: "30 days" },
  { days: 90, label: "90 days", phrase: "90 days" },
  { days: 365, label: "1 year", phrase: "year" },
];

const SOURCE_NAMES: Record<string, string> = {
  Direct: "Typed the address or used a bookmark",
  "Organic Search": "Google & other search engines",
  "Organic Social": "Social media",
  Referral: "Links from other websites",
  Email: "Email",
  "AI Assistant": "AI assistants (like ChatGPT)",
  Unassigned: "Other",
};

const DEVICE_NAMES: Record<string, string> = {
  desktop: "Computer",
  mobile: "Mobile phone",
  tablet: "Tablet",
  "smart tv": "TV",
};

const num = (n: number) => n.toLocaleString("en-IN");

function duration(seconds: number) {
  const s = Math.round(seconds);
  return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;
}

type State<T> =
  | { status: "loading" }
  | { status: "unconfigured" }
  | { status: "error"; message: string }
  | { status: "ready"; report: T };

function useReport<T>(endpoint: string): State<T> {
  const [result, setResult] = useState<{ endpoint: string; state: State<T> } | null>(null);

  useEffect(() => {
    let active = true;
    const done = (state: State<T>) => {
      if (active) setResult({ endpoint, state });
    };
    fetch(endpoint)
      .then(async (res) => {
        const data = (await res.json()) as { configured?: boolean; report?: T; error?: string };
        if (data.report) done({ status: "ready", report: data.report });
        else if (data.configured === false) done({ status: "unconfigured" });
        else done({ status: "error", message: data.error || "Could not load this report." });
      })
      .catch(() => done({ status: "error", message: "Could not load this report." }));
    return () => {
      active = false;
    };
  }, [endpoint]);

  // A result for a different time range counts as still loading
  return result?.endpoint === endpoint ? result.state : { status: "loading" };
}

function Toggle<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="inline-flex rounded-full bg-[#e8ecf2] p-1" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
            value === o.value ? "bg-white text-ink shadow-2xs" : "text-ink-steel hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Summary({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${CARD} p-4 flex items-start gap-3 text-sm text-ink-slate`}>
      <Info className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
      <p>{children}</p>
    </div>
  );
}

function Stats({
  items,
}: {
  items: { icon: LucideIcon; value: string; label: string; hint: string }[];
}) {
  return (
    <div
      className={`grid grid-cols-2 gap-3 ${items.length === 5 ? "md:grid-cols-3 lg:grid-cols-5" : "lg:grid-cols-4"}`}
    >
      {items.map((s) => (
        <div key={s.label} className={`${CARD} p-4`}>
          <span className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
            <s.icon className="w-4 h-4" />
          </span>
          <div className="text-2xl font-bold text-ink leading-tight">{s.value}</div>
          <div className="text-xs font-semibold text-ink-slate mt-0.5">{s.label}</div>
          <div className="text-[11px] text-ink-steel mt-0.5">{s.hint}</div>
        </div>
      ))}
    </div>
  );
}

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`${CARD} p-5 min-w-0`}>
      <h2 className="text-sm font-bold text-ink">{title}</h2>
      <p className="text-xs text-ink-steel mb-4">{subtitle}</p>
      {children}
    </section>
  );
}

function Empty() {
  return <p className="text-xs text-ink-steel">No data for this period yet.</p>;
}

/** Ranked rows with a bar showing each row's share of the total. */
function Shares({ rows, unit }: { rows: { label: string; value: number }[]; unit: string }) {
  const total = rows.reduce((sum, r) => sum + r.value, 0);
  if (total === 0) return <Empty />;
  return (
    <ul className="space-y-3.5">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex justify-between gap-3 text-xs mb-1.5">
            <span className="text-ink-slate truncate">{r.label}</span>
            <span className="text-ink-steel whitespace-nowrap">
              <b className="text-ink">{num(r.value)}</b> {unit} · {Math.round((r.value / total) * 100)}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#f1f4f8]">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${(r.value / total) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function SearchRows({ rows }: { rows: SearchReport["topQueries"] }) {
  if (rows.length === 0) return <Empty />;
  return (
    <table className="w-full text-xs table-fixed">
      <thead>
        <tr className="text-ink-steel text-right">
          <th className="font-medium text-left pb-2">
            <span className="sr-only">Name</span>
          </th>
          <th className="font-medium pb-2 w-16">Clicks</th>
          <th className="font-medium pb-2 w-24">Times shown</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} className="border-t border-[#eef1f5] text-right">
            <td className="text-left py-2.5 pr-3 text-ink-slate truncate" title={r.label}>
              {r.label}
            </td>
            <td className="font-bold text-ink">{num(r.clicks)}</td>
            <td className="text-ink-steel">{num(r.impressions)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Status({ state }: { state: State<unknown> }) {
  if (state.status === "loading") {
    return (
      <div className={`${CARD} p-12 flex justify-center`}>
        <Loader2 className="w-6 h-6 animate-spin text-primary" aria-label="Loading" />
      </div>
    );
  }
  if (state.status === "unconfigured") {
    return (
      <div className={`${CARD} p-5 text-sm text-ink-slate`}>
        Google is not connected yet. Add GA_PROPERTY_ID, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and
        GOOGLE_REFRESH_TOKEN to your environment variables.
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <div role="alert" className={`${CARD} p-5 text-sm text-red-600 break-words`}>
        {state.message}
      </div>
    );
  }
  return null;
}

function Visitors({ days, phrase }: { days: number; phrase: string }) {
  const state = useReport<AnalyticsReport>(`/api/analytics?days=${days}`);
  if (state.status !== "ready") return <Status state={state} />;
  const r = state.report;

  return (
    <div className="space-y-4">
      <Summary>
        In the last {phrase}, <b className="text-ink">{num(r.visitors)}</b>{" "}
        {r.visitors === 1 ? "person" : "people"} visited your website and looked at{" "}
        <b className="text-ink">{num(r.pageViews)}</b> {r.pageViews === 1 ? "page" : "pages"}. Data
        comes from Google Analytics.
      </Summary>

      <Stats
        items={[
          { icon: Users, value: num(r.visitors), label: "Visitors", hint: "People who came" },
          { icon: Activity, value: num(r.visits), label: "Visits", hint: "Times the site was opened" },
          { icon: Eye, value: num(r.pageViews), label: "Pages viewed", hint: "Total pages looked at" },
          {
            icon: LogOut,
            value: `${(r.bounceRate * 100).toFixed(1)}%`,
            label: "Left straight away",
            hint: "Left without exploring",
          },
          { icon: Clock, value: duration(r.avgDuration), label: "Time on site", hint: "Average visit" },
        ]}
      />

      <Panel title="Visitors over time" subtitle="People and pages viewed each day.">
        <TrendChart
          dates={r.daily.map((d) => d.date)}
          series={[
            { label: "Visitors", color: BLUE, values: r.daily.map((d) => d.visitors) },
            { label: "Pages viewed", color: ORANGE, values: r.daily.map((d) => d.pageViews) },
          ]}
        />
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <Panel title="How people found you" subtitle="Where your visits came from.">
          <Shares
            unit="visits"
            rows={r.sources.map((s) => ({ ...s, label: SOURCE_NAMES[s.label] ?? s.label }))}
          />
        </Panel>
        <Panel title="What they use" subtitle="The kind of device people visit on.">
          <Shares
            unit="visitors"
            rows={r.devices.map((d) => ({ ...d, label: DEVICE_NAMES[d.label] ?? d.label }))}
          />
        </Panel>
      </div>

      <Panel title="Most visited pages" subtitle="The pages people look at most.">
        {r.topPages.length === 0 ? (
          <Empty />
        ) : (
          <ol>
            {r.topPages.map((p, i) => (
              <li
                key={`${p.path}|${p.title}`}
                className="flex items-center gap-3 py-3 border-t border-[#eef1f5] first:border-0"
              >
                <span className="w-5 text-xs text-ink-mute shrink-0">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink truncate">{p.title}</span>
                  <span className="block text-xs text-ink-steel truncate">{p.path}</span>
                </span>
                <span className="text-right shrink-0">
                  <span className="block text-sm font-bold text-ink">
                    {num(p.views)} {p.views === 1 ? "view" : "views"}
                  </span>
                  <span className="block text-xs text-ink-steel">
                    {num(p.visitors)} {p.visitors === 1 ? "visitor" : "visitors"}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        )}
      </Panel>

      <Panel title="Where visitors are" subtitle="Countries your visitors are in.">
        <Shares unit="visitors" rows={r.countries} />
      </Panel>
    </div>
  );
}

function GoogleSearch({ days, phrase }: { days: number; phrase: string }) {
  const state = useReport<SearchReport>(`/api/search-console?days=${days}`);
  if (state.status !== "ready") return <Status state={state} />;
  const r = state.report;
  const dates = r.daily.map((d) => d.date);

  return (
    <div className="space-y-4">
      <Summary>
        In the last {phrase}, your website appeared in Google results{" "}
        <b className="text-ink">{num(r.impressions)}</b> {r.impressions === 1 ? "time" : "times"} and{" "}
        <b className="text-ink">{num(r.clicks)}</b> of those turned into a visit. Data comes from
        Google Search Console and runs a few days behind.
      </Summary>

      <Stats
        items={[
          { icon: Eye, value: num(r.impressions), label: "Times shown in Google", hint: "Appearances in results" },
          { icon: MousePointerClick, value: num(r.clicks), label: "Clicks to your site", hint: "People who clicked" },
          { icon: Target, value: `${(r.ctr * 100).toFixed(2)}%`, label: "Click rate", hint: "Clicks out of times shown" },
          {
            icon: Search,
            value: r.impressions ? r.position.toFixed(1) : "–",
            label: "Average position",
            hint: "1 is the top result",
          },
        ]}
      />

      {/* Two charts, because the two numbers are on very different scales */}
      <Panel title="Times shown in Google" subtitle="How often you appeared in results each day.">
        <TrendChart
          dates={dates}
          series={[{ label: "Times shown", color: ORANGE, values: r.daily.map((d) => d.impressions) }]}
        />
      </Panel>
      <Panel title="Clicks to your site" subtitle="How many people clicked through each day.">
        <TrendChart
          dates={dates}
          series={[{ label: "Clicks", color: BLUE, values: r.daily.map((d) => d.clicks) }]}
        />
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <Panel title="What people searched" subtitle="Searches that showed your website.">
          <SearchRows rows={r.topQueries} />
        </Panel>
        <Panel title="Pages people land on from Google" subtitle="Which pages show up and get clicked.">
          <SearchRows rows={r.topPages} />
        </Panel>
      </div>
    </div>
  );
}

export default function AnalyticsTab() {
  const [view, setView] = useState<View>("visitors");
  const [days, setDays] = useState(30);
  const phrase = RANGES.find((r) => r.days === days)?.phrase ?? "30 days";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary mb-1">
            Insights
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">Analytics</h1>
          <p className="text-sm text-ink-slate mt-1">How people find and use your website.</p>
        </div>
        <a
          href={
            view === "visitors"
              ? "https://analytics.google.com/"
              : "https://search.google.com/search-console"
          }
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          Open in Google <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Toggle
          label="Report"
          options={VIEWS.map((v) => ({ value: v.id, label: v.label }))}
          value={view}
          onChange={setView}
        />
        <Toggle
          label="Time period"
          options={RANGES.map((r) => ({ value: r.days, label: r.label }))}
          value={days}
          onChange={setDays}
        />
      </div>

      {view === "visitors" ? (
        <Visitors days={days} phrase={phrase} />
      ) : (
        <GoogleSearch days={days} phrase={phrase} />
      )}
    </div>
  );
}
