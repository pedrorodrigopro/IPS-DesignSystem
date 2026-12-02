// Screens/BookingEngine — Figma: l3JiE7ZmAsjSZY5Z7yPCOZ node 2:261721
// Variant: Tab=Overview / Projects tab / View=Engagements / Gantt / Group / Show Role level
//
// Layout (from Figma):
//   Full-width page, no sidebar. Navbar + page content.
//   Top bar: Header "Booking Engine" + date range + billable utilisation
//   Tab row: Overview | Approvals (Navigation horizontal)
//   Toolbar: filter/tag/cross/add icon buttons + "Engagements" dropdown (right)
//   Content: split — left 370px (engagement table) | right fill (Gantt calendar)
//   Bottom bar: Pagination + timeline scroll indicator
//
// Booking pill colours (from Figma fills):
//   Booking Blue:        rgba(124,168,237,0.8)  border #1C4B94
//   Engagement booked:   rgba(106,130,197,0.8)  border #6A82C5
//   Engagement partial:  rgba(255,255,255,0.4)  border #6A82C5
//   Role partial:        rgba(255,255,255,0.4)  border #1AAFA3
//   Role booked:         rgba(26,175,163,0.8)   border #1AAFA3
//
// Container mapping (RULE 2b):
//   Left panel:  Tile object-light (white bg + 1px #CFDAF7 border), padding:0
//   Gantt area:  white bg div, overflow hidden
//   Bottom bar:  white bg + upward shadow (Actions sticky-screen pattern)

import { useState, useRef, useCallback, useEffect } from "react";

import { Navbar }       from "../../components/navbar/navbar";
import { Header }       from "../../components/header/header";
import { Navigation }   from "../../components/navigation/navigation";
import { Tile }         from "../../components/tile/tile";
import { Icon }         from "../../components/icon/icon";
import { Button }       from "../../components/button/button";
import { Checkbox }     from "../../components/checkbox/checkbox";
import { Avatar }       from "../../components/avatar/avatar";
import { PillSimple, PillWFState } from "../../components/pill/pill";
import { Pagination }   from "../../components/pagination/pagination";
import { InputSearch, InputSelect } from "../../components/input/input";
import { Divider }      from "../../components/divider/divider";
import { BookingPill }  from "../../components/booking_pill/booking_pill";
import type { BookingPillCategory } from "../../components/booking_pill/booking_pill";
import { WorkforceMember } from "../../components/workforce_member/workforce_member";
import { BookingCell }  from "../../components/booking_cell/booking_cell";
import { MisalignmentSidePanel } from "../../components/side_panel/misalignment_side_panel";
import type { MisalignmentSidePanelData, MisalignmentRange } from "../../components/side_panel/misalignment_side_panel";
import { OverbookingSidePanel } from "../../components/side_panel/overbooking_side_panel";
import type { OverbookingSidePanelData, OverbookingRange } from "../../components/side_panel/overbooking_side_panel";
import { SearchFilter } from "../../components/search_filter/search_filter";
import type { AppliedFilter } from "../../components/filters_applied/filters_applied";
import type { BookingCellCategory } from "../../components/booking_cell/booking_cell";

import type { WFState } from "../../components/pill/pill";
import { TablePropertiesSidePanel } from "../../components/side_panel/table_properties_side_panel";
import { BookingEnginePreferencesSidePanel, DEFAULT_BOOKING_ENGINE_PREFERENCES } from "../../components/side_panel/booking_engine_preferences_side_panel";
import type { BookingEnginePreferences } from "../../components/side_panel/booking_engine_preferences_side_panel";
import {
  MAX_AUTO_LEFT, NO_TABLE_FIELDS, ROW_H, HEADER_H, TITLE_LABEL, FIELD_CATALOG,
  InlineLine, LeftBody, LeftHeader, configToTabs, engagementValues, hasTableColumns, pickFields, profileValues, roleValues, rowHeight, tableWidth, tabsToConfig,
} from "./table_fields";
import type { LeftRowData, RowKind, TableFieldsConfig, TableLayout } from "./table_fields";

// ── Typography helpers ────────────────────────────────────────────────────────

const bodyBold: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 700, color: "var(--palette-blue-0)", lineHeight: "115%" };
const body:     React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 400, color: "var(--palette-blue-0)", lineHeight: "150%" };
const labelCss: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 400, color: "var(--palette-blue-2)", lineHeight: "150%" };
const linkCss:  React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 400, color: "var(--palette-primary-0)", lineHeight: "150%" };

// The calendar-misaligned icon (same orange as the misalignment Alert). With a handler it is a button that opens the Misalignments panel.
function MisalignIcon({ onClick }: { onClick?: () => void }) {
  const icon = <Icon name="calendar-misaligned" size={14} style={{ color: "var(--palette-orange-3)", flexShrink: 0 }} />;
  if (!onClick) return icon;
  return (
    <button type="button" title="Show misalignments" aria-label="Show misalignments" onClick={onClick}
      style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 3, margin: -3, border: "none", background: "none", cursor: "pointer", flexShrink: 0, borderRadius: 4 }}>
      {icon}
    </button>
  );
}

// The warning icon of an overbooked person (same orange as the booking warning). With a handler it is a button that opens the Overbookings panel.
function OverbookIcon({ onClick }: { onClick?: () => void }) {
  const icon = <Icon name="warning" size={14} style={{ color: "var(--palette-orange-1)", flexShrink: 0 }} />;
  if (!onClick) return icon;
  return (
    <button type="button" title="Show overbooking" aria-label="Show overbooking" onClick={onClick}
      style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 3, margin: -3, border: "none", background: "none", cursor: "pointer", flexShrink: 0, borderRadius: 4 }}>
      {icon}
    </button>
  );
}

// Second line of a left-hand card; with `misaligned` the misalignment icon starts the line, `overbooked` adds the overbooking warning right after it
function SubLine({ misaligned, onMisalignment, overbooked, onOverbooking, children }: { misaligned?: boolean; onMisalignment?: () => void; overbooked?: boolean; onOverbooking?: () => void; children: React.ReactNode }) {
  return (
    <div style={{ ...labelCss, marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
      {misaligned && <MisalignIcon onClick={onMisalignment} />}
      {overbooked && <OverbookIcon onClick={onOverbooking} />}
      <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{children}</span>
    </div>
  );
}

function Row({ children, gap = 8, style }: { children: React.ReactNode; gap?: number; style?: React.CSSProperties }) {
  return <div style={{ display: "flex", alignItems: "center", gap, ...style }}>{children}</div>;
}
function SB({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", ...style }}>{children}</div>;
}

// ── Gantt calendar header ─────────────────────────────────────────────────────

const WEEKS = [
  { label: "31 Aug - 6 Sep (W36)", days: ["Mo 31","Tu 1","We 2","Th 3","Fr 4","Sa 5","Su 6"] },
  { label: "7 Sep - 13 Sep (W37)", days: ["Mo 7","Tu 8","We 9","Th 10","Fr 11","Sa 12","Su 13"] },
  { label: "14 Sep - 20 Sep (W38)", days: ["Mo 14","Tu 15","We 16","Th 17","Fr 18","Sa 19","Su 20"] },
  { label: "21 Sep - 27 Sep (W39)", days: ["Mo 21","Tu 22","We 23","Th 24","Fr 25","Sa 26","Su 27"] },
];

// The four weeks (28 days) of the Gantt from a given Monday ("YYYY-MM-DD"): header labels with the ISO week number, and the date range text next to the arrows
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOW = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const p2 = (n: number) => String(n).padStart(2, "0");
function isoWeek(d: Date): number {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - y0.getTime()) / 86400000 + 1) / 7);
}
function ganttWeeksFrom(from: string): { weeks: typeof WEEKS; range: string } {
  const start = new Date(`${from}T00:00:00Z`);
  const day = (i: number) => new Date(start.getTime() + i * 86400000);
  const fmt = (d: Date) => `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`;
  const weeks = [0, 1, 2, 3].map(w => ({
    label: `${fmt(day(w * 7))} - ${fmt(day(w * 7 + 6))} (W${isoWeek(day(w * 7))})`,
    days: DOW.map((n, i) => `${n} ${day(w * 7 + i).getUTCDate()}`),
  }));
  const dmy = (d: Date) => `${p2(d.getUTCDate())}-${p2(d.getUTCMonth() + 1)}-${d.getUTCFullYear()}`;
  return { weeks, range: `${dmy(day(0))} - ${dmy(day(27))}` };
}

// Month row of the Gantt header: the 28 days grouped by month ("Nov 2026"), a month that changes mid-week splits the week
function monthSpans(from: string): { label: string; days: number }[] {
  const start = new Date(`${from}T00:00:00Z`);
  const spans: { label: string; days: number }[] = [];
  for (let i = 0; i < GANTT_TOTAL_COLS; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const label = `${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
    if (spans.length && spans[spans.length - 1].label === label) spans[spans.length - 1].days++;
    else spans.push({ label, days: 1 });
  }
  return spans;
}

// Header: 60px (month 20 + week 20 + day 20); with table columns the left header grows by the column-titles row and the day row grows with it
function GanttHeader({ colW = GANTT_COL_DEFAULT, weeks = WEEKS, from = "2026-08-31" }: { colW?: number; weeks?: typeof WEEKS; from?: string }) {
  const totalW = colW * GANTT_TOTAL_COLS;
  const lbl: React.CSSProperties = { boxSizing: "border-box", display: "flex", alignItems: "center", whiteSpace: "nowrap", overflow: "hidden", fontFamily: "var(--font-family)" };
  return (
    <div style={{ background: "white", width: totalW, minWidth: totalW, height: "100%", minHeight: HEADER_H, display: "flex", flexDirection: "column" }}>
      {/* Month labels */}
      <div style={{ display: "flex", height: 20, flexShrink: 0, borderBottom: "1px solid var(--palette-neutral-0)" }}>
        {monthSpans(from).map(m => (
          <div key={m.label} style={{ ...lbl, width: m.days * colW, flexShrink: 0, padding: "0 8px", borderRight: "2px solid var(--palette-neutral-0)", fontSize: 12, fontWeight: 700, color: "var(--palette-blue-0)" }}>
            {m.days * colW >= 110 ? m.label : m.label.split(" ")[0]}
          </div>
        ))}
      </div>
      {/* Week labels */}
      <div style={{ display: "flex", height: 20, flexShrink: 0 }}>
        {weeks.map(w => (
          <div key={w.label} style={{ ...lbl, width: 7 * colW, flexShrink: 0, padding: "0 8px", borderRight: "1px solid var(--palette-neutral-0)", fontSize: 11, fontWeight: 600, color: "var(--palette-blue-2)" }}>
            {w.label}
          </div>
        ))}
      </div>
      {/* Day labels */}
      <div style={{ display: "flex", flex: 1, minHeight: 20, borderTop: "1px solid var(--palette-neutral-0)" }}>
        {weeks.flatMap(w => w.days).map((d, i) => (
          <div key={i} style={{ ...lbl, width: colW, flexShrink: 0, justifyContent: "center", padding: "0 4px", borderRight: "1px solid var(--palette-neutral-0)", fontSize: 10, color: "var(--palette-blue-2)" }}>
            {d}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Gantt row ─────────────────────────────────────────────────────────────────

// Each Gantt row aligns with a left-panel row (60px height)
// Pills are positioned absolutely across the day columns
const GANTT_TOTAL_COLS = 28; // 4 weeks × 7 days
const GANTT_COL_MIN = 24;
const GANTT_COL_MAX = 96;
const GANTT_COL_DEFAULT = 48;

function GanttRow({ height = 60, pills, colW, rolePillText = true }: {
  height?: number;
  pills?: { category: BookingPillCategory; label: string; hours?: string; startCol: number; spanCols: number }[];
  colW?: number;
  /** Role pills show the role's title and requested hours (the BookingPill "Role" story), never a plain bar. Pass false only to hide the text. */
  rolePillText?: boolean;
}) {
  const totalCols = GANTT_TOTAL_COLS;
  const cw = colW ?? GANTT_COL_DEFAULT;
  const totalW = cw * totalCols;
  return (
    <div style={{ position: "relative", height, borderBottom: "1px solid var(--palette-neutral-0)", display: "flex", width: totalW, minWidth: totalW }}>
      {/* Day column grid lines */}
      {Array.from({ length: totalCols }).map((_, i) => (
        <div key={i} style={{ width: cw, flexShrink: 0, borderRight: "1px solid var(--palette-neutral-0)", height: "100%" }} />
      ))}
      {/* Booking pills */}
      {pills?.map((pill, i) => (
        <div key={i} style={{
          position: "absolute",
          left: `${(pill.startCol / totalCols) * 100}%`,
          width: `${(pill.spanCols / totalCols) * 100}%`,
          top: "50%", transform: "translateY(-50%)",
          padding: "0 2px",
        }}>
          <BookingPill
            category={pill.category}
            // Engagement pills show no text; role pills show the role title and requested hours; booking pills show the person and hours
            label={
              pill.category === "engagement-booked" ||
              pill.category === "engagement-partial" ||
              (!rolePillText && (pill.category === "role-booked" || pill.category === "role-partial"))
                ? ""
                : pill.label
            }
            hours={
              pill.category === "engagement-booked" ||
              pill.category === "engagement-partial" ||
              (!rolePillText && (pill.category === "role-booked" || pill.category === "role-partial"))
                ? undefined
                : pill.hours
            }
          />
        </div>
      ))}
    </div>
  );
}

// ── Data — pills attached to each row so expand/collapse always aligns ────────

type GanttPill = { category: BookingPillCategory; label: string; hours?: string; startCol: number; spanCols: number };

// Which pill goes on which level:
//   engagement row  Engagement pills (engagement-booked / engagement-partial)
//   role row        Role pills only: role-booked (regular) when the role is Confirmed or Booked (someone is booked on it), otherwise role-partial
//   vacancy / profile row  Booking pills only (booking-blue / -red / -purple, the colour follows the booking category)
// A pill of another family on a row is turned into the one that belongs there, so no level ever shows another level's pill.
const isBookedState = (s: WFState) => s === "confirmed" || s === "booked";
const rolePillCategory = (s: WFState): BookingPillCategory => (isBookedState(s) ? "role-booked" : "role-partial");
// A role pill is labelled with the role's title (and carries the hours it requests: "Requested 160h")
const rolePills = (role: { name: string; state: WFState; ganttPills?: GanttPill[] }) => role.ganttPills?.map(p => ({ ...p, label: role.name, category: rolePillCategory(role.state) }));
const BOOKING_FAMILY: BookingPillCategory[] = ["booking-blue", "booking-red", "booking-purple", "pending"];
const bookingPills = (booking: { name: string; ganttPills?: GanttPill[] }) => booking.ganttPills?.map(p => (BOOKING_FAMILY.includes(p.category) ? p : { ...p, label: booking.name, hours: p.hours?.replace(/^Requested /, ""), category: "booking-blue" as BookingPillCategory }));

/** One range of weeks in the Misalignments panel; `weekStart` (index of its first week column) lets "Show" scroll the Grid to it */
export type BookingMisalignmentRange = MisalignmentRange & { weekStart?: number };
export type BookingMisalignment = Omit<MisalignmentSidePanelData, "ranges"> & { ranges: BookingMisalignmentRange[] };

/** One range of weeks in the Overbookings panel; `weekStart` lets "Show" scroll the Grid to it */
export type BookingOverbookingRange = OverbookingRange & { weekStart?: number };
export type BookingOverbooking = Omit<OverbookingSidePanelData, "ranges"> & { ranges: BookingOverbookingRange[] };

export type BookingEntry  = {
  name: string; hours: string; warning?: boolean; ganttPills?: GanttPill[];
  /** Grid: hours booked per week, one per week column (default: the sample pattern) */
  weekHours?: number[];
  /** Misaligned with the role's requested hours: the calendar-misaligned icon starts the second line of the row's card */
  misaligned?: boolean;
  /** Grid: week columns that get the misalignment dashed line over this row */
  misalignedWeeks?: number[];
  /** The person is overbooked: an orange warning icon (next to the misalignment icon on the second line of the row's card) opens the Overbookings side panel with this content */
  overbooking?: BookingOverbooking;
  /** Profile field values for the table properties (job title, grade, skills ...): whatever is missing gets a sample value */
  fields?: Record<string, string>;
};
export type RoleEntry     = {
  id: string; name: string; state: WFState; roleId: string; expiry: string; assignee: string; bookings: BookingEntry[]; ganttPills?: GanttPill[];
  /** Grid: requested hours per week, one per week column: the role row (default: 10 every week) */
  weekHours?: number[];
  /** Misaligned with its bookings: the calendar-misaligned icon starts the second line of the role's card */
  misaligned?: boolean;
  /** Content of the Misalignments side panel. Clicking the misalignment icon of the role, or of one of its bookings, opens it. */
  misalignment?: BookingMisalignment;
  /** Role field values for the table properties (start date, principal owner ...): whatever is missing gets a sample value */
  fields?: Record<string, string>;
};
export type EngagementEntry = { id: string; name: string; state: string; resourcingBy: string; assignee: string; dueDays: string; startDate: string; roles: RoleEntry[]; rolesBooked: string; ganttPills?: GanttPill[];
  /** Engagement field values for the table properties (end date, duration, principal owner ...): whatever is missing gets a sample value */
  fields?: Record<string, string> };

const ENGAGEMENTS: EngagementEntry[] = [
  {
    id: "e1", name: "smoke test Sep. 11", state: "new", resourcingBy: "17-10-2026", assignee: "-", dueDays: "16 days", startDate: "28-09-2026", rolesBooked: "0/2 Roles booked",
    ganttPills: [],
    roles: [
      { id: "e1r1", name: "Smoke Role A", state: "new",       roleId: "415020", expiry: "17-10-2026", assignee: "-", ganttPills: [], bookings: [] },
      { id: "e1r2", name: "Smoke Role B", state: "shortlisting", roleId: "415021", expiry: "17-10-2026", assignee: "Rutu Shah", ganttPills: [
          { category: "role-partial", label: "Smoke Role B", hours: "Requested 40h", startCol: 0, spanCols: 14 },
        ],
        bookings: [{ name: "Rutu Shah", hours: "40h booked", ganttPills: [{ category: "booking-blue", label: "Rutu Shah - Smoke B", hours: "40h", startCol: 0, spanCols: 14 }] }],
      },
    ],
  },
  {
    id: "e2", name: "ST engagement test", state: "new", resourcingBy: "23-10-2026", assignee: "Fake Surname", dueDays: "23 days", startDate: "-", rolesBooked: "2/3 Roles booked",
    ganttPills: [
      { category: "engagement-booked",  label: "ST engagement test - ST Role#2", hours: "26% (10h)", startCol: 0,  spanCols: 7 },
      { category: "engagement-booked",  label: "ST engagement test - ST Role#2", hours: "26% (8h)",  startCol: 7,  spanCols: 7 },
      { category: "engagement-booked",  label: "ST engagement test",             hours: "26% (10h)", startCol: 14, spanCols: 6 },
      { category: "engagement-partial", label: "0% (0%)",                                            startCol: 20, spanCols: 3 },
    ],
    roles: [
      { id: "r1", name: "ST Role#3", state: "pending",   roleId: "415010", expiry: "23-10-2026", assignee: "Santiago A CV Upload", ganttPills: [], bookings: [] },
      {
        id: "r2", name: "ST Role#2", state: "confirmed", roleId: "415009", expiry: "23-10-2026", assignee: "Santiago A CV Upload",
        ganttPills: [
          { category: "role-partial", label: "ST Role#2",     hours: "Requested 10h", startCol: 7,  spanCols: 7 },
          { category: "role-partial", label: "ST Role#2",     hours: "Requested 10h", startCol: 14, spanCols: 7 },
          { category: "role-partial", label: "ST Role#2",     hours: "Requested 10h", startCol: 21, spanCols: 7 },
        ],
        bookings: [
          { name: "Bartosz Bartosz", hours: "666h booked", warning: true, ganttPills: [
            { category: "booking-blue", label: "Bartosz Bartosz",  hours: "40h", startCol: 0,  spanCols: 7 },
            { category: "booking-blue", label: "Bartosz Bartosz",  hours: "40h", startCol: 7,  spanCols: 7 },
            { category: "booking-blue", label: "Bartosz Bartosz",  hours: "40h", startCol: 14, spanCols: 7 },
            { category: "booking-blue", label: "Bartosz Bartosz",  hours: "40h", startCol: 21, spanCols: 7 },
          ]},
          { name: "Fake Surname", hours: "540h booked", ganttPills: [
            { category: "booking-blue", label: "Fake Surname", hours: "16h", startCol: 0,  spanCols: 5 },
            { category: "booking-blue", label: "Fake Surname", hours: "24h", startCol: 7,  spanCols: 5 },
            { category: "booking-blue", label: "Fake Surname", hours: "24h", startCol: 14, spanCols: 5 },
            { category: "booking-blue", label: "Fake Surname", hours: "24h", startCol: 21, spanCols: 5 },
          ]},
        ],
      },
      {
        id: "r3", name: "ST Role#1", state: "confirmed", roleId: "415008", expiry: "23-10-2026", assignee: "Krystal Hansen",
        ganttPills: [
          { category: "role-booked", label: "ST Role#1", hours: "Requested 24h", startCol: 0,  spanCols: 28 },
        ],
        bookings: [
          { name: "Krystal Hansen", hours: "2185h booked", ganttPills: [
            { category: "booking-blue", label: "Krystal Hansen", hours: "2185h", startCol: 0, spanCols: 28 },
          ]},
        ],
      },
    ],
  },
  {
    id: "e3", name: "Regression Blueprints", state: "new", resourcingBy: "30-06-2028", assignee: "Alexandra I. Poane", dueDays: "638 days", startDate: "28-09-2026", rolesBooked: "0/12 Roles booked",
    ganttPills: [{ category: "engagement-partial", label: "Regression Blueprints", startCol: 0, spanCols: 28 }],
    roles: [
      { id: "e3r1", name: "QA Engineer",          state: "new", roleId: "414001", expiry: "30-06-2028", assignee: "-",                    ganttPills: [], bookings: [] },
      { id: "e3r2", name: "Data Analyst",          state: "new", roleId: "414002", expiry: "30-06-2028", assignee: "-",                    ganttPills: [], bookings: [] },
      { id: "e3r3", name: "Tech Lead",             state: "shortlisting", roleId: "414003", expiry: "30-06-2028", assignee: "A. I Poane",  ganttPills: [
          { category: "role-partial", label: "Tech Lead", hours: "Requested 160h", startCol: 3, spanCols: 18 },
        ], bookings: [
          { name: "A. I Poane", hours: "160h booked", ganttPills: [{ category: "booking-purple", label: "A. I Poane", hours: "160h", startCol: 3, spanCols: 18 }] },
        ],
      },
    ],
  },
  {
    id: "e4", name: "Wyoming", state: "new", resourcingBy: "15-05-2027", assignee: "-", dueDays: "226 days", startDate: "-", rolesBooked: "1/5 Roles booked",
    ganttPills: [{ category: "engagement-booked", label: "Wyoming", hours: "100%", startCol: 7, spanCols: 14 }],
    roles: [
      { id: "e4r1", name: "Senior Consultant",   state: "confirmed",  roleId: "413001", expiry: "15-05-2027", assignee: "Steve Talos",     ganttPills: [{ category: "role-booked", label: "Senior Consultant", hours: "Requested 80h", startCol: 7, spanCols: 14 }],
        bookings: [{ name: "Steve Talos", hours: "320h booked", ganttPills: [{ category: "booking-blue", label: "Steve Talos", hours: "320h", startCol: 7, spanCols: 14 }] }] },
      { id: "e4r2", name: "Business Analyst",    state: "shortlisting", roleId: "413002", expiry: "15-05-2027", assignee: "-",               ganttPills: [], bookings: [] },
      { id: "e4r3", name: "Project Coordinator", state: "new",          roleId: "413003", expiry: "15-05-2027", assignee: "-",               ganttPills: [], bookings: [] },
    ],
  },
  {
    id: "e5", name: "Esse aggero spes brevis", state: "new", resourcingBy: "11-10-2026", assignee: "Shelli Bergnaum", dueDays: "11 days", startDate: "-", rolesBooked: "1/2 Roles booked",
    ganttPills: [{ category: "engagement-booked", label: "Esse aggero", hours: "50%", startCol: 0, spanCols: 10 }],
    roles: [
      { id: "e5r1", name: "Lead Auditor",    state: "confirmed", roleId: "412001", expiry: "11-10-2026", assignee: "Shelli Bergnaum", ganttPills: [{ category: "role-booked", label: "Lead Auditor", hours: "Requested 60h", startCol: 0, spanCols: 10 }],
        bookings: [{ name: "Shelli Bergnaum", hours: "80h booked", ganttPills: [{ category: "booking-blue", label: "Shelli Bergnaum", hours: "80h", startCol: 0, spanCols: 10 }] }] },
      { id: "e5r2", name: "Audit Support",   state: "new",       roleId: "412002", expiry: "11-10-2026", assignee: "-",               ganttPills: [], bookings: [] },
    ],
  },
  {
    id: "e6", name: "SP-9540", state: "new", resourcingBy: "11-10-2026", assignee: "-", dueDays: "10 days", startDate: "-", rolesBooked: "1/2 Roles booked",
    ganttPills: [{ category: "booking-red", label: "SP-9540 overbooked", hours: "120%", startCol: 14, spanCols: 7 }],
    roles: [
      { id: "e6r1", name: "Risk Analyst",    state: "confirmed",   roleId: "411001", expiry: "11-10-2026", assignee: "Vic Fenets",  ganttPills: [{ category: "role-booked", label: "Risk Analyst", hours: "Requested 40h", startCol: 14, spanCols: 7 }],
        bookings: [{ name: "Vic Fenets", hours: "56h booked", ganttPills: [{ category: "booking-blue", label: "Vic Fenets", hours: "56h", startCol: 14, spanCols: 7 }] }] },
      { id: "e6r2", name: "Compliance Lead", state: "shortlisting", roleId: "411002", expiry: "11-10-2026", assignee: "-",           ganttPills: [], bookings: [] },
    ],
  },
  {
    id: "e7", name: "Pasadena - Test", state: "new", resourcingBy: "16-10-2026", assignee: "Vic Fenets", dueDays: "15 days", startDate: "-", rolesBooked: "1/2 Roles booked",
    ganttPills: [{ category: "engagement-booked", label: "Pasadena Test", hours: "60%", startCol: 3, spanCols: 21 }],
    roles: [
      { id: "e7r1", name: "Senior Dev",      state: "confirmed", roleId: "410001", expiry: "16-10-2026", assignee: "Vic Fenets",  ganttPills: [{ category: "role-booked",   label: "Senior Dev",  hours: "Requested 120h", startCol: 3, spanCols: 21 }],
        bookings: [{ name: "Vic Fenets", hours: "168h booked", ganttPills: [{ category: "booking-blue", label: "Vic Fenets", hours: "168h", startCol: 3, spanCols: 21 }] }] },
      { id: "e7r2", name: "UX Designer",     state: "new",       roleId: "410002", expiry: "16-10-2026", assignee: "-",           ganttPills: [], bookings: [] },
    ],
  },
  {
    id: "e8", name: "[02/09] - Engagement", state: "new", resourcingBy: "02-10-2026", assignee: "A. I Poane", dueDays: "2 days", startDate: "-", rolesBooked: "1/3 Roles booked",
    ganttPills: [{ category: "pending", label: "[02/09] pending", hours: "pending", startCol: 21, spanCols: 7 }],
    roles: [
      { id: "e8r1", name: "Implementation Lead", state: "pending",      roleId: "409001", expiry: "02-10-2026", assignee: "A. I Poane", ganttPills: [{ category: "pending", label: "Impl. Lead pending", startCol: 21, spanCols: 7 }], bookings: [] },
      { id: "e8r2", name: "Business Analyst",    state: "new",          roleId: "409002", expiry: "02-10-2026", assignee: "-",          ganttPills: [], bookings: [] },
      { id: "e8r3", name: "QA Specialist",       state: "shortlisting", roleId: "409003", expiry: "02-10-2026", assignee: "-",          ganttPills: [], bookings: [] },
    ],
  },
];

// ── Row height constant — MUST match Gantt row height exactly ────────────────

// ── Left cell + Right cell rendered as a single logical row ──────────────────
// This ensures pixel-perfect alignment between left text and right Gantt pills.

function EngRow({
  leftContent,
  rightContent,
  bg = "white",
  indent = 0,
}: {
  leftContent: React.ReactNode;
  rightContent?: React.ReactNode;
  bg?: string;
  indent?: number;
}) {
  return (
    <div style={{ display: "flex", borderBottom: "1px solid var(--palette-neutral-0)", background: bg, flexShrink: 0 }}>
      {/* Left cell */}
      <div style={{
        flexShrink: 0, display: "flex", alignItems: "center",
        paddingLeft: indent, paddingRight: 8, height: ROW_H,
        overflow: "hidden",
      }}>
        {leftContent}
      </div>
      {/* Right cell — Gantt pills, width fills remaining space */}
      <div style={{ flex: 1, position: "relative", height: ROW_H, borderLeft: "1px solid var(--palette-neutral-0)" }}>
        {rightContent}
      </div>
    </div>
  );
}

// ── Flat row list builder ──────────────────────────────────────────────────────
// Pills live on each data node — no parallel index needed.
// Expanding any engagement always aligns correctly.

type FlatRow = LeftRowData & { rightPills?: GanttPill[] };

const roleFields = (eng: EngagementEntry, role: RoleEntry, cfg: TableFieldsConfig) =>
  pickFields("role", roleValues({ id: role.id, name: role.name, state: role.state, roleId: role.roleId, expiry: role.expiry, assignee: role.assignee, dueDays: eng.dueDays, engagement: eng.name, resource: role.bookings[0]?.name, fields: role.fields }), cfg);
const bookingFields = (b: BookingEntry, cfg: TableFieldsConfig) => pickFields("profile", profileValues({ name: b.name, fields: b.fields }), cfg);
const leftProps = (kind: RowKind, f: { table: LeftRowData["table"]; inline: unknown[] }, hasMenu: boolean) => ({ kind, height: rowHeight(f.inline.length), table: f.table, hasMenu });

function buildRows(
  engagements: EngagementEntry[],
  expanded: Set<string>,
  expandedRoles: Set<string>,
  onToggleEng: (id: string) => void,
  onToggleRole: (id: string) => void,
  onMisalignment?: (roleId: string) => void,
  onOverbooking?: (roleId: string, bookingIndex: number) => void,
  cfg: TableFieldsConfig = NO_TABLE_FIELDS,
): FlatRow[] {
  const rows: FlatRow[] = [];

  engagements.forEach(eng => {
    const ef = pickFields("engagement", engagementValues(eng), cfg);
    const isExpanded = expanded.has(eng.id);

    // ── Engagement row ────────────────────────────────────────────────────────
    rows.push({
      key: eng.id, ...leftProps("engagement", ef, true),
      bg: "white",
      indent: 4,
      rightPills: eng.ganttPills,
      leftContent: (
        <Row gap={0} style={{ width: "100%", minWidth: 0, alignItems: "flex-start", paddingTop: 4 }}>
          {/* Chevron aligned to top line */}
          <button onClick={() => onToggleEng(eng.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: "2px 4px 0", color: "var(--palette-blue-0)", display: "flex", alignItems: "flex-start", flexShrink: 0, transform: isExpanded ? "rotate(90deg)" : "none", transition: "transform 0.15s" }}>
            <Icon name="chevron-right" size={14} />
          </button>
          {/* Engagement icon — primary text colour, top-aligned */}
          <Icon name="engagement" size={14} style={{ color: "var(--palette-blue-0)", flexShrink: 0, marginRight: 6, marginTop: 2 }} />
          {/* Title + sub-label */}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ ...bodyBold, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{eng.name}</div>
            <div style={labelCss}>{eng.rolesBooked}</div>
            <InlineLine items={ef.inline} />
          </div>
        </Row>
      ),
    });

    if (!isExpanded) return;

    eng.roles.forEach(role => {
      const roleExpanded = expandedRoles.has(role.id);

      // ── Role row ────────────────────────────────────────────────────────────
      const rf = roleFields(eng, role, cfg);
      rows.push({
        key: role.id, ...leftProps("role", rf, true),
        bg: "var(--palette-neutral-2)",
        indent: 20,
        rightPills: rolePills(role),
        leftContent: (
          <Row gap={0} style={{ width: "100%", minWidth: 0, alignItems: "flex-start", paddingTop: 4 }}>
            {/* Chevron — top-aligned */}
            <button onClick={() => onToggleRole(role.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: "2px 4px 0", color: "var(--palette-blue-0)", display: "flex", alignItems: "flex-start", flexShrink: 0, transform: roleExpanded ? "rotate(90deg)" : "none", transition: "transform 0.15s" }}>
              <Icon name="chevron-right" size={14} />
            </button>
            {/* Role icon — primary text colour, top-aligned */}
            <Icon name="role" size={14} style={{ color: "var(--palette-blue-0)", flexShrink: 0, marginRight: 6, marginTop: 2 }} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ ...bodyBold, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{role.name}</div>
              <Row gap={6} style={{ marginTop: 2 }}>
                {role.misaligned && <MisalignIcon onClick={role.misalignment && onMisalignment ? () => onMisalignment(role.id) : undefined} />}
                <PillWFState state={role.state} size="small" />
                {role.bookings.length > 0 && <span style={labelCss}>{role.bookings.length} Vacancies booked</span>}
              </Row>
              <InlineLine items={rf.inline} />
            </div>
          </Row>
        ),
      });

      if (!roleExpanded) return;

      // ── Booking / profile rows ──────────────────────────────────────────────
      role.bookings.forEach((booking, bi) => {
        const bf = bookingFields(booking, cfg);
        rows.push({
          key: `${role.id}-b${bi}`, ...leftProps("profile", bf, false),
          bg: "var(--palette-neutral-2)",
          indent: 40,
          rightPills: bookingPills(booking),
          leftContent: (
            <Row gap={6} style={{ width: "100%", minWidth: 0, alignItems: "flex-start", paddingTop: 4 }}>
              {/* Profile icon — primary text colour, top-aligned */}
              <Icon name="profile" size={14} style={{ color: "var(--palette-blue-0)", flexShrink: 0, marginTop: 2 }} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <Row gap={4}>
                  <span style={{ ...body, fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{booking.name}</span>
                  {booking.warning && <Icon name="warning" size={14} style={{ color: "var(--palette-orange-1)" }} />}
                </Row>
                {booking.misaligned || booking.overbooking
                  ? <SubLine misaligned={booking.misaligned} onMisalignment={role.misalignment && onMisalignment ? () => onMisalignment(role.id) : undefined} overbooked={!!booking.overbooking} onOverbooking={onOverbooking ? () => onOverbooking(role.id, bi) : undefined}>{booking.hours}</SubLine>
                  : <div style={labelCss}>{booking.hours}</div>}
                <InlineLine items={bf.inline} />
              </div>
            </Row>
          ),
        });
      });
    });
  });

  return rows;
}

// ── Roles view row builder ────────────────────────────────────────────────────
// Flattens all roles across all engagements — no engagement grouping.
// Each role is expandable to show booking/profile sub-rows.
// Gantt shows role-level pills only.

function buildRolesRows(
  engagements: EngagementEntry[],
  expandedRoles: Set<string>,
  onToggleRole: (id: string) => void,
  onMisalignment?: (roleId: string) => void,
  onOverbooking?: (roleId: string, bookingIndex: number) => void,
  cfg: TableFieldsConfig = NO_TABLE_FIELDS,
): FlatRow[] {
  const rows: FlatRow[] = [];

  engagements.forEach(eng => {
    eng.roles.forEach(role => {
      const roleExpanded = expandedRoles.has(role.id);

      // Role row — top level in Roles view
      const rf = roleFields(eng, role, cfg);
      rows.push({
        key: role.id, ...leftProps("role", rf, true),
        bg: "white",
        indent: 4,
        rightPills: rolePills(role),
        leftContent: (
          <Row gap={0} style={{ width: "100%", minWidth: 0, alignItems: "flex-start", paddingTop: 4 }}>
            <button onClick={() => onToggleRole(role.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: "2px 4px 0", color: "var(--palette-blue-0)", display: "flex", alignItems: "flex-start", flexShrink: 0, transform: roleExpanded ? "rotate(90deg)" : "none", transition: "transform 0.15s" }}>
              <Icon name="chevron-right" size={14} />
            </button>
            <Icon name="role" size={14} style={{ color: "var(--palette-blue-0)", flexShrink: 0, marginRight: 6, marginTop: 2 }} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ ...bodyBold, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{role.name}</div>
              {role.misaligned ? <SubLine misaligned onMisalignment={role.misalignment && onMisalignment ? () => onMisalignment(role.id) : undefined}>{eng.name}</SubLine> : <span style={{ ...labelCss, marginTop: 2, display: "block" }}>{eng.name}</span>}
              <InlineLine items={rf.inline} />
            </div>
          </Row>
        ),
      });

      if (!roleExpanded) return;

      // Booking sub-rows
      role.bookings.forEach((booking, bi) => {
        const bf = bookingFields(booking, cfg);
        rows.push({
          key: `roles-${role.id}-b${bi}`, ...leftProps("profile", bf, false),
          bg: "var(--palette-neutral-2)",
          indent: 28,
          rightPills: bookingPills(booking),
          leftContent: (
            <Row gap={6} style={{ width: "100%", minWidth: 0, alignItems: "flex-start", paddingTop: 4 }}>
              <Icon name="profile" size={14} style={{ color: "var(--palette-blue-0)", flexShrink: 0, marginTop: 2 }} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <Row gap={4}>
                  <span style={{ ...body, fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{booking.name}</span>
                  {booking.warning && <Icon name="warning" size={14} style={{ color: "var(--palette-orange-1)" }} />}
                </Row>
                {booking.misaligned || booking.overbooking
                  ? <SubLine misaligned={booking.misaligned} onMisalignment={role.misalignment && onMisalignment ? () => onMisalignment(role.id) : undefined} overbooked={!!booking.overbooking} onOverbooking={onOverbooking ? () => onOverbooking(role.id, bi) : undefined}>{booking.hours}</SubLine>
                  : <div style={labelCss}>{booking.hours}</div>}
                <InlineLine items={bf.inline} />
              </div>
            </Row>
          ),
        });
      });
    });
  });

  return rows;
}

// ── View selector dropdown ────────────────────────────────────────────────────
// Grouped dropdown: View (Engagements/Roles) + Calendar (Gantt/Grid)
// Matches the screenshot: bordered trigger, two labeled groups, checkmark on active

type ViewType     = "engagements" | "roles";
type CalendarType = "gantt" | "grid";

type WfView   = "bookings" | "grid";
type WfMetric = "total-hours" | "availability" | "utilization";

const WF_VIEW_LABELS:   Record<WfView,   string> = { "bookings": "Bookings", "grid": "Grid" };
const WF_METRIC_LABELS: Record<WfMetric, string> = { "total-hours": "Total hours", "availability": "Availability", "utilization": "Utilization" };

// Shared check option row
function DropdownOption({ checked, label, sub, onClick }: { checked: boolean; label: string; sub?: string; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{ width: "100%", display: "flex", alignItems: "flex-start", gap: 12, padding: "8px 16px", border: "none", background: "none", cursor: "pointer", textAlign: "left", outline: "none" }}>
      <span style={{ width: 16, flexShrink: 0, color: "var(--palette-blue-0)", paddingTop: 2, display: "flex", justifyContent: "center" }}>
        {checked && <Icon name="check" size={14} />}
      </span>
      <div>
        <div style={{ fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 700, color: "var(--palette-blue-0)" }}>{label}</div>
        {sub && <div style={{ fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 400, color: "var(--palette-blue-2)" }}>{sub}</div>}
      </div>
    </button>
  );
}

function GroupLabel({ children }: { children: string }) {
  return <div style={{ padding: "6px 16px 4px", fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 400, color: "var(--palette-blue-2)" }}>{children}</div>;
}

function DropdownDivider() {
  return <div style={{ height: 1, background: "var(--palette-neutral-0)", margin: "8px 16px" }} />;
}

// Projects view selector — View: Engagements/Roles, Calendar: Gantt/Grid
// Trigger label: "{view} - {calendar}" e.g. "Engagements - Gantt"
function ProjectsViewSelector({ view, calendar, onView, onCalendar }: {
  view: ViewType; calendar: CalendarType;
  onView: (v: ViewType) => void; onCalendar: (c: CalendarType) => void;
}) {
  const [open, setOpen] = useState(false);
  const label = `${view === "engagements" ? "Engagements" : "Roles"} - ${calendar === "gantt" ? "Gantt" : "Grid"}`;
  return (
    <div style={{ position: "relative", width: 220 }}>
      <button onClick={() => setOpen(o => !o)} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", height: 36, padding: "0 12px", borderRadius: "var(--radius-md)", border: "1px solid var(--palette-neutral-0)", background: "white", fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 700, color: "var(--palette-blue-0)", cursor: "pointer", outline: "none" }}>
        {label}
        <Icon name="chevron-down" size={16} style={{ color: "var(--palette-blue-2)" }} />
      </button>
      {open && (
        <div style={{ position: "absolute", top: "calc(100% + 4px)", right: 0, zIndex: 200, background: "white", borderRadius: "var(--radius-md)", boxShadow: "0 6px 16px rgba(27,72,195,0.2)", border: "1px solid var(--palette-neutral-0)", minWidth: 260, padding: "8px 0" }} onMouseLeave={() => setOpen(false)}>
          <GroupLabel>View</GroupLabel>
          <DropdownOption checked={view === "engagements"} label="Engagements" sub="& Audit Engagements" onClick={() => { onView("engagements"); setOpen(false); }} />
          <DropdownOption checked={view === "roles"}       label="Roles"        sub="& Audit Roles"       onClick={() => { onView("roles");       setOpen(false); }} />
          <DropdownDivider />
          <GroupLabel>Calendar</GroupLabel>
          <DropdownOption checked={calendar === "gantt"} label="Gantt" onClick={() => { onCalendar("gantt"); setOpen(false); }} />
          <DropdownOption checked={calendar === "grid"}  label="Grid"  onClick={() => { onCalendar("grid");  setOpen(false); }} />
        </div>
      )}
    </div>
  );
}

// Workforce view selector — View: Bookings/Grid, Metric: Total hours/Availability/Utilization
// Trigger label: "{view} - {metric}" e.g. "Bookings - Total hours"
function WorkforceViewSelector({ wfView, wfMetric, onWfView, onWfMetric }: {
  wfView: WfView; wfMetric: WfMetric;
  onWfView: (v: WfView) => void; onWfMetric: (m: WfMetric) => void;
}) {
  const [open, setOpen] = useState(false);
  const label = `${WF_VIEW_LABELS[wfView]} - ${WF_METRIC_LABELS[wfMetric]}`;
  return (
    <div style={{ position: "relative", width: 240 }}>
      <button onClick={() => setOpen(o => !o)} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", height: 36, padding: "0 12px", borderRadius: "var(--radius-md)", border: "1px solid var(--palette-neutral-0)", background: "white", fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 700, color: "var(--palette-blue-0)", cursor: "pointer", outline: "none" }}>
        {label}
        <Icon name="chevron-down" size={16} style={{ color: "var(--palette-blue-2)" }} />
      </button>
      {open && (
        <div style={{ position: "absolute", top: "calc(100% + 4px)", right: 0, zIndex: 200, background: "white", borderRadius: "var(--radius-md)", boxShadow: "0 6px 16px rgba(27,72,195,0.2)", border: "1px solid var(--palette-neutral-0)", minWidth: 260, padding: "8px 0" }} onMouseLeave={() => setOpen(false)}>
          <GroupLabel>View</GroupLabel>
          <DropdownOption checked={wfView === "bookings"} label="Bookings" onClick={() => { onWfView("bookings"); setOpen(false); }} />
          <DropdownOption checked={wfView === "grid"}     label="Grid"     onClick={() => { onWfView("grid");     setOpen(false); }} />
          <DropdownDivider />
          <GroupLabel>Metric</GroupLabel>
          <DropdownOption checked={wfMetric === "total-hours"}  label="Total hours"  onClick={() => { onWfMetric("total-hours");  setOpen(false); }} />
          <DropdownOption checked={wfMetric === "availability"} label="Availability" onClick={() => { onWfMetric("availability"); setOpen(false); }} />
          <DropdownOption checked={wfMetric === "utilization"}  label="Utilization"  onClick={() => { onWfMetric("utilization");  setOpen(false); }} />
        </div>
      )}
    </div>
  );
}


// ── Grid calendar ─────────────────────────────────────────────────────────────
// Weeks header (month + week number) + rows per engagement/role/profile
// Engagement rows: read-only aggregated hours
// Role rows: editable booking cells
// Profile rows: editable with category dot

export type GridWeeks = { month: string; weeks: string[] }[];
const GRID_WEEKS: GridWeeks = [
  { month: "Jan 2026", weeks: ["W1","W2","W3","W4","W5"] },
  { month: "Feb 2026", weeks: ["W6","W7","W8","W9"] },
  { month: "Mar 2026", weeks: ["W10","W11","W12","W13","W14"] },
  { month: "Apr 2026", weeks: ["W15","W16","W17","W18"] },
  { month: "May 2026", weeks: ["W19","W20"] },
];
const ALL_WEEKS = GRID_WEEKS.flatMap(m => m.weeks);
const CELL_W    = 52; // px per week column (the minimum: on a wider screen the columns stretch to fill the calendar)

/** Width of each of `count` columns so they fill the scroll container `ref` (minus `offset` px of other stuff in it, e.g. the left table), never narrower than `min`. Follows the container when it is resized. */
function useFitWidth(ref: React.RefObject<HTMLElement | null>, count: number, min: number, offset = 0, watch?: unknown): number {
  const [w, setW] = useState(min);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setW(Math.max(min, (el.clientWidth - offset) / count));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, count, min, offset, watch]);
  return w;
}

type GridRow = {
  key:      string;
  label:    string;
  subLabel?: string;
  readOnly: boolean;
  values:   number[];
  category: BookingCellCategory;
  deadline?: number; // index of week with deadline marker
  bg?:      string;
  indent?:  number;
  custom?:  boolean;                  // the row brings its own hours (weekHours): empty weeks show blank cells
  roleId?:  string;                   // for onCellChange
  bookingIndex?: number | null;       // null = the role row
  pills?:   { start: number; len: number; label: string; hours: string; category: BookingPillCategory }[];   // role row as green role pills over these weeks (roleRow="pill"): the role's name and the hours it requests there
  dashed?:  number[];                 // week columns with the misalignment dashed line
};

export type GridCellChange = {
  roleId: string;
  /** null = the role row (requested hours); otherwise the index in the role's bookings (hours booked) */
  bookingIndex: number | null;
  weekIndex: number;
  value: number;
};

// Consecutive week columns → one dashed line each
function dashedRuns(weeks: number[]): { start: number; len: number }[] {
  const sorted = [...new Set(weeks)].sort((a, b) => a - b);
  const runs: { start: number; len: number }[] = [];
  sorted.forEach(w => {
    const last = runs[runs.length - 1];
    if (last && last.start + last.len === w) last.len++;
    else runs.push({ start: w, len: 1 });
  });
  return runs;
}

// buildGridRows mirrors flatRows structure exactly — same expansion state.
// One GridRow per FlatRow, same order, same count → rows always align.
function buildGridRows(
  engagements: EngagementEntry[],
  view: ViewType,
  expanded: Set<string>,
  expandedRoles: Set<string>,
  n: number = ALL_WEEKS.length,
  roleRow: "cells" | "pill" = "cells",
): GridRow[] {
  const rows: GridRow[] = [];
  const weeksOf = (hours: number[]) => Array.from({ length: n }, (_, i) => hours[i] ?? 0);
  const runsOf = (hours: number[], name: string, state: WFState) => {
    const runs: { start: number; len: number; label: string; hours: string; category: BookingPillCategory }[] = []; let start = -1;
    for (let i = 0; i <= n; i++) {
      const on = i < n && (hours[i] ?? 0) > 0;
      if (on && start < 0) start = i;
      if (!on && start >= 0) {
        const total = hours.slice(start, i).reduce((a, h) => a + (h ?? 0), 0);
        runs.push({ start, len: i - start, label: name, hours: `Requested ${total}h`, category: rolePillCategory(state) });   // role-booked (regular) when Confirmed / Booked, otherwise role-partial   // as the BookingPill "Role" story: name + "Requested 160h"
        start = -1;
      }
    }
    return runs;
  };

  engagements.forEach(eng => {
    if (view === "engagements") {
      // Engagement aggregate row — read only
      rows.push({
        key: eng.id, label: eng.name, readOnly: true, category: "empty",
        values: Array.from({ length: n }, (_, i) => i % 3 === 0 ? 10 : 0),
      });

      if (!expanded.has(eng.id)) return;
    }

    eng.roles.forEach(role => {
      rows.push({
        key: role.id, label: role.name,
        subLabel: view === "roles" ? eng.name : undefined,
        readOnly: false, category: "empty",
        indent: view === "engagements" ? 16 : 0,
        values: role.weekHours ? weeksOf(role.weekHours) : Array.from({ length: n }, () => 10),
        deadline: role.weekHours ? undefined : 11,
        roleId: role.id, bookingIndex: null, custom: !!role.weekHours,
        pills: role.weekHours && roleRow === "pill" ? runsOf(role.weekHours, role.name, role.state) : undefined,
      });

      if (!expandedRoles.has(role.id)) return;

      role.bookings.forEach((booking, bi) => {
        rows.push({
          key: `${role.id}-b${bi}`, label: booking.name,
          readOnly: false, category: "blue",
          indent: view === "engagements" ? 32 : 16,
          values: booking.weekHours ? weeksOf(booking.weekHours) : Array.from({ length: n }, (_, i) => [0,20,0,40,0,0,10,0,0,20,20,40,0,0,0,0,40,0,10,0][i] ?? 0),
          bg: "var(--palette-neutral-2)",
          roleId: role.id, bookingIndex: bi, custom: !!booking.weekHours, dashed: booking.misalignedWeeks,
        });
      });
    });
  });

  return rows;
}

function GridCalendar({
  engagements, view,
  flatRows, leftWidth, onDragStart, tbl,
  expanded, expandedRoles,
  weeks = GRID_WEEKS, roleRow = "cells", countLabel = "874 projects", onCellChange, focusWeek,
}: {
  engagements: EngagementEntry[];
  view: ViewType;
  flatRows: FlatRow[];
  leftWidth: number;
  onDragStart: (e: React.MouseEvent) => void;
  tbl: TableLayout;
  expanded: Set<string>;
  expandedRoles: Set<string>;
  weeks?: GridWeeks;
  roleRow?: "cells" | "pill";
  countLabel?: string;
  onCellChange?: (change: GridCellChange) => void;
  /** Scrolls the cells so this week column is in view (a new `n` scrolls again) */
  focusWeek?: { week: number; n: number } | null;
}) {
  const allWeeks = weeks.flatMap(m => m.weeks);
  const gridRows = buildGridRows(engagements, view, expanded, expandedRoles, allWeeks.length, roleRow);
  // The week header scrolls with the cells (the left column stays put)
  const headerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const cellW = useFitWidth(bodyRef, allWeeks.length, CELL_W);
  useEffect(() => {
    if (focusWeek) bodyRef.current?.scrollTo({ left: Math.max(0, (focusWeek.week - 2) * cellW), behavior: "smooth" });
  }, [focusWeek?.n]);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

      {/* ── Shared header row: left sort header | divider | Gantt-style month/week headers ── */}
      <div style={{ display: "flex", flexShrink: 0, minHeight: HEADER_H, borderBottom: "1px solid var(--palette-neutral-0)", background: "white" }}>
        {/* Left header — identical to Gantt */}
        <LeftHeader leftWidth={leftWidth} tbl={tbl} sort={<InputSelect value="Latest first" />} count={countLabel} />
        {/* Divider */}
        <div style={{ width: 4, flexShrink: 0, background: "var(--palette-neutral-0)" }} />
        {/* Right: month + week headers stacked */}
        <div ref={headerRef} style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
         <div style={{ width: allWeeks.length * cellW, minHeight: "100%", display: "flex", flexDirection: "column" }}>
          {/* Month row */}
          <div style={{ display: "flex", height: 24, borderBottom: "1px solid var(--palette-neutral-0)" }}>
            {weeks.map(m => (
              <div key={m.month} style={{ width: m.weeks.length * cellW, flexShrink: 0, padding: "2px 8px", borderRight: "2px solid var(--palette-neutral-0)", fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 700, color: "var(--palette-blue-0)" }}>
                {m.month}
              </div>
            ))}
          </div>
          {/* Week number row */}
          <div style={{ display: "flex", flex: 1 }}>
            {allWeeks.map((w, i) => (
              <div key={i} style={{ width: cellW, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", borderRight: "1px solid var(--palette-neutral-0)", fontFamily: "var(--font-family)", fontSize: 11, fontWeight: 700, color: "var(--palette-blue-2)" }}>
                {w}
              </div>
            ))}
          </div>
         </div>
        </div>
      </div>

      {/* ── Shared vertical scroll: left rows | divider | grid cells (the cells scroll sideways on their own, the week header follows) ── */}
      <div style={{ flex: 1, display: "flex", overflowY: "auto", overflowX: "hidden" }}>

        {/* LEFT — identical Gantt rows (same flatRows, same height ROW_H) */}
        <LeftBody rows={flatRows} leftWidth={leftWidth} tbl={tbl} />

        {/* Draggable divider — same as Gantt */}
        <div onMouseDown={onDragStart} style={{ width: 4, flexShrink: 0, cursor: "col-resize", background: "var(--palette-neutral-0)", position: "relative", userSelect: "none" }}>
          <div style={{ position: "sticky", top: "50%", transform: "translateY(-50%)" }}>
            <Divider orientation="vertical" type="draggable" />
          </div>
        </div>

        {/* RIGHT — grid data rows (one per flatRow, same ROW_H) */}
        <div ref={bodyRef} style={{ flex: 1, minWidth: 0, overflowX: "auto", overflowY: "hidden" }}
          onScroll={e => { if (headerRef.current) headerRef.current.scrollLeft = (e.target as HTMLDivElement).scrollLeft; }}>
          {gridRows.map((row, ri) => (
            <div key={row.key} style={{ position: "relative", display: "flex", width: allWeeks.length * cellW, height: flatRows[ri]?.height ?? ROW_H, borderBottom: "1px solid var(--palette-neutral-0)" }}>
              {row.pills ? (
                // Role row as a role pill (no cells): grid lines per week, the green pill over the weeks that have requested hours
                <>
                  {row.values.map((_, ci) => (
                    <div key={ci} style={{ width: cellW, flexShrink: 0, height: "100%", borderLeft: "1px solid var(--palette-neutral-0)", boxSizing: "border-box" }} />
                  ))}
                  {row.pills.map(r => (
                    <div key={r.start} style={{ position: "absolute", left: r.start * cellW, width: r.len * cellW, top: "50%", transform: "translateY(-50%)", padding: "0 2px", boxSizing: "border-box", pointerEvents: "none" }}>
                      <BookingPill category={r.category} label={r.label} hours={r.hours} />
                    </div>
                  ))}
                </>
              ) : row.values.map((val, ci) => (
                <div key={ci} style={{ width: cellW, flexShrink: 0, height: "100%" }}>
                  <BookingCell
                    value={row.custom && val === 0 ? null : val}
                    category={row.custom && row.bookingIndex !== null && val === 0 ? "empty" : row.category}
                    readOnly={row.readOnly}
                    deadline={row.deadline === ci}
                    onChange={onCellChange && row.roleId !== undefined && row.bookingIndex !== undefined
                      ? (value => onCellChange({ roleId: row.roleId!, bookingIndex: row.bookingIndex!, weekIndex: ci, value }))
                      : undefined}
                  />
                </div>
              ))}
              {/* Misalignment: a dashed orange pill outline (2px stroke, 8px radius) over the weeks of this profile row that are misaligned */}
              {row.dashed && dashedRuns(row.dashed).map(r => (
                <div key={r.start} style={{ position: "absolute", left: r.start * cellW, width: r.len * cellW, top: "50%", transform: "translateY(-50%)", padding: "0 2px", boxSizing: "border-box", pointerEvents: "none", zIndex: 2 }}>
                  <BookingPill category="misaligned" label="" />
                </div>
              ))}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

// ── Workforce data ────────────────────────────────────────────────────────────

type WorkforceBooking = {
  id: string;
  roleName: string;
  engagementName: string;
  hours: string;
  ganttPills?: GanttPill[];
  gridValues?: number[];
  /** Booking colour — drives both Gantt pill category and Grid cell dot colour */
  dotCategory?: BookingCellCategory;
};

type WorkforceProfile = {
  id: string;
  name: string;
  initials: string;
  department: string;
  birthday: string;
  utilPct: number;     // 0-100
  availHours: string;  // "428h available"
  bookings: WorkforceBooking[];
};

// Utilisation pill colour: 0% = red, 1-10% = red, 11-25% = orange, 26%+ = neutral
function utilisationStyle(pct: number): { bg: string; color: string } {
  if (pct === 0)        return { bg: "var(--palette-red-0)",    color: "white" };
  if (pct <= 10)        return { bg: "var(--palette-red-0)",    color: "white" };
  if (pct <= 25)        return { bg: "var(--palette-orange-0)", color: "var(--palette-blue-0)" };
  return                       { bg: "var(--palette-neutral-1)", color: "var(--palette-blue-0)" };
}

const WF_WEEK_N = 20; // 20 week columns

const WORKFORCE: WorkforceProfile[] = [
  {
    id: "wf1", name: "A. I Poane", initials: "AP", department: "QA", birthday: "02-09-1970",
    utilPct: 16, availHours: "428h available",
    bookings: [
      { id: "b1", roleName: "[02/09] - Role 2 CLONE", engagementName: "[02/09] - Engagement", hours: "136h",
        dotCategory: "blue" as BookingCellCategory,
        ganttPills: [
          { category: "booking-blue" as BookingPillCategory, label: "[02/09] - Role 2 CLONE", hours: "136h", startCol: 0, spanCols: 6 },
          { category: "booking-blue" as BookingPillCategory, label: "[02/09] - Role 2 CLONE", hours: "136h", startCol: 8, spanCols: 4 },
        ],
        gridValues: Array.from({ length: WF_WEEK_N }, (_, i) => i < 4 ? 10 : i < 8 ? 0 : i < 12 ? 10 : 0) },
      { id: "b2", roleName: "Test", engagementName: "", hours: "8h",
        dotCategory: undefined,
        ganttPills: [],
        gridValues: Array.from({ length: WF_WEEK_N }, () => 0) },
      { id: "b3", roleName: "Engagement with booking category", engagementName: "", hours: "188h",
        dotCategory: "blue" as BookingCellCategory,
        ganttPills: [{ category: "booking-blue" as BookingPillCategory, label: "Engagement with book...", hours: "53% (20h)", startCol: 2, spanCols: 5 }],
        gridValues: Array.from({ length: WF_WEEK_N }, (_, i) => i === 2 ? 20 : 0) },
      { id: "b4", roleName: "[02/09] - Role 1", engagementName: "[02/09] - Engagement", hours: "8h",
        dotCategory: undefined,
        ganttPills: [],
        gridValues: Array.from({ length: WF_WEEK_N }, () => 0) },
      { id: "b5", roleName: "Holiday", engagementName: "", hours: "229.5h",
        dotCategory: "purple" as BookingCellCategory,
        ganttPills: [
          { category: "booking-purple" as BookingPillCategory, label: "Holiday", hours: "229.5h", startCol: 8, spanCols: 3 },
          { category: "booking-purple" as BookingPillCategory, label: "Holiday", hours: "229.5h", startCol: 13, spanCols: 3 },
        ],
        gridValues: Array.from({ length: WF_WEEK_N }, (_, i) => i === 10 || i === 12 ? 40 : i === 14 ? 30 : 0) },
    ],
  },
  { id: "wf2",  name: "AAAa Poane",           initials: "AP", department: "Finance", birthday: "-",   utilPct: 4,  availHours: "512h available", bookings: [] },
  { id: "wf3",  name: "Aalex (New) Poane",    initials: "AP", department: "-",       birthday: "-",   utilPct: 0,  availHours: "96h available",  bookings: [] },
  { id: "wf4",  name: "Adrian Stoica",        initials: "AS", department: "-",       birthday: "-",   utilPct: 0,  availHours: "441h available", bookings: [] },
  { id: "wf5",  name: "Aide Lowe test",       initials: "AL", department: "-",       birthday: "-",   utilPct: 0,  availHours: "27.92h available", bookings: [] },
  { id: "wf6",  name: "Alessandro",           initials: "A",  department: "-",       birthday: "-",   utilPct: 0,  availHours: "508h available", bookings: [] },
  { id: "wf7",  name: "Alessandro Clayton",   initials: "AC", department: "-",       birthday: "-",   utilPct: 0,  availHours: "508h available", bookings: [] },
  { id: "wf8",  name: "Alex (empty PG) Poane",initials: "AP", department: "-",       birthday: "-",   utilPct: 0,  availHours: "508h available", bookings: [] },
  { id: "wf9",  name: "Alex Jane Doe",        initials: "AJ", department: "-",       birthday: "-",   utilPct: 0,  availHours: "508h available", bookings: [] },
  { id: "wf10", name: "Alexandra Danish",     initials: "AD", department: "-",       birthday: "-",   utilPct: 6,  availHours: "476h available", bookings: [] },
  { id: "wf11", name: "Alexandra Finnish",    initials: "AF", department: "-",       birthday: "-",   utilPct: 0,  availHours: "508h available", bookings: [] },
  { id: "wf12", name: "Alexandra French [Canada]", initials: "AF", department: "-", birthday: "-",   utilPct: 0,  availHours: "300h available", bookings: [] },
  { id: "wf13", name: "Alexandra French [France]", initials: "AF", department: "-", birthday: "-",   utilPct: 0,  availHours: "508h available", bookings: [] },
  { id: "wf14", name: "Alexandra German",     initials: "AG", department: "-",       birthday: "-",   utilPct: 0,  availHours: "506h available", bookings: [] },
  { id: "wf15", name: "Alexandra I. Poane",   initials: "AI", department: "QA",      birthday: "31-05-1996", utilPct: 0, availHours: "536h available", bookings: [] },
];

// ── Workforce Gantt row builder ───────────────────────────────────────────────

function buildWorkforceRows(
  profiles: WorkforceProfile[],
  expanded: Set<string>,
  onToggle: (id: string) => void,
  cfg: TableFieldsConfig = NO_TABLE_FIELDS,
): FlatRow[] {
  const rows: FlatRow[] = [];

  profiles.forEach(profile => {
    const pf = pickFields("profile", profileValues({ name: profile.name, department: profile.department }), cfg);
    const isExpanded = expanded.has(profile.id);
    const util = utilisationStyle(profile.utilPct);

    // Profile row
    rows.push({
      key: profile.id, ...leftProps("profile", pf, true),
      bg: "white",
      indent: 4,
      rightPills: undefined, // profile row has no Gantt pill — bookings below
      leftContent: (
        <Row gap={0} style={{ width: "100%", minWidth: 0, alignItems: "flex-start", paddingTop: 6 }}>
          <button onClick={() => onToggle(profile.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: "2px 4px 0", color: "var(--palette-blue-0)", display: "flex", alignItems: "flex-start", flexShrink: 0, transform: isExpanded ? "rotate(90deg)" : "none", transition: "transform 0.15s" }}>
            <Icon name="chevron-right" size={14} />
          </button>
          <div style={{ minWidth: 0, flex: 1 }}>
            <Row gap={6}>
              <span style={bodyBold}>{profile.name}</span>
            </Row>
            <Row gap={6} style={{ marginTop: 2 }}>
              {/* Utilisation pill */}
              <PillSimple label={`${profile.utilPct}%`} size="small" bg={util.bg} color={util.color} />
              <span style={labelCss}>{profile.availHours}</span>
            </Row>
            <InlineLine items={pf.inline} />
          </div>
        </Row>
      ),
    });

    if (!isExpanded) return;

    profile.bookings.forEach(booking => {
      const wf = pickFields("role", roleValues({ id: booking.id, name: booking.roleName, engagement: booking.engagementName, resource: profile.name }), cfg);
      rows.push({
        key: booking.id, ...leftProps("role", wf, true),
        bg: "var(--palette-neutral-2)",
        indent: 20,
        rightPills: booking.ganttPills,
        leftContent: (
          <Row gap={6} style={{ width: "100%", minWidth: 0, alignItems: "flex-start", paddingTop: 4 }}>
            {/* Role icon — bookings in workforce are role assignments */}
            <Icon name="role" size={14} style={{ color: "var(--palette-blue-0)", flexShrink: 0, marginTop: 2 }} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ ...bodyBold, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{booking.roleName}</div>
              <div style={labelCss}>{booking.hours} booked</div>
              <InlineLine items={wf.inline} />
            </div>
          </Row>
        ),
      });
    });
  });

  return rows;
}

// ── Workforce Grid ────────────────────────────────────────────────────────────

// Grid cell colour for workforce: based on booked/available ratio
function wfCellCategory(booked: number, _available: number): BookingCellCategory {
  if (booked === 0) return "empty";
  return "blue"; // simplification — could be red/orange based on ratio
}

function WorkforceGridCalendar({
  profiles, flatRows, leftWidth, onDragStart, tbl, expanded,
}: {
  profiles: WorkforceProfile[];
  flatRows: FlatRow[];
  leftWidth: number;
  onDragStart: (e: React.MouseEvent) => void;
  tbl: TableLayout;
  expanded: Set<string>;
}) {
  // Build grid rows aligned to flatRows
  const gridData: { values: number[]; readOnly: boolean; bg?: string; dotCategory?: BookingCellCategory }[] = [];

  profiles.forEach(profile => {
    // Profile header row — read-only aggregate
    gridData.push({ values: Array.from({ length: WF_WEEK_N }, (_, i) => i % 4 === 0 ? 0 : 38), readOnly: true });

    if (!expanded.has(profile.id)) return;

    profile.bookings.forEach(booking => {
      gridData.push({
        values: booking.gridValues ?? Array.from({ length: WF_WEEK_N }, () => 0),
        readOnly: false,
        bg: "var(--palette-neutral-2)",
        // Dot colour matches the Gantt pill category for this booking
        dotCategory: booking.dotCategory,
      });
    });
  });

  const WF_WEEKS_DATA = [
    { month: "Oct 2026", weeks: ["W40","W41","W42","W43","W44"] },
    { month: "Nov 2026", weeks: ["W45","W46","W47","W48"] },
    { month: "Dec 2026", weeks: ["W49","W50","W51","W52"] },
    { month: "Jan 2027", weeks: ["W1","W2","W3","W4"] },
    { month: "Feb 2027", weeks: ["W5","W6","W7","W8"] },
    { month: "Mar 2027", weeks: ["W9","W10","W11","W12"] },
    { month: "Apr 2027", weeks: ["W13"] },
  ];
  const allWfWeeks = WF_WEEKS_DATA.flatMap(m => m.weeks);
  const wfScrollRef = useRef<HTMLDivElement>(null);
  const cellW = useFitWidth(wfScrollRef, allWfWeeks.length, CELL_W, leftWidth + 4);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Header row: left sort | divider | month/week headers */}
      <div style={{ display: "flex", flexShrink: 0, minHeight: HEADER_H, borderBottom: "1px solid var(--palette-neutral-0)", background: "white" }}>
        <LeftHeader leftWidth={leftWidth} tbl={tbl} sort={<InputSelect value="A-Z" />} count="274 profiles" />
        <div style={{ width: 4, flexShrink: 0, background: "var(--palette-neutral-0)" }} />
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", height: 24, borderBottom: "1px solid var(--palette-neutral-0)" }}>
            {WF_WEEKS_DATA.map(m => (
              <div key={m.month} style={{ width: m.weeks.length * cellW, flexShrink: 0, padding: "2px 8px", borderRight: "2px solid var(--palette-neutral-0)", fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 700, color: "var(--palette-blue-0)" }}>
                {m.month}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flex: 1 }}>
            {allWfWeeks.map((w, i) => (
              <div key={i} style={{ width: cellW, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", borderRight: "1px solid var(--palette-neutral-0)", fontFamily: "var(--font-family)", fontSize: 11, fontWeight: 700, color: "var(--palette-blue-2)" }}>
                {w}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Single shared scroll */}
      <div ref={wfScrollRef} style={{ flex: 1, display: "flex", overflowY: "auto", overflowX: "auto" }}>
        {/* LEFT — same flatRows */}
        <LeftBody rows={flatRows} leftWidth={leftWidth} tbl={tbl} />
        {/* Draggable divider */}
        <div onMouseDown={onDragStart} style={{ width: 4, flexShrink: 0, cursor: "col-resize", background: "var(--palette-neutral-0)", position: "relative", userSelect: "none" }}>
          <div style={{ position: "sticky", top: "50%", transform: "translateY(-50%)" }}>
            <Divider orientation="vertical" type="draggable" />
          </div>
        </div>
        {/* RIGHT — BookingCell grid */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {gridData.map((row, ri) => (
            <div key={ri} style={{ display: "flex", height: flatRows[ri]?.height ?? ROW_H, borderBottom: "1px solid var(--palette-neutral-0)", background: row.bg ?? "white" }}>
              {row.values.map((val, ci) => (
                <div key={ci} style={{ width: cellW, flexShrink: 0, height: "100%" }}>
                  <BookingCell
                    value={val}
                    // If this booking has a colour (from Gantt pill), use it for the dot.
                    // Otherwise fall back to "empty" when value is 0, or "blue" when non-zero.
                    category={row.dotCategory ?? (val > 0 ? "blue" : "empty")}
                    readOnly={row.readOnly}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Booking Engine Screen ─────────────────────────────────────────────────────

export type BookingEngineScreenProps = {
  view?: ViewType;
  calendar?: CalendarType;
  panel?: "projects" | "workforce";
  /** Projects shown (default: the sample projects). Roles / bookings can bring weekHours, misaligned and misalignedWeeks for the Grid. */
  engagements?: EngagementEntry[];
  /** Grid: month + week columns (default: Jan–May 2026) */
  weeks?: GridWeeks;
  /** Grid role row: editable hour cells (default) or a green role pill over the weeks that have requested hours */
  roleRow?: "cells" | "pill";
  /** Grid: a cell was edited (role row = requested hours, profile rows = hours booked) */
  onCellChange?: (change: GridCellChange) => void;
  /** "Filters applied" row under the toolbar (none by default) */
  filters?: AppliedFilter[];
  onRemoveFilter?: (id: string) => void;
  onClearFilters?: () => void;
  /** Engagements / roles that start expanded (default: the sample's "e2" / "r2"); lets a prototype open on its own roles with the profile rows showing */
  initialExpanded?: { engagements?: string[]; roles?: string[] };
  /** The Filter icon button of the toolbar was clicked (e.g. a prototype applies a filter straight away instead of opening the drawer) */
  onFilter?: () => void;
  /** Gantt: first Monday ("YYYY-MM-DD") of the 28 days shown: week labels, day labels and the date range follow it (default 31 Aug 2026) */
  ganttFrom?: string;
  /** Counter at the top-left of the calendar, Grid and Gantt (default "874 projects") */
  countLabel?: string;
  /** Gantt: the role row's pill shows the role's title with its requested hours below (e.g. "Requested 80h"), as in the BookingPill Role story. Default: true; false hides the text */
  rolePillText?: boolean;
  /**
   * Table properties: the fields of engagements, roles and profiles the left table shows, as table columns or inline (default: none, only the titles).
   * The list button of the left header opens the Table properties panel; applying it changes the table.
   */
  tableProperties?: TableFieldsConfig;
  /** A field was changed in the Table properties panel */
  onTableProperties?: (config: TableFieldsConfig) => void;
  /** Booking Module preferences (the Preferences icon at the top right opens the panel). Default: DEFAULT_BOOKING_ENGINE_PREFERENCES */
  preferences?: BookingEnginePreferences;
  /** A preference was changed in the Booking Module preferences panel */
  onPreferences?: (preferences: BookingEnginePreferences) => void;
  /** Navbar item clicked */
  onNavigate?: (id: string) => void;
  avatarInitials?: string;
};

export function BookingEngineScreen({
  view: initialView = "engagements", calendar: initialCalendar = "gantt", panel: initialPanel = "projects",
  engagements = ENGAGEMENTS, weeks, roleRow, onCellChange, filters, onRemoveFilter, onClearFilters, onFilter, initialExpanded, ganttFrom, countLabel, rolePillText, tableProperties, onTableProperties, preferences: initialPreferences, onPreferences, onNavigate, avatarInitials,
}: BookingEngineScreenProps) {
  const gantt = ganttFrom ? ganttWeeksFrom(ganttFrom) : { weeks: WEEKS, range: "31-08-2026 - 27-09-2026" };
  const [panel,    setPanel]    = useState<"projects" | "workforce">(initialPanel);
  const [view,     setView]     = useState<ViewType>(initialView);
  const [calendar, setCalendar] = useState<CalendarType>(initialCalendar);
  const [wfView,   setWfView]   = useState<WfView>("bookings");
  const [wfMetric, setWfMetric] = useState<WfMetric>("total-hours");
  const [activeMainTab, setActiveMainTab]   = useState("overview");
  const [search, setSearch] = useState("");
  // Applied filters: the host controls them when it passes onRemoveFilter (prototypes); otherwise the screen manages them itself,
  // so the pills always have their remove cross and "Clear all"
  const [ownFilters, setOwnFilters] = useState<AppliedFilter[]>(filters ?? []);
  const shownFilters = onRemoveFilter ? (filters ?? []) : ownFilters;
  const removeFilter = (id: string) => (onRemoveFilter ? onRemoveFilter(id) : setOwnFilters(f => f.filter(x => x.id !== id)));
  const clearFilters = () => (onClearFilters ? onClearFilters() : setOwnFilters([]));
  const [expanded, setExpanded]             = useState<Set<string>>(new Set(initialExpanded?.engagements ?? ["e2"]));
  const [expandedRoles, setExpandedRoles]   = useState<Set<string>>(new Set(initialExpanded?.roles ?? ["r2"]));
  const [page, setPage]                     = useState(1);
  // Table properties: which fields show in the left table (table column / inline), set in the side panel
  const [tableCfg,   setTableCfg]           = useState<TableFieldsConfig>(tableProperties ?? NO_TABLE_FIELDS);
  // Opens wide enough for the table columns (still resizable)
  const [leftWidth, setLeftWidth]           = useState(() => (hasTableColumns(tableCfg) ? Math.min(Math.max(420, tableWidth(tableCfg)), MAX_AUTO_LEFT) : 420));
  const [propsOpen,  setPropsOpen]          = useState(false);
  const [prefsOpen,  setPrefsOpen]          = useState(false);
  const [prefs,      setPrefs]              = useState<BookingEnginePreferences>(initialPreferences ?? DEFAULT_BOOKING_ENGINE_PREFERENCES);
  const [leftScroll, setLeftScroll]         = useState(0);
  const [isDragging, setIsDragging]         = useState(false);
  const [ganttColW,  setGanttColW]          = useState(GANTT_COL_DEFAULT);
  const [misRole,    setMisRole]            = useState<string | null>(null);        // role whose Misalignments panel is open
  const [focusWeek,  setFocusWeek]          = useState<{ week: number; n: number } | null>(null);
  const [overKey,    setOverKey]            = useState<{ roleId: string; bi: number } | null>(null);   // booking whose Overbookings panel is open
  const openMisalignment = (roleId: string) => setMisRole(roleId);
  const openOverbooking = (roleId: string, bi: number) => setOverKey({ roleId, bi });

  // ── Timeline minimap state ────────────────────────────────────────────────
  const [thumbLeft, setThumbLeft] = useState(0);
  const ganttScrollRef = useRef<HTMLDivElement>(null);

  // Derived: thumb width = viewport/totalWidth ratio
  const ganttTotalW = ganttColW * GANTT_TOTAL_COLS;

  // Recompute thumb size + position from scroll state
  const onGanttScroll = useCallback(() => {
    const el = ganttScrollRef.current;
    if (!el) return;
    const scrollable = el.scrollWidth - el.clientWidth;
    const ratio = scrollable > 0 ? el.scrollLeft / scrollable : 0;
    const tw = Math.min(100, (el.clientWidth / el.scrollWidth) * 100);
    setThumbLeft(ratio * (100 - tw));
  }, []);

  // Thumb width derived from current colW (recalculated on render via ref)
  const getThumbWidth = () => {
    const el = ganttScrollRef.current;
    if (!el || el.scrollWidth === 0) return 30;
    return Math.min(100, (el.clientWidth / el.scrollWidth) * 100);
  };

  // Drag thumb body → scroll gantt
  const onThumbDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    const track = (e.currentTarget as HTMLElement).closest<HTMLElement>("[data-minimap-track]");
    if (!track) return;
    const trackW    = track.getBoundingClientRect().width;
    const startX    = e.clientX;
    const tw        = getThumbWidth();
    const startLeft = thumbLeft;
    const onMove = (me: MouseEvent) => {
      const dx      = me.clientX - startX;
      const newLeft = Math.max(0, Math.min(100 - tw, startLeft + (dx / trackW) * 100));
      setThumbLeft(newLeft);
      const el = ganttScrollRef.current;
      if (el) {
        const ratio = newLeft / Math.max(1, 100 - tw);
        el.scrollLeft = ratio * (el.scrollWidth - el.clientWidth);
      }
    };
    const onUp = () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  // Drag left handle → zoom out (increase colW = wider columns = scroll to left)
  const onLeftHandleDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const track = (e.currentTarget as HTMLElement).closest<HTMLElement>("[data-minimap-track]");
    if (!track) return;
    const trackW   = track.getBoundingClientRect().width;
    const startX   = e.clientX;
    const startColW = ganttColW;
    const onMove = (me: MouseEvent) => {
      // dragging left = zoom out (smaller colW), dragging right = zoom in (larger colW)
      const dx = me.clientX - startX;
      const newColW = Math.max(GANTT_COL_MIN, Math.min(GANTT_COL_MAX, startColW - Math.round(dx / (trackW / GANTT_TOTAL_COLS))));
      setGanttColW(newColW);
      setTimeout(onGanttScroll, 0);
    };
    const onUp = () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  // Drag right handle → zoom in (decrease colW = narrower columns = more visible)
  const onRightHandleDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const track = (e.currentTarget as HTMLElement).closest<HTMLElement>("[data-minimap-track]");
    if (!track) return;
    const trackW   = track.getBoundingClientRect().width;
    const startX   = e.clientX;
    const startColW = ganttColW;
    const onMove = (me: MouseEvent) => {
      const dx = me.clientX - startX;
      const newColW = Math.max(GANTT_COL_MIN, Math.min(GANTT_COL_MAX, startColW + Math.round(dx / (trackW / GANTT_TOTAL_COLS))));
      setGanttColW(newColW);
      setTimeout(onGanttScroll, 0);
    };
    const onUp = () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const toggleEng  = (id: string) => setExpanded(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const toggleRole = (id: string) => setExpandedRoles(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const onDragStart = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    const startX = e.clientX;
    const startW = leftWidth;
    const onMove = (me: MouseEvent) => setLeftWidth(Math.max(200, Math.min(MAX_AUTO_LEFT, startW + me.clientX - startX)));
    const onUp   = () => { setIsDragging(false); window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const MAIN_TABS = [
    { id: "overview",  label: "Overview"  },
    { id: "approvals", label: "Approvals" },
  ];

  const [expandedWf, setExpandedWf] = useState<Set<string>>(new Set(["wf1"]));
  const toggleWf = (id: string) => setExpandedWf(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const projectsFlatRows = view === "roles"
    ? buildRolesRows(engagements, expandedRoles, toggleRole, openMisalignment, openOverbooking, tableCfg)
    : buildRows(engagements, expanded, expandedRoles, toggleEng, toggleRole, openMisalignment, openOverbooking, tableCfg);

  const workforceFlatRows = buildWorkforceRows(WORKFORCE, expandedWf, toggleWf, tableCfg);

  const flatRows = panel === "workforce" ? workforceFlatRows : projectsFlatRows;

  // Table columns are named after the view's root row type; the other row types fill them by position
  const rootKind: RowKind = panel === "workforce" ? "profile" : view === "roles" ? "role" : "engagement";
  const tbl: TableLayout = {
    cfg: tableCfg,
    headers: tableCfg[rootKind].table.map(id => FIELD_CATALOG[rootKind].find(d => d.id === id)?.label ?? id),
    titleLabel: TITLE_LABEL[rootKind],
    rootKind,
    scrollX: leftScroll,
    onScrollX: setLeftScroll,
    onOpenProperties: () => setPropsOpen(true),
  };
  // Every change in the panel applies straight away (no Apply button)
  const changeTableProperties = (tabs: Parameters<typeof tabsToConfig>[0]) => {
    const cfg = tabsToConfig(tabs);
    setTableCfg(cfg);
    // Make room for the columns (the panel stays resizable)
    if (hasTableColumns(cfg) && tableWidth(cfg) > leftWidth) setLeftWidth(Math.min(tableWidth(cfg), MAX_AUTO_LEFT));
    onTableProperties?.(cfg);
  };

  // Workforce: wfView drives the calendar type (bookings = gantt pills, grid = BookingCell)
  const effectiveCalendar: CalendarType = panel === "workforce"
    ? (wfView === "grid" ? "grid" : "gantt")
    : calendar;
  // Gantt column width: the zoomed width, stretched so the days fill the calendar on a wide screen (no blank space to the right).
  // The scroll area only exists while the Gantt shows, so the calendar type is a dependency.
  const ganttFitW = useFitWidth(ganttScrollRef, GANTT_TOTAL_COLS, ganttColW, leftWidth + 4, effectiveCalendar);

  return (
    <div style={{ display: "flex", height: "var(--ips-vh, 100vh)", overflow: "hidden", background: "var(--palette-neutral-2)", cursor: isDragging ? "col-resize" : undefined }}>
      <Navbar activeId="booking" onSelect={onNavigate} avatarInitials={avatarInitials} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>

        {/* ── Row 1: Header + date range pill + info + utilisation dropdown + chart ── */}
        <div style={{ padding: "16px 24px 0", flexShrink: 0 }}>
          <SB>
            <Header size="page" title="Booking Engine" />
            {/* Top-right: white container, no border, no shadow, 8px padding, hugs content */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "white", borderRadius: "var(--radius-md)", padding: 8 }}>
              {/* Date range pill */}
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 36, border: "1px solid var(--palette-neutral-0)", borderRadius: "var(--radius-md)", padding: "0 12px", background: "white", cursor: "pointer" }}>
                <span style={{ ...bodyBold, color: "var(--palette-blue-0)", whiteSpace: "nowrap" }}>30-09-2026 - 30-12-2026</span>
                <Icon name="calendar" size={16} style={{ color: "var(--palette-blue-0)", flexShrink: 0 }} />
              </div>
              {/* Info icon */}
              <Button kind="iconTertiary" size="regular" title="Info"><Icon name="info" size={16} /></Button>
              {/* Workforce Utilisation — InputSelect, hug width */}
              <span style={{ display: "inline-block", width: "max-content" }}>
                <InputSelect value="4% Workforce Utilization" />
              </span>
              {/* Preferences icon button */}
              <Button kind="icon" size="regular" title="Preferences" onClick={() => setPrefsOpen(true)}>
                <Icon name="preferences" size={16} />
              </Button>
            </div>
          </SB>
        </div>

        {/* ── Row 2: Overview | Approvals tabs ── */}
        <div style={{ padding: "8px 24px 0", flexShrink: 0 }}>
          <Navigation orientation="horizontal" tabs={MAIN_TABS} activeId={activeMainTab} onChange={setActiveMainTab} />
        </div>

        {/* ── Row 3 (full width): Search (as wide as the left column) + applied filters right next to it | filter icons + view selector at the end ── */}
        <div style={{ display: "flex", alignItems: "center", flexShrink: 0, padding: "8px 24px" }}>
          <SearchFilter
            search={search} onSearchChange={setSearch}
            searchWidth={leftWidth - 8}
            filters={shownFilters} onRemoveFilter={removeFilter} onClearFilters={clearFilters}
            actions={
              <>
                <Button kind="icon" size="regular" title="Filter" onClick={onFilter}><Icon name={shownFilters.length > 0 ? "filter-applied" : "filter"} size={16} /></Button>
                <Button kind="icon" size="regular" title="Tag"><Icon name="tag" size={16} /></Button>
                <Button kind="icon" size="regular" title="Split"><Icon name="split" size={16} /></Button>
                <Button kind="icon" size="regular" title="Add"><Icon name="add" size={16} /></Button>
                {panel === "workforce"
                  ? <WorkforceViewSelector wfView={wfView} wfMetric={wfMetric} onWfView={setWfView} onWfMetric={setWfMetric} />
                  : <ProjectsViewSelector view={view} calendar={calendar} onView={setView} onCalendar={setCalendar} />
                }
              </>
            }
          />
        </div>

        {/* ── Row 4 (full width): Projects/Workforce | Today ← date range → | Custom — all one line ──
            White background, sitting right on top of the calendar container below (no grey gap). */}
        <div style={{ display: "flex", alignItems: "center", flexShrink: 0, padding: "4px 24px", background: "white" }}>
          {/* Projects / Workforce tabs — active one gets neutral-1 bg */}
          <div style={{ width: leftWidth, flexShrink: 0, display: "flex", alignItems: "center", gap: 4, paddingRight: 8, paddingLeft: 4 }}>
            <button onClick={() => setPanel("projects")} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, height: 36, background: panel === "projects" ? "var(--palette-neutral-1)" : "none", border: "none", borderRadius: "var(--radius-md)", cursor: "pointer", fontFamily: "var(--font-family)", fontSize: 14, fontWeight: panel === "projects" ? 700 : 400, color: panel === "projects" ? "var(--palette-blue-0)" : "var(--palette-blue-2)" }}>
              <Icon name="engagement" size={16} style={{ color: panel === "projects" ? "var(--palette-blue-0)" : "var(--palette-blue-2)" }} />
              Projects
            </button>
            <button onClick={() => setPanel("workforce")} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, height: 36, background: panel === "workforce" ? "var(--palette-neutral-1)" : "none", border: "none", borderRadius: "var(--radius-md)", cursor: "pointer", fontFamily: "var(--font-family)", fontSize: 14, fontWeight: panel === "workforce" ? 700 : 400, color: panel === "workforce" ? "var(--palette-blue-0)" : "var(--palette-blue-2)" }}>
              <Icon name="profiles" size={16} style={{ color: panel === "workforce" ? "var(--palette-blue-0)" : "var(--palette-blue-2)" }} />
              Workforce
            </button>
          </div>
          {/* Today ← date range → — centred in the Gantt area | Custom flush right */}
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8 }}>
            {/* Today button — left */}
            <Button kind="secondary" size="regular">Today</Button>
            {/* Date nav group — centred */}
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Button kind="iconTertiary" size="regular" title="Previous"><Icon name="chevron-left" size={16} /></Button>
              <span style={bodyBold}>{gantt.range}</span>
              <Button kind="iconTertiary" size="regular" title="Next"><Icon name="chevron-right" size={16} /></Button>
            </div>
            {/* Custom dropdown — right */}
            <span style={{ display: "inline-block", width: "max-content" }}>
              <InputSelect value="Custom (28 days)" />
            </span>
          </div>
        </div>

        {/* ── Content area — Gantt or Grid ── */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden", background: "white", borderTop: "1px solid var(--palette-neutral-0)" }}>
          {panel === "workforce" && effectiveCalendar === "grid" ? (
            /* ── Workforce Grid ── */
            <WorkforceGridCalendar profiles={WORKFORCE} flatRows={flatRows} leftWidth={leftWidth} onDragStart={onDragStart} tbl={tbl} expanded={expandedWf} />
          ) : effectiveCalendar === "grid" ? (
            /* ── Projects Grid ── */
            <GridCalendar engagements={engagements} view={view} flatRows={flatRows} leftWidth={leftWidth} onDragStart={onDragStart} tbl={tbl} expanded={expanded} expandedRoles={expandedRoles} weeks={weeks} roleRow={roleRow} countLabel={countLabel} onCellChange={onCellChange} focusWeek={focusWeek} />
          ) : (
            /* ── Gantt calendar ── */
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

              {/* Sticky header row */}
              <div style={{ display: "flex", flexShrink: 0, minHeight: HEADER_H, borderBottom: "1px solid var(--palette-neutral-0)", background: "white" }}>
                <LeftHeader leftWidth={leftWidth} tbl={tbl} sort={<InputSelect value={panel === "workforce" ? "A-Z" : "Latest first"} />} count={panel === "workforce" ? "274 profiles" : (countLabel ?? "874 projects")} />
                <div style={{ width: 4, flexShrink: 0, background: "var(--palette-neutral-0)" }} />
                {/* Header gantt area — overflow hidden, synced via scroll */}
                <div id="gantt-hdr" style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
                  <GanttHeader colW={ganttFitW} weeks={gantt.weeks} from={ganttFrom ?? "2026-08-31"} />
                </div>
              </div>

              {/* Single shared scroll */}
              <div
                ref={ganttScrollRef}
                onScroll={e => {
                  onGanttScroll();
                  const hdr = document.getElementById("gantt-hdr");
                  if (hdr) hdr.scrollLeft = (e.target as HTMLDivElement).scrollLeft;
                }}
                style={{ flex: 1, overflowY: "auto", overflowX: "auto", display: "flex" }}
              >
                {/* Left label column — fixed, no horizontal scroll */}
                <LeftBody rows={flatRows} leftWidth={leftWidth} tbl={tbl} style={{ position: "sticky", left: 0, zIndex: 1, background: "white" }} />
                <div onMouseDown={onDragStart} style={{ width: 4, flexShrink: 0, cursor: "col-resize", background: "var(--palette-neutral-0)", position: "sticky", left: leftWidth, zIndex: 1, userSelect: "none" }}>
                  <div style={{ position: "sticky", top: "50%", transform: "translateY(-50%)" }}>
                    <Divider orientation="vertical" type="draggable" />
                  </div>
                </div>
                <div style={{ flexShrink: 0 }}>
                  {flatRows.map(row => (
                    <GanttRow key={row.key} height={row.height} pills={row.rightPills} colW={ganttFitW} rolePillText={rolePillText} />
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>

        {/* ── Bottom bar: Pagination centred in left-panel width | timeline minimap in Gantt width ── */}
        <div style={{
          display: "flex", alignItems: "stretch",
          background: "white", borderTop: "1px solid var(--palette-neutral-0)",
          boxShadow: "0 -2px 6px rgba(27,72,195,0.2)",
          flexShrink: 0,
        }}>
          {/* Left section — pagination centred within left panel width */}
          <div style={{ width: leftWidth, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: "8px" }}>
            <Pagination total={59} current={page} onChange={setPage} />
          </div>
          {/* Divider spacer */}
          <div style={{ width: 4, flexShrink: 0, background: "var(--palette-neutral-0)" }} />
          {/* Right section — interactive timeline minimap */}
          <div style={{ flex: 1, display: "flex", alignItems: "stretch", padding: "0 8px" }}>
            <div
              data-minimap-track
              style={{ flex: 1, background: "white", position: "relative", cursor: "default", display: "flex", alignItems: "center" }}
            >
              {/* Dots background */}
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-around", padding: "0 8px", pointerEvents: "none" }}>
                {Array.from({ length: 48 }).map((_, i) => (
                  <div key={i} style={{ width: 3, height: 3, borderRadius: "50%", background: "var(--palette-neutral-0)", flexShrink: 0 }} />
                ))}
              </div>
              {/* Draggable thumb */}
              <div
                onMouseDown={onThumbDrag}
                style={{
                  position: "absolute", top: 2, bottom: 2,
                  left: `${thumbLeft}%`, width: `${Math.min(100 - thumbLeft, getThumbWidth())}%`,
                  background: "var(--palette-neutral-1)",
                  border: "2px solid var(--palette-neutral-3)",
                  borderRadius: "var(--radius-sm)",
                  display: "flex", alignItems: "stretch",
                  cursor: "grab", userSelect: "none",
                }}
              >
                {/* Left handle — zoom out */}
                <div
                  onMouseDown={onLeftHandleDrag}
                  style={{ width: 14, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 3, cursor: "col-resize" }}
                >
                  <div style={{ width: 2, height: "50%", background: "var(--palette-blue-2)", borderRadius: 1 }} />
                  <div style={{ width: 2, height: "50%", background: "var(--palette-blue-2)", borderRadius: 1 }} />
                </div>
                <div style={{ flex: 1 }} />
                {/* Right handle — zoom in */}
                <div
                  onMouseDown={onRightHandleDrag}
                  style={{ width: 14, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 3, cursor: "col-resize" }}
                >
                  <div style={{ width: 2, height: "50%", background: "var(--palette-blue-2)", borderRadius: 1 }} />
                  <div style={{ width: 2, height: "50%", background: "var(--palette-blue-2)", borderRadius: 1 }} />
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Table properties: opened by the list button of the left header */}
      <TablePropertiesSidePanel
        open={propsOpen}
        onClose={() => setPropsOpen(false)}
        data={{ variant: "be", tabs: configToTabs(tableCfg), onChange: changeTableProperties }}
      />

      {/* Booking Module preferences: opened by the Preferences icon at the top right */}
      <BookingEnginePreferencesSidePanel
        open={prefsOpen}
        onClose={() => setPrefsOpen(false)}
        preferences={prefs}
        onChange={p => { setPrefs(p); onPreferences?.(p); }}
      />

      {/* Misalignments panel: opened by the misalignment icon of a role or of one of its bookings */}
      {(() => {
        const role = misRole ? engagements.flatMap(e => e.roles).find(r => r.id === misRole) : undefined;
        const m = role?.misalignment;
        const data = m && {
          ...m,
          ranges: m.ranges.map(r => ({
            ...r,
            onShow: () => { setMisRole(null); if (r.weekStart !== undefined) setFocusWeek({ week: r.weekStart, n: Date.now() }); r.onShow?.(); },
          })),
        };
        return <MisalignmentSidePanel open={!!data} onClose={() => setMisRole(null)} data={data} />;
      })()}

      {/* Overbookings panel: opened by the warning icon of a booking (profile row) */}
      {(() => {
        const role = overKey ? engagements.flatMap(e => e.roles).find(r => r.id === overKey.roleId) : undefined;
        const o = overKey ? role?.bookings[overKey.bi]?.overbooking : undefined;
        const data = o && {
          ...o,
          ranges: o.ranges.map(r => ({
            ...r,
            onShow: () => { setOverKey(null); if (r.weekStart !== undefined) setFocusWeek({ week: r.weekStart, n: Date.now() }); r.onShow?.(); },
          })),
        };
        return <OverbookingSidePanel open={!!data} onClose={() => setOverKey(null)} data={data} />;
      })()}
    </div>
  );
}
