// CV Exporter screen — export one or several CVs (used by the Screens/CVExporter stories and by Screens/MyProfile)
// Figma: Export CV revamp (eLJ4mtITbBhHCbONvKtGZU)
//   Single export:  653:36523   Multi export: 653:37833   Left module (ProPilot): 1440:36072
//
// Layout (Page variant="fluid" — edge to edge, 24px top inset):
//   Header row      Header (page) — CV name, or "3 CVs" + names — and File type / Template selectors (InputInline)
//   Content row     LEFT module (413px) | RIGHT CV preview card
//                   Left: "Translate to" tile (4 states) + a tile with Navigation tabs (ProPilot | Edit fields):
//                     Edit fields — the CV fields (Input / InputTextarea)
//                     ProPilot    — conversation + PPChatInput
//                   Right: Tile highlight — toolbar row only for multi (pager, Version selector), then the scrolling
//                          CV preview (photo, logo, label/value rows)
//   Footer          Actions sticky-panel, by variant:
//                   creating-version   Cancel | Save to new version, Export
//                   exporting-version  Close | Save (split ButtonGroup: chevron opens "Save to new CV Version" above it), Export
//                   multi-exporting    Cancel | checkbox "Single file" (all the CVs in one exported file), split button "Export (3)" (chevron opens "Export current")
//                      Its header has an "Avatar picture" switch (left of File type) that shows or hides the picture in the CV preview
//
// Variants: "creating-version" (one CV; no Version select: a "Fields source" select next to File type and Template picks what the new version starts from),
// "exporting-version" (one CV, the
// Version field picks the version to export), "multi-exporting" (several CVs: "3 CVs" title, pager, no Save). Default: one CV =
// exporting-version, several = multi-exporting.
// Creating a version: Save (creating-version) or "Save to new CV Version" (exporting-version) opens the "Create CV version" modal (name,
// description) at the end of the process and reports it through onCreateVersion.
//
// Both columns are taller than the visible area by 24px so the footer clips them, as in Figma.

import { Fragment, useEffect, useRef, useState } from "react";

import { Navbar }          from "../../components/navbar/navbar";
import { Page }            from "../../components/layout/layout";
import { Tile }            from "../../components/tile/tile";
import { Header }          from "../../components/header/header";
import { Navigation }      from "../../components/navigation/navigation";
import { Alert }           from "../../components/alert/alert";
import { Button }          from "../../components/button/button";
import { Switch }          from "../../components/switch/switch";
import { Checkbox }        from "../../components/checkbox/checkbox";
import { Accordion }        from "../../components/accordion/accordion";
import { RelabelCustomFieldsSidePanel } from "../../components/side_panel/relabel_custom_fields_side_panel";
import { ButtonGroup }     from "../../components/button_group/button_group";
import { Actions }         from "../../components/actions/actions";
import { Divider }         from "../../components/divider/divider";
import { Tooltip }         from "../../components/tooltip/tooltip";
import { Icon }            from "../../components/icon/icon";
import { Input, InputInline, InputMultiselect, InputSelect, InputTextarea } from "../../components/input/input";
import { LoadingIcon }    from "../../components/loading/loading";
import { DropdownActions, DropdownMultiSelection, DropdownSelection } from "../../components/dropdown/dropdown";
import type { DropdownItem } from "../../components/dropdown/dropdown";
import { PPBubble }        from "../../components/pp_bubble/pp_bubble";
import { PPChatInput }     from "../../components/pp_chat_input/pp_chat_input";
import { PPSuggestionCard } from "../../components/pp_suggestion_card/pp_suggestion_card";
import type { PPSuggestionCardState } from "../../components/pp_suggestion_card/pp_suggestion_card";
import { CreateVersionModal } from "../cv_versions/create_version_modal";
import type { NewVersionInfo } from "../cv_versions/create_version_modal";
import { PPPreviewBanner } from "../../components/pp_preview_banner/pp_preview_banner";
import { SkillProfile }    from "../../components/skill/skill";
import { applyChange, summarize } from "../cv_review/cv_review";
import type { ReviewChange } from "../cv_review/cv_review";
import { adaptCV, industryName, isIndustryMessage } from "./propilot_industry";
import type { IndustryFields } from "./propilot_industry";

import cvPhoto  from "./assets/cv-photo.jpg";
import PFLogo   from "./assets/profinda-logo.svg";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Data
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export type FieldKey =
  | "name" | "jobTitle" | "bio" | "email" | "phone" | "location" | "talentPool"
  | "businessLine" | "department" | "costCentre" | "team" | "languages" | "industry" | "skills" | "accreditations";

export type CV = Record<FieldKey, string>;

const FIELDS: { key: FieldKey; label: string; multiline?: boolean }[] = [
  { key: "name",           label: "Name" },
  { key: "jobTitle",       label: "Job title" },
  { key: "bio",            label: "Bio", multiline: true },
  { key: "email",          label: "Email" },
  { key: "phone",          label: "Phone" },
  { key: "location",       label: "Location" },
  { key: "talentPool",     label: "Talent Pool" },
  { key: "businessLine",   label: "Business Line" },
  { key: "department",     label: "Department" },
  { key: "costCentre",     label: "Cost Centre" },
  { key: "team",           label: "Team" },
  { key: "languages",      label: "Languages" },
  { key: "industry",       label: "Industry knowledge" },
  { key: "skills",         label: "Skills" },
  { key: "accreditations", label: "Accreditations" },
];

export const ZARA: CV = {
  name: "Zara Bond",
  jobTitle: "Accountant",
  bio: "Reliable accounting professional, known for seriousness, integrity, and quick learning. Highly skilled with a sharp eye for identifying and correcting errors. Eager to find a position where a strong work ethic and resourceful character are valued.",
  email: "zara.bond@pf.com",
  phone: "378 098 738",
  location: "London",
  talentPool: "Admin’s pool",
  businessLine: "Operations",
  department: "Management",
  costCentre: "C01122",
  team: "Accounting",
  languages: "Dutch, English, Finnish, French",
  industry: "Banking, Insurance",
  skills: "Payroll supervision, Invoicing and collections, Month-end reporting, Budgeting and forecasting, Expense reporting, Motivated professional, Communication skills, Data trend awareness",
  accreditations: "CPA, ACCA, CFA",
};

// Names are from the Figma ("Zara Bond, John Smith, Mary Lee, +5"); the rest of their data is placeholder.
export const JOHN: CV = {
  ...ZARA,
  name: "John Smith",
  jobTitle: "Senior Consultant",
  bio: "Consultant with ten years of experience leading finance transformation programmes for banks and insurers. Comfortable moving between executive workshops and detailed process design.",
  email: "john.smith@pf.com",
  phone: "378 098 112",
  location: "Manchester",
  talentPool: "Consulting pool",
  businessLine: "Advisory",
  department: "Finance transformation",
  costCentre: "C01340",
  team: "Banking",
  languages: "English, German",
  industry: "Banking, Asset management, Insurance",
  skills: "Programme management, Process design, Stakeholder management, Financial controls, Workshop facilitation",
  accreditations: "PMP, Prince2",
};
export const MARY: CV = {
  ...ZARA,
  name: "Mary Lee",
  jobTitle: "Financial Analyst",
  bio: "Analyst focused on forecasting and variance reporting. Builds clear dashboards that help non-finance teams make faster decisions.",
  email: "mary.lee@pf.com",
  phone: "378 098 475",
  location: "Edinburgh",
  talentPool: "Analytics pool",
  businessLine: "Finance",
  department: "Planning",
  costCentre: "C01207",
  team: "FP&A",
  languages: "English, Spanish",
  industry: "Retail",
  skills: "Forecasting, Variance analysis, SQL, Dashboarding, Budgeting",
  accreditations: "CFA Level II",
};

// Edit fields: the fields in accordion groups. Positions can be hidden from the CV (eye); Template fields are set once for all the CVs and can be restored.
export type GroupId = "profile" | "custom" | "contact" | "positions" | "template";
const GROUPS: { id: GroupId; title: string; fields: FieldKey[]; hideable?: boolean }[] = [
  { id: "profile",   title: "Profile fields",      fields: ["name", "jobTitle", "bio", "email"] },
  { id: "custom",    title: "Custom fields",       fields: ["languages", "industry", "skills", "accreditations"] },
  { id: "contact",   title: "Contact information", fields: ["phone", "location"] },
  { id: "positions", title: "Positions",           fields: ["talentPool", "businessLine", "department", "costCentre", "team"], hideable: true },
  { id: "template",  title: "Template fields",     fields: [] },
];
const GROUP_OF = Object.fromEntries(GROUPS.flatMap(g => g.fields.map(f => [f, g.id]))) as Record<FieldKey, GroupId>;

// Custom fields hold a list of values (tags). Each value can be shown in the CV under another label (Relabel custom fields).
const TAG_FIELDS: FieldKey[] = ["languages", "industry", "skills", "accreditations"];
const TAG_OPTIONS: Partial<Record<FieldKey, string[]>> = {
  languages: ["Arabic", "Dutch", "English", "Finnish", "French", "German", "Italian", "Polish", "Portuguese", "Spanish"],
  industry: ["Asset management", "Banking", "Energy", "Healthcare", "Insurance", "Public sector", "Retail", "Technology"],
  skills: ["Budgeting", "Budgeting and forecasting", "Communication skills", "Dashboarding", "Data trend awareness", "Expense reporting", "Financial controls", "Forecasting", "Invoicing and collections", "Month-end reporting", "Motivated professional", "Payroll supervision", "Process design", "Programme management", "SQL", "Stakeholder management", "Variance analysis", "Workshop facilitation"],
  accreditations: ["ACCA", "CFA", "CFA Level II", "CIMA", "CPA", "PMP", "Prince2"],
};
const tagsOf = (v: string) => v.split(",").map(t => t.trim()).filter(Boolean);
/** Display labels per custom field: field -> value -> label shown in the CV */
export type TagLabels = Partial<Record<FieldKey, Record<string, string>>>;
/** Set once for every CV of the export */
export type TemplateFields = { docTitle: string; footer: string };
const DEFAULT_TEMPLATE_FIELDS: TemplateFields = { docTitle: "Curriculum vitae", footer: "Confidential: prepared by ProFinda" };

const FILE_TYPES  = [{ id: ".pdf", label: ".pdf" }, { id: ".docx", label: ".docx" }];
// Each template shows the language it is written in as a second line (Dropdown subLabel)
const TEMPLATES: DropdownItem[] = [
  { id: "PF_template_1", label: "PF_template_1", subLabel: "English" },
  { id: "PF_template_2", label: "PF_template_2", subLabel: "Polish" },
  { id: "PF_template_3", label: "PF_template_3", subLabel: "English" },
  { id: "PF_template_4", label: "PF_template_4", subLabel: "Spanish" },
];
const SAMPLE_VERSIONS: DropdownItem[] = [
  { id: "V1, English Banking", label: "V1, English Banking", subLabel: "English-speaking banking professionals" },
  { id: "V2, English Consulting", label: "V2, English Consulting", subLabel: "English-speaking consulting professionals" },
];
// Fields source (Creating version): the default profile fields, or what an existing version already holds
const DATA_SOURCES: DropdownItem[] = [{ id: "profile", label: "Default", subLabel: "Profile fields, before any version" }, ...SAMPLE_VERSIONS.map(({ id, label, subLabel }) => ({ id, label, subLabel }))];
const VERSIONS    = SAMPLE_VERSIONS;
const TRANSLATE   = ["Dutch", "English", "Finnish", "French", "German", "Spanish"].map(l => ({ id: l, label: l }));

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Small helpers
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const body: React.CSSProperties = {
  fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 400, color: "var(--palette-blue-0)", lineHeight: "150%",
};
const bodyBold: React.CSSProperties = { ...body, fontWeight: 700 };

/** Opens an IPS selection dropdown under whatever trigger is passed; closes on outside click. */
export function SelectMenu({
  items, selectedId, onSelect, align = "left", menuWidth, children,
}: {
  items: DropdownItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  align?: "left" | "right";
  /** Fixed width of the menu (px): long second lines of the items are cut with an ellipsis. Default: as wide as the trigger at least. */
  menuWidth?: number;
  children: (toggle: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative", flexShrink: 0 }}>
      {children(() => setOpen(o => !o))}
      {open && (
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 20 }} onClick={() => setOpen(false)} />
          <div style={{ position: "absolute", top: "100%", [align]: 0, zIndex: 21, marginTop: 4, minWidth: "100%", ...(menuWidth ? { width: menuWidth } : null) }}>
            <DropdownSelection items={items} selectedId={selectedId} onSelect={id => { onSelect(id); setOpen(false); }} />
          </div>
        </>
      )}
    </div>
  );
}

/** Split button (ButtonGroup) whose chevron opens an actions menu above it (the footer is at the bottom of the screen). */
/** Joined main button + chevron menu. `onClick` is the main action, `onSelect` receives the picked menu item id. */
export function SplitButton({
  label, variant, items, onClick, onSelect, placement = "top",
}: {
  label: string; variant: "primary" | "secondary"; items: DropdownItem[];
  onClick?: () => void; onSelect?: (id: string) => void; placement?: "top" | "bottom";
}) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <ButtonGroup label={label} variant={variant} onClick={onClick} onDropdownClick={() => setOpen(o => !o)} />
      {open && (
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 100 }} onClick={() => setOpen(false)} />
          <div style={{ position: "absolute", ...(placement === "top" ? { bottom: "100%", marginBottom: 4 } : { top: "100%", marginTop: 4 }), right: 0, zIndex: 101, minWidth: "100%", width: "max-content" }}>
            <DropdownActions items={items} onSelect={id => { setOpen(false); onSelect?.(id); }} />
          </div>
        </>
      )}
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CV preview (right) — label / value rows. Values come from the edited CV.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// ProPilot preview stroke: white fill + 2px banner-gradient border (same technique as booking_pill "preview").
// Highlighted rows use 6px padding + 2px border = 8px, so nothing shifts when the stroke appears.
const PP_STROKE: React.CSSProperties = {
  backgroundColor: "transparent",
  backgroundImage:
    "linear-gradient(white, white), linear-gradient(138deg, rgba(10, 16, 72, 1) 0%, rgba(64, 58, 157, 1) 28%, rgba(13, 75, 176, 1) 61%, rgba(24, 39, 174, 1) 96%)",
  backgroundOrigin: "padding-box, border-box",
  backgroundClip: "padding-box, border-box",
  border: "2px solid transparent",
  borderRadius: 8,
};

function PreviewRow({ label, children, highlight }: { label: string; children: React.ReactNode; highlight?: boolean }) {
  return (
    <div style={{ display: "flex", gap: 10, padding: highlight ? 6 : 8, flex: 1, minWidth: 0, ...(highlight ? PP_STROKE : null) }}>
      <span style={{ ...body, width: 93, flexShrink: 0, lineHeight: "16px", padding: "8px 0" }}>{label}</span>
      <span style={{ ...bodyBold, minWidth: 0, overflowWrap: "anywhere", padding: "5.5px 0" }}>{children}</span>
    </div>
  );
}

function PreviewPair({ left, right, cv, highlight }: { left: [string, FieldKey]; right?: [string, FieldKey]; cv: CV; highlight?: FieldKey[] }) {
  return (
    <div style={{ display: "flex", gap: 8, padding: "0 4px" }}>
      <PreviewRow label={left[0]} highlight={highlight?.includes(left[1])}>{cv[left[1]]}</PreviewRow>
      {right ? <PreviewRow label={right[0]} highlight={highlight?.includes(right[1])}>{cv[right[1]]}</PreviewRow> : <div style={{ flex: 1 }} />}
    </div>
  );
}

const SMALL_FIELDS: [string, FieldKey][] = [
  ["Email", "email"], ["Phone", "phone"], ["Location", "location"], ["Talent Pool", "talentPool"],
  ["Business Line", "businessLine"], ["Department", "department"], ["Cost Centre", "costCentre"], ["Team", "team"],
];
const CUSTOM_ROWS: [string, FieldKey][] = [["Languages", "languages"], ["Industry knowledge", "industry"], ["Skills", "skills"], ["Accreditations", "accreditations"]];

/**
 * `highlight` = fields drawn with the ProPilot gradient stroke (suggestion preview). `showAvatar` = the picture at the top left (default true; off keeps its space empty).
 * `hiddenGroups` = Edit fields groups left out of the CV; `labels` = display labels of custom field values; `template` = the Template fields (title above the name, footer under the CV).
 */
export function CVPreview({ cv, highlight, showAvatar = true, hiddenGroups = [], labels = {}, template }: {
  cv: CV; highlight?: FieldKey[]; showAvatar?: boolean; hiddenGroups?: GroupId[]; labels?: TagLabels; template?: TemplateFields;
}) {
  const shown = (k: FieldKey) => !hiddenGroups.includes(GROUP_OF[k]);
  const small = SMALL_FIELDS.filter(([, k]) => shown(k));
  const pairs = Array.from({ length: Math.ceil(small.length / 2) }, (_, i) => small.slice(i * 2, i * 2 + 2));
  const custom = (k: FieldKey) => tagsOf(cv[k]).map(t => labels[k]?.[t] ?? t).join(", ");
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <Tile tileStyle="default" padding="panel" style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 20px 8px 8px" }}>
          {showAvatar
            ? <img src={cvPhoto} alt={cv.name} width={100} height={100} style={{ borderRadius: "50%", objectFit: "cover" }} />
            : <div style={{ width: 100, height: 100 }} />}
          <PFLogo width={250} height={66} style={{ margin: "-4px 0" }} />
        </div>
        {template?.docTitle && <div style={{ ...bodyBold, fontSize: 20, lineHeight: "125%", padding: "0 8px 8px" }}>{template.docTitle}</div>}
        <PreviewRow label="Name" highlight={highlight?.includes("name")}>{cv.name}</PreviewRow>
        <PreviewRow label="Job title" highlight={highlight?.includes("jobTitle")}>{cv.jobTitle}</PreviewRow>
        <PreviewRow label="Bio" highlight={highlight?.includes("bio")}>{cv.bio}</PreviewRow>
        {pairs.map(([l, r]) => <PreviewPair key={l[1]} cv={cv} highlight={highlight} left={l} right={r} />)}
      </Tile>
      {CUSTOM_ROWS.filter(([, k]) => shown(k)).map(([label, k]) => (
        <PreviewRow key={k} label={label} highlight={highlight?.includes(k)}>{custom(k)}</PreviewRow>
      ))}
      {template?.footer && <div style={{ ...body, fontSize: 12, color: "var(--palette-blue-2)", padding: "16px 8px 0" }}>{template.footer}</div>}
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Review of profile edits (Figma 886:41024) — "Before / After" boxes under the changed fields
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export type ReviewScope = "this" | "all";

/** Review of the profile's pending edits for the CV shown. The flow owns the state; the Studio reports the user's choices. */
export type StudioReview = {
  changes: ReviewChange[];
  /** The Studio has already written the value into its CV; `scope` says whether other versions get it too. */
  onUse: (id: string, scope: ReviewScope) => void;
  onDismiss: (id: string, scope: ReviewScope) => void;
  onPushAll: () => void;
  onDismissAll: () => void;
};

const clamp3: React.CSSProperties = { display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere" };
const reviewLabel: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 400, color: "var(--palette-blue-2)", lineHeight: "115%" };

function ReviewButtons({ useLabel, useAllLabel, onUse, onDismiss }: {
  useLabel: string; useAllLabel: string; onUse: (scope: ReviewScope) => void; onDismiss: (scope: ReviewScope) => void;
}) {
  return (
    <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
      <SplitButton label="Dismiss" variant="secondary" placement="bottom"
        items={[{ id: "all", label: "Dismiss in all versions" }]} onClick={() => onDismiss("this")} onSelect={() => onDismiss("all")} />
      <SplitButton label={useLabel} variant="primary" placement="bottom"
        items={[{ id: "all", label: useAllLabel }]} onClick={() => onUse("this")} onSelect={() => onUse("all")} />
    </div>
  );
}

/** A field edited on the profile: the field's input, a Before / After box and Dismiss | Use new. */
function ReviewField({ change, children, onUse, onDismiss }: {
  change: Extract<ReviewChange, { kind: "field" }>; children: React.ReactNode;
  onUse: (scope: ReviewScope) => void; onDismiss: (scope: ReviewScope) => void;
}) {
  return (
    <Tile tileStyle="default" padding="panel" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {children}
      <Tile tileStyle="object-light" padding="panel" style={{ display: "flex", gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ ...reviewLabel, fontWeight: 700 }}>Before</span>
          <span style={{ ...body, ...clamp3 }}>{change.before}</span>
        </div>
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ ...reviewLabel, fontWeight: 700 }}>After</span>
          <span style={{ ...body, ...clamp3, alignSelf: "flex-start", background: "var(--palette-neutral-0)", borderRadius: 4, padding: "2px 4px" }}>{change.after}</span>
        </div>
      </Tile>
      <ReviewButtons useLabel="Use new" useAllLabel="Use new in all versions" onUse={onUse} onDismiss={onDismiss} />
    </Tile>
  );
}

/** A skill added on the profile: the skill and Dismiss | Add. */
function ReviewSkill({ change, onUse, onDismiss }: {
  change: Extract<ReviewChange, { kind: "skill" }>; onUse: (scope: ReviewScope) => void; onDismiss: (scope: ReviewScope) => void;
}) {
  return (
    <Tile tileStyle="default" padding="panel" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <Tile tileStyle="object-light" padding="panel" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ ...reviewLabel, fontWeight: 700 }}>{change.label}</span>
        <div><SkillProfile label={change.skill} proficiency="advanced" disableTooltip /></div>
      </Tile>
      <ReviewButtons useLabel="Add" useAllLabel="Add to all versions" onUse={onUse} onDismiss={onDismiss} />
    </Tile>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ProPilot chat items (state lives in CVExporterScreen so the CV preview can react to suggestion hover)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

type ChatItem =
  | { id: number; kind: "user"; text: string }
  | { id: number; kind: "pp-text"; text: string }
  | { id: number; kind: "pp-loading" }
  | { id: number; kind: "suggestion"; industry: string; state: PPSuggestionCardState };

const INDUSTRY_FIELDS: FieldKey[] = ["bio", "skills"];
const SUGGESTION_DELAY = 2000;

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Left module — Translate tile + tabs (ProPilot | Edit fields)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export type Mode = "edit" | "propilot";

const MODE_TABS = [
  { id: "propilot", label: "ProPilot" },
  { id: "edit",     label: "Edit fields" },
];

// ── Translate to — four states (Figma "Export translation") ───────────────────
//   idle        label + empty select
//   selected    select shows the language; "Review before translating" + primary "Translate now"
//   translating centred loader + "N% translated"
//   done        "Translated to" + language; "Review translation before export" + link "Reset"

type TranslateState =
  | { status: "idle" }
  | { status: "selected"; language: string }
  | { status: "translating"; language: string; progress: number }
  | { status: "done"; language: string };

const labelText: React.CSSProperties = {
  fontFamily: "var(--font-family)", fontSize: "var(--font-size-label)", fontWeight: 400, color: "var(--palette-blue-0)", lineHeight: "150%",
};

function TranslateTile({ count }: { count: number }) {
  const [state, setState] = useState<TranslateState>({ status: "idle" });
  const many = count > 1;

  // Simulated progress: 25 → 50 → 75 → 100 %, then done
  useEffect(() => {
    if (state.status !== "translating") return;
    const t = setTimeout(() => {
      setState(s => s.status !== "translating" ? s
        : s.progress >= 100 ? { status: "done", language: s.language }
        : { ...s, progress: s.progress + 25 });
    }, 700);
    return () => clearTimeout(t);
  }, [state]);

  const note = (icon: "warning" | "check", color: string, text: string) => (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 4, minHeight: 18 }}>
      <Icon name={icon} size={16} style={{ color, flexShrink: 0 }} />
      <span style={labelText}>{text}</span>
    </div>
  );

  let content: React.ReactNode;
  if (state.status === "translating") {
    content = (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, height: "100%" }}>
        <LoadingIcon />
        <span style={{ ...labelText, fontSize: "var(--font-size-body)" }}>{state.progress}% translated</span>
      </div>
    );
  } else if (state.status === "done") {
    content = (
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, width: 110, flexShrink: 0 }}>
          <span style={labelText}>{many ? `Translated ${count} CVs to` : "Translated to"}</span>
          <span style={{ ...bodyBold, lineHeight: "32px" }}>{state.language}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 4, minHeight: 18 }}>
            <Icon name="check" size={16} style={{ color: "var(--palette-green-0)", flexShrink: 0 }} />
            <span style={labelText}>Review before exporting</span>
            <Tooltip content="Translations have been provided by AI" placement="down-center" maxWidth={280} portal>
              <span tabIndex={0} role="img" aria-label="Translations have been provided by AI" style={{ display: "inline-flex", color: "var(--palette-blue-0)", cursor: "default" }}>
                <Icon name="info" size={16} />
              </span>
            </Tooltip>
          </div>
          <div style={{ display: "flex", alignItems: "center", height: 32 }}>
            <Button kind="link" size="regular" onClick={() => setState({ status: "idle" })}>
              <Icon name="history" size={16} />Reset
            </Button>
          </div>
        </div>
      </div>
    );
  } else {
    const language = state.status === "selected" ? state.language : "";
    content = (
      <div style={{ display: "flex", gap: 16 }}>
        <SelectMenu items={TRANSLATE} selectedId={language} onSelect={l => setState({ status: "selected", language: l })}>
          {toggle => (
            <div style={{ width: 190 }}>
              <InputSelect label={many ? `Translate ${count} CVs to` : "Translate to"} value={language} onClick={toggle} />
            </div>
          )}
        </SelectMenu>
        {state.status === "selected" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
            {note("warning", "var(--palette-orange-1)", "Review before translating")}
            <div>
              <Button kind="primary" size="regular" onClick={() => setState({ status: "translating", language: state.language, progress: 25 })}>
                Translate now
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <Tile tileStyle="highlight" padding="panel">
      {/* Fixed content height: every state (idle, selected, translating, done) occupies the same block */}
      <div style={{ padding: 4 }}><div style={{ height: 56 }}>{content}</div></div>
    </Tile>
  );
}

/** A custom field: its values as tags in a multiselect (chevron opens the list with search), "Name (3)" and, at the end of the row, the language token icon that opens Relabel custom fields. */
function CustomTags({ label, value, options, labels, onChange, onEditLabels }: {
  label: string; value: string; options: string[]; labels: Record<string, string>;
  onChange: (v: string) => void; onEditLabels: () => void;
}) {
  const [open, setOpen] = useState(false);
  const tags = tagsOf(value);
  const items: DropdownItem[] = [...new Set([...options, ...tags])].sort((a, b) => a.localeCompare(b)).map(t => ({ id: t, label: t }));
  return (
    <Tile tileStyle="default" padding="content" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span style={{ ...bodyBold, lineHeight: "115%" }}>{label} ({tags.length})</span>
        {/* The language token icon sits at the end of the row, right aligned */}
        <Button kind="iconTertiary" size="small" title={`Relabel ${label}`} onClick={onEditLabels} style={{ marginLeft: "auto" }}><Icon name="language" size={16} /></Button>
      </div>
      <div style={{ position: "relative" }}>
        <div onClick={e => { if (!(e.target as HTMLElement).closest("button")) setOpen(o => !o); }} style={{ cursor: "pointer" }}>
          <InputMultiselect
            tags={tags.map(t => ({ id: t, label: labels[t] ?? t }))}
            onRemoveTag={id => onChange(tags.filter(t => t !== id).join(", "))}
            showChevron
          />
        </div>
        {open && (
          <>
            <div style={{ position: "fixed", inset: 0, zIndex: 20 }} onClick={() => setOpen(false)} />
            <div style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 21, marginTop: 4 }}>
              <DropdownMultiSelection items={items} selectedIds={tags} onSelectionChange={ids => onChange(ids.join(", "))} />
            </div>
          </>
        )}
      </div>
    </Tile>
  );
}

function LeftModule({
  cv, onChange, count, mode, onModeChange, items, onSend, onApply, onDismissSuggestion, onPreview,
  changes, onUseChange, onDismissChange, multi, hiddenGroups, onToggleGroup, template, onTemplate, onResetTemplate, labels, onEditLabels,
}: {
  multi: boolean; hiddenGroups: GroupId[]; onToggleGroup: (id: GroupId) => void;
  template: TemplateFields; onTemplate: (t: TemplateFields) => void; onResetTemplate: () => void;
  labels: TagLabels; onEditLabels: (field: FieldKey) => void;
  cv: CV; onChange: (k: FieldKey, v: string) => void; count: number; mode: Mode; onModeChange: (m: Mode) => void;
  changes: ReviewChange[]; onUseChange: (id: string, scope: ReviewScope) => void; onDismissChange: (id: string, scope: ReviewScope) => void;
  items: ChatItem[]; onSend: (text: string) => void; onApply: (id: number) => void; onDismissSuggestion: (id: number) => void;
  onPreview: (id: number | null) => void;
}) {
  const [draft, setDraft] = useState("");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, width: 413, flexShrink: 0, height: "calc(100% + 24px)" }}>
      <TranslateTile count={count} />

      {/* Tabs + content */}
      <Tile tileStyle="highlight" padding="content" style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, minHeight: 0 }}>
        <div style={{ padding: "0 8px" }}>
          <Navigation orientation="horizontal" tabs={MODE_TABS} activeId={mode} onChange={id => onModeChange(id as Mode)} />
        </div>

        {mode === "edit" ? (
          <div style={{ display: "flex", flexDirection: "column", overflowY: "auto", flex: 1, minHeight: 0, padding: "0 8px 24px" }}>
            {GROUPS.map((g, gi) => {
              const hidden = hiddenGroups.includes(g.id);
              const actions = g.hideable ? (
                <Button kind="iconTertiary" size="small" title={hidden ? "Show in CV" : "Hide in CV"} onClick={() => onToggleGroup(g.id)}>
                  <Icon name={hidden ? "hidden" : "shown"} size={16} />
                </Button>
              ) : g.id === "template" ? (
                <Button kind="iconTertiary" size="small" title="Restore template fields" onClick={onResetTemplate}><Icon name="history" size={16} /></Button>
              ) : undefined;
              return (
                <Fragment key={g.id}>
                  {gi > 0 && <Divider orientation="horizontal" style={{ margin: "8px 0" }} />}
                  <Accordion title={g.title} size="heading5" defaultExpanded={g.id === "profile"} actions={actions}
                    subtitle={g.id === "template" && multi ? "Applied to all selected profiles" : undefined}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                      {g.id === "template" ? (
                        <>
                          <Input label="Document title" value={template.docTitle} onChange={e => onTemplate({ ...template, docTitle: e.target.value })} />
                          <Input label="Footer" value={template.footer} onChange={e => onTemplate({ ...template, footer: e.target.value })} />
                        </>
                      ) : g.fields.map(key => {
                        const f = FIELDS.find(x => x.key === key)!;
                        const control = TAG_FIELDS.includes(key)
                          ? <CustomTags label={f.label} value={cv[key]} options={TAG_OPTIONS[key] ?? []} labels={labels[key] ?? {}} onChange={v => onChange(key, v)} onEditLabels={() => onEditLabels(key)} />
                          : f.multiline
                            ? <InputTextarea label={f.label} rows={7} value={cv[key]} onChange={e => onChange(key, e.target.value)} />
                            : <Input label={f.label} value={cv[key]} onChange={e => onChange(key, e.target.value)} />;
                        const fieldChange = changes.find((c): c is Extract<ReviewChange, { kind: "field" }> => c.kind === "field" && c.field === key);
                        const skillChange = key === "skills" ? changes.find((c): c is Extract<ReviewChange, { kind: "skill" }> => c.kind === "skill") : undefined;
                        return (
                          <Fragment key={key}>
                            {fieldChange
                              ? <ReviewField change={fieldChange} onUse={sc => onUseChange(fieldChange.id, sc)} onDismiss={sc => onDismissChange(fieldChange.id, sc)}>{control}</ReviewField>
                              : control}
                            {skillChange && <ReviewSkill change={skillChange} onUse={sc => onUseChange(skillChange.id, sc)} onDismiss={sc => onDismissChange(skillChange.id, sc)} />}
                          </Fragment>
                        );
                      })}
                    </div>
                  </Accordion>
                </Fragment>
              );
            })}
          </div>
        ) : (
          <>
            <div style={{ padding: "0 8px", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
              <Tile
                tileStyle="object-light"
                padding="content"
                style={{ flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 8 }}
              >
                {items.map(it => {
                  switch (it.kind) {
                    case "user":
                      return <div key={it.id} style={{ alignSelf: "flex-end", maxWidth: "100%" }}><PPBubble variant="light">{it.text}</PPBubble></div>;
                    case "pp-text":
                      return <div key={it.id} style={{ ...body, alignSelf: "flex-start", maxWidth: "100%" }}>{it.text}</div>;
                    case "pp-loading":
                      return <div key={it.id} style={{ alignSelf: "flex-start" }}><LoadingIcon /></div>;
                    case "suggestion":
                      return (
                        <PPSuggestionCard
                          key={it.id}
                          variant="light"
                          state={it.state}
                          action={`Adapt CV to ${it.industry}`}
                          detail="Updates Bio and Skills."
                          previewHint="Hover to preview result"
                          onMouseEnter={() => onPreview(it.id)}
                          onMouseLeave={() => onPreview(null)}
                          onAccept={() => onApply(it.id)}
                          onDismiss={() => onDismissSuggestion(it.id)}
                        />
                      );
                  }
                })}
              </Tile>
            </div>
            <div style={{ padding: "0 8px 24px" }}>
              <PPChatInput
                value={draft}
                onChange={setDraft}
                onSend={text => { onSend(text); setDraft(""); }}
              />
            </div>
          </>
        )}
      </Tile>
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Screen
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export type CVExporterVariant = "creating-version" | "exporting-version" | "multi-exporting";

export function CVExporterScreen({
  cvs, variant, versions = VERSIONS, initialVersionId, dataSources = DATA_SOURCES, initialMode = "edit", onClose, onNavigate, review, onCVChange, onCreateVersion,
}: {
  cvs: CV[];
  /** Which export this is (see the header notes). Default: "multi-exporting" for several CVs, otherwise "exporting-version". */
  variant?: CVExporterVariant;
  /** Versions of the Version field (id + label). Default: two sample versions. */
  versions?: DropdownItem[];
  /** The version shown first (default: the first of `versions`) */
  initialVersionId?: string;
  /** Creating version: what the new version starts from, as the "Fields source" select in the header (default: Default = the profile fields, then the sample versions; the items' description is the second line). Giving a `cv` makes the CV shown switch to it. */
  dataSources?: (DropdownItem & { cv?: CV })[];
  initialMode?: Mode; onClose?: () => void; onNavigate?: (navbarId: string) => void;
  /** The name and description asked by the "Create CV version" modal, which opens at the end of the process: Save (creating-version) or "Save to new CV Version" (exporting-version) */
  onCreateVersion?: (info: NewVersionInfo) => void;
  /** Pending profile edits to review for the CV shown (alert + Before / After boxes) */
  review?: StudioReview;
  /** Called with the CV at `index` whenever the user's edits (typing, Use new, Push all, ProPilot Apply) change it */
  onCVChange?: (index: number, cv: CV) => void;
}) {
  const kind: CVExporterVariant = variant ?? (cvs.length > 1 ? "multi-exporting" : "exporting-version");
  const multi = kind === "multi-exporting";
  const creating = kind === "creating-version";
  const [data, setData] = useState(cvs);
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<Mode>(initialMode);
  const [fileType, setFileType] = useState(FILE_TYPES[0].id);
  const [template, setTemplate] = useState(TEMPLATES[0].id);
  const [version, setVersion] = useState(initialVersionId ?? versions[0]?.id ?? "");
  const versionLabel = versions.find(v => v.id === version)?.label ?? version;
  const versionDescription = versions.find(v => v.id === version)?.subLabel;
  const [source, setSource] = useState(dataSources[0]?.id ?? "");
  const sourceLabel = dataSources.find(d => d.id === source)?.label ?? source;
  const [createOpen, setCreateOpen] = useState(false);
  // Multi exporting: show or hide the picture in the CV preview; "Single file" puts all the CVs in one exported file
  const [showAvatar, setShowAvatar] = useState(true);
  const [singleFile, setSingleFile] = useState(false);
  // Edit fields: groups hidden from the CV, display labels of custom field values, Template fields (the same for every CV), Relabel panel
  const [hiddenGroups, setHiddenGroups] = useState<GroupId[]>([]);
  const [labels, setLabels] = useState<TagLabels>({});
  const [tplFields, setTplFields] = useState<TemplateFields>(DEFAULT_TEMPLATE_FIELDS);
  const [relabel, setRelabel] = useState<FieldKey | null>(null);

  useEffect(() => { setMode(initialMode); }, [initialMode]);

  // ProPilot chat: typing "industry" -> loading -> suggestion card; hovering the card previews it on the CV
  const [items, setItems] = useState<ChatItem[]>([]);
  const [previewing, setPreviewing] = useState<number | null>(null);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  const cv = data[index];
  const patch = (fn: (c: CV) => CV) => setData(d => d.map((c, i) => (i === index ? fn(c) : c)));
  const edit = (k: FieldKey, v: string) => patch(c => ({ ...c, [k]: v }));

  // Report changed CVs (not the initial ones) to the flow so edits survive leaving the Studio
  const reported = useRef(data);
  useEffect(() => {
    data.forEach((c, i) => { if (c !== reported.current[i]) onCVChange?.(i, c); });
    reported.current = data;
  }, [data]);   // eslint-disable-line react-hooks/exhaustive-deps

  // Review of the profile's pending edits (alert + per-field boxes)
  const changes = review?.changes ?? [];
  const useChange = (id: string, scope: ReviewScope) => {
    const ch = changes.find(c => c.id === id);
    if (ch) patch(c => applyChange(c, ch));
    review?.onUse(id, scope);
  };
  const pushAll = () => { patch(c => changes.reduce(applyChange, c)); review?.onPushAll(); };

  const send = (text: string) => {
    const userId = nextId.current++;
    const replyId = nextId.current++;
    if (!isIndustryMessage(text)) {
      setItems(it => [...it, { id: userId, kind: "user", text }, { id: replyId, kind: "pp-text", text: "I can adapt this CV to an industry. Try: Please adapt this CV to the banking industry." }]);
      return;
    }
    const industry = industryName(text);
    setItems(it => [...it, { id: userId, kind: "user", text }, { id: replyId, kind: "pp-loading" }]);
    timers.current.push(window.setTimeout(() => {
      const textId = nextId.current++;
      const sugId = nextId.current++;
      setItems(it => it.flatMap<ChatItem>(i => i.id === replyId
        ? [
            { id: textId, kind: "pp-text", text: `I've adapted this CV to the ${industry.toLowerCase()} industry. Hover the suggestion to preview it.` },
            { id: sugId, kind: "suggestion", industry, state: "default" },
          ]
        : [i]));
    }, SUGGESTION_DELAY));
  };
  const setSuggestionState = (id: number, state: PPSuggestionCardState) =>
    setItems(it => it.map(i => (i.id === id && i.kind === "suggestion" ? { ...i, state } : i)));
  const apply = (id: number) => {
    const sug = items.find(i => i.id === id);
    if (sug?.kind === "suggestion") {   // proposed text is built from the CV shown right now
      const fields = adaptCV(cv, sug.industry);
      (Object.keys(fields) as (keyof IndustryFields)[]).forEach(k => edit(k, fields[k]));
    }
    setSuggestionState(id, "accepted");
    setPreviewing(null);
  };
  const dismissSuggestion = (id: number) => { setSuggestionState(id, "dismissed"); setPreviewing(null); };

  const previewItem = mode === "propilot" ? items.find(i => i.kind === "suggestion" && i.id === previewing && i.state === "default") : undefined;
  const preview = previewItem?.kind === "suggestion" ? { industry: previewItem.industry, fields: adaptCV(cv, previewItem.industry) } : undefined;
  // Version select + info icon (the full description of the selected version in a tooltip). Exporting version: first item of the top row, left of File type
  const versionControl = (tip: "down-left" | "up-right") => (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      {/* each item shows its description truncated on a second line */}
      <SelectMenu items={versions} selectedId={version} onSelect={setVersion} align="right" menuWidth={300}>
        {toggle => <InputInline inlineLabel="Version" value={versionLabel} onClick={toggle} />}
      </SelectMenu>
      {versionDescription && (
        <Tooltip content={versionDescription} placement={tip} maxWidth={280} portal>
          <span tabIndex={0} role="img" aria-label={`Version description: ${versionDescription}`} style={{ display: "inline-flex", color: "var(--palette-blue-0)", cursor: "default" }}>
            <Icon name="info" size={20} />
          </span>
        </Tooltip>
      )}
    </div>
  );
  const names = multi ? cvs.slice(0, 3).map(c => c.name).join(", ") + (cvs.length > 3 ? `, +${cvs.length - 3}` : "") : undefined;

  return (
    <div style={{ height: "100vh", display: "flex", overflow: "hidden" }}>
      <Page navbar={<Navbar activeId={multi ? "profiles" : undefined} onSelect={onNavigate} />} variant="fluid">
        <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>

          {/* Header row */}
          <div style={{ padding: "0 24px" }}>
            <Header
              size="page"
              title={multi ? `${cvs.length} ${cvs.length === 1 ? "CV" : "CVs"}` : cv.name}
              subtitle={names}
              rightContent={
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  {multi && <Switch layout="horizontal-left" label="Avatar picture" showLabel checked={showAvatar} onChange={setShowAvatar} />}
                  {kind === "exporting-version" && versionControl("up-right")}
                  {creating && (
                    <SelectMenu items={dataSources} selectedId={source} align="right" menuWidth={300}
                      onSelect={id => {
                        setSource(id);
                        const cvOfSource = dataSources.find(d => d.id === id)?.cv;
                        if (cvOfSource) setData(d => d.map((c, i) => (i === index ? cvOfSource : c)));
                      }}>
                      {toggle => <InputInline inlineLabel="Fields source" value={sourceLabel} onClick={toggle} />}
                    </SelectMenu>
                  )}
                  <SelectMenu items={FILE_TYPES} selectedId={fileType} onSelect={setFileType} align="right">
                    {toggle => <InputInline inlineLabel="File type" value={fileType} onClick={toggle} />}
                  </SelectMenu>
                  <SelectMenu items={TEMPLATES} selectedId={template} onSelect={setTemplate} align="right">
                    {toggle => <InputInline inlineLabel="Template" value={template} onClick={toggle} />}
                  </SelectMenu>
                </div>
              }
            />
          </div>

          {/* Pending profile edits — Figma 886:41024 */}
          {changes.length > 0 && (
            <div style={{ padding: "16px 24px 0" }}>
              <Alert
                type="general"
                layout="inline"
                message={summarize(changes)}
                actions={[{ label: "Push all", onClick: pushAll }, { label: "Dismiss all", onClick: () => review?.onDismissAll() }]}
              />
            </div>
          )}

          {/* Content row */}
          <div style={{ display: "flex", gap: 16, padding: "16px 24px 0", flex: 1, minHeight: 0, overflow: "hidden", alignItems: "flex-start" }}>
            <LeftModule cv={cv} onChange={edit} count={cvs.length} mode={mode} onModeChange={setMode}
              items={items} onSend={send} onApply={apply} onDismissSuggestion={dismissSuggestion} onPreview={setPreviewing}
              changes={changes} onUseChange={useChange} onDismissChange={(id, sc) => review?.onDismiss(id, sc)}
              multi={multi} hiddenGroups={hiddenGroups} onToggleGroup={id => setHiddenGroups(h => (h.includes(id) ? h.filter(x => x !== id) : [...h, id]))}
              template={tplFields} onTemplate={setTplFields} onResetTemplate={() => setTplFields(DEFAULT_TEMPLATE_FIELDS)}
              labels={labels} onEditLabels={setRelabel} />

            {/* CV preview card */}
            <Tile
              tileStyle="highlight"
              padding="content"
              style={{ position: "relative", flex: 1, minWidth: 0, height: "calc(100% + 24px)", display: "flex", flexDirection: "column", gap: 16 }}
            >
              {/* Centred in the header row's free space (after the pager, before the Version select) so it never covers either */}
              <div style={{ position: "absolute", top: 0, left: multi ? 140 : 16, right: multi ? 260 : 16, height: 0, pointerEvents: "none" }}>
                <PPPreviewBanner visible={!!preview} label={preview ? `Adapted to ${preview.industry}` : undefined} />
              </div>
              {/* Toolbar row (pager + Version) only for several CVs; Creating and Exporting version have no row: the CV starts at the top of the card */}
              {multi && (
                <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 8px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {multi && (
                    <>
                      <Button kind="icon" size="regular" title="Previous CV" disabled={index === 0} onClick={() => setIndex(i => i - 1)}>
                        <Icon name="chevron-left" size={16} />
                      </Button>
                      <span style={{ ...body, lineHeight: "115%" }}>{index + 1}/{cvs.length}</span>
                      <Button kind="icon" size="regular" title="Next CV" disabled={index === cvs.length - 1} onClick={() => setIndex(i => i + 1)}>
                        <Icon name="chevron-right" size={16} />
                      </Button>
                    </>
                  )}
                </div>
                {versionControl("up-right")}
              </div>
              <Divider orientation="horizontal" style={{ margin: "0 -16px" }} />
                </>
              )}
              <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "0 8px 24px" }}>
                <CVPreview cv={preview ? { ...cv, ...preview.fields } : cv} highlight={preview ? INDUSTRY_FIELDS : undefined} showAvatar={showAvatar}
                  hiddenGroups={hiddenGroups} labels={labels} template={tplFields} />
              </div>
            </Tile>
          </div>

          {/* Footer */}
          <Actions
            variant="sticky-panel"
            leftActions={[{ label: creating || multi ? "Cancel" : "Close", variant: "secondary", onClick: onClose }]}
            rightActions={creating ? [{ label: "Save to new version", variant: "secondary", onClick: () => setCreateOpen(true) }, { label: "Export", variant: "primary" }] : []}
            rightContent={
              multi ? (
                <>
                  <Checkbox label="Single file" checked={singleFile} onChange={setSingleFile} />
                  <SplitButton label={`Export (${cvs.length})`} variant="primary" items={[{ id: "export-current", label: "Export current" }]} />
                </>
              ) : !creating ? (
                <>
                  <SplitButton label="Save" variant="secondary" items={[{ id: "save-new-version", label: "Save to new CV Version" }]} onSelect={() => setCreateOpen(true)} />
                  <Button kind="primary" size="regular">Export</Button>
                </>
              ) : undefined
            }
          />
        </div>
      </Page>

      {/* Relabel custom fields: the labels a custom field's values show in the CV */}
      <RelabelCustomFieldsSidePanel
        open={relabel !== null} onClose={() => setRelabel(null)}
        fieldLabel={FIELDS.find(f => f.key === relabel)?.label ?? ""}
        items={relabel ? tagsOf(cv[relabel]).map(t => ({ id: t, label: t })) : []}
        labels={relabel ? labels[relabel] : undefined}
        onApply={l => relabel && setLabels(prev => ({ ...prev, [relabel]: l }))}
      />

      {/* The name of the new version is asked at the end of the process, once Save (or "Save to new CV Version") is hit */}
      <CreateVersionModal open={createOpen} onClose={() => setCreateOpen(false)} onCreate={info => { setCreateOpen(false); onCreateVersion?.(info); }} />
    </div>
  );
}

