const fs = require('fs');
const path = require('path');

// 1. Update notificationCatalog.ts
const catalogPath = path.join(__dirname, 'src/data/notificationCatalog.ts');
let catalogContent = fs.readFileSync(catalogPath, 'utf8');

// Remove Field Worker Settings from catalog
catalogContent = catalogContent.replace(/,\s*\{\s*key:\s*'46'.*?Field Worker Settings.*?\n.*?\n.*?\n/g, '\n');

// Reorder notificationModules
catalogContent = catalogContent.replace(
  /export const notificationModules: NotificationModule\[\] = \[\s*'Projects',\s*'Checklists',\s*'Milestones',\s*'KPIs',\s*'Other Alerts'\s*,\s*'Preventive Maintenance',\s*'Reactive Maintenance',\s*'Field Worker Settings'\s*\];/,
  `export const notificationModules: NotificationModule[] = [
  'Projects',
  'Checklists',
  'Milestones',
  'Preventive Maintenance',
  'Reactive Maintenance',
  'KPIs',
  'Other Alerts'
];`
);

fs.writeFileSync(catalogPath, catalogContent, 'utf8');

// 2. Update NotificationsPage.tsx
const notifPath = path.join(__dirname, 'src/pages/Notifications/NotificationsPage.tsx');
let notifContent = fs.readFileSync(notifPath, 'utf8');

notifContent = notifContent.replace(/,\s*'Field Worker Settings': \{\s*icon: faEnvelope,\s*accent: '#1890ff',\s*surface: '#e6f7ff'\s*\}/, '');
// And remove it from the Record type signature if it was there (we didn't add it to the generic signature, TS inferred it)

fs.writeFileSync(notifPath, notifContent, 'utf8');

console.log("Updated files");
