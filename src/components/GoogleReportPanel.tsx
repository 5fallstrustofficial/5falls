"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";

const CARD = "bg-white rounded-2xl border border-[#dce2ea] shadow-2xs";

export interface ReportView {
  stats: { label: string; value: string }[];
  lists: { title: string; empty: string; rows: { label: string; value: number }[] }[];
}

type State<T> =
  | { status: "loading" }
  | { status: "unconfigured" }
  | { status: "error"; message: string }
  | { status: "ready"; report: T };

interface Props<T> {
  title: string;
  endpoint: string;
  linkLabel: string;
  linkHref: string;
  setupHint: string;
  toView: (report: T) => ReportView;
}

/** Dashboard section for a Google report: stat cards followed by ranked lists. */
export default function GoogleReportPanel<T>({
  title,
  endpoint,
  linkLabel,
  linkHref,
  setupHint,
  toView,
}: Props<T>) {
  const [state, setState] = useState<State<T>>({ status: "loading" });

  useEffect(() => {
    let active = true;
    setState({ status: "loading" });
    fetch(endpoint)
      .then(async (res) => {
        const data = (await res.json()) as {
          configured?: boolean;
          report?: T;
          error?: string;
        };
        if (!active) return;
        if (data.report) setState({ status: "ready", report: data.report });
        else if (data.configured === false) setState({ status: "unconfigured" });
        else setState({ status: "error", message: data.error || "Could not load this report." });
      })
      .catch(() => {
        if (active) setState({ status: "error", message: "Could not load this report." });
      });
    return () => {
      active = false;
    };
  }, [endpoint]);

  const view = state.status === "ready" ? toView(state.report) : null;

  return (
    <section>
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="text-sm font-bold text-ink-slate">{title}</h2>
        <a
          href={linkHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          {linkLabel} <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {state.status === "loading" && (
        <div className={`${CARD} p-8 flex justify-center`}>
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
        </div>
      )}

      {state.status === "unconfigured" && (
        <div className={`${CARD} p-5 text-xs text-ink-slate break-words`}>{setupHint}</div>
      )}

      {state.status === "error" && (
        <div role="alert" className={`${CARD} p-5 text-xs text-red-600 break-words`}>
          {state.message}
        </div>
      )}

      {view && (
        <div className="space-y-3">
          <div
            className={`grid gap-3 ${
              view.stats.length === 4 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-3"
            }`}
          >
            {view.stats.map((s) => (
              <div key={s.label} className={`${CARD} p-4`}>
                <div className="text-xs font-semibold text-ink-steel">{s.label}</div>
                <div className="text-2xl font-bold text-ink mt-1">{s.value}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {view.lists.map((list) => {
              const max = Math.max(1, ...list.rows.map((r) => r.value));
              return (
                <div key={list.title} className={`${CARD} p-5`}>
                  <h3 className="text-sm font-bold text-ink mb-3">{list.title}</h3>
                  {list.rows.length === 0 ? (
                    <p className="text-xs text-ink-steel">{list.empty}</p>
                  ) : (
                    <ul className="space-y-3">
                      {list.rows.map((row) => (
                        <li key={row.label}>
                          <div className="flex justify-between gap-2 text-xs mb-1">
                            <span className="text-ink-slate truncate">{row.label}</span>
                            <span className="font-bold text-ink">
                              {row.value.toLocaleString("en-IN")}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-[#f1f4f8]">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${(row.value / max) * 100}%` }}
                            />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
