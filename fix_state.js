const fs = require('fs');
const path = require('path');

const pmPath = path.join(__dirname, 'src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx');
let pmContent = fs.readFileSync(pmPath, 'utf8');

// 1. Interface
pmContent = pmContent.replace(
  "state: 'Open' | 'Closed' | 'On Hold' | 'Cancelled';",
  "state: string;"
);

// 2. Mock Data
const geoStates = ['California', 'Texas', 'New York', 'Florida', 'Illinois'];
let pmIndex = 0;
pmContent = pmContent.replace(/state:\s*'[^']+',/g, (match) => {
  const newState = geoStates[pmIndex % geoStates.length];
  pmIndex++;
  return `state: '${newState}',`;
});

// 3. Column Definition
const oldPmStateColumn = `      {
        title: 'State',
        dataIndex: 'state',
        key: 'state',
        width: 110,
        filteredValue: getControlledFilterValue(tableFilters.state),
        filters: [
          { text: 'Open', value: 'Open' },
          { text: 'Closed', value: 'Closed' },
          { text: 'On Hold', value: 'On Hold' },
          { text: 'Cancelled', value: 'Cancelled' }
        ],
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          return record.state === String(value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => a.state.localeCompare(b.state),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (state: string) => {
          const colorMap: Record<string, string> = {
            'Open': 'green',
            'Closed': 'default',
            'On Hold': 'orange',
            'Cancelled': 'red'
          };
          return (
            <Tag
              color={colorMap[state] || 'default'}
              style={{ fontWeight: 500, border: 'none', borderRadius: '4px' }}
            >
              {state}
            </Tag>
          );
        },
      },`;

const newPmStateColumn = `      {
        title: 'State',
        dataIndex: 'state',
        key: 'state',
        width: 130,
        ellipsis: true,
        filteredValue: getControlledFilterValue(tableFilters.state),
        filters: Array.from(new Set(maintenanceTasks.map(t => t.state).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          return record.state === String(value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.state || '').localeCompare(b.state || ''),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (state: string) => state || '-',
      },`;

pmContent = pmContent.replace(oldPmStateColumn, newPmStateColumn);

// 4. Local Storage
pmContent = pmContent.replace(
  `!parsed[0].state`,
  `(!parsed[0].state || ['Open', 'Closed', 'On Hold', 'Cancelled'].includes(parsed[0].state))`
);

fs.writeFileSync(pmPath, pmContent, 'utf8');
console.log('Fixed PM');

// WORK MANAGEMENT
const wmPath = path.join(__dirname, 'src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx');
let wmContent = fs.readFileSync(wmPath, 'utf8');

// 1. Interface
wmContent = wmContent.replace(
  "state: 'Open' | 'Closed' | 'On Hold' | 'Cancelled';",
  "state: string;"
);

// 2. Mock Data
let wmIndex = 0;
wmContent = wmContent.replace(/state:\s*'[^']+',/g, (match) => {
  const newState = geoStates[wmIndex % geoStates.length];
  wmIndex++;
  return `state: '${newState}',`;
});

// 3. Column Definition
const oldWmStateColumn = `    {
      title: 'State',
      dataIndex: 'state',
      key: 'state',
      width: 110,
      filters: [
        { text: 'Open', value: 'Open' },
        { text: 'Closed', value: 'Closed' },
        { text: 'On Hold', value: 'On Hold' },
        { text: 'Cancelled', value: 'Cancelled' }
      ],
      onFilter: (value: any, record: ServiceWork) => record.state === value,
      sorter: (a: ServiceWork, b: ServiceWork) => a.state.localeCompare(b.state),
      render: (state: string) => {
        const colorMap: Record<string, string> = {
          'Open': 'green',
          'Closed': 'default',
          'On Hold': 'orange',
          'Cancelled': 'red'
        };
        return (
          <Tag
            color={colorMap[state] || 'default'}
            style={{ fontWeight: 500, border: 'none', borderRadius: '4px' }}
          >
            {state}
          </Tag>
        );
      },
    },`;

const newWmStateColumn = `    {
      title: 'State',
      dataIndex: 'state',
      key: 'state',
      width: 130,
      ellipsis: true,
      filters: Array.from(new Set(serviceWorksData.map(w => w.state).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
      onFilter: (value: any, record: ServiceWork) => record.state === value,
      sorter: (a: ServiceWork, b: ServiceWork) => (a.state || '').localeCompare(b.state || ''),
      render: (state: string) => state || '-',
    },`;

wmContent = wmContent.replace(oldWmStateColumn, newWmStateColumn);

// 4. Update handleTaskCardClick conversion function in WM (which hardcoded 'Open' previously)
wmContent = wmContent.replace(
  "state: 'Open' as const,",
  "state: task.location?.split(',')[1]?.trim() || 'California',"
);

fs.writeFileSync(wmPath, wmContent, 'utf8');
console.log('Fixed WM');
