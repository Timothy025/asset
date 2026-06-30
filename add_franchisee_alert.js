const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/data/notificationCatalog.ts');
let content = fs.readFileSync(filePath, 'utf8');

// Insert after Charger warranty expired
content = content.replace(
  /\{ key: '29', module: 'Other Alerts', action: 'Charger warranty expired', daysParameter: 'Yes', notes: 'Relative to the charger warranty end date' \},/,
  `{ key: '29', module: 'Other Alerts', action: 'Charger warranty expired', daysParameter: 'Yes', notes: 'Relative to the charger warranty end date' },
  { key: '46', module: 'Other Alerts', action: 'Franchisee charger warranty expiration approaching', daysParameter: 'Yes', notes: 'Alert before franchisee charger warranty expires (e.g. 30 days before)' },`
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Added Franchisee charger warranty alert');
