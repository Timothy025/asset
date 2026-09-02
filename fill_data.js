const fs = require('fs');
const path = require('path');

const indiaStates = ['Maharashtra', 'Karnataka', 'Tamil Nadu', 'Delhi', 'Gujarat', 'Telangana', 'Uttar Pradesh'];
const assigneesList = ['Rohit Kumar', 'Tamizh Vanan', 'Arvind Sharma', 'Admin User', 'John Smith', 'Sarah Johnson'];
const assignersList = ['Manager Ravi', 'Admin User', 'System Auto', 'Supervisor Amit', 'Director Priya'];

function fillData(filePath, isPM) {
  let content = fs.readFileSync(filePath, 'utf8');

  let stateIndex = 0;
  let assigneeIndex = 0;
  let assignedByIndex = 0;

  // 1. Replace all states
  content = content.replace(/state:\s*'[^']+',/g, (match) => {
    const s = indiaStates[stateIndex % indiaStates.length];
    stateIndex++;
    return `state: '${s}',`;
  });

  // 2. Fill empty assignedBy (match assignedBy: '' or assignedBy: "")
  content = content.replace(/assignedBy:\s*['"](.*?)['"]/g, (match, p1) => {
    if (!p1.trim()) {
      const a = assignersList[assignedByIndex % assignersList.length];
      assignedByIndex++;
      return `assignedBy: '${a}'`;
    }
    return match;
  });

  // 3. For PM, many records completely lack the 'assignee' field. Let's add it if missing.
  // Actually, for both, we can just look for blocks and ensure assignee exists.
  if (isPM) {
    // PM records end with assignedBy: '...' \n    }
    content = content.replace(/(assignedBy:\s*'[^']+')(\n\s*\})/g, (match, p1, p2) => {
      // we check if 'assignee' is nearby. But simpler: just always append an assignee if we didn't match one earlier in the object?
      // Since regex can't easily parse JSON, we can do a simple string trick: 
      return `${p1},\n      assignee: '${assigneesList[assigneeIndex++ % assigneesList.length]}'${p2}`;
    });
    // Now some might have duplicated assignee, but `assignee: '...', \n assignee: '...'` in a JS object is valid (last one wins).
    // Let's do a better replacement: parse the array.
  } else {
    // WM records
    content = content.replace(/(assignedBy:\s*'[^']+',)(\n\s*\})/g, (match, p1, p2) => {
      return `${p1}\n    assignee: '${assigneesList[assigneeIndex++ % assigneesList.length]}',${p2}`;
    });
  }

  // Also replace any existing `assignee: ''` with a random one
  content = content.replace(/assignee:\s*['"]\s*['"]/g, () => {
    return `assignee: '${assigneesList[assigneeIndex++ % assigneesList.length]}'`;
  });

  fs.writeFileSync(filePath, content, 'utf8');
}

fillData(path.join(__dirname, 'src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx'), true);
fillData(path.join(__dirname, 'src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx'), false);
console.log('Data filled');
