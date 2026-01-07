import React, { useState } from 'react';
import { 
  Table, 
  Checkbox, 
  Tag, 
  Space, 
  Typography, 
  Collapse,
  Button,
  message,
  Form,
  Modal,
  Divider,
  Input,
  Select,
  DatePicker
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faGear, faRotateRight, faInbox, faCirclePlay, faCircleCheck, faPlus } from '@fortawesome/free-solid-svg-icons';
import { Task, WorkStage } from '../WorkDetailsPage';
import dayjs from 'dayjs';

const { Text, Title } = Typography;
const { Panel } = Collapse;
const { TextArea } = Input;
const { Option } = Select;

type TaskStatus = 'unassigned' | 'assigned' | 'working' | 'completed';

interface WorkListViewProps {
  tasks: Task[];
  stageLabels: Record<WorkStage, string>;
  getStageColor: (stage: WorkStage) => string;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  onTaskMove: (taskId: string, newStage: WorkStage) => void;
  isDraft?: boolean;
  hideColumns?: string[];
}

const WorkListView: React.FC<WorkListViewProps> = ({
  tasks,
  stageLabels,
  getStageColor,
  getPriorityColor,
  onTaskUpdate,
  onTaskMove,
  isDraft = false,
  hideColumns = []
}) => {

  const [isChecklistModalVisible, setIsChecklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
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
  const [showAddTaskForm, setShowAddTaskForm] = useState<Record<WorkStage, boolean>>({
    'unassigned': false,
    'assigned': false,
    'working': false,
    'in-review': false,
    'completed': false
  });
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignee: '',
    dataType: 'string'
  });

  const getTaskStatus = (task: Task): TaskStatus => {
    if (task.completed) return 'completed';
    if (task.stage === 'unassigned') return 'unassigned';
    if (task.stage === 'assigned') return 'assigned';
    if (task.stage === 'working') return 'working';
    if (task.stage === 'completed') return 'completed';
    return 'unassigned';
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#666666';
      case 'assigned': return '#52c41a';
      case 'working': return '#1890ff';
      case 'completed': return '#722ed1';
      default: return '#666666';
    }
  };

  const handleTaskToggle = (taskId: string, checked: boolean) => {
    onTaskUpdate(taskId, { completed: checked });
  };

  // Group tasks by stage
  const tasksByStage = tasks.reduce((acc, task) => {
    if (!acc[task.stage]) {
      acc[task.stage] = [];
    }
    acc[task.stage].push(task);
    return acc;
  }, {} as Record<WorkStage, Task[]>);

  const handleMoveToReview = (stage: WorkStage) => {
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

  const handleAddTask = (stage: WorkStage) => {
    if (newTask.title.trim() && newTask.assignee.trim()) {
      const task: Task = {
        key: `task-${Date.now()}`,
        id: `T${Date.now()}`,
        title: newTask.title,
        description: newTask.description,
        stage: stage,
        priority: 'medium',
        status: 'not-started',
        assignee: newTask.assignee,
        dueDate: dayjs().add(7, 'days').format('YYYY-MM-DD'),
        estimatedHours: 2,
        completed: false,
        createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        actualHours: 0,
        progress: 0,
        dependencies: [],
        tags: [],
        attachments: [],
        activities: []
      };
      
      onTaskUpdate('', task);
      setNewTask({
        title: '',
        description: '',
        assignee: '',
        dataType: 'string'
      });
      setShowAddTaskForm(prev => ({ ...prev, [stage]: false }));
      message.success('Task added successfully!');
    } else {
      message.error('Please fill in all required fields');
    }
  };

  const handleCancelAddTask = (stage: WorkStage) => {
    setNewTask({
      title: '',
      description: '',
      assignee: '',
      dataType: 'string'
    });
    setShowAddTaskForm(prev => ({ ...prev, [stage]: false }));
  };

  const columns = [
    {
      title: 'Task',
      dataIndex: 'title',
      key: 'title',
      width: 300,
      render: (text: string, record: Task) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Checkbox
            checked={record.completed}
            onChange={(e) => handleTaskToggle(record.id, e.target.checked)}
          />
          <div>
            <Text strong={!record.completed} delete={record.completed}>
              {text}
            </Text>
            {record.description && (
              <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>
                {record.description}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string, record: Task) => {
        const taskStatus = getTaskStatus(record);
        return (
          <Tag color={getStatusColor(taskStatus)}>
            {taskStatus.replace('-', ' ').toUpperCase()}
          </Tag>
        );
      },
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      render: (priority: string) => (
        <Tag color={getPriorityColor(priority)}>
          {priority.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Assignee',
      dataIndex: 'assignee',
      key: 'assignee',
      width: 150,
      render: (assignee: string) => assignee || '-',
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      width: 120,
      render: (date: string) => date ? dayjs(date).format('DD MMM YYYY') : '-',
    },
    {
      title: 'Progress',
      dataIndex: 'progress',
      key: 'progress',
      width: 100,
      render: (progress: number) => `${progress}%`,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (text: string, record: Task) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<FontAwesomeIcon icon={faGear} />}
            onClick={() => {
              setSelectedTask(record);
              setIsChecklistModalVisible(true);
            }}
          />
        </Space>
      ),
    },
  ];

  // Filter columns based on hideColumns prop
  const visibleColumns = columns.filter(col => !hideColumns.includes(col.key as string));

  return (
    <div style={{ padding: '16px 0' }}>
      {/* Stage-based task organization */}
      {(['unassigned', 'assigned', 'working', 'completed'] as WorkStage[]).map(stage => {
        const stageTasks = tasksByStage[stage] || [];
        
        return (
          <div key={stage} style={{ marginBottom: 24 }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: 12,
              padding: '8px 12px',
              backgroundColor: getStageColor(stage),
              borderRadius: 6
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Text strong style={{ color: 'white' }}>
                  {stageLabels[stage]} ({stageTasks.length})
                </Text>
                {stageTasks.length > 0 && stage !== 'completed' && (
                  <Button
                    type="text"
                    size="small"
                    icon={<FontAwesomeIcon icon={faCircleCheck} />}
                    style={{ color: 'white' }}
                    onClick={() => handleMoveToReview(stage)}
                  >
                    Mark All Complete
                  </Button>
                )}
              </div>
              <Button
                type="text"
                size="small"
                icon={<FontAwesomeIcon icon={faPlus} />}
                style={{ color: 'white' }}
                onClick={() => setShowAddTaskForm(prev => ({ ...prev, [stage]: true }))}
              >
                Add Task
              </Button>
            </div>

            {/* Add Task Form */}
            {showAddTaskForm[stage] && (
              <div style={{ 
                padding: 16, 
                backgroundColor: '#f5f5f5', 
                borderRadius: 6, 
                marginBottom: 12 
              }}>
                <Form layout="vertical">
                  <Form.Item label="Task Title" required>
                    <Input
                      value={newTask.title}
                      onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Enter task title"
                    />
                  </Form.Item>
                  <Form.Item label="Description">
                    <TextArea
                      value={newTask.description}
                      onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Enter task description"
                      rows={2}
                    />
                  </Form.Item>
                  <Form.Item label="Assignee" required>
                    <Input
                      value={newTask.assignee}
                      onChange={(e) => setNewTask(prev => ({ ...prev, assignee: e.target.value }))}
                      placeholder="Enter assignee name"
                    />
                  </Form.Item>
                  <Form.Item>
                    <Space>
                      <Button type="primary" onClick={() => handleAddTask(stage)}>
                        Add Task
                      </Button>
                      <Button onClick={() => handleCancelAddTask(stage)}>
                        Cancel
                      </Button>
                    </Space>
                  </Form.Item>
                </Form>
              </div>
            )}

            {/* Tasks Table */}
            {stageTasks.length > 0 ? (
              <Table
                dataSource={stageTasks}
                columns={visibleColumns}
                rowKey="id"
                pagination={false}
                size="small"
                style={{ backgroundColor: 'white' }}
              />
            ) : (
              <div style={{ 
                padding: 24, 
                textAlign: 'center', 
                backgroundColor: 'white',
                borderRadius: 6,
                color: '#999'
              }}>
                <FontAwesomeIcon icon={faInbox} style={{ fontSize: 24, marginBottom: 8 }} />
                <div>No tasks in this stage</div>
              </div>
            )}
          </div>
        );
      })}

      {/* Checklist Modal */}
      <Modal
        title="Task Checklist"
        open={isChecklistModalVisible}
        onCancel={() => setIsChecklistModalVisible(false)}
        footer={null}
        width={600}
      >
        {selectedTask && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Task: {selectedTask.title}</Text>
            </div>
            
            <div style={{ marginBottom: 16 }}>
              <Button
                type="primary"
                icon={<FontAwesomeIcon icon={faPlus} />}
                onClick={handleAddChecklist}
              >
                Add Checklist Item
              </Button>
            </div>

            {showAddChecklist && (
              <div style={{ 
                padding: 16, 
                backgroundColor: '#f5f5f5', 
                borderRadius: 6, 
                marginBottom: 16 
              }}>
                <Form layout="vertical">
                  <Form.Item label="Task Name" required>
                    <Input
                      value={newChecklistItem.taskName}
                      onChange={(e) => setNewChecklistItem(prev => ({ ...prev, taskName: e.target.value }))}
                      placeholder="Enter checklist item name"
                    />
                  </Form.Item>
                  <Form.Item label="Assignee" required>
                    <Input
                      value={newChecklistItem.assignee}
                      onChange={(e) => setNewChecklistItem(prev => ({ ...prev, assignee: e.target.value }))}
                      placeholder="Enter assignee name"
                    />
                  </Form.Item>
                  <Form.Item label="Data Type">
                    <Select
                      value={newChecklistItem.dataType}
                      onChange={(value) => setNewChecklistItem(prev => ({ ...prev, dataType: value }))}
                    >
                      <Option value="string">String</Option>
                      <Option value="number">Number</Option>
                      <Option value="boolean">Boolean</Option>
                      <Option value="date">Date</Option>
                    </Select>
                  </Form.Item>
                  <Form.Item>
                    <Space>
                      <Button type="primary" onClick={handleSaveChecklistItem}>
                        Save
                      </Button>
                      <Button onClick={handleCancelChecklist}>
                        Cancel
                      </Button>
                    </Space>
                  </Form.Item>
                </Form>
              </div>
            )}

            <div>
              <Text strong>Checklist Items:</Text>
              {checklistItems.length > 0 ? (
                <div style={{ marginTop: 8 }}>
                  {checklistItems.map(item => (
                    <div key={item.id} style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      padding: '8px 12px',
                      backgroundColor: '#f9f9f9',
                      borderRadius: 4,
                      marginBottom: 4
                    }}>
                      <div>
                        <Text strong>{item.taskName}</Text>
                        <div style={{ fontSize: 12, color: '#666' }}>
                          Assignee: {item.assignee} | Type: {item.dataType}
                        </div>
                      </div>
                      <Button
                        type="text"
                        size="small"
                        danger
                        onClick={() => handleDeleteChecklistItem(item.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ 
                  padding: 16, 
                  textAlign: 'center', 
                  color: '#999',
                  backgroundColor: '#f5f5f5',
                  borderRadius: 4,
                  marginTop: 8
                }}>
                  No checklist items yet
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default WorkListView;
