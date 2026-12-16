// LanguageFilter — the rows of the Languages filter (Figma 15214:117576): the language, Native or a minimum level per skill, remove
//
//   layout "inline"   one row per language: Language | Native | Knowledge level | Reading | Writing | Speaking proficiency | ✕   (the Filters side panel)
//   layout "stacked"  one block per language, a field under the other, ✕ at the top right                                       (a left sidebar of 264px)
//
// Native and levels exclude each other: switching Native on clears the levels, picking a level switches it off. Levels are minimums ("Any" = none), the account's enabled ones
// (`levels`, CEFR by default); there is no Listening. Language levels are opt-in per account: with `languageLevels` off a row only picks the language.
// The host owns the heading (title, count, Add language, clear): `addLanguageRow` gives it the row to add.

import React, { useState } from "react";
import { Icon } from "../icon/icon";
import { Button } from "../button/button";
import { Switch } from "../switch/switch";
import { Divider } from "../divider/divider";
import { InputSelect } from "../input/input";
import { DropdownSelection } from "../dropdown/dropdown";
import type { DropdownItem } from "../dropdown/dropdown";
import { LANGUAGE_SKILLS, CEFR_LEVELS } from "./language_level";
import type { LanguageFilterRow } from "./language_level";

export const addLanguageRow = (): LanguageFilterRow => ({ language: "", native: false, levels: {} });

export type LanguageFilterProps = {
  rows: LanguageFilterRow[];
  onChange: (rows: LanguageFilterRow[]) => void;
  /** Languages that can be picked */
  languageOptions: string[];
  /** The account's enabled levels, lowest first (default A1–C2) */
  levels?: string[];
  /** Level controls (Native + the four levels): off = the rows only pick the language (default on) */
  languageLevels?: boolean;
  layout?: "inline" | "stacked";
};

const labelCss: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 400, color: "var(--palette-blue-0)", lineHeight: "150%" };
const mutedCss: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 400, color: "var(--palette-blue-2)", lineHeight: "150%" };

export function LanguageFilter({ rows, onChange, languageOptions, levels = CEFR_LEVELS, languageLevels = true, layout = "inline" }: LanguageFilterProps) {
  const [menu, setMenu] = useState<string | null>(null);   // "lang:<row>" | "<row>:<skill>"
  const levelItems: DropdownItem[] = [{ id: "", label: "Any" }, ...levels.map(l => ({ id: l, label: l }))];
  const taken = new Set(rows.map(r => r.language));
  const setRow = (i: number, patch: Partial<LanguageFilterRow>) => onChange(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  const toggle = (key: string) => setMenu(menu === key ? null : key);
  const stacked = layout === "stacked";

  /** A select with its dropdown under it */
  const select = (key: string, label: string | null, field: React.ReactNode, node: React.ReactNode) => (
    <div key={key} style={{ position: "relative", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
      {label !== null && <span style={labelCss}>{label}</span>}
      {field}
      {menu === key && (
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 9 }} onClick={() => setMenu(null)} />
          <div style={{ position: "absolute", top: "100%", left: 0, minWidth: "100%", zIndex: 10, marginTop: 4 }}>{node}</div>
        </>
      )}
    </div>
  );

  if (rows.length === 0) {
    return <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Icon name="info" size={16} style={{ color: "var(--palette-blue-2)" }} /><span style={mutedCss}>No language filter applied</span></div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: stacked ? 16 : 8 }}>
      {rows.map((r, i) => {
        const showLabels = stacked || i === 0;
        const lang = select(`lang:${i}`, showLabels ? "Language" : null,
          <InputSelect value={r.language} onClick={() => toggle(`lang:${i}`)} />,
          <DropdownSelection searchable items={languageOptions.filter(l => l === r.language || !taken.has(l)).map(l => ({ id: l, label: l }))} selectedId={r.language}
            onSelect={id => { setRow(i, { language: id }); setMenu(null); }} />);
        const nativeSwitch = (
          <div style={{ display: "flex", flexDirection: stacked ? "row" : "column", gap: 4, alignItems: stacked ? "center" : "flex-start", justifyContent: stacked ? "space-between" : undefined }}>
            {showLabels && <span style={labelCss}>Native</span>}
            <div style={{ height: stacked ? 24 : 36, display: "flex", alignItems: "center" }}>
              <Switch checked={r.native} onChange={on => setRow(i, on ? { native: true, levels: {} } : { native: false })} label={`${r.language || "Language"} is native`} showLabel={false} />
            </div>
          </div>
        );
        const skill = (s: (typeof LANGUAGE_SKILLS)[number]) => select(`${i}:${s.id}`, showLabels ? s.fieldLabel : null,
          <InputSelect value={r.native ? "" : r.levels[s.id] ?? "Any"} disabled={!r.language || r.native} onClick={() => toggle(`${i}:${s.id}`)} />,
          <DropdownSelection items={levelItems} selectedId={r.levels[s.id] ?? ""} onSelect={id => { setRow(i, { native: false, levels: { ...r.levels, [s.id]: id || undefined } }); setMenu(null); }} />);
        const remove = <Button kind="iconTertiary" size="small" title="Remove language" onClick={() => onChange(rows.filter((_, k) => k !== i))}><Icon name="cross" size={16} /></Button>;

        if (stacked) {
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {i > 0 && <Divider orientation="horizontal" />}
              <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 8, alignItems: "end" }}>{lang}<div style={{ height: 36, display: "flex", alignItems: "center" }}>{remove}</div></div>
              {languageLevels && nativeSwitch}
              {languageLevels && LANGUAGE_SKILLS.map(skill)}
            </div>
          );
        }
        return (
          <div key={i} style={{ display: "grid", gridTemplateColumns: languageLevels ? "minmax(0, 1.5fr) 56px repeat(4, minmax(0, 1fr)) 24px" : "minmax(0, 1fr) 24px", gap: 8, alignItems: "end" }}>
            {lang}
            {languageLevels && nativeSwitch}
            {languageLevels && LANGUAGE_SKILLS.map(skill)}
            <div style={{ height: 36, display: "flex", alignItems: "center" }}>{remove}</div>
          </div>
        );
      })}
    </div>
  );
}
