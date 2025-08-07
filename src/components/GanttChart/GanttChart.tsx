import React, { useMemo } from 'react';
import { Typography, Tooltip } from 'antd';
import { Task, ProjectStage } from '../../pages/ProjectDetail/ProjectDetail';

const { Text } = Typography;

type TaskStatus = 'na' | 'on-track' | 'at-risk' | 'delayed' | 'completed' | 'waiting-for-approval';

interface GanttChartProps {
  tasks: Task[];
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
  projectStartDate: Date;
  projectEndDate: Date;
  onTaskClick?: (task: Task) => void;
}

interface HierarchicalItem {
  type: 'stage' | 'task';
  item: any;
  level: number;
}

const GanttChart: React.FC<GanttChartProps> = ({
  tasks,
  stageLabels,
  getStageColor,
  projectStartDate,
  projectEndDate,
  onTaskClick
}) => {
  const totalDays = Math.ceil((projectEndDate.getTime() - projectStartDate.getTime()) / (1000 * 60 * 60 * 24));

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

  const getDatePosition = (date: string) => {
    const taskDate = new Date(date);
    const daysFromStart = Math.ceil((taskDate.getTime() - projectStartDate.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, (daysFromStart / totalDays) * 100);
  };

  const getTaskDuration = (task: Task) => {
    const estimatedDays = task.estimatedHours ? Math.ceil(task.estimatedHours / 8) : 1;
    return Math.min((estimatedDays / totalDays) * 100, 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  // Group tasks by stage
  const tasksByStage = useMemo(() => {
    return tasks.reduce((acc, task) => {
      if (!acc[task.stage]) {
        acc[task.stage] = [];
      }
      acc[task.stage].push(task);
      return acc;
    }, {} as Record<ProjectStage, Task[]>);
  }, [tasks]);

  // Create hierarchical structure with stages and tasks
  const hierarchicalData = useMemo(() => {
    const data: HierarchicalItem[] = [];
    
    Object.entries(tasksByStage).forEach(([stage, stageTasks]) => {
      // Add stage
      data.push({
        type: 'stage',
        item: { stage, label: stageLabels[stage as ProjectStage] },
        level: 0
      });
      
      // Add tasks under this stage
      stageTasks.forEach(task => {
        data.push({
          type: 'task',
          item: task,
          level: 1
        });
      });
    });
    
    return data;
  }, [tasksByStage, stageLabels]);

  const renderStageRow = (stage: ProjectStage, stageTasks: Task[]) => {
    return (
      <div key={`stage-${stage}`} style={{ marginBottom: '16px' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center',
          padding: '12px 0',
          backgroundColor: '#f8f9fa',
          borderBottom: '2px solid #e9ecef'
        }}>
          <div style={{ 
            width: '200px', 
            flexShrink: 0,
            paddingLeft: '16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  backgroundColor: getStageColor(stage),
                  marginRight: '12px'
                }}
              />
              <Text strong style={{ 
                fontSize: '14px',
                color: getStageColor(stage)
              }}>
                {stageLabels[stage]}
              </Text>
            </div>
          </div>
          
          <div style={{ 
            display: 'flex', 
            flex: 1,
            position: 'relative',
            height: '24px',
            backgroundColor: '#ffffff',
            borderRadius: '4px',
            border: '1px solid #e9ecef'
          }}>
            {stageTasks.map((task, taskIndex) => {
              const position = getDatePosition(task.dueDate);
              const duration = getTaskDuration(task);
              const taskStatus = getTaskStatus(task);
              
              return (
                <Tooltip
                  key={task.id}
                  title={
                    <div>
                      <div><strong>{task.title}</strong></div>
                      <div>Due: {formatDate(task.dueDate)}</div>
                      <div>Assignee: {task.assignee || 'Unassigned'}</div>
                      <div>Status: {taskStatus.toUpperCase().replace('-', ' ')}</div>
                      {task.estimatedHours && <div>Est: {task.estimatedHours}h</div>}
                    </div>
                  }
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: `${Math.min(position, 100 - duration)}%`,
                      width: `${duration}%`,
                      height: '100%',
                      backgroundColor: getStatusColor(taskStatus),
                      borderRadius: '2px',
                      cursor: 'pointer',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      zIndex: taskIndex + 1
                    }}
                    onClick={() => onTaskClick?.(task)}
                  />
                </Tooltip>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderTaskRow = (task: Task) => {
    const taskStatus = getTaskStatus(task);
    
    return (
      <div key={`task-${task.id}`} style={{ 
        display: 'flex', 
        alignItems: 'center',
        padding: '8px 0',
        borderBottom: '1px solid #f0f0f0',
        backgroundColor: '#ffffff',
        cursor: onTaskClick ? 'pointer' : 'default'
      }}
      onClick={() => onTaskClick?.(task)}
      >
        <div style={{ 
          width: '200px', 
          flexShrink: 0,
          paddingLeft: '32px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '2px',
                backgroundColor: getStatusColor(taskStatus),
                marginRight: '8px'
              }}
            />
            <Text
              style={{
                textDecoration: task.completed ? 'line-through' : 'none',
                color: task.completed ? '#8c8c8c' : '#262626',
                fontSize: '12px'
              }}
            >
              {task.title}
            </Text>
          </div>
        </div>
        
        <div style={{ 
          display: 'flex', 
          flex: 1,
          position: 'relative',
          height: '20px',
          backgroundColor: '#fafafa',
          borderRadius: '4px',
          border: '1px solid #f0f0f0'
        }}>
          <div
            style={{
              position: 'absolute',
              left: `${Math.min(getDatePosition(task.dueDate), 100 - getTaskDuration(task))}%`,
              width: `${getTaskDuration(task)}%`,
              height: '100%',
              backgroundColor: getStatusColor(taskStatus),
              borderRadius: '2px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '10px',
              fontWeight: 'bold'
            }}
          >
            {task.estimatedHours ? `${task.estimatedHours}h` : '1d'}
          </div>
        </div>
        
        <div style={{ width: '120px', textAlign: 'right', marginLeft: '12px' }}>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {formatDate(task.dueDate)}
          </Text>
        </div>
      </div>
    );
  };

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {hierarchicalData.map((item, index) => {
          if (item.type === 'stage') {
            const stage = item.item.stage as ProjectStage;
            const stageTasks = tasksByStage[stage] || [];
            return renderStageRow(stage, stageTasks);
          } else {
            const task = item.item as Task;
            return renderTaskRow(task);
          }
        })}
      </div>
    </div>
  );
};

export default GanttChart; 