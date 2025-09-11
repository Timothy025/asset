# Project Finances – Requirement Document
**Module**: R-One Installation Management  
**Feature**: Project Finances (In-Progress Projects)  
**Location**: Tab inside Project Details Page  

---

## 1. Overview
The **Project Finances tab** provides visibility into financial health once a project is **baselined and moved to In Progress**. Users can add expenses against predefined budget categories and track **budget vs. actuals** in real time. The feature ensures transparency, enables variance monitoring, and helps prevent overruns.  

---

## 2. Functional Requirements

### 2.1 Expense Entry
- Users must be able to manually add expenses once the project is In Progress.  
- **Input fields**:  
  - **Expense Category** → Select from budget categories (dropdown). Free-text allowed if expense doesn’t belong to an existing category.  
  - **Amount (₹)** → Numeric, positive values only.  
  - **Date of Expense** → Manual entry (not auto-populated). Must allow backdated and current dates; future dates not permitted beyond project end date.  
  - **Notes / Description** (optional).  
  - **Attachment** (optional; e.g., invoice, receipt).  
- **Action**: “Add Expense” → Updates actuals immediately in the financial views.  

---

### 2.2 Data Presentation (In-Progress View)

The finances tab will show three complementary, non-overlapping views:

#### A. Budget vs. Actual Summary by Bucket (Capital vs Operating)
- Snapshot view for high-level tracking.  
- Visual: Stacked bar or donut chart.  
- Metrics:  
  - Total Budget (₹)  
  - Actual Spent (₹)  
  - % Consumed  
  - Remaining Balance  

#### B. Expense Category Breakdown
- Tabular breakdown of actuals against budgeted categories.  
- Columns:  
  - Category  
  - Budgeted Amount  
  - Actual Spent  
  - Variance (₹ and %)  
  - Status (Under Budget / Over Budget).  
- Categories exceeding budget highlighted in red.  

#### C. Expense Timeline / Cumulative Spend Trend
- Line graph with two curves:  
  - **Planned spend curve** (if distribution data is available).  
  - **Actual cumulative spend** over time.  
- Helps identify spikes, delayed spending, or overshoot trends.  

---

### 2.3 Placement of Expense Input Area
- Located at the **bottom of the Project Finances tab**.  
- Always visible so users can add expenses without navigating away.  

---

## 3. Non-Functional Requirements
- **Responsiveness**: Input and visualization must update in real time.  
- **Performance**: Charts and tables should load without noticeable lag even for projects with 500+ expense entries.  
- **Data Integrity**:  
  - Budget cannot be edited once project is in progress.  
  - Expenses once added cannot be deleted permanently; only soft delete (hidden but retained in history).  
- **Export**: All financial data must be exportable to Excel/CSV.  

---

## 4. Out of Scope (Future Enhancements)
- Alerts/notifications on over-budget scenarios.  
- Linking expense entries to specific workpacks.  
- Multi-currency support.  

---

✅ This version is **scoped only for in-progress projects**, with **manual entry for expense dates**, and puts full emphasis on **tracking and presenting actuals vs. budget**.  
