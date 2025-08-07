import React, { useMemo, useState } from 'react';
import { Typography, Input, Select, Collapse } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { Task, ProjectStage, ProjectDetailData } from '../ProjectDetail';

const { Text, Title } = Typography;
const { Panel } = Collapse;

type TaskStatus = 'unassigned' | 'accepted' | 'working' | 'under-review' | 'completed';

interface GanttViewProps {
  tasks: Task[];
  project: ProjectDetailData;
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
}

const GanttView: React.FC<GanttViewProps> = ({
  tasks,
  project,
  stageLabels,
  getStageColor
}) => {
  const [searchText, setSearchText] = useState('');
  const [stageFilter, setStageFilter] = useState<ProjectStage | 'all'>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  // Define status order and labels (same as Kanban)
  const statusOrder = ['unassigned', 'accepted', 'working', 'under-review', 'completed'];
  const statusLabels: Record<string, string> = {
    'unassigned': 'Unassigned',
    'accepted': 'Accepted',
    'working': 'Working',
    'under-review': 'Under Review',
    'completed': 'Completed'
  };
  
  const statusColors: Record<string, string> = {
    'unassigned': '#C2C2C2',
    'accepted': '#DAF1D5',
    'working': '#D0E4FF',
    'under-review': '#FAF1CE',
    'completed': '#D0E4FF'
  };

  // Function to determine task status (same as Kanban)
  const getTaskStatus = (task: Task): TaskStatus => {
    if (task.completed) return 'completed';
    
    const taskId = parseInt(task.id.split('-')[1]);
    
    // Distribute tasks across different statuses based on ID (same as Kanban)
    if (taskId % 5 === 0) return 'unassigned';
    if (taskId % 5 === 1) return 'accepted';
    if (taskId % 5 === 2) return 'working';
    if (taskId % 5 === 3) return 'under-review';
    return 'completed';
  };

  // Filter tasks based on filters
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchText.toLowerCase()) ||
                           task.description?.toLowerCase().includes(searchText.toLowerCase()) ||
                           task.assignee?.toLowerCase().includes(searchText.toLowerCase());
      
      const matchesStage = stageFilter === 'all' || task.stage === stageFilter;
      const matchesAssignee = assigneeFilter === 'all' || task.assignee === assigneeFilter;
      
      return matchesSearch && matchesStage && matchesAssignee;
    });
  }, [tasks, searchText, stageFilter, assigneeFilter]);

  // Get unique assignees for filter
  const assignees = Array.from(new Set(tasks.map(task => task.assignee).filter(Boolean)));

  // Group tasks by stage
  const tasksByStage = useMemo(() => {
    const grouped = {} as Record<ProjectStage, Task[]>;
    
    filteredTasks.forEach(task => {
      if (!grouped[task.stage]) {
        grouped[task.stage] = [];
      }
      grouped[task.stage].push(task);
    });
    
    return grouped;
  }, [filteredTasks]);

  // Calculate stage progress
  const getStageProgress = (stage: ProjectStage) => {
    const stageTasks = tasksByStage[stage] || [];
    if (stageTasks.length === 0) return 0;
    
    const completedTasks = stageTasks.filter(task => task.completed).length;
    return Math.round((completedTasks / stageTasks.length) * 100);
  };

  // Generate timeline dates (August-September 2024 to show rebaselined tasks)
  const timelineDates = useMemo(() => {
    const dates = [];
    const startDate = new Date('2024-08-15'); // Start from August 15, 2024
    
    for (let i = 0; i < 21; i++) { // Show 3 weeks to include rebaselined tasks
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      dates.push(date);
    }
    return dates;
  }, []);

  // Calculate task bar position and width
  const getTaskBarStyle = (task: Task) => {
    const taskStart = new Date(task.dueDate);
    const taskEnd = new Date(task.dueDate);
    taskEnd.setDate(taskEnd.getDate() + (task.estimatedHours ? Math.ceil(task.estimatedHours / 8) : 1));
    
    // Check if task has rebaselined dates
    const isRebaselined = task.rebaselinedStartDate && task.rebaselinedEndDate;
    let rebaselinedStart: Date | undefined, rebaselinedEnd: Date | undefined;
    
    if (isRebaselined && task.rebaselinedStartDate && task.rebaselinedEndDate) {
      rebaselinedStart = new Date(task.rebaselinedStartDate);
      rebaselinedEnd = new Date(task.rebaselinedEndDate);
    }
    
    const timelineStart = timelineDates[0];
    const timelineEnd = timelineDates[timelineDates.length - 1];
    
    const totalDays = (timelineEnd.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24);
    const startOffset = Math.max(0, (taskStart.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));
    const duration = Math.max(1, (taskEnd.getTime() - taskStart.getTime()) / (1000 * 60 * 60 * 24));
    
    const left = (startOffset / totalDays) * 100;
    const width = (duration / totalDays) * 100;
    
    let rebaselinedLeft = 0, rebaselinedWidth = 0;
    if (isRebaselined && rebaselinedStart && rebaselinedEnd) {
      const rebaselinedStartOffset = Math.max(0, (rebaselinedStart.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));
      const rebaselinedDuration = Math.max(1, (rebaselinedEnd.getTime() - rebaselinedStart.getTime()) / (1000 * 60 * 60 * 24));
      
      rebaselinedLeft = (rebaselinedStartOffset / totalDays) * 100;
      rebaselinedWidth = (rebaselinedDuration / totalDays) * 100;
    }
    
    return {
      left: `${Math.max(0, left)}%`,
      width: `${Math.min(width, 100 - left)}%`,
      isRebaselined,
      rebaselinedLeft: `${Math.max(0, rebaselinedLeft)}%`,
      rebaselinedWidth: `${Math.min(rebaselinedWidth, 100 - rebaselinedLeft)}%`
    };
  };

  const isWeekend = (date: Date) => {
    const day = date.getDay();
    return day === 0 || day === 6; // Sunday or Saturday
  };

  // Function to get different colors for rebaselined tasks
  const getRebaselinedColor = (taskId: string) => {
    const colors = [
      '#722ed1', // Purple
      '#eb2f96', // Magenta
      '#13c2c2', // Cyan
      '#fa8c16', // Orange
      '#f5222d', // Red
      '#2f54eb', // Blue
      '#faad14', // Gold
      '#52c41a', // Green
    ];
    
    // Use task ID to consistently assign colors
    const index = parseInt(taskId.split('-')[1]) % colors.length;
    return colors[index];
  };

  // Create timeline data with stages and their tasks
  const timelineData = useMemo(() => {
    const data: Array<{
      type: 'stage' | 'task';
      id: string;
      title: string;
      stage?: ProjectStage;
      task?: Task;
      progress?: number;
      stageIndex?: number;
      taskIndex?: number;
    }> = [];
    
    Object.entries(tasksByStage).forEach(([stage, stageTasks], stageIndex) => {
      // Add stage progress bar
      const stageProgress = getStageProgress(stage as ProjectStage);
      data.push({
        type: 'stage',
        id: `stage-${stage}`,
        title: stageLabels[stage as ProjectStage],
        stage: stage as ProjectStage,
        progress: stageProgress,
        stageIndex
      });
      
      // Add tasks under this stage
      stageTasks.forEach((task, taskIndex) => {
        data.push({
          type: 'task',
          id: task.id,
          title: task.title,
          task: task,
          stageIndex,
          taskIndex
        });
      });
    });
    
    return data;
  }, [tasksByStage, stageLabels, getStageProgress]);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header with Search and Filters */}
      <div style={{ 
        marginBottom: '16px', 
        display: 'flex', 
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: '6px',
        flexWrap: 'wrap'
      }}>
        {/* Legend */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center',
          gap: 16,
          marginRight: 'auto'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#52c41a', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Stage Progress</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#C2C2C2', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Unassigned</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#DAF1D5', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Accepted</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#D0E4FF', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Working</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#FAF1CE', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Under Review</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#D0E4FF', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Completed</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#f0f0f0', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Baseline</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#722ed1', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Rebaselined</Text>
          </div>
        </div>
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
            { value: 'executive-project', label: 'Executive Project' },
            { value: 'permitting', label: 'Permitting' },
            { value: 'installation-planning', label: 'Installation Planning' },
            { value: 'in-installation', label: 'In Installation' },
            { value: 'operational', label: 'Operational' }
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
      </div>

      {/* Gantt Chart Container */}
      <div style={{ flex: 1, display: 'flex', overflow: 'auto' }}>
        {/* Left Panel - Stages with Tasks */}
        <div style={{ 
          width: 300, 
          borderRight: '1px solid #f0f0f0',
          backgroundColor: 'white',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Stages Header */}
          <div style={{ 
            padding: '12px 16px', 
            borderBottom: '1px solid #f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '60px'
          }}>
            <Text strong style={{ fontSize: '14px' }}>Stages</Text>
          </div>

          {/* Stages and Tasks - Flat Structure */}
          <div style={{ flex: 1, overflow: 'hidden' }}>
            {timelineData.map((item, index) => (
              <div key={item.id} style={{ 
                height: 40,
                borderBottom: '1px solid #f0f0f0',
                display: 'flex',
                alignItems: 'center',
                padding: '0 16px',
                backgroundColor: item.type === 'stage' ? '#fafafa' : 'white'
              }}>
                {item.type === 'stage' ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                    <div style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: getStageColor(item.stage!)
                    }} />
                    <Text strong style={{ fontSize: '13px', flex: 1 }}>
                      {item.title}
                    </Text>
                    <Text style={{ fontSize: '11px', color: '#666' }}>
                      {tasksByStage[item.stage!]?.filter(task => task.completed).length}/{tasksByStage[item.stage!]?.length || 0}
                    </Text>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', paddingLeft: '20px' }}>
                    <div style={{
                      width: 6,
                      height: 6,
                      borderRadius: '2px',
                      backgroundColor: statusColors[getTaskStatus(item.task!)]
                    }} />
                    <Text style={{ fontSize: '12px', flex: 1 }}>
                      {item.title}
                    </Text>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel - Timeline */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: '800px' }}>
          {/* Timeline Header */}
          <div style={{ 
            display: 'flex',
            borderBottom: '1px solid #f0f0f0',
            backgroundColor: 'white',
            height: '60px'
          }}>
            {/* Timeline dates */}
            <div style={{ flex: 1, display: 'flex' }}>
              {timelineDates.map((date, index) => (
                <div key={index} style={{ 
                  flex: 1,
                  padding: '8px 4px',
                  textAlign: 'center',
                  borderRight: index < timelineDates.length - 1 ? '1px solid #f0f0f0' : 'none',
                  backgroundColor: isWeekend(date) ? '#fafafa' : 'white',
                  position: 'relative'
                }}>
                  {isWeekend(date) && (
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'repeating-linear-gradient(45deg, transparent, transparent 2px, #f0f0f0 2px, #f0f0f0 4px)',
                      opacity: 0.3
                    }} />
                  )}
                  <div style={{ position: 'relative', zIndex: 1 }}>
                    <Text style={{ fontSize: '11px', color: '#666' }}>
                      {date.toLocaleDateString('en-US', { weekday: 'short' }).substring(0, 2)}
                    </Text>
                    <div>
                      <Text style={{ fontSize: '12px', fontWeight: 'bold' }}>
                        {date.getDate()}
                      </Text>
                      <Text style={{ fontSize: '10px', color: '#666' }}>
                        {date.toLocaleDateString('en-US', { month: 'short' })}
                      </Text>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>



          {/* Gantt Chart Content */}
          <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
            {/* Timeline grid */}
            <div style={{ position: 'relative', height: `${timelineData.length * 40}px`, minHeight: '100%' }}>
              {/* Grid lines */}
              <div style={{ 
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex'
              }}>
                {timelineDates.map((date, index) => (
                  <div key={index} style={{ 
                    flex: 1,
                    borderRight: index < timelineDates.length - 1 ? '1px solid #f0f0f0' : 'none',
                    backgroundColor: isWeekend(date) ? '#fafafa' : 'white'
                  }} />
                ))}
              </div>

              {/* Timeline bars */}
              {timelineData.map((item, index) => {
                if (item.type === 'stage') {
                  // Stage progress bar - shows completion percentage
                  return (
                    <div key={item.id} style={{ 
                      position: 'absolute',
                      top: index * 40,
                      left: 0,
                      right: 0,
                      height: 40,
                      display: 'flex',
                      alignItems: 'center'
                    }}>
                      {/* Background bar (100% width) */}
                      <div style={{
                        position: 'absolute',
                        left: '0%',
                        width: '100%',
                        height: 20,
                        backgroundColor: '#f0f0f0',
                        borderRadius: 4,
                        border: '1px solid #d9d9d9'
                      }} />
                      {/* Progress bar (actual completion percentage) */}
                      <div style={{
                        position: 'absolute',
                        left: '0%',
                        width: `${item.progress}%`,
                        height: 20,
                        backgroundColor: '#52c41a',
                        borderRadius: 4,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Text style={{ 
                          fontSize: '11px', 
                          color: 'white', 
                          fontWeight: 'bold' 
                        }}>
                          {item.progress}%
                        </Text>
                      </div>
                    </div>
                  );
                } else {
                  // Task bars - actual status bar + baseline/planned bar
                  const taskStatus = getTaskStatus(item.task!);
                  const barStyle = getTaskBarStyle(item.task!);
                  
                  return (
                    <div key={item.id} style={{ 
                      position: 'absolute',
                      top: index * 40,
                      left: 0,
                      right: 0,
                      height: 40,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      gap: 2
                    }}>
                      {/* Top bar - Actual status bar */}
                      <div style={{
                        position: 'absolute',
                        left: barStyle.left,
                        width: barStyle.width,
                        height: 12,
                        backgroundColor: statusColors[taskStatus],
                        borderRadius: 2,
                        cursor: 'pointer',
                        border: '1px solid #d9d9d9',
                        top: 6
                      }} />
                      
                      {/* Bottom bar - Baseline/planned bar */}
                      <div style={{
                        position: 'absolute',
                        left: barStyle.left,
                        width: barStyle.width,
                        height: 12,
                        backgroundColor: '#f0f0f0',
                        borderRadius: 2,
                        cursor: 'pointer',
                        border: '1px solid #d9d9d9',
                        bottom: 6
                      }}>
                        {/* Rebaselined portion overlay */}
                        {barStyle.isRebaselined && (
                          <div style={{
                            position: 'absolute',
                            left: `calc(${barStyle.rebaselinedLeft} - ${barStyle.left})`,
                            width: barStyle.rebaselinedWidth,
                            height: '100%',
                            backgroundColor: getRebaselinedColor(item.task!.id),
                            borderRadius: 2,
                            opacity: 0.8
                          }} />
                        )}
                      </div>
                    </div>
                  );
                }
              })}

              {/* Horizontal grid lines */}
              {timelineData.map((_, index) => (
                <div key={index} style={{ 
                  position: 'absolute',
                  top: (index + 1) * 40,
                  left: 0,
                  right: 0,
                  height: 1,
                  backgroundColor: '#f0f0f0'
                }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GanttView; 