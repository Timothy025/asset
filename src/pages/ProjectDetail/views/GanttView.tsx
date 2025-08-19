import React, { useMemo, useCallback } from 'react';
import { Typography } from 'antd';

import { Task, ProjectStage, ProjectDetailData } from '../ProjectDetail';

const { Text } = Typography;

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


  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  // Define status order and labels (same as Kanban)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const statusOrder = ['unassigned', 'accepted', 'working', 'under-review', 'completed'];
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const statusLabels: Record<string, string> = {
    'unassigned': 'Unassigned',
    'accepted': 'Assigned',
    'working': 'Working',
    'under-review': 'Under Review',
    'completed': 'Completed'
  };
  
  const statusColors: Record<string, string> = {
    'unassigned': '#C2C2C2',
    'accepted': '#DAF1D5',
    'working': '#D0E4FF',
    'under-review': '#FAF1CE',
    'completed': '#1890ff'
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

  // Get unique assignees for filter
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const assignees = Array.from(new Set(tasks.map(task => task.assignee).filter(Boolean)));

  // Group tasks by stage
  const tasksByStage = useMemo(() => {
    const grouped = {} as Record<ProjectStage, Task[]>;
    
    tasks.forEach(task => {
      if (!grouped[task.stage]) {
        grouped[task.stage] = [];
      }
      grouped[task.stage].push(task);
    });
    
    return grouped;
  }, [tasks]);

  // Calculate stage progress
  const getStageProgress = useCallback((stage: ProjectStage) => {
    const stageTasks = tasksByStage[stage] || [];
    if (stageTasks.length === 0) return 0;
    
    const completedTasks = stageTasks.filter(task => task.completed).length;
    return Math.round((completedTasks / stageTasks.length) * 100);
  }, [tasksByStage]);

  // Generate timeline weeks (8 weeks = 2 months)
  const timelineWeeks = useMemo(() => {
    const weeks = [];
    const currentDate = new Date();
    const firstMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const secondMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    
    for (let i = 1; i <= 8; i++) {
      const month = i <= 4 ? firstMonth : secondMonth;
      const monthName = month.toLocaleDateString('en-US', { month: 'long' });
      weeks.push({
        week: `Week ${i}`,
        month: monthName
      });
    }
    return weeks;
  }, []);

  // Calculate task bar position and width based on weeks
  const getTaskBarStyle = (task: Task) => {
    // Use task ID to determine week position (for demo purposes)
    const taskId = parseInt(task.id.split('-')[1]);
    const startWeek = (taskId % 8) + 1; // Distribute tasks across 8 weeks
    const duration = Math.max(1, Math.min(3, (taskId % 3) + 1)); // 1-3 weeks duration
    
    const left = ((startWeek - 1) / 8) * 100;
    const width = (duration / 8) * 100;
    
    // For rebaselined tasks, add some offset
    const isRebaselined = task.rebaselinedStartDate && task.rebaselinedEndDate;
    let rebaselinedLeft = 0, rebaselinedWidth = 0;
    
    if (isRebaselined) {
      const rebaselinedStartWeek = Math.max(1, startWeek + 1);
      const rebaselinedDuration = Math.max(1, duration + 1);
      
      rebaselinedLeft = ((rebaselinedStartWeek - 1) / 8) * 100;
      rebaselinedWidth = (rebaselinedDuration / 8) * 100;
    }
    
    return {
      left: `${Math.max(0, left)}%`,
      width: `${Math.min(width, 100 - left)}%`,
      isRebaselined,
      rebaselinedLeft: `${Math.max(0, rebaselinedLeft)}%`,
      rebaselinedWidth: `${Math.min(rebaselinedWidth, 100 - rebaselinedLeft)}%`
    };
  };



  // Function to get different colors for rebaselined tasks
  const getRebaselinedColor = (taskId: string) => {
    const colors = [
      '#722ed1', // Purple
      '#9254de', // Light Purple
      '#b37feb', // Lighter Purple
      '#d3adf7', // Very Light Purple
      '#531dab', // Dark Purple
      '#7c3aed', // Medium Purple
      '#a855f7', // Bright Purple
      '#c084fc', // Pale Purple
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
            <div style={{ width: 16, height: 8, backgroundColor: '#096dd9', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Stage Progress</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#C2C2C2', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Unassigned</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#DAF1D5', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Assigned</Text>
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
            <div style={{ width: 16, height: 8, backgroundColor: '#1890ff', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Completed</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#bfbfbf', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Baseline</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#9254de', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Rebaselined</Text>
          </div>
        </div>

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
            {/* Timeline weeks */}
            <div style={{ flex: 1, display: 'flex' }}>
              {timelineWeeks.map((weekData, index) => (
                <div key={index} style={{ 
                  flex: 1,
                  padding: '12px 8px',
                  textAlign: 'center',
                  borderRight: index < timelineWeeks.length - 1 ? '1px solid #f0f0f0' : 'none',
                  backgroundColor: 'white',
                  position: 'relative'
                }}>
                  <div style={{ position: 'relative', zIndex: 1 }}>
                    <Text style={{ fontSize: '13px', fontWeight: 'bold', color: '#262626', display: 'block', marginBottom: '4px' }}>
                      {weekData.week}
                    </Text>
                    <Text style={{ fontSize: '11px', color: '#666', display: 'block' }}>
                      {weekData.month}
                    </Text>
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
                {timelineWeeks.map((weekData, index) => (
                  <div key={index} style={{ 
                    flex: 1,
                    borderRight: index < timelineWeeks.length - 1 ? '1px solid #f0f0f0' : 'none',
                    backgroundColor: 'white'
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
                        top: 6
                      }} />
                      
                      {/* Bottom bar - Baseline/planned bar */}
                      <div style={{
                        position: 'absolute',
                        left: barStyle.left,
                        width: barStyle.width,
                        height: 12,
                        backgroundColor: '#bfbfbf',
                        borderRadius: 2,
                        cursor: 'pointer',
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

              {/* Today indicator line */}
              {(() => {
                // Show today indicator (for demo, showing week 3)
                const currentWeek = 3;
                const weekPosition = ((currentWeek - 1) / 8) * 100;
                
                return (
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: `${Math.max(0, weekPosition)}%`,
                    width: '0px',
                    height: '100%',
                    zIndex: 10,
                    borderLeft: '1px dashed #000000',
                    opacity: 0.6
                  }}>
                    {/* Today label */}
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      left: '4px',
                      color: '#000000',
                      padding: '2px 6px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      whiteSpace: 'nowrap',
                      zIndex: 11
                    }}>
                      Today
                    </div>
                  </div>
                );
              })()}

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