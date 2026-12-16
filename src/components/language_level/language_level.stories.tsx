// Components / Language Levels — a person's languages as pills, highlighted when they are part of the active filter or sort

import type { Meta, StoryFn } from "@storybook/react";
import { useState } from "react";
import { LanguageLevels, languageSortItems, parseLanguageSort, languageSortRank } from "./language_level";
import { LanguageFilter, addLanguageRow } from "./language_filter";
import type { LanguageEntry, LanguageFilterRow } from "./language_level";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { Tile } from "../tile/tile";
import { DropdownSelection } from "../dropdown/dropdown";
import { InputInline } from "../input/input";

const PEOPLE: { name: string; languages: LanguageEntry[] }[] = [
  { name: "Zara Bond", languages: [
    { language: "English", levels: { general: "C2", reading: "C2", writing: "C1", speaking: "C2" } },
    { language: "Spanish", levels: { general: "B2", reading: "B2", writing: "B1", speaking: "B2" } },
    { language: "French", levels: { general: "A2", reading: "B1", writing: "A1", speaking: "A2" } },
  ] },
  { name: "Daniel Kowalski", languages: [{ language: "Polish", native: true }, { language: "English", levels: { general: "C1", speaking: "C1" } }, { language: "German", levels: { reading: "B1" } }] },
  { name: "Amelie Dubois", languages: [{ language: "French", native: true }, { language: "English", levels: { general: "B2", reading: "C1", writing: "B2", speaking: "B2" } }] },
  { name: "Ethan Walsh", languages: [] },
];

const meta: Meta = {
  title: "Components/Language Levels",
  parameters: {
    docs: {
      description: {
        component:
          "A person's languages as small pills: the general level (“English C1”), “Native” for mother tongues, only the name when no level is recorded, and “up to B1” when only some skills are. Hover: the four levels (Knowledge, Reading, Writing, Speaking; there is no Listening). " +
          "A language that is part of the active **filter** is highlighted, comes first and shows the level that matters (“English · Speaking B2”); sorting does not highlight. `languageSortItems` builds the sort options from the languages of the people shown: one item per language that opens a second dropdown with Knowledge / Reading / Writing / Speaking proficiency.",
      },
    },
  },
};
export default meta;

export const Pills: StoryFn = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 600 }}>
    {PEOPLE.map(p => <Tile key={p.name} tileStyle="highlight" padding="content"><div style={{ display: "flex", flexDirection: "column", gap: 8 }}><strong>{p.name}</strong><LanguageLevels languages={p.languages} /></div></Tile>)}
  </div>
);

export const Highlighted: StoryFn = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 600 }}>
    {PEOPLE.map(p => (
      <Tile key={p.name} tileStyle="highlight" padding="content">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <strong>{p.name}</strong>
          <LanguageLevels languages={p.languages} focus={[{ language: "English", skill: "speaking" }, { language: "Polish", native: true }]} />
        </div>
      </Tile>
    ))}
  </div>
);
Highlighted.storyName = "Highlighted (English speaking, Polish native)";

export const SortMenu: StoryFn = () => {
  const [open, setOpen] = useState(true);
  const [sel, setSel] = useState("language:English:speaking");
  const items = languageSortItems(PEOPLE.map(p => p.languages));
  const parsed = parseLanguageSort(sel);
  const ordered = [...PEOPLE].sort((a, b) => languageSortRank(b.languages, parsed!.language, parsed!.skill) - languageSortRank(a.languages, parsed!.language, parsed!.skill));
  return (
    <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
      <div style={{ width: 280, position: "relative" }}>
        <InputInline inlineLabel="Sort by" value={`${parsed!.language} · ${parsed!.skill === "general" ? "knowledge" : parsed!.skill} proficiency`} rightIcon="sort" onClick={() => setOpen(o => !o)} />
        {open && <div style={{ marginTop: 4 }}><DropdownSelection items={items} selectedId={sel} onSelect={id => { setSel(id); setOpen(false); }} /></div>}
      </div>
      <ol style={{ margin: 0 }}>{ordered.map(p => <li key={p.name}>{p.name} <LanguageLevels languages={p.languages}  /></li>)}</ol>
    </div>
  );
};
SortMenu.storyName = "Sort menu (per language and skill)";

const LANGS = ["English", "Spanish", "French", "German", "Polish", "Dutch"];
export const LanguageFilterInline: StoryFn = () => {
  const [rows, setRows] = useState<LanguageFilterRow[]>([{ language: "English", native: false, levels: { speaking: "B2" } }, { language: "Polish", native: true, levels: {} }]);
  return (
    <div style={{ width: 760, display: "flex", flexDirection: "column", gap: 12 }}>
      <LanguageFilter rows={rows} onChange={setRows} languageOptions={LANGS} />
      <div><Button kind="link" size="regular" onClick={() => setRows([...rows, addLanguageRow()])}><Icon name="add" size={16} />Add language</Button></div>
    </div>
  );
};
LanguageFilterInline.storyName = "Language filter (inline rows, as in the Filters panel)";

export const LanguageFilterStacked: StoryFn = () => {
  const [rows, setRows] = useState<LanguageFilterRow[]>([{ language: "English", native: false, levels: { speaking: "B2" } }, { language: "Polish", native: true, levels: {} }]);
  return (
    <div style={{ width: 264, display: "flex", flexDirection: "column", gap: 12 }}>
      <LanguageFilter rows={rows} onChange={setRows} languageOptions={LANGS} layout="stacked" />
      <div><Button kind="link" size="regular" onClick={() => setRows([...rows, addLanguageRow()])}><Icon name="add" size={16} />Add language</Button></div>
    </div>
  );
};
LanguageFilterStacked.storyName = "Language filter (stacked, in a 264px sidebar)";
