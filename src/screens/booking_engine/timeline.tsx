// Booking Engine timeline: the date header and the bottom scroll bar (minimap), shared by the Gantt and both Grid calendars.
//
//   - The timeline is 26 weeks. The calendar shows part of it; the part in view is what the date header, the period next to the
//     arrows and the "Custom (N days)" label follow.
//   - What the header shows depends on how much time is in view (pixels per day):
//       36px or more  "day"     weekday + day ("Mo 31")
//       18px to 36px  "dayNum"  day of the month ("31")
//       under 18px    "week"    first day of each week ("31", "07", "14"): no W number; the month and year are in the row above
//   - The month label stays at the left edge of what is in view while that month is partly showing.
//   - The thumb of the bottom bar is the part in view. Drag it to scroll. Drag an end to resize it: the end you drag follows the
//     mouse, the opposite end stays where it is (narrower thumb = less time in view = wider columns).

import { useState, useRef, useCallback, useEffect, useLayoutEffect } from "react";
import { HEADER_H } from "./table_fields";

export const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const DOW = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
export const p2 = (n: number) => String(n).padStart(2, "0");
export const dmy = (d: Date) => `${p2(d.getUTCDate())}-${p2(d.getUTCMonth() + 1)}-${d.getUTCFullYear()}`;
export const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

/** 26 weeks of days: the length of the Gantt timeline */
export const TIMELINE_DAYS = 182;

/** Monday of ISO week `week` of `year` */
export function isoWeekMonday(year: number, week: number): Date {
  const j4 = new Date(Date.UTC(year, 0, 4));
  return new Date(j4.getTime() - ((j4.getUTCDay() || 7) - 1) * 86400000 + (week - 1) * 7 * 86400000);
}

/** Grid weeks are labelled by ISO week under a month ("Jan 2026" > "W1"): the Monday that week starts on, or null when the label has another shape */
export function weekLabelMonday(monthLabel: string, week: string): Date | null {
  const year = Number(monthLabel.split(" ")[1]);
  const m = /^W(\d+)$/.exec(week);
  return year && m ? isoWeekMonday(year, Number(m[1])) : null;
}

export type MonthSpan = { label: string; short: string; n: number };

/** Consecutive columns grouped by month: `dateOf(i)` is the date that decides the month of column i */
export function groupMonths(count: number, dateOf: (i: number) => Date): MonthSpan[] {
  const out: MonthSpan[] = [];
  for (let i = 0; i < count; i++) {
    const d = dateOf(i);
    const label = `${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
    if (out.length && out[out.length - 1].label === label) out[out.length - 1].n++;
    else out.push({ label, short: MON[d.getUTCMonth()], n: 1 });
  }
  return out;
}

export type HeaderMode = "day" | "dayNum" | "week" | "month";

/** Month and label rows for the Gantt header in the given mode, from the first day of the timeline */
export function ganttHeaderModel(start: Date, mode: HeaderMode): { months: MonthSpan[]; labels: string[] } {
  if (mode === "month") {
    // one column per month (a week belongs to the month of its Thursday); the row above holds the years
    const weekMonths = groupMonths(TIMELINE_DAYS / 7, w => addDays(start, w * 7 + 3));
    const years: MonthSpan[] = [];
    weekMonths.forEach(m => {
      const y = m.label.split(" ")[1];
      if (years.length && years[years.length - 1].label === y) years[years.length - 1].n++;
      else years.push({ label: y, short: y, n: 1 });
    });
    return { months: years, labels: weekMonths.map(m => m.short) };
  }
  if (mode === "week") {
    const weeks = TIMELINE_DAYS / 7;
    return {
      months: groupMonths(weeks, w => addDays(start, w * 7 + 3)),   // a week belongs to the month of its Thursday
      labels: Array.from({ length: weeks }, (_, w) => p2(addDays(start, w * 7).getUTCDate())),
    };
  }
  return {
    months: groupMonths(TIMELINE_DAYS, i => addDays(start, i)),
    labels: Array.from({ length: TIMELINE_DAYS }, (_, i) => {
      const d = addDays(start, i);
      return mode === "day" ? `${DOW[i % 7]} ${d.getUTCDate()}` : p2(d.getUTCDate());
    }),
  };
}

const lbl: React.CSSProperties = { boxSizing: "border-box", display: "flex", alignItems: "center", whiteSpace: "nowrap", fontFamily: "var(--font-family)" };
const MONTH_H = 22;

/**
 * Two rows: month (with the year) and one label per column. `colW` is the width of a label column; a month is `n` columns wide.
 * The header sits in a box that scrolls with the calendar (overflow hidden, scrollLeft synced), so the month label can stick to its left edge.
 */
export function TimelineHeader({ months, labels, colW }: { months: MonthSpan[]; labels: string[]; colW: number }) {
  const totalW = colW * labels.length;
  return (
    <div style={{ background: "white", width: totalW, minWidth: totalW, height: "100%", minHeight: HEADER_H, display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", height: MONTH_H, flexShrink: 0, borderBottom: "1px solid var(--palette-neutral-0)" }}>
        {months.map(m => {
          const w = m.n * colW;
          const text = w >= 110 ? m.label : w >= 34 ? m.short : "";   // full "Sep 2026", then "Sep", then nothing
          // overflow: clip (not hidden) keeps the cell from becoming a scroll container, which would stop the label sticking
          return (
            <div key={m.label} style={{ ...lbl, width: w, flexShrink: 0, padding: "0 8px", borderRight: "2px solid var(--palette-neutral-0)", overflow: "clip" }}>
              <span style={{ position: "sticky", left: 8, fontSize: 12, fontWeight: 700, color: "var(--palette-blue-0)", lineHeight: "115%" }}>{text}</span>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", flex: 1, minHeight: 22 }}>
        {labels.map((t, i) => (
          <div key={i} style={{ ...lbl, width: colW, flexShrink: 0, justifyContent: "center", borderRight: "1px solid var(--palette-neutral-0)", overflow: "clip", fontSize: 12, fontWeight: 400, color: "var(--palette-blue-2)", lineHeight: "115%" }}>
            {t}
          </div>
        ))}
      </div>
    </div>
  );
}

export type TimelineThumb = { l: number; w: number; d0: number; d1: number };

/**
 * Zoom, scroll position and the part of the timeline in view, for the calendar whose horizontal scroller is `scrollRef`.
 *  offset  px of that scroller taken by the left table (0 when the table is outside the scroller)
 *  nCols   columns in the timeline; perCol days per column (1 Gantt, 7 Grid)
 *  k       column px per zoom unit (Gantt 1: px per day; Grid 2: px per week)
 */
export function useTimeline({ scrollRef, offset, nCols, perCol, k, start, watch, unit }: {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  offset: number;
  nCols: number;
  perCol: number;
  k: number;
  start: Date;
  /** Anything that swaps the scroll element (calendar type, panel) */
  watch?: unknown;
  /** "month": one column per month (perCol is then the average days of a month) */
  unit?: "day" | "week" | "month";
}) {
  const [zoom, setZoom] = useState(48);
  const [avail, setAvail] = useState(1000);
  const [thumb, setThumb] = useState<TimelineThumb>({ l: 0, w: 100, d0: 0, d1: nCols * perCol - 1 });
  const geom = useRef({ unit: 48, avail: 1000, totalW: 1000, nDays: nCols * perCol });   // read by the scroll handler
  const pendingScroll = useRef<number | null>(null);                                        // scroll position to apply once a zoom change has rendered

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => setAvail(Math.max(1, el.clientWidth - offset));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [scrollRef, offset, watch]);

  const zMin = perCol === 1 ? 4 : 24;     // the narrowest column; below this the whole timeline fits anyway
  const zMax = 96;
  const colW = Math.max(zoom * k, avail / nCols);
  const totalW = colW * nCols;
  const ppd = colW / perCol;               // px per day
  const mode: HeaderMode = unit === "month" ? "month" : perCol === 1 ? (ppd >= 36 ? "day" : ppd >= 18 ? "dayNum" : "week") : "week";
  const hUnit = mode === "month" ? colW : mode === "week" ? ppd * 7 : ppd;   // px per header column
  geom.current = { unit: ppd, avail, totalW, nDays: nCols * perCol };

  const updateThumb = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { unit, avail: vis, totalW: tw, nDays } = geom.current;
    const w = Math.min(100, (vis / Math.max(1, tw)) * 100);
    const l = Math.max(0, Math.min(100 - w, (el.scrollLeft / Math.max(1, tw)) * 100));
    // days in view (a day counts when half or more of it shows)
    const d0 = Math.max(0, Math.round(el.scrollLeft / unit));
    const d1 = Math.min(nDays - 1, Math.max(d0, Math.round((el.scrollLeft + vis) / unit) - 1));
    setThumb(p => (Math.abs(p.l - l) < 0.05 && Math.abs(p.w - w) < 0.05 && p.d0 === d0 && p.d1 === d1 ? p : { l, w, d0, d1 }));
  }, [scrollRef]);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && pendingScroll.current != null) { el.scrollLeft = pendingScroll.current; pendingScroll.current = null; }
  }, [zoom, scrollRef]);
  // A new scale (days, weeks, months) starts at the default zoom, from the start of the timeline
  const scaleKey = `${nCols}:${perCol}:${k}`;
  const lastScale = useRef(scaleKey);
  useLayoutEffect(() => {
    if (lastScale.current === scaleKey) return;
    lastScale.current = scaleKey;
    setZoom(48);
    if (scrollRef.current) scrollRef.current.scrollLeft = 0;
  }, [scaleKey, scrollRef]);
  useEffect(() => { updateThumb(); });   // after every render: content width, rows or zoom may have changed

  // Drag the thumb: scroll
  const thumbDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    const track = (e.currentTarget as HTMLElement).closest<HTMLElement>("[data-minimap-track]");
    if (!track) return;
    const trackW = track.getBoundingClientRect().width, x0 = e.clientX, l0 = thumb.l, w = thumb.w;
    const move = (m: MouseEvent) => {
      const l = Math.max(0, Math.min(100 - w, l0 + ((m.clientX - x0) / trackW) * 100));
      const el = scrollRef.current;
      if (el) el.scrollLeft = (l / 100) * geom.current.totalW;
    };
    const up = () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
  };

  // Drag an end of the thumb: that end follows the mouse, the other stays put. Narrowest thumb = widest column (96 per zoom unit), widest = the whole timeline.
  const handleDrag = (dir: -1 | 1) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const track = (e.currentTarget as HTMLElement).closest<HTMLElement>("[data-minimap-track]");
    if (!track) return;
    const trackW = track.getBoundingClientRect().width, x0 = e.clientX, l0 = thumb.l, r0 = thumb.l + thumb.w;
    const vis = avail;
    const wMin = (vis / (zMax * k * nCols)) * 100;
    const wMax = Math.min(100, (vis / (zMin * k * nCols)) * 100);
    const move = (m: MouseEvent) => {
      const dx = ((m.clientX - x0) / trackW) * 100;
      let left = l0, right = r0;
      if (dir < 0) left = Math.max(0, r0 - wMax, Math.min(r0 - wMin, l0 + dx));
      else right = Math.min(100, l0 + wMax, Math.max(l0 + wMin, r0 + dx));
      const w2 = right - left;                       // % of the timeline in view
      const totalW2 = vis / (w2 / 100);              // timeline width that makes exactly that much fit
      pendingScroll.current = (left / 100) * totalW2;
      setZoom(Math.round((totalW2 / nCols / k) * 100) / 100);
    };
    const up = () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
  };

  // Previous / next: move the period by what is in view
  const pageBy = (dir: -1 | 1) => scrollRef.current?.scrollBy({ left: dir * avail, behavior: "smooth" });

  return {
    colW, ppd, mode, hUnit, thumb, updateThumb, thumbDrag, handleDrag, pageBy,
    range: `${dmy(addDays(start, thumb.d0))} - ${dmy(addDays(start, thumb.d1))}`,
    custom: `Custom (${thumb.d1 - thumb.d0 + 1} days)`,
  };
}
