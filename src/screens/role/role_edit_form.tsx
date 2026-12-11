// The edit variant of the Role side panel ("Edit role"): the sections of the Role form (role_form.tsx), the same content as the Create / Edit role page.
// Footer: Close | Update (in ScreenPanel).

import { FormSections } from "../edit_form_parts";
import { roleFormSections, ROLE_FORM_DEFAULT } from "./role_form";
import type { RoleFormData } from "./role_form";

export type RoleEditData = RoleFormData;
export const ROLE_EDIT_DEFAULT = ROLE_FORM_DEFAULT;

export function RoleEditForm({ data, onChange }: { data: RoleEditData; onChange: (d: RoleEditData) => void }) {
  return <FormSections sections={roleFormSections(data, onChange)} />;
}
