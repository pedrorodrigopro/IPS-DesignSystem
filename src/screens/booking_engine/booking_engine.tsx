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

import { useState, useRef, useCallback, useEffect, createContext, useContext, Fragment } from "react";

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
import { BookingCell, BookingSummaryCell }  from "../../components/booking_cell/booking_cell";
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
import { FixMisalignmentsModal } from "./fix_misalignments_modal";
import { SortSelect, sortOptions, sortProjects, sortWorkforce, orderRoles, defaultSort } from "./sort";
import type { RowOrder } from "./sort";
import { ReassignSidePanel } from "../../components/side_panel/reassign_side_panel";
import { BookingSidePanel } from "../../components/side_panel/booking_side_panel";
import { DropdownActions } from "../../components/dropdown/dropdown";
import type { DropdownItem } from "../../components/dropdown/dropdown";
import { EngagementPanel } from "../engagement/engagement_panel";
import type { BookingEnginePreferences } from "../../components/side_panel/booking_engine_preferences_side_panel";
import {
  COL_MAX, COL_MIN, COL_W, MAX_AUTO_LEFT, NO_TABLE_FIELDS, TITLE_DRAG_MIN, ROW_H, HEADER_H, TITLE_LABEL, FIELD_CATALOG,
  InlineLine, LeftBody, LeftHeader, configToTabs, engagementValues, hasTableColumns, pickFields, profileValues, roleValues, rowHeight, tableWidth, tabsToConfig,
} from "./table_fields";
import type { LeftRowData, RowKind, TableFieldsConfig, TableLayout } from "./table_fields";
import { TimelineHeader, ganttHeaderModel, groupMonths, p2, TIMELINE_DAYS, useTimeline, weekLabelMonday, addDays } from "./timeline";
import { applyHours, bookingHoursKey, roleHoursKey, roleModel, sumHours, weeklyFromPills } from "./hours_model";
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

function GanttRow({ height = 60, pills, colW, gridUnit, rolePillText = true, dashed, otherBookings, onHide, borderless, summary }: {
  height?: number;
  /** A person's summary row: one coloured cell per day (hours booked that day against 8h), instead of pills */
  summary?: { days: number[]; metric: WfMetric };
  /** The pills are other bookings of the person: each shows the eye icon, which hides that booking (onHide) */
  otherBookings?: boolean;
  onHide?: () => void;
  /** No bottom line (the row continues the one above) */
  borderless?: boolean;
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
    <div style={{ position: "relative", height, borderBottom: borderless ? "none" : "1px solid var(--palette-neutral-0)", display: "flex", width: totalW, minWidth: totalW, backgroundImage: gridLines(gridUnit ?? cw) }}>
      {summary && summary.days.map((v, c) => (
        <div key={c} style={{ position: "absolute", left: c * cw, width: cw, top: 0, bottom: 0 }}>
          <BookingSummaryCell booked={v} capacity={WF_DAY_CAPACITY} metric={summary.metric} text={cw >= 40} off={c % 7 >= 5} />
        </div>
      ))}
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
            otherBookings={otherBookings} onOtherBookingsClick={otherBookings ? onHide : undefined}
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

/** The hours of a row as the columns of the calendar: a cell per week (Weekly), per working day (Daily: a week's hours spread over Monday to Friday) or per month (the sum of its weeks) */
function colsOf(row: FlatRow, scale: "daily" | "weekly" | "monthly", monthGroups: { start: number; n: number }[]): number[] {
  const weeks = TIMELINE_DAYS / 7;
  const values = Array.from({ length: weeks }, (_, w) => row.cells?.values[w] ?? 0);
  return scale === "weekly" ? values
    : scale === "daily" ? Array.from({ length: TIMELINE_DAYS }, (_, d) => (d % 7 < 5 ? Math.round(values[Math.floor(d / 7)] / 5 * 10) / 10 : 0))
    : monthGroups.map(g => values.slice(g.start, g.start + g.n).reduce((a, b) => a + b, 0));
}
/** Typing `n` into column `i`: puts it into the week array (a day's hours apply to the five working days of its week; a month's value spreads over the month's weeks) */
function setCol(next: number[], scale: "daily" | "weekly" | "monthly", monthGroups: { start: number; n: number }[], i: number, n: number) {
  if (scale === "weekly") next[i] = n;
  else if (scale === "daily") next[Math.floor(i / 7)] = Math.round(n * 5);
  else {
    const g = monthGroups[i], base = Math.floor(n / g.n), rem = n - base * g.n;
    for (let j = 0; j < g.n; j++) next[g.start + j] = base + (j < rem ? 1 : 0);
  }
}

/** Selected hour cells: the rows (calendar row indexes, not always next to each other) and the first / last column */
type CellSel = { rows: number[]; c0: number; c1: number };
type FillUi = {
  sel: CellSel | null;          // the outlined cells: the drag in progress, or the selection after it
  copied: CellSel | null;       // dashed outline after Copy
  onDown: (r: number, c: number) => void;
  onEnter: (r: number, c: number) => void;
};
const FILL_BLUE = "var(--palette-primary-0)";
function edgesOf(sel: CellSel | null, r: number, c: number) {
  if (!sel || !sel.rows.includes(r) || c < sel.c0 || c > sel.c1) return null;
  return { top: !sel.rows.includes(r - 1), bottom: !sel.rows.includes(r + 1), left: c === sel.c0, right: c === sel.c1 };
}

/** One row of the Weekly / Monthly calendar: a BookingCell per week (or per month, the sum of its weeks). Typing in a month cell spreads the value over the month's weeks. */
function HoursCellsRow({ row, height, scale, colW, monthGroups, onEdit, colored, ri, ui, quiet, onBooking }: {
  row: FlatRow; height: number; scale: "daily" | "weekly" | "monthly"; colW: number;
  monthGroups: { start: number; n: number }[];
  onEdit: (edit: NonNullable<RowCells["edit"]>, weeks: number[]) => void;
  /** Engagement and role rows: the hours sit on a band in their pill's colour (BookingPill), with the cells' tone to match */
  colored?: boolean;
  /** Drag fill / copy / paste: the row's index in the calendar and the selection state (off when undefined) */
  ri?: number; ui?: FillUi;
  /** Quiet field look; the dot area of a booking cell opens that booking (onBooking: its week index) */
  quiet?: boolean;
  onBooking?: (edit: NonNullable<RowCells["edit"]>, week: number) => void;
}) {
  const weeks = TIMELINE_DAYS / 7;
  const cells = row.cells;
  const values = Array.from({ length: weeks }, (_, w) => cells?.values[w] ?? 0);
  const cols = colsOf(row, scale, monthGroups);
  const commit = (i: number, n: number) => {
    if (!cells?.edit) return;
    const next = [...values];
    setCol(next, scale, monthGroups, i, n);
    onEdit(cells.edit, next);
  };
  // Coloured cells: each run of cells with hours sits on a band in the colour of the row's pill (engagement-booked / role-booked / role-partial)
  const band = colored && cells?.pill && (row.kind === "engagement" || row.kind === "role") ? (row.kind as "engagement" | "role") : null;
  // A partial band (role-partial / engagement-partial: not booked or confirmed yet) is pale: its numbers are dark, not white
  const tone = band ? (cells!.pill!.endsWith("partial") ? (`${band}-partial` as const) : band) : null;
  const runs = tone ? dashedRuns(cols.map((v, i) => i).filter(i => cols[i] > 0)) : [];
  const edge = (on: boolean, inset: string) => (on ? inset : null);
  const outline = (e: NonNullable<ReturnType<typeof edgesOf>>, color: string) =>
    [edge(e.top, `inset 0 2px 0 0 ${color}`), edge(e.bottom, `inset 0 -2px 0 0 ${color}`), edge(e.left, `inset 2px 0 0 0 ${color}`), edge(e.right, `inset -2px 0 0 0 ${color}`)].filter(Boolean).join(", ");
  return (
    <div style={{ position: "relative", display: "flex", height, width: cols.length * colW, borderBottom: "1px solid var(--palette-neutral-0)", background: row.bg ?? "white" }}>
      {tone && runs.map(r => (
        <div key={`band${r.start}`} style={{ position: "absolute", left: r.start * colW, width: r.len * colW, top: "50%", transform: "translateY(-50%)", padding: "0 2px", boxSizing: "border-box", pointerEvents: "none" }}>
          <BookingPill category={cells!.pill!} label="" />
        </div>
      ))}
      {cols.map((v, i) => {
        const sel = ui && ri !== undefined ? edgesOf(ui.sel, ri, i) : null;
        const copied = ui && ri !== undefined ? edgesOf(ui.copied, ri, i) : null;
        return (
          <div
            key={i}
            data-hours-cell
            onMouseDownCapture={ui && ri !== undefined ? e => {
              if (e.button !== 0 || (e.target as HTMLElement).closest("[data-dot-zone]")) return;   // the dot area is a button of its own
              // Not on the field: the press must not focus the cell (that would open its editor); a plain click still does, a drag selects
              if ((e.target as HTMLElement).tagName !== "INPUT") e.preventDefault();
              ui.onDown(ri, i);
            } : undefined}
            onMouseEnter={ui && ri !== undefined ? () => ui.onEnter(ri, i) : undefined}
            style={{ width: colW, flexShrink: 0, height: "100%", boxSizing: "border-box", position: "relative", isolation: "isolate", borderRight: tone && v > 0 ? "1px solid rgba(255,255,255,0.45)" : "1px solid var(--palette-neutral-0)" }}
          >
            <BookingCell
              tone={tone && v > 0 ? tone : "default"} quiet={quiet} value={v || null} category={v > 0 ? cells?.category ?? "blue" : "empty"}
              readOnly={!cells?.edit || (scale === "daily" && i % 7 >= 5)} onChange={cells?.edit ? n => commit(i, n) : undefined}
              onDotClick={quiet && onBooking && cells?.edit?.kind === "booking" && v > 0 ? () => {
                // The week of the cell (Daily: the week the day is in; Monthly: its first week with hours)
                const g = monthGroups[i];
                const week = scale === "weekly" ? i : scale === "daily" ? Math.floor(i / 7) : Math.max(g.start, values.findIndex((x, w) => w >= g.start && w < g.start + g.n && x > 0));
                onBooking(cells.edit!, week);
              } : undefined}
            />
            {sel && <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "rgba(35, 88, 248, 0.08)", boxShadow: outline(sel, FILL_BLUE) }} />}
            {copied && !sel && (
              <div style={{ position: "absolute", inset: 0, pointerEvents: "none", borderStyle: "dashed", borderColor: FILL_BLUE, borderWidth: `${copied.top ? 2 : 0}px ${copied.right ? 2 : 0}px ${copied.bottom ? 2 : 0}px ${copied.left ? 2 : 0}px`, boxSizing: "border-box" }} />
            )}
          </div>
        );
      })}
      {/* Misalignment: a dashed outline over each run of weeks of this booking that differ from the role's requested hours (not on the Monthly scale: a month holds several weeks) */}
      {scale !== "monthly" && row.dashed && dashedRuns(row.dashed).map(r => (
        <div key={`d${r.start}`} style={{ position: "absolute", left: r.start * (scale === "daily" ? 7 : 1) * colW, width: r.len * (scale === "daily" ? 7 : 1) * colW, top: 0, bottom: 0, display: "flex", padding: 1, boxSizing: "border-box", pointerEvents: "none", zIndex: 2 }}>
          {/* The outline runs along the outer border of the cells (the whole row height), not across their field and dot */}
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
type RowCells = { values: number[]; readOnly: boolean; category: BookingCellCategory; pill?: BookingPillCategory; edit?: { kind: "role" | "booking"; roleId: string; bi?: number }; dashed?: number[] };
/** Row menus + "show all bookings": what the row builders need from the screen (off when undefined) */
type MenuTarget = { kind: "engagement" | "role" | "profile"; engId: string; roleId?: string; bi?: number };
/** One of a person's other bookings, drawn under their row when "Show all bookings from this Workforce Member" is on */
type ExtraBooking = { key: string; label: string; hours: string; hoursNum: number; category: BookingPillCategory; pills: GanttPill[]; values: number[] };
type RowExtras = {
  onMenu: (t: MenuTarget, e: React.MouseEvent<HTMLButtonElement>) => void;
  /** Profile rows (`${roleId}:${bookingIndex}`) that show all the person's bookings */
  showAll: Set<string>;
  /** The person's other bookings (already without the hidden ones) */
  othersOf: (profileKey: string, name: string, roleId: string) => ExtraBooking[];
  onHideAll: (profileKey: string) => void;
  onHideOther: (profileKey: string, extraKey: string) => void;
  /** The arrows of the expanded profile: scroll the calendar to the previous / next booking */
  onStep: (dir: -1 | 1, pills: GanttPill[]) => void;
  pinned: Set<string>;
};
/** Height of each other booking under an expanded profile */
const SUB_H = 50;
type FlatRow = LeftRowData & {
  rightPills?: GanttPill[]; cells?: RowCells; dashed?: number[];
  /** Other bookings of the person, stacked under the row (the left tile grows to hold them) */
  extras?: ExtraBooking[]; mainHeight?: number; onHideExtra?: (extraKey: string) => void;
  /** Workforce Gantt: the summary cells of a person (see GanttRow) */
  summary?: { days: number[]; metric: WfMetric };
};
const catOfBooking = (b: BookingEntry): BookingCellCategory => { const c = b.ganttPills?.[0]?.category; return c === "booking-red" ? "red" : c === "booking-purple" ? "purple" : "blue"; };
const engCells = (eng: EngagementEntry): RowCells | undefined => (eng.roles.length && eng.roles.every(r => r.weekHours)
  ? { values: Array.from({ length: Math.max(...eng.roles.map(r => r.weekHours!.length)) }, (_, w) => eng.roles.reduce((n, r) => n + (r.weekHours![w] ?? 0), 0)), readOnly: true, category: "empty", pill: "engagement-booked" } : undefined);
const roleCells = (role: RoleEntry): RowCells | undefined => (role.weekHours ? { values: role.weekHours, readOnly: false, category: "empty", pill: rolePillCategory(role.state), edit: { kind: "role", roleId: role.id } } : undefined);
const bookingCells = (role: RoleEntry, b: BookingEntry, bi: number): RowCells | undefined => (b.weekHours ? { values: b.weekHours, readOnly: false, category: catOfBooking(b), edit: { kind: "booking", roleId: role.id, bi }, dashed: b.misalignedWeeks } : undefined);

const roleFields = (eng: EngagementEntry, role: RoleEntry, cfg: TableFieldsConfig) =>
  pickFields("role", roleValues({ id: role.id, name: role.name, state: role.state, roleId: role.roleId, expiry: role.expiry, assignee: role.assignee, dueDays: eng.dueDays, engagement: eng.name, resource: role.bookings[0]?.name, fields: role.fields }), cfg);
const bookingFields = (b: BookingEntry, cfg: TableFieldsConfig) => pickFields("profile", profileValues({ name: b.name, fields: b.fields }), cfg);
const leftProps = (kind: RowKind, f: { table: LeftRowData["table"]; inline: unknown[] }, hasMenu: boolean) => ({ kind, height: rowHeight(f.inline.length), table: f.table, hasMenu });

/** The bookings of a role with their position in `role.bookings` (their key), in the sort order */
const bookingsInOrder = (role: RoleEntry, order?: RowOrder): [BookingEntry, number][] =>
  (order?.bookings?.[role.id] ?? role.bookings.map((_, i) => i)).map(i => [role.bookings[i], i]);

/** A profile (booking) row of the Projects tab: used by the Engagements and the Roles view */
function profileRow(
  eng: EngagementEntry, role: RoleEntry, booking: BookingEntry, bi: number, key: string, indent: number,
  cfg: TableFieldsConfig, onMisalignment?: (roleId: string) => void, onOverbooking?: (roleId: string, bookingIndex: number) => void, rx?: RowExtras,
): FlatRow {
  const bf = bookingFields(booking, cfg);
  const pkey = `${role.id}:${bi}`;
  const expanded = !!rx?.showAll.has(pkey);
  const extras = expanded && rx ? rx.othersOf(pkey, booking.name, role.id) : [];
  const base = leftProps("profile", bf, !!rx);
  const mainPills = bookingPills(booking);
  const total = (parseFloat(booking.hours) || 0) + extras.reduce((n, x) => n + x.hoursNum, 0);
  return {
    key, ...base,
    height: base.height + extras.length * SUB_H, mainHeight: base.height, extras,
    onMenu: rx ? e => rx.onMenu({ kind: "profile", engId: eng.id, roleId: role.id, bi }, e) : undefined,
    onHideExtra: rx ? xk => rx.onHideOther(pkey, xk) : undefined,
    bg: "var(--palette-neutral-2)",
    indent,
    rightPills: mainPills, cells: bookingCells(role, booking, bi), dashed: booking.misalignedWeeks,
    leftContent: (
      <Row gap={6} style={{ width: "100%", minWidth: 0, alignItems: "flex-start", paddingTop: 4 }}>
        {/* Profile icon — primary text colour, top-aligned */}
        <Icon name="profile" size={14} style={{ color: "var(--palette-blue-0)", flexShrink: 0, marginTop: 2 }} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <Row gap={4}>
            <span style={{ ...body, fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{booking.name}</span>
            {booking.warning && <Icon name="warning" size={14} style={{ color: "var(--palette-orange-1)" }} />}
            {expanded && rx && (
              <button aria-label="Hide the other bookings" title="Hide the other bookings" onClick={() => rx.onHideAll(pkey)} style={{ marginLeft: "auto", display: "flex", border: "none", background: "none", padding: 2, cursor: "pointer", color: "var(--palette-blue-0)", flexShrink: 0 }}>
                <Icon name="shown" size={14} />
              </button>
            )}
          </Row>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              {booking.misaligned || booking.overbooking
                ? <SubLine misaligned={booking.misaligned} onMisalignment={role.misalignment && onMisalignment ? () => onMisalignment(role.id) : undefined} overbooked={!!booking.overbooking} onOverbooking={onOverbooking ? () => onOverbooking(role.id, bi) : undefined}>{expanded ? `${total}h booked` : booking.hours}</SubLine>
                : <div style={labelCss}>{expanded ? `${total}h booked` : booking.hours}</div>}
            </div>
            {expanded && rx && (
              <span style={{ display: "flex", gap: 2, flexShrink: 0 }}>
                <button aria-label="Previous booking" title="Previous booking" onClick={() => rx.onStep(-1, [...(mainPills ?? []), ...extras.flatMap(x => x.pills)])} style={{ display: "flex", border: "none", background: "none", padding: 2, cursor: "pointer", color: "var(--palette-blue-0)" }}><Icon name="arrow-left" size={14} /></button>
                <button aria-label="Next booking" title="Next booking" onClick={() => rx.onStep(1, [...(mainPills ?? []), ...extras.flatMap(x => x.pills)])} style={{ display: "flex", border: "none", background: "none", padding: 2, cursor: "pointer", color: "var(--palette-blue-0)" }}><Icon name="arrow-right" size={14} /></button>
              </span>
            )}
          </div>
          <InlineLine items={bf.inline} />
        </div>
      </Row>
    ),
  };
}

function buildRows(
  engagements: EngagementEntry[],
  expanded: Set<string>,
  expandedRoles: Set<string>,
  onToggleEng: (id: string) => void,
  onToggleRole: (id: string) => void,
  onMisalignment?: (roleId: string) => void,
  onOverbooking?: (roleId: string, bookingIndex: number) => void,
  cfg: TableFieldsConfig = NO_TABLE_FIELDS,
  rx?: RowExtras,
  order?: RowOrder,
): FlatRow[] {
  const rows: FlatRow[] = [];

  engagements.forEach(eng => {
    const ef = pickFields("engagement", engagementValues(eng), cfg);
    const isExpanded = expanded.has(eng.id);

    // ── Engagement row ────────────────────────────────────────────────────────
    rows.push({
      key: eng.id, ...leftProps("engagement", ef, true),
      onMenu: rx ? e => rx.onMenu({ kind: "engagement", engId: eng.id }, e) : undefined,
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
            <TitleLink kind="engagement" id={eng.id} style={{ ...bodyBold, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{rx?.pinned.has(eng.id) && <Icon name="pin" size={14} style={{ marginRight: 4, verticalAlign: "-2px" }} />}{eng.name}</TitleLink>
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
        onMenu: rx ? e => rx.onMenu({ kind: "role", engId: eng.id, roleId: role.id }, e) : undefined,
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
      bookingsInOrder(role, order).forEach(([booking, bi]) => {
        rows.push(profileRow(eng, role, booking, bi, `${role.id}-b${bi}`, 40, cfg, onMisalignment, onOverbooking, rx));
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
  rx?: RowExtras,
  order?: RowOrder,
): FlatRow[] {
  const rows: FlatRow[] = [];

  orderRoles(engagements.flatMap(eng => eng.roles.map(role => ({ id: role.id, eng, role }))), order?.roles).forEach(({ eng, role }) => {
    {
      const roleExpanded = expandedRoles.has(role.id);

      // Role row — top level in Roles view
      const rf = roleFields(eng, role, cfg);
      rows.push({
        key: role.id, ...leftProps("role", rf, true),
        onMenu: rx ? e => rx.onMenu({ kind: "role", engId: eng.id, roleId: role.id }, e) : undefined,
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
      bookingsInOrder(role, order).forEach(([booking, bi]) => {
        rows.push(profileRow(eng, role, booking, bi, `roles-${role.id}-b${bi}`, 28, cfg, onMisalignment, onOverbooking, rx));
      });
    }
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
  order?: RowOrder,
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

  const addRole = (eng: EngagementEntry, role: RoleEntry) => {
    {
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

      bookingsInOrder(role, order).forEach(([booking, bi]) => {
        rows.push({
          key: `${role.id}-b${bi}`, label: booking.name,
          readOnly: false, category: "blue",
          indent: view === "engagements" ? 32 : 16,
          values: booking.weekHours ? weeksOf(booking.weekHours) : Array.from({ length: n }, (_, i) => [0,20,0,40,0,0,10,0,0,20,20,40,0,0,0,0,40,0,10,0][i] ?? 0),
          bg: "var(--palette-neutral-2)",
          roleId: role.id, bookingIndex: bi, custom: !!booking.weekHours, dashed: booking.misalignedWeeks,
        });
      });
    }
  };

  if (view === "roles") orderRoles(engagements.flatMap(eng => eng.roles.map(role => ({ id: role.id, eng, role }))), order?.roles).forEach(({ eng, role }) => addRole(eng, role));
  else engagements.forEach(eng => {
    // Engagement aggregate row — read only
    rows.push({
      key: eng.id, label: eng.name, readOnly: true, category: "empty",
      values: Array.from({ length: n }, (_, i) => i % 3 === 0 ? 10 : 0),
    });
    if (!expanded.has(eng.id)) return;
    eng.roles.forEach(role => addRole(eng, role));
  });

  return rows;
}

function GridCalendar({
  engagements, view,
  flatRows, leftWidth, onDragStart, tbl,
  expanded, expandedRoles,
  weeks = GRID_WEEKS, roleRow = "cells", countLabel = "874 projects", onCellChange, focusWeek, scrollRef, onScroll, colW: cellW, order,
}: {
  /** Sort order of the roles (Roles view) and of the bookings */
  order?: RowOrder;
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
  const gridRows = buildGridRows(engagements, view, expanded, expandedRoles, allWeeks.length, roleRow, order);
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
                <div key={r.start} style={{ position: "absolute", left: r.start * cellW, width: r.len * cellW, top: 0, bottom: 0, display: "flex", padding: 1, boxSizing: "border-box", pointerEvents: "none", zIndex: 2 }}>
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
  /** The role behind the booking (its Role panel opens from the role name): workflow state and id */
  wfState?: WFState;
  roleCode?: string;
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
const WF_DAY_CAPACITY = 8;
/** Hours of a weekly series on day column `c` of the Gantt (it starts on a Monday): a week's hours spread over its five working days (the Daily scale's convention), nothing at weekends.
 *  The sample weeks are relative to the first week of each calendar, the Grid's and the Gantt's. */
const dayHoursOf = (weekly: number[], c: number) => (c % 7 >= 5 ? 0 : (weekly[Math.floor(c / 7)] ?? 0) / 5);
/** The Gantt shows the same bookings as the Grid: a pill per run of weeks with hours (Monday of the first week to Friday of the last) */
function withWeekPills(w: WorkforceProfile): WorkforceProfile {
  return { ...w, bookings: w.bookings.map(b => {
    const vals = b.gridValues ?? [];
    const runs: { a: number; z: number; h: number }[] = [];
    vals.forEach((h, i) => { if (h > 0) { const last = runs[runs.length - 1]; if (last && last.z === i - 1) { last.z = i; last.h += h; } else runs.push({ a: i, z: i, h }); } });
    if (!runs.length) return b;
    const cat: BookingPillCategory = b.dotCategory === "purple" ? "booking-purple" : b.dotCategory === "red" ? "booking-red" : "booking-blue";
    return { ...b, ganttPills: runs.map(r => ({ category: cat, label: b.roleName, hours: `${r.h}h`, startCol: r.a * 7, spanCols: (r.z - r.a) * 7 + 5 })) };
  }) };
}

/** Other bookings shown by "Show all bookings from this Workforce Member" (placeholder content: projects the person is also booked on) */
const SAMPLE_OTHER_BOOKINGS: { label: string; hours: string; n: number; category: BookingPillCategory; start: number; span: number }[] = [
  { label: "Dunder Mifflin Consultancy", hours: "100% (296h)", n: 296, category: "booking-red", start: 4, span: 70 },
  { label: "A. Eng #1 [Staging] - Manchester4 edited", hours: "53% (20h)", n: 20, category: "booking-purple", start: 12, span: 56 },
  { label: "Dunder Mifflin Consultancy - Accounting Program Consultant", hours: "13% (38h)", n: 38, category: "booking-red", start: 0, span: 42 },
  { label: "Regression SP-7277 - QA Category", hours: "100% (24h)", n: 24, category: "booking-blue", start: 9, span: 56 },
];

/** People a person's bookings can be reassigned to (placeholder content) */
const REASSIGN_CANDIDATES = [
  { id: "1", name: "Stan Michaels",    initials: "SM", email: "stan.michaels@profinda.com",    grade: "B", match: 75, avail: 95 },
  { id: "2", name: "Monique Sanders",  initials: "MS", email: "monique.sanders@profinda.com",  grade: "A", match: 88, avail: 80 },
  { id: "3", name: "Oliver Prentice",  initials: "OP", email: "oliver.prentice@profinda.com",  grade: "B", match: 62, avail: 100 },
  { id: "4", name: "Fatima Al-Rashid", initials: "FA", email: "fatima.alrashid@profinda.com",  grade: "C", match: 54, avail: 60 },
  { id: "5", name: "James Okonkwo",    initials: "JO", email: "james.okonkwo@profinda.com",    grade: "A", match: 91, avail: 75 },
];

const WORKFORCE: WorkforceProfile[] = [
  {
    id: "wf1", name: "A. I Poane", initials: "AP", department: "QA", birthday: "02-09-1970",
    utilPct: 16, availHours: "428h available",
    bookings: [
      { id: "b1", roleName: "[02/09] - Role 2 CLONE", engagementName: "[02/09] - Engagement", hours: "136h", wfState: "booked", roleCode: "415021",
        dotCategory: "blue" as BookingCellCategory,
        ganttPills: [
          { category: "booking-blue" as BookingPillCategory, label: "[02/09] - Role 2 CLONE", hours: "136h", startCol: 0, spanCols: 6 },
          { category: "booking-blue" as BookingPillCategory, label: "[02/09] - Role 2 CLONE", hours: "136h", startCol: 8, spanCols: 4 },
        ],
        gridValues: Array.from({ length: WF_WEEK_N }, (_, i) => i < 4 ? 10 : i < 8 ? 0 : i < 12 ? 10 : 0) },
      { id: "b2", roleName: "Test", engagementName: "", hours: "8h", wfState: "new", roleCode: "415022",
        dotCategory: undefined,
        ganttPills: [],
        gridValues: Array.from({ length: WF_WEEK_N }, () => 0) },
      { id: "b3", roleName: "Engagement with booking category", engagementName: "", hours: "188h", wfState: "confirmed", roleCode: "415023",
        dotCategory: "blue" as BookingCellCategory,
        ganttPills: [{ category: "booking-blue" as BookingPillCategory, label: "Engagement with book...", hours: "53% (20h)", startCol: 2, spanCols: 5 }],
        gridValues: Array.from({ length: WF_WEEK_N }, (_, i) => i === 2 ? 20 : 0) },
      { id: "b4", roleName: "[02/09] - Role 1", engagementName: "[02/09] - Engagement", hours: "8h", wfState: "shortlisting", roleCode: "415024",
        dotCategory: undefined,
        ganttPills: [],
        gridValues: Array.from({ length: WF_WEEK_N }, () => 0) },
      { id: "b5", roleName: "Holiday", engagementName: "", hours: "229.5h", wfState: "confirmed", roleCode: "415025",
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
  /** Gantt: the metric of the summary cells of every person */
  sum?: { metric: WfMetric },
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
      // The person's summary (Gantt): the hours booked on each day, all their bookings together, against the 8h of a working day
      summary: sum ? { metric: sum.metric, days: Array.from({ length: GANTT_TOTAL_COLS }, (_, c) => profile.bookings.reduce((t, b) => t + dayHoursOf(b.gridValues ?? [], c), 0)) } : undefined,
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
              <TitleLink kind="role" id={`wf:${booking.id}`} style={{ ...bodyBold, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{booking.roleName}</TitleLink>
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

/** Hours a person can work in a week: the summary row of a profile compares what is booked with it */
const WF_WEEK_CAPACITY = 40;

function WorkforceGridCalendar({
  profiles, flatRows, leftWidth, onDragStart, tbl, expanded, scrollRef, onScroll, colW: cellW, quiet, onBooking, metric,
}: {
  /** What the summary row says: hours booked, hours still available, or the % of the capacity booked (the Workforce view selector) */
  metric?: WfMetric;
  /** Quiet cells (quietCells): the number sits in a field and the dot area of a booking cell opens that booking (onBooking: the profile, the booking and the week) */
  quiet?: boolean;
  onBooking?: (profileId: string, bookingId: string, week: number) => void;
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
  const gridData: { values: number[]; readOnly: boolean; bg?: string; dotCategory?: BookingCellCategory; summary?: boolean; profileId: string; bookingId?: string }[] = [];
  const pad = (v: number[]) => Array.from({ length: WF_WEEK_COUNT }, (_, i) => v[i] ?? 0);

  profiles.forEach(profile => {
    // Profile row — the summary of the person: hours booked in each week (all their bookings) against their capacity, the whole cell coloured
    gridData.push({ values: Array.from({ length: WF_WEEK_COUNT }, (_, w) => profile.bookings.reduce((t, b) => t + (b.gridValues?.[w] ?? 0), 0)), readOnly: true, summary: true, profileId: profile.id });

    if (!expanded.has(profile.id)) return;

    profile.bookings.forEach(booking => {
      gridData.push({
        values: pad(booking.gridValues ?? []),
        profileId: profile.id, bookingId: booking.id,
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
                  {row.summary ? (
                    <BookingSummaryCell booked={val} capacity={WF_WEEK_CAPACITY} metric={metric} />
                  ) : (
                    <BookingCell
                      value={val}
                      // If this booking has a colour (from Gantt pill), use it for the dot.
                      // Otherwise fall back to "empty" when value is 0, or "blue" when non-zero.
                      category={row.dotCategory ?? (val > 0 ? "blue" : "empty")}
                      readOnly={row.readOnly}
                      quiet={quiet}
                      onDotClick={quiet && onBooking && row.bookingId && val > 0 ? () => onBooking(row.profileId, row.bookingId!, ci) : undefined}
                    />
                  )}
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
  /**
   * Coloured cells (Projects, Weekly / Monthly / Daily hour cells): the hours of an engagement and of a role sit on a band in the colour of their pill instead of on white.
   * Role cells keep the editable number in a white box; engagement cells are read-only, a white number without a box. Default: off.
   */
  coloredCells?: boolean;
  /**
   * Fix misalignments (needs editableHours): the Misalignments side panel gets a Fix button (Close | Fix) that opens the "Fix misalignments" modal over an overlay.
   * Adjust the role: its requested hours follow the bookings underneath. Adjust bookings: bookings are created for the missing hours, for the person already booked
   * (their booking is topped up) or a different person from the Shortlist, the Matches or All resources (a new booking row). Default: off.
   */
  fixMisalignments?: boolean;
  /**
   * Row menus (Projects): the ⋮ of an engagement, a role and a profile opens its actions: Create booking, Pin this project to the top, Show in Workforce tab,
   * Show all bookings from the people booked to this project / from this Workforce Member (the profile row expands with the person's other bookings, each with an eye icon to hide it again),
   * Select all bookings within (Grid), and for a profile Reassign all bookings to… (the Reassign booking side panel). Default: off.
   */
  rowMenus?: boolean;
  /**
   * Hour cells (Grid views with editableHours): press on a cell and drag over others to fill them with its value (blue outline, like Manage roles); the selection can be copied and pasted
   * (Ctrl/Cmd+C, Ctrl/Cmd+V, as text: also to and from a spreadsheet), and Delete clears it. Escape or a click elsewhere drops it. Default: off.
   */
  cellFill?: boolean;
  /**
   * Quiet hour cells (Grid views with editableHours): the number sits in a field that is visible at rest (lighter on hover, blue while editing; on a role band a translucent field, on an engagement band a plain white number).
   * A booking cell has two areas: the field on top edits the hours, the bottom part with the category dot highlights on hover and opens the Booking side panel for that booking
   * (its dates and hours as availability rules, person, role, engagement, category). Default: off.
   */
  quietCells?: boolean;
  /** Navbar item clicked */
  onNavigate?: (id: string) => void;
  avatarInitials?: string;
};

export function BookingEngineScreen({
  editableHours = false, onHoursChange,
  view: initialView = "engagements", calendar: initialCalendar = "gantt", panel: initialPanel = "projects",
  engagements: engagementsIn = ENGAGEMENTS, weeks, roleRow, onCellChange, filters, onRemoveFilter, onClearFilters, onFilter, initialExpanded, ganttFrom, countLabel, rolePillText, tableProperties, onTableProperties, preferences: initialPreferences, onPreferences, screenPanels = false, coloredCells = false, fixMisalignments = false, rowMenus = false, cellFill = false, quietCells = false, onNavigate, avatarInitials,
}: BookingEngineScreenProps) {
  const ganttStart = new Date(`${ganttFrom ?? "2026-08-31"}T00:00:00Z`);
  // Hours model: what was typed into the Weekly / Monthly cells (whole week arrays per role / booking). Every row, panel and table field reads the engagements through it.
  const [scale, setScale] = useState<"daily" | "weekly" | "monthly">(editableHours && initialCalendar === "grid" ? "weekly" : "daily");
  const [hoursEdits, setHoursEdits] = useState<HoursEdits>({});
  // Bookings created by Fix misalignments (a different person than the ones booked): appended to their role
  const [addedBookings, setAddedBookings] = useState<Record<string, BookingEntry[]>>({});
  // Row menus: Reassign all bookings renames a person (old name → new name) on every booking they have; Pin moves a project to the top
  const [renames, setRenames] = useState<Record<string, string>>({});
  const [pinned, setPinned] = useState<string[]>([]);
  const renamed = Object.keys(renames).length
    ? engagementsIn.map(e => ({ ...e, roles: e.roles.map(r => ({ ...r, bookings: r.bookings.map(b => (renames[b.name] ? { ...b, name: renames[b.name] } : b)) })) }))
    : engagementsIn;
  const withAdded = Object.keys(addedBookings).length
    ? renamed.map(e => ({ ...e, roles: e.roles.map(r => (addedBookings[r.id] ? { ...r, bookings: [...r.bookings, ...addedBookings[r.id]] } : r)) }))
    : renamed;
  const baseEngagements = withAdded;
  const engagementsApplied = applyHours(baseEngagements, hoursEdits, { live: editableHours, start: ganttStart });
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
  // Sort: the select next to the counter (one choice per tab). Its options are the basic ones plus every field added in Table properties; a choice whose field was removed falls back to the default.
  const [sortChoice, setSortChoice] = useState<{ projects: string; workforce: string }>({ projects: defaultSort("engagements"), workforce: defaultSort("workforce") });
  const sortScope = panel === "workforce" ? "workforce" : view === "roles" ? "roles" : "engagements";
  const sortOpts = sortOptions(sortScope, tableCfg);
  const sortWanted = panel === "workforce" ? sortChoice.workforce : sortChoice.projects;
  const sortId = sortOpts.some(o => o.id === sortWanted) ? sortWanted : defaultSort(sortScope);
  const sortedProjects = sortProjects(engagementsApplied, panel === "workforce" ? "latest" : sortId, view === "roles" ? "roles" : "engagements");
  // Pinned projects stay on top of whatever the sort says
  const engagements = pinned.length
    ? [...sortedProjects.engagements].sort((a, b) => Number(pinned.includes(b.id)) - Number(pinned.includes(a.id)) || pinned.indexOf(a.id) - pinned.indexOf(b.id))
    : sortedProjects.engagements;
  const rowOrder = sortedProjects.order;
  const workforce = sortWorkforce(WORKFORCE, panel === "workforce" ? sortId : "az").map(withWeekPills);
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
  const openers: ScreenOpeners = screenPanels ? { role: id => setScreenOpen({ kind: "role", id, open: true }), engagement: id => setScreenOpen({ kind: "engagement", id, open: true }) } : null;
  // Workforce tab: the booking whose dot area was clicked (the Booking side panel of that booking)
  const [wfBookingOpen, setWfBookingOpen] = useState<{ profileId: string; bookingId: string; week: number; tab: "details" | "edit" } | null>(null);
  const openMisalignment = (roleId: string) => setMisRole(roleId);
  const openOverbooking = (roleId: string, bi: number) => setOverKey({ roleId, bi });
  // Fix misalignments: the role whose modal is open
  const [fixRole, setFixRole] = useState<string | null>(null);
  const fixBase = fixRole ? baseEngagements.flatMap(e => e.roles).find(r => r.id === fixRole) : undefined;
  const fixModel = fixBase ? roleModel(fixBase, hoursEdits) : undefined;
  const fixDone = () => { setFixRole(null); setMisRole(null); };
  const adjustRole = () => {
    if (!fixBase || !fixModel) return;
    const weeks = [...fixModel.booked];
    setHoursEdits(e => ({ ...e, [roleHoursKey(fixBase.id)]: weeks }));
    onHoursChange?.({ level: "role", roleId: fixBase.id, weeks });
    fixDone();
  };
  const adjustBookings = (who: { name: string; booked: boolean }) => {
    if (!fixBase || !fixModel) return;
    const missing = fixModel.requested.map((r, w) => Math.max(0, r - (fixModel.booked[w] ?? 0)));
    const bi = who.booked ? fixBase.bookings.findIndex(b => b.name === who.name) : -1;
    if (bi >= 0) {
      const weeks = fixModel.bookings[bi].map((h, w) => h + missing[w]);
      setHoursEdits(e => ({ ...e, [bookingHoursKey(fixBase.id, bi)]: weeks }));
      onHoursChange?.({ level: "booking", roleId: fixBase.id, bookingIndex: bi, weeks });
    } else {
      const entry: BookingEntry = { name: who.name, hours: "", weekHours: missing, ganttPills: [] };
      setAddedBookings(a => ({ ...a, [fixBase.id]: [...(a[fixBase.id] ?? []), entry] }));
      setExpandedRoles(prev => new Set(prev).add(fixBase.id));
      onHoursChange?.({ level: "booking", roleId: fixBase.id, bookingIndex: fixBase.bookings.length, weeks: missing });
    }
    fixDone();
  };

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

  // ── Row menus (rowMenus): ⋮ of an engagement, a role and a profile ─────────────────────────────
  const [menu, setMenu] = useState<{ target: MenuTarget; top: number; left: number } | null>(null);
  const [showAll, setShowAll] = useState<Set<string>>(new Set());                 // profile rows (`${roleId}:${bi}`) showing all the person's bookings
  const [hiddenOthers, setHiddenOthers] = useState<Set<string>>(new Set());       // `${profileKey}|${extraKey}`: other bookings hidden with their eye
  const [reassign, setReassign] = useState<{ name: string; roleId: string; bi: number } | null>(null);
  const [createFor, setCreateFor] = useState<{ wm?: string; role?: string; engagement?: string } | null>(null);
  // The Booking side panel of a booking cell (quietCells): the booking, the week that was clicked and the tab ("edit" after its Edit icon)
  const [bookingOpen, setBookingOpen] = useState<{ roleId: string; bi: number; week: number; tab: "details" | "edit" } | null>(null);
  const openBooking = (edit: NonNullable<RowCells["edit"]>, week: number) => setBookingOpen({ roleId: edit.roleId, bi: edit.bi!, week, tab: "details" });
  /** Everything the panel shows, from the booking's row: the person, role and engagement; its hours as availability rules (one per run of weeks with the same hours); category, title, notes and history */
  const bookingPanelData = (open: { roleId: string; bi: number; week: number }) => {
    const eng = engagements.find(e => e.roles.some(r => r.id === open.roleId));
    const role = eng?.roles.find(r => r.id === open.roleId);
    const booking = role?.bookings[open.bi];
    if (!eng || !role || !booking) return null;
    const hours = Array.from({ length: TIMELINE_DAYS / 7 }, (_, w) => booking.weekHours?.[w] ?? 0);
    const runs: { start: number; len: number; h: number }[] = [];
    hours.forEach((h, w) => { const last = runs[runs.length - 1]; if (h > 0) { if (last && last.start + last.len === w && last.h === h) last.len++; else runs.push({ start: w, len: 1, h }); } });
    const fmt = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    const cat = catOfBooking(booking);
    const owner = eng.assignee && eng.assignee !== "-" ? eng.assignee : "Spencer Harmon";
    const initials = (n: string) => n.split(" ").map(x => x[0]).join("").slice(0, 2).toUpperCase();
    const created = addDays(ganttStart, -35);
    const created2 = fmt(created);
    const day = (d: Date) => `${String(d.getUTCDate()).padStart(2, "0")}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${d.getUTCFullYear()}`;
    return {
      role, booking,
      data: {
        wmName: booking.name, wmInitials: initials(booking.name), roleName: role.name, engagementName: eng.name,
        rules: runs.map(r => ({ startDate: fmt(addDays(ganttStart, 7 * r.start)), endDate: fmt(addDays(ganttStart, 7 * (r.start + r.len - 1) + 4)), value: String(Math.round((r.h / 40) * 100)), total: `${r.h * r.len}h` })),
        activeRule: Math.max(1, runs.findIndex(r => open.week >= r.start && open.week < r.start + r.len) + 1),
        bookingCategory: cat === "red" ? "Holiday" : cat === "purple" ? "Internal training" : "Confirmed External Customer Project",
        bookingCategoryColor: cat === "red" ? "#F3A1B4" : cat === "purple" ? "#E3A1F3" : "#94B7EF",
        title: role.name, description: `${booking.name} booked on ${role.name} for ${eng.name}.`,
        showDateCreated: true, dateCreated: created2,
        notes: [{ author: owner, initials: initials(owner), date: day(created), text: `Booked ${booking.name} on ${role.name}.` }], notesCount: 1,
        history: [{ type: "simple" as const, actor: owner, initials: initials(owner), date: `${day(created)} 09:12`, action: "Booking created" }],
      },
    };
  };
  const bookingPanel = bookingOpen ? bookingPanelData(bookingOpen) : null;
  const closeBooking = () => setBookingOpen(null);
  const othersOf = (profileKey: string, name: string, roleId: string): ExtraBooking[] => {
    // The person's bookings on other roles of this screen, then a few from other projects (sample content), each with its pill row and weekly hours
    const real: ExtraBooking[] = engagements.flatMap(e => e.roles.flatMap(r => (r.id === roleId ? [] : r.bookings.flatMap((b, bi) => (b.name !== name ? [] : [{
      key: `${r.id}:${bi}`, label: `${e.name} - ${r.name}`, hours: b.hours.replace(" booked", ""), hoursNum: parseFloat(b.hours) || 0,
      category: (b.ganttPills?.[0]?.category ?? "booking-blue") as BookingPillCategory,
      pills: (b.ganttPills ?? []).map(p => ({ ...p, label: `${e.name} - ${r.name}` })), values: b.weekHours ?? weeklyFromPills(b.ganttPills),
    }])))));
    let h = 5381; for (const ch of name) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0;
    const shift = h % 5;
    const sample: ExtraBooking[] = SAMPLE_OTHER_BOOKINGS.map((o, i) => {
      const startCol = o.start + shift, w0 = Math.floor(startCol / 7), w1 = Math.floor((startCol + o.span - 1) / 7);
      const perWeek = Math.min(40, Math.round(o.n / (w1 - w0 + 1)));
      return {
        key: `s${i}`, label: o.label, hours: o.hours, hoursNum: o.n, category: o.category,
        pills: [{ category: o.category, label: o.label, hours: o.hours, startCol, spanCols: o.span }],
        values: Array.from({ length: TIMELINE_DAYS / 7 }, (_, w) => (w >= w0 && w <= w1 ? perWeek : 0)),
      };
    });
    return [...real, ...sample].filter(x => !hiddenOthers.has(`${profileKey}|${x.key}`));
  };
  const rx: RowExtras | undefined = rowMenus && panel === "projects" ? {
    onMenu: (t, e) => { const r = e.currentTarget.getBoundingClientRect(); setMenu({ target: t, top: r.top, left: r.right + 8 }); },
    showAll, othersOf,
    onHideAll: k => setShowAll(prev => { const n = new Set(prev); n.delete(k); return n; }),
    onHideOther: (k, xk) => setHiddenOthers(prev => new Set(prev).add(`${k}|${xk}`)),
    onStep: (dir, pills) => {
      const box = scrollRef.current; if (!box) return;
      const cur = box.scrollLeft / tl.ppd;
      const starts = [...new Set(pills.map(p => p.startCol))].sort((a, b) => a - b);
      const target = dir === 1 ? starts.find(c => c > cur + 1) : [...starts].reverse().find(c => c < cur - 1);
      if (target !== undefined) box.scrollTo({ left: Math.max(0, target * tl.ppd - 8), behavior: "smooth" });
    },
    pinned: new Set(pinned),
  } : undefined;

  const projectsFlatRows = view === "roles"
    ? buildRolesRows(engagements, expandedRoles, toggleRole, openMisalignment, openOverbooking, tableCfg, rx, rowOrder)
    : buildRows(engagements, expanded, expandedRoles, toggleEng, toggleRole, openMisalignment, openOverbooking, tableCfg, rx, rowOrder);

  const workforceFlatRows = buildWorkforceRows(workforce, expandedWf, toggleWf, tableCfg, { metric: wfMetric });

  const flatRows = panel === "workforce" ? workforceFlatRows : projectsFlatRows;

  // Table columns are named after the view's root row type; the other row types fill them by position
  const rootKind: RowKind = panel === "workforce" ? "profile" : view === "roles" ? "role" : "engagement";
  const tbl: TableLayout = {
    cfg: tableCfg,
    // A column is named after the view's root row type: where that type has no field in the column (e.g. Delta, which exists on roles only) the header stays empty
    headers: tableCfg[rootKind].table.map(id => FIELD_CATALOG[rootKind].find(d => d.id === id)?.label ?? id),
    titleLabel: TITLE_LABEL[rootKind],
    rootKind,
    sortNode: (
      <SortSelect
        value={sortId} options={sortOpts}
        // Fields were added to the table: the list grows, so it gets a search box (the Workforce list always has one)
        searchable={panel === "workforce" || sortOpts.length > 4}
        onChange={id => setSortChoice(c => (panel === "workforce" ? { ...c, workforce: id } : { ...c, projects: id }))}
      />
    ),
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

  // ── Hour cells: drag fill, copy / paste (cellFill) ────────────────────────────────────────────────
  // Press on a cell and drag over others: the rectangle is outlined and, on release, every cell in it takes the value of the cell the drag started from.
  // The selection (a click selects one cell) can be copied (Ctrl/Cmd+C, as tab-separated text) and pasted at its top-left cell (Ctrl/Cmd+V); Delete clears it.
  const fillOn = cellFill && showCells;
  const [dragA, setDragA] = useState<{ r: number; c: number } | null>(null);
  const [dragB, setDragB] = useState<{ r: number; c: number } | null>(null);
  const [cellSel, setCellSel] = useState<CellSel | null>(null);
  const [cellCopied, setCellCopied] = useState<CellSel | null>(null);
  const clip = useRef("");
  const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  // A drag only fills rows of the kind it started on (only roles' or only profiles' bookings): the other kinds in between are left out of the rectangle, not just skipped
  const rectOf = (a: { r: number; c: number }, b: { r: number; c: number }): CellSel => {
    const kind = flatRows[a.r]?.kind;
    return { rows: range(Math.min(a.r, b.r), Math.max(a.r, b.r)).filter(r => flatRows[r]?.kind === kind), c0: Math.min(a.c, b.c), c1: Math.max(a.c, b.c) };
  };
  const dragging = !!dragA && !!dragB && (dragA.r !== dragB.r || dragA.c !== dragB.c);
  const colCount = hoursScale === "weekly" ? TIMELINE_DAYS / 7 : hoursScale === "monthly" ? monthGroups.length : TIMELINE_DAYS;
  const cellsOfRow = (r: number) => (flatRows[r] ? colsOf(flatRows[r], hoursScale, monthGroups) : []);
  /** Put values into cells: rows that cannot be edited (engagements, weekends of the Daily scale) are skipped; cells of one row are written together */
  const applyCells = (list: { r: number; c: number; v: number }[]) => {
    const byRow = new Map<number, number[]>();
    list.forEach(({ r, c, v }) => {
      const cells = flatRows[r]?.cells;
      if (!cells?.edit || c < 0 || c >= colCount || (hoursScale === "daily" && c % 7 >= 5)) return;
      const weeks = byRow.get(r) ?? Array.from({ length: TIMELINE_DAYS / 7 }, (_, w) => cells.values[w] ?? 0);
      setCol(weeks, hoursScale, monthGroups, c, Math.max(0, v));
      byRow.set(r, weeks);
    });
    byRow.forEach((weeks, r) => editHours(flatRows[r].cells!.edit!, weeks));
  };
  const allCells = (sel: CellSel, v: number) => sel.rows.flatMap(r => range(sel.c0, sel.c1).map(c => ({ r, c, v })));
  const pasteText = (text: string) => {
    if (!cellSel) return;
    const matrix = text.replace(/\r/g, "").replace(/\n+$/, "").split("\n").map(l => l.split("\t").map(x => { const n = parseFloat(x.replace(",", ".")); return isFinite(n) ? Math.max(0, Math.round(n)) : 0; }));
    const multi = cellSel.rows.length > 1 || cellSel.c1 > cellSel.c0;
    if (matrix.length === 1 && matrix[0].length === 1 && multi) { applyCells(allCells(cellSel, matrix[0][0])); return; }   // one value over a selection fills it
    applyCells(matrix.flatMap((line, i) => line.map((v, j) => ({
      r: cellSel.rows.length > 1 ? cellSel.rows[i] : cellSel.rows[0] + i, c: cellSel.c0 + j, v,
    }))).filter(x => x.r !== undefined && x.r < flatRows.length));
  };
  useEffect(() => { setCellSel(null); setCellCopied(null); setDragA(null); setDragB(null); }, [hoursScale, view, calendar, panel]);
  useEffect(() => { if (dragging) { (document.activeElement as HTMLElement | null)?.blur?.(); window.getSelection()?.removeAllRanges(); } }, [dragging]);
  useEffect(() => {
    if (!fillOn || !dragA) return;
    const up = () => {
      if (dragging && dragB) {
        const sel = rectOf(dragA, dragB);
        const v = cellsOfRow(dragA.r)[dragA.c] ?? 0;
        applyCells(allCells(sel, v).filter(x => !(x.r === dragA.r && x.c === dragA.c)));
        setCellSel(sel);
      } else setCellSel({ rows: [dragA.r], c0: dragA.c, c1: dragA.c });
      setCellCopied(null);
      setDragA(null); setDragB(null);
    };
    window.addEventListener("mouseup", up);
    return () => window.removeEventListener("mouseup", up);
  });
  useEffect(() => {
    if (!fillOn) return;
    const typing = () => (document.activeElement as HTMLElement | null)?.tagName === "INPUT";
    const down = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setCellSel(null); setCellCopied(null); return; }
      if (!cellSel) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "c") {
        if (typing() && cellSel.rows.length === 1 && cellSel.c0 === cellSel.c1) return;   // a cell being edited: copy its text as usual
        e.preventDefault();
        const text = cellSel.rows.map(r => range(cellSel.c0, cellSel.c1).map(c => { const v = cellsOfRow(r)[c] ?? 0; return v ? String(v) : ""; }).join("\t")).join("\n");
        clip.current = text;
        navigator.clipboard?.writeText(text).catch(() => {});
        setCellCopied(cellSel);
      } else if ((e.key === "Delete" || e.key === "Backspace") && !typing()) {
        e.preventDefault();
        applyCells(allCells(cellSel, 0));
      }
    };
    const paste = (e: ClipboardEvent) => {
      if (!cellSel) return;
      const text = e.clipboardData?.getData("text/plain") || clip.current;
      if (!text) return;
      e.preventDefault();
      (document.activeElement as HTMLElement | null)?.blur?.();
      pasteText(text);
      setCellCopied(null);
    };
    const press = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest?.("[data-hours-cell]")) { setCellSel(null); setCellCopied(null); } };
    window.addEventListener("keydown", down); window.addEventListener("paste", paste); window.addEventListener("mousedown", press);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("paste", paste); window.removeEventListener("mousedown", press); };
  });
  const fillUi: FillUi | undefined = fillOn ? {
    sel: dragging && dragA && dragB ? rectOf(dragA, dragB) : cellSel && (cellSel.rows.length > 1 || cellSel.c1 > cellSel.c0) ? cellSel : null,
    copied: cellCopied,
    onDown: (r, c) => { if (flatRows[r]?.kind === "engagement") return; setDragA({ r, c }); setDragB({ r, c }); },   // engagement cells are not drag sources
    onEnter: (r, c) => { if (dragA) setDragB({ r, c }); },
  } : undefined;

  // ── Row menu: what each action does ───────────────────────────────────────────────────────────
  const rowKeyOf = (t: MenuTarget) => (t.kind === "engagement" ? t.engId : t.kind === "role" ? t.roleId! : `${view === "roles" ? "roles-" : ""}${t.roleId}-b${t.bi}`);
  /** Calendar rows of the bookings within a row (the profile rows under an engagement / a role, or the profile itself) */
  const bookingRowsWithin = (t: MenuTarget): number[] => {
    const i = flatRows.findIndex(r => r.key === rowKeyOf(t));
    if (i < 0) return [];
    if (t.kind === "profile") return [i];
    const out: number[] = [];
    for (let j = i + 1; j < flatRows.length && flatRows[j].kind !== t.kind && !(t.kind === "role" && flatRows[j].kind === "engagement"); j++) if (flatRows[j].kind === "profile") out.push(j);
    return out;
  };
  const profileKeysOf = (t: MenuTarget): string[] => {
    const eng = engagements.find(e => e.id === t.engId);
    const roles = t.kind === "engagement" ? eng?.roles ?? [] : (eng?.roles ?? []).filter(r => r.id === t.roleId);
    return t.kind === "profile" ? [`${t.roleId}:${t.bi}`] : roles.flatMap(r => r.bookings.map((_, bi) => `${r.id}:${bi}`));
  };
  const menuItems = (t: MenuTarget): DropdownItem[] => {
    const keys = profileKeysOf(t);
    const allShown = keys.length > 0 && keys.every(k => showAll.has(k));
    const within = bookingRowsWithin(t);
    const eng = engagements.find(e => e.id === t.engId);
    const items: DropdownItem[] = [];
    if (t.kind !== "role") items.push({ id: "create", label: "Create Booking", icon: "add" });
    if (t.kind === "engagement") items.push(pinned.includes(t.engId) ? { id: "pin", label: "Unpin this project", icon: "unpin" } : { id: "pin", label: "Pin this project to the top", icon: "pin" });
    items.push({ id: "workforce", label: "Show in Workforce tab", icon: "profiles" });
    items.push({
      id: "showall", icon: "shown", disabled: keys.length === 0,
      label: t.kind === "profile" ? `${allShown ? "Hide" : "Show"} all bookings from this Workforce Member` : `${allShown ? "Hide" : "Show"} all bookings from people booked to this project`,
    });
    items.push({ id: "within", label: "Select all bookings within", icon: "bulk", disabled: !fillOn || within.length === 0 });
    if (t.kind === "profile") items.push({ id: "reassign", label: "Reassign all bookings to...", icon: "reassign" });
    void eng;
    return items;
  };
  const runMenu = (t: MenuTarget, id: string) => {
    setMenu(null);
    const eng = engagements.find(e => e.id === t.engId);
    const role = eng?.roles.find(r => r.id === t.roleId);
    const wm = t.kind === "profile" ? role?.bookings[t.bi!]?.name : undefined;
    if (id === "create") setCreateFor({ wm, role: role?.name, engagement: eng?.name });
    else if (id === "pin") setPinned(p => (p.includes(t.engId) ? p.filter(x => x !== t.engId) : [t.engId, ...p]));
    else if (id === "workforce") {
      const names = t.kind === "profile" ? [wm] : (t.kind === "role" ? role?.bookings : eng?.roles.flatMap(r => r.bookings))?.map(b => b.name);
      const ids = WORKFORCE.filter(w => names?.includes(w.name)).map(w => w.id);
      if (ids.length) setExpandedWf(prev => new Set([...prev, ...ids]));
      setPanel("workforce");
    } else if (id === "showall") {
      const keys = profileKeysOf(t);
      setShowAll(prev => { const n = new Set(prev); const all = keys.every(k => n.has(k)); keys.forEach(k => (all ? n.delete(k) : n.add(k))); return n; });
      if (t.kind === "engagement") setExpanded(prev => new Set(prev).add(t.engId));
      if (t.kind !== "profile") setExpandedRoles(prev => { const n = new Set(prev); (t.kind === "role" ? [t.roleId!] : eng?.roles.map(r => r.id) ?? []).forEach(x => n.add(x)); return n; });
    } else if (id === "within") {
      const rows = bookingRowsWithin(t);
      if (rows.length) setCellSel({ rows, c0: 0, c1: colCount - 1 });
    } else if (id === "reassign" && wm) setReassign({ name: wm, roleId: t.roleId!, bi: t.bi! });
  };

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
            <WorkforceGridCalendar metric={wfMetric} quiet={quietCells} onBooking={quietCells ? (profileId, bookingId, week) => setWfBookingOpen({ profileId, bookingId, week, tab: "details" }) : undefined} profiles={workforce} flatRows={flatRows} leftWidth={leftWidth} onDragStart={onDragStart} tbl={tbl} expanded={expandedWf} scrollRef={scrollRef} onScroll={tl.updateThumb} colW={tl.colW} />
          ) : effectiveCalendar === "grid" && !hoursMode ? (
            /* ── Projects Grid ── */
            <GridCalendar engagements={engagements} view={view} flatRows={flatRows} leftWidth={leftWidth} onDragStart={onDragStart} tbl={tbl} expanded={expanded} expandedRoles={expandedRoles} weeks={weeks} roleRow={roleRow} countLabel={countLabel} onCellChange={onCellChange} focusWeek={focusWeek} scrollRef={scrollRef} onScroll={tl.updateThumb} colW={tl.colW} order={rowOrder} />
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
                  {flatRows.map((row, ri) => !showCells
                    ? (
                      <Fragment key={row.key}>
                        <GanttRow height={row.mainHeight ?? row.height} pills={row.rightPills} summary={row.summary} colW={tl.ppd} gridUnit={tl.hUnit} rolePillText={rolePillText} dashed={row.dashed} borderless={!!row.extras?.length} />
                        {/* The person's other bookings, one line each, with the eye that hides it */}
                        {row.extras?.map((x, xi) => (
                          <GanttRow key={x.key} height={SUB_H} pills={x.pills} colW={tl.ppd} gridUnit={tl.hUnit} otherBookings onHide={() => row.onHideExtra?.(x.key)} borderless={xi < row.extras!.length - 1} />
                        ))}
                      </Fragment>
                    )
                    : (
                      <Fragment key={row.key}>
                        <HoursCellsRow height={row.mainHeight ?? row.height} row={row} scale={hoursScale} colW={tl.colW} monthGroups={monthGroups} onEdit={editHours} colored={coloredCells} ri={ri} ui={fillUi} quiet={quietCells} onBooking={openBooking} />
                        {row.extras?.map(x => (
                          <HoursCellsRow key={x.key} height={SUB_H} scale={hoursScale} colW={tl.colW} monthGroups={monthGroups} onEdit={editHours} quiet={quietCells}
                            row={{ ...row, key: x.key, kind: "profile", dashed: undefined, cells: { values: x.values, readOnly: true, category: x.category === "booking-red" ? "red" : x.category === "booking-purple" ? "purple" : "blue" } } as FlatRow} />
                        ))}
                      </Fragment>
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
        return <MisalignmentSidePanel open={!!data} onClose={() => setMisRole(null)} data={data} onFix={fixMisalignments && editableHours && data ? () => setFixRole(role!.id) : undefined} />;
      })()}

      {/* Fix misalignments: opened by the Fix button of the Misalignments panel, over an overlay */}
      {fixMisalignments && fixBase && fixModel && (
        <FixMisalignmentsModal
          open={!!fixRole} onClose={() => setFixRole(null)}
          bookedWms={fixBase.bookings.map(b => b.name)}
          requestedHours={sumHours(fixModel.requested)} bookedHours={sumHours(fixModel.booked)}
          missingHours={fixModel.requested.reduce((n, r, w) => n + Math.max(0, r - (fixModel.booked[w] ?? 0)), 0)}
          excessHours={fixModel.booked.reduce((n, b, w) => n + Math.max(0, b - (fixModel.requested[w] ?? 0)), 0)}
          onAdjustRole={adjustRole} onAdjustBookings={adjustBookings}
        />
      )}

      {/* Row menu (rowMenus): the actions of the ⋮ that was clicked */}
      {menu && (
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 60 }} onClick={() => setMenu(null)} onContextMenu={e => { e.preventDefault(); setMenu(null); }} />
          <div style={{ position: "fixed", zIndex: 61, width: 300, left: Math.max(8, Math.min(menu.left, window.innerWidth - 308)), top: Math.max(8, Math.min(menu.top - 4, window.innerHeight - 290)) }}>
            <DropdownActions items={menuItems(menu.target)} onSelect={id => runMenu(menu.target, id)} />
          </div>
        </>
      )}

      {/* Create Booking: the Booking side panel, for the engagement / role / person of the row */}
      <BookingSidePanel
        open={!!createFor} onClose={() => setCreateFor(null)} tab="create-single"
        data={{ wmName: createFor?.wm, roleName: createFor?.role, engagementName: createFor?.engagement, onSave: () => setCreateFor(null) }}
      />

      {/* Booking cells (quietCells): the Booking side panel of the booking whose dot area was clicked */}
      {quietCells && bookingOpen && bookingPanel && (
        <BookingSidePanel
          key={`${bookingOpen.roleId}:${bookingOpen.bi}`} open onClose={closeBooking} tab={bookingOpen.tab}
          data={{
            ...bookingPanel.data,
            onEdit: () => setBookingOpen(o => (o ? { ...o, tab: "edit" } : o)),
            onSave: closeBooking,
            // Clone: the same person on the same role with the same hours, as a new booking
            onClone: () => {
              const { role, booking } = bookingPanel;
              setAddedBookings(a => ({ ...a, [role.id]: [...(a[role.id] ?? []), { ...booking, weekHours: [...(booking.weekHours ?? [])], ganttPills: [], misaligned: undefined, misalignedWeeks: undefined, fields: undefined }] }));
              setExpandedRoles(prev => new Set(prev).add(role.id));
              closeBooking();
            },
            // Reassign: the Reassign booking panel (bulk) for this person
            onReassign: () => { setReassign({ name: bookingPanel.booking.name, roleId: bookingPanel.role.id, bi: bookingOpen.bi }); closeBooking(); },
            // Remove: the booking keeps its row with no hours
            onRemove: () => { editHours({ kind: "booking", roleId: bookingPanel.role.id, bi: bookingOpen.bi }, Array.from({ length: TIMELINE_DAYS / 7 }, () => 0)); closeBooking(); },
          }}
        />
      )}

      {/* Workforce tab (quietCells): the Booking side panel of the booking whose dot area was clicked */}
      {quietCells && wfBookingOpen && (() => {
        const profile = WORKFORCE.find(w => w.id === wfBookingOpen.profileId);
        const booking = profile?.bookings.find(b => b.id === wfBookingOpen.bookingId);
        if (!profile || !booking) return null;
        const weekStart = new Date(Date.UTC(2026, 8, 28));   // W40 2026, the first week of the Workforce grid
        const hours = Array.from({ length: WF_WEEK_COUNT }, (_, w) => booking.gridValues?.[w] ?? 0);
        const runs: { start: number; len: number; h: number }[] = [];
        hours.forEach((h, w) => { const last = runs[runs.length - 1]; if (h > 0) { if (last && last.start + last.len === w && last.h === h) last.len++; else runs.push({ start: w, len: 1, h }); } });
        const fmt = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
        const initials = profile.name.split(" ").map(x => x[0]).join("").slice(0, 2).toUpperCase();
        const close = () => setWfBookingOpen(null);
        return (
          <BookingSidePanel
            key={`${profile.id}:${booking.id}`} open onClose={close} tab={wfBookingOpen.tab}
            data={{
              wmName: profile.name, wmInitials: initials, roleName: booking.roleName, engagementName: booking.engagementName || "-",
              rules: runs.map(r => ({ startDate: fmt(addDays(weekStart, 7 * r.start)), endDate: fmt(addDays(weekStart, 7 * (r.start + r.len - 1) + 4)), value: String(Math.round((r.h / 40) * 100)), total: `${r.h * r.len}h` })),
              activeRule: Math.max(1, runs.findIndex(r => wfBookingOpen.week >= r.start && wfBookingOpen.week < r.start + r.len) + 1),
              bookingCategory: booking.dotCategory === "purple" ? "Internal training" : "Confirmed External Customer Project",
              bookingCategoryColor: booking.dotCategory === "purple" ? "#E3A1F3" : "#94B7EF",
              title: booking.roleName, description: `${profile.name} booked on ${booking.roleName}.`,
              onEdit: () => setWfBookingOpen(o => (o ? { ...o, tab: "edit" } : o)),
              onSave: close,
            }}
          />
        );
      })()}

      {/* Reassign all bookings to…: the Reassign booking side panel (bulk): the person's bookings and who they go to */}
      {reassign && (() => {
        const eng = engagements.find(e => e.roles.some(r => r.id === reassign.roleId));
        const role = eng?.roles.find(r => r.id === reassign.roleId);
        const mine = engagements.flatMap(e => e.roles.flatMap(r => r.bookings.filter(b => b.name === reassign.name).map(b => ({ e, r, b }))));
        const fmt = (col: number) => addDays(ganttStart, col).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
        const bulk = mine.map(({ e, r, b }) => {
          const ps = b.ganttPills ?? [];
          const a = ps.length ? Math.min(...ps.map(p => p.startCol)) : 0, z = ps.length ? Math.max(...ps.map(p => p.startCol + p.spanCols - 1)) : 0;
          return { booking: `${e.name} - ${r.name}`, role: r.name, category: "Booking", dates: ps.length ? `${fmt(a)} - ${fmt(z)}` : "-", hours: parseFloat(b.hours) || 0 };
        });
        return (
          <ReassignSidePanel
            open variant="bulk" onClose={() => setReassign(null)}
            data={{
              roleTitle: role?.name ?? "", fromName: reassign.name, bookingCount: bulk.length, bulkBookings: bulk,
              candidates: REASSIGN_CANDIDATES.filter(c => c.name !== reassign.name),
              onReassign: id => { const c = REASSIGN_CANDIDATES.find(x => x.id === id); if (c) setRenames(r => ({ ...r, [reassign.name]: c.name })); setReassign(null); },
              onCancel: () => setReassign(null),
            }}
          />
        );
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
        if (screenOpen.kind === "role" && screenOpen.id.startsWith("wf:")) {
          // A booking of the Workforce tab: the role behind it
          const b = WORKFORCE.flatMap(w => w.bookings).find(x => `wf:${x.id}` === screenOpen.id);
          if (!b) return null;
          const hrs = parseFloat(b.hours) || 0;
          return <RolePanel key={screenOpen.id} open={screenOpen.open} onClose={close} title={b.roleName} wfState={b.wfState ?? "booked"} id={b.roleCode} booked={b.wfState === "booked" || b.wfState === "confirmed" ? hrs : 0} requested={hrs} />;
        }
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
