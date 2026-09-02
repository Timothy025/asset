const fs = require('fs');
const path = require('path');

const wmPath = path.join(__dirname, 'src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx');
let wmContent = fs.readFileSync(wmPath, 'utf8');

// Replace the line that is causing the error. I will look for state: task.location and replace the whole line.
wmContent = wmContent.replace(
  /state:\s*task\.location\?\.split\('[^']*'\)\[1\]\?\.trim\(\)\s*\|\|\s*'[^']+',/g,
  "state: 'California',"
);
fs.writeFileSync(wmPath, wmContent, 'utf8');
