// ProjectsFiltersSidePanel — the Workflow "Filters" panel (Projects: engagements and their roles)
//
//   Header:  "Filters" + Clear link (filter-clean icon)                       Auto refresh switch + close
//   Section "Engagements" (collapsible):  Search + a 4-column grid of fields (selects, Yes / No pairs, Starting soon)
//   Section "Roles" (switch + info icon): Search + a 4-column grid of fields — including Target allocation
//   Saved filters (accordion), Cancel | Save filters | Apply
//
// Fields are selects (multi-select: "2 selected"), "Starts within" (a date-style select), Yes / No checkbox pairs and single checkboxes.
// `value.fields` holds what is picked per field id ("engagement.state", "role.targetAllocation" …): option ids; Yes / No fields hold "yes" and / or "no".
// Apply sends the draft to `onApply`; with Auto refresh on every change goes to `onLive` as well. Clear empties the draft.
// A host that only drives some fields passes `liveFields`; the others call `onUnavailable` instead of opening.

import React, { useEffect, useState } from "react";
import { SidePanel } from "./side_panel";
import { Header } from "../header/header";
import { Icon } from "../icon/icon";
import { Button } from "../button/button";
import { Switch } from "../switch/switch";
import { Accordion } from "../accordion/accordion";
import { Checkbox } from "../checkbox/checkbox";
import { Input, InputSearch, InputSelect } from "../input/input";
import { DropdownMultiSelection, DropdownSelection } from "../dropdown/dropdown";
import type { DropdownItem } from "../dropdown/dropdown";
import { SavedFilters } from "../saved_filters/saved_filters";
import type { SavedFilter } from "../saved_filters/saved_filters";
import { Actions } from "../actions/actions";
import { Tooltip } from "../tooltip/tooltip";

// ── Types ─────────────────────────────────────────────────────────────────────

export type ProjectsFiltersValue = {
  /** Search box of the Engagements section */
  engagementTerm: string;
  /** The Roles switch: off = the role fields are disabled and do not filter */
  rolesOn: boolean;
  /** Search box of the Roles section */
  roleTerm: string;
  /** Field id → picked option ids ("engagement.<field>" / "role.<field>") */
  fields: Record<string, string[]>;
};

export const NO_PROJECTS_FILTERS: ProjectsFiltersValue = { engagementTerm: "", rolesOn: true, roleTerm: "", fields: {} };

type FieldKind = "select" | "date" | "yesno" | "check";
export type ProjectsFilterField = { id: string; label: string; kind: FieldKind };

const f = (section: "engagement" | "role", key: string, label: string, kind: FieldKind = "select"): ProjectsFilterField => ({ id: `${section}.${key}`, label, kind });

/** Engagements section, in grid order (4 per row) */
export const ENGAGEMENT_FILTER_FIELDS: ProjectsFilterField[] = [
  f("engagement", "sold", "Sold", "yesno"), f("engagement", "chargeable", "Chargeable", "yesno"), f("engagement", "template", "Template"), f("engagement", "state", "State"),
  f("engagement", "startsWithin", "Starts within", "date"), f("engagement", "workflowState", "Workflow state"), f("engagement", "startingSoon", "Starting soon", "check"), f("engagement", "jobCode", "Job code"),
  f("engagement", "sourceId", "Source ID"), f("engagement", "owner", "Owner"), f("engagement", "participant", "Participant"), f("engagement", "principalOwner", "Principal Owner"),
  f("engagement", "requestedBy", "Requested by"), f("engagement", "serviceLineGroup", "Service Line Group"), f("engagement", "rollforwardSource", "Rollforward source", "yesno"), f("engagement", "rollforwardTarget", "Rollforward target", "yesno"),
];

/** Roles section, in grid order (4 per row) */
export const ROLE_FILTER_FIELDS: ProjectsFilterField[] = [
  f("role", "template", "Template"), f("role", "state", "State"), f("role", "startsWithin", "Starts within", "date"), f("role", "workflowState", "Workflow state"),
  f("role", "targetAllocation", "Target allocation"), f("role", "startingSoon", "Starting soon", "check"), f("role", "jobCode", "Job code"), f("role", "sourceId", "Source ID"),
  f("role", "owner", "Owner"), f("role", "participant", "Participant"), f("role", "principalOwner", "Principal Owner"), f("role", "requestedBy", "Requested by"),
  f("role", "serviceLineGroup", "Service Line Group"),
  f("role", "assignee", "Assignee"), f("role", "delta", "Delta", "yesno"),
];

const PEOPLE: DropdownItem[] = ["Charlie Parker", "Megan Taylor", "Spencer Harmon", "Santi Angulo", "Alexandra I. Poane"].map(n => ({ id: n, label: n }));
const items = (...labels: string[]): DropdownItem[] => labels.map(l => ({ id: l, label: l }));
const WORKFLOW_STATES: DropdownItem[] = [
  ["new", "New"], ["shortlisting", "Shortlisting"], ["in-review", "In review"], ["invited", "Invited"], ["pending", "Pending"], ["partially-filled", "Partially filled"], ["filled", "Filled"],
  ["partially-booked", "Partially booked"], ["booked", "Booked"], ["partially-confirmed", "Partially confirmed"], ["confirmed", "Confirmed"], ["not-filled", "Not filled"],
  ["exceptions", "Exceptions"], ["technical-overlay", "Technical overlay"], ["accreditations", "Accreditations"],
].map(([id, label]) => ({ id, label }));
const STARTS: DropdownItem[] = [["30", "Next 30 days"], ["60", "Next 60 days"], ["90", "Next 90 days"], ["180", "Next 180 days"]].map(([id, label]) => ({ id, label }));

/** Sample options, by field key; a host can replace any of them through `options` (keyed by the full field id) */
const DEFAULT_OPTIONS: Record<string, DropdownItem[]> = {
  template: items("Standard engagement", "Audit engagement", "Advisory engagement"), state: items("Open", "Draft", "Closed"), startsWithin: STARTS, workflowState: WORKFLOW_STATES,
  targetAllocation: items("2025", "2026", "2027", "2028", "2029"), jobCode: items("JC-100", "JC-200", "JC-300"), sourceId: items("SRC-1001", "SRC-1002", "SRC-1003"),
  owner: PEOPLE, participant: PEOPLE, principalOwner: PEOPLE, requestedBy: PEOPLE, assignee: PEOPLE, serviceLineGroup: items("Tax", "Audit", "Advisory", "Consulting", "Legal"),
};

export type ProjectsFiltersSidePanelProps = {
  open: boolean;
  onClose: () => void;
  /** What is applied now (every opening starts from it) */
  value?: ProjectsFiltersValue;
  /** Apply was clicked */
  onApply: (value: ProjectsFiltersValue) => void;
  /** With Auto refresh on: every change, as it is made */
  onLive?: (value: ProjectsFiltersValue) => void;
  /** Options per field id, replacing the sample ones (e.g. { "role.targetAllocation": [{ id: "2026", label: "2026" }] }) */
  options?: Record<string, DropdownItem[]>;
  /** Field ids that work. The others do not open; `onUnavailable` is called instead. Default: all of them. */
  liveFields?: string[];
  onUnavailable?: (fieldId: string) => void;
  /** Saved filters accordion */
  savedFilters?: SavedFilter[];
  onRemoveSaved?: (id: string) => void;
  onShareSaved?: (id: string) => void;
  /** "Save filters" was clicked with this draft */
  onSave?: (value: ProjectsFiltersValue) => void;
  /** Panel width in px (default: 1120, or the window minus 60) */
  width?: number;
  /**
   * What the panel shows: "all" (default) = the Engagements accordion, the Roles section and the Saved filters accordion;
   * "roles" = only the Roles section (for a screen that lists roles, like the Workflow Roles tab).
   */
  sections?: "all" | "roles";
};

// ── Helpers ───────────────────────────────────────────────────────────────────

const labelCss: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 400, color: "var(--palette-blue-0)", lineHeight: "150%" };
const sameValue = (a: ProjectsFiltersValue, b: ProjectsFiltersValue) => JSON.stringify(norm(a)) === JSON.stringify(norm(b));
const norm = (v: ProjectsFiltersValue) => ({ ...v, fields: Object.fromEntries(Object.entries(v.fields).filter(([, ids]) => ids.length).sort(([x], [y]) => x.localeCompare(y))) });

/** The filters applied as "field: value" pairs, for a Filters applied row (only the Roles ones while the Roles switch is on) */
export function projectsFilterPills(v: ProjectsFiltersValue, options: Record<string, DropdownItem[]> = {}): { id: string; field: string; value: string }[] {
  const out: { id: string; field: string; value: string }[] = [];
  if (v.engagementTerm.trim()) out.push({ id: "engagementTerm", field: "Engagement search", value: v.engagementTerm.trim() });
  if (v.rolesOn && v.roleTerm.trim()) out.push({ id: "roleTerm", field: "Role search", value: v.roleTerm.trim() });
  [...ENGAGEMENT_FILTER_FIELDS, ...(v.rolesOn ? ROLE_FILTER_FIELDS : [])].forEach(fd => {
    const ids = v.fields[fd.id] ?? [];
    if (!ids.length) return;
    const key = fd.id.split(".")[1];
    const opts = options[fd.id] ?? DEFAULT_OPTIONS[key] ?? [];
    const labels = ids.map(id => (fd.kind === "yesno" ? (id === "yes" ? "Yes" : "No") : fd.kind === "check" ? "Yes" : opts.find(o => o.id === id)?.label ?? id));
    out.push({ id: fd.id, field: `${fd.id.startsWith("role.") ? "Role: " : ""}${fd.label}`, value: labels.join(", ") });
  });
  return out;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function ProjectsFiltersSidePanel({
  open, onClose, value = NO_PROJECTS_FILTERS, onApply, onLive, options = {}, liveFields, onUnavailable, savedFilters, onRemoveSaved, onShareSaved, onSave, width, sections = "all",
}: ProjectsFiltersSidePanelProps) {
  const [draft, setDraft] = useState<ProjectsFiltersValue>(value);
  const [auto, setAuto] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedFilter[]>(savedFilters ?? Array.from({ length: 10 }, (_, i) => ({ id: String(i + 1), label: `Filter ${i + 1}` })));

  // Every opening starts from what is applied
  useEffect(() => { if (open) { setDraft(value); setOpenId(null); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (next: ProjectsFiltersValue) => { setDraft(next); if (auto) onLive?.(next); };
  const setField = (id: string, ids: string[]) => change({ ...draft, fields: { ...draft.fields, [id]: ids } });
  const isLive = (id: string) => !liveFields || liveFields.includes(id);
  const dirty = !sameValue(draft, value);
  const panelWidth = width ?? Math.min(1120, (typeof window === "undefined" ? 1180 : window.innerWidth) - 60);

  const optionsOf = (fd: ProjectsFilterField) => options[fd.id] ?? DEFAULT_OPTIONS[fd.id.split(".")[1]] ?? [];
  const summary = (fd: ProjectsFilterField) => {
    const ids = draft.fields[fd.id] ?? [];
    if (ids.length === 0) return "";
    if (ids.length === 1) return optionsOf(fd).find(o => o.id === ids[0])?.label ?? ids[0];
    return `${ids.length} selected`;
  };

  const renderField = (fd: ProjectsFilterField, disabled: boolean) => {
    const ids = draft.fields[fd.id] ?? [];
    if (fd.kind === "yesno") {
      const has = (v: string) => ids.includes(v);
      const toggle = (v: string) => (has(v) ? ids.filter(x => x !== v) : [...ids, v]);
      return (
        <div key={fd.id} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={labelCss}>{fd.label}</span>
          <div style={{ display: "flex", gap: 16 }}>
            <Checkbox label="Yes" checked={has("yes")} disabled={disabled} onChange={() => (isLive(fd.id) ? setField(fd.id, toggle("yes")) : onUnavailable?.(fd.id))} />
            <Checkbox label="No" checked={has("no")} disabled={disabled} onChange={() => (isLive(fd.id) ? setField(fd.id, toggle("no")) : onUnavailable?.(fd.id))} />
          </div>
        </div>
      );
    }
    if (fd.kind === "check") {
      return (
        <div key={fd.id} style={{ display: "flex", alignItems: "flex-end", height: "100%", paddingBottom: 8 }}>
          <Checkbox label={fd.label} checked={ids.includes("yes")} disabled={disabled} onChange={on => (isLive(fd.id) ? setField(fd.id, on ? ["yes"] : []) : onUnavailable?.(fd.id))} />
        </div>
      );
    }
    const isOpen = openId === fd.id;
    const click = () => { if (isLive(fd.id)) setOpenId(isOpen ? null : fd.id); else onUnavailable?.(fd.id); };
    return (
      <div key={fd.id} style={{ position: "relative", minWidth: 0 }}>
        {fd.kind === "date"
          // "Starts within": a date-style field that offers the periods
          ? <div onClick={e => { if (!(e.target as HTMLElement).closest("button") && !disabled) click(); }}>
              {/* Not readOnly (that style has no stroke): typing is ignored, the field is filled from the periods it offers */}
              <Input label={fd.label} rightIcon="calendar" value={summary(fd)} disabled={disabled} onChange={() => {}} onClear={ids.length ? () => setField(fd.id, []) : undefined} />
            </div>
          : <InputSelect label={fd.label} value={summary(fd)} disabled={disabled} onClick={click} onClear={ids.length ? () => setField(fd.id, []) : undefined} />}
        {isOpen && !disabled && (
          <>
            <div style={{ position: "fixed", inset: 0, zIndex: 9 }} onClick={() => setOpenId(null)} />
            <div style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 10, marginTop: 4 }}>
              {fd.kind === "date"
                ? <DropdownSelection items={optionsOf(fd)} selectedId={ids[0]} onSelect={id => { setField(fd.id, [id]); setOpenId(null); }} />
                : <DropdownMultiSelection items={optionsOf(fd)} selectedIds={ids} autoFocusSearch onSelectionChange={next => setField(fd.id, next)} />}
            </div>
          </>
        )}
      </div>
    );
  };

  const grid = (fields: ProjectsFilterField[], disabled: boolean) => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 16, alignItems: "start" }}>
      {fields.map(fd => renderField(fd, disabled))}
    </div>
  );

  return (
    <SidePanel open={open} onClose={onClose} width={panelWidth}>
      <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
        {/* Title, Clear, Auto refresh, close */}
        <div style={{ padding: "24px 24px 0", display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
          <div style={{ flex: "0 0 auto" }}><Header size="content" title="Filters" /></div>
          <Button kind="link" size="regular" onClick={() => change({ ...NO_PROJECTS_FILTERS })}><Icon name="filter-clean" size={16} />Clear</Button>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ whiteSpace: "nowrap", flexShrink: 0 }}>
              <Switch checked={auto} onChange={on => { setAuto(on); if (on) onLive?.(draft); }} label="Auto refresh" showLabel layout="horizontal-left" />
            </div>
            <Button kind="iconTertiary" size="regular" title="Close" onClick={onClose}><Icon name="cross" size={16} /></Button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 24 }}>
          {sections === "all" && (
            <>
              {/* Engagements */}
              <section aria-label="Engagement filters">
                <Accordion title="Engagements" size="body" defaultExpanded>
                  <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 8 }}>
                    <InputSearch value={draft.engagementTerm} placeholder="Search" onChange={e => change({ ...draft, engagementTerm: e.target.value })} onClear={() => change({ ...draft, engagementTerm: "" })} />
                    {grid(ENGAGEMENT_FILTER_FIELDS, false)}
                  </div>
                </Accordion>
              </section>

              <div style={{ height: 1, background: "var(--palette-neutral-0)", flexShrink: 0 }} />
            </>
          )}

          {/* Roles */}
          <section style={{ display: "flex", flexDirection: "column", gap: 16 }} aria-label="Role filters">
            {/* Roles only: the section is the whole panel, so there is no Roles label, info icon or switch to leave it out */}
            {sections === "all" && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Switch checked={draft.rolesOn} onChange={on => change({ ...draft, rolesOn: on })} label="Roles" labelStyle="selected" showLabel layout="horizontal-left" />
                <Tooltip content="Switch off to leave the role filters out" placement="up-center" maxWidth={240}>
                  <span role="img" aria-label="Switch off to leave the role filters out" style={{ display: "inline-flex" }}><Icon name="info" size={16} /></span>
                </Tooltip>
              </div>
            )}
            <div style={draft.rolesOn ? undefined : { opacity: 0.5, pointerEvents: "none" }} aria-disabled={!draft.rolesOn}>
              <InputSearch value={draft.roleTerm} placeholder="Search" onChange={e => change({ ...draft, roleTerm: e.target.value })} onClear={() => change({ ...draft, roleTerm: "" })} />
            </div>
            {grid(ROLE_FILTER_FIELDS, !draft.rolesOn)}
          </section>
        </div>

        {sections === "all" && (
          <div style={{ margin: "0 24px", paddingTop: 16, flexShrink: 0, borderTop: "1px solid var(--palette-neutral-0)" }}>
            <SavedFilters filters={saved} defaultExpanded={false}
              onRemove={id => { setSaved(list => list.filter(s => s.id !== id)); onRemoveSaved?.(id); }} onShare={onShareSaved} />
          </div>
        )}
        <Actions variant="sticky-panel"
          leftActions={[{ label: "Cancel", variant: "secondary", onClick: onClose }]}
          rightActions={[
            { label: "Save filters", variant: "secondary", onClick: () => onSave?.(draft) },
            { label: "Apply", variant: "primary", disabled: !dirty, onClick: () => onApply(draft) },
          ]} />
      </div>
    </SidePanel>
  );
}
