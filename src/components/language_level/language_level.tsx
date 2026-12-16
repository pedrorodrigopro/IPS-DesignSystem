// LanguageLevels — a person's languages as small pills, plus the helpers that filter and sort people by language level
//
//   English C1  ·  Spanish B2  ·  Polish Native          (the person's general level, or Native)
//   English · Speaking B2                                  (highlighted: the language is part of the active filter)
//
// Hover a pill: the four levels of that language (Knowledge, Reading, Writing, Speaking). There is no Listening (Product, 4 Dec 2026).
// Language levels are opt-in per account (profile section "Language levels"): a host that has it off simply does not render the component.
//
// Rules (SP-13219): a filter row is "English" + Native, or "English" + minimum levels per skill. Native and levels exclude each other.
// A level the person entered counts first; otherwise Native counts as met; otherwise a skill is compared by the general level and the general level by the
// lowest level entered; with nothing to compare the person does not match. Sorting uses the same fallbacks and puts people without a level last.

import React from "react";
import { PillSimple } from "../pill/pill";
import { Tooltip } from "../tooltip/tooltip";
import type { DropdownItem } from "../dropdown/dropdown";

// ── Types ─────────────────────────────────────────────────────────────────────

export type LanguageSkill = "general" | "reading" | "writing" | "speaking";

export const LANGUAGE_SKILLS: { id: LanguageSkill; /** Pills, sort menu */ label: string; /** The filter's field labels */ fieldLabel: string }[] = [
  { id: "general",  label: "Knowledge", fieldLabel: "Knowledge level" },
  { id: "reading",  label: "Reading",  fieldLabel: "Reading proficiency" },
  { id: "writing",  label: "Writing",  fieldLabel: "Writing proficiency" },
  { id: "speaking", label: "Speaking", fieldLabel: "Speaking proficiency" },
];
const skillLabel = (s: LanguageSkill) => LANGUAGE_SKILLS.find(x => x.id === s)!.label;

/** The account's enabled levels, lowest first (CEFR by default) */
export const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

/** A language of a person */
export type LanguageEntry = {
  language: string;
  native?: boolean;
  levels?: Partial<Record<LanguageSkill, string>>;
};

/** One row of the Languages filter: the language and Native, or minimum levels per skill (never both) */
export type LanguageFilterRow = {
  language: string;
  native: boolean;
  levels: Partial<Record<LanguageSkill, string>>;
};

/** A language that is part of the filter: its pill is highlighted and shows the level that matters */
export type LanguageFocus = { language: string; native?: boolean; skill?: LanguageSkill };

// ── Comparing ─────────────────────────────────────────────────────────────────

const rank = (scale: string[], level?: string) => (level === undefined ? -1 : scale.indexOf(level));
const entered = (e: LanguageEntry): string[] => Object.values(e.levels ?? {}).filter(Boolean) as string[];

/** The level of a skill the way a requirement reads it, as a position in the scale: -1 = nothing to compare. Native counts as the top. */
export function languageRank(e: LanguageEntry, skill: LanguageSkill, scale: string[] = CEFR_LEVELS): number {
  const own = rank(scale, e.levels?.[skill]);
  if (own >= 0) return own;
  if (e.native) return scale.length;
  if (skill !== "general") return rank(scale, e.levels?.general);
  const all = entered(e).map(l => rank(scale, l)).filter(r => r >= 0);
  return all.length ? Math.min(...all) : -1;
}

/** Does the person meet a filter row? (one language entry meets all of the row's conditions) */
export function meetsLanguageFilter(languages: LanguageEntry[], row: LanguageFilterRow, scale: string[] = CEFR_LEVELS): boolean {
  const e = languages.find(l => l.language === row.language);
  if (!e) return false;
  if (row.native) return !!e.native;
  return (Object.entries(row.levels) as [LanguageSkill, string][]).every(([skill, min]) => {
    const need = rank(scale, min);
    return need < 0 || languageRank(e, skill, scale) >= need;
  });
}

/** What a sort by a language's level compares: higher = more proficient, -1 = no level (last) */
export function languageSortRank(languages: LanguageEntry[], language: string, skill: LanguageSkill, scale: string[] = CEFR_LEVELS): number {
  const e = languages.find(l => l.language === language);
  return e ? languageRank(e, skill, scale) : -1;
}

// ── Sort menu ─────────────────────────────────────────────────────────────────

export const LANGUAGE_SORT_PREFIX = "language:";

/** Sort options for the languages that exist on the people shown: one item per language (the most spoken first) that opens a submenu with Knowledge / Reading / Writing / Speaking proficiency, high to low */
export function languageSortItems(people: LanguageEntry[][]): DropdownItem[] {
  const count: Record<string, number> = {};
  people.forEach(p => p.forEach(l => { count[l.language] = (count[l.language] ?? 0) + 1; }));
  return Object.keys(count).sort((a, b) => count[b] - count[a] || a.localeCompare(b)).map(language => ({
    id: `${LANGUAGE_SORT_PREFIX}${language}`, label: language,
    submenu: LANGUAGE_SKILLS.map(s => ({ id: `${LANGUAGE_SORT_PREFIX}${language}:${s.id}`, label: `${s.label} proficiency` })),
  }));
}

/** "language:English:speaking" → { language, skill }; anything else → null */
export function parseLanguageSort(id: string): { language: string; skill: LanguageSkill } | null {
  if (!id.startsWith(LANGUAGE_SORT_PREFIX)) return null;
  const [language, skill] = id.slice(LANGUAGE_SORT_PREFIX.length).split(":");
  return { language, skill: skill as LanguageSkill };
}

// ── Pills ─────────────────────────────────────────────────────────────────────

const levelLine = (e: LanguageEntry, s: LanguageSkill) => `${LANGUAGE_SKILLS.find(x => x.id === s)!.fieldLabel}: ${e.levels?.[s] ?? "-"}`;

function pillText(e: LanguageEntry, focus?: LanguageFocus): { label: string; hot: boolean } {
  if (focus) {
    if (focus.native || (e.native && !(focus.skill && e.levels?.[focus.skill]))) return { label: `${e.language} · Native`, hot: true };
    if (focus.skill) {
      const lvl = e.levels?.[focus.skill] ?? e.levels?.general;
      return { label: lvl ? `${e.language} · ${skillLabel(focus.skill)} ${lvl}` : `${e.language} · no ${skillLabel(focus.skill).toLowerCase()} level`, hot: true };
    }
    return { label: `${e.language}${e.native ? " · Native" : e.levels?.general ? ` ${e.levels.general}` : ""}`, hot: true };
  }
  if (e.native) return { label: `${e.language} · Native`, hot: false };
  const lvl = e.levels?.general ?? Object.values(e.levels ?? {}).find(Boolean);
  return { label: lvl ? `${e.language} ${e.levels?.general ? lvl : `up to ${lvl}`}` : e.language, hot: false };
}

export type LanguageLevelsProps = {
  languages: LanguageEntry[];
  /** Languages in the active filter: highlighted, first, and showing the level that matters (sorting does not highlight) */
  focus?: LanguageFocus[];
  /** Pills shown before "+N" (default: all) */
  max?: number;
  className?: string;
};

export function LanguageLevels({ languages, focus = [], max, className }: LanguageLevelsProps) {
  const focusOf = (l: string) => focus.find(f => f.language === l);
  const ordered = [...languages].sort((a, b) => Number(!!focusOf(b.language)) - Number(!!focusOf(a.language)));
  const shown = max === undefined ? ordered : ordered.slice(0, max);
  const rest = ordered.length - shown.length;
  if (languages.length === 0) return <span style={{ fontFamily: "var(--font-family)", fontSize: 12, color: "var(--palette-blue-2)" }}>No languages</span>;
  return (
    <span className={className} style={{ display: "inline-flex", flexWrap: "wrap", gap: 4, alignItems: "center" }}>
      {shown.map(e => {
        const { label, hot } = pillText(e, focusOf(e.language));
        const tip = (
          <span style={{ display: "flex", flexDirection: "column", gap: 2, textAlign: "left" }}>
            <strong>{e.language}{e.native ? " · Native" : ""}</strong>
            {LANGUAGE_SKILLS.map(s => <span key={s.id}>{levelLine(e, s.id)}</span>)}
          </span>
        );
        return (
          <Tooltip key={e.language} content={tip} placement="up-center" maxWidth={240}>
            <span style={{ display: "inline-flex" }}>
              <PillSimple
                label={label} size="small"
                bg={hot ? "var(--palette-primary-0)" : undefined} color={hot ? "var(--palette-white-0)" : undefined}
              />
            </span>
          </Tooltip>
        );
      })}
      {rest > 0 && <PillSimple label={`+${rest}`} size="small" />}
    </span>
  );
}
