import React, { useMemo, useCallback, useRef, useState, useEffect } from 'react';
import { Typography, Tooltip } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { Task, ProjectStage, ProjectDetailData } from '../ProjectDetail';

dayjs.extend(isoWeek);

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

  // Legend filter state - null means show all, otherwise filter by selected type
  type LegendFilterType = 'stage' | 'unassigned' | 'assigned' | 'working' | 'under-review' | 'completed' | 'baseline' | 'rebaselined' | 'milestone' | 'signature' | 'on-hold' | null;
  const [activeLegendFilter, setActiveLegendFilter] = useState<LegendFilterType>(null);

  // Toggle legend filter
  const toggleLegendFilter = (filter: LegendFilterType) => {
    setActiveLegendFilter(prev => prev === filter ? null : filter);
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

  // Generate dynamic timeline weeks based on project dates with ISO week numbers (for timeline section above Gantt)
  // Generate timeline weeks for Gantt chart (8 weeks = 2 months) - keep old structure for Gantt chart below
  const timelineWeeks = useMemo(() => {
    const weeks = [];
    const currentDate = new Date();
    const firstMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const secondMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);

    // Add Pre Kick Off column before Week 1
    weeks.push({
      week: 'Pre Kick Off',
      month: firstMonth.toLocaleDateString('en-US', { month: 'long' })
    });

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

  // Use the same timelineWeeks for top timeline (so columns match)
  const timelineWeeksISO = useMemo(() => {
    // Use the same weeks as timelineWeeks but add date info for calculations
    const currentDate = new Date();
    const firstMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const secondMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);

    const weeks: Array<{ week: string; month: string; startDate: Date; endDate: Date }> = [];
    
    // Add Pre Kick Off column before Week 1
    const kickOffStart = new Date(firstMonth);
    kickOffStart.setDate(kickOffStart.getDate() - 7); // 7 days before first month
    const kickOffEnd = new Date(firstMonth);
    kickOffEnd.setDate(kickOffEnd.getDate() - 1); // 1 day before first month
    weeks.push({
      week: 'Pre Kick Off',
      month: firstMonth.toLocaleDateString('en-US', { month: 'long' }),
      startDate: kickOffStart,
      endDate: kickOffEnd
    });
    
    for (let i = 1; i <= 8; i++) {
      const month = i <= 4 ? firstMonth : secondMonth;
      const monthName = month.toLocaleDateString('en-US', { month: 'long' });
      
      // Calculate week dates (each week is 7 days)
      const weekStart = new Date(firstMonth);
      weekStart.setDate(weekStart.getDate() + (i - 1) * 7);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      
      weeks.push({
        week: `Week ${i}`,
        month: monthName,
        startDate: weekStart,
        endDate: weekEnd
      });
    }

    return weeks;
  }, []);

  // Timeline range for calculations (using first and last week dates)

  // Timeline range for calculations
  const timelineRangeStart: Date = useMemo(() => (
    timelineWeeksISO.length > 0 ? timelineWeeksISO[0].startDate : new Date()
  ), [timelineWeeksISO]);

  const timelineRangeEnd: Date = useMemo(() => (
    timelineWeeksISO.length > 0 ? timelineWeeksISO[timelineWeeksISO.length - 1].endDate : new Date()
  ), [timelineWeeksISO]);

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
  }, [timelineWeeksISO.length]);

  const weekWidthPx = 60; // Fixed week width
  const totalWeeks = Math.max(1, timelineWeeksISO.length);
  const totalWidth = weekWidthPx * totalWeeks;
  const timelineWidthCss = timelineContainerWidth > totalWidth ? '100%' : `${totalWidth}px`;
  const weekWidthCssVar = `${weekWidthPx}px`;

  // Calculate today's position in the timeline
  const todayPosition = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (timelineWeeksISO.length === 0) return 50;

    // Find which week contains today
    const todayWeekIndex = timelineWeeksISO.findIndex(week =>
      today >= week.startDate && today <= week.endDate
    );

    if (todayWeekIndex === -1) {
      // Find closest week
      const todayTime = today.getTime();
      let closestIndex = 0;
      let minDiff = Math.abs(todayTime - timelineWeeksISO[0].startDate.getTime());
      timelineWeeksISO.forEach((week, index) => {
        const diff = Math.abs(todayTime - week.startDate.getTime());
        if (diff < minDiff) {
          minDiff = diff;
          closestIndex = index;
        }
      });
      const weekWidth = 100 / timelineWeeksISO.length;
      return closestIndex * weekWidth + weekWidth / 2;
    }

    const targetWeek = timelineWeeksISO[todayWeekIndex];
    const weekStart = targetWeek.startDate.getTime();
    const weekEnd = targetWeek.endDate.getTime();
    const weekProgress = (today.getTime() - weekStart) / (weekEnd - weekStart);
    const weekWidth = 100 / timelineWeeksISO.length;
    return todayWeekIndex * weekWidth + weekProgress * weekWidth;
  }, [timelineWeeksISO]);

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
  // Timeline has 9 columns: Pre Kick Off (index 0) + Week 1-8 (index 1-8)
  const getTaskBarStyle = (task: Task) => {
    // Use task ID to determine week position (for demo purposes)
    const taskId = parseInt(task.id.split('-')[1]);
    // Allow some tasks to start at Pre Kick Off (week 0) - tasks with ID divisible by 5
    const startsInPreKickOff = taskId % 5 === 0;
    const startWeek = startsInPreKickOff ? 0 : (taskId % 8) + 1; // 0 = Pre Kick Off, 1-8 = Weeks
    const duration = Math.max(1, Math.min(3, (taskId % 3) + 1)); // 1-3 weeks duration

    // Calculate base position based on 9 columns (Pre Kick Off + 8 weeks)
    let left = (startWeek / 9) * 100;
    let width = (duration / 9) * 100;
    let isSplit = false;
    let secondLeft = 0;
    let secondWidth = 0;

    // Check if task overlaps with on-hold periods and split if needed
    // Completed tasks stay in their original position (not split)
    if (holdPeriodPositions.length > 0 && !task.completed) {
      // Calculate task's date range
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
          
          // Split the task: part before hold and part after hold
          if (taskStartDate < holdStart && taskEndDate > holdEnd) {
            // Task spans across the hold period - split into two parts
            isSplit = true;
            // First part: from task start to hold start
            left = Math.max(0, taskStartPercent);
            width = Math.max(0, holdStartPercent - taskStartPercent);
            // Second part: from hold end to task end
            secondLeft = Math.max(0, holdEndPercent);
            secondWidth = Math.max(0, taskEndPercent - holdEndPercent);
          } else if (taskStartDate >= holdStart && taskStartDate <= holdEnd) {
            // Task starts during hold - only show part after hold
            left = Math.max(0, holdEndPercent);
            width = Math.max(0, taskEndPercent - holdEndPercent);
          } else if (taskEndDate > holdStart && taskEndDate <= holdEnd) {
            // Task ends during hold - only show part before hold
            left = Math.max(0, taskStartPercent);
            width = Math.max(0, holdStartPercent - taskStartPercent);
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

      rebaselinedLeft = (rebaselinedStartWeek / 9) * 100;
      rebaselinedWidth = (rebaselinedDuration / 9) * 100;
    }

    return {
      left: `${Math.max(0, left)}%`,
      width: `${Math.min(width, 100 - left)}%`,
      isSplit,
      secondLeft: isSplit ? `${Math.max(0, secondLeft)}%` : '0%',
      secondWidth: isSplit ? `${Math.min(secondWidth, 100 - secondLeft)}%` : '0%',
      isRebaselined,
      rebaselinedLeft: `${Math.max(0, rebaselinedLeft)}%`,
      rebaselinedWidth: `${Math.min(rebaselinedWidth, 100 - rebaselinedLeft)}%`,
      startsInPreKickOff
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
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: '6px',
        flexWrap: 'wrap'
      }}>
        {/* Legend - Clickable Filters */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginRight: 'auto',
          flexWrap: 'wrap'
        }}>
          <div 
            onClick={() => toggleLegendFilter('stage')}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8, 
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              backgroundColor: activeLegendFilter === 'stage' ? '#e6f7ff' : 'transparent',
              border: activeLegendFilter === 'stage' ? '1px solid #1890ff' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ width: 16, height: 8, backgroundColor: '#096dd9', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px', color: activeLegendFilter === 'stage' ? '#1890ff' : undefined }}>Stage Progress</Text>
          </div>
          <div 
            onClick={() => toggleLegendFilter('unassigned')}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8, 
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              backgroundColor: activeLegendFilter === 'unassigned' ? '#fafafa' : 'transparent',
              border: activeLegendFilter === 'unassigned' ? '1px solid #C2C2C2' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ width: 16, height: 8, backgroundColor: '#C2C2C2', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px', color: activeLegendFilter === 'unassigned' ? '#595959' : undefined }}>Unassigned</Text>
          </div>
          <div 
            onClick={() => toggleLegendFilter('assigned')}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8, 
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              backgroundColor: activeLegendFilter === 'assigned' ? '#f6ffed' : 'transparent',
              border: activeLegendFilter === 'assigned' ? '1px solid #52c41a' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ width: 16, height: 8, backgroundColor: '#DAF1D5', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px', color: activeLegendFilter === 'assigned' ? '#52c41a' : undefined }}>Assigned</Text>
          </div>
          <div 
            onClick={() => toggleLegendFilter('working')}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8, 
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              backgroundColor: activeLegendFilter === 'working' ? '#e6f7ff' : 'transparent',
              border: activeLegendFilter === 'working' ? '1px solid #1890ff' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ width: 16, height: 8, backgroundColor: '#D0E4FF', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px', color: activeLegendFilter === 'working' ? '#1890ff' : undefined }}>Working</Text>
          </div>
          <div 
            onClick={() => toggleLegendFilter('under-review')}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8, 
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              backgroundColor: activeLegendFilter === 'under-review' ? '#fffbe6' : 'transparent',
              border: activeLegendFilter === 'under-review' ? '1px solid #faad14' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ width: 16, height: 8, backgroundColor: '#FAF1CE', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px', color: activeLegendFilter === 'under-review' ? '#d48806' : undefined }}>Under Review</Text>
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
            onClick={() => toggleLegendFilter('baseline')}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8, 
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              backgroundColor: activeLegendFilter === 'baseline' ? '#fafafa' : 'transparent',
              border: activeLegendFilter === 'baseline' ? '1px solid #bfbfbf' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ width: 16, height: 8, backgroundColor: '#bfbfbf', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px', color: activeLegendFilter === 'baseline' ? '#595959' : undefined }}>Baseline</Text>
          </div>
          <div 
            onClick={() => toggleLegendFilter('rebaselined')}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8, 
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              backgroundColor: activeLegendFilter === 'rebaselined' ? '#fff7e6' : 'transparent',
              border: activeLegendFilter === 'rebaselined' ? '1px solid #fa8c16' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ width: 16, height: 8, backgroundColor: '#fa8c16', borderRadius: 2 }} />
            <Text style={{ fontSize: '12px', color: activeLegendFilter === 'rebaselined' ? '#fa8c16' : undefined }}>Rebaselined</Text>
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
              width: 18,
              height: 18,
                      borderRadius: '50%',
              backgroundColor: '#E23151',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
                      justifyContent: 'center',
              fontSize: '11px',
              fontWeight: 'bold'
            }}>S</div>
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
                    <Text style={{ fontSize: '12px', fontWeight: 'bold', color: '#262626', display: 'block', marginBottom: '4px' }}>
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
                  // Check if stage should be visible based on filter
                  const isStageVisible = !activeLegendFilter || activeLegendFilter === 'stage';
                  
                  // Stage progress bar - shows completion percentage
                  return (
                    <div key={item.id} style={{
                      position: 'absolute',
                      top: index * 40,
                      left: 0,
                      right: 0,
                      height: 40,
                      display: 'flex',
                      alignItems: 'center',
                      opacity: isStageVisible ? 1 : 0.15,
                      transition: 'opacity 0.2s'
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
                  const isMilestone = isMilestoneChecklist(item.task!);
                  
                  // Determine if this task should be visible based on active filter
                  const isTaskVisible = (() => {
                    if (!activeLegendFilter) return true; // No filter, show all
                    
                    // Map filter to task status
                    const statusMap: Record<string, string> = {
                      'unassigned': 'unassigned',
                      'assigned': 'accepted',
                      'working': 'working',
                      'under-review': 'under-review',
                      'completed': 'completed'
                    };
                    
                    if (activeLegendFilter === 'milestone') return isMilestone;
                    if (activeLegendFilter === 'signature') return barStyle.startsInPreKickOff;
                    if (activeLegendFilter === 'baseline') return true; // Show all tasks for baseline filter
                    if (activeLegendFilter === 'rebaselined') return barStyle.isRebaselined;
                    if (activeLegendFilter === 'stage') return false; // Tasks hidden when stage filter active
                    if (activeLegendFilter === 'on-hold') return false; // Tasks hidden when on-hold filter active
                    
                    // Status-based filters
                    const mappedStatus = statusMap[activeLegendFilter];
                    if (mappedStatus) return taskStatus === mappedStatus;
                    
                    return true;
                  })();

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
                      gap: 2,
                      opacity: isTaskVisible ? 1 : 0.15,
                      transition: 'opacity 0.2s'
                    }}>
                      {/* Signature Date indicator for tasks starting in Pre Kick Off */}
                      {barStyle.startsInPreKickOff && parseFloat(barStyle.width.replace('%', '')) > 0 && (
                        <Tooltip title="Starts from Signature Date">
                          <div style={{
                            position: 'absolute',
                            left: barStyle.left,
                            top: 0,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '2px',
                            fontSize: '10px',
                            color: '#E23151',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            zIndex: 5
                          }}>
                            <span style={{
                              width: '18px',
                              height: '18px',
                              borderRadius: '50%',
                              backgroundColor: '#E23151',
                              color: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '11px',
                              fontWeight: 'bold'
                            }}>S</span>
                          </div>
                        </Tooltip>
                      )}

                      {/* Top bar - Actual status bar (first part) */}
                      {parseFloat(barStyle.width.replace('%', '')) > 0 && (
                        <div style={{
                          position: 'absolute',
                          left: barStyle.left,
                          width: barStyle.width,
                          height: 12,
                          backgroundColor: isMilestone ? '#722ed1' : statusColors[taskStatus], // Purple for milestone checklists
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
                          backgroundColor: isMilestone ? '#722ed1' : '#bfbfbf', // Purple for milestone checklists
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

                      {/* Second part of split task (after hold period) */}
                      {barStyle.isSplit && parseFloat(barStyle.secondWidth.replace('%', '')) > 0 && (
                        <>
                          {/* Top bar - Actual status bar (second part) */}
                          <div style={{
                            position: 'absolute',
                            left: barStyle.secondLeft,
                            width: barStyle.secondWidth,
                            height: 12,
                            backgroundColor: isMilestone ? '#722ed1' : statusColors[taskStatus], // Purple for milestone checklists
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
                            backgroundColor: isMilestone ? '#722ed1' : '#bfbfbf', // Purple for milestone checklists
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

              {/* Hold Period Overlays - Full height, on top of task bars */}
              {holdPeriodPositions.length > 0 && holdPeriodPositions.map((hold) => {
                // Check if hold periods should be highlighted based on filter
                const isHoldVisible = !activeLegendFilter || activeLegendFilter === 'on-hold';
                const timelineHeight = Math.max(timelineData.length * 40, 200);
                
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
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    opacity: isHoldVisible ? 1 : 0.2,
                    transition: 'opacity 0.2s',
                    left: hold.left,
                    width: hold.width,
                    height: timelineHeight,
                    background: 'repeating-linear-gradient(45deg, rgba(140, 140, 140, 0.6), rgba(140, 140, 140, 0.6) 4px, rgba(232, 232, 232, 0.6) 4px, rgba(232, 232, 232, 0.6) 8px)',
                    borderLeft: '3px solid #8c8c8c',
                    borderRight: '3px solid #8c8c8c',
                    zIndex: 15, // Higher than task bars to be on top
                    cursor: 'pointer',
                    pointerEvents: 'auto',
                    boxSizing: 'border-box'
                  }} />
                </Tooltip>
              );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GanttView; 