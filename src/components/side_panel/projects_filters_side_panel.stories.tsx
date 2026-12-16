// Side Panels / Projects Filters — the Workflow Filters panel: Engagements and Roles sections, the Target allocation select among the role filters

import type { Meta, StoryFn } from "@storybook/react";
import { useState } from "react";
import { ProjectsFiltersSidePanel, NO_PROJECTS_FILTERS, projectsFilterPills } from "./projects_filters_side_panel";
import type { ProjectsFiltersValue } from "./projects_filters_side_panel";
import { Navbar } from "../navbar/navbar";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { FiltersApplied } from "../filters_applied/filters_applied";

const meta: Meta = {
  title: "Side Panels/Projects Filters",
  parameters: {
    layout: "fullscreen",
    viewport: { defaultViewport: "screen1440" },
    docs: {
      description: {
        component:
          "Projects filters: the panel behind the Filter button of Workflow. Header: Filters, Clear, Auto refresh and close. " +
          "Engagements section (collapsible): search and a 4-column grid (Sold, Chargeable, Template, State, Starts within, Workflow state, Starting soon, Job code, Source ID, Owner, Participant, Principal Owner, Requested by, Service Line Group, Rollforward source / target). " +
          "Roles section (switch with info): search and the same kind of grid, plus **Target allocation** (multi-select): add one or more allocations and Apply to see only the roles that belong to them. " +
          "Selects are multi-selects (“2 selected”). Apply sends the draft; with Auto refresh on every change is sent as it is made. Saved filters sit at the bottom.",
      },
    },
  },
};
export default meta;

export const ProjectsFilters: StoryFn = () => {
  const [open, setOpen] = useState(true);
  const [applied, setApplied] = useState<ProjectsFiltersValue>(NO_PROJECTS_FILTERS);
  const pills = projectsFilterPills(applied);
  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--palette-neutral-2)" }}>
      <Navbar activeId="workflow" />
      <div style={{ flex: 1, padding: 32, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {pills.length > 0 && <FiltersApplied filters={pills} onRemove={id => setApplied(v => id === "engagementTerm" ? { ...v, engagementTerm: "" } : id === "roleTerm" ? { ...v, roleTerm: "" } : { ...v, fields: { ...v.fields, [id]: [] } })} onClearAll={() => setApplied(NO_PROJECTS_FILTERS)} />}
          <div style={{ marginLeft: "auto" }}>
            <Button kind="icon" size="regular" title="Filter" onClick={() => setOpen(true)}><Icon name={pills.length ? "filter-applied" : "filter"} size={16} /></Button>
          </div>
        </div>
      </div>
      <ProjectsFiltersSidePanel open={open} onClose={() => setOpen(false)} value={applied} onApply={v => { setApplied(v); setOpen(false); }} />
    </div>
  );
};

export const RolesOnly: StoryFn = () => {
  const [open, setOpen] = useState(true);
  const [applied, setApplied] = useState<ProjectsFiltersValue>(NO_PROJECTS_FILTERS);
  const pills = projectsFilterPills(applied);
  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--palette-neutral-2)" }}>
      <Navbar activeId="workflow" />
      <div style={{ flex: 1, padding: 32, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {pills.length > 0 && <FiltersApplied filters={pills} onRemove={id => setApplied(v => id === "roleTerm" ? { ...v, roleTerm: "" } : { ...v, fields: { ...v.fields, [id]: [] } })} onClearAll={() => setApplied(NO_PROJECTS_FILTERS)} />}
          <div style={{ marginLeft: "auto" }}>
            <Button kind="icon" size="regular" title="Filter" onClick={() => setOpen(true)}><Icon name={pills.length ? "filter-applied" : "filter"} size={16} /></Button>
          </div>
        </div>
      </div>
      <ProjectsFiltersSidePanel sections="roles" open={open} onClose={() => setOpen(false)} value={applied} onApply={v => { setApplied(v); setOpen(false); }} />
    </div>
  );
};
RolesOnly.parameters = { docs: { description: { story: "`sections=\"roles\"`: only the Roles section (no Engagements accordion, no Saved filters), for a screen that lists roles such as the Workflow Roles tab. Assignee (select) and Delta (Yes / No) are role filters too." } } };
