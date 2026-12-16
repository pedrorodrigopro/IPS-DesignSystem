// Side Panels / Workforce Filters — the Filters panel of the Booking Engine's Workforce tab

import type { Meta, StoryFn } from "@storybook/react";
import { useState } from "react";
import { WorkforceFiltersSidePanel, NO_WORKFORCE_FILTERS, workforceFilterPills, removeWorkforceFilter } from "./workforce_filters_side_panel";
import type { WorkforceFiltersValue } from "./workforce_filters_side_panel";
import { Navbar } from "../navbar/navbar";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { FiltersApplied } from "../filters_applied/filters_applied";

const meta: Meta = {
  title: "Side Panels/Workforce Filters",
  parameters: {
    layout: "fullscreen",
    viewport: { defaultViewport: "screen1440" },
    docs: {
      description: {
        component:
          "Workforce filters: the panel behind the Filter button of the Booking Engine's Workforce tab. Header: Filters, Reset all, Auto refresh and close; a dismissible info banner about auto refresh. " +
          "Workforce member and Activity, a Term, the Daily availability requirement (a % slider, muted until it is moved), Time rules (a switch and the rules card: Rule 1 of 1 with add / remove, Time period, Time required, Total available, Required %), " +
          "then Skills, Business Unit, Grade, Category and Profiles visibility as multi-selects (“1 selected (OR)”). Saved Filters accordion, Cancel | Save Filters | Apply. " +
          "Apply sends the draft; with Auto refresh on every change is sent as it is made.",
      },
    },
  },
};
export default meta;

export const WorkforceFilters: StoryFn = () => {
  const [open, setOpen] = useState(true);
  const [applied, setApplied] = useState<WorkforceFiltersValue>(NO_WORKFORCE_FILTERS);
  const pills = workforceFilterPills(applied);
  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--palette-neutral-2)" }}>
      <Navbar activeId="booking" />
      <div style={{ flex: 1, padding: 32, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {pills.length > 0 && <FiltersApplied filters={pills} onRemove={id => setApplied(v => removeWorkforceFilter(v, id))} onClearAll={() => setApplied(NO_WORKFORCE_FILTERS)} />}
          <div style={{ marginLeft: "auto" }}>
            <Button kind="icon" size="regular" title="Filter" onClick={() => setOpen(true)}><Icon name={pills.length ? "filter-applied" : "filter"} size={16} /></Button>
          </div>
        </div>
      </div>
      <WorkforceFiltersSidePanel open={open} onClose={() => setOpen(false)} value={applied} onApply={v => { setApplied(v); setOpen(false); }} />
    </div>
  );
};
