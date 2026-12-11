// Pieces of the edit variants of the screen side panels (Edit role, Edit engagement): collapsible sections, a select that opens a dropdown, a field with a hint beside it.

import { Fragment, useState } from "react";
import type { ReactNode } from "react";

import { Accordion } from "../components/accordion/accordion";
import { Divider } from "../components/divider/divider";
import { InputSelect } from "../components/input/input";
import { DropdownSelection } from "../components/dropdown/dropdown";

/** The sections of a form: heading 5 accordions (open to start with) with a horizontal divider between them */
export function FormSections({ sections }: { sections: { id?: string; title: string; actions?: ReactNode; body: ReactNode }[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {sections.map((s, i) => (
        <Fragment key={s.id ?? s.title}>
          {i > 0 && <Divider orientation="horizontal" />}
          <div id={s.id} style={{ scrollMarginTop: 8 }}>
          <Accordion title={s.title} size="heading5" defaultExpanded actions={s.actions}>
            {s.body ? <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 4 }}>{s.body}</div> : null}
          </Accordion>
          </div>
        </Fragment>
      ))}
    </div>
  );
}

/** An IPS select field that opens its options under it */
export function FormSelect({ label, mandatory, value, options, onChange }: {
  label: string; mandatory?: boolean; value: string; options: string[]; onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <InputSelect label={label} mandatory={mandatory} value={value} onClick={() => setOpen(o => !o)} />
      {open && (
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 20 }} onClick={() => setOpen(false)} />
          <div style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 21, marginTop: 4 }}>
            <DropdownSelection items={options.map(o => ({ id: o, label: o }))} selectedId={value} onSelect={id => { onChange(id); setOpen(false); }} />
          </div>
        </>
      )}
    </div>
  );
}

const hintCss: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 400, color: "var(--palette-blue-2)", lineHeight: "150%" };

/** A field in the left half and, optionally, a hint beside it */
export function FieldWithHint({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, alignItems: "start" }}>
      <div>{children}</div>
      {hint && <div style={{ ...hintCss, paddingTop: 22 }}>{hint}</div>}
    </div>
  );
}
