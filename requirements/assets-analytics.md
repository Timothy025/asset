# Assets Dashboard – Refined Description (with Definitions, Filtering, Drill-Down, Bento Layout)

## 1. Objective
Provide asset-level visibility across reliability, availability, performance, and maintenance for EV chargers. The dashboard focuses on failure behavior (MTBF), repair behavior (MTTR), uptime, utilisation (energy/time), maintenance hygiene, performance vs nameplate capacity, session quality, and pre-charge failures.

All charts support consistent filtering and drill-down for actionable insights.

---

## 2. Metric Definitions (for consistency)

- **MTBF (Mean Time Between Failures)**  
  Total operating time between *resolved* failure events ÷ number of failure intervals in the selected window.  
  *Operating time* excludes periods explicitly marked as decommissioned or planned maintenance.

- **MTTR (Mean Time To Repair)**  
  Average time from failure start → asset restored to service (first successful session or status “Available”).

- **Uptime (%)**  
  Time in serviceable states ÷ total scheduled time in window. Planned maintenance may be optionally excluded (toggle).

- **Utilisation by Energy**  
  Sum(kWh delivered) over time; report as absolute and as % of rated energy potential in window (optional).

- **Utilisation by Time**  
  Charging time (actively delivering energy) ÷ total available time.

- **Overdue Maintenance**  
  Assets whose next maintenance due date < today (or selected window end), not yet completed.

- **Performance: Capacity vs Actual Peak**  
  Daily peak delivered power vs charger nameplate/rated capacity (peak as max kW within day).

- **Normal vs Failed Sessions**  
  Sessions classified by outcome: *Normal* (energy delivered, completed/ended gracefully) vs *Failed* (error/abort with <X kWh or specific error codes).

- **Pre-charging Failures**  
  Failures that occur before energy flow begins (e.g., handshake, auth, cable/EVSE errors, payment/auth failures).

---

## 3. Dashboard Sections & Charts

### 3.1 Reliability & Repair

- **MTBF by Asset (Distribution + Leaderboard)**
  - Chart: Horizontal bar (top N assets) + small multiples of boxplot by model.
  - **Filtering / Drill-down:**
    - Date range.
    - Charger type (AC/DC).
    - Power band (e.g., 7, 22, 60, 120 kW).
    - Charger model.
    - Firmware version.
    - Client / partner.
    - Click asset → open asset detail reliability timeline.

- **MTTR Trend (Time Series + Distribution)**
  - Chart: Line (rolling MTTR) plus violin/box for spread in window.
  - **Filtering / Drill-down:**
    - Date range.
    - Charger type, power band, model.
    - Firmware version.
    - Client / partner.
    - Click point → list incidents contributing to MTTR.

---

### 3.2 Availability & Utilisation

- **Uptime (%) Over Time**
  - Chart: Line with optional stacked area of state categories (Available, Charging, Faulted, Maintenance).
  - Toggle: include/exclude planned maintenance.
  - **Filtering / Drill-down:**
    - Date range; time grain (D/W/M).
    - Charger type, power band, model.
    - Firmware version.
    - Client / partner.
    - Click asset/series → state timeline (mini swimlane).

- **Utilisation by Energy (kWh)**
  - Chart: Stacked column by asset or by power band; optional target line (expected energy).
  - **Filtering / Drill-down:**
    - Date range; time grain.
    - Charger type, power band, model.
    - Firmware version.
    - Client / partner.
    - Click bar → sessions list for that asset/period.

- **Utilisation by Time (%)**
  - Chart: Line (rolling %) or heatmap (asset × day).
  - **Filtering / Drill-down:**
    - Date range.
    - Charger type, power band, model.
    - Firmware version.
    - Client / partner.
    - Heatmap cell click → day view with sessions.

---

### 3.3 Maintenance Hygiene

- **Overdue Maintenance (Count + Table Snapshot)**
  - Chart: KPI count + bar by model; compact table in fullscreen.
  - **Filtering / Drill-down:**
    - Date range (due by).
    - Charger type, power band, model.
    - Firmware version.
    - Client / partner.
    - Click row → maintenance work order detail.

- **Maintenance Compliance Trend**
  - Chart: Line showing % tasks completed by due date.
  - **Filtering / Drill-down:**
    - Date range.
    - Charger type, power band, model.
    - Client / partner.
    - Click point → list of tasks due/completed that period.

---

### 3.4 Performance & Quality

- **Capacity vs Actual Peak (Daily)**
  - Chart: Scatter or bullet chart per asset/day  
    - X = Date, Y = Peak kW; reference band = rated capacity; color = % of capacity achieved.
  - **Filtering / Drill-down:**
    - Date range.
    - Charger type, power band, model.
    - Firmware version.
    - Client / partner.
    - Click point → day’s power profile for that charger.

- **Normal vs Failed Sessions (Share & Trend)**
  - Chart: Stacked column (Normal vs Failed) over time + donut snapshot.
  - **Filtering / Drill-down:**
    - Date range; time grain.
    - Charger type, power band, model.
    - Firmware version.
    - Client / partner.
    - Click “Failed” slice → error taxonomy breakdown.

- **Pre-charging Failure Count (and Rate)**
  - Chart: Line (count) with secondary axis for rate (% of session attempts); optional bar by failure reason (auth, comms, cable, EV).
  - **Filtering / Drill-down:**
    - Date range.
    - Charger type, power band, model.
    - Firmware version.
    - Client / partner.
    - Click reason → affected assets + top error codes.

---

## 4. Global Dashboard Filters
Applied across all charts:
- Date range (absolute or relative).
- Charger type (AC/DC).
- Power rating band.
- Charger model.
- Firmware version.
- Client / partner.

*(Note: region/city and project type are intentionally excluded.)*

---

## 5. Drill-Down Capabilities
- Clicking any bar/point/slice opens contextual detail: asset view, sessions list, incident timeline, or maintenance work order.
- Hover tooltips: show value, delta vs previous period, and contributing count (n).
- Multi-select filters permit combined slicing (e.g., “DC + 120 kW + Model X + Firmware Y”).

---

## 6. Bento Layout & UI Spec

### 6.1 Layout & Grid
- Responsive bento/masonry grid.
  - Desktop ≥1280px: 12 columns, 24px gutters.
  - Tablet 768–1279px: 8 columns, 16px gutters.
  - Mobile <768px: single column.
- Suggested card sizes:
  - L (6×4): time-series and high-value charts.
  - M (6×3): distributions/comparisons.
  - S (3×2): snapshot metrics/lists.
- Chart aspect ratio inside cards: 16:9 or 4:3.
- Row height baseline: 120–140px.

### 6.2 Card Anatomy
- Header: Title (left) | Controls (right): time grain (D/W/M), compare toggle (target/benchmark), download (PNG/CSV), fullscreen.
- Body: chart canvas; avoid dense tables in cards (move to fullscreen).
- Footer (optional): compact legend + last updated.
- States: loading skeleton, empty state (with guidance), error (with retry).
- Theming: minimal gridlines, large labels, compact legends; consistent color mapping across charts.

### 6.3 Fullscreen / Large View
- Open via icon or double-click; modal at 90–100% viewport.
- Adds advanced controls: dataZoom, moving average, breakdown pickers, error taxonomy toggles.
- Comparison lanes: Actual vs Target/Benchmark; subtle styling differences.
- Esc closes; preserve filter/zoom state and optionally persist back to card.

### 6.4 Suggested Placement (example)
Top row:
1) Uptime Over Time – L  
2) Normal vs Failed Sessions (Trend) – L

Middle row:
3) MTBF by Asset – M  
4) MTTR Trend – M

Lower row:
5) Utilisation by Energy – M  
6) Utilisation by Time – M  
7) Capacity vs Actual Peak – L

Bottom row:
8) Overdue Maintenance – M  
9) Maintenance Compliance Trend – M  
10) Pre-charging Failure Count – M

---

## 7. Accessibility & Usability
- Keyboard: `F` toggles fullscreen; `←/→` pans time window on focused time-series; `Esc` exits fullscreen.
- Do not rely on color alone; in fullscreen, add patterns/markers for key series and state bands.
- Tooltips and focusable legends must be keyboard reachable; provide visible focus rings.
- Provide a screen-reader-friendly textual summary under each chart describing the main trend and notable outliers.
