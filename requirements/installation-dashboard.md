# 📊 Installation Dashboard – Refined Description (with Filtering & Drill-Down)

## 1. Objective
Provide project managers with a clear view of installation performance across throughput, pipeline, efficiency, and strategic deployment — without relying on tricky cumulative KPIs.  
All charts must support consistent filtering and drill-down capabilities for actionable insights.

---

## 2. Dashboard Sections

### 2.1 Throughput & Pipeline Health

- **Chargers Commissioned (Time Series)**
  - Line chart showing chargers that went live weekly/monthly.
  - Overlay: target vs actual (trend focus, not cumulative).
  - **Filtering / Drill-down:**
    - Date range (weekly, monthly, quarterly, custom).
    - Charger type (AC/DC).
    - Power rating (e.g., 7kW, 22kW, 60kW).
    - Assignee.

- **Projects Completed (Time Series)**
  - Bar chart showing # of projects closed over time.
  - **Filtering / Drill-down:**
    - Date range.
    - Assignee.
    - Project size (by # of chargers).

- **New vs Completed Projects**
  - Funnel or grouped bar chart showing inflow vs outflow of projects in the same timeframe.
  - **Filtering / Drill-down:**
    - Date range.
    - Client / partner.
    - Assignee.

---

### 2.2 Work-in-Progress Monitoring

- **Projects by Stage**
  - Donut/stacked bar showing distribution across stages (Site Survey, Civil Works, Electrical, Commissioning).
  - **Filtering / Drill-down:**
    - Assignee.
    - Project size.
    - Clicking on a stage lists the projects in that stage.

- **Project Completion %**
  - Horizontal bar list of ongoing projects with completion %.
  - **Filtering / Drill-down:**
    - Date range (project start date).
    - Assignee.
    - Client / partner.
    - Click-through: opens individual project detail view.

---

### 2.3 Efficiency & Timelines

- **Average Installation Duration (Time Trend)**
  - Line chart showing avg days per project over time (rolling monthly).
  - **Filtering / Drill-down:**
    - Date range.
    - Assignee.
    - Charger type (AC/DC, power rating).
    - Project size.

- **Cycle Time per Stage**
  - Box/violin chart showing median + variation in days for each stage.
  - **Filtering / Drill-down:**
    - Date range.
    - Assignee.
    - Stage-specific filter (focus only on Civil Works, Electrical, etc.).
    - Outlier projects can be clicked to open project detail.

- **Delay Analysis**
  - Visualization: Gantt-style comparison Planned → Forecasts (FC1, FC2…) → Actual.
  - Trend chart: Avg project delay in days over time.
  - **Filtering / Drill-down:**
    - Date range (planned vs actual end date).
    - Assignee.
    - Client / partner.
    - Click-through: view project timeline breakdown.

---

### 2.4 Insights & Mix

- **Charger Mix Installed**
  - Stacked column chart showing AC/DC and power ratings deployed each month/quarter.
  - **Filtering / Drill-down:**
    - Date range.
    - Client / partner.
    - Drill down from AC/DC → specific power bands → individual charger models.

- **Project Efficiency Benchmarks**
  - Comparative view of:
    - Planned vs Actual completion counts by time period.
    - Projects ranked by fastest vs slowest completion.
  - **Filtering / Drill-down:**
    - Date range.
    - Assignee.
    - Project size (by # of chargers).
    - Click-through: highlights top/bottom 5 projects with detailed timeline.

---

## 3. Global Dashboard Filters
In addition to per-chart filtering, the dashboard should have **global filters** applied across all charts:
- Date range (absolute or relative).
- Charger type (AC/DC).
- Power rating band.
- Assignee.
- Client / partner.

---

## 4. Drill-Down Capabilities
- Clicking a data point (bar, line, stage, or project name) should open a **project detail view**.
- Hovering should show contextual tooltips (planned date, forecast shifts, delays, # of chargers).
- Multi-select filters should be available for combined slicing (e.g., “Show projects for Assignee X, DC > 60kW, with Client Y”).

---

# 📊 Installation Dashboard – Bento Layout Spec

## Layout & Grid
- **Bento grid**: responsive, masonry-style.
  - Desktop ≥1280px: 12-column grid, 24px gutters.
  - Tablet 768–1279px: 8-column grid, 16px gutters.
  - Mobile <768px: single column, stacked cards.
- **Card sizes (recommended)**  
  - L (6×4 cols×rows): time-series charts (primary)  
  - M (6×3): distributions, comparisons  
  - S (3×2): quick lists (e.g., “Projects by stage”)  
- **Aspect ratios**: keep charts at **16:9** or **4:3** inside cards to avoid cramped legends.
- **Row height**: 120–140px per grid row for consistent vertical rhythm.

## Chart Cards (shared pattern)
- **Header bar**: Title (left), “Explore” actions (right):  
  - Time grain (W/M/Q), Compare toggle (Target vs Actual), Download (PNG/CSV), Fullscreen.
- **Body**: chart canvas only—no dense tables here.
- **Footer (optional)**: compact legend + last-updated timestamp.
- **States**: loading skeleton (shimmer), empty (friendly message + “adjust filters”), error (retry).
- **Theming**: minimal gridlines, large labels, tooltips with 12–14px type; avoid clutter.

## Fullscreen / Large Screen Mode
- Triggered by **Fullscreen** icon or double-click on the chart area.
- Opens a modal/drawer occupying **90–100% viewport**, with:
  - Larger canvas (auto scales), **pannable/zoomable** time-series.
  - **Secondary controls** only in fullscreen: field pickers, breakdown toggles, trend lines (LOESS/MA).
  - **Comparison lanes**: stack Actual, Plan, Forecasts as separate series with subtle separation.
- **Esc** closes; maintain current filter state.
- When exiting, **persist viewport** (time window & splits) back to the card if feasible.

## Interactions & Slicing
- **Global filters (top bar)**: Date range, Charger type (AC/DC), Power band, Assignee, Client/Partner.
- **Per-chart refinements** (in header): time grain, target overlay, breakdown selector.
- **Cross-filtering** (optional but powerful): clicking a series/category applies a temporary scoped filter (breadcrumb shown under the chart header; “Clear” to reset).
- **Tooltips**: crisp, show value, delta vs previous period, % to target (if enabled).

## Chart-by-Chart Placement (recommended)
Top row (largest impact):
1) **Chargers Commissioned (Time Series)** – L (6×4)  
2) **Projects Completed (Time Series)** – L (6×4)

Middle row:
3) **New vs Completed Projects (Grouped Bars)** – M (6×3)  
4) **Projects by Stage (Stacked Bar / Donut)** – M (6×3)

Lower row:
5) **Average Installation Duration (Line)** – M (6×3)  
6) **Cycle Time per Stage (Box/Violin)** – M (6×3)  
7) **Delay Analysis (Mini Gantt / Swimlane)** – L (12×4) or show as **fullscreen-first** (open via button)

Bottom row:
8) **Charger Mix Installed (Stacked Column)** – L (12×4)  
9) **Project Efficiency Benchmarks (Ranked List + sparkbars)** – M (6×3)

## Performance & UX Guidelines
- **Virtualize** long lists (e.g., ranked projects).  
- **Downsample** dense time-series in cards; render full fidelity in fullscreen.  
- **Lazy-load** off-screen charts; prefetch on hover of fullscreen button.  
- **Keep interactions consistent**: same filter chips and keyboard shortcuts everywhere.

## Accessibility & Usability
- Keyboard: `F` toggle fullscreen, `←/→` move time window, `Esc` exit.  
- Color: pass WCAG AA; don’t rely on color alone—use patterns for series in fullscreen.  
- Tooltips are focusable; provide textual summary under charts for screen readers.

## Techstack
- Use echarts library for all the charts