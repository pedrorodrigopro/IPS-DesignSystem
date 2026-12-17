import { default as default_2 } from 'react';
import { ForwardRefExoticComponent } from 'react';
import { JSX } from 'react';
import { ReactNode } from 'react';
import { RefAttributes } from 'react';
import { SVGProps } from 'react';

export declare const Accordion: ({ title, size, children, defaultExpanded, subtitle, actions, className, }: AccordionProps) => JSX.Element;

export declare type AccordionProps = {
    title: string;
    size?: AccordionSize;
    children?: ReactNode;
    defaultExpanded?: boolean;
    /** Muted second line under the title */
    subtitle?: string;
    /** Icon buttons at the right end of the header (e.g. show / hide, restore). They sit next to the toggle, not inside it. */
    actions?: ReactNode;
    className?: string;
};

export declare type AccordionSize = "body" | "heading5" | "heading4";

export declare type ActionItem = {
    label: string;
    /** "destructive": transparent with a red-0 border and text, like the Button destructive (e.g. the Confirm of a Remove dialog) */
    variant?: "primary" | "secondary" | "destructive";
    onClick?: () => void;
    disabled?: boolean;
    /** Optional icon (leading unless iconPosition="right") */
    icon?: IconName;
    /** Where the icon sits relative to the label (default "left") (requires `icon`) */
    iconPosition?: "left" | "right";
    /**
     * Shown in an IPS Tooltip on mouse hover (also on disabled buttons).
     * Hover only — a disabled button is not keyboard-focusable.
     * Positioned above the button, so it is clipped by an ancestor with overflow:hidden.
     */
    tooltip?: string;
};

export declare function Actions({ variant, leftActions, rightActions, insetX, leftContent, rightContent, infoText, className, }: ActionsProps): default_2.JSX.Element;

export declare type ActionsProps = {
    variant?: ActionsVariant;
    /** Buttons on the left side (typically cancel / secondary actions) */
    leftActions?: ActionItem[];
    /** Buttons on the right side (typically save / primary actions) */
    rightActions?: ActionItem[];
    /** sticky-screen only: drop the 1280px max width and use this horizontal padding (px) — aligns the bar with the page padding */
    insetX?: number;
    /** Extra content on the left, after leftActions (e.g. a ButtonGroup) */
    leftContent?: ReactNode;
    /** Extra content on the right, after rightActions (e.g. a split ButtonGroup) */
    rightContent?: ReactNode;
    /** Muted text shown on the right, before the right-hand buttons (e.g. "2 engagements · 12 roles") */
    infoText?: default_2.ReactNode;
    className?: string;
};

export declare type ActionsVariant = "content" | "sticky-screen" | "sticky-panel";

/** The rows that count (a language is picked), as they are applied */
export declare const activeLanguageRows: (v: ProfilesFiltersValue) => LanguageFilterRow[];

export declare const addLanguageRow: () => LanguageFilterRow;

export declare const Alert: ({ type, layout, message, body, actions, onDismiss, onClose, rightContent, className, }: AlertProps) => JSX.Element;

export declare type AlertAction = {
    label: string;
    onClick: () => void;
};

export declare type AlertLayout = "inline" | "with-header";

export declare type AlertProps = {
    type?: AlertType;
    layout?: AlertLayout;
    /** Inline: message text. With-header: bold title. */
    message: string;
    /** Body paragraph — only rendered when layout="with-header" */
    body?: string;
    /** Up to 3 action buttons (Ghost style). Optional in both layouts. */
    actions?: [AlertAction?, AlertAction?, AlertAction?];
    /** Turns the leading icon into a dismiss button (e.g. the cross of a bulk-banner) */
    onDismiss?: () => void;
    /** @deprecated alias of onDismiss */
    onClose?: () => void;
    /** Inline layout only: custom content on the right (e.g. icon buttons for bulk actions) */
    rightContent?: ReactNode;
    className?: string;
};

export declare type AlertType = "error" | "warning" | "success" | "general" | "ai" | "bulk-banner" | "misalignment";

export declare type AppliedFilter = {
    id: string;
    /** Field / category name — shown in small text above the value */
    field: string;
    /** Selected value — shown in bold below the field name */
    value: string;
};

export declare const Avatar: ({ src, initials, alt, size, showChat, className, }: AvatarProps) => JSX.Element;

export declare type AvatarProps = {
    /** Display photo — Icon=Photo variant */
    src?: string;
    /** Initials shown when no src — Icon=Text variant (e.g. "CP") */
    initials?: string;
    /** Alt text for the photo */
    alt?: string;
    size?: AvatarSize;
    /** Show chat bubble badge (Chat=True) */
    showChat?: boolean;
    className?: string;
};

export declare type AvatarSize = "small" | "big";

declare type BEColumn = {
    id: string;
    label: string;
    section: "table" | "inline" | "hidden";
    state: BEFieldState;
    /** Locked columns cannot be dragged or have their state changed */
    locked?: boolean;
};

declare type BEFieldState = "table" | "list" | "hidden";

declare type BETab = {
    id: string;
    label: string;
    columns: BEColumn[];
};

export declare type BookingCategoryData = {
    name?: string;
    displayAs?: string;
    billable?: boolean;
    affectsAvail?: boolean;
    isHoliday?: boolean;
    isAbsence?: boolean;
    isTraining?: boolean;
    requiresApproval?: string;
    color?: string;
};

export declare type BookingCategoryItem = {
    id: string;
    label: string;
    color: string;
};

export declare function BookingCategorySidePanel({ open, onClose, onSave, data }: BookingCategorySidePanelProps): default_2.JSX.Element;

export declare type BookingCategorySidePanelProps = {
    open: boolean;
    onClose: () => void;
    onSave?: (data: BookingCategoryData) => void;
    data?: BookingCategoryData;
};

export declare function BookingCell({ value, category, readOnly, deadline, tone, quiet: quietProp, onDotClick, dotTitle, onChange, className, }: BookingCellProps): default_2.JSX.Element;

export declare type BookingCellCategory = "blue" | "red" | "purple" | "empty";

export declare type BookingCellProps = {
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

export declare type BookingCellState = "default" | "read-only";

/**
 * Where the cell sits:
 *  default     the grid cell (white, left border)
 *  role        on a role's coloured band (the role pill's colour behind it): transparent cell, the number in a white box (still editable)
 *  engagement  on an engagement's coloured band: transparent cell, read-only white number without a box
 *  role-partial / engagement-partial  the same on the pale (partial) bands, which are translucent white: the number is dark (a white one could not be read), and a role's field has a visible border
 */
export declare type BookingCellTone = "default" | "role" | "engagement" | "role-partial" | "engagement-partial";

export declare type BookingEnginePreferences = {
    /** Calendar: hide weekends */
    showWorkWeek: boolean;
    /** Calendar: highlight misalignments between roles and bookings */
    showMisalignments: boolean;
    /** Workforce views: how many bookings are shown */
    bookingsVisibility: BookingsVisibility;
};

export declare function BookingEnginePreferencesSidePanel({ open, onClose, preferences, onChange, }: BookingEnginePreferencesSidePanelProps): default_2.JSX.Element;

export declare type BookingEnginePreferencesSidePanelProps = {
    open: boolean;
    onClose: () => void;
    /** Applied preferences (defaults to DEFAULT_BOOKING_ENGINE_PREFERENCES) */
    preferences?: BookingEnginePreferences;
    /** Called on every change: the host applies it straight away, there is no Apply button */
    onChange?: (preferences: BookingEnginePreferences) => void;
};

export declare function BookingPill({ category, label, hours, nonDemand, otherBookings, onOtherBookingsClick, size, className, onClick, }: BookingPillProps): default_2.JSX.Element;

export declare type BookingPillCategory = "booking-blue" | "booking-red" | "booking-purple" | "engagement-booked" | "engagement-partial" | "role-booked" | "role-partial" | "pending" | "misaligned" | "hidden" | "preview";

export declare type BookingPillProps = {
    category: BookingPillCategory;
    /** Main label — role / booking category name */
    label: string;
    /** Hours text — only shown in regular size (Row 2) */
    hours?: string;
    /** Show non-demand icon (palm-tree) before label */
    nonDemand?: boolean;
    /** Show other-bookings icon (shown) before label */
    otherBookings?: boolean;
    /** With otherBookings: the eye becomes a button (hides this booking again). The click does not reach the pill. */
    onOtherBookingsClick?: () => void;
    size?: BookingPillSize;
    /** Additional CSS classes */
    className?: string;
    onClick?: () => void;
};

export declare type BookingPillSize = "regular" | "small";

export declare function BookingSidePanel({ open, onClose, tab, data }: BookingSidePanelProps): default_2.JSX.Element;

export declare type BookingSidePanelData = {
    wmName?: string;
    wmInitials?: string;
    roleName?: string;
    engagementName?: string;
    rules?: BookingSlideshowRule[];
    bookingCategory?: string;
    bookingCategoryColor?: string;
    description?: string;
    title?: string;
    showPhase?: boolean;
    phase?: string;
    showDateCreated?: boolean;
    dateCreated?: string;
    notes?: BookingSlideshowNote[];
    history?: BookingSlideshowHistoryAction[];
    notesCount?: number;
    /** The rule (1-based) the carousel opens on */
    activeRule?: number;
    onEdit?: () => void;
    onClone?: () => void;
    onReassign?: () => void;
    onRemove?: () => void;
    onSave?: () => void;
};

export declare type BookingSidePanelProps = {
    open: boolean;
    onClose: () => void;
    tab?: BookingTab;
    data?: BookingSidePanelData;
};

export declare function BookingSlideshow({ tab: tabProp, onTabChange, rules, showVisible, showPhase, phase, showDateCreated, dateCreated, category, categoryColor, title, description, notes, history, hidden, notesCount, width, readOnly, initialRule, }: BookingSlideshowProps): default_2.JSX.Element;

export declare type BookingSlideshowHistoryAction = {
    type: "simple";
    actor: string;
    initials: string;
    date: string;
    action: string;
} | {
    type: "single";
    actor: string;
    initials: string;
    date: string;
    field: string;
    from: string;
    to: string;
} | {
    type: "multiple";
    actor: string;
    initials: string;
    date: string;
    fields: {
        name: string;
        from: string;
        to: string;
    }[];
};

export declare type BookingSlideshowNote = {
    author: string;
    initials: string;
    date: string;
    text: string;
};

export declare type BookingSlideshowProps = {
    /** The rule (1-based) the carousel opens on (default 1) */
    initialRule?: number;
    /** Currently active tab */
    tab?: BookingSlideshowTab;
    /** Called when tab changes */
    onTabChange?: (tab: BookingSlideshowTab) => void;
    /** Availability rules — each is one slide in the carousel */
    rules?: BookingSlideshowRule[];
    /** Whether to show the "Show" link in the carousel header */
    showVisible?: boolean;
    /** Show the Phase input (Figma: conditional) */
    showPhase?: boolean;
    /** Phase value */
    phase?: string;
    /** Show Date created read-only field */
    showDateCreated?: boolean;
    /** Date created value (read-only) */
    dateCreated?: string;
    /** Selected booking category label */
    category?: string;
    /** Booking category colour swatch (hex) — shown as pill in read-only mode */
    categoryColor?: string;
    /** Booking title */
    title?: string;
    /** Booking description */
    description?: string;
    /** Notes list */
    notes?: BookingSlideshowNote[];
    /** History items */
    history?: BookingSlideshowHistoryAction[];
    /** When true shows the locked / no-permission overlay */
    hidden?: boolean;
    /** Badge count on the Notes tab */
    notesCount?: number;
    /** Component width (default 352px per Figma) */
    width?: number | string;
    /**
     * Read-only mode (default false).
     * - true  → Details tab shows plain KV text; tabs (Details/Notes/History) are visible
     * - false → No tabs; Details shows editable form fields
     */
    readOnly?: boolean;
};

/** One availability rule — maps to a CarouselCard slide */
export declare type BookingSlideshowRule = {
    startDate: string;
    endDate: string;
    /** Optional value displayed in the hours/load input */
    value?: string;
    /** Total hours of the rule, shown under "Total" in the read-only details (default "—") */
    total?: string;
};

export declare type BookingSlideshowTab = "details" | "notes" | "history";

export declare function BookingSummaryCell({ booked, capacity, metric, text, off, className }: BookingSummaryCellProps): default_2.JSX.Element;

export declare type BookingSummaryCellProps = {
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

export declare type BookingSummaryMetric = "total-hours" | "availability" | "utilization";

/** Which bookings the Workforce views draw: only what the current zoom covers, or all of them (capped by the limits set in config) */
export declare type BookingsVisibility = "current-zoom" | "all";

export declare type BookingTab = "details" | "notes" | "history" | "edit" | "create-demand" | "create-single" | "create-repeated" | "edit-repeated" | "edit-hidden" | "edit-not-editable";

export declare type BreadcrumbItem = {
    label: string;
    href?: string;
    onClick?: () => void;
};

export declare const Breadcrumbs: ({ items, className }: BreadcrumbsProps) => JSX.Element;

export declare type BreadcrumbsProps = {
    items: BreadcrumbItem[];
    className?: string;
};

export declare type BulkBooking = {
    booking: string;
    role: string;
    category: string;
    categoryColor?: string;
    dates: string;
    hours: string | number;
};

export declare const Button: ForwardRefExoticComponent<ButtonProps & RefAttributes<HTMLButtonElement>>;

export declare function ButtonGroup({ label, variant, onClick, onDropdownClick, disabled, info, fill, className, }: ButtonGroupProps): default_2.JSX.Element;

export declare type ButtonGroupProps = {
    /** Main button label */
    label: string;
    variant?: ButtonGroupVariant;
    /** Main button click handler */
    onClick?: () => void;
    /** Chevron/dropdown button click handler */
    onDropdownClick?: () => void;
    disabled?: boolean;
    /** Optional info text: shows an info icon after the label that reveals a tooltip on hover */
    info?: string;
    /**
     * Fill mode — the group stretches to parent width, main button is flex:1,
     * padding reduced to fit narrow containers (e.g. 120px card action column).
     */
    fill?: boolean;
    className?: string;
};

export declare type ButtonGroupVariant = "primary" | "secondary";

export declare type ButtonKind = "primary" | "secondary" | "tertiary" | "destructive" | "ghost" | "inverted" | "link" | "icon" | "iconTertiary" | "iconGhost";

export declare type ButtonProps = {
    children?: React.ReactNode;
    text?: string;
    kind?: ButtonKind;
    size?: ButtonSize;
    disabled?: boolean;
    className?: string;
    onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
    type?: "button" | "submit" | "reset";
    title?: string;
    id?: string;
    style?: React.CSSProperties;
    /** Accessible name, for icon-only buttons whose `title` differs or is missing */
    "aria-label"?: string;
    /** Toggle buttons (for example show / hide) */
    "aria-pressed"?: boolean;
};

export declare type ButtonSize = "regular" | "small";

export declare const Calendar: ({ type, value, rangeStart, rangeEnd, timeValue, onChange, onRangeChange, onTimeChange, className, }: CalendarProps) => JSX.Element;

export declare type CalendarProps = {
    type?: CalendarType;
    /** Controlled selected date (date type) */
    value?: Date | null;
    /** Controlled range (range type) */
    rangeStart?: Date | null;
    rangeEnd?: Date | null;
    /** Time value string "HH:MM" (date-time type) */
    timeValue?: string;
    onChange?: (date: Date) => void;
    onRangeChange?: (start: Date | null, end: Date | null) => void;
    onTimeChange?: (time: string) => void;
    className?: string;
};

export declare type CalendarType = "date" | "range" | "date-time";

export declare function Card({ variant, name, jobTitle, initials, avatarSrc, profileFlags, matchPercent, availabilityPercent, expanded: controlledExpanded, defaultExpanded, onExpandedChange, skillGroups, expandedSkillGroups, roleFields, languages, actions, className, }: CardProps): default_2.JSX.Element;

export declare type CardActions = {
    step?: ResourcingStep;
    /** Primary CTA for directory: label shown on secondary button (default "Open CV") */
    secondaryLabel?: string;
    onShortlist?: () => void;
    onFillBook?: () => void;
    onFillBookDropdown?: () => void;
    /** Items of the Fill & Book split-button menu (e.g. "no overbookings" / "Custom"). When set, the chevron opens this menu. */
    fillBookMenu?: DropdownItem[];
    /** Info tooltip shown on an info icon inside the Fill & Book button */
    fillBookInfo?: string;
    /** Disable all action buttons (rendered at 50% opacity) */
    disabled?: boolean;
    onFillBookSelect?: (id: string) => void;
    onInvite?: () => void;
    onFill?: () => void;
    onApprove?: () => void;
    onReject?: () => void;
    /** Revert to previous step — shown as history icon button next to status badge */
    onRevert?: () => void;
    /** Directory: secondary action (Open CV) */
    onSecondary?: () => void;
};

export declare type CardProps = {
    variant?: CardVariant;
    name: string;
    jobTitle?: string;
    initials?: string;
    avatarSrc?: string;
    profileFlags?: ProfileIconFlags;
    matchPercent?: number;
    availabilityPercent?: number;
    expanded?: boolean;
    defaultExpanded?: boolean;
    onExpandedChange?: (expanded: boolean) => void;
    skillGroups?: SkillGroup[];
    expandedSkillGroups?: SkillGroup[];
    roleFields?: RoleField[];
    /** The person's languages (e.g. <LanguageLevels />): a "Languages" line under the skills */
    languages?: default_2.ReactNode;
    actions?: CardActions;
    className?: string;
};

export declare type CardVariant = "match" | "directory";

/** The account's enabled levels, lowest first (CEFR by default) */
export declare const CEFR_LEVELS: string[];

export declare const Checkbox: ({ label, subLabel, checked, indeterminate, disabled, layout, onChange, className, id, }: CheckboxProps) => JSX.Element;

export declare type CheckboxLayout = "horizontal" | "vertical";

export declare type CheckboxProps = {
    label?: string;
    subLabel?: string;
    checked?: boolean;
    indeterminate?: boolean;
    disabled?: boolean;
    layout?: CheckboxLayout;
    onChange?: (checked: boolean) => void;
    className?: string;
    id?: string;
};

export declare type CustomValueType = "approved" | "awaiting" | "blocked" | "merged";

export declare const DEFAULT_BOOKING_ENGINE_PREFERENCES: BookingEnginePreferences;

export declare const Divider: ({ orientation, type, margins, isHovered, className, style, onDragHandleMouseDown, onMouseEnter, onMouseLeave, }: DividerProps) => JSX.Element;

export declare type DividerOrientation = "horizontal" | "vertical";

export declare type DividerProps = {
    orientation?: DividerOrientation;
    type?: DividerType;
    /** Adds 16px padding (horizontal) or 8px padding (vertical) around the line */
    margins?: boolean;
    /** Hover state for draggable — turns line blue with resize cursor */
    isHovered?: boolean;
    className?: string;
    style?: React.CSSProperties;
    onDragHandleMouseDown?: (e: React.MouseEvent) => void;
    onMouseEnter?: (e: React.MouseEvent) => void;
    onMouseLeave?: (e: React.MouseEvent) => void;
};

export declare type DividerType = "default" | "draggable";

export declare const Dropdown: ({ children, className }: DropdownProps) => default_2.JSX.Element;

export declare const DropdownActions: ({ items, onSelect, className }: DropdownActionsProps) => default_2.JSX.Element;

export declare type DropdownActionsProps = {
    items: DropdownItem[];
    onSelect: (id: string) => void;
    className?: string;
};

export declare const DropdownBookingCategory: ({ items, selectedId, onSelect, className, }: DropdownBookingCategoryProps) => default_2.JSX.Element;

export declare type DropdownBookingCategoryProps = {
    items: BookingCategoryItem[];
    selectedId?: string;
    onSelect: (id: string) => void;
    className?: string;
};

export declare const DropdownIcons: ({ icons, selectedIcon, onSelect, className }: DropdownIconsProps) => default_2.JSX.Element;

export declare type DropdownIconsProps = {
    icons: IconName[];
    selectedIcon?: IconName;
    onSelect: (icon: IconName) => void;
    className?: string;
};

export declare type DropdownItem = {
    id: string;
    label: string;
    subLabel?: string;
    /** Actions dropdown only: icon before the label (16px). The label may then wrap onto more lines, the icon stays on the first one. */
    icon?: IconName;
    /** Actions dropdown only: greyed out and not clickable (e.g. an action that does not apply right now) */
    disabled?: boolean;
    /** Selection dropdown only: the item opens a second dropdown beside it with these items (a caret-right at its right); choosing one of them selects it */
    submenu?: DropdownItem[];
};

export declare const DropdownMultiSelection: ({ items, selectedIds, onSelectionChange, searchable, autoFocusSearch, className, }: DropdownMultiSelectionProps) => default_2.JSX.Element;

export declare type DropdownMultiSelectionProps = {
    items: DropdownItem[];
    selectedIds: string[];
    onSelectionChange: (ids: string[]) => void;
    searchable?: boolean;
    /** The search box takes the focus as the dropdown opens, so typing filters the list right away */
    autoFocusSearch?: boolean;
    className?: string;
};

export declare type DropdownProps = {
    variant: DropdownVariant;
    children: ReactNode;
    className?: string;
};

export declare const DropdownSelection: ({ items, selectedId, onSelect, searchable, className }: DropdownSelectionProps) => default_2.JSX.Element;

export declare type DropdownSelectionProps = {
    items: DropdownItem[];
    selectedId?: string;
    onSelect: (id: string) => void;
    /** A search box on top filters the items by their label (default: off) */
    searchable?: boolean;
    className?: string;
};

export declare const DropdownTypeahead: ({ results, onSelect, onSeeAll, className, }: DropdownTypeaheadProps) => default_2.JSX.Element;

export declare type DropdownTypeaheadProps = {
    results: TypeaheadResult[];
    onSelect: (id: string) => void;
    onSeeAll?: () => void;
    className?: string;
};

export declare type DropdownVariant = "actions" | "selection" | "multi" | "icons" | "booking-category" | "wm";

export declare const DropdownWM: ({ items, selectedId, onSelect, searchable, className, }: DropdownWMProps) => default_2.JSX.Element;

export declare type DropdownWMProps = {
    items: WMItem[];
    selectedId?: string;
    onSelect: (id: string) => void;
    searchable?: boolean;
    className?: string;
};

export declare const EmptyState: ({ size, title, subtitle, illustration, actions, showIcon, className, }: EmptyStateProps) => JSX.Element;

export declare type EmptyStateAction = {
    label: string;
    kind?: "primary" | "secondary";
    onClick: () => void;
};

export declare type EmptyStateProps = {
    size?: EmptyStateSize;
    /** Big: heading-2 title. Small: label-regular text. */
    title: string;
    /** Big only: heading-5 subtitle */
    subtitle?: string;
    /** Big: custom illustration node (200×200px). Small: uses "missing" icon. */
    illustration?: ReactNode;
    /** Optional action buttons (up to 2) */
    actions?: [EmptyStateAction?, EmptyStateAction?];
    /** Small: show the missing icon (default true) */
    showIcon?: boolean;
    className?: string;
};

export declare type EmptyStateSize = "big" | "small-vertical" | "small-horizontal";

export declare type EmptyVacancy = {
    type: "empty";
    id: string;
};

/** Engagements section, in grid order (4 per row) */
export declare const ENGAGEMENT_FILTER_FIELDS: ProjectsFilterField[];

export declare type EngagementGroup = {
    id: string;
    name: string;
    roles: RoleCard[];
};

export declare function EngagementSidePanel({ open, onClose, data }: EngagementSidePanelProps): default_2.JSX.Element;

export declare type EngagementSidePanelData = {
    title: string;
    wfState?: WFState;
    id?: string;
    state?: string;
    privacy?: string;
    participant?: string;
    ownerName?: string;
    ownerInitials?: string;
    description?: string;
    duration?: string;
    timeLeft?: string;
    dateCreated?: string;
    roles?: string;
    filled?: string;
    budget?: string;
    cost?: string;
    privacyValue?: string;
    serviceLineGroup?: string;
    requestedBy?: string;
    creatorName?: string;
    creatorInitials?: string;
    /** Header "open" button — navigates to the engagement screen */
    onOpenEngagement?: () => void;
    /** Header manage-roles button */
    onManageRoles?: () => void;
    onCreateBooking?: () => void;
};

export declare type EngagementSidePanelProps = {
    open: boolean;
    onClose: () => void;
    data: EngagementSidePanelData;
};

declare type FieldKind = "select" | "date" | "yesno" | "check";

export declare function FiltersApplied({ filters, onRemove, onClearAll, label, className, }: FiltersAppliedProps): default_2.JSX.Element | null;

export declare type FiltersAppliedProps = {
    filters: AppliedFilter[];
    onRemove?: (id: string) => void;
    onClearAll?: () => void;
    /** Label shown before "Clear all". Defaults to "Filters". */
    label?: string;
    className?: string;
};

export declare type GuidePlacement = "top" | "bottom" | "left" | "right";

export declare type GuideStep = {
    /** Unique within `steps` */
    id: string;
    /** Screen id this step belongs to (matches the `screen` prop) */
    screen: string;
    /** CSS selector of the target, normally `[data-tour="roll-forward"]` */
    target: string;
    title: string;
    body: string;
    /** Preferred popover side; flips when there is no room (default "bottom") */
    placement?: GuidePlacement;
    /**
     * Puts the prototype in the state where this step's screen is showing. Called when the step is reached through the bar
     * (Next, Back, jump) from a different screen, and always for Restart (step 1). Optional.
     *
     * - It only runs when the step belongs to a different screen than the one showing (or for Restart). Two steps that need
     *   different sub-states of the SAME screen id therefore never call it: give such states different screen ids.
     * - It must land on `step.screen`; otherwise the screen-sync effect snaps the guide back to that screen's first step.
     * - `steps` may be passed inline (a new array every render), so `enter` closures must be safe to call from a later render
     *   (use state setters, not values captured from a stale render).
     */
    enter?: () => void;
    /** Show only as a hotspot (never part of the tour sequence / jump list) */
    hotspotOnly?: boolean;
};

export declare function Header({ size, title, subtitle, leftIcon, rightIcon, actions, rightContent, className, }: HeaderProps): default_2.JSX.Element;

export declare type HeaderAction = {
    label: string;
    variant?: "primary" | "secondary";
    onClick?: () => void;
    /** For icon-only buttons */
    icon?: IconName;
};

export declare type HeaderProps = {
    /** Controls title size: page=H1, section=H2, content=H4 */
    size?: HeaderSize;
    title: string;
    /** Optional subtitle — shown below the title row (body-unselected, muted) */
    subtitle?: string;
    /** Icon to the left of the title */
    leftIcon?: IconName;
    /** Icon to the right of the title */
    rightIcon?: IconName;
    /** Action buttons on the right side of line 1 */
    actions?: HeaderAction[];
    /** Additional right-side content (e.g. segment selector, sort dropdown) */
    rightContent?: ReactNode;
    className?: string;
};

export declare type HeaderSize = "page" | "section" | "content";

export declare const Icon: ({ name, size, className, style, ...rest }: IconProps) => JSX.Element | null;

export declare type IconName = "activity-feed" | "add" | "admin" | "ai" | "arrow-down" | "arrow-left" | "arrow-right" | "arrow-up" | "audit-planner" | "booking" | "calendar" | "caret-down" | "caret-left" | "caret-right" | "caret-up" | "chat" | "check" | "chevron-down" | "chevron-left" | "chevron-right" | "chevron-up" | "cross" | "down" | "edit" | "engagement" | "error" | "core" | "development" | "forbidden" | "help" | "hidden" | "history" | "hourglass-half" | "info" | "insights" | "language" | "learning" | "link" | "substitute-parent-child" | "links" | "list" | "location" | "locked" | "logout" | "mail" | "mandatory" | "marketplace" | "menu-horizontal" | "menu-vertical" | "merge" | "missing" | "money" | "move" | "note" | "notifications" | "open" | "pin" | "profile" | "question" | "reassign" | "refresh" | "remove" | "reports" | "role" | "save" | "search" | "share" | "shown" | "side-panel" | "skills-framework" | "smart-allocation" | "sort" | "split" | "subtract" | "table" | "tag" | "tag-engagements" | "tag-roles" | "undo" | "unseen" | "up" | "user-filled" | "verified" | "verified-credly" | "verified-others" | "warning" | "workflow" | "zoom-in" | "zoom-out" | "heart" | "placeholder-profile" | "suggested" | "timeline" | "filter" | "filter-clean" | "home" | "add-profile" | "ai-agent" | "arrow-2-directions" | "arrow-2-directions-vertical" | "arrow-4-directions" | "availability" | "baby" | "bag" | "bell" | "book" | "bubbles" | "bug" | "bulk" | "bulk-move" | "calendar-clash" | "calendar-delete" | "calendar-misaligned" | "car" | "certificate" | "clock" | "close-role" | "collapse" | "compare" | "copy" | "cost" | "created" | "department" | "dot" | "dot-big" | "duplicate" | "engagement-audit" | "expand" | "expand-all" | "expanded-all" | "download" | "export" | "extend" | "face-smile" | "facebook" | "filter-applied" | "filter2" | "fire" | "flower-spa" | "folder" | "ghost" | "head-heart" | "heatmap" | "hierarchical" | "hourglass-empty" | "house-laptop" | "house-user" | "import" | "industry" | "instagram" | "key" | "keyboard" | "linkedin" | "manage-roles" | "mobile" | "mouse-cursor" | "non-demand" | "overbooking" | "overbooking-acknowledged" | "overbooking-potential" | "owner" | "palm-tree" | "paper-clip" | "paper-plane" | "propilot" | "path" | "pen" | "person-minus" | "pf-logo" | "phone" | "plane" | "play" | "postpone" | "preferences" | "profile-field" | "profiles" | "refresh-clean" | "refresh-warning" | "remove-all" | "role-audit" | "rollforward" | "save-add" | "save-remove" | "sector" | "segment" | "skype" | "skype-for-business" | "snooze" | "soft-exception" | "split2" | "substitute-child" | "substitute-parent" | "target-allocation" | "task" | "teams" | "twitter" | "unpin" | "user-interest" | "web" | "wine-glass" | "work";

export declare type IconProps = SVGProps<SVGSVGElement> & {
    name: IconName;
    size?: IconSize;
    className?: string;
};

export declare type IconSize = 14 | 16 | 20 | 24 | 32;

export declare const Input: ({ label, value, placeholder, message, state, readOnly, disabled, mandatory, rightIcon, onClear, onRestore, onChange, onFocus, onBlur, className, id, type, }: InputProps) => JSX.Element;

export declare const InputBookingCategory: ({ label, selectedLabel, selectedColor, mandatory, onClick, className, }: InputBookingCategoryProps) => JSX.Element;

export declare type InputBookingCategoryProps = {
    label?: string;
    selectedLabel?: string;
    selectedColor?: string;
    mandatory?: boolean;
    onClick?: () => void;
    className?: string;
};

export declare const InputInline: ({ inlineLabel, value, mandatory, rightIcon, readOnly, onClick, className, }: InputInlineProps) => JSX.Element;

export declare type InputInlineProps = {
    inlineLabel?: string;
    value?: string;
    mandatory?: boolean;
    /** Icon at the right of the field. Defaults to the chevron; use "sort" for a sort-by select. */
    rightIcon?: IconName;
    /** Read-only: just the "Label: Value" text (no chevron, no stroke, no hover, not focusable) */
    readOnly?: boolean;
    onClick?: () => void;
    className?: string;
};

export declare const InputMultiselect: ({ label, mandatory, tags, onRemoveTag, onClearAll, showChevron, className, }: InputMultiselectProps) => JSX.Element;

export declare type InputMultiselectProps = {
    label?: string;
    mandatory?: boolean;
    tags?: InputMultiselectTag[];
    onRemoveTag?: (id: string) => void;
    onClearAll?: () => void;
    showChevron?: boolean;
    className?: string;
};

export declare type InputMultiselectTag = {
    id: string;
    label: string;
};

export declare type InputProps = {
    label?: string;
    value?: string;
    placeholder?: string;
    message?: string;
    state?: InputState;
    readOnly?: boolean;
    disabled?: boolean;
    mandatory?: boolean;
    /** Trailing icon inside the field (e.g. "calendar" for date fields). Text input only. */
    rightIcon?: IconName;
    /** When set, shows a "clear filter" icon at the right end of the label row and calls this on click. Requires `label`; hidden when the field is disabled or read-only. */
    onClear?: () => void;
    /** When set, shows a "restore" (history) icon at the right end of the label row (use it while the value differs from its original) and calls this on click. Requires `label`; hidden when the field is disabled or read-only. */
    onRestore?: () => void;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
    onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
    className?: string;
    id?: string;
    type?: "text" | "email" | "password" | "number" | "tel" | "url";
};

export declare const InputSearch: ({ value, placeholder, onChange, onClear, className, id, }: InputSearchProps) => JSX.Element;

export declare type InputSearchProps = {
    value?: string;
    placeholder?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onClear?: () => void;
    className?: string;
    id?: string;
};

export declare const InputSelect: ({ label, value, placeholder, message, state, readOnly, disabled, mandatory, onClear, onClick, className, id, }: InputSelectProps) => JSX.Element;

export declare type InputSelectProps = Omit<InputProps, "type" | "onChange" | "onFocus" | "onBlur" | "rightIcon"> & {
    onClick?: () => void;
};

export declare type InputState = "default" | "error" | "warning" | "instructions";

export declare const InputTextarea: ({ label, value, placeholder, message, state, readOnly, disabled, mandatory, rows, onChange, onFocus, onBlur, className, id, }: InputTextareaProps) => JSX.Element;

export declare type InputTextareaProps = Omit<InputProps, "type" | "onChange" | "onFocus" | "onBlur" | "rightIcon" | "onClear"> & {
    /** Visible lines (default 3) */
    rows?: number;
    onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    onFocus?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
    onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
};

/** `potential` (default true) = suggested WM would cause it ("Potential concession"); false = it actually exists ("Concession") */
export declare function IssueIndicator({ issues, kind, potential }: {
    issues: VacancyIssue[];
    kind: "concession" | "exception";
    potential?: boolean;
}): default_2.JSX.Element;

export declare type KPIType = "compliant" | "approved" | "exception" | "rejected" | "requested" | "condition-not-met";

export declare const LANGUAGE_SKILLS: {
    id: LanguageSkill; /** Pills, sort menu */
    label: string; /** The filter's field labels */
    fieldLabel: string;
}[];

export declare const LANGUAGE_SORT_PREFIX = "language:";

/** A language of a person */
export declare type LanguageEntry = {
    language: string;
    native?: boolean;
    levels?: Partial<Record<LanguageSkill, string>>;
};

export declare function LanguageFilter({ rows, onChange, languageOptions, levels, languageLevels, layout }: LanguageFilterProps): default_2.JSX.Element;

export declare type LanguageFilterProps = {
    rows: LanguageFilterRow[];
    onChange: (rows: LanguageFilterRow[]) => void;
    /** Languages that can be picked */
    languageOptions: string[];
    /** The account's enabled levels, lowest first (default A1–C2) */
    levels?: string[];
    /** Level controls (Native + the four levels): off = the rows only pick the language (default on) */
    languageLevels?: boolean;
    layout?: "inline" | "stacked";
};

/** One row of the Languages filter: the language and Native, or minimum levels per skill (never both) */
export declare type LanguageFilterRow = {
    language: string;
    native: boolean;
    levels: Partial<Record<LanguageSkill, string>>;
};

/** Human text of a language row: "English, speaking at least B2", "English, native", "English" */
export declare function languageFilterText(row: LanguageFilterRow): string;

/** A language that is part of the filter: its pill is highlighted and shows the level that matters */
export declare type LanguageFocus = {
    language: string;
    native?: boolean;
    skill?: LanguageSkill;
};

export declare function LanguageLevels({ languages, focus, max, className }: LanguageLevelsProps): default_2.JSX.Element;

export declare type LanguageLevelsProps = {
    languages: LanguageEntry[];
    /** Languages in the active filter: highlighted, first, and showing the level that matters (sorting does not highlight) */
    focus?: LanguageFocus[];
    /** Pills shown before "+N" (default: all) */
    max?: number;
    className?: string;
};

/** The level of a skill the way a requirement reads it, as a position in the scale: -1 = nothing to compare. Native counts as the top. */
export declare function languageRank(e: LanguageEntry, skill: LanguageSkill, scale?: string[]): number;

export declare type LanguageSkill = "general" | "reading" | "writing" | "speaking";

/** Sort options for the languages that exist on the people shown: one item per language (the most spoken first) that opens a submenu with Knowledge / Reading / Writing / Speaking proficiency, high to low */
export declare function languageSortItems(people: LanguageEntry[][]): DropdownItem[];

/** What a sort by a language's level compares: higher = more proficient, -1 = no level (last) */
export declare function languageSortRank(languages: LanguageEntry[], language: string, skill: LanguageSkill, scale?: string[]): number;

export declare function Layout({ variant, children, sidebar, rightPanel, className, }: LayoutProps): default_2.JSX.Element;

export declare type LayoutProps = {
    variant?: LayoutVariant;
    /** Main content slot */
    children: ReactNode;
    /** profile-regular / profile-summary: left sidebar content (280px) */
    sidebar?: ReactNode;
    /** profile-summary only: right panel content (500px) */
    rightPanel?: ReactNode;
    className?: string;
};

export declare type LayoutVariant = "full" | "fluid" | "1280" | "profile-regular" | "profile-summary";

export declare const LoadingIcon: ({ className }: LoadingIconProps) => JSX.Element;

export declare type LoadingIconProps = {
    className?: string;
};

export declare const LoadingOverlay: ({ visible, className }: LoadingOverlayProps) => JSX.Element | null;

export declare type LoadingOverlayProps = {
    /** Whether the overlay is visible */
    visible?: boolean;
    className?: string;
};

export declare type MarketingNavItem = MarketplaceNavItem;

export declare type MarketplaceNavItem = {
    id: string;
    icon: IconName;
    label: string;
};

/** Does the person meet a filter row? (one language entry meets all of the row's conditions) */
export declare function meetsLanguageFilter(languages: LanguageEntry[], row: LanguageFilterRow, scale?: string[]): boolean;

export declare type MisalignmentItem = {
    fieldName: string;
    expected: string;
    current: string;
};

export declare type MisalignmentRange = {
    id: string;
    dateRange: string;
    subtitle: string;
    items: MisalignmentItem[];
    onShow?: () => void;
};

export declare function MisalignmentSidePanel({ open, onClose, data, onFix, }: MisalignmentSidePanelProps): default_2.JSX.Element;

export declare type MisalignmentSidePanelData = {
    roleName: string;
    /** Show the booked WM as read-only text (label + bold name) instead of the select field; also hides the sort row */
    wmName?: string;
    /** Labels for the two values of each item (default "Expected" / "Current") */
    expectedLabel?: string;
    currentLabel?: string;
    wmFilterValue?: string;
    sortValue?: string;
    ranges: MisalignmentRange[];
};

export declare type MisalignmentSidePanelProps = {
    open: boolean;
    onClose: () => void;
    data?: MisalignmentSidePanelData;
    /** Sticky footer: Close (secondary, left) + Fix (primary, right). Footer hidden when omitted. */
    onFix?: () => void;
};

export declare function Modal({ open, onClose, title, subtitle, width, children, leftActions, rightActions }: ModalProps): default_2.ReactPortal | null;

export declare type ModalProps = {
    open: boolean;
    onClose: () => void;
    title: string;
    /** Small muted line right under the title, e.g. "8 roles" */
    subtitle?: string;
    /** Dialog width in px (default 640) */
    width?: number;
    children?: default_2.ReactNode;
    leftActions?: ActionItem[];
    rightActions?: ActionItem[];
};

export declare const Navbar: ({ activeId, onSelect, avatarInitials, avatarSrc, className, proPlilotOpen, onProPilot, sectionItems, badges, }: NavbarProps) => JSX.Element;

export declare type NavbarProps = {
    activeId?: string;
    onSelect?: (id: string) => void;
    avatarInitials?: string;
    avatarSrc?: string;
    className?: string;
    /** Whether the ProPilot panel is currently open */
    proPlilotOpen?: boolean;
    /** Called when the ProPilot button is clicked */
    onProPilot?: () => void;
    /** Override the default section nav items (Marketplace → Booking) */
    sectionItems?: NavItem[];
    /** Unread counts per nav item id, e.g. `{ notifications: 1 }`: a red badge on the item's icon (hidden at 0, "9+" above 9) */
    badges?: Partial<Record<string, number>>;
};

export declare const Navigation: ({ orientation, tabs, activeId, onChange, fillWidth, className, }: NavigationProps) => JSX.Element;

export declare const NavigationMarketing: ({ items, activeId, onChange, className, }: NavigationMarketplaceProps) => JSX.Element;

export declare type NavigationMarketingProps = NavigationMarketplaceProps;

export declare const NavigationMarketplace: ({ items, activeId, onChange, className, }: NavigationMarketplaceProps) => JSX.Element;

export declare type NavigationMarketplaceProps = {
    items: MarketplaceNavItem[];
    activeId?: string;
    onChange?: (id: string) => void;
    className?: string;
};

export declare type NavigationOrientation = "horizontal" | "vertical";

export declare type NavigationProps = {
    orientation?: NavigationOrientation;
    tabs: NavigationTab[];
    activeId?: string;
    onChange?: (id: string) => void;
    /** Each tab stretches to fill equal share of available width */
    fillWidth?: boolean;
    className?: string;
};

export declare type NavigationTab = {
    id: string;
    label: string;
    /** Optional subtitle — shown below label (label-regular 12px) */
    subtitle?: string;
    /** Show check icon to the left of label */
    showIcon?: boolean;
    /** Custom leading icon (replaces the check icon) */
    icon?: IconName;
    /** Colour of the custom icon while the tab is active (inactive = --palette-blue-2) */
    iconColor?: string;
    /** Badge count — shown to the right of label */
    badge?: number;
    disabled?: boolean;
};

export declare type NavItem = {
    id: string;
    icon: IconName;
    label: string;
};

export declare const NO_PROFILES_FILTERS: ProfilesFiltersValue;

export declare const NO_PROJECTS_FILTERS: ProjectsFiltersValue;

export declare const NO_WORKFORCE_FILTERS: WorkforceFiltersValue;

export declare type NotificationAction = {
    label: string;
    /** Defaults to "secondary" */
    kind?: "secondary" | "primary";
    onClick: () => void;
};

export declare type NotificationChange = {
    /** Layout: hours grid (date range + M/T/W/T/F/S/S hours) */
    type: "hours";
    beforeDate: string;
    afterDate: string;
    beforeHours?: NotificationHourChange[];
    afterHours?: NotificationHourChange[];
} | {
    /** Layout: two columns (Before | After) with date values */
    type: "dates";
    beforeDate: string;
    afterDate: string;
    beforeChanged?: boolean;
    afterChanged?: boolean;
};

export declare type NotificationFilters = {
    engagement?: string;
    role?: string;
    notificationType?: string;
    groupBy?: string;
    filterCount?: number;
};

export declare type NotificationHourChange = {
    day: string;
    value: string;
    changed: boolean;
};

export declare type NotificationItem = {
    id: string;
    unseen: boolean;
    urgent?: boolean;
    title: string;
    body: string;
    changes?: NotificationChange;
    engagement?: string;
    role?: string;
    date: string;
    onOptions?: () => void;
    onOpenHistory?: () => void;
    /** When set, replaces the "Options + Open history" row with a single primary button */
    primaryLabel?: string;
    onPrimary?: () => void;
    /** Date shown right under the body text (before the engagement / role lines), e.g. "Today". `date` then closes the item. */
    bodyDate?: string;
    /**
     * Custom action row (Figma 2362:258668, "Rollforward roles created"): an optional "Options" menu followed by these
     * buttons, secondary first and the primary one last. Takes precedence over primaryLabel / onOptions / onOpenHistory.
     */
    actions?: NotificationAction[];
    /** Entries of the "Options" menu shown before `actions` (the button only appears when this is set) */
    optionItems?: DropdownItem[];
    onOptionSelect?: (optionId: string) => void;
    /** Entries of a "Filter" menu (secondary button + chevron-down, same look as "Options") shown after "Options" and before `actions` (the button only appears when this is set) */
    filterItems?: DropdownItem[];
    onFilterSelect?: (filterId: string) => void;
};

export declare function NotificationsSidePanel({ open, onClose, data, }: NotificationsSidePanelProps): default_2.JSX.Element;

export declare type NotificationsSidePanelData = {
    notifications: NotificationItem[];
    filters?: NotificationFilters;
    unreadCount?: number;
    onClearFilters?: () => void;
    onRefresh?: () => void;
};

export declare type NotificationsSidePanelProps = {
    open: boolean;
    onClose: () => void;
    data?: NotificationsSidePanelData;
};

export declare type OverbookingItem = {
    roleName: string;
    bookingLabel: string;
    bookingCategory?: BookingPillCategory;
    onEdit?: () => void;
    onRemove?: () => void;
};

export declare type OverbookingRange = {
    id: string;
    dateRange: string;
    subtitle: string;
    /** Overbooking range the week falls in (defined by the account): colours the warning icon like the calendar bar. Default "warning" */
    level?: "warning" | "error";
    items: OverbookingItem[];
    onShow?: () => void;
};

export declare function OverbookingSidePanel({ open, onClose, data, }: OverbookingSidePanelProps): default_2.JSX.Element;

export declare type OverbookingSidePanelData = {
    personName: string;
    bookingsFrom?: string;
    sortValue?: string;
    ranges: OverbookingRange[];
    /** Potential overbookings (the suggested workforce member's calendar colliding with the role's availability rules): the subtitle reads "Potential overbookings" and the count "N potential overbooking ranges" */
    potential?: boolean;
    onClose?: () => void;
};

export declare type OverbookingSidePanelProps = {
    open: boolean;
    onClose: () => void;
    data?: OverbookingSidePanelData;
};

export declare function Page({ navbar, variant, children, sidebar, rightPanel, className, }: PageProps): default_2.JSX.Element;

export declare function PageHeader({ breadcrumbs, title, actions, headerRight, wfState, activityTag, subtitleItems, className, }: PageHeaderProps): default_2.JSX.Element;

export declare type PageHeaderProps = {
    breadcrumbs?: BreadcrumbItem[];
    title: string;
    actions?: HeaderAction[];
    /** Extra content in the header right slot (e.g. segment selector) */
    headerRight?: ReactNode;
    wfState?: WFState;
    activityTag?: string;
    subtitleItems?: RoleLabelValue[];
    className?: string;
};

export declare type PageProps = {
    /** Navbar component to render on the left */
    navbar?: ReactNode;
    /** Layout variant for the content area */
    variant?: LayoutVariant;
    children: ReactNode;
    sidebar?: ReactNode;
    rightPanel?: ReactNode;
    className?: string;
};

export declare const Pagination: ({ total, current, onChange, size, className, }: PaginationProps) => JSX.Element;

export declare type PaginationProps = {
    /** Total number of pages */
    total: number;
    /** Currently active page (1-indexed) */
    current: number;
    onChange: (page: number) => void;
    size?: PaginationSize;
    className?: string;
};

export declare type PaginationSize = "regular" | "small";

/** "language:English:speaking" → { language, skill }; anything else → null */
export declare function parseLanguageSort(id: string): {
    language: string;
    skill: LanguageSkill;
} | null;

export declare const PillActivityTag: ({ label, size, className }: PillActivityTagProps) => JSX.Element;

export declare type PillActivityTagProps = {
    label: string;
    size?: PillSize;
    className?: string;
};

export declare const PillCertificate: ({ name, date, onRemove, size, className }: PillCertificateProps) => JSX.Element;

export declare type PillCertificateProps = {
    name: string;
    date: string;
    onRemove?: () => void;
    size?: PillSize;
    className?: string;
};

export declare const PillCustomValue: ({ type, className }: PillCustomValueProps) => JSX.Element;

export declare type PillCustomValueProps = {
    type: CustomValueType;
    className?: string;
};

export declare const PillFilter: ({ field, value, onRemove, className }: PillFilterProps) => JSX.Element;

export declare type PillFilterProps = {
    field: string;
    value: string;
    onRemove?: () => void;
    className?: string;
};

export declare const PillKPI: ({ type, className }: PillKPIProps) => JSX.Element;

export declare type PillKPIProps = {
    type: KPIType;
    className?: string;
};

export declare const PillModifier: ({ leftLabel, rightLabel, size, bg, rightIcon, onRemoveLeft, onClickRight, className, }: PillModifierProps) => JSX.Element;

export declare type PillModifierProps = {
    leftLabel: string;
    rightLabel: string;
    size?: PillSize;
    bg?: string;
    rightIcon?: IconName;
    onRemoveLeft?: () => void;
    onClickRight?: () => void;
    className?: string;
};

export declare const PillRemovable: ({ label, size, bg, color, bordered, onRemove, className, }: PillRemovableProps) => JSX.Element;

export declare type PillRemovableProps = {
    label: string;
    size?: PillSize;
    bg?: string;
    color?: string;
    bordered?: boolean;
    onRemove?: () => void;
    className?: string;
};

export declare const PillReportStatus: ({ type, className }: PillReportStatusProps) => JSX.Element;

export declare type PillReportStatusProps = {
    type: ReportStatusType;
    className?: string;
};

export declare const PillSavedFilter: ({ label, onRemove, onShare, className }: PillSavedFilterProps) => JSX.Element;

export declare type PillSavedFilterProps = {
    label: string;
    onRemove?: () => void;
    onShare?: () => void;
    className?: string;
};

export declare const PillSimple: ({ label, leftIcon, size, bg, color, iconColor, className, }: PillSimpleProps) => JSX.Element;

export declare type PillSimpleProps = {
    label: string;
    leftIcon?: IconName;
    size?: PillSize;
    bg?: string;
    color?: string;
    iconColor?: string;
    className?: string;
};

export declare type PillSize = "regular" | "small";

export declare const PillWFState: ({ state, size, className }: PillWFStateProps) => JSX.Element;

export declare type PillWFStateProps = {
    state: WFState;
    size?: PillSize;
    className?: string;
};

export declare function PPBubble({ children, variant, className, }: PPBubbleProps): default_2.JSX.Element;

export declare type PPBubbleProps = {
    /** The message text to display inside the bubble */
    children: default_2.ReactNode;
    /** Visual variant — use "dark" inside the floating glass window, "light" inside the docked panel */
    variant?: PPBubbleVariant;
    /** Additional class names */
    className?: string;
};

export declare type PPBubbleVariant = "dark" | "light";

export declare function PPChatInput({ value, placeholder, onChange, onSend, className, }: PPChatInputProps): default_2.JSX.Element;

export declare type PPChatInputProps = {
    value?: string;
    placeholder?: string;
    onChange?: (value: string) => void;
    /** Called with the text when the send button is clicked or Enter is pressed */
    onSend?: (value: string) => void;
    className?: string;
};

export declare function PPConflictBlock({ severity, person, description, variant, children, className, }: PPConflictBlockProps): default_2.JSX.Element;

export declare type PPConflictBlockProps = {
    /** Severity controls the dot colour: error = red, warning = orange */
    severity: PPConflictBlockSeverity;
    /** Bold heading — person name + conflict label */
    person: string;
    /** Supporting description */
    description: string;
    /** Visual variant */
    variant?: PPConflictBlockVariant;
    /** Suggestion cards or other content rendered below the description */
    children?: default_2.ReactNode;
    className?: string;
};

export declare type PPConflictBlockSeverity = "error" | "warning";

export declare type PPConflictBlockVariant = "dark" | "light";

export declare function PPDock({ children, title, onClose, onFloat, inputValue, onInputChange, onSend, inputPlaceholder, className, }: PPDockProps): default_2.JSX.Element;

export declare type PPDockProps = {
    /** Chat content (messages, suggestions, PPThinking) */
    children?: default_2.ReactNode;
    /** Header title. Default "ProPilot". */
    title?: string;
    /** Click on the close button */
    onClose?: () => void;
    /** Click on the float button: take the panel out of the layout and show the floating PPWindow (the button is hidden when omitted) */
    onFloat?: () => void;
    /** Input row */
    inputValue?: string;
    onInputChange?: (value: string) => void;
    /** Called with the text when send is clicked or Enter is pressed */
    onSend?: (value: string) => void;
    inputPlaceholder?: string;
    className?: string;
};

export declare const PPNavbarItem: ({ open, onClick, label }: PPNavbarItemProps) => default_2.JSX.Element;

export declare type PPNavbarItemProps = {
    /** Whether ProPilot is currently open (shows open/docked variant) */
    open?: boolean;
    /** Click handler */
    onClick?: () => void;
    /** Optional tooltip label override */
    label?: string;
};

export declare function PPPreviewBanner({ visible, label, className }: PPPreviewBannerProps): default_2.JSX.Element | null;

export declare type PPPreviewBannerProps = {
    /** Whether the banner is visible */
    visible: boolean;
    /** Optional label shown after the title — e.g. "Result after applying — Kevin & Diana" */
    label?: string;
    /** Additional class for positioning overrides */
    className?: string;
};

export declare function PPSuggestionCard({ action, detail, variant, state, previewHint, children, acceptLabel, hideDismiss, onAccept, onDismiss, onMouseEnter, onMouseLeave, className, }: PPSuggestionCardProps): default_2.JSX.Element;

export declare type PPSuggestionCardProps = {
    /** Bold action label shown at top */
    action: string;
    /** Supporting detail text */
    detail: string;
    /** Visual variant — use "dark" inside the floating glass window, "light" inside the docked panel */
    variant?: PPSuggestionCardVariant;
    /** Current state of the card */
    state?: PPSuggestionCardState;
    /** Optional label shown as hover-preview hint (e.g. "Hover to preview result") */
    previewHint?: string;
    /** Optional content rendered between detail and buttons (e.g. a skill table) */
    children?: default_2.ReactNode;
    /** Label of the main button. Default "Apply" (e.g. "Reduce availability"). */
    acceptLabel?: string;
    /** Hide the Dismiss button, leaving only the main button. */
    hideDismiss?: boolean;
    /** Called when the main (Apply) button is clicked */
    onAccept?: () => void;
    /** Called when Dismiss is clicked */
    onDismiss?: () => void;
    /** Hover handlers — used by parent to drive preview state */
    onMouseEnter?: default_2.MouseEventHandler<HTMLDivElement>;
    onMouseLeave?: default_2.MouseEventHandler<HTMLDivElement>;
    className?: string;
};

export declare type PPSuggestionCardState = "default" | "accepted" | "dismissed" | "expired";

export declare type PPSuggestionCardVariant = "dark" | "light";

export declare function PPThinking({ label, variant, className }: PPThinkingProps): default_2.JSX.Element;

export declare type PPThinkingProps = {
    /** Text next to the dots. Default "Preparing your response…". */
    label?: string;
    /** Visual variant — "dark" inside the floating glass window, "light" inside the docked panel */
    variant?: PPThinkingVariant;
    className?: string;
};

export declare type PPThinkingVariant = "dark" | "light";

export declare function PPWidget({ title, subtitle, rightContent, columns, children, className }: PPWidgetProps): default_2.JSX.Element;

export declare type PPWidgetProps = {
    /** Header title. Default "ProPilot suggestions". */
    title?: string;
    /** Line under the title */
    subtitle?: string;
    /** Content at the right of the header (e.g. a count or a link) */
    rightContent?: default_2.ReactNode;
    /** Number of columns the children are laid out in. Default 2. */
    columns?: number;
    children?: default_2.ReactNode;
    className?: string;
};

export declare function PPWindow({ children, title, onClose, onDock, inputValue, onInputChange, onSend, inputPlaceholder, className, }: PPWindowProps): default_2.JSX.Element;

export declare type PPWindowProps = {
    /** Chat content (messages, suggestions, PPThinking) */
    children?: default_2.ReactNode;
    /** Header title. Default "ProPilot". */
    title?: string;
    /** Click on the close button */
    onClose?: () => void;
    /** Click on the dock button (the button is hidden when omitted) */
    onDock?: () => void;
    /** Input row */
    inputValue?: string;
    onInputChange?: (value: string) => void;
    /** Called with the text when send is clicked or Enter is pressed */
    onSend?: (value: string) => void;
    inputPlaceholder?: string;
    className?: string;
};

export declare type ProficiencyLevel = "basic" | "intermediate" | "advanced";

export declare type ProfileDatapoint = {
    label: string;
    value: string;
};

export declare type ProfileIconFlags = {
    /** Profile is a placeholder (no real person assigned) */
    placeholder?: boolean;
    /** Profile is suspended */
    suspended?: boolean;
    /** Profile expressed interest in this role */
    interest?: boolean;
    /** Profile matches in a future contractual time slice */
    contractualTimeSlice?: boolean;
    /** Profile is suggested by integration */
    suggested?: boolean;
    /** Profile is a named resource */
    namedResource?: boolean;
};

export declare function ProfileIcons({ placeholder, suspended, interest, contractualTimeSlice, suggested, namedResource, className, }: ProfileIconsProps): default_2.JSX.Element;

declare type ProfileIconsProps = ProfileIconFlags & {
    className?: string;
};

/** Applied filters as "field: value" pairs (for a Filters applied row); rows with no language are left out */
export declare function profilesFilterPills(v: ProfilesFiltersValue): {
    id: string;
    field: string;
    value: string;
}[];

export declare function ProfilesFiltersSidePanel({ open, onClose, value, onApply, onLive, languageOptions, levels, languageLevels, width }: ProfilesFiltersSidePanelProps): default_2.JSX.Element;

export declare type ProfilesFiltersSidePanelProps = {
    open: boolean;
    onClose: () => void;
    /** What is applied now */
    value?: ProfilesFiltersValue;
    onApply: (value: ProfilesFiltersValue) => void;
    /** With Auto refresh on: every change, as it is made */
    onLive?: (value: ProfilesFiltersValue) => void;
    /** Languages that can be picked; omit to hide the Languages section */
    languageOptions?: string[];
    /** The account's enabled language levels, lowest first (default A1–C2) */
    levels?: string[];
    /** Language levels are opt-in per account: off = the rows only pick the language (default on) */
    languageLevels?: boolean;
    width?: number;
};

export declare type ProfilesFiltersValue = {
    term: string;
    languages: LanguageFilterRow[];
    /** The other selects (skills, member, ...): picked option ids, kept as they are */
    others: Record<string, string[]>;
};

export declare function ProfileSidePanel({ open, onClose, onOpenProfile, onMatchingRoles, data, }: ProfileSidePanelProps): default_2.JSX.Element;

export declare type ProfileSidePanelData = {
    name: string;
    initials?: string;
    avatarSrc?: string;
    jobTitle?: string;
    location?: string;
    startingDate?: string;
    languages?: string;
    email?: string;
    phone?: string;
    website?: string;
    availabilityPct?: number;
    availabilityFrom?: string;
    availabilityTo?: string;
    coreSkills?: ProfileSidePanelSkill[];
    otherSkillGroups?: {
        label: string;
        skills: ProfileSidePanelSkill[];
    }[];
    industryKnowledge?: ProfileSidePanelSkill[];
    jobLevel?: string;
    officeLocation?: string;
    clients?: string[];
    bio?: string;
};

export declare type ProfileSidePanelProps = {
    open: boolean;
    onClose: () => void;
    onOpenProfile?: () => void;
    onMatchingRoles?: () => void;
    data: ProfileSidePanelData;
};

export declare type ProfileSidePanelSkill = {
    label: string;
    proficiency: "basic" | "intermediate" | "advanced";
    core?: boolean;
    verified?: boolean;
    verifiedCredy?: boolean;
    development?: boolean;
};

export declare const ProgressLinear: ({ value, showLabel, semantic, color, duration, className, }: ProgressLinearProps) => JSX.Element;

export declare type ProgressLinearProps = {
    /** 0–100 */
    value: number;
    /** Show percentage label */
    showLabel?: boolean;
    /** Use semantic colours based on value */
    semantic?: boolean;
    /** Custom fill colour (overrides default / semantic) */
    color?: string;
    /** Fill width transition in ms (default 300) — the fill is always mounted so value changes animate, incl. 0 → n */
    duration?: number;
    className?: string;
};

export declare const ProgressRadial: ({ value, showLabel, semantic, size, className, }: ProgressRadialProps) => JSX.Element;

export declare type ProgressRadialProps = {
    /** 0–100 */
    value: number;
    /** Show percentage label inside the ring */
    showLabel?: boolean;
    /** Use semantic colours based on value */
    semantic?: boolean;
    /** Size in px — default 40px (from Figma) */
    size?: number;
    className?: string;
};

export declare type ProjectsFilterField = {
    id: string;
    label: string;
    kind: FieldKind;
};

/** The filters applied as "field: value" pairs, for a Filters applied row (only the Roles ones while the Roles switch is on) */
export declare function projectsFilterPills(v: ProjectsFiltersValue, options?: Record<string, DropdownItem[]>): {
    id: string;
    field: string;
    value: string;
}[];

export declare function ProjectsFiltersSidePanel({ open, onClose, value, onApply, onLive, options, liveFields, onUnavailable, savedFilters, onRemoveSaved, onShareSaved, onSave, width, sections, }: ProjectsFiltersSidePanelProps): default_2.JSX.Element;

export declare type ProjectsFiltersSidePanelProps = {
    open: boolean;
    onClose: () => void;
    /** What is applied now (every opening starts from it) */
    value?: ProjectsFiltersValue;
    /** Apply was clicked */
    onApply: (value: ProjectsFiltersValue) => void;
    /** With Auto refresh on: every change, as it is made */
    onLive?: (value: ProjectsFiltersValue) => void;
    /** Options per field id, replacing the sample ones (e.g. { "role.targetAllocation": [{ id: "2026", label: "2026" }] }) */
    options?: Record<string, DropdownItem[]>;
    /** Field ids that work. The others do not open; `onUnavailable` is called instead. Default: all of them. */
    liveFields?: string[];
    onUnavailable?: (fieldId: string) => void;
    /** Saved filters accordion */
    savedFilters?: SavedFilter[];
    onRemoveSaved?: (id: string) => void;
    onShareSaved?: (id: string) => void;
    /** "Save filters" was clicked with this draft */
    onSave?: (value: ProjectsFiltersValue) => void;
    /** Panel width in px (default: 1120, or the window minus 60) */
    width?: number;
    /**
     * What the panel shows: "all" (default) = the Engagements accordion, the Roles section and the Saved filters accordion;
     * "roles" = only the Roles section (for a screen that lists roles, like the Workflow Roles tab).
     */
    sections?: "all" | "roles";
};

export declare type ProjectsFiltersValue = {
    /** Search box of the Engagements section */
    engagementTerm: string;
    /** The Roles switch: off = the role fields are disabled and do not filter */
    rolesOn: boolean;
    /** Search box of the Roles section */
    roleTerm: string;
    /** Field id → picked option ids ("engagement.<field>" / "role.<field>") */
    fields: Record<string, string[]>;
};

export declare type PrototypeFlow = {
    id: string;
    label: string;
};

export declare function PrototypeFlows({ flows, flow, onFlow, onRestart, label, barActions, children }: PrototypeFlowsProps): default_2.JSX.Element;

export declare type PrototypeFlowsProps = {
    flows: PrototypeFlow[];
    /** Id of the selected flow */
    flow: string;
    onFlow: (id: string) => void;
    /** Shows a Restart button after the flows (starts the selected flow again from its first screen) */
    onRestart?: () => void;
    /** Bar label before the flows (default "Flow") */
    label?: string;
    /** Extra buttons at the right of the bar */
    barActions?: {
        label: string;
        onClick: () => void;
    }[];
    children: default_2.ReactNode;
};

export declare function PrototypeGuide({ screen, steps, screenLabels, defaultEnabled, barActions, offSignal, children }: PrototypeGuideProps): default_2.JSX.Element;

export declare type PrototypeGuideProps = {
    /** Which screen of the prototype is showing */
    screen: string;
    /**
     * The tour. May be passed inline (a new array every render). Step ids must be unique. Don't switch `steps` between empty and
     * non-empty while mounted: with no steps the guide renders only `children`, so the tree shape changes and the prototype remounts.
     */
    steps: GuideStep[];
    /** Readable screen names for the step list (default: the screen id) */
    screenLabels?: Record<string, string>;
    /** Initial state of the Tour switch. For stories / tests; prototypes leave it off */
    defaultEnabled?: boolean;
    /** A counter: every time it changes (to a non-zero value) the tour switches itself off, e.g. when the story the prototype tells is over. The user can switch it on again. */
    offSignal?: number;
    /** Extra controls at the right of the tour bar (shown whether or not the tour is on), e.g. a prototype's "Map". A button (`onClick`), or a selector (`options` + `onSelect`: `label` is the selected value shown in the field) */
    barActions?: {
        label: string;
        onClick?: () => void;
        options?: {
            id: string;
            label: string;
        }[];
        selectedId?: string;
        onSelect?: (id: string) => void;
    }[];
    children: default_2.ReactNode;
};

export declare function PrototypeRibbon({ onRestart, children }: PrototypeRibbonProps): default_2.JSX.Element;

export declare type PrototypeRibbonProps = {
    /** Called when Restart is clicked: put the prototype back in its starting state */
    onRestart: () => void;
    children: default_2.ReactNode;
};

export declare const Radio: ({ label, subLabel, checked, disabled, layout, name, value, onChange, className, id: idProp, }: RadioProps) => JSX.Element;

export declare const RadioGroup: ({ options, value, onChange, name, layout, groupLayout, disabled, className, }: RadioGroupProps) => JSX.Element;

export declare type RadioGroupProps = {
    options: RadioOption[];
    value?: string;
    onChange?: (value: string) => void;
    name?: string;
    layout?: RadioLayout;
    groupLayout?: "row" | "column";
    disabled?: boolean;
    className?: string;
};

export declare type RadioLayout = "horizontal" | "vertical";

export declare type RadioOption = {
    value: string;
    label: string;
    subLabel?: string;
    disabled?: boolean;
};

export declare type RadioProps = {
    label?: string;
    subLabel?: string;
    checked?: boolean;
    disabled?: boolean;
    layout?: RadioLayout;
    name?: string;
    value?: string;
    onChange?: (value: string) => void;
    className?: string;
    id?: string;
};

export declare type ReassignCandidate = {
    id: string;
    name: string;
    initials: string;
    email?: string;
    grade?: string;
    match?: number;
    avail?: number;
};

export declare type ReassignListTab = "shortlist" | "matches" | "other";

export declare type ReassignScope = "this" | "future" | "all";

export declare function ReassignSidePanel({ open, onClose, variant, data, }: ReassignSidePanelProps): default_2.JSX.Element;

export declare type ReassignSidePanelData = {
    roleTitle: string;
    fromName: string;
    /** Bulk variant: number of selected bookings */
    bookingCount?: number;
    /** Bulk variant: selected bookings table */
    bulkBookings?: BulkBooking[];
    thisBookingDate?: string;
    futureBookingDate?: string;
    allBookingsDate?: string;
    allBookingsCount?: number;
    candidates?: ReassignCandidate[];
    lastUpdated?: string;
    onReassign?: (candidateId: string, scope: ReassignScope) => void;
    onCancel?: () => void;
};

export declare type ReassignSidePanelProps = {
    open: boolean;
    onClose: () => void;
    variant?: ReassignVariant;
    data?: ReassignSidePanelData;
};

export declare type ReassignVariant = "matches" | "other" | "loading" | "bulk";

export declare function RelabelCustomFieldsSidePanel({ open, onClose, fieldLabel, items, labels, onApply }: RelabelCustomFieldsSidePanelProps): default_2.JSX.Element;

export declare type RelabelCustomFieldsSidePanelProps = {
    open: boolean;
    onClose: () => void;
    /** The field whose values are relabelled (second line of the header) */
    fieldLabel: string;
    /** The values of the field, in order. `label` is the original name. */
    items: RelabelItem[];
    /** Labels applied so far: item id -> "Display as" (items without an entry show their original name) */
    labels?: Record<string, string>;
    /** Apply was clicked: the labels that differ from the original names (item id -> label) */
    onApply: (labels: Record<string, string>) => void;
};

export declare type RelabelItem = {
    id: string;
    label: string;
};

/** Takes one filter out of a value (by the id of its pill) */
export declare function removeProfilesFilter(v: ProfilesFiltersValue, id: string): ProfilesFiltersValue;

/** Takes one filter out of a value (by the id of its pill) */
export declare function removeWorkforceFilter(v: WorkforceFiltersValue, id: string): WorkforceFiltersValue;

export declare type ReportStatusType = "ready" | "no-data" | "failed" | "pending" | "in-progress";

export declare type ResourcingStep = "not-shortlisted" | "shortlisted" | "shortlisted-reviewer" | "accepted-invite" | "invited" | "accepted-fillbook" | "booked" | "filled" | "declined";

/** Roles section, in grid order (4 per row) */
export declare const ROLE_FILTER_FIELDS: ProjectsFilterField[];

export declare type RoleCard = {
    id: string;
    roleName: string;
    wfState: SmartAllocateWFState;
    lastUpdated: string;
    lastUpdatedWarning?: boolean;
    vacancies: Vacancy[];
};

/** Key/value pair shown in the expanded left column */
declare type RoleField = {
    label: string;
    value: string;
    /** Whether the profile matches this field — shows check (true) or cross (false) */
    matches?: boolean;
};

export declare type RoleLabelValue = {
    /** Short descriptor e.g. "ID", "State", "Privacy" */
    label: string;
    /** Bold value e.g. "100000064", "Open", "Public" */
    value: string;
};

export declare function RoleSidePanel({ open, onClose, data }: RoleSidePanelProps): default_2.JSX.Element;

export declare type RoleSidePanelData = {
    title: string;
    wfState?: WFState;
    activityTag?: string;
    id?: string;
    state?: string;
    privacy?: string;
    participant?: string;
    engagementName?: string;
    engagementLabel?: string;
    onOpenEngagement?: () => void;
    /** Header "open" button — navigates to the role screen */
    onOpenRole?: () => void;
    /** Header manage-roles button */
    onManageRoles?: () => void;
    /** Misalignment alert shown under the header (e.g. "Vacancy #1 has hours misalignment: 40h") */
    misalignmentAlert?: string;
    onFixMisalignment?: () => void;
    owners?: {
        name: string;
        initials: string;
    }[];
    description?: string;
    duration?: string;
    timeLeft?: string;
    dateCreated?: string;
    rolesCount?: string;
    filled?: string;
    skills?: RoleSidePanelSkill[];
    privacyValue?: string;
    privacyInfo?: string;
    creatorName?: string;
    creatorInitials?: string;
};

export declare type RoleSidePanelProps = {
    open: boolean;
    onClose: () => void;
    data: RoleSidePanelData;
};

export declare type RoleSidePanelSkill = {
    label: string;
    proficiency: "basic" | "intermediate" | "advanced";
    core?: boolean;
    verified?: boolean;
};

export declare function RoleSubtitle({ wfState, activityTag, items, className, }: RoleSubtitleProps): default_2.JSX.Element;

export declare type RoleSubtitleProps = {
    /** WF State pill — e.g. "shortlisting" */
    wfState?: WFState;
    /** Activity tag pill label — e.g. "RM to review". Omit to hide. */
    activityTag?: string;
    /** Array of label:value metadata pairs */
    items?: RoleLabelValue[];
    className?: string;
};

/** Sample content of the profile panel (Figma Sidepanel/Profile): stories and screens use it as the default profile, with their own name / job title on top */
export declare const SAMPLE_PROFILE: ProfileSidePanelData;

export declare type SavedFilter = {
    id: string;
    label: string;
};

export declare function SavedFilters({ filters, title, expanded: controlledExpanded, defaultExpanded, onExpandedChange, onRemove, onShare, headerRight, className, }: SavedFiltersProps): default_2.JSX.Element;

export declare type SavedFiltersProps = {
    filters: SavedFilter[];
    /** Override the header label. Defaults to "N saved filters" */
    title?: string;
    /** Controlled expand state */
    expanded?: boolean;
    /** Default expand state (uncontrolled) */
    defaultExpanded?: boolean;
    onExpandedChange?: (expanded: boolean) => void;
    onRemove?: (id: string) => void;
    onShare?: (id: string) => void;
    /** Slot for right-side header actions */
    headerRight?: default_2.ReactNode;
    className?: string;
};

export declare function SearchFilter({ search, onSearchChange, searchPlaceholder, searchWidth, leading, count, filters, onRemoveFilter, onClearFilters, filtersLabel, actions, className, }: SearchFilterProps): default_2.JSX.Element;

export declare type SearchFilterProps = {
    /** Search text */
    search: string;
    onSearchChange: (value: string) => void;
    searchPlaceholder?: string;
    /** Width of the search box. Default 240. */
    searchWidth?: number | string;
    /** Content right after the search box, e.g. a sort dropdown */
    leading?: default_2.ReactNode;
    /** Count text after the search box, e.g. "874 workforce members" */
    count?: default_2.ReactNode;
    /** Applied filters. Empty or undefined: the filters area is not rendered. */
    filters?: AppliedFilter[];
    onRemoveFilter?: (id: string) => void;
    onClearFilters?: () => void;
    /** Label before "Clear all". Defaults to "Filters". */
    filtersLabel?: string;
    /** The buttons at the end of the row (each screen has its own) */
    actions?: default_2.ReactNode;
    className?: string;
};

declare type SelectKey = "member" | "activity" | "skills" | "businessUnit" | "grade" | "category" | "visibility";

export declare function SidePanel({ open, onClose, children, width, className, placement }: SidePanelProps): default_2.JSX.Element | null;

export declare type SidePanelProps = {
    /** Whether the panel is visible */
    open: boolean;
    /** Called when backdrop or close button is clicked, or ESC is pressed */
    onClose: () => void;
    /** Panel content */
    children: default_2.ReactNode;
    /** Width override — defaults to 600px */
    width?: number;
    className?: string;
    /** Which edge to attach to — defaults to "right" */
    placement?: "left" | "right";
};

export declare type SkillGroup = {
    label: string;
    count?: string;
    skills: SkillItem[];
};

export declare type SkillIconFlags = {
    core?: boolean;
    development?: boolean;
    verified?: boolean;
    verifiedCredy?: boolean;
    verifiedFeedback?: boolean;
    career?: boolean;
};

export declare type SkillItem = {
    name: string;
    /** Role required proficiency: "basic" | "intermediate" | "advanced" */
    requiredProficiency?: ProficiencyLevel;
    /** Profile's actual proficiency; omit if profile doesn't have the skill */
    profileProficiency?: ProficiencyLevel;
    /** Skill is required but profile does not meet it */
    missing?: boolean;
    /** Hover tooltip tags */
    tags?: string[];
};

export declare const SkillList: ({ items, theme, disableTooltip, className, }: SkillListProps) => JSX.Element;

export declare type SkillListItem = SkillIconFlags & {
    label: string;
    /** Omit for a plain skill without proficiency dots. */
    proficiency?: ProficiencyLevel;
    tags?: string[];
};

export declare type SkillListProps = {
    items: SkillListItem[];
    theme?: SkillTheme;
    disableTooltip?: boolean;
    className?: string;
};

export declare const SkillMatch: ({ label, requiredProficiency, profileProficiency, missing, substitute, showDivider, tags, theme, className, ...icons }: SkillMatchProps) => JSX.Element;

export declare type SkillMatchProps = SkillIconFlags & {
    label: string;
    requiredProficiency: ProficiencyLevel;
    profileProficiency?: ProficiencyLevel;
    missing?: boolean;
    substitute?: boolean;
    showDivider?: boolean;
    tags?: string[];
    theme?: SkillTheme;
    className?: string;
};

export declare const SkillProfile: ({ label, proficiency, showDivider, tags, theme, className, disableTooltip, ...icons }: SkillProfileProps) => JSX.Element;

export declare type SkillProfileProps = SkillIconFlags & {
    label: string;
    /** Omit to render a plain skill — no proficiency dots and no tooltip (e.g. skills listed on an experience). */
    proficiency?: ProficiencyLevel;
    showDivider?: boolean;
    tags?: string[];
    theme?: SkillTheme;
    className?: string;
    /** Suppress the hover tooltip — useful when SkillProfile is used inside a table or list */
    disableTooltip?: boolean;
};

export declare const SkillRole: ({ label, proficiency, career, showDivider, tags, theme, className, }: SkillRoleProps) => JSX.Element;

export declare type SkillRoleProps = {
    label: string;
    proficiency: ProficiencyLevel;
    career?: boolean;
    showDivider?: boolean;
    tags?: string[];
    theme?: SkillTheme;
    className?: string;
};

export declare type SkillTheme = "light" | "dark";

export declare const SliderNumber: ({ label, value, min, max, step, showInput, onChange, className, }: SliderNumberProps) => JSX.Element;

export declare type SliderNumberProps = {
    label?: string;
    value: number;
    min?: number;
    max?: number;
    step?: number;
    showInput?: boolean;
    onChange?: (value: number) => void;
    className?: string;
};

export declare const SliderPercentage: ({ label, value, step, showInput, onChange, className, }: SliderPercentageProps) => JSX.Element;

export declare type SliderPercentageProps = {
    label?: string;
    value: number;
    step?: number;
    showInput?: boolean;
    onChange?: (value: number) => void;
    className?: string;
};

export declare const SliderRange: ({ label, valueFrom, valueTo, min, max, step, minLabel, maxLabel, showInput, onChangeFrom, onChangeTo, className, }: SliderRangeProps) => JSX.Element;

export declare type SliderRangeProps = {
    label?: string;
    valueFrom: number;
    valueTo: number;
    min?: number;
    max?: number;
    step?: number;
    minLabel?: string;
    maxLabel?: string;
    showInput?: boolean;
    onChangeFrom?: (value: number) => void;
    onChangeTo?: (value: number) => void;
    className?: string;
};

export declare type SliderType = "number" | "range" | "percentage";

export declare function SmartAllocateSidePanel({ open, onClose, data, onCreateScenario, onFillBook, title, tuning, onOpenTuning, }: SmartAllocateSidePanelProps): default_2.JSX.Element;

export declare type SmartAllocateSidePanelData = {
    roleCount: number;
    vacancyCount: number;
    engagementCount: number;
    engagements: EngagementGroup[];
    showAlert?: boolean;
    onCancel?: () => void;
    onFillBook?: () => void;
};

export declare type SmartAllocateSidePanelProps = {
    open: boolean;
    onClose: () => void;
    data?: SmartAllocateSidePanelData;
    onCreateScenario?: () => void;
    /** Called when Fill & Book is clicked, with the number of checked staffed rows and the ids of their vacancies */
    onFillBook?: (count: number, vacancyIds: string[]) => void;
    /** Override the panel title (default "Smart allocate") */
    title?: string;
    /** Read-only AI Tuning summary (e.g. "Cost > Staffing Mix > Utilization"). Row hidden when omitted. */
    tuning?: string;
    /** Opens the AI Tuning panel */
    onOpenTuning?: () => void;
};

export declare type SmartAllocateWFState = "new" | "shortlisting" | "in-review" | "invited" | "pending" | "partially-filled" | "filled" | "partially-booked" | "booked" | "partially-confirmed" | "confirmed" | "not-filled";

export declare type SortDirection = "asc" | "desc" | "none";

export declare type StaffedVacancy = {
    type: "staffed";
    id: string;
    wmName: string;
    wmInitials: string;
    grade: string;
    gradeMatch: boolean;
    cost?: string;
    matchPct: number;
    availPct: number;
    wfState: SmartAllocateWFState;
    /** Soft mismatches — shown as an orange exclamation circle next to the WM */
    concessions?: VacancyIssue[];
    /** Hard mismatches (need approval) — shown as a red error icon next to the WM */
    exceptions?: VacancyIssue[];
};

export declare type SuggestCandidate = {
    id: string;
    name: string;
    initials: string;
    email?: string;
    avatarSrc?: string;
    /** WM grade / rank, e.g. "Manager" */
    rank?: string;
    /** Match with the role, 0–100 */
    match?: number;
    /** Availability for the role, 0–100 */
    avail?: number;
    /** e.g. "Shortlisted" */
    status?: string;
};

export declare type SuggestListTab = "shortlist" | "matches" | "other";

export declare function SuggestSidePanel({ open, onClose, roleTitle, subtitle, vacancies, requestedRank, shortlist, matches, other, suggested, onChange, onDone, }: SuggestSidePanelProps): default_2.JSX.Element;

export declare type SuggestSidePanelProps = {
    open: boolean;
    onClose: () => void;
    /** Role the suggestions are for (header title) */
    roleTitle: string;
    /** Header subtitle (default "Suggested WM") */
    subtitle?: string;
    /** How many WMs can be suggested for the role (default 1) */
    vacancies?: number;
    /** Rank the role asks for: a suggested WM of that rank gets a green check in the Grade column */
    requestedRank?: string;
    /** Candidates per tab */
    shortlist?: SuggestCandidate[];
    matches?: SuggestCandidate[];
    other?: SuggestCandidate[];
    /** WMs already suggested when the panel opens */
    suggested?: SuggestCandidate[];
    /** Every Suggest / remove */
    onChange?: (suggested: SuggestCandidate[]) => void;
    /** Done: the final list (the panel closes itself) */
    onDone?: (suggested: SuggestCandidate[]) => void;
};

export declare function Switch({ checked, defaultChecked, onChange, label, showLabel, layout, labelStyle, disabled, id: providedId, className, }: SwitchProps): default_2.JSX.Element;

export declare type SwitchLayout = "vertical" | "horizontal-left" | "mobile-full";

export declare type SwitchProps = {
    checked?: boolean;
    defaultChecked?: boolean;
    onChange?: (checked: boolean) => void;
    label?: string;
    showLabel?: boolean;
    layout?: SwitchLayout;
    /** Label text style: regular (Body) or selected (Body selected, bold) */
    labelStyle?: "regular" | "selected";
    disabled?: boolean;
    id?: string;
    className?: string;
};

export declare function Table<T extends TableRow = TableRow>({ columns, rows, compact, selectable, selectedRows, onSelectionChange, sortKey, sortDirection, onSort, onRowClick, tone, layout, headerSize, cellAlign, className, }: TableProps<T>): default_2.JSX.Element;

export declare type TableCellType = "text-primary" | "text-regular" | "pill" | "wm" | "number" | "percentage" | "button" | "icon" | "checkbox" | "custom";

export declare type TableColumn<T = Record<string, unknown>> = {
    /** Unique key; also used to read row[key] unless renderCell is provided */
    key: string;
    /** Header label */
    header: string;
    /** Info icon after the header text; hovering or focusing it shows this text in a tooltip (e.g. what the column means) */
    headerInfo?: string;
    /** Cell rendering type — controls how row[key] is displayed */
    type?: TableCellType;
    /** Whether header shows sort arrows */
    sortable?: boolean;
    /** Explicit width (CSS value, e.g. "120px", "20%") */
    width?: string;
    /**
     * Stick this column to the right edge of the table wrapper.
     * Use for action/icon columns that should always be visible when scrolling.
     */
    sticky?: boolean;
    /** Custom cell renderer; receives the row and the resolved value */
    renderCell?: (row: T, value: unknown) => ReactNode;
    /** For type=pill: background colour */
    pillBg?: string;
    /** For type=pill: text colour */
    pillColor?: string;
    /** For type=wm: subtitle below the name */
    wmSubtitle?: boolean;
    /** For type=button: array of button labels (up to 3) */
    buttonLabels?: string[];
    /** For type=button/icon: click handler */
    onButtonClick?: (label: string, row: T) => void;
    /** For type=icon: icon name */
    iconName?: string;
    /** Alignment override; defaults based on type */
    align?: "left" | "center" | "right";
};

declare type TableColumn_2 = {
    id: string;
    label: string;
    visible: boolean;
};

export declare function TablePropertiesSidePanel({ open, onClose, data, }: TablePropertiesSidePanelProps): default_2.JSX.Element;

export declare type TablePropertiesSidePanelData = {
    variant: "default";
    groupingOn?: boolean;
    columns: TableColumn_2[];
    onApply?: (columns: TableColumn_2[], grouping: boolean) => void;
} | {
    variant: "be";
    tabs: BETab[];
    /** Called on every change (a field switched, a field moved): the table follows straight away, there is no Apply button */
    onChange?: (tabs: BETab[]) => void;
};

export declare type TablePropertiesSidePanelProps = {
    open: boolean;
    onClose: () => void;
    data: TablePropertiesSidePanelData;
};

export declare type TableProps<T extends TableRow = TableRow> = {
    columns: TableColumn<T>[];
    rows: T[];
    /** Standard (56px rows, checkbox col) or compact (40px rows, no checkbox) */
    compact?: boolean;
    /** Show checkbox column (standard only) */
    selectable?: boolean;
    /** Controlled selection — array of selected row ids or indices */
    selectedRows?: (string | number)[];
    onSelectionChange?: (selected: (string | number)[]) => void;
    /** Sorting — controlled */
    sortKey?: string;
    sortDirection?: SortDirection;
    onSort?: (key: string, direction: SortDirection) => void;
    /** Makes body rows clickable (pointer cursor) */
    onRowClick?: (row: T) => void;
    /**
     * "default": white surface, neutral-2 hover, cyan selected-row tint.
     * "subtle": neutral-2 surface (header, rows, sticky column), hover neutral-1, no selected-row tint — for tables nested inside a white tile.
     */
    tone?: "default" | "subtle";
    /**
     * "auto" (default): columns grow with their content.
     * "fixed": the table keeps its width, column `width`s are honoured and the rest is shared; text in headers and cells truncates
     * with an ellipsis instead of overflowing (e.g. tables inside a side panel).
     */
    layout?: "auto" | "fixed";
    /** Header text: "body" (default, 14px) or "label" (12px, for dense tables such as the ones in side panels). Colour is the same. */
    headerSize?: "body" | "label";
    /** Vertical alignment of the body cells: "middle" (default) or "top" (rows whose cells hold several lines, e.g. two stacked values; the checkbox lines up with the first line, 34px high unless a wrapper sets `--table-first-line`). */
    cellAlign?: "middle" | "top";
    className?: string;
};

export declare type TableRow = Record<string, unknown> & {
    /** If provided, used as row key in React; otherwise index is used */
    id?: string | number;
};

export declare function Tile({ tileStyle, padding, tint, softTint, onClick, as: Tag, fullWidth, className, children, style, }: TileProps): default_2.JSX.Element;

export declare type TilePadding = "panel" | "content" | "screen";

export declare type TileProps = {
    /** Visual style — controls background, shadow, border */
    tileStyle?: TileStyle;
    /** Padding scale — panel (8px) / content (16px) / screen (24px) */
    padding?: TilePadding;
    /** Light semantic background instead of the style's own. Keeps the style's shadow and click behaviour. */
    tint?: TileTint;
    /** With `tint`: an even lighter shade (the tint mixed with white), for tiles holding a pill in the same colour family so the pill stays visible */
    softTint?: boolean;
    /** Makes the tile a button element with pointer cursor and hover shadow */
    onClick?: () => void;
    /** Render as a specific HTML element (div by default, button if onClick provided) */
    as?: "div" | "article" | "section";
    /** Fill available width */
    fullWidth?: boolean;
    className?: string;
    children?: ReactNode;
    style?: default_2.CSSProperties;
};

export declare type TileStyle = "default" | "selected" | "highlight" | "interactive" | "dark" | "object-dark" | "object-light";

/** Semantic tint: the light shade of a status colour as the background — warning orange-2, error red-2, success green-2, info primary-3, neutral neutral-1 */
declare type TileTint = "warning" | "error" | "success" | "info" | "neutral";

export declare function Toast({ type, message, visible, onClose, className }: ToastProps): default_2.JSX.Element;

declare type ToastContextValue = {
    showToast: (options: ToastOptions) => void;
};

export declare type ToastOptions = {
    type: ToastType;
    message: string;
    /** Auto-dismiss delay in ms. Defaults to 5000. Set to 0 to disable. */
    duration?: number;
    /** Called once, after the exit animation, whether the toast closed by itself or through its cross button */
    onClose?: () => void;
};

export declare type ToastProps = {
    type: ToastType;
    message: string;
    /** Whether the toast is currently visible */
    visible?: boolean;
    onClose?: () => void;
    className?: string;
};

export declare function ToastProvider({ children }: {
    children: default_2.ReactNode;
}): default_2.JSX.Element;

export declare type ToastType = "success" | "warning" | "error";

export declare function Toggle({ options, value, onChange, label, mandatory, disabled, orientation, className, }: ToggleProps): default_2.JSX.Element;

export declare type ToggleOption = {
    value: string;
    /** Text of the button. With `icon` it becomes the tooltip and the accessible name. */
    label: string;
    /** Icon-only button: shows this icon instead of the label (when every option has one the toggle hugs its content instead of filling the width) */
    icon?: IconName;
};

export declare type ToggleProps = {
    options: ToggleOption[];
    /** Currently selected value. Pass undefined for no selection. */
    value?: string;
    onChange?: (value: string) => void;
    /** Optional field label above the buttons */
    label?: string;
    /** Show mandatory asterisk/marker next to label */
    mandatory?: boolean;
    /** Disabled state — no interaction possible */
    disabled?: boolean;
    /** "horizontal" (default): buttons side by side. "vertical": buttons stacked, one above the other (e.g. to line up with two rows of values). */
    orientation?: "horizontal" | "vertical";
    className?: string;
};

export declare function Tooltip({ content, children, placement, maxWidth, disabled, portal, className, }: TooltipProps): default_2.JSX.Element;

export declare type TooltipPlacement = "no-arrow" | "down-center" | "down-left" | "down-right" | "up-center" | "up-left" | "up-right" | "left-center" | "left-up" | "left-down" | "right-center" | "right-up" | "right-down";

export declare type TooltipProps = {
    /** The content shown inside the tooltip bubble */
    content: ReactNode;
    /** The element that triggers the tooltip on hover/focus */
    children: ReactNode;
    placement?: TooltipPlacement;
    /** Max width of the bubble in px. Defaults to 320. Set to 0 to disable. */
    maxWidth?: number;
    /** Disable the tooltip entirely */
    disabled?: boolean;
    /**
     * Draw the bubble in document.body (position: fixed, over the trigger) instead of inside it. Use it when the trigger sits in a container
     * that scrolls or clips (overflow: auto / hidden, e.g. a table cell in a scroll pane): there the default bubble is cut off at the container's edge.
     */
    portal?: boolean;
    className?: string;
};

export declare type TypeaheadResult = {
    id: string;
    type: TypeaheadResultType;
    /** Full label — matched portion shown bold, rest regular */
    label: string;
    /** Bold portion (matched query) — rendered bold, rest of label is regular */
    matchedPart?: string;
    subLabel?: string;
    onOpen?: () => void;
};

export declare type TypeaheadResultType = "profile" | "engagement" | "role" | "search";

export declare function useToast(): ToastContextValue;

export declare type Vacancy = StaffedVacancy | EmptyVacancy;

/** A mismatch between what the role asked for and what the suggested WM has */
export declare type VacancyIssue = {
    field: string;
    requested: string;
    actual: string;
};

export declare type WFState = "new" | "shortlisting" | "in-review" | "invited" | "partially-filled" | "filled" | "partially-booked" | "booked" | "partially-confirmed" | "confirmed" | "not-filled" | "exceptions" | "pending" | "technical-overlay" | "accreditations";

export declare function Wizard({ steps, activeIndex, maxReachableIndex, onChange, className, }: WizardProps): default_2.JSX.Element;

export declare type WizardProps = {
    steps: WizardStep[];
    /** Index of the currently active step (0-based) */
    activeIndex: number;
    /**
     * How far ahead the user can jump. Defaults to activeIndex + 1
     * (only the immediately next step is available).
     * Set to steps.length - 1 to make all future steps available.
     */
    maxReachableIndex?: number;
    onChange?: (index: number) => void;
    className?: string;
};

export declare type WizardStep = {
    id: string;
    label: string;
};

export declare type WizardStepState = "current" | "enabled-previous" | "enabled-next" | "disabled";

export declare type WMCellValue = {
    name: string;
    initials?: string;
    avatarSrc?: string;
};

export declare type WMItem = {
    id: string;
    name: string;
    subLabel?: string;
    avatarSrc?: string;
    initials?: string;
    avatarColor?: string;
    isGroup?: boolean;
};

export declare function workforceFilterPills(v: WorkforceFiltersValue, options?: Partial<Record<SelectKey, DropdownItem[]>>): {
    id: string;
    field: string;
    value: string;
}[];

export declare function WorkforceFiltersSidePanel({ open, onClose, value, onApply, onLive, options, savedFilters, onSave, width }: WorkforceFiltersSidePanelProps): default_2.JSX.Element;

export declare type WorkforceFiltersSidePanelProps = {
    open: boolean;
    onClose: () => void;
    /** What is applied now */
    value?: WorkforceFiltersValue;
    onApply: (value: WorkforceFiltersValue) => void;
    /** With Auto refresh on: every change, as it is made */
    onLive?: (value: WorkforceFiltersValue) => void;
    /** Options per select, replacing the sample ones */
    options?: Partial<Record<SelectKey, DropdownItem[]>>;
    /** Saved filters accordion (default: 14 sample ones) */
    savedFilters?: SavedFilter[];
    onSave?: (value: WorkforceFiltersValue) => void;
    /** Panel width in px (default: 1120, or the window minus 60) */
    width?: number;
};

export declare type WorkforceFiltersValue = {
    /** Workforce member: picked option ids */
    member: string[];
    activity: string[];
    /** Free text (Term) */
    term: string;
    /** Daily availability requirement (% at least); null = not part of the filter (the slider shows 70, muted) */
    availability: number | null;
    /** Time rules switch + the rules */
    timeRules: boolean;
    rules: WorkforceTimeRule[];
    skills: string[];
    businessUnit: string[];
    grade: string[];
    category: string[];
    visibility: string[];
};

export declare function WorkforceMember({ variant, name, initials, avatarSrc, hideAvatar, email, jobTitle, addedBy, datapoints, onClick, className, placeholder, suspended, interest, contractualTimeSlice, suggested, namedResource, }: WorkforceMemberProps): default_2.JSX.Element;

export declare type WorkforceMemberProps = ProfileIconFlags & {
    variant?: WorkforceMemberVariant;
    name: string;
    /** Initials shown in avatar when no src */
    initials?: string;
    /** Avatar photo URL */
    avatarSrc?: string;
    /** Hide avatar entirely */
    hideAvatar?: boolean;
    /** Email address — shown in small-2lines and small-3lines */
    email?: string;
    /** Job title — shown in small-3lines, card, big */
    jobTitle?: string;
    /** "Added by" label for shortlist row (card variant) */
    addedBy?: string;
    /** Key:value datapoints for big variant */
    datapoints?: ProfileDatapoint[];
    /** Click handler */
    onClick?: () => void;
    className?: string;
};

export declare type WorkforceMemberVariant = "small-1line" | "small-2lines" | "small-3lines" | "big" | "card";

export declare type WorkforceTimeRule = {
    start: string;
    end: string;
    amount: string;
    unit: string;
    period: string;
};

export { }
