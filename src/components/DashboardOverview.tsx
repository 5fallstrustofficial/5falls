"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Megaphone,
  Calendar,
  Image as ImageIcon,
  UserCheck,
  HandHeart,
  Users,
  Shield,
  CreditCard,
  Clock,
  Loader2,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { formatInr, type CrowdfundingCampaign } from "@/data/crowdfundingData";
import type { GalleryItem } from "@/data/galleryData";
import type { UpdatePost } from "@/data/siteData";
import type { PersonRecord } from "@/types/portal";
import { matchesDateRange } from "@/lib/dateRange";
import AnalyticsPanel from "@/components/AnalyticsPanel";
import SearchConsolePanel from "@/components/SearchConsolePanel";

interface AnnouncementSummary {
  id: number;
  created_at: string;
  comments: unknown[];
}

// `null` means that list could not be loaded, which is different from empty
interface OverviewData {
  people: PersonRecord[] | null;
  announcements: AnnouncementSummary[] | null;
  updates: UpdatePost[] | null;
  gallery: GalleryItem[] | null;
  team: unknown[] | null;
  campaigns: CrowdfundingCampaign[] | null;
}

type Period = 7 | 30 | 90;
const DAY_MS = 24 * 60 * 60 * 1000;
const CARD = "bg-white rounded-2xl border border-[#dce2ea] shadow-2xs";

async function loadList<T>(url: string, key: string): Promise<T[] | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;
    return Array.isArray(data[key]) ? (data[key] as T[]) : null;
  } catch {
    return null;
  }
}

/** Splits the last `days` days into bars: one per day, or one per week for 90 days. */
function bucketSignups(people: PersonRecord[], days: Period) {
  const size = days === 90 ? 7 : 1;
  const count = Math.ceil(days / size);
  const end = new Date();
  end.setHours(24, 0, 0, 0); // midnight tonight

  const buckets = Array.from({ length: count }, (_, i) => {
    const from = new Date(end.getTime() - (count - i) * size * DAY_MS);
    const label = from.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    return { from: from.getTime(), label: size === 7 ? `Week of ${label}` : label, short: label, value: 0 };
  });

  for (const p of people) {
    const t = new Date(p.created_at).getTime();
    const i = Math.floor((t - buckets[0].from) / (size * DAY_MS));
    if (i >= 0 && i < count) buckets[i].value += 1;
  }
  return buckets;
}

function greeting(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-sm font-bold text-ink-slate mb-3">{children}</h2>;
}

function AttentionCard({
  href,
  icon: Icon,
  value,
  label,
  hint,
}: {
  href: string;
  icon: LucideIcon;
  value: number | null;
  label: string;
  hint: string;
}) {
  const urgent = Boolean(value);
  return (
    <Link
      href={href}
      className={`${CARD} p-4 flex items-center gap-3 hover:border-primary/40 transition-colors ${
        urgent ? "!border-amber-300" : ""
      }`}
    >
      <span className="w-10 h-10 rounded-xl bg-[#f1f4f8] text-ink-slate flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-2xl font-bold text-ink leading-tight">{value ?? "—"}</span>
        <span className="block text-xs font-semibold text-ink-slate">{label}</span>
        <span className="block text-[11px] text-ink-steel">
          {value === null ? "Could not load" : urgent ? hint : "All caught up"}
        </span>
      </span>
    </Link>
  );
}

export default function DashboardOverview({ name }: { name: string }) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [period, setPeriod] = useState<Period>(30);
  const [hovered, setHovered] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      loadList<PersonRecord>("/api/people", "people"),
      loadList<AnnouncementSummary>("/api/announcements", "announcements"),
      loadList<UpdatePost>("/api/updates", "updates"),
      loadList<GalleryItem>("/api/gallery", "items"),
      loadList<unknown>("/api/team", "members"),
      loadList<CrowdfundingCampaign>("/api/crowdfunding", "campaigns"),
    ]).then(([people, announcements, updates, gallery, team, campaigns]) => {
      if (active) setData({ people, announcements, updates, gallery, team, campaigns });
    });
    return () => {
      active = false;
    };
  }, []);

  const buckets = useMemo(
    () => bucketSignups(data?.people ?? [], period),
    [data, period]
  );

  if (!data) {
    return (
      <div className={`${CARD} p-12 flex flex-col items-center gap-3 text-ink-steel`}>
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <span className="text-sm font-medium">Loading dashboard...</span>
      </div>
    );
  }

  const { people, announcements, updates, gallery, team, campaigns } = data;
  const now = new Date();
  const range = {
    preset: "custom" as const,
    from: new Date(now.getTime() - (period - 1) * DAY_MS).toLocaleDateString("en-CA"),
    to: "",
  };
  const inPeriod = <T,>(list: T[] | null, getDate: (item: T) => string | undefined) =>
    list ? list.filter((item) => matchesDateRange(getDate(item), range)).length : null;

  const toVerify = people?.filter((p) => !p.payment_completed && p.payment_reference).length ?? null;
  const unverified = people?.filter((p) => !p.is_verified).length ?? null;
  const activeCampaigns = campaigns?.filter((c) => c.status === "active") ?? [];
  const raised = activeCampaigns.reduce((sum, c) => sum + c.raisedAmount, 0);
  const target = activeCampaigns.reduce((sum, c) => sum + c.targetAmount, 0);
  const raisedPct = target > 0 ? Math.min(100, Math.round((raised / target) * 100)) : 0;

  const roleCounts = [
    { label: "Members (paid)", value: people?.filter((p) => p.role === "member").length ?? 0 },
    { label: "Volunteers", value: people?.filter((p) => p.role === "volunteer").length ?? 0 },
    { label: "Admins", value: people?.filter((p) => p.role === "admin").length ?? 0 },
  ];

  const districtMap = new Map<string, number>();
  for (const p of people ?? []) {
    const d = p.district?.trim();
    if (d) districtMap.set(d, (districtMap.get(d) ?? 0) + 1);
  }
  const topDistricts = Array.from(districtMap, ([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const totalPeople = people?.length ?? 0;
  const maxBar = Math.max(1, ...buckets.map((b) => b.value));
  const periodSignups = buckets.reduce((sum, b) => sum + b.value, 0);
  const shown = hovered !== null ? buckets[hovered] : null;

  const stats = [
    { label: "New registrations", value: inPeriod(people, (p) => p.created_at) },
    { label: "Announcements posted", value: inPeriod(announcements, (a) => a.created_at) },
    { label: "Field updates", value: inPeriod(updates, (u) => u.date) },
    { label: "Gallery uploads", value: inPeriod(gallery, (g) => g.createdAt) },
  ];

  const sections: { href: string; icon: LucideIcon; label: string; detail: string }[] = [
    { href: "/dashboard/announcements", icon: Megaphone, label: "Announcements", detail: `${announcements?.length ?? "—"} posted` },
    { href: "/dashboard/updates", icon: Calendar, label: "Updates", detail: `${updates?.length ?? "—"} published` },
    { href: "/dashboard/gallery", icon: ImageIcon, label: "Gallery", detail: `${gallery?.length ?? "—"} items` },
    { href: "/dashboard/team", icon: UserCheck, label: "Team", detail: `${team?.length ?? "—"} people` },
    { href: "/dashboard/crowdfunding", icon: HandHeart, label: "Crowdfunding", detail: `${campaigns?.length ?? "—"} campaign${campaigns?.length === 1 ? "" : "s"}` },
    { href: "/dashboard/people", icon: Users, label: "People", detail: `${people?.length ?? "—"} registered` },
    { href: "/dashboard/access-control", icon: Shield, label: "Access control", detail: "Roles & permissions" },
  ];

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div className={`${CARD} p-6 flex items-center gap-4`}>
        <span className="w-14 h-14 rounded-full bg-primary text-white text-xl font-bold flex items-center justify-center shrink-0">
          {name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="text-xs text-ink-steel">
            {now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink break-words">
            {greeting(now.getHours())}, {name}
          </h1>
        </div>
      </div>

      <section>
        <SectionTitle>Needs your attention</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <AttentionCard href="/dashboard/people" icon={CreditCard} value={toVerify} label="Payments to verify" hint="Check against bank records" />
          <AttentionCard href="/dashboard/people" icon={Clock} value={unverified} label="Unverified accounts" hint="Waiting for verification" />
          <AttentionCard
            href="/dashboard/announcements"
            icon={Megaphone}
            value={
              announcements
                ? announcements.filter((a) => a.comments.length > 0).length
                : null
            }
            label="Announcements with comments"
            hint="Read the discussion"
          />
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="text-sm font-bold text-ink-slate">Activity, last {period} days</h2>
          <div className="inline-flex rounded-full bg-[#f1f4f8] p-1" role="group" aria-label="Time period">
            {([7, 30, 90] as Period[]).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={period === p}
                onClick={() => {
                  setPeriod(p);
                  setHovered(null);
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  period === p ? "bg-white text-ink shadow-2xs" : "text-ink-steel hover:text-ink"
                }`}
              >
                {p}d
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map((s) => (
            <div key={s.label} className={`${CARD} p-4`}>
              <div className="text-xs font-semibold text-ink-steel">{s.label}</div>
              <div className="text-2xl font-bold text-ink mt-1">{s.value ?? "—"}</div>
            </div>
          ))}
        </div>

        {people && (
          <div className={`${CARD} p-5 mt-3`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <h3 className="text-sm font-bold text-ink">Registrations</h3>
              <p className="text-xs text-ink-steel" aria-live="polite">
                {shown
                  ? `${shown.label}: ${shown.value}`
                  : `${periodSignups} in total${period === 90 ? ", by week" : ", by day"}`}
              </p>
            </div>
            <div className="flex gap-2">
              <div className="flex flex-col justify-between h-32 text-[11px] text-ink-mute text-right" aria-hidden="true">
                <span>{maxBar}</span>
                <span>0</span>
              </div>
              <div className="flex-1 min-w-0">
                <div
                  className="flex items-end gap-0.5 h-32 border-b border-[#dce2ea]"
                  onMouseLeave={() => setHovered(null)}
                >
                  {buckets.map((b, i) => (
                    <button
                      key={b.from}
                      type="button"
                      onMouseEnter={() => setHovered(i)}
                      onFocus={() => setHovered(i)}
                      onBlur={() => setHovered(null)}
                      aria-label={`${b.label}: ${b.value} registrations`}
                      title={`${b.label}: ${b.value}`}
                      className="flex-1 h-full flex items-end justify-center rounded-t hover:bg-[#f1f4f8]"
                    >
                      <span
                        className="block w-full max-w-6 rounded-t bg-primary"
                        style={{ height: `${(b.value / maxBar) * 100}%` }}
                      />
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-[11px] text-ink-mute mt-1.5" aria-hidden="true">
                  <span>{buckets[0].short}</span>
                  <span>{buckets[Math.floor(buckets.length / 2)].short}</span>
                  <span>{buckets[buckets.length - 1].short}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      <AnalyticsPanel days={period} />

      <SearchConsolePanel days={period} />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { title: "People by role", rows: roleCounts },
          { title: "Top districts", rows: topDistricts },
        ].map((panel) => (
          <div key={panel.title} className={`${CARD} p-5`}>
            <h3 className="text-sm font-bold text-ink mb-3">{panel.title}</h3>
            {!people || panel.rows.length === 0 ? (
              <p className="text-xs text-ink-steel">{people ? "No data yet." : "Could not load."}</p>
            ) : (
              <ul className="space-y-3">
                {panel.rows.map((row) => (
                  <li key={row.label}>
                    <div className="flex justify-between gap-2 text-xs mb-1">
                      <span className="text-ink-slate truncate">{row.label}</span>
                      <span className="font-bold text-ink">{row.value}</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#f1f4f8]">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${totalPeople ? (row.value / totalPeople) * 100 : 0}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}

        <div className={`${CARD} p-5`}>
          <h3 className="text-sm font-bold text-ink mb-3">Active fundraising</h3>
          {!campaigns || activeCampaigns.length === 0 ? (
            <p className="text-xs text-ink-steel">{campaigns ? "No active campaigns." : "Could not load."}</p>
          ) : (
            <>
              <div className="text-2xl font-bold text-ink">{formatInr(raised)}</div>
              <p className="text-xs text-ink-steel mb-3">
                raised of {formatInr(target)} across {activeCampaigns.length} campaign
                {activeCampaigns.length === 1 ? "" : "s"}
              </p>
              <div className="h-2 rounded-full bg-[#f1f4f8]">
                <div className="h-full rounded-full bg-primary" style={{ width: `${raisedPct}%` }} />
              </div>
              <p className="text-xs font-semibold text-ink-slate mt-1.5">{raisedPct}% of target</p>
            </>
          )}
        </div>
      </section>

      <section>
        <SectionTitle>Your workspace</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {sections.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className={`${CARD} group p-4 flex items-center gap-3 hover:border-primary/40 transition-colors`}
            >
              <s.icon className="w-5 h-5 text-primary shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-ink">{s.label}</span>
                <span className="block text-[11px] text-ink-steel truncate">{s.detail}</span>
              </span>
              <ArrowRight className="w-4 h-4 text-ink-mute group-hover:text-primary shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
