// BookingCell — Figma node 2001:502059 (Input week with category 2)
// Source: Tax 2025 Workshop — cGiQ5fBm2a4UqHye7JmeoB
//
// Cell: 39×51px, column layout, gap 4px, padding 0 0 0 2px
// Structure: top spacer (flex:1) | Input box (number centered) | Category dots | bottom spacer (flex:1)
//
// States:
//   default:       white bg, left border 1px #CFDAF7
//   hover:         rgba(0,0,0,0.04) bg, input gets bordered box
//   focused:       white bg, 2px #0C1457 outer border, input gets #E7F9FE bg + cursor
//   read-only:     neutral-2 bg, no interaction (engagement aggregate rows)
//   deadline:      red 2px bottom line on cell (role deadline marker)
//
// Category dots: 6×6px circles, colour = booking category
//   Blue:   #94B7EF (booking-blue)
//   Red:    booking-red
//   Purple: booking-purple
//   Empty:  transparent (neutral-1 bg)

import React, { useState } from "react";
import css from "./booking_cell.module.scss";
import classNames from "classnames";

// ── Types ─────────────────────────────────────────────────────────────────────

export type BookingCellCategory = "blue" | "red" | "purple" | "empty";
export type BookingCellState    = "default" | "read-only";
/**
 * Where the cell sits:
 *  default     the grid cell (white, left border)
 *  role        on a role's coloured band (the role pill's colour behind it): transparent cell, the number in a white box (still editable)
 *  engagement  on an engagement's coloured band: transparent cell, read-only white number without a box
 *  role-partial / engagement-partial  the same on the pale (partial) bands, which are translucent white: the number is dark (a white one could not be read), and a role's field has a visible border
 */
export type BookingCellTone = "default" | "role" | "engagement" | "role-partial" | "engagement-partial";

export type BookingCellProps = {
  /** Numeric value displayed in the cell */
  value: number | null;
  /** Category dot colour */
  category?: BookingCellCategory;
  /** Whether cell is read-only (engagement aggregate row — no editing) */
  readOnly?: boolean;
  /** Show red deadline marker at bottom */
  deadline?: boolean;
  /** Cell on a role / engagement coloured band (see BookingCellTone). Default: "default". */
  tone?: BookingCellTone;
  /**
   * The quiet field look (always the case on a band): the number sits in a field that is visible at rest, a shade lighter on hover and outlined in blue while editing.
   * With a category dot the cell has two areas: the field on top (edits the hours) and the whole bottom part with the dot, which can be a button of its own (onDotClick).
   */
  quiet?: boolean;
  /** Quiet cells: the bottom part (the category dot area) is clickable: it gets a hover effect and calls this */
  onDotClick?: () => void;
  /** Tooltip of the dot area when it is clickable (default "Open booking") */
  dotTitle?: string;
  /** Called when value changes */
  onChange?: (value: number) => void;
  className?: string;
};

const CATEGORY_COLORS: Record<BookingCellCategory, string> = {
  blue:   "#94B7EF",
  red:    "#F3A1B4",
  purple: "#E3A1F3",
  empty:  "transparent",
};

// ── Component ─────────────────────────────────────────────────────────────────

export function BookingCell({
  value,
  category = "empty",
  readOnly = false,
  deadline = false,
  tone = "default",
  quiet: quietProp = false,
  onDotClick,
  dotTitle = "Open booking",
  onChange,
  className,
}: BookingCellProps) {
  const quiet = quietProp || tone !== "default";
  const [hovered,  setHovered]  = useState(false);
  const [focused,  setFocused]  = useState(false);
  const [editing,  setEditing]  = useState(false);
  const [inputVal, setInputVal] = useState(value?.toString() ?? "");

  const handleFocus = () => { if (!readOnly) { setFocused(true); setEditing(true); setInputVal(value?.toString() ?? ""); } };
  const handleBlur  = () => {
    setFocused(false);
    setEditing(false);
    const n = parseInt(inputVal, 10);
    if (!isNaN(n)) onChange?.(n);
  };
  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === "Escape") (e.target as HTMLElement).blur();
  };

  if (quiet) {
    return (
      <div className={classNames(css.cell, css.quiet, readOnly && css.readOnly, deadline && css.deadline, tone === "role" && css.toneRole, tone === "engagement" && css.toneEngagement, tone === "role-partial" && css.toneRolePartial, tone === "engagement-partial" && css.toneEngagementPartial, className)}>
        {/* Top: the hours field */}
        <div className={css.top}>
          <div
            className={classNames(css.input, focused && css.inputFocused, !value && !focused && css.inputEmpty)}
            onClick={!readOnly && !editing ? handleFocus : undefined}
          >
            {editing && !readOnly ? (
              <input
                className={css.inputEl}
                value={inputVal}
                autoFocus
                onFocus={e => e.target.select()}
                onChange={e => setInputVal(e.target.value)}
                onBlur={handleBlur}
                onKeyDown={handleKey}
              />
            ) : (
              <span className={css.inputValue} onClick={handleFocus} tabIndex={readOnly ? -1 : 0} onFocus={handleFocus}>{value ?? ""}</span>
            )}
          </div>
        </div>

        {/* Bottom: the category dot and everything around it, a button of its own when onDotClick is given */}
        {category !== "empty" && (
          <div
            className={classNames(css.bottom, onDotClick && css.bottomClickable)}
            data-dot-zone
            role={onDotClick ? "button" : undefined}
            tabIndex={onDotClick ? 0 : undefined}
            title={onDotClick ? dotTitle : undefined}
            aria-label={onDotClick ? dotTitle : undefined}
            onClick={onDotClick}
            onKeyDown={onDotClick ? e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onDotClick(); } } : undefined}
          >
            <div className={css.dot} style={{ background: CATEGORY_COLORS[category] }} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={classNames(
        css.cell,
        readOnly  && css.readOnly,
        hovered && !readOnly  && !focused && css.hovered,
        focused  && css.focused,
        deadline && css.deadline,
        className,
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Top spacer */}
      <div className={css.spacer} />

      {/* Input box */}
      {/* The whole box opens the editor: an empty cell's value span has no size, so it could not be clicked */}
      <div
        className={classNames(css.input, hovered && !readOnly && !focused && css.inputHovered, focused && css.inputFocused)}
        onClick={!readOnly && !editing ? handleFocus : undefined}
      >
        {editing && !readOnly ? (
          <input
            className={css.inputEl}
            value={inputVal}
            autoFocus
            onFocus={e => e.target.select()}   // opens with the whole value selected: typing replaces it
            onChange={e => setInputVal(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKey}
          />
        ) : (
          <span
            className={css.inputValue}
            onClick={handleFocus}
            tabIndex={readOnly ? -1 : 0}
            onFocus={handleFocus}
          >
            {value ?? ""}
          </span>
        )}
      </div>

      {/* Category dot — only rendered for non-empty categories */}
      {category !== "empty" && (
        <div className={css.dots}>
          <div
            className={css.dot}
            style={{ background: CATEGORY_COLORS[category] }}
          />
        </div>
      )}

      {/* Bottom spacer */}
      <div className={css.spacer} />
    </div>
  );
}


// ── Summary cell ──────────────────────────────────────────────────────────────
// The cell of a summary row (a person's booked hours against what they can work): the whole cell is coloured, no dot and no field, and the text reads "booked/capacity h".
//   under (booked < capacity)  red-2    over (booked > capacity)  orange-2 with a red bar on top    full (booked = capacity)  green-2
// The metric sets the number, the colour always follows booked against capacity:
//   total-hours  "10h": the hours booked in the period (the title says how many of the capacity)
//   availability "30h": the hours still free (capacity - booked); negative when overbooked
//   utilization  "25%": the share of the capacity that is booked
export type BookingSummaryMetric = "total-hours" | "availability" | "utilization";

export type BookingSummaryCellProps = {
  /** Hours booked in the period of the cell */
  booked: number;
  /** Hours the person can work in it */
  capacity: number;
  /** What the number says (default total-hours) */
  metric?: BookingSummaryMetric;
  /** Show the number (default). Off for narrow cells (a Gantt zoomed out): just the colour, the title still tells. */
  text?: boolean;
  /** Weekend / non-working period: grey, no text */
  off?: boolean;
  className?: string;
};

export function BookingSummaryCell({ booked, capacity, metric = "total-hours", text = true, off = false, className }: BookingSummaryCellProps) {
  const state = off ? "off" : booked > capacity ? "over" : booked === capacity ? "full" : "under";
  return (
    <div
      className={classNames(css.summaryCell, css[`summary_${state}`], className)}
      title={off ? undefined : `${Math.round(booked * 10) / 10}h booked of ${capacity}h`}
    >
      {state === "over" && <span className={css.summaryBar} aria-hidden="true" />}
      {!off && text && <span className={css.summaryText}>
        {metric === "availability" ? `${Math.round((capacity - booked) * 10) / 10}h` : metric === "utilization" ? `${capacity ? Math.round((100 * booked) / capacity) : 0}%` : `${Math.round(booked * 10) / 10}h`}
      </span>}
    </div>
  );
}
