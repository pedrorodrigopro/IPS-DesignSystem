// BookingEnginePreferencesSidePanel stories — Booking Module preferences

import type { Meta, StoryFn } from "@storybook/react";
import { useState } from "react";
import {
  BookingEnginePreferencesSidePanel,
  DEFAULT_BOOKING_ENGINE_PREFERENCES,
  type BookingEnginePreferences,
} from "./booking_engine_preferences_side_panel";
import { Navbar } from "../navbar/navbar";
import { Button } from "../button/button";

const meta: Meta = {
  title: "Side Panels/Booking Engine Preferences",
  parameters: {
    layout: "fullscreen",
    viewport: { defaultViewport: "screen1440" },
    docs: {
      description: {
        component:
          "Booking Module preferences side panel. Width: 400px. Built on the IPS SidePanel: Header + close icon button, " +
          "Calendar section (Switch: Show work week, Show misalignments), Divider, " +
          "Bookings visibility in Workforce views (Toggle: Current zoom | All, with an info note), " +
          "sticky footer with Done. Every change is applied straight away through `onChange` (no Apply button); " +
          "Done, the close icon, the backdrop and ESC close the panel.",
      },
    },
  },
};

export default meta;

export const Default: StoryFn = () => {
  const [open, setOpen] = useState(true);
  const [prefs, setPrefs] = useState<BookingEnginePreferences>(DEFAULT_BOOKING_ENGINE_PREFERENCES);

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--palette-neutral-2)" }}>
      <Navbar activeId="booking" />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
        <p style={{ fontFamily: "var(--font-family)", fontSize: 14, color: "var(--palette-blue-2)" }}>
          Booking Module preferences side panel
        </p>
        <p style={{ fontFamily: "var(--font-family)", fontSize: 12, color: "var(--palette-blue-2)" }}>
          Work week: {prefs.showWorkWeek ? "on" : "off"} · Misalignments: {prefs.showMisalignments ? "on" : "off"} · Workforce bookings: {prefs.bookingsVisibility}
        </p>
        <Button kind="secondary" size="regular" onClick={() => setOpen(true)}>Open preferences</Button>
      </div>
      <BookingEnginePreferencesSidePanel
        open={open}
        onClose={() => setOpen(false)}
        preferences={prefs}
        onChange={setPrefs}
      />
    </div>
  );
};
