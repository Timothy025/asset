# Frontend UI System Guide

Updated: 2026-05-15

This document captures the current frontend UI system for the R-One prototype. Use it when extending this app or recreating the same design language in another product.

The current implementation is based on:

- `package.json`
- `src/App.tsx`
- `src/App.css`
- `src/index.css`
- `src/styles/theme.ts`
- `src/components/Header/*`
- `src/components/Sidebar/*`
- `src/components/PageHeader/*`
- `src/components/CommonSearchInput/*`
- `src/components/DashboardGlobalFilter/*`
- `src/components/FilterModal/*`
- `src/components/ChartCard/*`
- `src/components/ActivityModal/*`
- `src/components/AttachmentGallery/*`
- `src/components/AttachmentModal/*`
- `src/components/ChecklistModal/*`
- `src/components/ChargerDetailsTable/*`
- `src/components/ProjectsList/*`
- `src/components/ProjectsTable/*`
- `src/pages/Dashboard/*`
- `src/pages/Installation/*`
- `src/pages/ProjectDetail/*`
- `src/pages/Notifications/*`
- `src/pages/ReactiveMaintenance/*`
- `src/pages/WorkDetails/*`
- `src/pages/ChargingStations/*`
- `src/pages/ChargePoints/*`
- `src/pages/Clients/*`
- `src/pages/Inventory/*`
- `src/pages/SpareManagement/*`
- `src/pages/MasterData/*`
- `src/pages/Alerts/*`
- `src/pages/PreventiveMaintenance/*`
- `TABLE_UI_STYLE_GUIDE.md`
- `SIDEBAR_DESIGN_SPECIFICATION.md`

## 1. Product UI Direction

This is a dense enterprise operations UI for EV charging infrastructure. The interface should feel like a working console, not a marketing surface.

Core direction:

- Prioritize scanability, compact controls, predictable navigation, and repeat workflows.
- Keep the app neutral and data-forward. Let brand red, status colors, and selected states carry emphasis.
- Build actual operational surfaces as the first screen: dashboards, tables, boards, inboxes, forms, maps, detail pages, and workflows.
- Avoid decorative page sections, oversized hero treatments, and purely atmospheric imagery.
- Keep motion subtle and functional. Hover feedback is useful; visual spectacle is not.
- Use existing Ant Design behavior first, then apply project-specific styling through scoped CSS.

## 2. Stack

Core frontend stack:

- React `18`
- TypeScript
- Create React App via `react-scripts`
- Ant Design `5`
- React Router `6`
- CSS files for page-level and component-level styling
- `src/styles/theme.ts` for shared tokens
- `ConfigProvider` in `src/App.tsx` for Ant Design theme wiring

Major supporting libraries:

- Font Awesome for the primary app icon language.
- Ant Design icons where Ant components or simple system actions already use them.
- `react-icons` only for exceptions already in the codebase, such as the alerts nav icon.
- `@ant-design/charts`, `@ant-design/plots`, Recharts, ECharts, and Google Charts for visual analytics.
- Leaflet and React Leaflet for map-based surfaces.
- `@dnd-kit/*`, `react-dnd`, and `react-dnd-html5-backend` for drag/drop workflows.
- `dayjs` and `date-fns` for date handling.
- `styled-components` for isolated complex widgets such as `AttachmentGallery`.

Default implementation rule:

1. Use Ant Design for component behavior and base layout.
2. Use shared tokens from `src/styles/theme.ts`.
3. Apply scoped CSS through page or component wrapper classes.
4. Use inline styles only for dynamic colors, runtime layout values, or one-off component state.

## 3. Theme Architecture

The UI has three theme layers.

Layer 1: shared token file

- `src/styles/theme.ts` exports typography, colors, spacing, radius, shadows, z-index, transitions, breakpoints, CSS variables, component sizing, and shared button styles.
- Prefer importing tokens from this file instead of repeating raw values.

Layer 2: Ant Design theme provider

- `src/App.tsx` wraps the app in `ConfigProvider`.
- Current global Ant tokens include:
  - `colorPrimary: colors.primary.main`
  - `borderRadius: 8`
  - `fontFamily: IBM Plex Sans`
  - `fontFamilyCode: IBM Plex Mono`
- Component tokens are set for Button, Input, and Switch.

Layer 3: root CSS variables and layout styles

- `src/App.css` defines root values such as `--primary-color`, `--primary-hover`, `--background-color`, `--text-color`, and `--border-color`.
- `src/App.tsx` also exposes status CSS variables on the app layout for project/list status controls.

Guidance:

- Use the theme token first, then the root CSS variable, then a local raw value only when the color or size is truly local.
- Do not introduce new primary colors. Some legacy CSS still contains Ant blue for local controls; new primary actions should use brand red.
- Keep global Ant overrides rare. Most overrides should live under a page or component wrapper.

## 4. Tokens

### Typography

Primary UI font:

- `IBM Plex Sans`

Code, heading, and fixed-width font:

- `IBM Plex Mono`

Current global behavior:

- Body text uses `IBM Plex Sans`.
- Global `h1` through `h6` use `IBM Plex Mono` with `600` weight.
- Many Ant `Typography.Title` instances inherit this heading treatment.

Type scale:

- `xs`: `12px`
- `sm`: `14px`
- `base`: `16px`
- `lg`: `18px`
- `xl`: `20px`
- `2xl`: `24px`
- `3xl`: `30px`
- `4xl`: `36px`

Font weights:

- `regular`: `400`
- `medium`: `500`
- `semibold`: `600`
- `bold`: `700`

Line heights:

- `tight`: `1.2`
- `normal`: `1.5`
- `relaxed`: `1.75`

Usage:

- Use `12px` to `14px` for dense tables, tags, metadata, filters, and row actions.
- Use `16px` for default body and form copy when density allows.
- Use `24px` for primary page titles.
- Use strong weights before increasing type size.
- Use mono for headings, ids, codes, serials, CPIDs, and fixed-width operational readouts.

### Colors

Primary brand:

- Main: `#E23151`
- Hover: `#F04161`
- Active: `#D12141`
- Light: `#FFE6E9`
- Dark: `#B81F3A`

Neutrals:

- Backgrounds: `#FAFAFA`, `#F5F5F5`, `#FFFFFF`
- Text: `#333333`, `#666666`, `#999999`
- Strong text: `#262626`
- Borders: `#E5E5E5`, `#F0F0F0`, `#D9D9D9`

Semantic:

- Success: `#36B37E`
- Warning: `#FFAB00`
- Error: `#FF5630`
- Info: `#0065FF`

Status tokens:

- Completed: blue text on light blue background
- On track: green text on light green background
- At risk: amber text on pale amber background
- Delayed: red/orange text on pale red background
- N/A: gray text on light gray background

Usage:

- Use brand red for primary actions, active tabs/chips, important selected states, and key emphasis.
- Use semantic colors for operational state, not decoration.
- Keep page surfaces white or neutral gray.
- Avoid one-off page palettes that make a module feel disconnected from the system.

### Spacing

Shared spacing scale:

- `4px`
- `8px`
- `16px`
- `24px`
- `32px`
- `48px`
- `64px`
- `96px`

Common practical gaps:

- `4px`: dense icon/text or row internals
- `8px`: compact controls, tags, board cards
- `12px`: header actions, toolbar controls, notification actions
- `16px`: card padding, section gaps, modal groups
- `24px`: page-level separation and roomy modal padding

### Radius

Shared radius scale:

- `4px`
- `8px`
- `16px`
- `24px`
- `9999px`

Actual usage:

- Inputs: mostly `6px` to `8px`
- Buttons: `6px` to `8px`
- Cards: `6px` to `8px`
- Tags/chips: `4px`
- Count bubbles and status pills: fully rounded

### Shadows

Shared shadows:

- Small: `0 2px 8px rgba(0, 0, 0, 0.15)`
- Medium: `0 4px 16px rgba(0, 0, 0, 0.15)`
- Large: `0 8px 24px rgba(0, 0, 0, 0.15)`
- Hover: `0 2px 8px rgba(0, 0, 0, 0.08)`

Actual page usage:

- Cards often use `0 2px 8px rgba(0, 0, 0, 0.06)`.
- Hover cards increase to roughly `0 4px 16px rgba(0, 0, 0, 0.12)`.
- Popovers and overlays use stronger but still soft shadows.

## 5. App Shell

The app shell is defined in `src/App.tsx`, `src/App.css`, `src/components/Sidebar`, and `src/components/Header`.

Structure:

1. Fixed left sidebar.
2. Fixed top header.
3. Main content layout offset by sidebar width.
4. Content area padded below the fixed header.

Core layout values:

- Sidebar expanded width: `240px`
- Sidebar collapsed width: `60px`
- Header height: `64px`
- Main content padding: `88px 24px 24px`
- Mobile content padding: `88px 16px 16px`, then `80px 12px 12px`

Current route surface:

- Dashboard
- Installation and project detail
- Notifications
- Alerts and OCPP alerts
- Charging sessions
- Charging stations
- Charge points and serial detail
- Client-operated serial detail
- Clients
- Inventory
- Spare management
- Partners
- Preventive maintenance
- Work management and work detail
- Master data and email template editor
- Template builder
- Role management
- Settings
- Poggio Rusco demo
- Activity modal demo

### Sidebar

The sidebar is a fixed navigation rail.

Current behavior:

- Starts collapsed by default.
- Expands from `60px` to `240px`.
- Uses a vertical red/orange brand gradient.
- Uses compact `40px` menu rows.
- Selected state uses translucent white.
- Labels are hidden in collapsed mode.
- Logout sits in a fixed footer area.

Icon guidance:

- Use Font Awesome for normal nav items.
- Keep nav icons `16px` in collapsed state and around `18px` in expanded state.
- Add icons through the menu item config object, not through ad hoc CSS.

For exact recreation details, use `SIDEBAR_DESIGN_SPECIFICATION.md`.

### Header

The header is a fixed glass-style app bar.

Current zones:

- Left: R-One logo.
- Right: global search trigger/input, language selector, notification popover, avatar, user identity.

Current behavior:

- Header left offset follows sidebar state: `240px` expanded, `60px` collapsed.
- Search expands inline and closes on outside click.
- Language selector stores `appLanguage` in local storage.
- Notification popover shows latest notifications, tree filters, read/star actions, and a route to the full inbox.
- User identity hides on small screens.

Visual treatment:

- Semi-transparent white background.
- `backdrop-filter: blur(20px)`.
- Soft shadow and subtle bottom border.
- `64px` height.

## 6. Page Composition

### Page Header

Use `PageHeader` for major pages.

Capabilities:

- Home breadcrumb.
- Optional custom breadcrumbs.
- Optional back button.
- Main title.
- Optional center content.
- Right-aligned action area through `children`.

Sizing:

- Title: `24px`, `600`, tight line-height.
- Breadcrumb: `14px`.
- Header buttons: `40px`.
- Header inputs/selects: `40px`.
- Action gap: `12px`.

Example:

```tsx
<PageHeader
  title="Reactive Maintenance"
  breadcrumbs={[{ title: 'Operations', href: '/dashboard' }]}
>
  <Button type="primary">Create</Button>
  <Button>Export</Button>
</PageHeader>
```

Page header rules:

- Use one primary action per header when possible.
- Let secondary actions stay default or text-style.
- Wrap actions on tablet and mobile instead of shrinking text into unreadable labels.
- Prefer icon buttons with tooltips for compact utility actions.

### Page Body

Most pages follow this order:

1. `PageHeader`.
2. Filter bar, search row, or compact toolbar.
3. KPI/stat cards when needed.
4. Main data surface: table, board, chart grid, inbox list, map, or detail panel.
5. Modals, drawers, or popovers for detailed workflows.

### Surface Model

Surface levels:

- App background: `#F5F5F5`.
- Primary containers: white cards or panels.
- Sub-surfaces: `#FAFAFA`, tinted status backgrounds, or light gray grouped areas.
- Active/unread/selected rows: use brand-tinted or status-tinted background.

Common card styling:

- White background.
- `1px solid #f0f0f0`.
- `6px` to `8px` radius.
- Soft shadow only where a card needs separation.

## 7. Controls

### Buttons

Primary buttons:

- Brand red background.
- White text.
- Hover to `#F04161`.
- Active to `#D12141`.

Secondary buttons:

- White or transparent background.
- Visible border when important.
- Neutral or brand-colored text depending on context.

Sizing:

- Page header actions: `40px`.
- Toolbar controls: `32px` to `40px`.
- Row actions: `28px` to `32px`.
- Dense table actions can be as small as `18px` where the existing table pattern requires it.

Guidance:

- Prefer icons for utility actions such as refresh, expand, download, star, mark read, and close.
- Add tooltips when an icon is not self-explanatory.
- Avoid multiple strong primary buttons in the same local section.

### Inputs, Selects, and Date Pickers

Current sizing:

- Global `.ant-input`: `32px`.
- `CommonSearchInput`: `36px`.
- Page header inputs/selects: `40px`.
- Small controls inside popovers: `24px` to `32px`.

Guidance:

- Use `CommonSearchInput` for repeated page search fields.
- Use `RangePicker` for date windows.
- Keep simple filters inline.
- Move multi-dimension filters into `FilterModal` or `DashboardGlobalFilter`.

### Switches

Global switch sizing:

- Width: `28px`
- Height: `16px`
- Handle: `12px`

Use switches only for binary state changes. Use segmented tabs or chip filters for view/status changes.

### Tags, Pills, Badges, and Chips

Use small shaped tokens for:

- Status.
- Module labels.
- Counts.
- Notification tabs.
- Read/unread or starred state.

Common traits:

- `4px` radius for tags.
- Fully rounded badges and count bubbles.
- `11px` to `12px` text in dense areas.
- Strong foreground/background contrast for statuses.

### Tabs

Use tabs for:

- View switching.
- Dashboard segmentation.
- Project/detail sections.
- Modal sections.

Pattern:

- Active state uses brand red.
- Detail pages can use card-style tabs with white tabs and red active text.
- Avoid heavy tab decoration.

## 8. Search and Filters

There are three filter patterns.

Inline toolbar:

- Best for a few filters.
- Usually sits in a white `filters-bar` card.
- Can be sticky for dashboard pages.

Fixed filter panel:

- Used by `FilterModal` and `DashboardGlobalFilter`.
- Width: `420px`.
- Max height: `75vh`.
- Fixed positioning with high z-index.
- Sticky panel header.
- Search at the top.
- Checkbox or date sections below.
- Active filters summary at the bottom when helpful.

Inbox/filter chips:

- Used by notifications.
- Horizontal chip row for quick state filters.
- Tree select for module/event filtering.
- Keep row actions at the right edge.

Guidance:

- Clear and apply actions should be visually easy to find.
- Use local component state while a panel is open, then sync to parent state.
- Close panels on outside click.
- Preserve horizontal scroll for chip rows on small screens.

## 9. Data Views

### Tables

Tables are central to this UI system. Use `TABLE_UI_STYLE_GUIDE.md` as the companion reference.

Standard table rules:

- Header background: `#fafafa`.
- Header text: `#262626`.
- Header font: `12px`, `600`.
- Header padding: `8px 12px`.
- Sticky headers where useful.
- Light row dividers.
- Hover background around `#f5f5f5` or `#f0f0f0`.

Density patterns:

- Standard project/list rows: around `56px`.
- Operational dense rows: `24px` to `32px`.
- Charger details table: very compact rows and tags.

Implementation guidance:

- Scope table overrides under a wrapper such as `.reactive-maintenance-page`, `.charger-details-table`, or `.dashboard-page`.
- Avoid unscoped `.ant-table-*` rules in new work unless the whole app needs the change.
- Keep row actions compact and aligned right or centered.
- Right-align numeric and currency columns.
- Use `IBM Plex Mono` for serials, ids, and numbers when alignment matters.

### Cards and Metric Blocks

Use cards for:

- KPI summaries.
- Chart containers.
- Detail sections.
- Repeated list items.
- Workflow panels.

Card rules:

- Use cards as actual content containers, not decorative section wrappers.
- Do not put cards inside cards unless the nested card is a repeated item or modal content needs it.
- Keep card headers compact and separated by a light border.
- Use fixed or stable heights for chart and dashboard cards.

### Boards and Kanban

Board patterns appear in project and work detail views.

Current pattern:

- Desktop: `repeat(5, minmax(0, 1fr))`.
- Tablet: `repeat(3, minmax(0, 1fr))`.
- Mobile: one-column stack or horizontally scrollable lanes.
- Lane cards use light borders and neutral backgrounds.
- Task cards are compact and data-rich.

Guidance:

- Keep drag handles or drag affordances visible.
- Do not make the whole page horizontally overflow because one board lane is too wide.
- Give lanes stable min widths on small screens.

### Charts

Use `ChartCard` for dashboard chart containers.

Current `ChartCard` behavior:

- Ant `Card` wrapper.
- Header title.
- Optional custom actions.
- Download menu for PNG/PDF/CSV.
- Fullscreen modal.
- Chart body height: `320px`.
- Optional footer.

Guidance:

- Use the charting library already present in the page.
- Keep chart controls in the card header.
- Use compact legends and tooltips.
- Keep export/fullscreen buttons icon-first with tooltips.

### Timelines and Gantt Views

Use existing project list/table and Gantt patterns for schedule-heavy data.

Guidance:

- Show actual and baseline states distinctly.
- Use status colors consistently.
- Keep milestone markers readable and non-overlapping.
- Use `DATE_DISPLAY_FORMAT` from `src/styles/theme.ts` where a shared date format is needed.

### Maps and Asset Details

Charging station, charge point, and operational asset pages can use map/detail panels.

Guidance:

- Maps should support the operational task, not act as decoration.
- Pair maps with dense details, status, warranty/health data, tables, and timelines.
- Keep detail card labels compact: `11px` to `12px`; values around `12px` to `13px`.

## 10. Shared Components

### `PageHeader`

Use for all major pages with breadcrumbs, title, and top-level actions.

### `CommonSearchInput`

Use for repeated page-level search.

Defaults:

- Full width with `maxWidth` default `450`.
- `minWidth` default `200`.
- `36px` height.
- Search icon suffix.
- `allowClear`.

### `Header`

Use only as part of the app shell. It owns global search, language selection, notifications, and user identity.

### `Sidebar`

Use only as part of the app shell. Menu item configuration drives icon, label, route, and selected state.

### `DashboardGlobalFilter`

Use for dashboard-wide date, assignee, charger type, and keyword filtering.

### `FilterModal`

Use for task/work/project filters with keyword, stage, assignee, priority, and status sections.

### `ChartCard`

Use for analytics cards that need download and fullscreen affordances.

### `ProjectsList` and `ProjectsTable`

Use for project operational list and table views. These include progress, stages, status selectors, assignees, and timeline-style rows.

### `ChargerDetailsTable`

Use for very dense charger rows inside project/detail workflows.

### `ChecklistModal`

Use as the reference for complex workflow modals with editing, comments, attachments, assignees, approvers, dates, read-only states, and approval states.

### `ActivityModal`

Use for activity, history, approvals, comments, milestone filtering, and notification-style detail workflows.

### `NotificationButton`

Use when a local page action should open `ActivityModal`.

### `AttachmentGallery`

Use for attachment browsing, previews, document icons, gallery/list modes, pinning, delete actions, and detail metadata.

### `AttachmentModal`

Use for large attachment viewing tied to a task or checklist.

## 11. Repeated Module Patterns

### Dashboard

Pattern:

- `PageHeader`.
- Sticky `filters-bar`.
- Tabs or segmented content.
- KPI/stat cards.
- `ChartCard` grid.
- Dense tables where needed.

Rules:

- Keep filters persistent while scrolling when they drive the whole page.
- Use chart export/fullscreen controls consistently.
- Use `grand-total-row` for financial/metric totals.

### Installation and Projects

Pattern:

- Project-level header and actions.
- Summary stats.
- Collapse groups for grouped project sets.
- List/table views.
- Detail route with board, list, Gantt, calendar, finance, and charger data views.

Rules:

- Keep project rows stable at `56px` where using `ProjectsList`.
- Use status CSS variables for project status controls.
- Allow timeline and table surfaces to scroll horizontally when necessary.

### Notifications

Pattern:

- Full inbox page plus header popover.
- Tab chips for high-level filters.
- Tree select for module/action filters.
- Row grid with title, module, time, and actions.
- Unread rows use a soft brand tint.

Rules:

- Keep star/read actions compact and aligned right.
- Keep the notification title and time readable before metadata.
- Use route paths from notification data for navigation.

### Reactive Maintenance and Work Details

Pattern:

- Dense Ant tables.
- Compact summary cards.
- Activity and approval workflows.
- Filter modal for multi-dimension filtering.

Rules:

- Use dense table spacing intentionally.
- Keep row click targets clear.
- Avoid overriding global button colors in new work; use brand tokens.

### Charging Stations and Charge Points

Pattern:

- Detail shell with cards, descriptions, statistics, tables, tabs, progress, timelines, and forms.
- Compact card headers.
- Operational status tags and badges.

Rules:

- Labels should be small and calm.
- Values should be scan-friendly.
- Keep table and timeline sections compact.

### Master Data, Settings, Roles, Partners, Clients, Inventory

Pattern:

- `PageHeader`.
- Search and filters.
- Table/list primary surface.
- Modal or detail route for edits.

Rules:

- Keep admin pages utilitarian.
- Use consistent toolbar spacing and row actions.
- Avoid bespoke card-heavy layouts unless each card represents a real entity.

### Alerts, Preventive Maintenance, Spare Management

Pattern:

- Dashboard-style grids.
- Status-heavy summaries.
- Tables, charts, attachments, and workflow controls.

Rules:

- Use semantic colors for alert severity.
- Keep analytic widgets in `ChartCard` or a similarly compact panel.
- Preserve dense operational rows on desktop and wrap only when needed.

## 12. CSS Conventions

### Scoping

Use page-level wrappers:

- `.dashboard-page`
- `.installation-page`
- `.project-detail`
- `.notifications-page`
- `.reactive-maintenance-page`
- `.charge-point-detail-page`
- `.charger-details-table`

Rules:

- Put Ant overrides under a page/component wrapper.
- Avoid new unscoped `.ant-*` rules.
- Legacy files contain some shared `.page-header` and `.ant-table` overrides; new code should prefer the shared `PageHeader` component and scoped wrappers.

### Naming

The codebase uses descriptive class names rather than strict BEM.

Good examples:

- `page-header-actions`
- `header-notification-item`
- `notifications-row-actions`
- `dashboard-card`
- `filters-bar`
- `board-columns-container`
- `charger-details-table`

Guidance:

- Prefix deep structures with the component or page name.
- Keep names readable and feature-based.
- Avoid vague names such as `.box`, `.item2`, or `.new-card`.

### Inline Styles

Use inline styles for:

- Dynamic state colors.
- Runtime-computed layout values.
- One-off Ant props where a local class would add noise.

Use CSS files for:

- Stable visual rules.
- Responsive behavior.
- Ant overrides.
- Repeated component states.

### Styled Components

Use `styled-components` only for isolated, self-contained widgets where colocated styling improves maintainability. `AttachmentGallery` is the main current example.

## 13. Responsive Rules

Token breakpoints:

- `xs`: `0px`
- `sm`: `600px`
- `md`: `960px`
- `lg`: `1280px`
- `xl`: `1920px`

Common practical breakpoints in CSS:

- `1400px`
- `1200px`
- `1024px`
- `900px`
- `820px`
- `768px`
- `600px`
- `576px`
- `480px`

Rules:

- Page header actions wrap before text becomes unreadable.
- Multi-column grids collapse progressively: 5 -> 3 -> 1.
- Search/filter rows become vertical stacks under `768px`.
- Data-heavy tables and boards may scroll horizontally.
- Cards reduce padding before removing content.
- Header user identity hides at small widths.
- Sidebar remains collapsed at `60px` on mobile.
- Avoid overlapping text and controls at all breakpoints.

## 14. Accessibility and I18n

Accessibility:

- Use real buttons for clickable actions where possible.
- Add `aria-label` to icon-only custom controls.
- Keep visible focus behavior from Ant Design unless a local override replaces it with an equally clear state.
- Use tooltips for icon-only actions that are not obvious.
- Keep contrast high for status chips and notification states.

I18n:

- `src/utils/i18n.ts` provides `t()` and `getLang()`.
- Current languages are English and Italian.
- The active language is stored in local storage under `appLanguage`.
- Use `t()` for shared navigation, header labels, filter labels, and repeated module labels.

## 15. Implementation Snippets

### Theme Import

```ts
import { colors, spacing, typography, borderRadius, shadows } from '../styles/theme';
```

### Primary Action

```tsx
<Button
  type="primary"
  style={{
    backgroundColor: colors.primary.main,
    borderColor: colors.primary.main,
    borderRadius: 8
  }}
>
  Save
</Button>
```

### Page Header With Search

```tsx
<PageHeader title="Charging Stations">
  <CommonSearchInput
    value={searchTerm}
    onChange={setSearchTerm}
    placeholder="Search stations"
  />
  <Button type="primary">Add Station</Button>
</PageHeader>
```

### Chart Card

```tsx
<ChartCard title="Charging Sessions" onDownload={handleDownload}>
  <SessionsChart data={data} />
</ChartCard>
```

### Board Grid

```tsx
<div className="board-columns-container">
  {columns.map((column) => (
    <section className="board-stage-card" key={column.key}>
      {column.content}
    </section>
  ))}
</div>
```

### Scoped Table Wrapper

```tsx
<div className="reactive-maintenance-page">
  <Table className="projects-table" columns={columns} dataSource={rows} />
</div>
```

### Status Chip

```tsx
<Tag
  style={{
    background: colors.status['on-track'].background,
    color: colors.status['on-track'].text,
    borderColor: colors.status['on-track'].background,
    borderRadius: 4,
    fontWeight: 500
  }}
>
  On Track
</Tag>
```

## 16. Do and Do Not

Do:

- Use the app shell, `PageHeader`, tokens, and scoped CSS patterns.
- Keep data views compact and stable.
- Use brand red consistently for primary and active states.
- Use semantic/status colors for operational meaning.
- Prefer existing shared components before creating new ones.
- Keep tables, boards, filters, and modals responsive.
- Use real charts, maps, tables, and operational details where the page calls for them.

Do not:

- Add a new visual palette for a single page.
- Use unscoped global Ant overrides for local needs.
- Make decorative cards, large hero sections, or marketing layouts inside the app.
- Mix many radii, shadows, and button heights in one local surface.
- Put cards inside cards for page layout decoration.
- Hide important row actions behind unclear icon-only controls.
- Let text overlap, clip badly, or force layout jumps on mobile.

## 17. Migration Checklist

When reusing this system in another frontend:

1. Add `src/styles/theme.ts`.
2. Add root CSS variables from `src/App.css`.
3. Configure Ant Design through `ConfigProvider`.
4. Build the fixed sidebar and header shell.
5. Add `PageHeader`.
6. Add shared control sizing for buttons, inputs, selects, and switches.
7. Add table rules from `TABLE_UI_STYLE_GUIDE.md`.
8. Add `CommonSearchInput`, filter panel patterns, and `ChartCard`.
9. Add cards, tags, badges, status chips, and modal conventions.
10. Add responsive breakpoints after the desktop layout is stable.

## 18. Maintenance Checklist

When adding a new page or feature:

1. Start with the closest existing module pattern.
2. Use tokens from `theme.ts`.
3. Use `PageHeader` unless the surface is a modal or embedded detail panel.
4. Scope page CSS under a wrapper class.
5. Check desktop, tablet, and mobile breakpoints.
6. Verify primary actions use brand red.
7. Verify tables match the table guide.
8. Confirm icon-only controls have accessible labels or tooltips.
9. Keep new shared components small and reusable.
10. Update this guide when a new pattern becomes standard.

## 19. Summary

The current frontend system is a compact enterprise dashboard system built on Ant Design with:

- IBM Plex typography.
- Brand red emphasis.
- Neutral app surfaces.
- Fixed shell navigation.
- Reusable page headers.
- Dense tables and operational rows.
- Chart, board, inbox, filter, attachment, activity, and modal workflows.
- Scoped CSS overrides.
- Responsive layouts tuned for data-heavy pages.

Preserve the shell, tokens, density, and scoped component patterns, and the same UI language will stay coherent as the product grows.
