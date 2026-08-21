# Commits — 21 August 2026

Branch: `2026_aug`  
Total commits today: **15** (including this README)  
Author: Tim

This file lists every commit made on **Friday, 21 August 2026** (chronological order, oldest first).

---

## Summary

| # | Hash | Time (IST) | Type | Message |
|---|------|------------|------|---------|
| 1 | `4ae8b2d` | 10:35:23 | feat | Integrate PM Policy tab into Master Data, remove PM Policies button from PM page, native FormEngine UI, and User Management Work Pre-Assignment tree & multi-select controls |
| 2 | `ed16793` | 10:35:38 | docs | Update COMMIT_CHANGES.md with final commit hash 4ae8b2d |
| 3 | `c33cfe5` | 14:02:03 | feat | Remove Do after task linking and sidebar hint text from Work Template Builder |
| 4 | `94a0cce` | 14:02:14 | docs | Update COMMIT_CHANGES.md with commit hash c33cfe5 |
| 5 | `0904454` | 14:05:47 | feat | Render Yes/No radio buttons for Boolean tasks and mark conditional sub-tasks as optional in Work Template Builder |
| 6 | `593c805` | 14:06:00 | docs | Update COMMIT_CHANGES.md with commit hash 0904454 |
| 7 | `9e723ca` | 15:06:41 | feat | Cognito Forms parity for WorkTemplateCanvas — inline toolbar, clickable + Add field, clipboard |
| 8 | `0619955` | 15:07:28 | docs | Update COMMIT_CHANGES.md with Cognito Forms parity commit |
| 9 | `cfbfcf6` | 15:08:52 | feat | Remove Label and Choices from right-side settings panel (inline on canvas) |
| 10 | `53c9067` | 15:09:12 | docs | Update COMMIT_CHANGES.md |
| 11 | `e867748` | 15:43:58 | feat | Cognito-style When conditions and Yes/No radio UX in Work template builder |
| 12 | `9b1813e` | 15:44:10 | docs | Update COMMIT_CHANGES.md for When conditions commit |
| 13 | `cd79aa6` | 15:46:15 | feat | Switch Work template Preview to in-page view instead of modal |
| 14 | `8363261` | 15:46:20 | docs | Update COMMIT_CHANGES.md for in-page Preview commit |
| 15 | `ed5bffa` | 15:47:56 | docs | Add README of all commits made on 2026-08-21 |

---

## Feature commits (detail)

### 1. `4ae8b2d` — 10:35:23

**Message:** Integrate PM Policy tab into Master Data, remove PM Policies button from PM page, native FormEngine UI, and User Management Work Pre-Assignment tree & multi-select controls

**Files:**
- `COMMIT_CHANGES.md`
- `src/components/ChecklistModal/ChecklistModal.tsx`
- `src/components/IssueWorkModal/IssueWorkModal.tsx`
- `src/components/PMPolicyManagementModal/PMPolicyManagementModal.css`
- `src/components/PMPolicyManagementModal/PMPolicyManagementModal.tsx`
- `src/pages/ChargingStations/AddChargingStationPage.tsx`
- `src/pages/MasterData/MasterDataPage.css`
- `src/pages/MasterData/MasterDataPage.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.css`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- `src/pages/ProjectDetail/views/KanbanView.tsx`
- `src/pages/RoleManagement/RoleManagement.tsx`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- `vite.config.ts`

---

### 2. `ed16793` — 10:35:38 *(docs)*

**Message:** Update COMMIT_CHANGES.md with final commit hash 4ae8b2d

**Files:** `COMMIT_CHANGES.md`

---

### 3. `c33cfe5` — 14:02:03

**Message:** Remove Do after task linking and sidebar hint text from Work Template Builder

**Summary:** Removed the “Do after” task linking selection/tag from Work Template Builder and checklist task items, and removed sidebar hint instruction text.

**Files:**
- `COMMIT_CHANGES.md`
- `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
- `src/pages/TemplateBuilder/TemplateBuilderPage.css`
- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- `src/utils/templateChecklistGroups.ts`
- `src/utils/workTemplateModel.ts`

---

### 4. `94a0cce` — 14:02:14 *(docs)*

**Message:** Update COMMIT_CHANGES.md with commit hash c33cfe5

**Files:** `COMMIT_CHANGES.md`

---

### 5. `0904454` — 14:05:47

**Message:** Render Yes/No radio buttons for Boolean tasks and mark conditional sub-tasks as optional in Work Template Builder

**Summary:** Rendered Yes/No `Radio.Group` for Boolean tasks; clarified that conditional sub-tasks are optional.

**Files:**
- `COMMIT_CHANGES.md`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`

---

### 6. `593c805` — 14:06:00 *(docs)*

**Message:** Update COMMIT_CHANGES.md with commit hash 0904454

**Files:** `COMMIT_CHANGES.md`

---

### 7. `9e723ca` — 15:06:41

**Message:** feat: Cognito Forms parity for WorkTemplateCanvas — inline toolbar, clickable Add field buttons, clipboard support

**Summary:** Cognito-style builder UX: inline Cut/Copy/Delete/Insert/Paste/Shrink/Grow toolbar, clickable `+ Add field`, clipboard across the builder, Field Settings on select.

**Files:**
- `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- `src/utils/templateChecklistGroups.ts`
- `src/utils/workTemplateModel.ts`

---

### 8. `0619955` — 15:07:28 *(docs)*

**Message:** docs: update COMMIT_CHANGES.md with Cognito Forms parity commit

**Files:** `COMMIT_CHANGES.md`

---

### 9. `cfbfcf6` — 15:08:52

**Message:** feat: remove Label and Choices from right-side settings panel — both are now inline-editable on the canvas

**Summary:** Label and Choices editing moved fully to the canvas; settings panel keeps logic/controls only.

**Files:**
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`

---

### 10. `53c9067` — 15:09:12 *(docs)*

**Message:** docs: update COMMIT_CHANGES.md

**Files:** `COMMIT_CHANGES.md`

---

### 11. `e867748` — 15:43:58

**Message:** feat: Cognito-style When conditions and Yes/No radio UX in Work template builder

**Summary:** When conditions (field / is|is not / datatype-aware value, + AND, delete) stacked vertically with app primary colors. Yes/No as radios; Sub-task removed from Add field; preview visibility supports multi-condition AND / is_not.

**Files:**
- `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- `src/utils/templateChecklistGroups.ts`
- `src/utils/workTemplateModel.ts`

---

### 12. `9b1813e` — 15:44:10 *(docs)*

**Message:** docs: update COMMIT_CHANGES.md for When conditions commit

**Files:** `COMMIT_CHANGES.md`

---

### 13. `cd79aa6` — 15:46:15

**Message:** feat: switch Work template Preview to in-page view instead of modal

**Summary:** Preview uses the same read-only page layout as after Save (no modal). Does not save/mutate data; Save stays available; Exit Preview returns to edit.

**Files:**
- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`

---

### 14. `8363261` — 15:46:20 *(docs)*

**Message:** docs: update COMMIT_CHANGES.md for in-page Preview commit

**Files:** `COMMIT_CHANGES.md`

---

### 15. `ed5bffa` — 15:47:56 *(docs)*

**Message:** docs: add README of all commits made on 2026-08-21

**Files:** `README_COMMITS_2026-08-21.md`

---

## Themes of the day

1. **Master Data / PM / FormEngine / User Management** (`4ae8b2d`)
2. **Work Template Builder cleanup** — remove Do after, Yes/No radios (`c33cfe5`, `0904454`)
3. **Cognito-style Work builder** — toolbar, Add field, settings, When conditions, in-page Preview (`9e723ca` → `cd79aa6`)

For the ongoing append-only commit log, see [`COMMIT_CHANGES.md`](./COMMIT_CHANGES.md).
