// Booking Engine hours model: one number per week for every row, edited from the calendar cells (Weekly / Monthly scale).
//
//   role row       requested hours per week (the role's availability rules)
//   booking row    hours booked per week (one person on the role)
//   engagement row sum of its roles (read-only)
//
// Everything else is derived from those numbers, so an edit shows everywhere at once:
//   Delta (role)       booked − requested over the whole timeline: negative while hours are still missing, positive when more is booked than requested, 0h when they match
//   misalignment       the weeks where the hours booked on a role differ from what it requests (roles with someone booked)
//   Gantt pills        a pill per run of weeks with the same hours
// Rows that carry no hours of their own start aligned: the role requests what its bookings add up to; hours come from the sample pills (capped at 40 a week).

import type { BookingMisalignment, EngagementEntry, GanttPill, RoleEntry } from "./booking_engine";
import { MON, addDays } from "./timeline";

export const MODEL_WEEKS = 26;
const WEEK_CAP = 40;

/** Edited hours per row: the whole week array of the row (role: `r:<roleId>`, booking: `b:<roleId>:<index>`) */
export type HoursEdits = Record<string, number[]>;
export const roleHoursKey = (roleId: string) => `r:${roleId}`;
export const bookingHoursKey = (roleId: string, bookingIndex: number) => `b:${roleId}:${bookingIndex}`;

export const sumHours = (a: number[]) => a.reduce((n, x) => n + (x || 0), 0);
const zeros = (n: number) => Array<number>(n).fill(0);
const addArrays = (a: number[], b: number[]) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] ?? 0) + (b[i] ?? 0));

/** "+40h", "-80h", "0h" */
export const fmtDelta = (n: number) => (n === 0 ? "0h" : `${n > 0 ? "+" : "-"}${Math.abs(n)}h`);

/** Hours per week of a row that only has Gantt pills: the pill's hours (40 at most) in every week it touches */
export function weeklyFromPills(pills: GanttPill[] | undefined, weeks = MODEL_WEEKS): number[] {
  const out = zeros(weeks);
  pills?.forEach(p => {
    const n = parseFloat((p.hours ?? "").replace(/[^\d.]/g, ""));
    if (!(n > 0)) return;
    const w0 = Math.floor(p.startCol / 7), w1 = Math.floor((p.startCol + p.spanCols - 1) / 7);
    for (let w = w0; w <= w1 && w < weeks; w++) out[w] = Math.max(out[w], Math.min(Math.round(n), WEEK_CAP));
  });
  return out;
}

export type RoleModel = {
  /** Hours the role requests, per week */
  requested: number[];
  /** Hours of each booking, per week */
  bookings: number[][];
  /** Sum of the bookings, per week */
  booked: number[];
  /** Weeks where booked ≠ requested (only for a role that has someone booked) */
  misWeeks: number[];
};

const hashOf = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h; };
/** A role that carries no hours still has availability rules, just further in time than the first screen: a run of 3 to 8 weeks starting between week 6 and 15 (the same role always gets the same run) */
function seededRequested(role: RoleEntry, len: number): number[] {
  const h = hashOf(role.id);
  const start = 6 + (h % 10), span = 3 + ((h >> 4) % 6), hours = [20, 24, 32, 40][(h >> 8) % 4];
  return Array.from({ length: len }, (_, w) => (w >= start && w < start + span ? hours : 0));
}
/** Only a confirmed or booked role has someone booked: any other role has nothing booked, so its Delta is its requested hours as a negative number */
const hasBooked = (role: RoleEntry) => role.state === "confirmed" || role.state === "booked";

export function roleModel(role: RoleEntry, edits: HoursEdits): RoleModel {
  const baseBookings = role.bookings.map(b => b.weekHours ?? weeklyFromPills(b.ganttPills));
  const len = Math.max(MODEL_WEEKS, role.weekHours?.length ?? 0, ...baseBookings.map(b => b.length));
  const pad = (a: number[]) => Array.from({ length: len }, (_, i) => a[i] ?? 0);
  const fromData = role.weekHours ?? (role.bookings.length ? baseBookings.reduce(addArrays, zeros(len)) : weeklyFromPills(role.ganttPills, len));
  const baseRequested = fromData.some(h => h > 0) ? fromData : seededRequested(role, len);
  const requested = pad(edits[roleHoursKey(role.id)] ?? baseRequested);
  const bookings = baseBookings.map((b, i) => pad(edits[bookingHoursKey(role.id, i)] ?? b));
  const booked = hasBooked(role) ? bookings.reduce(addArrays, zeros(len)) : zeros(len);
  const misWeeks = hasBooked(role) && role.bookings.length ? Array.from({ length: len }, (_, w) => w).filter(w => requested[w] !== booked[w]) : [];
  return { requested, bookings, booked, misWeeks };
}

/** Pills for a row from its week hours: one pill per run of weeks with the same hours */
export function pillsFromWeeks(hours: number[], make: (h: number) => Pick<GanttPill, "category" | "label" | "hours">): GanttPill[] {
  const out: GanttPill[] = [];
  let w = 0;
  while (w < hours.length) {
    if (!(hours[w] > 0)) { w++; continue; }
    const h = hours[w];
    let e = w;
    while (e + 1 < hours.length && hours[e + 1] === h) e++;
    out.push({ ...make(h), startCol: w * 7, spanCols: (e - w + 1) * 7 });
    w = e + 1;
  }
  return out;
}

const fmtLong = (d: Date) => `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`;

/** The Misalignments panel of a role: everything requested against everything booked, and the first / last week with hours (Monday of the first, Friday of the last) */
function misalignmentOf(role: RoleEntry, m: RoleModel, start: Date): BookingMisalignment | undefined {
  if (!m.misWeeks.length) return undefined;
  const span = (h: number[]) => {
    const w = h.map((x, i) => (x > 0 ? i : -1)).filter(i => i >= 0);
    return w.length ? { start: fmtLong(addDays(start, 7 * w[0])), end: fmtLong(addDays(start, 7 * w[w.length - 1] + 4)) } : { start: "-", end: "-" };
  };
  const want = span(m.requested), have = span(m.booked);
  return {
    roleName: role.name,
    wmName: role.bookings.map(b => b.name).join(", "),
    ranges: [{
      id: "1", weekStart: m.misWeeks[0],
      dateRange: `${want.start} - ${want.end}`,
      subtitle: "Duration, start date, end date",
      items: [
        { fieldName: "Duration",   expected: `${sumHours(m.requested)}h`, current: `${sumHours(m.booked)}h` },
        { fieldName: "Start date", expected: want.start,                 current: have.start },
        { fieldName: "End date",   expected: want.end,                   current: have.end },
      ],
    }],
  };
}

/**
 * The engagements as the calendar and the table should see them:
 *   always   the Requested hours / Booked hours / Delta field values (table properties), from the hours model
 *   `live`   also the week hours, Gantt pills and misalignment of every row, so an edit shows everywhere
 */
export function applyHours(engagements: EngagementEntry[], edits: HoursEdits, opts: { live: boolean; start: Date }): EngagementEntry[] {
  const { live, start } = opts;
  return engagements.map(eng => {
    const models = eng.roles.map(r => roleModel(r, edits));
    const roles: RoleEntry[] = eng.roles.map((role, ri) => {
      const m = models[ri];
      const req = sumHours(m.requested), bk = sumHours(m.booked);
      const fields = { ...role.fields, requestedHours: `${req}h`, bookedHours: `${bk}h`, delta: fmtDelta(bk - req) };
      const mis = m.misWeeks.length > 0;
      const bookings = role.bookings.map((b, bi) => {
        const h = m.bookings[bi];
        const t = sumHours(h);
        const own = { ...b, fields: { ...b.fields, bookedHours: `${t}h` } };
        return live ? {
          ...own, hours: `${t}h booked`, weekHours: h, misaligned: mis, misalignedWeeks: m.misWeeks,
          ganttPills: pillsFromWeeks(h, v => ({ category: b.ganttPills?.[0]?.category ?? "booking-blue", label: b.name, hours: `${v}h` })),
        } : own;
      });
      return live ? {
        ...role, fields, bookings, weekHours: m.requested, misaligned: mis, misalignment: misalignmentOf(role, m, start),
        ganttPills: pillsFromWeeks(m.requested, v => ({ category: "role-partial", label: role.name, hours: `Requested ${v}h` })),
      } : { ...role, fields, bookings };
    });
    const req = models.reduce((n, m) => n + sumHours(m.requested), 0);
    const bk = models.reduce((n, m) => n + sumHours(m.booked), 0);
    const fields = { ...eng.fields, requestedHours: `${req}h`, bookedHours: `${bk}h` };   // Delta is a role-level field
    if (!live) return { ...eng, fields, roles };
    // Engagement pills: the weeks its roles ask for hours; solid where someone is booked, light otherwise
    const weeks = Math.max(MODEL_WEEKS, ...models.map(m => m.requested.length));
    const askSum = Array.from({ length: weeks }, (_, w) => models.reduce((n, m) => n + (m.requested[w] ?? 0), 0));
    const bookedSum = Array.from({ length: weeks }, (_, w) => models.reduce((n, m) => n + (m.booked[w] ?? 0), 0));
    const ganttPills: GanttPill[] = [];
    for (let w = 0; w < weeks; w++) {
      if (!(askSum[w] > 0)) continue;
      const category = bookedSum[w] > 0 ? "engagement-booked" : "engagement-partial";
      const last = ganttPills[ganttPills.length - 1];
      if (last && last.category === category && last.startCol + last.spanCols === w * 7) last.spanCols += 7;
      else ganttPills.push({ category, label: eng.name, startCol: w * 7, spanCols: 7 });
    }
    return { ...eng, fields, roles, ganttPills };
  });
}
