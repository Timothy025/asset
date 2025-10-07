# Charge Point Details Page – Structured Spec (Ant Design, Time-Series History View)

## 1. Objective
Provide operators and support teams with a **single-page view** of a charge point, emphasizing its **historical lifecycle** and technical components (CPIDs/Serial Numbers), live status, and alerts. The design uses a top-level interactive timeline for context switching.

---

## 2. Page Sections & Data Mapping

The page is structured around the Serial Number's history, allowing users to drill into the operational history of the currently selected **Charge Point ID (CPID)**.

### 2.1 Charger History Timeline (New Top Component)

This component replaces the static header and uses horizontal scrolling to visualize the charger's operational life.

| Spec Requirement | Image/Data Mapping | Ant Design Component | Functionality |
| :--- | :--- | :--- | :--- |
| **Global Date Picker** | Date Picker (top right) | `DatePicker.RangePicker` | Sets the visible range for the timeline graph. |
| **Uptime Timeline Graph** | Horizontal scrolling timeline (Jan, Feb, March...) | Custom **Timeline/Bar Chart** | Visualizes **Uptime** percentage/status across the selected months. Scrolls horizontally to show history. |
| **CPID History Buttons** | Chip buttons: `CPID0001`, `CPID0101` | `Tag` (as interactive chip/button) | **Critical Control:** Clicking selects the CPID, which updates the timeline (to show its operational period) and loads all metrics and tab data specific to that CPID's history. |

### 2.2 Core Metrics & Overview (Below Timeline)

These are derived from the original overview but simplified and made conditional on the selected CPID/Serial Number state.

| Spec Requirement | Image/Data Mapping | Ant Design Component | Notes |
| :--- | :--- | :--- | :--- |
| **Uptime (Current/Selected)** | Uptime (as a core metric) | `Statistic` | Shows Avg. Uptime **for the selected CPID/Timeframe.** |
| **Make & Model** | Make & model: **ABB Terra 54** | `Statistic` | Shows the model associated with the selected CPID. |
| **Session Success Rate** | Session Success (%) | `Statistic` | Key operational metric for the selected CPID/Timeframe. |

---

### 2.3 Tabbed Content Area

The primary content is split into three functional tabs.

#### Tab 1: General Information (Based on Image 37f346.jpg)

This tab displays core technical specifications, live status, and local historical usage for the selected CPID.

| Spec Requirement | Image/Data Mapping | Ant Design Component |
| :--- | :--- | :--- |
| **General Charger Details** | Serial Number, Firmware, Peak Power, Voltage/Current, Connector Count | `Descriptions` |
| **Location Map** | Google Maps snippet | `Card` with `Map` component |
| **Connector Statuses** | Live statuses (Charging, Available, Faulted) with kW details | `Card` (horizontal layout), `Badge` |
| **Live Operational Gauges** | Radial Gauges for Voltage (V), Current (A), and Power (kW) | Custom **Radial Charts** |
| **Connector Status History Chart** | Stacked timeline for **last 7 days** showing all operational states. | `Card` with **Stacked Bar/Timeline Chart** |

---

#### Tab 2: Alerts (Based on Image 38f24a.jpg)

Detailed, filterable list of alerts specific to the currently selected CPID and its operational timeframe.

| Spec Requirement | Ant Design Component | Columns/Functionality |
| :--- | :--- | :--- |
| **Alert Controls** | `Button` (Export), `Input.Search`, `Tabs` (Active/Low/Acknowledged) | Used for filtering and managing the alert list. |
| **Alerts Table** | `Table` | Columns: **ID, Received On, Reported By, Alert, Type, Priority, Status, Suggestion, Actions** (`Create Work` button). |

---

#### Tab 3: Sessions (Replacing Lifecycle)

This tab handles the historical usage data.

| Spec Requirement | Ant Design Component | Notes |
| :--- | :--- | :--- |
| **Historical Sessions** | Recent 10 sessions list (Date, User, Energy, Duration, Cost) | `Table` |
| **Utilization Metrics** | Peak hours, Revenue generated (Line Chart, Statistics) | `Line Chart`, `Statistic` |
| **Service & Maintenance** | Active/Recent Tickets, Maintenance Logs (as a secondary list/timeline within this tab) | `Table`, `Timeline` |
| **Spare Parts** | Assigned Spares List (Part ID, Name, Status, Action: Unassign) | `Table` |

---

## 3. Bento Layout & UI Spec (Time-Series Emphasis)

### 3.1 Layout & Grid

* **Desktop (≥1280px):** 12 columns, 24px gutters.
* **Mobile (<768px):** Single column stack.

### 3.2 Recommended Placement

| Area | Card Section | Suggested Desktop Span (`Col span={X}`) | Notes |
| :--- | :--- | :--- | :--- |
| **1 (Top Context)**| **Uptime Timeline & CPID History** | `span={12}` | Interactive timeline graph and chip buttons. |
| **2 (Metrics Row)** | Uptime, Make/Model, Session Success Metrics | `span={4}` (x3) | Compact `Statistic` cards immediately below the history controls. |
| **3 (Main Content)** | **Tabs** (`General Info`, `Alerts`, `Sessions`) | `span={12}` | Full-width container for the tabbed content. |
| *Inside `General Info`*| General Details & Map | `span={6}` (x2) | Split view for core specs and location. |
| *Inside `General Info`*| Connector Statuses & Gauges | `span={12}` | Full-width row for live data. |
| *Inside `Alerts` Tab* | Alerts History Table | `span={12}` | Full-width table. |
| *Inside `Sessions` Tab* | Sessions Table, Maintenance, Spare Parts | `span={12}` or `span={6}` (x2) | Layout can be split for usage data and service data. |

---

## 4. Ant Design Components

* **Layout**: `Grid`, `Row`, `Col`, `Card`, **`Tabs`**, `Tag` (for CPID buttons).
* **Data Display**: `Descriptions`, `Table`, `Statistic`, `Badge`, `Timeline`.
* **Charts**: Custom **Timeline/Bar Chart** (for Uptime history), ECharts (for Status history).
* **Actions**: `Button`, `Modal`, `Popconfirm`, `Input.Search`.
* **Filters**: `DatePicker.RangePicker`, `Select` (used within relevant tab content only).