import React, { useMemo, useState, useEffect, useRef } from 'react';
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

    // Create project-level task (parent for all stages)
    ganttTasks.push({
      id: 'project-root',
      text: project.name,
      start: projectStart,
      end: projectEnd,
      duration: Math.max(1, Math.ceil((projectEnd.getTime() - projectStart.getTime()) / (1000 * 60 * 60 * 24))),
      progress: project.progress || 0,
      type: 'project',
      color: '#1890ff'
    });

    // Create stage tasks (as children of project)
    Object.entries(tasksByStage).forEach(([stage, stageTasks]) => {
      if (stageTasks.length === 0) return;

      // Calculate stage date range from tasks
      const stageDates = stageTasks
        .map(task => ({
          start: task.startDate ? dayjs(task.startDate).toDate() : (task.dueDate ? dayjs(task.dueDate).subtract(7, 'days').toDate() : projectStart),
          end: task.dueDate ? dayjs(task.dueDate).toDate() : projectEnd
        }))
        .filter(d => d.start && d.end);

      if (stageDates.length === 0) return;

      const stageStart = new Date(Math.min(...stageDates.map(d => d.start.getTime())));
      const stageEnd = new Date(Math.max(...stageDates.map(d => d.end.getTime())));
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
        parent: 'project-root',
        color: getStageColor(stage as ProjectStage)
      });

      // Create individual task items
      stageTasks.forEach(task => {
        const taskStart = task.startDate 
          ? dayjs(task.startDate).toDate() 
          : (task.dueDate ? dayjs(task.dueDate).subtract(7, 'days').toDate() : stageStart);
        const taskEnd = task.dueDate ? dayjs(task.dueDate).toDate() : stageEnd;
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
          segments: segments.length > 0 ? segments : undefined
        });
      });
    });

    return ganttTasks;
  }, [tasksByStage, project, stageLabels, getStageColor]);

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

  // Create markers for milestones, signature date, and today
  const markers = useMemo(() => {
    const ganttMarkers: Marker[] = [];

    // Add signature date marker (start line) with visual indicator
    if (project.startDate) {
      ganttMarkers.push({
        id: 'marker-signature',
        date: dayjs(project.startDate).toDate(),
        text: 'Signature Date',
        css: 'marker-signature-line'
      });
    }

    // Add today line marker with visual indicator
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    ganttMarkers.push({
      id: 'marker-today',
      date: today,
      text: 'Today',
      css: 'marker-today-line'
    });

    // Add milestone markers
    if (project.milestoneHistory && project.milestoneHistory.length > 0) {
      project.milestoneHistory.forEach(milestone => {
        const milestoneDate = milestone.calculatedDate || milestone.date;
        if (milestoneDate) {
          ganttMarkers.push({
            id: `marker-${milestone.id}`,
            date: dayjs(milestoneDate).toDate(),
            text: milestone.condition || milestone.name || 'Milestone',
            css: 'marker-milestone-line'
          });
        }
      });
    }

    return ganttMarkers;
  }, [project]);

  // Configure Gantt scales based on calendar view
  const ganttConfig = useMemo(() => {
    const scales: Array<{ unit: string; step: number; format?: string }> = [];

    if (calendarView === 'days') {
      scales.push(
        { unit: 'day', step: 1, format: 'DD MMM' }
      );
    } else if (calendarView === 'weeks') {
      scales.push(
        { unit: 'week', step: 1, format: 'DD MMM' },
        { unit: 'day', step: 1, format: 'DD' }
      );
    } else if (calendarView === 'months') {
      scales.push(
        { unit: 'month', step: 1, format: 'MMM YYYY' },
        { unit: 'week', step: 1, format: 'DD MMM' }
      );
    }

    return {
      scales,
      taskHeight: 30,
      rowHeight: 40,
      baselines: false,
      markers: markers
    };
  }, [calendarView, markers]);

  // UI Configuration to hide default header/toolbar
  const uiConfig = {
    showHeader: false,
    showAddTaskButton: false,
    showBaselineButton: false,
    showZoomButtons: false,
    showExportButtons: false,
    showFilterSearch: false
  };

  // Ref for Gantt container to add custom marker indicators
  const ganttContainerRef = useRef<HTMLDivElement>(null);

  // Add visual indicators to markers after render
  useEffect(() => {
    if (!ganttContainerRef.current) return;

    const addMarkerIndicators = () => {
      // Find all marker elements - try multiple selectors
      const selectors = [
        '[class*="marker-"]',
        '[style*="border-left"]',
        '[data-marker-id]',
        '.gantt_marker_line',
        '[class*="gantt"][class*="marker"]'
      ];
      
      let markerElements: NodeListOf<Element> | null = null;
      for (const selector of selectors) {
        markerElements = ganttContainerRef.current?.querySelectorAll(selector) || null;
        if (markerElements && markerElements.length > 0) break;
      }
      
      if (!markerElements) return;
      
      markerElements.forEach((markerEl) => {
        const element = markerEl as HTMLElement;
        
        // Skip if indicators already added
        if (element.querySelector('.marker-indicator-top')) return;

        // Determine marker type and color based on various attributes
        let color = '#1890ff'; // Default blue
        const className = element.className || '';
        const markerId = element.getAttribute('data-marker-id') || '';
        const style = element.getAttribute('style') || '';
        
        if (className.includes('marker-signature') || markerId === 'marker-signature' || style.includes('#E23151')) {
          color = '#E23151'; // Red for signature
        } else if (className.includes('marker-today') || markerId === 'marker-today' || style.includes('#1890ff')) {
          color = '#1890ff'; // Blue for today
        } else if (className.includes('marker-milestone') || (markerId.startsWith('marker-') && markerId !== 'marker-signature' && markerId !== 'marker-today') || style.includes('#52c41a')) {
          color = '#52c41a'; // Green for milestones
        }

        // Create top indicator (triangle pointing down)
        const topIndicator = document.createElement('div');
        topIndicator.className = 'marker-indicator-top';
        topIndicator.style.cssText = `
          position: absolute;
          top: -8px;
          left: -6px;
          width: 0;
          height: 0;
          border-left: 6px solid transparent;
          border-right: 6px solid transparent;
          border-bottom: 8px solid ${color};
          z-index: 11;
          pointer-events: none;
        `;

        // Create bottom indicator (triangle pointing up)
        const bottomIndicator = document.createElement('div');
        bottomIndicator.className = 'marker-indicator-bottom';
        bottomIndicator.style.cssText = `
          position: absolute;
          bottom: -8px;
          left: -6px;
          width: 0;
          height: 0;
          border-left: 6px solid transparent;
          border-right: 6px solid transparent;
          border-top: 8px solid ${color};
          z-index: 11;
          pointer-events: none;
        `;

        // Ensure parent has relative positioning
        const computedStyle = getComputedStyle(element);
        if (computedStyle.position === 'static') {
          element.style.position = 'relative';
        }

        element.appendChild(topIndicator);
        element.appendChild(bottomIndicator);
      });
    };

    // Add indicators after a short delay to ensure Gantt has rendered
    const timeoutId = setTimeout(addMarkerIndicators, 200);
    
    // Also try on DOM changes
    const observer = new MutationObserver(() => {
      setTimeout(addMarkerIndicators, 50);
    });
    
    if (ganttContainerRef.current) {
      observer.observe(ganttContainerRef.current, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'style']
      });
    }

    return () => {
      clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, [irisGanttTasks, markers, calendarView]);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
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
            <div style={{ width: 2, height: 16, backgroundColor: '#1890ff', borderRadius: 1 }} />
            <Text style={{ fontSize: '12px' }}>Today</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 8, borderRadius: 2, background: 'repeating-linear-gradient(45deg, #8c8c8c, #8c8c8c 2px, #e8e8e8 2px, #e8e8e8 4px)' }} />
            <Text style={{ fontSize: '12px' }}>On-Hold</Text>
          </div>
        </div>
      </div>

      {/* Gantt Chart Container */}
      <div 
        ref={ganttContainerRef}
        style={{ flex: 1, overflow: 'auto', border: '1px solid #f0f0f0', borderRadius: 4, position: 'relative' }}
      >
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
