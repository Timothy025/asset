const fs = require('fs');
const path = require('path');

const pmPath = path.join(__dirname, 'src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx');
let pmContent = fs.readFileSync(pmPath, 'utf8');

const states = ['Open', 'Closed', 'On Hold', 'Cancelled'];
const leads = ['John Smith', 'Sarah Johnson', 'Mike Wilson', 'Lisa Brown', 'David Chen', 'Tom Anderson'];
const creators = ['Admin User', 'System', 'Rohit Kumar', 'Tamizh Vanan', 'Arvind Sharma'];
const assigners = ['Rohit Kumar', 'Tamizh Vanan', 'Arvind Sharma', 'Admin User'];

// 1. Update MaintenanceTask interface
pmContent = pmContent.replace(
  "status: 'UnAssigned' | 'Assigned' | 'In Progress' | 'Completed';",
  "status: 'UnAssigned' | 'Assigned' | 'In Progress' | 'Completed';\n  state: 'Open' | 'Closed' | 'On Hold' | 'Cancelled';\n  lead: string;"
).replace(
  "assignee?: string;",
  "assignee?: string;\n  createdBy: string;\n  assignedBy: string;"
);

// 2. Add mock data to all 25 records
let pmRecordCount = 0;
// Match soldBy in data objects but not in the interface
pmContent = pmContent.replace(/(soldBy:\s*'[^']+')(\s*,|\s*\n)/g, (match, p1, p2) => {
  const state = pmRecordCount % 10 === 0 ? 'Closed' : 'Open';
  const lead = leads[pmRecordCount % leads.length];
  const createdBy = creators[pmRecordCount % creators.length];
  const assignedBy = (pmRecordCount % 3 === 0) ? '' : assigners[pmRecordCount % assigners.length];
  pmRecordCount++;
  return `${p1},\n      state: '${state}',\n      lead: '${lead}',\n      createdBy: '${createdBy}',\n      assignedBy: '${assignedBy}'${p2}`;
});
console.log(`Updated ${pmRecordCount} records in PM`);

// 3. Update tableFilters state type
pmContent = pmContent.replace(
  "status?: string | string[];",
  "status?: string | string[];\n    state?: string | string[];\n    lead?: string | string[];\n    assignee?: string | string[];\n    createdBy?: string | string[];\n    assignedBy?: string | string[];"
);

// 4. Update handleTableFilterChange
pmContent = pmContent.replace(
  "} else if (key === 'status') {",
  "} else if (key === 'state') {\n          newTableFilters.state = filters[key];\n        } else if (key === 'lead') {\n          newTableFilters.lead = filters[key];\n        } else if (key === 'assigneeCol') {\n          newTableFilters.assignee = filters[key];\n        } else if (key === 'createdBy') {\n          newTableFilters.createdBy = filters[key];\n        } else if (key === 'assignedBy') {\n          newTableFilters.assignedBy = filters[key];\n        } else if (key === 'status') {"
);

// 5. Add 5 new column definitions
const newPmColumns = `      {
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
      },
      {
        title: 'Lead',
        dataIndex: 'lead',
        key: 'lead',
        width: 130,
        ellipsis: true,
        filteredValue: getControlledFilterValue(tableFilters.lead),
        filters: Array.from(new Set(maintenanceTasks.map(t => t.lead).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          return record.lead === String(value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.lead || '').localeCompare(b.lead || ''),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (lead: string) => lead || '-',
      },
      {
        title: 'Assignee',
        dataIndex: 'assignee',
        key: 'assigneeCol',
        width: 130,
        ellipsis: true,
        filteredValue: getControlledFilterValue(tableFilters.assignee),
        filters: Array.from(new Set(maintenanceTasks.map(t => t.assignee).filter(Boolean))).sort().map(name => ({ text: name as string, value: name as string })),
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          return record.assignee === String(value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.assignee || '').localeCompare(b.assignee || ''),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (assignee: string) => assignee || '-',
      },
      {
        title: 'Created By',
        dataIndex: 'createdBy',
        key: 'createdBy',
        width: 130,
        ellipsis: true,
        filteredValue: getControlledFilterValue(tableFilters.createdBy),
        filters: Array.from(new Set(maintenanceTasks.map(t => t.createdBy).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          return record.createdBy === String(value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.createdBy || '').localeCompare(b.createdBy || ''),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (createdBy: string) => createdBy || '-',
      },
      {
        title: 'Assigned By',
        dataIndex: 'assignedBy',
        key: 'assignedBy',
        width: 130,
        ellipsis: true,
        filteredValue: getControlledFilterValue(tableFilters.assignedBy),
        filters: Array.from(new Set(maintenanceTasks.map(t => t.assignedBy).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          return record.assignedBy === String(value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.assignedBy || '').localeCompare(b.assignedBy || ''),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (assignedBy: string) => assignedBy || '-',
      }\n`;

pmContent = pmContent.replace(
  "      }\n    ];\n\n    baseColumns.push({",
  "      },\n" + newPmColumns + "    ];\n\n    baseColumns.push({"
);

// 6. Update columns useMemo dependency array
pmContent = pmContent.replace(
  "}, [filterType, chargingStationTreeData, makeModelTreeData, navigate, tableFilters]);",
  "}, [filterType, chargingStationTreeData, makeModelTreeData, navigate, tableFilters, maintenanceTasks]);"
);

// 7. Add filter logic in filteredMaintenanceTasks useMemo
const newPmFilterLogic = `
    // Apply state filter
    if (tableFilters.state && tableFilters.state.length > 0) {
      const filterValues = Array.isArray(tableFilters.state) ? tableFilters.state : [tableFilters.state];
      filtered = filtered.filter(task => filterValues.includes(task.state));
    }

    // Apply lead filter
    if (tableFilters.lead && tableFilters.lead.length > 0) {
      const filterValues = Array.isArray(tableFilters.lead) ? tableFilters.lead : [tableFilters.lead];
      filtered = filtered.filter(task => filterValues.includes(task.lead));
    }

    // Apply assignee filter
    if (tableFilters.assignee && tableFilters.assignee.length > 0) {
      const filterValues = Array.isArray(tableFilters.assignee) ? tableFilters.assignee : [tableFilters.assignee];
      filtered = filtered.filter(task => filterValues.includes(task.assignee || ''));
    }

    // Apply created by filter
    if (tableFilters.createdBy && tableFilters.createdBy.length > 0) {
      const filterValues = Array.isArray(tableFilters.createdBy) ? tableFilters.createdBy : [tableFilters.createdBy];
      filtered = filtered.filter(task => filterValues.includes(task.createdBy));
    }

    // Apply assigned by filter
    if (tableFilters.assignedBy && tableFilters.assignedBy.length > 0) {
      const filterValues = Array.isArray(tableFilters.assignedBy) ? tableFilters.assignedBy : [tableFilters.assignedBy];
      filtered = filtered.filter(task => filterValues.includes(task.assignedBy));
    }
`;
pmContent = pmContent.replace(
  "    // Apply status filter",
  newPmFilterLogic + "\n    // Apply status filter"
);

// 8. Update global search
pmContent = pmContent.replace(
  "        task.status.toLowerCase().includes(searchTerm) ||",
  "        task.state.toLowerCase().includes(searchTerm) ||\n        task.lead.toLowerCase().includes(searchTerm) ||\n        (task.assignee || '').toLowerCase().includes(searchTerm) ||\n        task.createdBy.toLowerCase().includes(searchTerm) ||\n        task.assignedBy.toLowerCase().includes(searchTerm) ||\n        task.status.toLowerCase().includes(searchTerm) ||"
);

// 9. Add filter tags in JSX
const pmFilterTags = `
              {tableFilters.state && (
                <>
                  {Array.isArray(tableFilters.state) ? tableFilters.state.map((value: string, index: number) => (
                    <Tag
                      key={\`state-filter-\${value}-\${index}\`}
                      closable
                      onClose={() => {
                        if (Array.isArray(tableFilters.state)) {
                          const newValues = tableFilters.state.filter((v: string, i: number) => i !== index)
                          setTableFilters(prev => ({
                            ...prev,
                            state: newValues.length > 0 ? newValues : undefined
                          }))
                        }
                      }}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>State:</span> {value}
                    </Tag>
                  )) : (
                    <Tag
                      key={\`state-filter-\${tableFilters.state}\`}
                      closable
                      onClose={() => setTableFilters(prev => ({ ...prev, state: undefined }))}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>State:</span> {tableFilters.state}
                    </Tag>
                  )}
                </>
              )}
              {tableFilters.lead && (
                <>
                  {Array.isArray(tableFilters.lead) ? tableFilters.lead.map((value: string, index: number) => (
                    <Tag
                      key={\`lead-filter-\${value}-\${index}\`}
                      closable
                      onClose={() => {
                        if (Array.isArray(tableFilters.lead)) {
                          const newValues = tableFilters.lead.filter((v: string, i: number) => i !== index)
                          setTableFilters(prev => ({
                            ...prev,
                            lead: newValues.length > 0 ? newValues : undefined
                          }))
                        }
                      }}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Lead:</span> {value}
                    </Tag>
                  )) : (
                    <Tag
                      key={\`lead-filter-\${tableFilters.lead}\`}
                      closable
                      onClose={() => setTableFilters(prev => ({ ...prev, lead: undefined }))}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Lead:</span> {tableFilters.lead}
                    </Tag>
                  )}
                </>
              )}
              {tableFilters.assignee && (
                <>
                  {Array.isArray(tableFilters.assignee) ? tableFilters.assignee.map((value: string, index: number) => (
                    <Tag
                      key={\`assignee-filter-\${value}-\${index}\`}
                      closable
                      onClose={() => {
                        if (Array.isArray(tableFilters.assignee)) {
                          const newValues = tableFilters.assignee.filter((v: string, i: number) => i !== index)
                          setTableFilters(prev => ({
                            ...prev,
                            assignee: newValues.length > 0 ? newValues : undefined
                          }))
                        }
                      }}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Assignee:</span> {value}
                    </Tag>
                  )) : (
                    <Tag
                      key={\`assignee-filter-\${tableFilters.assignee}\`}
                      closable
                      onClose={() => setTableFilters(prev => ({ ...prev, assignee: undefined }))}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Assignee:</span> {tableFilters.assignee}
                    </Tag>
                  )}
                </>
              )}
              {tableFilters.createdBy && (
                <>
                  {Array.isArray(tableFilters.createdBy) ? tableFilters.createdBy.map((value: string, index: number) => (
                    <Tag
                      key={\`createdBy-filter-\${value}-\${index}\`}
                      closable
                      onClose={() => {
                        if (Array.isArray(tableFilters.createdBy)) {
                          const newValues = tableFilters.createdBy.filter((v: string, i: number) => i !== index)
                          setTableFilters(prev => ({
                            ...prev,
                            createdBy: newValues.length > 0 ? newValues : undefined
                          }))
                        }
                      }}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Created By:</span> {value}
                    </Tag>
                  )) : (
                    <Tag
                      key={\`createdBy-filter-\${tableFilters.createdBy}\`}
                      closable
                      onClose={() => setTableFilters(prev => ({ ...prev, createdBy: undefined }))}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Created By:</span> {tableFilters.createdBy}
                    </Tag>
                  )}
                </>
              )}
              {tableFilters.assignedBy && (
                <>
                  {Array.isArray(tableFilters.assignedBy) ? tableFilters.assignedBy.map((value: string, index: number) => (
                    <Tag
                      key={\`assignedBy-filter-\${value}-\${index}\`}
                      closable
                      onClose={() => {
                        if (Array.isArray(tableFilters.assignedBy)) {
                          const newValues = tableFilters.assignedBy.filter((v: string, i: number) => i !== index)
                          setTableFilters(prev => ({
                            ...prev,
                            assignedBy: newValues.length > 0 ? newValues : undefined
                          }))
                        }
                      }}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Assigned By:</span> {value}
                    </Tag>
                  )) : (
                    <Tag
                      key={\`assignedBy-filter-\${tableFilters.assignedBy}\`}
                      closable
                      onClose={() => setTableFilters(prev => ({ ...prev, assignedBy: undefined }))}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Assigned By:</span> {tableFilters.assignedBy}
                    </Tag>
                  )}
                </>
              )}
`;
pmContent = pmContent.replace(
  "{tableFilters.status && (",
  pmFilterTags + "\n              {tableFilters.status && ("
);

fs.writeFileSync(pmPath, pmContent, 'utf8');

// NOW FOR ReactiveMaintenancePage.tsx
const wmPath = path.join(__dirname, 'src/pages/ReactiveMaintenance/ReactiveMaintenancePage.tsx');
let wmContent = fs.readFileSync(wmPath, 'utf8');

// 1. Update ServiceWork interface
wmContent = wmContent.replace(
  "stage: WorkStage;",
  "stage: WorkStage;\n  state: 'Open' | 'Closed' | 'On Hold' | 'Cancelled';\n  lead: string;"
).replace(
  "assignee?: string;",
  "assignee?: string;\n  createdBy: string;\n  assignedBy: string;"
);

// 2. Add mock data for all 29 records
let wmRecordCount = 0;
wmContent = wmContent.replace(/(updatedAt:\s*'[^']+')(\s*,|\s*\n)/g, (match, p1, p2) => {
  let state = 'Open';
  const lead = leads[wmRecordCount % leads.length];
  const createdBy = creators[wmRecordCount % creators.length];
  const assignedBy = (wmRecordCount % 3 === 0) ? '' : assigners[wmRecordCount % assigners.length];
  
  wmRecordCount++;
  return `${p1},\n    state: '${state}',\n    lead: '${lead}',\n    createdBy: '${createdBy}',\n    assignedBy: '${assignedBy}'${p2}`;
});
console.log(`Updated ${wmRecordCount} records in WM`);

// 3. Add 5 new column definitions
const newWmColumns = `
    {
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
    },
    {
      title: 'Lead',
      dataIndex: 'lead',
      key: 'lead',
      width: 130,
      ellipsis: true,
      filters: Array.from(new Set(serviceWorksData.map(w => w.lead).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
      onFilter: (value: any, record: ServiceWork) => record.lead === value,
      sorter: (a: ServiceWork, b: ServiceWork) => (a.lead || '').localeCompare(b.lead || ''),
      render: (lead: string) => lead || '-',
    },
    {
      title: 'Assignee',
      dataIndex: 'assignee',
      key: 'assigneeCol',
      width: 130,
      ellipsis: true,
      filters: Array.from(new Set(serviceWorksData.map(w => w.assignee).filter(Boolean))).sort().map(name => ({ text: name as string, value: name as string })),
      onFilter: (value: any, record: ServiceWork) => record.assignee === value,
      sorter: (a: ServiceWork, b: ServiceWork) => (a.assignee || '').localeCompare(b.assignee || ''),
      render: (assignee: string) => assignee || '-',
    },
    {
      title: 'Created By',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 130,
      ellipsis: true,
      filters: Array.from(new Set(serviceWorksData.map(w => w.createdBy).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
      onFilter: (value: any, record: ServiceWork) => record.createdBy === value,
      sorter: (a: ServiceWork, b: ServiceWork) => (a.createdBy || '').localeCompare(b.createdBy || ''),
      render: (createdBy: string) => createdBy || '-',
    },
    {
      title: 'Assigned By',
      dataIndex: 'assignedBy',
      key: 'assignedBy',
      width: 130,
      ellipsis: true,
      filters: Array.from(new Set(serviceWorksData.map(w => w.assignedBy).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
      onFilter: (value: any, record: ServiceWork) => record.assignedBy === value,
      sorter: (a: ServiceWork, b: ServiceWork) => (a.assignedBy || '').localeCompare(b.assignedBy || ''),
      render: (assignedBy: string) => assignedBy || '-',
    },
`;

wmContent = wmContent.replace(
  "    {\n      title: 'Priority',",
  newWmColumns + "    {\n      title: 'Priority',"
);

// 4. Update search filter
wmContent = wmContent.replace(
  "        work.title.toLowerCase().includes(searchValue.toLowerCase()) ||",
  "        work.state.toLowerCase().includes(searchValue.toLowerCase()) ||\n        work.lead.toLowerCase().includes(searchValue.toLowerCase()) ||\n        (work.assignee || '').toLowerCase().includes(searchValue.toLowerCase()) ||\n        work.createdBy.toLowerCase().includes(searchValue.toLowerCase()) ||\n        work.assignedBy.toLowerCase().includes(searchValue.toLowerCase()) ||\n        work.title.toLowerCase().includes(searchValue.toLowerCase()) ||"
);

// 5. Update conversion functions in handleTaskCardClick
wmContent = wmContent.replace(
  "      stage: task.stage as WorkStage,",
  "      stage: task.stage as WorkStage,\n      state: 'Open' as const,\n      lead: task.assignee || '',\n      createdBy: 'System',\n      assignedBy: task.assignee ? 'System' : '',"
);

fs.writeFileSync(wmPath, wmContent, 'utf8');
console.log('Update script completed successfully.');
