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
  { key: '49', module: 'Checklists', action: 'Checklist moved to accepted status', daysParameter: 'No', notes: 'Alert when checklist status changes to accepted' },
  { key: '12', module: 'Checklists', action: 'Checklist moved to working', daysParameter: 'No', notes: 'Alert when checklist status changes to working' },
  { key: '13', module: 'Checklists', action: 'Checklist moved to under review', daysParameter: 'No', notes: 'Alert when checklist status changes to under review' },
  { key: '14', module: 'Checklists', action: 'Checklist has been completed', daysParameter: 'No', notes: 'Alert when a checklist is completed' },
  { key: '15', module: 'Checklists', action: 'Checklist deadline approaching', daysParameter: 'Yes', notes: 'Relative to the checklist due date' },
  { key: '16', module: 'Checklists', action: 'Checklist not started near schedule start', daysParameter: 'Yes', notes: 'Relative to the checklist scheduled start date' },
  { key: '17', module: 'Checklists', action: 'Comment has been added', daysParameter: 'No', notes: 'Alert when a new comment is added to a checklist' },
  { key: '18', module: 'Milestones', action: 'Milestone has been assigned', daysParameter: 'No', notes: 'Alert when a milestone is assigned' },
  { key: '50', module: 'Milestones', action: 'Milestone moved to accepted status', daysParameter: 'No', notes: 'Alert when milestone status changes to accepted' },
  { key: '19', module: 'Milestones', action: 'Milestone moved to working', daysParameter: 'No', notes: 'Alert when milestone status changes to working' },
  { key: '20', module: 'Milestones', action: 'Milestone moved to under review', daysParameter: 'No', notes: 'Alert when milestone status changes to under review' },
  { key: '21', module: 'Milestones', action: 'Milestone has been completed', daysParameter: 'No', notes: 'Alert when a milestone is completed' },
  { key: '22', module: 'Milestones', action: 'Milestone deadline approaching', daysParameter: 'Yes', notes: 'Relative to the milestone due date' },
  { key: '23', module: 'Milestones', action: 'Milestone not started near schedule start', daysParameter: 'Yes', notes: 'Relative to the milestone scheduled start date' },
  { key: '24', module: 'Milestones', action: 'Comment has been added', daysParameter: 'No', notes: 'Alert when a new comment is added to a milestone' },
  { key: '25', module: 'KPIs', action: 'KPI target reached but not started', daysParameter: 'Yes', notes: 'Alert when KPI target date is reached but work has not started' },
  { key: '26', module: 'KPIs', action: 'KPI target days exceeded', daysParameter: 'No', notes: 'Alert when KPI target days are exceeded' },
  { key: '27', module: 'KPIs', action: 'KPI has been completed', daysParameter: 'No', notes: 'Alert when a KPI is completed' },

  { key: '30', module: 'Preventive Maintenance', action: 'Preventive Maintenance has been created', daysParameter: 'No', notes: 'Alert when a PM is created' },
  { key: '31', module: 'Preventive Maintenance', action: 'Preventive Maintenance has been assigned', daysParameter: 'No', notes: 'Alert when a PM is assigned' },
  { key: '51', module: 'Preventive Maintenance', action: 'Preventive Maintenance has been accepted', daysParameter: 'No', notes: 'Alert when a PM is accepted' },
  { key: '53', module: 'Preventive Maintenance', action: 'Preventive Maintenance has been rejected', daysParameter: 'No', notes: 'Alert when a PM is rejected' },
  { key: '32', module: 'Preventive Maintenance', action: 'Preventive Maintenance moved to working', daysParameter: 'No', notes: 'Alert when PM status changes to working' },
  { key: '33', module: 'Preventive Maintenance', action: 'Preventive Maintenance moved to under review', daysParameter: 'No', notes: 'Alert when PM status changes to under review' },
  { key: '34', module: 'Preventive Maintenance', action: 'Preventive Maintenance has been completed', daysParameter: 'No', notes: 'Alert when a PM is completed' },
  { key: '35', module: 'Preventive Maintenance', action: 'Preventive Maintenance deadline approaching', daysParameter: 'Yes', notes: 'Relative to the PM due date' },
  { key: '36', module: 'Preventive Maintenance', action: 'Preventive Maintenance not started near schedule start', daysParameter: 'Yes', notes: 'Relative to the PM scheduled start date' },
  { key: '37', module: 'Preventive Maintenance', action: 'Comment has been added', daysParameter: 'No', notes: 'Alert when a new comment is added to a PM' },
  
  { key: '38', module: 'Reactive Maintenance', action: 'Work has been created', daysParameter: 'No', notes: 'Alert when a Work is created' },
  { key: '39', module: 'Reactive Maintenance', action: 'Work has been assigned', daysParameter: 'No', notes: 'Alert when a Work is assigned' },
  { key: '52', module: 'Reactive Maintenance', action: 'Work has been accepted', daysParameter: 'No', notes: 'Alert when a Work is accepted' },
  { key: '54', module: 'Reactive Maintenance', action: 'Work has been rejected', daysParameter: 'No', notes: 'Alert when a Work is rejected' },
  { key: '40', module: 'Reactive Maintenance', action: 'Work moved to working', daysParameter: 'No', notes: 'Alert when Work status changes to working' },
  { key: '41', module: 'Reactive Maintenance', action: 'Work moved to under review', daysParameter: 'No', notes: 'Alert when Work status changes to under review' },
  { key: '42', module: 'Reactive Maintenance', action: 'Work has been completed', daysParameter: 'No', notes: 'Alert when a Work is completed' },
  { key: '43', module: 'Reactive Maintenance', action: 'Work deadline approaching', daysParameter: 'Yes', notes: 'Relative to the Work due date' },
  { key: '44', module: 'Reactive Maintenance', action: 'Work not started near schedule start', daysParameter: 'Yes', notes: 'Relative to the Work scheduled start date' },
  { key: '45', module: 'Reactive Maintenance', action: 'Comment has been added', daysParameter: 'No', notes: 'Alert when a new comment is added to a Reactive Maintenance' },

  { key: '28', module: 'Other Alerts', action: 'DSO deadline reached', daysParameter: 'Yes', notes: 'Relative to the DSO deadline' },
  { key: '29', module: 'Other Alerts', action: 'Charger warranty expired', daysParameter: 'Yes', notes: 'Relative to the charger warranty end date' },
  { key: '46', module: 'Other Alerts', action: 'Franchisee charger warranty expiration approaching', daysParameter: 'Yes', notes: 'Alert before franchisee charger warranty expires (e.g. 30 days before)' },
  { key: '47', module: 'Custom Fields', action: 'Estimated Time of Arrival', daysParameter: 'No', notes: 'Alert when ETA is added or updated' },
  { key: '48', module: 'Custom Fields', action: 'Installation Date', daysParameter: 'No', notes: 'Alert when installation date is added or updated' },
  { key: '55', module: 'Custom Fields', action: 'Data richiesta di allaccio', daysParameter: 'No', notes: 'Alert when field is updated' },
  { key: '56', module: 'Custom Fields', action: 'Scadenza preventivo', daysParameter: 'No', notes: 'Alert when field is updated' },
  { key: '57', module: 'Custom Fields', action: 'Preventivo ricevuto data', daysParameter: 'No', notes: 'Alert when field is updated' },
  { key: '58', module: 'Custom Fields', action: 'Preventivo accettato data', daysParameter: 'No', notes: 'Alert when field is updated' },
  { key: '59', module: 'Custom Fields', action: 'POD posato data', daysParameter: 'No', notes: 'Alert when field is updated' },
  { key: '60', module: 'Custom Fields', action: 'POD attivo data', daysParameter: 'No', notes: 'Alert when field is updated' },
  { key: '61', module: 'Custom Fields', action: 'Station Signature Date', daysParameter: 'No', notes: 'Alert when field is updated' }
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
  'Preventive Maintenance',
  'Reactive Maintenance',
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
