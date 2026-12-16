// Side Panels / Profiles Filters — the Filters panel of the Profiles screen and of a role's Matches / Shortlist tabs (Figma 15214:117576)

import type { Meta, StoryFn } from "@storybook/react";
import { useState } from "react";
import { ProfilesFiltersSidePanel, NO_PROFILES_FILTERS, profilesFilterPills, removeProfilesFilter } from "./profiles_filters_side_panel";
import type { ProfilesFiltersValue } from "./profiles_filters_side_panel";
import { Navbar } from "../navbar/navbar";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { FiltersApplied } from "../filters_applied/filters_applied";

const LANGUAGES = ["English", "Spanish", "French", "German", "Polish", "Dutch", "Portuguese", "Japanese"];

const meta: Meta = {
  title: "Side Panels/Profiles Filters",
  parameters: {
    layout: "fullscreen",
    viewport: { defaultViewport: "screen1440" },
    docs: {
      description: {
        component:
          "Profiles filters: the panel behind the Filter button of the Profiles screen, and of a role's Matches and Shortlist tabs. Search, a time rule card, Skills / Workforce Member / Clients / Talent pool, Work status / Grade / Day rate / Budget, then the **Languages** section. " +
          "Each language row picks the language and then either **Native** or a minimum level per skill (Knowledge level, Reading, Writing, Speaking; “Any” = no minimum). Native and levels exclude each other: choosing one clears the other. There is no Listening. " +
          "Language levels are opt-in per account: with them off the rows only pick the language; without `languageOptions` the section is not shown. The applied languages read “English, speaking ≥ B2” in the Filters applied row.",
      },
    },
  },
};
export default meta;

function Host({ initial = NO_PROFILES_FILTERS, languageLevels = true, languageOptions = LANGUAGES }: { initial?: ProfilesFiltersValue; languageLevels?: boolean; languageOptions?: string[] }) {
  const [open, setOpen] = useState(true);
  const [applied, setApplied] = useState<ProfilesFiltersValue>(initial);
  const pills = profilesFilterPills(applied);
  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--palette-neutral-2)" }}>
      <Navbar activeId="profiles" />
      <div style={{ flex: 1, padding: 32, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {pills.length > 0 && <FiltersApplied filters={pills} onRemove={id => setApplied(v => removeProfilesFilter(v, id))} onClearAll={() => setApplied(NO_PROFILES_FILTERS)} />}
          <div style={{ marginLeft: "auto" }}>
            <Button kind="icon" size="regular" title="Filter" onClick={() => setOpen(true)}><Icon name={pills.length ? "filter-applied" : "filter"} size={16} /></Button>
          </div>
        </div>
      </div>
      <ProfilesFiltersSidePanel open={open} onClose={() => setOpen(false)} value={applied} onApply={v => { setApplied(v); setOpen(false); }}
        languageOptions={languageOptions} languageLevels={languageLevels} />
    </div>
  );
}

export const ProfilesFilters: StoryFn = () => <Host />;
export const TwoLanguages: StoryFn = () => (
  <Host initial={{ ...NO_PROFILES_FILTERS, languages: [
    { language: "English", native: false, levels: { general: "C1", reading: "A1", writing: "A1", speaking: "B2" } },
    { language: "Spanish", native: true, levels: {} },
  ] }} />
);
TwoLanguages.storyName = "Two languages (one native)";
export const LanguageLevelsOff: StoryFn = () => <Host initial={{ ...NO_PROFILES_FILTERS, languages: [{ language: "English", native: false, levels: {} }] }} languageLevels={false} />;
LanguageLevelsOff.storyName = "Account without language levels";
export const NoLanguagesFilter: StoryFn = () => <Host languageOptions={undefined} />;
NoLanguagesFilter.storyName = "Page without the Languages filter";
