// FixMisalignmentsModal — "Fix misalignments", opened by the Fix button of the Misalignments side panel (Booking Engine).
// Figma: Missing hours challenge (xtnTudkEZpuxJoPDSN0xFJ), section "Fix modal" 850:145831.
//
// Two ways to fix the misalignments of a role:
//   Adjust Role's availability rules   the role's requested hours follow the bookings underneath (the role's cells take the booked hours)
//   Adjust bookings                    create bookings for the hours the role asks for and nobody is booked on yet (weeks where bookings exceed the request stay as they are)
//        assigned to  the same person already booked, or a different person from the Shortlist, the Matches or All resources
//
// The modal only collects the choice: the screen applies it (BookingEngineScreen, prop `fixMisalignments`).

import { useEffect, useState } from "react";

import { Modal } from "../../components/modal/modal";
import { Radio } from "../../components/radio/radio";
import { Tile } from "../../components/tile/tile";
import { Alert } from "../../components/alert/alert";
import { Input, InputSearch, InputSelect } from "../../components/input/input";
import { Toggle } from "../../components/toggle/toggle";
import { Table } from "../../components/table/table";
import type { TableColumn, TableRow } from "../../components/table/table";
import { WorkforceMember } from "../../components/workforce_member/workforce_member";

// ── Candidates (placeholder people) ───────────────────────────────────────────

type Candidate = TableRow & { name: string; email: string; initials: string; rank: string; match: number; avail: number };

const cand = (name: string, rank: string, match: number, avail: number): Candidate => ({
  id: name, name, email: `${name.toLowerCase().replace(/\s+/g, ".")}@profinda.com`,
  initials: name.split(" ").map(n => n[0]).join(""), rank, match, avail,
});

const SHORTLIST = [cand("Charlie Parker", "Senior", 60, 60), cand("Sarah Mitchell", "Senior", 58, 100), cand("James Anderson", "Senior", 55, 93)];
const MATCHES   = [cand("Charlie Parker", "Senior", 75, 95), cand("Mary Lee", "Senior", 75, 95), cand("Leslie Smith", "Junior", 60, 85), cand("Paul Cooper", "Junior", 50, 100)];
const ALL       = [...MATCHES, cand("Daniel Osei", "Senior", 40, 90), cand("Priya Nair", "Lead", 35, 70), cand("Tom Hughes", "Senior", 30, 100), cand("Aisha Khan", "Junior", 25, 80)];

type Source = "booked" | "shortlist" | "matches" | "all";

const body: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 400, color: "var(--palette-blue-0)", lineHeight: "150%" };
const bold20: React.CSSProperties = { fontFamily: "var(--font-family)", fontSize: 20, fontWeight: 600, color: "var(--palette-blue-0)", lineHeight: "125%" };

export type FixMisalignmentsChoice = { name: string; /** the person is already booked on the role: their booking is topped up instead of a new booking */ booked: boolean };

export type FixMisalignmentsModalProps = {
  open: boolean;
  onClose: () => void;
  /** People booked on the role (the "Already booked" list; shown as the vacancy with misalignments) */
  bookedWms: string[];
  /** Hours the role requests / hours booked on it, in total */
  requestedHours: number;
  bookedHours: number;
  /** Hours the role asks for in the weeks where less is booked / hours booked above the request in the other weeks */
  missingHours: number;
  excessHours: number;
  onAdjustRole: () => void;
  onAdjustBookings: (assignee: FixMisalignmentsChoice) => void;
};

export function FixMisalignmentsModal({ open, onClose, bookedWms, requestedHours, bookedHours, missingHours, excessHours, onAdjustRole, onAdjustBookings }: FixMisalignmentsModalProps) {
  const [mode, setMode] = useState<"role" | "bookings">("role");
  const [assignee, setAssignee] = useState<FixMisalignmentsChoice | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [source, setSource] = useState<Source>("booked");
  const [search, setSearch] = useState("");

  // Every time it opens: Adjust the role, the first booked person pre-selected
  useEffect(() => {
    if (!open) return;
    setMode("role"); setMenuOpen(false); setSource("booked"); setSearch("");
    setAssignee(bookedWms[0] ? { name: bookedWms[0], booked: true } : null);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const canBook = missingHours > 0;
  const list: Candidate[] = source === "booked" ? bookedWms.map(n => cand(n, "-", 0, 0)) : source === "shortlist" ? SHORTLIST : source === "matches" ? MATCHES : ALL;
  const rows = list.filter(c => !search.trim() || c.name.toLowerCase().includes(search.trim().toLowerCase()));

  const columns: TableColumn<Candidate>[] = source === "booked"
    ? [{ key: "name", header: "Already booked", renderCell: r => <WorkforceMember variant="small-1line" name={r.name} initials={r.initials} /> }]
    : [
      { key: "name", header: "WM", renderCell: r => <WorkforceMember variant="small-2lines" name={r.name} initials={r.initials} email={r.email} /> },
      { key: "rank", header: "Rank", width: "80px", renderCell: r => <span style={body}>{r.rank}</span> },
      { key: "match", header: "Match", width: "80px", renderCell: r => <span style={body}>{r.match}%</span> },
      { key: "avail", header: "Avail.", width: "80px", renderCell: r => <span style={body}>{r.avail}%</span> },
    ];

  const pick = (r: Candidate) => { setAssignee({ name: r.name, booked: source === "booked" || bookedWms.includes(r.name) }); setMenuOpen(false); };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Fix misalignments"
      width={720}
      leftActions={[{ label: "Cancel", variant: "secondary", onClick: onClose }]}
      rightActions={[mode === "role"
        ? { label: "Adjust role", variant: "primary", onClick: onAdjustRole }
        : { label: "Adjust bookings", variant: "primary", disabled: !assignee || !canBook, onClick: () => assignee && onAdjustBookings(assignee) }]}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Radio
            name="fix-mode" value="role" checked={mode === "role"} onChange={() => setMode("role")}
            label="Adjust Role's availability rules" subLabel="Role's requested hours and requested dates according to bookings"
          />
          <Radio
            name="fix-mode" value="bookings" checked={mode === "bookings"} onChange={() => setMode("bookings")}
            label="Adjust bookings" subLabel="according to Role's availability rules"
          />
        </div>

        {mode === "role" ? (
          <Tile tileStyle="default" padding="content">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div><div style={body}>Requested now</div><div style={bold20}>{requestedHours}h</div></div>
              <div><div style={body}>Requested after (= booked)</div><div style={bold20}>{bookedHours}h</div></div>
            </div>
          </Tile>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}>
              <Input label="Vacancy with duration misalignments" value={bookedWms.join(", ")} readOnly />
              <div style={{ position: "relative" }}>
                <InputSelect label="Create new bookings and assign them to" mandatory value={assignee?.name ?? ""} onClick={() => setMenuOpen(o => !o)} />
                {menuOpen && (
                  <>
                    <div style={{ position: "fixed", inset: 0, zIndex: 4 }} onClick={() => setMenuOpen(false)} />
                    <div style={{ position: "absolute", top: "calc(100% + 4px)", right: 0, width: 520, zIndex: 5, borderRadius: 8, boxShadow: "0 6px 16px rgba(27,72,195,0.2)" }}>
                      <Tile tileStyle="highlight" padding="content">
                        <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
                          <Toggle
                            options={[{ value: "booked", label: "Already booked" }, { value: "shortlist", label: "Shortlist" }, { value: "matches", label: "Matches" }, { value: "all", label: "All resources" }]}
                            value={source} onChange={v => setSource(v as Source)}
                          />
                          <InputSearch value={search} onChange={e => setSearch(e.target.value)} onClear={() => setSearch("")} placeholder="Search" />
                          <Table<Candidate> compact columns={columns} rows={rows} onRowClick={pick} />
                        </div>
                      </Tile>
                    </div>
                  </>
                )}
              </div>
            </div>
            {canBook
              ? <Alert type="general" layout="inline" message={`${missingHours}h will be booked in the weeks where the role asks for more than is booked${assignee?.booked ? `: they are added to ${assignee.name}'s booking.` : `: a new booking for ${assignee?.name ?? "the person you pick"}.`}${excessHours > 0 ? ` Weeks where bookings exceed the request (${excessHours}h) stay as they are: adjust the role for those.` : ""}`} />
              : <Alert type="warning" layout="inline" message={`Nothing to book: the role never asks for more than is already booked (${excessHours}h above the request). Adjust the role's availability rules instead.`} />}
          </>
        )}
      </div>
    </Modal>
  );
}
