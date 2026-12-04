// RelabelCustomFieldsSidePanel stories — Relabel custom fields

import type { Meta, StoryFn } from "@storybook/react";
import { useState } from "react";
import { RelabelCustomFieldsSidePanel } from "./relabel_custom_fields_side_panel";
import { Navbar } from "../navbar/navbar";
import { Button } from "../button/button";

const meta: Meta = {
  title: "Side Panels/Relabel custom fields",
  parameters: {
    layout: "fullscreen",
    viewport: { defaultViewport: "screen1440" },
    docs: {
      description: {
        component:
          "Relabel custom fields side panel (CV Exporter, Edit fields > Custom fields, the pencil next to a field's title). Width: 400px. " +
          "Header (title + the field as subtitle) + close icon button; one block per value of the field with its name in bold and an IPS Input “Display as”. " +
          "A label that differs from the value shows a restore icon in the Input's label row. Sticky footer: Cancel | Apply; nothing changes until Apply.",
      },
    },
  },
};

export default meta;

const ITEMS = [{ id: "English", label: "English" }, { id: "Spanish", label: "Spanish" }, { id: "Polish", label: "Polish" }];

export const Default: StoryFn = () => {
  const [open, setOpen] = useState(true);
  const [labels, setLabels] = useState<Record<string, string>>({});
  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--palette-neutral-2)" }}>
      <Navbar activeId="profiles" />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
        <Button kind="primary" size="regular" onClick={() => setOpen(true)}>Relabel Languages</Button>
        <span style={{ fontFamily: "var(--font-family)", fontSize: 14, color: "var(--palette-blue-0)" }}>
          Applied: {Object.keys(labels).length ? Object.entries(labels).map(([k, v]) => `${k} → ${v}`).join(", ") : "none"}
        </span>
      </div>
      <RelabelCustomFieldsSidePanel open={open} onClose={() => setOpen(false)} fieldLabel="Languages" items={ITEMS} labels={labels} onApply={setLabels} />
    </div>
  );
};

/** One value already relabelled: its Input shows the restore icon. */
export const WithEditedLabel: StoryFn = () => {
  const [labels, setLabels] = useState<Record<string, string>>({ Polish: "Polix" });
  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--palette-neutral-2)" }}>
      <Navbar activeId="profiles" />
      <RelabelCustomFieldsSidePanel open onClose={() => {}} fieldLabel="Languages" items={ITEMS} labels={labels} onApply={setLabels} />
    </div>
  );
};
