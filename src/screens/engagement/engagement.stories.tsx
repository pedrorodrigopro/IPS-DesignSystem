// Screens/Engagement — stories. The screen is in engagement_screen.tsx (and shows in a side panel: engagement_panel.tsx).

import type { Meta, StoryObj } from "@storybook/react";

import { useState } from "react";
import { EngagementScreen, ENG_CLOSED, ENG_OPEN, ENG_KPIS } from "./engagement_screen";
import { EngagementPanel } from "./engagement_panel";
import type { EngagementData } from "./engagement_screen";
import { Navbar } from "../../components/navbar/navbar";
import { Button } from "../../components/button/button";

// ── Storybook meta ────────────────────────────────────────────────────────────

const meta: Meta = {
  title: "Screens/Engagement",
  parameters: {
    layout: "fullscreen",
    viewport: { defaultViewport: "screen1440" },
    docs: {
      description: {
        component:
          "Engagement detail screen — 5 tabs (Overview, Roles, Economics, KPIs, History). " +
          "Overview + KPIs: Tile selected sidebar + Tile highlight right column. " +
          "Roles: full-width Tile highlight with table (Role Title, ID, State, WF State, Expiry, Availability, Assignee, ⋮). " +
          "Economics and History are placeholders.",
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const Overview: Story = {
  name: "Overview",
  render: () => <EngagementScreen engagement={ENG_CLOSED} defaultTab="overview" />,
};

export const Roles: Story = {
  name: "Roles",
  render: () => <EngagementScreen engagement={ENG_OPEN} defaultTab="roles" />,
};

export const KPIs: Story = {
  name: "KPIs",
  render: () => <EngagementScreen engagement={ENG_KPIS} defaultTab="kpis" />,
};

// The whole screen in a 900px side panel: the host page behind it is just a navbar and a button
function PanelHost({ engagement, defaultTab }: { engagement: EngagementData; defaultTab?: string }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--palette-neutral-2)" }}>
      <Navbar activeId="workflow" />
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Button kind="primary" size="regular" onClick={() => setOpen(true)}>Open engagement</Button>
      </div>
      <EngagementPanel open={open} onClose={() => setOpen(false)} engagement={engagement} defaultTab={defaultTab} />
    </div>
  );
}

const PANEL_DOC = "The Engagement screen in a 900px side panel (EngagementPanel): same tabs and content, no breadcrumbs. The header has the engagement's icon, title (heading 4, like the other side panels) and type label, " +
  "the state / ID / privacy subtitle, and at the right a menu button with every action of the screen (Edit, Manage roles, Owner, Tag, Booking engine, Share) and the close icon. " +
  "Two-column tabs (Overview, KPIs) show the left column on top, full width, and the right column under it.";

export const SidePanelOverview: Story = {
  name: "Side panel — Overview",
  parameters: { docs: { description: { story: PANEL_DOC } } },
  render: () => <PanelHost engagement={ENG_CLOSED} />,
};

export const SidePanelRoles: Story = {
  name: "Side panel — Roles",
  render: () => <PanelHost engagement={ENG_OPEN} defaultTab="roles" />,
};

export const SidePanelKPIs: Story = {
  name: "Side panel — KPIs",
  render: () => <PanelHost engagement={ENG_KPIS} defaultTab="kpis" />,
};
