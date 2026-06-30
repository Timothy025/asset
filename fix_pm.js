const fs = require('fs');
const path = require('path');

const pmPath = path.join(__dirname, 'src/pages/PreventiveMaintenance/PreventiveMaintenance.tsx');
let pmContent = fs.readFileSync(pmPath, 'utf8');

pmContent = pmContent.replace(
  `        return parsed.map((task: any) => {
          const defaultTask = shifted.find(s => s.id === task.id);
          return {
            ...defaultTask,
            ...task,
            status: task.status === 'Overdue' ? 'UnAssigned' : task.status,
            state: task.state || (defaultTask && defaultTask.state),
            lead: task.lead || (defaultTask && defaultTask.lead),
            createdBy: task.createdBy || (defaultTask && defaultTask.createdBy),
            assignedBy: task.assignedBy || (defaultTask && defaultTask.assignedBy)
          };
        });`,
  `        if (parsed.length > 0 && !parsed[0].state) {
          throw new Error("Old schema");
        }
        return parsed.map((task: any) => ({
          ...task,
          status: task.status === 'Overdue' ? 'UnAssigned' : task.status
        }));`
);

fs.writeFileSync(pmPath, pmContent, 'utf8');
