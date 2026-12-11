// The edit variant of the Engagement side panel ("Edit engagement"): Basic information and Attributes. Footer: Close | Update.

import { Input, InputTextarea } from "../../components/input/input";
import { FormSections, FormSelect, FieldWithHint } from "../edit_form_parts";

export type EngagementEditData = {
  title: string; description: string; expiry: string; assignee: string; privacy: string;
  team: string; grade: string; clients: string; industry: string; salesStage: string; engagementType: string; businessUnit: string; tier: string;
};

export const engagementEditDefault = (title: string): EngagementEditData => ({
  title, description: "test engagement 1", expiry: "24 Jan 2027", assignee: "", privacy: "Public",
  team: "QA", grade: "Lead", clients: "Audi", industry: "Automobile, Consumer", salesStage: "Sold: Yes", engagementType: "Chargeable: Yes", businessUnit: "Accounting", tier: "1A",
});

const ASSIGNEES = ["Spencer Harmon", "Alexandra Danish", "Charlie Parker", "Mary Lee"];
const PRIVACY = ["Public", "Private"];

export function EngagementEditForm({ data, onChange }: { data: EngagementEditData; onChange: (d: EngagementEditData) => void }) {
  const set = (patch: Partial<EngagementEditData>) => onChange({ ...data, ...patch });
  const field = (label: string, key: keyof EngagementEditData) => <Input key={key} label={label} value={data[key]} onChange={e => set({ [key]: e.target.value })} />;
  return (
    <FormSections sections={[
      {
        title: "Basic information",
        body: (
          <>
            <Input label="Title" mandatory value={data.title} onChange={e => set({ title: e.target.value })} />
            <InputTextarea label="Description" mandatory rows={3} value={data.description} onChange={e => set({ description: e.target.value })} />
            <FieldWithHint>
              <Input label="Expiry date" mandatory rightIcon="calendar" value={data.expiry} onChange={e => set({ expiry: e.target.value })} />
            </FieldWithHint>
            <FieldWithHint hint="An assignee will be able to do all the same things you can do - such as make changes and add co-owners.">
              <FormSelect label="Assignee" value={data.assignee} options={ASSIGNEES} onChange={assignee => set({ assignee })} />
            </FieldWithHint>
            <FieldWithHint hint="Public engagements can be seen by everyone; private ones only by their participants.">
              <FormSelect label="Privacy" value={data.privacy} options={PRIVACY} onChange={privacy => set({ privacy })} />
            </FieldWithHint>
          </>
        ),
      },
      {
        title: "Attributes",
        body: (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {field("Team", "team")}{field("Grade", "grade")}{field("Clients", "clients")}{field("Industry knowledge", "industry")}
            {field("Sales Stage", "salesStage")}{field("Engagement Type", "engagementType")}{field("Business Unit", "businessUnit")}{field("Engagement Tier", "tier")}
          </div>
        ),
      },
    ]} />
  );
}
