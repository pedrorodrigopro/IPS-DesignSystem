// RelabelCustomFieldsSidePanel — "Relabel custom fields"
// Opened by the pencil next to a custom field's title (CV Exporter, Edit fields > Custom fields).
// Width: 400px.
//
// Structure:
//   Header: "Relabel custom fields" (Header size content, subtitle = the field, e.g. "Languages") + close icon button
//   One block per value of the field: the value in bold, an Input "Display as" (IPS Input) holding the label shown in the CV.
//   While a label differs from the value, the Input shows a restore icon in its label row; it puts the value back.
//   Sticky footer (Actions sticky-panel): Cancel | Apply. Nothing changes until Apply; Cancel (and close, backdrop, ESC) discards.

import React, { useEffect, useState } from "react";
import { SidePanel } from "./side_panel";
import css from "./side_panel.module.scss";
import { Header }  from "../header/header";
import { Icon }    from "../icon/icon";
import { Button }  from "../button/button";
import { Divider } from "../divider/divider";
import { Input }   from "../input/input";
import { Actions } from "../actions/actions";

export type RelabelItem = { id: string; label: string };

export type RelabelCustomFieldsSidePanelProps = {
  open:    boolean;
  onClose: () => void;
  /** The field whose values are relabelled (second line of the header) */
  fieldLabel: string;
  /** The values of the field, in order. `label` is the original name. */
  items: RelabelItem[];
  /** Labels applied so far: item id -> "Display as" (items without an entry show their original name) */
  labels?: Record<string, string>;
  /** Apply was clicked: the labels that differ from the original names (item id -> label) */
  onApply: (labels: Record<string, string>) => void;
};

export function RelabelCustomFieldsSidePanel({ open, onClose, fieldLabel, items, labels = {}, onApply }: RelabelCustomFieldsSidePanelProps) {
  const [draft, setDraft] = useState<Record<string, string>>({});

  // Opening shows what is applied
  useEffect(() => {
    if (open) setDraft(Object.fromEntries(items.map(i => [i.id, labels[i.id] ?? i.label])));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const apply = () => {
    onApply(Object.fromEntries(items.filter(i => (draft[i.id] ?? i.label) !== i.label).map(i => [i.id, draft[i.id]])));
    onClose();
  };

  return (
    <SidePanel open={open} onClose={onClose} width={400}>
      <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
        <div className={css.content} style={{ padding: "24px 24px 0", display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
            <Header size="content" title="Relabel custom fields" subtitle={fieldLabel} />
            <Button kind="iconTertiary" size="regular" title="Close" onClick={onClose}>
              <Icon name="cross" size={16} />
            </Button>
          </div>

          {items.map((item, i) => {
            const value = draft[item.id] ?? item.label;
            return (
              <React.Fragment key={item.id}>
                {i > 0 && <Divider orientation="horizontal" />}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <span style={{ fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 700, color: "var(--palette-blue-0)", lineHeight: "115%" }}>{item.label}</span>
                  <Input
                    label="Display as"
                    value={value}
                    onChange={e => setDraft(d => ({ ...d, [item.id]: e.target.value }))}
                    onRestore={value !== item.label ? () => setDraft(d => ({ ...d, [item.id]: item.label })) : undefined}
                  />
                </div>
              </React.Fragment>
            );
          })}
          <div style={{ height: 16 }} />
        </div>

        <Actions
          variant="sticky-panel"
          leftActions={[{ label: "Cancel", variant: "secondary", onClick: onClose }]}
          rightActions={[{ label: "Apply", variant: "primary", onClick: apply }]}
        />
      </div>
    </SidePanel>
  );
}
