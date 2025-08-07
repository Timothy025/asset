import React, { useState, useMemo } from 'react';
import { Calendar, Typography, Tag, Space, Modal, Tooltip, Badge, Input, Select, Button } from 'antd';
import { CalendarOutlined, SearchOutlined } from '@ant-design/icons';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { Task, ProjectStage } from '../ProjectDetail';

const { Text, Title } = Typography;

type TaskStatus = 'na' | 'on-track' | 'at-risk' | 'delayed' | 'completed' | 'waiting-for-approval';

interface CalendarViewProps {
  tasks: Task[];
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  stageLabels,
  getStageColor,
  getPriorityColor,
  onTaskUpdate
}) => {
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [stageFilter, setStageFilter] = useState<ProjectStage | 'all'>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dueDateFilter, setDueDateFilter] = useState<string>('all');

  const getTaskStatus = (task: Task): TaskStatus => {
    if (task.completed) return 'completed';
    if (task.stage === 'executive-project') return 'na';
    if (task.stage === 'permitting') return 'on-track';
    if (task.stage === 'installation-planning') return 'at-risk';
    if (task.stage === 'in-installation') return 'delayed';
    if (task.stage === 'operational') return 'waiting-for-approval';
    return 'na';
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'na': return '#666666';
      case 'on-track': return '#52c41a';
      case 'at-risk': return '#faad14';
      case 'delayed': return '#ff4d4f';
      case 'completed': return '#1890ff';
      case 'waiting-for-approval': return '#722ed1';
      default: return '#666666';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Filter tasks based on all filters
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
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
  }, [tasks, searchText, stageFilter, assigneeFilter, priorityFilter, statusFilter, dueDateFilter]);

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

  // Group tasks by date
  const tasksByDate = useMemo(() => {
    return filteredTasks.reduce((acc, task) => {
      const dateKey = dayjs(task.dueDate).format('YYYY-MM-DD');
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(task);
      return acc;
    }, {} as Record<string, Task[]>);
  }, [filteredTasks]);

  const getTasksForDate = (date: Dayjs) => {
    const dateKey = date.format('YYYY-MM-DD');
    return tasksByDate[dateKey] || [];
  };

  const dateCellRender = (value: Dayjs) => {
    const tasksForDate = getTasksForDate(value);
    
    if (tasksForDate.length === 0) {
      return null;
    }

    return (
      <div style={{ padding: '2px' }}>
        {tasksForDate.slice(0, 3).map((task) => {
          const taskStatus = getTaskStatus(task);
          return (
            <div
              key={task.id}
              className={`calendar-task ${task.completed ? 'completed' : ''}`}
              onClick={() => {
                setSelectedDate(value);
                setIsModalVisible(true);
              }}
              style={{
                backgroundColor: getStatusColor(taskStatus) + '20',
                borderColor: getStatusColor(taskStatus),
                color: '#262626',
                border: '1px solid',
                borderRadius: '4px',
                padding: '4px 8px',
                margin: '2px 0',
                fontSize: '10px',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              <div style={{
                width: '4px',
                height: '100%',
                backgroundColor: getStatusColor(taskStatus),
                position: 'absolute',
                left: 0,
                top: 0,
                borderRadius: '2px 0 0 2px'
              }} />
              <Text
                style={{
                  fontSize: '10px',
                  fontWeight: '500',
                  textDecoration: task.completed ? 'line-through' : 'none',
                  display: 'block',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  paddingLeft: '8px'
                }}
              >
                {task.title.toUpperCase()}
              </Text>
            </div>
          );
        })}
        {tasksForDate.length > 3 && (
          <div
            style={{
              fontSize: '10px',
              color: '#8c8c8c',
              textAlign: 'center',
              padding: '2px',
              cursor: 'pointer'
            }}
            onClick={() => {
              setSelectedDate(value);
              setIsModalVisible(true);
            }}
          >
            +{tasksForDate.length - 3} more
          </div>
        )}
      </div>
    );
  };

  const monthCellRender = (value: Dayjs) => {
    const monthStart = value.startOf('month');
    const monthEnd = value.endOf('month');
    const tasksInMonth = tasks.filter(task => {
      const taskDate = dayjs(task.dueDate);
      return taskDate.isAfter(monthStart) && taskDate.isBefore(monthEnd);
    });

    if (tasksInMonth.length === 0) {
      return null;
    }

    const completedTasks = tasksInMonth.filter(task => task.completed).length;
    const waitingTasks = tasksInMonth.filter(task => getTaskStatus(task) === 'waiting-for-approval').length;

    return (
      <div style={{ padding: '4px' }}>
        <div style={{ fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>
          {tasksInMonth.length} tasks
        </div>
        <Space size="small">
          {completedTasks > 0 && (
            <Badge count={completedTasks} style={{ backgroundColor: '#1890ff' }} />
          )}
          {waitingTasks > 0 && (
            <Badge count={waitingTasks} style={{ backgroundColor: '#722ed1' }} />
          )}
        </Space>
      </div>
    );
  };

  const handleTaskToggle = (taskId: string, checked: boolean) => {
    onTaskUpdate(taskId, { completed: checked });
  };

  const selectedDateTasks = selectedDate ? getTasksForDate(selectedDate) : [];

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
          size="small"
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

      <div style={{ marginBottom: '24px' }}>
        <Title level={4} style={{ margin: '0 0 16px 0' }}>Project Calendar</Title>
        <Space size="large" wrap>
          <Space>
            <div style={{
              width: '12px',
              height: '12px',
              backgroundColor: '#666666',
              borderRadius: '2px'
            }} />
            <Text style={{ fontSize: '12px' }}>NA</Text>
          </Space>
          <Space>
            <div style={{
              width: '12px',
              height: '12px',
              backgroundColor: '#52c41a',
              borderRadius: '2px'
            }} />
            <Text style={{ fontSize: '12px' }}>On Track</Text>
          </Space>
          <Space>
            <div style={{
              width: '12px',
              height: '12px',
              backgroundColor: '#faad14',
              borderRadius: '2px'
            }} />
            <Text style={{ fontSize: '12px' }}>At Risk</Text>
          </Space>
          <Space>
            <div style={{
              width: '12px',
              height: '12px',
              backgroundColor: '#ff4d4f',
              borderRadius: '2px'
            }} />
            <Text style={{ fontSize: '12px' }}>Delayed</Text>
          </Space>
          <Space>
            <div style={{
              width: '12px',
              height: '12px',
              backgroundColor: '#1890ff',
              borderRadius: '2px'
            }} />
            <Text style={{ fontSize: '12px' }}>Completed</Text>
          </Space>
          <Space>
            <div style={{
              width: '12px',
              height: '12px',
              backgroundColor: '#722ed1',
              borderRadius: '2px'
            }} />
            <Text style={{ fontSize: '12px' }}>Waiting for Approval</Text>
          </Space>
        </Space>
      </div>

      <Calendar
        dateCellRender={dateCellRender}
        monthCellRender={monthCellRender}
        style={{
          borderRadius: '8px',
          padding: '16px'
        }}
      />

      <Modal
        title={
          <div>
            <CalendarOutlined style={{ marginRight: '8px' }} />
            Tasks for {selectedDate?.format('MMMM D, YYYY')}
          </div>
        }
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={600}
      >
        {selectedDateTasks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#8c8c8c' }}>
            <Text style={{ fontSize: '16px' }}>No tasks scheduled for this date</Text>
          </div>
        ) : (
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {selectedDateTasks.map((task) => {
              const taskStatus = getTaskStatus(task);
              return (
                <div
                  key={task.id}
                  style={{
                    padding: '16px',
                    border: '1px solid #f0f0f0',
                    borderRadius: '6px',
                    marginBottom: '12px',
                    backgroundColor: task.completed ? '#f6ffed' : 'white'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div style={{ flex: 1 }}>
                      <Title level={5} style={{ 
                        margin: 0,
                        textDecoration: task.completed ? 'line-through' : 'none',
                        color: task.completed ? '#8c8c8c' : '#262626',
                        fontSize: '12px'
                      }}>
                        {task.title.toUpperCase()}
                      </Title>
                      {task.description && (
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {task.description}
                        </Text>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Tag
                        style={{ 
                          fontSize: '10px',
                          backgroundColor: getStatusColor(taskStatus),
                          color: 'white',
                          border: 'none',
                          fontWeight: 500
                        }}
                      >
                        {taskStatus.toUpperCase().replace('-', ' ')}
                      </Tag>
                    </div>
                  </div>

                  <Space size="large" wrap>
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
                    
                    <Space size="small">
                      <CalendarOutlined style={{ fontSize: '12px', color: '#8c8c8c' }} />
                      <Text style={{ fontSize: '12px' }}>Due: {formatDate(task.dueDate)}</Text>
                    </Space>

                    <Tag
                      style={{ 
                        fontSize: '10px',
                        backgroundColor: getStageColor(task.stage),
                        color: 'white',
                        border: 'none',
                        fontWeight: 500
                      }}
                    >
                      {stageLabels[task.stage].toUpperCase()}
                    </Tag>

                    {task.estimatedHours && (
                      <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>
                        Est: {task.estimatedHours}h
                        {task.actualHours && ` | Actual: ${task.actualHours}h`}
                      </Text>
                    )}
                  </Space>

                  {task.tags && task.tags.length > 0 && (
                    <div style={{ marginTop: '8px' }}>
                      <Space size="small">
                        {task.tags.map((tag, index) => (
                          <Tag key={index} style={{ fontSize: '10px' }}>
                            {tag}
                          </Tag>
                        ))}
                      </Space>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </>
  );
};

export default CalendarView; 