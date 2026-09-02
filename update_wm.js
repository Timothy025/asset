const fs = require('fs');
const path = require('path');

const wmPath = path.join(__dirname, 'src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx');
let wmContent = fs.readFileSync(wmPath, 'utf8');

const leads = ['John Smith', 'Sarah Johnson', 'Mike Wilson', 'Lisa Brown', 'David Chen', 'Tom Anderson'];
const creators = ['Admin User', 'System', 'Rohit Kumar', 'Tamizh Vanan', 'Arvind Sharma'];
const assigners = ['Rohit Kumar', 'Tamizh Vanan', 'Arvind Sharma', 'Admin User'];

let wmRecordCount = 0;
wmContent = wmContent.replace(/(updatedAt:\s*'[^']+',)/g, (match) => {
  let state = 'Open';
  const lead = leads[wmRecordCount % leads.length];
  const createdBy = creators[wmRecordCount % creators.length];
  const assignedBy = (wmRecordCount % 3 === 0) ? '' : assigners[wmRecordCount % assigners.length];
  
  wmRecordCount++;
  return match + "\n    state: '" + state + "',\n    lead: '" + lead + "',\n    createdBy: '" + createdBy + "',\n    assignedBy: '" + assignedBy + "',";
});
console.log(`Updated ${wmRecordCount} records in WM (data only, as columns were already added)`);

fs.writeFileSync(wmPath, wmContent, 'utf8');
