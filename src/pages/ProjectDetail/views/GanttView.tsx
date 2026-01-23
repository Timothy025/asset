import React, { useMemo, useState } from 'react';
import { Typography, Radio } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilter } from '@fortawesome/free-solid-svg-icons';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { Task, ProjectStage, ProjectDetailData } from '../ProjectDetail';
// Import Gantt from iris-gantt v1.0.6
import { Gantt } from 'iris-gantt';
import 'iris-gantt/gantt.css';
import './GanttView.css';

dayjs.extend(isoWeek);

const { Text } = Typography;

// Import types from the actual package
type Baseline = {
  id?: string;
  start: Date;
  end: Date;
  color?: string;
};

type IrisGanttTask = {
  id: string;
  text: string;
  start: Date;
  end: Date;
  duration: number;
  progress: number;
  type?: 'task' | 'milestone' | 'project';
  parent?: string;
  color?: string;
  owner?: string;
  priority?: 'low' | 'medium' | 'high';
  details?: string;
  segments?: Array<{ start: Date; end: Date; duration: number }>;
  dependencies?: string[];
  open?: boolean;
  baseline?: Baseline;
  baselines?: Baseline[];
};

type IrisGanttLink = {
  id: string;
  source: string;
  target: string;
  type: 'e2s' | 's2s' | 'e2e' | 's2e';
  lag?: number;
  lagUnit?: 'day' | 'hour' | 'week' | 'month';
};

type Marker = {
  id: string;
  date: Date;
  text: string;
  css?: string;
};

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
  // Calendar view type state (default: weeks)
  const [calendarView, setCalendarView] = useState<'days' | 'weeks' | 'months'>('weeks');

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

  // Function to determine task status
  const getTaskStatus = (task: Task): string => {
    if (task.completed) return 'completed';

    const delayedTaskIds = [
      'task-001', 'task-003', 'task-005', 'task-007', 'task-008', 
      'task-012', 'task-013', 'task-015', 'task-016', 'task-019', 
      'task-020', 'task-021', 'task-022', 'task-025', 'task-027',
      'task-030', 'task-032', 'task-035', 'task-038', 'task-040'
    ];
    if (delayedTaskIds.includes(task.id)) {
      return 'delayed';
    }

    const taskId = parseInt(task.id.split('-')[1]);
    if (taskId % 5 === 0) return 'unassigned';
    if (taskId % 5 === 1) return 'accepted';
    if (taskId % 5 === 2) return 'working';
    if (taskId % 5 === 3) return 'under-review';
    return 'completed';
  };

  // Transform tasks to iris-gantt format
  const irisGanttTasks = useMemo(() => {
    // Get the 8-week visible range for filtering
    const visibleStart = visibleDateRange.start;
    const visibleEnd = visibleDateRange.end;
    
    // Function to check if a task is linked to a milestone
    const isMilestoneChecklist = (task: Task): boolean => {
      if (!project.milestoneHistory || project.milestoneHistory.length === 0) return false;
      
      return project.milestoneHistory.some(milestone => 
        milestone.linkedSubStageIds && milestone.linkedSubStageIds.includes(task.id)
      );
    };
    
    const ganttTasks: IrisGanttTask[] = [];
    const projectStart = project.startDate ? dayjs(project.startDate).toDate() : new Date();
    const projectEnd = project.endDate ? dayjs(project.endDate).toDate() : new Date();

    // Create stage tasks (as top-level items, no project root)
    // Process all stages, even if they have no tasks
    Object.keys(stageLabels).forEach((stage) => {
      const stageTasks = tasksByStage[stage as ProjectStage] || [];
      
      // Calculate stage date range from tasks - ensure we always have valid dates
      // Default task duration: 6 weeks (42 days)
      const defaultTaskDurationDays = 42;
      
      const stageDates = stageTasks
        .map(task => {
          let start: Date;
          let end: Date;
          
          if (task.startDate) {
            start = dayjs(task.startDate).toDate();
          } else if (task.dueDate) {
            // Default to 6 weeks before due date if no start date
            start = dayjs(task.dueDate).subtract(defaultTaskDurationDays, 'days').toDate();
          } else {
            // Fallback to project start
            start = projectStart;
          }
          
          if (task.dueDate) {
            end = dayjs(task.dueDate).toDate();
          } else if (task.startDate) {
            // Default to 6 weeks after start date if no due date
            end = dayjs(task.startDate).add(defaultTaskDurationDays, 'days').toDate();
          } else {
            // Fallback to project end
            end = projectEnd;
          }
          
          return { start, end };
        })
        .filter(d => d.start && d.end && !isNaN(d.start.getTime()) && !isNaN(d.end.getTime()));

      // If no valid dates, use project dates as fallback
      let stageStart: Date;
      let stageEnd: Date;
      
      if (stageDates.length > 0) {
        stageStart = new Date(Math.min(...stageDates.map(d => d.start.getTime())));
        stageEnd = new Date(Math.max(...stageDates.map(d => d.end.getTime())));
      } else {
        // Fallback to project dates - ensure valid dates
        stageStart = projectStart;
        stageEnd = projectEnd;
        // If project dates are invalid, use current date range
        if (isNaN(stageStart.getTime()) || isNaN(stageEnd.getTime())) {
          const now = new Date();
          stageStart = new Date(now.getFullYear(), now.getMonth(), 1);
          stageEnd = new Date(now.getFullYear(), now.getMonth() + 3, 0);
        }
      }
      
      // Ensure end is after start - default to 2 months (60 days) for stages
      if (stageEnd.getTime() <= stageStart.getTime()) {
        stageEnd = new Date(stageStart.getTime() + 60 * 24 * 60 * 60 * 1000); // Add 2 months (60 days)
      }
      
      const stageDuration = Math.max(1, Math.ceil((stageEnd.getTime() - stageStart.getTime()) / (1000 * 60 * 60 * 24)));

      const completedTasks = stageTasks.filter(t => t.completed).length;
      const stageProgress = stageTasks.length > 0 ? Math.round((completedTasks / stageTasks.length) * 100) : 0;

      const stageId = `stage-${stage}`;
      ganttTasks.push({
        id: stageId,
        text: stageLabels[stage as ProjectStage],
        start: stageStart,
        end: stageEnd,
        duration: stageDuration,
        progress: stageProgress,
        type: 'project',
        color: getStageColor(stage as ProjectStage),
        open: true // Ensure stages are expanded to show their tasks
      });

      // Create individual task items - ensure all tasks have valid dates and bars
      stageTasks.forEach(task => {
        // Calculate task start date
        let taskStart: Date;
        if (task.startDate) {
          taskStart = dayjs(task.startDate).toDate();
        } else if (task.dueDate) {
          // Default to 6 weeks before due date
          taskStart = dayjs(task.dueDate).subtract(defaultTaskDurationDays, 'days').toDate();
        } else {
          // Fallback to stage start
          taskStart = stageStart;
        }
        
        // Calculate task end date
        let taskEnd: Date;
        if (task.dueDate) {
          taskEnd = dayjs(task.dueDate).toDate();
        } else if (task.startDate) {
          // Default to 6 weeks after start date
          taskEnd = dayjs(task.startDate).add(defaultTaskDurationDays, 'days').toDate();
        } else {
          // Fallback to stage end
          taskEnd = stageEnd;
        }
        
        // Ensure end is after start - default to 6 weeks for tasks
        if (taskEnd.getTime() <= taskStart.getTime()) {
          taskEnd = new Date(taskStart.getTime() + defaultTaskDurationDays * 24 * 60 * 60 * 1000); // Add 6 weeks
        }
        
        const taskDuration = Math.max(1, Math.ceil((taskEnd.getTime() - taskStart.getTime()) / (1000 * 60 * 60 * 24)));

        const taskStatus = getTaskStatus(task);
        const isMilestone = isMilestoneChecklist(task);

        // Determine task color based on status
        let taskColor = '#52c41a'; // Default green
        if (taskStatus === 'completed') {
          taskColor = '#1890ff'; // Blue
        } else if (taskStatus === 'delayed') {
          taskColor = '#ff4d4f'; // Red
        } else if (taskStatus === 'unassigned' || taskStatus === 'accepted') {
          taskColor = '#8c8c8c'; // Grey
        }

        // Handle on-hold periods - create segments
        const segments: Array<{ start: Date; end: Date; duration: number }> = [];
        if (project.holdHistory && project.holdHistory.length > 0) {
          project.holdHistory
            .filter(hold => hold.type === 'on-hold')
            .forEach(hold => {
              const holdStart = dayjs(hold.startDate).toDate();
              const holdEnd = hold.endDate ? dayjs(hold.endDate).toDate() : new Date();
              
              // Check if hold period overlaps with task
              if (holdStart < taskEnd && holdEnd > taskStart) {
                segments.push({
                  start: holdStart > taskStart ? holdStart : taskStart,
                  end: holdEnd < taskEnd ? holdEnd : taskEnd,
                  duration: Math.max(1, Math.ceil((Math.min(holdEnd.getTime(), taskEnd.getTime()) - Math.max(holdStart.getTime(), taskStart.getTime())) / (1000 * 60 * 60 * 24)))
                });
              }
            });
        }

        // Handle baseline bars - use rebaselined dates if available, otherwise use baseline dates
        const baselines: Baseline[] = [];
        if (task.rebaselinedStartDate && task.rebaselinedEndDate) {
          const baselineStart = dayjs(task.rebaselinedStartDate).toDate();
          const baselineEnd = dayjs(task.rebaselinedEndDate).toDate();
          baselines.push({
            id: `baseline-${task.id}`,
            start: baselineStart,
            end: baselineEnd,
            color: '#8c8c8c' // Grey color for baseline bars
          });
        } else if (task.baselineStartDate && task.baselineEndDate) {
          const baselineStart = dayjs(task.baselineStartDate).toDate();
          const baselineEnd = dayjs(task.baselineEndDate).toDate();
          baselines.push({
            id: `baseline-${task.id}`,
            start: baselineStart,
            end: baselineEnd,
            color: '#8c8c8c' // Grey color for baseline bars
          });
        }

        ganttTasks.push({
          id: task.id,
          text: task.title,
          start: taskStart,
          end: taskEnd,
          duration: taskDuration,
          progress: task.completed ? 100 : 0,
          type: isMilestone ? 'milestone' : 'task',
          parent: stageId,
          color: taskColor,
          owner: task.assignee,
          priority: task.priority === 'urgent' ? 'high' : task.priority === 'high' ? 'high' : task.priority === 'medium' ? 'medium' : 'low',
          segments: segments.length > 0 ? segments : undefined,
          baselines: baselines.length > 0 ? baselines : undefined
        });
      });
    });

    // Filter tasks to only show those within the 8-week visible range
    // But keep all stages visible (they're parent tasks)
    const filteredTasks = ganttTasks.filter(task => {
      // Always include parent/stage tasks
      if (task.type === 'project') {
        return true;
      }
      // For regular tasks, include if they overlap with the visible range
      return task.start <= visibleEnd && task.end >= visibleStart;
    });

    return filteredTasks;
  }, [tasksByStage, project, stageLabels, getStageColor, visibleDateRange]);

  // Transform dependencies to links
  const links = useMemo(() => {
    const ganttLinks: IrisGanttLink[] = [];

    tasks.forEach(task => {
      if (!task.dependencies || task.dependencies.length === 0) return;

      task.dependencies.forEach(dep => {
        // Map dependency types to iris-gantt link types
        const linkTypeMap: Record<string, 'e2s' | 's2s' | 'e2e' | 's2e'> = {
          'FS': 'e2s', // Finish-to-Start
          'SS': 's2s', // Start-to-Start
          'FF': 'e2e', // Finish-to-Finish
          'SF': 's2e'  // Start-to-Finish
        };

        const linkType = linkTypeMap[dep.type] || 'e2s';
        const lag = dep.lagTime || dep.leadTime || 0;
        const lagUnit = dep.leadLagUnit ? (dep.leadLagUnit === 'days' ? 'day' : 
                                          dep.leadLagUnit === 'hours' ? 'hour' :
                                          dep.leadLagUnit === 'weeks' ? 'week' : 'month') as 'day' | 'hour' | 'week' | 'month' : 'day';

        ganttLinks.push({
          id: `link-${dep.taskId}-${task.id}`,
          source: dep.taskId,
          target: task.id,
          type: linkType,
          lag: lag,
          lagUnit: lagUnit
        });
      });
    });

    return ganttLinks;
  }, [tasks]);

  // Create markers for milestones and signature date
  const markers = useMemo(() => {
    const ganttMarkers: Marker[] = [];

    // Add signature date marker
    if (project.startDate) {
      ganttMarkers.push({
        id: 'marker-signature',
        date: dayjs(project.startDate).toDate(),
        text: 'Signature Date',
        css: 'border-left: 2px solid #E23151;'
      });
    }

    // Add milestone markers
    if (project.milestoneHistory && project.milestoneHistory.length > 0) {
      project.milestoneHistory.forEach(milestone => {
        const milestoneDate = milestone.calculatedDate || milestone.date;
        if (milestoneDate) {
          ganttMarkers.push({
            id: `marker-${milestone.id}`,
            date: dayjs(milestoneDate).toDate(),
            text: milestone.condition || milestone.name || 'Milestone',
            css: 'border-left: 2px solid #52c41a;'
          });
        }
      });
    }

    return ganttMarkers;
  }, [project]);


    // Create stage tasks (as top-level items, no project root)
    // Process all stages, even if they have no tasks
    Object.keys(stageLabels).forEach((stage) => {
      const stageTasks = tasksByStage[stage as ProjectStage] || [];
      
      // Calculate stage date range from tasks - ensure we always have valid dates
      // Default task duration: 6 weeks (42 days)
      const defaultTaskDurationDays = 42;
      
      const stageDates = stageTasks
        .map(task => {
          let start: Date;
          let end: Date;
          
          if (task.startDate) {
            start = dayjs(task.startDate).toDate();
          } else if (task.dueDate) {
            // Default to 6 weeks before due date if no start date
            start = dayjs(task.dueDate).subtract(defaultTaskDurationDays, 'days').toDate();
          } else {
            // Fallback to project start
            start = projectStart;
          }
          
          if (task.dueDate) {
            end = dayjs(task.dueDate).toDate();
          } else if (task.startDate) {
            // Default to 6 weeks after start date if no due date
            end = dayjs(task.startDate).add(defaultTaskDurationDays, 'days').toDate();
          } else {
            // Fallback to project end
            end = projectEnd;
          }
          
          return { start, end };
        })
        .filter(d => d.start && d.end && !isNaN(d.start.getTime()) && !isNaN(d.end.getTime()));

      // If no valid dates, use project dates as fallback
      let stageStart: Date;
      let stageEnd: Date;
      
      if (stageDates.length > 0) {
        stageStart = new Date(Math.min(...stageDates.map(d => d.start.getTime())));
        stageEnd = new Date(Math.max(...stageDates.map(d => d.end.getTime())));
      } else {
        // Fallback to project dates - ensure valid dates
        stageStart = projectStart;
        stageEnd = projectEnd;
        // If project dates are invalid, use current date range
        if (isNaN(stageStart.getTime()) || isNaN(stageEnd.getTime())) {
          const now = new Date();
          stageStart = new Date(now.getFullYear(), now.getMonth(), 1);
          stageEnd = new Date(now.getFullYear(), now.getMonth() + 3, 0);
        }
      }
      
      // Ensure end is after start - default to 2 months (60 days) for stages
      if (stageEnd.getTime() <= stageStart.getTime()) {
        stageEnd = new Date(stageStart.getTime() + 60 * 24 * 60 * 60 * 1000); // Add 2 months (60 days)
      }
      
      const stageDuration = Math.max(1, Math.ceil((stageEnd.getTime() - stageStart.getTime()) / (1000 * 60 * 60 * 24)));

      const completedTasks = stageTasks.filter(t => t.completed).length;
      const stageProgress = stageTasks.length > 0 ? Math.round((completedTasks / stageTasks.length) * 100) : 0;

      const stageId = `stage-${stage}`;
      ganttTasks.push({
        id: stageId,
        text: stageLabels[stage as ProjectStage],
        start: stageStart,
        end: stageEnd,
        duration: stageDuration,
        progress: stageProgress,
        type: 'project',
        color: getStageColor(stage as ProjectStage),
        open: true // Ensure stages are expanded to show their tasks
      });

      // Create individual task items - ensure all tasks have valid dates and bars
      stageTasks.forEach(task => {
        // Calculate task start date
        let taskStart: Date;
        if (task.startDate) {
          taskStart = dayjs(task.startDate).toDate();
        } else if (task.dueDate) {
          // Default to 6 weeks before due date
          taskStart = dayjs(task.dueDate).subtract(defaultTaskDurationDays, 'days').toDate();
        } else {
          // Fallback to stage start
          taskStart = stageStart;
        }
        
        // Calculate task end date
        let taskEnd: Date;
        if (task.dueDate) {
          taskEnd = dayjs(task.dueDate).toDate();
        } else if (task.startDate) {
          // Default to 6 weeks after start date
          taskEnd = dayjs(task.startDate).add(defaultTaskDurationDays, 'days').toDate();
        } else {
          // Fallback to stage end
          taskEnd = stageEnd;
        }
        
        // Ensure end is after start - default to 6 weeks for tasks
        if (taskEnd.getTime() <= taskStart.getTime()) {
          taskEnd = new Date(taskStart.getTime() + defaultTaskDurationDays * 24 * 60 * 60 * 1000); // Add 6 weeks
        }
        
        const taskDuration = Math.max(1, Math.ceil((taskEnd.getTime() - taskStart.getTime()) / (1000 * 60 * 60 * 24)));

        const taskStatus = getTaskStatus(task);
        const isMilestone = isMilestoneChecklist(task);

        // Determine task color based on status
        let taskColor = '#52c41a'; // Default green
        if (taskStatus === 'completed') {
          taskColor = '#1890ff'; // Blue
        } else if (taskStatus === 'delayed') {
          taskColor = '#ff4d4f'; // Red
        } else if (taskStatus === 'unassigned' || taskStatus === 'accepted') {
          taskColor = '#8c8c8c'; // Grey
        }

        // Handle on-hold periods - create segments
        const segments: Array<{ start: Date; end: Date; duration: number }> = [];
        if (project.holdHistory && project.holdHistory.length > 0) {
          project.holdHistory
            .filter(hold => hold.type === 'on-hold')
            .forEach(hold => {
              const holdStart = dayjs(hold.startDate).toDate();
              const holdEnd = hold.endDate ? dayjs(hold.endDate).toDate() : new Date();
              
              // Check if hold period overlaps with task
              if (holdStart < taskEnd && holdEnd > taskStart) {
                segments.push({
                  start: holdStart > taskStart ? holdStart : taskStart,
                  end: holdEnd < taskEnd ? holdEnd : taskEnd,
                  duration: Math.max(1, Math.ceil((Math.min(holdEnd.getTime(), taskEnd.getTime()) - Math.max(holdStart.getTime(), taskStart.getTime())) / (1000 * 60 * 60 * 24)))
                });
              }
            });
        }

        // Handle baseline bars - use rebaselined dates if available, otherwise use baseline dates
        const baselines: Baseline[] = [];
        if (task.rebaselinedStartDate && task.rebaselinedEndDate) {
          const baselineStart = dayjs(task.rebaselinedStartDate).toDate();
          const baselineEnd = dayjs(task.rebaselinedEndDate).toDate();
          baselines.push({
            id: `baseline-${task.id}`,
            start: baselineStart,
            end: baselineEnd,
            color: '#8c8c8c' // Grey color for baseline bars
          });
        } else if (task.baselineStartDate && task.baselineEndDate) {
          const baselineStart = dayjs(task.baselineStartDate).toDate();
          const baselineEnd = dayjs(task.baselineEndDate).toDate();
          baselines.push({
            id: `baseline-${task.id}`,
            start: baselineStart,
            end: baselineEnd,
            color: '#8c8c8c' // Grey color for baseline bars
          });
        }

        ganttTasks.push({
          id: task.id,
          text: task.title,
          start: taskStart,
          end: taskEnd,
          duration: taskDuration,
          progress: task.completed ? 100 : 0,
          type: isMilestone ? 'milestone' : 'task',
          parent: stageId,
          color: taskColor,
          owner: task.assignee,
          priority: task.priority === 'urgent' ? 'high' : task.priority === 'high' ? 'high' : task.priority === 'medium' ? 'medium' : 'low',
          segments: segments.length > 0 ? segments : undefined,
          baselines: baselines.length > 0 ? baselines : undefined
        });
      });
    });

    // Filter tasks to only show those within the 8-week visible range
    // But keep all stages visible (they're parent tasks)
    const filteredTasks = ganttTasks.filter(task => {
      // Always include parent/stage tasks
      if (task.type === 'project') {
        return true;
      }
      // For regular tasks, include if they overlap with the visible range
      return task.start <= visibleEnd && task.end >= visibleStart;
    });

    return filteredTasks;
  }, [tasksByStage, project, stageLabels, getStageColor, visibleDateRange]);

  // Configure Gantt scales based on calendar view
  const ganttConfig = useMemo(() => {
    const scales: Array<{ unit: string; step: number; format?: string }> = [];

    if (calendarView === 'days') {
      scales.push(
        { unit: 'day', step: 1, format: 'DD MMM' }
      );
    } else if (calendarView === 'weeks') {
      // Week view: show exactly 8 weeks with consistent spacing
      scales.push(
        { unit: 'month', step: 1, format: 'MMM YYYY' },
        { unit: 'week', step: 1, format: 'DD MMM' }
      );
    } else if (calendarView === 'months') {
      scales.push(
        { unit: 'month', step: 1, format: 'MMM YYYY' },
        { unit: 'week', step: 1, format: 'DD MMM' }
      );
    }
    
    // Ensure scales array is never empty and has valid entries
    if (scales.length === 0) {
      scales.push(
        { unit: 'week', step: 1, format: 'DD MMM' }
      );
    }

    // Ensure scales array is valid and not empty
    const validScales = scales.length > 0 ? scales : [
      { unit: 'week', step: 1, format: 'DD MMM' }
    ];
    
    return {
      scales: validScales,
      taskHeight: 30,
      rowHeight: 40,
      baselines: true, // Enable baseline bars
      markers: markers,
      // Note: iris-gantt may not support startDate/endDate directly
      // We'll filter tasks instead to show only those within 8 weeks
    };
  }, [calendarView, markers, visibleDateRange]);

  // UI Configuration to hide default header/toolbar
  const uiConfig = {
    showHeader: false,
    showAddTaskButton: false,
    showBaselineButton: false,
    showZoomButtons: false,
    showExportButtons: false,
    showFilterSearch: false
  };

  return (
    <div style={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      width: '100%',
      margin: 0,
      padding: 0
    }}>
      {/* Header with Calendar View Switcher */}
      <div style={{
        marginBottom: '16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '16px',
        flexWrap: 'wrap'
      }}>
        {/* Calendar View Switcher */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8
        }}>
          <Text style={{ fontSize: '12px', color: '#666' }}>View:</Text>
          <Radio.Group
            value={calendarView}
            onChange={(e) => setCalendarView(e.target.value)}
            size="small"
            buttonStyle="solid"
          >
            <Radio.Button value="days">Days</Radio.Button>
            <Radio.Button value="weeks">Weeks</Radio.Button>
            <Radio.Button value="months">Months</Radio.Button>
          </Radio.Group>
        </div>

        {/* Legend */}
      <div style={{ 
            display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap'
        }}>
          <FontAwesomeIcon 
            icon={faFilter} 
            style={{ 
              fontSize: '14px', 
              color: '#666' 
            }} 
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#8c8c8c', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Yet to Start</Text>
            </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#52c41a', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>In Progress</Text>
                  </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#1890ff', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Completed</Text>
                    </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, backgroundColor: '#ff4d4f', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px' }}>Delayed</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 2, height: 16, backgroundColor: '#E23151', borderRadius: 1 }} />
            <Text style={{ fontSize: '12px' }}>Signature Date</Text>
                            </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, borderRadius: 2, background: 'repeating-linear-gradient(45deg, #8c8c8c, #8c8c8c 2px, #e8e8e8 2px, #e8e8e8 4px)' }} />
            <Text style={{ fontSize: '12px' }}>On-Hold</Text>
                            </div>
                    </div>
      </div>

      {/* Gantt Chart Container */}
      <div style={{ 
        flex: 1, 
        overflow: 'auto', 
        border: '1px solid #f0f0f0', 
        borderRadius: 4,
        width: '100%',
        margin: 0,
        padding: 0
      }}>
        <Gantt
          tasks={irisGanttTasks}
          links={links}
          config={ganttConfig}
          uiConfig={uiConfig}
        />
      </div>
    </div>
  );
};

export default GanttView; 
