// BookingEnginePreferencesSidePanel — Booking Module preferences
// Width: 400px, view settings for the Booking Engine.
//
// Structure (same as the other IPS side panels, e.g. Table properties):
//   Header: "Booking Module preferences" (Header size content) + close icon button
//   Section "Calendar":                         Switch "Show work week", Switch "Show misalignments"
//   Divider
//   Section "Bookings visibility in Workforce views":
//                                               Toggle "Current zoom | All" + info note
//   Sticky footer (Actions variant sticky-panel): Done
//
// Behaviour (like the Booking Engine table properties): every change goes straight to the host
// through `onChange` — the calendar follows live. "Done" (and the close icon, backdrop or ESC) just closes.

import React, { useEffect, useState } from "react";
import { SidePanel } from "./side_panel";
import css from "./side_panel.module.scss";
import { Header }  from "../header/header";
import { Icon }    from "../icon/icon";
import { Button }  from "../button/button";
import { Divider } from "../divider/divider";
import { Switch }  from "../switch/switch";
import { Toggle }  from "../toggle/toggle";
import { Actions } from "../actions/actions";

// ── Types ─────────────────────────────────────────────────────────────────────

/** Which bookings the Workforce views draw: only what the current zoom covers, or all of them (capped by the limits set in config) */
export type BookingsVisibility = "current-zoom" | "all";

export type BookingEnginePreferences = {
  /** Calendar: hide weekends */
  showWorkWeek:      boolean;
  /** Calendar: highlight misalignments between roles and bookings */
  showMisalignments: boolean;
  /** Workforce views: how many bookings are shown */
  bookingsVisibility: BookingsVisibility;
};

export const DEFAULT_BOOKING_ENGINE_PREFERENCES: BookingEnginePreferences = {
  showWorkWeek:       false,
  showMisalignments:  true,
  bookingsVisibility: "current-zoom",
};

export type BookingEnginePreferencesSidePanelProps = {
  open:    boolean;
  onClose: () => void;
  /** Applied preferences (defaults to DEFAULT_BOOKING_ENGINE_PREFERENCES) */
  preferences?: BookingEnginePreferences;
  /** Called on every change: the host applies it straight away, there is no Apply button */
  onChange?: (preferences: BookingEnginePreferences) => void;
};

// ── Typography ────────────────────────────────────────────────────────────────

const h5: React.CSSProperties = {
  fontFamily: "var(--font-family)", fontSize: 16, fontWeight: 600,
  color: "var(--palette-blue-0)", lineHeight: "125%",
};
const labelMuted: React.CSSProperties = {
  fontFamily: "var(--font-family)", fontSize: 12, fontWeight: 400,
  color: "var(--palette-blue-2)", lineHeight: "150%",
};

// ── Main component ────────────────────────────────────────────────────────────

export function BookingEnginePreferencesSidePanel({
  open,
  onClose,
  preferences = DEFAULT_BOOKING_ENGINE_PREFERENCES,
  onChange,
}: BookingEnginePreferencesSidePanelProps) {
  const [prefs, setPrefs] = useState<BookingEnginePreferences>(preferences);

  // Reopening shows what is applied
  useEffect(() => {
    if (open) setPrefs(preferences);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const update = (patch: Partial<BookingEnginePreferences>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    onChange?.(next);
  };

  return (
    <SidePanel open={open} onClose={onClose} width={400}>
      <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>

        <div className={css.content} style={{ padding: "24px 24px 0", display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Header size="content" title="Booking Module preferences" />
            <Button kind="iconTertiary" size="regular" title="Close" onClick={onClose}>
              <Icon name="cross" size={16} />
            </Button>
          </div>

          {/* Calendar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={h5}>Calendar</span>
            <Switch
              checked={prefs.showWorkWeek}
              onChange={v => update({ showWorkWeek: v })}
              label="Show work week"
              showLabel
              layout="horizontal-left"
            />
            <Switch
              checked={prefs.showMisalignments}
              onChange={v => update({ showMisalignments: v })}
              label="Show misalignments"
              showLabel
              layout="horizontal-left"
            />
          </div>

          <Divider orientation="horizontal" margins />

          {/* Bookings visibility in Workforce views */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={h5}>Bookings visibility in Workforce views</span>
            <Toggle
              label="Bookings visibility in Workforce views"
              options={[
                { value: "current-zoom", label: "Current zoom" },
                { value: "all",          label: "All" },
              ]}
              value={prefs.bookingsVisibility}
              onChange={v => update({ bookingsVisibility: v as BookingsVisibility })}
            />
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Icon name="info" size={16} style={{ color: "var(--palette-blue-2)", flexShrink: 0 }} />
              <span style={labelMuted}>'All' is restricted by the limits specified in config</span>
            </div>
          </div>

          <div style={{ height: 16 }} />
        </div>

        <Actions
          variant="sticky-panel"
          rightActions={[{ label: "Done", variant: "primary", onClick: onClose }]}
        />

      </div>
    </SidePanel>
  );
}
