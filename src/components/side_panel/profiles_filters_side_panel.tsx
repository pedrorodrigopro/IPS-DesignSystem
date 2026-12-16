// ProfilesFiltersSidePanel — the "Filters" panel of the Profiles screen (and of a role's Matches / Shortlist tabs) — Figma 15214:117576 "Filters/Search profiles"
//
//   Header   "Filters" + Clear                                                   Auto refresh switch + close
//   Search   (free text)
//   Rule     a time rule card (Rule 1 of 1 · add · remove): Start / End date, Max hours, Time required, Required %
//   Row 1    Skills · Workforce Member · Clients · Talent pool        (selects, "N selected (OR)")
//   Row 2    Work status · Grade · Day rate (range) · Budget (range)
//   Languages (N)   [clear]                                                         + Add language
//            Language | Native | Knowledge level | Reading proficiency | Writing proficiency | Speaking proficiency | ✕
//   Footer   Cancel | Apply
//
// Language rows (SP-13219): each picked language can get Native or minimum levels ("at least") per skill. Native and levels exclude each other: picking one clears the other.
// Levels are the account's enabled ones (`levels`, CEFR by default); "Any" = no minimum. There is no Listening. Language levels are opt-in per account:
// with `languageLevels` off the rows only pick the language. Without `languageOptions` the Languages section is not shown at all (the page's filter config has no Languages filter).
// Only the language filter and the search are part of the value; the other fields are placeholders for the rest of the platform's filter.

import React, { useEffect, useState } from "react";
import { SidePanel } from "./side_panel";
import { Header } from "../header/header";
import { Icon } from "../icon/icon";
import { Button } from "../button/button";
import { Switch } from "../switch/switch";
import { Divider } from "../divider/divider";
import { Tile } from "../tile/tile";
import { Input, InputSelect, InputSearch } from "../input/input";
import { SliderRange } from "../slider/slider";
import { DropdownMultiSelection } from "../dropdown/dropdown";
import type { DropdownItem } from "../dropdown/dropdown";
import { Actions } from "../actions/actions";
import { LANGUAGE_SKILLS, CEFR_LEVELS } from "../language_level/language_level";
import type { LanguageFilterRow, LanguageSkill } from "../language_level/language_level";
import { LanguageFilter, addLanguageRow } from "../language_level/language_filter";

// ── Value ─────────────────────────────────────────────────────────────────────

export type ProfilesFiltersValue = {
  term: string;
  languages: LanguageFilterRow[];
  /** The other selects (skills, member, ...): picked option ids, kept as they are */
  others: Record<string, string[]>;
};
export const NO_PROFILES_FILTERS: ProfilesFiltersValue = { term: "", languages: [], others: {} };

/** Human text of a language row: "English, speaking at least B2", "English, native", "English" */
export function languageFilterText(row: LanguageFilterRow): string {
  if (row.native) return `${row.language}, native`;
  const parts = (Object.entries(row.levels) as [LanguageSkill, string][]).filter(([, l]) => !!l)
    .map(([s, l]) => `${LANGUAGE_SKILLS.find(x => x.id === s)!.label.toLowerCase()} ≥ ${l}`);
  return parts.length ? `${row.language}, ${parts.join(", ")}` : row.language;
}

/** Applied filters as "field: value" pairs (for a Filters applied row); rows with no language are left out */
export function profilesFilterPills(v: ProfilesFiltersValue): { id: string; field: string; value: string }[] {
  const out: { id: string; field: string; value: string }[] = [];
  if (v.term.trim()) out.push({ id: "term", field: "Search", value: v.term.trim() });
  v.languages.forEach((r, i) => { if (r.language) out.push({ id: `language:${i}`, field: "Language", value: languageFilterText(r) }); });
  return out;
}

/** Takes one filter out of a value (by the id of its pill) */
export function removeProfilesFilter(v: ProfilesFiltersValue, id: string): ProfilesFiltersValue {
  if (id === "term") return { ...v, term: "" };
  if (id.startsWith("language:")) { const i = Number(id.slice(9)); return { ...v, languages: v.languages.filter((_, k) => k !== i) }; }
  return v;
}

/** The rows that count (a language is picked), as they are applied */
export const activeLanguageRows = (v: ProfilesFiltersValue) => v.languages.filter(r => !!r.language);

// ── Component ─────────────────────────────────────────────────────────────────

export type ProfilesFiltersSidePanelProps = {
  open: boolean;
  onClose: () => void;
  /** What is applied now */
  value?: ProfilesFiltersValue;
  onApply: (value: ProfilesFiltersValue) => void;
  /** With Auto refresh on: every change, as it is made */
  onLive?: (value: ProfilesFiltersValue) => void;
  /** Languages that can be picked; omit to hide the Languages section */
  languageOptions?: string[];
  /** The account's enabled language levels, lowest first (default A1–C2) */
  levels?: string[];
  /** Language levels are opt-in per account: off = the rows only pick the language (default on) */
  languageLevels?: boolean;
  width?: number;
};

const labelCss: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 400, color: "var(--palette-blue-0)", lineHeight: "150%" };
const mutedCss: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 400, color: "var(--palette-blue-2)", lineHeight: "150%" };
const bodyCss: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 400, color: "var(--palette-blue-0)", lineHeight: "150%" };

const items = (...labels: string[]): DropdownItem[] => labels.map(l => ({ id: l, label: l }));
const OTHER_SELECTS: { key: string; label: string; options: DropdownItem[]; sort?: boolean }[] = [
  { key: "skills",     label: "Skills",           options: items("Ruby (Programming Language)", "Project management", "Agile", "Data analysis") },
  { key: "member",     label: "Workforce Member", options: items("Alexandra Danish", "Charlie Parker", "Sarah Mitchell") },
  { key: "clients",    label: "Clients",          options: items("Acme Corp", "Globex", "Wyoming") },
  { key: "talentPool", label: "Talent pool",      options: items("Admin's pool", "Manager's pool", "Workforce pool") },
  { key: "workStatus", label: "Work status",      options: items("Employed", "Contractor", "On leave") },
  { key: "grade",      label: "Grade",            options: items("Analyst", "Consultant", "Senior Consultant", "Manager"), sort: true },
];
const same = (a: ProfilesFiltersValue, b: ProfilesFiltersValue) => JSON.stringify(a) === JSON.stringify(b);

export function ProfilesFiltersSidePanel({ open, onClose, value = NO_PROFILES_FILTERS, onApply, onLive, languageOptions, levels = CEFR_LEVELS, languageLevels = true, width = 840 }: ProfilesFiltersSidePanelProps) {
  const [draft, setDraft] = useState<ProfilesFiltersValue>(value);
  const [auto, setAuto] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);   // which select is open: "other:<key>" | "lang:<row>" | "<row>:<skill>"
  const [day, setDay] = useState<[number, number]>([20, 500]);
  const [budget, setBudget] = useState<[number, number]>([0, 1000]);
  const [rule, setRule] = useState({ start: "", end: "", maxHours: "-", amount: "1", unit: "hours", period: "within period" });

  useEffect(() => { if (open) { setDraft(value); setMenu(null); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (next: ProfilesFiltersValue) => { setDraft(next); if (auto) onLive?.(next); };
  const dirty = !same(draft, value);

  /** A select with its dropdown under it */
  const dropdown = (key: string, field: React.ReactNode, node: React.ReactNode) => (
    <div style={{ position: "relative", minWidth: 0 }}>
      {field}
      {menu === key && (
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 9 }} onClick={() => setMenu(null)} />
          <div style={{ position: "absolute", top: "100%", left: 0, minWidth: "100%", zIndex: 10, marginTop: 4 }}>{node}</div>
        </>
      )}
    </div>
  );
  const toggle = (key: string) => setMenu(menu === key ? null : key);

  const rows = draft.languages;

  return (
    <SidePanel open={open} onClose={onClose} width={width}>
      <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
        {/* Filters, Clear, Auto refresh, close */}
        <div style={{ padding: "24px 24px 0", display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
          <div style={{ flex: "0 0 auto" }}><Header size="content" title="Filters" /></div>
          <Button kind="link" size="regular" onClick={() => change({ ...NO_PROFILES_FILTERS })}><Icon name="filter-clean" size={16} />Clear</Button>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ whiteSpace: "nowrap", flexShrink: 0 }}>
              <Switch checked={auto} onChange={on => { setAuto(on); if (on) onLive?.(draft); }} label="Auto refresh" showLabel layout="horizontal-left" />
            </div>
            <Button kind="iconTertiary" size="regular" title="Close" onClick={onClose}><Icon name="cross" size={16} /></Button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 24 }}>
          <InputSearch value={draft.term} onChange={e => change({ ...draft, term: e.target.value })} onClear={() => change({ ...draft, term: "" })} placeholder="Search" />

          {/* Time rule */}
          <Tile tileStyle="object-dark" padding="content" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Button kind="iconTertiary" size="small" title="Previous rule" disabled><Icon name="chevron-left" size={16} /></Button>
              <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                <span style={bodyCss}>Rule 1 of 1</span>
                <Button kind="iconTertiary" size="small" title="Add rule"><Icon name="add" size={16} /></Button>
                <Button kind="iconTertiary" size="small" title="Remove rule" disabled><Icon name="remove" size={16} style={{ color: "var(--palette-red-0)" }} /></Button>
              </div>
              <Button kind="iconTertiary" size="small" title="Next rule" disabled><Icon name="chevron-right" size={16} /></Button>
            </div>
            <Divider orientation="horizontal" style={{ margin: "0 -16px", width: "calc(100% + 32px)" }} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 140px", gap: 24 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
                  <Input label="Start date" rightIcon="calendar" value={rule.start} onChange={e => setRule(r => ({ ...r, start: e.target.value }))} />
                  <Input label="End date" rightIcon="calendar" value={rule.end} onChange={e => setRule(r => ({ ...r, end: e.target.value }))} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 90px) minmax(0, 120px) minmax(0, 150px)", gap: 8, alignItems: "end" }}>
                  <Input label="Time required" type="number" value={rule.amount} onChange={e => setRule(r => ({ ...r, amount: e.target.value }))} />
                  <InputSelect value={rule.unit} onClick={() => setRule(r => ({ ...r, unit: r.unit === "hours" ? "days" : "hours" }))} />
                  <InputSelect value={rule.period} onClick={() => setRule(r => ({ ...r, period: r.period === "within period" ? "per week" : "within period" }))} />
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16, borderLeft: "1px solid var(--palette-neutral-0)", paddingLeft: 16 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}><span style={mutedCss}>Max hours</span><span style={{ ...bodyCss, fontWeight: 700 }}>{rule.maxHours}</span></div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}><span style={mutedCss}>Required %</span><span style={{ ...bodyCss, fontWeight: 700 }}>-</span></div>
              </div>
            </div>
          </Tile>

          {/* Selects and ranges (placeholders for the rest of the filter) */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 16, alignItems: "start" }}>
            {OTHER_SELECTS.map(f => {
              const ids = draft.others[f.key] ?? [];
              const key = `other:${f.key}`;
              return dropdown(key,
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, height: 16 }}><span style={labelCss}>{f.label}</span>{f.sort && <Icon name="sort" size={14} />}</div>
                  <InputSelect value={ids.length ? `${ids.length} selected (OR)` : ""} onClick={() => toggle(key)} />
                </div>,
                <DropdownMultiSelection items={f.options} selectedIds={ids} autoFocusSearch onSelectionChange={next => change({ ...draft, others: { ...draft.others, [f.key]: next } })} />);
            })}
            <div style={{ gridColumn: "span 2", display: "flex", flexDirection: "column", gap: 4 }}>
              <SliderRange label="Day rate" valueFrom={day[0]} valueTo={day[1]} min={20} max={500} onChangeFrom={v => setDay(d => [v, d[1]])} onChangeTo={v => setDay(d => [d[0], v])} />
              <span style={mutedCss}>Min 20 - Max 500</span>
            </div>
            <div style={{ gridColumn: "span 2", display: "flex", flexDirection: "column", gap: 4 }}>
              <SliderRange label="Budget" valueFrom={budget[0]} valueTo={budget[1]} min={0} max={1000} onChangeFrom={v => setBudget(b => [v, b[1]])} onChangeTo={v => setBudget(b => [b[0], v])} />
              <span style={mutedCss}>Min 0 - Max 1000</span>
            </div>
          </div>

          {/* Languages */}
          {languageOptions && (
            <div data-tour="languages-filter" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Divider orientation="horizontal" />
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Header size="content" title={`Languages${rows.length ? ` (${rows.length})` : ""}`} />
                {rows.length > 0 && <Button kind="iconTertiary" size="small" title="Clear languages" onClick={() => change({ ...draft, languages: [] })}><Icon name="filter-clean" size={16} /></Button>}
                <div style={{ marginLeft: "auto" }}>
                  <Button kind="link" size="regular" onClick={() => change({ ...draft, languages: [...rows, addLanguageRow()] })}><Icon name="add" size={16} />Add language</Button>
                </div>
              </div>

              <LanguageFilter rows={rows} onChange={languages => change({ ...draft, languages })} languageOptions={languageOptions} levels={levels} languageLevels={languageLevels} />
              {languageLevels && rows.length > 0 && <span style={mutedCss}>People need at least the level picked for each skill. Native speakers meet any level.</span>}
            </div>
          )}
        </div>

        <Actions variant="sticky-panel"
          leftActions={[{ label: "Cancel", variant: "secondary", onClick: onClose }]}
          rightActions={[{ label: "Apply", variant: "primary", disabled: !dirty, onClick: () => onApply({ ...draft, languages: draft.languages.filter(r => r.language) }) }]} />
      </div>
    </SidePanel>
  );
}
