import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import {
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, Tag, Space, Typography, Button, Input, Select, DatePicker, Checkbox, message, Progress, Row, Col } from 'antd';
import { SearchOutlined, FilterOutlined, PaperClipOutlined, CalendarOutlined, DownOutlined, CheckCircleTwoTone, CloseCircleTwoTone } from '@ant-design/icons';
import { Task, ProjectStage } from '../ProjectDetail';
import WorklistModal from '../../../components/WorklistModal';
import AttachmentModal from '../../../components/AttachmentModal';
import { mockWorklists, Worklist } from '../data/mockData';

const { Text } = Typography;

type TaskStatus = 'unassigned' | 'accepted' | 'working' | 'under-review' | 'completed';

interface KanbanViewProps {
  tasks: Task[];
  tasksByStage: Record<ProjectStage, Task[]>;
  stageOrder: ProjectStage[];
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  onTaskMove: (taskId: string, newStage: ProjectStage) => void;
  expandAll?: boolean;
}

interface SortableTaskItemProps {
  task: Task;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  getStageColor: (stage: ProjectStage) => string;
  stageLabels: Record<ProjectStage, string>;
  onCardClick: (task: Task) => void;
  onAttachmentClick: (task: Task, e: React.MouseEvent) => void;
  onTaskSelection: (taskId: string, checked: boolean) => void;
  isSelected: boolean;
}

const SortableTaskItem: React.FC<SortableTaskItemProps> = ({ task, getPriorityColor, onTaskUpdate, getStageColor, stageLabels, onCardClick, onAttachmentClick, onTaskSelection, isSelected }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id });

  const formatDateRange = (startDate: string, endDate?: string) => {
    const start = new Date(startDate);
    const startDay = start.getDate();
    const startMonth = start.toLocaleDateString('en-US', { month: 'short' });
    const startYear = start.getFullYear().toString().slice(-2);
    
    if (!endDate) {
      return `${startDay} ${startMonth} '${startYear}`;
    }
    
    const end = new Date(endDate);
    const endDay = end.getDate();
    const endMonth = end.toLocaleDateString('en-US', { month: 'short' });
    const endYear = end.getFullYear().toString().slice(-2);
    
    return `${startDay} ${startMonth} '${startYear} - ${endDay} ${endMonth} '${endYear}`;
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };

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

  const getStatusTextColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#000000';
      case 'accepted': return '#177A00';
      case 'working': return '#0054C9';
      case 'under-review': return '#866B00';
      case 'completed': return '#0054C9';
      default: return '#000000';
    }
  };

  const taskStatus = getTaskStatus(task);
  const isCompleted = task.completed;

  const handleApproval = (taskId: string, action: 'approve' | 'reject') => {
    if (action === 'approve') {
      // Move task to completed status
      onTaskUpdate(taskId, { completed: true });
    } else {
      // For reject, we could move it back to a different status or just log
      console.log(`Rejected task ${taskId}`);
    }
  };

  // Check if task has attachments in worklist
  const hasAttachments = (taskId: string): boolean => {
    const worklist = mockWorklists.find(wl => wl.taskId === taskId);
    if (!worklist) return false;
    
    return worklist.items.some(item => 
      item.type === 'image' || item.type === 'video' || item.type === 'document'
    );
  };

  return (
    <Card
      ref={setNodeRef}
      size="small"
      bordered={false}
      style={{
        ...style,
        width: '100%',
        backgroundColor: '#F6F6F6',
        borderRadius: 8,
        cursor: 'pointer'
      }}
      bodyStyle={{ padding: 12 }}
      onClick={(e) => {
        e.stopPropagation();
        onCardClick(task);
      }}
      {...attributes}
      {...listeners}
    >
      {/* Top Row: Checkbox, Title, Status Icon */}
      <Row align="middle" gutter={8} wrap={false} style={{ marginBottom: 4 }}>
        <Col>
          <Checkbox 
            checked={isSelected}
            onChange={(e) => {
              e.stopPropagation();
              onTaskSelection(task.id, e.target.checked);
            }}
            onClick={(e) => e.stopPropagation()}
          />
        </Col>
        <Col flex="auto">
          <Text strong style={{ 
            fontSize: 12,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            display: 'block'
          }}>
            {task.title.split(' ').length > 2 
              ? task.title.split(' ').slice(0, 2).join(' ') + '...'
              : task.title
            }
          </Text>
        </Col>
        {hasAttachments(task.id) && (
          <Col>
            <div
              style={{
                width: 16,
                height: 16,
                backgroundColor: 'rgba(25, 144, 255, 0.10)',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
              onClick={(e) => onAttachmentClick(task, e)}
            >
              <PaperClipOutlined
                style={{
                  fontSize: 10,
                  color: '#1990FF',
                }}
              />
            </div>
          </Col>
        )}
      </Row>

      {/* Middle Row: Assignee and Dates */}
      <Row justify="space-between" style={{ marginBottom: 4 }}>
        <Col>
          <Text type="secondary" style={{ fontSize: 10 }}>
            {task.assignee ? 
              (task.assignee.includes(',') ? 
                (() => {
                  const assignees = task.assignee!.split(',').map((a: string) => a.trim());
                  if (assignees.length > 1) {
                    return `${assignees[0]} +${assignees.length - 1}`;
                  }
                  return assignees[0];
                })() : 
                task.assignee
              ) : 
              'Unassigned'
            }
          </Text>
        </Col>
        <Col>
          <Text type="secondary" style={{ fontSize: 10 }}>
            {task.dueDate ? (() => {
              // Create a date range by adding 14 days to the due date
              const startDate = new Date(task.dueDate);
              const endDate = new Date(startDate);
              endDate.setDate(startDate.getDate() + 14);
              return formatDateRange(task.dueDate, endDate.toISOString().split('T')[0]);
            })() : 'Unscheduled'}
          </Text>
        </Col>
      </Row>

      {/* Bottom Row: Progress + Actions */}
      <Row align="middle" justify="space-between">
        {/* Progress label and bar */}
        <Col flex="auto">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Text style={{ fontSize: 10, color: '#1990FF', flexShrink: 0 }}>2/5</Text>
            <Progress
              percent={(2 / 5) * 100}
              showInfo={false}
              strokeColor="#1990FF"
              trailColor="#DEDEDE"
              strokeWidth={8}
              style={{ flex: 1, minWidth: 0 }}
            />
          </div>
        </Col>

        {/* Actions: Approve / Reject */}
        {taskStatus === 'under-review' && (
          <Col>
            <Space size={4}>
              <Button
                type="link"
                icon={<CheckCircleTwoTone twoToneColor="#48B72F" />}
                size="small"
                style={{ padding: 0 }}
                onClick={() => handleApproval(task.id, 'approve')}
              >
                <Text style={{ fontSize: 10, color: '#48B72F' }}>Approve</Text>
              </Button>
              <Button
                type="link"
                icon={<CloseCircleTwoTone twoToneColor="#EB2139" />}
                size="small"
                style={{ padding: 0 }}
                onClick={() => handleApproval(task.id, 'reject')}
              >
                <Text style={{ fontSize: 10, color: '#EB2139' }}>Reject</Text>
              </Button>
            </Space>
          </Col>
        )}
      </Row>
    </Card>
  );
};

const KanbanView: React.FC<KanbanViewProps> = ({
  tasks,
  tasksByStage,
  stageOrder,
  stageLabels,
  getStageColor,
  getPriorityColor,
  onTaskUpdate,
  onTaskMove,
  expandAll
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [localTasksByStage, setLocalTasksByStage] = useState(tasksByStage);
  const [searchText, setSearchText] = useState('');
  const [stageFilter, setStageFilter] = useState<ProjectStage | 'all'>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dueDateFilter, setDueDateFilter] = useState<string>('all');
  const [isWorklistModalVisible, setIsWorklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedWorklist, setSelectedWorklist] = useState<Worklist | null>(null);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false);
  const [selectedTaskForAttachments, setSelectedTaskForAttachments] = useState<Task | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Define status columns for the Kanban board
  const statusOrder = ['unassigned', 'accepted', 'working', 'under-review', 'completed'];
  const statusLabels: Record<string, string> = {
    'unassigned': 'Unassigned',
    'accepted': 'Accepted',
    'working': 'Working',
    'under-review': 'Under Review',
    'completed': 'Completed'
  };
  
  const statusColors: Record<string, string> = {
    'unassigned': '#666666',
    'accepted': '#52c41a',
    'working': '#1890ff',
    'under-review': '#faad14',
    'completed': '#722ed1'
  };

  // Function to determine task status
  const getTaskStatus = (task: Task): string => {
    if (task.completed) return 'completed';
    
    const taskId = parseInt(task.id.split('-')[1]);
    
    // Distribute tasks across different statuses based on ID
    if (taskId % 5 === 0) return 'unassigned';
    if (taskId % 5 === 1) return 'accepted';
    if (taskId % 5 === 2) return 'working';
    if (taskId % 5 === 3) return 'under-review';
    return 'completed';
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

  // Group filtered tasks by status
  const tasksByStatus = statusOrder.reduce((acc, status) => {
    acc[status] = filteredTasks.filter(task => getTaskStatus(task) === status);
    return acc;
  }, {} as Record<string, Task[]>);

  // Group tasks by stage (project stages)
  const stages = stageOrder;
  const tasksByStageGrouped = stages.reduce((acc, stage) => {
    acc[stage] = filteredTasks.filter(task => task.stage === stage);
    return acc;
  }, {} as Record<string, Task[]>);

  // State for expanded stages - initialize with all stages if expandAll is true
  const [expandedStages, setExpandedStages] = useState<Set<string>>(
    expandAll ? new Set(stageOrder) : new Set()
  );

  // Effect to handle expandAll prop changes
  React.useEffect(() => {
    console.log('expandAll prop:', expandAll);
    console.log('stageOrder:', stageOrder);
    if (expandAll) {
      const allStages = new Set(stageOrder);
      console.log('Setting expanded stages to:', allStages);
      setExpandedStages(allStages);
    }
  }, [expandAll, stageOrder]);

  const toggleStage = (stage: string) => {
    const newExpanded = new Set(expandedStages);
    if (newExpanded.has(stage)) {
      newExpanded.delete(stage);
    } else {
      newExpanded.add(stage);
    }
    setExpandedStages(newExpanded);
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      const activeTask = tasks.find(task => task.id === active.id);
      const overStatus = over.id as TaskStatus;
      
      if (activeTask) {
        // Update task status based on the new status column
        const newStage = getStageFromStatus(overStatus);
        if (activeTask.stage !== newStage) {
          onTaskMove(activeTask.id, newStage);
        }
      }
    }
  };

  const getStageFromStatus = (status: TaskStatus): ProjectStage => {
    switch (status) {
      case 'unassigned': return 'executive-project';
      case 'accepted': return 'permitting';
      case 'working': return 'installation-planning';
      case 'under-review': return 'in-installation';
      case 'completed': return 'operational';
      default: return 'executive-project';
    }
  };

  const handleCardClick = (task: Task) => {
    const worklist = mockWorklists.find(wl => wl.taskId === task.id);
    setSelectedTask(task);
    setSelectedWorklist(worklist || null);
    setIsWorklistModalVisible(true);
  };

  const handleWorklistSave = (worklist: Worklist) => {
    // Here you would typically save the worklist to your backend
    console.log('Saving worklist:', worklist);
  };

  const handleAttachmentClick = (task: Task, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedTaskForAttachments(task);
    setIsAttachmentModalVisible(true);
  };

  const handleTaskSelection = (taskId: string, checked: boolean) => {
    const newSelectedTasks = new Set(selectedTasks);
    if (checked) {
      newSelectedTasks.add(taskId);
    } else {
      newSelectedTasks.delete(taskId);
    }
    setSelectedTasks(newSelectedTasks);
  };

  const handleApproval = (taskId: string, action: 'approve' | 'reject') => {
    if (action === 'approve') {
      // Move task to completed status
      onTaskUpdate(taskId, { completed: true });
    } else {
      // For reject, we could move it back to a different status or just log
      console.log(`Rejected task ${taskId}`);
    }
  };

  const handleBulkStatusChange = (newStatus: TaskStatus) => {
    const selectedTaskList = Array.from(selectedTasks);
    selectedTaskList.forEach(taskId => {
      const task = tasks.find(t => t.id === taskId);
      if (task) {
        // Map status to stage
        let newStage: ProjectStage;
        switch (newStatus) {
          case 'unassigned':
            newStage = 'executive-project';
            break;
          case 'accepted':
            newStage = 'permitting';
            break;
          case 'working':
            newStage = 'installation-planning';
            break;
          case 'under-review':
            newStage = 'in-installation';
            break;
          case 'completed':
            newStage = 'operational';
            break;
          default:
            newStage = 'executive-project';
        }
        onTaskMove(taskId, newStage);
      }
    });
    setSelectedTasks(new Set());
    message.success(`${selectedTaskList.length} task(s) moved to ${newStatus.replace('-', ' ')}`);
  };

  const clearSelection = () => {
    setSelectedTasks(new Set());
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

  // Mock attachment data
  const mockAttachments = [
    {
      id: '1',
      name: 'site-survey-photo-1.jpg',
      type: 'image' as const,
      url: '/attachments/site-survey-photo-1.jpg',
      size: '2.4 MB',
      uploadedBy: 'John Smith',
      uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      thumbnail: 'https://via.placeholder.com/200x120/52c41a/ffffff?text=Photo+1'
    },
    {
      id: '2',
      name: 'installation-plan.pdf',
      type: 'document' as const,
      url: '/attachments/installation-plan.pdf',
      size: '1.8 MB',
      uploadedBy: 'Sarah Johnson',
      uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: '3',
      name: 'equipment-video.mp4',
      type: 'video' as const,
      url: '/attachments/equipment-video.mp4',
      size: '15.2 MB',
      uploadedBy: 'Mike Wilson',
      uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: '4',
      name: 'progress-photo-2.jpg',
      type: 'image' as const,
      url: '/attachments/progress-photo-2.jpg',
      size: '3.1 MB',
      uploadedBy: 'David Lee',
      uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      thumbnail: 'https://via.placeholder.com/200x120/1890ff/ffffff?text=Photo+2'
    }
  ];

  const activeTask = activeId ? tasks.find(task => task.id === activeId) : null;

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
        <Input.Search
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
            ...stageOrder.map(stage => ({
              value: stage,
              label: stageLabels[stage]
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

      {/* Bulk Action Buttons */}
      {selectedTasks.size > 0 && (
        <div style={{ 
          marginBottom: '16px', 
          padding: '12px',
          backgroundColor: '#f5f5f5',
          borderRadius: '6px',
          border: '1px solid #e8e8e8'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            marginBottom: '8px'
          }}>
            <Text strong style={{ fontSize: '14px', color: '#262626' }}>
              {selectedTasks.size} task(s) selected
            </Text>
            <Button 
              onClick={clearSelection}
              style={{ 
                fontSize: '11px',
                padding: '2px 6px',
                height: '20px'
              }}
            >
              Clear
            </Button>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button
              onClick={() => handleBulkStatusChange('unassigned')}
              style={{
                backgroundColor: 'white',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#000000',
                fontSize: '12px',
                padding: '4px 8px',
                height: '32px'
              }}
            >
              Move to Unassigned
            </Button>
            <Button
              onClick={() => handleBulkStatusChange('accepted')}
              style={{
                backgroundColor: 'white',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#000000',
                fontSize: '12px',
                padding: '4px 8px',
                height: '32px'
              }}
            >
              Move to Accepted
            </Button>
            <Button
              onClick={() => handleBulkStatusChange('working')}
              style={{
                backgroundColor: 'white',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#000000',
                fontSize: '12px',
                padding: '4px 8px',
                height: '32px'
              }}
            >
              Move to Working
            </Button>
            <Button
              onClick={() => handleBulkStatusChange('under-review')}
              style={{
                backgroundColor: 'white',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#000000',
                fontSize: '12px',
                padding: '4px 8px',
                height: '32px'
              }}
            >
              Move to Under Review
            </Button>
            <Button
              onClick={() => handleBulkStatusChange('completed')}
              style={{
                backgroundColor: 'white',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#000000',
                fontSize: '12px',
                padding: '4px 8px',
                height: '32px'
              }}
            >
              Move to Completed
            </Button>
          </div>
        </div>
      )}

              <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          {/* Status Headers - Always Visible */}
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: `repeat(${statusOrder.length}, minmax(0, 1fr))`,
            gap: '8px',
            marginBottom: '16px'
          }}>
            {statusOrder.map((status) => (
              <div
                key={status}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '6px',
                  padding: '12px',
                  textAlign: 'center',
                  height: '50px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Text strong style={{ 
                  fontSize: '14px', 
                  color: statusColors[status],
                  textTransform: 'uppercase'
                }}>
                  {statusLabels[status]} {tasksByStatus[status]?.length || 0}
                </Text>
              </div>
            ))}
          </div>

          {/* Stages Container */}
        <div style={{ 
          display: 'flex',
          flexDirection: 'column',
          gap: '0px'
        }}>
          {stages.map((stage) => {
            const stageTasks = tasksByStageGrouped[stage];
            const isExpanded = expandedStages.has(stage);

            return (
              <div key={stage} style={{ width: '100%' }}>
                {/* Stage Header */}
                <div
                  style={{
                    padding: '6px 12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                  onClick={() => toggleStage(stage)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                      <Text strong style={{ fontSize: '14px' }}>
                      {stageLabels[stage]}
                      </Text>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        ({stageTasks.length} work items)
                      </Text>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '6px',
                        marginLeft: '12px',
                        padding: '4px 8px',
                        backgroundColor: '#f5f5f5',
                        borderRadius: '6px'
                      }}>
                        <CalendarOutlined style={{ fontSize: '12px', color: '#8c8c8c' }} />
                        <Text style={{ fontSize: '12px', color: '#666', fontWeight: '500' }}>
                          {stage === 'executive-project' && 'Jan 15 - Feb 28'}
                          {stage === 'permitting' && 'Mar 1 - May 15'}
                          {stage === 'installation-planning' && 'May 16 - Aug 31'}
                          {stage === 'in-installation' && 'Jul 1 - Nov 30'}
                          {stage === 'operational' && 'Dec 1 - Dec 31'}
                        </Text>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '120px' }}>
                      <div style={{ 
                        width: '60px', 
                        height: '6px', 
                        backgroundColor: '#f0f0f0', 
                        borderRadius: '3px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${stageTasks.length > 0 ? Math.round((stageTasks.filter(task => task.completed).length / stageTasks.length) * 100) : 0}%`,
                          height: '100%',
                          backgroundColor: getStageColor(stage),
                          borderRadius: '3px',
                          transition: 'width 0.3s ease'
                        }} />
                      </div>
                      <Text style={{ 
                        fontSize: '12px', 
                        fontWeight: '600',
                        color: getStageColor(stage),
                        minWidth: '35px'
                      }}>
                        {stageTasks.length > 0 ? Math.round((stageTasks.filter(task => task.completed).length / stageTasks.length) * 100) : 0}%
                      </Text>
                    </div>
                  </div>
                  <DownOutlined 
                    style={{ 
                      fontSize: '12px', 
                      color: '#666',
                      transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s'
                    }} 
                  />
                </div>

                {/* Expanded Work Items */}
                {isExpanded && (
                  <div style={{ 
                    marginTop: '6px',
                    padding: '8px'
                  }}>
                    <div style={{ 
                      display: 'grid',
                      gridTemplateColumns: `repeat(${statusOrder.length}, minmax(0, 1fr))`,
                      gap: '8px',
                      minHeight: '200px'
                    }}>
                      {statusOrder.map((status) => {
                        const statusTasks = stageTasks.filter((task: Task) => getTaskStatus(task) === status);
                        
                        return (
                          <div
                            key={status}
                            style={{
                              backgroundColor: 'white',
                              borderRadius: '6px',
                              padding: '12px',
                              minHeight: '180px',
                              display: 'flex',
                              flexDirection: 'column',
                              width: '100%',
                              minWidth: '0',
                              border: '1px solid #f0f0f0'
                            }}
                          >


                            <SortableContext items={statusTasks.map((task: Task) => task.id)} strategy={verticalListSortingStrategy}>
                              <div style={{ flex: 1, overflowY: 'auto', maxHeight: '300px' }}>
                                {statusTasks.length === 0 ? (
                                  <div style={{
                                    textAlign: 'center',
                                    padding: '40px 20px',
                                    color: '#8c8c8c',
                                    fontSize: '12px',
                                    border: '2px dashed #f0f0f0',
                                    borderRadius: '6px',
                                    height: '80px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}>
                                    No tasks
                                  </div>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {statusTasks.map((task: Task) => (
                                      <SortableTaskItem
                                        key={task.id}
                                        task={task}
                                        getPriorityColor={getPriorityColor}
                                        onTaskUpdate={onTaskUpdate}
                                        getStageColor={getStageColor}
                                        stageLabels={stageLabels}
                                        onCardClick={handleCardClick}
                                        onAttachmentClick={handleAttachmentClick}
                                        onTaskSelection={handleTaskSelection}
                                        isSelected={selectedTasks.has(task.id)}
                                      />
                                    ))}
                                  </div>
                                )}
                              </div>
                            </SortableContext>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <DragOverlay>
          {activeTask ? (
            <Card
              style={{
                marginBottom: '12px',
                borderRadius: '8px',
                backgroundColor: '#F6F6F6',
                border: 'none',
              padding: '12px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              transform: 'rotate(5deg)',
              opacity: 0.8
              }}
            >
              <div style={{ marginBottom: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <Text strong style={{ 
                    fontSize: '12px', 
                    color: '#262626'
                  }}>
                    {activeTask.title.toUpperCase()}
                  </Text>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <Text style={{ 
                    fontSize: '12px', 
                    fontWeight: 500,
                    color: '#595959'
                  }}>
                    {activeTask.assignee || 'Unassigned'}
                    </Text>
                </div>
              </div>
            </Card>
          ) : null}
        </DragOverlay>
      </DndContext>

      <WorklistModal
        visible={isWorklistModalVisible}
        onClose={() => setIsWorklistModalVisible(false)}
        task={selectedTask}
        worklist={selectedWorklist}
        onSave={handleWorklistSave}
        onTaskUpdate={onTaskUpdate}
      />

      <AttachmentModal
        visible={isAttachmentModalVisible}
        onClose={() => setIsAttachmentModalVisible(false)}
        attachments={mockAttachments}
        taskName={selectedTaskForAttachments?.title}
      />


    </>
  );
};

export default KanbanView; 