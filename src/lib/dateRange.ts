export type DatePreset = "all" | "24h" | "week" | "month" | "year" | "custom";

export interface DateRange {
  preset: DatePreset;
  /** YYYY-MM-DD, used when preset is "custom". Either end may be empty. */
  from: string;
  to: string;
}

export const ALL_TIME: DateRange = { preset: "all", from: "", to: "" };

const DAY_MS = 24 * 60 * 60 * 1000;
const PRESET_DAYS = { "24h": 1, week: 7, month: 30, year: 365 } as const;

function toLocalDay(d: Date): string {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

/** `value` is either a plain date (YYYY-MM-DD) or a full timestamp. */
export function matchesDateRange(
  value: string | undefined,
  range: DateRange,
  now: Date = new Date()
): boolean {
  if (range.preset === "all") return true;
  if (range.preset === "custom" && !range.from && !range.to) return true;
  if (!value) return false;

  const dateOnly = value.length === 10;
  const day = dateOnly ? value : toLocalDay(new Date(value));

  if (range.preset === "custom") {
    return (!range.from || day >= range.from) && (!range.to || day <= range.to);
  }

  const cutoff = new Date(now.getTime() - PRESET_DAYS[range.preset] * DAY_MS);
  // A plain date has no time of day, so compare whole days
  if (dateOnly) return day >= toLocalDay(cutoff) && day <= toLocalDay(now);
  return new Date(value) >= cutoff;
}
