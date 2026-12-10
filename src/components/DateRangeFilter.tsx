"use client";

import React from "react";
import type { DatePreset, DateRange } from "@/lib/dateRange";

const FIELD_CLASS =
  "h-10 rounded-xl border border-[#dce2ea] bg-white px-3 text-xs font-semibold text-ink focus:outline-none focus:border-primary";

export default function DateRangeFilter({
  value,
  onChange,
}: {
  value: DateRange;
  onChange: (next: DateRange) => void;
}) {
  return (
    <>
      <select
        value={value.preset}
        onChange={(e) => onChange({ ...value, preset: e.target.value as DatePreset })}
        aria-label="Filter by date"
        className={FIELD_CLASS}
      >
        <option value="all">All Time</option>
        <option value="24h">Last 24 Hours</option>
        <option value="week">Last Week</option>
        <option value="month">Last Month</option>
        <option value="year">Last Year</option>
        <option value="custom">Custom Range</option>
      </select>

      {value.preset === "custom" && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={value.from}
            max={value.to || undefined}
            onChange={(e) => onChange({ ...value, from: e.target.value })}
            aria-label="From date"
            className={FIELD_CLASS}
          />
          <span className="text-xs text-ink-steel">to</span>
          <input
            type="date"
            value={value.to}
            min={value.from || undefined}
            onChange={(e) => onChange({ ...value, to: e.target.value })}
            aria-label="To date"
            className={FIELD_CLASS}
          />
        </div>
      )}
    </>
  );
}
