// Screens/Role — stories. The screen is in role_screen.tsx (and shows in a side panel: role_panel.tsx).

import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import {
  RoleShell, OverviewTab, MatchesTab, VacanciesTab, HistoryTab, ShortlistTab, InterestedTab, VAC_PARTIAL, VAC_FULL,
} from "./role_screen";
import { RolePanel } from "./role_panel";
import { RoleFormScreen } from "./role_form_screen";
import { Navbar } from "../../components/navbar/navbar";
import { Button } from "../../components/button/button";

// ── Meta + stories ────────────────────────────────────────────────────────────

const meta: Meta = {
  title: "Screens/Role",
  parameters: {
    layout: "fullscreen",
    viewport: { defaultViewport: "screen1440" },
    docs: {
      description: {
        component:
          "Role screen — 5 tabs fully implemented using IPS Tile containers with the padding system. " +
          "Shortlist tab: match cards with Approve/Reject actions, Review module, filter sidebar. " +
          "⚠️ Interested tab pending.",
      },
    },
  },
};

export default meta;
type Story = StoryObj;

// ── Tabbed story (single interactive story, switch tabs inline) ────────────────

export const Overview: Story = {
  name: "Overview",
  parameters: { docs: { description: { story: "A Booked role: the Availability block ends with its requested and booked hours and the Delta (booked − requested): 150/300h, Δ -150h." } } },
  render: () => {
    const [tab, setTab] = useState("overview");
    return (
      <RoleShell activeTab={tab} onTabChange={setTab} wfState="booked">
        {tab === "overview"  && <OverviewTab />}
        {tab === "matches"   && <MatchesTab vacancies={VAC_PARTIAL} />}
        {tab === "vacancies" && <VacanciesTab />}
        {tab === "history"   && <HistoryTab />}
        {tab === "shortlist"  && <ShortlistTab />}
        {tab === "interested" && <InterestedTab />}
      </RoleShell>
    );
  },
};

export const OverviewNotBooked: Story = {
  name: "Overview — not booked",
  parameters: { docs: { description: { story: "A role that is not booked nor confirmed has nothing booked, so its Delta is always negative (red-0): 0/300h, Δ -300h." } } },
  render: () => {
    const [tab, setTab] = useState("overview");
    return <RoleShell activeTab={tab} onTabChange={setTab}><OverviewTab booked={0} /></RoleShell>;
  },
};

// Keep individual tab stories for direct linking

export const Matches: Story = {
  name: "Matches",
  parameters: { docs: { description: { story: "A role that is not booked yet: the Vacancies booked block shows 0/1 vacancies booked, Δ -300h and an empty bar." } } },
  render: () => {
    const [tab, setTab] = useState("matches");
    return <RoleShell activeTab={tab} onTabChange={setTab}><MatchesTab /></RoleShell>;
  },
};

export const MatchesBooked: Story = {
  name: "Matches — booked",
  parameters: { docs: { description: { story: "A Booked role: 1/1 vacancies booked, 150/300h, Δ -150h in red-0, orange bar (hours still missing)." } } },
  render: () => {
    const [tab, setTab] = useState("matches");
    return <RoleShell activeTab={tab} onTabChange={setTab} wfState="booked"><MatchesTab vacancies={VAC_PARTIAL} /></RoleShell>;
  },
};

export const Vacancies: Story = {
  name: "Vacancies",
  render: () => {
    const [tab, setTab] = useState("vacancies");
    return <RoleShell activeTab={tab} onTabChange={setTab}><VacanciesTab /></RoleShell>;
  },
};

export const History: Story = {
  name: "History",
  render: () => {
    const [tab, setTab] = useState("history");
    return <RoleShell activeTab={tab} onTabChange={setTab}><HistoryTab /></RoleShell>;
  },
};

export const Shortlist: Story = {
  name: "Shortlist",
  parameters: { docs: { description: { story: "A Booked role: the Vacancies booked block shows 1/1 vacancies booked, 150/300h, Δ -150h in red-0 and an orange bar (hours still missing)." } } },
  render: () => {
    const [tab, setTab] = useState("shortlist");
    return <RoleShell activeTab={tab} onTabChange={setTab} wfState="booked"><ShortlistTab /></RoleShell>;
  },
};

export const ShortlistFullyBooked: Story = {
  name: "Shortlist — fully booked",
  parameters: { docs: { description: { story: "A Confirmed role, fully booked: both people are listed on the vacancy, 300/300h, Δ 0h in green-0 and a green bar." } } },
  render: () => {
    const [tab, setTab] = useState("shortlist");
    return <RoleShell activeTab={tab} onTabChange={setTab} wfState="confirmed"><ShortlistTab vacancies={VAC_FULL} /></RoleShell>;
  },
};

// The whole screen in a 900px side panel: the host page behind it is just a navbar and a button
function PanelHost({ defaultTab, booked = 150, wfState }: { defaultTab?: string; booked?: number; wfState?: import("../../components/pill/pill").WFState }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--palette-neutral-2)" }}>
      <Navbar activeId="workflow" />
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Button kind="primary" size="regular" onClick={() => setOpen(true)}>Open role</Button>
      </div>
      <RolePanel open={open} onClose={() => setOpen(false)} defaultTab={defaultTab} booked={booked} wfState={wfState} />
    </div>
  );
}

export const SidePanelOverview: Story = {
  name: "Side panel — Overview",
  parameters: { docs: { description: { story:
    "The Role screen in a 900px side panel (RolePanel): same tabs (Overview, Interested, Matches, Shortlist, Vacancies, History), no breadcrumbs. The header has the role icon, title (heading 4, like the other side panels), type label, " +
    "the workflow state pill / ID / state / privacy subtitle, and at the right a menu button with every action of the screen (Edit, Manage roles, Owner, Tag, Booking engine, Share) and the close icon. " +
    "Two-column tabs (Overview, Matches, Shortlist, Vacancies, History) show the left column on top, full width, and the right column under it." } } },
  render: () => <PanelHost />,
};

export const SidePanelMatches: Story = {
  name: "Side panel — Matches",
  render: () => <PanelHost defaultTab="matches" />,
};

export const SidePanelShortlist: Story = {
  name: "Side panel — Shortlist",
  render: () => <PanelHost defaultTab="shortlist" wfState="confirmed" booked={300} />,
};

export const SidePanelEdit: Story = {
  name: "Side panel — Edit",
  parameters: { docs: { description: { story: "Click the Edit icon of the header: the panel shows the Edit role form, the same form (role_form.tsx) as the Create role (page) and Edit role (page) stories (Role type, Basic information, Skills frameworks, Matching attributes, Availability requirements, Attributes, Attachments, Privacy, Chat, Interest questions). Footer: Close | Update; Update keeps the title in the header." } } },
  render: () => <PanelHost />,
};

export const CreateRole: Story = {
  name: "Create role (page)",
  parameters: { docs: { description: { story:
    "Create role page (Figma Role form 2526:572330). Left: a vertical Navigation with one tab per section (follows the scroll; a click scrolls to it). Right: one Tile per section, each an Accordion: Role type, Basic information, Skills frameworks, " +
    "Matching attributes (Essential / Supporting / Hard filter skills), Availability requirements (percentage slider and Time rules carousel), Attributes, Attachments, Privacy, Chat, Interest questions. " +
    "Footer: Cancel | Create draft, Create and Add new ▾, Create and Done. The same form (role_form.tsx) feeds the Edit role side panel (story “Side panel — Edit”)." } } },
  render: () => <RoleFormScreen variant="create" />,
};

export const EditRole: Story = {
  name: "Edit role (page)",
  parameters: { docs: { description: { story: "The same page for an existing role: title “Edit role”, the role's values filled in, footer Cancel | Update. Same form (role_form.tsx) as the “Side panel — Edit” story." } } },
  render: () => <RoleFormScreen variant="edit" />,
};
