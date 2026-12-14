// Sorting of the Booking Engine's left table (the select next to the counter: "Latest first", "A-Z" ...).
//
// Options: the basic ones of the tab, then every field added in Table properties (as a table column or inline), each in both directions ("Requested hours desc", "Requested hours asc").
//   Projects tab    A-Z, Z-A, Latest first, Oldest first + the fields of the engagements, roles and profiles the view shows
//   Workforce tab   A-Z, Z-A, Billable Utilization desc / asc, Availability desc / asc + the profile fields
// A field sorts the rows of its own level: engagements among engagements, roles inside their engagement (among all roles in the Roles view), profiles inside their role.

import { useRef, useState } from "react";

import { InputSelect } from "../../components/input/input";
import { DropdownSelection } from "../../components/dropdown/dropdown";
import type { DropdownItem } from "../../components/dropdown/dropdown";
import { FIELD_CATALOG, engagementValues, roleValues, profileValues } from "./table_fields";
import type { RowKind, TableFieldsConfig } from "./table_fields";
import type { EngagementEntry, RoleEntry, BookingEntry } from "./booking_engine";

export type SortOption = { id: string; label: string };
export type SortScope = "engagements" | "roles" | "workforce";

type Dir = "asc" | "desc";
type Parsed =
  | { type: "az" | "za" | "latest" | "oldest" }
  | { type: "util" | "avail"; dir: Dir }
  | { type: "field"; kind: RowKind; field: string; dir: Dir };

const KIND_NAME: Record<RowKind, string> = { engagement: "engagement", role: "role", profile: "profile" };

export const defaultSort = (scope: SortScope) => (scope === "workforce" ? "az" : "latest");

/** The options of the select: the basic ones, then the fields of Table properties (in the order engagement, role, profile; each field "desc" then "asc") */
export function sortOptions(scope: SortScope, cfg: TableFieldsConfig): SortOption[] {
  const base: SortOption[] = scope === "workforce"
    ? [
      { id: "az", label: "A-Z" }, { id: "za", label: "Z-A" },
      { id: "util:desc", label: "Billable Utilization desc" }, { id: "util:asc", label: "Billable Utilization asc" },
      { id: "avail:desc", label: "Availability desc" }, { id: "avail:asc", label: "Availability asc" },
    ]
    : [{ id: "az", label: "A-Z" }, { id: "za", label: "Z-A" }, { id: "latest", label: "Latest first" }, { id: "oldest", label: "Oldest first" }];
  const kinds: RowKind[] = scope === "engagements" ? ["engagement", "role", "profile"] : scope === "roles" ? ["role", "profile"] : ["profile"];
  const fields = kinds.flatMap(kind => {
    const ids = [...new Set([...cfg[kind].table, ...cfg[kind].inline])];
    return ids.map(id => ({ kind, id, label: FIELD_CATALOG[kind].find(d => d.id === id)?.label ?? id }));
  });
  // The same name on two levels ("Status" of an engagement and of a role) gets the level in brackets
  const dup = (label: string) => fields.filter(f => f.label === label).length > 1;
  return [
    ...base,
    ...fields.flatMap(f => (["desc", "asc"] as Dir[]).map(dir => ({ id: `f:${f.kind}:${f.id}:${dir}`, label: `${f.label}${dup(f.label) ? ` (${KIND_NAME[f.kind]})` : ""} ${dir}` }))),
  ];
}

function parse(id: string): Parsed {
  if (id === "az" || id === "za" || id === "latest" || id === "oldest") return { type: id };
  const [a, b, c, d] = id.split(":");
  if (a === "util" || a === "avail") return { type: a, dir: b as Dir };
  return { type: "field", kind: b as RowKind, field: c, dir: d as Dir };
}

// ── Comparing values ──────────────────────────────────────────────────────────

/** A cell's text as something comparable: dates (dd-mm-yyyy) and numbers ("120h", "-24h", "26%") compare as such, the rest as lowercase text; "-" is empty */
function keyOf(v: string | undefined): number | string | null {
  if (v === undefined || v === "" || v === "-") return null;
  const d = /^(\d{2})-(\d{2})-(\d{4})$/.exec(v);
  if (d) return Date.UTC(+d[3], +d[2] - 1, +d[1]);
  if (/^[+-]?\d[\d.,]*\s?[a-z%]*$/i.test(v.trim())) return parseFloat(v.replace(/[^\d.+-]/g, ""));
  return v.toLowerCase();
}
/** Ascending or descending; rows without a value always go last */
function compare(a: string | undefined, b: string | undefined, dir: Dir): number {
  const x = keyOf(a), y = keyOf(b);
  if (x === null && y === null) return 0;
  if (x === null) return 1;
  if (y === null) return -1;
  const r = typeof x === "number" && typeof y === "number" ? x - y : typeof x === "number" ? -1 : typeof y === "number" ? 1 : x.localeCompare(y, undefined, { numeric: true });
  return dir === "asc" ? r : -r;
}
const byName = (dir: Dir) => (a: string, b: string) => (dir === "asc" ? a.localeCompare(b, undefined, { numeric: true }) : b.localeCompare(a, undefined, { numeric: true }));

// ── Values of a row (the same ones the table shows) ───────────────────────────

const engValue = (e: EngagementEntry, field: string) => engagementValues(e)[field];
const roleValue = (e: EngagementEntry, r: RoleEntry, field: string) =>
  roleValues({ id: r.id, name: r.name, state: r.state, roleId: r.roleId, expiry: r.expiry, assignee: r.assignee, dueDays: e.dueDays, engagement: e.name, resource: r.bookings[0]?.name, fields: r.fields })[field];
const profileValue = (b: BookingEntry, field: string) => profileValues({ name: b.name, fields: b.fields })[field];

// ── Applying the sort ─────────────────────────────────────────────────────────

/** Which row of each level goes first, for the Projects tab. Engagements and roles are returned in order; bookings (their position is part of their key) as a permutation per role. */
export type RowOrder = {
  /** Roles view: every role's id, in order (the roles of all engagements are one list there) */
  roles?: string[];
  /** Per role id: the order of its bookings, as indexes into `role.bookings` */
  bookings?: Record<string, number[]>;
};

export function sortProjects(engagements: EngagementEntry[], id: string, view: "engagements" | "roles"): { engagements: EngagementEntry[]; order: RowOrder } {
  const s = parse(id);
  const order: RowOrder = {};
  let engs = engagements;
  const allRoles = () => engagements.flatMap(e => e.roles.map(r => ({ e, r })));
  if (s.type === "oldest") {
    if (view === "engagements") engs = [...engagements].reverse();
    else order.roles = allRoles().reverse().map(x => x.r.id);
  } else if (s.type === "az" || s.type === "za") {
    const cmp = byName(s.type === "az" ? "asc" : "desc");
    if (view === "engagements") engs = [...engagements].sort((a, b) => cmp(a.name, b.name));
    else order.roles = allRoles().sort((a, b) => cmp(a.r.name, b.r.name)).map(x => x.r.id);
  } else if (s.type === "field") {
    if (s.kind === "engagement" && view === "engagements") {
      engs = [...engagements].sort((a, b) => compare(engValue(a, s.field), engValue(b, s.field), s.dir));
    } else if (s.kind === "role") {
      if (view === "engagements") engs = engagements.map(e => ({ ...e, roles: [...e.roles].sort((a, b) => compare(roleValue(e, a, s.field), roleValue(e, b, s.field), s.dir)) }));
      else order.roles = allRoles().sort((a, b) => compare(roleValue(a.e, a.r, s.field), roleValue(b.e, b.r, s.field), s.dir)).map(x => x.r.id);
    } else if (s.kind === "profile") {
      order.bookings = {};
      engagements.forEach(e => e.roles.forEach(r => {
        order.bookings![r.id] = r.bookings.map((_, i) => i).sort((i, j) => compare(profileValue(r.bookings[i], s.field), profileValue(r.bookings[j], s.field), s.dir));
      }));
    }
  }
  return { engagements: engs, order };
}

type SortableProfile = { name: string; department?: string; utilPct: number; availHours: string };
/** The Workforce tab's profiles in order */
export function sortWorkforce<T extends SortableProfile>(profiles: T[], id: string): T[] {
  const s = parse(id);
  const copy = [...profiles];
  if (s.type === "az" || s.type === "za") return copy.sort((a, b) => byName(s.type === "az" ? "asc" : "desc")(a.name, b.name));
  if (s.type === "util") return copy.sort((a, b) => (s.dir === "asc" ? a.utilPct - b.utilPct : b.utilPct - a.utilPct));
  if (s.type === "avail") { const n = (p: T) => parseFloat(p.availHours) || 0; return copy.sort((a, b) => (s.dir === "asc" ? n(a) - n(b) : n(b) - n(a))); }
  if (s.type === "field") return copy.sort((a, b) => compare(profileValues({ name: a.name, department: a.department })[s.field], profileValues({ name: b.name, department: b.department })[s.field], s.dir));
  return profiles;
}

/** The roles of all engagements in the Roles view's order (undefined = as they come) */
export function orderRoles<T extends { id: string }>(items: T[], order?: string[]): T[] {
  if (!order) return items;
  const pos = new Map(order.map((id, i) => [id, i]));
  return [...items].sort((a, b) => (pos.get(a.id) ?? 0) - (pos.get(b.id) ?? 0));
}

// ── The select ────────────────────────────────────────────────────────────────

/** The sort select: opens the options under it, with a search box once fields were added to the table */
export function SortSelect({ value, options, onChange, searchable }: { value: string; options: SortOption[]; onChange: (id: string) => void; searchable?: boolean }) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const current = options.find(o => o.id === value)?.label ?? options[0]?.label ?? "";
  const items: DropdownItem[] = options.map(o => ({ id: o.id, label: o.label }));
  return (
    <div ref={box} style={{ display: "inline-block" }}>
      <InputSelect value={current} onClick={() => { const r = box.current?.getBoundingClientRect(); setPos(p => (p || !r ? null : { top: r.bottom + 4, left: r.left })); }} />
      {pos && (
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 60 }} onClick={() => setPos(null)} />
          <div style={{ position: "fixed", zIndex: 61, top: pos.top, left: pos.left, width: 260, maxHeight: "min(420px, calc(100vh - 120px))", overflowY: "auto", borderRadius: 8, background: "var(--palette-white-0)", boxShadow: "var(--shadow-panel)" }}>
            <DropdownSelection items={items} selectedId={value} onSelect={id => { onChange(id); setPos(null); }} searchable={searchable} />
          </div>
        </>
      )}
    </div>
  );
}
