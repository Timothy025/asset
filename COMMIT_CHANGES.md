# Commit Changes Record

This document maintains a chronological record of all commits, changed files, and technical summaries for this repository.

## Commit: c89ee38
**Date:** 2026-12-28 10:29:58 +0530
**Message:** fix(rbac): move Capture location on media upload under Installation Checklists

**Files Modified:** 1 file changed, 1 insertion(+), 4 deletions(-)
- `src/pages/RoleManagement/RoleDetail.tsx`:
  - Moved **Capture location on media upload** (`capture_location_on_media_upload`) under **Installation > Actions > Checklists** (right after **Allow task updates outside Working**).

## Commit: 85b9383
**Date:** 2026-12-28 10:22:34 +0530
**Message:** feat(rbac): add Capture location on media upload permission in Installation Actions

**Files Modified:** 1 file changed, 5 insertions(+)
- `src/pages/RoleManagement/RoleDetail.tsx`:
  - Added `capture_location_on_media_upload: true` to `normalizeRoleActions`.

## Commit: f47ba1d
**Date:** 2026-12-24 10:19:39 +0530
**Message:** feat(rbac): add Allow task updates outside Working permission under Installation Checklists

**Files Modified:** 1 file changed, 2 insertions(+)
- `src/pages/RoleManagement/RoleDetail.tsx`:
  - Added `kanban_allow_task_updates_outside_working: true` to `normalizeRoleActions` and **Allow task updates outside Working** under **Installation > Actions > Checklists**.

## Commit: 16118ab
**Date:** 2026-12-22 10:37:34 +0530
**Message:** style(attachments): widen AttachmentModal to 90vw (max 1440px)

**Files Modified:** 1 file changed, 2 insertions(+), 2 deletions(-)
- `src/components/AttachmentModal/AttachmentModal.tsx`:
  - Increased `AttachmentModal` `<Modal>` `width` from `1150` to `90vw` with `maxWidth: 1440`.

## Commit: e75481b
**Date:** 2026-12-22 10:36:04 +0530
**Message:** style(attachments): increase AttachmentModal width to 1150px

**Files Modified:** 1 file changed, 1 insertion(+), 1 deletion(-)
- `src/components/AttachmentModal/AttachmentModal.tsx`:
  - Increased `AttachmentModal` `<Modal>` `width` from `900` to `1150` across the Program / Installation and Project Detail modules.

## Commit: a034414
**Date:** 2026-12-18 10:38:49 +0530
**Message:** feat(templates): open Work template in preview view when clicked

**Files Modified:** 1 file changed, 5 insertions(+), 2 deletions(-)
- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`:
  - Updated Work template rendering so view mode (`!isEditMode`) renders `WorkTemplatePreview` instead of `WorkTemplateCanvas` (matching the **Preview** button view), and ensured clicking **Edit Template** resets `isWorkPreviewMode` to `false` before entering edit mode.

## Commit: ffbce54
**Date:** 2026-12-10 11:04:59 +0530
**Message:** chore(checklist): remove top-bar Attachments icon button

**Files Modified:** 1 file changed, 32 deletions(-)
- `src/components/ChecklistModal/ChecklistModal.tsx`:
  - Removed the redundant paperclip **Attachments** icon button from the modal header toolbar (Attachments are now shown in the right-side panel tab).

## Commit: e51a43e
**Date:** 2026-12-10 10:52:11 +0530
**Message:** style(checklist): increase right panel width to 480px

**Files Modified:** 1 file changed, 2 insertions(+), 1 deletion(-)
- `src/components/ChecklistModal/ChecklistModal.css`:
  - Increased `.checklist-work-activity-panel` width from `400px` to `480px` (`max-width: 45%`).

## Commit: 719796c
**Date:** 2026-12-10 10:49:18 +0530
**Message:** feat(checklist): add Attachments tab after Activity in right panel

**Files Modified:** 2 files changed, 31 insertions(+), 5 deletions(-)
- `src/components/ChecklistModal/ChecklistModal.tsx`:
  - Added an **Attachments** tab right after **Activity** in the right-side `.checklist-work-activity-panel` tabs and rendered `AttachmentGallery` (`wrap={true}`, `showDetails={true}`).
- `src/components/ChecklistModal/ChecklistModal.css`:
  - Tightened `.checklist-work-activity-tabs` gap to `12px`.

## Commit: 22fccd9
**Date:** 2026-12-07 10:34:52 +0530
**Message:** docs: add PACKAGES_AND_SETUP.md with required files and packages

**Files Modified:** 1 file changed, 188 insertions(+)
- `PACKAGES_AND_SETUP.md`:
  - Documented required configuration/setup files, installation instructions (`legacy-peer-deps=true`), npm scripts, overrides, and all runtime and development dependencies.

## Commit: 8e69916
**Date:** 2026-12-04 13:59:22 +0530
**Message:** fix(attachments): point image attachments to valid /images assets

**Files Modified:** 4 files changed, 8 insertions(+), 8 deletions(-)
- `src/components/AttachmentModal/AttachmentModal.tsx`, `src/pages/ProjectDetail/ProjectDetail.tsx`, `src/pages/ProjectDetail/views/BoardView.tsx`, `src/pages/ProjectDetail/views/KanbanView.tsx`:
  - Mapped `url: att.thumbnail || att.url` in `AttachmentModal` and updated mock image attachment `url`s to valid `/images/...` assets.

## Commit: 1b5530e
**Date:** 2026-12-04 13:56:33 +0530
**Message:** fix(attachments): wrap items in AttachmentModal instead of horizontal scrolling

**Files Modified:** 1 file changed, 1 insertion(+)
- `src/components/AttachmentModal/AttachmentModal.tsx`:
  - Passed `wrap={true}` to `AttachmentGallery` so attachment thumbnails wrap across rows instead of horizontal scrolling.

## Commit: f6ec621
**Date:** 2026-12-04 13:27:58 +0530
**Message:** fix(project): make project header and Kanban status headers sticky on scroll

**Files Modified:** 3 files changed, 179 insertions(+), 138 deletions(-)
- `src/pages/ProjectDetail/ProjectDetail.css`, `src/pages/ProjectDetail/ProjectDetail.tsx`, `src/pages/ProjectDetail/views/KanbanView.tsx`:
  - Made `.project-header` and Kanban status headers (`Expand All`, bulk actions, status columns) sticky while scrolling.

## Commit: 86bd776
**Date:** 2026-12-04 13:19:59 +0530
**Message:** feat(checklist): show project name chip in ChecklistModal header

**Files Modified:** 1 file changed, 19 insertions(+), 3 deletions(-)
- `src/components/ChecklistModal/ChecklistModal.tsx`:
  - Added a project name chip (`project?.name`) next to the checklist title in the modal header when opened in the Project / Installation module.

## Commit: 10d72d8
**Date:** 2026-12-03 12:25:01 +0530
**Message:** feat(activity): change Scope All to Checklist and use standard Radio buttons

**Files Modified:** 1 file changed, 24 insertions(+), 21 deletions(-)
- `src/components/ActivityModal/ActivityModal.tsx`:
  - Replaced **Scope** `All` / `Projects` `Radio.Button` pills with standard `<Radio>` radio buttons for **Checklist** and **Projects**.
  - Selecting **Checklist** filters to checklist-linked items and keeps **Checklist (by Stage)** visible; selecting **Projects** filters to project-level items and hides/clears **Checklist (by Stage)**.

## Commit: 4d9be16
**Date:** 2026-12-03 12:07:37 +0530
**Message:** fix(activity): hide Checklist (by Stage) filter when Projects scope is selected

**Files Modified:** 1 file changed, 29 insertions(+), 21 deletions(-)
- `src/components/ActivityModal/ActivityModal.tsx`:
  - Hid and cleared the **Checklist (by Stage)** `TreeSelect` filter whenever **Projects** is selected under **Scope**.

## Commit: 1a7ed8c
**Date:** 2026-12-03 11:32:29 +0530
**Message:** feat(activity): replace filter bar with Filter popover, Stage->Checklist TreeSelect, and remove Milestone chip

**Files Modified:** 1 file changed, 201 insertions(+), 136 deletions(-)
- `src/components/ActivityModal/ActivityModal.tsx`:
  - Removed the Milestone filter option and purple `MILESTONE` chip from activity items.
  - Replaced the inline filter bar with a clean **Filter** popover next to **Sort** featuring Scope (`All` / `Projects`) and a hierarchical **Stage -> Checklist** `TreeSelect` (`stageChecklistTreeData`) matching template stages.
  - Added an active filters bar with removable tags and `Clear all` when filters are active.

## Commit: fd75d49
**Date:** 2026-11-30 12:48:59 +0530
**Message:** feat(policy): sync Master Data Policies design and Coverage Report from demo/powy

**Files Modified:** 3 files changed, 765 insertions(+), 921 deletions(-)
- `src/components/PolicyPreviewModal/PolicyPreviewModal.tsx`
- `src/pages/MasterData/PolicyTab.tsx`
- `src/utils/policyManagement.ts`

## Commit: ebf7773
**Date:** 2026-11-28 12:58:24 +0530
**Message:** feat(project): allow changing project team lead via inline dropdown in Project Details modal

**Files Modified:** 1 file changed, 150 insertions(+), 54 deletions(-)
- `src/pages/ProjectDetail/ProjectDetail.tsx`

## Commit: 9e2c428
**Date:** 2026-11-28 12:58:24 +0530
**Message:** feat(activity): allow multi-selecting Milestone and Projects filter buttons

**Files Modified:** 1 file changed, 26 insertions(+), 15 deletions(-)
- `src/components/ActivityModal/ActivityModal.tsx`

## Commit: b4227aa
**Date:** 2026-11-28 12:58:24 +0530
**Message:** fix(activity): show Milestone and Projects buttons in All and Activity tabs with original radius and non-blue active style

**Files Modified:** 1 file changed, 27 insertions(+), 10 deletions(-)
- `src/components/ActivityModal/ActivityModal.tsx`

## Commit: 463af00
**Date:** 2026-11-28 12:58:24 +0530
**Message:** feat(activity): add checklist filter to All and Activity tabs and Projects chip in Activity tab

**Files Modified:** 1 file changed, 91 insertions(+), 71 deletions(-)
- `src/components/ActivityModal/ActivityModal.tsx`

## Commit: 2766d75
**Date:** 2026-11-28 12:58:24 +0530
**Message:** fix(activity): render image attachment thumbnails by falling back from '#' url to thumbnail path

**Files Modified:** 1 file changed, 1 insertion(+), 1 deletion(-)
- `src/components/ActivityModal/ActivityModal.tsx`

## Commit: 64c46ba
**Date:** 2026-11-26 10:25:32 +0530
**Message:** feat(settings): make Custom Fields notification Offset off by default with enable checkbox

**Files Modified:** 1 file changed, 25 insertions(+), 5 deletions(-)
- `src/pages/Settings/SettingsPage.tsx`:
  - Added an Offset enable checkbox (`customFieldOffsetEnabled`, default `false`) under Notifications > Custom Fields so Offset is off by default and users can enable it to configure `Before`/`After` and `Days` rules while `On-update` remains selected by default.

## Commit: 61b3509
**Date:** 2026-11-25 15:50:50 +0530
**Message:** fix(settings): default On-update checkbox to selected under Custom Fields notifications

**Files Modified:** 1 file changed, 2 insertions(+), 2 deletions(-)
- `src/pages/Settings/SettingsPage.tsx`:
  - Changed `isCustomFieldOnUpdate` default from `false` to `true` so the On-update checkbox is always selected by default under Custom Fields notifications while both Offset and On-update remain independently selectable.

## Commit: e48c5f4
**Date:** 2026-11-25 14:00:55 +0530
**Message:** fix(settings): allow both Offset and On-update to be selectable under Custom Fields notifications

**Files Modified:** 1 file changed, 3 insertions(+), 7 deletions(-)
- `src/pages/Settings/SettingsPage.tsx`:
  - Removed `disabled={isCustomFieldOnUpdate(...)}` from the Offset `Radio.Group`, `InputNumber`, and `Days` label under Custom Fields notifications so both Offset and On-update are independently selectable.

## Commit: d2292fa
**Date:** 2026-11-25 13:11:02 +0530
**Message:** feat(settings): custom field notification Offset and On-update both enabled by default

**Files Modified:** 1 file changed, 2 insertions(+), 2 deletions(-)
- `src/pages/Settings/SettingsPage.tsx`:
  - Changed `isCustomFieldOnUpdate` default from `true` to `false` so both Offset and On-update are enabled/available by default for custom field notifications (ticking On-update disables the offset).

## Commit: 176b740
**Date:** 2026-11-25 12:04:42 +0530
**Message:** feat(project): rejection comment with image attachment below the approval comment

**Files Modified:** 3 files changed, 56 insertions(+), 9 deletions(-)
- `ChecklistModal.tsx/.css`: completed and archived checklists show a seeded "Rejection comment" (with an image attachment) just below the "Approval comment"; comments can carry image attachments, shown as thumbnails with preview.
- `ProjectDetail.tsx`: task comment type gains optional `attachments`.

## Commit: a4f227a
**Date:** 2026-11-25 11:53:44 +0530
**Message:** feat(project): approval/rejection comment chip next to the name; approval comment on completed and archived checklists

**Files Modified:** 5 files changed, 42 insertions(+), 23 deletions(-)
- `ChecklistModal.tsx/.css`: completed checklists, and every checklist in a completed or archived project, show a seeded approval comment; approval/rejection comments show an "Approval comment" / "Rejection comment" chip next to the author's name (replacing "commented").
- `KanbanView.tsx`, `BoardView.tsx`: pass `isTaskCompleted` to the checklist modal for checklists in the Completed column.
- `ProjectDetail.tsx`: project data carries `lifecycleStatus` (`completed` / `archived`).

## Commit: ecce2e6
**Date:** 2026-11-25 11:40:05 +0530
**Message:** feat: approval/rejection chip in checklist comments; Offset + On-update for custom field notifications

**Files Modified:** 6 files changed, 141 insertions(+), 29 deletions(-)
- `ChecklistModal.tsx/.css`: approval/rejection comments are saved to the checklist's Comments with a green "Approved" / red "Rejected" chip and shown in the All timeline.
- `KanbanView.tsx`, `ActivityModal.tsx`: the comment typed in the checklist modal is passed through on Approve/Reject (activity modal no longer re-asks); comments carry `approvalAction`.
- `ProjectDetail.tsx`: task comment type gains optional `approvalAction`.
- `SettingsPage.tsx`: Notifications > Custom Fields gets an Offset column (Before/After + days) and an On-update checkbox; the offset is disabled while On-update is checked.

## Commit: 6577a1f
**Date:** 2026-10-13 17:17:51 +0530
**Message:** fix(role-management): remove Edit Details from installation and Approvals from maintenance modules

**Files Modified:** 1 file changed, 5 deletions(-)
- `src/pages/RoleManagement/RoleDetail.tsx`:
  - Removed `Edit Details` (`modal_edit_details`) from Installation Project Details actions and default actions.
  - Removed `Approvals` (`svc_wd_approvals`, `pm_wd_approvals`) from Reactive Maintenance and Preventive Maintenance Work Details actions and default actions.

**Summary:**
- Removed extra "Edit Details" permission from Installation and "Approvals" from Reactive / Preventive Maintenance modules in Role Management.
- Verified clean build (`npm run build`).

---

## Commit: 37912f5
**Date:** 2026-10-13 17:04:31 +0530
**Message:** feat(role-management): rename attachments header to Allowed attachment sources

**Files Modified:** 1 file changed, 2 insertions(+), 2 deletions(-)
- `src/pages/RoleManagement/RoleDetail.tsx`:
  - Renamed the header action label from `Attachments` to `Allowed attachment sources` in Installation (`modal_attachments`) and Reactive / Preventive Maintenance (`${prefix}wd_attachments`).
  - Preserved direct child actions `In app camera` and `Gallery and files` with their existing permission keys and state handling intact.

**Summary:**
- Renamed the Attachments header label in Role Management to "Allowed attachment sources" across Installation, Reactive Maintenance, and Preventive Maintenance.
- Verified clean build (`npm run build`).

---

## Commit: 00a4916
**Date:** 2026-10-13 16:56:04 +0530
**Message:** feat(role-management): make in-app camera and gallery direct children of attachments

**Files Modified:** 1 file changed, 4 insertions(+), 22 deletions(-)
- `src/pages/RoleManagement/RoleDetail.tsx`:
  - Removed the intermediate "Allowed attachment sources" grouping node under `Attachments` in Installation (`modal_attachments`), Reactive Maintenance (`svc_wd_attachments`), and Preventive Maintenance (`pm_wd_attachments`).
  - Flattened `In app camera` (`modal_attachments_camera`, `svc_wd_attachments_camera`, `pm_wd_attachments_camera`) and `Gallery and files` (`modal_attachments_gallery`, `svc_wd_attachments_gallery`, `pm_wd_attachments_gallery`) to be direct children of `Attachments`.
  - Updated `normalizeRoleActions` to clean up the intermediate source grouping key while preserving full recursive synchronization.

**Summary:**
- Simplified Attachments tree in Role Management to directly nest "In app camera" and "Gallery and files" under "Attachments".
- Verified clean build (`npm run build`).

---

## Commit: cfa5e32
**Date:** 2026-10-13 16:45:36 +0530
**Message:** feat(role-management): add attachment source permissions for installation, reactive, and preventive modules

**Files Modified:** 2 files changed, 284 insertions(+), 86 deletions(-)
- `src/pages/RoleManagement/RoleDetail.tsx`:
  - Expanded `Attachments` actions in Installation (`modal_attachments`), Reactive Maintenance (`svc_wd_attachments`), and Preventive Maintenance (`pm_wd_attachments`) to configure attachment source permissions.
  - Added nested action children for `Allowed attachment sources` containing:
    - `In app camera` (`modal_attachments_camera`, `svc_wd_attachments_camera`, `pm_wd_attachments_camera`)
    - `Gallery and files` (`modal_attachments_gallery`, `svc_wd_attachments_gallery`, `pm_wd_attachments_gallery`)
  - Added recursive permission management helpers:
    - `getAllDescendantKeys`: Gathers all child and sub-child keys for cascading toggles when a parent is clicked.
    - `getLeafKeys`: Retrieves leaf permission keys.
    - `isItemChecked`: Recursively checks whether all descendant leaves are enabled.
    - `isItemIndeterminate`: Dynamically determines indeterminate state across multiple tree depths.
    - `syncParentActionKeys`: Keeps parent/ancestor permission keys synchronized with child selections.
    - `normalizeRoleActions`: Ensures backward compatibility and sets sensible defaults for attachment source permissions.
  - Configured Actions Table with `key={selectedCategory}` and `defaultExpandAllRows: true` so nested source permissions are expanded and accessible across all categories.
- `src/pages/RoleManagement/RoleManagement.css`:
  - Added `.role-management-page .actions-table .ant-checkbox-indeterminate` styling with `#E23151` primary red border and indicator to maintain brand consistency.

**Summary:**
- Added "Allowed attachment sources" with "In app camera" and "Gallery and files" permissions under Attachments in Role Management for Installation, Reactive Maintenance, and Preventive Maintenance modules.
- Implemented multi-depth recursive tree checking and indeterminate state synchronization.
- Verified TypeScript compilation and production build (`npm run build`).

---

## Commit: 0c4a6fb
**Date:** 2026-10-05 15:03:51 +0530
**Message:** fix(notifications): restore Custom Fields notification data and resolve ID collision

**Files Modified:** 3 files changed, 74 insertions(+), 12 deletions(-)
- `src/hooks/useNotificationInbox.ts`:
  - Replaced duplicate IDs `100` and `101` for Custom Fields seed notifications with unique IDs `cf-100` and `cf-101`, preventing collision with Checklists and Milestones accepted status notifications in `defaultNotificationMap`.
  - Added migration and sanitization in `readNotifications` to automatically repair stored localStorage notification lists, restoring corrupted or missing Custom Fields notifications and deduplicating collisions.
- `src/pages/Notifications/NotificationsPage.tsx`:
  - Made the "Custom fields" filter option in the tree select permanently visible when Custom Fields catalog items exist, regardless of dynamic text custom fields state.
  - Enhanced filter matching to case-insensitively match "Custom fields" and "custom_field:" tags to `Custom Fields` module notifications.
- `src/components/Header/Header.tsx`:
  - Aligned tree select options and case-insensitive filter matching for Custom Fields with `NotificationsPage`.

**Summary:**
- Restored missing Custom Fields notifications in the notifications inbox and fixed empty filter results when selecting "Custom fields".
- Verified TypeScript compilation and production build.

---

## Commit: 9229a02 (r-one_mob)
**Date:** 2026-09-30 11:50:09 +0530
**Message:** style(tasks): remove numberOfLines text truncation and ellipsis across task and checklist titles

**Files Modified:**
- r-one_mob: src/screens/TaskDetailScreen.tsx

**Summary:**
- **Removed Ellipsis and Line Truncation on Task and Checklist Titles**:
  - In `TaskDetailScreen.tsx`, removed `numberOfLines={2}` and `numberOfLines={3}` restrictions from:
    - Collapsible checklist banner titles (`styles.formGroupTitle`), allowing long checklist titles to wrap fully across all lines without `...` truncation.
    - Section headers (`styles.sectionHeaderText` and `styles.formSectionTitle`).
    - Flat checklist headers (`styles.checklistHeaderText`).
    - Media attachment slot labels and placeholders.
    - Incomplete mandatory task modal titles and location breadcrumbs.
  - Refactored `formFieldLabelWrapper` to nest inline text elements inside a single `<Text style={styles.formFieldLabel}>`, enabling full natural multi-line wrapping for long task labels and instructions without clipping or ellipsis.

---

## Commit: 19b196b (r-one_mob)
**Date:** 2026-09-30 08:46:49 +0530
**Message:** feat(tasks): remove numbering for child tasks under checklists

**Files Modified:**
- r-one_mob: src/screens/TaskDetailScreen.tsx

**Summary:**
- **Removed Task Numbering for Checklist Children**:
  - In `TaskDetailScreen.tsx`, updated `taskNumbers` `useMemo` so that when `hasChecklistHeaders` is true, sequential numbering is applied strictly to checklist headers and not to child tasks inside checklists.
  - Checklist headers retain their numbering (`1. Check cables for cuts or discoloration`, `2. MCB/MCCB is not burnt and working`, etc.), while individual child tasks display cleanly without task numbers (`Visual Check`, `Remarks: ...`, `Upload 3 photos`, `Remarks`), matching web display.

---

## Commit: ac9db3b (r-one_mob)
**Date:** 2026-09-30 07:50:16 +0530
**Message:** feat(checklists): display checklist numbers and task order identically to web

**Files Modified:**
- r-one_mob: src/data/fieldDemo.ts
- r-one_mob: src/screens/TaskDetailScreen.tsx

**Summary:**
- **Checklist and Task Sequential Numbering & Order Parity with Web**:
  - `TaskDetailScreen.tsx`:
    - Updated `taskNumbers` useMemo calculation so checklist headers are sequentially numbered across sections (`1..14` for EV Charger, `1..48` for EV Infra, `1..22` for HT Yard) without resetting on section headers.
    - Updated child tasks within each checklist block to be numbered `1, 2, 3, 4, ...` starting from 1 for each checklist, matching web structure (`1. Visual Check`, `2. Remarks: <instruction>`, `3. Upload 3 photos`, `4. Remarks`).
    - Fixed checklist header banner to render the sequential number prefix `{num ? `${num}. ` : ''}` and task count badge `({blockTasks.length} tasks)`.
    - Enabled `renderTaskCard` to display `{num}.` for every task item within each checklist block.
  - `fieldDemo.ts`:
    - Removed `showWhenFieldId` and `showWhenEquals` conditional visibility constraints from `instructionRow`, `media`, `numericFields`, and `remarks` across `evInfraChecklist`, `evChargerChecklist`, `htYardChecklist`, and `REACTIVE_FAULT_CHECKLIST`.
    - Ensures instruction rows (`Remarks: ...`), photo upload slots, and remarks are always directly visible in the exact sequence identical to the web app.

---

## Commit: 5ca4e4b
**Date:** 2026-09-30 07:33:00 +0530
**Message:** feat(scheduledPmWorks): move geofenced preventive work PM-1000 to last position among primary PM works

**Files Modified:**
- src/data/scheduledPmWorksData.ts

**Summary:**
- **Reordered Primary Preventive Works**:
  - Moved `PM-1000` (Pune Central Station, Monthly PM for EV Infra) to the 4th position (last among the 4 primary preventive works) with priority 4.
  - Placed `PM-1001` (Shell Recharge), `PM-1002` (Tesco Extra), and `PM-1003` (Moto Services) in positions 1 to 3 with priorities 1, 2, and 3.
  - Aligned with mobile app ordering where the geofenced work `PM-1000` is positioned at the end of the preventive works list.

---

## Commit: a946433 (r-one_mob)
**Date:** 2026-09-30 07:32:35 +0530
**Message:** feat(workOrders): move geofenced preventive work PM-1000 to last position

**Files Modified:**
- r-one_mob: src/data/fieldDemo.ts
- r-one_mob: src/screens/CreateTaskScreen.tsx
- r-one_mob: src/screens/ProjectDetailScreen.tsx

**Summary:**
- **Preventive Work Ordering with Geofencing at Last**:
  - Reordered `WORK_ORDERS` in `fieldDemo.ts` so `PM-1000` (Pune Central Station - geofenced) is positioned at the end of the 4 preventive works (`PM-1001`, `PM-1002`, `PM-1003`, `PM-1000`).
  - Updated `calculateSmartRouteScore` in `ProjectDetailScreen.tsx` with dedicated ranking scores (`PM-1001`: 1000000, `PM-1002`: 999500, `PM-1003`: 999000, `PM-1000`: 998500) so `PM-1000` is displayed at the last position in the worklist view.
  - Reordered mock PM works list in `CreateTaskScreen.tsx`.

---

## Commit: c94a77e
**Date:** 2026-09-30 07:28:00 +0530
**Message:** feat(templates): enable media upload across all checklists and align photo options with mobile

**Files Modified:**
- src/data/evChargerPmWorkTemplate.ts
- src/data/htYardPmWorkTemplate.ts
- src/data/sowOmWorkTemplate.ts

**Summary:**
- **Full Media Upload Parity Across All 84 Checklists**:
  - `evChargerPmWorkTemplate.ts`: Set `photoRequired = true` by default and configured descriptive photo options across all 14 checklists (`Overview of cable condition`, `Close-up of connector sleeve`, `Terminations`, etc.) matching mobile 1:1. Updated `EV_CHARGER_PM_TASK_COUNT` to 57.
  - `htYardPmWorkTemplate.ts`: Set `photoRequired = true` by default so all 22 checklists include `Upload 3 photos` (including checklists 2 and 19). Updated `HT_YARD_PM_TASK_COUNT` to 91.
  - `sowOmWorkTemplate.ts`: Set `photoRequired = true` by default so all 48 checklists include `uploadPhotosTask`. Updated `SOW_OM_TASK_COUNT` to 186.

---

## Commit: 827be51 (r-one_mob)
**Date:** 2026-09-30 07:27:30 +0530
**Message:** feat(fieldDemo): ensure media upload is present across all checklists with descriptive photo options

**Files Modified:**
- r-one_mob: src/data/fieldDemo.ts

**Summary:**
- **Media Upload Enabled Across All Checklists**:
  - `evChargerChecklist`: Set `photoRequired = true` by default and added `photoOptions` parameter. Updated `PREVENTIVE_EV_CHARGER_MONTHLY_CHECKLIST` (all 14 checklists) to include `Upload 3 photos` with descriptive checkpoints matching web.
  - `evInfraChecklist`: Set `photoRequired = true` by default so all 48 checklists include `Upload 3 photos`.
  - `htYardChecklist`: Set `photoRequired = true` by default so all 22 checklists include `Upload 3 photos` (including checklists 2 and 19).

---

## Commit: 18512a2 (r-one_mob)
**Date:** 2026-09-30 07:19:10 +0530
**Message:** style(fieldDemo): exact match on section 6 string with web

**Files Modified:**
- r-one_mob: src/data/fieldDemo.ts

**Summary:**
- **Exact String Alignment**:
  - Aligned Section 6 title in `PREVENTIVE_EV_INFRA_MONTHLY_CHECKLIST` to `'Housekeeping at  Charger Surrounding, Parking'` matching web's `sowOmWorkTemplate.ts` 100% character-for-character.

---

## Commit: c31fca1 (r-one_mob)
**Date:** 2026-09-30 07:14:09 +0530
**Message:** fix: align mobile checklist sections and tasks with web and remove duplicate remarks text

**Files Modified:**
- r-one_mob: src/data/fieldDemo.ts
- r-one_mob: src/screens/TaskDetailScreen.tsx

**Summary:**
- **Eliminated Duplicate Remarks Text (`TaskDetailScreen.tsx`)**:
  - Filtered out `item.type === 'none'` and `item.dataType === 'None'` from `item.isReadOnly` body rendering paths (both fill-only and standard views) so instruction headings render only once in the header with no duplicate italic caption underneath.
  - Set `marginBottom: 2` on instruction headers without child options for a compact, clean layout.
- **Full Checklist Structure Parity with Web App (`fieldDemo.ts`)**:
  - Aligned `PREVENTIVE_EV_CHARGER_MONTHLY_CHECKLIST` to exactly mirror `EV_CHARGER_PM_WORK_TASKS` (TMP011): 1 section (`EV Charger`), 14 checklists, with `Upload 3 photos` only on required photo checkpoints, `Record Values` numeric entry on Checklist 11, and removed fake instruction/media from Checklist 1.
  - Aligned `PREVENTIVE_EV_INFRA_MONTHLY_CHECKLIST` (TMP010): 10 sections, 48 checklists, with `Upload 3 photos` strictly conditioned on `photoRequired = true`.
  - Aligned `PREVENTIVE_HT_YARD_CHECKLIST` (TMP012): 4 sections, 22 checklists, with `Upload 3 photos` only on Checklist 14 (`Capture the HT meter reading`) and `Record Values` numeric entries on Checklists 2 and 19.

---

## Commit: 70a9a84
**Date:** 2026-09-30 06:21:00 +0530
**Message:** feat(maintenance): align reactive and preventive works with mobile app 3 templates and stations

**Files Modified:**
- src/data/scheduledPmWorksData.ts
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx

**Summary:**
- **Aligned 4 Reactive Works & 4 Preventive Works (`ReactiveMaintenancePage.tsx`, `scheduledPmWorksData.ts`)**:
  - Aligned Reactive work `SW003` to `Monthly PM for EV Charger` at `Moto Services - Highway` under template `Monthly PM for EV Charger` (completing 4 Reactive works across Pune Central Station, Shell Recharge, Tesco Extra, and Moto Services).
  - Aligned Preventive work `PM-1003` to `Monthly PM for EV Charger` at `Moto Services` under template `Monthly PM for EV Charger` (completing 4 Preventive works across Pune Central Station, Shell Recharge, Tesco Extra, and Moto Services).
  - Ensures full 1:1 parity between web and mobile repositories across the 3 conditional checklist work templates (`Monthly PM for EV Infra`, `Monthly PM for EV Charger`, and `Half yearly PM for HT Yard`).

---

## Commit: b61c55e
**Date:** 2026-09-29 17:57:58 +0530
**Message:** fix(notifications): resolve build errors and unify custom fields notification filter

**Files Modified:**
- src/data/notificationCatalog.ts
- src/hooks/useNotificationInbox.ts
- src/pages/Notifications/NotificationsPage.tsx
- src/components/Header/Header.tsx

**Summary:**
- **Notification Catalog & Types Alignment (`notificationCatalog.ts`)**:
  - Updated keys 47 and 48 in `notificationCatalog` to set `module: 'Custom Fields'` with actions `'ETA'` and `'Installation date'` (derived via `as const` into `NotificationCatalogItem['module']` and `NotificationCatalogItem['action']`).
  - This resolved 4 TypeScript compilation errors in `src/hooks/useNotificationInbox.ts` where `'Custom Fields'`, `'ETA'`, and `'Installation date'` were previously not assignable to catalog types.
- **Module Metadata in Notifications Page (`NotificationsPage.tsx`)**:
  - Added `'Custom Fields'` mapping to `MODULE_META` with info-themed colors and icon (`faListCheck`) so notifications with module `'Custom Fields'` render their module tag and icon cleanly.
- **Custom Fields Filter Matching (`Header.tsx`, `NotificationsPage.tsx`)**:
  - Updated filter tree selection in both `Header.tsx` and `NotificationsPage.tsx` to display a single unified "Custom fields" filter option.
  - Corrected filter matching logic to strictly match `notification.module === 'Custom Fields'` instead of returning `true` for all items when the filter is active.
- **Seed Notifications (`useNotificationInbox.ts`)**:
  - Added seed notifications for Custom Fields (`ETA` and `Installation date`) to verify custom fields filtering and notification display.

---

## Commit: e93b3a1
**Date:** 2026-09-29 17:40:14 +0530
**Message:** feat(installation): add datatype-based sorting and filtering to custom fields and project detail columns

**Files Modified:**
- src/pages/Installation/Installation.tsx

**Summary:**
- **Dynamic Sorting & Filtering for Custom Fields (`Installation.tsx`)**:
  - Implemented `getCustomFieldColumnDefinition` helper that dynamically configures Ant Design `sorter`, `filters`, `filterIcon`, `filterSearch`, `filteredValue`, and `onFilter` based on `field.datatype`:
    - `date`: Chronological sorting (`getDateSortValue`), distinct formatted date filters (`D MMM YYYY`), and exact date matching in `onFilter`.
    - `number`: Numeric comparison sorting, unique sorted numeric filters, and numeric match in `onFilter`.
    - `checkbox`: Boolean sort order, binary `Yes`/`No` filter options, and boolean matching.
    - `select` / `multiselect` / `radio`: Alphabetical sorting, unique options aggregated from `field.options` and row values, and array/equality matching in `onFilter`.
    - `text` / `textarea` / default: Case-insensitive alphabetical sorting, distinct non-empty text filters, and case-insensitive substring matching in `onFilter`.
  - Applied to all columns in `projectDetailCustomFields` and `stationCustomFields`.
- **Sorting & Filtering for Project Detail Date Columns (`Installation.tsx`)**:
  - Added filter dropdowns with unique formatted dates, search, and matching to `projectPlannedStart`, `projectActualStart`, `projectPlannedEnd`, `projectActualEnd`, and `signatureDate`.
- **Enhanced Table Filter State & Matching (`Installation.tsx`)**:
  - Updated `handleTableFilterChange` to support both single and multi-selection filters.
  - Updated `filteredProjects` memo to filter rows by active custom field values and base project detail date filters.
- **Deduplication & Scope Clean Up (`Installation.tsx`)**:
  - Cleaned up shadowed duplicate functions (`getDateSortValue`, `getSignatureDate`, `getMilestoneDateValue`, `getFieldValue`) in component render body and consolidated them at module scope.

---

## Commit: b83e3fe
**Date:** 2026-09-29 17:26:07 +0530
**Message:** feat(installation): remove charger details custom fields from table and column config

**Files Modified:**
- src/pages/Installation/Installation.tsx

**Summary:**
- **Removed Charger Details Columns from Installation Table (`Installation.tsx`)**:
  - Removed the `Charger Details` column group and individual charger detail custom field columns from the main Installation Project table.
  - Retained `Project details` and `Charging Stations` column groups with all mock and custom field data intact.
- **Removed from Column Configuration & Visibility Defaults (`Installation.tsx`)**:
  - Removed `chargerDetails` from `BASE_COLUMN_CONFIG_OPTIONS`, `groupedColumnConfigOptions`, `defaultVisibleColumnKeys`, and `availableColumnOptions`.
  - Added auto-cleanse in column migration `useEffect` to safely prune any stored `chargerDetails` or `field-cd-*` keys from existing browser `localStorage`.

---

## Commit: 831701d
**Date:** 2026-09-29 14:35:10 +0530
**Message:** feat(installation): separate custom field column groups and populate mock data

**Files Modified:**
- src/pages/Installation/Installation.tsx
- src/pages/MasterData/MasterDataPage.tsx

**Summary:**
- **Separate Custom Field Groups in Installation Table (`Installation.tsx`)**:
  - Organized custom fields into three distinct, dedicated grouped column headers: `Project details`, `Charging Stations`, and `Charger Details`, matching Master Data structure.
  - Excluded media data types (`media`, `image`, `video`, `document`) from table columns.
  - Added `status` to `DEFAULT_VISIBLE_COLUMN_KEYS` and `BASE_COLUMN_CONFIG_OPTIONS`, and ensured column migration applies to existing `localStorage`.
- **Complete Mock Data Population (`Installation.tsx`)**:
  - Enriched `castProjectsFromJson` to seed comprehensive, realistic mock data for all project details, charging station, and charger details fields, ensuring no empty `-` values appear.
  - Added smart context-aware fallback generator in `getFieldValue` for dates, options/selects, numbers, text, and booleans, ensuring resilience even for newly created Master Data custom fields.
  - Updated milestone dates and actual end date rendering fallbacks.
- **Master Data Charger Details Auto-Migration (`MasterDataPage.tsx`)**:
  - Added default custom fields and auto-migration helpers (`withDefaultChargerDetailsFields` and `withDefaultChargingStationsFields`) so older `localStorage` configurations automatically restore the missing Charger Details and Charging Stations custom fields.

---

## Commit: 0ddf193
**Date:** 2026-09-28 11:05:30 +0530
**Message:** refactor(inventory): remove Charger Requests metric card and center search bar

**Files Modified:**
- src/pages/Inventory/Inventory.css
- src/pages/Inventory/Inventory.tsx

**Summary:**
- **Removed Charger Requests Metric Card (`Inventory.tsx`, `Inventory.css`)**:
  - Removed the purple Charger Requests metric card from the top metric cards grid.
  - Updated the metrics grid from `repeat(4, 1fr)` to `repeat(3, 1fr)` so the remaining 3 cards (Network Inventory, Warehouse Inventory, and Client Inventory) evenly span the full container width.
- **Center-Aligned Search Bar & Consolidated Actions (`Inventory.tsx`, `Inventory.css`)**:
  - Re-architected the header to match other modules (e.g., Charging Stations, Reactive/Preventive Maintenance, Spare Management):
    - Left: Title `<h1>Inventory Management</h1>`
    - Center: `<CommonSearchInput />` centered via flex (`justify-content: center`, `flex: 1`, `maxWidth={400}`)
    - Right: Unified `.inventory-header-actions` grouping notifications Popover (bell), Download reports Dropdown, and "+ Add Charger" button.
  - Updated responsive media queries (992px, 768px, 576px, 480px) to handle `.inventory-header-actions` and 3-card grid seamlessly.

---

## Commit: 67e3373
**Date:** 2026-09-25 17:59:06 +0530
**Message:** refactor(work-order): remove Cancel Template button in favor of Select clear icon

**Files Modified:**
- src/components/IssueWorkModal/IssueWorkModal.tsx
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx

**Summary:**
- **Removed Cancel Template Button (`ReactiveMaintenancePage.tsx`, `IssueWorkModal.tsx`)**:
  - Removed the standalone `<Button>Cancel Template</Button>` located beside the template selector in the Tasks panel header for both the reactive maintenance page creation drawer and the issue/work modal.
  - Template deselection remains smoothly supported via the built-in `allowClear` / `onClear` icon in the Ant Design `<Select>` dropdown.

---

## Commit: efe75c8
**Date:** 2026-09-25 16:07:40 +0530
**Message:** fix(reactive): fix vertical text alignment and knob position on Charger Operation Type toggle

**Files Modified:**
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.css
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx

**Summary:**
- **Fixed Vertical Alignment of Text & Knob on Toggle Pill (`ReactiveMaintenancePage.css`, `ReactiveMaintenancePage.tsx`)**:
  - Replaced the Ant Design switch internal negative-margin text layout (which caused the "Network" text to sag and render at the very bottom border) with a custom `.charger-operation-toggle-pill` component.
  - The white knob is precisely centered vertically at `top: 3px`, `width: 18px`, `height: 18px` inside a `24px` high pill.
  - The inner text ("Client" / "Network") uses exact `line-height: 24px`, ensuring it is 100% vertically centered and legible without vertical distortion or cutting off at the bottom.
  - Set `width: 88px` with appropriate horizontal padding (`padding-left: 24px, padding-right: 10px` when Network; `padding-left: 10px, padding-right: 24px` when Client) to guarantee zero overlap with the knob.
  - Added smooth sliding transition (`0.22s`) for the knob and background color transition (`#E23151` ↔ `#9ca3af`).
  - Added keyboard accessibility support (`role="switch"`, `tabIndex={0}`, Space/Enter toggle handler).

---

## Commit: 9cf1c02
**Date:** 2026-09-25 16:02:36 +0530
**Message:** style(reactive): adjust Charger Operation Type toggle to exact single Switch design and increase width for full text visibility

**Files Modified:**
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.css
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx

**Summary:**
- **Replaced 3-Piece Toggle with Exact Single Switch Design (`ReactiveMaintenancePage.tsx`, `ReactiveMaintenancePage.css`)**:
  - Removed outer text pills and standalone switch container; replaced with the exact single Ant Design `<Switch />` with `checkedChildren="Client"` and `unCheckedChildren="Network"`.
  - Increased switch `min-width` to `92px` (and `height: 24px`) with `padding: 0 4px` so that both "Client" and "Network" text strings are completely visible inside the pill alongside the circular white handle, preventing text truncation or squishing.
  - Active client state is highlighted with `#E23151` (coral/red) and inactive network state with `#a8adb7` (grey), matching the user-provided reference screenshots.

---

## Commit: d9e444e
**Date:** 2026-09-25 15:56:04 +0530
**Message:** fix(maintenance): allow cancelling selected template in create Reactive and PM work modals

**Files Modified:**
- src/components/IssueWorkModal/IssueWorkModal.tsx
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx

**Summary:**
- **Enabled Template Cancellation in Create Reactive Maintenance Modal (`ReactiveMaintenancePage.tsx`)**:
  - Added dedicated `handleClearTemplate` handler and updated `handleTemplateSelect` to cleanly handle falsy/undefined values when the user clears the selection.
  - Enabled `allowClear` and wired `onClear={handleClearTemplate}` on both empty and populated template dropdowns.
  - Added an explicit, visible **Cancel Template** button beside the template selector in the Tasks header so users can immediately deselect the template and return to the initial "Add Task" / "Select Template" blank canvas.
- **Enabled Template Cancellation in Create PM Work Modal (`IssueWorkModal.tsx`)**:
  - Added `handleClearTemplate` and updated `handleTemplateSelect` to clear `selectedTemplate`, reset `template` form field, and clear `localWorkTasks` when called with `undefined` (triggered by Ant Design Select's clear action).
  - Added `allowClear` and `onClear={handleClearTemplate}` on the template select input.
  - Added an explicit **Cancel Template** button beside the template dropdown in the Tasks panel header for one-click template cancellation.

---

## Commit: 8d4b8ed
**Date:** 2026-09-25 14:28:38 +0530
**Message:** feat(reactive-maintenance): add Charger Operation Type toggle with Client/Network mode in Create Reactive Work modal

**Files Modified:**
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx

**Summary:**
- **Charger Operation Type Toggle Added (`ReactiveMaintenancePage.tsx`)**:
  - Added `chargerOperationType` state (`'Client' | 'Network'`, default `'Network'`) and `selectedClientName` state to track the toggle value and cascade-select the serial number.
  - Rendered a pill-style **Client | Network** toggle at the top of the Create Reactive Maintenance modal's left column, above the Title field, visually matching the screenshot design: active pill fills `#E23151` (Client) or `#8c8c8c` (Network); inactive side remains `#f0f0f0` with dark text.
  - When **Network** (default): the form shows `Charging Station` (required) and `Charge Point` fields — exactly the existing behaviour.
  - When **Client**: the form shows `Client Name` (required, dropdown of client names) and `Serial Number` (required, cascaded dropdown — disabled and showing `Select a client first` until a client is chosen, then populated with that client's serial numbers).
  - Serial number options are keyed per client: TechCorp Solutions, Mike Chen, Lisa Rodriguez, Metro Transit Authority, Acme Logistics Pvt Ltd, Sun Mobility Pvt Ltd, GreenFleet India each have 2–4 realistic serial numbers.
  - Switching the toggle resets both client/serial and station/chargepoint fields via `createWorkForm.setFieldsValue(...)`.
  - `handleCloseCreateWorkModal` resets `chargerOperationType` back to `'Network'` and clears `selectedClientName`.
  - `finishCreateWork` updated: `location` now resolves from `clientName` first, then `chargingStation`; `charger` resolves from `chargePoint` first, then `serialNumber`.
  - `handleCreateWork` updated: `stationFromValues` now falls back through `clientName → chargingStation → selectedChargingStation`.

---

## Commit: bb4d7fc
**Date:** 2026-09-25 12:15:24 +0530
**Message:** fix(checklist): align all kebab action dots in straight vertical line

**Files Modified:**
- src/components/ChecklistModal/ChecklistModal.css

**Summary:**
- **Aligned Kebab Action Dots Vertically Across All Tasks (`ChecklistModal.css`)**:
  - Prevented premature row-wrapping on task rows (`.checklist-work-task--row .checklist-work-task-header`) by setting `flex-wrap: nowrap; gap: 16px; width: 100%;` and giving the task title `flex: 1 1 auto; min-width: 0;` so title and options stay on one line on desktop views while gracefully allowing long titles to wrap internally.
  - Added `margin-left: auto;` to `.checklist-work-task-header-actions` and `.checklist-work-task--row .checklist-work-task-header-actions` to firmly dock kebab action dots to the right edge.
  - Removed 4px right padding discrepancy (`padding-right: 0`) from `.checklist-work-sections--document .checklist-work-nest-header` to guarantee pixel-perfect vertical alignment with section and checklist headers.
  - Normalized `.checklist-work-task-more-btn` with fixed 24px square dimensions (`width: 24px`, `height: 24px`, `padding: 0`), preventing slight offset variations.
  - Added responsive wrapping under `@media (max-width: 576px)` with `justify-content: space-between` to maintain straight vertical alignment of kebab action buttons even on mobile viewports.

---

## Commit: 1663925
**Date:** 2026-09-25 11:38:23 +0530
**Message:** feat(solar): add solar reactive maintenance works and wire solar inspection images in PM and RM

**Files Modified:**
- src/components/ChecklistModal/ChecklistModal.tsx
- src/components/WorkDetailsModal/WorkDetailsModal.tsx
- src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx
- src/utils/mediaRemarks.ts

**Summary:**
- **Solar Images in Reactive Maintenance & Dynamic Solar Context (`mediaRemarks.ts`)**:
  - Enhanced `isSolarEvidenceItem`, `exampleAttachmentValues`, and `exampleAttachmentRemarks` to accept an optional `context?: { isSolar?: boolean }` parameter.
  - Added dedicated mappings for Reactive Maintenance tasks (`rm_t_1_7`, `rm_t_4_5`, `rm_t_5_7`) when executed in solar context to use authentic solar photos (`solar-dusty.jpg`, `solar-clean.jpg`, `solar-structure-torque.jpg`, `solar-structure-mount.jpg`, `solar-weed-control.jpg`) with detailed technical remarks, eliminating all EV charger image fallbacks for solar work orders.
- **Solar Reactive Maintenance Works Added (`ReactiveMaintenancePage.tsx`)**:
  - Added 3 realistic solar reactive work orders to `serviceWorksData`:
    - `RM103`: "Solar Inverter Grid Trip & String DC Disconnect Rectification" at "Bhadla Solar Park - Array Block 1", Rajasthan (Working / Urgent) with Sungrow SG250HX Inverter.
    - `RM104`: "Solar PV Tracker Alignment & Actuator Drive Motor Repair" at "Charanka Solar Park - Row 12", Gujarat (Unassigned / High) with Nextracker Horizon Drive.
    - `RM105`: "Solar Module Hotspot & Cracked Glass String Rectification" at "Pavagada Solar Park - Sector 4", Karnataka (Completed / Medium) with Trina Solar Vertex 670W.
  - Updated `chargingStationTreeData` and table filters to automatically group solar plants and generate clean `SOL-ARR-RM10x` asset IDs instead of charger `CP00...` IDs.
  - Updated table column headers to "Charging station / Site" and "Asset / Charger Details", and wired ID click directly to open `WorkDetailsModal`.
- **Solar Context in WorkDetailsModal & ChecklistModal (`WorkDetailsModal.tsx`, `ChecklistModal.tsx`)**:
  - Updated `WorkDetailsModal.tsx` to detect solar works and provide realistic solar comments ("Solar array inspection and inverter diagnostics completed...") instead of charger firmware update comments.
  - Passed `{ isSolar }` flag into `exampleAttachmentValues` and `exampleAttachmentRemarks` when building reactive checklists and when switching templates in `ChecklistModal.tsx`.
  - Adapted labels dynamically in `ChecklistModal.tsx` for solar works: displays "Plant / Site Name", "Array / Asset ID", and "Site Contact" with zero charger terminology.
- **Preventive Maintenance Fix (`PreventiveMaintenance.tsx`)**:
  - Passed `{ isSolar: isSolarTask }` into `exampleAttachmentRemarks` and `exampleAttachmentValues` when viewing PM checklists, ensuring solar template tasks use solar photos.

---

## Commit: 818f64c
**Date:** 2026-09-25 11:21:14 +0530
**Message:** feat(solar): integrate authentic solar images, remove charger references, and add Solar PM policy

**Files Modified:**
- public/images/solar/solar-clean.jpg
- public/images/solar/solar-dusty.jpg
- public/images/solar/solar-structure-mount.jpg
- public/images/solar/solar-structure-torque.jpg
- public/images/solar/solar-weed-control.jpg
- public/images/solar/solar-weed-spray.jpg
- src/utils/mediaRemarks.ts
- src/utils/policyManagement.ts
- src/pages/MasterData/PolicyTab.tsx
- src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx
- src/components/ChecklistModal/ChecklistModal.tsx

**Summary:**
- **Added Dedicated Solar Imagery (`public/images/solar/`)**:
  - Added high-resolution authentic solar maintenance photos: `solar-dusty.jpg`, `solar-clean.jpg`, `solar-weed-spray.jpg`, `solar-weed-control.jpg`, `solar-structure-torque.jpg`, and `solar-structure-mount.jpg`.
- **Wired Solar Media & Remarks (`mediaRemarks.ts`)**:
  - Created `SOLAR_DEMO_PHOTOS` and `isSolarEvidenceItem` detection helper.
  - Mapped solar tasks (`smc_t_3_3`, `swm_t_3_2`, `ssm_t_3_3`) to solar before/after cleaning, weed spraying, and structure torque verification photos with contextual remarks instead of EV charger media.
- **Removed Charger References from Solar Templates (`PreventiveMaintenance.tsx`)**:
  - Added `TMP_SOLAR_01`, `TMP_SOLAR_02`, `TMP_SOLAR_03` to `usePmWorkChecklist` in `handleViewWork`, loading their actual structured sections and checklists.
  - Replaced charger dummy fallback with solar inspection tasks and solar photos for solar works.
  - Set `workType: 'Station'` for solar plant tasks (keys 12, 13, 14) in `stationWorkKeys`.
  - Bumped PM localStorage cache key to `pm_tasks_state_v20`.
- **Added Solar Maintenance & Approver Policies (`policyManagement.ts`, `PolicyTab.tsx`)**:
  - Updated `POL-006` to `Solar Plant Preventive Maintenance Policy` covering `Solar Module Cleaning` (2 weeks), `Solar Plant Weed Management` (3 months), and `Solar Module Structure Maintenance` (6 months) linked directly to `TMP_SOLAR_01`, `TMP_SOLAR_02`, and `TMP_SOLAR_03`.
  - Added `POL-012` `Solar Plant O&M Policy` to `INITIAL_PM_POLICIES` with dedicated solar lead/assignees and solar reactive scopes.
  - Bumped policy keys to `approver-policies-v10` and `pm-policies-list-v8` with automatic localStorage migration in `PolicyTab.tsx`.
- **Solar Context in Checklist Modal (`ChecklistModal.tsx`)**:
  - Adapted field labels dynamically to "Plant / Site Name" and "Array / Asset ID" instead of "Charge Station Name" and "Charge Point" for solar works.
  - Connected `SOLAR_DEMO_PHOTOS` to modal attachment fallback.

---

## Commit: 763f689
**Date:** 2026-09-25 10:43:09 +0530
**Message:** fix(pm): update localStorage cache key from v18 to v19

**Files Modified:**
- src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx

**Summary:**
- Bumped localStorage cache key from `pm_tasks_state_v18` to `pm_tasks_state_v19` across the Preventive Maintenance page (`src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`) to trigger fresh state initialization and ensure newly seeded Solar PM tasks are properly loaded.

---

## Commit: 9bdc87f
**Date:** 2026-09-24 14:37:20 +0530
**Message:** feat(templates): add structured Section and Checklist hierarchy for Solar PM templates in master data

**Files Modified:**
- src/data/solarPmWorkTemplates.ts
- src/data/mockTemplateData.ts
- src/utils/templateChecklistGroups.ts

**Summary:**
- **Created Dedicated Solar PM Template Definitions (`solarPmWorkTemplates.ts`)**:
  - **A. Solar Module Cleaning (`TMP_SOLAR_01`)**:
    - Section: `Preventive Maintenance – Module Cleaning`
    - Checklist 1 – Pre-Cleaning Inspection (5 tasks: visible damage check, cracked/broken modules, heavy dust accumulation, bird droppings/contamination, abnormal condition notes).
    - Checklist 2 – Cleaning Activity (4 tasks: clean module surface, surface safety assurance, water quality suitability check, visible dirt removal verification).
    - Checklist 3 – Post-Cleaning Inspection (4 tasks: cleaned module inspection, cleaning damage verification, before/after photo capture, completion details).
  - **B. Solar Plant Weed Management (`TMP_SOLAR_02`)**:
    - Section: `Preventive Maintenance – Weed Spraying`
    - Checklist 1 – Area Inspection (4 tasks: designated plant area inspection, excessive vegetation identification, structure vegetation check, electrical equipment vegetation check).
    - Checklist 2 – Weed Spraying (4 tasks: designated weed spraying execution, safe distance from electrical equipment, chemical handling procedure compliance, chemical/material record).
    - Checklist 3 – Post-Activity Inspection (3 tasks: treated area verification, activity photo capture, observation notes).
  - **C. Solar Module Structure Maintenance (`TMP_SOLAR_03`)**:
    - Section: `Preventive Maintenance – Structure Tightening`
    - Checklist 1 – Structure Inspection (4 tasks: mounting structures inspection, loose fasteners check, corrosion check, structural alignment check).
    - Checklist 2 – Tightening (3 tasks: loose fasteners tightening, torque verification, damaged fasteners replacement).
    - Checklist 3 – Final Inspection (4 tasks: tightened structures verification, module alignment check, structure photo capture, observation notes).
- **Master Data & Template Builder Integration (`mockTemplateData.ts`, `templateChecklistGroups.ts`)**:
  - Connected the 3 solar templates in `buildMockTemplateData` to use `SOLAR_MODULE_CLEANING_WORK_TASKS`, `SOLAR_WEED_MANAGEMENT_WORK_TASKS`, and `SOLAR_STRUCTURE_MAINTENANCE_WORK_TASKS`.
  - Added the solar templates to `MASTER_TEMPLATES` in `templateChecklistGroups.ts`.
  - Added template title and section aliases (`Preventive Maintenance – Module Cleaning`, `Preventive Maintenance – Weed Spraying`, `Preventive Maintenance – Structure Tightening`) to `resolveWorkTemplateByRef` and `TEMPLATE_ALIASES`.

---

## Commit: c280419
**Date:** 2026-09-24 14:33:14 +0530
**Message:** feat(templates): add Default Template – Reactive Maintenance to template master data and reactive module

**Files Modified:**
- src/data/reactiveMaintenanceWorkTemplate.ts
- src/data/mockTemplateData.ts
- src/utils/templateChecklistGroups.ts
- src/pages/MasterData/MasterDataPage.tsx
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx

**Summary:**
- **Created Dedicated Work Template (`reactiveMaintenanceWorkTemplate.ts`)**:
  - Defined `Default Template – Reactive Maintenance` (`TMP_REACTIVE_01`) with 6 hierarchical sections, 6 checklists, and 39 tasks matching the exact specification:
    - **Section 1 – Initial Issue Assessment** (Checklist: Initial Issue Assessment — 7 tasks: asset ID, asset type dropdown, breakdown datetime, report datetime, symptom/problem, error/alarm code, asset photos).
    - **Section 2 – Safety & Isolation** (Checklist: Safety Inspection — 5 tasks: safe work area radio, hazard identification, equipment isolation, isolation verification, PPE confirmation).
    - **Section 3 – Diagnosis** (Checklist: Fault Diagnosis — 7 tasks: visible damage inspection, alarm/fault history check, I/O condition check, cables/terminals inspection, protection devices check, root cause identification, diagnostic findings).
    - **Section 4 – Corrective Maintenance** (Checklist: Rectification — 6 tasks: corrective action performed, component replacement, spare/consumable used, quantity used, completed repair photos, additional observations).
    - **Section 5 – Testing & Restoration** (Checklist: Equipment Restoration — 7 tasks: remove tools/connections, restore operating condition, verify operation, active alarms check, normal parameters verification, availability confirmation, post-maintenance evidence).
    - **Section 6 – Closure** (Checklist: Work Closure — 7 tasks: final root cause, corrective action performed, downtime, spare replacement required radio, further maintenance required radio, final observations, handback confirmation to O&M team).
- **Template Master Data Integration (`mockTemplateData.ts`, `templateChecklistGroups.ts`, `MasterDataPage.tsx`)**:
  - Prepended `Default Template – Reactive Maintenance` to `WORK_MOCK_TEMPLATES` and `MASTER_TEMPLATES`.
  - Added resolution aliases (`Default Template - Reactive Maintenance`, `Reactive Maintenance`, `Default Reactive Maintenance`) in `resolveWorkTemplateByRef` and `TEMPLATE_ALIASES`.
  - Wired task data in `buildMockTemplateData` so all 6 sections and 39 tasks render in Template Builder, Work Details, and Checklist modals.
  - Added the template (and solar templates) to `templatesData` in `MasterDataPage.tsx` so they appear in Master Data -> Templates table.
- **Reactive Maintenance Module Integration (`ReactiveMaintenancePage.tsx`)**:
  - Added 2 reactive maintenance work orders (`RM101` and `RM102`) to `serviceWorksData` using `Default Template – Reactive Maintenance` across Unassigned and Working stages.
  - Set `Default Template – Reactive Maintenance` as the automatic default selection when opening the Create Work modal in Reactive Maintenance.

---

## Commit: eebec85
**Date:** 2026-09-24 14:21:13 +0530
**Message:** feat(asset): change terminology from configure columns to edit fields and preserve stable field keys

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx

**Summary:**
- **Terminology Update**:
  - Replaced "Configure Columns" with "Edit Fields" across sidebar tooltips, section action buttons, modal titles, and empty states in `AssetTab.tsx`.
  - Replaced "Columns" / "Column Name" with "Fields" / "Field Name" in the modal table header, placeholders, and action buttons.
- **Data Protection (Stable Field Keys)**:
  - Preserved each field's internal unique `name` / slug when editing labels in `handleSaveModal`, preventing loss of existing asset record values when field labels are renamed.

---

## Commit: e92b59d
**Date:** 2026-09-24 14:21:06 +0530
**Message:** feat(pm): add Solar Module Cleaning, Weed Management, and Structure Maintenance to PM module table

**Files Modified:**
- src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx

**Summary:**
- Added 3 Solar PM work rows to the PM module's `maintenanceTasks` seed data (keys `12`, `13`, `14`):
  - **WID:1658** — Solar Module Cleaning (TMP_SOLAR_01) — Solar Plant Alpha, Rajasthan, Unassigned
  - **WID:1659** — Solar Plant Weed Management (TMP_SOLAR_02) — Solar Plant Beta, Gujarat, Assigned
  - **WID:1660** — Solar Module Structure Maintenance (TMP_SOLAR_03) — Solar Plant Gamma, Tamil Nadu, Working
- Updated `ALLOWED_PM_TITLES` set to include the 3 Solar template titles.
- Bumped `PM_SEED_COUNT` from 12 to 15.
- Updated localStorage key from `pm_tasks_state_v17` → `pm_tasks_state_v18` (forces re-seed in browser).
- Added Solar template IDs to `isPmTemplate` resolver check.
- Added `taskOffsets` for keys 12 (5 days), 13 (15 days), 14 (40 days).

---


**Date:** 2026-09-24 14:14:23 +0530
**Message:** feat(asset): enable adding dropdown options dynamically on Enter in column setup and record form

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx
- src/data/mockTemplateData.ts

**Summary:**
- **Dynamic Tag-based Options in Column Config (`AssetTab.tsx`)**:
  - Replaced text input in the column configuration modal with `<Select mode="tags">` so typing text and pressing Enter (or comma) instantly adds options as interactive chips.
  - Styled tags inside the input to match the grey chip design (`#f1f5f9` background, `#cbd5e1` border, `#334155` text) with individual remove buttons.
  - Added pending blur handler to ensure typed text is saved even if Enter is not pressed before clicking Save.
- **On-the-fly Option Creation in Record Modal (`AssetTab.tsx`)**:
  - Enhanced record modal dropdowns with `showSearch`, `onInputKeyDown` (Enter key commits new options), and a `dropdownRender` footer input (`Add option & press Enter` + `Add` button).
  - Automatically updates and persists the section's custom column definitions when a new option is added during record entry.
- **Solar PM Templates Added to Work TemplateBuilder (`mockTemplateData.ts`)**:
  - Prepended 3 new Preventive Maintenance templates at the top of `WORK_MOCK_TEMPLATES`: `Solar Module Cleaning` (TMP_SOLAR_01), `Solar Plant Weed Management` (TMP_SOLAR_02), `Solar Module Structure Maintenance` (TMP_SOLAR_03).
  - Each template has 3 checklists with 3–5 tasks each (checkbox, textarea, image data types).
  - Added corresponding `buildMockTemplateData` cases so each template renders its full task list when opened.

---

## Commit: 11027c1
**Date:** 2026-09-24 13:03:43 +0530
**Message:** feat(asset): render dropdown column values as grey chips in table

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx
- src/utils/assetManagement.ts

**Summary:**
- Rendered values for any column configured with `dropdown` (or `select`) data type as subtle grey chips (`Tag` with `#f1f5f9` background, `#cbd5e1` border, `#334155` text) inside the asset records table.
- Updated `EV_CHARGER_DEFAULT_COLUMNS` in `assetManagement.ts` so the `Type` column has `dataType: 'dropdown'` with options `['DC', 'AC']`.

---

## Commit: e54514e
**Date:** 2026-09-24 12:54:14 +0530
**Message:** feat(asset): update top Add Asset button text to Add New Asset

**Files Modified:**
- src/pages/MasterData/MasterDataPage.tsx

**Summary:**
- Updated the header button text in `MasterDataPage.tsx` from `Add Asset` to `Add New Asset` when the Asset tab is active (`getAddButtonText`).

---

## Commit: df47296
**Date:** 2026-09-24 12:39:33 +0530
**Message:** feat(asset): add dropdown data type with dynamic options input in place of unit

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx
- src/pages/MasterData/AssetTab.css
- src/utils/assetManagement.ts

**Summary:**
Added Dropdown data type support and dynamic options input to Asset Column Configuration:
- **Custom Column Data Type (`assetManagement.ts`)**:
  - Added `'dropdown'` to `CustomColumnDataType` alongside `'text'`, `'number'`, and `'date'`.
  - Updated legacy loader normalization to preserve dropdown columns and map legacy select types to dropdown.
- **Dynamic Options Input (`AssetTab.tsx`, `AssetTab.css`)**:
  - Added `Dropdown` to `DATA_TYPE_OPTIONS` in the Column Configuration modal.
  - Dynamically switched the 3rd column field: displays `Add options (e.g. Option 1, Option 2)` text input when `dataType === 'dropdown'`, and the standard `Unit` input for `text` and `number` (disabled for `date`).
  - Updated header to `Unit / Options` and expanded grid column proportions (`1.1fr 130px 1.4fr 65px 36px`) and modal width (`780px`) for comfortable option editing.
- **Asset Record Form Integration (`AssetTab.tsx`)**:
  - Configured the Add/Edit Asset record modal to render an Ant Design `<Select>` dropdown populated with the configured options for dropdown columns.
  - Added fallback selection for dropdown column data in the table view.

---

## Commit: a7d8eea
**Date:** 2026-09-24 12:26:14 +0530
**Message:** style(asset): remove sidebar dot and dark line, style active state matching role management side nav

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx
- src/pages/MasterData/AssetTab.css

**Summary:**
Aligned the asset secondary sidebar styling with the User Management and Role Creation navigation:
- **Removed Bullets / Dots (`AssetTab.tsx`, `AssetTab.css`)**:
  - Removed `.asset-sidebar-item-dot` from each sidebar item.
- **Removed Dark/Red Left Border (`AssetTab.css`)**:
  - Removed `border-left` indicator from `.asset-sidebar-item` and `.asset-sidebar-item.active`.
- **Role Creation Matching Active State (`AssetTab.css`)**:
  - Styled the selected sidebar item with solid primary `#E23151` background and crisp white text (`color: #ffffff`), matching `.module-category.active` from `RoleManagement`.
  - Configured active item count badge with translucent white pill styling (`background: rgba(255, 255, 255, 0.25)`).
  - Configured hover action buttons to display in white with subtle highlight on active item hover.

---

## Commit: c101f3a
**Date:** 2026-09-24 12:21:58 +0530
**Message:** feat(asset): remove Add button from bottom of section table

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx

**Summary:**
Removed the footer add button from the bottom of the section asset table:
- **Table Footer Cleanup (`AssetTab.tsx`)**:
  - Removed the `footer` prop from the section asset `<Table>`, removing the redundant "+ Add Asset to [Section Name]" button at the bottom of the table.
  - Asset record creation remains clearly positioned via the header "+ Add Asset" action button.

---

## Commit: ab0b416
**Date:** 2026-09-24 12:11:09 +0530
**Message:** feat(asset): remove count pills and add section Delete button with popconfirm

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx

**Summary:**
Updated the section content header in the Asset tab:
- **Removed Count Pills (`AssetTab.tsx`)**:
  - Removed the `[# Assets]` and `[# Columns]` pill badges from the section content header.
- **Added Delete Button with Confirmation Pop-up (`AssetTab.tsx`)**:
  - Placed a `Delete` danger button at the far right corner of the section header actions bar.
  - Wrapped with an Ant Design `Popconfirm` featuring title, description, and Yes/No buttons (`okButtonProps={{ danger: true }}`) to safely confirm section removal.

---

## Commit: 3177ba4
**Date:** 2026-09-24 12:07:18 +0530
**Message:** feat(asset): remove sidebar plus button and render asset type in Tag

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx

**Summary:**
Cleaned up sidebar header actions and rendered asset type in an Ant Design Tag:
- **Left Sidebar Header (`AssetTab.tsx`)**:
  - Removed the `+` icon button on the right side of the Asset Types sidebar title row to keep the layout minimal and avoid duplicate creation entry points.
- **Asset Table Type Column (`AssetTab.tsx`)**:
  - Rendered `Type` column values inside an Ant Design `<Tag>` component (blue for DC, cyan for AC) with clean padding and rounded corners, matching the application's design system.

---

## Commit: 86556b4
**Date:** 2026-09-24 11:52:22 +0530
**Message:** feat(asset): replace accordion with left side secondary sidebar navigation

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx
- src/pages/MasterData/AssetTab.css

**Summary:**
Replaced the accordion/collapse sections layout in the Asset tab with a clean, responsive left-side secondary sidebar navigation layout:
- **Left Secondary Sidebar (`AssetTab.tsx`, `AssetTab.css`)**:
  - Implemented a dedicated sidebar displaying all asset types/sections (`EV Charger`, `Solar Inverter`, `Battery Energy Storage System`, `Transformer`, `Solar PV Modules`, etc.).
  - Sidebar header includes section count badge, quick "+ Add New Asset Type" action button, and an instant search box to filter sections.
  - Sidebar items display a colored dot indicator, active selection state with primary `#E23151` accent border and soft background, asset count badge, and hover action buttons ("Configure Columns" and "Delete Section" with confirmation).
- **Main Right Content Area**:
  - Displays the currently selected section header with title, asset count, column count, "Configure Columns" outline button, and primary "+ Add Asset" button.
  - Interactive table displaying the assets of the selected section with sorting, pagination, and edit/delete actions.
  - Table footer with convenient "+ Add Asset to [Section Name]" button.
  - Clean empty state if a section has no assets or if no sections exist.

---

## Commit: d6920f6
**Date:** 2026-09-23 15:07:46 +0530
**Message:** feat(master-data): remove Chargers tab from master data

**Files Modified:**
- src/pages/MasterData/MasterDataPage.tsx

**Summary:**
Removed the "Chargers" tab from the Master Data page:
- **Tabs Cleanup (`MasterDataPage.tsx`)**:
  - Removed the `chargers` tab item from the `Tabs` items configuration.
  - Removed obsolete `chargers` tab references from `getAddButtonText` and `handleAddClick`.
  - Master Data now displays the remaining active tabs: Asset, Templates, Spares, Milestone Templates, Rules, etc.

---

## Commit: 1d55dae
**Date:** 2026-09-23 14:51:23 +0530
**Message:** feat(asset): remove Add Section button from top bar, keeping only Expand all / Collapse all

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx

**Summary:**
Removed the "Add Section" button from the top right bar of the Asset tab:
- **Cleaned Top Bar (`AssetTab.tsx`)**:
  - Removed the redundant "+ Add Section" link button from the top action bar since section/asset creation is handled via the page header "+ Add Asset" button.
  - Kept only the right-aligned "Expand all" / "Collapse all" toggle button with its dynamic label and clean link styling.

---

## Commit: edff59c
**Date:** 2026-09-23 12:56:39 +0530
**Message:** feat(asset): render Connectors column as plain number without icons or chips

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx

**Summary:**
Updated the Connectors column rendering in the section tables:
- **Plain Number Rendering (`AssetTab.tsx`)**:
  - Removed connector SVG icons and blue count chip tag from the Connectors column.
  - Connectors now render cleanly as a plain numeric value matching other standard numeric columns (e.g. `Power (kW)`).

---

## Commit: c181b40
**Date:** 2026-09-23 12:51:42 +0530
**Message:** feat(asset): match collapse all and expand UI with custom columns Project Details page

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx

**Summary:**
Aligned the "Expand all" / "Collapse all" and section actions top bar UI in the Asset tab to match the Custom Columns > Project Details page:
- **Top Action Bar Layout (`AssetTab.tsx`)**:
  - Replaced the single-link button header with the standard Project Details top bar layout: `Add Section` link button (with `+` icon) alongside the `Expand all` / `Collapse all` toggle button with `gap: 12px` and right alignment.
  - Applied the exact styling: `type="link"`, `size="small"`, `padding: 0`, `height: auto`, and brand primary color `#E23151`.
- **Toggle State Logic Alignment (`AssetTab.tsx`)**:
  - Updated toggle calculation: `areAllSectionsCollapsed = sections.length === 0 || sections.every(s => !activeKeys.includes(s.name))`.
  - Displays `Expand all` when all sections are collapsed, and `Collapse all` when any or all sections are open, matching the behavior and label conventions of Project Details.

---

## Commit: 459804f
**Date:** 2026-09-23 12:45:51 +0530
**Message:** feat(asset): update EV Charger to exact 5 columns with real models and connector counts

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx
- src/utils/assetManagement.ts

**Summary:**
Configured the EV Charger section table to strictly match the requested 5 columns (`OEM`, `Model`, `Type`, `Power (kW)`, `Connectors`) with real market charger specifications and verified connector counts:
- **EV Charger Column Schema (`EV_CHARGER_DEFAULT_COLUMNS`)**:
  - Restricted EV Charger schema to exactly 5 columns: `OEM` (`text`), `Model` (`text`), `Type` (`text`), `Power (kW)` (`number`, unit kW), and `Connectors` (`number`).
  - Removed obsolete columns (`Connector Types`, `Warranty Duration (Months)`, `SLA Duration (Days)`).
- **Real Market EV Chargers & Accurate Connector Counts (`INITIAL_ASSET_RECORDS`)**:
  - Populated EV Charger records with verified real models:
    - `ABB` - `Terra 54` (DC, 50 kW, 2 connectors)
    - `ABB` - `TerraDCWallBox24KW` (DC, 24 kW, 2 connectors)
    - `Exicom` - `EVDC Harmony 60kW.` (DC, 60 kW, 2 connectors)
    - `Exicom` - `EVDC Harmony 30kW` (DC, 33 kW, 2 connectors)
    - `TellusPower` - `Green Fast Charger TP` (DC, 60 kW, 2 connectors)
    - `ADORDigatron` - `Quench 60` (DC, 60 kW, 2 connectors)
    - `ABB` - `Terra54HV` (DC, 50 kW, 1 connector)
    - `ABB` - `TerraACWallbox22KW` (AC, 22 kW, 1 connector)
    - `ABB` - `Terra54HVCJG` (DC, 50 kW, 3 connectors)
- **Table Cell Rendering (`AssetTab.tsx`)**:
  - Enhanced `OEM` column with medium bold typography (`fontWeight: 500`).
  - Enhanced `Connectors` column to display connector SVG icons (`/connectors/css2.svg`, `type2.svg`, `chademo.svg`) along with the numeric badge count matching the catalog layout.
- **Storage Migration (`assetManagement.ts`)**:
  - Automatically resets cached EV Charger schema in `localStorage` to the 5 standard columns and backfills existing records with real specifications and connector counts.

---

## Commit: ca21314
**Date:** 2026-09-23 12:35:43 +0530
**Message:** style(theme): enforce application primary color on primary buttons across application

**Files Modified:**
- src/App.css
- src/App.tsx
- src/pages/MasterData/AssetTab.css
- src/styles/theme.ts

**Summary:**
Standardized and enforced the application primary color (`#E23151`) on all primary buttons and modals across the application:
- **Button Theme Tokens (`App.tsx`)**:
  - Corrected `Button.primaryColor` to `#ffffff` (text color token for solid primary buttons) to eliminate red-on-red text issues in Ant Design 5.
- **Shared Button Style (`theme.ts`)**:
  - Added `backgroundColor: colors.primary.main` and `borderColor: colors.primary.main` to `primaryButtonStyle` so all components and modals inheriting this object render with `#E23151`.
- **Global & Modal Primary Button CSS (`App.css` & `AssetTab.css`)**:
  - Added global styling for `.ant-btn-primary:not(:disabled):not(.ant-btn-dangerous)` with `#E23151` background/border, `#F04161` on hover/focus, and `#D12141` on active states.
  - Specifically targeted `.ant-modal .ant-modal-footer .ant-btn-primary` and `.asset-tab-container .ant-btn-primary` to guarantee consistent primary branding across modals and asset tab views.

---

## Commit: 4ab72ce
**Date:** 2026-09-23 12:30:36 +0530
**Message:** feat(asset): remove configure columns button from section table footer

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx

**Summary:**
Removed the "Configure Columns" button from the bottom footer of each asset section table:
- **Cleaned Section Table Footer (`AssetTab.tsx`)**:
  - Removed the secondary "Configure Columns" button from the table footer, keeping only the prominent "+ Add Field" button.
  - Column schema customization and management remain accessible via the edit icon in each section's header bar.

---

## Commit: 8bc030e
**Date:** 2026-09-23 12:28:51 +0530
**Message:** feat(asset): add solar energy asset types, custom columns, and sample records

**Files Modified:**
- src/utils/assetManagement.ts

**Summary:**
Added solar energy asset types, custom schema columns, and rich populated asset records to Master Data > Assets:
- **Solar Energy Asset Types (`INITIAL_ASSET_TYPES`)**:
  - `Solar Inverter`: Configured with Capacity (kW), MPPT Trackers, Efficiency (%), and Grid Connection.
  - `Solar PV Module`: Configured with Peak Power (Wp), Cell Technology, Efficiency (%), and Warranty (Years).
  - `Battery Storage (BESS)`: Configured with Storage Capacity (kWh), Battery Chemistry, Nominal Voltage (V), and Round-Trip Efficiency (%).
  - `Solar Combiner Box`: Configured with Input Strings, Max DC Voltage (V), and Surge Protection.
- **Rich Initial Asset Records (`INITIAL_ASSET_RECORDS`)**:
  - Added 15 comprehensive solar asset records (`ast-022` through `ast-036`) covering all 4 solar sections with realistic OEMs (SMA Solar, Huawei, Sungrow, Longi Solar, Canadian Solar, JinkoSolar, Tesla Energy, BYD Energy, Fluence, ABB Solar, Phoenix Contact, Eaton) and fully populated column values with no empty cells.
- **Smart Storage Migration & Backfill (`loadAssetTypesFromStorage` & `loadAssetsFromStorage`)**:
  - Automatically merges any missing default solar asset types and asset records into existing `localStorage` on initial load.
  - Generates asset code prefixes for solar categories: `AST-INV` (Solar Inverter), `AST-PVM` (Solar PV Module), `AST-BES` (Battery Storage BESS), and `AST-SCB` (Solar Combiner Box).

---

## Commit: be56371
**Date:** 2026-09-23 12:25:27 +0530
**Message:** feat(asset): populate all columns across all asset records with no empty cells

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx
- src/utils/assetManagement.ts

**Summary:**
Fully populated every column with realistic data across all asset records to ensure zero empty cells:
- **Comprehensive Mock Asset Records (`assetManagement.ts`)**:
  - Expanded `INITIAL_ASSET_RECORDS` to 21 comprehensive records covering all sections (`EV Charger`, `Transformer`, `Charging Gun / Connector`, `Energy Meter`, `Switchgear`).
  - Filled every configured attribute (e.g. `powerRatingKva`, `primaryVoltageKv`, `secondaryVoltageV`, `coolingType`, `maxOilTempC`, `standard`, `ratedCurrentA`, `cableLengthM`, `liquidCooled`, `accuracyClass`, `ctPtRatio`, `modbusAddress`, `amrEnabled`, `busbarRatingA`, `incomerBreakerType`, `breakingCapacityKa`, `relayModel`).
- **Storage Backfilling & Migration (`assetManagement.ts`)**:
  - Enhanced `loadAssetsFromStorage()` to automatically merge newly added default records for any sections lacking records in `localStorage`.
  - Added attribute backfilling to guarantee that every loaded asset record has all its corresponding section column attributes populated with valid values and re-persisted to `localStorage`.
- **Render Fallbacks (`AssetTab.tsx`)**:
  - Updated `buildSectionAssetTableColumns` column render function to provide automatic fallback derivation for any custom or missing column values based on column data type and row index, guaranteeing that no table cell displays `—` or empty whitespace.

---

## Commit: 04322eb
**Date:** 2026-09-23 12:21:11 +0530
**Message:** feat(asset): render configured columns in section table and open configured fields modal on Add Field

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx

**Summary:**
Implemented dynamic section tables whose columns match the configured schema of each asset type, and wired "Add Field" to open a record modal with inputs for all configured fields:
- **Dynamic Section Table Columns Matching Asset Schema (`AssetTab.tsx`)**:
  - Replaced the column metadata list with an interactive asset records `<Table>` whose columns are dynamically built from `section.customColumns` (`OEM`, `Model`, `Type`, `Power (kW)`, `Connectors`, etc.) plus an `Actions` column.
  - Added sorters (`▲▼`) on every column (numeric or string) matching the catalog design screenshot.
  - Linked data rows to `assets` (`AssetRecord[]`) loaded from and persisted to `localStorage`.
- **Configured Fields Modal on "Add Field" (`AssetTab.tsx`)**:
  - In each section's footer, clicking `Add Field` opens an asset creation modal (`isRecordModalOpen`) populated with input fields for every column configured in that section.
  - Supports `number` (with unit suffix), `date`, and `text` data types, enforcing mandatory constraints for required columns.
  - Submitting appends a new `AssetRecord` with dynamic `customAttributes` and refreshes the section table immediately.
- **Record Edit & Delete Actions (`AssetTab.tsx`)**:
  - In each table row's `Actions` column, clicking Edit opens the modal pre-filled with the asset's current values for modification, and clicking Delete removes the record with confirmation.
- **Section Column Schema Management**:
  - Added `Configure Columns` in the table footer alongside `Add Field`, and preserved the Edit icon on section accordion headers to allow editing/adding/removing columns schema anytime.

---

## Commit: 9bb08ec
**Date:** 2026-09-23 12:16:39 +0530
**Message:** feat(asset): limit data types to text, number, date and remove data type column from table

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx
- src/utils/assetManagement.ts

**Summary:**
Streamlined column data type options and simplified the section view table:
- **Data Type Chooser (`AssetTab.tsx`)**:
  - Removed `Dropdown` (`select`) and `Yes / No` (`boolean`) from `DATA_TYPE_OPTIONS`.
  - Retained clean options: `Text`, `Number`, and `Date`.
  - Removed dropdown options secondary input and dropdown validation from modal column builder.
- **Section View Table (`AssetTab.tsx`)**:
  - Removed `Data Type` column from the accordion section `<Table>` definition (`buildSectionTableColumns`).
  - Removed redundant `Options` column from the table.
  - Adjusted column widths (`#`: 55px, `Column Name`: 45%, `Unit / Suffix`: 25%, `Mandatory`: 20%, `Action`: 90px) for balanced display.
- **Default Asset Schemas & Storage Migration (`assetManagement.ts`)**:
  - Converted `select` data types across default asset types (`EV Charger`, `Transformer`, `Charging Gun / Connector`, `Energy Meter`, `Switchgear`) to `text`.
  - Added automatic legacy migration in `loadAssetTypesFromStorage()` to convert any stored `select` or `boolean` data types to `text`.

---

## Commit: 7b193b3
**Date:** 2026-09-23 12:10:29 +0530
**Message:** feat(asset): purge Common for all section from state and storage

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx
- src/utils/assetManagement.ts

**Summary:**
Thoroughly purged the "Common for all" section from local state initialization, storage loader, and persisted `localStorage`:
- **State Initialization (`AssetTab.tsx`)**:
  - Initialized `sections` and `activeKeys` with explicit filters to drop any section with `isCommon` or containing `common` in its name.
- **Storage Sanitization (`assetManagement.ts`)**:
  - Enhanced `loadAssetTypesFromStorage()` to case-insensitively purge any section matching `sec.isCommon || sec.name.toLowerCase().includes('common')`.
  - Automatically re-persists the cleaned asset types list back to `localStorage` immediately upon detection of legacy data to permanently prevent reappearance across sessions.

---

## Commit: 35696bd
**Date:** 2026-09-23 12:06:30 +0530
**Message:** feat(asset): remove Common for all section, tag, and subtitles completely

**Files Modified:**
- src/utils/assetManagement.ts
- src/pages/MasterData/AssetTab.tsx
- src/pages/MasterData/AssetTab.css

**Summary:**
Completely removed the "Common for all" section, "Shared across all Asset Types" tag, and explanatory subtitles across the entire application:
- **Clean Schema & Restored EV Charger Columns (`assetManagement.ts`)**:
  - Removed `COMMON_SECTION_NAME` and `COMMON_ASSET_DEFAULT_COLUMNS`.
  - Restored `OEM` and `Model` directly into `EV_CHARGER_DEFAULT_COLUMNS` as its default initial columns.
  - Removed the `type-common` section from `INITIAL_ASSET_TYPES`.
  - Updated `loadAssetTypesFromStorage()` to filter out any stored `Common for all` section and ensure `EV Charger` retains `OEM` and `Model` columns.
- **Section Accordion & Modal Simplification (`AssetTab.tsx`)**:
  - Removed `isCommonSection` logic and the `Common to all Asset Types` tag badge.
  - Simplified `buildSectionTableColumns` to take only `sectionName`.
  - In `handleSaveModal`, eliminated all special-case `Common for all` conditions, standardizing save and duplicate-name validation for all asset types uniformly.
  - Updated accordion items so every section has uniform Edit and Delete actions.
- **Style Cleanup (`AssetTab.css`)**:
  - Removed `.asset-common-tag` and unused modal card/title/subtitle classes.

---

## Commit: 52017f3
**Date:** 2026-09-23 12:00:25 +0530
**Message:** fix(asset): align column headers and input fields in straight line with matching widths

**Files Modified:**
- src/pages/MasterData/AssetTab.css
- src/pages/MasterData/AssetTab.tsx

**Summary:**
Aligned the column headers and input fields with identical widths and straight vertical alignment using CSS Grid:
- **CSS Grid Track Sizing (`AssetTab.css`)**:
  - Replaced inconsistent flexbox track sizing with a synchronized CSS Grid layout (`grid-template-columns: 1fr 140px 100px 70px 36px; gap: 10px; align-items: center;`) on both `.simple-columns-header-row` and `.simple-column-main-row`.
  - Matched outer padding (`8px 12px`), borders (`1px solid #e2e8f0`), and `box-sizing: border-box` across header cards and row items.
  - Removed body-level `padding-right: 4px` that was causing subtle horizontal offsets.
- **Component Cell Standardization (`AssetTab.tsx`)**:
  - Converted header elements from inline `span` tags (which ignore fixed widths) to structured `.simple-col-header` grid cells.
  - Set `width: 100%` on all inputs and select components to cleanly fill their assigned grid tracks.
  - Centered the "Required" header text directly above the centered checkbox and the action trash button.

---

## Commit: b2945b5
**Date:** 2026-09-23 11:57:45 +0530
**Message:** feat(asset): streamline create asset modal to only asset type and add column

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx

**Summary:**
Streamlined the Create Asset / Edit modal to a clean, minimal design focused strictly on the Asset Type and Columns table with Add Column:
- **Simplified Modal Layout (`AssetTab.tsx`)**:
  - Removed the "Common for all" section card, separate selector dropdowns, explanatory text, tags, and dividers from the modal.
  - Set the modal structure to only two clean components:
    1. **Asset Type \*** input field (prefilled when editing, empty and auto-focused when creating).
    2. **Columns** table with inline fields (Column Name, Data Type, Unit, Required, trash icon) and the `+ Add Column` button.
- **Unified State & Column Handlers (`AssetTab.tsx`)**:
  - Replaced separate `commonColumnsList` and `typeColumnsList` with a single unified `columnsList` and helpers (`handleAddColumn`, `handleRemoveColumn`, `handleUpdateColumn`).
  - Simplified `handleSaveModal` to save the asset type and its defined columns cleanly into `sections` and `activeKeys`.

---

## Commit: c33b806
**Date:** 2026-09-23 11:49:56 +0530
**Message:** feat(asset): open modal on section edit allowing columns removal, editing, and renaming

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx

**Summary:**
Replaced accordion inline section title editing with opening the full configuration modal on section Edit click, enabling comprehensive column editing, column removal, column addition, and section renaming:
- **Section Edit Action Trigger (`AssetTab.tsx`)**:
  - Removed accordion header inline renaming input and action icons (`faCheck`, `faXmark`), ensuring clicking the Edit icon on any section header or table action column invokes `handleOpenEditSectionModal(sectionName)` to open the configuration modal directly.
- **Column Removal & Editing in Modal (`AssetTab.tsx`)**:
  - In `renderColumnsTable`:
    - Updated each column row with interactive inputs for Name, Data Type, Unit, Required checkbox, and a trash icon button with tooltip "Remove Column" that immediately removes the column.
    - Added an empty state placeholder card (`"No columns defined. Click '+ Add Column' below to add columns."`) when all columns are removed, allowing deletion down to 0 columns without UI breakage.
- **Section Renaming & Saving (`AssetTab.tsx`)**:
  - In modal Section 2 (Asset Type section):
    - Rendered an editable `Section Name *` input prefilled with the current section name.
    - Updated column header to dynamically display `Columns in "<Section Name>"`.
    - Added subtitle: "Columns can be edited, removed using the delete icon, or added below."
  - In `handleSaveModal`:
    - Supported renaming existing sections while detecting name collisions with other sections.
    - Updated both the `sections` state and `activeKeys` to keep accordion expand/collapse state in sync when a section is renamed.
    - Handled column updates, additions, and removals cleanly.

---

## Commit: 97255a1
**Date:** 2026-09-23 11:42:50 +0530
**Message:** feat(asset): add Common for all section and dynamic asset type section in Add Asset modal

**Files Modified:**
- src/utils/assetManagement.ts
- src/pages/MasterData/AssetTab.tsx
- src/pages/MasterData/MasterDataPage.tsx
- src/pages/MasterData/AssetTab.css

**Summary:**
Introduced a permanent "Common for all" section for global asset columns and updated the Add Asset modal so common columns are presented at the top and a dedicated dynamic section is created below for the specific Asset Type:
- **Global Common Columns Schema (`assetManagement.ts`)**:
  - Defined `COMMON_SECTION_NAME = 'Common for all'` and `COMMON_ASSET_DEFAULT_COLUMNS` (`OEM`, `Model`).
  - Added `isCommon?: boolean` to `AssetTypeConfig`.
  - Positioned "Common for all" as the first section in `INITIAL_ASSET_TYPES`.
  - Updated `loadAssetTypesFromStorage()` with backward compatibility migration to automatically ensure the "Common for all" section exists at the top and clean up any duplicate OEM/Model definitions from EV Charger.
- **Add Asset Modal with Top Common & Dynamic Bottom Section (`AssetTab.tsx`)**:
  - Reorganized the Add Asset modal into two structured cards:
    1. **Common for all (Top)**: Lists shared columns standard to all assets (`OEM`, `Model`), with "+ Add Common Column" button.
    2. **Asset Type Section (Below)**: Allows selecting an existing Asset Type or typing a new Asset Type name, accompanied by its dedicated type-specific column builder and "+ Add Column" button.
  - When saving a new Asset Type, appends a new section in the Asset tab accordion below "Common for all" and existing sections, auto-expanding it with immediate visual feedback.
  - Provided focused mode when clicking Edit or "+ Add Field" on "Common for all" directly.
- **Asset Tab Accordion Updates (`AssetTab.tsx`, `AssetTab.css`)**:
  - Displayed "Common for all" as the first section with a distinct `Common to all Asset Types` blue badge.
  - Protected "Common for all" section from deletion while preserving Edit and "+ Add Field" actions.
  - Styled modal section cards with `.modal-section-card`, `.modal-section-header`, and clean visual dividers.
- **Header Button Integration (`MasterDataPage.tsx`)**:
  - Configured top-right "Add Asset" button to open the modal in Add Asset Type mode (`openAddSectionModal`), ready to create a new section below Common for all.

---

## Commit: 41caba8
**Date:** 2026-09-22 15:46:18 +0530
**Message:** feat(asset): open modal on section edit showing existing columns and allowing column additions

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx

**Summary:**
Updated section edit action to open the modal with existing columns pre-populated and allow dynamic additions.

---

## Commit: b9ff7ed
**Date:** 2026-09-22 15:38:14 +0530
**Message:** fix(asset): remove fields count badge chip from section headers

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx
- src/pages/MasterData/AssetTab.css

**Summary:**
Removed the field count chip badge (`5 fields` / `X columns`) displayed next to section titles in the Asset accordion headers, creating a cleaner, distraction-free section header layout.

---

## Commit: f72ca22
**Date:** 2026-09-22 15:36:36 +0530
**Message:** feat(asset): align EV Charger columns with Charger Master Data schema

**Files Modified:**
- src/utils/assetManagement.ts

**Summary:**
Aligned the default columns for the `EV Charger` asset section to match the schema of the Charger Master Data ("Chargers" tab):
- **Columns Configured (`EV_CHARGER_DEFAULT_COLUMNS`)**:
  - `OEM` (Text, Mandatory)
  - `Model` (Text, Mandatory)
  - `Type` (Dropdown: `DC`, `AC`, Mandatory)
  - `Power (kW)` (Number, Unit: `kW`, Mandatory)
  - `Connectors` (Number, Mandatory)
  - `Connector Types` (Dropdown: `Dual CCS2`, `CCS2 + Type 2`, `CHAdeMO + CCS2`, `GB/T`)
  - `Warranty Duration (Months)` (Number, Unit: `Months`)
  - `SLA Duration (Days)` (Number, Unit: `Days`)
- **Storage & Migration**:
  - Updated `INITIAL_ASSET_TYPES` with the new column definitions.
  - Added seamless migration in `loadAssetTypesFromStorage()` to automatically upgrade any existing `EV Charger` records in `localStorage` that lack the `OEM` column.
  - Aligned default `INITIAL_ASSET_RECORDS` custom attributes for EV Charger mock assets.

---

## Commit: 3620c0d
**Date:** 2026-09-22 15:33:11 +0530
**Message:** feat(asset): simplify custom columns modal matching template creation row layout with data type chooser

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx
- src/pages/MasterData/AssetTab.css

**Summary:**
Redesigned the Asset custom columns modal into a clean, simple row-based layout matching Template Creation:
- **Streamlined Template-Creation-Style Layout (`AssetTab.tsx`)**:
  - Replaced bulky nested cards and separate schema tables with a clean, flat table row structure.
  - Each column row includes:
    - `Column Name` input field
    - `Data Type` selector dropdown (`Text`, `Number`, `Date`, `Dropdown`, `Yes / No`)
    - `Unit` input (e.g., `kW`, `V`)
    - `Required` checkbox
    - `Delete` icon action to remove rows
    - Inline dropdown options input (shown when Data Type is `Dropdown`)
- **Direct Sequential Addition**:
  - Added a clean full-width dashed `+ Add Column` button beneath the rows to append new column rows on demand.
  - When opening via "+ Add Field" below any section, existing columns are loaded into the rows and an empty column row is automatically appended ready for typing.
- **Styling (`AssetTab.css`)**:
  - Added clean `.simple-columns-container`, `.simple-columns-header-row`, and `.simple-column-item` styles matching the template builder aesthetic.

---

## Commit: 2c96e87
**Date:** 2026-09-22 15:29:11 +0530
**Message:** fix(asset): remove Add Section button and left summary counter from Asset tab top bar

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx
- src/pages/MasterData/AssetTab.css

**Summary:**
Removed the left-side section counter summary (`5 Asset Sections • 22 Custom Fields`) and the redundant `+ Add Section` link button from the Asset tab top bar:
- Kept the right-aligned `Collapse all` / `Expand all` toggle control for the section-wise accordion.
- Cleaned up unused styles and icon imports in `AssetTab.tsx` and `AssetTab.css`.

---

## Commit: 2b09b28
**Date:** 2026-09-22 15:26:40 +0530
**Message:** feat(asset): streamline Asset modal to Asset Type and dynamic sequential custom columns

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx
- src/pages/MasterData/AssetTab.css

**Summary:**
Streamlined the Asset modal in Master Data to exclusively feature Asset Type selection and a dynamic custom columns builder that allows adding columns sequentially one by one:
- **Simplified Modal Scope (`AssetTab.tsx`)**:
  - Removed all extraneous and operational inputs (no `Asset id`, `Operational Status`, `Station`, `Manufacturer`, or `Installation Date`).
  - Focused the modal exclusively on: (1) Asset Type name, (2) Overview of existing columns already configured in that section, and (3) Dynamic Custom Columns builder.
- **Sequential Custom Columns Builder ("one column by one another")**:
  - Added a dynamic multi-column builder supporting multiple custom columns in a single modal session.
  - Users can configure each column with: `Column Name`, `Data Type` (Text, Number, Date, Dropdown, Yes/No), `Unit / Suffix` (e.g. kW, V, A, m), `Mandatory` switch, and `Dropdown Options` (if Dropdown).
  - Provided prominent `+ Add Another Column` actions at the top header and bottom of the list to effortlessly add columns one after another.
  - Supported inline removal of draft column cards before saving.
- **Asset Type Selection & Schema Previews (`AssetTab.tsx`, `AssetTab.css`)**:
  - Pre-populates the target Asset Type when launched from a table's footer `+ Add Field` button.
  - Enables switching between existing Asset Types or choosing `+ Create New Asset Type...` to declare a new section.
  - Renders a clean card of "Columns already created in [Asset Type]" with current schema breakdown.
  - On save, appends all valid custom columns to the Asset Type in state and `localStorage`, refreshing the section table immediately.

---

## Commit: bed5121
**Date:** 2026-09-22 15:22:28 +0530
**Message:** feat(asset): reorganize Asset tab section-wise like Project Details with existing fields display in Add Field modal

**Files Modified:**
- src/pages/MasterData/AssetTab.tsx
- src/pages/MasterData/AssetTab.css
- src/pages/MasterData/MasterDataPage.tsx

**Summary:**
Reorganized the Asset Master Data tab into a section-wise layout matching Project Details in Custom Fields:
- **Section-Wise Layout (`AssetTab.tsx`, `AssetTab.css`)**:
  - Structured the tab using an Ant Design borderless `Collapse` accordion where each panel represents an Asset Section / Type (e.g., `EV Charger`, `Transformer`, `Charging Gun / Connector`, `Energy Meter`, `Switchgear`).
  - Added a top summary bar with `Add Section` and `Expand All` / `Collapse All` toggle controls.
  - Each section header displays the section name, live field count badge (`5 fields`), inline section name editing, and delete actions.
- **Table Below Each Section with Footer "Add Field" Action**:
  - Each section contains a clean table listing its configured custom fields (`#`, `Name`, `Type`, `Unit / Suffix`, `Mandatory`, `Options`, `Action`).
  - Below each table, a right-aligned footer button `+ Add Field` opens the modal specifically targeted to that section.
- **Add Field Modal with Existing Section Details**:
  - When opening "Add Field" below any section table, the modal displays a dedicated top section: `"Fields already created in [Section Name] (X)"` with a structured list of existing fields, types, units, and requirements.
  - Below the existing fields overview, the form allows configuring the new field (`Field Name`, `Data Type`, `Unit / Suffix`, `Dropdown Options`, `Mandatory` switch, and `Placeholder`).
- **Master Data Page Integration (`MasterDataPage.tsx`)**:
  - Linked header Add button to call `openAddFieldModal()` for the active asset section.

---

## Commit: 60416b3
**Date:** 2026-09-22 15:06:57 +0530
**Message:** feat(master-data): add Asset as the first tab with dynamic custom columns builder and asset management

**Files Modified:**
- src/pages/MasterData/MasterDataPage.tsx
- src/pages/MasterData/AssetTab.tsx
- src/pages/MasterData/AssetTab.css
- src/utils/assetManagement.ts

**Summary:**
Implemented the **Asset** tab as the first tab in Master Data with dynamic custom columns based on Asset Type:
- **First Tab in Master Data (`MasterDataPage.tsx`)**: Placed `Asset` (`key: 'asset'`) as the first tab in the Master Data navigation, set as default active tab with customized header search placeholder and "+ Add Asset" primary button integration.
- **Dynamic Custom Column Builder (`AssetTab.tsx`, `assetManagement.ts`)**:
  - In the "Add Asset" / "Edit Asset" modal, users can select an Asset Type (e.g. EV Charger, Transformer, Charging Gun / Connector, Energy Meter, Switchgear) or create custom asset types.
  - Dynamically builds custom input fields matching the schema for that Asset Type.
  - Integrated inline **"+ Add Custom Column"** action allowing users to define new columns on the fly (specifying Label, Data Type [Text, Number, Date, Dropdown, Yes/No], Unit/Suffix, and Dropdown Options). Added columns are immediately appended to that Asset Type and rendered as active input fields.
- **Asset Table with Adaptive Columns (`AssetTab.tsx`)**:
  - Filtering by a specific Asset Type dynamically adapts the table columns to show all custom columns configured for that type with units and formatting.
  - Selecting "All Assets" displays summarized custom attribute badges and expandable rows.
  - Added "Configure Columns" modal for direct asset type column schema management.
- **UI & Theme Alignment (`AssetTab.css`)**:
  - Styled with `#E23151` primary branding, IBM Plex Sans typography, rounded chip filters with live asset count badges, and matching modal form styles.

---

## Commit: d14a03f
**Date:** 2026-09-22 14:56:40 +0530
**Message:** feat(spares): add common spares and consumables section and inventory items

**Files Modified:**
- src/pages/SpareManagement/SpareManagementPage.tsx
- src/pages/SpareManagement/SpareManagementPage.css
- src/pages/MasterData/MasterDataPage.tsx

**Summary:**
Added the "Common spares and consumables" section and standard inventory items to the Spares Management module:
- **Top Card & Interactive Filter Chips (`SpareManagementPage.tsx`, `SpareManagementPage.css`)**:
  - Embedded a card at the top of the Spares Management module with the heading: `"Common spares and consumables include:"` and subtitle `"Click an item to filter inventory"`.
  - Added chips with item names, category tags, and current stock counts for:
    - **MCCB** (Circuit Breaker • 24 in stock)
    - **Cables** (Cables • 120 m in stock)
    - **Cable ties** (Consumables • 500 nos)
    - **Foam** (Consumables • 85 m in stock)
    - **Connectors** (Connectors • 35 nos)
  - Clicking any chip filters both the "All" and "Stock" tabs by that part name, and clicking again or clicking "Clear filter" resets the filter.
- **Top Inventory Records (`SpareManagementPage.tsx`, `MasterDataPage.tsx`)**:
  - Positioned the 5 common items at the very top of `sparePartsData` in both `SpareManagementPage` and `MasterDataPage` (Spares tab) complete with realistic part numbers, serial series, categories, stock, unit costs, locations, and movement histories.
- **Form Select Options (`SpareManagementPage.tsx`)**:
  - Expanded `categoryOptions`, `partOptions`, and `getSizeUnitOptions` to support MCCB, Cables, Cable ties, Foam, Connectors, Consumables, and Electrical Components.
  - Added 'Consumables' and 'Electrical Components' to the Category column table filters.

---

## Commit: d498a89
**Date:** 2026-09-22 14:41:51 +0530
**Message:** feat(policy): rename station PM policy to Preventive Maintenance policy for station level

**Files Modified:**
- src/utils/policyManagement.ts

**Summary:**
Renamed the Station-level PM policy (`POL-006`):
- Updated `policyName` to `'Preventive Maintenance policy for station level'`.
- Bumped `MAINTENANCE_POLICY_STORAGE_KEY` to `'pm-policies-list-v7'` so all active browser sessions refresh with the exact updated name immediately.

---

## Commit: 66300c1
**Date:** 2026-09-22 14:39:57 +0530
**Message:** feat(policy): add station-level PM policy with module cleaning, weed spraying, and structure tightening

**Files Modified:**
- src/utils/policyManagement.ts

**Summary:**
Added a Station-level Preventive Maintenance (PM) policy (`POL-006`: "Station Level Preventive Maintenance Policy"):
- Configured 3 works with custom frequencies:
  - **Work 1:** `Module cleaning` – twice a month (`2 weeks`, `frequencyValue: 2`, `frequencyUnit: 'weeks'`)
  - **Work 2:** `Weed spraying` – quarterly (`3 months`, `frequencyValue: 3`, `frequencyUnit: 'months'`)
  - **Work 3:** `Structure tightening` – half yearly (`6 months`, `frequencyValue: 6`, `frequencyUnit: 'months'`)
- Set `workType: 'Station'` and assigned relevant checklist templates for each work item.
- Bumped `MAINTENANCE_POLICY_STORAGE_KEY` to `pm-policies-list-v6` so the updated initial policies are loaded immediately across browser sessions without stale local storage cache.

---

## Commit: 3081bf3
**Date:** 2026-09-22 14:37:31 +0530
**Message:** style(policy): match height, padding, font-size, and borders of frequency input and dropdown

**Files Modified:**
- src/components/PMPolicyManagementModal/PMPolicyManagementModal.css
- src/components/PMPolicyManagementModal/PMPolicyManagementModal.tsx
- src/pages/MasterData/MasterDataPage.css
- src/pages/MasterData/PolicyTab.css
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Unified the height, padding, font size, and border alignment between the frequency numeric input and unit select dropdown:
- Added `.pm-frequency-compact` styling enforcing identical heights (`32px`), inner line-height (`30px`), padding (`0 11px`), and font size (`13px`) for both the `InputNumber` and `Select` components.
- Seamlessly joined borders (`border-radius: 6px 0 0 6px` for the left input with no right border, and `border-radius: 0 6px 6px 0` for the right dropdown).
- Updated grid column width in `MasterDataPage.css` from `minmax(130px, 1fr)` to `minmax(180px, 1.1fr)` to prevent text truncation ("Months" to "Mont...").

---

## Commit: e8411fe
**Date:** 2026-09-22 14:25:57 +0530
**Message:** style(policy): equalize width of frequency value and unit select controls

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx
- src/components/PMPolicyManagementModal/PMPolicyManagementModal.tsx

**Summary:**
Set both the numeric input and unit select dropdown inside the PM frequency `Space.Compact` control to exactly 50% width each (`width: '50%', flex: 1`) so both halves share equal proportions seamlessly.

---

## Commit: 1765574
**Date:** 2026-09-22 14:23:19 +0530
**Message:** feat(policy): add days, weeks, and months options for PM policy frequency

**Files Modified:**
- src/utils/policyManagement.ts
- src/pages/MasterData/PolicyTab.css
- src/pages/MasterData/PolicyTab.tsx
- src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx
- src/components/PMPolicyManagementModal/PMPolicyManagementModal.tsx

**Summary:**
Added support for selecting frequency units ("Days", "Weeks", "Months") across Preventive Maintenance (PM) policies:
- **Type Definitions & Utilities (`policyManagement.ts`)**: Added `PmFrequencyUnit` (`'days' | 'weeks' | 'months'`), updated `PMPolicy` and `MaintenancePolicy` to support `frequencyValue`, `frequencyUnit`, and `frequencyMonths`. Enhanced `formatPmFrequency` / `formatPmFrequencyMonths` and introduced `parsePmFrequency` to parse and format durations with days, weeks, or months while maintaining backwards compatibility with legacy numeric values.
- **PM Policy Creation & Edit UI (`PolicyTab.tsx` & `PolicyTab.css`)**: In the "Add work to policy" section of the PM policy editor drawer/modal, replaced the single integer month input with an Ant Design `Space.Compact` control featuring a numeric `InputNumber` and a unit `<Select>` with "Days", "Weeks", and "Months" options. Expanded grid column widths to accommodate the combined inputs.
- **Data Mapping & Pre-fills (`PolicyTab.tsx`)**: Form handlers (`handleEditMaintenancePolicy`, `handleMaintenanceFormSubmit`, `handleCreatePolicy`, and unassigned coverage click pre-fills) now initialize, submit, and persist `frequencyValue`, `frequencyUnit`, formatted `frequency` strings, and approximate `frequencyMonths`.
- **Policy Management Modal (`PMPolicyManagementModal.tsx`)**: Replaced the fixed "months" addon with the `Space.Compact` numeric input and Days/Weeks/Months unit dropdown.
- **Hover Cards & Policy Details**: Updated `renderWorkHoverCard`, `PolicyDetailsModal`, and `getWorksForTaskPolicy` in `PreventiveMaintenance.tsx` to display formatted frequency strings with their respective units (e.g., "15 days", "2 weeks", "3 months").

---

## Commit: 77bd014
**Date:** 2026-09-22 14:04:29 +0530
**Message:** style(policy): set policy name to primary color and remove info icon in approver table

**Files Modified:**
- src/pages/MasterData/PolicyTab.css
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Updated the Policy Name column in the Approver and Assignee policy table:
- Changed the policy name text color from `#1890ff` (blue) to the primary brand color `#E23151` with hover effect (`#c91e3a` + underline).
- Removed the `InfoCircleOutlined` info icon (`ⓘ`) and its tooltip from next to each policy name, allowing clicking directly on the primary-colored policy name to open policy details.

---

## Commit: 9889d4d
**Date:** 2026-09-22 11:31:38 +0530
**Message:** fix(policy): replace '4 chargers' with location hierarchy level '2 Stations' in coverage gap warning

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Replaced the term "4 Chargers" with the location hierarchy level "2 Stations" in the Coverage Gap Warning banner on the Policies tab:
- Updated the warning description to state "2 Stations across 2 States (Tamil Nadu: 1 Station, Karnataka: 1 Station) are currently not covered under any active policy" instead of referring to an individual charger count ("4 Chargers").
- Aligns terminology with the R-One policy scoping taxonomy where coverage rules and gaps are scoped by location hierarchy levels (Station, State), charger type, or OEM.

---

## Commit: 8481f10
**Date:** 2026-09-22 11:27:59 +0530
**Message:** feat(policy): replace PM and Reactive toggle with text for shared approver and assignee details

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Replaced the Preventive Maintenance and Reactive Maintenance `<Segmented>` toggles with descriptive text in both the Policy Details Modal and Coverage Preview Panel, unifying the display since the same approvers and assignees apply to both work types:
1. **Policy Details Modal (`PolicyDetailsModal`)**:
   - Replaced the PM/Reactive `<Segmented>` toggle with an explicit Work Type text banner: "Work Type: Preventive Maintenance & Reactive Maintenance".
   - Consolidated the approver and assignee cards into a single clean "Approver & Assignee Details" card displaying Primary Approver, Secondary Approver, Team Lead, and Assignees directly without needing to toggle tabs.
2. **Coverage Preview Panel (`CoveragePreviewPanel`)**:
   - Replaced the PM/Reactive `<Segmented>` toggle in approver mode with a clean Work Type text display ("Work Type: Preventive Maintenance & Reactive Maintenance").
   - Updated the resolution headline suffix to state "for Preventive & Reactive Maintenance" rather than alternating between separate modes.

---

## Commit: 02deb20
**Date:** 2026-09-22 11:21:19 +0530
**Message:** feat(notifications): move KPIs above Preventive Maintenance and Reactive Maintenance in Settings and Notifications

**Files Modified:**
- src/data/notificationCatalog.ts
- src/pages/Notifications/NotificationsPage.tsx

**Summary:**
Reordered notification categories and modules so that KPIs appears directly above Preventive Maintenance and Reactive Maintenance across both the Settings page and the Notifications page:
1. **Canonical Module Sequence (`src/data/notificationCatalog.ts`)**:
   - Reordered `notificationModules` to `['Projects', 'Checklists', 'Milestones', 'KPIs', 'Preventive Maintenance', 'Reactive Maintenance', 'Other Alerts']`.
   - Reordered `notificationCatalog` catalog items so Preventive Maintenance and Reactive Maintenance items follow KPIs and precede Other Alerts.
2. **Notifications Page Filters (`src/pages/Notifications/NotificationsPage.tsx`)**:
   - Imported canonical `notificationModules` and updated `MODULE_META` to follow the updated sequence.
   - Refactored `treeData` to map over `notificationModules`, ensuring the "All filters" dropdown displays Projects, Checklists, Milestones, KPIs, Preventive Maintenance, Reactive Maintenance, Other Alerts, and Custom Fields in matching order.
3. **Settings Page Notifications Accordion (`src/pages/Settings/SettingsPage.tsx`)**:
   - Automatically updated via `notificationModules` import to display accordion panels in the same sequence: Projects, Checklists, Milestones, KPIs, Preventive Maintenance, Reactive Maintenance, Other Alerts, Custom Fields.

---

## Commit: 0cd1e42
**Date:** 2026-09-22 08:01:25 +0530
**Message:** feat(inventory): make inventory tabs mobile friendly and end-to-end with legend

**Files Modified:**
- src/pages/Inventory/Inventory.css
- src/pages/Inventory/Inventory.tsx

**Summary:**
Made the inventory tabs bar fully mobile-friendly and positioned end-to-end across desktop and mobile screens:
1. **End-to-End Tab Bar Layout (`Inventory.css`)**:
   - Updated `.inventory-tabs-wrapper .ant-tabs-nav` on mobile to `flex-direction: row !important; justify-content: space-between !important; align-items: center !important; width: 100% !important;`, keeping the scrollable tabs on the left end and the legend chip on the right end in a single clean row.
   - Updated base `.inventory-page .ant-tabs-nav` to `display: flex !important; justify-content: space-between !important; width: 100% !important;` with an edge-to-edge subtle border line.
2. **Smooth Touch Tab Swiping (`Inventory.css`)**:
   - Configured `.ant-tabs-nav-wrap` with `flex: 1 1 auto; min-width: 0; overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none;` for smooth native swiping on touch screens.
3. **Adaptive Legend Chip (`Inventory.tsx` & `Inventory.css`)**:
   - Added responsive label rendering: full label ("Edited Serial Number" / "Edited Request") on desktop/tablet, automatically switching to compact label ("Edited SN" / "Edited") on small screens (`<= 576px`) to ensure comfortable spacing alongside the tabs.
   - Pinned the legend chip to the right end (`flex-shrink: 0; margin-right: 0;`).

---

## Commit: b8b8645
**Date:** 2026-09-22 07:57:31 +0530
**Message:** feat(inventory): expand table to full width with 24px left and right end spacing

**Files Modified:**
- src/App.css
- src/pages/Inventory/Inventory.css

**Summary:**
Configured the inventory table to expand full-width with 24px left and right end spacing across all screen sizes:
1. **Full-Width Table & Container Expansion (`Inventory.css`)**:
   - Set `.inventory-tabs-wrapper`, `.ant-tabs`, `.ant-tabs-content-holder`, `.ant-tabs-content`, and `.ant-tabs-tabpane` to `width: 100% !important`.
   - Set `.inventory-table-wrapper`, `.inventory-page .ant-table-wrapper`, and `.inventory-page .ant-table` to `width: 100% !important; min-width: 100% !important;`.
   - Configured `.inventory-page .ant-table-container`, `.inventory-page .ant-table-content`, and `.inventory-page .ant-table-content table` to `width: 100% !important; min-width: 100% !important;`, preventing tables from stopping short on wider viewports.
2. **24px Left & Right End Padding (`Inventory.css`)**:
   - Set `padding-left: 24px !important` on `.ant-table-thead > tr > th:first-child` and `.ant-table-tbody > tr > td:first-child` across desktop and mobile screens.
   - Set `padding-right: 24px !important` on `.ant-table-thead > tr > th:last-child` and `.ant-table-tbody > tr > td:last-child` across desktop and mobile screens.
3. **Consistent 24px Outer Gutters Across Mobile (`App.css`)**:
   - Updated `.app-content` in `@media (max-width: 768px)` to `padding: 88px 24px 76px;`.
   - Updated `.app-content` in `@media (max-width: 576px)` to `padding: 80px 24px 76px;`.
   - Ensures outer viewport gutters consistently maintain 24px left and right margins matching desktop.

---

## Commit: 1d7fb49
**Date:** 2026-09-22 07:51:33 +0530
**Message:** feat(mobile): add bottom navigation and 4-metric 4-card inventory grid

**Files Modified:**
- src/App.css
- src/App.tsx
- src/components/BottomNav/BottomNav.css
- src/components/BottomNav/BottomNav.tsx
- src/pages/Inventory/Inventory.css
- src/pages/Inventory/Inventory.tsx

**Summary:**
Added mobile bottom navigation and 4-metric 4-card responsive grid:
1. **Mobile Bottom Navigation Bar**:
   - Mounted `BottomNav` component in `App.tsx` within `.main-layout`.
   - Displays 3 primary destinations: **Work** (`/reactive-maintenance`), **Projects** (`/installation`), and **Inventory** (`/inventory`) with icons, active state detection, and smooth routing.
   - Positioned fixed at the bottom (`bottom: 0`, full width) on viewports `<= 768px` with safe area bottom padding.
   - On screens `<= 768px`, hid desktop sidebar (`.app-sidebar`, `.ant-layout-sider`), reset `.main-layout` margin to 0, and added bottom padding to `.app-content` to prevent overlap with the bottom nav.
2. **4-Metric 4-Card Inventory Grid**:
   - Updated metric cards to 4 structured cards representing all 4 inventory tabs: Network Inventory, Warehouse Inventory, Client Inventory, and Charger Requests.
   - Configured each card with a card header (title + clickable total count) and a clean 2x2 grid containing 4 metrics (2 primary status metrics + AC and DC metrics):
     - **Network Inventory**: Installed, In-progress, AC, DC.
     - **Warehouse Inventory**: Operational, Faulted, AC, DC.
     - **Client Inventory**: Operational, Waiting, AC, DC.
     - **Charger Requests**: Requested, Approved, AC, DC.
   - Metric buttons inside each card grid dynamically space label and value, with hover and active filter feedback.
   - Clicking card titles or total counts switches the active tab; clicking individual metric buttons filters the tab data dynamically.
3. **Responsive Grid Layout**:
   - Desktop: 4 columns across (`grid-template-columns: repeat(4, 1fr)`).
   - Tablet (`<= 992px`): 2x2 columns (`repeat(2, 1fr)`).
   - Mobile (`<= 768px`): 1 column stacked, full width.

---

## Commit: cd7ad00
**Date:** 2026-09-21 18:03:46 +0530
**Message:** fix(inventory): enhance mobile responsiveness and layout across small screens

**Files Modified:**
- src/pages/Inventory/Inventory.css
- src/pages/Inventory/Inventory.tsx

**Summary:**
Enhanced mobile responsiveness across the Inventory Management module:
1. **Card Content Vertical Stacking on Mobile**:
   - Updated `.inventory-card-content` at `<= 768px` to force vertical stacking (`flex-direction: column !important; align-items: flex-start !important; width: 100% !important;`), preventing horizontal card overflow.
   - Refactored `.inventory-card-right` on mobile into a full-width row with AC/DC buttons aligned below a subtle dashed border.
2. **MetricButton Layout & Touch Targets**:
   - Added `.inventory-metric-button` class and removed negative margin offsets (`-2px -6px`), ensuring clean multi-line wrapping and preventing row clipping.
3. **Fluid Search & Notification Popover**:
   - Updated `requestPopoverContent` width to fluid `min(340px, calc(100vw - 32px))` to fit narrow 320px–375px mobile viewports.
   - Configured `CommonSearchInput` with `maxWidth="100%"` and `minWidth="0"` so it expands and contracts fluidly within its responsive container.
4. **Mobile Navigation & Pagination Optimization**:
   - Styled `.inventory-tabs-wrapper .ant-tabs-nav` to stack the legend below the tab row on mobile devices, preventing tab clipping and enabling smooth touch swiping.
   - Optimized mobile pagination on `< 480px` to hide the bulky quick-jumper input while keeping page controls centered and clean.
5. **Page Overflow Protection**:
   - Added `overflow-x: hidden; max-width: 100%;` to `.inventory-page` to guarantee no page-level horizontal scrollbar appears on mobile devices.

---

## Commit: 3c4d14b
**Date:** 2026-09-21 17:55:04 +0530
**Message:** feat(inventory): make inventory management module mobile responsive

**Files Modified:**
- src/pages/Inventory/Inventory.css
- src/pages/Inventory/Inventory.tsx

**Summary:**
Implemented comprehensive mobile and tablet responsiveness across the entire Inventory Management module:
1. **Responsive Header & Actions**:
   - Refactored header layout into structured container `.inventory-header-top` with `.inventory-header-title-actions`, `.inventory-header-search`, and `.inventory-header-primary-actions`.
   - On screens `<= 992px` and `<= 768px`, header cleanly stacks into title/action row, full-width search bar, and wrapped primary action buttons.
   - On small screens `<= 576px`, adjusted download button text visibility and button padding to avoid horizontal overflow.
2. **Responsive Metric Cards**:
   - Replaced fixed horizontal flex with responsive CSS grid (`.inventory-metrics-container`): 3 columns on desktop, 2 columns on tablet (`<= 992px`), and 1 column stacked on mobile (`<= 768px`).
   - Styled `.inventory-card-content`, `.inventory-card-left`, `.inventory-card-metrics`, and `.inventory-card-right` with wrapping and responsive borders for clean display of sub-metric buttons and AC/DC options.
3. **Touch-Friendly Tabs & Navigation**:
   - Wrapped tabs with `.inventory-tabs-wrapper` enabling smooth horizontal swiping on mobile devices.
   - Added responsive handling for the "Edited Serial Number" legend chip (`.inventory-tab-legend`).
4. **Responsive Results & Filter Tags**:
   - Added `.inventory-results-filters`, `.inventory-results-content`, and `.inventory-filter-tags-wrap` so result counts and active filter tags wrap seamlessly without pushing content off-screen.
5. **Table Touch Scrolling & Pagination**:
   - Wrapped all 4 tables with `.inventory-table-wrapper` providing `-webkit-overflow-scrolling: touch` and optimized padding for mobile screens.
   - Enhanced `.ant-pagination` to wrap cleanly and center on small screens.
6. **Responsive Modals & Forms**:
   - Updated all 9 modals to use responsive fluid widths (`width="min(Npx, 95vw)"`) and `.inventory-modal`.
   - Replaced rigid 2-column modal grid with `.inventory-modal-grid` which collapses to a single column on screens `<= 640px`.
   - Constrained popover widths to screen viewport with scrollable content.

---

## Commit: e0fa70e
**Date:** 2026-09-21 15:39:10 +0530
**Message:** fix(ChargePoints): remove NA status and filter from Connector Status column

**Files Modified:**
- src/pages/ChargePoints/ChargePointsPage.tsx

**Summary:**
Removed 'NA' values and filter option from the Connector Status column in the Charge Points module:
1. **Mock Data Cleanup**:
   - Replaced `connectorStatus: 'NA'` for items CPID001 through CPID006 with valid statuses (`Available` and `Occupied`).
2. **Table Filter & Renderer Enhancement**:
   - Removed `{ text: 'NA', value: 'NA' }` from the column filters.
   - Added `{ text: 'Fault', value: 'Fault' }` to column filters for complete status coverage.
   - Updated the render function to gracefully fall back to `'Available'` if `status` is empty or `'NA'`, ensuring the UI never displays 'NA'.
   - Added `'Fault'` case handling with red tag color and default green tag fallback.
   - Updated matrix and column filters to map any unexpected `'NA'` values to `'Available'`.

---

## Commit: 0600082
**Date:** 2026-09-21 11:27:24 +0530
**Message:** feat(Policy): differentiate Preventive and Reactive coverage gap warnings in Approver tab

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Differentiated the coverage gap warnings and cascader drilldown for Preventive Maintenance and Reactive Maintenance in the Approver and Assignee policy tab:
1. **Differentiated Gaps for Preventive & Reactive**:
   - **Preventive Maintenance Gap**: `1 State (West Bengal)` has unassigned workflow approvers.
   - **Reactive Maintenance Gap**: `1 State (Odisha)` has unassigned workflow approvers (differentiated from Preventive).
   - **Unified Warning Banner**: Formatted with amber badge tags: `Coverage Gap Warning: [Preventive] 1 State (West Bengal) and [Reactive] 1 State (Odisha) have unassigned workflow approvers.`
2. **Cascader Hierarchy Dataset Alignment (`PolicyPreviewModal.tsx`)**:
   - Updated `APPROVER_REACTIVE_CASCADER_DATA` East region to feature `state_Odisha` as the uncovered state (`uncoveredCount: 1, isCovered: false, approver: 'Unassigned'`).
   - Dynamically computed tab chip counts (`pmGapCount` and `approverGapCount`) based on active view and level for real-time accuracy.
3. **Approver Gap Detection Hooks (`PolicyTab.tsx`)**:
   - Updated `hasApproverPmGaps` to specifically check Preventive coverage for West Bengal.
   - Updated `hasApproverReactiveGaps` to specifically check Reactive coverage for Odisha.
   - Updated View action button to navigate directly to the respective active gap level (`preventive` or `reactive`).

---

## Commit: a20fd88
**Date:** 2026-09-21 11:22:36 +0530
**Message:** feat(CoverageReport): show info icon with policy hover popover for covered items

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Added circular info icon and policy hover popover for all covered items in the Policy Coverage Report modal:
1. **Info Icon & Hover Popover (`renderInstallationInfoIcon` & `renderPolicyHoverCard`)**:
   - Added the standard 14px circular gray info badge (`i`) matching `PolicyTab.tsx` next to the `Covered` tag.
   - Integrated `renderPolicyHoverCard` to display the active covering policy name (or list of applied policies if multiple) when hovering over covered items or their info icons.
2. **Covered Item Rendering (`renderCoveredBadgeWithInfo`)**:
   - Implemented `getEffectivePolicies` to resolve covering policies for leaf items as well as covered parent hierarchy nodes using `getAllPoliciesInNode`.
   - Replaced static `Covered` tags in `renderCascaderView` with `renderCoveredBadgeWithInfo(item)` for both covered leaf nodes and covered parent/non-leaf nodes.
3. **Interactive Wrap Styling (`PolicyPreviewModal.css`)**:
   - Added `.cascader-covered-wrap` flex container with subtle hover feedback transitions for both the `Covered` badge and the info icon.

---

## Commit: 99837cb
**Date:** 2026-09-21 11:15:56 +0530
**Message:** feat(Policy): expand coverage gap warning to multiple states, stations, and chargers

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Expanded the Preventive Maintenance coverage gap warning to encompass multiple states, stations, and chargers:
1. **Multi-State Station & Charger Gaps**: Updated the warning message in the Preventive Maintenance subtab to reflect coverage gaps across multiple states:
   - Station maintenance gaps: `2 States (Kerala, Goa)`.
   - Charger maintenance gaps: `4 Chargers across 2 States (Tamil Nadu: 1 Station, Karnataka: 1 Station)`.
   - Unified warning banner: `Coverage Gap Warning: [Station] 2 States (Kerala, Goa) and [Charger] 4 Chargers across 2 States (Tamil Nadu: 1 Station, Karnataka: 1 Station) are currently not covered under any active policy.`
2. **Cascader Dataset Alignment (`PolicyPreviewModal.tsx`)**:
   - **Station Cascader Data**: Configured `state_Goa` under region West as uncovered (`isCovered: false, uncoveredCount: 1`), with West region reflecting 1 uncovered state and India total reflecting 2 uncovered states (Kerala, Goa).
   - **Charger Cascader Data**: Added uncovered Kempower DC Fast Charger (`oem_kempower_ka`) under Karnataka state (`isCovered: false, uncoveredCount: 1, chargers: 1`), bringing total charger gaps to 4 across Tamil Nadu (Delta: 1, Kempower: 2) and Karnataka (Kempower: 1).
3. **Gap Detection Logic (`PolicyTab.tsx`)**: Updated `hasPmStationGaps` and `hasPmChargerGaps` to check policy coverage across Kerala and Goa for stations, and Tamil Nadu and Karnataka for chargers.

---

## Commit: b4d749e
**Date:** 2026-09-21 11:03:44 +0530
**Message:** feat(Policy): combine Station and Charger gaps into single warning banner with differentiation

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Combined the Station and Charger coverage gap warnings in Preventive Maintenance into a single unified warning banner with clear tag-based differentiation:
1. **Single Unified Warning Banner**: Replaced the two separate stacked warning banners with a single banner that presents both Station and Charger gaps together.
2. **Visual Differentiation via Badges**: Added styled `Station` and `Charger` badge tags (`<Tag>Station</Tag>` and `<Tag>Charger</Tag>`) to explicitly differentiate Station maintenance gaps (`1 State (Kerala)`) from Charger maintenance gaps (`2 Charger OEMs (Kempower, Delta)`).
3. **Single Action & Dismissal**: Provided single View and Cancel actions for the unified warning banner.

---

## Commit: d0d3a73
**Date:** 2026-09-21 11:00:16 +0530
**Message:** fix(Policy): remove PM checklist sign-off chain text from preventive details card

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Removed the subtitle text "PM checklist sign-off chain" from the `Approver & Assignee Details (Preventive)` card header in the Policy Details inspection modal.

---

## Commit: 22ee40f
**Date:** 2026-09-21 10:58:31 +0530
**Message:** feat(Policy): show Station and Charger gaps separately and display Preventive/Reactive types in Approver warning

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/pages/MasterData/PolicyTab.css
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Separated coverage gap warning messages and added explicit workflow maintenance types:
1. **Separate Station & Charger Gap Warnings**: In the Preventive Maintenance policy subtab, separated the previous combined banner into two dedicated coverage gap warning banners:
   - **Station Warning**: Displays `Coverage Gap Warning (Station): 1 State (Kerala) is currently not covered under any active station policy.` with its own View button (navigating directly into the modal's Station level view) and dismiss Cancel button.
   - **Charger Warning**: Displays `Coverage Gap Warning (Charger): 2 Charger OEMs (Kempower, Delta) are currently not covered under any active charger policy.` with its own View button (navigating directly into the modal's Charger level view) and dismiss Cancel button.
2. **Preventive & Reactive Types in Approver Warning**: In the Approver and Assignee policy subtab, updated the warning banner description to explicitly specify the unassigned workflow maintenance types: `1 State (West Bengal) has unassigned workflow approvers for Preventive Maintenance and Reactive Maintenance.`
3. **Modal Navigation Synchronization**: Updated `PolicyPreviewModalProps` to accept `initialPmLevel` and `initialApproverWorkType`, syncing the active view and cascader gap selection when opening the modal from specific warning banners.
4. **CSS Adjustment**: Added `.policy-table-gap-warning + .policy-table-gap-warning` spacing in `PolicyTab.css` to ensure multiple stacked warning banners display with cohesive spacing.

---

## Commit: 14a6e81
**Date:** 2026-09-21 10:50:19 +0530
**Message:** fix(Policy): remove Breakdown & incident dispatch chain text from reactive details card

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Removed the subtitle text "Breakdown & incident dispatch chain" from the `Approver & Assignee Details (Reactive)` card header in the Policy Details inspection modal.

---

## Commit: 98a693d
**Date:** 2026-09-21 10:48:05 +0530
**Message:** refactor(Policy): remove workflow team switcher bar, eye action icon, and work details table from approver policy view

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Refined the Master Data Policy views per user feedback:
1. **Removed Workflow Team Sub-Header Bar**: Removed the `Showing Workflow Team For: [ Preventive Maintenance | Reactive Maintenance ]` filter bar above the Approver policies table. Restored the table columns (Approver, Team Lead, Assignee) to display the standard approver/assignee data directly without view toggling.
2. **Removed Eye Action Icon**: Removed the `<EyeOutlined />` view action icon from the table's Actions column, returning the action column width to 90px with Edit and Delete actions.
3. **Removed Work Details from Approver Policy Details**: Removed the "Work Details Related to PM Approver & Assignee" and "Work Details Related to Reactive Approver & Assignee" tables from the non-disruptive `PolicyDetailsModal` when inspecting Approver policies (via overlap links in Create Policy or table policy links). Approver policies now focus purely on the Approver & Assignee Details cards for both Preventive and Reactive maintenance.

---

## Commit: ad1947f
**Date:** 2026-09-15 12:18:16 +0530
**Message:** refactor(Policy): keep PM/Reactive toggle only in Which policy will apply and remove all emojis

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Refined the Create Policy modal and Policy Details modal per feedback:
1. **Removed Toggle from Form Inputs**: Removed the Segmented toggle container and "Approvers & Assignees Configuration" box that was placed above the approver fields in the Create/Edit Policy modal. Restored the standard, clean Primary Approver, Secondary Approver, Team Lead, and Assignees form inputs.
2. **Toggle Exclusively in "Which policy will apply?"**: Maintained the interactive Segmented toggle (`Preventive Maintenance` / `Reactive Maintenance`) specifically inside the "Which policy will apply?" overlap resolution card in `CoveragePreviewPanel`, allowing users to inspect how policy rules apply to each maintenance type.
3. **Removed All Emojis**: Stripped emojis (shield, lightning, scale, etc.) across the application's policy views, including the "Which policy will apply?" toggle, the Policy Details modal segmented switch, card headers, and table header team switchers.

---

## Commit: fd71472
**Date:** 2026-09-15 11:08:32 +0530
**Message:** feat(Policy): add separate PM and Reactive approvers with toggle and detailed modal view

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx
- src/utils/policyManagement.ts

**Summary:**
Implemented independent Approver and Assignee configurations for Preventive Maintenance and Reactive Maintenance policies, with interactive toggles and a comprehensive Policy Details modal:
1. **Model & Mock Data (`src/utils/policyManagement.ts`)**:
   - Extended `PMPolicy` to include `reactiveApprover1`, `reactiveApprover2`, `reactiveLeadAssignee`, `reactiveAssignee`, `reactiveWorkScopes`, and `works`.
   - Populated distinct, non-identical approver personas, PM works, and reactive incident scopes for all mock policies (`POL-001` through `POL-011`).
   - Bumped cache storage key to `approver-policies-v9` to ensure clean hydration of the new data model.
2. **Create / Edit Approver Policy Modal (`PolicyTab.tsx`)**:
   - Added a Segmented toggle (`Preventive Maintenance` / `Reactive Maintenance`) to seamlessly switch and configure separate Primary Approvers, Secondary Approvers, Team Leads, and Field Assignees.
   - Form state persists selections across both work type tabs and validates accordingly.
3. **Coverage & Overlap Preview (`CoveragePreviewPanel`)**:
   - Added an interactive Segmented toggle in the Overlap Resolution card when viewing Approver policies.
   - Dynamically updates the outcome explanation, primary/secondary approvers, team leads, and field assignees based on the active work type.
4. **Policy Details Modal (`PolicyDetailsModal`)**:
   - Created a dedicated inspection modal featuring a toggle between Preventive and Reactive maintenance.
   - Displays Approver Details (Primary & Secondary Approvers, Team Lead, Assignees tags) alongside Work Details (Configured PM Works table with Frequency & Template, or Reactive Incident Scopes table with Priority & SLA target, plus workflow guidance).
   - Cleanly separated from PM Policies modal (which remains focused purely on asset care rules without approvers).
   - Accessible from policy links in overlap cards, policy name links, info (ℹ️) icons, and table row action eye icons.

---

## Commit: a927179
**Date:** 2026-09-15 10:53:10 +0530
**Message:** fix(Policy): remove primary approver from Policy Details modal in Create PM Policy

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Removed the Primary Approver row and mock approver fields from the non-disruptive Policy Details modal in the Create New PM Policy flow:
1. Removed the "Primary Approver:" display item from the `Policy Details — {name}` inspection modal opened via overlap warning links in `CoveragePreviewPanel`.
2. Removed mock `approver1` and `approver2` references from `findPolicyObj` so PM policies focus exclusively on Hierarchy Scope, Charger Type, OEM / Make, and Configured Works (approvers are configured under Approver & Assignee policies).

---

## Commit: ece8991
**Date:** 2026-09-11 17:12:17 +0530
**Message:** fix(policy): update Approver coverage gap warning from Routing Territory to State (West Bengal)

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Updated the Approver and Assignee coverage gap banner and helper messages to reference State rather than Routing Territory:
1. Replaced `1 Routing Territory (East Territory / Delta OEM Routing)` with `1 State (West Bengal)` to align with the Country -> Region -> State hierarchy.
2. Updated `hasApproverGaps` check and default prefill policy naming to support West Bengal state coverage.

---

## Commit: 44e322e
**Date:** 2026-09-11 17:06:38 +0530
**Message:** fix(policy): change Work Name to Policy Name in Approver & Assignee Create Policy modal

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Updated the field label and validation rule in the Create/Edit Policy modal for the Approver and Assignee workflow:
1. Changed form item label from `Work Name` to `Policy Name`.
2. Updated required field error message from `Please enter work name` to `Please enter policy name`.

---

## Commit: ae4c4df
**Date:** 2026-09-11 17:01:53 +0530
**Message:** fix(maintenance): restore top Add Task button placement beside template selector when empty

**Files Modified:**
- src/components/IssueWorkModal/IssueWorkModal.tsx
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx

**Summary:**
Restored previous header placement for the "Add Task" button when the task list is empty:
1. **Header Layout**:
   - When no template is selected and no tasks exist (`!selectedTemplate.templateId && localWorkTasks.length === 0`), the header displays `[ Add Task ]` side-by-side with `[ Select Template ]` (flex: 1 each) exactly as it was previously.
   - When a template is selected or tasks exist, the header cleanly shows the `Tasks` title with the template selector dropdown.
2. **Body Empty State**:
   - When empty, the body renders the standard `<Empty description="Select a template or add a task" />` placeholder.

---

## Commit: 659329e
**Date:** 2026-09-11 16:56:41 +0530
**Message:** feat(maintenance): align task panel in Reactive & Preventive modals with WorkTemplateCanvas and 3-dots edit/delete

**Files Modified:**
- src/components/IssueWorkModal/IssueWorkModal.tsx
- src/data/mockTemplateData.ts
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx
- src/pages/TemplateBuilder/WorkTemplateCanvas.tsx

**Summary:**
Aligned the task preview and configuration panel in the Create Reactive Maintenance and Preventive Maintenance (Issue Work) modals with the Work Template editor view:
1. **Work Template Hierarchy & Canvas Integration**:
   - Added `getWorkTemplateTree` in `mockTemplateData.ts` to preserve Sections, Checklists, and Tasks structure when templates are selected in creation and issue modals without flattening.
   - Replaced flat task list in `ReactiveMaintenancePage.tsx` and `IssueWorkModal.tsx` with `<WorkTemplateCanvas tasks={...} isEditMode={true} onChange={...} />`.
   - Maintained collapsible sections, checklists, type badges, choice linkers, and full interactive editing directly within both modals.
2. **3-Dots Action Menu Enhancement**:
   - Added `Edit` action alongside `Duplicate` and `Delete` (danger) in `ItemActionsMenu` in `WorkTemplateCanvas.tsx`.
   - Wired `onEdit` callback across section cards, checklist cards, and task cards to trigger inline renaming on the item's title (`HeadingEditInput`) with autofocus and text selection.
   - Cleaned up obsolete DnD-kit sensors, drag handlers, and flat task components from both modal pages.

---

## Commit: d62c6f5
**Date:** 2026-09-11 15:31:00 +0530
**Message:** refactor(policy): remove coverage breakdown table and toggle from overlap card

**Files Modified:**
- src/pages/MasterData/PolicyTab.css
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Removed the coverage breakdown table and toggle button from the "Which policy will apply?" overlap resolution card in `PolicyTab.tsx`:
1. **Simplified Overlap Resolution Card**:
   - Removed the collapsible `View coverage breakdown` / `Hide coverage breakdown` button.
   - Removed the table displaying breakdown items (`Stations/Chargers within your selection` and `Policy after creation`).
   - Cleaned up unused state (`isBreakdownExpanded`), types (`BreakdownItem`), arrays, and helper variables.
2. **CSS Cleanup**:
   - Removed obsolete `.overlap-breakdown-toggle`, `.overlap-breakdown-container`, and `.overlap-breakdown-table` CSS rules from `PolicyTab.css`.
   - The card now focuses cleanly on the outcome headline, count badge, detailed sub-explanations, and tie-break guidance.

---

## Commit: d53d739
**Date:** 2026-09-11 15:14:13 +0530
**Message:** feat(policy): display multiple works and remove status from Policy Details modal

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Updated the Policy Details modal (`Policy Details — ...`) in `PolicyTab.tsx`:
1. **Multiple Works Configuration Display**:
   - Replaced the single `Inspection Frequency` and `Work Template` rows with a structured "Configured Works" table that displays all works configured for the policy.
   - Each work item shows its `Work Name`, `Frequency` (e.g. `Every 3 months`), and `Work Template`.
   - Updated `findPolicyObj` and mock policy references (`polExicomAMC`, `polTamilNaduStation`, `polCoimbatoreStation`, `polDCGeneral`, `polACGeneral`, `polGlobalDefault`) to support and supply multiple configured works.
2. **Status Field Removal**:
   - Removed the `Status: Active` row from the Policy Details modal as policies do not have a separate status property.

---

## Commit: 1f63f59
**Date:** 2026-09-11 15:08:31 +0530
**Message:** refactor(policy): remove station column from Station view in Policy Preview modal

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Removed the station column from the Preventive Maintenance Station view in the Policy Coverage Report modal:
1. **Hierarchy Alignment**:
   - Removed station leaf children from `PM_STATION_CASCADER_DATA`, establishing `State` as the final leaf level with coverage status and policy names.
   - Updated other countries (US, UK, Germany, France, Norway) to adhere to the Country -> Region -> State hierarchy without station children.
2. **Column Removal**:
   - Removed the `Stations` column from `cascaderColumns` so that drilldown cleanly stops at Column 3 (`States`) in Station view.
   - Updated placeholder rendering so that the next-level prompt only appears for charger types when in Charger view.
   - Updated the Preventive Maintenance tab chip count to `1/6` when in Station view.

---

## Commit: 972c6c7
**Date:** 2026-09-11 15:03:59 +0530
**Message:** feat(policy): add Preventive and Reactive switch in Approver and Assignee view

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Added a switch for Preventive and Reactive maintenance workflows under the Approver and Assignee tab in the Policy Coverage Report modal:
1. **Segmented Switch**:
   - Added a subbar `<Segmented>` control directly below the Approver and Assignee tab for toggling between `Preventive` and `Reactive`.
2. **Dataset & State Integration**:
   - Created `APPROVER_REACTIVE_CASCADER_DATA` covering reactive breakdown and SLA routing policies across all regions and states.
   - Connected active cascader data and gap navigation dynamically to the selected work type (`Preventive` vs `Reactive`).

---

## Commit: 58f7c42
**Date:** 2026-09-11 15:00:10 +0530
**Message:** fix(policy): update coverage gap warning from 1 Station to lowest policy hierarchy level (1 State)

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Updated the Preventive Maintenance coverage gap warning to align with policy hierarchy scopes:
1. **Hierarchy Alignment**:
   - Replaced `1 Station (Tech City Hub - Hosur Road)` with the lowest policy hierarchy level: `1 State (Kerala)`.
   - Updated `hasPmGaps` condition in `PolicyTab.tsx` to verify `Kerala` state coverage.
   - Updated modal action pre-fill in `PolicyTab.tsx` to prefill `state_Kerala` and `Kerala Station PM Policy`.
2. **Preview Modal Alignment**:
   - Updated `PM_STATION_CASCADER_DATA` in `PolicyPreviewModal.tsx` to show `Tamil Nadu` as covered and `Kerala` as the uncovered state gap.

---

## Commit: 2e2f451
**Date:** 2026-09-11 14:55:03 +0530
**Message:** refactor(policy): remove Frequency and Work Template columns from Preventive Maintenance table

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Removed the `Frequency` and `Work Template` columns from the Preventive Maintenance policy table in Master Data:
1. **Column Removal**:
   - Removed `Frequency` column from `maintenancePolicyColumns`.
   - Removed `Work Template` column from `maintenancePolicyColumns`.
2. **Clean-up**:
   - Removed unused `renderTemplateHoverCard` helper function.

---

## Commit: ab10c2f
**Date:** 2026-09-11 14:18:50 +0530
**Message:** style(policy): shorten overlap resolution sentences for clarity and readability

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Streamlined and shortened sentences in the live "Which policy will apply?" overlap resolution card:
1. **Punchy Headline**:
   - Shortened `This policy will apply to...` to `Applies to...` across all station and charger scenarios.
2. **Concise Outcome Sentences**:
   - Replaced multi-line redundant explanations with a single clean, natural sentence:
     e.g., `Switches from [Policy] (more specific), while remaining chargers stay on [Policy].`
   - Replaced `Exicom chargers will continue using [Policy] because that policy is more specific` with `Exicom chargers stay on [Policy] (more specific)`.
   - Fixed unescaped `${...}` JSX text interpolation that displayed `$West`.
3. **Compact Tie-Break Banner**:
   - Condensed tie-break explanation text to a direct summary line.

---

## Commit: b15aae0
**Date:** 2026-09-11 11:09:20 +0530
**Message:** feat(policy): remove CD charger type option

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx
- src/utils/policyManagement.ts

**Summary:**
Removed `CD` from the charger type options:
1. **Dropdown Options**:
   - Removed `{ label: 'CD', value: 'CD' }` from `getNarrowFieldValues` in `src/utils/policyManagement.ts`, keeping `All`, `AC`, `DC`, and `HPC`.
2. **Table Filters**:
   - Removed `{ text: 'CD', value: 'CD' }` from both PM Policies and Station Maintenance Policies table column filters in `src/pages/MasterData/PolicyTab.tsx`.

---

## Commit: 535de46
**Date:** 2026-09-11 11:07:56 +0530
**Message:** style(policy): update overlap resolution card to primary color #E23151 and caret chevrons

**Files Modified:**
- src/pages/MasterData/PolicyTab.css
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Replaced all blue color accents and line chevrons in the live "Which policy will apply?" overlap resolution card:
1. **Primary Color `#E23151`**:
   - Updated `.overlap-policy-link` to `#E23151` with hover `#c91e3a`.
   - Updated `.overlap-breakdown-toggle` button text and icon color to `#E23151` with hover `#c91e3a`.
   - Updated `<InfoCircleOutlined>` icon color from `#0284c7` to `#E23151`.
2. **Caret Chevrons**:
   - Replaced `<DownOutlined>` and `<UpOutlined>` line chevrons in the breakdown toggle with `<CaretDownOutlined>` and `<CaretUpOutlined>` styled with `#E23151`.

---

## Commit: 0f7fc58
**Date:** 2026-09-11 11:05:39 +0530
**Message:** feat(policy): add AC, DC, CD, and HPC charger type options and dynamic overlap handling

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx
- src/utils/policyManagement.ts

**Summary:**
Added full charger type options across policy creation, tables, and overlap resolution:
1. **Dropdown & Table Filter Options**:
   - Added `AC`, `DC`, `CD`, and `HPC` to `getNarrowFieldValues` in `policyManagement.ts` and table column filters in `PolicyTab.tsx`.
2. **Dynamic Overlap Resolution**:
   - Generalized `CoveragePreviewPanel` to dynamically evaluate and display outcomes, headlines, explanations, and breakdown rows for any selected charger types including `HPC` and `CD`.

---

## Commit: b716ff5
**Date:** 2026-09-11 11:02:29 +0530
**Message:** style(policy): minimize gap between charger type dropdown and AND label

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Closed the large gap between the Charger Type dropdown and the "AND" label:
1. Reduced the inter-rule gap between the Charger Type block and the Make block from 20px to 10px.
2. Fitted the Charger Type dropdown container to a clean 135px with `width: 100%` on the `<Select>` component, eliminating empty trailing whitespace.
3. Placed the "AND" label immediately 10px after the visual boundary of the Charger Type dropdown box.

---

## Commit: b02ce3e
**Date:** 2026-09-11 10:57:37 +0530
**Message:** style(policy): use natural word spacing for narrow rules and expand Make dropdown width

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Polished the "Narrow it further" single-line rule row in the Policy Creation Modal:
1. Converted labels ("When", "Charger type", "is", "AND", "Make", "is") to natural text spacing (`gap: 6px`, `width: 'auto'`), removing fixed width gaps for smooth sentence readability.
2. Kept Charger Type dropdown compact (`width: 160px`) as it only requires AC/DC selection.
3. Expanded the Make dropdown (`flex: 1.4`, `minWidth: 220px`) to provide ample room for selecting and displaying multiple OEM tags.

---

## Commit: 32a5c7e
**Date:** 2026-09-11 10:56:13 +0530
**Message:** style(policy): display Narrow it further rules in single line with balanced dropdown widths

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Updated the "Narrow it further" rule rows in the Policy Creation Modal to display on a single horizontal line:
1. Converted `.policy-rule-block` into a horizontal flex container (`display: flex`, `gap: 14px`, `flexWrap: nowrap`).
2. Placed both rules (`When Charger type is [Select values]` and `AND Make is [Select values]`) side-by-side on the same line.
3. Assigned `flex: 1` to each rule and its dropdown input container, reducing excessive dropdown input box width and giving both dropdowns balanced, compact dimensions.

---

## Commit: 4cbc1ad
**Date:** 2026-09-11 10:46:57 +0530
**Message:** feat(policy): show overlap resolution card only when all scope fields are filled and add station work type support

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Updated the "Which policy will apply?" overlap resolution section in the Policy Creation Modal:
1. **Show Only When All Scope Fields Are Filled**:
   - For Charger work type: The card is hidden (`return null`) until Hierarchy Levels, Charger Type, and Make are all selected. No premature mock card on initial modal opening.
   - For Station work type: The card is hidden until Hierarchy Levels is selected.
2. **Station Work Type Support**:
   - Enabled overlap resolution for `Station` work type instead of hiding it.
   - Evaluates hierarchy depth specificity (City level vs State level vs Country level) against existing Station policies (e.g. `Quarterly AC Station General PM`, `Monthly Spare Parts & Cable Inspection`, `Updated Frequency Example PM`).
   - Dynamic outcome phrasing and breakdown table adapting units to "stations" (`Stations within your selection`, `14 stations`, etc.).

---

## Commit: b143d53
**Date:** 2026-09-11 10:44:45 +0530
**Message:** fix(policy): reduce horizontal gaps between rule labels in Narrow it further section

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Reduced excessive horizontal spacing in the "Narrow it further" rule rows of the Policy Creation Modal:
1. Reduced `policy-rule-and` width from 45px to 36px.
2. Tightened `policy-rule-field-label` width from 140px (with 8px left padding) to 86px, eliminating the large gap between the label ("Charger type", "Make") and the "is" operator.
3. Reduced operator margin-right from 12px to 2px for clean, compact sentence flow.
4. Set vertical centering (`alignItems: 'center'`) across rule rows for aligned baseline presentation with dropdown controls.

---

## Commit: 65933f9
**Date:** 2026-09-11 10:32:18 +0530
**Message:** feat(policy): add live overlap resolution summary card and coverage breakdown in policy creation modal

**Files Modified:**
- src/pages/MasterData/PolicyTab.css
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Replaced the previous "Coverage Report" and existing policies table with a live, plain-language **“Which policy will apply?”** overlap resolution card directly below the hierarchy, charger type, and make selectors:
1. **Live Outcome in Plain Language**:
   - Evaluates whether the candidate policy is narrower, broader, tie-break, or clean coverage.
   - Example 1 (Narrower): *"This policy will apply to all Exicom AC chargers in Tamil Nadu. (24 chargers)"* with clear switch and continuation explanations.
   - Example 2 (Broader): *"This policy will apply to all chargers in Tamil Nadu, except Exicom AC chargers. (78 chargers)"* with clear exception explanations.
   - Counts are secondary and in parentheses, with charger groups and winning policy displayed first.
   - Consistent helper line: *"When policies overlap, the more specific policy applies."*
2. **Explicit Tie-Break Rule**:
   - Added an explicit tie-break rule banner when policies overlap across dimensions without one being strictly narrower (e.g. AC + All makes vs All types + Exicom): Make-specific policies (OEM agreements) take precedence for overlapping assets.
3. **Clickable Policy Links & Non-Disruptive Details Modal**:
   - Existing policy names in the explanations and breakdown table are rendered as clickable links (`#0284c7`).
   - Clicking a link opens a clean read-only `Modal` displaying hierarchy scope, charger type, make, frequency, template, approvers, and active status without closing or resetting the user's active creation form.
4. **Expandable Coverage Breakdown Table**:
   - Added clean toggle (*“View coverage breakdown”* / *“Hide coverage breakdown”*).
   - Renders a 2-column table: `Chargers within your selection` and `Policy after creation`.
   - Distinctive `This policy (New)` tag (`#E23151`) vs clickable existing policy links, removing irrelevant created dates and unrelated policies.

---

## Commit: 39c359c
**Date:** 2026-09-11 06:34:27 +0530
**Message:** fix(maintenance): trigger inline edit only when user gives Edit action and support inline work editing

**Files Modified:**
- src/components/ChecklistModal/ChecklistModal.tsx

**Summary:**
1. **Trigger Inline Edit Only on Explicit Action**:
   - Removed accidental click-to-edit triggers on task headings, section headings, and checklist title labels in `ChecklistModal.tsx`.
   - Clicking regular text now performs standard selection/viewing rather than unintentionally opening edit form controls.
   - Inline editing for tasks, sections, and checklists now activates strictly when the user selects the "Edit" action from the item's 3-dots action menu (`key: 'edit'`).
2. **Inline Work Title Editing**:
   - Replaced the secondary popup modal for editing Work title with inline editing in the modal header.
   - When selecting "Edit" from the header 3-dots dropdown menu, the Work title is transformed into an inline input field with Save (`#E23151`) and Cancel controls, eliminating unnecessary nested popups.

---

## Commit: ddf46e6
**Date:** 2026-09-11 06:29:55 +0530
**Message:** fix(maintenance): align remarks condition and multi-response slot editing with work template builder

**Files Modified:**
- src/components/ChecklistModal/ChecklistModal.tsx
- src/utils/mediaRemarks.ts

**Summary:**
Aligned the condition, functionality, and inline editing behavior of remarks in `ChecklistModal` (used across RM and PM modules) with the Work Template Builder page (`WorkTemplateCanvas.tsx`):
1. **Remarks Display Condition (`showsPerSlotRemarks`)**:
   - Remarks inputs and display labels are only shown when `showsPerSlotRemarks(dataType, slotCount)` evaluates to true (`slotCount > 1` for multi-response types).
   - Single-slot items (`slotCount === 1`) for text, number, date, media, image, and document do NOT display remarks fields, matching the builder.
   - Choice types (`select`, `radio`), `textarea`, and `none` never display remarks fields.
2. **Multi-Response Slot & Remarks Inline Editor**:
   - Added the multi-response entries editor to the inline edit card in `ChecklistModal.tsx` matching `WorkTemplateCanvas.tsx`.
   - Displays slots with response preview controls on the left and remarks label inputs on the right (rendered only when `slotCount > 1`).
   - Enables `+ Add Another` button (up to max slots: 4 for text/number/date, 20 for media/doc), which dynamically unlocks per-slot remarks once multiple slots are present.
   - Enables trash icon to delete slots down to 1 (which removes remarks inputs when only 1 slot remains).
   - Fixed `handleStartInlineEdit` and type change handler so non-choice types default to single-slot `['']` rather than injecting spurious options.
3. **Demo Attachment Logic (`mediaRemarks.ts`)**:
   - Updated `exampleAttachmentValues` and `exampleAttachmentRemarks` to respect task `matchCount` and `options.length` rather than hardcoding 4 demo slots with remarks for single-upload tasks.

---

## Commit: 2e035a7
**Date:** 2026-09-10 18:05:55 +0530
**Message:** style(ChecklistModal): use application primary color #E23151 for inline edit primary buttons and card accents

**Files Modified:**
- src/components/ChecklistModal/ChecklistModal.css
- src/components/ChecklistModal/ChecklistModal.tsx

**Summary:**
Updated inline editing UI elements in `ChecklistModal` to use the application's primary color (`#E23151`) instead of Ant Design's default blue:
1. **Primary Save Buttons**:
   - Styled the task inline edit Save button with `#E23151` and class `.checklist-work-inline-save-btn`.
   - Styled section and checklist header checkmark Save buttons with `#E23151`.
2. **Inline Edit Card Accents**:
   - Changed task active editing border to `#E23151` and box shadow to `rgba(226, 49, 81, 0.12)`.
   - Updated task number badge color in edit mode to `#E23151`.
3. **CSS Enhancements (`ChecklistModal.css`)**:
   - Added `.checklist-work-inline-save-btn` styling with hover state `#c91e3a`.
   - Updated `.checklist-work-task--inline-editing` border and shadow to `#E23151`.

---

## Commit: 9a07447
**Date:** 2026-09-10 18:00:54 +0530
**Message:** feat(maintenance): replace edit task modal with inline editing in RM and PM

**Files Modified:**
- src/components/ChecklistModal/ChecklistModal.css
- src/components/ChecklistModal/ChecklistModal.tsx

**Summary:**
Replaced the secondary "Edit Task" popup modal in both Reactive Maintenance (RM) and Preventive Maintenance (PM) modules with direct inline editing within the work cards and section/checklist headers, matching the UX of the Work Template Builder page:
1. **Task Card Inline Editing (`ChecklistModal.tsx`)**:
   - Replaced modal-based editing state with inline editing state (`inlineEditingItemId`, `inlineEditDraft`).
   - When clicking "Edit" in the three-dots menu or clicking the task heading, the card enters inline editing mode right in place.
   - Inline edit controls include: editable task title, data type select dropdown, assignee select dropdown, task description textarea, and choices editor (for dropdown/radio types) with add/delete option controls.
   - Action buttons: "Save" (commits updates to the checklist with success notification) and "Cancel".
2. **Section & Checklist Header Inline Editing (`ChecklistModal.tsx`)**:
   - Both flat and grouped section/checklist headers can be edited inline by clicking "Edit" from their three-dots menu (or clicking the heading).
   - Shows an inline input with Save (checkmark) and Cancel (cross) buttons right in the header row.
3. **Removed Secondary Modals (`ChecklistModal.tsx`)**:
   - Removed `<Modal title="Edit Task" ...>` and `<Modal title="Add New Task" ...>`.
4. **Styling Support (`ChecklistModal.css`)**:
   - Added styles for `.checklist-work-task--inline-editing` with border highlight and padding.

---

## Commit: 541c202
**Date:** 2026-09-10 17:49:44 +0530
**Message:** feat(Settings): update Reactive and Preventive maintenance notification action names

**Files Modified:**
- src/data/notificationCatalog.ts
- src/hooks/useNotificationInbox.ts

**Summary:**
Updated notification action item titles in Settings -> Notifications catalog to match standardized format:
1. **Reactive Maintenance Module (`notificationCatalog.ts`)**:
   - Renamed `Work moved to accepted status` -> `Work has been accepted`.
   - Renamed `Reactive work has been rejected by the users` -> `Work has been rejected`.
2. **Preventive Maintenance Module (`notificationCatalog.ts`)**:
   - Renamed `Preventive Maintenance moved to accepted status` -> `Preventive Maintenance has been accepted`.
   - Renamed `PM work has been rejected by the users` -> `Preventive Maintenance has been rejected`.
3. **Notification Inbox Alignment (`useNotificationInbox.ts`)**:
   - Updated seed notification event types and titles to match the catalog action names.

---

## Commit: aa27131
**Date:** 2026-09-10 16:30:31 +0530
**Message:** feat(CoverageReport): use dedicated state-level station view for Approver tab without switcher

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Removed the switcher from the Approver and Assignee tab and locked it to the station-level view:
1. **Removed Segmented Switcher**:
   - Removed the `.pm-level-subbar` Segmented control from the Approver and Assignee tab so only the cascader hierarchy is displayed.
   - Set the tab header chip to `1/6` to reflect the 1 uncovered gap out of 6 states.
2. **Locked to Station Hierarchy (Till States, No Chargers)**:
   - Configured `activeCascaderData` for `selectedView === 'approver-assignee'` to directly and exclusively use `APPROVER_STATION_CASCADER_DATA`.
   - The hierarchy stops at State (Country → Region → State, 3 columns) without charger types or OEMs.

---

## Commit: 351a076
**Date:** 2026-09-10 16:28:28 +0530
**Message:** feat(CoverageReport): add Charger/Station switcher to Approver tab with state-level hierarchy for stations

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Configured the Approver and Assignee tab to mirror Preventive Maintenance with Charger and Station view modes:
1. **Charger & Station Segmented Switcher**:
   - Added the `.pm-level-subbar` Segmented control (`Charger` | `Station`) directly beneath the tabs in the Approver and Assignee tab.
   - Dynamic tab chip counts: `1/16` for Charger level and `1/6` for Station level.
2. **Station Level Hierarchy (Till States, No Chargers)**:
   - Created `APPROVER_STATION_CASCADER_DATA` where hierarchy stops at State (Country → Region → State, 3 columns).
   - Removed chargers, OEMs, and individual charger models from the Station level. Each state acts as a leaf node displaying its active policy coverage, assigned approvers, and coverage tag.
3. **Charger Level Hierarchy**:
   - Created `APPROVER_CHARGER_CASCADER_DATA` providing full 5-column breakdown (Country → Region → State → Charger Type → OEM) with assigned workflow approvers and the single unassigned Delta OEM routing gap in East Territory (West Bengal).

---

## Commit: 159a527
**Date:** 2026-09-10 16:18:11 +0530
**Message:** fix(CoverageReport): resolve View all button overlap with modal close button

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css

**Summary:**
Resolved layout overlap between the "View all" button and modal close button:
1. **Dedicated Header Clearance**:
   - Added `padding: 0 48px 0 0 !important` to `.policy-preview-modal .ant-modal-header` to reserve ample right-side clearance for the modal close button.
   - Maintained `padding-right: 16px` on `.policy-preview-modal-header` to ensure a comfortable ~36px visual buffer between the action button and the close icon (`X`).
2. **Explicit Close Button Positioning**:
   - Added `.policy-preview-modal .ant-modal-close` rule with `top: 20px !important` and `right: 20px !important`.

---

## Commit: b176444
**Date:** 2026-09-10 16:15:59 +0530
**Message:** style(CoverageReport): align cascader table header styling with standard table header

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css

**Summary:**
Aligned cascader column header styling with the application's standard table header design:
1. **Matching Table Header Background & Borders**:
   - Set `.cascader-level-header` background to `#fafafa` with a `1px solid #f0f0f0` bottom border, matching the standard Ant Design and Policy tab table headers (`.ant-table-thead > tr > th`).
   - Updated `.cascader-column` divider borders and outer wrapper border to `#f0f0f0`.
2. **Typography Consistency**:
   - Updated `.cascader-level-header` and `.cascader-level-title-text` font color to `#000` for consistent contrast with the primary table headers.

---

## Commit: f8844a2
**Date:** 2026-09-10 16:13:20 +0530
**Message:** style(CoverageReport): revert header chip colors to previous state

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css

**Summary:**
Reverted header chip colors back to their original appearance:
1. **Preserved Header Colors**:
   - Reverted `.cascader-column-chip` background and text colors to `#f3f4f6` and `#4b5563`.
   - Reverted `.policy-tab-chip` and active tab chip `.ant-tabs-tab.ant-tabs-tab-active .policy-tab-chip` back to `#f3f4f6` / `#4b5563` and `#e5e7eb` / `#1f2937`.
2. **Maintained Row Selection Lightening**:
   - Left the lightened cascader row selection background (`#f8fafd`) and softer border (`#cbd5e1`) intact.

---

## Commit: 976c69f
**Date:** 2026-09-10 16:12:08 +0530
**Message:** style(CoverageReport): further lighten selection grey and border accents

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css

**Summary:**
Further lightened the selection grey and border accents in the Policy Coverage Report modal:
1. **Ultra-Delicate Selection Background**:
   - Softened `.cascader-item-row.selected` and `.cascader-item-row.has-gap.selected` background to `#f8fafd`.
   - Lightened selection left border accent from `#94a3b8` to `#cbd5e1` (`3px solid #cbd5e1`).
2. **Softened Component Accents & Chips**:
   - Lightened `.cascader-item-row.selected .cascader-chevron` color from `#64748b` to `#94a3b8`.
   - Softened `.policy-tab-chip` and `.cascader-column-chip` backgrounds and borders to `#f9fafb` and `#e5e7eb`.

---

## Commit: 424abd5
**Date:** 2026-09-10 16:06:26 +0530
**Message:** style(CoverageReport): lighten selection grey to slate-50

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css

**Summary:**
Lightened the cascader row selection grey to an ultra-soft tone:
1. **Ultra-Light Slate-50 Selection**:
   - Changed `.cascader-item-row.selected` and `.cascader-item-row.has-gap.selected` background color from `#f1f5f9` (slate-100) to `#f8fafc` (slate-50).
2. **Refined Hover Transition**:
   - Updated unselected row hover background to `#fafbfc` for a whisper-soft feedback state.
   - Added hover state for selected rows with `#f1f5f9` background.

---

## Commit: fb334e4
**Date:** 2026-09-10 16:04:25 +0530
**Message:** feat(PolicyTab): add View button to coverage gap warning banner

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Added a "View" button immediately to the left of the "Cancel" button in the coverage gap warning banner:
1. **Action Buttons Container**:
   - Wrapped the action buttons in a flex container (`display: flex`, `gap: 8px`) on both Preventive Maintenance and Approver & Assignee warning banners.
2. **View Action**:
   - Added a compact secondary button styled with amber/orange branding (`#d46b08` border and text) on white background.
   - Configured `onClick` handler to set `previewFilterGaps(true)` and `isPreviewModalOpen(true)`, seamlessly opening the Coverage Report modal focused on coverage gaps.

---

## Commit: 6afa8e2
**Date:** 2026-09-10 16:01:33 +0530
**Message:** style(CoverageReport): update row selection to lighter bluish-grey

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css

**Summary:**
Adjusted cascader row selection styling to a lighter, soft bluish-grey tone:
1. **Lighter Bluish-Grey Background**:
   - Replaced flat `#f1f3f5` with soft cool slate `#f1f5f9` for `.cascader-item-row.selected` and `.cascader-item-row.has-gap.selected`.
   - Updated row hover background to ultra-light slate `#f8fafc`.
2. **Refined Border & Accents**:
   - Updated selection left border from `#9ca3af` to a soft bluish-grey accent `#94a3b8` (`3px solid #94a3b8`).
   - Saturated selected text with deep slate `#0f172a` and chevron icon with `#64748b` for improved legibility.

---

## Commit: 294588b
**Date:** 2026-09-10 16:00:04 +0530
**Message:** feat(CoverageReport): add View all button in heading and show out of counts in column headers

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Added a "View all" toggle button in the modal header and displayed "out of" ratio counts in each cascader column header:
1. **"View all" Button in Modal Header**:
   - Added a button on the right end of the "Policy Coverage Report" modal title to seamlessly toggle between "View all" (showing all countries, regions, states, chargers, and routes) and "View gaps only" (focused exclusively on uncovered gaps).
   - Styled `.policy-view-mode-btn` with clean outline, hover transitions, and comfortable padding before the close icon.
2. **"Out Of" Counts in Column Headers**:
   - Added `.cascader-column-chip` to every column header displaying `{gapCount}/{totalCount}` (e.g. `1/3` for Countries, `1/4` for Regions, `1/3` for States, etc.).
   - Added `itemHasGap` helper to accurately evaluate gaps and totals across any hierarchy node and its descendants.
3. **Full Hierarchy Browsing**:
   - In "View all" mode, all covered and uncovered assets are visible.
   - Leaf items display a clean green `Covered` tag if covered, or `Gap` tag if uncovered.

---

## Commit: 46f4d13
**Date:** 2026-09-10 15:55:58 +0530
**Message:** style(CoverageReport): remove targeted gap blink and highlight from last column

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Removed targeted gap blinking and special highlight from the cascader rows:
1. **Removed Targeted Gap State and Styling**:
   - Removed `targetedGapId` and `setTargetedGapId` from `PolicyPreviewModal.tsx`.
   - Removed `targeted-gap` CSS class and rule entirely.
   - The selected gap item in the last column now uses standard row selection without extra highlight borders or animations.
2. **Simplified Leaf Gap Pill**:
   - Made the leaf `Gap` pill a clean, static tag without blinking, transform scaling, or glow effects.
   - Cleaned up `.cascader-count-pill.gap.clickable-gap:hover` to avoid jarring jumps or box shadows.

---

## Commit: 427a49b
**Date:** 2026-09-10 15:53:20 +0530
**Message:** feat(CoverageReport): remove charger type and OEM filters from modal

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Removed combination filters from the Policy Coverage Report modal:
1. **Removed Filters and Inputs**:
   - Removed `Filter Charger Type`, `Filter Charger OEM`, and the `Reset` button from the modal.
   - Removed unused filter options constants (`CHARGER_TYPE_OPTIONS`, `CHARGER_OEM_OPTIONS`), helper matching function (`matchesCombinationFilter`), and state variables (`selectedChargerTypes`, `selectedOems`).
   - Removed unused imports (`Select`, `Button`) from `antd`.
2. **Simplified Layout and Subbar**:
   - The `.pm-level-subbar` now neatly left-aligns the `Segmented` control (`Charger | Station`) without trailing filter controls.
   - Removed `.pm-charger-filters-row` rules from `PolicyPreviewModal.css`.
3. **Streamlined Gap Navigation & Counts**:
   - Cascader columns and navigation directly evaluate `allGaps` across the active cascader dataset.
   - Simplified empty state to inform user when all assets and routes are covered without filter reset actions.

---

## Commit: 4ac23e9
**Date:** 2026-09-10 15:50:15 +0530
**Message:** feat(CoverageReport): remove metric cards, add tab count chips, and use light-grey selection

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Removed summary metric cards, moved gap count numbers to tab chips, and replaced red selection with clean light-grey:
1. **Removed Metric Cards**:
   - Completely removed `.policy-preview-metrics-row` and stat cards from both Preventive Maintenance and Approver & Assignee views.
   - Relocated combination filters (`Filter Charger Type`, `Filter Charger OEM`, and `Reset`) directly into the `.pm-level-subbar` inline beside the `Charger | Station` segmented control.
2. **Tab Header Chips**:
   - Added `.policy-tab-chip` indicators beside tab headers displaying dynamic gap-to-total counts (e.g. `3/52` on Charger PM, `1/14` on Station PM, and `1/16` on Approver & Assignee).
   - Styled tab chips with light-grey background (`#f3f4f6`), dark-grey border (`#e5e7eb`), and smooth hover/active transitions without red colors.
3. **Light-Grey Selection**:
   - Changed `.cascader-item-row.selected` and `.cascader-item-row.has-gap.selected` to clean light-grey background (`#f1f3f5`) and muted grey left border (`3px solid #9ca3af`) instead of application red.
   - Updated selected row text color to dark charcoal (`#111827`) and chevron to `#6b7280`.
   - Updated targeted gap highlight to light-grey and removed red pulse animation.

---

## Commit: e3b3ad0
**Date:** 2026-09-10 15:36:23 +0530
**Message:** style(CoverageReport): fit cascader columns to 100% width and remove extra empty gap

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Eliminated the extra blank gap on the right side of the cascader by dynamically fitting columns to 100% width:
1. **Edge-to-Edge Column Fit**:
   - Replaced fixed column pixel widths with proportional flex sizing (`flex: 1 1 0; min-width: 180px` for standard columns, and `flex: 1.25 1 0; min-width: 220px` for the leaf column).
   - Removed the right border on the last column (`border-right: none`) so it smoothly touches the right edge of the wrapper.
   - The cascader columns now automatically stretch to fill exactly 100% of the container width without any trailing dead space.
2. **Compact Modal Width**:
   - Normalized modal width cleanly to `1320px` with `max-width: 96vw`.

---

## Commit: b9f8003
**Date:** 2026-09-10 15:33:34 +0530
**Message:** style(CoverageReport): remove gap text and count from cascader column headers

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Cleaned up the cascader column headers in the Policy Coverage Report modal:
1. **Removed Gap Count and Label**:
   - Removed `.cascader-level-stats` (`{col.items.length} Gap / Gaps`) from the cascader level header.
   - Column headers now cleanly and concisely display only the level title (e.g. `Countries`, `Regions`, `States`, `Charger Type`, `OEM / Make`, `Stations`, `Approver Routing`).

---

## Commit: bc23b74
**Date:** 2026-09-10 15:32:09 +0530
**Message:** feat(CoverageReport): dynamically increase modal size when last cascader column width is larger

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Added dynamic modal sizing and increased width support when the last cascader column width is larger:
1. **Dynamic Modal Expansion**:
   - Implemented `isLastColumnLarger` and `modalWidth` calculation in `PolicyPreviewModal.tsx`.
   - When the last column contains longer content (e.g. station names or approver routing details) or when all 5 hierarchy columns are open, the modal width dynamically increases from `1320px` to `1440px` (constrained gracefully to `96vw` on smaller viewports).
   - Applied smooth CSS width transition (`0.25s cubic-bezier`).
2. **Wider Last Column Layout**:
   - Styled `.cascader-column.is-last-column` and `.wider-column` with expanded widths (up to 350px-360px).
   - Expanded `.cascader-approver-text` and item names so long route names and multi-approver labels render legibly without excessive truncation or horizontal overflow.

---

## Commit: 3c236b4
**Date:** 2026-09-10 15:29:20 +0530
**Message:** fix(CoverageReport): retain coverage report warning color when in-page warning banner is dismissed

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Decoupled the in-page warning banner dismissal from the header Coverage Report button's warning status:
1. **Persistent Warning Status for Coverage Report**:
   - Replaced `currentSubTabHasWarning` (which previously became false when `hidePmWarning` or `hideApproverWarning` was set by clicking the close `X` button on the in-page warning banner) with `hasCoverageGaps = hasPmGaps || hasApproverGaps`.
2. **Maintained Warning Button Indicator**:
   - The "Coverage Report" button in the Master Data header now accurately stays in its amber warning state (`has-warning` class, warning triangle icon, and amber border/color) as long as coverage gaps exist in policies, even after the user dismisses the in-page warning banner in Master Data.

---

## Commit: ae45ee1
**Date:** 2026-09-10 15:26:56 +0530
**Message:** feat(CoverageReport): display AC, DC, and HPC in charger type filter and align filters straight to metric cards

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Streamlined Charger Type options and aligned the combination filters straight with the metric cards row:
1. **Simplified Charger Type Options**:
   - Updated `CHARGER_TYPE_OPTIONS` labels and values from `AC Charger`, `DC Fast Charger`, `HPC Charger` to concise `AC`, `DC`, and `HPC`.
2. **Aligned Straight to Metric Cards**:
   - Moved `.pm-charger-filters-row` from `.pm-level-subbar` directly into `.policy-preview-metrics-row`.
   - Placed the single metric card on the left and the filters directly on the right in the same horizontal row with `justify-content: space-between; align-items: center;`.

---

## Commit: bbaa963
**Date:** 2026-09-10 15:25:04 +0530
**Message:** style(CoverageReport): make cascader height compact and auto-increasing based on content

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css

**Summary:**
Optimized the cascader height to be compact when containing few items and to dynamically increase according to content:
1. **Compact Initial Height**:
   - Reduced `.cascader-report-columns` `min-height` from 380px to 76px, removing excess empty space when only 1-2 gap items exist per column.
   - Reduced `.cascader-empty-state-full` `min-height` from 380px to 160px for a clean, proportional empty state.
   - Reduced `.cascader-empty-column` `height: 200px` to `min-height: 70px; height: 100%`.
   - Reduced placeholder padding and font size for clean alignment.
2. **Dynamic Height Expansion**:
   - Cascader columns now naturally expand up to `max-height: 480px` as more items/levels are populated, enabling smooth internal scrolling only when content exceeds the max bounds.

---

## Commit: 519fec9
**Date:** 2026-09-10 15:23:08 +0530
**Message:** feat(CoverageReport): add combination multi-select filter for charger type and OEM

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Added combination multi-select filters for Charger Type and OEM to the Policy Coverage Report modal:
1. **Combination Multi-Select Dropdowns**:
   - Added two searchable multi-select dropdowns in the `.pm-level-subbar` row beside the Charger/Station segmented control:
     - **Charger Type**: Multi-select options for `AC Charger`, `DC Fast Charger`, and `HPC Charger`.
     - **Charger OEM**: Multi-select options for `ABB`, `Alpitronic`, `Delta`, `Exicom`, `Kempower`, `Schneider Electric`, and `TellusPower`.
   - Included a `Reset` button to quickly clear all active filter selections.
2. **Combination Filter Matching & Dynamic Drilldown**:
   - Implemented `matchesCombinationFilter(chargerTypeName, oemName, selectedTypes, selectedOems)` logic supporting any combination of types and OEMs.
   - Cascader columns dynamically filter to show only nodes leading to matching gaps.
   - Automatically auto-navigates and highlights the first matching gap upon filter selection.
   - Displays a clean empty state with a reset button if no gaps match the chosen combination.
3. **Dynamic Metric Card Counts**:
   - Metric card dynamically recalculates matching uncovered and total charger counts (e.g. `3/52` by default, `1/16` for AC, `2/36` for DC, `1/5` for Delta, `2/2` for Kempower, `0/0` for HPC).
   - Metric card clicking cycles specifically through the filtered gaps.

---

## Commit: d380398
**Date:** 2026-09-10 15:17:30 +0530
**Message:** feat(CoverageReport): display only gap items in cascader and remove covered chips

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Configured the Policy Coverage Report cascader to strictly show only gap rows and removed all covered chips:
1. **Show Only Gaps Hierarchy**:
   - `filterNodes` now strictly displays only nodes with gaps across all columns, filtering out covered countries (e.g. United States, Germany, Norway), regions, states, and charger models.
   - Automatically drills down directly to the first uncovered gap on modal open and tab/level switch.
2. **Removed Covered Chips**:
   - Removed `.cascader-covered-tag` ("Covered") so that only gap chips are displayed.
   - Cascader column headers now display the exact gap count (`{col.items.length} Gaps`).
3. **Metric Card Jump Cycling**:
   - Clicking the single metric card cycles through and focuses each detected gap.

---

## Commit: 94d69d6
**Date:** 2026-09-10 15:10:37 +0530
**Message:** feat(CoverageReport): remove gap navigator bar

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Removed the Gap Navigator Bar from the Policy Coverage Report modal:
1. **Removed Gap Navigator Bar**:
   - Deleted the `renderGapNavigatorBar()` function and removed its rendering from both Preventive Maintenance and Approver tabs.
   - Cleaned up `.cascader-gap-navigator-bar`, `.gap-nav-title`, and `.gap-jump-pill` CSS styles.
2. **Maintained Core Gap Navigation**:
   - Kept the single metric card gap filter toggle (`handleToggleGapFilter`) and cascader column item click-to-gap drilldown and target animation intact.

---

## Commit: fdcb83b
**Date:** 2026-09-10 15:08:27 +0530
**Message:** feat(CoverageReport): combine total and uncovered into single metric card like 3/52 and remove covered card

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Consolidated the summary metrics row in the Policy Coverage Report modal into a single focused card combining uncovered count and total count:
1. **Single Metric Card Layout**:
   - Removed the separate "Total" and "Covered" cards across all views.
   - Replaced them with a single interactive warning/gap metric card displaying `[Uncovered]/[Total]`:
     - *Charger view*: `Not Covered Chargers: 3/52`
     - *Station view*: `Not Covered Stations: 1/14`
     - *Approver view*: `Unassigned Routes: 1/16`
2. **Styling & Alignment**:
   - Constrained single stat card to `max-width: 280px` to maintain balanced proportions without stretching across the wide modal.
   - Enhanced count font size to 15px with bold amber styling.

---

## Commit: cb21378
**Date:** 2026-09-10 15:05:20 +0530
**Message:** feat(CoverageReport): remove policy pills in cascader and add interactive gap navigation

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Refactored the Policy Coverage Report cascader to remove applied policy names and focus purely on gap discovery and interactive drilldown:
1. **Removed Policy Displays from Cascader**:
   - Removed applied policy name pills (`.policy-applied-pill`, `.policy-uncovered-pill`) and policy hover cards/popovers from cascader items.
   - Removed the policy filter popover (`FilterFilled`) and search inputs from the cascader column headers.
   - Replaced policy badges with clean coverage indicators: `.cascader-covered-tag` ("Covered") for covered items, and `.cascader-count-pill.gap` for uncovered items / gap containers.
2. **Interactive Gap Navigation ("Click to jump where gap is")**:
   - Added recursive `findAllGaps` utility that compiles all uncovered leaf nodes with their full breadcrumb paths.
   - Added interactive `Gap Navigator Bar` below the top summary cards with direct jump pills (`Gap 1: Delta (AC Charger · Tamil Nadu)`, `Gap 2: Kempower...`) and a toggle button to switch between viewing all items or gaps only.
   - Clicking on any gap badge (`X Gap` or `Gap`) anywhere in any cascader column automatically expands all 5 levels down to that exact gap node.
   - Clicking the "Not Covered" gap metric cards immediately activates the gap filter and navigates to the first gap.
   - Applied a pulsing highlight border (`.cascader-item-row.targeted-gap`) to clearly highlight the targeted gap row.

---

## Commit: 8b00e30
**Date:** 2026-09-10 14:55:14 +0530
**Message:** feat(CoverageReport): remove top uncovered assets warning banner

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Removed the top uncovered assets warning banner from the Policy Coverage Report modal:
1. **Removed Top Banner**:
   - Deleted the `.policy-coverage-top-warning` banner containing "Action Required: Uncovered Assets Detected — 1 Station (Tech City Hub - Hosur Road) and 3 Chargers (Kempower DC Supercharge, Delta AC Wallbox, Kolkata Central DC) have no active policy applied." and the "Take Action" button.
2. **Cleaned Up Unused Handlers & Icons**:
   - Removed unused `handleTakeActionClick` handler and `FormOutlined` icon import from `@ant-design/icons`.

---

## Commit: cee83e3
**Date:** 2026-09-10 14:18:36 +0530
**Message:** style(CoverageReport): match button height and border-radius with create policy button

**Files Modified:**
- src/pages/MasterData/MasterDataPage.css

**Summary:**
Matched the height and styling of the "Coverage Report" button with the "Create Policy" primary button in the Master Data page header:
1. **Height & Border Radius Alignment**:
   - Updated `.coverage-report-btn` to use `height: 40px !important;` (changed from `32px`) and `border-radius: 8px !important;` (changed from `6px`), perfectly matching the standard 40px height and 8px border-radius of the "Create Policy" button.
   - Updated base header button styles in `.master-data-page .page-header>div:last-child>div:last-child button` to ensure uniform 40px height and 8px border-radius across desktop.
2. **Responsive Breakpoint Parity**:
   - Added responsive height rules to `.coverage-report-btn` matching the header buttons at all breakpoints: 40px at `<=1400px`, 38px at `<=1200px`, 36px at `<=1024px`, 34px at `<=900px`, and 32px at `<=820px`.

---

## Commit: f3a4b85
**Date:** 2026-09-10 13:58:28 +0530
**Message:** feat(Policy): remove redundant info icon when node or row has only one policy

**Files Modified:**
- src/components/PMPolicyManagementModal/PMPolicyManagementModal.tsx
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/pages/MasterData/PolicyTab.tsx
- src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx

**Summary:**
Removed redundant `(i)` info icons and hovering tooltips when a tree node, asset, or table row has only a single policy:
1. **PolicyPreviewModal Cascader Nodes**:
   - Leaf items (`isLeaf`): Display directly as `<span className="policy-applied-pill">{item.policyName}</span>` without tooltip and info icon.
   - Non-leaf items (`!isLeaf`):
     - When `policies.length === 1`: Display directly as `<span className="policy-applied-pill">{policies[0]}</span>` without info icon.
     - When `policies.length > 1`: Display `<span className="policy-applied-pill">{policies.length} Policies</span>` accompanied by the `renderInstallationInfoIcon()` info icon and tooltip to view all applied policy names.
2. **Policy Tables & Modals**:
   - `PolicyTab.tsx`: Removed redundant info icon and tooltip from `pmPolicyColumns`, `maintenancePolicyColumns`, and `CoveragePreviewPanel` since each row already displays its unique policy name.
   - `PreventiveMaintenance.tsx`: Removed redundant info icon and hover tooltip from policy column.
   - `PMPolicyManagementModal.tsx`: Removed redundant info icon and hover tooltip from policy column.

---

## Commit: 9269386
**Date:** 2026-09-10 13:54:09 +0530
**Message:** docs: record commit 7b39eab in COMMIT_CHANGES.md

**Files Modified:**
- COMMIT_CHANGES.md

**Summary:**
Logged commit `7b39eab` in `COMMIT_CHANGES.md`.

---

## Commit: 7b39eab
**Date:** 2026-09-10 13:53:52 +0530
**Message:** feat(CoverageReport): remove search icon from all cascader column headers

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Removed the `<SearchOutlined />` icon button and search popover from all cascader column headers:
1. **Clean Header Actions**:
   - Removed the search popover trigger from all cascader column headers (Regions, States, Charger Type, OEM / Make, Details) in addition to Countries.
   - Column headers now display cleanly with only the policy filter icon (`<FilterFilled />`).
2. **Built-in Policy Search Retained**:
   - The policy filter dropdown still retains its internal search functionality via `<Select showSearch ... />`, allowing users to quickly search and select policies without cluttering the column header row.

---

## Commit: f95df3c
**Date:** 2026-09-10 13:51:40 +0530
**Message:** docs: record commit 61944eb in COMMIT_CHANGES.md

**Files Modified:**
- COMMIT_CHANGES.md

**Summary:**
Logged commit `61944eb` in `COMMIT_CHANGES.md`.

---

## Commit: 61944eb
**Date:** 2026-09-10 13:51:22 +0530
**Message:** style: match margins and gaps across metric cards and tables

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/pages/MasterData/PolicyTab.css

**Summary:**
Standardized and matched the spacing and gaps across metric cards and tables:
1. **Coverage Report Modal Spacing Alignment**:
   - Updated `.policy-preview-metrics-row` with matched `margin-top: 14px`, `margin-bottom: 14px`, and `gap: 14px`.
   - Removed `.cascader-report-wrapper` extra top margin (`margin-top: 0`) so the distance between the metric cards and the cascader table is consistently 14px.
   - Removed ad-hoc inline `style={{ marginTop: 6 }}` on the Approver view metric cards row so all views share identical vertical rhythm.
   - Adjusted `.pm-level-subbar` margins to ensure a balanced 14px gap between the segmented switcher and the metric cards.
2. **Master Data Policy Tab Alignment**:
   - Added `margin-top: 14px` to `.policy-nested-table` so that when the warning banner is dismissed or on subtabs without warnings, the table maintains a matched 14px gap below the subtab navigation bar.

---

## Commit: 4f24153
**Date:** 2026-09-10 13:47:21 +0530
**Message:** docs: record commit 17a64c5 in COMMIT_CHANGES.md

**Files Modified:**
- COMMIT_CHANGES.md

**Summary:**
Logged commit `17a64c5` in `COMMIT_CHANGES.md`.

---

## Commit: 17a64c5
**Date:** 2026-09-10 13:47:00 +0530
**Message:** style(PolicyTab): add vertical margin gap above coverage gap warning card

**Files Modified:**
- src/pages/MasterData/PolicyTab.css

**Summary:**
Added vertical top margin spacing to `.policy-table-gap-warning`:
1. **Added `margin-top: 14px`**:
   - Resolved the issue where the coverage gap warning alert banner was directly touching the subtabs border line (Preventive Maintenance / Approver and Assignee).
2. **Balanced Symmetrical Spacing**:
   - Set `margin-top: 14px` and `margin-bottom: 14px` to provide clean, proportional separation between the subtabs navigation bar and the warning banner, as well as between the warning banner and the policy table below.

---

## Commit: b106138
**Date:** 2026-09-10 13:44:45 +0530
**Message:** docs: record commit a3e23b6 in COMMIT_CHANGES.md

**Files Modified:**
- COMMIT_CHANGES.md

**Summary:**
Logged commit `a3e23b6` in `COMMIT_CHANGES.md`.

---

## Commit: a3e23b6
**Date:** 2026-09-10 13:44:21 +0530
**Message:** feat(MasterData): replace eye icon with report icon and show amber warning button when gaps exist

**Files Modified:**
- src/pages/MasterData/MasterDataPage.css
- src/pages/MasterData/MasterDataPage.tsx
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Updated the "Coverage Report" button in the Master Data top action bar:
1. **Removed Eye Icon & Added Report Icon**:
   - Replaced `<FontAwesomeIcon icon={faEye} />` with report icon `<FontAwesomeIcon icon={faFileLines} />` for the normal state.
2. **Amber Warning State & Warning Icon**:
   - When coverage gaps exist or warning is active (`policyHasWarning = true`), the button switches to an alert amber style:
     - Icon: `<FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#d46b08' }} />`
     - Background: `#fffbe6` (light amber)
     - Border: `1px solid #ffe58f` (amber border, `#fa8c16` on hover)
     - Text color: `#d46b08` (amber text, `#ad4e00` on hover)
     - Font weight: `600`
     - Tooltip: `Coverage gaps detected — click to view Coverage Report`
3. **Normal State ("if not make it normal")**:
   - When no warnings are active (`policyHasWarning = false`):
     - Icon: `<FontAwesomeIcon icon={faFileLines} />`
     - Clean standard secondary button styling with white background, subtle border `#d9d9d9`, and neutral text `#262626`.
     - Tooltip: `Click to view Policy Coverage Report`
4. **Dynamic Warning Synchronization**:
   - Added `onWarningStatusChange` prop to `PolicyTab` and `hasWarning` property to `PolicyTabHandle`.
   - `PolicyTab` dynamically tracks PM and Approver coverage gaps as well as the active table warning banner state.
   - Clicking "Cancel" to dismiss the warning banner on the active table updates `policyHasWarning` to false and turns the button into the normal report button.
   - Refreshing the page restores both the warning banner and the amber warning button.

---

## Commit: 8ca5276
**Date:** 2026-09-10 13:36:00 +0530
**Message:** feat(PolicyTab): replace view coverage report with cancel button to dismiss warning banner

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Updated the coverage gap warning alert banners above the master data policy tables:
1. **Removed "View Coverage Report" Button**:
   - Eliminated the orange "View Coverage Report" action button from the warning banners in both the "Preventive Maintenance" and "Approver and Assignee" table views.
2. **Added Cancel Dismiss Button**:
   - Added a compact "Cancel" button with an `xmark` icon (`faXmark`) to the right side of the warning banners.
   - Handled via component React state (`hidePmWarning` and `hideApproverWarning`).
   - Clicking "Cancel" immediately dismisses and hides the warning banner for the session.
3. **Restoration on Refresh**:
   - State is stored strictly in component memory without `localStorage` persistence, ensuring that upon page refresh the warning banners are automatically restored and visible again.

---

## Commit: fe15871
**Date:** 2026-09-10 13:32:13 +0530
**Message:** feat(CoverageReport): use amber warning theme for metric cards and remove active filter badge

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Updated the warning metric cards in the Policy Coverage Report modal:
1. **Removed "Active Filter" Badge**:
   - Removed `<span className="gap-filter-badge">Active Filter</span>` across all views (Charger PM, Station PM, and Approver & Assignee), eliminating unnecessary visual noise when the warning card is clicked to filter gaps.
2. **Amber Warning Theme (`.gap-stat`)**:
   - Switched the warning metric card colors from red (`#cf1322`) to the standard warning amber palette:
     - Background: `#fffbe6` (warm amber tint), border: `#ffe58f`
     - Hover: background `#fff7d6`, border `#fa8c16`
     - Active selected state: background `#fff1b8`, border `#d46b08`
     - Title: `#ad4e00` with amber warning triangle icon (`#d46b08`)
     - Count: `#d46b08` (rich amber)
   - Consistent with the amber warning alert banner (`.policy-coverage-top-warning`) and app-wide warning standards.

---

## Commit: 58fd8e0
**Date:** 2026-09-10 13:27:09 +0530
**Message:** feat(CoverageReport): remove charger models column and make OEM terminal leaf level

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Removed the "Charger Models" column from the Policy Coverage Report cascader and established OEM / Make as the final terminal leaf level:
1. **Removed "Charger Models" Column (`PolicyPreviewModal.tsx`)**:
   - Eliminated Column 6 (`col_model` / "Charger Models"), making Column 5 (`OEM / Make`) the terminal leaf tier for the Preventive Maintenance Charger view.
   - Set `isLeaf: true` for OEM items so they directly display applied policy pills (`renderPolicyHoverCard`), info icons (`renderInstallationInfoIcon`), or "No Policy Applied" badges with gap counters, without redundant drilldown arrows.
   - Removed the empty placeholder prompt `"Select an OEM to view charger models"`.
2. **Simplified Charger Cascader Data**:
   - Removed model children arrays and `model` string properties from all 20 OEM nodes across all countries and regions in `PM_CHARGER_CASCADER_DATA`.
   - Each OEM node directly hosts its coverage status, applied policy name, and charger count.
   - Updated row subtext to show clean charger counts (`1 charger`, `15 chargers`) instead of specific model numbers.
3. **Updated Coverage Gap Banner (`PolicyTab.tsx`)**:
   - Updated the gap warning alert to reference `2 Charger OEMs (Kempower, Delta)` instead of charger models.

---

## Commit: d3ad94f
**Date:** 2026-09-10 13:22:41 +0530
**Message:** feat(Policy): show only policy name in info hover popover

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx
- src/components/PMPolicyManagementModal/PMPolicyManagementModal.tsx
- src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx

**Summary:**
Updated the policy info hover popovers (`renderInstallationInfoIcon()`) across the application tables and modals to display solely the policy name, removing all extraneous configuration details:
1. **Simplified Info Popover (`renderPolicyHoverCard`)**:
   - Replaced `renderWorkHoverCard` on policy name columns with `renderPolicyHoverCard`, which presents only the policy name in a clean, compact popover card with semi-bold typography and consistent styling.
   - Removed work name, checklist template title, frequency, and total works counts from the info popover.
2. **Coverage Preview & Policy Tables (`PolicyTab.tsx`)**:
   - Updated `existingPoliciesData` (CoveragePreviewPanel Policy Name column) to display only the policy name in its info popover.
   - Updated `pmPolicyColumns` (PM Policies Table Policy Name column) to display only the policy name in its info popover.
   - Updated `maintenancePolicyColumns` (Maintenance Policies Table Policy Name column) to display only the policy name in its info popover.
3. **PM Policy Management Modal (`PMPolicyManagementModal.tsx`)**:
   - Updated the Policy Name column info popover to display only the policy name.
4. **Preventive Maintenance Page (`PreventiveMaintenance.tsx`)**:
   - Updated the Policy Name column info popover to display only the policy name.

---

## Commit: e0db0a1
**Date:** 2026-09-10 13:17:30 +0530
**Message:** feat(CoverageReport): make policy filter dropdown searchable and remove country search icon

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Enhanced the policy filter popovers in the Coverage Report cascader headers:
1. **Searchable Policy Filter Dropdown**:
   - Enabled `showSearch`, `optionFilterProp="label"`, and custom `filterOption` on the `<Select>` dropdown inside `renderFilterPopover`.
   - Users can now type to quickly search and filter policy names directly within the dropdown.
   - Added `allowClear` and updated placeholder to `"Search or filter by policy..."`.
2. **Removed "Search Countries" Icon**:
   - Removed the `<SearchOutlined />` button from the Countries column header, keeping only the `<FilterFilled />` icon to eliminate clutter.

---

## Commit: e4d24b3
**Date:** 2026-09-10 13:15:16 +0530
**Message:** feat(CoverageReport): replace filter gaps button with take action to open prefilled policy editor

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Replaced the "Filter Gaps Only" toggle button in the Policy Coverage Report header with a prominent "Take Action" primary button that opens the policy editor with pre-filled fields to resolve coverage gaps:
1. **Take Action Header Button (`PolicyPreviewModal.tsx`)**:
   - Replaced `{filterGapsOnly ? ... : 'Filter Gaps Only ⚠️'}` with `<Button type="primary" icon={<FormOutlined />}>Take Action</Button>`.
   - On click, passes the current gap context (active subtab, level, selected country, region, state, charger type, and OEM) via `onTakeAction` and closes the coverage modal.
2. **Pre-filled Policy Editor (`PolicyTab.tsx`)**:
   - **Charger Coverage Gaps**: Opens the PM Policy Editor with `workType: 'Charger'`, pre-filled policy name, hierarchy (`Tamil Nadu`), narrow conditions (`chargerType: AC/DC`, `oem: Delta/Kempower`), and linked monthly asset care plan templates.
   - **Station Coverage Gaps**: Opens the PM Policy Editor with `workType: 'Station'`, hierarchy (`Tamil Nadu`), and station inspection care plan.
   - **Approver Routing Gaps**: Opens the Approver & Assignee Policy Editor with territory hierarchy (`West Bengal`), pre-assigned approvers (`Emily Davis`, `David Kim`), lead assignee (`M. Rivera`), and field assignees.
3. **User Feedback**:
   - Dispatches informative notification prompts guiding the user to review the pre-filled fields and save the policy.

---

## Commit: 6984348
**Date:** 2026-09-10 13:11:07 +0530
**Message:** feat(CoverageReport): structure charger cascader by charger type then OEM

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Restructured the Preventive Maintenance Charger coverage cascader to strictly follow application policy dimensions:
1. **Charger Type Column (`col_charger_type`)**:
   - Under State, Column 4 now displays **Charger Type** (`AC Charger` / `DC Fast Charger`), showing covered counts and gap badges per current type.
2. **OEM Column (`col_oem`)**:
   - Column 5 displays **OEM / Make** (e.g. `Delta`, `ABB`, `Schneider Electric`, `Kempower`, `Exicom`, `TellusPower`), matching policy rules.
   - Displays OEM name, model subtitle (e.g. `Delta AC Wallbox (1 unit)`), and policy coverage tags.
3. **Charger Models Column (`col_model`)**:
   - Selecting an OEM expands Column 6 showing the specific charger units/models.
4. **Drilldown & Warning Metric Integration**:
   - Updated `findFirstGapPath` and selection state handlers (`selectedChargerTypeId`, `selectedOemId`) so clicking the warning metric card auto-drills all the way down to the uncovered charger (`Delta AC Wallbox`, `Kempower DC Supercharge`).
5. **Column Sizing & Header Actions**:
   - Adjusted column width to 260px and modal width to 1320px with smooth horizontal scrolling. Each column header includes search and policy filter popovers.

---

## Commit: f759d02
**Date:** 2026-09-10 13:05:03 +0530
**Message:** feat(CoverageReport): enable warning metric card click to filter table and show uncovered gaps

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Enabled interactive filtering from the warning metric cards to immediately filter the coverage table/cascader and reveal uncovered assets:
1. **Interactive Warning Metric Cards**:
   - Made the warning stat cards (`⚠️ Not Covered Chargers`, `⚠️ Not Covered Stations`, `⚠️ Unassigned Routes`) clickable with pointer cursor, subtle hover elevation, and an `.active` badge indicating "Active Filter".
   - Toggling the card filters nodes down to those containing coverage gaps or unassigned policies.
2. **Automated Progressive Drilldown**:
   - Implemented `findFirstGapPath()`: clicking the warning card not only filters the country list but automatically expands the full hierarchy chain (`selectedCountryId`, `selectedRegionId`, `selectedStateId`) to directly reveal the leaf assets lacking coverage (`No Policy Applied` / `Unassigned`).
3. **Filter Reset Behavior**:
   - Clicking the warning card again deactivates the filter and restores full country view.
   - Clicking either the "Total" or "Covered" metric cards while gap filter is active clears the filter.
   - Retained the top-right `Filter Gaps Only ⚠️` action button in the modal header for convenient switching.
4. **Seamless Gap Warning Banner Linkage**:
   - Connected "View Coverage Report" buttons in `PolicyTab.tsx` gap warning banners to pass `initialFilterGapsOnly={true}`, ensuring users are instantly presented with the filtered gap drilldown when clicking from the main policy table.

---

## Commit: 78f35d6
**Date:** 2026-09-10 12:58:37 +0530
**Message:** docs: update COMMIT_CHANGES.md for commit c5df527

**Files Modified:**
- COMMIT_CHANGES.md

**Summary:**
Documented commit c5df527 details.

---

## Commit: c5df527
**Date:** 2026-09-10 12:58:11 +0530
**Message:** feat(CoverageReport): display only policy names in info hover popover

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Simplified the policy info popover card per user instructions to show only the policy names and omit any ancillary details:
1. **Single Policy Display**:
   - When hovering over an item with a single policy applied (or its `i` info icon), a clean tooltip card displays solely the policy name in 12px semi-bold text.
2. **Multiple Policies Display**:
   - For aggregate parent nodes with multiple applied policies, a structured popup card cleanly lists the policy names under an `APPLIED POLICIES (X)` header without checklist, template, frequency, approver, or assignee details.
3. **Clean Codebase**:
   - Removed verbose static lookup dictionaries (`POLICY_WORKS_LOOKUP`, `APPROVER_DETAILS_LOOKUP`) that are no longer needed.

---

## Commit: cb1354d
**Date:** 2026-09-10 12:55:31 +0530
**Message:** docs: update COMMIT_CHANGES.md for commit 7ae8a5c

**Files Modified:**
- COMMIT_CHANGES.md

**Summary:**
Documented commit 7ae8a5c details.

---

## Commit: 7ae8a5c
**Date:** 2026-09-10 12:55:15 +0530
**Message:** feat(CoverageReport): add search and policy filter popovers in each cascader header

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Moved search and filter controls directly into the top header of each Cascader column matching the table header popover pattern:
1. **Header Action Icons (`cascader-header-btn`)**:
   - Integrated `<SearchOutlined />` and `<FilterFilled />` trigger icon buttons in the top header bar (`.cascader-level-header`) of each active column (`Countries`, `Regions`/`Stations`, `States`, `Chargers`/`Stations`/`Approver Routing`).
   - Highlighted in primary brand color `#e23151` with light tint background (`#fff1f3`) and border (`#ffccc7`) when an active search query or filter is applied to that column.
2. **Search Popover (`renderSearchPopover`)**:
   - Clicking `<SearchOutlined />` opens a compact popover with search input (auto-focus, clearable), live filtering by entity name, policy name, or approver, and `Reset` / `Search` buttons matching `PolicyTab.tsx`'s text search pattern.
3. **Policy Filter Popover (`renderFilterPopover`)**:
   - Clicking `<FilterFilled />` opens a policy filter popover with a Select dropdown listing `All Policies`, `⚠️ Uncovered / No Policy`, and all policies present at that hierarchy level, with `Reset` and `OK` buttons matching `MasterDataPage.tsx`'s header filter pattern.
4. **Clean Column Layout**:
   - Completely removed the stacked `.cascader-column-filter` bar sitting between the header and list on the Country column, keeping the cascader streamlined and compact across all levels.

---

## Commit: e80e658
**Date:** 2026-09-10 12:49:19 +0530
**Message:** refactor(CoverageReport): remove Coverage Health and Active Policies metric cards

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Removed redundant metric cards per user instructions:
1. **Removed `Active Policies` and `Coverage Health`**:
   - Removed the `Active Policies` and `Coverage Health` stat cards from the Preventive Maintenance charger view.
   - Removed `Station Chargers` and `Station Coverage` stat cards from the Preventive Maintenance station view.
   - Removed `Approver Policies` and `Routing Health` stat cards from the Approver & Assignee view.
2. **Clean 3-Card Summary**:
   - Each view now cleanly and prominently displays three key metrics: `Total Asset Count`, `Covered Assets`, and the dedicated gap card `⚠️ Not Covered / Unassigned Gaps`.

---

## Commit: 910e0f3
**Date:** 2026-09-10 12:48:00 +0530
**Message:** feat(CoverageReport): match policy hover popover card and info icon with table design

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Updated the policy hover popover in the Cascader coverage report to match the exact hover card design of the Master Data policy table:
1. **Identical Hover Popover Card Structure (`renderPolicyHoverCard`)**:
   - Styled with white tooltip wrapper (`color="#ffffff"`), rounded border radius (`6px`), and soft elevation shadow (`0 4px 16px rgba(0, 0, 0, 0.15)`).
   - Inner card with light gray background (`#f8f9fa`), border (`#e9ecef`), and section header (`Works Configuration` / `Approver & Assignee Configuration`).
   - White policy item cards detailing Work names, Templates, PM frequencies (or Approvers, Lead Assignees, Assignees).
   - Total summary count footer (`Total: X policies / works`) matching the table card.
2. **Circular Info Icon (`renderInstallationInfoIcon`)**:
   - Added the matching 14px circular gray info badge `i` next to all policy badges in the Cascader rows.
   - Hovering over either the policy pill or the info icon reveals the full configuration card.

---

## Commit: 2dff370
**Date:** 2026-09-10 12:44:53 +0530
**Message:** feat(CoverageReport): use real country names and real application policies

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Replaced all dummy/test placeholder names with real country names and the system's actual policies:
1. **Real Country Names**:
   - Eliminated test placeholders (`26Feb25-T1 India`, `Automation`, `Automation Mobile`, `Dec 8 demo`, `DEV INDIA`, `Hierarchy create Test`).
   - Populated with authentic country networks: `India`, `United States`, `United Kingdom`, `Germany`, `France`, `Norway`, `Netherlands`, `Canada`, `Australia`, `Singapore`, `United Arab Emirates`, `Austria`, `Spain`, and `Japan`.
2. **Real Application Policies**:
   - Replaced generic or placeholder policies with the exact policies defined in the codebase (`policyManagement.ts` and `PolicyTab.tsx`):
     - **Preventive Maintenance**: `Quarterly AC Station General PM`, `Monthly India Charger Fleet PM`, `Bi-Annual DC Fast Charger OEM Maintenance`, `Monthly Spare Parts & Cable Inspection`, `Updated Frequency Example PM`, `Global default PM Policy`, `DC Fast Charger General PM`, `Exicom — Tamil Nadu AMC`, `AC Charger Fleet Maintenance`.
     - **Approver & Assignee**: `Global default`, `South default`, `Tamil Nadu default`, `Exicom — Tamil Nadu AMC`, `Karnataka Fast Charger Policy`, `Bangalore Tech Park Dedicated`, `West Region Hub Policy`, `Mumbai Central High-Power Policy`, `Goa Azora Station Maintenance`.
   - Merged dynamic props (`props.maintenancePolicies` and `props.pmPolicies`) so user-created or edited policies are automatically included in the Country filter dropdown.

---

## Commit: 907dd55
**Date:** 2026-09-10 11:36:44 +0530
**Message:** feat(CoverageReport): progressive cascader drilldown, primary brand color, and country policy filter

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Implemented progressive disclosure, brand primary styling, and country row policy filtering in the Policy Coverage Report modal:
1. **Progressive Cascader Drilldown**:
   - Initial state displays only the top-level Country column (`Countries`).
   - Selecting a country progressively expands the next level (`Regions`).
   - Selecting a region progressively expands the next level (`States`).
   - Selecting a state expands the leaf assets (`Chargers`, `Stations`, or `Approver Routing`).
   - Clean prompt placeholders guide the user as subsequent levels are uncovered.
2. **Replaced Green with Application Primary Color (`#E23151`)**:
   - Policy badges (`.policy-applied-pill`) now render in the application brand primary color `#E23151` with crisp white text.
   - Selected rows highlight with `#E23151` active indicator border and soft pink tint (`#FFF5F6`).
   - Active chevrons, header stats, and summary cards use the application primary color instead of green.
3. **Country Level Policy Filter & Search at the Rows**:
   - Integrated a search input and policy select dropdown (`.cascader-column-filter`) right at the top of the Country column.
   - Allows instant filtering of country rows by specific policy (e.g. `Country_Level_EBAD_Policy`, `First Staging Policy`, `Global default PM Policy`, etc.) or `⚠️ Uncovered / No Policy`.
   - Country rows dynamically display their applied policies or aggregate count (e.g., `18 Policies` with an interactive hover tooltip detailing all active policies).

---

## Commit: 6a8a7a6
**Date:** 2026-09-10 11:33:02 +0530
**Message:** style(CoverageReport): compact cascader layout, remove view toggle and level text

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Streamlined and compacted the Policy Coverage Report modal per user specifications:
1. **Removed View Toggle**:
   - Completely eliminated the `View: [Cascader Hierarchy | Table Summary]` segmented control and redundant table views. The modal now directly renders the dedicated Cascader view.
2. **Removed "Level" Text**:
   - Removed the `Level:` label from the subbar below Preventive Maintenance tabs.
   - Simplified the toggle options from `Charger Level` / `Station Level` to `Charger` / `Station`.
   - Stripped the "Level 1 :", "Level 2 :", etc. prefixes from all Cascader column headers (`Countries`, `Regions`, `States`, `Chargers` / `Stations` / `Approver Routing`).
3. **Compact Cascader Layout with Preserved 13px Font Size**:
   - Made rows compact single-line items (`height: 32px`, `padding: 0 10px`) matching the reference image layout.
   - Preserved `13px` font size for all item names.
   - Reduced column header height to 34px.
   - Cleaned up item indicators: rendered green policy badges (`.policy-applied-pill`) for applied policies, red/warning badges (`.policy-uncovered-pill`) with `No Policy Applied` for uncovered items, and inline count pills (`.cascader-count-pill`) for parent hierarchy nodes.

---

## Commit: d44d4a8
**Date:** 2026-09-10 11:28:26 +0530
**Message:** feat(MasterData): redesign Policy Coverage Report with cascader browser, gap warnings, and uncovered metrics

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.css
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/pages/MasterData/PolicyTab.css
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Redesigned the Policy Coverage Report and policy management experience to highlight coverage gaps and present an interactive multi-level hierarchy cascader browser matching the reference image layout:
1. **Master Data Policy Tab Warning Banner (`PolicyTab.tsx`, `PolicyTab.css`)**:
   - Added a prominent amber warning alert banner above the tables in both the Preventive Maintenance and Approver & Assignee subtabs.
   - Specifically displays which stations (Tech City Hub - Hosur Road) and chargers (Kempower DC Supercharge, Delta AC Wallbox) are currently uncovered by any active policy.
   - Includes a quick action button to directly open the Policy Coverage Report modal.
2. **Policy Coverage Report Modal Warning Banner (`PolicyPreviewModal.tsx`, `PolicyPreviewModal.css`)**:
   - Added a top warning banner detailing uncovered stations and charger models with a quick filter toggle ("Filter Gaps Only ⚠️").
3. **Gap-Centric Metric Cards (`PolicyPreviewModal.tsx`, `PolicyPreviewModal.css`)**:
   - Redesigned top metric cards to focus specifically on uncovered counts in dedicated warning cards (`.gap-stat` in red/amber alert styling) along with health percentage (`.health-stat`).
4. **Sub-Tab Level Switcher Reorganization (`PolicyPreviewModal.tsx`, `PolicyPreviewModal.css`)**:
   - Removed the level switcher from the global modal tab bar extra content.
   - Relocated the `[Charger Level | Station Level]` switcher directly below the tab header in Preventive Maintenance.
   - Completely omitted the station-level switch from the Approver & Assignee subtab as requested.
5. **Interactive Cascader Miller Columns Hierarchy Browser (`PolicyPreviewModal.tsx`, `PolicyPreviewModal.css`)**:
   - Implemented a 4-column cascader layout (`Level 1 : Countries`, `Level 2 : Regions`, `Level 3 : States`, `Level 4 : Stations / Chargers / Routes`).
   - Styled applied policies with green rounded pill badges with white text matching the reference image design.
   - Prominently styled uncovered items with `No Policy Applied` warning badges.
   - Displayed node coverage counts (e.g. `24/27 covered • 3 gaps`) and selection highlights with interactive drill-down navigation.
   - Provided view mode toggle between the primary Cascader Hierarchy View and the compact Table Summary view.

---

## Commit: 3c626a0
**Date:** 2026-09-10 11:09:49 +0530
**Message:** feat(MasterData): rename Preview to Coverage Report in Master Data Policy tab

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/pages/MasterData/MasterDataPage.tsx
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Renamed user-facing "Preview" terminology to "Coverage Report" across Master Data Policy configurations:
1. **Master Data Page Header (`MasterDataPage.tsx`)**:
   - Renamed the header action button in the Policy tab from "Preview" to "Coverage Report".
2. **Policy Coverage Modal (`PolicyPreviewModal.tsx`)**:
   - Updated the modal dialog title from "Policy Coverage Preview" to "Policy Coverage Report".
3. **Policy Editor Scope Panel (`PolicyTab.tsx`)**:
   - Renamed the preview breakdown card heading in `CoveragePreviewPanel` from "Coverage Preview" to "Coverage Report".

---

## Commit: 23b01e7
**Date:** 2026-09-10 11:08:58 +0530
**Message:** style(Policy): update info icon UI to match installation module table style

**Files Modified:**
- src/components/PMPolicyManagementModal/PMPolicyManagementModal.tsx
- src/pages/MasterData/PolicyTab.tsx
- src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx

**Summary:**
Updated the info icon UI in Master Data Policies and Preventive Maintenance to match the exact info UI style from the installation module table (`14px` round grey pill with 1px solid `#d9d9d9` border, `#f5f5f5` background, and centered bold `i`):
1. **Master Data Policies (`PolicyTab.tsx`)**:
   - Replaced `FontAwesomeIcon` (`faCircleInfo`) with the installation module circular `i` badge in `maintenancePolicyColumns`, `pmPolicyColumns`, and `previewColumns`.
2. **Preventive Maintenance Page (`PreventiveMaintenance.tsx`)**:
   - Replaced `FontAwesomeIcon` (`faCircleInfo`) with the installation module circular `i` badge in the `Policy Name` column.
3. **PM Policy Management Modal (`PMPolicyManagementModal.tsx`)**:
   - Replaced `FontAwesomeIcon` with the installation module circular `i` badge in the `Policy Name` column.

---

## Commit: 10e43f8
**Date:** 2026-09-10 10:36:38 +0530
**Message:** feat(Policy): add info icon with Works Configuration hover card to Policy Name in Master Data and PM table

**Files Modified:**
- src/components/PMPolicyManagementModal/PMPolicyManagementModal.tsx
- src/pages/MasterData/PolicyTab.tsx
- src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx

**Summary:**
Added an interactive info icon (`faCircleInfo` in `#1890ff`) beside the Policy Name in Master Data Policies and Preventive Maintenance, rendering a styled Works Configuration hover card showing individual work cards with Work Name, Template, and Frequency:
1. **Master Data Policies (`PolicyTab.tsx`)**:
   - In the **Preventive Maintenance** sub-tab (`maintenancePolicyColumns`): Added the info icon next to the Policy Name column with an Ant Design `Tooltip` popover matching the provided design (`Works Configuration` card with Work Name, Template, Frequency, and Total works counter).
   - In the **Approver and Assignee** sub-tab (`pmPolicyColumns`): Linked policies to their maintenance policy or template configuration to display the info icon and hover card.
   - In the **Coverage Simulation** modal (`previewColumns`): Added the info icon and hover card to the Policy Name column.
2. **Preventive Maintenance Page (`PreventiveMaintenance.tsx`)**:
   - Added a dedicated `Policy Name` column (`key: 'policyName'`) positioned right before `Work Name`.
   - Included `policyName` in `DEFAULT_VISIBLE_COLUMN_KEYS`, `BASE_PM_COLUMN_CONFIG_OPTIONS`, and added an automatic migration hook in `useEffect` so existing saved localStorage configurations automatically display the column.
   - Populated the policy name based on the task's covering policy and rendered the info icon with the same Works Configuration hover card.
3. **PM Policy Management Modal (`PMPolicyManagementModal.tsx`)**:
   - Added the info icon and hover card to the Policy Name column.

---

## Commit: 2d61ad6
**Date:** 2026-09-10 08:06:40 +0530
**Message:** fix(ReactiveMaintenance): increase Create Reactive Maintenance button size and remove truncation

**Files Modified:**
- src/pages/MasterData/MasterDataPage.css
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.css
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx

**Summary:**
Increased the size of the "Create Reactive Maintenance" button and eliminated text truncation:
1. **Button Sizing & Layout (`ReactiveMaintenancePage.tsx`)**:
   - Set button `size="large"` with `height: 40px`, `minHeight: 40px`, `fontSize: 14px`, and `fontWeight: 600` matching the header actions bar.
   - Expanded padding to `padding: '0 20px'` with `gap: 8px` between the plus icon and text.
   - Applied `maxWidth: 'none'`, `width: 'auto'`, `minWidth: 'max-content'`, `whiteSpace: 'nowrap'`, and `overflow: 'visible'` so the full label renders without truncation.
   - Matched `Export` button height to `40px` and `size="large"` for visual consistency.
2. **CSS Specificity & Styling (`ReactiveMaintenancePage.css`)**:
   - Added `.create-rm-btn` styling and ensured `.reactive-maintenance-page .page-header > div:last-child > div:last-child button` has `max-width: none !important` and `overflow: visible !important`.
3. **CSS Leak Prevention (`MasterDataPage.css`)**:
   - Scoped global `.page-header` rules and responsive media queries to `.master-data-page .page-header` so their `max-width: 200px` limitation does not bleed into other pages.

---

## Commit: 49f237a
**Date:** 2026-09-10 08:02:39 +0530
**Message:** feat(ReactiveMaintenance): rename Service Work and Service Maintenance to Reactive Maintenance

**Files Modified:**
- src/components/ExportWorkReportModal/index.tsx
- src/data/notificationCatalog.ts
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx
- src/pages/RoleManagement/RoleDetail.tsx

**Summary:**
Replaced all user-facing instances of "Service Work" and "Service Maintenance" with "Reactive Maintenance" across reports, modals, role permissions, and notifications:
1. **Export Reports Modal (`ExportWorkReportModal/index.tsx`)**:
   - Renamed segmented tab options from `Service Work` & `Service Work Monitoring` to `Reactive Maintenance` & `Reactive Maintenance Monitoring`.
   - Updated report export action triggers and toast notifications accordingly.
2. **Reactive Maintenance Page (`ReactiveMaintenancePage.tsx`)**:
   - Updated primary action button label from `Create Service Work` to `Create Reactive Maintenance`.
   - Updated modal titles to `Create Reactive Maintenance` and `Edit Reactive Maintenance`.
   - Updated modal issue summary message (`...will be issued along with this reactive maintenance...`) and fallback work title.
   - Updated creation/update success toast feedback messages.
3. **Role Management Permissions (`RoleManagement/RoleDetail.tsx`)**:
   - Renamed permission action item from `Service maintenance monitoring report` to `Reactive maintenance monitoring report` under the Reports tree for Reactive Maintenance.
4. **Notification Catalog (`data/notificationCatalog.ts`)**:
   - Updated the comment notification action note to reference Reactive Maintenance.

---

## Commit: 27d1a79
**Date:** 2026-09-10 07:14:46 +0530
**Message:** feat(PreventiveMaintenance): separate Team Lead and Assignees into dedicated columns

**Files Modified:**
- src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx

**Summary:**
Separated the Team Lead and Assignees into two distinct, dedicated columns in the Preventive Maintenance module table:
1. **Team Lead Column (`key: 'lead'`)**:
   - Added a dedicated "Team Lead" column displaying the assigned lead in a solid blue badge (`backgroundColor: '#1890ff'`, `color: '#ffffff'`).
   - Integrated with existing `tableFilters.lead` filter state, alphabetical sorting, and multi-select filter options for all unique leads.
2. **Assignees Column (`key: 'assigneesCol'`)**:
   - Filtered out the team lead from the assignees list to prevent duplicate displays.
   - Preserved light blue tag styling (`backgroundColor: '#e6f7ff'`, `color: '#1890ff'`, `border: '1px solid #91d5ff'`) for up to 2 member tags with a `+N` count tooltip popover for additional assignees.
   - Updated column sorter and filter options to exclusively target assigned team members.
3. **Column Configuration & Migration**:
   - Added `'lead'` to `DEFAULT_VISIBLE_COLUMN_KEYS` and `{ key: 'lead', label: 'Team Lead' }` to `BASE_PM_COLUMN_CONFIG_OPTIONS`.
   - Updated localStorage cache key to `pm-visible-columns-v2` and added an auto-migration check so existing user sessions display the new Team Lead column next to Assignees by default.

---

## Commit: fca8890
**Date:** 2026-09-10 07:11:41 +0530
**Message:** feat(ReactiveMaintenance): format Scheduled Date column as date range with range filtering and sorting

**Files Modified:**
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx

**Summary:**
Updated the Scheduled Date column in Reactive Maintenance to display and filter date ranges instead of single dates:
1. **Date Range Display & Formatting**:
   - Added `formatScheduledDateRange` helper supporting start and end dates formatted as `D MMM YYYY - D MMM YYYY` (e.g. `13 Sep 2026 - 15 Sep 2026`).
   - Handles single date fallbacks, missing dates (`-`), and pre-formatted range strings.
   - Set column width to `210px` with `whiteSpace: 'nowrap'` so that the full date range renders cleanly on one line.
2. **Interval Overlap Filtering & Sorting**:
   - Enhanced `onFilter` with interval overlap check: matches rows whose start and end dates intersect with the selected `DatePicker.RangePicker` window.
   - Sorter compares primary start date timestamp followed by secondary end date timestamp.
3. **Data & Form Integration**:
   - Enhanced mock `serviceWorksData` items with multi-day and same-day date ranges.
   - Updated `finishCreateWork` to extract start and end dates from `values.dateRange` when creating or editing service works.
   - Updated column title to `Scheduled Date Range` and options label in `BASE_RM_COLUMN_CONFIG_OPTIONS` to `Scheduled date range`.

---

## Commit: f82ca59
**Date:** 2026-09-10 07:06:47 +0530
**Message:** feat(ReactiveMaintenance): separate Team Lead and Assignees into dedicated columns

**Files Modified:**
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx

**Summary:**
Separated the Team Lead and Assignees into two distinct, dedicated columns in the Reactive Maintenance module table:
1. **Team Lead Column (`key: 'lead'`)**:
   - Created a dedicated "Team Lead" column displaying the assigned lead with solid blue tag styling (`backgroundColor: '#1890ff'`, `color: '#ffffff'`).
   - Added column sorting by lead name, multi-select filtering for all unique leads, and text fallback (`-`) when no lead is assigned.
2. **Assignees Column (`key: 'assigneeCol'`)**:
   - Filtered out the team lead from the assignees list to prevent duplicate displays.
   - Preserved light blue tag styling (`backgroundColor: '#e6f7ff'`, `color: '#1890ff'`, `border: '1px solid #91d5ff'`) for up to 2 member tags with a `+N` count tooltip popover for additional assignees.
   - Updated column sorter and filter options to exclusively target assigned team members.
3. **Column Configuration & Migration**:
   - Added `'lead'` to `DEFAULT_VISIBLE_COLUMN_KEYS` and `{ key: 'lead', label: 'Team Lead' }` to `BASE_RM_COLUMN_CONFIG_OPTIONS`.
   - Updated localStorage cache key to `rm-visible-columns-v2` and added an auto-migration check to ensure existing user sessions display the new Team Lead column next to Assignees by default.

---

## Commit: 460b325
**Date:** 2026-09-10 07:02:11 +0530
**Message:** feat(Settings): add rejected by users notification to PM and Reactive Maintenance settings

**Files Modified:**
- src/data/notificationCatalog.ts
- src/hooks/useNotificationInbox.ts

**Summary:**
Added notifications for work rejection by users in both Preventive Maintenance and Reactive Maintenance notification settings:
1. **Preventive Maintenance**:
   - Added `PM work has been rejected by the users` (key: `53`) directly following `Preventive Maintenance moved to accepted status` (key: `51`).
2. **Reactive Maintenance**:
   - Added `Reactive work has been rejected by the users` (key: `54`) directly following `Work moved to accepted status` (key: `52`).
3. **Mock Notification Seed**:
   - Added seed notification entries in `useNotificationInbox.ts` with `tone: 'critical'`, appropriate references (`PM-REJ-005` and `RM-REJ-006`), and links to their respective management views.

---

## Commit: 6ecdd73
**Date:** 2026-09-09 22:46:47 +0530
**Message:** feat(ChecklistModal): place 3-dots menu before section caret and set edit icon color to black

**Files Modified:**
- src/components/ChecklistModal/ChecklistModal.tsx

**Summary:**
Updated the 3-dots menu position and styling across the Work Details / Checklist modal:
1. **Section Header Layout**:
   - Repositioned the section 3-dots actions menu directly before the expand/collapse caret icon (`faCaretDown`), ensuring the layout order is: Section Title (flex 1) -> 3-dots menu button -> expand/collapse caret icon.
   - Refactored `.checklist-work-section-header` to enclose both the 3-dots menu and caret while retaining full accessibility and stopPropagation on 3-dots clicks to prevent unintentional collapse/expansion.
2. **Edit Icon Color**:
   - Changed all edit icons (`faEdit`) across all 3-dots action dropdown menus (Work header, Section header, Checklist nest header, Task items, and Document badges) from `#1890ff` (blue) to `#000000` (black) as requested.

---

## Commit: 33812cd
**Date:** 2026-09-09 22:25:43 +0530
**Message:** feat(WorkDetails): add 3-dots action menu with edit and delete options in header and document view

**Files Modified:**
- src/components/ChecklistModal/ChecklistModal.tsx
- src/components/ChecklistModal/ChecklistModal.css
- src/components/WorkDetailsModal/WorkDetailsModal.tsx
- src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx

**Summary:**
Added a 3-dots action menu (`faEllipsisVertical`) with Edit and Delete options to the Work Details modal header and document view:
1. **Modal Header 3-Dots Actions Menu**:
   - Added a 3-dots dropdown menu button (`.work-header-actions-btn`) at the top right of the Work Details modal header, placed right next to the Status select dropdown (`workStatus`) and before the close button.
   - Menu items:
     - **Edit Work** (with `<FontAwesomeIcon icon={faEdit} style={{ color: '#1890ff' }} />`): Opens the dedicated "Edit Work" modal.
     - **Delete Work** (with `<FontAwesomeIcon icon={faTrash} style={{ color: '#ff4d4f' }} />` and danger styling): Opens an Ant Design `Modal.confirm` dialog confirming deletion.
2. **Dedicated Edit Work Modal**:
   - Built a full-featured "Edit Work" modal with fields for Work Title, Description, Priority, Date Range (Start Date & Due Date), Charge Station Name, Team Lead, Assignee, Primary Approver, and Secondary Approver.
   - Validates inputs, saves updates to the task and workMeta, and invokes `onTaskUpdate` / `onEditWork` callbacks.
3. **Delete Work Confirmation**:
   - Displays a danger confirmation modal with details of the work being deleted.
   - On confirmation, invokes `onDeleteWork` callback, notifies user with success message, and closes the work details modal.
4. **Document View Integration**:
   - Adjusted flexbox styling for checklist nest headers in document view so title and 3-dots actions dropdown align cleanly on every item.
   - Connected `onDeleteWork` and `onEditWork` through `WorkDetailsModal`, `ReactiveMaintenancePage`, and `PreventiveMaintenance` pages.
5. **Styling**:
   - Styled `.work-header-actions-btn` with clean borders, rounded corners, and hover states matching the application design system.

---

## Commit: 3e6bee2
**Date:** 2026-09-09 22:18:51 +0530
**Message:** fix(Settings): move Accepted notification immediately after Assigned notification

**Files Modified:**
- src/data/notificationCatalog.ts

**Summary:**
Reordered the notification catalog entries so that the "Accepted status" notification appears immediately after the "Assigned" notification, matching the natural lifecycle progression of works:
1. **Preventive Maintenance**:
   - Moved `Preventive Maintenance moved to accepted status` (key: `51`) right after `Preventive Maintenance has been assigned` (key: `31`) and before `Preventive Maintenance moved to working` (key: `32`).
2. **Reactive Maintenance, Checklists & Milestones**:
   - Reordered `Work moved to accepted status` (key: `52`) right after `Work has been assigned` (key: `39`).
   - Reordered `Checklist moved to accepted status` (key: `49`) right after `Checklist has been assigned` (key: `11`).
   - Reordered `Milestone moved to accepted status` (key: `50`) right after `Milestone has been assigned` (key: `18`).
3. **Settings Notification View**:
   - The notification settings accordion panels for Preventive Maintenance, Reactive Maintenance, Checklists, and Milestones now list notifications in chronological lifecycle order: Created -> Assigned -> Accepted -> Working -> Under Review -> Completed -> Timing Deviations / Approaching Deadlines -> Comments.

---

## Commit: 8ea60c6
**Date:** 2026-09-09 22:13:12 +0530
**Message:** feat(ChecklistModal): add 3-dots actions menu with edit and delete options in document view

**Files Modified:**
- src/components/ChecklistModal/ChecklistModal.tsx
- src/components/ChecklistModal/ChecklistModal.css

**Summary:**
Added a 3-dots action menu with "Edit" and "Delete" options in the Work Details Modal document view (used across Preventive Maintenance and Reactive Maintenance modules):
1. **3-Dots Actions Menu for Checklist Tasks**:
   - Added a vertical ellipsis button (`faEllipsisVertical`) in `checklist-work-task-header-actions` for every task when viewing in document view (`!readOnly`).
   - Clicking the 3 dots triggers an Ant Design `Dropdown` displaying:
     - **Edit** (with `<FontAwesomeIcon icon={faEdit} />`): opens the comprehensive "Edit Task" modal.
     - **Delete** (with `<FontAwesomeIcon icon={faTrash} />` and danger styling): triggers a confirmation dialog (`Modal.confirm`) to safely delete the item.
2. **Edit Task Modal**:
   - Implemented a dedicated "Edit Task" modal pre-populated with current item values (task label, description, assignee, data type, and comma-separated dropdown/radio options).
   - Dynamically adapts its title and fields if invoked on sections ("Edit Section") or checklists ("Edit Checklist").
   - Updates `effectiveChecklist` and invokes `updateChecklist(...)` on submit.
3. **Section and Checklist Headers Action Menus**:
   - Added matching 3-dots actions dropdowns to section headers and nested checklist headers, allowing renaming or deleting entire groups/checklists.
4. **Document Attachment 3-Dots Actions**:
   - Added a 3-dots menu to uploaded document/file badges with "Replace Document" (file picker) and "Delete Document" options.
5. **Styling**:
   - Added `.checklist-work-task-more-btn` CSS with subtle hover backgrounds (`#f1f5f9`) and smooth transitions to match existing PM and RW button aesthetics.

---

## Commit: 2e3bb08
**Date:** 2026-09-09 21:58:53 +0530
**Message:** fix(StationPolicyAssignmentModal): increase modal width to 98vw for full-width layout without scrolling

**Files Modified:**
- src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.css
- src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.tsx

**Summary:**
Expanded the Review Works (`StationPolicyAssignmentModal`) modal width to span 98vw of viewport width so that all columns display with ample room without horizontal scrolling:
1. **Full-Viewport Modal Width**:
   - Set `<Modal width="98vw" style={{ maxWidth: '98vw', top: 20 }}>` in `StationPolicyAssignmentModal.tsx`.
   - Updated `.station-policy-assignment-modal { width: 98vw !important; max-width: 98vw !important; top: 20px; padding-bottom: 24px; }`.
   - Increased `.ant-modal-content` horizontal padding to `24px 32px` for balanced breathing room.
2. **Dynamic 100% Table Layout**:
   - Removed fixed width on the Assignee column so that it dynamically stretches across the remaining viewport width.
   - Enforced `width: 100% !important;` on `.station-policy-assignment-table`, `.ant-table`, `.ant-table-container`, `.ant-table-content`, and `table` so table columns take advantage of the entire 98vw surface.

---

## Commit: b60607a
**Date:** 2026-09-09 21:57:19 +0530
**Message:** feat(IssueWorkModal): format policy works as structured table and update policy description dynamically for custom works

**Files Modified:**
- src/components/IssueWorkModal/IssueWorkModal.tsx
- src/components/IssueWorkModal/IssueWorkModal.css

**Summary:**
Formatted works listed under each policy into a structured table and made the policy description dynamically update when works are customized:
1. **Tabular Works Layout under Policy Groups**:
   - Replaced paragraph sentence layout with a structured table featuring explicit column headers: `#`, `Charging Station`, `Assignees`, `Team Lead`, `Primary Approver`, `Secondary Approver`, `Priority`, `Date Range`, and `Status`.
   - Enabled `showHeader={true}` and added custom header styling (`#f8fafc` background, 11.5px bold font, `#475569` text).
   - Each table cell contains inline editable controls (`EditableMultiSelect`, `EditableDropdown`, `EditableDateRange`).
   - Added `Overridden ↺` interactive chip that allows clicking to revert custom works back to using policy.
2. **Dynamic Policy Description Updating**:
   - Standard works block automatically counts non-overridden works (`These {policyWorksCount} works are assigned to... It will be issued with...`).
   - Any customized or overridden work dynamically renders below it as a dedicated entry (`Custom - Work {id} is assigned to... It will be issued with...`).
   - Editing any work row in the table automatically updates the policy card description in real-time, and vice-versa.
   - Initialized Group 1 (PM Tamil Nadu Policy) with 3 works (2 standard policy works and Work 1288 custom).

---

## Commit: 624c16e
**Date:** 2026-09-09 21:53:56 +0530
**Message:** fix(StationPolicyAssignmentModal): increase modal width to eliminate scrolling and standardize input border radius to 6px

**Files Modified:**
- src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.css
- src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.tsx

**Summary:**
Expanded the Review Works modal width to eliminate horizontal and vertical scrolling, and standardized input field border radius:
1. **Modal Width & No Scrolling**:
   - Increased modal width from `1400` to `1560` (`maxWidth: '98vw'`).
   - Removed `scroll={{ x: 1350 }}` from the table to prevent the Ant Design internal horizontal scroll container.
   - Removed `padding: '0 24px'` and `overflowX: 'auto'` from `.station-cards-container`.
   - Removed `max-height: 55vh` and `overflow-y: auto` in CSS, allowing the table rows to render fully without scrollbars.
2. **Consistent 6px Input Border Radius**:
   - Enforced `border-radius: 6px !important;` on `.ant-select-selector`, `.ant-picker`, `.ant-input`, and `.ant-input-affix-wrapper` inside the modal and table.
   - Standardized all input and select components (`DatePicker.RangePicker`, Priority, Approvers, Team Lead, and Assignees) to `borderRadius: 6` and consistent default height (32px), matching other modal form components in the application.

---

## Commit: 9631e31
**Date:** 2026-09-09 21:50:55 +0530
**Message:** fix(StationPolicyAssignmentModal): match CPID chip styling, remove urgent priority and icons from dropdown

**Files Modified:**
- src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.tsx

**Summary:**
Adjusted CPID tags and Priority dropdown styling in the Review Works modal:
1. **CPID Chip Styling**:
   - Replaced custom pill shape (`borderRadius: '12px'`) and non-standard background with standard Ant Design tag styling (`borderRadius: 4`) for both CPID tags and the `+N` overflow tag.
   - Now matches other tags across the table and application (such as the Primary Station tag).
2. **Remove Urgent Priority**:
   - Removed `Urgent` priority option from the dropdown, limiting options strictly to `High`, `Medium`, and `Low`.
   - Updated `normalizePriority` helper to map any incoming `urgent`, `critical`, or `highest` priorities to `High`.
3. **Clean Priority Dropdown**:
   - Removed geometric SVG icons and badge styling from the Priority `<Select>` options, presenting clean standard text options (`High`, `Medium`, `Low`).

---

## Commit: e8fe67e
**Date:** 2026-09-09 21:47:00 +0530
**Message:** feat(ReactiveMaintenance): update Review Works modal with primary save button, editable date range and priority, and display assignees

**Files Modified:**
- src/components/IssueWorkModal/IssueWorkModal.tsx
- src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.css
- src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.tsx
- src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx

**Summary:**
Updated the "Review Works" modal (`StationPolicyAssignmentModal`) triggered when PM recommendation works are included during reactive work creation:
1. **Primary Save Button**:
   - Replaced gradient styling on `.station-policy-confirm-btn` with the design system solid primary color (`#E23151`, hover `#d02544`).
   - Updated button label to "Save & Create (X Works)" (or "Save & Issue (X Works)").
2. **Editable Date Range**:
   - Replaced static date string display with an interactive `<DatePicker.RangePicker>` (`D MMM YYYY`).
   - Initialized with primary form values or linked PM works dates, and updates state per station row upon selection.
3. **Editable Priority**:
   - Replaced static priority tag with an interactive `<Select>` offering Urgent, High, Medium, and Low with appropriate geometric priority badges and color coding.
   - Initialized from form values or linked works, allowing per-station edits.
4. **Display Assignee Names**:
   - Populated the Assignee `<Select mode="multiple">` with actual assignee names from linked PM works (`stAssignees`) and the creation form rather than generic defaults.
   - Provided a comprehensive list of technician options and dynamic merging so technician names are rendered cleanly as tags.
5. **Modal Trigger & Data Passing**:
   - In both `ReactiveMaintenancePage.tsx` and `IssueWorkModal.tsx`, ensured the modal opens whenever PM recommendations are included (`linkedWorkIds.length > 0`).
   - Passed `priority` and `dateRange` in `primaryFormValues` so initial station rows seamlessly inherit values from the parent work form.

---

## Commit: b6bce6e
**Date:** 2026-09-09 21:33:52 +0530
**Message:** revert(MasterData): revert Charger Master to original single table view without Type & Power

**Files Modified:**
- src/pages/MasterData/MasterDataPage.tsx
- src/pages/MasterData/MasterDataPage.css

**Summary:**
Reverted the Charger Master under Master Data back to its original layout before the "Type & Power" sub-tab and configuration were added:
1. Restored the primary tab title from "Charger Specs" back to "Chargers".
2. Removed the nested sub-tabs ("Charger" and "Type & Power"), directly rendering the single Charger catalog table.
3. Reverted the header action button to "Add Charger" to directly launch the Add Charger Make/Model modal.
4. Cleaned up Type & Power configuration state, table definitions, modal forms, overlap warning alerts, and related CSS styles.

---

## Commit: f599986
**Date:** 2026-09-09 18:17:26 +0530
**Message:** feat(PolicyTab): support multiple works per policy with +N badge and Installation hover card

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx
- src/utils/policyManagement.ts

**Summary:**
Added support for multiple works per policy in Preventive Maintenance Policy Master Data:
1. **Data Model Updates**:
   - Extended `MaintenancePolicy` interface in `src/utils/policyManagement.ts` with `workNames?: string[]`.
   - Updated `INITIAL_MAINTENANCE_POLICIES` so policies like `POL-001`, `POL-005`, and `POL-002` have multiple works defined in `assetCarePlan` and `workNames` (e.g. `+1` or `+2`), while leaving others as single-work policies.
   - Bumped `MAINTENANCE_POLICY_STORAGE_KEY` to `pm-policies-list-v5` and added auto-migration check to ensure stored policies sync with multiple works.
2. **Work Name Column UI**:
   - Renders the primary work name followed by a `+{count - 1}` tag (e.g., `+1`) if more than 1 work is configured for the policy.
   - Hovering over the `+{count}` tag displays a styled card identical to the Installation module Charger info hover: gray bordered outer card, bold "Works Configuration" header, white inner cards for each work with work number/name, template, frequency, and a bottom summary line ("Total: X works").
3. **Search & Filter**:
   - Extended Work Name column filter and global search in `PolicyTab.tsx` to search across all work names in `assetCarePlan` / `workNames`.
4. **Policy Create, Edit & Duplicate**:
   - Updated policy submission and duplication handlers to preserve and populate `workNames` array alongside `assetCarePlan`.

---

## Commit: ead1ff6
**Date:** 2026-09-09 17:59:43 +0530
**Message:** fix(IssueWorkModal): remove duplicate close button from Review & Issue PM Works modal

**Files Modified:**
- src/components/IssueWorkModal/IssueWorkModal.tsx

**Summary:**
Removed the duplicate close button from the "Review & Issue PM Works" modal:
- Added `closable={false}` to the `<Modal>` component in the bulk review view.
- This eliminates the Ant Design default `.ant-modal-close` icon that was overlapping the custom-styled close button in the modal header.

---

## Commit: 8531379
**Date:** 2026-09-09 17:58:32 +0530
**Message:** feat(IssueWorkModal): enable inline editing for all red text values with dropdowns and datepickers

**Files Modified:**
- src/components/IssueWorkModal/IssueWorkModal.tsx
- src/components/IssueWorkModal/IssueWorkModal.css

**Summary:**
Enabled full inline click-to-edit capabilities for all red text values within the "Review & Issue PM Works" modal:
1. **Interactive Editable Helper Components**:
   - `EditableDropdown`: Ant Design `<Dropdown>` for single-select values (Priority, Team Lead, Primary Approver, Secondary Approver). Shows checkmark on active value, updates immediately on selection, stops event propagation.
   - `EditableMultiSelect`: Ant Design `<Popover>` containing a multi-tag `<Select>` for Assignees. Supports searching, tagging multiple technicians, and applying changes.
   - `EditableDateRange`: Ant Design `<Popover>` containing a `<DatePicker.RangePicker>` configured for `D MMM YYYY` format with Cancel/Apply controls.
2. **Comprehensive Scopes Supported**:
   - **Common Settings**: Date Range and Priority are directly editable and cascade changes to all policy groups and non-overridden works.
   - **Policy Group Header & Subtitle**: Date Range, Priority, Assignees, Team Lead, and Primary/Secondary Approvers are directly editable with immediate group cascade.
   - **Individual Work Item Rows**: Technician Assignees, Team Lead, Approvers, Priority, and Date Range can be edited per work item; editing automatically marks the work item with the amber "Overridden" chip.
3. **Styling & Feedback**:
   - Added `.editable-red-text` CSS class with subtle dashed underline, pointer cursor, and hover background highlight (`rgba(226, 49, 81, 0.08)`).
   - Added subtle caret icons next to editable fields to clearly communicate interactive dropdown/picker availability.

---

## Commit: dbbca92
**Date:** 2026-09-09 15:53:57 +0530
**Message:** feat(PreventiveMaintenance): remove bulk accept button

**Files Modified:**
- src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx

**Summary:**
Removed bulk accept functionality in Preventive Maintenance:
1. **Bulk Selection Toolbar**:
   - Removed the "Accept Work ({selectedRequests.length})" button from the table multi-select actions bar so users cannot bulk accept requests from the table selection.
2. **Mobile Requests Popover**:
   - Removed the station-level "Accept all" button from the mobile requests list header.
   - Individual requests can still be accepted and rejected one by one.

---

## Commit: 592ecfd
**Date:** 2026-09-09 15:36:37 +0530
**Message:** style: increase Policy Coverage Preview modal width to 1140px and compact table rows

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/components/PolicyPreviewModal/PolicyPreviewModal.css

**Summary:**
Enhanced modal dimensions and row compactness in the Policy Coverage Preview modal:
1. **Wider Modal Layout**:
   - Increased modal width from `960px` to `1140px` to provide ample horizontal spacing for all table columns without crowding.
2. **Compact Row Heights & Typography**:
   - Reduced header height to `36px` with `padding: 6px 12px`.
   - Reduced table body row heights to `32px` with `padding: 4px 12px`, matching the compact row layout of Master Data tables.
   - Reduced metric stat card padding to `10px 14px` with `margin-bottom: 14px`.
   - Sized status chips to `padding: 1px 8px`, `font-size: 11px`, and `line-height: 16px`.
   - Summary footer row padding adjusted to `6px 12px`.

---

## Commit: 4eba187
**Date:** 2026-09-09 15:34:55 +0530
**Message:** style: align Policy Coverage Preview tables with Master Data table UI styling

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/components/PolicyPreviewModal/PolicyPreviewModal.css

**Summary:**
Aligned the UI styling of all tables in the Policy Coverage Preview modal with the Master Data table specifications:
1. **Table Configuration (`size="small"`, `bordered={false}`)**:
   - Changed all 4 modal tables from `size="middle"` and `bordered={true}` to `size="small"` and `bordered={false}`, removing vertical column divider lines.
2. **Typography & Borders**:
   - Replicated Master Data table CSS: `IBM Plex Sans` font, 40px table headers with `#fafafa` background and `padding: 8px 12px`, `#000000` header text, and light horizontal borders (`#f0f0f0`).
   - Compact 38px row heights with `padding: 6px 12px` and hover tint (`#fafafa`).
   - Outer container border radius (6px) with clean `#f0f0f0` border.
   - Summary footer row styled with `#fafafa` background, 1px top border, and aligned typography.

---

## Commit: d2b6ec1
**Date:** 2026-09-09 15:32:11 +0530
**Message:** feat: render Covered as green chip and Gap as amber chip without icons

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/components/PolicyPreviewModal/PolicyPreviewModal.css

**Summary:**
Converted status indicators to chips across all tables in the Policy Coverage Preview modal:
1. **Iconless Status Chips**:
   - Removed `faCircleCheck` and `faTriangleExclamation` icons from the status indicators.
   - "Covered" is now rendered as a clean green chip (`.policy-status-chip.covered` with `#f6ffed` background, `#b7eb8f` border, `#237804` text).
   - "Gap" (and "Partially Covered") is rendered as a clean amber chip (`.policy-status-chip.gap` with `#fffbe6` background, `#ffe58f` border, `#d46b08` text).
2. **Table Cell Formatting**:
   - Removed full-cell colored backgrounds (`#f6ffed` / `#fffbe6`) in favor of normal clean table cells where the chips stand out prominently.
   - Updated alignment in charger counts.

---

## Commit: dba6292
**Date:** 2026-09-09 15:29:55 +0530
**Message:** style: set text color to black for all columns except covered status

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx

**Summary:**
Updated typography colors in the Policy Coverage Preview modal:
1. **Black Text Across All Columns**:
   - Updated policy names (AC, DC, Station PM, Approver policies) to black (`#111827`, font-weight 600).
   - Updated Primary Approver text from blue to black (`#111827`).
   - Updated chargers counts and station counts to dark/black text (`#111827`).
2. **Covered Status Remains in Green**:
   - "Covered" status badges, checkmarks (`faCircleCheck`), and cell highlight backgrounds remain distinctively green (`#237804`, `#52c41a`, `#f6ffed`).

---

## Commit: 7ea10c8
**Date:** 2026-09-09 15:28:31 +0530
**Message:** style: remove check icons from policy name cells, keeping checks only before Covered status

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/components/PolicyPreviewModal/PolicyPreviewModal.css

**Summary:**
Updated icon display in the Policy Coverage Preview modal:
1. **Check Icon Exclusivity**:
   - Removed `faCircleCheck` and warning icons from the AC and DC policy cells (in both PM and Approver tables), ensuring that checkmark icons only appear before the status label "Covered".
   - Policy names now display cleanly in primary color without leading icons.
2. **Indentation Alignment**:
   - Updated `.policy-preview-cell-count` CSS so policy cells without icons align neatly with the left margin, while retaining 22px padding on status cells to align charger counts under the "Covered" / "Gap" text.

---

## Commit: d3f428b
**Date:** 2026-09-09 15:25:02 +0530
**Message:** style: set covered indicators, checkmark icons, and cell backgrounds to green

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/components/PolicyPreviewModal/PolicyPreviewModal.css

**Summary:**
Updated color styling in the Policy Coverage Preview modal:
1. **"Covered" Status & Checkmarks in Green**:
   - Status text ("Covered"), `faCircleCheck` checkmark icons (`#52c41a`), and status text styling (`#237804`) are set to green.
   - Restored soft green background tints (`#f6ffed`) on covered total/status table cells and coverage success banners (`#f6ffed`, border `#b7eb8f`, text `#274916`).
2. **Policy Names in Primary Color**:
   - Policy names (e.g. AC Policy, DC Policy, Station PM Policy, Approver Policy) remain clearly styled in the application primary color (`#E23151`, font-weight 600).
3. TypeScript check (`tsc --noEmit`) verified with zero errors.

---

## Commit: 1826daf
**Date:** 2026-09-09 15:22:34 +0530
**Message:** style: replace green accent and status colors with application primary color in PolicyPreviewModal

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/components/PolicyPreviewModal/PolicyPreviewModal.css

**Summary:**
Replaced all green colors (`#237804`, `#52c41a`, `#f6ffed`, `#b7eb8f`, `#274916`) in the Policy Coverage Preview modal with the application primary color (`#E23151` and its subtle tints `#fff1f3` / `#fecdd3` / `#9f1239`):
1. **Policy Names & Text**:
   - Approver, PM, and OEM policy names are now rendered in primary color `#E23151` instead of `#237804`.
2. **Status Badges & Icons**:
   - All `faCircleCheck` icons, "Covered" status badges, and table cell statuses now use primary color `#E23151` instead of `#52c41a`.
3. **Table Cells & Banners**:
   - `.policy-preview-total-cell.covered` and success banners now use light primary tint backgrounds (`#fff1f3`) and primary border accents (`#fecdd3`), keeping the design coherent with the brand palette.
4. TypeScript check (`tsc --noEmit`) verified with zero errors.

---

## Commit: 87203ad
**Date:** 2026-09-09 15:19:48 +0530
**Message:** feat: add 2 tabs with Charger/Station level switcher and realistic policy names in PolicyPreviewModal

**Files Modified:**
- src/components/PolicyPreviewModal/PolicyPreviewModal.tsx
- src/components/PolicyPreviewModal/PolicyPreviewModal.css

**Summary:**
Updated the **Policy Coverage Preview** modal:
1. **Tabs Layout**:
   - Replaced the previous Segmented control with Ant Design `<Tabs>` containing two primary tabs:
     - `Preventive Maintenance`
     - `Approver and Assignee`
2. **Charger Level / Station Level Switch in the Right Corner**:
   - Added a `Level:` Segmented switcher (`Charger Level` | `Station Level`) in the right corner of the tab bar via `tabBarExtraContent.right`, accessible across both tabs.
   - For **Preventive Maintenance**:
     - *Charger Level*: Displays charger metrics (Total Chargers, AC Coverage, DC Fast Coverage) and the OEM \ Charger Type coverage table.
     - *Station Level*: Displays station metrics (Total Stations, Covered Stations, Station Chargers) and the Charging Station PM policy table.
   - For **Approver and Assignee**:
     - *Station Level*: Displays station approver metrics (Total Stations, Active Policies, Covered Stations) and the Hierarchy \ Station approver table.
     - *Charger Level*: Displays charger approver metrics (Total Chargers, AC Approver Coverage, DC Approver Coverage) and the OEM-level approver table with assigned primary approvers.
3. **Realistic Policy Names (No generic numbers)**:
   - Replaced all placeholder names (`Policy 1`, `Policy 2`, etc.) with realistic descriptive policy names (e.g., `Global default PM Policy`, `DC Fast Charger General PM`, `Exicom — Tamil Nadu AMC`, `Tamil Nadu Operations Approver Policy`, `Karnataka Regional Approver Policy`, `Maharashtra Hub Approver Policy`, `National Master Approver Policy`).
   - Dynamically resolves policy names from `maintenancePolicies` and `pmPolicies` based on condition and hierarchy matching.
4. TypeScript check (`tsc --noEmit`) verified with zero errors.

---

## Commit: fe309e9
**Date:** 2026-09-09 14:24:10 +0530
**Message:** feat: improve preventive maintenance work actions

**Files Modified:**
- src/components/ChecklistModal/ChecklistModal.tsx
- src/components/ChecklistModal/ChecklistModal.css
- src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx
- src/pages/PreventiveMaintenance/PreventiveMaintenance.css

**Summary:**
- Added bottom-of-work actions for Under Review maintenance work: Move to Working (with confirmation) and Mark Completed.
- Styled the confirmation and Cancel controls with the application primary colour.
- Grouped PM requests from mobile by station, including station-level Accept all / Reject all actions and table bulk actions.
- Expanded the PM request mock data and retained mobile-request metadata while displaying its work status as Unassigned.

---

## Commit: 0e1bfae
**Date:** 2026-09-09 12:54:49 +0530
**Message:** feat: render Work Template as chip with +N counter and installation hover card

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx
- src/utils/policyManagement.ts

**Summary:**
Updated the "Work Template" column in the Preventive Maintenance policies table:
1. **Chip Display & Multi-Template Support:**
   - Rendered the primary work template title in a styled tag chip (`#f5f5f5` background, `#374151` text, `#d9d9d9` border).
   - If a policy has multiple work templates (e.g. from `assetCarePlan`), displays a `+1` (or `+N`) count tag next to the primary template chip.
2. **Installation Module Hover Card:**
   - On hover over either the template chip or the `+N` badge, displays a styled card matching the installation module table's charger details hover design (`#f8f9fa` panel, `#333` bold header, individual white sub-cards with template title, work description, and frequency, and total footer count).
3. **Multi-Template Policy Creation:**
   - Updated policy save logic so adding multiple work rows in the PM Policy modal creates a single unified policy storing all items in `assetCarePlan`.
   - Added sample multiple work items to initial mock policies (`POL-002` with 2 templates and `POL-005` with 2 templates) to demonstrate the feature out of the box.
4. **Filtering & Sorting:**
   - Updated the column filter and sorter to evaluate all associated templates on each policy.
5. TypeScript check (`tsc --noEmit`) verified with zero errors.

---

## Commit: c090138
**Date:** 2026-09-09 12:50:53 +0530
**Message:** style: remove helper descriptions under narrow fields

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Removed the helper/hint text (`Options: All, AC, DC` and `Options: All + OEMs from Master Data`) from beneath the Select dropdown fields in the "Narrow it further" section of the policy modal.

---

## Commit: 5361cfd
**Date:** 2026-09-09 12:50:08 +0530
**Message:** feat: display actual policy names and format dates in existing policies table

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Updated the Existing Policies table in the Coverage Preview panel:
1. **Actual Policy Names:**
   - Dynamically resolves policy names from `existingPolicies` matching the condition criteria (charger type & OEM).
   - Falls back to realistic descriptive names (`Global default PM Policy`, `DC Fast Charger General PM`, `Exicom — Tamil Nadu AMC`, `AC Charger Fleet Maintenance`) instead of generic placeholder names (`Policy 1`, `Policy 2`, etc.).
   - Increased the `Policy Name` column width to 170px to comfortably fit descriptive names.
2. **Standard Application Date Format:**
   - Formatted the `Created Date` column using `dayjs(text).format('D MMM YYYY')` (e.g., `10 May 2024`, `18 Jun 2024`, `1 Jul 2024`, `12 Aug 2024`) to match the standard date format across the application.
3. TypeScript check (`tsc --noEmit`) verified with zero errors.

---

## Commit: dbcfe1a
**Date:** 2026-09-09 12:47:29 +0530
**Message:** feat: make Coverage Preview card compact, update label, and style existing policies table

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx
- src/pages/MasterData/PolicyTab.css

**Summary:**
Polished the Coverage Preview section and table to match the reference image:
1. **Compact Metric Card:**
   - Reduced padding and inner vertical spacing (`padding: '10px 16px'`, `marginBottom: 12px`, `borderRadius: 6px`).
   - Adjusted metric font size to `20px` with `lineHeight: 1.1` and title margin to `6px`.
   - Updated the right metric label: removed `(new)` and changed text to `Charger covered by this policy`.
2. **Existing Policies Table:**
   - Added `bordered` prop to `<Table>` to include column borders matching the design image.
   - Styled `.coverage-preview-table` in `PolicyTab.css` with clean border color `#e2e8f0`, subtle row borders `#f1f5f9`, and `#f8fafc` header background.
3. TypeScript check (`tsc --noEmit`) verified with zero errors.

---

## Commit: 4e8e721
**Date:** 2026-09-09 12:44:47 +0530
**Message:** feat: add Coverage Preview and Existing Policies table below Narrow it further

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Added the Coverage Preview card and Existing Policies table below "Narrow it further" in the policy creation modals matching the design specification:
1. **Coverage Preview Card:**
   - Displays "Chargers affected by this policy" and "Covered by this policy (new)" side-by-side with large prominent counts in a light blue styled card with vertical separator.
   - Reactively computes charger counts based on selected Charger Type and OEM / Make narrowing rules (defaulting to 18 / 18).
2. **Existing Policies Table:**
   - Displays dynamic hierarchy heading: `Existing policies at this hierarchy (India > South > Tamil Nadu)`.
   - Table columns: `#`, `Policy Name`, `Charger Type`, `OEM / Make`, `Effective Coverage` (with bold count in parentheses), and `Created Date`.
   - Includes policies demonstrating narrowing precedence (All/All, DC/All, DC/Exicom, AC/All).
3. **Helper Labels:**
   - Added hint text (`Options: All, AC, DC` and `Options: All + OEMs from Master Data`) under the respective Select inputs in the "Narrow it further" section.
4. TypeScript check (`tsc --noEmit`) verified with zero errors.

---

## Commit: 37fedea
**Date:** 2026-09-09 12:40:25 +0530
**Message:** fix: align Work, Frequency, and Template fields on same row in Create PM Policy modal

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Fixed alignment in the "Add work to policy" table inside the Create / Edit PM Policy modal:
1. Removed the redundant `Policy Name` header and column cell (which previously showed a dash `—`), ensuring the 3-column grid directly maps to `Work`, `Frequency`, and `Template`.
2. Restored `Select Work Template` onto the same row alongside `Work` descriptions and `Frequency in months`.
3. TypeScript check (`tsc --noEmit`) verified with zero errors.

---

## Commit: 321f878
**Date:** 2026-09-09 11:14:56 +0530
**Message:** feat: format Created At date in policy tables

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Formatted the 'Created At' / 'Created Date' columns across policy tables:
1. Updated Approver and Assignee policy table column header to `Created At` and formatted date values using `dayjs(val).format('D MMM YYYY')` (e.g. `15 Jan 2026`).
2. Updated Preventive Maintenance policy table column to format dates with `dayjs(val).format('D MMM YYYY')`.
3. Adjusted column width to 130px to cleanly accommodate formatted dates.
4. TypeScript check (`tsc --noEmit`) verified with zero errors.

---

## Commit: 78f7bc9
**Date:** 2026-09-09 11:13:01 +0530
**Message:** feat: remove Duplicate action from policy tables

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Removed the Duplicate action button from the Actions column in both policy tables:
1. Removed `Duplicate Policy` button from `pmPolicyColumns` (Approver and Assignee policy table) and adjusted column width from 130px to 90px.
2. Removed `Duplicate Policy` button from `maintenancePolicyColumns` (Preventive Maintenance policy table) and adjusted column width from 130px to 90px.
3. Cleaned up unused `faClone` icon import.
4. TypeScript check (`tsc --noEmit`) verified with zero errors.

---

## Commit: 107f540
**Date:** 2026-09-09 11:11:19 +0530
**Message:** feat: implement Approver and Assignee policy sort, search, and filter matching specification

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Implemented sorting, text search, and multi-select filtering for the Approver and Assignee policy table according to specification:
1. **Search:**
   - **Policy Name:** Text search dropdown filter on the column header with partial matching and integrated into global search bar (`filteredPmPolicies`).
2. **Sort:**
   - **Work Type:** Ascending / Descending sorter based on appliesTo work types.
   - **Created Date:** Chronological Ascending / Descending sorter on the newly added Created Date column.
3. **Filter:**
   - **Work Type:** Multi-select checkbox filter for 'Preventive Maintenance', 'Reactive Maintenance', and 'Both'.
   - **Hierarchy:** Multi-select checkable tree filter across hierarchy levels and paths.
   - **Charger Type:** Multi-select checkbox filter for 'All', 'AC', and 'DC'.
   - **OEM / Make:** Searchable multi-select filter featuring 'All' + Master Data OEMs ('ABB', 'Exicom', 'TellusPower', 'Delta', 'Tritium', etc.).
   - **Approver:** Multi-select filter across configured Primary / Secondary Approvers with `filterSearch: true`.
   - **Team Lead:** Multi-select filter across configured Team Lead users with `filterSearch: true`.
   - **Assignee:** Multi-select filter across configured Assignee users with `filterSearch: true`.
4. TypeScript check (`tsc --noEmit`) verified with zero errors.

---

## Commit: 8cb64d4
**Date:** 2026-09-09 11:06:34 +0530
**Message:** feat: implement PM policy sort, search, and filter matching specification

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
Implemented sorting, text search, and multi-select filtering for the Preventive Maintenance (PM) policy table according to specifications:
1. **Search:**
   - **Policy Name:** Text search dropdown filter on the column header and integrated into the global search bar.
   - **Work Name:** Text search dropdown filter on the column header and integrated into the global search bar.
2. **Sort:**
   - **Work Type:** Ascending / Descending sorter.
   - **Frequency:** Numeric month-based Ascending / Descending sorter.
   - **Created Date:** Chronological Ascending / Descending sorter.
3. **Filter:**
   - **Work Type:** Multi-select checkbox filter for 'Station' and 'Charger'.
   - **Hierarchy:** Multi-select checkable tree filter across hierarchy levels and paths.
   - **Charger Type:** Multi-select checkbox filter for 'All', 'AC', and 'DC'.
   - **OEM / Make:** Searchable multi-select filter featuring 'All' + Master Data OEMs ('ABB', 'Exicom', 'TellusPower', 'Delta', 'Tritium', etc.).
   - **Work Template:** Searchable multi-select checkbox filter across all active PM policy and system templates.
4. TypeScript check (`tsc --noEmit`) passed with zero errors.

---

## Commit: 40e4fdf
**Date:** 2026-09-09 11:03:45 +0530
**Message:** feat: render Primary Approver as dark blue chip and Secondary Approver as light blue chip in policies table

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx
- src/utils/policyManagement.ts

**Summary:**
1. Updated "Primary / Secondary Approver" column in the Master Data Policies table (Approver and Assignee subtab):
   - Primary Approver is now rendered as a dark blue solid chip (`#1890ff`, white text, 4px border-radius, `.policy-lead-tag`) with an informative hover tooltip ("Primary: [Name]").
   - Secondary Approver is now rendered as a light blue chip (`#e6f7ff`, blue text `#1890ff`, 1px solid `#91d5ff`, 4px border-radius, `.policy-assignee-tag`) with an informative hover tooltip ("Secondary: [Name]").
   - Handled cases where either or both approvers are assigned, falling back to an em dash ('—') if neither is present.
2. Expanded the column width to 250px to comfortably accommodate both chips.
3. Enhanced the column filter dropdown to search across both primary and secondary approver names.
4. Added secondary approver assignments across the `INITIAL_PM_POLICIES` dataset in `src/utils/policyManagement.ts`.
5. Bumped `POLICY_STORAGE_KEY` to `'approver-policies-v8'` and updated the auto-migration `useEffect` in `PolicyTab.tsx` to automatically sync and upgrade any stored policies that lacked secondary approvers.
6. TypeScript check (`tsc --noEmit`) passed with zero errors.

---

## Commit: 1fa0f06
**Date:** 2026-09-09 11:01:46 +0530
**Message:** fix: restore dark blue and light blue tag colors in MasterData policy table by overriding table tag reset

**Files Modified:**
- src/pages/MasterData/MasterDataPage.css
- src/pages/MasterData/PolicyTab.css
- src/pages/MasterData/PolicyTab.tsx

**Summary:**
1. Identified root cause of tag colors not appearing in the table: `.master-data-page .ant-table .ant-tag` in `MasterDataPage.css` was resetting all table tag backgrounds to grey (`#f5f5f5 !important`) and text to (`#666666 !important`), overriding inline styles.
2. Updated `MasterDataPage.css` selector to exclude policy lead tags, assignee tags, more counter tags, and colored tags (`:not(.policy-lead-tag):not(.policy-assignee-tag):not(.policy-more-tag):not([color]):not(.ant-tag-blue)`).
3. Added dedicated high-specificity CSS classes in `PolicyTab.css` with `!important` rules:
   - `.policy-lead-tag`: Solid dark blue background (`#1890ff`), white text (`#ffffff`), 1px solid `#1890ff`, 4px border-radius.
   - `.policy-assignee-tag`: Light blue background (`#e6f7ff`), blue text (`#1890ff`), 1px solid `#91d5ff`, 4px border-radius.
   - `.policy-more-tag`: Subtle grey background (`#f0f0f0`), grey text (`#666666`), 1px solid `#d9d9d9`, 4px border-radius.
4. Added `className="policy-lead-tag"`, `className="policy-assignee-tag"`, and `className="policy-more-tag"` to the `<Tag>` components in `PolicyTab.tsx` (Team Lead column, Assignee column, and `renderPolicyTags`).
5. Verified clean TypeScript compile check (`tsc --noEmit`) with 0 errors.

---

## Commit: d40b0fb
**Date:** 2026-09-09 10:58:30 +0530
**Message:** feat: sync and update Approver and Assignee table with complete 11 Installation dataset records and auto-migration

**Files Modified:**
- src/pages/MasterData/PolicyTab.tsx
- src/utils/policyManagement.ts

**Summary:**
1. Identified root cause of the table not reflecting the updated Team Lead and Assignee badges: the browser's localStorage previously cached an earlier state before leadAssignee was introduced, causing the fallback logic to render empty assignee dashes ('—') and legacy names.
2. Bumped `POLICY_STORAGE_KEY` to `'approver-policies-v7'` and added legacy cache cleanup for older storage keys.
3. Added an automatic migration `useEffect` in `PolicyTab.tsx` that inspects stored policies and immediately syncs / updates them to `INITIAL_PM_POLICIES` if `leadAssignee` is missing or outdated.
4. Populated all 11 policy rows in `INITIAL_PM_POLICIES` matching the exact sequence and assignments from the user's Installation module screenshot (`media_1788930854838.png`):
   - Row 1: Lead `Sarah Johnson`, Assignees `Mike Chen`, `Emma Davis`
   - Row 2: Lead `David Wilson`, Assignees `Lisa Rodriguez`
   - Row 3: Lead `Alex Thompson`, Assignees `Maria Garcia`, `John Smith` (+1 `Anna Lee` tooltip)
   - Row 4: Lead `Dr. Michael Chang`, Assignees `Nurse Sarah Park`
   - Row 5: Lead `Carlos Mendez`, Assignees `Sophie Turner`, `Ryan Adams`
   - Row 6: Lead `Tom Anderson`, Assignees `Jessica Kim`
   - Row 7: Lead `Amanda Foster`, Assignees `Daniel Lee`, `Rachel Green`
   - Row 8: Lead `Kevin Martinez`, Assignees `Lisa Wang`
   - Row 9: Lead `Mark Johnson`, Assignees `Patricia Davis`, `Steve Wilson` (+1 `Karen Brown` tooltip)
   - Row 10: Lead `Ivy Nguyen`, Assignees `—`
   - Row 11: Lead `Zoe Martin`, Assignees `—`
5. Updated `POLICY_APPROVER_OPTIONS` with missing team members (`Ivy Nguyen`, `Zoe Martin`, `Karen Brown`).
6. Added explicit `dataIndex: 'leadAssignee'` and `dataIndex: 'assignee'` to table columns with `ellipsis: { showTitle: false }`.
7. Verified with TypeScript compile check (`tsc --noEmit`) with 0 errors.

---

## Commit: efc3ec5
**Date:** 2026-09-09 10:49:43 +0530
**Message:** feat: ensure dark blue leads are in Team Lead column and assignees in Assignee column

**Files Modified:**
- 
- 

**Summary:**
1. In Master Data Policies (Approver and Assignee subtab), ensured the dark blue lead badges appear in the Team Lead column, and light blue badges appear in the Assignees column.
2. If leadAssignee is not explicitly set, the column automatically extracts the first assignee as the lead (dark blue badge) and leaves the rest in the Assignee column (light blue badges), eliminating duplicate tags.
3. Updated INITIAL_PM_POLICIES mock data to include realistic team leads (Sarah Johnson, David Wilson, Alex Thompson, Dr. Michael Chang) and associated assignees matching the Installation module dataset.
4. Expanded POLICY_APPROVER_OPTIONS with all team member names and bumped POLICY_STORAGE_KEY to 'approver-policies-v5' for clean cache synchronization.
5. Added 4px border-radius to match the screenshot tags. TypeScript check and Vite build passed with zero errors.

---

## Commit: 7961f1e
**Date:** 2026-09-09 10:38:56 +0530
**Message:** feat: style Team Lead and Assignee columns in Approver and Assignee table to match Installation module

**Files Modified:**
- 

**Summary:**
Updated Team Lead and Assignee column rendering in Master Data Policies tab (Approver and Assignee subtab) to match the Installation module UI:
1. Team Lead column now renders a solid blue tag ( background, white text, 13px font, 20px height, ellipsis for long names) when assigned, or an em dash ('—') when unassigned.
2. Assignee column now renders the first 2 assignees as light blue tags ( background,  text,  border). If more assignees are assigned, it renders a  badge with an interactive Tooltip displaying the remaining assignees on hover.
3. Expanded Assignee column width to 220px to comfortably fit the badges.
4. TypeScript check and Vite build passed with zero errors.

---

## Commit: 825ecf6
**Date:** 2026-09-09 10:23:35 +0530
**Message:** feat: update Policy Coverage Preview modal to remove extra metric cards and display items as table

**Files Modified:**
- 
- 

**Summary:**
Updated Policy Coverage Preview modal:
1. Removed 'Coverage Health' metric card from Preventive Maintenance view (retaining Total Chargers, AC Coverage, DC Fast Coverage).
2. Removed 'Routing Status' and 'Unassigned Gaps' metric cards from Approver and Assignee view (retaining Total Stations, Active Policies).
3. Matched top metric cards styling, layout, borders, and hover effects with the application's summary cards.
4. Converted OEM and Hierarchy views from card grids into clean Ant Design tables with column headers, status/gap indicators, and fixed summary rows with totals.
5. Production TypeScript type check and Vite build passed cleanly.

---

## Commit: 376604f
**Date:** 2026-09-08 12:17:10 +0530
**Message:** feat: add Policy Name field to PM policy config in modal, table, and work list

**Files Modified:**
- `src/utils/policyManagement.ts`
- `src/pages/MasterData/PolicyTab.tsx`

**Summary:**
Added a Policy Name field to the PM Policy config in the Preventive Maintenance tab. Changes include: a new `policyName` optional field on the MaintenancePolicy interface, a required Policy Name input at the top of the Create/Edit PM Policy modal, pre-population of the field when editing (falls back to work name for legacy records), saving policyName in both create and update handlers, a new Policy Name column in the Preventive Maintenance table (between # and Work Name), a Policy Name column header in the asset care plan work list inside the modal, and a read-only display of the policy name in each work row. Also widened getTextFilter signature to accept keyof MaintenancePolicy keys. TypeScript build clean.

---

## Commit: 8fbc00d
**Date:** 2026-09-03 13:09:33 +0530
**Message:** feat: remove hierarchy enforcement and add graduated Section/Checklist/Task buttons in work template builder

**Files Modified:**
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.css`

**Summary:**
Removed the RootStructureMode hierarchy enforcement that previously blocked mixing sections, checklists, and tasks at root level. Replaced the single bottom InlineAddButton with three graduated-height add buttons: Section (48px, tallest), Checklist (38px, medium), Task (28px, smallest). All buttons use the existing pink dashed border style. Section cards now show Checklist + Task add buttons inside. Checklist cards show a Task add button. Insert slots now appear between ALL root-level items. STRUCTURE_MODE_MESSAGES constant and all flatBlocksChecklist/checklistBlocksTask warnings removed. DnD reordering works freely for all item types. TypeScript and Vite build both succeed.

---

## Commit: 58fea53
**Date:** 2026-08-27 13:41:27 +0530
**Message:** Show only person names in approver and assignee pickers.

**Files Modified:**
- `src/components/ChecklistModal/ChecklistModal.tsx`
- `src/components/IssueWorkModal/IssueWorkModal.tsx`
- `src/components/PMPolicyManagementModal/PMPolicyManagementModal.tsx`
- `src/pages/MasterData/PolicyTab.tsx`
- `src/utils/policyManagement.ts`

**Summary:**
Restricted Approver, Team Lead, and Assignee dropdowns to person names only by removing Pre-assigned suffixes, contractor teams, and role labels. Production tsc && vite build succeeded.

---

## Commit: 9fc593b
**Date:** 2026-08-27 13:32:36 +0530
**Message:** Trim Master Data and PM template seeds and add Contentsquare tracking.

**Files Modified:**
- `.gitignore`
- `package.json`
- `package-lock.json`
- `src/index.tsx`
- `src/pages/MasterData/MasterDataPage.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`

**Summary:**
Reduced Master Data Template to 5 rows (3 PM + 2 Installation) and Preventive Maintenance to 7 works using only Monthly PM for EV Infra/Charger and Half yearly PM for HT Yard. Added Contentsquare/Hotjar tracking via @contentsquare/tag-sdk with tag ID 5388c37db3f71. Production tsc && vite build succeeded.

---

## Commit: aad1aeb
**Date:** 2026-08-27 12:35:59 +0530
**Message:** Align approver and assignee labels and field order across PM and Master Data.

**Files Modified:**
- `src/components/ChecklistModal/ChecklistModal.tsx`
- `src/components/IssueWorkModal/IssueWorkModal.tsx`
- `src/pages/MasterData/PolicyTab.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- `src/pages/WorkManagement/WorkManagementPage.tsx`
- `src/utils/policyManagement.ts`

**Summary:**
Aligned Primary/Secondary Approver, Team Lead, and Assignee field order and labels across Issue Work, Checklist, Work Management, PM, and Master Data Policy. Policy section heading is now Approver and Assignee. Bumped policy/PM localStorage keys so seed data reloads cleanly. Production `tsc && vite build` succeeded.

---

## Commit: f2f1241
**Date:** 2026-08-26 16:20:21 +0530
**Message:** Polish PM bulk issue assignment and Charger Details filters.

**Files Modified:**
- `src/components/IssueWorkModal/IssueWorkModal.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.css`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`

**Summary:**
Added Priority beside Date Range in bulk Issue Selected Works, collapsed Selected works by default, renamed Work Status filter label to Field Request, and fixed Charger Details filter icon visibility in fixed table headers. Production `tsc && vite build` succeeded.

---

## Commit: a1321ff
**Date:** 2026-08-26 16:13:22 +0530
**Message:** Improve bulk Issue Selected Works modal for large selections.

**Files Modified:**
- `src/components/IssueWorkModal/IssueWorkModal.css`
- `src/components/IssueWorkModal/IssueWorkModal.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- `src/utils/policyManagement.ts`

**Summary:**
Redesigned the bulk Issue Selected Works modal with a collapsible searchable works table (remove rows, per-row template dropdown), wider layout, Secondary/Primary Approver fields, and real person names in assignment dropdowns. Bulk issue now persists per-item template selections. Production `tsc && vite build` succeeded.

---

## Commit: 3bd6011
**Date:** 2026-08-26 15:52:46 +0530
**Message:** Tighten PM View Work modal layout and Details panel.

**Files Modified:**
- `src/components/ChecklistModal/ChecklistModal.css`
- `src/components/ChecklistModal/ChecklistModal.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- `COMMIT_CHANGES.md`

**Summary:**
Made Details a 2-column grid from Charge Station onward (no field dividers), removed the document checklist card padding/border, and reduced View Work modal width to 70vw. Production `tsc && vite build` succeeded.

---

## Commit: d815faf
**Date:** 2026-08-26 15:38:59 +0530
**Message:** Expand PM work templates and create/issue flows with media remarks UX.

**Files Modified:**
- `public/images/pm/*`
- `src/components/ChecklistModal/ChecklistModal.css`
- `src/components/ChecklistModal/ChecklistModal.tsx`
- `src/components/IssueWorkModal/IssueWorkModal.css`
- `src/components/IssueWorkModal/IssueWorkModal.tsx`
- `src/data/evChargerPmWorkTemplate.ts`
- `src/data/htYardPmWorkTemplate.ts`
- `src/data/sowOmWorkTemplate.ts`
- `src/data/mockTemplateData.ts`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- `src/utils/workTemplateModel.ts`
- `src/utils/mediaRemarks.ts`
- related Master Data, Work Management, and policy/checklist util files
- `COMMIT_CHANGES.md`

**Summary:**
Added section → checklist → task hierarchy for EV Infra/Charger/HT Yard PM templates, Create Preventive Work empty-state modal, Issue Selected Works padding aligned to Create New PM Policy, PM demo media assets, and inline 2-line editable remarks under media. Production `tsc && vite build` succeeded.

---

## Commit: 260478d
**Date:** 2026-08-26 10:25:40 +0530
**Message:** Update COMMIT_CHANGES.md with final commit hash.

**Files Modified:**
- `COMMIT_CHANGES.md`

**Summary:**
Corrected the recorded short hash for the PM bulk-issue commit after amend.

---

## Commit: e69eebf
**Date:** 2026-08-26 10:25:19 +0530
**Message:** Add PM bulk issue selection and policy Make overflow tags.

**Files Modified:**
- `src/pages/MasterData/PolicyTab.css`
- `src/pages/MasterData/PolicyTab.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.css`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- `src/utils/policyManagement.ts`
- `COMMIT_CHANGES.md`

**Summary:**
Added first-column select-all on the Preventive Maintenance table so only in-policy unassigned works can be selected (others disabled), with bulk Issue Work for the selection. Added maintenance-policy matching helpers. Approver/PM policy Make columns now show a single tag plus +N overflow tooltip. Production `tsc && vite build` succeeded.

---

## Commit: 0ab929c
**Date:** 2026-08-26 08:21:15 +0530
**Message:** Stabilize template editing and add media remarks for PM work.

**Files Modified:**
- `src/components/ChecklistModal/ChecklistModal.css`
- `src/components/ChecklistModal/ChecklistModal.tsx`
- `src/components/IssueWorkModal/IssueWorkModal.tsx`
- `src/components/PMPolicyManagementModal/PMPolicyManagementModal.css`
- `src/components/PMPolicyManagementModal/PMPolicyManagementModal.tsx`
- `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
- `src/components/WorkDetailsModal/WorkDetailsModal.tsx`
- `src/data/sowOmWorkTemplate.ts`
- `src/pages/MasterData/MasterDataPage.css`
- `src/pages/MasterData/MasterDataPage.tsx`
- `src/pages/MasterData/PolicyTab.css`
- `src/pages/MasterData/PolicyTab.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- `src/pages/RoleManagement/RoleManagement.tsx`
- `src/pages/Settings/SettingsPage.tsx`
- `src/pages/TemplateBuilder/SortableChecklistItem.tsx`
- `src/pages/TemplateBuilder/TemplateBuilderPage.css`
- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- `src/pages/WorkManagement/WorkManagementPage.tsx`
- `src/utils/checklistDataTypes.ts`
- `src/utils/mediaRemarks.ts`
- `src/utils/policyManagement.ts`
- `src/utils/workTemplateModel.ts`

**Summary:**
Moved Policy from Settings into Master Data, fixed work-template inline heading edits so layout no longer jumps, and added per-attachment media remarks (including single media, up to 20 slots). Seeded EV Infra PM evidence with 3-photo and document remark examples and example attachments in View Work. Fixed `getPolicyNarrowValues` typing for optional maintenance-policy conditions. Production `tsc && vite build` succeeded.

---

## Commit: 7c71ae7
**Date:** 2026-08-25 16:40:45 +0530
**Message:** Update PM policy history and geo-fence warning UI.

**Files Modified:**
- `src/components/ChecklistModal/ChecklistModal.css`
- `src/components/ChecklistModal/ChecklistModal.tsx`
- `src/components/HierarchyLevelsField/HierarchyLevelsField.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- `src/pages/Settings/PolicyTab.tsx`
- `src/utils/policyManagement.ts`

**Summary:**
Added PM frequency edit history with a blue indicator and example row, simplified the Preventive Maintenance geo-fence warning to a 100 m radius, aligned the retry button with the application primary color, and included the pending checklist, hierarchy, and PM policy updates. Production `tsc && vite build` succeeded.

---

## Commit: d625a1b
**Date:** 2026-08-25 15:00:16 +0530
**Message:** Rebuild EV Infra PM checklists and move policy into Settings.

**Files Modified:**
- `src/components/ChecklistModal/ChecklistModal.css`
- `src/components/ChecklistModal/ChecklistModal.tsx`
- `src/components/HierarchyLevelsField/HierarchyLevelsField.css`
- `src/components/HierarchyLevelsField/HierarchyLevelsField.tsx`
- `src/components/HierarchyLevelsField/index.ts`
- `src/components/WorkDetailsModal/WorkDetailsModal.tsx`
- `src/data/mockTemplateData.ts`
- `src/data/sowOmWorkTemplate.ts`
- `src/pages/ChargingStations/AddChargingStationPage.tsx`
- `src/pages/MasterData/MasterDataPage.css`
- `src/pages/MasterData/MasterDataPage.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.css`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- `src/pages/ProjectDetail/data/mockData.ts`
- `src/pages/Settings/PolicyTab.css`
- `src/pages/Settings/PolicyTab.tsx`
- `src/pages/Settings/SettingsPage.tsx`
- `src/pages/TemplateBuilder/TemplateBuilderPage.css`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- `src/utils/policyManagement.ts`
- `src/utils/templateChecklistGroups.ts`
- `src/utils/workTemplateModel.ts`

**Summary:**
Rebuilt Preventive Maintenance for EV Infra (TMP010) as 47 Monthly PM checklists with heading-only Instruction tasks, contained Long Text fields, and un-nested fill-mode follow-ups. Moved policy configuration to Settings with hierarchy targeting. Production `tsc && vite build` succeeded.

---

## Commit: 11a88b8
**Date:** 2026-08-24 16:10:14 +0530
**Message:** Add a dedicated assignee after Approver 2 on Approver and Assignee policies.

**Files Modified:**
- `src/components/ChecklistModal/ChecklistModal.css`
- `src/components/ChecklistModal/ChecklistModal.tsx`
- `src/components/PMPolicyManagementModal/PMPolicyManagementModal.tsx`
- `src/pages/MasterData/MasterDataPage.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- `src/utils/policyManagement.ts`

**Summary:**
Added a required Assignee selector after Approver 2 on Approver and Assignee policies, with table, search, and seed data support. Also numbered checklist tasks in the execution view and kept PM checklist edits from closing the modal. Production `tsc && vite build` succeeded.

---

## Commit: 374cbf5
**Date:** 2026-08-24 16:01:18 +0530
**Message:** Split Master Data Policy into PM and approver tabs.

**Files Modified:**
- `policy-management-wireframe.html`
- `src/components/ChecklistModal/ChecklistModal.css`
- `src/components/ChecklistModal/ChecklistModal.tsx`
- `src/components/WorkDetailsModal/WorkDetailsModal.tsx`
- `src/data/mockTemplateData.ts`
- `src/data/sowOmWorkTemplate.ts`
- `src/pages/MasterData/MasterDataPage.css`
- `src/pages/MasterData/MasterDataPage.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`
- `src/utils/policyManagement.ts`

**Summary:**
Split Master Data Policy into Preventive Maintenance and Approver and Assignee sub-tabs, restoring the original PM frequency/template editor beside hierarchy-based approver policies. Also kept EV Infra Yes-path media tasks visible in checklists and templates. Production `tsc && vite build` succeeded.

---

## Commit: 7d9392f
**Date:** 2026-08-24 15:27:21 +0530
**Message:** Add EV Infra PM checklist to work and preventive-maintenance mock data

**Files Modified:**
- `src/components/ChecklistModal/ChecklistModal.tsx`
- `src/components/PMPolicyManagementModal/PMPolicyManagementModal.tsx`
- `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
- `src/components/WorkDetailsModal/WorkDetailsModal.tsx`
- `src/data/mockTemplateData.ts`
- `src/data/sowOmWorkTemplate.ts`
- `src/pages/MasterData/MasterDataPage.css`
- `src/pages/MasterData/MasterDataPage.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- `src/pages/ProjectDetail/data/mockData.ts`
- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- `src/pages/WorkManagement/WorkManagementPage.tsx`
- `src/utils/policyManagement.ts`
- `src/utils/templateChecklistGroups.ts`
- `src/utils/workTemplateModel.ts`

**Summary:**
Added Preventive Maintenance for EV Infra as the first mock work in Preventive Maintenance and Work Management, and open it with Yes/No radios plus Yes-linked remarks from the Monthly PM template. Also aligned work-template runtime, checklist reveal, and policy-management Master Data changes. Production `tsc && vite build` succeeded.

---

## Commit: 9f9e0d6
**Date:** 2026-08-24
**Message:** Change SOW O&M photo fields from dataType image to media

**Files Modified:**
- `src/data/sowOmWorkTemplate.ts`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
- `src/utils/workTemplateModel.ts`
- `src/utils/checklistDataTypes.ts`
- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`
- `src/pages/ProjectDetail/ProjectDetail.tsx`
- `src/pages/ProjectDetail/views/ListView.tsx`

**Summary:**
Updated generated SOW O&M checklist template photo fields to use `dataType: 'media'` instead of `dataType: 'image'`.
Added `media` support in the web builder/presentation layer (palette, read-only preview, upload controls, and checklist data-type options/colors) and treated media uploads like images in project detail list rendering.

---

## Commit: 16db62a
**Date:** 2026-08-24
**Message:** Remove 'Checklist' label from section cards in preview and edit mode

**Files Modified:**
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`

**Summary:**
Removed the small redundant "Checklist" badge (`work-section-label` div) that appeared above every section heading in both the preview canvas and the editable section card. The section title alone is sufficient.

---

## Commit: 279b57b
**Date:** 2026-08-24
**Message:** Wire SOW O&M checklist data into Preventive Maintenance for EV Infra template

**Files Modified:**
- `src/data/mockTemplateData.ts`
- `src/data/sowOmWorkTemplate.ts`

**Summary:**
Replaced the old flat 92-task list for "Preventive Maintenance for EV Infra" in `mockTemplateData.ts` with `SOW_OM_WORK_TASKS` — the full 15-section checklist structure (83 visual-check rows with conditional Remarks and Photo tasks). Updated `noOfChecklistGroups` from 1 to 15 to match.

---

## Commit: 2cc0b7d
**Date:** 2026-08-24
**Message:** Remove right-side Field Settings panel from WorkTemplateCanvas

**Files Modified:**
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.css`

**Summary:**
Removed the entire right-hand `<aside>` palette/settings panel from `WorkTemplateCanvas`. The canvas now fills the full available width. Cleaned up the `rightPanel` useState and all `setRightPanel` call sites that were wired to the removed panel. TypeScript compiles clean with no errors.

---

### Commit: `df6423b`
- **Date**: Mon Aug 24 12:44:24 2026 +0530
- **Message**: `feat: add read-only template fields and full-width Duplicate in Field Settings`
- **Files Modified**:
  - `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
  - `src/data/mockTemplateData.ts`
  - `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
  - `src/utils/templateChecklistGroups.ts`
  - `src/utils/workTemplateModel.ts`
- **Summary**: Work Template Builder can mark short text, long text, and media as read-only template content; Field Settings removes Delete and uses a full-width Duplicate action. Checklist runtime honors `isReadOnly` / `readOnlyMode`.

---

### Commit: `0961376`
- **Date**: Sun Aug 23 16:37:01 2026 +0530
- **Message**: `docs: update COMMIT_CHANGES.md for PM policy and master data commit`
- **Files Modified**:
  - `COMMIT_CHANGES.md`
- **Summary**: Logged commit `17b0a82` in COMMIT_CHANGES.md.

---

### Commit: `17b0a82`
- **Date**: Sun Aug 23 16:36:54 2026 +0530
- **Message**: `feat: PM frequency months input, charger AC input voltage, drop unassigned work age`
- **Files Modified**:
  - `src/components/PMPolicyManagementModal/PMPolicyManagementModal.tsx`
  - `src/pages/MasterData/MasterDataPage.css`
  - `src/pages/MasterData/MasterDataPage.tsx`
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- **Summary**: PM Policy maintenance frequency uses numeric months input with legacy label parsing; OEMs/Brands optional on policies; charger master data modal adds AC Input Voltage (V) field with 5-column specs grid; Preventive Maintenance table removes Unassigned Work Age column.

---

### Commit: `49b9e31`
- **Date**: Sat Aug 22 07:53:10 2026 +0530
- **Message**: `feat: replace Yes/No with editable Radio, sticky settings panel, drop sub-task DnD`
- **Files Modified**:
  - `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
  - `src/pages/TemplateBuilder/TemplateBuilderPage.css`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
  - `src/utils/workTemplateModel.ts`
- **Summary**: Removed Yes/No from the Add field palette in favor of Radio with addable options; renamed palette section Input → Data type; made the right settings/palette panel sticky while scrolling; removed Insert sub-task DnD drop targets.

---

### Commit: `78f0c34`
- **Date**: Fri Aug 21 15:48:38 2026 +0530
- **Message**: `docs: log today's commits README in COMMIT_CHANGES.md`
- **Files Modified**:
  - `COMMIT_CHANGES.md`
  - `README_COMMITS_2026-08-21.md`
- **Summary**: Recorded the today's-commits README entry in COMMIT_CHANGES.md and expanded that README to include its own commit hash.

---

### Commit: `ed5bffa`
- **Date**: Fri Aug 21 15:47:56 2026 +0530
- **Message**: `docs: add README of all commits made on 2026-08-21`
- **Files Modified**:
  - `README_COMMITS_2026-08-21.md`
- **Summary**: Added README listing all commits from 21 August 2026 with hashes, times, messages, files, and day themes.

---

### Commit: `cd79aa6`
- **Date**: Thu Aug 21 15:46:15 2026 +0530
- **Message**: `feat: switch Work template Preview to in-page view instead of modal`
- **Files Modified**:
  - `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`
- **Summary**: Replaced the Preview modal with an in-page preview mode that uses the same read-only canvas layout as after Save. Preview does not mutate or save template data; Save Template stays available, and Exit Preview returns to edit mode.

---

### Commit: `e867748`
- **Date**: Thu Aug 21 15:43:58 2026 +0530
- **Message**: `feat: Cognito-style When conditions and Yes/No radio UX in Work template builder`
- **Files Modified**:
  - `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
  - `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
  - `src/utils/templateChecklistGroups.ts`
  - `src/utils/workTemplateModel.ts`
- **Summary**: Added Cognito-style When condition rows (field / is|is not / datatype-aware value, + AND, delete) stacked vertically with app primary colors. Value options follow the selected field datatype (Yes/No, Pass/Fail choices, free text, etc.). Yes/No fields render as radio buttons; Sub-task removed from Add field palette. Preview visibility evaluates multi-condition AND logic including is_not.

---

### Commit: `cfbfcf6`
- **Date**: Thu Aug 21 15:08:52 2026 +0530
- **Message**: `feat: remove Label and Choices from right-side settings panel - both are now inline-editable on the canvas`
- **Files Modified**:
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- **Summary**: Removed the Label input and Choices/options editing block from the right-side FieldSettingsPanel. Both are already editable inline directly on the canvas cards (click to edit label, input boxes for options). The settings panel now only shows the logic controls (Data Type, Selection Type, Style, Layout, Default Value, Help Text, Show/Require/Read-Only logic, Custom Error, Protect field).

---

### Commit: `9e723ca`
- **Date**: Thu Aug 21 15:06:41 2026 +0530
- **Message**: `feat: Cognito Forms parity for WorkTemplateCanvas - inline toolbar, clickable Add buttons, clipboard support`
- **Files Modified**:
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
- **Summary**: Implemented Cognito Forms-style functionality in the Work Template Canvas. Added an inline action toolbar (Cut/Copy/Delete/Insert/Paste/Shrink/Grow) that appears above a selected field/task/section on the canvas. Added clickable "+" InlineAddButton at the bottom of each task, section, and the form itself — allowing fields to be added without dragging from the palette. Added clipboard state so Cut/Copy/Paste works across the builder. Build passes with 0 TypeScript errors.

---

### Commit: `0904454`
- **Date**: Fri Aug 21 14:05:47 2026 +0530
- **Message**: `Render Yes/No radio buttons for Boolean tasks and mark conditional sub-tasks as optional in Work Template Builder`
- **Files Modified**:
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- **Summary**: Rendered Yes/No Radio.Group buttons for Boolean tasks in Work Template Builder and updated conditional branch headers to clarify that conditional sub-tasks are optional.

---

### Commit: `c33cfe5`
- **Date**: Fri Aug 21 14:02:03 2026 +0530
- **Message**: `Remove Do after task linking and sidebar hint text from Work Template Builder`
- **Files Modified**:
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
  - `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
- **Summary**: Removed the "Do after" task linking selection and tag rendering from Work Template Builder canvas and checklist task items, and removed the sidebar hint instruction text.

---

### Commit: `4ae8b2d`
- **Date**: Fri Aug 21 10:35:15 2026 +0530
- **Message**: `Integrate PM Policy tab into Master Data, remove PM Policies button from PM page, native FormEngine UI, and User Management Work Pre-Assignment tree & multi-select controls`
- **Files Modified**:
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
- **Summary**: Centralized PM Policy management into Master Data Policy tab, removed PM Policies trigger button & modal from Preventive Maintenance header, updated User Management table Work Pre-Assignment column with Installation table circular info badge + popover card, updated Add User modal with Asset Category radio buttons, multi-select dropdowns for OEMs/Spares (single line with responsive +N overflow), and checkboxed Hierarchy Tree dropdown.

---

### Commit: `c1bbed1`
- **Date**: Thu Aug 20 11:18:43 2026 +0530
- **Message**: `Refine Work Template Builder drag-and-drop canvas, Add field sidebar, and align page padding to 24px`
- **Files Modified**:
  - `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
  - `src/data/mockTemplateData.ts`
  - `src/pages/MasterData/MasterDataPage.tsx`
  - `src/pages/TemplateBuilder/TemplateBuilderPage.css`
  - `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
  - `src/utils/checklistDataTypes.ts`
  - `src/utils/templateChecklistGroups.ts`
  - `src/utils/workTemplateModel.ts`
- **Summary**: Refined Work Template Builder canvas layout, drag-and-drop field insertion, Add field sidebar with LAYOUT and INPUT categories, and aligned page padding to 24px to match app UI layout standard.

---

### Commit: `73de514`
- **Date**: Mon Aug 17 10:28:00 2026 +0530
- **Message**: `Add commit changes recording rule and COMMIT_CHANGES.md log`
- **Files Modified**:
  - `AGENTS.md`
  - `.agents/rules/commit_recording.md`
  - `COMMIT_CHANGES.md`
- **Summary**: Established workspace rule to record all commit details in `COMMIT_CHANGES.md` for every commit in every project.

---

### Commit: `9884c9cd6906c01345302acd74db7cd8f67150be`
- **Date**: Mon Aug 17 10:26:09 2026 +0530
- **Message**: `Add Approved status, mock rows, and green tag color to Status column in Charger Requests table`
- **Files Modified**:
  - `src/pages/Inventory/Inventory.tsx`
- **Summary**: Updated `ChargerData` status type to include `'Approved'`, added `'Approved'` mock rows in `chargerRequestsData`, and rendered `'Approved'` with a green tag in the Status column.

---

### Commit: `c405c70664126e19f81a32048f3d3ae315551813`
- **Date**: Mon Aug 17 10:22:54 2026 +0530
- **Message**: `Add Draft project status, mock rows, and tag color rendering to Charger Requests table`
- **Files Modified**:
  - `src/pages/Inventory/Inventory.tsx`
- **Summary**: Added `'Draft'` project status option, added mock data rows with Draft status, and rendered Draft status tags with default gray styling in the Charger Requests table.

---

### Commit: `5b306d859858e013db131407a274e33e2833f7bd`
- **Date**: Fri Aug 14 15:25:08 2026 +0530
- **Message**: `Change Geo-fenced work access to Geo-fence override in Role Management`
- **Files Modified**:
  - `src/pages/RoleManagement/RoleDetail.tsx`
- **Summary**: Renamed permission label from `"Geo-fenced work access"` to `"Geo-fence override"` in Role Management.

---

### Commit: `7582fca59ebf73c05852821c7563d2a63c1dd622`
- **Date**: Fri Aug 14 11:41:23 2026 +0530
- **Message**: `Update report labels for Service and Preventive Maintenance in Role Management`
- **Files Modified**:
  - `src/pages/RoleManagement/RoleDetail.tsx`
- **Summary**: Updated report permission labels in Role Management to display `"Service maintenance monitoring report"` and `"Preventive maintenance monitoring report"`.

---

### Commit: `30a41f8c8220a639d9e06ccbfa39c46a61d1661a`
- **Date**: Fri Aug 14 10:49:01 2026 +0530
- **Message**: `Disable template edit in Preventive Maintenance details modal`
- **Files Modified**:
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- **Summary**: Passed `allowTemplateEdit={false}` to ChecklistModal in Preventive Maintenance to render template as read-only.

---

### Commit: `a2e5695baef2070a99626830e6f1e48e0af6e867`
- **Date**: Fri Aug 14 10:46:03 2026 +0530
- **Message**: `Disable template edit in Work Management details modal and enable template edit in Preventive Maintenance details modal`
- **Files Modified**:
  - `src/components/ChecklistModal/ChecklistModal.tsx`
  - `src/components/WorkDetailsModal/WorkDetailsModal.tsx`
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- **Summary**: Added `allowTemplateEdit` prop to `ChecklistModal` to control template editability per module.

---

### Commit: `693b59a8575b82fc287a2dcdc8830361e9e0168f`
- **Date**: Fri Aug 14 07:17:37 2026 +0530
- **Message**: `Align Work Details title left padding directly above description heading and remove divider line`
- **Files Modified**:
  - `src/components/ChecklistModal/ChecklistModal.css`
  - `src/components/ChecklistModal/ChecklistModal.tsx`
- **Summary**: Aligned modal header title and content left padding to 32px and removed bottom border line.

---

### Commit: `a7d7d881f65eca6fdbc0b1dd4287c95288a6c1d2`
- **Date**: Fri Aug 14 07:15:31 2026 +0530
- **Message**: `Position Lead and Assignee next to each other and add search input to Add Lead/Assignee dropdowns`
- **Files Modified**:
  - `src/components/ChecklistModal/ChecklistModal.tsx`
- **Summary**: Positioned Lead and Assignee adjacent to each other in work meta card and added search filter inputs inside Add Lead and Add Assignee popover menus.

---

### Commit: `4d2d868d4e882f1985d934fc0a26900174908264`
- **Date**: Fri Aug 14 07:12:43 2026 +0530
- **Message**: `Remove divider line below Work Details header and align header and content left padding`
- **Files Modified**:
  - `src/components/ChecklistModal/ChecklistModal.css`
  - `src/components/ChecklistModal/ChecklistModal.tsx`
- **Summary**: Removed header divider line and set consistent padding for Work Details modal.

---

### Commit: `0bd9e92dd41cd4100a2640e9cb96bd42f0cb6a53`
- **Date**: Fri Aug 14 06:58:32 2026 +0530
- **Message**: `Remove Scheduled date and SLA details from work detail info modal`
- **Files Modified**:
  - `src/components/ChecklistModal/ChecklistModal.tsx`
- **Summary**: Removed Scheduled date and SLA details fields from Work Details Info Modal.

---

### Commit: `31c9e65`
- **Date**: Thu Aug 20 13:04:49 2026 +0530
- **Message**: `feat(WorkTemplate): replace template builder with FormEngine UI designer`
- **Files Modified**:
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
  - `package.json`
  - `package-lock.json`
- **Summary**: Replaced the custom drag-and-drop template builder with the actual FormEngine visual designer (`@react-form-builder/designer`) and core renderer. Added the required dependencies (`@react-form-builder/core`, `@react-form-builder/designer`, `@react-form-builder/components-rsuite`, `rsuite`, `mobx`, and `react-number-format`), downgraded `date-fns` to `2.30.0` for compatibility, and mapped the builder output to `TemplateBuilderPage` state.

---

### Commit: `6955ec7`
- **Date**: Thu Aug 20 13:07:11 2026 +0530
- **Message**: `style(WorkTemplate): match FormEngine colors and fonts to application theme`
- **Files Modified**:
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
- **Summary**: Overrode FormEngine and RSuite default CSS variables (`--rs-primary-*`, `--fe-color-primary`) to match the application's primary red theme (`#E23151`) and updated typography variables to use the `IBM Plex Sans` font family for a consistent visual style.

---

### Commit: `467195f`
- **Date**: Thu Aug 20 13:20:25 2026 +0530
- **Message**: `fix(deps): dedupe react in vite and fix mobx-react version for FormEngine`
- **Files Modified**:
  - `vite.config.ts`
  - `package.json`
  - `package-lock.json`
- **Summary**: Fixed an `Invalid hook call` runtime error caused by Vite resolving multiple copies of React and mismatched `mobx-react` versions. Explicitly set `mobx-react` to `9.2.0` (as required by FormEngine) and added `dedupe: ['react', 'react-dom', 'mobx', 'mobx-react', 'rsuite']` to `vite.config.ts` to ensure consistent dependency resolution in the Vite dev server.

---

### Commit: `45b49d4`
- **Date**: Thu Aug 20 15:33:07 2026 +0530
- **Message**: `fix(React): remove StrictMode and force react-dnd overrides to fix hook errors`
- **Files Modified**:
  - `src/index.tsx`
  - `package.json`
  - `package-lock.json`
- **Summary**: Removed `<React.StrictMode>` from `index.tsx` to prevent double-mounting bugs in legacy drag-and-drop libraries, and added NPM overrides for `react-dnd` to prevent version clashing between the project and FormEngine, fixing `Invalid hook call` in `FormBuilder`.

---

### Commit: `3a63829`
- **Date**: Thu Aug 20 15:38:45 2026 +0530
- **Message**: `fix(deps): downgrade mobx to 6.13.5 to fix FormEngine Invalid annotation error`
- **Files Modified**:
  - `package.json`
  - `package-lock.json`
- **Summary**: Downgraded `mobx` from `7.0.3` to `6.13.5`. MobX 7 introduced breaking changes to `makeObservable` annotations, which caused FormEngine (`@react-form-builder/core`) to crash on mount with `Invalid annotation` errors. Downgrading to the exact v6 version required by FormEngine's peer dependencies resolved the issue.

---

### Commit: `9180bb8`
- **Date**: Thu Aug 20 15:41:51 2026 +0530
- **Message**: `fix(deps): add strict path alias for mobx to prevent ESM/CJS duplication`
- **Files Modified**:
  - `vite.config.ts`
- **Summary**: Added strict absolute path aliases for `mobx` and `mobx-react` in Vite configuration. This forces Vite to resolve all MobX imports to a single file, preventing `Invalid annotation` errors caused by FormEngine loading the CJS bundle of MobX while the project loaded the ESM bundle.

---

### Commit: `5c1c2e3`
- **Date**: Thu Aug 20 15:44:48 2026 +0530
- **Message**: `style(WorkTemplate): enforce 24px padding on all sides of the page`
- **Files Modified**:
  - `src/pages/TemplateBuilder/TemplateBuilderPage.css`
  - `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- **Summary**: Enforced strict `24px` padding on all sides of the template builder page by adding `!important` to `.template-builder-page` and removing inline negative margins. Also adjusted the FormEngine canvas height to `calc(100vh - 120px)` so it correctly fits within the padded page bounds.

---

### Commit: `d1bba95`
- **Date**: Thu Aug 20 15:46:31 2026 +0530
- **Message**: `style(WorkTemplate): remove padding from page container per request`
- **Files Modified**:
  - `src/pages/TemplateBuilder/TemplateBuilderPage.css`
- **Summary**: Removed the 24px padding from `.template-builder-page` as requested by the user.

---

### Commit: `34eb870`
- **Date**: Thu Aug 20 15:57:25 2026 +0530
- **Message**: `style(WorkTemplate): hide FormEngine license banner`
- **Files Modified**:
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
- **Summary**: Implemented a CSS `:has()` selector hack to explicitly target and hide the FormEngine non-commercial use license banner overlay during prototyping.

---

### Commit: `7fe91bb`
- **Date**: Thu Aug 20 16:09:07 2026 +0530
- **Message**: `feat(TemplateBuilder): migrate from FormEngine to Formily Designable`
- **Files Modified**:
  - `package.json`
  - `package-lock.json`
  - `vite.config.ts`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
- **Summary**: Successfully replaced the commercial FormEngine UI builder with the 100% open-source Formily Designer (`@antd5-designable`). The new visual designer relies natively on Ant Design v5, resulting in perfect theme parity without any watermarks or license restrictions.

---

### Commit: `34cd050`
- **Date**: Thu Aug 20 16:20:56 2026 +0530
- **Message**: `style(TemplateBuilder): fix missing LESS styles for Formily Designer UI`
- **Files Modified**:
  - `vite.config.ts`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- **Summary**: Fixed broken overlapping UI in Formily Designer by importing the required `theme.less` and `styles.less` files. Also added mock Ant Design v4 LESS variables (`@border-color-split`, etc.) to `vite.config.ts` so Vite's LESS preprocessor successfully compiles the legacy Formily styles within an Ant Design v5 project.

---

### Commit: `b5516f8`
- **Date**: Thu Aug 20 16:28:43 2026 +0530
- **Message**: `chore: reinstall FormEngine packages`
- **Files Modified**:
  - `package.json`
  - `package-lock.json`
- **Summary**: Reinstalled FormEngine packages (`@react-form-builder/designer`, `@react-form-builder/core`, `@react-form-builder/components-rsuite`) to fix a missing import error caused by accidental uninstallation.

---

### Commit: `9b9afa6`
- **Date**: Thu Aug 20 16:38:18 2026 +0530
- **Message**: `chore: reinstall rsuite to fix missing css import`
- **Files Modified**:
  - `package.json`
  - `package-lock.json`
- **Summary**: Reinstalled `rsuite` package to fix a Vite runtime crash caused by a missing CSS file.

- **Commit Hash:** 01703b1aabb64d52c932babf228920b4cf9515a6
- **Date:** Thu Aug 27 15:38:17 2026 +0530
- **Commit Message:** feat: reorder PM Table columns to requested sequence and add new columns
- **Files Modified:** src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx
- **Summary of Changes:** Reordered the Preventive Maintenance Table column sequence to exactly match the requested order, and added missing `id`, `approvers`, and `acceptedWorkAge` columns, including their interface properties, base column components, and filter config setup.

---

### Commit: `b6cda31`
- **Date**: Thu Aug 27 15:40:28 2026 +0530
- **Message**: `feat(work-management): reorder Work Management table columns to requested sequence and add new columns`
- **Files Modified**:
  - `src/pages/ProjectDetail/ProjectDetail.tsx`
  - `src/pages/WorkManagement/WorkManagementPage.tsx`
- **Summary**: Refactored the `WorkManagementPage` columns to exactly match the requested sequence. Added missing fields to `ServiceWork` (e.g. `approvers`, `acceptedWorkAge`) and updated `Task` interfaces to allow `"lowest"` and `"highest"` priority values to prevent build errors.

---

### Commit: `3cc88b4`
- **Date**: Thu Aug 27 15:43:03 2026 +0530
- **Message**: `style(PreventiveMaintenance): restore nested tree grouping for work age and deviation in customize column menu`
- **Files Modified**:
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- **Summary**: Grouped the Work Age and Deviation sub-columns into their respective expandable parent trees within the "Customize Column" popover menu, keeping the table render sequence intact.

---

### Commit: `ba35409`
- **Date**: Thu Aug 27 15:44:11 2026 +0530
- **Message**: `feat(auth): add demo login credentials demo@steam-a.com`
- **Files Modified**:
  - `src/pages/Login/Login.tsx`
- **Summary**: Added secondary hardcoded demo login credentials (`demo@steam-a.com` / `Demo@2026`) for evaluation purposes.

---

### Commit: `47de12f`
- **Date**: Thu Aug 27 15:47:22 2026 +0530
- **Message**: `feat(work-management): add missing column filters matching PM module`
- **Files Modified**:
  - `src/pages/WorkManagement/WorkManagementPage.tsx`
- **Summary**: Implemented missing complex filters on the Work Management table to ensure feature parity with the PM module. Added tree dropdown for Make/Model in Charger Details, custom text search for Work Name, date range pickers for Scheduled Date & Completed On, and dynamic type/power filtering.

---

### Commit: `996b213`
- **Date**: Thu Aug 27 15:51:43 2026 +0530
- **Message**: `style(tables): format approver column with mock data and blue primary/secondary styling`
- **Files Modified**:
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
  - `src/pages/WorkManagement/WorkManagementPage.tsx`
- **Summary**: Updated the `approvers` column rendering logic in both PM and Work Management tables. It now defaults to mock data if empty and styles the primary approver with a dark blue tag and secondary approvers with a light blue tag to visually match the assignees column.

---

### Commit: `f1a913f`
- **Date**: Thu Aug 27 15:56:55 2026 +0530
- **Message**: `chore(mock-data): populate empty missing columns in work management mock dataset`
- **Files Modified**:
  - `src/pages/WorkManagement/WorkManagementPage.tsx`
- **Summary**: Injected realistic mock values for newly added columns (`Charger Details`, `Type | Power`, `Assigned work age`, `Accepted work age`, `Working work age`, `Under review work ages`, and `Completed On`) across all Work Management mock data records so the table is fully populated.

---

### Commit: `2e9bbe3`
- **Date**: Thu Aug 27 16:01:07 2026 +0530
- **Message**: `feat(work-management): add numeric filters for work age columns and multi-select for deviation`
- **Files Modified**:
  - `src/pages/WorkManagement/WorkManagementPage.tsx`
- **Summary**: Implemented custom `NumberFilterDropdown` using Ant Design's Slider for the six Work Age columns (Total, Assigned, Accepted, Working, Under Review App 1 & 2) in the Work Management table. Added a standard multi-select filter array (`Delayed`, `Ahead`, `On-Time`) for Schedule Start Deviation, matching the exact behavior of the PM table. Fixed minor Typescript errors from parsing age strings.

---

### Commit: `052bb75`
- **Date**: Thu Aug 27 16:04:18 2026 +0530
- **Message**: `style(tables): rename Approver 1 and Approver 2 column headers to Pri approver and Sec approver`
- **Files Modified**:
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
  - `src/pages/WorkManagement/WorkManagementPage.tsx`
- **Summary**: Renamed the "Under review (Approver 1) work age" and "Under review (Approver 2) work age" columns in both tables to "Under review (Pri approver) work age" and "Under review (Sec approver) work age" to improve clarity. Additionally, updated the custom table header tooltips to accurately reflect Primary and Secondary terminology.

---

### Commit: `67a7633`
- **Date**: Thu Aug 27 16:06:27 2026 +0530
- **Message**: `fix(work-management): apply missing filters for under review ages and completed on columns`
- **Files Modified**:
  - `src/pages/WorkManagement/WorkManagementPage.tsx`
- **Summary**: Repatched the `NumberFilterDropdown` onto the `Under review (Pri approver)` and `Under review (Sec approver)` work age columns, and properly re-applied the DateRange filter dropdown for `Completed On`. These filters were missed during the previous mass-filter integration due to inconsistent column widths in the source file.

---

### Commit: `46c920e`
- **Date**: Thu Aug 27 16:44:09 2026 +0530
- **Message**: `feat(auth): implement protected routes to require login for all dashboard modules`
- **Files Modified**:
  - `src/App.tsx`
- **Summary**: Implemented a `ProtectedRoute` wrapper component inside the primary routing tree. This enforces authentication across the entire application by checking `localStorage` for authentication status. Users attempting to access `/`, `/dashboard`, or any internal modules directly via a shared link will now be immediately redirected to the `/login` screen if they are not authenticated.

---

### Commit: `273d3db`
- **Date**: Thu Aug 27 21:35:23 2026 +0530
- **Message**: `feat(tables): add column sorting logic to all missing columns in Work Management and Preventive Maintenance modules`
- **Files Modified**:
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
  - `src/pages/WorkManagement/WorkManagementPage.tsx`
  - `src/data/evChargerPmWorkTemplate.ts`
  - `src/data/htYardPmWorkTemplate.ts`
  - `src/data/sowOmWorkTemplate.ts`
- **Summary**: Implemented Ant Design column `sorter` functions for all text, number, and age columns that were previously missing them in both the Work Management and Preventive Maintenance tables. Additionally, fixed TypeScript typing issues in the template data (`'short text'` to `'text'`) that were blocking the build.

---

### Commit: `88fd2dd`
- **Date**: Thu Aug 27 21:43:23 2026 +0530
- **Message**: `feat(workflow): integrate Accepted status into work lifecycles, modals, and metric cards across PM and Work Management`
- **Files Modified**:
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
  - `src/pages/WorkManagement/WorkManagementPage.tsx`
  - `src/components/ChecklistModal/ChecklistModal.tsx`
  - `src/components/WorkDetailsModal/WorkDetailsModal.tsx`
- **Summary**: Formally introduced the "Accepted" stage into the overarching application lifecycle logic. The `Accepted` status is now included in the global metric summary cards above the Work Management table, correctly styled and mapped in the Preventive Maintenance dropdowns, and seamlessly integrated between "Assigned" and "Working" in the workflow timeline sequences inside the main Action modals (`ChecklistModal` / `WorkDetailsModal`).

---

### Commit: `4a8b6eb`
- **Date**: Thu Aug 27 21:45:23 2026 +0530
- **Message**: `feat(work-management): make CPID field optional during service work creation`
- **Files Modified**:
  - `src/pages/WorkManagement/WorkManagementPage.tsx`
- **Summary**: Updated the "Create Service Work" modal form to make the Charge Point ID (CPID) field optional. Removed the mandatory validation rule and the red asterisk indicator from the `chargePoint` field, allowing users to submit broad station-level work without being forced to attach it to a specific CPID.

---

### Commit: `813520b`
- **Date**: Thu Aug 27 21:48:03 2026 +0530
- **Message**: `style(pm): format work age to consistently use 'd' suffix and prevent negative values`
- **Files Modified**:
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- **Summary**: Adjusted all Work Age columns (Total, Assigned, Accepted, Working, Under Review) in the Preventive Maintenance module to ensure they strictly evaluate to non-negative boundaries via `Math.max(0, ...)`. Altered the display formatting from appending " days" or "Today" to appending an abbreviated "d" suffix (e.g., "0d", "5d"), aligning with the UI presentation found in the Work Management module.

---

### Commit: `bb4dd9d`
- **Date**: Fri Aug 28 12:10:51 2026 +0530
- **Message**: `feat(pm): make CPID field optional during PM work creation`
- **Files Modified**:
  - `src/components/IssueWorkModal/IssueWorkModal.tsx`
- **Summary**: Updated the "Create Preventive Work" modal form within the PM module to make the Charge Point ID (CPID) field completely optional. This mirrors the behavior applied to the Work Management creation form, allowing PM work to be logged generically at the station level without requiring a specific CPID. Removed both the validation rule and the red asterisk indicator.

---

### Commit: `a353233`
- **Date**: Fri Aug 28 12:13:30 2026 +0530
- **Message**: `style(wm): format work age to consistently use 'd' suffix and prevent negative values in Work Management`
- **Files Modified**:
  - `src/pages/WorkManagement/WorkManagementPage.tsx`
- **Summary**: Aligned Work Management module age displays with the PM module formatting. Removed all hardcoded negative age values from the mock data, wrapped the dynamic `getAge` calculator with `Math.max(0, ...)` to ensure no negative days are computed, and systematically replaced UI occurrences of "days" with the abbreviated "d" suffix (including deviation metrics and range sliders) for better compactness and consistency.

---

### Commit: `3398db7`
- **Date**: Fri Aug 28 12:32:12 2026 +0530
- **Message**: `feat(templates): update HT Yard PM template to perfectly match SOW O&M Excel sheet requirements`
- **Files Modified**:
  - `src/data/htYardPmWorkTemplate.ts`
- **Summary**: Adjusted the "Half yearly PM for HT Yard" work template to exactly match the latest Excel specifications (`SOW O&M v5.xlsx`). Added a new `inputNumberTask` function and updated `pmChecklist` to support numeric fields, implementing the missing Ohms inputs (`EP-1 Value`, `EP-2 Value`, `NEE-1 Value`, `NEE-2 Value`) for tasks 2 and 19. Corrected task 1's remark to include "All LA should be healthy without physical damage", and added the missing "This would be on call basis and in coordination with DISCOM" remark to the Oil filtration and BDV Test tasks.

---

### Commit: `2cdfe92`
- **Date**: Fri Aug 28 12:41:10 2026 +0530
- **Message**: `feat(templates): split Task 1 remarks in HT Yard PM template into two distinct text entries`
- **Files Modified**:
  - `src/data/htYardPmWorkTemplate.ts`
- **Summary**: Upgraded the `pmChecklist` helper function in the HT Yard PM template to support passing an array of strings for `remarks`, rendering them as distinct consecutive textual instruction lines. Refactored Task 1 so that the LA and GOS instruction and the "All LA should be healthy without physical damage" rule are displayed as two separate textual blocks on consecutive lines, exactly matching the intended layout.

---

### Commit: `af6ba42`
- **Date**: Fri Aug 28 13:58:00 2026 +0530
- **Message**: `feat(tables): add filter capability to Approvers and Status columns in WM and PM modules`
- **Files Modified**:
  - `src/pages/WorkManagement/WorkManagementPage.tsx`
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- **Summary**: Implemented active filter options and `onFilter` logic for the "Approvers" and "Status" columns in both the Work Management and Preventive Maintenance tables. Added standard uncontrolled filters for Work Management to enable smooth user interaction without breaking state flow. Updated `tableFilters` tracking state and change handlers in Preventive Maintenance to capture controlled approver filtering logic.

---

### Commit: `9dca223`
- **Date**: Fri Aug 28 14:02:11 2026 +0530
- **Message**: `style(modals): remove redundant Work Details info icon from ChecklistModal header`
- **Files Modified**:
  - `src/components/ChecklistModal/ChecklistModal.tsx`
- **Summary**: Removed the "Info" icon button located in the header of the `ChecklistModal`. This button previously triggered the nested Work Details modal in both the PM and Work Management flows, but was requested to be removed to streamline the UI.

---

### Commit: `84dcf06`
- **Date**: Fri Aug 28 14:04:30 2026 +0530
- **Message**: `style(modals): remove SLA field from Work Details modal view`
- **Files Modified**:
  - `src/components/ChecklistModal/ChecklistModal.tsx`
- **Summary**: Removed the "SLA" metadata field from the Work Details overlay modal section. This cleans up the modal content as per the user's request, leaving only relevant fields like Station Contact, Created by, etc.

---

### Commit: `ac9f2d2`
- **Date**: Fri Aug 28 14:09:12 2026 +0530
- **Message**: `feat(templates): combine Ohms numeric fields into a single text input for HT Yard PM template`
- **Files Modified**:
  - `src/data/htYardPmWorkTemplate.ts`
- **Summary**: Modified the `pmChecklist` helper to combine multiple numeric fields (like `EP-1 Value` and `EP-2 Value`) into a single text-based task line (e.g. `EP-1 Value (Ohms) & EP-2 Value (Ohms)`). This allows field technicians to enter multiple numeric values in the same task input row naturally without creating split checklist lines.

---

### Commit: `468df84`
- **Date**: Fri Aug 28 16:34:21 2026 +0530
- **Message**: `feat(templates): refactor Ohms numeric inputs to render as multiple distinct fields within the same task`
- **Files Modified**:
  - `src/data/htYardPmWorkTemplate.ts`
  - `src/components/ChecklistModal/ChecklistModal.tsx`
- **Summary**: Refactored the `inputNumberTask` to support multiple distinct number inputs simultaneously inside the exact same checklist item row by passing arrays into the `options` field. Updated `ChecklistModal` to pipe these `options` directly into the placeholders of each generated input field. This satisfies the requirement of having "multiple numbers" logically bound and rendered directly inside a single task with an accompanying remarks block.

---

### Commit: `4400f72`
- **Date**: Fri Aug 28 16:36:23 2026 +0530
- **Message**: `feat(templates): apply multi-entry Ohms input pattern to EV Charger PM template`
- **Files Modified**:
  - `src/data/evChargerPmWorkTemplate.ts`
- **Summary**: Transferred the multi-entry number input feature logic developed for the HT Yard template over to the EV Charger PM template. Upgraded the `pmChecklist` and `inputNumberTask` helpers to support generating distinct numeric fields within the same task structure, and successfully mapped `EP-1 Value (Ohms)` and `EP-2 Value (Ohms)` to the Earthing Resistance task.

---

### Commit: `255c643`
- **Date**: Mon Aug 31 12:41:14 2026 +0530
- **Message**: `style(master-data): enforce uniform 8px border radius on all inputs in Add Charger modal, including addon fields`
- **Files Modified**:
  - `src/pages/MasterData/MasterDataPage.css`
- **Summary**: Corrected an issue where input fields grouped with addons (like `addonBefore` and `addonAfter`) were rendering with square corners instead of the intended `8px` rounded corners. Now, the `SLA Contact`, `SLA duration`, and `Peak Power` fields match the visual design of standard inputs across the entire Add Charger modal.

---

### Commit: `416075a`
- **Date**: Mon Aug 31 12:55:08 2026 +0530
- **Message**: `feat(master-data): make output voltage labels dynamic based on selected charger type`
- **Files Modified**:
  - `src/pages/MasterData/MasterDataPage.tsx`
- **Summary**: Updated the "Min Output Voltage (V)" and "Max Output Voltage (V)" labels in the Add Charger modal to dynamically reflect the selected Charger Type. They will now display as "Min DC Output Voltage (V)" or "Min AC Output Voltage (V)" depending on what type is chosen in the dropdown.

---

### Commit: `1eb5ffb`
- **Date**: Mon Aug 31 13:07:37 2026 +0530
- **Message**: `feat(installation): add project delay percentage column to projects table`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Added a new "Project Delay Percentage" column to the Projects module table (under the "Project details" column group). This column dynamically calculates the delay percentage based on the Project Planned Start, Project Planned End, and Project Actual End (or current date if not completed). It includes conditional formatting (red for delayed, green for 0%, and gray N/A if dates are missing) and is fully sortable.

---

### Commit: `31e46c4`
- **Date**: Mon Aug 31 13:16:54 2026 +0530
- **Message**: `feat(installation): move Project Delay Percentage column to root level after stage column`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Extracted the "Project Delay Percentage" column from the nested "Project details" column group and repositioned it as a top-level column directly after the "Stage" column in the Installation module table. It has also been added to the default visible columns configuration.

---

### Commit: `bf79829`
- **Date**: Mon Aug 31 13:18:25 2026 +0530
- **Message**: `style(project-detail): remove redundant project delay summary bar from Kanban view`
- **Files Modified**:
  - `src/pages/ProjectDetail/views/KanbanView.tsx`
- **Summary**: Removed the pink "Project Delay" summary bar (which highlighted critical path checklists causing delays) from the top of the Project Detail Kanban view, as requested.

---

### Commit: `a46431a`
- **Date**: Mon Aug 31 13:20:25 2026 +0530
- **Message**: `fix(installation): automatically migrate project delay percentage column into existing user preferences`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Added an automatic `localStorage` migration effect. Since the visible columns state is cached in the browser locally, the newly extracted "Project Delay Percentage" column was not rendering for returning users. The effect ensures it is seamlessly inserted into their cached preferences right after the "Stage" column group.

---

### Commit: `3166600`
- **Date**: Mon Aug 31 13:25:08 2026 +0530
- **Message**: `fix(installation): cap project delay percentage at a maximum of 100%`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Updated the calculation logic for the "Project Delay Percentage" column to strictly cap the maximum reported value at `100%`, preventing it from overflowing when a project is massively delayed.

---

### Commit: `d5fb500`
- **Date**: Mon Aug 31 13:29:47 2026 +0530
- **Message**: `fix(installation): calculate delay percentage relative to total project duration so it remains naturally bounded under 100%`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Switched the math for "Project Delay Percentage" from `delay / planned_duration` to `delay / (planned_duration + delay)`. This correctly calculates the delay as a percentage of the *total project lifespan*, meaning it will now always naturally reflect a true percentage under `100%` without needing a hard artificial cap.

---

### Commit: `4168e0a`
- **Date**: Mon Aug 31 13:37:28 2026 +0530
- **Message**: `feat(installation): add rich popover for delayed stages showing checklist delay breakdown`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Replaced the simple tooltip on delayed (red) ProgressRing cells in the Installation table with a robust custom `Popover`. The popover mimics the styling of the Charger Configuration tooltips (thick dark border) and lists the critical-path checklists causing the delay along with their respective delay percentages, replacing the old banner that was previously removed.

---

### Commit: `4f44178`
- **Date**: Mon Aug 31 14:02:45 2026 +0530
- **Message**: `feat(installation): add delayed checklists popover to delayed stage progress rings`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Implemented a tooltip/popover for the "Stage" column metrics. When a user hovers over a delayed stage's progress ring, a detailed breakdown popover is displayed listing exactly which checklists within that stage are causing the delay, along with their respective percentages. The UI directly inherits the grey-bordered block style of the "Charger Configuration" popovers, as requested.

---

### Commit: `c696550`
- **Date**: Mon Aug 31 14:08:14 2026 +0530
- **Message**: `style(installation): revert completed stage check icon color from green back to Ant Design blue`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Reverted the checkmark icon in the `ProgressRing` component from the newer green (`#52c41a`) back to the original brand blue (`#1677ff`) as per the user's preference for the older style.

---

### Commit: `268dafd`
- **Date**: Mon Aug 31 14:10:40 2026 +0530
- **Message**: `style(installation): wrap completed and NA stage icons in SVG circles to match progress ring UI`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Refactored the 'Completed' and 'Not Applicable' state icons inside the `ProgressRing` component. Instead of rendering bare standalone FontAwesome icons, they are now wrapped perfectly within identically sized SVG circle borders (a blue border for the blue checkmark, and a red border for the red diagonal slash). This completely replicates the UI exactly as shown in the original design mockups.

---

### Commit: `83e25f7`
- **Date**: Mon Aug 31 14:13:50 2026 +0530
- **Message**: `style(installation): restore original pure SVG implementation for completed and NA stage icons`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Rolled back the 'Completed' and 'Not Applicable' stage icons in `ProgressRing` to their exact original pure SVG implementation (using `<path>` and `<line>`). This fixes the positioning issues caused by mixing HTML FontAwesome icons inside absolute positioned containers and perfectly matches the stroke weights of the dynamic progress rings as requested in the design screenshot.

---

### Commit: `ebe472a`
- **Date**: Mon Aug 31 14:16:14 2026 +0530
- **Message**: `fix(installation): resolve double tooltip/popover bug on delayed stage progress rings`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Fixed a bug where hovering over a delayed progress ring triggered two popups simultaneously (a tooltip and a popover). The rendering logic has been unified inside the `ProgressRing` component itself so it safely handles the hover state natively, exclusively showing the detailed "Delayed Checklists" popover when a stage is delayed.

---

### Commit: `ce558b7`
- **Date**: Mon Aug 31 14:19:48 2026 +0530
- **Message**: `style(installation): add thick black border to delayed checklist popover to match charger config style`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Updated the delayed checklist popover to use a thick black border (`4px solid #262626`) matching the user's styling request to accurately replicate the Charger Configuration tooltip overlay aesthetic. 

---

### Commit: `bea63b7`
- **Date**: Tue Sep  1 10:45:40 2026 +0530
- **Message**: `feat(kanban): add Accepted status before Assigned in installation project detail views`
- **Files Modified**:
  - `src/pages/ProjectDetail/views/KanbanView.tsx`
  - `src/pages/ProjectDetail/views/BoardView.tsx`
  - `src/pages/ProjectDetail/views/ListView.tsx`
- **Summary**: Refactored the internal `TaskStatus` lifecycle in the Project Detail Kanban board to correctly include the `Accepted` state, inserting it right between `Assigned` and `Working` in the workflow. Mapped proper styling colors and updated the bulk action menus to support transitioning tasks to the new state. Also synced the type definitions in `BoardView` and `ListView` to prevent any structural inconsistencies.

---

### Commit: `e93aad8`
- **Date**: Tue Sep  1 10:46:50 2026 +0530
- **Message**: `refactor(kanban): swap order to place Accepted before Assigned`
- **Files Modified**:
  - `src/pages/ProjectDetail/views/KanbanView.tsx`
- **Summary**: Swapped the positions of the `Accepted` and `Assigned` states within the Kanban workflow configuration, ensuring that `Accepted` correctly precedes `Assigned` from left to right as explicitly requested. Also updated the bulk-action dropdown menus to reflect this new logical flow order.

---

### Commit: `a419c42`
- **Date**: Tue Sep  1 10:49:35 2026 +0530
- **Message**: `feat(installation): change project delay column to display days instead of percentage`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Transformed the "Project Delay Percentage" column into "**Project delay days**". It now correctly calculates and displays the absolute raw delay count in days (e.g. `5 days`) instead of a percentage ratio. The header text is bolded as requested, and a fully functional number slider filter has been added to allow users to filter rows by minimum and maximum days delayed. Also included seamless local storage migration logic to swap out the old column key for returning users.

---

### Commit: `17e163b`
- **Date**: Tue Sep  1 10:51:52 2026 +0530
- **Message**: `style(installation): revert delayed popover to standard tooltip`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Removed the custom "Delayed Checklists" popover override from the delayed stage rings. Hovering over a delayed progress ring now returns to rendering the standard tooltip component identical to all other stage rings in the application, ensuring uniform hover behavior.

---

### Commit: `157fee3`
- **Date**: Tue Sep  1 11:02:13 2026 +0530
- **Message**: `fix(installation): strictly apply project delay days column transformation and add missing filter component`
- **Files Modified**:
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Corrected a silent regression where the "Project Delay Percentage" table column code block was not fully replaced. It is now completely overwritten to display the raw project delay in "days" instead of a percentage. It securely injects the missing `NumberFilterDropdown` component to allow the column to be properly filtered using a numeric range slider.

---

### Commit: `a7910c4`
- **Date**: Tue Sep  1 11:29:59 2026 +0530
- **Message**: `fix(notifications): update work management notification action labels to reference service work`
- **Files Modified**:
  - `src/data/notificationCatalog.ts`
- **Summary**: Renamed the notification label actions under the "Work Management" settings module to properly reference "Service work" instead of the generic "Work Management" phrase. This ensures that the configuration rows read naturally (e.g. "Service work has been created" rather than "Work Management has been created"), aligning them with user expectations.

---

### Commit: `32e0282`
- **Date**: Tue Sep  1 12:12:40 2026 +0530
- **Message**: `fix(notifications): simplify work management action labels from 'Service work' to just 'Work'`
- **Files Modified**:
  - `src/data/notificationCatalog.ts`
- **Summary**: Updated the settings notification labels for the Work Management module to simply read "Work" instead of "Service work" (e.g. "Work has been created", "Work moved to working") for conciseness as requested.

---

### Commit: `3c67aa6`
- **Date**: Tue Sep  1 12:17:01 2026 +0530
- **Message**: `feat(kanban): allow clicking delayed stage chips to dynamically filter delayed tasks`
- **Files Modified**:
  - `src/pages/ProjectDetail/views/KanbanView.tsx`
- **Summary**: Transformed the "Delayed" status chip in the Installation Kanban View stage headers into an interactive filter button. Clicking the chip now instantly filters the swimlane to only display checklists/tasks that are actively delayed, with visual feedback (highlighted chip and "(Filtered)" text) to indicate the active state. Clicking it again removes the filter.

---

### Commit: `b233347`
- **Date**: Tue Sep  1 12:19:58 2026 +0530
- **Message**: `style(kanban): add clear visual indicators that delayed stage chips are clickable filters`
- **Files Modified**:
  - `src/pages/ProjectDetail/views/KanbanView.tsx`
- **Summary**: Enhanced the UI/UX of the delayed status chips in the Kanban view headers to make it obvious they function as clickable filters. Added a hover effect (opacity and upward transform), a tooltip that reads "Click to filter delayed checklists", a subtle drop shadow, and a filter icon inside the chip to intuitively signal its interactive nature to users.

---

### Commit: `d58df90`
- **Date**: Tue Sep  1 12:21:44 2026 +0530
- **Message**: `fix(kanban): ensure delayed checklist filter correctly matches mock task IDs`
- **Files Modified**:
  - `src/pages/ProjectDetail/views/KanbanView.tsx`
- **Summary**: Fixed a bug where the newly added delayed chip filter resulted in an empty board. The task delay validation logic was strictly checking for `task-001` format instead of the actual `task-kanban-001` mock data ID format. This has been patched to match properly, ensuring delayed tasks populate correctly when filtered.

---

### Commit: `2f3df42`
- **Date**: Tue Sep  1 12:25:25 2026 +0530
- **Message**: `style(kanban): hide redundant delay information banner when stage filter is active`
- **Files Modified**:
  - `src/pages/ProjectDetail/views/KanbanView.tsx`
- **Summary**: Updated the `KanbanTaskCard` component to accept an `isFiltered` prop. When the user activates the "Delayed" stage filter, the red "Delay Information Banner" (showing +X% Delay and Delaying Checklist) is now hidden from the individual cards. This cleans up the UI since the user already explicitly knows they are looking at delayed checklists based on their active filter.

---

### Commit: `f0bee16`
- **Date**: Tue Sep  1 12:26:47 2026 +0530
- **Message**: `style(kanban): completely remove the delay information banner from task cards`
- **Files Modified**:
  - `src/pages/ProjectDetail/views/KanbanView.tsx`
- **Summary**: Completely removed the red "Delay Information Banner" from the `KanbanTaskCard` component as requested. The cards will no longer display the inline delay percentage and delaying checklist details, keeping the UI cleaner regardless of whether a filter is active or not.

---

### Commit: `bf3e5d6`
- **Date**: Wed Sep  2 10:29:32 2026 +0530
- **Message**: `style(kanban): reorder status columns so 'Accepted' comes after 'Assigned'`
- **Files Modified**:
  - `src/pages/ProjectDetail/views/KanbanView.tsx`
- **Summary**: Swapped the order of the "Assigned" and "Accepted" statuses in the Installation Kanban view. The new sequential workflow is now: Unassigned -> Assigned -> Accepted -> Working -> Under Review -> Completed. This order is also reflected in the card's bulk action dropdown menu.

---

### Commit: `11b3a87`
- **Date**: Wed Sep  2 15:44:03 2026 +0530
- **Message**: `feat(template-builder): remove the 'Read only' checkbox from work template items`
- **Files Modified**:
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- **Summary**: Removed the "Read only" toggle checkbox from the individual checklist items within the Master Data Work Template Builder page as it is no longer required for configuring checklists.

---

### Commit: `c6ea01e`
- **Date**: Wed Sep  2 15:46:28 2026 +0530
- **Message**: `style(template-builder): match '+ Add Section' button style with the '+ Add Checklist' button`
- **Files Modified**:
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- **Summary**: Updated the styling for the "+ Add Section" button in the template builder to apply the `work-inline-add-btn` CSS class (the pink dashed border box style), matching the appearance of the "+ Add Checklist" button, rather than defaulting to the standard plain text link style.


---

- **Commit Hash**: `851d5194edb59418f82f698ac47caccd714b5130`
- **Date/Time**: Wed Sep 2 15:50:47 IST 2026
- **Message**: `chore: Rename Work Management to Reactive Maintenance globally`
- **Files Modified**: 
  - `rename.py`
  - `src/pages/WorkManagement/WorkManagementPage.tsx` -> `src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx`
  - `src/pages/WorkManagement/WorkManagementPage.css` -> `src/pages/ReactiveMaintenance/ReactiveMaintenancePage.css`
  - `src/pages/WorkManagement/index.ts` -> `src/pages/ReactiveMaintenance/index.ts`
  - And 45+ other files updated globally to replace `Work Management`, `WorkManagement`, `work_management`, and `work-management`
- **Summary**: 
  - Globally replaced 'Work Management' with 'Reactive Maintenance' across the application as per user request.
  - Handled spelling corrections, ensuring correct spelling ('Maintenance').
  - Renamed the `src/pages/WorkManagement` directory to `src/pages/ReactiveMaintenance`.
  - Updated all page-level component files appropriately.
  - Successfully ran `tsc && vite build` validating the changes with no type or compilation errors.

---

### Commit: `8f0ac52`
- **Date**: Wed Sep  2 15:52:04 2026 +0530
- **Message**: `feat(installation): add 'Required' checkbox to installation template tasks after data type dropdown`
- **Files Modified**:
  - `src/pages/ProjectDetail/ProjectDetail.tsx`
- **Summary**: Implemented a "Required" checkbox right after the Data Type dropdown when adding or editing checklists in the Installation project details page, ensuring consistency with the Master Data work template builder and allowing checklists to enforce mandatory input requirements.

---

### Commit: `145def1`
- **Date**: Wed Sep  2 15:53:39 2026 +0530
- **Message**: `style(master-data): pluralize all tab headings for consistency`
- **Files Modified**:
  - `src/pages/MasterData/MasterDataPage.tsx`
- **Summary**: Updated all primary and secondary tab navigation labels within the Master Data section to be uniformly plural (e.g., "Charger" -> "Chargers", "Template" -> "Templates", "Policy" -> "Policies", "Partner Type" -> "Partner Types", "Milestone" -> "Milestones", "KPI" -> "KPIs").

---

### Commit: `8162030`
- **Date**: Wed Sep  2 15:55:45 2026 +0530
- **Message**: `style(master-data): rename 'Policy Name' to 'Work Name' in policies tab`
- **Files Modified**:
  - `src/pages/MasterData/PolicyTab.tsx`
- **Summary**: Changed all instances of "Policy Name" to "Work Name" within the Master Data's Policies tab. This includes the main data table column header, the field labels within the create/edit modals, and their associated form validation messages.

---

### Commit: `955e856`
- **Date**: Wed Sep  2 15:58:16 2026 +0530
- **Message**: `feat(hierarchy): enable multiple selection in Hierarchy Levels cascader`
- **Files Modified**:
  - `src/components/HierarchyLevelsField/HierarchyLevelsField.tsx`
  - `src/pages/MasterData/PolicyTab.tsx`
- **Summary**: Updated the `HierarchyLevelsField` component (used globally for assigning nodes) to leverage the Ant Design Cascader's `multiple` option. The component now accepts and parses multiple branches correctly, returning an array of all selected branch end-nodes. The Policy Tab integration was updated to support this new multiple selection data contract seamlessly.


---

- **Commit Hash**: `6b9df0e970d5ea4bebf057fc18b8c60092c55649`
- **Date/Time**: Wed Sep  2 16:04:46 IST 2026
- **Message**: `feat(policy): simplify narrow it further UI to use fixed fields`
- **Files Modified**: 
  - `src/pages/MasterData/PolicyTab.tsx`
- **Summary**: 
  - Modified the 'Narrow it further' section in Master Data Policies to use fixed fields for 'Charger type' and 'Make' instead of dynamic selectable rows.
  - Removed the `Form.List` Add/Remove condition buttons and dropdown select for the field name. 
  - Hardcoded the field labels (Charger type, Make) and operator ('is') as plain text, while keeping only the `Select` value input editable as requested by the user.
  - Ensured that `conditions` arrays are initialized properly with an aligned data structure mapper (`getAlignedConditions`).

---

### Commit: `7342d75`
- **Date**: Wed Sep  2 16:06:03 2026 +0530
- **Message**: `feat(master-data): add sort and filter capabilities to tables in Policies tab`
- **Files Modified**:
  - `src/pages/MasterData/PolicyTab.tsx`
- **Summary**: Implemented sorting and filtering functionalities for key columns in both tables of the Policies tab. Added text search filters (using Ant Design's `filterDropdown` with `SearchOutlined` icon) and alphabetical sorting logic to columns like Work Name, Primary/Secondary Approver, and Team Lead to match the experience of other data tables across the application.

---

### Commit: `67f376d`
- **Date**: Wed Sep  2 16:10:05 2026 +0530
- **Message**: `feat(master-data): add 'No of Checklist' column with range filter and sorter to Templates table`
- **Files Modified**:
  - `src/pages/MasterData/MasterDataPage.tsx`
- **Summary**: Added a new "No of Checklist" column to the Templates tab in the Master Data page. This column displays the number of checklist groups for each template and includes a numerical sorter as well as a range slider filter, allowing users to easily find and sort templates by size/complexity.

---

### Commit: `de12207`
- **Date**: Wed Sep  2 16:10:05 2026 +0530
- **Message**: `Update CP Type and ID columns in Preventive Maintenance to match Reactive Maintenance`
- **Files Modified**:
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- **Summary**: Renamed "CP Type" column to "Type | Power" to align with Reactive Maintenance. Adjusted property names in the interface (`chargerType` to `typePower`) and mock data to use the `<Type> | <Power>` format (e.g. `DC | 50kW`). Additionally, updated the ID column to remove the copy icon and added a navigation click handler to match Reactive Maintenance's styling.


---

- **Commit Hash**: `dcab46959d0b8a39ab6958d348b9186708e4947d`
- **Date/Time**: Wed Sep  2 16:11:28 IST 2026
- **Message**: `style(policy): match field label font with operator font`
- **Files Modified**: 
  - `src/pages/MasterData/PolicyTab.css`
- **Summary**: 
  - Added `.policy-rule-field-label` styling to `PolicyTab.css` by combining it with `.policy-rule-operator` to match the font size, weight, and color exactly as requested.

---

### Commit: `0347a57`
- **Date**: Wed Sep  2 16:13:07 2026 +0530
- **Message**: `style(master-data): render No of Checklist as a chip in Templates table`
- **Files Modified**:
  - `src/pages/MasterData/MasterDataPage.tsx`
- **Summary**: Updated the "No of Checklist" column in the Master Data Templates table to render the numerical value inside an Ant Design `Tag` (chip), improving visual clarity and consistency with other tags in the table.

---

### Commit: `2d469fd`
- **Date**: Wed Sep  2 16:13:30 2026 +0530
- **Message**: `fix(ui): fix Status columns in Preventive and Reactive Maintenance`
- **Files Modified**:
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
  - `src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx`
- **Summary**: Added `fixed: 'right'` to the Work Status column in Preventive Maintenance and the Status columns in Reactive Maintenance so they stay pinned to the right and do not require horizontal scrolling.

---

### Commit: `fdf0c3d`
- **Date**: Wed Sep  2 16:16:35 2026 +0530
- **Message**: `feat(ui): disable Charging Station and Charge Point in PM Issue Work modal`
- **Files Modified**:
  - `src/components/IssueWorkModal/IssueWorkModal.tsx`
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- **Summary**: Added `sourceModule` prop to `IssueWorkModal` and passed it from `PreventiveMaintenance.tsx`. Used this prop to disable the Charging Station and Charge Point select and input fields when the modal is opened within the Preventive Maintenance context, as requested.

---

### Commit: `166ce33`
- **Date**: Wed Sep  2 16:31:19 2026 +0530
- **Message**: `fix(ui): fix overflow in Create Service Work modal`
- **Files Modified**:
  - `src/pages/ReactiveMaintenance/ReactiveMaintenancePage.css`
  - `src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx`
- **Summary**: Adjusted flex/grid layouts and set constrained heights on `.create-service-work-modal` components. Updated the modal container and body to proper column flex layouts and added `grid-template-rows: minmax(0, 1fr)` to `.create-service-work-columns` along with `height: 100%` on the scrolling left panel, ensuring that long lists (like the 'Preventive Works' block) do not push other form elements or the footer out of the modal boundaries.

---

### Commit: `4815b60`
- **Date**: Wed Sep  2 16:35:55 2026 +0530
- **Message**: `refactor(ui): remove Output Voltage Range column from master data Chargers table`
- **Files Modified**:
  - `src/pages/MasterData/MasterDataPage.tsx`
- **Summary**: Removed the `Output Voltage Range` column definition from the `chargersColumns` array within the Master Data Chargers table, per user request.

### Commit 09e4d9493de6ae6315790b385780f10e3ca62c1e
**Date/Time:** Wed Sep 2 17:05:21 2026 +0530
**Commit Message:** Update Work Template Preview to use question paper style
**Files Modified:** 
- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
**Summary of Changes:** 
Updated the Work Template Preview modal to use the "question paper" style, matching the document view in the Preventive Maintenance modal. Brought in `WorkTemplatePreview` directly inside the Template Builder for preview mode, applied `.checklist-work-sections--document` class to the preview block, and modified `WorkChecklistTaskItem` classnames to reflect the document view styling.

### Commit 12c9141
**Date/Time:** Wed Sep 2 17:09:02 2026 +0530
**Commit Message:** Remove outer scroll frame from Work Template Preview - full page scroll
**Files Modified:** 
- `src/pages/TemplateBuilder/WorkTemplateCanvas.css`
**Summary of Changes:** 
Removed the `max-height` and `overflow: auto` constraints from `.work-template-preview-fill` so the Work Template Preview content flows naturally with the full page scroll instead of being confined in a fixed-height scrollable box.

### Commit 1f6b588
**Date/Time:** Wed Sep 2 17:56:09 2026 +0530
**Commit Message:** Add expand/collapse sections to Work Template Preview with document styling
**Files Modified:** 
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
**Summary of Changes:** 
Rewrote `WorkTemplatePreview` to use section-aware rendering with expand/collapse controls matching the Preventive Maintenance "View Work" question-paper style. Sections now render with `checklist-work-section--document` classes, include Expand All / Collapse All button, and checklist groups render inside `checklist-work-nest--document` blocks. Also removed the outer scroll frame (max-height + overflow) so the preview scrolls with the full page.

### Commit 8caf3d4
**Date/Time:** Thu Sep 3 09:43:24 2026 +0530
**Commit Message:** Allow adding remarks for all media uploads and support multiple media slots with individual remarks
**Files Modified:** 
- `src/components/ChecklistModal/ChecklistModal.tsx`
- `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
- `src/data/evChargerPmWorkTemplate.ts`
- `src/data/htYardPmWorkTemplate.ts`
- `src/data/sowOmWorkTemplate.ts`
- `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
**Summary of Changes:** 
Added individual remark fields for every media upload:
1. Updated PM work templates (`sowOmWorkTemplate.ts`, `evChargerPmWorkTemplate.ts`, `htYardPmWorkTemplate.ts`) for 'Upload 3 photos' tasks to initialize with 3 distinct photo slots with individual remarks.
2. In `WorkChecklistTaskItem.tsx`, auto-detect multi-photo tasks (e.g. 'Upload 3 photos') to create dedicated upload boxes each with its own remarks input, allow uploading/adding more media with individual remarks, and allow removing extra slots.
3. In `WorkTemplateCanvas.tsx`, updated `WorkTemplatePreview` to render tasks via `WorkChecklistTaskItem` within the collapsible document sections so each media slot in the preview has its own upload box and remarks input. Also updated `MultiResponseEntriesEditor` to support multi-photo description auto-detection.
4. In `ChecklistModal.tsx`, updated `getMultiEntryOptions` to auto-detect multi-photo descriptions so execution and view modes also provide individual remarks for every media slot.

### Commit ad16f63
**Date/Time:** Thu Sep 3 09:55:02 2026 +0530
**Commit Message:** Add recommended preventive works feature to Preventive Maintenance module and IssueWorkModal
**Files Modified:** 
- `src/data/scheduledPmWorksData.ts`
- `src/components/IssueWorkModal/IssueWorkModal.tsx`
- `src/components/IssueWorkModal/IssueWorkModal.css`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.css`
- `src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx`
**Summary of Changes:** 
Added the 'Recommended preventive works available' banner and expandable table to the Preventive Maintenance module, identical to the feature in Reactive Maintenance:
1. Created `src/data/scheduledPmWorksData.ts` with shared scheduled PM works data and `getNearbyStationPmWorks(selectedStation)` helper for retrieving scheduled PM works within a 10km radius.
2. In `IssueWorkModal.tsx`, added the recommended preventive works card below Charging Station and Charge Point with the gradient 'View' button. Clicking 'View' reveals the expandable panel with a table of nearby preventive works, row selection, and 'Include' / 'Remove' buttons to bundle and issue works together.
3. In `PreventiveMaintenance.tsx`, added the recommended preventive works card above the main maintenance table, allowing users to view and bulk-issue recommended nearby works directly from the page.
4. Added all matching CSS gradient cards, buttons, and panel styling in both `IssueWorkModal.css` and `PreventiveMaintenance.css`.
5. Updated `ReactiveMaintenancePage.tsx` to import the shared data and helper function.

### Commit 48483bf
**Date/Time:** Thu Sep 3 09:58:34 2026 +0530
**Commit Message:** Allow selecting Charging Station and Charge Point in Create Preventive Work while keeping them disabled in Issue Work modal
**Files Modified:** 
- `src/components/IssueWorkModal/IssueWorkModal.tsx`
**Summary of Changes:** 
Enabled selection of Charging Station and Charge Point in 'Create Preventive Work' mode (`isCreate === true`) while keeping them read-only and disabled in 'Issue Work' modal (`mode === 'issue'`):
1. Removed disabled restrictions on Charging Station and Charge Point `<Select>` dropdowns in `isCreate` mode so users can choose the station and charge point when creating preventive work.
2. In Issue Work modal (`isCreate === false`), preserved `<Input readOnly disabled />` so that pre-filled station and charge point values cannot be modified.
3. Cleaned up duplicate state initialization and allowed the recommended works feature to reactively update based on the selected station.

### Commit ae12f30
**Date/Time:** Thu Sep 3 10:05:50 2026 +0530
**Commit Message:** Update IssueWorkModal right side tasks panel to match Create Service Work modal functionality
**Files Modified:** 
- `src/components/CreateWorkTaskItem/SortableCreateWorkTaskItem.tsx`
- `src/components/IssueWorkModal/IssueWorkModal.tsx`
- `src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx`
**Summary of Changes:** 
Updated the right-side tasks configuration section in `IssueWorkModal` to have the exact same layout and functionality as the right-side tasks panel in the Create Service Work modal:
1. Created reusable `SortableCreateWorkTaskItem` component with drag handles, editable task descriptions, data type selectors, option builders for choice types, per-slot remarks inputs for multi-input/media types, duplicate and delete actions.
2. In `IssueWorkModal.tsx`, replaced `WorkTemplateCanvas` with the dynamic tasks header (showing `Add Task` button and `Select Template` dropdown when no template/tasks, or `Tasks` title and searchable template select with `allowClear` when configured), drag-and-drop sortable task list via `@dnd-kit`, and bottom dashed `+ Add Task` button.
3. Updated `ReactiveMaintenancePage.tsx` to share `SortableCreateWorkTaskItem` for full consistency across modals.

### Commit 0e31fe3
**Date/Time:** Thu Sep 3 10:07:47 2026 +0530
**Commit Message:** Reduce width and height of View button in IssueWorkModal
**Files Modified:** 
- `src/components/IssueWorkModal/IssueWorkModal.css`
**Summary of Changes:** 
Reduced the width and height of the 'View' button (`.view-preventive-work-btn`) in `IssueWorkModal`:
1. Changed `min-width` from `140px` to `auto`, and height from `38px` to `32px` with `padding: 0 16px` to neatly hug the eye icon and 'View' label, matching the compact button dimensions used in the Create Service Work modal.

### Commit 586de64
**Date/Time:** Thu Sep 3 10:14:24 2026 +0530
**Commit Message:** Add StationPolicyAssignmentModal to review and customize assignees/approvers per station when multiple policies are involved
**Files Modified:** 
- `src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.tsx`
- `src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.css`
- `src/components/IssueWorkModal/IssueWorkModal.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
**Summary of Changes:** 
Implemented policy-aware multi-station review workflow when selecting recommended preventive works:
1. Created `StationPolicyAssignmentModal`:
   - Automatically detects when included recommended works span chargers from different stations governed by separate maintenance policies.
   - Displays each selected station in a separate dedicated card with its policy name badge and summary of works/charge points.
   - Pre-populates existing assignees (from work records or the main modal form) and approvers (from the respective station's policy defaults), allowing full customization of Team Lead, Team Members, Primary Approver, and Secondary Approver per station.
2. In `IssueWorkModal.tsx`:
   - Updated `handleOk` to detect when multiple stations/policies are involved in `linkedWorkIds`.
   - Opens `StationPolicyAssignmentModal` to let the user review or adjust per-station assignees and approvers before final submission.
3. In `PreventiveMaintenance.tsx`:
   - Updated `handleIssueWorkConfirm` to consume `formData.stationAssignments`, properly creating the primary task and issuing all linked tasks under each station's respective customized assignees and approvers.

### Commit 09564fd
**Date/Time:** Thu Sep 3 10:17:02 2026 +0530
**Commit Message:** Remove recommended preventive works banner above table in Preventive Maintenance page
**Files Modified:** 
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
**Summary of Changes:** 
Removed the 'Recommended preventive works available' banner and expandable panel from above the main table in `PreventiveMaintenance.tsx` per user request (keeping it active inside the Create/Issue Preventive Work modal).

### Commit bde422b
**Date/Time:** Thu Sep 3 10:24:36 2026 +0530
**Commit Message:** Fix View button width override in Preventive Maintenance modal
**Files Modified:** 
- `src/components/IssueWorkModal/IssueWorkModal.css`
- `src/components/IssueWorkModal/IssueWorkModal.tsx`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.css`
- `src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx`
**Summary of Changes:** 
Resolved an issue where `.preventive-maintenance .view-preventive-work-btn` in `PreventiveMaintenance.css` had a higher-specificity `min-width: 140px` rule that was overriding the compact button width in the Preventive Maintenance modal:
1. Updated `.preventive-maintenance .view-preventive-work-btn` in `PreventiveMaintenance.css` to `min-width: auto !important; width: auto !important; height: 32px !important; padding: 0 16px !important;`.
2. Updated `IssueWorkModal.css` with scoped modal selectors and `!important` flags.
3. Added inline style `{ minWidth: 'auto', width: 'auto', height: 32, padding: '0 16px', flexShrink: 0 }` to `<Button>` in `IssueWorkModal.tsx` and `ReactiveMaintenancePage.tsx` to guarantee the button stays compact.

### Commit 160d0a2
**Date/Time:** Thu Sep 3 11:02:48 2026 +0530
**Commit Message:** Remove info Alert and show policy as plain text in StationPolicyAssignmentModal
**Files Modified:** 
- `src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.tsx`
- `src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.css`
**Summary of Changes:** 
Updated `StationPolicyAssignmentModal`:
1. Removed the blue 'Different Policies Detected' Alert box above the station cards.
2. Replaced the policy badge chip/tag on each station card header with clean, unbordered plain text format (`Policy: <policyName>`).

### Commit 8a74b47
**Date/Time:** Thu Sep 3 11:06:33 2026 +0530
**Commit Message:** Move back button to top arrow and remove charger icon from station cards
**Files Modified:** 
- `src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.tsx`
- `src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.css`
**Summary of Changes:** 
Updated `StationPolicyAssignmentModal`:
1. Replaced the "Back to Work Details" footer button with a clean back arrow button (`faArrowLeft`) at the top of the modal header, returning the user to the work details modal.
2. Removed the charger icon (`faChargingStation`) from each station card header.
3. Updated the modal footer to neatly align action buttons to the right.

---

### Commit: `8808663`
- **Date**: Thu Sep  3 11:09:48 2026 +0530
- **Message**: `feat(master-data): add extensive sorting and filtering for all relevant columns in Policies tab`
- **Files Modified**:
  - `src/pages/MasterData/PolicyTab.tsx`
- **Summary**: Implemented comprehensive sorting and filtering to match the standard experience of other tables across the application. Added checkbox filters for "Work Type" and "Charger type" columns. Added text search filtering and alphabetical sorting for "Assignee" and "Work Template" columns. Ensured robust typings to support data contracts for both `PMPolicy` and `MaintenancePolicy` lists seamlessly.

### Commit 9ea4e21
**Date/Time:** Thu Sep 3 11:11:20 2026 +0530
**Commit Message:** Reorder station card fields: Primary Approver, Secondary Approver, Team Lead, Assignee (all optional)
**Files Modified:** 
- `src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.tsx`
**Summary of Changes:** 
Updated `StationPolicyAssignmentModal` station card layout:
1. Reordered the fields in each card to:
   - Row 1: **Primary Approver**, **Secondary Approver**
   - Row 2: **Team Lead**, **Assignee**
2. Made all fields non-mandatory (removed all required red asterisks, added `allowClear` to all selects, and updated interface types to optional).

### Commit 16d587d
**Date/Time:** Thu Sep 3 11:17:17 2026 +0530
**Commit Message:** Integrate StationPolicyAssignmentModal in Reactive Maintenance Create Service Work modal
**Files Modified:** 
- `src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx`
**Summary of Changes:** 
Added the second modal (`StationPolicyAssignmentModal`) to the Reactive Maintenance module:
1. When creating service work in `ReactiveMaintenancePage.tsx`, if recommended preventive works from different stations or policies are selected (`linkedWorkIds.length > 0 && uniqueStations.length > 1`), clicking "Create Work" opens the Station Policy & Assignment Review Modal.
2. Displays each station in separate cards with its policy name in plain text, and non-mandatory fields ordered as Primary Approver, Secondary Approver, Team Lead, and Assignee.
3. Upon confirmation or canceling/clicking the top back arrow, smoothly returns to the Create Service Work modal or completes the work creation and issues the linked works.

### Commit c9da119
**Date/Time:** Thu Sep 3 11:22:27 2026 +0530
**Commit Message:** Make Team Lead and Assignee optional across Reactive and Preventive Maintenance modals
**Files Modified:** 
- `src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx`
- `src/components/IssueWorkModal/IssueWorkModal.tsx`
- `src/components/ChecklistModal/ChecklistModal.tsx`
- `src/components/WorklistModal/WorklistModal.tsx`
**Summary of Changes:** 
1. Made `Team Lead` and `Assignee` non-mandatory in **Reactive Maintenance** (`ReactiveMaintenancePage.tsx`):
   - Removed `rules={[{ required: true, ... }]}` and red asterisks `*` from both fields.
   - Enabled `allowClear` on both `<Select>` components.
2. In **Create Preventive Work / Issue Work** (`IssueWorkModal.tsx`):
   - Added `allowClear` on the Assignee (`teamMembers`) select in both single and bulk issue modes.
3. In `ChecklistModal.tsx` and `WorklistModal.tsx`:
   - Removed required validation from `assignee` and added `allowClear`.

### Commit 9e6fec3
**Date/Time:** Thu Sep 3 11:37:08 2026 +0530
**Commit Message:** Remove explanatory subtitle from StationPolicyAssignmentModal
**Files Modified:** 
- `src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.tsx`
- `src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.css`
**Summary of Changes:** 
Removed the subtitle text (`Selected works span X different stations governed by separate maintenance policies...`) from the modal header in `StationPolicyAssignmentModal.tsx`, and updated header CSS to align the back arrow button and modal title vertically centered.

---

### Commit: `ddc3ebe`
- **Date**: Thu Sep  3 11:38:23 2026 +0530
- **Message**: `style(master-data): use standard funnel filter icon and add missing hierarchy and make filters in policies`
- **Files Modified**:
  - `src/pages/MasterData/PolicyTab.tsx`
- **Summary**: Removed the explicit search icon override from custom filter dropdowns so that the standard Ant Design funnel icon is used uniformly. Additionally, extended the custom text filtering functionality to the remaining columns (Hierarchy, Make, and Charger Type) in both policy tables, ensuring that all sub-columns under "Applies to" are fully filterable.

---

### Commit: `5908474`
- **Date**: Thu Sep  3 11:46:59 2026 +0530
- **Message**: `feat(master-data): add tree filter dropdown for Hierarchy and Make, and checkbox filter for Work Template`
- **Files Modified**:
  - `src/pages/MasterData/PolicyTab.tsx`
- **Summary**: Upgraded the table filters in the Policies tab to use a customized `Tree` filter dropdown for the Hierarchy and Make columns, bringing them in line with the advanced filtering available in other modules. Additionally, converted the Work Template column filter into a multi-select checkbox list for a more intuitive filtering experience.

---

### Commit e422a64
**Date/Time:** Thu Sep 3 11:58:59 2026 +0530
**Commit Message:** Fix Type | Power column data missing in Preventive Maintenance table
**Files Modified:** 
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
**Summary of Changes:** 
Fixed the "Type | Power" column showing empty values in the Preventive Maintenance table. The issue was caused by stale localStorage data (v14) that was missing the `typePower` field. Bumped localStorage version from `pm_tasks_state_v14` to `pm_tasks_state_v15` to force a fresh reseed with correct `typePower` values, and added a `typePower` fallback (`'DC | 50kW'`) in the restore path to protect against future missing data.

---

### Commit 4faad1f
**Date/Time:** Thu Sep 3 12:43:56 2026 +0530
**Commit Message:** Add policy coverage preview modal to Master Data Policies tab
**Files Modified:** 
- `src/pages/MasterData/MasterDataPage.tsx`
- `src/pages/MasterData/PolicyTab.tsx`
- `src/components/PolicyPreviewModal/PolicyPreviewModal.tsx`
- `src/components/PolicyPreviewModal/PolicyPreviewModal.css`
**Summary of Changes:** 
Added a "Preview" button to the left of the "Create Policy" button in the Master Data Policies tab. Implemented the `PolicyPreviewModal` component with interactive hierarchy level selection matching the provided mockups:
1. **Preventive Maintenance View (Image 1)**: Displays an OEM x Charger Type (AC / DC) matrix table showing covered policies, charger counts, total row and column calculations with Covered (green) and Gap (orange) statuses, highlighting unlinked chargers that have no policy assigned.
2. **Approver and Assignee View (Image 2)**: Displays hierarchy levels, assigned policy, number of covered stations, and status indicators.
3. Includes top segmented controls to toggle between Preventive Maintenance and Approver & Assignee views, dynamic coverage calculations, and informative coverage/gap alert banners.

---

### Commit 0bd94e3
**Date/Time:** Thu Sep 3 12:50:58 2026 +0530
**Commit Message:** Add Asset Care Plan multi-work creation UI to Create Policy modal
**Files Modified:** 
- `src/pages/MasterData/PolicyTab.tsx`
- `src/pages/MasterData/PolicyTab.css`
- `src/utils/policyManagement.ts`
**Summary of Changes:** 
Replaced single Work Name, Frequency, and Template fields in the Create/Edit Preventive Maintenance Policy modal with an **Asset Care Plan** section matching the Charger Master Data ACP UI:
1. Card header with "Asset Care Plan" and "+ Add Work" button in `#E23151`.
2. Structured table layout with headers `WORK`, `FREQUENCY`, and `TEMPLATE`.
3. Work description input (`Enter work descriptions`), frequency number input (`Frequency in months`), template selector (`Select Work Template`), and row delete button.
4. Allows users to link and create multiple maintenance works in one policy definition, creating corresponding PM policy entries with the shared hierarchy and scope conditions.

---

### Commit 5e8b0a1
**Date/Time:** Thu Sep 3 12:54:46 2026 +0530
**Commit Message:** Update Policy Coverage Preview table to match standard Ant Design table UI and remove subtitle
**Files Modified:** 
- `src/components/PolicyPreviewModal/PolicyPreviewModal.tsx`
- `src/components/PolicyPreviewModal/PolicyPreviewModal.css`
**Summary of Changes:** 
1. Replaced custom HTML tables in `PolicyPreviewModal` with standard Ant Design `<Table>` component (`columns`, `dataSource`, `Table.Summary`, `bordered`, `size="middle"`) matching the application table styling, fonts, and headers.
2. Removed subtitle text `"Preview charger and station coverage by policies according to the created hierarchy levels."`.

---

### Commit 4f1b69f
**Date/Time:** Thu Sep 3 12:59:33 2026 +0530
**Commit Message:** Change PM policy section title from Asset Care Plan to Add work to policy
**Files Modified:** 
- `src/pages/MasterData/PolicyTab.tsx`
**Summary of Changes:** 
Changed the section header title in the Create/Edit PM Policy modal from "Asset Care Plan" to **"Add work to policy"** and updated the corresponding validation error message to match.

---

### Commit 95bbd58
**Date/Time:** Thu Sep 3 13:02:51 2026 +0530
**Commit Message:** Style Policy Coverage Preview table to match Master Data table UI
**Files Modified:** 
- `src/components/PolicyPreviewModal/PolicyPreviewModal.tsx`
- `src/components/PolicyPreviewModal/PolicyPreviewModal.css`
**Summary of Changes:** 
1. Styled `PolicyPreviewModal` table to match the Master Data tables: removed harsh vertical grid borders (`bordered={false}`), added clean row dividers (`1px solid #e5e7eb`), `#fafafa` header background, matching cell padding and font hierarchy.
2. Corrected policy condition matching logic so general station-level policies do not falsely override unlinked OEM charger gaps (e.g. ensuring Kempower DC accurately displays as a Gap with warning indicator as per design).

---

### Commit: `753898a`
- **Date**: Thu Sep  3 13:07:24 2026 +0530
- **Message**: `style(template-builder): remove card style from WorkTemplatePreview to match document view`
- **Files Modified**:
  - `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
- **Summary**: Transformed the template builder's preview layout into a seamless document view, matching the Reactive Maintenance work modal. Removed the nested white card layouts, internal borders, and data type colored tags (e.g. Radio, Media, Text) to provide a much cleaner, Cognito-like fillable document representation.

---

### Commit d1b94da
**Date/Time:** Thu Sep 3 14:01:15 2026 +0530
**Commit Message:** Reduce Policy Coverage Preview table height and make rows compact
**Files Modified:** 
- `src/components/PolicyPreviewModal/PolicyPreviewModal.tsx`
- `src/components/PolicyPreviewModal/PolicyPreviewModal.css`
**Summary of Changes:** 
1. Set Ant Design Table `size="small"` for both Preventive Maintenance and Approver & Assignee views.
2. Made table rows compact by reducing cell padding (`7px 14px` for body cells, `8px 14px` for header and footer rows).
3. Decreased vertical gaps between policy title and charger count.
4. Compacted top bar margins, modal padding, and alert banners for a sleek, streamlined presentation.

---

### Commit 2cac085
**Date/Time:** Thu Sep 3 14:03:22 2026 +0530
**Commit Message:** Increase Policy Coverage Preview modal width to 1050px
**Files Modified:** 
- `src/components/PolicyPreviewModal/PolicyPreviewModal.tsx`
**Summary of Changes:** 
Increased the width of `PolicyPreviewModal` from `860px` to `1050px` to provide a more spacious and comfortable view for the policy matrix columns.

---

### Commit: `212db5c`
- **Date**: Thu Sep  3 14:09:54 2026 +0530
- **Message**: `feat(charger-master-data): remove Asset Care Plan from charger creation`
- **Files Modified**:
  - `src/pages/MasterData/MasterDataPage.tsx`
- **Summary**: Completely removed the "Asset Care Plan" (ACP) section from the Charger creation/edit modal in Master Data. This includes removing the dynamic Form.List logic, UI blocks, and the associated warning modal that used to prompt the user if they tried to save without an ACP.

---

### Commit 8e7d672
**Date/Time:** Thu Sep 3 14:17:57 2026 +0530
**Commit Message:** Expand Preventive Maintenance works images with 12 distinct photos and richer attachments
**Files Modified:** 
- `src/utils/mediaRemarks.ts`
- `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- `src/components/ChecklistModal/ChecklistModal.tsx`
- `public/images/pm/pm-5.jpg` to `pm-12.webp`
**Summary of Changes:** 
1. Added 8 new high-resolution EV charger inspection photos (`pm-5.jpg` through `pm-12.webp`) into `public/images/pm/`.
2. Expanded `PM_DEMO_PHOTOS` in `src/utils/mediaRemarks.ts` to 12 distinct photo items with descriptive maintenance remarks (cable terminals, main LT/DB panels, earthing pits, gun cleanliness, internal blower cleaning, surge protection, canopy structure, and safety equipment).
3. Updated photo distribution logic with an ID-based hash offset so checklist items display varied, unique photos across the inspection rather than repeating the same images.
4. Expanded dummy/sample checklist items in `PreventiveMaintenance.tsx` to include multiple photo checkpoints (up to 12 photos).
5. Connected `ChecklistModal`'s Attachment modal to dynamically aggregate all checklist images and documents so opening Attachments displays the full set of inspection photos.

---

### Commit: `756e102`
- **Date**: Thu Sep  3 14:27:17 2026 +0530
- **Message**: `feat(policy): add live coverage preview to policy creation modals`
- **Files Modified**:
  - `src/pages/MasterData/PolicyTab.tsx`
- **Summary**: Added a live "Coverage Preview" panel to the bottom of the "Create Policy" modals (for both PM Policy and PM Schedule tabs). It dynamically watches the form's hierarchy and condition fields. If a user sets a narrow condition (e.g. AC chargers) in a hierarchy, it automatically explains that the new policy will refine the coverage for those specific chargers while existing broader policies will adapt and cover the rest (e.g. DC chargers).

---

### Commit 378a902
**Date/Time:** Thu Sep 3 14:28:52 2026 +0530
**Commit Message:** Update Policy Coverage Preview to feature intuitive metric cards layout and summary KPIs
**Files Modified:** 
- `src/components/PolicyPreviewModal/PolicyPreviewModal.tsx`
- `src/components/PolicyPreviewModal/PolicyPreviewModal.css`
**Summary of Changes:** 
1. Added top summary KPI metric cards row (Total Chargers, AC Coverage, DC Fast Coverage, Coverage Health with gap indicator).
2. Transformed the coverage presentation into visual, easy-to-understand OEM metric cards displaying AC and DC sub-metric blocks, active policy badges, charger counts, and explicit gap indicators.
3. Added a segmented view switcher between "Cards View" (default) and "Table View" so users can switch between visual metric cards and compact table mode seamlessly.
4. Added corresponding metric cards layout for the Approver and Assignee workflow preview.
5. Styled all metric cards with modern borders, typography, colored indicator tags, and hover elevation in `PolicyPreviewModal.css`.

---

### Commit: `0429b89`
- **Date**: Thu Sep  3 14:32:17 2026 +0530
- **Message**: `feat(policy): highlight existing policy name in coverage preview`
- **Files Modified**:
  - `src/pages/MasterData/PolicyTab.tsx`
- **Summary**: Updated the coverage preview logic to automatically find and display the exact name of the existing broader policy that is being overridden by the newly created specific policy. Improved the grammar of the informational message to explicitly reference the existing policy by name.

---

### Commit: `54c228b`
- **Date**: Thu Sep  3 14:33:51 2026 +0530
- **Message**: `feat(policy): hide coverage preview when no policy is overridden`
- **Files Modified**:
  - `src/pages/MasterData/PolicyTab.tsx`
- **Summary**: Adjusted the Coverage Preview panel behavior so that it remains completely hidden unless a true override scenario occurs. The broad informational text was removed, keeping the UI cleaner when a user is simply creating a new standalone policy that doesn't conflict with or refine any existing ones.

---

### Commit a2f4e3e
**Date/Time:** Thu Sep 3 14:34:35 2026 +0530
**Commit Message:** Remove table view from Policy Coverage Preview and retain only the metric cards
**Files Modified:** 
- `src/components/PolicyPreviewModal/PolicyPreviewModal.tsx`
- `src/components/PolicyPreviewModal/PolicyPreviewModal.css`
**Summary of Changes:** 
1. Removed table view, columns definitions, and the segmented Cards/Table toggle from `PolicyPreviewModal.tsx`.
2. Retained exclusively the intuitive metric cards layout featuring top summary KPI cards (Total Chargers, AC Coverage, DC Fast Coverage, Coverage Health) and individual OEM/Hierarchy coverage cards with AC and DC sub-metric blocks.
3. Cleaned up unused table styles from `PolicyPreviewModal.css`.

---

### Commit: `bbdde67`
- **Date**: Thu Sep  3 14:37:11 2026 +0530
- **Message**: `fix(policy): clarify overridden policy text in coverage preview`
- **Files Modified**:
  - `src/pages/MasterData/PolicyTab.tsx`
- **Summary**: Adjusted the wording in the Coverage Preview panel so it explicitly mentions the overridden policy name when describing the fallback logic (e.g., "[Policy X] will now automatically apply only to DC chargers"), rather than using an ambiguous "It".

---

### Commit 80971dd
**Date/Time:** Thu Sep 3 14:37:24 2026 +0530
**Commit Message:** Replace Hierarchy Select with searchable Cascader component in PolicyPreviewModal
**Files Modified:** 
- `src/components/PolicyPreviewModal/PolicyPreviewModal.tsx`
**Summary of Changes:** 
1. Replaced the flat `<Select>` hierarchy dropdown with Ant Design's `<Cascader>` component in `PolicyPreviewModal.tsx`.
2. Connected `HIERARCHY_CASCADER_OPTIONS` to allow drill-down navigation from Country > Region > State > City > Station.
3. Enabled `showSearch` and `changeOnSelect` so users can search across all hierarchy levels and select at any node level.
4. Added dynamic path-to-breadcrumb resolution (`hierarchyDisplayString`) and hierarchical fallback matching so selecting any state, region, city, or station correctly updates the metric cards.

---

### Commit: `7572028`
- **Date**: Thu Sep  3 14:51:06 2026 +0530
- **Message**: `feat(work): convert station policy assignment view to table layout`
- **Files Modified**:
  - `src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.tsx`
- **Summary**: Refactored the "Review Station Policy & Assignees" modal to use an Ant Design `Table` instead of individual stacked cards. Increased the modal width to 1300px and set horizontal scrolling so that the Station Name, Works to Issue, Policy, Primary Approver, Secondary Approver, Team Lead, and Assignees all display cleanly in a single wide row per station.

---

### Commit: `980525a`
- **Date**: Thu Sep  3 14:54:31 2026 +0530
- **Message**: `feat(work): update station assignment table to use CPID chips`
- **Files Modified**:
  - `src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.tsx`
- **Summary**: Updated the "Review Station Policy & Assignees" modal to align with the Preventive Maintenance table UI. Replaced the clunky "Works to Issue" column with a dedicated "CPIDs" column. CPIDs are now dynamically extracted for each station and displayed as compact grey chips, showing a maximum of 2, with a "+X" tooltip chip for any remaining CPIDs.

---

### Commit: `9ed265d`
- **Date**: Thu Sep  3 14:59:07 2026 +0530
- **Message**: `feat(work): remove AI preventive works recommendation from Preventive Maintenance tab`
- **Files Modified**:
  - `src/components/IssueWorkModal/IssueWorkModal.tsx`
- **Summary**: Updated the Issue Work modal to strictly hide the "Recommended preventive works available" AI banner whenever the modal is invoked from the Preventive Maintenance page context. This prevents the system from confusingly recommending PM works when the user is already actively working within the PM flow.

---

### Commit: `958a584`
- **Date**: Thu Sep  3 15:15:08 2026 +0530
- **Message**: `fix(work): restore AI preventive works recommendation banner in IssueWorkModal`
- **Files Modified**:
  - `src/components/IssueWorkModal/IssueWorkModal.tsx`
- **Summary**: Reverted the accidental removal of the "Recommended preventive works available" banner from the `IssueWorkModal`. The banner was successfully removed from the Preventive Maintenance page above the table in a previous commit (`9ed265d`), but it is now correctly retained within the issue work modal.

---

### Commit: `92853c2`
- **Date**: Thu Sep  3 15:19:30 2026 +0530
- **Message**: `style(policy): update Coverage Preview metric cards to match application standard`
- **Files Modified**:
  - `src/components/PolicyPreviewModal/PolicyPreviewModal.tsx`
  - `src/components/PolicyPreviewModal/PolicyPreviewModal.css`
- **Summary**: Redesigned the Policy Coverage Preview metric cards to exactly match the styling and structure of standard application metric cards (e.g., from the Work Management views). The icons and subtext have been removed from the cards, and the hover styles, borders, paddings, backgrounds, and class structures now align with `.summary-card`.

---

### Commit: `f82f343`
- **Date**: Thu Sep  3 15:22:10 2026 +0530
- **Message**: `style(policy): align Station Policy Assignment table UI with Preventive Maintenance table`
- **Files Modified**:
  - `src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.tsx`
  - `src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.css`
- **Summary**: Applied the styling classes and visual layout of the main Preventive Maintenance table to the `StationPolicyAssignmentModal`'s table. Removed the default borders and added matching padding, hover background styling, header backgrounds, and adjusted select dropdown paddings for consistency.

---

### Commit: `27c78c3`
- **Date**: Tue Sep  8 12:17:41 2026 +0530
- **Message**: `feat(template-builder): allow Checklists to act as collapsible task containers`
- **Files Modified**:
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
  - `src/utils/workTemplateModel.ts`
  - `src/pages/MasterData/PolicyTab.tsx`
  - `src/utils/policyManagement.ts`
- **Summary**: Updated the Template Builder so that Checklists now behave structurally like Sections. They are rendered as collapsible containers (`SortableChecklistCard`) with a "+ Add Task" option instead of behaving as flat tasks. The `buildTaskNumbers` logic was also updated so tasks inside Checklists get correct sequentially numbered indexing while the Checklist container itself omits the number. Addressed a recent TypeScript issue with `policyName` in the Master Data Policy Tables to ensure a clean build.

---

### Commit: `2c5706f`
- **Date**: Wed Sep 9 10:27:35 2026 +0530
- **Message**: `fix(checklist): hide remark field for single media upload`
- **Files Modified**:
  - `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
  - `src/utils/checklistDataTypes.ts`
- **Summary**: Adjusted `showsPerSlotRemarks` logic and applied it within `WorkChecklistTaskItem` to ensure that media fields do not display a per-slot remarks text input when configured for a single upload or when only a single media file is uploaded.

---

### Commit: `f88fbdd`
- **Date**: Wed Sep 9 10:33:04 2026 +0530
- **Message**: `fix(template-builder): remove delete option in preview view of work template`
- **Files Modified**:
  - `src/components/WorkChecklistTaskItem/WorkChecklistTaskItem.tsx`
  - `src/pages/TemplateBuilder/WorkTemplateCanvas.tsx`
- **Summary**: Added an `isPreviewMode` property to `WorkChecklistTaskItem` to distinguish the Template Builder's preview environment from live execution. Passed this prop correctly from `WorkTemplatePreview` to ensure that media slot delete buttons are explicitly hidden in the template preview view, preventing users from inadvertently removing template-mandated slots while trying out the form.

---

### Commit: `7525e1f`
- **Date**: Wed Sep 9 11:12:05 2026 +0530
- **Message**: `feat(reactive-maintenance): add description field to Create Service Work modal`
- **Files Modified**:
  - `src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx`
- **Summary**: Added the missing Description text area back into the Create Service Work modal form, placed directly below the Work Title field.

---

### Commit: `e2a5265`
- **Date**: Wed Sep 9 11:13:17 2026 +0530
- **Message**: `fix(issue-work-modal): make description field optional in PM work creation`
- **Files Modified**:
  - `src/components/IssueWorkModal/IssueWorkModal.tsx`
- **Summary**: Removed the `required` validation rule and the mandatory asterisk `*` from the description field in the PM work creation modal so that adding a description is optional.

---

### Commit: `3afb9fe`
- **Date**: Wed Sep 9 11:21:46 2026 +0530
- **Message**: `feat(reactive-maintenance): implement column customization for reactive maintenance table`
- **Files Modified**:
  - `src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx`
- **Summary**: Implemented column customization for the Reactive Maintenance table to match the Preventive Maintenance module. Added a Dropdown config toggle to the table header and managed user preferences using `useLocalStorage` to persist column visibility settings (`rm-visible-columns`).

---

### Commit: `5cfc226`
- **Date**: Wed Sep 9 11:25:45 2026 +0530
- **Message**: `feat(issue-work-modal): update review works title and columns`
- **Files Modified**:
  - `src/components/StationPolicyAssignmentModal/StationPolicyAssignmentModal.tsx`
  - `src/components/IssueWorkModal/IssueWorkModal.tsx`
  - `src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx`
- **Summary**: Changed the title of the station assignment modal from "Review Station Policy & Assignees" to "Review Works". Removed the "Policy" column entirely. Added "Date Range" (pulling the target dates) and "Priority" (rendered dynamically with colored SVG icons) columns to the table.

---

### Commit: `c944944`
- **Date**: Wed Sep 9 12:34:56 2026 +0530
- **Message**: `feat(notifications): add notifications for accepted status across modules`
- **Files Modified**:
  - `src/data/notificationCatalog.ts`
  - `src/hooks/useNotificationInbox.ts`
- **Summary**: Added "moved to accepted status" notification configurations for Checklists, Milestones, Preventive Maintenance, and Reactive Maintenance in the `notificationCatalog.ts`, dynamically rendering them as options in the Settings UI. Included mock data seed payloads in `useNotificationInbox.ts` to simulate these alerts arriving in the Notifications inbox and top-bar.

---

### Commit: `16e035c`
- **Date**: Wed Sep 9 15:07:53 2026 +0530
- **Message**: `feat(tables): add unassigned work age column to RM and change work age format to X days`
- **Files Modified**:
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
  - `src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx`
- **Summary**: Added "Unassigned work age" column to the Reactive Maintenance table (interface field, mock data, column config, column definition). Changed all work age displays from short format (e.g. "2d") to full "X days" format across both PM and RM tables.

---

### Commit: `838d08d`
- **Date**: Wed Sep 9 16:00:11 2026 +0530
- **Message**: `feat(issue-modal): redesign bulk 'Review & Issue PM Works' modal with policy groups and work description text`
- **Files Modified**:
  - `src/components/IssueWorkModal/IssueWorkModal.tsx`
  - `src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx`
- **Summary**: Redesigned the bulk "Review & Issue PM Works" modal to group selected works under policy sections. Formatted work rows to show work description text specifying assigned personnel, team lead, primary/secondary approvers, priority, and date range.

---

### Commit: `cf9873d`
- **Date**: Wed Sep 9 16:09:57 2026 +0530
- **Message**: `style(issue-modal): polish bulk review works modal layout, cards, and styling to match reference image`
- **Files Modified**:
  - `src/components/IssueWorkModal/IssueWorkModal.tsx`
- **Summary**: Aligned the bulk "Review & Issue PM Works" modal design with the reference mockup. Implemented the Common Settings banner, policy group cards with collapsible sections, subtitle description lines visible across states, row numbering, station and CPID labels, clickable blue styles for assignees/dates/priority, "Using policy" and "Overridden" status tags, and bottom summary toolbar with document icon and issue button.

---

### Commit: `ab7897b`
- **Date**: Wed Sep 9 16:15:10 2026 +0530
- **Message**: `feat(issue-modal): align bulk review works modal with application UI standards (Ant Design Table, IBM Plex Sans, FontAwesome icons, status chips)`
- **Files Modified**:
  - `src/components/IssueWorkModal/IssueWorkModal.css`
  - `src/components/IssueWorkModal/IssueWorkModal.tsx`
- **Summary**: Refactored the work item rows inside each policy group to use Ant Design's `<Table>` component, ensuring full visual and behavioral alignment with application table standards (hover states, padding, column alignments). Replaced inline SVGs with standard FontAwesome icons (`faChevronDown`, `faChevronRight`, `faFileAlt`, `faPaperPlane`, `faTimes`). Applied application design tokens for typography (`IBM Plex Sans`), brand colors (`#E23151`, `#0065FF`), and standard status chips (`.policy-status-chip.covered` and `.policy-status-chip.gap`).

---

### Commit: `7f27c2d`
- **Date**: Wed Sep 9 16:16:31 2026 +0530
- **Message**: `style(issue-modal): remove icon from Confirm & Issue button`
- **Files Modified**:
  - `src/components/IssueWorkModal/IssueWorkModal.tsx`
- **Summary**: Removed the icon from the "Confirm & Issue" button in the bulk Review & Issue PM Works modal to keep buttons clean with text only.

---

### Commit: `b2f27e1`
- **Date**: Wed Sep 9 16:24:52 2026 +0530
- **Message**: `style(issue-modal): match collapse and expand card UI with Template Builder`
- **Files Modified**:
  - `src/components/IssueWorkModal/IssueWorkModal.css`
  - `src/components/IssueWorkModal/IssueWorkModal.tsx`
- **Summary**: Redesigned policy group collapse/expand cards in the bulk Review & Issue PM Works modal to match the application's Template Builder card UI pattern. Replaced the custom square chevron box with the standard `faCaretDown` caret icon positioned at the right of the header with smooth 180-degree rotation transition (`transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)`). Aligned card borders (`1px solid #cbd5e1`), subtle background (`#f8fafc`), header padding, and typography with Template Builder's `.work-section-card` styling.

---

### Commit: `607afa4`
- **Date**: Wed Sep 9 16:27:14 2026 +0530
- **Message**: `style(issue-modal): remove issuance summary badge from modal footer`
- **Files Modified**:
  - `src/components/IssueWorkModal/IssueWorkModal.css`
  - `src/components/IssueWorkModal/IssueWorkModal.tsx`
- **Summary**: Removed the bottom-left issuance summary block (`100 works ready for issuance / 4 policy groups • 1 work overridden` and document icon) from the modal footer. Aligned the footer action buttons (`Cancel` and `Confirm & Issue`) to the right (`justify-content: flex-end`).

---

### Commit: `eadaf2c`
- **Date**: Wed Sep 9 17:20:02 2026 +0530
- **Message**: `style(issue-modal): update highlight text and metadata color from blue to application primary (#E23151)`
- **Files Modified**:
  - `src/components/IssueWorkModal/IssueWorkModal.tsx`
- **Summary**: Updated all highlight elements in the bulk Review & Issue PM Works modal from blue (`#0065FF`) to the application's primary brand color (`#E23151`). This includes the inline highlighted work description text (assignees, team lead, primary/secondary approvers, priority, date range), policy group header metadata (Date Range and Priority values), Common Settings banner values, and the "+ Show more works" button link.

---

### Commit: `2d20d08`
- **Date**: Wed Sep 9 17:22:30 2026 +0530
- **Message**: `style(issue-modal): increase bulk review modal width from 1100px to 1350px`
- **Files Modified**:
  - `src/components/IssueWorkModal/IssueWorkModal.tsx`
- **Summary**: Increased the bulk "Review & Issue PM Works" modal width from `1100px` to `1350px` (matching the width of the single work issuance modal), providing additional horizontal breathing room for the multi-column table layout and long descriptive work rows.

---

### Commit: `e7ebedd`
- **Date**: Wed Sep 9 17:30:25 2026 +0530
- **Message**: `style(MasterData): render Template Type chips in default grey color`
- **Files Modified**:
  - `src/pages/MasterData/MasterDataPage.tsx`
- **Summary**: Updated the Template Type column renderer in the Master Data Templates tab to display `<Tag>{type}</Tag>` without explicit color props, automatically restoring the application's clean default grey chip styling (`background: #f5f5f5; color: #666666; border: 1px solid #e0e0e0;`) for all template types ("Installation", "Work").

---

### Commit: `11b08b6`
- **Date**: Wed Sep 9 17:39:50 2026 +0530
- **Message**: `feat(MasterData): add Charger and Type & Power sub-tabs with power range configuration`
- **Files Modified**:
  - `src/pages/MasterData/MasterDataPage.tsx`
- **Summary**: Introduced nested sub-tabs under Master Data > Chargers ("Charger" and "Type & Power"). Created full management interface for charger types (AC, DC, DC+, HPC) with power range configurations (min/max kW, discrete supported rating chips, descriptions, active/inactive statuses), interactive add/edit modal, delete popconfirm, dynamic header Add button routing, and localStorage persistence with search filtering.

---

### Commit: `d7ec6c9`
- **Date**: Wed Sep 9 17:43:09 2026 +0530
- **Message**: `style(MasterData): rename main tab Chargers to Charger Specs`
- **Files Modified**:
  - `src/pages/MasterData/MasterDataPage.tsx`
- **Summary**: Renamed the primary tab label in Master Data from "Chargers" to "Charger Specs", housing the "Charger" catalog and "Type & Power" sub-tabs.

---

### Commit: `db9ce89`
- **Date**: Wed Sep 9 17:49:49 2026 +0530
- **Message**: `feat(MasterData): remove Supported Ratings, Description, and Status from Type & Power tab`
- **Files Modified**:
  - `src/pages/MasterData/MasterDataPage.tsx`
- **Summary**: Removed Supported Ratings, Description, and Status columns from the Type & Power table under Master Data > Charger Specs, keeping only Type, Power Range (min kW – max kW), and Actions. Also streamlined the Add/Edit Type & Power modal to focus solely on Charger Type and Min/Max Power inputs.

---

### Commit: `c3975d9`
- **Date**: Wed Sep 9 17:55:28 2026 +0530
- **Message**: `style(MasterData): apply 8px rounded corners to Min and Max Power inputs in Type & Power modal`
- **Files Modified**:
  - `src/pages/MasterData/MasterDataPage.tsx`
  - `src/pages/MasterData/MasterDataPage.css`
- **Summary**: Aligned the border radius and height of the Min Power (kW) and Max Power (kW) input controls in the Type & Power modal with the application's standard 8px rounded styling. Fixed the outer input number wrapper and inner elements so that the left input field has `border-radius: 8px 0 0 8px` and the "kW" addon has `border-radius: 0 8px 8px 0`, eliminating sharp square corners.

---

### Commit: `9a200b6`
- **Date**: Wed Sep 9 18:08:54 2026 +0530
- **Message**: `feat(MasterData): change Charger Type to text input and add overlap warning on save`
- **Files Modified**:
  - `src/pages/MasterData/MasterDataPage.tsx`
  - `src/pages/MasterData/MasterDataPage.css`
- **Summary**: Changed the Charger Type field in the Add/Edit Type & Power Configuration modal from a fixed dropdown to an open text input allowing users to enter any custom charger type. Added real-time inline overlap detection and an Overlap Warning confirmation dialog on save when a duplicate charger type or overlapping power range is detected, allowing users to proceed or adjust.






## Commit: c5dd93f
**Date:** 2026-09-29 17:29:59 +0530
**Message:** feat: show custom field names in notification filters instead of generic title

**Files Modified:**
- src/components/Header/Header.tsx
- src/pages/Notifications/NotificationsPage.tsx

**Summary:**
- **Updated Custom Field Filter Titles (`NotificationsPage.tsx`, `Header.tsx`)**:
  - Replaced the single, generic "Custom fields" filter option in the notification tree select dropdown with a dynamically generated list of actual text custom field names (e.g., "Charger", "ETA").
  - Mapped over `textCustomFields` (loaded from `masterDataCustomFields` in `localStorage`) to push individual nodes with `title: field.title` and `value: custom_field:ID`.
  - Updated the filter matching logic to correctly identify and match notifications using the `custom_field:` prefix.

---

## Commit: 8e774f3
**Date:** Wed Sep 30 11:56:56 2026 +0530
**Message:** feat(installation): separate project and station custom fields into their own column groups

**Files Modified:**
- src/pages/Installation/Installation.tsx

**Summary:**
- **Updates (`Installation.tsx`)**:
  - Extracted project custom fields from `Project details` into a new `Project fields` top-level option.
  - Renamed the `Charging Stations` column option to `Station fields` for consistency and clarity.
  - Reordered the `Configure columns` menu so that `Project fields` and `Station fields` immediately follow `Project details`.
  - Applied the same grouping and labeling separation to the main table header groups.

---

### Mobile Repository (`r-one_mob`) Commit: `0858c5a`
- **Date**: Wed Sep 30 11:55:23 2026 +0530
- **Message**: `feat(tasks): remove add another slot and delete slot options for field team`
- **Files Modified**:
  - `src/screens/TaskDetailScreen.tsx`
- **Summary**: Removed the `+ Add Another Slot` button and trash can delete icons (`trash-o`) from multi-response entry items on mobile. Predefined checklist template slots (such as `EP-1 Value (Ohms)` and `EP-2 Value (Ohms)`) are fixed to match the template defined in the web portal, preventing the field team from adding custom slots or removing required checklist slots during execution.


**Message:** fix(charger-details): prevent multi-select dropdowns from expanding row height
- **Updates (`ProjectDetailChargerTable.tsx`)**:
  - Added `maxTagCount="responsive"` to the `Accessories` multi-select dropdown to prevent it from rendering multiple lines of tags and expanding the table row vertically.
  - Implemented the `multi-select` datatype renderer for dynamic charger custom fields, explicitly setting `maxTagCount="responsive"` so that future multi-select custom fields will cleanly collapse their tags and preserve uniform row heights.

**Message:** fix(charger-details): fix multi-select dropdown closing on select and improve read-only display
- **Updates (`ProjectDetailChargerTable.tsx`)**:
  - Changed `maxTagCount="responsive"` to `maxTagCount={1}` for both the `Accessories` column and the dynamic `multi-select` custom fields. This stabilizes the dropdown layout within the table cell, preventing it from incorrectly closing each time an option is selected.
  - Implemented a collapsed `+N` badge view for the read-only display of multi-select fields (e.g. displaying "Option A", and a "+2" tag). 
  - Added a `Tooltip` that reveals the remaining selected items when hovering over the `+N` tag, keeping the row height compact even after saving.

**Message:** fix(settings): render missing catalog custom fields in settings accordion
- **Updates (`SettingsPage.tsx`)**:
  - The previous refactor moved standard date custom fields (`ETA` and `Installation date`) from "Other Alerts" to the "Custom Fields" module in the catalog. Since `SettingsPage.tsx` explicitly renders dynamic Custom Fields from local storage in its own panel (bypassing the catalog map), the standard date custom fields were inadvertently hidden.
  - Re-integrated the standard custom fields back into the Custom Fields accordion section by injecting `notificationCatalog.filter(d => d.module === 'Custom Fields')` immediately before mapping the dynamic fields.

**Message:** fix(notifications): update date custom field labels to match exact phrasing
- **Updates (`notificationCatalog.ts`, `useNotificationInbox.ts`)**:
  - Renamed `ETA` to `Estimated Time of Arrival` and `Installation date` to `Installation Date` across the catalog and mock data to ensure exact parity with the dynamic custom fields configured by the user.

**Message:** chore(mock-data): populate additional mock custom fields and match notification appearance
- **Updates (`notificationCatalog.ts`, `useNotificationInbox.ts`, `SettingsPage.tsx`)**:
  - Added additional standard mock custom fields to the notification catalog (`Data richiesta di allaccio`, `Scadenza preventivo`, etc.) to match the provided layout requirements.
  - Adjusted default checkbox selection states in the Settings panel so only `Estimated Time of Arrival` and `Installation Date` are selected by default.
  - Updated the mock notifications in the inbox to explicitly display the title `"Charger Custom Field Date Updated"` with the exact description body provided in the reference designs.

---

## Commit: `0e09c7d`
- **Date**: Wed Sep 30 12:15:58 2026 +0530
- **Message**: `feat(templates): integrate remarks input into instruction tasks and remove separate remarks tasks`
- **Files Modified**:
  - `src/data/evChargerPmWorkTemplate.ts`
  - `src/data/htYardPmWorkTemplate.ts`
  - `src/data/sowOmWorkTemplate.ts`
- **Summary**: Stripped the "Remarks:" / "Instruction:" prefix from instruction task descriptions across all preventive maintenance templates (`Monthly PM for EV Charger`, `Half yearly PM for HT Yard`, `Monthly PM for EV Infra`). Changed the instruction task `dataType` from `'none'` to `'text'` to embed the remarks input directly within the instruction task. Removed the redundant standalone `inputRemarksTask` ("Remarks") from the end of all checklists. Updated total task count constants accordingly.

---

### Mobile Repository (`r-one_mob`) Commit: `85f0111`
- **Date**: Wed Sep 30 12:15:24 2026 +0530
- **Message**: `feat(checklists): integrate remarks input into instruction tasks and remove separate remarks tasks`
- **Files Modified**:
  - `src/data/fieldDemo.ts`
  - `src/screens/TaskDetailScreen.tsx`
- **Summary**:
  - Stripped the "Remarks:" prefix in `cleanInstructionLabel` so instruction labels display clean text (e.g., "Check for cuts, cracks or discoloration at cable ends and sleeves.") without "Remarks:" prefix.
  - Converted `instructionRow` from `type: 'none'` / `dataType: 'None'` to `type: 'text'` / `dataType: 'Short text'`, embedding the remarks text input box directly within the instruction task.
  - Removed the separate `Remarks` (`Short text`) task from under all checklists across `PREVENTIVE_EV_CHARGER_MONTHLY_CHECKLIST`, `PREVENTIVE_EV_INFRA_MONTHLY_CHECKLIST`, `PREVENTIVE_HT_YARD_CHECKLIST`, and `REACTIVE_FAULT_CHECKLIST`.
  - Set default single-line text input placeholder to `"Enter remarks..."` in `TaskDetailScreen.tsx` (`MultiResponseEntryItem` and `getChecklistPlaceholder`).


**Message:** revert(notifications): restore field name titles and custom tag text based on original logic request
- **Updates (`notificationCatalog.ts`, `useNotificationInbox.ts`, `NotificationsPage.tsx`)**:
  - Reverted the hardcoded Italian mock fields that were added to match the image, ensuring the catalog logic stays focused on the core functionality.
  - Reverted the notification titles to natively display the field name (e.g. `ETA`, `Installation date`) instead of statically forcing "Charger Custom Field Date Updated".
  - Updated the tag renderer in `NotificationsPage.tsx` so that when a notification belongs to the `Custom Fields` module, it does not display the text "Custom Fields" (which was redundant), but instead displays its relational target area (e.g., "Charger" or "Project") as requested.

**Message:** chore(mock-data): remove specific client name from mock notifications
- **Updates (`useNotificationInbox.ts`)**:
  - Replaced specific client references ("Powy UAT") in mock notification descriptions with a generic "System Administrator".

**Message:** feat(installation): implement compact `+N` badge view for multi-select custom fields in Project table
- **Updates (`Installation.tsx`)**:
  - Updated `renderCustomFieldCell` to render multi-select custom field values (either arrays or comma-separated strings) as a collapsed `+N` badge format.
  - The first selected item is displayed in-line with an ellipsis, followed by a dynamically generated `+N` tag for any overflow options. Hovering over the tag reveals the hidden items in a tooltip, keeping the row height compact and consistent with other columns.

**Message:** feat(mock-data): add default multi-select custom field to project table
- **Updates (`Installation.tsx`, `prototypeData.json`)**:
  - Added a new default custom field `"All stakeholders involved"` of type `multiselect` to `DEFAULT_PROJECT_DETAIL_CUSTOM_FIELDS` and the default localStorage seed.
  - Added this field (`field-pd-multi-1`) to `DEFAULT_VISIBLE_COLUMN_KEYS` so it displays in the main Project Installation table by default.
  - Seeded the first 5 mock projects in `prototypeData.json` with sample multi-select values to immediately demonstrate the compact `+N` badge rendering logic.

**Message:** fix: enforce single-line text truncation with +N badge for ASSEGNAZIONE and stakeholder custom fields
- **Updates (`Installation.tsx`)**:
  - Changed default `ASSEGNAZIONE` field `datatype` from `text` to `multiselect` in `DEFAULT_PROJECT_DETAIL_CUSTOM_FIELDS`.
  - Updated `renderCustomFieldCell` to automatically split comma-separated strings for "ASSEGNAZIONE" and "All stakeholders" fields, enabling the `+N` badge view even if they were originally saved as text.
  - Implemented CSS flex rules (`flexWrap: 'nowrap'`, `flex: '0 1 auto'`, `textOverflow: 'ellipsis'`) in the `+N` badge renderer to ensure the first text item truncates with an ellipsis and the `+N` badge stays inline on a single row, preventing ugly line breaks in narrow columns.

**Message:** fix: enforce single-line +N badge formatting across all tables including charger details
- **Updates (`ProjectDetailChargerTable.tsx`)**:
  - Applied the strict single-line CSS flex logic (`flexWrap: 'nowrap'`, `flex: '0 1 auto'`, `textOverflow: 'ellipsis'`) to the multiselect custom fields and Accessories read-only renderer inside the Charger Details table. This ensures complete consistency across the entire app so tags never wrap onto a second line.

### Commit `e338ccf` & `17719ba` (main) / `135e6ec` & `6fe7dd2` (powy_oct)
- **Date**: 2026-09-30
- **Message**: fix(ui): use more robust flex layout to ensure single-line text truncation with +N badges & chore: remove accidental test files
- **Files Modified**: 
  - `src/pages/Installation/Installation.tsx`
  - `src/components/ChargerDetailsTable/ProjectDetailChargerTable.tsx`
- **Summary**: Updated the flex layout for multi-select custom fields in both the main installation table and charger details table. Replaced `flexShrink` with explicit `flex: 1 1 0%` and `width: 100%` containers to guarantee the text truncates properly and the `+N` badge stays perfectly inline on a single row, fixing a wrapping bug in Ant Design table cells. Removed temporary debug files accidentally pushed.

### Commit `7e60236` (main) / `26de6ee` (powy_oct)
- **Date**: 2026-09-30
- **Message**: fix(notifications): display field name in custom field notification titles
- **Files Modified**: 
  - `src/hooks/useNotificationInbox.ts`
- **Summary**: Updated mock notification data titles to dynamically display the custom field name ("Estimated Time of Arrival Date Updated" and "Installation Date Updated") instead of the generic "Charger Custom Field Date Updated", as requested by user feedback matching new UI mockups.

### Commit `17561d9` (powy_oct)
- **Date**: 2026-09-30
- **Message**: feat(installation): separate project and station custom fields into their own column groups
- **Files Modified**: 
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Cherry-picked an earlier commit from `main` to `powy_oct` that properly separates custom fields into "Project fields" and "Station fields" expandable column groups in the Installation table config, placing them directly after "Project details" and renaming the old "Charging Stations" label.

### Commit `7251117` (main) / `32038a9` (powy_oct)
- **Date**: 2026-09-30
- **Message**: fix(installation): swap order of Station fields and Project fields in table configuration
- **Files Modified**: 
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Swapped the order of "Station fields" and "Project fields" in the Column Configuration dropdown and the actual table layout, so that "Station fields" appears first, as requested.

### Commit `ae61907` (main) / `8a57d54` (powy_oct)
- **Date**: 2026-10-05
- **Message**: fix(notifications): remove 'custom' word from charger field update descriptions
- **Files Modified**: 
  - `src/hooks/useNotificationInbox.ts`
- **Summary**: Removed the word "custom" from the description of mock notification data. The text now reads `charger field "Estimated Time of Arrival"` instead of `charger custom field`.

### Commit `958e3a2` (main) / `3d7804f` (powy_oct)
- **Date**: 2026-10-05
- **Message**: fix(notifications): strictly format custom field mock data titles and descriptions according to rules
- **Files Modified**: 
  - `src/hooks/useNotificationInbox.ts`
- **Summary**: Adjusted mock notification titles and descriptions to strictly include quotes around the field names and updater names (e.g. `"[Field Name]" Date Updated`) to perfectly match the notification formatting rules table.

### Commit `c2ec15b` (main) / `4541cf3` (powy_oct)
- **Date**: 2026-10-05
- **Message**: fix(ui): use Popover instead of Tooltip for custom field multi-select dropdowns
- **Files Modified**: 
  - `src/pages/Installation/Installation.tsx`
  - `src/components/ChargerDetailsTable/ProjectDetailChargerTable.tsx`
- **Summary**: Changed the tooltip component rendering extra multi-select values (e.g., `+2` badge) from `<Tooltip>` to `<Popover>` so that the overlay adopts a white background and popover styling, while still exclusively displaying just the list of names inside.

### Commit `0984687` (main) / `fce1e39` (powy_oct)
- **Date**: 2026-10-05
- **Message**: fix(ui): bypass global flex-direction column override by changing div to span in custom field renderers
- **Files Modified**: 
  - `src/pages/Installation/Installation.tsx`
  - `src/components/ChargerDetailsTable/ProjectDetailChargerTable.tsx`
- **Summary**: Investigated an issue where the `+N` badges on custom fields (e.g. `ASSEGNAZIONE`) were wrapping to the next line despite inline flexbox constraints. Discovered a global CSS override (`td>div { flex-direction: column !important }`) in `Installation.css`. Refactored the custom field renderer to use `<span>` flex containers instead of `<div>` to successfully bypass this override and ensure the items remain strictly on a single line.

### Commit `b985454` (main) / `e3e2449` (powy_oct)
- **Date**: 2026-10-05
- **Message**: feat: display custom field filters based on data type (dropdown/multiselect = searchable, date = range, number = range, text = sort only)
- **Files Modified**: 
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Updated `getCustomFieldColumnDefinition` in the Installation module to render specific filter types according to the custom field's data type, fulfilling the user's requirements: Dropdown/Multiselect fields now explicitly enable `filterSearch`, Date fields render a `DatePicker.RangePicker` dropdown with logic to evaluate range overlaps, Number fields render `NumberFilterDropdown` with min/max filtering, and Text fields have filters entirely disabled (leaving only the sorter).

### Commit `254114d` (main) / `27ea6b7` (powy_oct)
- **Date**: 2026-10-05
- **Message**: fix(ui): clicking reset in column config no longer selects custom station and project fields by default
- **Files Modified**: 
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Removed custom station fields (`stationCustomFieldsColumnConfigChildren`), custom project fields (`projectDetailCustomFieldsColumnConfigChildren`), and mock custom fields (`field-2`, `field-pd-multi-1`) from `defaultVisibleColumnKeys` and `DEFAULT_VISIBLE_COLUMN_KEYS`. Now when the user clicks the "Reset" button in the column configuration popover, "Station fields" and "Project fields" correctly default to unselected.

### Commit `2248986` (main) / `18ee1ad` (powy_oct)
- **Date**: 2026-10-05
- **Message**: style(ui): add solid black border and item separators to +N multiselect popovers
- **Files Modified**: 
  - `src/pages/Installation/Installation.tsx`
  - `src/components/ChargerDetailsTable/ProjectDetailChargerTable.tsx`
- **Summary**: Addressed user feedback by updating the `+N` popover styling for custom fields to have a solid black border (`overlayInnerStyle={{ border: '1px solid black', padding: 0 }}`) and adding separator lines between each individual item in the popover dropdown for better readability and clear visual separation.

### Commit `c19a280` (main) / `151c20d` (powy_oct)
- **Date**: 2026-10-05
- **Message**: fix(ui): expand width of DatePicker.RangePicker in table filters so start and end dates render on a single line
- **Files Modified**: 
  - `src/pages/Installation/Installation.tsx`
  - `src/components/ChargerDetailsTable/ProjectDetailChargerTable.tsx`
- **Summary**: Updated all `DatePicker.RangePicker` components used in table column filters (including custom date fields, built-in date fields, and live charger date filter) to force `width: '280px'` instead of letting it adapt automatically, which previously caused the start and end date inputs to awkwardly wrap across two lines.

### Commit `f5fdb76` (main) / `d323be1` (powy_oct)
- **Date**: 2026-10-05
- **Message**: feat(ui): replace checkbox list filters with DatePicker.RangePicker for all built-in date columns
- **Files Modified**: 
  - `src/pages/Installation/Installation.tsx`
- **Summary**: Refactored the built-in date columns (`Project Planned Start`, `Project Actual Start`, `Project Planned End`, `Project Actual End`, and `Signature Date`) to use a `DatePicker.RangePicker` dropdown for filtering, replacing the default Ant Design checkbox list array filter. This ensures a consistent date range filtering experience across all date-based fields (custom and built-in) in the Installation module table.
