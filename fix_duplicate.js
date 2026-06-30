const fs = require('fs');
const path = require('path');

const pmPath = path.join(__dirname, 'src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx');
let pmContent = fs.readFileSync(pmPath, 'utf8');

// Remove existing assignees everywhere in the mock data block, but NOT in the interface or component logic!
// Let's only do it within the rawMockData array
const dataStart = pmContent.indexOf('const rawMockData: MaintenanceTask[] = [');
const dataEnd = pmContent.indexOf('];', dataStart);

if (dataStart !== -1 && dataEnd !== -1) {
  let mockDataBlock = pmContent.substring(dataStart, dataEnd);
  
  // Remove all assignee keys in the mock data block
  mockDataBlock = mockDataBlock.replace(/\s*assignee:\s*'[^']*',?/g, '');
  
  pmContent = pmContent.substring(0, dataStart) + mockDataBlock + pmContent.substring(dataEnd);
}

fs.writeFileSync(pmPath, pmContent, 'utf8');
