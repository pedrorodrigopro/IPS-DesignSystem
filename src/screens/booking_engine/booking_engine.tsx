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

import { useState, useRef, useCallback, useEffect, createContext, useContext } from "react";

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
import { Toggle }       from "../../components/toggle/toggle";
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
import { RolePanel } from "../role/role_panel";
import { EngagementPanel } from "../engagement/engagement_panel";
import type { BookingEnginePreferences } from "../../components/side_panel/booking_engine_preferences_side_panel";
import {
  COL_MAX, COL_MIN, COL_W, MAX_AUTO_LEFT, NO_TABLE_FIELDS, TITLE_DRAG_MIN, ROW_H, HEADER_H, TITLE_LABEL, FIELD_CATALOG,
  InlineLine, LeftBody, LeftHeader, configToTabs, engagementValues, hasTableColumns, pickFields, profileValues, roleValues, rowHeight, tableWidth, tabsToConfig,
} from "./table_fields";
import type { LeftRowData, RowKind, TableFieldsConfig, TableLayout } from "./table_fields";
import { TimelineHeader, ganttHeaderModel, groupMonths, p2, TIMELINE_DAYS, useTimeline, weekLabelMonday, addDays } from "./timeline";
import { applyHours, bookingHoursKey, roleHoursKey, roleModel, sumHours } from "./hours_model";
import type { HoursEdits } from "./hours_model";
import type { HeaderMode, MonthSpan } from "./timeline";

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

// The vertical divider between the left table and the calendar: the header row piece and the rows piece are one drag target. Hovering or dragging either turns the whole line blue (IPS draggable divider hover).
const DividerCtx = createContext<{ onDragStart: (e: React.MouseEvent) => void; hot: boolean; setHover: (h: boolean) => void } | null>(null);

// Screen panels (screenPanels): the titles of engagements and roles in the left table open their screen in a side panel
type ScreenOpeners = { role: (id: string) => void; engagement: (id: string) => void } | null;
const ScreenOpenCtx = createContext<ScreenOpeners>(null);

/** The title of an engagement / role row: plain text, or (with screen panels on) a link that opens the Role / Engagement panel */
function TitleLink({ kind, id, style, children }: { kind: "role" | "engagement"; id: string; style: React.CSSProperties; children: React.ReactNode }) {
  const open = useContext(ScreenOpenCtx);
  const [hover, setHover] = useState(false);
  if (!open) return <div style={style}>{children}</div>;
  const go = (e: React.SyntheticEvent) => { e.stopPropagation(); open[kind](id); };
  return (
    <div
      role="link" tabIndex={0} title={kind === "role" ? "Open role" : "Open engagement"}
      onClick={go} onKeyDown={e => { if (e.key === "Enter") go(e); }}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ ...style, cursor: "pointer", ...(hover ? { textDecoration: "underline", color: "var(--palette-primary-0)" } : null) }}
    >{children}</div>
  );
}
function ColDivider({ handle = true, style }: { handle?: boolean; style?: React.CSSProperties }) {
  const c = useContext(DividerCtx)!;
  return (
    <div
      onMouseDown={c.onDragStart} onMouseEnter={() => c.setHover(true)} onMouseLeave={() => c.setHover(false)}
      style={{ width: 4, flexShrink: 0, cursor: "col-resize", userSelect: "none", position: "relative", transition: "background-color 0.15s ease", background: c.hot ? "var(--palette-primary-0)" : "var(--palette-neutral-0)", ...style }}
    >
      {handle && (
        <div style={{ position: "sticky", top: "50%", transform: "translateY(-50%)" }}>
          <Divider orientation="vertical" type="draggable" isHovered={c.hot} />
        </div>
      )}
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

// The Gantt timeline is 26 weeks (182 days) from a Monday; the calendar shows part of it (see ./timeline for how the header follows what is in view).
// colW = px per day. What each column says depends on the zoom: "Mo 31" (day), "31" (day number) or the first day of the week.
/** colW = px per header column (a day, a week or a month, whatever the mode shows) */
function GanttHeader({ colW, mode, start }: { colW: number; mode: HeaderMode; start: Date }) {
  const { months, labels } = ganttHeaderModel(start, mode);
  return <TimelineHeader months={months} labels={labels} colW={colW} />;
}

// ── Gantt row ─────────────────────────────────────────────────────────────────

// Each Gantt row aligns with a left-panel row (60px height)
// Pills are positioned absolutely across the day columns
const GANTT_TOTAL_COLS = TIMELINE_DAYS; // 26 weeks of days
const GANTT_COL_DEFAULT = 48;           // px per day: 28 days on a 1440px screen

// Vertical lines every `u` px (the last px of each column)
const gridLines = (u: number) => `repeating-linear-gradient(90deg, transparent 0, transparent ${u - 1}px, var(--palette-neutral-0) ${u - 1}px, var(--palette-neutral-0) ${u}px)`;

function GanttRow({ height = 60, pills, colW, gridUnit, rolePillText = true, dashed }: {
  height?: number;
  pills?: { category: BookingPillCategory; label: string; hours?: string; startCol: number; spanCols: number }[];
  colW?: number;
  /** px between the vertical lines: one day, or one week when the header shows weeks */
  gridUnit?: number;
  /** Week columns the booking is misaligned in: a dashed outline over each run of them */
  dashed?: number[];
  /** Role pills show the role's title and requested hours (the BookingPill "Role" story), never a plain bar. Pass false only to hide the text. */
  rolePillText?: boolean;
}) {
  const totalCols = GANTT_TOTAL_COLS;
  const cw = colW ?? GANTT_COL_DEFAULT;
  const totalW = cw * totalCols;
  return (
    <div style={{ position: "relative", height, borderBottom: "1px solid var(--palette-neutral-0)", display: "flex", width: totalW, minWidth: totalW, backgroundImage: gridLines(gridUnit ?? cw) }}>
      {/* Misalignment: a dashed orange outline over the weeks of this booking that differ from what the role requests */}
      {dashed && dashedRuns(dashed).map(r => (
        <div key={`d${r.start}`} style={{ position: "absolute", left: r.start * 7 * cw, width: r.len * 7 * cw, top: "50%", transform: "translateY(-50%)", padding: "0 2px", boxSizing: "border-box", pointerEvents: "none", zIndex: 2 }}>
          <BookingPill category="misaligned" label="" />
        </div>
      ))}
      {/* Booking pills */}
      {pills?.map((pill, i) => (
        <div key={i} style={{
          position: "absolute",
          left: pill.startCol * cw,
          width: pill.spanCols * cw,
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

// ── Weekly / Monthly: the hours of a row as cells ──────────────────────────────

/** One row of the Weekly / Monthly calendar: a BookingCell per week (or per month, the sum of its weeks). Typing in a month cell spreads the value over the month's weeks. */
function HoursCellsRow({ row, height, scale, colW, monthGroups, onEdit }: {
  row: FlatRow; height: number; scale: "daily" | "weekly" | "monthly"; colW: number;
  monthGroups: { start: number; n: number }[];
  onEdit: (edit: NonNullable<RowCells["edit"]>, weeks: number[]) => void;
}) {
  const weeks = TIMELINE_DAYS / 7;
  const cells = row.cells;
  const values = Array.from({ length: weeks }, (_, w) => cells?.values[w] ?? 0);
  // Daily: a week's hours are spread over its five working days (Monday to Friday); a weekend cell is empty and read-only
  const cols = scale === "weekly" ? values
    : scale === "daily" ? Array.from({ length: TIMELINE_DAYS }, (_, d) => (d % 7 < 5 ? Math.round(values[Math.floor(d / 7)] / 5 * 10) / 10 : 0))
    : monthGroups.map(g => values.slice(g.start, g.start + g.n).reduce((a, b) => a + b, 0));
  const commit = (i: number, n: number) => {
    if (!cells?.edit) return;
    const next = [...values];
    if (scale === "weekly") next[i] = n;
    else if (scale === "daily") next[Math.floor(i / 7)] = Math.round(n * 5);   // a day's hours apply to the five working days of its week
    else {
      const g = monthGroups[i], base = Math.floor(n / g.n), rem = n - base * g.n;
      for (let j = 0; j < g.n; j++) next[g.start + j] = base + (j < rem ? 1 : 0);
    }
    onEdit(cells.edit, next);
  };
  return (
    <div style={{ position: "relative", display: "flex", height, width: cols.length * colW, borderBottom: "1px solid var(--palette-neutral-0)", background: row.bg ?? "white" }}>
      {cols.map((v, i) => (
        <div key={i} style={{ width: colW, flexShrink: 0, height: "100%", boxSizing: "border-box", borderRight: "1px solid var(--palette-neutral-0)" }}>
          <BookingCell value={v || null} category={v > 0 ? cells?.category ?? "blue" : "empty"} readOnly={!cells?.edit || (scale === "daily" && i % 7 >= 5)} onChange={cells?.edit ? n => commit(i, n) : undefined} />
        </div>
      ))}
      {/* Misalignment: a dashed outline over each run of weeks of this booking that differ from the role's requested hours (not on the Monthly scale: a month holds several weeks) */}
      {scale !== "monthly" && row.dashed && dashedRuns(row.dashed).map(r => (
        <div key={`d${r.start}`} style={{ position: "absolute", left: r.start * (scale === "daily" ? 7 : 1) * colW, width: r.len * (scale === "daily" ? 7 : 1) * colW, top: "50%", transform: "translateY(-50%)", padding: "0 2px", boxSizing: "border-box", pointerEvents: "none", zIndex: 2 }}>
          <BookingPill category="misaligned" label="" />
        </div>
      ))}
    </div>
  );
}

// ── Data — pills attached to each row so expand/collapse always aligns ────────

export type GanttPill = { category: BookingPillCategory; label: string; hours?: string; startCol: number; spanCols: number };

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

/** The hours of a row as calendar cells (Weekly / Monthly scale): one number per week. A role or booking can be edited. */
type RowCells = { values: number[]; readOnly: boolean; category: BookingCellCategory; edit?: { kind: "role" | "booking"; roleId: string; bi?: number }; dashed?: number[] };
type FlatRow = LeftRowData & { rightPills?: GanttPill[]; cells?: RowCells; dashed?: number[] };
const catOfBooking = (b: BookingEntry): BookingCellCategory => { const c = b.ganttPills?.[0]?.category; return c === "booking-red" ? "red" : c === "booking-purple" ? "purple" : "blue"; };
const engCells = (eng: EngagementEntry): RowCells | undefined => (eng.roles.length && eng.roles.every(r => r.weekHours)
  ? { values: Array.from({ length: Math.max(...eng.roles.map(r => r.weekHours!.length)) }, (_, w) => eng.roles.reduce((n, r) => n + (r.weekHours![w] ?? 0), 0)), readOnly: true, category: "empty" } : undefined);
const roleCells = (role: RoleEntry): RowCells | undefined => (role.weekHours ? { values: role.weekHours, readOnly: false, category: "empty", edit: { kind: "role", roleId: role.id } } : undefined);
const bookingCells = (role: RoleEntry, b: BookingEntry, bi: number): RowCells | undefined => (b.weekHours ? { values: b.weekHours, readOnly: false, category: catOfBooking(b), edit: { kind: "booking", roleId: role.id, bi }, dashed: b.misalignedWeeks } : undefined);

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
      rightPills: eng.ganttPills, cells: engCells(eng),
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
            <TitleLink kind="engagement" id={eng.id} style={{ ...bodyBold, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{eng.name}</TitleLink>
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
        rightPills: rolePills(role), cells: roleCells(role),
        leftContent: (
          <Row gap={0} style={{ width: "100%", minWidth: 0, alignItems: "flex-start", paddingTop: 4 }}>
            {/* Chevron — top-aligned */}
            <button onClick={() => onToggleRole(role.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: "2px 4px 0", color: "var(--palette-blue-0)", display: "flex", alignItems: "flex-start", flexShrink: 0, transform: roleExpanded ? "rotate(90deg)" : "none", transition: "transform 0.15s" }}>
              <Icon name="chevron-right" size={14} />
            </button>
            {/* Role icon — primary text colour, top-aligned */}
            <Icon name="role" size={14} style={{ color: "var(--palette-blue-0)", flexShrink: 0, marginRight: 6, marginTop: 2 }} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <TitleLink kind="role" id={role.id} style={{ ...bodyBold, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{role.name}</TitleLink>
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
          rightPills: bookingPills(booking), cells: bookingCells(role, booking, bi), dashed: booking.misalignedWeeks,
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
        rightPills: rolePills(role), cells: roleCells(role),
        leftContent: (
          <Row gap={0} style={{ width: "100%", minWidth: 0, alignItems: "flex-start", paddingTop: 4 }}>
            <button onClick={() => onToggleRole(role.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: "2px 4px 0", color: "var(--palette-blue-0)", display: "flex", alignItems: "flex-start", flexShrink: 0, transform: roleExpanded ? "rotate(90deg)" : "none", transition: "transform 0.15s" }}>
              <Icon name="chevron-right" size={14} />
            </button>
            <Icon name="role" size={14} style={{ color: "var(--palette-blue-0)", flexShrink: 0, marginRight: 6, marginTop: 2 }} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <TitleLink kind="role" id={role.id} style={{ ...bodyBold, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{role.name}</TitleLink>
              {/* Second line: misalignment icon, Workflow state pill and the engagement the role belongs to (as the pill + counts line of the Engagements view) */}
              <Row gap={6} style={{ marginTop: 2, minWidth: 0 }}>
                {role.misaligned && <MisalignIcon onClick={role.misalignment && onMisalignment ? () => onMisalignment(role.id) : undefined} />}
                <PillWFState state={role.state} size="small" />
                <span style={{ ...labelCss, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{eng.name}</span>
              </Row>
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
          rightPills: bookingPills(booking), cells: bookingCells(role, booking, bi), dashed: booking.misalignedWeeks,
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

/** Month and week labels of a Grid header: a week is shown as the date its week starts on ("09"), never as a week number */
function gridHeaderModel(weeks: GridWeeks): { months: MonthSpan[]; labels: string[] } {
  return {
    months: weeks.map(m => ({ label: m.month, short: m.month.split(" ")[0], n: m.weeks.length })),
    labels: weeks.flatMap(m => m.weeks.map(w => { const d = weekLabelMonday(m.month, w); return d ? p2(d.getUTCDate()) : w; })),
  };
}
/** The Monday the first week of a Grid starts on (the timeline start the period text counts from) */
function gridStart(weeks: GridWeeks, fallback: Date): Date {
  return (weeks[0] && weekLabelMonday(weeks[0].month, weeks[0].weeks[0])) || fallback;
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
  weeks = GRID_WEEKS, roleRow = "cells", countLabel = "874 projects", onCellChange, focusWeek, scrollRef, onScroll, colW: cellW,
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
  /** The cells' horizontal scroller (shared with the bottom scroll bar) */
  scrollRef: React.RefObject<HTMLDivElement | null>;
  onScroll: () => void;
  /** Width of a week column (the screen's zoom) */
  colW: number;
}) {
  const allWeeks = weeks.flatMap(m => m.weeks);
  const gridRows = buildGridRows(engagements, view, expanded, expandedRoles, allWeeks.length, roleRow);
  // The week header scrolls with the cells (the left column stays put)
  const headerRef = useRef<HTMLDivElement>(null);
  const header = gridHeaderModel(weeks);
  useEffect(() => {
    if (focusWeek) scrollRef.current?.scrollTo({ left: Math.max(0, (focusWeek.week - 2) * cellW), behavior: "smooth" });
  }, [focusWeek?.n]);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

      {/* ── Shared header row: left sort header | divider | Gantt-style month/week headers ── */}
      <div style={{ display: "flex", flexShrink: 0, minHeight: HEADER_H, borderBottom: "1px solid var(--palette-neutral-0)", background: "white" }}>
        {/* Left header — identical to Gantt */}
        <LeftHeader leftWidth={leftWidth} tbl={tbl} sort={<InputSelect value="Latest first" />} count={countLabel} />
        {/* Divider */}
        <ColDivider handle={false} />
        {/* Right: month + week-start headers (follow the cells' sideways scroll) */}
        <div ref={headerRef} style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
          <TimelineHeader months={header.months} labels={header.labels} colW={cellW} />
        </div>
      </div>

      {/* ── Shared vertical scroll: left rows | divider | grid cells (the cells scroll sideways on their own, the week header follows) ── */}
      <div style={{ flex: 1, display: "flex", overflowY: "auto", overflowX: "hidden" }}>

        {/* LEFT — identical Gantt rows (same flatRows, same height ROW_H) */}
        <LeftBody rows={flatRows} leftWidth={leftWidth} tbl={tbl} />

        {/* Draggable divider — same as Gantt */}
        <ColDivider />

        {/* RIGHT — grid data rows (one per flatRow, same ROW_H) */}
        <div ref={scrollRef} style={{ flex: 1, minWidth: 0, overflowX: "auto", overflowY: "hidden" }}
          onScroll={e => { if (headerRef.current) headerRef.current.scrollLeft = (e.target as HTMLDivElement).scrollLeft; onScroll(); }}>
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

// Workforce grid weeks: month + the ISO weeks under it
const WF_WEEKS_DATA: GridWeeks = [
  { month: "Oct 2026", weeks: ["W40","W41","W42","W43","W44"] },
  { month: "Nov 2026", weeks: ["W45","W46","W47","W48"] },
  { month: "Dec 2026", weeks: ["W49","W50","W51","W52"] },
  { month: "Jan 2027", weeks: ["W1","W2","W3","W4"] },
  { month: "Feb 2027", weeks: ["W5","W6","W7","W8"] },
  { month: "Mar 2027", weeks: ["W9","W10","W11","W12"] },
  { month: "Apr 2027", weeks: ["W13"] },
];
const WF_WEEK_COUNT = WF_WEEKS_DATA.flatMap(m => m.weeks).length;

function WorkforceGridCalendar({
  profiles, flatRows, leftWidth, onDragStart, tbl, expanded, scrollRef, onScroll, colW: cellW,
}: {
  profiles: WorkforceProfile[];
  flatRows: FlatRow[];
  leftWidth: number;
  onDragStart: (e: React.MouseEvent) => void;
  tbl: TableLayout;
  expanded: Set<string>;
  /** The cells' horizontal scroller (shared with the bottom scroll bar) */
  scrollRef: React.RefObject<HTMLDivElement | null>;
  onScroll: () => void;
  /** Width of a week column (the screen's zoom) */
  colW: number;
}) {
  // Build grid rows aligned to flatRows; every row has one cell per week column
  const gridData: { values: number[]; readOnly: boolean; bg?: string; dotCategory?: BookingCellCategory }[] = [];
  const pad = (v: number[]) => Array.from({ length: WF_WEEK_COUNT }, (_, i) => v[i] ?? 0);

  profiles.forEach(profile => {
    // Profile header row — read-only aggregate
    gridData.push({ values: Array.from({ length: WF_WEEK_COUNT }, (_, i) => i % 4 === 0 ? 0 : 38), readOnly: true });

    if (!expanded.has(profile.id)) return;

    profile.bookings.forEach(booking => {
      gridData.push({
        values: pad(booking.gridValues ?? []),
        readOnly: false,
        bg: "var(--palette-neutral-2)",
        // Dot colour matches the Gantt pill category for this booking
        dotCategory: booking.dotCategory,
      });
    });
  });

  // The week header scrolls with the cells (the left column stays put)
  const headerRef = useRef<HTMLDivElement>(null);
  const header = gridHeaderModel(WF_WEEKS_DATA);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Header row: left sort | divider | month + week-start headers */}
      <div style={{ display: "flex", flexShrink: 0, minHeight: HEADER_H, borderBottom: "1px solid var(--palette-neutral-0)", background: "white" }}>
        <LeftHeader leftWidth={leftWidth} tbl={tbl} sort={<InputSelect value="A-Z" />} count="274 profiles" />
        <ColDivider handle={false} />
        <div ref={headerRef} style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
          <TimelineHeader months={header.months} labels={header.labels} colW={cellW} />
        </div>
      </div>

      {/* Vertical scroll shared by the left rows and the cells; the cells scroll sideways on their own */}
      <div style={{ flex: 1, display: "flex", overflowY: "auto", overflowX: "hidden" }}>
        {/* LEFT — same flatRows */}
        <LeftBody rows={flatRows} leftWidth={leftWidth} tbl={tbl} />
        {/* Draggable divider */}
        <ColDivider />
        {/* RIGHT — BookingCell grid */}
        <div ref={scrollRef} style={{ flex: 1, minWidth: 0, overflowX: "auto", overflowY: "hidden" }}
          onScroll={e => { if (headerRef.current) headerRef.current.scrollLeft = (e.target as HTMLDivElement).scrollLeft; onScroll(); }}>
          {gridData.map((row, ri) => (
            <div key={ri} style={{ display: "flex", width: WF_WEEK_COUNT * cellW, height: flatRows[ri]?.height ?? ROW_H, borderBottom: "1px solid var(--palette-neutral-0)", background: row.bg ?? "white" }}>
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
  /** Gantt: first Monday ("YYYY-MM-DD") of the 26-week timeline: the header labels and the period next to the arrows count from it (default 31 Aug 2026) */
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
  /**
   * Hours model (Projects, Gantt): a Daily | Weekly | Monthly toggle next to the date range. Daily is the Gantt with pills; Weekly and Monthly show the hours as cells
   * (role row = requested hours / availability rules, person row = hours booked, engagement row = sum of its roles, read-only). Editing a cell keeps the value and everything
   * follows: Gantt pills, Delta (booked − requested, also a table field), misalignment icons, dashed outlines and the Misalignments panel. A month cell spreads its value over its weeks.
   */
  editableHours?: boolean;
  /** An hours cell was edited: the whole week array of that role (requested hours) or booking (hours booked) */
  onHoursChange?: (change: { level: "role" | "booking"; roleId: string; bookingIndex?: number; weeks: number[] }) => void;
  /**
   * Screen panels (Projects): clicking the title of an engagement or a role in the left table opens its screen in a 900px side panel (EngagementPanel / RolePanel);
   * its Edit icon turns the panel into the edit form. Default: off.
   */
  screenPanels?: boolean;
  /** Navbar item clicked */
  onNavigate?: (id: string) => void;
  avatarInitials?: string;
};

export function BookingEngineScreen({
  editableHours = false, onHoursChange,
  view: initialView = "engagements", calendar: initialCalendar = "gantt", panel: initialPanel = "projects",
  engagements: engagementsIn = ENGAGEMENTS, weeks, roleRow, onCellChange, filters, onRemoveFilter, onClearFilters, onFilter, initialExpanded, ganttFrom, countLabel, rolePillText, tableProperties, onTableProperties, preferences: initialPreferences, onPreferences, screenPanels = false, onNavigate, avatarInitials,
}: BookingEngineScreenProps) {
  const ganttStart = new Date(`${ganttFrom ?? "2026-08-31"}T00:00:00Z`);
  // Hours model: what was typed into the Weekly / Monthly cells (whole week arrays per role / booking). Every row, panel and table field reads the engagements through it.
  const [scale, setScale] = useState<"daily" | "weekly" | "monthly">(editableHours && initialCalendar === "grid" ? "weekly" : "daily");
  const [hoursEdits, setHoursEdits] = useState<HoursEdits>({});
  const engagements = applyHours(engagementsIn, hoursEdits, { live: editableHours, start: ganttStart });
  const editHours = (edit: NonNullable<RowCells["edit"]>, weeks: number[]) => {
    setHoursEdits(e => ({ ...e, [edit.kind === "role" ? roleHoursKey(edit.roleId) : bookingHoursKey(edit.roleId, edit.bi!)]: weeks }));
    onHoursChange?.({ level: edit.kind, roleId: edit.roleId, bookingIndex: edit.bi, weeks });
  };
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
  // Table columns: widths after dragging a header divider (title: 0, column i: i + 1); the divider under the mouse turns blue
  const [colWidths,  setColWidths]          = useState<number[]>([]);
  const [titleWidth, setTitleWidth]         = useState<number | undefined>(undefined);
  const [hotDivider, setHotDivider]         = useState<number | null>(null);
  const [resizing,   setResizing]           = useState<number | null>(null);
  const [isDragging, setIsDragging]         = useState(false);
  const [dividerHover, setDividerHover]     = useState(false);
  const [misRole,    setMisRole]            = useState<string | null>(null);        // role whose Misalignments panel is open
  const [focusWeek,  setFocusWeek]          = useState<{ week: number; n: number } | null>(null);
  const [overKey,    setOverKey]            = useState<{ roleId: string; bi: number } | null>(null);   // booking whose Overbookings panel is open
  // Screen panels: the engagement / role whose screen is in the side panel (kept after closing so the panel can slide out)
  const [screenOpen, setScreenOpen] = useState<{ kind: "role" | "engagement"; id: string; open: boolean } | null>(null);
  const openers: ScreenOpeners = screenPanels && panel === "projects" ? { role: id => setScreenOpen({ kind: "role", id, open: true }), engagement: id => setScreenOpen({ kind: "engagement", id, open: true }) } : null;
  const openMisalignment = (roleId: string) => setMisRole(roleId);
  const openOverbooking = (roleId: string, bi: number) => setOverKey({ roleId, bi });

  // The calendar's horizontal scroller (Gantt, Projects Grid or Workforce Grid: only one shows at a time); the bottom bar and the date header follow it
  const scrollRef = useRef<HTMLDivElement>(null);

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
    // A column is named after the view's root row type: where that type has no field in the column (e.g. Delta, which exists on roles only) the header stays empty
    headers: tableCfg[rootKind].table.map(id => FIELD_CATALOG[rootKind].find(d => d.id === id)?.label ?? id),
    titleLabel: TITLE_LABEL[rootKind],
    rootKind,
    scrollX: leftScroll,
    onScrollX: setLeftScroll,
    onOpenProperties: () => setPropsOpen(true),
    colWidths, titleWidth,
    hotDivider: resizing ?? hotDivider,
    onHotDivider: setHotDivider,
    onResizeStart: (divider, e, startW) => {
      e.preventDefault(); e.stopPropagation();
      setResizing(divider);
      const x0 = e.clientX;
      const lo = divider === 0 ? TITLE_DRAG_MIN : COL_MIN;
      const onMove = (m: MouseEvent) => {
        const w = Math.round(Math.max(lo, Math.min(COL_MAX, startW + m.clientX - x0)));
        if (divider === 0) setTitleWidth(w);
        else setColWidths(prev => { const n = [...prev]; for (let i = 0; i < divider - 1; i++) if (n[i] == null) n[i] = COL_W; n[divider - 1] = w; return n; });
      };
      const onUp = () => { setResizing(null); window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
      window.addEventListener("mousemove", onMove); window.addEventListener("mouseup", onUp);
    },
  };
  // Every change in the panel applies straight away (no Apply button)
  const changeTableProperties = (tabs: Parameters<typeof tabsToConfig>[0]) => {
    const cfg = tabsToConfig(tabs);
    setTableCfg(cfg);
    // Make room for the columns (the panel stays resizable)
    if (hasTableColumns(cfg) && tableWidth(cfg, colWidths, titleWidth) > leftWidth) setLeftWidth(Math.min(tableWidth(cfg, colWidths, titleWidth), MAX_AUTO_LEFT));
    onTableProperties?.(cfg);
  };

  // Workforce: wfView drives the calendar type (bookings = gantt pills, grid = BookingCell)
  const effectiveCalendar: CalendarType = panel === "workforce"
    ? (wfView === "grid" ? "grid" : "gantt")
    : calendar;
  // The timeline of the calendar in view: Gantt = 26 weeks of days from a Monday; Grid = its weeks. Zoom, the part in view (thumb) and the period text come from here.
  // With the hours model every Projects view (Gantt or Grid) uses the same scroller and the Daily | Weekly | Monthly toggle; the Grid shows hour cells even on the Daily scale (one per day)
  const hoursMode = editableHours && panel === "projects";
  const isGantt = effectiveCalendar === "gantt" || hoursMode;
  const gridWeeks: GridWeeks = panel === "workforce" ? WF_WEEKS_DATA : (weeks ?? GRID_WEEKS);
  const weekCount = gridWeeks.flatMap(m => m.weeks).length;
  // Daily / Weekly / Monthly (Projects Gantt with the hours model): weeks are the timeline's 26 weeks, months group them by the month of their Thursday
  // The toggle belongs to the Grid views only: the Gantt always shows pills (Daily); the Grid shows hour cells per day, week or month
  const gridView = hoursMode && effectiveCalendar === "grid";
  const hoursScale: "daily" | "weekly" | "monthly" = gridView ? scale : "daily";
  const showCells = gridView;   // hour cells instead of Gantt pills
  const monthGroups = (() => { let start = 0; return groupMonths(TIMELINE_DAYS / 7, w => addDays(ganttStart, w * 7 + 3)).map(m => { const g = { start, n: m.n }; start += m.n; return g; }); })();
  const tl = useTimeline({
    scrollRef,
    offset: isGantt ? leftWidth + 4 : 0,                       // the Gantt scroller also holds the left table
    nCols: !isGantt ? weekCount : hoursScale === "weekly" ? TIMELINE_DAYS / 7 : hoursScale === "monthly" ? monthGroups.length : GANTT_TOTAL_COLS,
    perCol: !isGantt ? 7 : hoursScale === "weekly" ? 7 : hoursScale === "monthly" ? TIMELINE_DAYS / monthGroups.length : 1,
    k: !isGantt ? 2 : hoursScale === "weekly" ? 2 : hoursScale === "monthly" ? 4 : 1,
    unit: hoursScale === "monthly" ? "month" : undefined,
    start: isGantt ? ganttStart : gridStart(gridWeeks, ganttStart),
    watch: `${effectiveCalendar}-${panel}`,
  });
  // "Show" in the Misalignments / Overbookings panels scrolls the calendar to the weeks (the Grid does it itself; this is the hours-model calendar)
  useEffect(() => {
    if (!hoursMode || !focusWeek || !scrollRef.current) return;
    const w = focusWeek.week;
    const left = hoursScale === "daily" ? w * 7 * tl.colW : hoursScale === "weekly" ? w * tl.colW : (monthGroups.findIndex(g => w >= g.start && w < g.start + g.n)) * tl.colW;
    scrollRef.current.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [focusWeek?.n]);   // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ScreenOpenCtx.Provider value={openers}>
    <DividerCtx.Provider value={{ onDragStart, hot: dividerHover || isDragging, setHover: setDividerHover }}>
    <div style={{ display: "flex", height: "var(--ips-vh, 100vh)", overflow: "hidden", background: "var(--palette-neutral-2)", cursor: isDragging || resizing !== null ? "col-resize" : undefined, userSelect: resizing !== null ? "none" : undefined }}>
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
                  : <ProjectsViewSelector view={view} calendar={calendar} onView={setView} onCalendar={c => { setCalendar(c); if (editableHours && c === "grid" && scale === "daily") setScale("weekly"); }} />
                }
              </>
            }
          />
        </div>

        {/* ── Row 4 (full width): Projects/Workforce | Today ← date range → | Custom — all one line ──
            White background, sitting right on top of the calendar container below (no grey gap). */}
        <div style={{ display: "flex", alignItems: "center", flexShrink: 0, padding: "4px 24px", background: "white" }}>
          {/* Projects / Workforce tabs: the IPS Navigation (selected = neutral-1, bold), as wide as the left table */}
          <div style={{ width: leftWidth, flexShrink: 0, boxSizing: "border-box", paddingRight: 8, paddingLeft: 4 }}>
            <Navigation
              orientation="horizontal" fillWidth
              tabs={[{ id: "projects", label: "Projects", icon: "engagement" }, { id: "workforce", label: "Workforce", icon: "profiles" }]}
              activeId={panel}
              onChange={id => setPanel(id as "projects" | "workforce")}
            />
          </div>
          {/* Today ← date range → — centred in the Gantt area | Custom flush right */}
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8 }}>
            {/* Today button — left */}
            <Button kind="secondary" size="regular">Today</Button>
            {/* Date nav group — centred */}
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Button kind="iconTertiary" size="regular" title="Previous" onClick={() => tl.pageBy(-1)}><Icon name="chevron-left" size={16} /></Button>
              <span style={bodyBold}>{tl.range}</span>
              <Button kind="iconTertiary" size="regular" title="Next" onClick={() => tl.pageBy(1)}><Icon name="chevron-right" size={16} /></Button>
            </div>
            {/* Daily | Weekly | Monthly: how the Gantt shows time (hours model) */}
            {gridView && (
              <div style={{ width: 252, flexShrink: 0 }}>
                <Toggle
                  options={[{ value: "daily", label: "Daily" }, { value: "weekly", label: "Weekly" }, { value: "monthly", label: "Monthly" }]}
                  value={scale}
                  onChange={v => setScale(v as "daily" | "weekly" | "monthly")}
                />
              </div>
            )}
            {/* Custom dropdown — right */}
            <span style={{ display: "inline-block", width: "max-content" }}>
              <InputSelect value={tl.custom} />
            </span>
          </div>
        </div>

        {/* ── Content area — Gantt or Grid ── */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden", background: "white", borderTop: "1px solid var(--palette-neutral-0)" }}>
          {panel === "workforce" && effectiveCalendar === "grid" ? (
            /* ── Workforce Grid ── */
            <WorkforceGridCalendar profiles={WORKFORCE} flatRows={flatRows} leftWidth={leftWidth} onDragStart={onDragStart} tbl={tbl} expanded={expandedWf} scrollRef={scrollRef} onScroll={tl.updateThumb} colW={tl.colW} />
          ) : effectiveCalendar === "grid" && !hoursMode ? (
            /* ── Projects Grid ── */
            <GridCalendar engagements={engagements} view={view} flatRows={flatRows} leftWidth={leftWidth} onDragStart={onDragStart} tbl={tbl} expanded={expanded} expandedRoles={expandedRoles} weeks={weeks} roleRow={roleRow} countLabel={countLabel} onCellChange={onCellChange} focusWeek={focusWeek} scrollRef={scrollRef} onScroll={tl.updateThumb} colW={tl.colW} />
          ) : (
            /* ── Gantt calendar ── */
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

              {/* Sticky header row */}
              <div style={{ display: "flex", flexShrink: 0, minHeight: HEADER_H, borderBottom: "1px solid var(--palette-neutral-0)", background: "white" }}>
                <LeftHeader leftWidth={leftWidth} tbl={tbl} sort={<InputSelect value={panel === "workforce" ? "A-Z" : "Latest first"} />} count={panel === "workforce" ? "274 profiles" : (countLabel ?? "874 projects")} />
                <ColDivider handle={false} />
                {/* Header gantt area — overflow hidden, synced via scroll */}
                <div id="gantt-hdr" style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
                  <GanttHeader colW={tl.hUnit} mode={tl.mode} start={ganttStart} />
                </div>
              </div>

              {/* Single shared scroll */}
              <div
                ref={scrollRef}
                onScroll={e => {
                  tl.updateThumb();
                  const hdr = document.getElementById("gantt-hdr");
                  if (hdr) hdr.scrollLeft = (e.target as HTMLDivElement).scrollLeft;
                }}
                style={{ flex: 1, overflowY: "auto", overflowX: "auto", display: "flex" }}
              >
                {/* Left label column — fixed, no horizontal scroll */}
                <LeftBody rows={flatRows} leftWidth={leftWidth} tbl={tbl} style={{ position: "sticky", left: 0, zIndex: 1, background: "white" }} />
                <ColDivider style={{ position: "sticky", left: leftWidth, zIndex: 1 }} />
                <div style={{ flexShrink: 0 }}>
                  {flatRows.map(row => !showCells
                    ? <GanttRow key={row.key} height={row.height} pills={row.rightPills} colW={tl.ppd} gridUnit={tl.hUnit} rolePillText={rolePillText} dashed={row.dashed} />
                    : <HoursCellsRow key={row.key} height={row.height} row={row} scale={hoursScale} colW={tl.colW} monthGroups={monthGroups} onEdit={editHours} />)}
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
            <Pagination total={59} current={page} onChange={setPage} size="small" />
          </div>
          {/* Divider spacer */}
          <ColDivider handle={false} />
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
                onMouseDown={tl.thumbDrag}
                style={{
                  position: "absolute", top: 2, bottom: 2,
                  left: `${tl.thumb.l}%`, width: `${tl.thumb.w}%`,
                  background: "var(--palette-neutral-1)",
                  border: "2px solid var(--palette-neutral-3)",
                  borderRadius: "var(--radius-sm)",
                  display: "flex", alignItems: "stretch",
                  cursor: "grab", userSelect: "none",
                }}
              >
                {/* Left end: drag to resize the part in view from the left (the opposite end stays put) */}
                <div
                  onMouseDown={tl.handleDrag(-1)}
                  style={{ width: 14, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 3, cursor: "col-resize" }}
                >
                  <div style={{ width: 2, height: "50%", background: "var(--palette-blue-2)", borderRadius: 1 }} />
                  <div style={{ width: 2, height: "50%", background: "var(--palette-blue-2)", borderRadius: 1 }} />
                </div>
                <div style={{ flex: 1 }} />
                {/* Right end: drag to resize the part in view from the right */}
                <div
                  onMouseDown={tl.handleDrag(1)}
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
      {/* Screen panels: the Role / Engagement screen of the row title that was clicked (the Edit icon of the panel switches it to the edit form) */}
      {screenPanels && screenOpen && (() => {
        const close = () => setScreenOpen(o => (o ? { ...o, open: false } : o));
        if (screenOpen.kind === "role") {
          const role = engagements.flatMap(e => e.roles).find(r => r.id === screenOpen.id);
          if (!role) return null;
          const m = roleModel(role, hoursEdits);
          return (
            <RolePanel
              key={role.id} open={screenOpen.open} onClose={close}
              title={role.name} wfState={role.state} id={role.roleId}
              booked={sumHours(m.booked)} requested={sumHours(m.requested)}
            />
          );
        }
        const eng = engagements.find(e => e.id === screenOpen.id);
        if (!eng) return null;
        return (
          <EngagementPanel
            key={eng.id} open={screenOpen.open} onClose={close}
            engagement={{ id: String(400100 + engagements.indexOf(eng)), title: eng.name, state: eng.state.charAt(0).toUpperCase() + eng.state.slice(1), roleCount: eng.roles.length }}
          />
        );
      })()}
    </div>
    </DividerCtx.Provider>
    </ScreenOpenCtx.Provider>
  );
}
