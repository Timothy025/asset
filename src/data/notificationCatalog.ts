export const notificationCatalog = [
  { key: '1', module: 'Projects', action: 'Create Project', daysParameter: 'No', notes: 'Alert when a new project is created' },
  { key: '2', module: 'Projects', action: 'Project Baselined', daysParameter: 'No', notes: 'Alert when baseline is generated' },
  { key: '4', module: 'Projects', action: 'Project Scheduled Dates Edited', daysParameter: 'No', notes: 'Alert when project scheduled dates are modified' },
  { key: '5', module: 'Projects', action: 'Project Signature Date Added', daysParameter: 'No', notes: 'Alert when a project signature date is added' },
  { key: '6', module: 'Projects', action: 'Project Signature Date Edited', daysParameter: 'No', notes: 'Alert when a project signature date is modified' },
  { key: '7', module: 'Projects', action: 'Project Deleted', daysParameter: 'No', notes: 'Alert when project is deleted' },
  { key: '8', module: 'Projects', action: 'Project Archived', daysParameter: 'No', notes: 'Alert when project is archived' },
  { key: '9', module: 'Projects', action: 'Project Taken Live', daysParameter: 'No', notes: 'Alert when project status moves to Live' },
  { key: '10', module: 'Projects', action: 'Project Completed', daysParameter: 'Yes', notes: 'Days offset relative to project completion date' },
  { key: '11', module: 'Projects', action: 'FC Added', daysParameter: 'No', notes: 'Alert when a Forecast entry is added' },
  { key: '12', module: 'Projects', action: 'FC Edited', daysParameter: 'No', notes: 'Alert when a Forecast entry is modified' },
  { key: '12a', module: 'Projects', action: 'FC Reached Alert', daysParameter: 'No', notes: 'Alert when FC threshold or target is reached' },
  { key: '13', module: 'Checklists', action: 'Checklist Created', daysParameter: 'No', notes: 'Alert when a checklist is created' },
  { key: '14', module: 'Checklists', action: 'Checklist Assigned', daysParameter: 'No', notes: 'Alert when checklist is assigned to a user' },
  { key: '15', module: 'Checklists', action: 'Checklist Moved to Working', daysParameter: 'No', notes: 'Status change notification' },
  { key: '16', module: 'Checklists', action: 'Checklist Moved to Under Review', daysParameter: 'Yes', notes: 'Relative to checklist review due date' },
  { key: '17', module: 'Checklists', action: 'Checklist Completed', daysParameter: 'Yes', notes: 'Relative to checklist completion due date' },
  { key: '18', module: 'Checklists', action: 'Checklist Marked as Not Applicable', daysParameter: 'No', notes: 'Alert when checklist or task is marked as not applicable' },
  { key: '19', module: 'Milestones', action: 'Milestone Assigned', daysParameter: 'No', notes: 'Alert when a milestone is assigned' },
  { key: '20', module: 'Milestones', action: 'Milestone Moved to Working', daysParameter: 'No', notes: 'Status change notification' },
  { key: '21', module: 'Milestones', action: 'Milestone Moved to Under Review', daysParameter: 'Yes', notes: 'Relative to milestone review due date' },
  { key: '22', module: 'Milestones', action: 'Milestone Completed', daysParameter: 'Yes', notes: 'Relative to milestone completion date' },
  { key: '23', module: 'KPIs', action: 'KPI Not Started', daysParameter: 'Yes', notes: 'Alert when KPI start date is reached but status is still not started' },
  { key: '24', module: 'KPIs', action: 'KPI Delayed', daysParameter: 'No', notes: 'Alert when KPI due date is exceeded' },
  { key: '25', module: 'KPIs', action: 'KPI Completion', daysParameter: 'Yes', notes: 'Relative to KPI completion date' },
  { key: '26', module: 'Other Alerts', action: 'DSO Days Left', daysParameter: 'Yes', notes: 'Based on remaining DSO days' },
  { key: '27', module: 'Other Alerts', action: 'Charger Warranty Expiration', daysParameter: 'Yes', notes: 'Relative to charger warranty end date' }
] as const;

export type NotificationCatalogItem = (typeof notificationCatalog)[number];
export type NotificationModule = NotificationCatalogItem['module'];
export type NotificationAction = NotificationCatalogItem['action'];
export type NotificationDaysParameter = NotificationCatalogItem['daysParameter'];

export const notificationModules: NotificationModule[] = [
  'Projects',
  'Checklists',
  'Milestones',
  'KPIs',
  'Other Alerts'
];

export const notificationActions: NotificationAction[] = notificationCatalog.map(
  (item) => item.action
) as NotificationAction[];

export const getNotificationCatalogItem = (
  action: NotificationAction
): NotificationCatalogItem | undefined =>
  notificationCatalog.find((item) => item.action === action);
