// The content of the Role form (Figma "Role form", 2526:572330): the sections of the Create role / Edit role page (RoleFormScreen)
// and of the Edit role side panel (RoleEditForm). One source: both show the same fields, state and behaviour.
//
// Sections: Role type · Basic information · Skills frameworks · Matching attributes · Availability requirements · Attributes ·
//           Attachments · Privacy · Chat · Interest questions

import { useState } from "react";
import type { ReactNode } from "react";

import { Alert } from "../../components/alert/alert";
import { Button } from "../../components/button/button";
import { Icon } from "../../components/icon/icon";
import { Input, InputTextarea } from "../../components/input/input";
import { EmptyState } from "../../components/empty_state/empty_state";
import { PillRemovable, PillSimple } from "../../components/pill/pill";
import { SliderPercentage } from "../../components/slider/slider";
import { Switch } from "../../components/switch/switch";
import { Toggle } from "../../components/toggle/toggle";
import { Tile } from "../../components/tile/tile";
import { Divider } from "../../components/divider/divider";
import { DropdownSelection } from "../../components/dropdown/dropdown";
import { FormSelect, FieldWithHint } from "../edit_form_parts";

// ── Data ──────────────────────────────────────────────────────────────────────

export type TimeRule = { start: string; end: string; maxHours: string; timeRequired: string; unit: string; period: string; requiredPct: string };

export type RoleAttributes = {
  talentPool: string; grade: string; clients: string; industry: string; priority: string;
  businessUnit: string; serviceLine: string; capability: string; talentModel: string; clientSector: string;
};

export type RoleFormData = {
  template: string;
  title: string; vacancies: string; engagement: string; description: string; expiry: string; replyBy: string; assignee: string; bookingCategory: string;
  essential: string[]; supporting: string[]; hardFilter: string[];
  availability: number; timeRules: boolean; rules: TimeRule[];
  attributes: RoleAttributes;
  attachments: string[];
  privacy: string; chat: string; interestQuestions: boolean; question: string;
};

const EMPTY_RULE: TimeRule = { start: "", end: "", maxHours: "", timeRequired: "1", unit: "hours", period: "within period", requiredPct: "" };

/** A new role: only the template is picked */
export const ROLE_FORM_NEW: RoleFormData = {
  template: "Consulting",
  title: "", vacancies: "", engagement: "", description: "", expiry: "28 Mar 2027", replyBy: "28 Mar 2027", assignee: "", bookingCategory: "",
  essential: [], supporting: [], hardFilter: [],
  availability: 70, timeRules: false, rules: [EMPTY_RULE],
  attributes: { talentPool: "Admin’s pool", grade: "", clients: "", industry: "", priority: "", businessUnit: "", serviceLine: "", capability: "", talentModel: "", clientSector: "" },
  attachments: [],
  privacy: "public", chat: "one-to-one", interestQuestions: false, question: "",
};

/** The role the side panel edits */
export const ROLE_FORM_DEFAULT: RoleFormData = {
  ...ROLE_FORM_NEW,
  title: "Matches - Ordering", vacancies: "1", description: "test",
  essential: ["Project management", "Stakeholder management"], supporting: ["Agile"],
};

const TEMPLATES = ["Consulting", "Audit", "Tax", "Advisory"];
const ENGAGEMENTS = ["ST engagement test", "Regression Blueprints", "Wyoming", "A. Eng #1 [Staging]"];
const ASSIGNEES = ["Spencer Harmon", "Alexandra Danish", "Charlie Parker", "Mary Lee"];
const CATEGORIES = ["Confirmed External Customer Project", "Holiday", "Internal training"];
const SKILLS = ["Project management", "Stakeholder management", "Agile", "Data analysis", "Risk assessment", "Financial modelling", "Python", "Negotiation"];
const OPTIONS: Record<keyof RoleAttributes, string[]> = {
  talentPool: ["Admin’s pool", "Global pool", "Graduate pool"],
  grade: ["Associate", "Senior", "Lead", "Director"],
  clients: ["Audi", "Barclays", "Unilever"],
  industry: ["Automobile", "Banking", "Consumer"],
  priority: ["Low", "Medium", "High"],
  businessUnit: ["Accounting", "Advisory", "Tax"],
  serviceLine: ["Assurance", "Consulting", "Deals"],
  capability: ["Data & analytics", "Risk", "Strategy"],
  talentModel: ["Permanent", "Contractor", "Secondee"],
  clientSector: ["Financial services", "Energy", "Public sector"],
};

const labelCss: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 400, color: "var(--palette-blue-0)", lineHeight: "125%" };
const bodyCss: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 400, color: "var(--palette-blue-0)", lineHeight: "150%" };

// ── Pieces ────────────────────────────────────────────────────────────────────

/** A small "Add" button that lists the options under it */
function AddMenu({ label = "Add", options, onAdd }: { label?: string; options: string[]; onAdd: (o: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <Button kind="secondary" size="small" onClick={() => setOpen(o => !o)}>{label}</Button>
      {open && (
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 20 }} onClick={() => setOpen(false)} />
          <div style={{ position: "absolute", top: "100%", right: 0, zIndex: 21, marginTop: 4, width: 260 }}>
            {options.length === 0
              ? <div style={{ ...bodyCss, padding: 16, background: "white", borderRadius: 8, boxShadow: "var(--shadow-card-hover)" }}>Nothing left to add</div>
              : <DropdownSelection items={options.map(o => ({ id: o, label: o }))} selectedId="" onSelect={id => { onAdd(id); setOpen(false); }} />}
          </div>
        </>
      )}
    </div>
  );
}

/** Essential / Supporting / Hard filter: a label, Add, and the skills as removable pills */
function SkillGroup({ label, skills, pool, onChange }: { label: string; skills: string[]; pool: string[]; onChange: (s: string[]) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 24 }}>
        <span style={labelCss}>{label}</span>
        <AddMenu options={pool.filter(s => !skills.includes(s))} onAdd={s => onChange([...skills, s])} />
      </div>
      {skills.length === 0
        ? <EmptyState size="small-horizontal" title="No items to show" />
        : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {skills.map(s => <PillRemovable key={s} label={s} onRemove={() => onChange(skills.filter(x => x !== s))} />)}
          </div>
        )}
    </div>
  );
}

function MatchingAttributes({ data, set }: { data: RoleFormData; set: (p: Partial<RoleFormData>) => void }) {
  const used = [...data.essential, ...data.supporting, ...data.hardFilter];
  const pool = SKILLS.filter(s => !used.includes(s)); // skills not placed in any group yet
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ ...labelCss, display: "flex", alignItems: "center", gap: 4 }}>Skills <Icon name="mandatory" size={16} style={{ color: "var(--palette-red-0)" }} /></div>
      <Tile tileStyle="object-dark" padding="content" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <SkillGroup label="Essential" skills={data.essential} pool={pool} onChange={essential => set({ essential })} />
        <Divider orientation="horizontal" style={{ margin: "0 -16px", width: "calc(100% + 32px)" }} />
        <SkillGroup label="Supporting" skills={data.supporting} pool={pool} onChange={supporting => set({ supporting })} />
        <Divider orientation="horizontal" style={{ margin: "0 -16px", width: "calc(100% + 32px)" }} />
        <SkillGroup label="Hard filter" skills={data.hardFilter} pool={pool} onChange={hardFilter => set({ hardFilter })} />
      </Tile>
    </div>
  );
}

/** "Time rules": a carousel of rules (Rule 1 of 3, previous / next, add / remove) */
function TimeRules({ rules, onChange }: { rules: TimeRule[]; onChange: (r: TimeRule[]) => void }) {
  const [i, setI] = useState(0);
  const idx = Math.min(i, rules.length - 1);
  const rule = rules[idx];
  const patch = (p: Partial<TimeRule>) => onChange(rules.map((r, k) => (k === idx ? { ...r, ...p } : r)));
  return (
    <Tile tileStyle="object-dark" padding="content" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Button kind="iconTertiary" size="small" title="Previous rule" aria-label="Previous rule" disabled={idx === 0} onClick={() => setI(idx - 1)}><Icon name="chevron-left" size={16} /></Button>
        <span style={{ ...bodyCss, fontWeight: 700 }}>Rule {idx + 1} of {rules.length}</span>
        <Button kind="iconTertiary" size="small" title="Next rule" aria-label="Next rule" disabled={idx === rules.length - 1} onClick={() => setI(idx + 1)}><Icon name="chevron-right" size={16} /></Button>
        <div style={{ flex: 1 }} />
        <Button kind="iconTertiary" size="small" title="Add rule" aria-label="Add rule" onClick={() => { onChange([...rules, EMPTY_RULE]); setI(rules.length); }}><Icon name="add" size={16} /></Button>
        <Button kind="iconTertiary" size="small" title="Remove rule" aria-label="Remove rule" disabled={rules.length === 1} onClick={() => { onChange(rules.filter((_, k) => k !== idx)); setI(Math.max(0, idx - 1)); }}><Icon name="remove" size={16} /></Button>
      </div>
      <Divider orientation="horizontal" style={{ margin: "0 -16px", width: "calc(100% + 32px)" }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Input label="Start date" rightIcon="calendar" value={rule.start} onChange={e => patch({ start: e.target.value })} />
        <Input label="End date" rightIcon="calendar" value={rule.end} onChange={e => patch({ end: e.target.value })} />
        <Input label="Max hours" type="number" value={rule.maxHours} onChange={e => patch({ maxHours: e.target.value })} />
        <Input label="Required %" type="number" value={rule.requiredPct} onChange={e => patch({ requiredPct: e.target.value })} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
        <Input label="Time required" type="number" value={rule.timeRequired} onChange={e => patch({ timeRequired: e.target.value })} />
        <FormSelect label="Days" value={rule.unit} options={["hours", "days"]} onChange={unit => patch({ unit })} />
        <FormSelect label="Days" value={rule.period} options={["within period", "per day", "per week"]} onChange={period => patch({ period })} />
      </div>
    </Tile>
  );
}

function Availability({ data, set }: { data: RoleFormData; set: (p: Partial<RoleFormData>) => void }) {
  return (
    <>
      <SliderPercentage label="Find people who match the daily availability requirement by (at least):" value={data.availability} onChange={availability => set({ availability })} />
      <Switch layout="horizontal-left" label="Time rules" checked={data.timeRules} onChange={timeRules => set({ timeRules })} />
      {data.timeRules && <TimeRules rules={data.rules} onChange={rules => set({ rules })} />}
    </>
  );
}

function Attributes({ data, set }: { data: RoleFormData; set: (p: Partial<RoleFormData>) => void }) {
  const FIELDS: [keyof RoleAttributes, string][] = [
    ["talentPool", "Talent pool"], ["grade", "Grade"], ["clients", "Clients"], ["industry", "Industry knowledge"], ["priority", "Priority"],
    ["businessUnit", "Business Unit"], ["serviceLine", "Service Line Group"], ["capability", "Capability"], ["talentModel", "Talent Model"], ["clientSector", "Client Sector"],
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      {FIELDS.map(([key, label]) => (
        <FormSelect key={key} label={label} value={data.attributes[key]} options={OPTIONS[key]} onChange={v => set({ attributes: { ...data.attributes, [key]: v } })} />
      ))}
    </div>
  );
}

// ── Sections ──────────────────────────────────────────────────────────────────

export type RoleFormSection = { id: string; title: string; badge?: number; actions?: ReactNode; body: ReactNode };

/** The sections of the Role form, in order. `onChange` receives the whole updated data. */
export function roleFormSections(data: RoleFormData, onChange: (d: RoleFormData) => void): RoleFormSection[] {
  const set = (patch: Partial<RoleFormData>) => onChange({ ...data, ...patch });
  return [
    {
      id: "role-type", title: "Role type",
      body: (
        <FieldWithHint>
          <FormSelect label="Template" mandatory value={data.template} options={TEMPLATES} onChange={template => set({ template })} />
        </FieldWithHint>
      ),
    },
    {
      id: "basic-information", title: "Basic information",
      body: (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 130px", gap: 16 }}>
            <Input label="Title" mandatory value={data.title} onChange={e => set({ title: e.target.value })} />
            <Input label="Vacancies" mandatory type="number" value={data.vacancies} onChange={e => set({ vacancies: e.target.value })} />
          </div>
          <Alert
            type="ai" layout="inline"
            message="We are able to generate a description and add a number of skills based on the name you provided."
            actions={[
              { label: "Generate description and skills", onClick: () => set({ description: `${data.title || "This role"}: responsibilities, deliverables and the skills the role needs.` }) },
              { label: "Label", onClick: () => {} },
            ]}
          />
          <FormSelect label="Engagement" value={data.engagement} options={ENGAGEMENTS} onChange={engagement => set({ engagement })} />
          <InputTextarea label="Description" mandatory rows={3} value={data.description} onChange={e => set({ description: e.target.value })} />
          <FieldWithHint>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <Input label="Expiry date" mandatory rightIcon="calendar" value={data.expiry} onChange={e => set({ expiry: e.target.value })} />
              <Input label="Reply by Date *" readOnly rightIcon="calendar" value={data.replyBy} />
            </div>
          </FieldWithHint>
          <FieldWithHint hint="An assignee will be able to do all the same things you can do - such as make changes and add co-owners.">
            <FormSelect label="Assignee" value={data.assignee} options={ASSIGNEES} onChange={assignee => set({ assignee })} />
          </FieldWithHint>
          <FieldWithHint hint="Bookings will be created using this booking category.">
            <FormSelect label="Booking category" value={data.bookingCategory} options={CATEGORIES} onChange={bookingCategory => set({ bookingCategory })} />
          </FieldWithHint>
        </>
      ),
    },
    {
      id: "skills-frameworks", title: "Skills frameworks",
      actions: <Button kind="link" size="small">Edit</Button>,
      body: <EmptyState size="small-horizontal" title="No Skills Framework added" />,
    },
    { id: "matching-attributes", title: "Matching attributes", body: <MatchingAttributes data={data} set={set} /> },
    { id: "availability", title: "Availability requirements", body: <Availability data={data} set={set} /> },
    { id: "attributes", title: "Attributes", body: <Attributes data={data} set={set} /> },
    {
      id: "attachments", title: "Attachments", badge: data.attachments.length,
      actions: (
        <>
          <PillSimple size="small" label={String(data.attachments.length)} />
          <Button kind="secondary" size="small" onClick={() => set({ attachments: [...data.attachments, `Document ${data.attachments.length + 1}.pdf`] })}>Add</Button>
        </>
      ),
      body: data.attachments.length === 0
        ? <EmptyState size="small-horizontal" title="No attachments added yet" />
        : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {data.attachments.map(a => <PillRemovable key={a} label={a} onRemove={() => set({ attachments: data.attachments.filter(x => x !== a) })} />)}
          </div>
        ),
    },
    {
      id: "privacy", title: "Privacy",
      body: (
        <FieldWithHint hint="If private only people you invite will be able to see this activity. You can invite individual people or broadcast to an audience.">
          <Toggle options={[{ value: "public", label: "Public" }, { value: "private", label: "Private" }]} value={data.privacy} onChange={privacy => set({ privacy })} />
        </FieldWithHint>
      ),
    },
    {
      id: "chat", title: "Chat",
      body: (
        <Toggle options={[{ value: "one-to-one", label: "1-2-1 private chats only" }, { value: "group", label: "Group conversation" }]} value={data.chat} onChange={chat => set({ chat })} />
      ),
    },
    {
      id: "interest-questions", title: "Interest questions",
      actions: <Switch layout="horizontal-left" showLabel={false} label="Interest questions" checked={data.interestQuestions} onChange={interestQuestions => set({ interestQuestions })} />,
      body: data.interestQuestions
        ? <InputTextarea label="Question" rows={2} value={data.question} onChange={e => set({ question: e.target.value })} message="People who show interest in the role will be asked this question." />
        : null,
    },
  ];
}
