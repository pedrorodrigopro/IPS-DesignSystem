// WorkforceFiltersSidePanel — the "Filters" panel of the Booking Engine's Workforce tab
//
//   Header   "Filters" + Reset all                                              Auto refresh switch + close
//   Info     "By activating auto refresh, filters will be applied dynamically …" (dismissible)
//   Row 1    Workforce member · Activity
//   Row 2    Term (full width)
//   Row 3    Daily availability requirement by (at least): a % slider (70 until it is moved: muted while it is not part of the filter)
//   Row 4    Time rules switch + the rules card (Rule 1 of 1 · add · remove): Time period (start / end), Time required (n · Days · within period), Total available, Required %
//   Row 5    Skills · Business Unit · Grade · Category   (selects: "1 selected (OR)"; a clear icon on the label, Grade has a sort icon, Category an info icon)
//   Row 6    Profiles visibility
//   Footer   Saved Filters (N) accordion, Cancel | Save Filters | Apply
//
// `value` holds what is applied; every opening starts from it. Apply sends the draft to `onApply`; with Auto refresh on every change goes to `onLive` too. Reset all empties the draft.

import React, { useEffect, useState } from "react";
import { SidePanel } from "./side_panel";
import { Header } from "../header/header";
import { Icon } from "../icon/icon";
import { Button } from "../button/button";
import { Switch } from "../switch/switch";
import { Alert } from "../alert/alert";
import { Input, InputSelect } from "../input/input";
import { SliderPercentage } from "../slider/slider";
import { Tile } from "../tile/tile";
import { Divider } from "../divider/divider";
import { Tooltip } from "../tooltip/tooltip";
import { DropdownMultiSelection } from "../dropdown/dropdown";
import type { DropdownItem } from "../dropdown/dropdown";
import { SavedFilters } from "../saved_filters/saved_filters";
import type { SavedFilter } from "../saved_filters/saved_filters";
import { Actions } from "../actions/actions";

// ── Types ─────────────────────────────────────────────────────────────────────

export type WorkforceTimeRule = { start: string; end: string; amount: string; unit: string; period: string };

export type WorkforceFiltersValue = {
  /** Workforce member: picked option ids */
  member: string[];
  activity: string[];
  /** Free text (Term) */
  term: string;
  /** Daily availability requirement (% at least); null = not part of the filter (the slider shows 70, muted) */
  availability: number | null;
  /** Time rules switch + the rules */
  timeRules: boolean;
  rules: WorkforceTimeRule[];
  skills: string[];
  businessUnit: string[];
  grade: string[];
  category: string[];
  visibility: string[];
};

const NEW_RULE: WorkforceTimeRule = { start: "", end: "", amount: "1", unit: "Days", period: "within period" };
export const NO_WORKFORCE_FILTERS: WorkforceFiltersValue = {
  member: [], activity: [], term: "", availability: null, timeRules: false, rules: [NEW_RULE],
  skills: [], businessUnit: [], grade: [], category: [], visibility: [],
};

type SelectKey = "member" | "activity" | "skills" | "businessUnit" | "grade" | "category" | "visibility";

const items = (...labels: string[]): DropdownItem[] => labels.map(l => ({ id: l, label: l }));
/** Sample options; a host replaces any of them through `options` (keyed like the value) */
const DEFAULT_OPTIONS: Record<SelectKey, DropdownItem[]> = {
  member: items("A. I Poane", "Alexandra Danish", "Charlie Parker", "Sarah Mitchell", "James Anderson", "Daniel Osei"),
  activity: items("Booked", "Available", "On holiday", "Training"),
  skills: items("Ruby (Programming Language)", "Project management", "Agile", "Data analysis", "Stakeholder management"),
  businessUnit: items("Accounting", "Automobile", "BU1", "BU2"),
  grade: items("Analyst", "Consultant", "Senior Consultant", "Manager", "Director"),
  category: items("Hard", "Soft", "Language"),
  visibility: items("Visible", "Hidden", "Restricted", "Searchable only"),
};

export type WorkforceFiltersSidePanelProps = {
  open: boolean;
  onClose: () => void;
  /** What is applied now */
  value?: WorkforceFiltersValue;
  onApply: (value: WorkforceFiltersValue) => void;
  /** With Auto refresh on: every change, as it is made */
  onLive?: (value: WorkforceFiltersValue) => void;
  /** Options per select, replacing the sample ones */
  options?: Partial<Record<SelectKey, DropdownItem[]>>;
  /** Saved filters accordion (default: 14 sample ones) */
  savedFilters?: SavedFilter[];
  onSave?: (value: WorkforceFiltersValue) => void;
  /** Panel width in px (default: 1120, or the window minus 60) */
  width?: number;
};

// ── Applied filters as "field: value" pairs (for a Filters applied row) ───────

export function workforceFilterPills(v: WorkforceFiltersValue, options: Partial<Record<SelectKey, DropdownItem[]>> = {}): { id: string; field: string; value: string }[] {
  const out: { id: string; field: string; value: string }[] = [];
  const labelOf = (key: SelectKey, ids: string[]) => ids.map(id => (options[key] ?? DEFAULT_OPTIONS[key]).find(o => o.id === id)?.label ?? id).join(", ");
  if (v.member.length) out.push({ id: "member", field: "Workforce member", value: labelOf("member", v.member) });
  if (v.activity.length) out.push({ id: "activity", field: "Activity", value: labelOf("activity", v.activity) });
  if (v.term.trim()) out.push({ id: "term", field: "Term", value: v.term.trim() });
  if (v.availability !== null) out.push({ id: "availability", field: "Daily availability", value: `at least ${v.availability}%` });
  if (v.skills.length) out.push({ id: "skills", field: "Skills", value: labelOf("skills", v.skills) });
  if (v.businessUnit.length) out.push({ id: "businessUnit", field: "Business Unit", value: labelOf("businessUnit", v.businessUnit) });
  if (v.grade.length) out.push({ id: "grade", field: "Grade", value: labelOf("grade", v.grade) });
  if (v.category.length) out.push({ id: "category", field: "Category", value: labelOf("category", v.category) });
  if (v.visibility.length) out.push({ id: "visibility", field: "Profiles visibility", value: labelOf("visibility", v.visibility) });
  return out;
}

/** Takes one filter out of a value (by the id of its pill) */
export function removeWorkforceFilter(v: WorkforceFiltersValue, id: string): WorkforceFiltersValue {
  if (id === "term") return { ...v, term: "" };
  if (id === "availability") return { ...v, availability: null };
  return { ...v, [id]: [] };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const labelCss: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 400, color: "var(--palette-blue-0)", lineHeight: "150%" };
const bodyCss: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 400, color: "var(--palette-blue-0)", lineHeight: "150%" };
const boldCss: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 700, color: "var(--palette-blue-0)", lineHeight: "115%" };
const sameValue = (a: WorkforceFiltersValue, b: WorkforceFiltersValue) => JSON.stringify(a) === JSON.stringify(b);

// ── Component ─────────────────────────────────────────────────────────────────

export function WorkforceFiltersSidePanel({ open, onClose, value = NO_WORKFORCE_FILTERS, onApply, onLive, options = {}, savedFilters, onSave, width }: WorkforceFiltersSidePanelProps) {
  const [draft, setDraft] = useState<WorkforceFiltersValue>(value);
  const [auto, setAuto] = useState(false);
  const [info, setInfo] = useState(true);
  const [openKey, setOpenKey] = useState<SelectKey | null>(null);
  const [ruleIdx, setRuleIdx] = useState(0);
  const [saved, setSaved] = useState<SavedFilter[]>(savedFilters ?? Array.from({ length: 14 }, (_, i) => ({ id: String(i + 1), label: `Filter ${i + 1}` })));

  // Every opening starts from what is applied
  useEffect(() => { if (open) { setDraft(value); setOpenKey(null); setRuleIdx(0); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (next: WorkforceFiltersValue) => { setDraft(next); if (auto) onLive?.(next); };
  const set = <K extends keyof WorkforceFiltersValue>(key: K, v: WorkforceFiltersValue[K]) => change({ ...draft, [key]: v });
  const dirty = !sameValue(draft, value);
  const panelWidth = width ?? Math.min(1120, (typeof window === "undefined" ? 1180 : window.innerWidth) - 60);
  const optionsOf = (key: SelectKey) => options[key] ?? DEFAULT_OPTIONS[key];

  const idx = Math.min(ruleIdx, draft.rules.length - 1);
  const rule = draft.rules[idx];
  const patchRule = (p: Partial<WorkforceTimeRule>) => set("rules", draft.rules.map((r, i) => (i === idx ? { ...r, ...p } : r)));

  /** A multi-select under its label: "N selected (OR)" (the name when it is a single member / activity) */
  const select = (key: SelectKey, label: React.ReactNode, opts: { clear?: boolean; single?: boolean } = {}) => {
    const ids = draft[key] as string[];
    const summary = ids.length === 0 ? "" : opts.single && ids.length === 1 ? optionsOf(key).find(o => o.id === ids[0])?.label ?? ids[0] : `${ids.length} selected (OR)`;
    return (
      <div key={key} style={{ position: "relative", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
        {typeof label === "string"
          ? <InputSelect label={label} value={summary} onClick={() => setOpenKey(openKey === key ? null : key)} onClear={opts.clear && ids.length ? () => set(key, [] as never) : undefined} />
          : <>
              <div style={{ display: "flex", alignItems: "center", gap: 4, height: 16 }}>{label}</div>
              <InputSelect value={summary} onClick={() => setOpenKey(openKey === key ? null : key)} />
            </>}
        {openKey === key && (
          <>
            <div style={{ position: "fixed", inset: 0, zIndex: 9 }} onClick={() => setOpenKey(null)} />
            <div style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 10, marginTop: 4 }}>
              <DropdownMultiSelection items={optionsOf(key)} selectedIds={ids} autoFocusSearch onSelectionChange={next => set(key, next as never)} />
            </div>
          </>
        )}
      </div>
    );
  };

  const off = !draft.timeRules;
  const ruleStyle: React.CSSProperties = off ? { opacity: 0.5, pointerEvents: "none" } : {};

  return (
    <SidePanel open={open} onClose={onClose} width={panelWidth}>
      <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
        {/* Title, Reset all, Auto refresh, close */}
        <div style={{ padding: "24px 24px 0", display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
          <div style={{ flex: "0 0 auto" }}><Header size="content" title="Filters" /></div>
          <Button kind="link" size="regular" onClick={() => change({ ...NO_WORKFORCE_FILTERS })}><Icon name="history" size={16} />Reset all</Button>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ whiteSpace: "nowrap", flexShrink: 0 }}>
              <Switch checked={auto} onChange={on => { setAuto(on); if (on) onLive?.(draft); }} label="Auto refresh" showLabel layout="horizontal-left" />
            </div>
            <Button kind="iconTertiary" size="regular" title="Close" onClick={onClose}><Icon name="cross" size={16} /></Button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 24 }}>
          {info && (
            <Alert
              type="general" layout="inline"
              message="By activating auto refresh, filters will be applied dynamically and may have a slight impact on performance."
              rightContent={<Button kind="iconGhost" size="regular" title="Dismiss" onClick={() => setInfo(false)}><Icon name="cross" size={16} /></Button>}
            />
          )}

          {/* Workforce member · Activity */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 16, alignItems: "start" }}>
            {select("member", "Workforce member", { single: true })}
            {select("activity", "Activity", { single: true })}
          </div>

          <Input label="Term" value={draft.term} onChange={e => set("term", e.target.value)} />

          {/* Daily availability requirement */}
          <div style={{ opacity: draft.availability === null ? 0.6 : 1 }}>
            <SliderPercentage label="Daily availability requirement by (at least):" value={draft.availability ?? 70} onChange={v => set("availability", v)} />
          </div>

          {/* Time rules */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Switch checked={draft.timeRules} onChange={on => set("timeRules", on)} label="Time rules" showLabel layout="horizontal-left" />
            <div style={ruleStyle} aria-disabled={off}>
              <Tile tileStyle="object-dark" padding="content" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Button kind="iconTertiary" size="small" title="Previous rule" aria-label="Previous rule" disabled={idx === 0} onClick={() => setRuleIdx(idx - 1)}><Icon name="chevron-left" size={16} /></Button>
                  <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    <span style={bodyCss}>Rule {idx + 1} of {draft.rules.length}</span>
                    <Button kind="iconTertiary" size="small" title="Add rule" aria-label="Add rule" onClick={() => { set("rules", [...draft.rules, NEW_RULE]); setRuleIdx(draft.rules.length); }}><Icon name="add" size={16} /></Button>
                    <Button kind="iconTertiary" size="small" title="Remove rule" aria-label="Remove rule" disabled={draft.rules.length === 1} onClick={() => { set("rules", draft.rules.filter((_, i) => i !== idx)); setRuleIdx(Math.max(0, idx - 1)); }}>
                      <Icon name="remove" size={16} style={{ color: "var(--palette-red-0)" }} />
                    </Button>
                  </div>
                  <Button kind="iconTertiary" size="small" title="Next rule" aria-label="Next rule" disabled={idx === draft.rules.length - 1} onClick={() => setRuleIdx(idx + 1)}><Icon name="chevron-right" size={16} /></Button>
                </div>
                <Divider orientation="horizontal" style={{ margin: "0 -16px", width: "calc(100% + 32px)" }} />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 220px", gap: 24 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <span style={labelCss}>Time period</span>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 220px))", gap: 8 }}>
                        <Input placeholder="Start date" rightIcon="calendar" value={rule.start} onChange={e => patchRule({ start: e.target.value })} />
                        <Input placeholder="End date" rightIcon="calendar" value={rule.end} onChange={e => patchRule({ end: e.target.value })} />
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <span style={labelCss}>Time required</span>
                      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 140px) minmax(0, 140px) minmax(0, 160px) auto", gap: 8, alignItems: "center" }}>
                        <Input type="number" value={rule.amount} onChange={e => patchRule({ amount: e.target.value })} />
                        <InputSelect value={rule.unit} onClick={() => patchRule({ unit: rule.unit === "Days" ? "Hours" : "Days" })} />
                        <InputSelect value={rule.period} onClick={() => patchRule({ period: rule.period === "within period" ? "per week" : "within period" })} />
                        <Tooltip content="Time required inside the time period" placement="up-center" maxWidth={240}>
                          <span role="img" aria-label="Time required inside the time period" style={{ display: "inline-flex" }}><Icon name="info" size={16} /></span>
                        </Tooltip>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 16, borderLeft: "1px solid var(--palette-neutral-0)", paddingLeft: 16 }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}><span style={labelCss}>Total available</span><span style={boldCss}>-</span></div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}><span style={labelCss}>Required %</span><span style={boldCss}>-</span></div>
                  </div>
                </div>
              </Tile>
            </div>
          </div>

          {/* Skills · Business Unit · Grade · Category, Profiles visibility */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 16, alignItems: "start" }}>
            {select("skills", "Skills", { clear: true })}
            {select("businessUnit", "Business Unit", { clear: true })}
            {select("grade", <><span style={labelCss}>Grade</span><Icon name="sort" size={14} /></>)}
            {select("category", <><span style={labelCss}>Category</span>
              <Tooltip content="The booking category of the workforce member's bookings" placement="up-center" maxWidth={240}>
                <span role="img" aria-label="About Category" style={{ display: "inline-flex" }}><Icon name="info" size={14} /></span>
              </Tooltip></>)}
            {select("visibility", "Profiles visibility", { clear: true })}
          </div>
        </div>

        <div style={{ margin: "0 24px", paddingTop: 16, flexShrink: 0, borderTop: "1px solid var(--palette-neutral-0)" }}>
          <SavedFilters filters={saved} title={`Saved Filters (${saved.length})`} defaultExpanded={false} onRemove={id => setSaved(list => list.filter(s => s.id !== id))} />
        </div>
        <Actions variant="sticky-panel"
          leftActions={[{ label: "Cancel", variant: "secondary", onClick: onClose }]}
          rightActions={[
            { label: "Save Filters", variant: "secondary", onClick: () => onSave?.(draft) },
            { label: "Apply", variant: "primary", disabled: !dirty, onClick: () => onApply(draft) },
          ]} />
      </div>
    </SidePanel>
  );
}
