const fs = require('fs');
const path = require('path');

// 1. Fix ActivityModal (remove avatar and color)
const activityPath = path.join(__dirname, 'src/components/ActivityModal/ActivityModal.tsx');
let activityContent = fs.readFileSync(activityPath, 'utf8');
activityContent = activityContent.replace(/avatar: 'CU',\n\s*color: 'blue'/, '');
// Wait, they might have trailing comma issues. Let's just do a string replace on the whole block
activityContent = activityContent.replace(
  `        timestamp: new Date().toISOString(),\n        avatar: 'CU',\n        color: 'blue'\n      }`,
  `        timestamp: new Date().toISOString()\n      }`
);
fs.writeFileSync(activityPath, activityContent, 'utf8');

// 2. Fix ChecklistModal (remove Duplicate Dropdown)
const checklistPath = path.join(__dirname, 'src/components/ChecklistModal/ChecklistModal.tsx');
let checklistContent = fs.readFileSync(checklistPath, 'utf8');

// I'll just clean up all imports from antd and make it a single clean import, or just remove the duplicates.
// The easiest is to remove `, Dropdown` and then add it cleanly if needed.
// Actually, antd imports might span multiple lines.
// Let's just use string replace for `, Dropdown` -> `` except for one.
// Or even simpler:
checklistContent = checklistContent.replace(/, Dropdown/g, '');
checklistContent = checklistContent.replace(/import {([^}]*)} from 'antd';/, "import { $1, Dropdown } from 'antd';");

fs.writeFileSync(checklistPath, checklistContent, 'utf8');
