import React, { useState, useMemo } from 'react';
import { Row, Col, Card, Checkbox, Tag, Space, Typography, Avatar, Tooltip, Input, Select, Button, Badge, message, Progress } from 'antd';
import { UserOutlined, CalendarOutlined, CheckCircleOutlined, SearchOutlined, FilterOutlined, CameraOutlined, PaperClipOutlined, CheckCircleTwoTone, CloseCircleTwoTone } from '@ant-design/icons';
import { Task, ProjectStage } from '../ProjectDetail';
import { colors, spacing } from '../../../styles/theme';
import WorklistModal from '../../../components/WorklistModal';
import AttachmentModal from '../../../components/AttachmentModal';
import { mockWorklists, Worklist } from '../data/mockData';

const { Text } = Typography;
const { Search } = Input;

interface BoardViewProps {
  tasks: Task[];
  tasksByStage: Record<ProjectStage, Task[]>;
  stageOrder: ProjectStage[];
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  onTaskMove: (taskId: string, newStage: ProjectStage) => void;
}

type TaskStatus = 'unassigned' | 'accepted' | 'working' | 'under-review' | 'completed';

const BoardView: React.FC<BoardViewProps> = ({
  tasks,
  tasksByStage,
  stageOrder,
  stageLabels,
  getStageColor,
  getPriorityColor,
  onTaskUpdate,
  onTaskMove
}) => {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [stageFilter, setStageFilter] = useState<ProjectStage | 'all'>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [dueDateFilter, setDueDateFilter] = useState<string>('all');
  const [isWorklistModalVisible, setIsWorklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedWorklist, setSelectedWorklist] = useState<Worklist | null>(null);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false);
  const [selectedTaskForAttachments, setSelectedTaskForAttachments] = useState<Task | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());

  // Status options for filter
  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'unassigned', label: 'Unassigned' },
    { value: 'accepted', label: 'Accepted' },
    { value: 'working', label: 'Working' },
    { value: 'under-review', label: 'Under Review' },
    { value: 'completed', label: 'Completed' }
  ];

  // Filter tasks based on all filters
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchText.toLowerCase()) ||
                           task.description?.toLowerCase().includes(searchText.toLowerCase()) ||
                           task.assignee?.toLowerCase().includes(searchText.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || getTaskStatus(task) === statusFilter;
      const matchesStage = stageFilter === 'all' || task.stage === stageFilter;
      const matchesAssignee = assigneeFilter === 'all' || task.assignee === assigneeFilter;
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      const matchesDueDate = dueDateFilter === 'all' || 
        (dueDateFilter === 'overdue' && new Date(task.dueDate) < new Date()) ||
        (dueDateFilter === 'due-soon' && new Date(task.dueDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) && new Date(task.dueDate) >= new Date()) ||
        (dueDateFilter === 'due-later' && new Date(task.dueDate) > new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
      
      return matchesSearch && matchesStatus && matchesStage && matchesAssignee && matchesPriority && matchesDueDate;
    });
  }, [tasks, searchText, statusFilter, stageFilter, assigneeFilter, priorityFilter, dueDateFilter]);

  // Group filtered tasks by stage
  const filteredTasksByStage = useMemo(() => {
    return stageOrder.reduce((acc, stage) => {
      acc[stage] = filteredTasks.filter(task => task.stage === stage);
      return acc;
    }, {} as Record<ProjectStage, Task[]>);
  }, [filteredTasks, stageOrder]);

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
      case 'unassigned': return '#C2C2C2';
      case 'accepted': return '#DAF1D5';
      case 'working': return '#D0E4FF';
      case 'under-review': return '#FAF1CE';
      case 'completed': return '#D0E4FF';
      default: return '#C2C2C2';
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

  const handleTaskToggle = (taskId: string, checked: boolean) => {
    onTaskUpdate(taskId, { completed: checked });
  };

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

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date() && !tasks.find(t => t.id === dueDate)?.completed;
  };

  const handleApproval = (taskId: string, action: 'approve' | 'reject') => {
    if (action === 'approve') {
      onTaskUpdate(taskId, { completed: true });
      message.success('Task approved successfully!');
    } else {
      message.success('Task rejected!');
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
    message.success('Worklist saved successfully!');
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
    setStatusFilter('all');
    setStageFilter('all');
    setAssigneeFilter('all');
    setPriorityFilter('all');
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

  // Check if task has attachments in worklist
  const hasAttachments = (taskId: string): boolean => {
    const worklist = mockWorklists.find(wl => wl.taskId === taskId);
    if (!worklist) return false;
    
    return worklist.items.some(item => 
      item.type === 'image' || item.type === 'video' || item.type === 'document'
    );
  };

  const renderTaskCard = (task: Task) => {
    const taskStatus = getTaskStatus(task);
    
    return (
      <Card
        key={task.id}
        size="small"
        bordered={false}
        style={{
          marginBottom: '8px',
          backgroundColor: '#F6F6F6',
          borderRadius: 8,
          cursor: 'pointer'
        }}
        bodyStyle={{ padding: 12 }}
        onClick={() => handleCardClick(task)}
      >
        {/* Top Row: Checkbox, Title, Status Icon */}
        <Row align="middle" gutter={8} wrap={false} style={{ marginBottom: 4 }}>
          <Col>
            <Checkbox 
              checked={selectedTasks.has(task.id)}
              onChange={(e) => {
                e.stopPropagation();
                handleTaskSelection(task.id, e.target.checked);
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
                onClick={(e) => handleAttachmentClick(task, e)}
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

        {/* Status Tag */}
        <div style={{ marginTop: 4 }}>
          <Tag 
            style={{ 
              fontSize: 10,
              backgroundColor: getStatusColor(taskStatus),
              color: getStatusTextColor(taskStatus),
              border: 'none',
              fontWeight: 500
            }}
          >
            {taskStatus.toUpperCase().replace('-', ' ')}
          </Tag>
        </div>
      </Card>
    );
  };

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
          value={statusFilter}
          onChange={setStatusFilter}
          options={statusOptions}
          style={{ 
            width: '140px',
            backgroundColor: 'white',
            borderRadius: '6px',
            border: '1px solid #f0f0f0'
          }}
          placeholder="Status"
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

      {/* Board Columns */}
      <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '16px' }}>
        {stageOrder.map((stage) => {
          const stageTasks = filteredTasksByStage[stage];
          const completedTasks = stageTasks.filter(task => task.completed).length;
          const totalTasks = stageTasks.length;
          const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

          return (
            <div
              key={stage}
              style={{
                minWidth: '280px',
                flex: '0 0 280px',
                backgroundColor: 'white',
                borderRadius: '8px',
                border: '1px solid #f0f0f0',
                padding: '16px'
              }}
            >
              {/* Stage Header */}
              <div style={{ 
                marginBottom: '16px',
                paddingBottom: '12px',
                borderBottom: `3px solid ${getStageColor(stage)}`
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <Text strong style={{ 
                    fontSize: '16px', 
                    color: getStageColor(stage),
                    textTransform: 'uppercase'
                  }}>
                    {stageLabels[stage]}
                  </Text>
                  <div style={{ 
                    padding: '4px 8px', 
                    backgroundColor: getStageColor(stage), 
                    borderRadius: '12px',
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: 600
                  }}>
                    {completedTasks}/{totalTasks}
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '6px',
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
                  <Text strong style={{ fontSize: '14px', color: getStageColor(stage) }}>
                    {progress}%
                  </Text>
                </div>
              </div>

              {/* Task Cards */}
              <div style={{ minHeight: '200px' }}>
                {stageTasks.length === 0 ? (
                  <div style={{
                    textAlign: 'center',
                    padding: '40px 20px',
                    color: '#8c8c8c',
                    fontSize: '14px',
                    border: '2px dashed #f0f0f0',
                    borderRadius: '8px'
                  }}>
                    No tasks in this stage
                  </div>
                                 ) : (
                   stageTasks.map((task: Task) => renderTaskCard(task))
                 )}
              </div>
            </div>
          );
        })}
      </div>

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

export default BoardView; 