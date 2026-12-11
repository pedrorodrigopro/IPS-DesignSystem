// Two-column screens inside a side panel: the left column goes on top, full width.
// A panel wraps its content in <StackedLayout>; the tab components read it with useStacked() and lay their columns out with splitStyle / sideStyle.

import { Children, Fragment, createContext, useContext } from "react";
import type { ReactNode } from "react";
import { Accordion } from "../components/accordion/accordion";
import { Tile } from "../components/tile/tile";
import { Divider } from "../components/divider/divider";
import { Header } from "../components/header/header";

const StackedContext = createContext(false);
/** True inside a stacked SideColumn: its accordions are only titles (the column itself is what collapses) */
const NestedContext = createContext(false);

/** Inside a panel the tiles are flat white blocks without inner padding, so their content lines up with the panel header (the Tile padding variables are zeroed for everything inside) */
const FLAT_TILES = { "--tile-padding-panel": "0px", "--tile-padding-content": "0px", "--tile-padding-screen": "0px" } as React.CSSProperties;

export const StackedLayout = ({ children }: { children: React.ReactNode }) => (
  <StackedContext.Provider value><div style={FLAT_TILES}>{children}</div></StackedContext.Provider>
);
export const useStacked = () => useContext(StackedContext);

/** The row of a two-column layout (left column + right column): a column when stacked */
export const splitStyle = (stacked: boolean, gap: number): React.CSSProperties =>
  ({ display: "flex", flexDirection: stacked ? "column" : "row", gap, alignItems: stacked ? "stretch" : "flex-start" });

/** The left column of a two-column layout: 296px wide, or full width on top when stacked */
export const sideStyle = (stacked: boolean): React.CSSProperties =>
  stacked ? { width: "100%" } : { width: 296, flexShrink: 0 };

/**
 * The left column of a two-column layout: 296px wide, or full width on top when stacked. What it holds are SideModules.
 */
export function SideColumn({ children, gap = 16 }: { children: React.ReactNode; gap?: number }) {
  return <div style={{ ...sideStyle(useStacked()), display: "flex", flexDirection: "column", gap }}>{children}</div>;
}

/**
 * One block of a side column. Side by side it is the plain Tile (`tileStyle`), with `inlineTitle` / `actions` as its first row when given.
 * In a side panel it is a tinted container (the blue "selected" Tile) whose header, an accordion titled `title` with `actions` at its right, is inside it:
 * the whole block collapses (closed to start with, 8px padding), and the accordions it holds (Section) are only titles.
 */
export function SideModule({ title, tileStyle = "selected", inlineTitle, actions, children }: {
  title: string; tileStyle?: "selected" | "highlight"; inlineTitle?: string; actions?: ReactNode; children?: ReactNode;
}) {
  if (!useStacked()) {
    return (
      <Tile tileStyle={tileStyle} padding="content">
        {(inlineTitle || actions) && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 700, color: "var(--palette-blue-0)", lineHeight: "115%" }}>{inlineTitle}</span>
            {actions}
          </div>
        )}
        {children}
      </Tile>
    );
  }
  return (
    <Tile tileStyle="selected" padding="panel" style={TINTED_TILE_PADDING}>
      <NestedContext.Provider value>
        <Accordion title={title} size="heading5" actions={actions}>{children}</Accordion>
      </NestedContext.Provider>
    </Tile>
  );
}

/**
 * An accordion of a side column. Side by side it is the Accordion. Inside a stacked (collapsible) SideColumn it is just a title with its content always shown,
 * so only the column collapses and the nesting stays flat.
 */
export function Section({ title, defaultExpanded = false, actions, children }: { title: string; defaultExpanded?: boolean; actions?: ReactNode; children?: ReactNode }) {
  if (!useContext(NestedContext)) return <Accordion title={title} size="body" defaultExpanded={defaultExpanded} actions={actions}>{children}</Accordion>;
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "4px 0" }}>
        <span style={{ fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 700, color: "var(--palette-blue-0)", lineHeight: "115%" }}>{title}</span>
        {actions}
      </div>
      {children && <div style={{ padding: "4px 0 8px" }}>{children}</div>}
    </div>
  );
}

/** Tinted tiles keep their own background and padding inside a panel (the rest of the panel's tiles are flat and without padding) */
export const TINTED_TILE_PADDING = { "--tile-padding-content": "16px", "--tile-padding-panel": "8px" } as React.CSSProperties;

/** A section title of a tab: heading 4 (Header content) on a screen, heading 5 (16px) in a side panel */
export function SectionTitle({ title }: { title: string }) {
  if (!useStacked()) return <Header size="content" title={title} />;
  return <span style={{ fontFamily: "var(--font-family)", fontSize: 16, fontWeight: 600, color: "var(--palette-blue-0)", lineHeight: "125%" }}>{title}</span>;
}

/** The right column of a two-column layout (the tab's sections): a plain column, with a horizontal divider between the sections in a side panel */
export function RightColumn({ children }: { children: ReactNode }) {
  const stacked = useStacked();
  const items = Children.toArray(children).filter(Boolean);
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
      {items.map((c, i) => <Fragment key={i}>{stacked && i > 0 && <Divider orientation="horizontal" />}{c}</Fragment>)}
    </div>
  );
}
