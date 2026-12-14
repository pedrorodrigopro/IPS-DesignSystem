import type { Meta, StoryObj } from "@storybook/react";
import { BookingEngineScreen } from "./booking_engine";
import type { EngagementEntry, GridWeeks } from "./booking_engine";
import type { TableFieldsConfig } from "./table_fields";

const meta: Meta = {
  title: "Screens/BookingEngine",
  parameters: {
    layout: "fullscreen",
    viewport: { defaultViewport: "screen1440" },
    docs: {
      description: {
        component:
          "Booking Engine — Projects tab / Engagements view / Calendar Gantt / Group / Show Role level. " +
          "Figma: l3JiE7ZmAsjSZY5Z7yPCOZ node 2:261721. " +
          "Split layout: left 620px engagement table with expandable role+booking rows | right Gantt calendar. " +
          "Booking pills from Figma fills: booking-blue rgba(124,168,237,0.8), engagement-booked rgba(106,130,197,0.8), role-booked rgba(26,175,163,0.8), partial rgba(255,255,255,0.4). " +
          "Bottom bar: IPS Pagination + timeline minimap: the thumb is the part of the timeline in view (drag it to scroll; drag an end to resize it, the end follows the mouse and the opposite end stays put). " +
          "The date header follows what is in view: day labels (\"Mo 31\"), day numbers (\"31\") or the first day of each week (\"31\", \"07\"...) as you zoom out, with the month label kept at the left edge; " +
          "the period next to the arrows and \"Custom (N days)\" follow it too. Gantt: 26 weeks; Grid: its weeks.",
      },
    },
  },
};

export default meta;
type Story = StoryObj;

// Hours model (every Projects story below): the Daily | Weekly | Monthly toggle, hour cells for Weekly / Monthly (and the Grid), Delta as a table column.
// Edit a role's cells: its Delta (booked − requested, red when hours are missing, green at 0h) goes negative and the role becomes misaligned with its bookings.
// Edit a person's cells: the booking becomes misaligned and the role's Delta goes positive. Everything else follows: pills, dashed outlines, misalignment icons and panel.
const HOURS_TABLE_PROPERTIES: TableFieldsConfig = {
  engagement: { table: [], inline: [] },
  role:       { table: ["delta"], inline: [] },   // Delta exists on roles only
  profile:    { table: [], inline: [] },
};
const HOURS_DOC =
  "Grid views have a Daily | Weekly | Monthly toggle next to the date range (the Gantt has none: it always shows pills): Daily is a cell per day (a week's hours spread over its five working days), " +
  "Weekly and Monthly a cell per week / month. The cells are editable: a role's cells are the hours it requests (availability rules), a person's the hours booked, an engagement's the sum of its roles. " +
  "A month cell spreads what you type over its weeks. Edit a role's cells: its Delta (a table field: booked − requested) goes negative and the role gets misaligned. Edit a person's: the booking gets misaligned and the role's Delta goes positive. " +
  "Misaligned weeks show the dashed outline and the misalignment icon (it opens the Misalignments panel); the Daily pills follow every edit. " +
  "Table properties offers Requested hours and Booked hours for engagements and roles, Delta for roles only, and Booked hours for profiles.";

export const ProjectsEngagementsGantt: Story = {
  name: "Projects / Engagements / Gantt",
  parameters: { docs: { description: { story: HOURS_DOC } } },
  render: () => <BookingEngineScreen view="engagements" calendar="gantt" editableHours tableProperties={HOURS_TABLE_PROPERTIES} />,
};

export const ProjectsEngagementsGanttScreenPanels: Story = {
  name: "Projects / Engagements / Gantt — screen panels",
  parameters: { docs: { description: { story:
    "Click the title of an engagement or a role in the left table: its screen opens in a 900px side panel (EngagementPanel / RolePanel, with Overview, Matches ... tabs, the roles' requested and booked hours from the table). " +
    "The Edit icon of the panel header turns it into the Edit engagement / Edit role form (Update keeps the title, Close goes back). Same hours model as the Gantt story." } } },
  render: () => <BookingEngineScreen view="engagements" calendar="gantt" editableHours tableProperties={HOURS_TABLE_PROPERTIES} screenPanels />,
};

export const ProjectsEngagementsGanttColouredCells: Story = {
  name: "Projects / Engagements / Gantt — screen panels, coloured cells",
  parameters: { docs: { description: { story:
    "The screen-panels story with coloured cells on: it opens on the Gantt; switching to a Grid view (view selector at the top right) shows the engagements' and roles' hours on bands in their pill colours." } } },
  render: () => <BookingEngineScreen view="engagements" calendar="gantt" editableHours coloredCells fixMisalignments rowMenus cellFill quietCells tableProperties={HOURS_TABLE_PROPERTIES} screenPanels />,
};

export const ProjectsEngagementsGridColouredCells: Story = {
  name: "Projects / Engagements / Grid — coloured cells",
  parameters: { docs: { description: { story:
    "Experiment: in the hour cells (Daily / Weekly / Monthly), the hours of an engagement and of a role sit on a band in the colour of their pill (engagement-booked, role-booked or role-partial by the role's state), " +
    "as in the Gantt. Role cells keep the editable number, now in a white box; engagement cells are read-only: a white number, no box. Profile rows are unchanged." } } },
  render: () => <BookingEngineScreen view="engagements" calendar="grid" editableHours coloredCells tableProperties={HOURS_TABLE_PROPERTIES} screenPanels />,
};

// Fix misalignments: a role that asks for more hours than are booked (BA), and one booked above its request (Dev)
const wk = (h: number, from: number, to: number) => Array.from({ length: 26 }, (_, w) => (w >= from && w < to ? h : 0));
const FIX_ENGAGEMENTS: EngagementEntry[] = [{
  id: "f1", name: "Project Atlas", state: "new", resourcingBy: "30-10-2026", assignee: "Fake Surname", dueDays: "30 days", startDate: "31-08-2026", rolesBooked: "2/2 Roles booked",
  roles: [
    { id: "f1r1", name: "BA (Role 2)", state: "confirmed", roleId: "415100", expiry: "30-10-2026", assignee: "-", weekHours: wk(40, 0, 10),
      bookings: [{ name: "Charlie Parker", hours: "240h booked", weekHours: wk(40, 0, 6) }] },
    { id: "f1r2", name: "Dev (Role 1)", state: "confirmed", roleId: "415101", expiry: "30-10-2026", assignee: "-", weekHours: wk(24, 0, 6),
      bookings: [{ name: "Mary Lee", hours: "160h booked", weekHours: wk(40, 0, 4) }] },
  ],
}];

export const ProjectsEngagementsGridFixMisalignments: Story = {
  name: "Projects / Engagements / Grid — fix misalignments",
  parameters: { docs: { description: { story:
    "Click the misalignment icon of BA (Role 2) (it asks for 400h, 240h are booked) to open the Misalignments panel: it has a Fix button (Close | Fix). Fix opens the “Fix misalignments” modal over an overlay (Figma Missing hours challenge, Fix modal). " +
    "Adjust Role's availability rules: the role's requested hours become the booked hours. Adjust bookings: the missing hours are booked for the person already booked (their booking is topped up) or for a different person from Shortlist, Matches or All resources (a new booking row). " +
    "Dev (Role 1) is booked above its request in some weeks and short in others: Adjust bookings only fills the short weeks (the modal says how many hours and that the weeks above the request stay as they are). Same hours model as the Gantt story: everything follows (cells, Delta, pills, misalignment icons)." } } },
  render: () => <BookingEngineScreen view="engagements" calendar="grid" editableHours fixMisalignments coloredCells engagements={FIX_ENGAGEMENTS} initialExpanded={{ engagements: ["f1"], roles: ["f1r1", "f1r2"] }} tableProperties={HOURS_TABLE_PROPERTIES} />,
};

export const ProjectsEngagementsGanttRowMenus: Story = {
  name: "Projects / Engagements / Gantt — row menus, cell fill",
  parameters: { docs: { description: { story:
    "Row menus: the ⋮ of an engagement, a role and a profile opens its actions (Create Booking opens the Booking panel; Pin this project to the top; Show in Workforce tab; Select all bookings within, in the Grid). " +
    "“Show all bookings from this Workforce Member” expands the profile row with the person's other bookings, each pill with an eye icon that hides it; the eye in the profile's tile hides them all, the arrows scroll to the previous / next booking. " +
    "On an engagement or a role it expands every person booked to it. A profile also has “Reassign all bookings to...”: the Reassign booking panel (bulk); the person's bookings go to whoever is picked. " +
    "Grid views: press on an hour cell and drag to fill the covered cells with its value (blue outline); Ctrl/Cmd+C copies the selection, Ctrl/Cmd+V pastes it at the selected cell, Delete clears it, Escape drops it." } } },
  render: () => <BookingEngineScreen view="engagements" calendar="gantt" editableHours coloredCells fixMisalignments rowMenus cellFill quietCells tableProperties={HOURS_TABLE_PROPERTIES} screenPanels />,
};

export const ProjectsEngagementsGridQuietCells: Story = {
  name: "Projects / Engagements / Grid — quiet cells, booking panel",
  parameters: { docs: { description: { story:
    "Quiet hour cells. The number sits in a field that is visible at rest: on a role's band a translucent field (lighter on hover, white with a blue border while editing), on white a white field with a quiet border (neutral fill on hover, blue border while editing); " +
    "an engagement's number is read-only, white, right aligned, with no field and no hover. A booking cell has two areas: the field on top edits the hours; the bottom part with the category dot highlights on hover and opens the Booking side panel " +
    "of that booking: person, role, engagement, its hours as availability rules (one per run of weeks with the same hours, opening on the week that was clicked), category, title, notes and history. " +
    "The panel's Edit icon switches it to the edit form; Clone adds the same booking again, Reassign opens the Reassign booking panel, Remove clears the booking's hours." } } },
  render: () => <BookingEngineScreen view="engagements" calendar="grid" editableHours coloredCells fixMisalignments rowMenus cellFill quietCells tableProperties={HOURS_TABLE_PROPERTIES} screenPanels />,
};

export const ProjectsRolesGantt: Story = {
  name: "Projects / Roles / Gantt",
  parameters: { docs: { description: { story: HOURS_DOC } } },
  render: () => <BookingEngineScreen view="roles" calendar="gantt" editableHours tableProperties={HOURS_TABLE_PROPERTIES} />,
};

export const ProjectsEngagementsGrid: Story = {
  name: "Projects / Engagements / Grid",
  parameters: { docs: { description: { story: HOURS_DOC } } },
  render: () => <BookingEngineScreen view="engagements" calendar="grid" editableHours tableProperties={HOURS_TABLE_PROPERTIES} />,
};

export const ProjectsRolesGrid: Story = {
  name: "Projects / Roles / Grid",
  parameters: { docs: { description: { story: HOURS_DOC } } },
  render: () => <BookingEngineScreen view="roles" calendar="grid" editableHours tableProperties={HOURS_TABLE_PROPERTIES} />,
};

export const WorkforceBookings: Story = {
  name: "Workforce / Bookings",
  render: () => <BookingEngineScreen panel="workforce" calendar="gantt" />,
};

export const WorkforceGrid: Story = {
  name: "Workforce / Grid",
  render: () => <BookingEngineScreen panel="workforce" calendar="grid" />,
};

// Filters applied: SearchFilter shows them right next to the search box in the toolbar row; the Filter icon becomes filter-applied.
// The screen manages them itself here (a prototype can pass filters + onRemoveFilter + onClearFilters to control them).
export const ProjectsEngagementsGanttFiltersApplied: Story = {
  name: "Projects / Engagements / Gantt — filters applied",
  render: () => <BookingEngineScreen view="engagements" calendar="gantt" editableHours tableProperties={HOURS_TABLE_PROPERTIES} filters={[{ id: "eng", field: "Engagement", value: "Q4 Financial Audit" }, { id: "state", field: "State", value: "Open" }]} />,
};

export const WorkforceBookingsFiltersApplied: Story = {
  name: "Workforce / Bookings — filters applied",
  render: () => <BookingEngineScreen panel="workforce" calendar="gantt" filters={[{ id: "wm", field: "Workforce Member", value: "Alexandra I. Poane" }, { id: "unit", field: "Business unit", value: "Executive" }]} />,
};

// ── Misalignment demo: one role, role row as a green role pill, a profile row with the dashed line ──────────────

const MIS_WEEKS: GridWeeks = [
  { month: "Jan 2026", weeks: ["W1", "W2", "W3", "W4"] },
  { month: "Feb 2026", weeks: ["W5", "W6", "W7", "W8"] },
  { month: "Mar 2026", weeks: ["W9", "W10", "W11", "W12", "W13"] },
  { month: "Apr 2026", weeks: ["W14", "W15", "W16", "W17"] },
];
// Requested 40h for 14 weeks; booked 40h for the first 12: weeks 13 and 14 are misaligned (requested, nobody booked)
const MIS_ENGAGEMENTS: EngagementEntry[] = [{
  id: "e2", name: "ST engagement test", state: "new", resourcingBy: "23-10-2026", assignee: "Fake Surname", dueDays: "23 days", startDate: "-", rolesBooked: "1/1 Roles booked",
  roles: [{
    id: "r2", name: "ST Role#2", state: "confirmed", roleId: "415009", expiry: "23-10-2026", assignee: "Bartosz Kowalski", misaligned: true,
    // Clicking the misalignment icon (role card or Bartosz's card) opens the Misalignments panel. Role-level numbers:
    // Expected = all hours the role requests (14 weeks x 40h; first week starts 5 Jan, last week ends Fri 10 Apr);
    // Current  = all hours booked (12 weeks x 40h; last week ends Fri 27 Mar).
    misalignment: {
      roleName: "ST Role#2", wmName: "Bartosz Kowalski",
      ranges: [{
        id: "1", dateRange: "5 Jan 2026 - 10 Apr 2026", subtitle: "Duration, start date, end date", weekStart: 12,
        items: [
          { fieldName: "Duration",   expected: "560h",       current: "480h" },
          { fieldName: "Start date", expected: "5 Jan 2026", current: "5 Jan 2026" },
          { fieldName: "End date",   expected: "10 Apr 2026", current: "27 Mar 2026" },
        ],
      }],
    },
    weekHours: Array.from({ length: 17 }, (_, i) => (i < 14 ? 40 : 0)),
    bookings: [{ name: "Bartosz Kowalski", hours: "480h booked", misaligned: true, misalignedWeeks: [12, 13], weekHours: Array.from({ length: 17 }, (_, i) => (i < 12 ? 40 : 0)) }],
  }],
}];

export const ProjectsRolesGridMisalignment: Story = {
  name: "Projects / Roles / Grid / Misalignment",
  parameters: {
    docs: {
      description: {
        story:
          "The Grid with data of its own: one role, filtered (Filters applied). The role row can be editable cells (roleRow=\"cells\") or a green role pill (BookingPill, role-booked: the role's name and \"Requested 560h\") " +
          "over the weeks that have requested hours (roleRow=\"pill\"). A misaligned role and profile show the calendar-misaligned icon at the start of the " +
          "second line of their card (click it to open the Misalignments panel: all requested hours vs all booked hours, and the first and last week requested vs booked; Show scrolls the grid to the first misaligned week), and the profile row gets a dashed orange pill outline over the misaligned weeks. onCellChange reports edited cells.",
      },
    },
  },
  render: () => (
    <BookingEngineScreen
      view="roles" calendar="grid" engagements={MIS_ENGAGEMENTS} weeks={MIS_WEEKS} roleRow="pill" countLabel="1 role"
      filters={[{ id: "role", field: "Role", value: "ST Role#2" }]}
    />
  ),
};

// ── Pills by level: role pills (regular / partial) and booking pills ────────────────────────────────────────────

const PILL_ENGAGEMENTS: EngagementEntry[] = [{
  id: "e9", name: "ST engagement test", state: "new", resourcingBy: "23-10-2026", assignee: "Fake Surname", dueDays: "23 days", startDate: "-", rolesBooked: "1/2 Roles booked",
  roles: [
    {
      id: "p1", name: "ST Role#2", state: "confirmed", roleId: "415009", expiry: "23-10-2026", assignee: "Bartosz Kowalski",
      weekHours: Array.from({ length: 17 }, (_, i) => (i < 12 ? 40 : 0)),
      bookings: [{ name: "Bartosz Kowalski", hours: "480h booked", weekHours: Array.from({ length: 17 }, (_, i) => (i < 12 ? 40 : 0)) }],
    },
    {
      id: "p2", name: "ST Role#3", state: "shortlisting", roleId: "415010", expiry: "23-10-2026", assignee: "-",
      weekHours: Array.from({ length: 17 }, (_, i) => (i >= 4 && i < 14 ? 40 : 0)),
      bookings: [],
    },
  ],
}];

export const ProjectsRolesGridPills: Story = {
  name: "Projects / Roles / Grid / Pills by level",
  parameters: {
    docs: {
      description: {
        story:
          "Which pill goes on which level (roleRow=\"pill\"). The role row takes Role pills only: the regular one (role-booked, teal) when the role is Confirmed or Booked, so someone is booked on it, " +
          "and the partial one (role-partial, light with a teal outline) otherwise. A vacancy / profile row takes Booking pills only (the colour follows the booking category). " +
          "Neither takes Engagement pills, and an Engagement row never takes Role or Booking pills.",
      },
    },
  },
  render: () => (
    <BookingEngineScreen
      view="roles" calendar="grid" engagements={PILL_ENGAGEMENTS} weeks={MIS_WEEKS} roleRow="pill" countLabel="2 roles"
      initialExpanded={{ engagements: ["e9"], roles: ["p1"] }}
    />
  ),
};

// Table properties: the list button of the left header opens the Table properties panel on every story here; applying it changes the table live
// (hidden / inline / table for the fields of engagements, roles and profiles). So there is no story per field: this one just opens with a mix applied
// (as in the real app: engagement Assignee + Status as columns, Start date inline; the roles fill the same columns by position).
const TABLE_PROPERTIES_APPLIED: TableFieldsConfig = {
  engagement: { table: ["assignee", "status"], inline: ["startDate"] },
  role:       { table: ["startDate", "resource"], inline: [] },
  profile:    { table: ["jobTitle"], inline: ["grade", "location"] },
};

export const ProjectsEngagementsGanttTablePropertiesApplied: Story = {
  name: "Projects / Engagements / Gantt — table properties applied",
  render: () => <BookingEngineScreen view="engagements" calendar="gantt" editableHours tableProperties={TABLE_PROPERTIES_APPLIED} initialExpanded={{ engagements: ["e2"], roles: ["r2"] }} />,
};
