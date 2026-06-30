const fs = require('fs');
const path = require('path');

// 1. Update ChargerDetailsTable.tsx
const tablePath = path.join(__dirname, 'src/components/ChargerDetailsTable/ChargerDetailsTable.tsx');
let tableContent = fs.readFileSync(tablePath, 'utf8');

if (!tableContent.includes('includePM?: boolean')) {
  tableContent = tableContent.replace(/export interface ChargerData \{/, "export interface ChargerData {\n  includePM?: boolean;");
}

if (!tableContent.includes('showPreventiveMaintenance?: boolean')) {
  tableContent = tableContent.replace(/interface ChargerDetailsTableProps \{/, "interface ChargerDetailsTableProps {\n  showPreventiveMaintenance?: boolean;");
}

if (!tableContent.includes('showPreventiveMaintenance = false,')) {
  tableContent = tableContent.replace(/columnMode = 'default',/, "columnMode = 'default',\n  showPreventiveMaintenance = false,");
}

// Add the Checkbox column
// We will import Checkbox from antd if it's not already there. It is probably not there in ChargerDetailsTable.tsx.
if (!tableContent.includes(' Checkbox ')) {
  tableContent = tableContent.replace(/import \{([^}]*)\} from 'antd';/, "import { $1, Checkbox } from 'antd';");
}

const pmColumnString = `
    ...(showPreventiveMaintenance ? [{
      title: 'Include PM',
      key: 'includePM',
      width: 100,
      render: (text: any, record: ChargerData) => (
        <Checkbox
          checked={record.includePM || false}
          onChange={(e) => {
            if (onDataChange) {
              const newData = data.map(item => 
                item.key === record.key ? { ...item, includePM: e.target.checked } : item
              );
              onDataChange(newData);
            }
          }}
        />
      )
    }] : []),
`;

// Insert the column right before `isLiveMode` specific columns
tableContent = tableContent.replace(/\.\.\.\(isLiveMode \? \[\{/, pmColumnString + "\n    ...(isLiveMode ? [{");

fs.writeFileSync(tablePath, tableContent, 'utf8');

// 2. Update ProjectDetail.tsx
const projectDetailPath = path.join(__dirname, 'src/pages/ProjectDetail/ProjectDetail.tsx');
let pdContent = fs.readFileSync(projectDetailPath, 'utf8');

pdContent = pdContent.replace(
  /<ChargerDetailsTable\s*\n\s*data=\{chargerData\}\s*\n\s*onDataChange=\{setChargerData\}\s*\n\s*selectedRowKeys=\{selectedRowKeys\}\s*\n\s*onSelectionChange=\{setSelectedRowKeys\}\s*\n\s*\/>/g,
  `<ChargerDetailsTable
                data={chargerData}
                onDataChange={setChargerData}
                selectedRowKeys={selectedRowKeys}
                onSelectionChange={setSelectedRowKeys}
                showPreventiveMaintenance={true}
              />`
);

fs.writeFileSync(projectDetailPath, pdContent, 'utf8');
