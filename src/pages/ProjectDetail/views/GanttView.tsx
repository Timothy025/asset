import React, { useMemo, useCallback, useRef, useState, useEffect } from 'react';
import { Typography, Tooltip, Collapse } from 'antd';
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
  // State for milestone accordion
  const [milestoneAccordionExpanded, setMilestoneAccordionExpanded] = useState<string[]>(['milestone-gantt']);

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

  // Generate dynamic timeline weeks based on project dates with ISO week numbers (for timeline section above Gantt)
  // Generate timeline weeks for Gantt chart (8 weeks = 2 months) - keep old structure for Gantt chart below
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

  // Use the same timelineWeeks for top timeline (so columns match)
  const timelineWeeksISO = useMemo(() => {
    // Use the same weeks as timelineWeeks but add date info for calculations
    const currentDate = new Date();
    const firstMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const secondMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);

    const weeks: Array<{ week: string; month: string; startDate: Date; endDate: Date }> = [];
    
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

  // Calculate milestone positions for top milestone Gantt chart
  const milestoneGanttData = useMemo(() => {
    const milestoneNames = [
      'Signature Date',
      'Time to ground',
      'Awaiting',
      'Time to market',
      'Commissioned'
    ];

    // Helper to calculate milestone date from rules
    const calculateMilestoneDate = (milestone: any): string | null => {
      if (milestone.calculatedDate) return milestone.calculatedDate;
      if (milestone.date) return milestone.date;
      
      if (milestone.dateType === 'signature-date') {
        let calculatedDate = project.startDate;
        if (milestone.offsetDirection && milestone.offsetDays != null && calculatedDate) {
          const baseDate = dayjs(calculatedDate);
          calculatedDate = milestone.offsetDirection === 'after'
            ? baseDate.add(milestone.offsetDays, 'day').format('YYYY-MM-DD')
            : baseDate.subtract(milestone.offsetDays, 'day').format('YYYY-MM-DD');
        }
        return calculatedDate;
      }
      
      return project.startDate;
    };

    return milestoneNames.map((name, index) => {
      // Find matching milestone from project data
      const projectMilestone = project.milestoneHistory?.find(m => 
        m.name?.toLowerCase() === name.toLowerCase() || 
        m.condition?.toLowerCase() === name.toLowerCase()
      );

      let milestoneDate: string | null = null;
      let endDate: string | null = null;
      let progress = 0;

      if (projectMilestone) {
        milestoneDate = calculateMilestoneDate(projectMilestone);
        endDate = projectMilestone.endDate || null;
        
        // Calculate progress based on today vs milestone date
        if (milestoneDate) {
          const today = dayjs();
          const start = dayjs(project.startDate || milestoneDate);
          const end = endDate ? dayjs(endDate) : dayjs(milestoneDate).add(30, 'day');
          const total = end.diff(start, 'day');
          const elapsed = today.diff(start, 'day');
          progress = Math.min(100, Math.max(0, (elapsed / total) * 100));
        }
      } else {
        // Default positions if milestone not found
        const defaultWeeks = [
          { start: 1, end: 3, progress: 100 },
          { start: 1, end: 5, progress: 55 },
          { start: 2, end: 6, progress: 30 },
          { start: 3, end: 7, progress: 20 },
          { start: 4, end: 8, progress: 10 }
        ];
        const defaultWeek = defaultWeeks[index];
        
        // Calculate dates from week numbers
        const firstWeekStart = timelineWeeksISO[0]?.startDate || new Date();
        milestoneDate = dayjs(firstWeekStart).add((defaultWeek.start - 1) * 7, 'day').format('YYYY-MM-DD');
        endDate = dayjs(firstWeekStart).add((defaultWeek.end - 1) * 7, 'day').format('YYYY-MM-DD');
        progress = defaultWeek.progress;
      }

      // Calculate week positions
      const milestoneDateObj = milestoneDate ? dayjs(milestoneDate).toDate() : new Date();
      const endDateObj = endDate ? dayjs(endDate).toDate() : dayjs(milestoneDateObj).add(30, 'day').toDate();
      
      const timelineStart = timelineWeeksISO[0]?.startDate || new Date();
      const timelineEnd = timelineWeeksISO[timelineWeeksISO.length - 1]?.endDate || new Date();
      const totalDays = (timelineEnd.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24);
      const startDays = (milestoneDateObj.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24);
      const endDays = (endDateObj.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24);
      
      const startWeek = Math.max(1, Math.min(8, Math.ceil((startDays / totalDays) * 8)));
      const endWeek = Math.max(1, Math.min(8, Math.ceil((endDays / totalDays) * 8)));

      // Calculate baseline dates (use milestone date as baseline start, add duration for end)
      const baselineStartDate = milestoneDate;
      const baselineEndDate = endDate || (milestoneDate ? dayjs(milestoneDate).add(30, 'day').format('YYYY-MM-DD') : null);
      
      // Calculate actual dates (can be same as baseline for now, or use actual dates if available)
      const actualStartDate = milestoneDate;
      const actualEndDate = endDate || (milestoneDate ? dayjs(milestoneDate).add(25, 'day').format('YYYY-MM-DD') : null); // Slightly different for demo
      
      // Calculate positions for baseline and actual bars
      const baselineStartDateObj = baselineStartDate ? dayjs(baselineStartDate).toDate() : milestoneDateObj;
      const baselineEndDateObj = baselineEndDate ? dayjs(baselineEndDate).toDate() : endDateObj;
      const actualStartDateObj = actualStartDate ? dayjs(actualStartDate).toDate() : milestoneDateObj;
      const actualEndDateObj = actualEndDate ? dayjs(actualEndDate).toDate() : endDateObj;
      
      const baselineStartDays = (baselineStartDateObj.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24);
      const baselineEndDays = (baselineEndDateObj.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24);
      const actualStartDays = (actualStartDateObj.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24);
      const actualEndDays = (actualEndDateObj.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24);
      
      const baselineLeft = (baselineStartDays / totalDays) * 100;
      const baselineWidth = ((baselineEndDays - baselineStartDays) / totalDays) * 100;
      const actualLeft = (actualStartDays / totalDays) * 100;
      const actualWidth = ((actualEndDays - actualStartDays) / totalDays) * 100;

      return {
        name,
        baselineLeft: `${Math.max(0, Math.min(100, baselineLeft))}%`,
        baselineWidth: `${Math.max(0, Math.min(100 - baselineLeft, baselineWidth))}%`,
        actualLeft: `${Math.max(0, Math.min(100, actualLeft))}%`,
        actualWidth: `${Math.max(0, Math.min(100 - actualLeft, actualWidth))}%`,
        milestoneDate,
        endDate,
        projectMilestone // Store the milestone data for tooltip
      };
    });
  }, [project.milestoneHistory, project.startDate, timelineWeeksISO, stageLabels]);

  // Helper function to get mock rules for milestones without project data
  const getMockMilestoneRules = (milestoneName: string, milestoneDate?: string | null, endDate?: string | null): React.ReactNode => {
    const mockRules: Record<string, any> = {
      'Signature Date': {
        dateType: 'signature-date',
        offsetDirection: null,
        offsetDays: null,
        duration: 0,
        endDate: null,
        linkedStageKeys: [],
        linkedSubStageIds: [],
        date: milestoneDate || null,
        calculatedDate: milestoneDate || null
      },
      'Time to ground': {
        dateType: 'signature-date',
        offsetDirection: 'after',
        offsetDays: 30,
        duration: 60,
        endDate: endDate || null,
        linkedStageKeys: ['executive-project'],
        linkedSubStageIds: [],
        date: milestoneDate || null,
        calculatedDate: milestoneDate || null
      },
      'Awaiting': {
        dateType: 'start-date',
        startDateSource: 'actual',
        offsetDirection: 'after',
        offsetDays: 45,
        duration: 30,
        endDate: endDate || null,
        linkedStageKeys: ['permitting'],
        linkedSubStageIds: [],
        date: milestoneDate || null,
        calculatedDate: milestoneDate || null
      },
      'Time to market': {
        dateType: 'start-date',
        startDateSource: 'planned',
        offsetDirection: 'after',
        offsetDays: 90,
        duration: 45,
        endDate: endDate || null,
        linkedStageKeys: ['in-installation'],
        linkedSubStageIds: [],
        date: milestoneDate || null,
        calculatedDate: milestoneDate || null
      },
      'Commissioned': {
        dateType: 'signature-date',
        offsetDirection: 'after',
        offsetDays: 180,
        duration: 0,
        endDate: null,
        linkedStageKeys: [],
        linkedSubStageIds: [],
        date: milestoneDate || null,
        calculatedDate: milestoneDate || null
      }
    };

    const mockMilestone = mockRules[milestoneName];
    if (!mockMilestone) {
      return <div>No milestone rules configured</div>;
    }

    return formatMilestoneRules(mockMilestone);
  };

  // Helper function to format milestone rules for tooltip
  const formatMilestoneRules = (milestone: any): React.ReactNode => {
    if (!milestone) return 'No milestone data available';
    
    const rules: React.ReactNode[] = [];
    
    // Start date rule
    if (milestone.dateType === 'signature-date') {
      if (milestone.offsetDirection && milestone.offsetDays != null) {
        const direction = milestone.offsetDirection === 'after' ? 'after' : 'before';
        rules.push(
          <div key="start-rule" style={{ marginBottom: '4px' }}>
            <span style={{ fontWeight: '600' }}>Start Rule:</span> Starts {direction} {milestone.offsetDays} day{milestone.offsetDays === 1 ? '' : 's'} from project signature date
          </div>
        );
      } else {
        rules.push(
          <div key="start-rule" style={{ marginBottom: '4px' }}>
            <span style={{ fontWeight: '600' }}>Start Rule:</span> Starts on project signature date
          </div>
        );
      }
    } else if (milestone.dateType === 'start-date') {
      const sourceLabel = milestone.startDateSource === 'planned' ? 'planned' : 'actual';
      if (milestone.offsetDirection && milestone.offsetDays != null) {
        const direction = milestone.offsetDirection === 'after' ? 'after' : 'before';
        rules.push(
          <div key="start-rule" style={{ marginBottom: '4px' }}>
            <span style={{ fontWeight: '600' }}>Start Rule:</span> Starts {direction} {milestone.offsetDays} day{milestone.offsetDays === 1 ? '' : 's'} from project {sourceLabel} start date
          </div>
        );
      } else {
        rules.push(
          <div key="start-rule" style={{ marginBottom: '4px' }}>
            <span style={{ fontWeight: '600' }}>Start Rule:</span> Starts on project {sourceLabel} start date
          </div>
        );
      }
    } else if (milestone.date) {
      rules.push(
        <div key="start-rule" style={{ marginBottom: '4px' }}>
          <span style={{ fontWeight: '600' }}>Start Date:</span> {dayjs(milestone.date).format('DD MMM YYYY')}
        </div>
      );
    }
    
    // Calculated date
    if (milestone.calculatedDate && milestone.calculatedDate !== milestone.date) {
      rules.push(
        <div key="calculated-date" style={{ marginBottom: '4px', color: '#666' }}>
          <span style={{ fontWeight: '600' }}>Calculated Date:</span> {dayjs(milestone.calculatedDate).format('DD MMM YYYY')}
        </div>
      );
    }
    
    // End date rule
    if (milestone.duration) {
      rules.push(
        <div key="duration" style={{ marginBottom: '4px' }}>
          <span style={{ fontWeight: '600' }}>Duration:</span> {milestone.duration} day{milestone.duration === 1 ? '' : 's'}
        </div>
      );
    }
    
    if (milestone.endDate) {
      rules.push(
        <div key="end-date" style={{ marginBottom: '4px' }}>
          <span style={{ fontWeight: '600' }}>End Date:</span> {dayjs(milestone.endDate).format('DD MMM YYYY')}
        </div>
      );
    }
    
    // Linked stages
    if (milestone.linkedStageKeys && milestone.linkedStageKeys.length > 0) {
      const stageNames = milestone.linkedStageKeys.map((key: ProjectStage) => stageLabels[key] || key).join(', ');
      rules.push(
        <div key="linked-stages" style={{ marginBottom: '4px', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
          <span style={{ fontWeight: '600' }}>Completion Trigger:</span> Linked to stages: {stageNames}
        </div>
      );
    }
    
    // Linked checklists
    if (milestone.linkedSubStageIds && milestone.linkedSubStageIds.length > 0) {
      rules.push(
        <div key="linked-checklists" style={{ marginBottom: '4px', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
          <span style={{ fontWeight: '600' }}>Completion Trigger:</span> Linked to {milestone.linkedSubStageIds.length} checklist{milestone.linkedSubStageIds.length === 1 ? '' : 's'}
        </div>
      );
    }
    
    // Status
    if (milestone.status) {
      rules.push(
        <div key="status" style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
          <span style={{ fontWeight: '600' }}>Status:</span> {milestone.status === 'completed' ? 'Completed' : milestone.status === 'delayed' ? 'Delayed' : 'On Track'}
        </div>
      );
    }
    
    return rules.length > 0 ? <div>{rules}</div> : <div>No rules configured</div>;
  };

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

      {/* Top Milestone Gantt Chart - Accordion */}
      <Collapse
        activeKey={milestoneAccordionExpanded}
        onChange={(keys) => setMilestoneAccordionExpanded(Array.isArray(keys) ? keys : [keys])}
        style={{ marginBottom: '16px' }}
        items={[
          {
            key: 'milestone-gantt',
            label: <Text strong style={{ fontSize: '14px' }}>Milestone Gantt</Text>,
            children: (
              <div style={{ 
                border: '1px solid #f0f0f0', 
                borderRadius: '4px', 
                backgroundColor: 'white',
                overflow: 'hidden'
              }}>
        <div style={{ display: 'flex', overflow: 'auto' }}>
          {/* Left Panel - Milestone Labels */}
          <div style={{
            width: 300,
            borderRight: '1px solid #f0f0f0',
            backgroundColor: 'white',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* Milestone Header */}
            <div style={{
              padding: '12px 16px',
              borderBottom: '1px solid #f0f0f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '60px'
            }}>
              <Text strong style={{ fontSize: '14px' }}>Milestone</Text>
            </div>

            {/* Milestone Rows */}
            <div style={{ flex: 1 }}>
              {[
                'Signature Date',
                'Time to ground',
                'Awaiting',
                'Time to market',
                'Commissioned'
              ].map((milestoneName, index) => (
                <div key={milestoneName} style={{
                  height: 40,
                  borderBottom: index < 4 ? '1px solid #f0f0f0' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 16px',
                  backgroundColor: '#fafafa'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                    <div style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: '#52c41a'
                    }} />
                    <Text style={{ fontSize: '13px', flex: 1 }}>
                      {index + 1}. {milestoneName}
                    </Text>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel - Milestone Timeline */}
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

            {/* Milestone Bars */}
            <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
              <div style={{ position: 'relative', height: '200px' }}>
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

                {/* Milestone bars - Baseline and Actual */}
                {milestoneGanttData.map((milestone, index) => {
                  const tooltipContent = milestone.projectMilestone 
                    ? formatMilestoneRules(milestone.projectMilestone)
                    : getMockMilestoneRules(milestone.name, milestone.milestoneDate, milestone.endDate);
                  
                  return (
                    <div key={milestone.name} style={{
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
                      {/* Top bar - Actual bar (blue) */}
                      <Tooltip
                        title={
                          <div style={{ fontSize: '12px', lineHeight: '1.6', maxWidth: '300px' }}>
                            <div style={{ fontWeight: 'bold', fontSize: '13px', marginBottom: '8px', color: '#fff' }}>
                              {milestone.name} - Actual
                            </div>
                            <div style={{ color: '#fff' }}>
                              {tooltipContent}
                            </div>
                          </div>
                        }
                        placement="top"
                        overlayStyle={{ maxWidth: '350px' }}
                      >
                        <div style={{
                          position: 'absolute',
                          left: milestone.actualLeft,
                          width: milestone.actualWidth,
                          height: 12,
                          backgroundColor: '#1890ff',
                          borderRadius: 2,
                          cursor: 'pointer',
                          top: 6
                        }} />
                      </Tooltip>

                      {/* Bottom bar - Baseline bar (grey) */}
                      <Tooltip
                        title={
                          <div style={{ fontSize: '12px', lineHeight: '1.6', maxWidth: '300px' }}>
                            <div style={{ fontWeight: 'bold', fontSize: '13px', marginBottom: '8px', color: '#fff' }}>
                              {milestone.name} - Baseline
                            </div>
                            <div style={{ color: '#fff' }}>
                              {tooltipContent}
                            </div>
                          </div>
                        }
                        placement="bottom"
                        overlayStyle={{ maxWidth: '350px' }}
                      >
                        <div style={{
                          position: 'absolute',
                          left: milestone.baselineLeft,
                          width: milestone.baselineWidth,
                          height: 12,
                          backgroundColor: '#bfbfbf',
                          borderRadius: 2,
                          cursor: 'pointer',
                          top: 20 // Position below the actual bar (6px top + 12px height + 2px gap = 20px)
                        }} />
                      </Tooltip>
                    </div>
                  );
                })}

                {/* Horizontal grid lines */}
                {[0, 1, 2, 3, 4].map((index) => (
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
            )
          }
        ]}
      />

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

                      {/* Bottom bar - Baseline/planned bar (below actual bar) */}
                      <div style={{
                        position: 'absolute',
                        left: barStyle.left,
                        width: barStyle.width,
                        height: 12,
                        backgroundColor: '#bfbfbf',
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

              {/* Milestone markers - Round circles with numbers in stage bars and task/checklist bars */}
              {(() => {
                // Get unique milestones with their index numbers
                const uniqueMilestones = milestonePositions
                  .filter((milestone, index, self) => {
                    // Remove duplicates - same milestone ID and row index
                    return index === self.findIndex(m => 
                      m.id === milestone.id && m.rowIndex === milestone.rowIndex
                    );
                  });
                
                // Create a map of milestone IDs to their index numbers (based on order in milestoneHistory)
                const milestoneIndexMap = new Map<string, number>();
                if (project.milestoneHistory) {
                  project.milestoneHistory.forEach((milestone, index) => {
                    milestoneIndexMap.set(milestone.id, index + 1);
                  });
                }
                
                return uniqueMilestones.map((milestone, milestoneIdx) => {
                  if (!milestone) return null;
                  const timelineItem = timelineData[milestone.rowIndex];
                  if (!timelineItem) return null;
                  
                  // Get milestone index number
                  const milestoneIndex = milestoneIndexMap.get(milestone.id) || milestoneIdx + 1;
                  
                  // Determine vertical position and bar dimensions based on item type
                  let topOffset = 0;
                  let barLeft = '0%';
                  let barWidth = '0%';
                  
                  if (timelineItem.type === 'stage') {
                    // Position inside the stage progress bar (20px height, centered in 40px row)
                    topOffset = milestone.rowIndex * 40 + 10 + 10 - 9; // Center of the 20px progress bar, adjusted for 18px circle
                    const progressPercent = timelineItem.progress || 0;
                    barLeft = '0%';
                    barWidth = `${progressPercent}%`;
                  } else {
                    // Position inside the task bar (12px height, positioned at top: 6px in 40px row)
                    topOffset = milestone.rowIndex * 40 + 6 + 6 - 9; // Center of the 12px task bar, adjusted for 18px circle
                    const taskBarStyle = getTaskBarStyle(timelineItem.task!);
                    barLeft = taskBarStyle.left;
                    barWidth = taskBarStyle.width;
                  }
                  
                  // Parse milestone left position as percentage
                  const milestoneLeftPercent = parseFloat(milestone.left.replace('%', ''));
                  const barLeftPercent = parseFloat(barLeft.replace('%', ''));
                  const barWidthPercent = parseFloat(barWidth.replace('%', ''));
                  const barRightPercent = barLeftPercent + barWidthPercent;
                  
                  // Only show milestone if it's within the bar's date range
                  if (milestoneLeftPercent < barLeftPercent || milestoneLeftPercent > barRightPercent) {
                    return null;
                  }
                  
                  // Ensure milestone is positioned inside the bar
                  const iconLeftPercent = Math.max(
                    barLeftPercent + 1, // Leave 1% margin from left edge
                    Math.min(milestoneLeftPercent, barRightPercent - 1) // Leave 1% margin from right edge
                  );
                
                  return (
                    <Tooltip
                      key={`${milestone.id}-${milestone.rowIndex}-${milestoneIdx}`}
                      title={`Milestone ${milestoneIndex}: ${milestone.name} - ${milestone.formattedDate}`}
                      placement="top"
                    >
                      <div
                        style={{
                          position: 'absolute',
                          left: `${iconLeftPercent}%`, // Constrained to be within bar
                          top: `${topOffset}px`, // Centered vertically in the bar
                          width: '18px',
                          height: '18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transform: 'translateX(-50%)', // Center the circle horizontally on the milestone date
                          cursor: 'pointer',
                          borderRadius: '50%',
                          backgroundColor: '#722ed1',
                          color: '#fff',
                          fontSize: 11,
                          fontWeight: 600,
                          boxShadow: '0 0 0 2px #fff',
                          zIndex: 20, // Above the bars
                          pointerEvents: 'auto'
                        }}
                      >
                        {milestoneIndex}
                      </div>
                    </Tooltip>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GanttView; 