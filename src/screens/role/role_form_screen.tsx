// Create role / Edit role page — Figma "Role form" (2526:572330). The content (sections, fields, behaviour) is role_form.tsx, shared with the Edit role side panel.
//
// Layout (Page variant="fluid", edge to edge, 24px top inset):
//   Header      "Create role" / "Edit role" (Header page)
//   Content row LEFT Tile (344px): vertical Navigation, one tab per section (the active one follows the scroll; a click scrolls to the section)
//               RIGHT: one Tile highlight per section, each an Accordion (heading 5), open to start with; this column scrolls
//   Footer      Actions sticky-screen:  Create  Cancel | Create draft, Create and Add new ▾ (menu), Create and Done
//                                       Edit    Cancel | Update

import { useEffect, useRef, useState } from "react";

import { Navbar } from "../../components/navbar/navbar";
import { Page } from "../../components/layout/layout";
import { Header } from "../../components/header/header";
import { Navigation } from "../../components/navigation/navigation";
import { Tile } from "../../components/tile/tile";
import { Accordion } from "../../components/accordion/accordion";
import { Actions } from "../../components/actions/actions";
import { Button } from "../../components/button/button";
import { SplitButton } from "../cv_exporter/cv_exporter";
import { roleFormSections, ROLE_FORM_NEW, ROLE_FORM_DEFAULT } from "./role_form";
import type { RoleFormData } from "./role_form";

export type RoleFormVariant = "create" | "edit";
export type RoleFormSubmit = "draft" | "add-new" | "done" | "update";

export type RoleFormScreenProps = {
  /** "create": Create role (empty form); "edit": Edit role (the role's data) */
  variant?: RoleFormVariant;
  /** Starting values (default: an empty role for create, the "Matches - Ordering" role for edit) */
  initial?: RoleFormData;
  onCancel?: () => void;
  onSubmit?: (kind: RoleFormSubmit, data: RoleFormData) => void;
};

const NAV_W = 344;

export function RoleFormScreen({ variant = "create", initial, onCancel, onSubmit }: RoleFormScreenProps) {
  const creating = variant === "create";
  const [data, setData] = useState<RoleFormData>(initial ?? (creating ? ROLE_FORM_NEW : ROLE_FORM_DEFAULT));
  const sections = roleFormSections(data, setData);
  const [active, setActive] = useState(sections[0].id);
  const scroller = useRef<HTMLDivElement>(null);
  // The click that scrolls to a section must not be undone by the scroll listener on its way there
  const jumping = useRef(false);

  const onScroll = () => {
    if (jumping.current) return;
    const box = scroller.current;
    if (!box) return;
    const top = box.getBoundingClientRect().top;
    let current = sections[0].id;
    for (const s of sections) {
      const el = document.getElementById(`role-form-${s.id}`);
      if (el && el.getBoundingClientRect().top - top <= 48) current = s.id;
    }
    // Scrolled to the very end: the last section is the one in view even if it is too short to reach the top
    if (box.scrollTop + box.clientHeight >= box.scrollHeight - 2) current = sections[sections.length - 1].id;
    setActive(current);
  };

  useEffect(() => { onScroll(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const jump = (id: string) => {
    const box = scroller.current;
    const el = document.getElementById(`role-form-${id}`);
    if (!box || !el) return;
    setActive(id);
    jumping.current = true;
    box.scrollTo({ top: box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top, behavior: "smooth" });
    window.setTimeout(() => { jumping.current = false; }, 600);
  };

  const submit = (kind: RoleFormSubmit) => onSubmit?.(kind, data);

  return (
    <div style={{ display: "flex", height: "var(--ips-vh, 100vh)", overflow: "hidden" }}>
      <Page navbar={<Navbar activeId="create" />} variant="fluid">
        <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
          <div style={{ padding: "0 24px 16px" }}>
            <Header size="page" title={creating ? "Create role" : "Edit role"} />
          </div>

          <div style={{ display: "flex", gap: 16, padding: "0 24px", flex: 1, minHeight: 0, alignItems: "flex-start" }}>
            <Tile tileStyle="highlight" padding="screen" style={{ width: NAV_W, flexShrink: 0 }}>
              <Navigation
                orientation="vertical"
                fillWidth
                tabs={sections.map(s => ({ id: s.id, label: s.title, ...(s.badge !== undefined ? { badge: s.badge } : {}) }))}
                activeId={active}
                onChange={jump}
              />
            </Tile>

            <div
              ref={scroller}
              onScroll={onScroll}
              style={{ flex: 1, minWidth: 0, height: "100%", overflowY: "auto", display: "flex", flexDirection: "column", gap: 16, paddingBottom: 24 }}
            >
              {sections.map(s => (
                <div key={s.id} id={`role-form-${s.id}`} style={{ flexShrink: 0 }}>
                  <Tile tileStyle="highlight" padding="screen">
                    <Accordion title={s.title} size="heading5" defaultExpanded actions={s.actions}>
                      {s.body ? <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 8 }}>{s.body}</div> : null}
                    </Accordion>
                  </Tile>
                </div>
              ))}
            </div>
          </div>

          <Actions
            variant="sticky-screen"
            insetX={24}
            leftActions={[{ label: "Cancel", variant: "secondary", onClick: onCancel }]}
            rightActions={creating ? [{ label: "Create draft", variant: "secondary", onClick: () => submit("draft") }] : []}
            rightContent={creating ? (
              <>
                <SplitButton label="Create and Add new" variant="secondary" onClick={() => submit("add-new")}
                  items={[{ id: "add-similar", label: "Create and Add similar" }]} onSelect={() => submit("add-new")} />
                <Button kind="primary" size="regular" onClick={() => submit("done")}>Create and Done</Button>
              </>
            ) : (
              <Button kind="primary" size="regular" onClick={() => submit("update")}>Update</Button>
            )}
          />
        </div>
      </Page>
    </div>
  );
}
