import React, { useState, useEffect } from 'react';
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
  Input,
  Select,
  DatePicker
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCaretDown, faGear, faRotateRight, faInbox, faCirclePlay, faCircleCheck, faPlus, faFlag, faTrash, faBan } from '@fortawesome/free-solid-svg-icons';
import { Task, ProjectStage, ProjectDetailData } from '../ProjectDetail';
import { mockChecklists, Checklist } from '../data/mockData';
import { colors } from '../../../styles/theme';
import dayjs from 'dayjs';

const { Text, Title } = Typography;
const { Panel } = Collapse;
const { TextArea } = Input;
const { Option } = Select;

type TaskStatus = 'unassigned' | 'assigned' | 'accepted' | 'working' | 'under-review' | 'completed';

interface ListViewProps {
  tasks: Task[];
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  isDraft?: boolean;
  hideColumns?: string[];
  project?: ProjectDetailData;
}

const OptionInput = React.memo(({
  value,
  optionIndex,
  placeholder,
  onSave
}: {
  value: string
  optionIndex: number
  placeholder: string
  onSave: (newValue: string) => void
}) => {
  const [localValue, setLocalValue] = useState(value)

  useEffect(() => {
    setLocalValue(value)
  }, [value])

  const handleBlur = () => {
    if (localValue !== value) {
      onSave(localValue)
    }
  }

  const handlePressEnter = () => {
    if (localValue !== value) {
      onSave(localValue)
    }
  }

  return (
    <Input
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onBlur={handleBlur}
      onPressEnter={handlePressEnter}
      placeholder={placeholder}
      size="small"
      bordered={false}
      style={{ flex: 1, fontSize: '10px' }}
    />
  )
})

const ListView: React.FC<ListViewProps> = ({
  tasks,
  stageLabels,
  getStageColor,
  getPriorityColor,
  onTaskUpdate,
  isDraft = false,
  hideColumns = [],
  project
}) => {

  const [isChecklistModalVisible, setIsChecklistModalVisible] = useState(false);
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
  const [showAddTaskForm, setShowAddTaskForm] = useState<Record<ProjectStage, boolean>>({
    'technical-site-survey': false,
    'preliminary-quotation': false,
    'executive-design': false,
    'quotation': false,
    'permitting': false,
    'installation-planning': false,
    'installation': false,
    'grid-connection-waiting': false,
    'commissioning': false
  });
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignee: '',
    dataType: 'string'
  });
  const [notApplicableChecklistItemKeys, setNotApplicableChecklistItemKeys] = useState<Set<string>>(new Set());

  const getTaskStatus = (task: Task): TaskStatus => {
    if (task.completed) return 'completed';
    if (task.stage === 'executive-design') return 'unassigned';
    if (task.stage === 'permitting') return 'accepted';
    if (task.stage === 'installation-planning') return 'working';
    if (task.stage === 'installation') return 'under-review';
    if (task.stage === 'commissioning') return 'completed';
    return 'unassigned';
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#666666';
      case 'assigned': return '#e6fffb';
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



  // Group tasks by stage
  const tasksByStage = tasks.reduce((acc, task) => {
    if (!acc[task.stage]) {
      acc[task.stage] = [];
    }
    acc[task.stage].push(task);
    return acc;
  }, {} as Record<ProjectStage, Task[]>);

  const getTypeTagColor = (type: string) => {
    switch (type) {
      case 'string':
      case 'text': return '#E6F4FF';
      case 'textarea': return '#F6FFED';
      case 'checkbox': return '#F9F0FF';
      case 'number': return '#FFF7E6';
      case 'date': return '#FFF1F0';
      case 'select':
      case 'dropdown': return '#F0F5FF';
      default: return '#F5F5F5';
    }
  };

  const getTypeTagTextColor = (type: string) => {
    switch (type) {
      case 'string':
      case 'text': return '#0958D9';
      case 'textarea': return '#389E0D';
      case 'checkbox': return '#722ED1';
      case 'number': return '#D46B08';
      case 'date': return '#CF1322';
      case 'select':
      case 'dropdown': return '#1D39C4';
      default: return '#595959';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'string':
      case 'text': return 'Text';
      case 'textarea': return 'Long Text';
      case 'checkbox': return 'Checkbox';
      case 'number': return 'Number';
      case 'date': return 'Date';
      case 'select':
      case 'dropdown': return 'Dropdown';
      default: return type.charAt(0).toUpperCase() + type.slice(1);
    }
  };

  const getChecklistItemKey = (taskId: string, itemId: string) => `${taskId}::${itemId}`;

  const isChecklistItemNotApplicable = (taskId: string, itemId: string) =>
    notApplicableChecklistItemKeys.has(getChecklistItemKey(taskId, itemId));

  const toggleChecklistItemApplicability = (taskId: string, itemId: string, markNotApplicable: boolean) => {
    setNotApplicableChecklistItemKeys((prev) => {
      const next = new Set(prev);
      const key = getChecklistItemKey(taskId, itemId);
      if (markNotApplicable) {
        next.add(key);
      } else {
        next.delete(key);
      }
      return next;
    });
  };

  const isTaskChecklistFullyNotApplicable = (task: Task): boolean => {
    const checklist = mockChecklists.find(cl => cl.taskId === task.id);
    const checklistItems: any[] = checklist?.items || [];

    if (checklistItems.length === 0) {
      return false;
    }

    return checklistItems.every((item) => isChecklistItemNotApplicable(task.id, item.id));
  };

  const renderChecklistItemInListView = (item: any, isDraftMode: boolean, taskId: string) => {
    const canToggleNotApplicable = isDraftMode && !item?.disableNotApplicable;
    const isNotApplicable = canToggleNotApplicable && isChecklistItemNotApplicable(taskId, item.id);

    return (
      <div
        key={item.id}
        style={{
          marginBottom: '16px',
          opacity: isNotApplicable ? 0.92 : 1
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <Text strong style={{ fontSize: '13px', color: isNotApplicable ? '#8c8c8c' : '#262626' }}>{item.label}</Text>
          <Space size={6}>
            <Tag
              style={{
                margin: 0,
                borderRadius: '4px',
                border: 'none',
                fontSize: '11px',
                backgroundColor: isNotApplicable ? '#f0f0f0' : getTypeTagColor(item.type),
                color: isNotApplicable ? '#8c8c8c' : getTypeTagTextColor(item.type)
              }}
            >
              {getTypeLabel(item.type)}
            </Tag>
            {canToggleNotApplicable && (
              <Button
                type="text"
                size="small"
                icon={
                  <FontAwesomeIcon
                    icon={isNotApplicable ? faCircleCheck : faBan}
                    style={{ color: isNotApplicable ? '#1677ff' : '#E23151' }}
                  />
                }
                onClick={() => toggleChecklistItemApplicability(taskId, item.id, !isNotApplicable)}
                style={{
                  color: isNotApplicable ? '#1677ff' : '#E23151',
                  fontSize: '11px',
                  height: '22px',
                  padding: '0 4px'
                }}
              >
                {isNotApplicable ? 'Mark as applicable' : 'Not Applicable'}
              </Button>
            )}
          </Space>
        </div>
        {!isNotApplicable && (
          <div>
            {item.type === 'textarea' ? (
              <TextArea
                placeholder={item.placeholder || 'User will type a longer answer here'}
                rows={3}
                style={{ fontSize: '12px', backgroundColor: '#fcfcfc' }}
                disabled={!isDraftMode}
              />
            ) : item.type === 'checkbox' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(item.options || ['Signed', 'Pending']).map((opt: string, idx: number) => (
                  <Checkbox key={idx} disabled={!isDraftMode} style={{ fontSize: '12px' }}>{opt}</Checkbox>
                ))}
              </div>
            ) : (
              <Input
                placeholder={item.placeholder || 'User will type an answer here'}
                style={{ fontSize: '12px', backgroundColor: '#fcfcfc' }}
                disabled={!isDraftMode}
              />
            )}
          </div>
        )}
      </div>
    );
  };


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

  const handleAddNewChecklistItem = () => {
    setIsAddItemModalVisible(true);
    setNewChecklistItem({
      assignee: '',
      dataType: 'string',
      taskName: ''
    });
  };

  const handleSaveNewChecklistItem = async () => {
    try {
      const values = await addItemForm.validateFields();

      const newItem = {
        id: `checklist-item-${Date.now()}`,
        label: values.label,
        type: values.type,
        required: values.required,
        placeholder: values.placeholder || '',
        description: values.description || '',
        options: values.type === 'select' ? values.options?.split(',').map((opt: string) => opt.trim()) : undefined
      };

      // For now, we'll just show a success message
      // In a real app, you'd save this to your checklist data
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
    return dayjs(dateString).format('D MMM YYYY');
  };





  const allColumns = [
    {
      title: 'Checklist Item',
      key: 'title',
      render: (task: Task) => (
        <div>
          {isDraft ? (
            <Input.TextArea
              placeholder="Enter checklist item description"
              value={task.description || ''}
              onChange={(e) => onTaskUpdate(task.id, { description: e.target.value })}
              style={{
                fontSize: '12px',
                border: '1px solid #d9d9d9',
                borderRadius: '4px'
              }}
              rows={3}
            />
          ) : (
            <>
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
            </>
          )}
        </div>
      )
    },
    {
      title: 'Assignee',
      key: 'assignee',
      width: 150,
      render: (task: Task) => (
        isDraft ? (
          <Select
            mode="multiple"
            placeholder="Select assignees"
            value={task.assignee ? task.assignee.split(',').map(a => a.trim()) : []}
            onChange={(values) => onTaskUpdate(task.id, { assignee: values.join(', ') })}
            style={{
              fontSize: '12px',
              width: '100%'
            }}
            size="small"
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
        ) : (
          <Text style={{
            fontSize: '12px',
            fontWeight: 500,
            color: '#595959'
          }}>
            {task.assignee ?
              (task.assignee.includes(',') ?
                task.assignee.split(',').map((assignee: string, index: number) => {
                  const assigneeParts = task.assignee?.split(',') || [];
                  return (
                    <span key={index}>
                      {assignee.trim()}
                      {index < assigneeParts.length - 1 && ', '}
                    </span>
                  );
                }) :
                task.assignee
              ) :
              'Unassigned'
            }
          </Text>
        )
      )
    },
    {
      title: 'Data Type',
      key: 'dataType',
      width: 200,
      render: (task: Task) => {
        const checklist = mockChecklists.find((wl: Checklist) => wl.taskId === task.id);

        if (isDraft) {
          // For draft mode, show empty editable fields
          if (!checklist || checklist.items.length === 0) {
            // Show single dropdown for data type when no checklist items exist
            return (
              <div style={{ padding: '4px' }}>
                <Select
                  size="small"
                  placeholder="Select data type"
                  style={{ fontSize: '10px', width: '100%' }}
                  options={[
                    { label: 'Text', value: 'text' },
                    { label: 'Long Text', value: 'long-text' },
                    { label: 'Number', value: 'number' },
                    { label: 'Date', value: 'date' },
                    { label: 'Multiple Select', value: 'multiple-select' },
                    { label: 'Radio', value: 'radio' },
                    { label: 'Checkbox', value: 'checkbox' },
                    { label: 'Image', value: 'image' },
                    { label: 'Video', value: 'video' },
                    { label: 'Document', value: 'document' },
                    { label: 'Email', value: 'email' },
                    { label: 'Phone', value: 'phone' },
                    { label: 'URL', value: 'url' },
                    { label: 'Currency', value: 'currency' },
                    { label: 'Percentage', value: 'percentage' }
                  ]}
                />
              </div>
            );
          }

          // Show single dropdown for data type
          return (
            <div style={{ padding: '4px' }}>
              <Select
                size="small"
                placeholder="Select data type"
                style={{ fontSize: '12px', width: '100%', marginBottom: '8px' }}
                value={task.dataType}
                onChange={(value) => {
                  const updates: Partial<Task> = { dataType: value as Task['dataType'] };
                  // Initialize options if switching to a type that needs them
                  if (['multiple_choice', 'radio', 'checkbox', 'dropdown'].includes(value) && (!task.options || task.options.length === 0)) {
                    updates.options = [''];
                  }
                  onTaskUpdate(task.id, updates);
                }}
                options={[
                  { label: 'Text', value: 'text' },
                  { label: 'Long Text', value: 'textarea' },
                  { label: 'Number', value: 'number' },
                  { label: 'Date', value: 'date' },
                  { label: 'Multiple Choice', value: 'multiple_choice' },
                  { label: 'Dropdown', value: 'dropdown' },
                  { label: 'Radio', value: 'radio' },
                  { label: 'Checkbox', value: 'checkbox' },
                  { label: 'Image', value: 'image' },
                  { label: 'Video', value: 'video' },
                  { label: 'Document', value: 'document' },
                  { label: 'Email', value: 'email' },
                  { label: 'Phone', value: 'phone' },
                  { label: 'URL', value: 'url' },
                  { label: 'Currency', value: 'currency' },
                  { label: 'Percentage', value: 'percentage' }
                ]}
              />

              {/* Text & Textarea */}
              {(task.dataType === 'text' || task.dataType === 'textarea') && (
                <div className="task-options-container">
                  {task.dataType === 'textarea' ? (
                    <TextArea
                      placeholder="User will type a longer answer here"
                      rows={2}
                      style={{ fontSize: '12px' }}
                      bordered={true}
                      disabled
                    />
                  ) : (
                    <Input
                      placeholder="User will type an answer here"
                      style={{ fontSize: '12px' }}
                      bordered={true}
                      disabled
                    />
                  )}
                </div>
              )}

              {/* Number */}
              {task.dataType === 'number' && (
                <div className="task-options-container">
                  <Input
                    type="number"
                    placeholder="User will enter a number"
                    style={{ fontSize: '12px' }}
                    bordered={true}
                    disabled
                  />
                </div>
              )}

              {/* Date */}
              {task.dataType === 'date' && (
                <div className="task-options-container">
                  <DatePicker
                    placeholder="User will select a date"
                    style={{ width: '100%', fontSize: '12px' }}
                    size="small"
                    disabled
                  />
                </div>
              )}

              {/* Checkbox */}
              {task.dataType === 'checkbox' && (
                <div className="task-options-container">
                  <Space direction="vertical" style={{ width: '100%' }} size={4}>
                    {(task.options || ['']).map((option, optionIndex) => (
                      <div key={optionIndex} className="task-option-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input type="checkbox" disabled style={{ margin: 0 }} />
                        <OptionInput
                          value={option}
                          optionIndex={optionIndex}
                          placeholder="Checkbox option text"
                          onSave={(newValue) => {
                            const newOptions = [...(task.options || [''])];
                            newOptions[optionIndex] = newValue;
                            onTaskUpdate(task.id, { options: newOptions });
                          }}
                        />
                        {(task.options || []).length > 1 && (
                          <Button
                            type="text"
                            danger
                            size="small"
                            icon={<FontAwesomeIcon icon={faTrash} />}
                            onClick={() => {
                              const newOptions = (task.options || []).filter((_, i) => i !== optionIndex);
                              onTaskUpdate(task.id, { options: newOptions.length > 0 ? newOptions : [''] });
                            }}
                            style={{ minWidth: '24px', height: '24px', padding: 0 }}
                          >
                            ×
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        const newOptions = [...(task.options || ['']), ''];
                        onTaskUpdate(task.id, { options: newOptions });
                      }}
                      style={{ width: '100%', fontSize: '10px' }}
                      icon={<FontAwesomeIcon icon={faPlus} />}
                    >
                      Add Option
                    </Button>
                  </Space>
                </div>
              )}

              {/* Radio */}
              {task.dataType === 'radio' && (
                <div className="task-options-container">
                  <Space direction="vertical" style={{ width: '100%' }} size={4}>
                    {(task.options || ['']).map((option, optionIndex) => (
                      <div key={optionIndex} className="task-option-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input type="radio" disabled style={{ margin: 0 }} />
                        <OptionInput
                          value={option}
                          optionIndex={optionIndex}
                          placeholder="Radio option text"
                          onSave={(newValue) => {
                            const newOptions = [...(task.options || [''])];
                            newOptions[optionIndex] = newValue;
                            onTaskUpdate(task.id, { options: newOptions });
                          }}
                        />
                        {(task.options || []).length > 1 && (
                          <Button
                            type="text"
                            danger
                            size="small"
                            icon={<FontAwesomeIcon icon={faTrash} />}
                            onClick={() => {
                              const newOptions = (task.options || []).filter((_, i) => i !== optionIndex);
                              onTaskUpdate(task.id, { options: newOptions.length > 0 ? newOptions : [''] });
                            }}
                            style={{ minWidth: '24px', height: '24px', padding: 0 }}
                          >
                            ×
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        const newOptions = [...(task.options || ['']), ''];
                        onTaskUpdate(task.id, { options: newOptions });
                      }}
                      style={{ width: '100%', fontSize: '10px' }}
                      icon={<FontAwesomeIcon icon={faPlus} />}
                    >
                      Add Option
                    </Button>
                  </Space>
                </div>
              )}

              {/* Multiple Choice (treated similar to radio or checks) */}
              {task.dataType === 'multiple_choice' && (
                <div className="task-options-container">
                  <Space direction="vertical" style={{ width: '100%' }} size={4}>
                    {(task.options || ['']).map((option, optionIndex) => (
                      <div key={optionIndex} className="task-option-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: 12, height: 12, border: '1px solid #d9d9d9', borderRadius: '50%' }} />
                        <OptionInput
                          value={option}
                          optionIndex={optionIndex}
                          placeholder="Option text"
                          onSave={(newValue) => {
                            const newOptions = [...(task.options || [''])];
                            newOptions[optionIndex] = newValue;
                            onTaskUpdate(task.id, { options: newOptions });
                          }}
                        />
                        {(task.options || []).length > 1 && (
                          <Button
                            type="text"
                            danger
                            size="small"
                            icon={<FontAwesomeIcon icon={faTrash} />}
                            onClick={() => {
                              const newOptions = (task.options || []).filter((_, i) => i !== optionIndex);
                              onTaskUpdate(task.id, { options: newOptions.length > 0 ? newOptions : [''] });
                            }}
                            style={{ minWidth: '24px', height: '24px', padding: 0 }}
                          >
                            ×
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        const newOptions = [...(task.options || ['']), ''];
                        onTaskUpdate(task.id, { options: newOptions });
                      }}
                      style={{ width: '100%', fontSize: '10px' }}
                      icon={<FontAwesomeIcon icon={faPlus} />}
                    >
                      Add Option
                    </Button>
                  </Space>
                </div>
              )}

              {/* Dropdown */}
              {task.dataType === 'dropdown' && (
                <div className="task-options-container">
                  <Space direction="vertical" style={{ width: '100%' }} size={4}>
                    {(task.options || ['']).map((option, optionIndex) => (
                      <div key={optionIndex} className="task-option-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '10px', color: '#8c8c8c' }}>{optionIndex + 1}.</span>
                        <OptionInput
                          value={option}
                          optionIndex={optionIndex}
                          placeholder="Dropdown option"
                          onSave={(newValue) => {
                            const newOptions = [...(task.options || [''])];
                            newOptions[optionIndex] = newValue;
                            onTaskUpdate(task.id, { options: newOptions });
                          }}
                        />
                        {(task.options || []).length > 1 && (
                          <Button
                            type="text"
                            danger
                            size="small"
                            icon={<FontAwesomeIcon icon={faTrash} />}
                            onClick={() => {
                              const newOptions = (task.options || []).filter((_, i) => i !== optionIndex);
                              onTaskUpdate(task.id, { options: newOptions.length > 0 ? newOptions : [''] });
                            }}
                            style={{ minWidth: '24px', height: '24px', padding: 0 }}
                          >
                            ×
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        const newOptions = [...(task.options || ['']), ''];
                        onTaskUpdate(task.id, { options: newOptions });
                      }}
                      style={{ width: '100%', fontSize: '10px' }}
                      icon={<FontAwesomeIcon icon={faPlus} />}
                    >
                      Add Option
                    </Button>
                  </Space>
                </div>
              )}

              {/* Media Uploads */}
              {(task.dataType === 'image' || task.dataType === 'media' || task.dataType === 'video' || task.dataType === 'document') && (
                <div className="task-options-container" style={{ padding: '8px', border: '1px dashed #d9d9d9', borderRadius: '4px', textAlign: 'center', backgroundColor: '#fafafa' }}>
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    {task.dataType === 'image' && 'User will upload an image'}
                    {task.dataType === 'media' && 'User will upload media'}
                    {task.dataType === 'video' && 'User will upload a video'}
                    {task.dataType === 'document' && 'User will upload a document'}
                  </Text>
                </div>
              )}

              {/* Contact Info */}
              {task.dataType === 'email' && (
                <div className="task-options-container">
                  <Input
                    placeholder="User will enter an email"
                    style={{ fontSize: '12px' }}
                    bordered={true}
                    disabled
                  />
                </div>
              )}
              {task.dataType === 'phone' && (
                <div className="task-options-container">
                  <Input
                    placeholder="User will enter a phone number"
                    style={{ fontSize: '12px' }}
                    bordered={true}
                    disabled
                  />
                </div>
              )}
              {task.dataType === 'url' && (
                <div className="task-options-container">
                  <Input
                    placeholder="User will enter a URL"
                    style={{ fontSize: '12px' }}
                    bordered={true}
                    disabled
                  />
                </div>
              )}

              {/* Financial */}
              {task.dataType === 'currency' && (
                <div className="task-options-container">
                  <Input
                    prefix="$"
                    placeholder="0.00"
                    style={{ fontSize: '12px' }}
                    bordered={true}
                    disabled
                  />
                </div>
              )}
              {task.dataType === 'percentage' && (
                <div className="task-options-container">
                  <Input
                    suffix="%"
                    placeholder="0"
                    style={{ fontSize: '12px' }}
                    bordered={true}
                    disabled
                  />
                </div>
              )}
            </div>
          );
        } else {
          // Original non-draft mode logic
          if (!checklist || checklist.items.length === 0) {
            return (
              <Text type="secondary" style={{ fontSize: '12px' }}>
                No checklist data
              </Text>
            );
          }

          // Get linked milestones for this task/checklist
          const linkedMilestones = project?.milestoneHistory
            ? project.milestoneHistory
              .map((milestone, index) => {
                if (milestone.linkedSubStageIds && milestone.linkedSubStageIds.includes(task.id)) {
                  return {
                    id: milestone.id,
                    name: milestone.name || milestone.condition,
                    index: index + 1
                  };
                }
                return null;
              })
              .filter((m): m is { id: string; name: string; index: number } => m !== null)
            : [];

          // Show first 2-3 items with their values
          const displayItems = checklist.items.slice(0, 3);

          return (
            <div style={{ maxHeight: '80px', overflowY: 'auto' }}>
              {/* Milestone tags */}
              {linkedMilestones.length > 0 && (
                <div style={{ marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                  <FontAwesomeIcon
                    icon={faFlag}
                    style={{
                      fontSize: '11px',
                      color: '#722ed1'
                    }}
                  />
                  {linkedMilestones.map((milestone) => (
                    <Tag
                      key={milestone.id}
                      style={{
                        fontSize: '10px',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        backgroundColor: '#f0f0ff',
                        border: '1px solid #722ed1',
                        color: '#722ed1',
                        margin: 0
                      }}
                    >
                      {milestone.index}. {milestone.name}
                    </Tag>
                  ))}
                </div>
              )}
              {displayItems.map((item: any, index: number) => {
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
                    displayValue = dayjs(item.value as Date).format('D MMM YYYY');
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
              {checklist.items.length > 3 && (
                <Text type="secondary" style={{ fontSize: '10px' }}>
                  +{checklist.items.length - 3} more items
                </Text>
              )}
            </div>
          );
        }
      }
    },
    {
      title: 'Status',
      key: 'status',
      width: 80,
      render: (task: Task) => (
        isDraft ? (
          <Checkbox
            checked={task.completed}
            onChange={(e) => handleTaskToggle(task.id, e.target.checked)}
            style={{ pointerEvents: 'auto' }}
          />
        ) : (
          <Checkbox
            checked={task.completed}
            onChange={(e) => handleTaskToggle(task.id, e.target.checked)}
          />
        )
      )
    }
  ];

  // Filter columns based on hideColumns prop
  const columns = allColumns.filter(column => !hideColumns.includes(column.key || ''));

  // Check if signature date is missing and any checklist uses signature-date
  const signatureDateMissing = project && !project.signatureDate;
  const showSignatureDateWarning = signatureDateMissing;

  return (
    <>
      {/* Signature Date Warning Banner */}
      {showSignatureDateWarning && (
        <div style={{
          padding: '12px 16px',
          marginBottom: '16px',
          backgroundColor: '#fff2f0',
          border: '1px solid #ffccc7',
          borderRadius: '4px',
          borderLeft: '3px solid #ff4d4f'
        }}>
          <Text style={{
            fontSize: '12px',
            color: '#ff4d4f',
            fontWeight: 500,
            display: 'block'
          }}>
            Signature date input required to calculate the date range
          </Text>
        </div>
      )}

      {/* Tasks by Stage */}
      <Collapse
        defaultActiveKey={Object.keys(tasksByStage)}
        ghost
        expandIcon={({ isActive }) => (
          <FontAwesomeIcon icon={faCaretDown} style={{ transform: isActive ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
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

                    <Title level={5} style={{ margin: 0, color: '#FA8C16' }}>
                      {stageLabels[stage as ProjectStage]}
                    </Title>
                    <Tag color="blue">{totalTasks} tasks</Tag>
                  </Space>
                  <Space>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Text type="secondary" style={{ fontSize: '11px' }}>Date Range:</Text>
                      <DatePicker.RangePicker
                        size="small"
                        style={{
                          fontSize: '11px',
                          width: '180px',
                          height: '24px'
                        }}
                        format="D MMM"
                        defaultValue={[
                          stage === 'executive-project' ? dayjs('2024-01-15') :
                            stage === 'permitting' ? dayjs('2024-03-01') :
                              stage === 'installation-planning' ? dayjs('2024-05-16') :
                                stage === 'in-installation' ? dayjs('2024-07-01') :
                                  dayjs('2024-12-01'),
                          stage === 'executive-project' ? dayjs('2024-02-28') :
                            stage === 'permitting' ? dayjs('2024-05-15') :
                              stage === 'installation-planning' ? dayjs('2024-08-31') :
                                stage === 'in-installation' ? dayjs('2024-11-30') :
                                  dayjs('2024-12-31')
                        ]}
                      />
                      <Button
                        type="text"
                        size="small"
                        icon={<FontAwesomeIcon icon={faPlus} />}
                        onClick={handleAddNewChecklistItem}
                        style={{
                          color: '#E23151',
                          fontSize: '11px',
                          height: '24px',
                          padding: '0 8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        Add Checklist
                      </Button>
                    </div>
                    <Text type="secondary">{completedTasks}/{totalTasks} completed</Text>
                    <Text strong style={{ color: '#000000' }}>
                      {progress}%
                    </Text>
                  </Space>
                </div>
              }
            >
              <Collapse
                ghost
                expandIconPosition="end"
                style={{ marginTop: 16 }}
                expandIcon={({ isActive }) => (
                  <FontAwesomeIcon icon={faCaretDown} style={{ transform: isActive ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', fontSize: '12px' }} />
                )}
              >
                {[...stageTasks]
                  .sort((a, b) => Number(isTaskChecklistFullyNotApplicable(a)) - Number(isTaskChecklistFullyNotApplicable(b)))
                  .map((task) => {
                  const checklist = mockChecklists.find(cl => cl.taskId === task.id);
                  const checklistItems: any[] = checklist?.items || [];
                  const fallbackDraftItems = checklistItems.length === 0 && isDraft
                    ? [{ id: task.id, label: task.description || task.title, type: task.dataType || 'string', disableNotApplicable: true }]
                    : [];
                  const allItems: any[] = checklistItems.length > 0 ? checklistItems : fallbackDraftItems;
                  const applicableItems = allItems.filter(item => item?.disableNotApplicable || !isChecklistItemNotApplicable(task.id, item.id));
                  const nonApplicableItems = allItems.filter(item => !item?.disableNotApplicable && isChecklistItemNotApplicable(task.id, item.id));
                  const orderedItems = [...applicableItems, ...nonApplicableItems];

                  return (
                    <Panel
                      key={task.id}
                      header={
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                          <Text strong style={{ fontSize: '14px', color: '#262626' }}>{task.title}</Text>
                        </div>
                      }
                      style={{
                        backgroundColor: '#ffffff',
                        marginBottom: '8px',
                        borderRadius: '8px',
                        border: '1px solid #f0f0f0'
                      }}
                    >
                      {allItems.length > 0 ? (
                        <div style={{ padding: '8px 4px' }}>
                          {orderedItems.map(item => renderChecklistItemInListView(item, isDraft, task.id))}
                        </div>
                      ) : (
                        <div style={{ padding: '16px', textAlign: 'center' }}>
                          <Text type="secondary" style={{ fontSize: '12px' }}>No checklist items defined</Text>
                        </div>
                      )}
                    </Panel>
                  );
                })}
              </Collapse>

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
                        style={{
                          backgroundColor: colors.primary.main,
                          borderColor: colors.primary.main,
                          color: 'white'
                        }}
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
                    + Add Checklist
                  </Text>
                </div>
              )}
            </Panel>
          );
        })}
      </Collapse>

      {tasks.length === 0 && (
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





      {/* Add New Checklist Item Modal */}
      <Modal
        title="Add New Checklist Item"
        open={isAddItemModalVisible}
        onCancel={handleCancelAddChecklistItem}
        footer={[
          <Button key="cancel" onClick={handleCancelAddChecklistItem}>
            Cancel
          </Button>,
          <Button
            key="save"
            type="primary"
            onClick={handleSaveNewChecklistItem}
            style={{
              backgroundColor: colors.primary.main,
              borderColor: colors.primary.main
            }}
          >
            Save Item
          </Button>
        ]}
        destroyOnHidden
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
