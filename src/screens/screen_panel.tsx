// ScreenPanel — a whole screen (Engagement, Role) in a 900px side panel.
//
//   Header   type icon + title (heading 4, like the other side panels) with the type label under it, then the subtitle (state pill, ID, State, Privacy ...).
//            At the right: Edit as an icon button, a menu button that opens the other actions as a dropdown, a vertical divider and the close icon. No breadcrumbs.
//   Tabs     the screen's tabs (Navigation)
//   Content  the active tab on white, lined up with the header; its tiles are flat and without padding: screens with two columns show them stacked, the left column on top (StackedLayout)

import React, { useState } from "react";
import { createPortal } from "react-dom";

import { SidePanel } from "../components/side_panel/side_panel";
import { Navigation } from "../components/navigation/navigation";
import { RoleSubtitle } from "../components/role_subtitle/role_subtitle";
import type { RoleLabelValue } from "../components/role_subtitle/role_subtitle";
import { Button } from "../components/button/button";
import { Icon } from "../components/icon/icon";
import type { IconName } from "../components/icon/icon";
import { Divider } from "../components/divider/divider";
import { DropdownActions } from "../components/dropdown/dropdown";
import type { WFState } from "../components/pill/pill";
import { Actions } from "../components/actions/actions";
import { StackedLayout } from "./stacked_layout";

export const SCREEN_PANEL_WIDTH = 900;

export type ScreenPanelAction = { id: string; label: string; icon: IconName; onClick?: () => void };

export type ScreenPanelProps = {
  open: boolean;
  onClose: () => void;
  /** Icon before the title ("engagement" / "role") and the type label under it */
  icon: IconName;
  typeLabel: string;
  title: string;
  wfState?: WFState;
  activityTag?: string;
  subtitleItems?: RoleLabelValue[];
  /** Every action of the screen: they open from the menu button, left of the close icon */
  actions?: ScreenPanelAction[];
  tabs: { id: string; label: string; badge?: number }[];
  activeTab: string;
  onTabChange: (id: string) => void;
  children: React.ReactNode;
  /**
   * The edit variant: with `editing` the panel shows the form instead of the header and tabs: its title and close icon, the form, and a footer with Close | Update.
   * The Edit icon button of the header (the action with id "edit") turns it on through its onClick.
   */
  editing?: boolean;
  edit?: { title: string; form: React.ReactNode; onClose: () => void; onUpdate: () => void };
};

const h4: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 20, fontWeight: 600, color: "var(--palette-blue-0)", lineHeight: "125%" };
const typeCss: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 400, color: "var(--palette-blue-2)", lineHeight: "150%" };

export function ScreenPanel({ open, onClose, icon, typeLabel, title, wfState, activityTag, subtitleItems, actions = [], tabs, activeTab, onTabChange, children, editing, edit }: ScreenPanelProps) {
  const [menu, setMenu] = useState<{ top: number; right: number } | null>(null);
  const openMenu = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (menu) { setMenu(null); return; }
    const r = e.currentTarget.getBoundingClientRect();
    setMenu({ top: r.bottom + 4, right: window.innerWidth - r.right });
  };
  const editAction = actions.find(a => a.id === "edit");
  const menuActions = actions.filter(a => a.id !== "edit");
  const close = () => { setMenu(null); onClose(); };

  if (editing && edit) {
    return (
      <SidePanel open={open} onClose={close} width={SCREEN_PANEL_WIDTH}>
        <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
          <div style={{ padding: "24px 24px 8px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={h4}>{edit.title}</span>
            <Button kind="iconTertiary" size="regular" title="Close" aria-label="Close" onClick={edit.onClose}>
              <Icon name="cross" size={16} />
            </Button>
          </div>
          <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "8px 24px 24px" }}>{edit.form}</div>
          <Actions
            variant="sticky-panel"
            leftActions={[{ label: "Close", variant: "secondary", onClick: edit.onClose }]}
            rightActions={[{ label: "Update", variant: "primary", onClick: edit.onUpdate }]}
          />
        </div>
      </SidePanel>
    );
  }

  return (
    <SidePanel open={open} onClose={close} width={SCREEN_PANEL_WIDTH}>
      <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>

        {/* Header */}
        <div style={{ padding: "24px 24px 0", flexShrink: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Icon name={icon} size={20} style={{ color: "var(--palette-blue-2)", flexShrink: 0 }} />
                <span style={{ ...h4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</span>
              </div>
              <span style={{ ...typeCss, paddingLeft: 28 }}>{typeLabel}</span>
            </div>
            <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
              {/* Edit stays out of the menu, as an icon button */}
              {editAction && (
                <Button kind="iconTertiary" size="regular" title={editAction.label} aria-label={editAction.label} onClick={editAction.onClick}>
                  <Icon name={editAction.icon} size={16} />
                </Button>
              )}
              {menuActions.length > 0 && (
                <Button kind="iconTertiary" size="regular" title="Actions" aria-label="Actions" onClick={openMenu}>
                  <Icon name="menu-vertical" size={16} />
                </Button>
              )}
              <Divider orientation="vertical" style={{ alignSelf: "center", height: 24 }} />
              <Button kind="iconTertiary" size="regular" title="Close" aria-label="Close" onClick={close}>
                <Icon name="cross" size={16} />
              </Button>
            </div>
          </div>
          <RoleSubtitle wfState={wfState} activityTag={activityTag} items={subtitleItems} />
        </div>

        {/* Tabs */}
        <div style={{ padding: "0 24px 8px", flexShrink: 0 }}>
          <Navigation orientation="horizontal" tabs={tabs} activeId={activeTab} onChange={onTabChange} />
        </div>

        {/* Active tab: on the page background, so its white tiles stand out; two columns are stacked */}
        <div style={{ flex: 1, minHeight: 0, overflowY: "auto", background: "var(--palette-white-0)", padding: "16px 24px 32px" }}>
          <StackedLayout>{children}</StackedLayout>
        </div>
      </div>

      {menu && createPortal(
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 9500 }} onClick={() => setMenu(null)} />
          <div role="menu" aria-label="Actions" style={{ position: "fixed", zIndex: 9501, top: menu.top, right: menu.right, width: 240 }}>
            <DropdownActions
              items={menuActions.map(({ id, label, icon }) => ({ id, label, icon }))}
              onSelect={id => { setMenu(null); menuActions.find(a => a.id === id)?.onClick?.(); }}
            />
          </div>
        </>,
        document.body,
      )}
    </SidePanel>
  );
}
