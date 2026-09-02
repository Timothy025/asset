const fs = require('fs');
const path = require('path');

const assigneesList = ['Rohit Kumar', 'Tamizh Vanan', 'Arvind Sharma', 'Admin User', 'John Smith', 'Sarah Johnson'];
let assigneeIndex = 0;

// 1. Fix PreventiveMaintenance.tsx
const pmPath = path.join(__dirname, 'src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx');
let pmContent = fs.readFileSync(pmPath, 'utf8');

// Insert assignee right after assignedBy
pmContent = pmContent.replace(/(assignedBy:\s*'[^']+',)(\n\s*\})/g, (match, p1, p2) => {
    return `${p1}\n      assignee: '${assigneesList[assigneeIndex++ % assigneesList.length]}',${p2}`;
});

fs.writeFileSync(pmPath, pmContent, 'utf8');

// 2. Check ReactiveMaintenancePage.tsx for localStorage caching
const wmPath = path.join(__dirname, 'src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx');
let wmContent = fs.readFileSync(wmPath, 'utf8');

if (wmContent.includes('localStorage.getItem(')) {
    // If it uses local storage for the tasks, change the key
    wmContent = wmContent.replace(/'wm_tasks_state'/g, "'wm_tasks_state_v2'");
    fs.writeFileSync(wmPath, wmContent, 'utf8');
}

console.log("Fixed assignees in PM.");
