const fs = require('fs');
const path = require('path');

// 1. Update notificationCatalog.ts
const catalogPath = path.join(__dirname, 'src/data/notificationCatalog.ts');
let catalogContent = fs.readFileSync(catalogPath, 'utf8');

const additionalCatalogItems = `
  { key: '30', module: 'Preventive Maintenance', action: 'Preventive Maintenance has been created', daysParameter: 'No', notes: 'Alert when a PM is created' },
  { key: '31', module: 'Preventive Maintenance', action: 'Preventive Maintenance has been assigned', daysParameter: 'No', notes: 'Alert when a PM is assigned' },
  { key: '32', module: 'Preventive Maintenance', action: 'Preventive Maintenance moved to working', daysParameter: 'No', notes: 'Alert when PM status changes to working' },
  { key: '33', module: 'Preventive Maintenance', action: 'Preventive Maintenance moved to under review', daysParameter: 'No', notes: 'Alert when PM status changes to under review' },
  { key: '34', module: 'Preventive Maintenance', action: 'Preventive Maintenance has been completed', daysParameter: 'No', notes: 'Alert when a PM is completed' },
  { key: '35', module: 'Preventive Maintenance', action: 'Preventive Maintenance deadline approaching', daysParameter: 'Yes', notes: 'Relative to the PM due date' },
  { key: '36', module: 'Preventive Maintenance', action: 'Preventive Maintenance not started near schedule start', daysParameter: 'Yes', notes: 'Relative to the PM scheduled start date' },
  { key: '37', module: 'Preventive Maintenance', action: 'Comment has been added', daysParameter: 'No', notes: 'Alert when a new comment is added to a PM' },
  
  { key: '38', module: 'Reactive Maintenance', action: 'Reactive Maintenance has been created', daysParameter: 'No', notes: 'Alert when a Service Work is created' },
  { key: '39', module: 'Reactive Maintenance', action: 'Reactive Maintenance has been assigned', daysParameter: 'No', notes: 'Alert when a Service Work is assigned' },
  { key: '40', module: 'Reactive Maintenance', action: 'Reactive Maintenance moved to working', daysParameter: 'No', notes: 'Alert when Service Work status changes to working' },
  { key: '41', module: 'Reactive Maintenance', action: 'Reactive Maintenance moved to under review', daysParameter: 'No', notes: 'Alert when Service Work status changes to under review' },
  { key: '42', module: 'Reactive Maintenance', action: 'Reactive Maintenance has been completed', daysParameter: 'No', notes: 'Alert when a Service Work is completed' },
  { key: '43', module: 'Reactive Maintenance', action: 'Reactive Maintenance deadline approaching', daysParameter: 'Yes', notes: 'Relative to the Service Work due date' },
  { key: '44', module: 'Reactive Maintenance', action: 'Reactive Maintenance not started near schedule start', daysParameter: 'Yes', notes: 'Relative to the Service Work scheduled start date' },
  { key: '45', module: 'Reactive Maintenance', action: 'Comment has been added', daysParameter: 'No', notes: 'Alert when a new comment is added to a Service Work' },
  
  { key: '46', module: 'Field Worker Settings', action: 'Enable Mobile Push Notifications', daysParameter: 'No', notes: 'Receive instant push alerts on the mobile app' },
  { key: '47', module: 'Field Worker Settings', action: 'Enable SMS Alerts', daysParameter: 'No', notes: 'Receive SMS text messages for high-priority dispatch' },
  { key: '48', module: 'Field Worker Settings', action: 'Enable Daily Email Summaries', daysParameter: 'No', notes: 'Receive a single digest email at the end of the day' }
];`;

catalogContent = catalogContent.replace(/\] as const;/, additionalCatalogItems.replace('];', '] as const;'));

catalogContent = catalogContent.replace(
  /export const notificationModules: NotificationModule\[\] = \[([^\]]+)\];/,
  `export const notificationModules: NotificationModule[] = [$1,
  'Preventive Maintenance',
  'Reactive Maintenance',
  'Field Worker Settings'
];`
);

fs.writeFileSync(catalogPath, catalogContent, 'utf8');

console.log("Updated notificationCatalog.ts");
