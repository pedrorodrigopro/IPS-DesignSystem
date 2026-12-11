// EngagementPanel — the Engagement screen (Overview, Roles, Economics, KPIs, History) in a 900px side panel. See ScreenPanel for the layout.
// The page header's icon buttons (Edit, Manage roles, Owner, Tag, Booking engine, Share) are the items of the menu button.

import { useEffect, useState } from "react";

import { ScreenPanel } from "../screen_panel";
import type { ScreenPanelAction } from "../screen_panel";
import { OverviewTab, RolesTab, KpisTab, PlaceholderTab, engagementTabs } from "./engagement_screen";
import type { EngagementData } from "./engagement_screen";
import { EngagementEditForm, engagementEditDefault } from "./engagement_edit_form";
import type { EngagementEditData } from "./engagement_edit_form";

export type EngagementPanelProps = {
  open: boolean;
  onClose: () => void;
  engagement: EngagementData;
  /** Tab shown when the panel opens (default Overview) */
  defaultTab?: string;
  /** An action of the menu was chosen (id: edit, manage-roles, owner, tag, booking, share) */
  onAction?: (id: string) => void;
};

const ACTIONS: { id: string; label: string; icon: ScreenPanelAction["icon"] }[] = [
  { id: "edit",         label: "Edit",           icon: "edit" },
  { id: "manage-roles", label: "Manage roles",   icon: "manage-roles" },
  { id: "owner",        label: "Owner",          icon: "owner" },
  { id: "tag",          label: "Tag",            icon: "tag" },
  { id: "booking",      label: "Booking engine", icon: "booking" },
  { id: "share",        label: "Share",          icon: "share" },
];

export function EngagementPanel({ open, onClose, engagement, defaultTab = "overview", onAction }: EngagementPanelProps) {
  const [tab, setTab] = useState(defaultTab);
  // Edit variant: the Edit icon of the header opens the form; Update keeps what was typed (the title shows in the header), Close goes back
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState<EngagementEditData>(() => engagementEditDefault(engagement.title));
  const [draft, setDraft] = useState(saved);
  useEffect(() => { if (open) { setTab(defaultTab); setEditing(false); } }, [open, defaultTab]);   // opening shows the first tab again

  return (
    <ScreenPanel
      open={open} onClose={onClose}
      icon="engagement" typeLabel="Engagement" title={saved.title}
      subtitleItems={[{ label: "ID", value: engagement.id }, { label: "State", value: engagement.state }, { label: "Privacy", value: "Public" }]}
      actions={ACTIONS.map(a => ({ ...a, onClick: () => { if (a.id === "edit") { setDraft(saved); setEditing(true); } onAction?.(a.id); } }))}
      editing={editing}
      edit={{ title: "Edit engagement", form: <EngagementEditForm data={draft} onChange={setDraft} />, onClose: () => setEditing(false), onUpdate: () => { setSaved(draft); setEditing(false); } }}
      tabs={engagementTabs(engagement)} activeTab={tab} onTabChange={setTab}
    >
      {tab === "overview"  && <OverviewTab roleCount={engagement.roleCount} />}
      {tab === "roles"     && <RolesTab />}
      {tab === "kpis"      && <KpisTab />}
      {tab === "feedback"  && <PlaceholderTab name="Feedback" />}
      {tab === "economics" && <PlaceholderTab name="Economics" />}
      {tab === "history"   && <PlaceholderTab name="History" />}
    </ScreenPanel>
  );
}
