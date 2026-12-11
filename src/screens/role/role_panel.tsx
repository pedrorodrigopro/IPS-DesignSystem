// RolePanel — the Role screen (Overview, Interested, Matches, Shortlist, Vacancies, History) in a 900px side panel. See ScreenPanel for the layout.
// The page header's icon buttons (Edit, Manage roles, Owner, Tag, Booking engine, Share) are the items of the menu button.

import { useEffect, useState } from "react";

import { ScreenPanel } from "../screen_panel";
import type { ScreenPanelAction } from "../screen_panel";
import { OverviewTab, MatchesTab, VacanciesTab, HistoryTab, ShortlistTab, InterestedTab, ROLE_TABS, VAC_NOT_BOOKED, VAC_PARTIAL, VAC_FULL } from "./role_screen";
import type { VacancyBooking } from "./role_screen";
import type { WFState } from "../../components/pill/pill";
import { RoleEditForm, ROLE_EDIT_DEFAULT } from "./role_edit_form";
import type { RoleEditData } from "./role_edit_form";

export type RolePanelProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  wfState?: WFState;
  id?: string;
  state?: string;
  privacy?: string;
  /** Hours booked / requested by the role (default 150 / 300) */
  booked?: number;
  requested?: number;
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

export function RolePanel({
  open, onClose, title = "Matches - Ordering", wfState = "booked", id = "420418", state = "Open", privacy = "Public", booked = 150, requested = 300, defaultTab = "overview", onAction,
}: RolePanelProps) {
  const [tab, setTab] = useState(defaultTab);
  // Edit variant: the Edit icon of the header opens the form; Update keeps what was typed (the title shows in the header), Close goes back
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState<RoleEditData>({ ...ROLE_EDIT_DEFAULT, title });
  const [draft, setDraft] = useState(saved);
  useEffect(() => { if (open) { setTab(defaultTab); setEditing(false); } }, [open, defaultTab]);

  // Vacancies booked block of the Matches / Shortlist sidebars follows the role's hours
  const vacancies: VacancyBooking[] = booked >= requested ? VAC_FULL : booked > 0 ? VAC_PARTIAL : VAC_NOT_BOOKED;

  return (
    <ScreenPanel
      open={open} onClose={onClose}
      icon="role" typeLabel="Role" title={saved.title} wfState={wfState}
      subtitleItems={[{ label: "ID", value: id }, { label: "State", value: state }, { label: "Privacy", value: privacy }]}
      actions={ACTIONS.map(a => ({ ...a, onClick: () => { if (a.id === "edit") { setDraft(saved); setEditing(true); } onAction?.(a.id); } }))}
      editing={editing}
      edit={{ title: "Edit role", form: <RoleEditForm data={draft} onChange={setDraft} />, onClose: () => setEditing(false), onUpdate: () => { setSaved(draft); setEditing(false); } }}
      tabs={ROLE_TABS} activeTab={tab} onTabChange={setTab}
    >
      {tab === "overview"   && <OverviewTab booked={booked} requested={requested} />}
      {tab === "interested" && <InterestedTab />}
      {tab === "matches"    && <MatchesTab vacancies={vacancies} />}
      {tab === "shortlist"  && <ShortlistTab vacancies={vacancies} />}
      {tab === "vacancies"  && <VacanciesTab />}
      {tab === "history"    && <HistoryTab />}
    </ScreenPanel>
  );
}
