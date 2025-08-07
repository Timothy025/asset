import React, { useState } from 'react';
import { 
  Table, 
  Checkbox, 
  Tag, 
  Space, 
  Typography, 
  Collapse,
  Button,
  Input,
  Select,
  message,
  Form,
  Modal,
  Divider
} from 'antd';
import { 
  SearchOutlined,
  FilterOutlined,
  DownOutlined,
  SettingOutlined,
  ReloadOutlined,
  InboxOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import { Task, ProjectStage } from '../ProjectDetail';
import { mockWorklists, Worklist } from '../data/mockData';

const { Text, Title } = Typography;
const { Panel } = Collapse;
const { Search } = Input;
const { Option } = Select;
const { TextArea } = Input;

type TaskStatus = 'unassigned' | 'accepted' | 'working' | 'under-review' | 'completed';

interface ListViewProps {
  tasks: Task[];
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
}

const ListView: React.FC<ListViewProps> = ({
  tasks,
  stageLabels,
  getStageColor,
  getPriorityColor,
  onTaskUpdate
}) => {
  const [searchText, setSearchText] = useState('');
  const [stageFilter, setStageFilter] = useState<ProjectStage | 'all'>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dueDateFilter, setDueDateFilter] = useState<string>('all');
  const [isWorklistModalVisible, setIsWorklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedWorklist, setSelectedWorklist] = useState<Worklist | null>(null);
  const [showAddChecklist, setShowAddChecklist] = useState(false);
  const [checklistItems, setChecklistItems] = useState<Array<{
    id: string;
    assignee: string;
    dataType: string;
    taskName: string;
  }>>([]);
  const [newChecklistItem, setNewChecklistItem] = useState({
    assignee: '',
    dataType: 'string',
    taskName: ''
  });
  const [isAddItemModalVisible, setIsAddItemModalVisible] = useState(false);
  const [addItemForm] = Form.useForm();
  const [newWorklistItem, setNewWorklistItem] = useState({
    label: '',
    type: 'string',
    required: false,
    placeholder: '',
    description: '',
    options: ''
  });
  const [showAddTaskForm, setShowAddTaskForm] = useState<Record<ProjectStage, boolean>>({
    'executive-project': false,
    'permitting': false,
    'installation-planning': false,
    'in-installation': false,
    'operational': false
  });
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignee: '',
    dataType: 'string'
  });

  const getTaskStatus = (task: Task): TaskStatus => {
    if (task.completed) return 'completed';
    if (task.stage === 'executive-project') return 'unassigned';
    if (task.stage === 'permitting') return 'accepted';
    if (task.stage === 'installation-planning') return 'working';
    if (task.stage === 'in-installation') return 'under-review';
    if (task.stage === 'operational') return 'completed';
    return 'unassigned';
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#666666';
      case 'accepted': return '#52c41a';
      case 'working': return '#1890ff';
      case 'under-review': return '#faad14';
      case 'completed': return '#722ed1';
      default: return '#666666';
    }
  };

  const handleTaskToggle = (taskId: string, checked: boolean) => {
    onTaskUpdate(taskId, { completed: checked });
  };

  // Filter tasks based on all filters
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchText.toLowerCase()) ||
                         task.description?.toLowerCase().includes(searchText.toLowerCase()) ||
                         task.assignee?.toLowerCase().includes(searchText.toLowerCase());
    
    const matchesStage = stageFilter === 'all' || task.stage === stageFilter;
    const matchesAssignee = assigneeFilter === 'all' || task.assignee === assigneeFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    const matchesStatus = statusFilter === 'all' || task.completed === (statusFilter === 'completed');
    const matchesDueDate = dueDateFilter === 'all' || 
      (dueDateFilter === 'overdue' && new Date(task.dueDate) < new Date()) ||
      (dueDateFilter === 'due-soon' && new Date(task.dueDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) && new Date(task.dueDate) >= new Date()) ||
      (dueDateFilter === 'due-later' && new Date(task.dueDate) > new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
    
    return matchesSearch && matchesStage && matchesAssignee && matchesPriority && matchesStatus && matchesDueDate;
  });

  // Group tasks by stage
  const tasksByStage = filteredTasks.reduce((acc, task) => {
    if (!acc[task.stage]) {
      acc[task.stage] = [];
    }
    acc[task.stage].push(task);
    return acc;
  }, {} as Record<ProjectStage, Task[]>);

  const handleMoveToReview = (stage: ProjectStage) => {
    const stageTasks = tasksByStage[stage];
    if (stageTasks && stageTasks.length > 0) {
      stageTasks.forEach(task => {
        onTaskUpdate(task.id, { completed: true });
      });
      message.success(`All tasks in ${stageLabels[stage]} moved to review!`);
    }
  };

  const handleAddChecklist = () => {
    setShowAddChecklist(true);
  };

  const handleSaveChecklistItem = () => {
    if (newChecklistItem.taskName.trim() && newChecklistItem.assignee.trim()) {
      // Create new checklist item with unique ID
      const newItem = {
        id: `checklist-${Date.now()}`,
        ...newChecklistItem
      };
      
      // Add to checklist items array
      setChecklistItems(prev => [...prev, newItem]);
      
      // Reset form
      setNewChecklistItem({
        assignee: '',
        dataType: 'string',
        taskName: ''
      });
      setShowAddChecklist(false);
      
      message.success('Checklist item added successfully!');
    } else {
      message.error('Please fill in all required fields');
    }
  };

  const handleCancelChecklist = () => {
    setShowAddChecklist(false);
    setNewChecklistItem({
      assignee: '',
      dataType: 'string',
      taskName: ''
    });
  };

  const handleDeleteChecklistItem = (id: string) => {
    setChecklistItems(prev => prev.filter(item => item.id !== id));
    message.success('Checklist item deleted successfully!');
  };

  const handleAddNewWorklistItem = () => {
    setIsAddItemModalVisible(true);
    setNewWorklistItem({
      label: '',
      type: 'string',
      required: false,
      placeholder: '',
      description: '',
      options: ''
    });
  };

  const handleSaveNewWorklistItem = async () => {
    try {
      const values = await addItemForm.validateFields();
      
      const newItem = {
        id: `worklist-item-${Date.now()}`,
        label: values.label,
        type: values.type,
        required: values.required,
        placeholder: values.placeholder || '',
        description: values.description || '',
        options: values.type === 'select' ? values.options?.split(',').map((opt: string) => opt.trim()) : undefined
      };

      // For now, we'll just show a success message
      // In a real app, you'd save this to your worklist data
      message.success('New worklist item added successfully!');
      setIsAddItemModalVisible(false);
      addItemForm.resetFields();
    } catch (error) {
      message.error('Please fill in all required fields');
    }
  };

  const handleCancelAddWorklistItem = () => {
    setIsAddItemModalVisible(false);
    addItemForm.resetFields();
  };

  const handleAddTask = (stage: ProjectStage) => {
    setShowAddTaskForm(prev => ({ ...prev, [stage]: true }));
    setNewTask({
      title: '',
      description: '',
      assignee: '',
      dataType: 'string'
    });
  };

  const handleSaveNewTask = (stage: ProjectStage) => {
    if (!newTask.title.trim()) {
      message.error('Please enter a task title');
      return;
    }

    const newTaskItem = {
      id: `task-${Date.now()}`,
      title: newTask.title,
      description: newTask.description,
      assignee: newTask.assignee,
      dataType: newTask.dataType,
      stage: stage,
      dueDate: new Date().toISOString(),
      completed: false
    };

    // In a real app, you would call onTaskUpdate or add to tasks array
    message.success(`New task "${newTask.title}" added to ${stageLabels[stage]}!`);
    
    setShowAddTaskForm(prev => ({ ...prev, [stage]: false }));
    setNewTask({
      title: '',
      description: '',
      assignee: '',
      dataType: 'string'
    });
  };

  const handleCancelAddTask = (stage: ProjectStage) => {
    setShowAddTaskForm(prev => ({ ...prev, [stage]: false }));
    setNewTask({
      title: '',
      description: '',
      assignee: '',
      dataType: 'string'
    });
  };



  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const clearAllFilters = () => {
    setSearchText('');
    setStageFilter('all');
    setAssigneeFilter('all');
    setPriorityFilter('all');
    setStatusFilter('all');
    setDueDateFilter('all');
  };

  // Get unique assignees for filter
  const assignees = Array.from(new Set(tasks.map(task => task.assignee).filter(Boolean)));

  const columns = [
    {
      title: 'Task',
      key: 'title',
      render: (task: Task) => (
        <div>
          <Text
            strong
            style={{
              textDecoration: task.completed ? 'line-through' : 'none',
              color: task.completed ? '#8c8c8c' : '#262626',
              fontSize: '12px'
            }}
          >
            {task.title.toUpperCase()}
          </Text>
          {task.description && (
            <Text
              type="secondary"
              style={{
                display: 'block',
                fontSize: '12px',
                marginTop: '4px',
                textDecoration: task.completed ? 'line-through' : 'none'
              }}
            >
              {task.description}
            </Text>
          )}
        </div>
      )
    },
    {
      title: 'Assignee',
      key: 'assignee',
      width: 150,
      render: (task: Task) => (
        <Text style={{ 
          fontSize: '12px', 
          fontWeight: 500,
          color: '#595959'
        }}>
          {task.assignee ? 
            (task.assignee.includes(',') ? 
              task.assignee.split(',').map((assignee: string, index: number) => (
                <span key={index}>
                  {assignee.trim()}
                  {index < task.assignee!.split(',').length - 1 && ', '}
                </span>
              )) : 
              task.assignee
            ) : 
            'Unassigned'
          }
        </Text>
      )
    },
    {
      title: 'Data Input',
      key: 'dataInput',
      width: 200,
      render: (task: Task) => {
        const worklist = mockWorklists.find(wl => wl.taskId === task.id);
        
        if (!worklist || worklist.items.length === 0) {
          return (
            <Text type="secondary" style={{ fontSize: '12px' }}>
              No worklist data
            </Text>
          );
        }

        // Show first 2-3 items with their values
        const displayItems = worklist.items.slice(0, 3);
        
        return (
          <div style={{ maxHeight: '80px', overflowY: 'auto' }}>
            {displayItems.map((item, index) => {
              if (!item.value || item.value === '') {
                return null;
              }

              let displayValue = '';
              let icon = null;

              switch (item.type) {
                case 'string':
                case 'textarea':
                  displayValue = String(item.value).substring(0, 20);
                  if (String(item.value).length > 20) {
                    displayValue += '...';
                  }
                  break;
                case 'number':
                  displayValue = String(item.value);
                  break;
                case 'date':
                  displayValue = new Date(item.value as Date).toLocaleDateString();
                  break;
                case 'select':
                  displayValue = String(item.value);
                  break;
                case 'image':
                  displayValue = '📷 Image uploaded';
                  break;
                case 'video':
                  displayValue = '🎥 Video uploaded';
                  break;
                case 'document':
                  displayValue = '📄 Document uploaded';
                  break;
                default:
                  displayValue = String(item.value);
              }

              return (
                <div key={item.id} style={{ 
                  marginBottom: '4px',
                  padding: '2px 4px',
                  backgroundColor: '#f5f5f5',
                  borderRadius: '4px',
                  fontSize: '10px'
                }}>
                  <Text strong style={{ fontSize: '10px', color: '#262626' }}>
                    {item.label}:
                  </Text>
                  <Text style={{ fontSize: '10px', color: '#595959', marginLeft: '4px' }}>
                    {displayValue}
                  </Text>
                </div>
              );
            })}
            {worklist.items.length > 3 && (
              <Text type="secondary" style={{ fontSize: '10px' }}>
                +{worklist.items.length - 3} more items
              </Text>
            )}
          </div>
        );
      }
    },
    {
      title: 'Status',
      key: 'status',
      width: 80,
      render: (task: Task) => (
        <Checkbox
          checked={task.completed}
          onChange={(e) => handleTaskToggle(task.id, e.target.checked)}
        />
      )
    }
  ];

  return (
    <>
      {/* Header with Search and Filters */}
      <div style={{ 
        marginBottom: '16px', 
        display: 'flex', 
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: '6px',
        flexWrap: 'wrap'
      }}>
        <Search
          placeholder="Search tasks..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ 
            width: '200px',
            backgroundColor: 'white',
            borderRadius: '6px',
            border: '1px solid #f0f0f0'
          }}
          prefix={<SearchOutlined />}
          bordered={false}
        />
        <Select
          value={stageFilter}
          onChange={setStageFilter}
          options={[
            { value: 'all', label: 'All Stages' },
            ...Object.entries(stageLabels).map(([stage, label]) => ({
              value: stage,
              label: label
            }))
          ]}
          style={{ 
            width: '140px',
            backgroundColor: 'white',
            borderRadius: '6px',
            border: '1px solid #f0f0f0'
          }}
          placeholder="Stage"
          bordered={false}
        />
        <Select
          value={assigneeFilter}
          onChange={setAssigneeFilter}
          options={[
            { value: 'all', label: 'All Assignees' },
            ...assignees.map(assignee => ({
              value: assignee,
              label: assignee
            }))
          ]}
          style={{ 
            width: '140px',
            backgroundColor: 'white',
            borderRadius: '6px',
            border: '1px solid #f0f0f0'
          }}
          placeholder="Assignee"
          bordered={false}
        />
        <Select
          value={priorityFilter}
          onChange={setPriorityFilter}
          options={[
            { value: 'all', label: 'All Priorities' },
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
            { value: 'urgent', label: 'Urgent' }
          ]}
          style={{ 
            width: '120px',
            backgroundColor: 'white',
            borderRadius: '6px',
            border: '1px solid #f0f0f0'
          }}
          placeholder="Priority"
          bordered={false}
        />
        <Select
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'All Status' },
            { value: 'completed', label: 'Completed' },
            { value: 'pending', label: 'Pending' }
          ]}
          style={{ 
            width: '120px',
            backgroundColor: 'white',
            borderRadius: '6px',
            border: '1px solid #f0f0f0'
          }}
          placeholder="Status"
          bordered={false}
        />
        <Select
          value={dueDateFilter}
          onChange={setDueDateFilter}
          options={[
            { value: 'all', label: 'All Dates' },
            { value: 'overdue', label: 'Overdue' },
            { value: 'due-soon', label: 'Due Soon' },
            { value: 'due-later', label: 'Due Later' }
          ]}
          style={{ 
            width: '120px',
            backgroundColor: 'white',
            borderRadius: '6px',
            border: '1px solid #f0f0f0'
          }}
          placeholder="Due Date"
          bordered={false}
        />
        <Button
          onClick={clearAllFilters}
          style={{
            backgroundColor: '#f5f5f5',
            border: '1px solid #f0f0f0',
            borderRadius: '6px',
            color: '#666',
            fontSize: '12px',
            padding: '4px 8px',
            height: '32px'
          }}
        >
          Clear All
        </Button>
      </div>

      {/* Tasks by Stage */}
      <Collapse 
        defaultActiveKey={Object.keys(tasksByStage)}
        ghost
        expandIcon={({ isActive }) => (
          <DownOutlined rotate={isActive ? 180 : 0} />
        )}
      >
        {Object.entries(tasksByStage).map(([stage, stageTasks]) => {
          const completedTasks = stageTasks.filter(task => task.completed).length;
          const totalTasks = stageTasks.length;
          const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

          return (
            <Panel
              key={stage}
              header={
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <Space>
                    <div
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor: getStageColor(stage as ProjectStage),
                        marginRight: '8px'
                      }}
                    />
                    <Title level={5} style={{ margin: 0, color: getStageColor(stage as ProjectStage) }}>
                      {stageLabels[stage as ProjectStage]}
                    </Title>
                    <Tag color="blue">{totalTasks} tasks</Tag>
                  </Space>
                  <Space>
                    <Text type="secondary">{completedTasks}/{totalTasks} completed</Text>
                    <Text strong style={{ color: getStageColor(stage as ProjectStage) }}>
                      {progress}%
                    </Text>
                    {totalTasks > 0 && completedTasks === totalTasks && (
                      <Button
                        type="primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveToReview(stage as ProjectStage);
                        }}
                        style={{
                          fontSize: '12px',
                          height: '24px',
                          padding: '0 12px',
                          color: 'white'
                        }}
                      >
                        Move to Review
                      </Button>
                    )}
                  </Space>
                </div>
              }
            >
              <Table
                dataSource={stageTasks}
                columns={columns}
                rowKey="id"
                pagination={false}
                style={{ marginTop: 16 }}
                rowClassName={(record) => record.completed ? 'completed-task-row' : ''}
              />
              
              {/* Add Items row after tasks */}
              {showAddTaskForm[stage as ProjectStage] ? (
                <div style={{ 
                  padding: '16px', 
                  backgroundColor: '#fafafa',
                  border: '1px dashed #d9d9d9',
                  borderRadius: '4px',
                  marginTop: '8px'
                }}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                      <Text strong style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Task Title *</Text>
                      <Input
                        placeholder="Enter task title"
                        value={newTask.title}
                        onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                      />
                    </div>
                    
                    <div style={{ flex: 1, minWidth: '150px' }}>
                      <Text strong style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Assignee</Text>
                      <Input
                        placeholder="Enter assignee"
                        value={newTask.assignee}
                        onChange={(e) => setNewTask(prev => ({ ...prev, assignee: e.target.value }))}
                      />
                    </div>
                    
                    <div style={{ flex: 1, minWidth: '120px' }}>
                      <Text strong style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Data Type</Text>
                      <Select
                        value={newTask.dataType}
                        onChange={(value) => setNewTask(prev => ({ ...prev, dataType: value }))}
                        style={{ width: '100%' }}
                      >
                        <Option value="string">Text</Option>
                        <Option value="number">Number</Option>
                        <Option value="textarea">Long Text</Option>
                        <Option value="date">Date</Option>
                        <Option value="select">Dropdown</Option>
                        <Option value="image">Image</Option>
                        <Option value="video">Video</Option>
                        <Option value="document">Document</Option>
                      </Select>
                    </div>
                    
                    <div style={{ flex: 2, minWidth: '200px' }}>
                      <Text strong style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Description</Text>
                      <Input
                        placeholder="Enter task description"
                        value={newTask.description}
                        onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                      />
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Button 
                        type="primary" 
                        onClick={() => handleSaveNewTask(stage as ProjectStage)}
                        style={{ color: 'white' }}
                      >
                        Save
                      </Button>
                      <Button 
                        onClick={() => handleCancelAddTask(stage as ProjectStage)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div 
                  style={{ 
                    height: '40px', 
                    backgroundColor: '#fafafa',
                    border: '1px dashed #d9d9d9',
                    borderRadius: '4px',
                    marginTop: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f0f0f0';
                    e.currentTarget.style.borderColor = '#1890ff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#fafafa';
                    e.currentTarget.style.borderColor = '#d9d9d9';
                  }}
                  onClick={() => handleAddTask(stage as ProjectStage)}
                >
                  <Text type="secondary" style={{ fontSize: '12px', color: '#8c8c8c' }}>
                    + Add Items
                  </Text>
                </div>
              )}
            </Panel>
          );
        })}
      </Collapse>

      {filteredTasks.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: '#8c8c8c'
        }}>
          <Text style={{ fontSize: '16px' }}>No tasks found matching your filters</Text>
          <br />
          <Text type="secondary" style={{ fontSize: '14px' }}>
            Try adjusting your search criteria or filters
          </Text>
        </div>
      )}

      {/* Add Checklist Section */}
      <div style={{ 
        marginTop: '24px', 
        padding: '16px', 
        backgroundColor: 'white', 
        borderRadius: '8px',
        border: '1px solid #f0f0f0'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <Title level={5} style={{ margin: 0 }}>Checklist</Title>
          <Button 
            type="primary" 
            onClick={handleAddChecklist}
            disabled={showAddChecklist}
          >
            Add Checklist
          </Button>
        </div>

        {showAddChecklist && (
          <div style={{ 
            padding: '16px', 
            backgroundColor: '#fafafa', 
            borderRadius: '6px',
            border: '1px solid #e8e8e8'
          }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}>
                <Text strong style={{ display: 'block', marginBottom: '4px' }}>Task Name *</Text>
                <Input
                  placeholder="Enter task name"
                  value={newChecklistItem.taskName}
                  onChange={(e) => setNewChecklistItem(prev => ({ ...prev, taskName: e.target.value }))}
                />
              </div>
              
              <div style={{ flex: 1 }}>
                <Text strong style={{ display: 'block', marginBottom: '4px' }}>Assignee *</Text>
                <Input
                  placeholder="Enter assignee name"
                  value={newChecklistItem.assignee}
                  onChange={(e) => setNewChecklistItem(prev => ({ ...prev, assignee: e.target.value }))}
                />
              </div>
              
              <div style={{ flex: 1 }}>
                <Text strong style={{ display: 'block', marginBottom: '4px' }}>Data Type</Text>
                <Select
                  value={newChecklistItem.dataType}
                  onChange={(value) => setNewChecklistItem(prev => ({ ...prev, dataType: value }))}
                  style={{ width: '100%' }}
                >
                  <Option value="string">Text</Option>
                  <Option value="number">Number</Option>
                  <Option value="date">Date</Option>
                  <Option value="select">Dropdown</Option>
                  <Option value="image">Image</Option>
                  <Option value="video">Video</Option>
                  <Option value="document">Document</Option>
                  <Option value="textarea">Long Text</Option>
                </Select>
              </div>
              
              <div style={{ display: 'flex', gap: '8px' }}>
                <Button 
                  type="primary" 
                  onClick={handleSaveChecklistItem}
                  style={{ color: 'white' }}
                >
                  Save
                </Button>
                <Button onClick={handleCancelChecklist}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Checklist Items List */}
        <div style={{ marginTop: '16px' }}>
          {checklistItems.length === 0 ? (
            <Text type="secondary" style={{ fontSize: '12px' }}>
              No checklist items yet. Click "Add Checklist" to create your first item.
            </Text>
          ) : (
            <div>
              <Text strong style={{ fontSize: '14px', marginBottom: '12px', display: 'block' }}>
                Checklist Items ({checklistItems.length})
              </Text>
              {checklistItems.map((item, index) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '12px',
                    backgroundColor: '#fafafa',
                    borderRadius: '6px',
                    marginBottom: '8px',
                    border: '1px solid #e8e8e8'
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <Text strong style={{ fontSize: '12px', color: '#262626' }}>
                      {item.taskName}
                    </Text>
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <Text style={{ fontSize: '12px', color: '#595959' }}>
                      {item.assignee}
                    </Text>
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <Tag
                      style={{
                        fontSize: '10px',
                        backgroundColor: '#1890ff',
                        color: 'white',
                        border: 'none',
                        fontWeight: 500
                      }}
                    >
                      {item.dataType.toUpperCase()}
                    </Tag>
                  </div>
                  
                  <div style={{ marginLeft: '12px' }}>
                    <Button
                      type="text"
                      danger
                      onClick={() => handleDeleteChecklistItem(item.id)}
                      style={{ padding: '4px 8px' }}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add New Worklist Item Section */}
      <div style={{ 
        marginTop: '24px', 
        padding: '16px', 
        backgroundColor: 'white', 
        borderRadius: '8px',
        border: '1px solid #f0f0f0'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <Title level={5} style={{ margin: 0 }}>Worklist Items</Title>
          <Button 
            type="primary" 
            onClick={handleAddNewWorklistItem}
          >
            Add New Item
          </Button>
        </div>

        <Text type="secondary" style={{ fontSize: '14px' }}>
          Add new worklist items that can be used across all tasks. These items will be available as input fields in worklist modals.
        </Text>
      </div>

      {/* Add New Worklist Item Modal */}
      <Modal
        title="Add New Worklist Item"
        open={isAddItemModalVisible}
        onCancel={handleCancelAddWorklistItem}
        footer={[
          <Button key="cancel" onClick={handleCancelAddWorklistItem}>
            Cancel
          </Button>,
          <Button key="save" type="primary" onClick={handleSaveNewWorklistItem}>
            Save Item
          </Button>
        ]}
        destroyOnClose
      >
        <Form
          form={addItemForm}
          layout="vertical"
        >
          <Form.Item
            name="label"
            label="Item Label"
            rules={[{ required: true, message: 'Please enter item label' }]}
          >
            <Input placeholder="Enter item label" />
          </Form.Item>

          <Form.Item
            name="type"
            label="Data Type"
            rules={[{ required: true, message: 'Please select data type' }]}
          >
            <Select placeholder="Select data type">
              <Option value="string">Text</Option>
              <Option value="number">Number</Option>
              <Option value="textarea">Long Text</Option>
              <Option value="date">Date</Option>
              <Option value="select">Dropdown</Option>
              <Option value="image">Image</Option>
              <Option value="video">Video</Option>
              <Option value="document">Document</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="required"
            label="Required Field"
            valuePropName="checked"
          >
            <Checkbox>This field is required</Checkbox>
          </Form.Item>

          <Form.Item
            name="placeholder"
            label="Placeholder Text"
          >
            <Input placeholder="Enter placeholder text (optional)" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
          >
            <TextArea 
              rows={3}
              placeholder="Enter description (optional)" 
            />
          </Form.Item>

          <Form.Item
            name="options"
            label="Dropdown Options"
            dependencies={['type']}
            style={{ display: addItemForm.getFieldValue('type') === 'select' ? 'block' : 'none' }}
          >
            <TextArea 
              rows={3}
              placeholder="Enter options separated by commas (e.g., Option 1, Option 2, Option 3)" 
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default ListView; 