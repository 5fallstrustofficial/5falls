"use client";

import React, { useState } from "react";

export interface Series {
  label: string;
  color: string;
  values: number[];
}

const WIDTH = 1000;
const HEIGHT = 200;

const dayLabel = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** Rounds the top of the axis up to a tidy number divisible into four steps. */
function niceMax(value: number) {
  const step = Math.max(1, value / 4);
  const power = 10 ** Math.floor(Math.log10(step));
  const nice = [1, 2, 5, 10].find((n) => n * power >= step) ?? 10;
  return nice * power * 4;
}

/** Daily line chart with one shared axis and a hover readout. */
export default function TrendChart({ dates, series }: { dates: string[]; series: Series[] }) {
  const [active, setActive] = useState<number | null>(null);
  const count = dates.length;
  const max = niceMax(Math.max(0, ...series.flatMap((s) => s.values)));
  const x = (i: number) => (count > 1 ? (i / (count - 1)) * WIDTH : WIDTH / 2);
  const y = (v: number) => HEIGHT - (v / max) * HEIGHT;
  const line = (values: number[]) =>
    values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  const percent = (i: number) => (x(i) / WIDTH) * 100;

  if (count === 0) {
    return <p className="text-xs text-ink-steel py-10 text-center">No data for this period yet.</p>;
  }

  const labelEvery = Math.max(1, Math.ceil(count / 6));

  return (
    <div>
      {series.length > 1 && (
        <div className="flex flex-wrap gap-4 mb-3 text-xs text-ink-slate">
          {series.map((s) => (
            <span key={s.label} className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 rounded-full" style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <div
          className="flex flex-col justify-between h-48 text-[11px] text-ink-mute text-right -my-1.5"
          style={{ height: "calc(12rem + 0.75rem)" }}
          aria-hidden="true"
        >
          {[4, 3, 2, 1, 0].map((n) => (
            <span key={n}>{((max / 4) * n).toLocaleString("en-IN")}</span>
          ))}
        </div>

        <div className="flex-1 min-w-0">
          <div
            className="relative h-48 touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            tabIndex={0}
            role="img"
            aria-label={`${series.map((s) => s.label).join(" and ")} per day. Use arrow keys to read values.`}
            onPointerMove={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              const i = Math.round(((e.clientX - box.left) / box.width) * (count - 1));
              setActive(Math.min(count - 1, Math.max(0, i)));
            }}
            onPointerLeave={() => setActive(null)}
            onBlur={() => setActive(null)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              const move = e.key === "ArrowLeft" ? -1 : 1;
              setActive((i) => Math.min(count - 1, Math.max(0, (i ?? count - 1) + move)));
            }}
          >
            <svg
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full overflow-visible"
              aria-hidden="true"
            >
              {[0, 1, 2, 3, 4].map((n) => (
                <line
                  key={n}
                  x1={0}
                  x2={WIDTH}
                  y1={(HEIGHT / 4) * n}
                  y2={(HEIGHT / 4) * n}
                  stroke="#e8ecf2"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {series.length === 1 && (
                <path
                  d={`${line(series[0].values)} L${x(count - 1)},${HEIGHT} L${x(0)},${HEIGHT} Z`}
                  fill={series[0].color}
                  opacity={0.1}
                />
              )}
              {series.map((s) => (
                <path
                  key={s.label}
                  d={line(s.values)}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>

            {active !== null && (
              <>
                <span
                  className="absolute top-0 bottom-0 w-px bg-[#b6c0ce]"
                  style={{ left: `${percent(active)}%` }}
                />
                {series.map((s) => (
                  <span
                    key={s.label}
                    className="absolute w-2.5 h-2.5 -ml-[5px] -mt-[5px] rounded-full ring-2 ring-white"
                    style={{
                      left: `${percent(active)}%`,
                      top: `${(y(s.values[active]) / HEIGHT) * 100}%`,
                      background: s.color,
                    }}
                  />
                ))}
                <div
                  className="absolute top-0 z-10 pointer-events-none rounded-lg border border-[#dce2ea] bg-white px-3 py-2 text-xs shadow-sm whitespace-nowrap"
                  style={
                    percent(active) > 55
                      ? { right: `calc(${100 - percent(active)}% + 10px)` }
                      : { left: `calc(${percent(active)}% + 10px)` }
                  }
                  aria-live="polite"
                >
                  <div className="font-bold text-ink">{dayLabel(dates[active])}</div>
                  {series.map((s) => (
                    <div key={s.label} className="flex items-center gap-1.5 text-ink-slate">
                      <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                      {s.label}: <b className="text-ink">{s.values[active].toLocaleString("en-IN")}</b>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="relative h-4 mt-2 text-[11px] text-ink-mute" aria-hidden="true">
            {dates.map((date, i) =>
              // Count back from the newest day so that it is always labelled
              (count - 1 - i) % labelEvery === 0 ? (
                <span
                  key={date}
                  className="absolute whitespace-nowrap"
                  style={{
                    left: `${percent(i)}%`,
                    transform: `translateX(-${percent(i)}%)`,
                  }}
                >
                  {dayLabel(date)}
                </span>
              ) : null
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
