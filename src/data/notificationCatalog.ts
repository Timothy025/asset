export const notificationCatalog = [
  { key: '1', module: 'Projects', action: 'Project has been created', daysParameter: 'No', notes: 'Alert when a new project is created' },
  { key: '2', module: 'Projects', action: 'Project has been baselined', daysParameter: 'No', notes: 'Alert when a project is baselined' },
  { key: '3', module: 'Projects', action: 'Project schedule has been updated', daysParameter: 'No', notes: 'Alert when project scheduled dates are modified' },
  { key: '4', module: 'Projects', action: 'Project signature date has been added', daysParameter: 'No', notes: 'Alert when a project signature date is added' },
  { key: '5', module: 'Projects', action: 'Project signature date has been updated', daysParameter: 'No', notes: 'Alert when a project signature date is modified' },
  { key: '6', module: 'Projects', action: 'Charger has been taken live', daysParameter: 'No', notes: 'Alert when a charger is taken live' },
  { key: '7', module: 'Projects', action: 'Project has been completed', daysParameter: 'No', notes: 'Alert when a project is completed' },
  { key: '8', module: 'Projects', action: 'Project forecast deadline reached', daysParameter: 'Yes', notes: 'Relative to the project forecast deadline' },
  { key: '9', module: 'Projects', action: 'Project end date approaching', daysParameter: 'Yes', notes: 'Relative to the project end date' },
  { key: '10', module: 'Checklists', action: 'Checklist has been created', daysParameter: 'No', notes: 'Alert when a checklist is created' },
  { key: '11', module: 'Checklists', action: 'Checklist has been assigned', daysParameter: 'No', notes: 'Alert when a checklist is assigned' },
  { key: '12', module: 'Checklists', action: 'Checklist moved to working', daysParameter: 'No', notes: 'Alert when checklist status changes to working' },
  { key: '13', module: 'Checklists', action: 'Checklist moved to under review', daysParameter: 'No', notes: 'Alert when checklist status changes to under review' },
  { key: '14', module: 'Checklists', action: 'Checklist has been completed', daysParameter: 'No', notes: 'Alert when a checklist is completed' },
  { key: '15', module: 'Checklists', action: 'Checklist deadline approaching', daysParameter: 'Yes', notes: 'Relative to the checklist due date' },
  { key: '16', module: 'Checklists', action: 'Checklist not started near schedule start', daysParameter: 'Yes', notes: 'Relative to the checklist scheduled start date' },
  { key: '17', module: 'Checklists', action: 'Comment has been added', daysParameter: 'No', notes: 'Alert when a new comment is added to a checklist' },
  { key: '18', module: 'Milestones', action: 'Milestone has been assigned', daysParameter: 'No', notes: 'Alert when a milestone is assigned' },
  { key: '19', module: 'Milestones', action: 'Milestone moved to working', daysParameter: 'No', notes: 'Alert when milestone status changes to working' },
  { key: '20', module: 'Milestones', action: 'Milestone moved to under review', daysParameter: 'No', notes: 'Alert when milestone status changes to under review' },
  { key: '21', module: 'Milestones', action: 'Milestone has been completed', daysParameter: 'No', notes: 'Alert when a milestone is completed' },
  { key: '22', module: 'Milestones', action: 'Milestone deadline approaching', daysParameter: 'Yes', notes: 'Relative to the milestone due date' },
  { key: '23', module: 'Milestones', action: 'Milestone not started near schedule start', daysParameter: 'Yes', notes: 'Relative to the milestone scheduled start date' },
  { key: '24', module: 'Milestones', action: 'Comment has been added', daysParameter: 'No', notes: 'Alert when a new comment is added to a milestone' },
  { key: '25', module: 'KPIs', action: 'KPI target reached but not started', daysParameter: 'Yes', notes: 'Alert when KPI target date is reached but work has not started' },
  { key: '26', module: 'KPIs', action: 'KPI target days exceeded', daysParameter: 'No', notes: 'Alert when KPI target days are exceeded' },
  { key: '27', module: 'KPIs', action: 'KPI has been completed', daysParameter: 'No', notes: 'Alert when a KPI is completed' },
  { key: '28', module: 'Other Alerts', action: 'DSO deadline reached', daysParameter: 'Yes', notes: 'Relative to the DSO deadline' },
  { key: '29', module: 'Other Alerts', action: 'Charger warranty expired', daysParameter: 'Yes', notes: 'Relative to the charger warranty end date' }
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

export const notificationActions: NotificationAction[] = Array.from(
  new Set(notificationCatalog.map((item) => item.action))
) as NotificationAction[];

export const getNotificationCatalogItem = (
  action: NotificationAction,
  module?: NotificationModule
): NotificationCatalogItem | undefined =>
  notificationCatalog.find((item) => item.action === action && (!module || item.module === module));
