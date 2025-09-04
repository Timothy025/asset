import React, { useState } from 'react';
import { 
  Card, 
  Space, 
  Typography, 
  Button,
  message,
  Form,
  Modal,
  Input,
  Select,
  DatePicker,
  Radio,
  Divider,
  Row,
  Col,
  Dropdown,
  Checkbox,
  Collapse
} from 'antd';
import { 
  PlusOutlined,
  DeleteOutlined,
  CalendarOutlined,
  DownOutlined
} from '@ant-design/icons';
import { Task, ProjectStage } from '../ProjectDetail';
import { mockChecklists, Checklist } from '../data/mockData';
import dayjs from 'dayjs';

const { Text, Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const { Panel } = Collapse;

interface DraftListViewProps {
  tasks: Task[];
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
}

const DraftListView: React.FC<DraftListViewProps> = ({
  tasks,
  stageLabels,
  getStageColor,
  getPriorityColor,
  onTaskUpdate
}) => {
  const [isWorklistModalVisible, setIsWorklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null);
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
  const [newChecklistItemForm, setNewChecklistItemForm] = useState({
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

  const handleTaskToggle = (taskId: string, completed: boolean) => {
    onTaskUpdate(taskId, { completed });
  };

  const handleAddNewChecklistItem = () => {
    setIsAddItemModalVisible(true);
  };

  const handleAddChecklistItem = async () => {
    try {
      const values = await addItemForm.validateFields();
      
      const newItem = {
        id: `item-${Date.now()}`,
        label: values.label,
        type: values.type,
        required: values.required,
        placeholder: values.placeholder || '',
        description: values.description || '',
        options: values.type === 'select' ? values.options?.split(',').map((opt: string) => opt.trim()) : undefined
      };

      message.success('New checklist item added successfully!');
      setIsAddItemModalVisible(false);
      addItemForm.resetFields();
    } catch (error) {
      message.error('Please fill in all required fields');
    }
  };

  const handleCancelAddChecklistItem = () => {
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

  // Group tasks by stage
  const tasksByStage = tasks.reduce((acc, task) => {
    if (!acc[task.stage]) {
      acc[task.stage] = [];
    }
    acc[task.stage].push(task);
    return acc;
  }, {} as Record<ProjectStage, Task[]>);

  // Get stage date range (using the original logic)
  const getStageDateRange = (stage: ProjectStage) => {
    const ranges = {
      'executive-project': [dayjs('2024-01-15'), dayjs('2024-02-28')],
      'permitting': [dayjs('2024-03-01'), dayjs('2024-05-15')],
      'installation-planning': [dayjs('2024-05-16'), dayjs('2024-08-31')],
      'in-installation': [dayjs('2024-07-01'), dayjs('2024-11-30')],
      'operational': [dayjs('2024-12-01'), dayjs('2024-12-31')]
    };
    return ranges[stage] || [dayjs('2020-11-08'), dayjs('2020-12-23')];
  };

  const renderChecklistItem = (task: Task) => {
    return (
      <div
        key={task.id}
        style={{
          padding: '8px 0',
          borderBottom: '1px solid #f0f0f0'
        }}
      >
        <Row gutter={[16, 16]} align="middle">
          <Col flex="1">
            <Input
              placeholder="Enter Description"
              value={task.description || ''}
              onChange={(e) => onTaskUpdate(task.id, { description: e.target.value })}
              style={{ fontSize: '12px' }}
            />
          </Col>
          
          <Col style={{ width: '180px' }}>
            <Select
              placeholder="Select Data Type"
              style={{ width: '100%' }}
            >
              <Option value="text">Text</Option>
              <Option value="multiple-choice">Multiple Choice</Option>
              <Option value="image">Image</Option>
              <Option value="number">Number</Option>
              <Option value="date">Date</Option>
              <Option value="checkbox">Checkbox</Option>
              <Option value="radio">Radio</Option>
              <Option value="textarea">Long Text</Option>
            </Select>
          </Col>
          
          <Col>
            <Button
              type="text"
              icon={<DeleteOutlined />}
              onClick={() => message.info('Delete functionality would be implemented here')}
              style={{ 
                color: '#E23151',
                border: 'none',
                boxShadow: 'none'
              }}
            />
          </Col>
        </Row>
        
        {task.title && task.title.toLowerCase().includes('choice') && (
          <div style={{ marginTop: '12px', paddingLeft: '16px' }}>
            <Text strong style={{ display: 'block', marginBottom: '8px' }}>
              Options
            </Text>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Radio checked style={{ color: '#E23151' }} />
                <Text>Approved</Text>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Radio style={{ color: '#E23151' }} />
                <Text>Rejected</Text>
              </div>
              <Button
                type="text"
                style={{ 
                  color: '#E23151', 
                  padding: '0', 
                  fontSize: '12px',
                  border: 'none',
                  boxShadow: 'none'
                }}
              >
                + Add Option
              </Button>
            </Space>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Stages Accordion */}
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
          const [startDate, endDate] = getStageDateRange(stage as ProjectStage);

          return (
            <Panel
              key={stage}
              header={
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <Space>
                    <Title level={5} style={{ margin: 0, color: '#000000' }}>
                      {stageLabels[stage as ProjectStage]}
                    </Title>
                  </Space>
                  <Space>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Text type="secondary" style={{ fontSize: '11px' }}>Date Range:</Text>
                      <Text style={{ fontSize: '11px' }}>
                        {startDate.format('MMM DD')} - {endDate.format('MMM DD')}
                      </Text>
                      <Button
                        type="text"
                        size="small"
                        icon={<PlusOutlined />}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddNewChecklistItem();
                        }}
                        style={{
                          color: '#E23151',
                          fontSize: '11px',
                          height: '24px',
                          padding: '0 8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          border: 'none',
                          boxShadow: 'none'
                        }}
                      >
                        Add Checklist
                      </Button>
                      <Button
                        type="text"
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={(e) => {
                          e.stopPropagation();
                          message.info('Delete checklist functionality would be implemented here');
                        }}
                        style={{
                          color: '#E23151',
                          fontSize: '11px',
                          height: '24px',
                          padding: '0 4px',
                          display: 'flex',
                          alignItems: 'center',
                          border: 'none',
                          boxShadow: 'none'
                        }}
                      />
                    </div>
                  </Space>
                </div>
              }
            >
              {/* Stage Content Card */}
              <Card
                style={{
                  borderRadius: '6px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  marginTop: '2px'
                }}
                bodyStyle={{ padding: '12px' }}
              >
                {/* Stage Header */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginBottom: '12px',
                  paddingBottom: '6px',
                  borderBottom: '1px solid #f0f0f0'
                }}>
                  <Title level={5} style={{ margin: 0, color: '#000000', fontSize: '14px' }}>Project Charter Development</Title>
                  
                  <Space size="large">
                    <Select
                      mode="multiple"
                      placeholder="Select assignees"
                      size="small"
                      style={{ width: '180px', fontSize: '12px' }}
                      tagRender={(props) => {
                        const { label } = props;
                        return (
                          <span style={{ 
                            display: 'inline',
                            marginRight: '6px',
                            color: '#262626',
                            fontSize: '10px'
                          }}>
                            {label}
                          </span>
                        );
                      }}
                      options={[
                        { label: 'Sarah Johnson', value: 'Sarah Johnson' },
                        { label: 'Mike Chen', value: 'Mike Chen' },
                        { label: 'Alex Rodriguez', value: 'Alex Rodriguez' },
                        { label: 'Emily Davis', value: 'Emily Davis' },
                        { label: 'David Kim', value: 'David Kim' },
                        { label: 'Contractor Team A', value: 'Contractor Team A' },
                        { label: 'Contractor Team B', value: 'Contractor Team B' },
                        { label: 'Project Manager', value: 'Project Manager' },
                        { label: 'Site Engineer', value: 'Site Engineer' },
                        { label: 'Quality Inspector', value: 'Quality Inspector' }
                      ]}
                    />
                    
                    <DatePicker.RangePicker
                      value={[startDate, endDate]}
                      size="small"
                      style={{ width: '220px', fontSize: '12px' }}
                      suffixIcon={<CalendarOutlined />}
                    />
                    
                    <Button
                      type="text"
                      size="small"
                      onClick={() => handleAddTask(stage as ProjectStage)}
                      style={{ 
                        color: '#E23151',
                        border: 'none',
                        boxShadow: 'none',
                        fontSize: '11px',
                        height: '24px',
                        padding: '0 8px'
                      }}
                    >
                      + Add Checklist item
                    </Button>
                    
                    <Button
                      type="text"
                      icon={<DeleteOutlined />}
                      style={{ 
                        color: '#E23151',
                        border: 'none',
                        boxShadow: 'none'
                      }}
                    />
                  </Space>
                </div>

                {/* Add Task Form */}
                {showAddTaskForm[stage as ProjectStage] && (
                  <div style={{ 
                    padding: '12px', 
                    backgroundColor: '#fafafa',
                    border: '1px dashed #d9d9d9',
                    borderRadius: '4px',
                    marginBottom: '12px'
                  }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: '200px' }}>
                        <Text strong style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Task Title *</Text>
                        <Input
                          placeholder="Enter task title"
                          value={newTask.title}
                          onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                          size="small"
                        />
                      </div>
                      
                      <div style={{ flex: 1, minWidth: '150px' }}>
                        <Text strong style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Assignee</Text>
                        <Input
                          placeholder="Enter assignee"
                          value={newTask.assignee}
                          onChange={(e) => setNewTask(prev => ({ ...prev, assignee: e.target.value }))}
                          size="small"
                        />
                      </div>
                      
                      <div style={{ flex: 1, minWidth: '120px' }}>
                        <Text strong style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Data Type</Text>
                        <Select
                          value={newTask.dataType}
                          onChange={(value) => setNewTask(prev => ({ ...prev, dataType: value }))}
                          size="small"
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
                          size="small"
                        />
                      </div>
                      
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Button 
                          type="primary" 
                          size="small"
                          onClick={() => handleSaveNewTask(stage as ProjectStage)}
                          style={{ color: 'white' }}
                        >
                          Save
                        </Button>
                        <Button 
                          size="small"
                          onClick={() => handleCancelAddTask(stage as ProjectStage)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Checklist Items */}
                <div style={{ marginTop: '8px' }}>
                                      {stageTasks.map(renderChecklistItem)}
                </div>

              </Card>
            </Panel>
          );
        })}
      </Collapse>

              {/* Add Checklist Modal */}
      <Modal
                  title="Add New Checklist"
        open={isAddItemModalVisible}
        onCancel={handleCancelAddChecklistItem}
        footer={null}
        width={400}
        centered={true}
        destroyOnClose={true}
      >
        <Form
          form={addItemForm}
          layout="vertical"
          onFinish={handleAddChecklistItem}
        >
          <Form.Item
            name="label"
                          label="Checklist Title"
                          rules={[{ required: true, message: 'Please enter the checklist title' }]}
          >
                          <Input placeholder="Enter checklist title" />
          </Form.Item>
          
          <div style={{ 
            display: 'flex', 
            gap: '8px', 
            justifyContent: 'flex-end',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0',
            marginTop: '16px'
          }}>
            <Button onClick={handleCancelAddChecklistItem}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit">
              Add Checklist
            </Button>
          </div>
        </Form>
      </Modal>
    </>
  );
};

export default DraftListView;
