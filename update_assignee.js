const fs = require('fs');
const path = require('path');

// 1. Update ChecklistModal.tsx
const cmPath = path.join(__dirname, 'src/components/ChecklistModal/ChecklistModal.tsx');
let cmContent = fs.readFileSync(cmPath, 'utf8');

cmContent = cmContent.replace(
  /const handleAddNewItem = \(\) => \{\n    setIsAddItemModalVisible\(true\);\n    \/\/ Reset form instead of using unused state\n    addItemForm\.resetFields\(\);\n  \};/,
  `const handleAddNewItem = () => {
    setIsAddItemModalVisible(true);
    // Reset form instead of using unused state
    addItemForm.resetFields();
    if (task?.assignee) {
      addItemForm.setFieldsValue({ assignee: task.assignee });
    }
  };`
);

fs.writeFileSync(cmPath, cmContent, 'utf8');

// 2. Update ProjectDetail.tsx
const pdPath = path.join(__dirname, 'src/pages/ProjectDetail/ProjectDetail.tsx');
let pdContent = fs.readFileSync(pdPath, 'utf8');

pdContent = pdContent.replace(
  /const handleAddTask = \(stage: ProjectStage\) => \{\n    setShowAddTaskForm\(prev => \(\{ \.\.\.prev, \[stage\]: true \}\)\);\n    setNewTask\(\{\n      title: '',\n      description: '',\n      assignee: '',\n      dataType: 'string'\n    \}\);\n  \};/,
  `const handleAddTask = (stage: ProjectStage) => {
    setShowAddTaskForm(prev => ({ ...prev, [stage]: true }));
    setNewTask({
      title: '',
      description: '',
      assignee: project?.manager || project?.assignees?.[0] || '',
      dataType: 'string'
    });
  };`
);

fs.writeFileSync(pdPath, pdContent, 'utf8');
