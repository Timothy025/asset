import React, { useMemo, useCallback, useRef, useState, useEffect } from 'react';
import { Typography, Tooltip, Radio, Space } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilter } from '@fortawesome/free-solid-svg-icons';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { Task, ProjectStage, ProjectDetailData } from '../ProjectDetail';

dayjs.extend(isoWeek);

const { Text } = Typography;

type TaskStatus = 'unassigned' | 'accepted' | 'working' | 'under-review' | 'completed' | 'delayed';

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
    'unassigned': '#8c8c8c', // Grey for Yet to start
    'accepted': '#8c8c8c', // Grey for Yet to start
    'working': '#52c41a', // Green for In progress
    'under-review': '#52c41a', // Green for In progress
    'completed': '#1890ff', // Blue for Completed
    'delayed': '#ff4d4f' // Red for Delayed
  };

  // Legend filter state - null means show all, otherwise filter by selected type
  type LegendFilterType = 'yet-to-start' | 'in-progress' | 'completed' | 'delayed' | 'milestone' | 'signature' | 'on-hold' | null;
  const [activeLegendFilter, setActiveLegendFilter] = useState<LegendFilterType>(null);

  // Toggle legend filter
  const toggleLegendFilter = (filter: LegendFilterType) => {
    setActiveLegendFilter(prev => prev === filter ? null : filter);
  };

  // Function to determine task status (same as Kanban)
  const getTaskStatus = (task: Task): TaskStatus => {
    if (task.completed) return 'completed';

    // Check if task is delayed (same logic as Kanban/Board views)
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

    // Distribute tasks across different statuses based on ID (same as Kanban)
    if (taskId % 5 === 0) return 'unassigned';
    if (taskId % 5 === 1) return 'accepted';
    if (taskId % 5 === 2) return 'working';
    if (taskId % 5 === 3) return 'under-review';
    return 'completed';
  };

  // Function to check if a task is linked to a milestone
  const isMilestoneChecklist = (task: Task): boolean => {
    if (!project.milestoneHistory || project.milestoneHistory.length === 0) return false;
    
    return project.milestoneHistory.some(milestone => 
      milestone.linkedSubStageIds && milestone.linkedSubStageIds.includes(task.id)
    );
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

  // Generate dynamic timeline based on calendar view type (days, weeks, months)
  const timelinePeriods = useMemo(() => {
    const currentDate = new Date();
    const firstMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const periods: Array<{ 
      label: string; 
      month: string; 
      startDate: Date; 
      endDate: Date;
      dateRange?: string;
    }> = [];

    if (calendarView === 'days') {
      // Show 30 days
      // Add 30 days
      for (let i = 0; i < 30; i++) {
        const dayDate = new Date(firstMonth);
        dayDate.setDate(dayDate.getDate() + i);
        periods.push({
          label: dayjs(dayDate).format('DD'),
          month: dayDate.toLocaleDateString('en-US', { month: 'short' }),
          startDate: dayDate,
          endDate: dayDate,
          dateRange: dayjs(dayDate).format('DD MMM YYYY')
        });
      }
    } else if (calendarView === 'weeks') {
      // Show 8 weeks with date ranges
    for (let i = 1; i <= 8; i++) {
      const weekStart = new Date(firstMonth);
      weekStart.setDate(weekStart.getDate() + (i - 1) * 7);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
        const monthName = weekStart.toLocaleDateString('en-US', { month: 'long' });
      
        periods.push({
          label: `Week ${i}`,
        month: monthName,
        startDate: weekStart,
          endDate: weekEnd,
          dateRange: `${dayjs(weekStart).format('DD MMM')} - ${dayjs(weekEnd).format('DD MMM')}`
        });
      }
    } else if (calendarView === 'months') {
      // Show 6 months
      for (let i = 0; i < 6; i++) {
        const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + i, 1);
        const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + i + 1, 0);
        const monthName = monthDate.toLocaleDateString('en-US', { month: 'long' });
        
        periods.push({
          label: monthName,
          month: monthName,
          startDate: monthDate,
          endDate: monthEnd,
          dateRange: `${dayjs(monthDate).format('DD MMM')} - ${dayjs(monthEnd).format('DD MMM')}`
        });
      }
    }

    return periods;
  }, [calendarView]);

  // Alias for backward compatibility
  const timelineWeeks = timelinePeriods;
  const timelineWeeksISO = timelinePeriods;

  // Timeline range for calculations (using first and last period dates)
  const timelineRangeStart: Date = useMemo(() => (
    timelinePeriods.length > 0 ? timelinePeriods[0].startDate : new Date()
  ), [timelinePeriods]);

  const timelineRangeEnd: Date = useMemo(() => (
    timelinePeriods.length > 0 ? timelinePeriods[timelinePeriods.length - 1].endDate : new Date()
  ), [timelinePeriods]);

  // Timeline container width and week width
  const timelineContainerRef = useRef<HTMLDivElement | null>(null);
  const [timelineContainerWidth, setTimelineContainerWidth] = useState<number>(0);

  useEffect(() => {
    const el = timelineContainerRef.current;
    if (!el) {
      setTimelineContainerWidth(Math.max(0, window.innerWidth - 300));
      return;
    }

    const updateWidth = () => {
      setTimelineContainerWidth(el.clientWidth);
    };

    updateWidth();

    const ResizeObs = (window as any).ResizeObserver;
    const resizeObserver = ResizeObs ? new ResizeObs((entries: any) => {
      for (const entry of entries) {
        if (entry.contentRect) {
          setTimelineContainerWidth(Math.floor(entry.contentRect.width));
        }
      }
    }) : null;
    if (resizeObserver && resizeObserver.observe) resizeObserver.observe(el);

    window.addEventListener('resize', updateWidth);

    return () => {
      window.removeEventListener('resize', updateWidth);
      if (resizeObserver && resizeObserver.disconnect) resizeObserver.disconnect();
    };
  }, [timelinePeriods.length]);

  const periodWidthPx = 60; // Fixed period width
  const totalPeriods = Math.max(1, timelinePeriods.length);
  const totalWidth = periodWidthPx * totalPeriods;
  const timelineWidthCss = timelineContainerWidth > totalWidth ? '100%' : `${totalWidth}px`;
  const periodWidthCssVar = `${periodWidthPx}px`;

  // Calculate today's position in the timeline
  const todayPosition = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (timelinePeriods.length === 0) return 50;

    // Find which period contains today
    const todayPeriodIndex = timelinePeriods.findIndex(period =>
      today >= period.startDate && today <= period.endDate
    );

    if (todayPeriodIndex === -1) {
      // Find closest period
      const todayTime = today.getTime();
      let closestIndex = 0;
      let minDiff = Math.abs(todayTime - timelinePeriods[0].startDate.getTime());
      timelinePeriods.forEach((period, index) => {
        const diff = Math.abs(todayTime - period.startDate.getTime());
        if (diff < minDiff) {
          minDiff = diff;
          closestIndex = index;
        }
      });
      const periodWidth = 100 / timelinePeriods.length;
      return closestIndex * periodWidth + periodWidth / 2;
    }

    const targetPeriod = timelinePeriods[todayPeriodIndex];
    const periodStart = targetPeriod.startDate.getTime();
    const periodEnd = targetPeriod.endDate.getTime();
    const periodProgress = (today.getTime() - periodStart) / (periodEnd - periodStart);
    const periodWidth = 100 / timelinePeriods.length;
    return todayPeriodIndex * periodWidth + periodProgress * periodWidth;
  }, [timelinePeriods]);

  // Calculate project timeline bar position
  const projectTimelineBar = useMemo(() => {
    if (!project.startDate || !project.endDate) return null;

    const projectStart = dayjs(project.startDate).toDate();
    const projectEnd = dayjs(project.endDate).toDate();
    const totalDays = Math.max(1, (timelineRangeEnd.getTime() - timelineRangeStart.getTime()) / (1000 * 60 * 60 * 24));
    const startDays = Math.max(0, (projectStart.getTime() - timelineRangeStart.getTime()) / (1000 * 60 * 60 * 24));
    const endDays = Math.max(0, (projectEnd.getTime() - timelineRangeStart.getTime()) / (1000 * 60 * 60 * 24));
    
    const left = (startDays / totalDays) * 100;
    const width = ((endDays - startDays) / totalDays) * 100;

    return { left: `${left}%`, width: `${width}%` };
  }, [project.startDate, project.endDate, timelineRangeStart, timelineRangeEnd]);

  // Calculate milestone positions for timeline
  const timelineMilestonePositions = useMemo(() => {
    if (!project.milestoneHistory || project.milestoneHistory.length === 0) return [];

    const totalDays = Math.max(1, (timelineRangeEnd.getTime() - timelineRangeStart.getTime()) / (1000 * 60 * 60 * 24));
    
    // Helper function to calculate milestone date from rules (matching ProjectDetail logic)
    const calculateMilestoneDate = (milestone: any): string | null => {
      // Use calculatedDate if available (already calculated from rules)
      if (milestone.calculatedDate) {
        return milestone.calculatedDate;
      }
      
      // Use date if available
      if (milestone.date) {
        return milestone.date;
      }
      
      // Calculate from rules if dateType is present
      if (milestone.dateType) {
        if (milestone.dateType === 'signature-date') {
          let calculatedDate = project.startDate;
          if (milestone.offsetDirection && milestone.offsetDays != null && calculatedDate) {
            const baseDate = dayjs(calculatedDate);
            calculatedDate = milestone.offsetDirection === 'after'
              ? baseDate.add(milestone.offsetDays, 'day').format('YYYY-MM-DD')
              : baseDate.subtract(milestone.offsetDays, 'day').format('YYYY-MM-DD');
          }
          return calculatedDate;
        } else if (milestone.dateType === 'start-date') {
          const refDate = milestone.startDateSource === 'planned' 
            ? dayjs(project.startDate)
            : dayjs(project.startDate);
          if (milestone.offsetDirection && milestone.offsetDays != null) {
            const calculatedDate = milestone.offsetDirection === 'after'
              ? refDate.add(milestone.offsetDays, 'day').format('YYYY-MM-DD')
              : refDate.subtract(milestone.offsetDays, 'day').format('YYYY-MM-DD');
            return calculatedDate;
          } else {
            return refDate.format('YYYY-MM-DD');
          }
        }
      }
      
      return null;
    };
    
    return project.milestoneHistory
      .map(milestone => {
        const milestoneDateString = calculateMilestoneDate(milestone);
        if (!milestoneDateString) return null;
        
        const milestoneDate = dayjs(milestoneDateString).toDate();
        const daysFromStart = (milestoneDate.getTime() - timelineRangeStart.getTime()) / (1000 * 60 * 60 * 24);
        const left = (daysFromStart / totalDays) * 100;

        return {
          id: milestone.id,
          name: milestone.condition || milestone.name,
          date: milestoneDateString,
          left: `${Math.max(0, Math.min(100, left))}%`,
          formattedDate: dayjs(milestoneDateString).format('DD MMM YYYY')
        };
      })
      .filter((m): m is NonNullable<typeof m> => m !== null && parseFloat(m.left.replace('%', '')) >= 0 && parseFloat(m.left.replace('%', '')) <= 100);
  }, [project.milestoneHistory, project.startDate, timelineRangeStart, timelineRangeEnd]);

  // Calculate hold period positions for timeline (only on-hold, not archived)
  const holdPeriodPositions = useMemo(() => {
    if (!project.holdHistory || project.holdHistory.length === 0) return [];

    const totalDays = Math.max(1, (timelineRangeEnd.getTime() - timelineRangeStart.getTime()) / (1000 * 60 * 60 * 24));
    
    return project.holdHistory
      .filter(hold => hold.type === 'on-hold') // Only show on-hold, not archived
      .map(hold => {
        const holdStart = dayjs(hold.startDate).toDate();
        const holdEnd = hold.endDate ? dayjs(hold.endDate).toDate() : new Date(); // If no end date, use today
        
        const startDays = (holdStart.getTime() - timelineRangeStart.getTime()) / (1000 * 60 * 60 * 24);
        const endDays = (holdEnd.getTime() - timelineRangeStart.getTime()) / (1000 * 60 * 60 * 24);
        
        const left = Math.max(0, (startDays / totalDays) * 100);
        const width = Math.max(0, ((endDays - startDays) / totalDays) * 100);

        return {
          id: hold.id,
          type: hold.type,
          reason: hold.reason,
          left: `${left}%`,
          width: `${Math.min(width, 100 - left)}%`,
          startDate: hold.startDate,
          endDate: hold.endDate,
          formattedStart: dayjs(hold.startDate).format('DD MMM YYYY'),
          formattedEnd: hold.endDate ? dayjs(hold.endDate).format('DD MMM YYYY') : 'Ongoing'
        };
      })
      .filter(h => parseFloat(h.width.replace('%', '')) > 0);
  }, [project.holdHistory, timelineRangeStart, timelineRangeEnd]);

  // Calculate milestone positions on the timeline (without row index first)
  const milestonePositionsBase = useMemo(() => {
    if (!project.milestoneHistory || project.milestoneHistory.length === 0) {
      return [];
    }

    // Calculate timeline start and end dates
    // Use project start date if available, otherwise use current month start
    const currentDate = new Date();
    let timelineStart = project.startDate 
      ? dayjs(project.startDate).toDate()
      : new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    let timelineEnd = new Date(timelineStart);
    timelineEnd.setDate(timelineEnd.getDate() + (8 * 7)); // 8 weeks default
    
    // Extend timeline to include project end date if available
    if (project.endDate) {
      const projectEnd = dayjs(project.endDate).toDate();
      if (projectEnd > timelineEnd) {
        timelineEnd.setTime(projectEnd.getTime());
      }
    }
    
    // Also extend timeline to include all milestone dates
    project.milestoneHistory?.forEach(milestone => {
      if (milestone.date) {
        const milestoneDate = dayjs(milestone.date).toDate();
        if (milestoneDate < timelineStart) {
          timelineStart = new Date(milestoneDate);
        }
        if (milestoneDate > timelineEnd) {
          timelineEnd = new Date(milestoneDate);
          timelineEnd.setDate(timelineEnd.getDate() + 7); // Add a week buffer
        }
      }
    });

    const totalDays = Math.max(1, (timelineEnd.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));

    // Helper function to calculate milestone date from rules (matching ProjectDetail logic)
    const calculateMilestoneDate = (milestone: any): string | null => {
      // Use calculatedDate if available (already calculated from rules)
      if (milestone.calculatedDate) {
        return milestone.calculatedDate;
      }
      
      // Use date if available
      if (milestone.date) {
        return milestone.date;
      }
      
      // Calculate from rules if dateType is present
      if (milestone.dateType) {
        if (milestone.dateType === 'signature-date') {
          // Use project signature date (project start date as placeholder)
          let calculatedDate = project.startDate;
          if (milestone.offsetDirection && milestone.offsetDays != null && calculatedDate) {
            const baseDate = dayjs(calculatedDate);
            calculatedDate = milestone.offsetDirection === 'after'
              ? baseDate.add(milestone.offsetDays, 'day').format('YYYY-MM-DD')
              : baseDate.subtract(milestone.offsetDays, 'day').format('YYYY-MM-DD');
          }
          return calculatedDate;
        } else if (milestone.dateType === 'start-date') {
          const refDate = milestone.startDateSource === 'planned' 
            ? dayjs(project.startDate)
            : dayjs(project.startDate);
          if (milestone.offsetDirection && milestone.offsetDays != null) {
            const calculatedDate = milestone.offsetDirection === 'after'
              ? refDate.add(milestone.offsetDays, 'day').format('YYYY-MM-DD')
              : refDate.subtract(milestone.offsetDays, 'day').format('YYYY-MM-DD');
            return calculatedDate;
          } else {
            return refDate.format('YYYY-MM-DD');
          }
        }
      }
      
      return null;
    };

    return project.milestoneHistory
      .map(milestone => {
        // Calculate the milestone date using the same logic as ProjectDetail
        const milestoneDateString = calculateMilestoneDate(milestone);
        if (!milestoneDateString) {
          return null;
        }
        
        const milestoneDate = dayjs(milestoneDateString).toDate();
        
        // Include all milestones (don't filter by timeline range)
        // This ensures all milestones are visible

        const daysFromStart = (milestoneDate.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24);
        const leftPercent = (daysFromStart / totalDays) * 100;

        return {
          id: milestone.id,
          name: milestone.condition || milestone.name,
          date: milestoneDateString,
          left: `${Math.max(0, Math.min(100, leftPercent))}%`,
          formattedDate: dayjs(milestoneDateString).format('DD MMM YYYY'),
          linkedStageKeys: milestone.linkedStageKeys,
          linkedSubStageIds: milestone.linkedSubStageIds
        };
      })
      .filter(Boolean) as Array<{
        id: string;
        name: string;
        date: string;
        left: string;
        formattedDate: string;
        linkedStageKeys?: ProjectStage[];
        linkedSubStageIds?: string[];
      }>;
  }, [project.milestoneHistory, project.startDate, project.endDate]);

  // Calculate task bar position and width based on weeks
  // Timeline has 8 columns: Week 1-8
  const getTaskBarStyle = (task: Task) => {
    // Use task ID to determine week position (for demo purposes)
    const taskId = parseInt(task.id.split('-')[1]);
    const startWeek = (taskId % 8) + 1; // 1-8 = Weeks
    const duration = Math.max(1, Math.min(3, (taskId % 3) + 1)); // 1-3 weeks duration

    // Calculate base position based on 8 columns (8 weeks)
    let left = ((startWeek - 1) / 8) * 100;
    let width = (duration / 8) * 100;
    let isSplit = false;
    let secondLeft = 0;
    let secondWidth = 0;

    // Check if task overlaps with on-hold periods and split if needed
    // Completed tasks stay in their original position (not split)
    if (holdPeriodPositions.length > 0 && !task.completed) {
      // Calculate task's date range based on original duration
      const taskStartDate = task.dueDate ? dayjs(task.dueDate).subtract(duration * 7, 'days').toDate() : timelineRangeStart;
      const taskEndDate = task.dueDate ? dayjs(task.dueDate).toDate() : new Date(timelineRangeStart.getTime() + duration * 7 * 24 * 60 * 60 * 1000);
      
      const totalDays = Math.max(1, (timelineRangeEnd.getTime() - timelineRangeStart.getTime()) / (1000 * 60 * 60 * 24));
      
      // Find the first hold period that overlaps with the task
      for (const hold of holdPeriodPositions) {
        const holdStart = dayjs(hold.startDate).toDate();
        const holdEnd = hold.endDate ? dayjs(hold.endDate).toDate() : new Date();
        
        // Check if task overlaps with hold period
        const taskOverlaps = taskEndDate >= holdStart && taskStartDate <= holdEnd;
        
        if (taskOverlaps) {
          // Calculate positions
          const taskStartDays = (taskStartDate.getTime() - timelineRangeStart.getTime()) / (1000 * 60 * 60 * 24);
          const taskEndDays = (taskEndDate.getTime() - timelineRangeStart.getTime()) / (1000 * 60 * 60 * 24);
          const holdStartDays = (holdStart.getTime() - timelineRangeStart.getTime()) / (1000 * 60 * 60 * 24);
          const holdEndDays = (holdEnd.getTime() - timelineRangeStart.getTime()) / (1000 * 60 * 60 * 24);
          
          const taskStartPercent = (taskStartDays / totalDays) * 100;
          const taskEndPercent = (taskEndDays / totalDays) * 100;
          const holdStartPercent = (holdStartDays / totalDays) * 100;
          const holdEndPercent = (holdEndDays / totalDays) * 100;
          
          // Always split tasks that overlap with hold periods to show continuation after hold
          if (taskStartDate < holdStart) {
            // Task starts before hold - show first part before hold
            isSplit = true;
            left = Math.max(0, taskStartPercent);
            width = Math.max(0, holdStartPercent - taskStartPercent);
            
            // Always show continuation after hold if task originally extended beyond
            if (taskEndDate > holdEnd) {
              // Task extends beyond hold - show second part after hold
              secondLeft = Math.max(0, holdEndPercent);
              secondWidth = Math.max(0, taskEndPercent - holdEndPercent);
            } else {
              // Task ends during or just after hold - still show a continuation bar after hold
              // Calculate minimum continuation (at least 1 week or until timeline end)
              const continuationEnd = Math.min(taskEndPercent, 100);
              secondLeft = Math.max(0, holdEndPercent);
              secondWidth = Math.max(2, continuationEnd - holdEndPercent); // At least 2% width for visibility
            }
          } else if (taskStartDate >= holdStart && taskStartDate <= holdEnd) {
            // Task starts during hold
            isSplit = true;
            // First part: empty or minimal (task starts in hold)
            left = Math.max(0, taskStartPercent);
            width = 0;
            
            // Always show continuation after hold
            if (taskEndDate > holdEnd) {
              // Task extends beyond hold - show second part after hold
              secondLeft = Math.max(0, holdEndPercent);
              secondWidth = Math.max(0, taskEndPercent - holdEndPercent);
            } else {
              // Task ends during hold - still show a continuation bar after hold
              const continuationEnd = Math.min(taskEndPercent, 100);
              secondLeft = Math.max(0, holdEndPercent);
              secondWidth = Math.max(2, continuationEnd - holdEndPercent); // At least 2% width for visibility
            }
          } else if (taskEndDate > holdStart && taskEndDate <= holdEnd) {
            // Task ends during hold - show first part before hold, and continuation after
            isSplit = true;
            left = Math.max(0, taskStartPercent);
            width = Math.max(0, holdStartPercent - taskStartPercent);
            // Show continuation after hold
            secondLeft = Math.max(0, holdEndPercent);
            secondWidth = Math.max(2, Math.min(5, 100 - holdEndPercent)); // Small continuation bar
          }
          break; // Only handle the first overlapping hold period
        }
      }
    }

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
      isSplit,
      secondLeft: isSplit ? `${Math.max(0, secondLeft)}%` : '0%',
      secondWidth: isSplit ? `${Math.min(secondWidth, 100 - secondLeft)}%` : '0%',
      isRebaselined,
      rebaselinedLeft: `${Math.max(0, rebaselinedLeft)}%`,
      rebaselinedWidth: `${Math.min(rebaselinedWidth, 100 - rebaselinedLeft)}%`
    };
  };



  // Function to get grey color for rebaselined tasks
  const getRebaselinedColor = (taskId: string) => {
    return '#8c8c8c'; // Grey for all rebaselined tasks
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
          stage: stage as ProjectStage, // Add stage reference for milestone matching
          stageIndex,
          taskIndex
        });
      });
    });

    return data;
  }, [tasksByStage, stageLabels, getStageProgress]);

  // Calculate milestone positions with row indices (after timelineData is available)
  const milestonePositions = useMemo(() => {
    return milestonePositionsBase.flatMap(milestone => {
      // Show milestones in both stage bars and task/checklist bars
      const rowIndices: number[] = [];
      const milestoneDate = dayjs(milestone.date);
      
      // First, try to match by explicit links
      if (milestone.linkedSubStageIds && milestone.linkedSubStageIds.length > 0) {
        // Linked to specific tasks/checklists - show on those task rows
        milestone.linkedSubStageIds.forEach(checklistId => {
          // Try to match by task ID first
          let taskIndex = timelineData.findIndex(item => 
            item.type === 'task' && item.task?.id === checklistId
          );
          
          // If not found, try matching by timeline item ID
          if (taskIndex === -1) {
            taskIndex = timelineData.findIndex(item => 
              item.type === 'task' && item.id === checklistId
            );
          }
          
          if (taskIndex !== -1) {
            rowIndices.push(taskIndex);
          }
        });
      } else if (milestone.linkedStageKeys && milestone.linkedStageKeys.length > 0) {
        // Linked to stages - show on stage row AND all tasks in that stage
        milestone.linkedStageKeys.forEach(stageKey => {
          // Add the stage row
          const stageIndex = timelineData.findIndex(item => 
            item.type === 'stage' && item.stage === stageKey
          );
          if (stageIndex !== -1) {
            rowIndices.push(stageIndex);
          }
          
          // Also add all tasks in that stage
          timelineData.forEach((item, index) => {
            if (item.type === 'task' && item.stage === stageKey) {
              rowIndices.push(index);
            }
          });
        });
      } else {
        // If no explicit links, match milestone date to task date ranges
        timelineData.forEach((item, index) => {
          if (item.type === 'task' && item.task) {
            const task = item.task;
            // Check if milestone date falls within task's date range
            if (task.dueDate) {
              const taskDueDate = dayjs(task.dueDate);
              // Consider milestone within range if it's within 7 days of task due date
              const daysDiff = Math.abs(milestoneDate.diff(taskDueDate, 'day'));
              if (daysDiff <= 7) {
                rowIndices.push(index);
              }
            }
          }
        });
      }
      
      // Remove duplicate row indices
      const uniqueRowIndices = Array.from(new Set(rowIndices));
      
      // Return one milestone entry per unique row index (stage or task rows)
      return uniqueRowIndices.map(rowIndex => ({
        ...milestone,
        rowIndex: rowIndex
      }));
    });
  }, [milestonePositionsBase, timelineData]);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header with Search and Filters */}
      <div style={{
        marginBottom: '16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '6px',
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

        {/* Legend - Clickable Filters */}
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
              color: '#666',
              marginRight: '4px'
            }} 
          />
          <div 
            onClick={() => toggleLegendFilter('yet-to-start')}
            style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: 8, 
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              backgroundColor: activeLegendFilter === 'yet-to-start' ? '#fafafa' : 'transparent',
              border: activeLegendFilter === 'yet-to-start' ? '1px solid #8c8c8c' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ width: 16, height: 8, backgroundColor: '#8c8c8c', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px', color: activeLegendFilter === 'yet-to-start' ? '#595959' : undefined }}>Yet to start</Text>
            </div>
          <div 
            onClick={() => toggleLegendFilter('in-progress')}
            style={{ 
                  display: 'flex',
                  alignItems: 'center',
              gap: 8, 
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              backgroundColor: activeLegendFilter === 'in-progress' ? '#f6ffed' : 'transparent',
              border: activeLegendFilter === 'in-progress' ? '1px solid #52c41a' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ width: 16, height: 8, backgroundColor: '#52c41a', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px', color: activeLegendFilter === 'in-progress' ? '#52c41a' : undefined }}>In progress</Text>
                  </div>
          <div 
            onClick={() => toggleLegendFilter('completed')}
            style={{ 
              display: 'flex',
              alignItems: 'center', 
              gap: 8, 
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              backgroundColor: activeLegendFilter === 'completed' ? '#e6f7ff' : 'transparent',
              border: activeLegendFilter === 'completed' ? '1px solid #1890ff' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ width: 16, height: 8, backgroundColor: '#1890ff', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px', color: activeLegendFilter === 'completed' ? '#1890ff' : undefined }}>Completed</Text>
                    </div>
          <div 
            onClick={() => toggleLegendFilter('delayed')}
            style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: 8, 
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              backgroundColor: activeLegendFilter === 'delayed' ? '#fff1f0' : 'transparent',
              border: activeLegendFilter === 'delayed' ? '1px solid #ff4d4f' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ width: 16, height: 8, backgroundColor: '#ff4d4f', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px', color: activeLegendFilter === 'delayed' ? '#ff4d4f' : undefined }}>Delayed</Text>
          </div>
          <div 
            onClick={() => toggleLegendFilter('milestone')}
            style={{ 
                      display: 'flex',
              alignItems: 'center',
              gap: 8, 
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              backgroundColor: activeLegendFilter === 'milestone' ? '#f9f0ff' : 'transparent',
              border: activeLegendFilter === 'milestone' ? '1px solid #722ed1' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ width: 16, height: 8, backgroundColor: '#722ed1', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px', color: activeLegendFilter === 'milestone' ? '#722ed1' : undefined }}>Milestone</Text>
                            </div>
          <div 
            onClick={() => toggleLegendFilter('signature')}
            style={{ 
                  display: 'flex',
                  alignItems: 'center',
              gap: 8, 
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              backgroundColor: activeLegendFilter === 'signature' ? '#fff1f0' : 'transparent',
              border: activeLegendFilter === 'signature' ? '1px solid #E23151' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
                      >
                        <div style={{
              width: 2,
              height: 16,
              backgroundColor: '#E23151',
              borderRadius: 1
            }} />
            <Text style={{ fontSize: '12px', color: activeLegendFilter === 'signature' ? '#E23151' : undefined }}>Signature Date</Text>
                            </div>
          <div 
            onClick={() => toggleLegendFilter('on-hold')}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8, 
                          cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              backgroundColor: activeLegendFilter === 'on-hold' ? '#f5f5f5' : 'transparent',
              border: activeLegendFilter === 'on-hold' ? '1px solid #8c8c8c' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
                      >
                        <div style={{
              width: 16, 
              height: 8, 
                          borderRadius: 2,
              background: 'repeating-linear-gradient(45deg, #8c8c8c, #8c8c8c 2px, #e8e8e8 2px, #e8e8e8 4px)'
                        }} />
            <Text style={{ fontSize: '12px', color: activeLegendFilter === 'on-hold' ? '#595959' : undefined }}>On-Hold</Text>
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
            {timelineData.map((item, index) => {
              // Apply filter to tasks (stages are always shown)
              if (item.type === 'task' && activeLegendFilter) {
                const taskStatus = getTaskStatus(item.task!);
                const isMilestone = isMilestoneChecklist(item.task!);
                const barStyle = getTaskBarStyle(item.task!);
                
                let isVisible = false;
                if (activeLegendFilter === 'yet-to-start') {
                  isVisible = taskStatus === 'unassigned' || taskStatus === 'accepted';
                } else if (activeLegendFilter === 'in-progress') {
                  isVisible = taskStatus === 'working' || taskStatus === 'under-review';
                } else if (activeLegendFilter === 'completed') {
                  isVisible = taskStatus === 'completed';
                } else if (activeLegendFilter === 'delayed') {
                  isVisible = taskStatus === 'delayed';
                } else if (activeLegendFilter === 'milestone') {
                  isVisible = isMilestone;
                } else if (activeLegendFilter === 'signature') {
                  isVisible = false; // Signature date filter not applicable without Pre Kick Off
                } else if (activeLegendFilter === 'on-hold') {
                  isVisible = false; // Tasks hidden when on-hold filter active
                } else {
                  isVisible = true;
                }
                
                if (!isVisible) return null;
              }
              
              return (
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
                        backgroundColor: (() => {
                          const taskStatus = getTaskStatus(item.task!);
                          // Delayed status takes precedence over milestone
                          return statusColors[taskStatus];
                        })()
                    }} />
                    <Text style={{ fontSize: '12px', flex: 1 }}>
                      {item.title}
                    </Text>
                  </div>
                )}
              </div>
              );
            })}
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
            {/* Timeline periods */}
            <div style={{ flex: 1, display: 'flex' }}>
              {timelinePeriods.map((periodData, index) => (
                <div key={index} style={{
                  flex: 1,
                  padding: '12px 8px',
                  textAlign: 'center',
                  borderRight: index < timelinePeriods.length - 1 ? '1px solid #f0f0f0' : 'none',
                  backgroundColor: 'white',
                  position: 'relative'
                }}>
                  <div style={{ position: 'relative', zIndex: 1 }}>
                    <Text style={{ fontSize: '12px', fontWeight: 'bold', color: '#262626', display: 'block', marginBottom: '4px' }}>
                      {periodData.label}
                    </Text>
                    {calendarView === 'weeks' && periodData.dateRange ? (
                      <Text style={{ fontSize: '10px', color: '#666', display: 'block' }}>
                        {periodData.dateRange}
                      </Text>
                    ) : (
                    <Text style={{ fontSize: '11px', color: '#666', display: 'block' }}>
                        {periodData.month}
                    </Text>
                    )}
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
                {timelinePeriods.map((periodData, index) => (
                  <div key={index} style={{
                    flex: 1,
                    borderRight: index < timelinePeriods.length - 1 ? '1px solid #f0f0f0' : 'none',
                    backgroundColor: 'white'
                  }} />
                ))}
              </div>

              {/* Timeline bars */}
              {timelineData.map((item, index) => {
                if (item.type === 'stage') {
                  // Stage progress bars - two bars: actual (top) and planned (bottom)
                  const isHoldVisible = !activeLegendFilter || activeLegendFilter === 'on-hold';
                  
                  // Calculate actual progress segments: before hold, during hold, after hold
                  const progressPercent = item.progress || 0;
                  let progressBeforeHold = progressPercent;
                  let progressAfterHold = 0;
                  
                  // Find if progress extends beyond any hold period
                  if (holdPeriodPositions.length > 0) {
                    const holdEndPercent = Math.max(...holdPeriodPositions.map(h => parseFloat(h.left.replace('%', '')) + parseFloat(h.width.replace('%', ''))));
                    if (progressPercent > holdEndPercent) {
                      progressBeforeHold = holdEndPercent;
                      progressAfterHold = progressPercent - holdEndPercent;
                    } else {
                      // Progress is before or during hold
                      const firstHoldStart = Math.min(...holdPeriodPositions.map(h => parseFloat(h.left.replace('%', ''))));
                      if (progressPercent <= firstHoldStart) {
                        progressBeforeHold = progressPercent;
                        progressAfterHold = 0;
                      } else {
                        progressBeforeHold = firstHoldStart;
                        progressAfterHold = 0;
                      }
                    }
                  }
                  
                  // Calculate planned progress based on time elapsed in stage
                  const getStageDateRange = (stage: ProjectStage): [Date, Date] => {
                    const ranges: Record<ProjectStage, [Date, Date]> = {
                      'technical-site-survey': [new Date('2024-01-15'), new Date('2024-02-28')],
                      'preliminary-quotation': [new Date('2024-03-01'), new Date('2024-03-31')],
                      'executive-design': [new Date('2024-04-01'), new Date('2024-04-30')],
                      'quotation': [new Date('2024-05-01'), new Date('2024-05-15')],
                      'permitting': [new Date('2024-05-16'), new Date('2024-06-30')],
                      'installation-planning': [new Date('2024-07-01'), new Date('2024-08-31')],
                      'installation': [new Date('2024-09-01'), new Date('2024-10-31')],
                      'grid-connection-waiting': [new Date('2024-11-01'), new Date('2024-11-30')],
                      'commissioning': [new Date('2024-12-01'), new Date('2024-12-31')]
                    };
                    return ranges[stage] || [new Date(), new Date()];
                  };
                  
                  const [stageStart, stageEnd] = getStageDateRange(item.stage!);
                  const currentDate = new Date();
                  const totalDays = (stageEnd.getTime() - stageStart.getTime()) / (1000 * 60 * 60 * 24);
                  const daysElapsed = (currentDate.getTime() - stageStart.getTime()) / (1000 * 60 * 60 * 24);
                  const plannedPercentage = totalDays > 0 ? Math.min(100, Math.max(0, (daysElapsed / totalDays) * 100)) : 0;
                  
                  // Determine stage status and color
                  let stageStatusColor = '#8c8c8c'; // Default: Yet to start (grey)
                  if (progressPercent === 100) {
                    stageStatusColor = '#1890ff'; // Completed (blue)
                  } else if (progressPercent > 0) {
                    stageStatusColor = '#52c41a'; // In progress (green)
                  }
                  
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
                      {/* Top bar - Actual progress bar */}
                      <div style={{
                        position: 'relative',
                        width: '100%',
                        height: 12,
                        backgroundColor: '#f0f0f0',
                        borderRadius: 2,
                        overflow: 'hidden'
                      }}>
                        {/* Background bar (100% width) */}
                        <div style={{
                          position: 'absolute',
                          left: '0%',
                          width: '100%',
                          height: '100%',
                          backgroundColor: '#f0f0f0',
                          borderRadius: 2
                        }} />
                        
                        {/* Actual progress bar before on-hold */}
                        {progressBeforeHold > 0 && (
                          <div style={{
                            position: 'absolute',
                            left: '0%',
                            width: `${progressBeforeHold}%`,
                            height: '100%',
                            backgroundColor: stageStatusColor,
                            borderRadius: 2,
                            cursor: 'pointer',
                            zIndex: 1
                          }} />
                        )}
                        
                        {/* On-hold periods as striped bars */}
                        {holdPeriodPositions.length > 0 && holdPeriodPositions.map((hold) => (
                          <Tooltip
                            key={hold.id}
                            title={
                              <div>
                                <div style={{ fontWeight: 600, marginBottom: 4 }}>
                                  On-Hold Period
                                </div>
                                <div style={{ fontSize: 12 }}>{hold.formattedStart} - {hold.formattedEnd}</div>
                                {hold.reason && <div style={{ fontSize: 11, marginTop: 4, color: 'rgba(255,255,255,0.8)' }}>{hold.reason}</div>}
                              </div>
                            }
                          >
                            <div style={{
                              position: 'absolute',
                              left: hold.left,
                              width: hold.width,
                              height: '100%',
                              background: 'repeating-linear-gradient(45deg, #8c8c8c, #8c8c8c 4px, #e8e8e8 4px, #e8e8e8 8px)',
                              borderRadius: 2,
                              cursor: 'pointer',
                              opacity: isHoldVisible ? 1 : 0.2,
                              transition: 'opacity 0.2s',
                              zIndex: 2
                            }} />
                          </Tooltip>
                        ))}
                        
                        {/* Actual progress bar after on-hold - continues after hold period */}
                        {progressAfterHold > 0 && holdPeriodPositions.length > 0 && (
                          <div style={{
                            position: 'absolute',
                            left: `${Math.max(...holdPeriodPositions.map(h => parseFloat(h.left.replace('%', '')) + parseFloat(h.width.replace('%', ''))))}%`,
                            width: `${progressAfterHold}%`,
                            height: '100%',
                            backgroundColor: stageStatusColor,
                            borderRadius: 2,
                            cursor: 'pointer',
                            zIndex: 1
                          }} />
                        )}
                        
                        {/* Percentage text in actual bar - shown over the entire progress area */}
                        {progressPercent > 0 && (
                          <div style={{
                            position: 'absolute',
                            left: '0%',
                            width: `${Math.min(progressPercent, 100)}%`,
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 10,
                            pointerEvents: 'none'
                          }}>
                            <Text style={{
                              fontSize: '9px',
                              fontWeight: 'bold',
                              color: progressPercent > 25 && stageStatusColor !== '#8c8c8c' ? 'white' : stageStatusColor,
                              textShadow: progressPercent > 25 && stageStatusColor !== '#8c8c8c' ? '0 1px 2px rgba(0,0,0,0.5)' : 'none',
                              whiteSpace: 'nowrap'
                            }}>
                              {progressPercent}%
                            </Text>
                          </div>
                        )}
                      </div>
                      
                      {/* Bottom bar - Planned/baseline progress bar */}
                      <div style={{
                        position: 'relative',
                        width: '100%',
                        height: 12,
                        backgroundColor: '#f0f0f0',
                        borderRadius: 2,
                        overflow: 'hidden'
                      }}>
                        {/* Background bar (100% width) */}
                        <div style={{
                          position: 'absolute',
                          left: '0%',
                          width: '100%',
                          height: '100%',
                          backgroundColor: '#f0f0f0',
                          borderRadius: 2
                        }} />
                        
                        {/* Planned progress bar (grey) */}
                        {plannedPercentage > 0 && (
                          <div style={{
                            position: 'absolute',
                            left: '0%',
                            width: `${plannedPercentage}%`,
                            height: '100%',
                            backgroundColor: '#bfbfbf',
                            borderRadius: 2,
                            cursor: 'pointer',
                            zIndex: 1
                          }} />
                        )}
                        
                        {/* On-hold periods as striped bars in planned bar */}
                        {holdPeriodPositions.length > 0 && holdPeriodPositions.map((hold) => (
                          <Tooltip
                            key={hold.id}
                            title={
                              <div>
                                <div style={{ fontWeight: 600, marginBottom: 4 }}>
                                  On-Hold Period
                                </div>
                                <div style={{ fontSize: 12 }}>{hold.formattedStart} - {hold.formattedEnd}</div>
                                {hold.reason && <div style={{ fontSize: 11, marginTop: 4, color: 'rgba(255,255,255,0.8)' }}>{hold.reason}</div>}
                              </div>
                            }
                          >
                            <div style={{
                              position: 'absolute',
                              left: hold.left,
                              width: hold.width,
                              height: '100%',
                              background: 'repeating-linear-gradient(45deg, #8c8c8c, #8c8c8c 4px, #e8e8e8 4px, #e8e8e8 8px)',
                              borderRadius: 2,
                              cursor: 'pointer',
                              opacity: isHoldVisible ? 1 : 0.2,
                              transition: 'opacity 0.2s',
                              zIndex: 2
                            }} />
                          </Tooltip>
                        ))}
                      </div>
                    </div>
                  );
                } else {
                  // Task bars - actual status bar + baseline/planned bar
                  const taskStatus = getTaskStatus(item.task!);
                  const barStyle = getTaskBarStyle(item.task!);
                  const isMilestone = isMilestoneChecklist(item.task!);
                  
                  // Determine if this task should be visible based on active filter
                  const isTaskVisible = (() => {
                    if (!activeLegendFilter) return true; // No filter, show all
                    
                    // Map filter to task status
                    if (activeLegendFilter === 'yet-to-start') {
                      return taskStatus === 'unassigned' || taskStatus === 'accepted';
                    }
                    if (activeLegendFilter === 'in-progress') {
                      return taskStatus === 'working' || taskStatus === 'under-review';
                    }
                    if (activeLegendFilter === 'completed') {
                      return taskStatus === 'completed';
                    }
                    if (activeLegendFilter === 'delayed') {
                      return taskStatus === 'delayed';
                    }
                    if (activeLegendFilter === 'milestone') return isMilestone;
                    if (activeLegendFilter === 'signature') return false; // Signature date filter not applicable without Pre Kick Off
                    if (activeLegendFilter === 'on-hold') return false; // Tasks hidden when on-hold filter active
                    
                    return true;
                  })();

                  // Don't render if not visible (filtered out)
                  if (!isTaskVisible) return null;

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

                      {/* Top bar - Actual status bar (first part) */}
                      {parseFloat(barStyle.width.replace('%', '')) > 0 && (
                      <div style={{
                        position: 'absolute',
                        left: barStyle.left,
                        width: barStyle.width,
                        height: 12,
                          backgroundColor: statusColors[taskStatus], // Use status colors for actual progress
                        borderRadius: 2,
                        cursor: 'pointer',
                        top: 6
                      }} />
                      )}

                      {/* Bottom bar - Baseline/planned bar (first part, below actual bar) */}
                      {parseFloat(barStyle.width.replace('%', '')) > 0 && (
                      <div style={{
                        position: 'absolute',
                        left: barStyle.left,
                        width: barStyle.width,
                        height: 12,
                          backgroundColor: isMilestone ? '#722ed1' : '#bfbfbf', // Purple for milestone, grey for baseline/planned bars
                        borderRadius: 2,
                        cursor: 'pointer',
                        top: 20 // Position below the actual bar (6px top + 12px height + 2px gap = 20px)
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
                      )}

                      {/* On-hold periods as striped bars in task area */}
                      {holdPeriodPositions.length > 0 && holdPeriodPositions.map((hold) => {
                        // Check if this hold period overlaps with the task bar area
                        const taskStart = parseFloat(barStyle.left.replace('%', ''));
                        const taskEnd = taskStart + parseFloat(barStyle.width.replace('%', ''));
                        const holdStart = parseFloat(hold.left.replace('%', ''));
                        const holdEnd = holdStart + parseFloat(hold.width.replace('%', ''));
                        
                        // Check if hold period overlaps with the first part of the task
                        const overlapsFirstPart = holdEnd > taskStart && holdStart < taskEnd;
                        
                        // For split tasks, also check if hold overlaps with the gap or second part
                        let overlapsGapOrSecond = false;
                        if (barStyle.isSplit) {
                          const firstPartEnd = taskEnd;
                          const secondPartStart = parseFloat(barStyle.secondLeft.replace('%', ''));
                          const secondPartEnd = secondPartStart + parseFloat(barStyle.secondWidth.replace('%', ''));
                          // Check if hold is in the gap between parts or overlaps second part
                          overlapsGapOrSecond = (holdStart >= firstPartEnd && holdEnd <= secondPartStart) || 
                                                 (holdEnd > secondPartStart && holdStart < secondPartEnd);
                        }
                        
                        if (overlapsFirstPart || overlapsGapOrSecond) {
                          const isHoldVisible = !activeLegendFilter || activeLegendFilter === 'on-hold';
                          // Determine the left and width for the on-hold bar in this task's area
                          let holdLeft = hold.left;
                          let holdWidth = hold.width;
                          
                          // If hold extends beyond task area, clip it
                          if (overlapsFirstPart && !barStyle.isSplit) {
                            // For non-split tasks, show hold only where it overlaps
                            const clippedStart = Math.max(holdStart, taskStart);
                            const clippedEnd = Math.min(holdEnd, taskEnd);
                            holdLeft = `${clippedStart}%`;
                            holdWidth = `${clippedEnd - clippedStart}%`;
                          } else if (barStyle.isSplit && overlapsGapOrSecond) {
                            // For split tasks, show hold in the gap
                            const firstPartEnd = taskEnd;
                            const secondPartStart = parseFloat(barStyle.secondLeft.replace('%', ''));
                            const gapStart = Math.max(holdStart, firstPartEnd);
                            const gapEnd = Math.min(holdEnd, secondPartStart);
                            holdLeft = `${gapStart}%`;
                            holdWidth = `${gapEnd - gapStart}%`;
                          }
                          
                          return (
                            <Tooltip
                              key={hold.id}
                              title={
                                <div>
                                  <div style={{ fontWeight: 600, marginBottom: 4 }}>
                                    On-Hold Period
                    </div>
                                  <div style={{ fontSize: 12 }}>{hold.formattedStart} - {hold.formattedEnd}</div>
                                  {hold.reason && <div style={{ fontSize: 11, marginTop: 4, color: 'rgba(255,255,255,0.8)' }}>{hold.reason}</div>}
                                </div>
                              }
                            >
                              <>
                                {/* On-hold bar in top task bar area */}
                                <div style={{
                                  position: 'absolute',
                                  left: holdLeft,
                                  width: holdWidth,
                                  height: 12,
                                  background: 'repeating-linear-gradient(45deg, #8c8c8c, #8c8c8c 4px, #e8e8e8 4px, #e8e8e8 8px)',
                                  borderRadius: 2,
                                  cursor: 'pointer',
                                  opacity: isHoldVisible ? 1 : 0.2,
                                  transition: 'opacity 0.2s',
                                  top: 6,
                                  zIndex: 2
                                }} />
                                {/* On-hold bar in bottom baseline bar area */}
                                <div style={{
                                  position: 'absolute',
                                  left: holdLeft,
                                  width: holdWidth,
                                  height: 12,
                                  background: 'repeating-linear-gradient(45deg, #8c8c8c, #8c8c8c 4px, #e8e8e8 4px, #e8e8e8 8px)',
                                  borderRadius: 2,
                                  cursor: 'pointer',
                                  opacity: isHoldVisible ? 1 : 0.2,
                                  transition: 'opacity 0.2s',
                                  top: 20,
                                  zIndex: 2
                                }} />
                              </>
                            </Tooltip>
                          );
                        }
                        return null;
                      })}

                      {/* Second part of split task (after hold period) */}
                      {barStyle.isSplit && parseFloat(barStyle.secondWidth.replace('%', '')) > 0 && (
                        <>
                          {/* Top bar - Actual status bar (second part) */}
                          <div style={{
                            position: 'absolute',
                            left: barStyle.secondLeft,
                            width: barStyle.secondWidth,
                            height: 12,
                            backgroundColor: statusColors[taskStatus], // Use status colors for actual progress
                            borderRadius: 2,
                            cursor: 'pointer',
                            top: 6
                          }} />

                          {/* Bottom bar - Baseline/planned bar (second part, below actual bar) */}
                          <div style={{
                            position: 'absolute',
                            left: barStyle.secondLeft,
                            width: barStyle.secondWidth,
                            height: 12,
                            backgroundColor: isMilestone ? '#722ed1' : '#bfbfbf', // Purple for milestone, grey for baseline/planned bars
                            borderRadius: 2,
                            cursor: 'pointer',
                            top: 20 // Position below the actual bar (6px top + 12px height + 2px gap = 20px)
                          }} />
                        </>
                      )}
                    </div>
                  );
                }
              })}


              {/* Signature Date indicator line */}
              {(() => {
                // Get signature date from project (use startDate as signature date)
                const signatureDate = project.startDate 
                  ? dayjs(project.startDate).format('DD MMM YYYY')
                  : 'Not set';

                return (
                  <Tooltip
                    title={
                      <div>
                        <div style={{ fontWeight: 600, marginBottom: 4 }}>Signature Date</div>
                        <div style={{ fontSize: 12 }}>{signatureDate}</div>
                      </div>
                    }
                    placement="right"
                    mouseEnterDelay={0}
                  >
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: '0%',
                      width: '2px',
                      height: '100%',
                      zIndex: 10,
                      borderLeft: '1px dashed #E23151',
                      opacity: 0.8,
                      cursor: 'pointer',
                      backgroundColor: 'transparent'
                    }}>
                      {/* Signature Date label */}
                      <div style={{
                        position: 'absolute',
                        top: '8px',
                        left: '4px',
                        color: '#E23151',
                        padding: '2px 6px',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        whiteSpace: 'nowrap',
                        zIndex: 11,
                        pointerEvents: 'none'
                      }}>
                        Signature Date
                      </div>
                    </div>
                  </Tooltip>
                );
              })()}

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