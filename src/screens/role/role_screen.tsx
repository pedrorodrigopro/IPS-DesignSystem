// Role screen (stories: role.stories.tsx; RolePanel in role_panel.tsx shows the same content in a side panel)
// Screen/Role — Figma file l3JiE7ZmAsjSZY5Z7yPCOZ, node 2:351443
//
// Tabs implemented: Overview, Matches, Vacancies, History
// Shell: Navbar + Layout=1280 + PageHeader + Navigation
//
// Container system — uses Tile with padding prop:
//   Tile padding="panel"   (8px)  — side panel blocks (object-dark / object-light)
//   Tile padding="content" (16px) — main content cards (highlight)
//   Tile padding="screen"  (24px) — top-level screen tiles
//
// ⚠️ Still missing (placeholders):
//   - Interested tab (table rows)
//   - Shortlist tabs
//   - Create Role form
//   - Compare Roles / Availability

import { useState } from "react";
import { Navbar }          from "../../components/navbar/navbar";
import { Page }            from "../../components/layout/layout";
import { PageHeader }      from "../../components/page_header/page_header";
import { Navigation }      from "../../components/navigation/navigation";
import { Header }          from "../../components/header/header";
import { Tile }            from "../../components/tile/tile";
import { Accordion }       from "../../components/accordion/accordion";
import { Divider }         from "../../components/divider/divider";
import { Avatar }          from "../../components/avatar/avatar";
import { Icon }            from "../../components/icon/icon";
import { Button }          from "../../components/button/button";
import { ButtonGroup }     from "../../components/button_group/button_group";
import { Toggle }          from "../../components/toggle/toggle";
import { WorkforceMember } from "../../components/workforce_member/workforce_member";
import { PillWFState, PillSimple } from "../../components/pill/pill";
import { SliderNumber }     from "../../components/slider/slider";
import { ProgressLinear }  from "../../components/progress_bar/progress_bar";
import { InputSearch }     from "../../components/input/input";
import { Card }            from "../../components/card/card";
import { LanguageLevels } from "../../components/language_level/language_level";
import type { LanguageEntry, LanguageFilterRow } from "../../components/language_level/language_level";
import { LanguageFilter, addLanguageRow } from "../../components/language_level/language_filter";
import type { SkillGroup } from "../../components/card/card";
import type { WFState } from "../../components/pill/pill";
import { useStacked, splitStyle, sideStyle, SideColumn, Section, SideModule, SectionTitle, RightColumn, TINTED_TILE_PADDING } from "../stacked_layout";

// ── Shared data ───────────────────────────────────────────────────────────────

const breadcrumbs = [
  { label: "Workflow", href: "#" },
  { label: "Role: Matches - Ordering" },
];

const roleSubtitle = {
  wfState: "new" as WFState,
  subtitleItems: [
    { label: "ID",      value: "420418" },
    { label: "State",   value: "Open" },
    { label: "Privacy", value: "Public" },
  ],
};

export const ROLE_TABS = [
  { id: "overview",   label: "Overview" },
  { id: "interested", label: "Interested", badge: 0 },
  { id: "matches",    label: "Matches",    badge: 118 },
  { id: "shortlist",  label: "Shortlist",  badge: 0 },
  { id: "vacancies",  label: "Vacancies",  badge: 1 },
  { id: "history",    label: "History" },
];

// Top-right icon-only buttons, in the Header row (PageHeader headerRight)
export const HEADER_ICONS = [
  "edit", "manage-roles", "owner", "tag", "booking", "share", "menu-vertical",
] as const;
export const HEADER_ICON_TITLES: Record<string, string> = {
  "edit": "Edit", "manage-roles": "Manage roles", "owner": "Owner", "tag": "Tag", "booking": "Booking engine", "share": "Share", "menu-vertical": "More",
};

// Toolbar of the Matches and Shortlist tabs: note / list view toggle (icon-only, note selected), then the icon buttons
const RESULT_ACTIONS = [
  { icon: "compare",     title: "Compare" },
  { icon: "add-profile", title: "Add profile" },
  { icon: "remove-all",  title: "Remove all" },
  { icon: "download",    title: "Download" },
  { icon: "refresh",     title: "Refresh" },
] as const;

function ResultsActions() {
  const [view, setView] = useState("note");
  return (
    <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4 }}>
      <Toggle
        options={[{ value: "note", label: "Note view", icon: "note" }, { value: "list", label: "List view", icon: "list" }]}
        value={view}
        onChange={setView}
      />
      {RESULT_ACTIONS.map(({ icon, title }) => (
        <Button key={icon} kind="icon" size="regular" title={title}>
          <Icon name={icon} size={16} />
        </Button>
      ))}
    </div>
  );
}

// ── Typography shortcuts ──────────────────────────────────────────────────────

const bodyBold : React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 700, color: "var(--palette-blue-0)", lineHeight: "115%" };
const body     : React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 400, color: "var(--palette-blue-0)", lineHeight: "150%" };
const label    : React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 400, color: "var(--palette-blue-2)", lineHeight: "150%" };
const link     : React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 400, color: "var(--palette-primary-0)", textDecoration: "none" };

// ── Layout helpers ────────────────────────────────────────────────────────────

function Row({ children, gap = 8, style }: { children: React.ReactNode; gap?: number; style?: React.CSSProperties }) {
  return <div style={{ display: "flex", alignItems: "center", gap, ...style }}>{children}</div>;
}

function Between({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", ...style }}>{children}</div>;
}

// ── Placeholder (for unbuilt components) ──────────────────────────────────────

function Placeholder({ text, height = 120 }: { text: string; height?: number }) {
  return (
    <Tile tileStyle="default" padding="panel" style={{ height, justifyContent: "center", alignItems: "center" }}>
      <span style={{ fontFamily: "var(--font-family)", fontSize: 12, color: "var(--palette-blue-2)", fontStyle: "italic", textAlign: "center" }}>{text} — not yet built</span>
    </Tile>
  );
}

// ── Shared screen shell ───────────────────────────────────────────────────────

export function RoleShell({ children, activeTab, onTabChange, wfState = roleSubtitle.wfState }: {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (id: string) => void;
  /** Workflow state shown in the header (default: new) */
  wfState?: WFState;
}) {
  return (
    <div style={{ height: "100vh", display: "flex", overflow: "hidden" }}>
      <Page navbar={<Navbar activeId="workflow" />} variant="1280">
        <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%", paddingBottom: 32 }}>

          {/* Breadcrumbs + H1 + icon actions (the buttons are part of the Header row) */}
          <PageHeader
            breadcrumbs={breadcrumbs}
            title="Role: Matches - Ordering"
            wfState={wfState}
            subtitleItems={roleSubtitle.subtitleItems}
            headerRight={
              <div style={{ display: "flex", gap: 4 }}>
                {HEADER_ICONS.map(icon => (
                  <Button key={icon} kind="icon" size="regular" title={HEADER_ICON_TITLES[icon]}>
                    <Icon name={icon} size={16} />
                  </Button>
                ))}
              </div>
            }
          />

          {/* Tabs */}
          <Navigation
            orientation="horizontal"
            tabs={ROLE_TABS}
            activeId={activeTab}
            onChange={onTabChange}
          />

          {children}
        </div>
      </Page>
    </div>
  );
}

// ── Activity sidebar ──────────────────────────────────────────────────────────
// Used in Overview, Vacancies, History.
// Tile object-dark + panel padding — the three sections (Participants /
// Resourcing Dates / Creator) separated by Dividers.

// ActivitySidebar — each section is its own Tile object-dark panel.
// The outer wrapper has background=neutral-0 (#CFDAF7) and gap=1px,
// which shows through as a hairline divider between tiles — no Divider component needed.
// ActivitySidebar — one Tile selected + content padding (16px)
// with Divider between sections, matching the screenshot exactly.
/** In a side panel: the whole block collapses, and Participants, Resourcing Dates and Creator are accordions inside it (as Role details in Matches) */
function ActivitySidebarCollapsible() {
  return (
    <SideColumn>
      <SideModule title="Role information">
        <Section title="Participants" defaultExpanded actions={<Button kind="iconTertiary" size="small" title="Add participant"><Icon name="add" size={16} /></Button>}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "4px 0" }}>
            <Between>
              <span style={label}>Owners</span>
              <Row gap={4}><Avatar initials="SH" size="small" /><Avatar initials="AD" size="small" /></Row>
            </Between>
            <Between>
              <span style={label}>Assignee</span>
              <Avatar initials="AD" size="small" />
            </Between>
          </div>
        </Section>
        <Divider orientation="horizontal" />
        <Section title="Resourcing Dates" defaultExpanded>
          <Row gap={24} style={{ alignItems: "flex-start", padding: "4px 0" }}>
            <div><div style={label}>Time left</div><div style={bodyBold}>27 days</div></div>
            <div><div style={label}>Date created</div><div style={bodyBold}>25-09-2026</div></div>
          </Row>
        </Section>
        <Divider orientation="horizontal" />
        <Between style={{ padding: "4px 0" }}>
          <span style={bodyBold}>Vacancies</span>
          <span style={label}>1 / 1 open</span>
        </Between>
        <Divider orientation="horizontal" />
        <Between style={{ padding: "4px 0" }}>
          <span style={bodyBold}>Privacy</span>
          <Row gap={4}><span style={label}>Public</span><Icon name="info" size={14} /></Row>
        </Between>
        <Divider orientation="horizontal" />
        <Section title="Creator" defaultExpanded>
          <div style={{ padding: "4px 0" }}><WorkforceMember variant="small-1line" name="Spencer Harmon" initials="SH" /></div>
        </Section>
      </SideModule>
    </SideColumn>
  );
}

function ActivitySidebar() {
  if (useStacked()) return <ActivitySidebarCollapsible />;
  return (
    <Tile tileStyle="selected" padding="content" style={sideStyle(useStacked())}>

      {/* Participants */}
      <Between>
        <span style={bodyBold}>Participants</span>
        <Icon name="add" size={16} />
      </Between>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <Between>
          <span style={label}>Owners</span>
          <Row gap={4}>
            <Avatar initials="SH" size="small" />
            <Avatar initials="AD" size="small" />
          </Row>
        </Between>
        <Between>
          <span style={label}>Assignee</span>
          <Avatar initials="AD" size="small" />
        </Between>
      </div>

      <Divider orientation="horizontal" />

      {/* Resourcing Dates */}
      <span style={bodyBold}>Resourcing Dates</span>
      <Row gap={24} style={{ alignItems: "flex-start" }}>
        <div>
          <div style={label}>Time left</div>
          <div style={bodyBold}>27 days</div>
        </div>
        <div>
          <div style={label}>Date created</div>
          <div style={bodyBold}>25-09-2026</div>
        </div>
      </Row>

      <Divider orientation="horizontal" />

      <Between>
        <span style={bodyBold}>Vacancies</span>
        <span style={label}>1 / 1 open</span>
      </Between>

      <Divider orientation="horizontal" />

      <Between>
        <span style={bodyBold}>Privacy</span>
        <Row gap={4}>
          <span style={label}>Public</span>
          <Icon name="info" size={14} />
        </Row>
      </Between>

      <Divider orientation="horizontal" />

      {/* Creator */}
      <span style={bodyBold}>Creator</span>
      <WorkforceMember variant="small-1line" name="Spencer Harmon" initials="SH" />

    </Tile>
  );
}

// ── Overview tab ──────────────────────────────────────────────────────────────

// Requested / booked hours of the role (Availability block). Delta = booked − requested: a role that is not booked nor confirmed has nothing booked,
// so its delta is negative; a booked or confirmed one is 0h when fully booked, negative below the request, positive above. Negative = red-0, 0h = green-0.
const deltaColor = (d: number) => (d < 0 ? "var(--palette-red-0)" : d === 0 ? "var(--palette-green-0)" : "var(--palette-blue-0)");
const fmtDelta = (d: number) => `${d > 0 ? "+" : d < 0 ? "-" : ""}${Math.abs(d)}h`;

export function OverviewTab({ requested = 300, booked = 150 }: { requested?: number; booked?: number }) {
  const stacked = useStacked();
  const delta = booked - requested;
  return (
    <div style={splitStyle(stacked, 24)}>
      <ActivitySidebar />

      {/* Right — individual Tile per section, highlight + content padding */}
      <RightColumn>

        <Tile tileStyle="highlight" padding="content">
          <SectionTitle title="Description" />
          <p style={{ ...body, color: "var(--palette-blue-2)" }}>test</p>
        </Tile>

        <Tile tileStyle="highlight" padding="content">
          <SectionTitle title="Match attributes" />
          <div style={label}>Skills</div>
          <Row gap={6}>
            {[1,2,3].map(i => (
              <span key={i} style={{ width: 12, height: 4, borderRadius: 2, background: i <= 1 ? "var(--palette-blue-0)" : "var(--palette-neutral-0)", display: "inline-block" }} />
            ))}
            <span style={body}>Ruby (Programming Language)</span>
          </Row>
        </Tile>

        <Tile tileStyle="highlight" padding="content">
          <SectionTitle title="Availability" />
          <div style={body}>28-09-2026 - 11-10-2026</div>
          <div style={label}>(M: 8, T: 8, W: 8, T: 6.5, F: 7.5, S: 0, S: 0)</div>
          <div style={label}>matching at least 40%</div>
          {/* Requested, booked and delta hours of the role */}
          <Divider orientation="horizontal" style={{ margin: "8px 0" }} />
          <div style={label}>Booked / Requested hours</div>
          <Row gap={12} style={{ alignItems: "baseline" }}>
            <span style={{ fontFamily: "var(--font-family)", fontSize: "var(--font-size-h4)", fontWeight: "var(--font-weight-regular)", color: "var(--palette-blue-0)", lineHeight: "125%" }}>{booked}/{requested}h</span>
            <span style={{ ...body, fontWeight: 700, color: deltaColor(delta) }}>Δ {fmtDelta(delta)}</span>
          </Row>
        </Tile>

        {/* Chats — panel padding, no internal header chrome */}
        <Tile tileStyle="highlight" padding="panel">
          <Accordion title="Chats (0)" size="body" defaultExpanded={false}>
            <div style={{ padding: "8px 0", ...label }}>No chats yet.</div>
          </Accordion>
        </Tile>

        <Tile tileStyle="highlight" padding="content">
          <SectionTitle title="Show Interest Questions" />
          {[
            { n: 1, q: "Are you working for ProFinda?" },
            { n: 2, q: "Do you have automation testing experience (Ruby, Ruby on Rails or Javascript)?" },
            { n: 3, q: "Do you have more than 5 years of experience on a similar role?" },
          ].map(({ n, q }) => (
            <div key={n}>
              <div style={bodyBold}>Question {n}</div>
              <div style={body}>{q}</div>
            </div>
          ))}
        </Tile>
      </RightColumn>
    </div>
  );
}

// ── Match card ────────────────────────────────────────────────────────────────

// ── Shared skill groups (used in both Matches and Shortlist) ─────────────────

const RUBY_SKILLS: SkillGroup[] = [
  {
    label: "Essential skills",
    count: "1/1",
    skills: [{ name: "Ruby (Programming Language)", requiredProficiency: "intermediate", profileProficiency: "advanced" }],
  },
];

const RUBY_SKILLS_EXPANDED: SkillGroup[] = [
  {
    label: "Supporting skills",
    count: "2/3",
    skills: [
      { name: "Ruby on Rails",  requiredProficiency: "basic",        profileProficiency: "intermediate" },
      { name: "RSpec",          requiredProficiency: "basic",        profileProficiency: "basic" },
      { name: "JavaScript",     requiredProficiency: "intermediate", profileProficiency: undefined, missing: true },
    ],
  },
];

// ── Match data ────────────────────────────────────────────────────────────────

type MatchEntry = { name: string; initials: string; title: string; match: number; avail: number };

const MATCHES: MatchEntry[] = [
  { name: "Sharanya Ramesh -1qa", initials: "SR", title: "Integrations Developer",             match: 74, avail: 100 },
  { name: "Orval Denesik",        initials: "OD", title: "Internal Auditor, Analyst",          match: 73, avail: 100 },
  { name: "Radek Wojnarowski",    initials: "RW", title: "Home Office Business Analyst",       match: 73, avail: 100 },
  { name: "Manuel Lopez+1",       initials: "ML", title: "QA Engineer, English, Spanish",      match: 72, avail: 100 },
  { name: "Manuel Lopez",         initials: "ML", title: "QA Engineer, Consultant",            match: 72, avail: 60  },
  { name: "John Doe",             initials: "JD", title: "Software Engineer, English",         match: 72, avail: 100 },
  { name: "Spencer Harmon",       initials: "SH", title: "Business Process Manager/Team Lead", match: 71, avail: 60  },
  { name: "Frank Sinatra",        initials: "FS", title: "Senior Ruby Developer, Operations",  match: 70, avail: 100 },
];

// ── Vacancies booked block (top of the Matches and Shortlist sidebars) ─────────
// The datapoints of the Overview's Availability block, per vacancy: who is booked, booked / requested hours and a progress bar, with the role's
// total Delta (booked − requested) at the right of the title. Delta: negative red-0, 0h green-0, positive neutral. The bar is green-0 once the
// vacancy is fully booked, orange-3 while hours are missing.

export type VacancyBooking = { people: string[]; requested: number; booked: number };
export const VAC_NOT_BOOKED: VacancyBooking[] = [{ people: [], requested: 300, booked: 0 }];
export const VAC_PARTIAL:    VacancyBooking[] = [{ people: ["Charlie Parker"], requested: 300, booked: 150 }];
export const VAC_FULL:       VacancyBooking[] = [{ people: ["Charlie Parker", "Sarah Mitchell"], requested: 300, booked: 300 }];

function VacanciesBooked({ vacancies }: { vacancies: VacancyBooking[] }) {
  const stacked = useStacked();   // in a side panel the bar is red (not orange) while hours are missing, like the delta next to it
  const delta = vacancies.reduce((n, v) => n + v.booked - v.requested, 0);
  const bookedCount = vacancies.filter(v => v.people.length > 0).length;
  return (
    <Tile tileStyle={stacked ? "selected" : "highlight"} padding="content" style={stacked ? TINTED_TILE_PADDING : undefined}>
      <Between style={{ alignItems: "baseline" }}>
        <span style={{ ...bodyBold, fontSize: "var(--font-size-h5)", lineHeight: "125%" }}>Vacancies booked {bookedCount}/{vacancies.length}</span>
        <span style={{ ...bodyBold, fontSize: "var(--font-size-h5)", lineHeight: "125%", color: deltaColor(delta) }}>Δ {fmtDelta(delta)}</span>
      </Between>
      {vacancies.map((v, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Between style={{ alignItems: "flex-start", gap: 12 }}>
            <span style={body}>Vacancy #{i + 1}{v.people.length > 0 ? `: ${v.people.join(", ")}` : ""}</span>
            <span style={{ ...body, whiteSpace: "nowrap" }}>{v.booked}/{v.requested}h</span>
          </Between>
          <ProgressLinear value={Math.round((v.booked / v.requested) * 100)} color={v.booked >= v.requested ? "var(--palette-green-0)" : stacked ? "var(--palette-red-0)" : "var(--palette-orange-3)"} />
        </div>
      ))}
    </Tile>
  );
}

/** The coloured block of the Matches and Shortlist sidebars: Vacancies booked (first accordion, open, the role's Delta at its right), Role details, Matches distribution
 *  (profiles icon and count at the right) and Match attributes (info icon). In a side panel the vacancies block sits above the search row instead, so it is left out here. */
function RoleSummary({ vacancies }: { vacancies: VacancyBooking[] }) {
  const stacked = useStacked();
  const delta = vacancies.reduce((n, v) => n + v.booked - v.requested, 0);
  const bookedCount = vacancies.filter(v => v.people.length > 0).length;
  return (
    <SideModule title="Role summary">
      {!stacked && (
        <>
          <Section title={`Vacancies booked ${bookedCount}/${vacancies.length}`} defaultExpanded
            actions={<span style={{ ...bodyBold, whiteSpace: "nowrap", color: deltaColor(delta) }}>Δ {fmtDelta(delta)}</span>}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "4px 0 8px" }}>
              {vacancies.map((v, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <Between style={{ alignItems: "flex-start", gap: 12 }}>
                    <span style={body}>Vacancy #{i + 1}{v.people.length > 0 ? `: ${v.people.join(", ")}` : ""}</span>
                    <span style={{ ...body, whiteSpace: "nowrap" }}>{v.booked}/{v.requested}h</span>
                  </Between>
                  <ProgressLinear value={Math.round((v.booked / v.requested) * 100)} color={v.booked >= v.requested ? "var(--palette-green-0)" : "var(--palette-orange-3)"} />
                </div>
              ))}
            </div>
          </Section>
          <Divider orientation="horizontal" />
        </>
      )}
      <Section title="Role details" defaultExpanded={false} />
      <Divider orientation="horizontal" />
      <Section title="Matches distribution" defaultExpanded={false}
        actions={<Row gap={6}><Icon name="profile" size={16} /><span style={bodyBold}>132</span></Row>} />
      <Divider orientation="horizontal" />
      <Section title="Match attributes" defaultExpanded={false} actions={<Icon name="info" size={16} />} />
    </SideModule>
  );
}

// ── Languages (SP-13219) ──────────────────────────────────────────────────────
// The Languages filter is its own accordion of the sidebar's Filters module (after More filters / Shortlist filters), not part of them: the count at the title, a clear icon at the
// right, and inside one block per language (Native or a minimum level per skill). The matches' languages are a line on their cards.

const FILTER_LANGUAGES = ["English", "Spanish", "French", "German", "Polish", "Dutch", "Japanese"];
const lv = (g: string, r: string, w: string, s: string) => ({ general: g, reading: r, writing: w, speaking: s });
const LANGUAGES_OF: Record<string, LanguageEntry[]> = {
  "Sharanya Ramesh -1qa": [{ language: "English", levels: lv("C1", "C1", "C1", "C2") }, { language: "Spanish", levels: lv("B1", "B2", "B1", "B1") }],
  "Orval Denesik":        [{ language: "English", native: true }, { language: "German", levels: lv("B2", "B2", "B1", "B2") }],
  "Radek Wojnarowski":    [{ language: "Polish", native: true }, { language: "English", levels: lv("C1", "C1", "C1", "C1") }],
  "Manuel Lopez+1":       [{ language: "Spanish", native: true }, { language: "English", levels: lv("B2", "C1", "B2", "B2") }],
  "Manuel Lopez":         [{ language: "Spanish", native: true }, { language: "English", levels: lv("B1", "B2", "B1", "B1") }],
  "John Doe":             [{ language: "English", native: true }],
  "Spencer Harmon":       [{ language: "English", native: true }, { language: "French", levels: lv("A2", "B1", "A1", "A2") }],
  "Frank Sinatra":        [{ language: "English", native: true }, { language: "Spanish", levels: { reading: "B1" } }],
  "Jane Doe":             [{ language: "English", levels: lv("C2", "C2", "C2", "C2") }, { language: "Spanish", levels: lv("B2", "B2", "B1", "B2") }],
  "Alexandra Danish":     [{ language: "Dutch", native: true }, { language: "English", levels: lv("C1", "C1", "B2", "C1") }],
};
const languagesLine = (name: string) => LANGUAGES_OF[name] ? <LanguageLevels languages={LANGUAGES_OF[name]} /> : undefined;

function LanguagesSection() {
  const [rows, setRows] = useState<LanguageFilterRow[]>([]);
  return (
    <Section
      title={`Languages${rows.length ? ` (${rows.length})` : ""}`} defaultExpanded={false}
      actions={rows.length ? <Button kind="iconTertiary" size="small" title="Clear languages" onClick={() => setRows([])}><Icon name="filter-clean" size={16} /></Button> : undefined}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "4px 0" }}>
        <LanguageFilter rows={rows} onChange={setRows} languageOptions={FILTER_LANGUAGES} layout="stacked" />
        <div><Button kind="link" size="regular" onClick={() => setRows([...rows, addLanguageRow()])}><Icon name="add" size={16} />Add language</Button></div>
      </div>
    </Section>
  );
}

// ── Matches tab ───────────────────────────────────────────────────────────────

export function MatchesTab({ vacancies = VAC_NOT_BOOKED }: { vacancies?: VacancyBooking[] }) {
  const stacked = useStacked();
  const [avail, setAvail] = useState(40);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [search, setSearch] = useState("");

  return (
    <div style={splitStyle(stacked, 16)}>

      {/* Left filter sidebar — two Tile selected content blocks */}
      <SideColumn>

        {/* Side by side, Vacancies booked is the first accordion of the coloured block; in a side panel it sits right above the search row instead (below) */}
        <RoleSummary vacancies={vacancies} />

        {/* Bottom block — Filters: white background = highlight */}
        <SideModule title="Filters" tileStyle="highlight" inlineTitle="Filters" actions={
            <Row gap={6}>
              <span style={label}>Auto refresh</span>
              <div
                onClick={() => setAutoRefresh(v => !v)}
                style={{ width: 32, height: 18, borderRadius: 9, background: autoRefresh ? "var(--palette-primary-0)" : "var(--palette-neutral-0)", position: "relative", cursor: "pointer", flexShrink: 0, transition: "background 0.2s" }}
              >
                <div style={{ width: 14, height: 14, borderRadius: "50%", background: "white", position: "absolute", right: autoRefresh ? 2 : undefined, left: autoRefresh ? undefined : 2, top: 2, transition: "left 0.2s, right 0.2s" }} />
              </div>
            </Row>
          }>

          <Section title="Availability" defaultExpanded>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "4px 0" }}>
              <div style={label}>Daily availability requirement by (at least):</div>
              <Row gap={6}>
                <input value={avail} onChange={e => setAvail(Number(e.target.value))} style={{ width: 44, height: 28, border: "1px solid var(--palette-neutral-0)", borderRadius: 4, padding: "0 6px", fontFamily: "var(--font-family)", fontSize: 13 }} />
                <span style={label}>%</span>
                <SliderNumber value={avail} onChange={setAvail} min={0} max={100} />
              </Row>
              {/* Warning — default (neutral-2) for contrast against white parent */}
              <Tile tileStyle="default" padding="panel">
                <Row gap={6} style={{ alignItems: "flex-start" }}>
                  <Icon name="warning" size={14} />
                  <span style={{ ...label, color: "var(--palette-orange-1)" }}>
                    Adjusting the percentage too low may result in too many matches.
                  </span>
                </Row>
              </Tile>
              <div style={label}>28-09-2026 - 11-10-2026</div>
              <div style={label}>(M: 8, T: 8, W: 8, T: 6.5, F: 7.5, S: 0, S: 0)</div>
              <div style={label}>matching at least {avail}%</div>
              <a href="#" style={link}>Edit availability requirements</a>
            </div>
          </Section>

          <Divider orientation="horizontal" />
          <Section title="Activity filters" defaultExpanded={false} />
          <Divider orientation="horizontal" />
          <Section title="More filters" defaultExpanded={false}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "4px 0" }}>
              <div style={label}>Your attitude</div>
              {["Negative","Positive"].map(opt => (
                <Row key={opt} gap={8}>
                  <input type="radio" name="attitude" style={{ accentColor: "var(--palette-primary-0)" }} />
                  <span style={body}>{opt}</span>
                </Row>
              ))}
              <Divider orientation="horizontal" />
              <div style={label}>Day Rate</div>
              <SliderNumber value={260} onChange={() => {}} min={20} max={500} />
              <div style={label}>Min 20 - Max 500</div>
              <Divider orientation="horizontal" />
              <div style={label}>Business Unit</div>
              {["Accounting","Automobile","BU1","BU2","Dadwa"].map(bu => (
                <Row key={bu} gap={8}>
                  <input type="checkbox" style={{ accentColor: "var(--palette-primary-0)" }} />
                  <span style={body}>{bu}</span>
                </Row>
              ))}
            </div>
          </Section>

          <Divider orientation="horizontal" />
          <LanguagesSection />

          {/* Cancel only shown when auto-refresh is OFF */}
          {!autoRefresh && (
            <Button kind="secondary" size="regular">Cancel</Button>
          )}
        </SideModule>
      </SideColumn>

      {/* Right — search bar + match cards */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
        {stacked && <VacanciesBooked vacancies={vacancies} />}
        <Row gap={8} style={{ marginBottom: 4 }}>
          <div style={{ width: 220 }}>
            <InputSearch value={search} onChange={e => setSearch(e.target.value)} placeholder="Search" />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, height: 36, border: "1px solid var(--palette-neutral-0)", borderRadius: "var(--radius-md)", padding: "0 10px", background: "white", cursor: "pointer" }}>
            <span style={body}>Skills &amp; Attrs</span>
            <Icon name="chevron-down" size={14} />
          </div>
          <span style={{ ...label, marginLeft: 4 }}>1 - {MATCHES.length} of 118 matches</span>
          <ResultsActions />
        </Row>
        {MATCHES.filter(m => m.name.toLowerCase().includes(search.toLowerCase())).map(m => (
          <Card
            key={m.name}
            variant="match"
            name={m.name}
            initials={m.initials}
            jobTitle={m.title}
            matchPercent={m.match}
            availabilityPercent={m.avail}
            skillGroups={RUBY_SKILLS}
            expandedSkillGroups={RUBY_SKILLS_EXPANDED}
            languages={languagesLine(m.name)}
            actions={{
              step: "not-shortlisted",
              onShortlist: () => {},
              onFillBook: () => {},
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ── Vacancies tab ─────────────────────────────────────────────────────────────

export function VacanciesTab() {
  const stacked = useStacked();
  return (
    <div style={splitStyle(stacked, 24)}>
      <ActivitySidebar />
      <RightColumn>
        <Between>
          <span style={label}>1 vacancy</span>
          <Button kind="secondary" size="regular">Close Vacancies</Button>
        </Between>
        {/* Vacancy card — highlight + content padding */}
        <Tile tileStyle="highlight" padding="content">
          <span style={bodyBold}>Vacancy #1</span>
          <div style={{ ...label, marginBottom: 4 }}>Reason to close</div>
          {/* Dropdown input */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 40, border: "1px solid var(--palette-neutral-0)", borderRadius: "var(--radius-md)", padding: "0 12px", background: "white", cursor: "pointer" }}>
            <span style={{ ...body, color: "var(--palette-blue-2)" }}></span>
            <Icon name="chevron-down" size={16} />
          </div>
        </Tile>
      </RightColumn>
    </div>
  );
}

// ── History tab ───────────────────────────────────────────────────────────────

type HistoryEntry = {
  actor: string; actorEmail: string; actorInitials: string; action: string;
  detail?: string; subject?: string; subjectInitials?: string; subjectEmail?: string;
  skillChange?: boolean;
};

const HISTORY: HistoryEntry[] = [
  { actor: "Spencer Harmon", actorEmail: "admin@example.net",              actorInitials: "SH", action: "Created owner, 25-09-2026, 14:39",   detail: "Owner created",    subject: "Alexandra Jane Doe D", subjectInitials: "AD", subjectEmail: "alexandra.poane+500@profinda.com" },
  { actor: "Spencer Harmon", actorEmail: "admin@example.net",              actorInitials: "SH", action: "Created assignee, 25-09-2026, 14:39", detail: "Assignee created", subject: "Alexandra Jane Doe D", subjectInitials: "AD", subjectEmail: "alexandra.poane+500@profinda.com" },
  { actor: "Spencer Harmon", actorEmail: "admin@example.net",              actorInitials: "SH", action: "Created owner, 25-09-2026, 14:39",   detail: "Owner created",    subject: "Spencer Harmon",       subjectInitials: "SH", subjectEmail: "admin@example.net" },
  { actor: "Spencer Harmon", actorEmail: "admin@example.net",              actorInitials: "SH", action: "Created activity, 25-09-2026, 14:39", detail: "Activity created", subject: "Spencer Harmon",       subjectInitials: "SH", subjectEmail: "admin@example.net" },
  { actor: "Spencer Harmon", actorEmail: "admin@example.net",              actorInitials: "SH", action: "Edited activity, 25-09-2026, 14:39",  detail: "Skills",           skillChange: true },
];

export function HistoryTab() {
  const stacked = useStacked();
  return (
    <div style={splitStyle(stacked, 16)}>

      {/* Left — white background = highlight, content padding */}
      <Tile tileStyle="highlight" padding="content" style={sideStyle(stacked)}>
        <Accordion title="Filters" size="body" defaultExpanded>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: "4px 0" }}>
            {[
              { lbl: "Initiator",      icon: "chevron-down" as const },
              { lbl: "Event type",     icon: "chevron-down" as const },
              { lbl: "Created after",  icon: "calendar" as const },
              { lbl: "Created before", icon: "calendar" as const },
            ].map(f => (
              <div key={f.lbl}>
                <div style={{ ...label, marginBottom: 4 }}>{f.lbl}</div>
                <div style={{ height: 36, border: "1px solid var(--palette-neutral-0)", borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 10px", background: "white" }}>
                  <span />
                  <Icon name={f.icon} size={14} />
                </div>
              </div>
            ))}
          </div>
        </Accordion>
      </Tile>

      {/* Right — activity feed */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
        {/* Latest dropdown */}
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 32, padding: "0 12px", border: "1px solid var(--palette-neutral-0)", borderRadius: "var(--radius-md)", background: "white", cursor: "pointer", alignSelf: "flex-start" }}>
          <span style={body}>Latest</span>
          <Icon name="chevron-down" size={14} />
        </div>

        {HISTORY.map((entry, i) => (
          // Each entry — highlight tile, content padding
          <Tile key={i} tileStyle="highlight" padding="content">
            <Between>
              <WorkforceMember variant="small-2lines" name={entry.actor} initials={entry.actorInitials} email={entry.actorEmail} />
              <span style={label}>{entry.action}</span>
            </Between>
            {entry.detail && <div style={label}>{entry.detail}</div>}
            {entry.subject && (
              <WorkforceMember variant="small-2lines" name={entry.subject} initials={entry.subjectInitials!} email={entry.subjectEmail} />
            )}
            {entry.skillChange && (
              // Nested tile — default + panel padding for the change detail block
              <Tile tileStyle="default" padding="panel">
                <div style={{ ...label, marginBottom: 6 }}>After</div>
                <Row gap={8}>
                  <PillSimple label="Essential" size="small" bg="var(--palette-neutral-1)" />
                  {[1,2,3].map(j => (
                    <span key={j} style={{ width: 12, height: 4, borderRadius: 2, background: j <= 1 ? "var(--palette-blue-0)" : "var(--palette-neutral-0)", display: "inline-block" }} />
                  ))}
                  <span style={body}>Ruby (Programming Language)</span>
                  <PillSimple label="Added" size="small" bg="var(--palette-green-2)" color="var(--palette-green-0)" />
                </Row>
              </Tile>
            )}
          </Tile>
        ))}
      </div>
    </div>
  );
}

// ── Shortlist tab ─────────────────────────────────────────────────────────────

type ShortlistEntry = {
  id: string;
  name: string; initials: string; title: string; addedBy: string;
  match: number; avail: number;
};

const SHORTLIST: ShortlistEntry[] = [
  { id: "s1", name: "Sharanya Ramesh -1qa", initials: "SR", title: "Integrations Developer",      addedBy: "Spencer Harmon", match: 74, avail: 100 },
  { id: "s2", name: "Jane Doe",             initials: "JD", title: "QA Engineer, English, Spanish", addedBy: "Spencer Harmon", match: 71, avail: 93  },
  { id: "s3", name: "Alexandra Danish",     initials: "AD", title: "Sales Intern",                 addedBy: "Spencer Harmon", match: 71, avail: 93  },
];

// IPS Card handles expand/collapse, Approve/Reject via ResourcingStep prop.
// step mapping: "shortlisted" → "shortlisted-reviewer", "approved"/"rejected" → shown via revert
type CardStatus = "shortlisted" | "approved" | "rejected";

function shortlistStep(status: CardStatus): import("../../components/card/card").ResourcingStep {
  if (status === "approved") return "booked";
  if (status === "rejected") return "declined";
  return "shortlisted-reviewer";
}

export function ShortlistTab({ vacancies = VAC_PARTIAL }: { vacancies?: VacancyBooking[] }) {
  const stacked = useStacked();
  const [statuses, setStatuses] = useState<Record<string, CardStatus>>(
    Object.fromEntries(SHORTLIST.map(e => [e.id, "shortlisted"]))
  );
  const [search, setSearch]           = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);

  const setStatus = (id: string, s: CardStatus) =>
    setStatuses(prev => ({ ...prev, [id]: s }));

  const filtered = SHORTLIST.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={splitStyle(stacked, 16)}>

      {/* ── Left sidebar ────────────────────────────────────────────────── */}
      <SideColumn>

        {/* Side by side, Vacancies booked is the first accordion of the coloured block; in a side panel it sits right above the search row instead (below) */}
        <RoleSummary vacancies={vacancies} />

        {/* Review module */}
        <SideModule title="Review" tileStyle="highlight" inlineTitle="Review:" actions={<Button kind="link" size="small">Add Reviewer</Button>}>
          <div style={{ display: "flex", gap: 4, margin: "4px 0 8px" }}>
            <Avatar initials="RV" size="small" />
          </div>
          <Button kind="primary" size="regular" style={{ width: "100%" }}>
            Set review deadline
          </Button>
        </SideModule>

        {/* Filters */}
        <SideModule title="Filters" tileStyle="highlight" inlineTitle="Filters" actions={
            <Row gap={6}>
              <span style={label}>Auto refresh</span>
              <div
                onClick={() => setAutoRefresh(v => !v)}
                style={{ width: 32, height: 18, borderRadius: 9, background: autoRefresh ? "var(--palette-primary-0)" : "var(--palette-neutral-0)", position: "relative", cursor: "pointer", flexShrink: 0, transition: "background 0.2s" }}
              >
                <div style={{ width: 14, height: 14, borderRadius: "50%", background: "white", position: "absolute", right: autoRefresh ? 2 : undefined, left: autoRefresh ? undefined : 2, top: 2, transition: "left 0.2s, right 0.2s" }} />
              </div>
            </Row>
          }>

          <Section title="Shortlist filters" defaultExpanded>
            <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: "8px 0" }}>

              <div>
                <div style={{ ...label, marginBottom: 4 }}>Main Position Start Date</div>
                <div style={{ height: 36, border: "1px solid var(--palette-neutral-0)", borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 10px", background: "white" }}>
                  <span /><Icon name="calendar" size={14} />
                </div>
              </div>

              <div>
                <div style={{ ...label, marginBottom: 4 }}>Skills</div>
                <div style={{ height: 36, border: "1px solid var(--palette-neutral-0)", borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 10px", background: "white" }}>
                  <span /><Icon name="chevron-down" size={14} />
                </div>
              </div>

              {[
                { lbl: "Business Unit",  opts: ["Accounting", "Automobile", "BU1", "BU2", "Dadwa"] },
                { lbl: "Grade",          opts: ["123", "Analyst", "Consultant", "CTO", "Director"] },
                { lbl: "Talent Pool",    opts: ["Admin's pool", "Manager's pool", "Workforce pool"] },
                { lbl: "Clients",        opts: ["A", "AEG"] },
              ].map(({ lbl, opts }) => (
                <div key={lbl}>
                  <div style={{ ...label, marginBottom: 6 }}>{lbl}</div>
                  {opts.map(opt => (
                    <Row key={opt} gap={8} style={{ marginBottom: 6 }}>
                      <input type="checkbox" style={{ accentColor: "var(--palette-primary-0)", flexShrink: 0 }} />
                      <span style={body}>{opt}</span>
                    </Row>
                  ))}
                  {opts.length >= 4 && (
                    <Button kind="link" size="small">Show more</Button>
                  )}
                </div>
              ))}
            </div>
          </Section>

          <Divider orientation="horizontal" />
          <LanguagesSection />

          {!autoRefresh && <Button kind="secondary" size="regular">Cancel</Button>}
        </SideModule>
      </SideColumn>

      {/* ── Right: toolbar + cards ───────────────────────────────────────── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
        {stacked && <VacanciesBooked vacancies={vacancies} />}

        <Row gap={8} style={{ marginBottom: 4 }}>
          {/* Search */}
          <div style={{ width: 220 }}>
            <InputSearch value={search} onChange={e => setSearch(e.target.value)} placeholder="Search" />
          </div>

          {/* Skills & Attrs — body-selected + sort icon on right */}
          <button style={{ display: "flex", alignItems: "center", gap: 6, height: 36, border: "1px solid var(--palette-neutral-0)", borderRadius: "var(--radius-md)", padding: "0 10px", background: "white", cursor: "pointer", fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 700, color: "var(--palette-blue-0)" }}>
            Skills &amp; Attrs
            <Icon name="sort" size={14} />
          </button>

          {/* Count */}
          <span style={{ ...label, whiteSpace: "nowrap" }}>{filtered.length} shortlists</span>

          {/* Right actions: note / list toggle + icon buttons */}
          <ResultsActions />
        </Row>

        {filtered.map(entry => (
          <Card
            key={entry.id}
            variant="match"
            name={entry.name}
            initials={entry.initials}
            jobTitle={entry.title}
            matchPercent={entry.match}
            availabilityPercent={entry.avail}
            skillGroups={RUBY_SKILLS}
            expandedSkillGroups={RUBY_SKILLS_EXPANDED}
            languages={languagesLine(entry.name)}
            actions={{
              step: shortlistStep(statuses[entry.id]),
              onApprove: () => setStatus(entry.id, "approved"),
              onReject:  () => setStatus(entry.id, "rejected"),
              onRevert:  () => setStatus(entry.id, "shortlisted"),
            }}
          />
        ))}
      </div>
    </div>
  );
}

/** The Interested tab (not built yet) */
export function InterestedTab() {
  return (
    <Tile tileStyle="highlight" padding="content" style={{ textAlign: "center" }}>
      <div style={{ ...label, padding: "32px 0" }}>Interested — not yet built</div>
    </Tile>
  );
}
