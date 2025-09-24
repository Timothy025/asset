# Service & Maintenance Dashboard – Refined Description (with Filtering, Drill-Down, Bento Layout, and ECharts)

## 1. Objective
Provide project managers and operations teams with visibility into service & maintenance performance, focusing on workload distribution, field technician productivity, efficiency, quality of fixes, and SLA adherence.  
All charts must support consistent filtering and drill-down capabilities for actionable insights.

---

## 2. Dashboard Sections

### 2.1 Work Status Distribution

- **Status-wise Work (Overall Snapshot)**
  - Donut or stacked bar showing distribution across statuses:
    - Open, Assigned, Working, Under Review, Completed.
  - **Filtering / Drill-down:**
    - Date range.
    - Assignee.
    - Client / partner.
    - Job type (installation, maintenance, repair).
    - Clicking a status lists jobs in that status.

- **Status Over Time (Time Series)**
  - Stacked area or stacked column chart showing how jobs moved across statuses over time.
  - **Filtering / Drill-down:**
    - Date range (daily, weekly, monthly).
    - Assignee.
    - Client / partner.
    - Job type.
    - Hover to see daily/weekly counts per status.

---

### 2.2 Field Technician Productivity

- **Jobs per Technician per Day**
  - Bar chart: x-axis = Technician (assignee), y-axis = Avg jobs completed/day.
  - Option: Heatmap (Technician vs Date with color scale).
  - **Filtering / Drill-down:**
    - Date range.
    - Job type.
    - Client / partner.
    - Click-through on technician → individual productivity trend.

---

### 2.3 Efficiency of Job Completion

- **Avg Time Taken per Job**
  - Box/violin plot showing distribution (min, median, max) of job durations.
  - Grouped by job type.
  - Secondary: trend line of avg duration over time.
  - **Filtering / Drill-down:**
    - Date range.
    - Assignee.
    - Job type.
    - Client / partner.
    - Drill down: view list of longest/shortest jobs.

---

### 2.4 Revisits / First-Time Fix Rate

- **First-Time Fix Rate**
  - KPI + line chart: % jobs fixed on first visit vs requiring revisit.
  - Bar chart breakdown: revisit reasons (e.g., spare parts unavailable, misdiagnosis).
  - **Filtering / Drill-down:**
    - Date range.
    - Assignee.
    - Client / partner.
    - Job type.
    - Drill down: jobs requiring revisit with reason tags.

---

### 2.5 SLA Tracking

- **SLA Compliance (Overall Snapshot)**
  - Donut chart showing % jobs within SLA vs breached.
  - Segmented by Internal SLA vs External SLA (customer-facing).
  - **Filtering / Drill-down:**
    - Date range.
    - Assignee.
    - Job type.
    - Client / partner.

- **SLA vs Actuals (Time Series)**
  - Line chart: SLA target line vs actual avg completion time.
  - Highlights compliance trends.
  - **Filtering / Drill-down:**
    - Date range.
    - Assignee.
    - Job type.
    - Client / partner.
    - Click-through: shows list of SLA-breached jobs.

---

## 3. Global Dashboard Filters
Applied across all charts:
- Date range (absolute or relative).
- Assignee.
- Job type (installation, maintenance, repair).
- Client / partner.

---

## 4. Drill-Down Capabilities
- Clicking a data point (bar, line, donut slice, heatmap cell) opens a job detail view.
- Hover tooltips show contextual fields (job status, SLA, duration, revisit reason).
- Multi-select filters allow combined slicing (e.g., “Assignee X + Maintenance + Client Y”).

---

## 5. Bento Layout & UI Spec

### 5.1 Layout & Grid
- Responsive bento/masonry grid.
  - Desktop ≥1280px: 12 columns, 24px gutters.
  - Tablet 768–1279px: 8 columns, 16px gutters.
  - Mobile <768px: single column stack.
- Card sizes (suggested):
  - L (6×4 cols×rows): time-series and high-importance charts.
  - M (6×3): distributions, comparisons.
  - S (3×2): compact snapshots or lists.
- Aspect ratios inside cards: 16:9 or 4:3 to keep legends readable.
- Row height baseline: 120–140px.

### 5.2 Card Anatomy (consistent across charts)
- Header: Title (left), actions (right) → Time grain (D/W/M), Compare toggle, Download (PNG/CSV), Fullscreen.
- Body: chart canvas (avoid dense tables).
- Footer (optional): compact legend + “last updated” timestamp.
- States: loading skeleton, empty (with guidance), error (with retry).
- Theming: minimal gridlines, large axis labels, 12–14px tooltip text.

### 5.3 Fullscreen / Large View
- Open via fullscreen icon or double-click on the chart.
- Modal occupies 90–100% viewport, with:
  - Larger canvas, zoom/pan for time-series.
  - Secondary controls only in fullscreen: field pickers, breakdown toggles, moving average/LOESS.
  - Comparison lanes for targets vs actuals (separate series with subtle styling).
- Esc closes; preserve filter state. If feasible, persist the zoom window back to the card.

### 5.4 Recommended Placement (example)
Top row:
1) Status-wise Work (Overall) – M  
2) Status Over Time – L

Middle row:
3) Jobs per Technician per Day – M  
4) Avg Time Taken per Job – M

Lower row:
5) First-Time Fix Rate – M  
6) SLA Compliance – M  
7) SLA vs Actuals – L

### 5.5 Performance & UX Guidelines
- Virtualize long lists (e.g., job tables opened from charts).
- Downsample dense series in cards; render full fidelity in fullscreen.
- Lazy-load off-screen charts; prefetch on fullscreen hover.
- Keep interactions consistent: same filter chips and keyboard shortcuts across cards.

---

## 6. ECharts Implementation Notes

### 6.1 General
- Use `renderer: 'canvas'` (default) for performance; switch to `'svg'` only if you need crisp export at small data sizes.
- Enable `dataset` wherever possible to centralize data transforms and reuse across multiple series.
- Prefer `grid` layout with adequate `containLabel: true` to avoid clipped labels.

### 6.2 Chart-specific Tips
- **Donut/Stacked Bar (Status Snapshot):**
  - Use `series.type: 'pie'` with `radius: ['55%', '80%']` for donut.
  - For stacked bar, set `stack: 'status'`; include `label.formatter` for totals in fullscreen.
- **Stacked Area/Column (Status Over Time):**
  - `series.type: 'line'` with `areaStyle: {}` or `type: 'bar'` with `stack`.
  - Use `sampling: 'lttb'` and `dataZoom` (inside + slider) in fullscreen.
- **Bar/Heatmap (Jobs per Technician per Day):**
  - Bar: rotate x-axis labels for long technician names (`axisLabel.rotate: 30–45`).
  - Heatmap: `visualMap` continuous scale; fix `cellSize` for readability.
- **Box/Violin (Avg Time per Job):**
  - Box: use ECharts boxplot helper or precompute quartiles server-side.
  - Violin: emulate via custom series or switch to boxplot + density line in fullscreen.
- **KPI + Line (First-Time Fix Rate):**
  - Show KPI as header text; line series for trend; optional bar series for revisit count.
  - Use dual-axis cautiously; prefer normalized scales.
- **SLA Donut & SLA vs Actuals:**
  - Donut split internal vs external compliance.
  - Line chart: constant SLA target with `markLine`, actuals as main series; add `markArea` for SLA windows if needed.

### 6.3 Interactions
- Tooltips: `trigger: 'axis'` for time-series, `trigger: 'item'` for pies/bars; include deltas vs previous period in formatter.
- Click handlers: `chart.on('click', handler)` to open job detail view; pass filter context in event payload.
- Responsive: call `chart.resize()` on container resize and fullscreen enter/exit.
- Exports: use `getDataURL({ type: 'png' })` for image export; pair with CSV derived from the same dataset.

### 6.4 Accessibility
- Provide descriptive `title` text and `aria.enabled: true`.
- Ensure color contrast (WCAG AA); differentiate series with dashes/patterns in fullscreen when colors are similar.
- Include a textual summary under each chart (visually hidden but screen-reader accessible) describing the key trend.

---

## 7. Accessibility & Usability
- Keyboard: `F` toggles fullscreen, `←/→` moves time window (when focus is on a time-series), `Esc` exits fullscreen.
- Do not rely on color alone; use patterns or markers for critical series in fullscreen.
- Tooltips and focus rings must be keyboard reachable; include escape hatches to clear cross-filters.
