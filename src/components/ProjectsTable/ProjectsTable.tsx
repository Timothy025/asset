import React, { useMemo, useState } from 'react';
import { Table, Typography, Tag, Progress, Avatar, Button, Tooltip, Switch } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faChartBar, faCheck, faCheckDouble, faHourglassStart, faFlag } from '@fortawesome/free-solid-svg-icons';
import { ProjectData } from '../../components/ProjectsList/ProjectsList';
import { ProjectStage } from '../../pages/ProjectDetail/ProjectDetail';
import useLocalStorage from '../../hooks/useLocalStorage';
import dayjs from 'dayjs';

const { Text, Title } = Typography;

interface ProjectsTableProps {
  projects: ProjectData[];
  onProjectClick: (project: ProjectData) => void;
  // Filter props
  searchTerm?: string;
  onSearchChange?: (value: string) => void;
  projectNameFilter?: string[];
  onProjectNameFilterChange?: (value: string[]) => void;
  assigneeFilter?: string;
  onAssigneeFilterChange?: (value: string) => void;
  chargerFilter?: string[];
  onChargerFilterChange?: (value: string[]) => void;
  statusFilter?: string;
  onStatusFilterChange?: (value: string) => void;
  programFilter?: string;
  onProgramFilterChange?: (value: string) => void;
  onResetFilters: () => void;
  // Enhanced table filters
  onTableFilterChange?: (filters: any) => void;
  tableFilters?: any;
  // Drafts tab flag
  isDraftsOnly?: boolean;
}

interface ProjectTimelineProps {
  project: ProjectData;
}

interface ProjectGanttChartProps {
  project: ProjectData;
  timelineDates: Date[];
  todayPosition: number;
}

interface TableProjectData extends ProjectData {
  key: string;
}

const ProjectGanttChart: React.FC<ProjectGanttChartProps> = ({ project, timelineDates, todayPosition }) => {
  // Calculate project bar position and width
  const getProjectBarStyle = () => {
    const projectStart = project.actualStart ? new Date(project.actualStart) :
      project.plannedStart ? new Date(project.plannedStart) : timelineDates[0];
    const projectEnd = project.actualEnd ? new Date(project.actualEnd) :
      project.plannedEnd ? new Date(project.plannedEnd) : timelineDates[timelineDates.length - 1];

    const timelineStart = timelineDates[0];
    const timelineEnd = timelineDates[timelineDates.length - 1];

    const totalDays = (timelineEnd.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24);
    const startOffset = Math.max(0, (projectStart.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));
    const duration = Math.max(1, (projectEnd.getTime() - projectStart.getTime()) / (1000 * 60 * 60 * 24));

    const left = (startOffset / totalDays) * 100;
    const width = (duration / totalDays) * 100;

    return {
      left: `${Math.max(0, left)}%`,
      width: `${Math.min(width, 100 - left)}%`
    };
  };

  const getStatusColor = () => {
    switch (project.status) {
      case 'on-track': return '#52c41a';
      case 'at-risk': return '#faad14';
      case 'delayed': return '#ff4d4f';
      case 'completed': return '#1890ff';
      default: return '#d9d9d9';
    }
  };

  const barStyle = getProjectBarStyle();

  return (
    <div style={{
      position: 'relative',
      height: '40px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      gap: '2px'
    }}>
      {/* Top bar - Actual status bar */}
      <div style={{
        position: 'absolute',
        left: barStyle.left,
        width: barStyle.width,
        height: '12px',
        backgroundColor: getStatusColor(),
        borderRadius: '2px',
        cursor: 'pointer',
        border: '1px solid #d9d9d9',
        top: '6px'
      }} />

      {/* Bottom bar - Baseline/planned bar */}
      <div style={{
        position: 'absolute',
        left: barStyle.left,
        width: barStyle.width,
        height: '12px',
        backgroundColor: '#f0f0f0',
        borderRadius: '2px',
        cursor: 'pointer',
        border: '1px solid #d9d9d9',
        bottom: '6px'
      }} />
    </div>
  );
};

const ProjectGanttTimeline: React.FC<ProjectTimelineProps> = ({ project }) => {
  // Calculate overall project progress
  const calculateOverallProgress = () => {
    const stages = Object.values(project.stages);
    const completedStages = stages.filter(stage => stage === 'completed').length;
    return Math.round((completedStages / stages.length) * 100);
  };

  // Calculate baseline progress (mock data - in real app this would come from project data)
  const calculateBaselineProgress = () => {
    const projectStart = project.plannedStart ? new Date(project.plannedStart) : new Date();
    const projectEnd = project.plannedEnd ? new Date(project.plannedEnd) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const currentDate = new Date();

    const totalDuration = projectEnd.getTime() - projectStart.getTime();
    const elapsedDuration = currentDate.getTime() - projectStart.getTime();

    return Math.max(0, Math.min(100, Math.round((elapsedDuration / totalDuration) * 100)));
  };

  // Calculate milestone positions on timeline (using mock data)
  const getMilestonePositions = () => {
    if (!project.plannedStart || !project.plannedEnd) return [];

    const projectStart = new Date(project.plannedStart);
    const projectEnd = new Date(project.plannedEnd);
    const today = new Date();

    const totalDays = Math.max(1, (projectEnd.getTime() - projectStart.getTime()) / (1000 * 60 * 60 * 24));

    // Mock milestone names
    const milestoneNames = [
      'Site Preparation Complete',
      'Installation Started',
      'Testing & Commissioning'
    ];

    // Generate mock milestone data - 3 milestones per project
    const mockMilestones = [
      {
        name: milestoneNames[0],
        date: new Date(projectStart.getTime() + (totalDays * 0.3 * 24 * 60 * 60 * 1000)) // 30% through timeline
      },
      {
        name: milestoneNames[1],
        date: new Date(projectStart.getTime() + (totalDays * 0.6 * 24 * 60 * 60 * 1000)) // 60% through timeline
      },
      {
        name: milestoneNames[2],
        date: new Date(projectStart.getTime() + (totalDays * 0.85 * 24 * 60 * 60 * 1000)) // 85% through timeline
      }
    ];

    return mockMilestones.map((milestone, index) => {
      const milestoneDate = milestone.date;
      
      // Check if milestone date is within project timeline
      if (milestoneDate < projectStart || milestoneDate > projectEnd) return null;

      const leftDays = Math.max(0, (milestoneDate.getTime() - projectStart.getTime()) / (1000 * 60 * 60 * 24));
      const milestonePercent = (leftDays / totalDays) * 100;

      // Determine if milestone is crossed (past) or future
      const isCrossed = milestoneDate <= today;

      return {
        left: `${milestonePercent}%`,
        milestoneName: milestone.name,
        milestoneDate: dayjs(milestoneDate).format('D MMM YYYY'),
        color: '#722ed1', // Milestone color
        isCrossed: isCrossed,
        index: index
      };
    }).filter(Boolean) as Array<{
      left: string;
      milestoneName: string;
      milestoneDate: string;
      color: string;
      isCrossed: boolean;
      index: number;
    }>;
  };

  const actualProgress = calculateOverallProgress();
  const baselineProgress = calculateBaselineProgress();
  const milestonePositions = getMilestonePositions();
  
  // Debug: Log milestone positions
  if (milestonePositions.length > 0) {
    console.log('Project:', project.stationName, 'Milestones:', milestonePositions);
  }

  // Get project status color
  const getStatusColor = () => {
    if (actualProgress >= 80) return '#52c41a'; // Green
    if (actualProgress >= 60) return '#faad14'; // Orange
    if (actualProgress >= 40) return '#1890ff'; // Blue
    return '#ff4d4f'; // Red
  };

  return (
    <div className="project-timeline" style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      padding: '8px',
      backgroundColor: '#fafafa',
      borderRadius: '6px',
      height: 'fit-content'
    }}>
      {/* Project metrics header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2px'
      }}>
        <Text style={{
          fontSize: '11px',
          fontWeight: '600',
          color: '#262626'
        }}>
          Project Timeline
        </Text>
        <div style={{
          display: 'flex',
          gap: '8px',
          alignItems: 'center'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            <div style={{
              width: '8px',
              height: '8px',
              backgroundColor: getStatusColor(),
              borderRadius: '2px'
            }} />
            <Text style={{
              fontSize: '9px',
              color: '#666',
              fontWeight: '500'
            }}>
              Actual: {actualProgress}%
            </Text>
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            <div style={{
              width: '8px',
              height: '8px',
              backgroundColor: '#666666',
              borderRadius: '2px'
            }} />
            <Text style={{
              fontSize: '9px',
              color: '#666',
              fontWeight: '500'
            }}>
              Baseline: {baselineProgress}%
            </Text>
          </div>
        </div>
      </div>

      {/* Gantt chart bars - two separate bars like GanttView */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
        height: '20px',
        position: 'relative'
      }}>
        {/* Actual progress bar (top) */}
        <div style={{
          position: 'relative',
          height: '8px',
          backgroundColor: '#f0f0f0',
          borderRadius: '4px',
          overflow: 'visible'
        }}>
          <div style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: `${actualProgress}%`,
            height: '100%',
            backgroundColor: getStatusColor(),
            borderRadius: '4px',
            transition: 'width 0.3s ease'
          }} />
        </div>

        {/* Baseline progress bar (bottom) */}
        <div style={{
          position: 'relative',
          height: '8px',
          backgroundColor: '#f0f0f0',
          borderRadius: '4px',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: `${baselineProgress}%`,
            height: '100%',
            backgroundColor: '#666666',
            borderRadius: '4px',
            transition: 'width 0.3s ease'
          }} />
        </div>
        
        {/* Milestone markers - Flag icons positioned on the bar (like FC markers) */}
        {milestonePositions.map((pos, idx) => (
          <Tooltip
            key={idx}
            title={`Milestone: ${pos.milestoneName} - ${pos.milestoneDate} ${pos.isCrossed ? '(Crossed)' : '(Future)'}`}
            placement="top"
          >
            <div
              style={{
                position: 'absolute',
                left: `calc(${pos.left} - 8px)`, // Center the flag icon
                top: '0px', // Position on the top bar (same as FC markers)
                zIndex: 10,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <FontAwesomeIcon 
                icon={faFlag} 
                style={{ 
                  fontSize: '16px', 
                  color: '#722ed1', // Purple color for milestones (distinct from On Track, Delayed, Completed, Baseline)
                  filter: 'drop-shadow(-1px -1px 0 white) drop-shadow(1px -1px 0 white) drop-shadow(-1px 1px 0 white) drop-shadow(1px 1px 0 white) drop-shadow(0 -1px 0 white) drop-shadow(0 1px 0 white) drop-shadow(-1px 0 0 white) drop-shadow(1px 0 0 white)',
                  WebkitFilter: 'drop-shadow(-1px -1px 0 white) drop-shadow(1px -1px 0 white) drop-shadow(-1px 1px 0 white) drop-shadow(1px 1px 0 white) drop-shadow(0 -1px 0 white) drop-shadow(0 1px 0 white) drop-shadow(-1px 0 0 white) drop-shadow(1px 0 0 white)'
              }}
            />
            </div>
          </Tooltip>
        ))}
      </div>

      {/* Project dates */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '9px',
        color: '#666',
        marginTop: '2px'
      }}>
        <span>
          {project.plannedStart ? dayjs(project.plannedStart).format('D MMM YYYY') : 'N/A'}
        </span>
        <span>
          {project.plannedEnd ? dayjs(project.plannedEnd).format('D MMM YYYY') : 'N/A'}
        </span>
      </div>
    </div>
  );
};

const ProjectsTable: React.FC<ProjectsTableProps> = ({
  projects,
  onProjectClick,
  searchTerm: externalSearchTerm,
  onSearchChange,
  projectNameFilter,
  onProjectNameFilterChange,
  assigneeFilter,
  onAssigneeFilterChange,
  chargerFilter,
  onChargerFilterChange,
  statusFilter,
  onStatusFilterChange,
  programFilter,
  onProgramFilterChange,
  onResetFilters,
  onTableFilterChange,
  tableFilters,
  isDraftsOnly = false
}) => {
  const [internalSearchTerm, setInternalSearchTerm] = useState('');
  const [timelineViewMode, setTimelineViewMode] = useLocalStorage<'timeline' | 'gantt'>('projects-table-timeline-view-mode', 'timeline');
  const searchTerm = externalSearchTerm !== undefined ? externalSearchTerm : internalSearchTerm;
  const setSearchTerm = onSearchChange || setInternalSearchTerm;
  // Get unique values for filters
  const uniqueAssignees = useMemo(() => {
    const assignees = new Set<string>();
    projects.forEach(project => {
      project.assignees.forEach(assignee => assignees.add(assignee));
    });
    return Array.from(assignees).sort();
  }, [projects]);

  const uniqueStatuses = useMemo(() => {
    const statuses = new Set<string>();
    projects.forEach(project => statuses.add(project.status));
    return Array.from(statuses).sort();
  }, [projects]);

  // Calculate timeline dates for Gantt view
  const timelineDates = useMemo(() => {
    const startDates: Date[] = [];
    const endDates: Date[] = [];

    projects.forEach(project => {
      if (project.plannedStart) {
        const d = new Date(project.plannedStart);
        if (!isNaN(d.getTime())) startDates.push(d);
      }
      if (project.actualStart) {
        const d = new Date(project.actualStart);
        if (!isNaN(d.getTime())) startDates.push(d);
      }
      if (project.plannedEnd) {
        const d = new Date(project.plannedEnd);
        if (!isNaN(d.getTime())) endDates.push(d);
      }
      if (project.actualEnd) {
        const d = new Date(project.actualEnd);
        if (!isNaN(d.getTime())) endDates.push(d);
      }
    });

    const today = new Date();
    startDates.push(new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)); // 30 days ago
    endDates.push(new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)); // 30 days from now

    if (startDates.length === 0 || endDates.length === 0) {
      const defaultStart = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
      const defaultEnd = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
      return [defaultStart, defaultEnd];
    }

    const minDate = new Date(Math.min(...startDates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...endDates.map(d => d.getTime())));

    // Generate dates for the timeline
    const dates = [];
    const totalDays = Math.ceil((maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24));

    for (let i = 0; i <= totalDays; i++) {
      const date = new Date(minDate);
      date.setDate(minDate.getDate() + i);
      dates.push(date);
    }

    return dates;
  }, [projects]);

  // Calculate today's position in the timeline
  const todayPosition = useMemo(() => {
    const today = new Date();
    const timelineStart = timelineDates[0];
    const timelineEnd = timelineDates[timelineDates.length - 1];

    if (today >= timelineStart && today <= timelineEnd) {
      const totalDays = (timelineEnd.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24);
      const todayOffset = (today.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24);
      return (todayOffset / totalDays) * 100;
    }
    return 50; // Default to middle if today is not in range
  }, [timelineDates]);





  const getProgressColor = (progress: number) => {
    if (progress >= 80) return '#52c41a';
    if (progress >= 60) return '#faad14';
    if (progress >= 40) return '#1890ff';
    return '#ff4d4f';
  };

  const calculateProjectProgress = (project: ProjectData) => {
    const stages = Object.values(project.stages);
    const completedStages = stages.filter(stage => stage === 'completed').length;
    return Math.round((completedStages / stages.length) * 100);
  };

  const getProjectStartDate = (project: ProjectData) => {
    return new Date(project.plannedStart || project.actualStart || Date.now());
  };

  const getProjectEndDate = (project: ProjectData) => {
    return new Date(project.plannedEnd || project.actualEnd || Date.now() + 30 * 24 * 60 * 60 * 1000);
  };

  const tableData: TableProjectData[] = useMemo(() => {
    return projects.map(project => ({
      ...project,
      key: project.key
    }));
  }, [projects]);

  // Check if we have any draft projects to conditionally show/hide stages column
  const hasDraftProjects = useMemo(() => {
    return tableData.some(project => project.lifecycleStatus === 'draft');
  }, [tableData]);

  const hasNonDraftProjects = useMemo(() => {
    return tableData.some(project => project.lifecycleStatus !== 'draft');
  }, [tableData]);

  const baseColumns = [
    {
      title: 'Project Name',
      dataIndex: 'stationName',
      key: 'stationName',
      width: 200,
      ellipsis: true,
      filters: projects.map(project => ({
        text: project.stationName,
        value: project.stationName
      })),
      filterSearch: true,
      render: (text: string, record: TableProjectData) => (
        <div style={{ cursor: 'pointer' }} onClick={() => onProjectClick(record)}>
          <Text strong style={{ fontSize: '13px', color: '#262626' }}>
            {text}
          </Text>
          <div style={{ marginTop: '2px' }}>
            <Text type="secondary" style={{ fontSize: '11px' }}>
              {record.stationName}
            </Text>
          </div>
        </div>
      )
    },
    {
      title: 'Assignee',
      dataIndex: 'assignees',
      key: 'assignees',
      width: 120,
      ellipsis: true,
      filters: Array.from(new Set(projects.flatMap(project => project.assignees || []))).map(assignee => ({
        text: assignee,
        value: assignee
      })),
      filterSearch: true,
      onFilter: (value: boolean | React.Key, record: TableProjectData) => {
        return record.assignees && record.assignees.includes(String(value));
      },
      render: (assignees: string[]) => (
        <Text style={{ fontSize: '12px' }}>
          {assignees?.length > 0 ? assignees[0] : 'Unassigned'}
        </Text>
      )
    },
    {
      title: 'Chargers',
      dataIndex: 'charger',
      key: 'charger',
      width: 100,
      ellipsis: true,
      filters: Array.from(new Set(projects.map(project => project.charger).filter(Boolean))).map(charger => ({
        text: charger,
        value: charger
      })),
      filterSearch: true,
      render: (charger: string) => (
        <div>
          <Text style={{ fontSize: '12px', fontWeight: '500' }}>
            {charger || 'N/A'}
          </Text>
          <div style={{ marginTop: '2px' }}>
            <Text type="secondary" style={{ fontSize: '10px' }}>
              Charger Type
            </Text>
          </div>
        </div>
      )
    }
  ];

  // Constants and helper functions for stages
  const STAGE_ORDER = ['executive-project', 'permitting', 'installation-planning', 'in-installation', 'operational'];
  const ALLOWED_STAGE_STATUSES = ['on-track', 'delayed', 'completed', 'na', 'not-applicable'];
  const stageLabels: Record<string, string> = {
    'executive-project': 'Executive Project',
    'permitting': 'Permitting',
    'installation-planning': 'Installation Planning',
    'in-installation': 'In Installation',
    'operational': 'Operational'
  };

  // Helper function to format dates
  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    try {
      return dayjs(dateString).format('D MMM YYYY');
    } catch {
      return '-';
    }
  };

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'completed':
        return '#1890ff';
      case 'on-track':
        return '#52c41a';
      case 'delayed':
        return '#fa8c16';
      case 'na':
      case 'not-applicable':
        return '#f0f0f0';
      default:
        return '#D9D9D9';
    }
  };

  const getStageIcon = (stage: string) => {
    switch (stage) {
      case 'completed':
        return <FontAwesomeIcon icon={faCheckDouble} style={{ color: 'white', fontSize: '8px' }} />;
      case 'on-track':
        return <FontAwesomeIcon icon={faCheck} style={{ color: 'white', fontSize: '8px' }} />;
      case 'delayed':
        return <FontAwesomeIcon icon={faHourglassStart} style={{ color: 'white', fontSize: '8px' }} />;
      case 'na':
      case 'not-applicable':
        return <span style={{ color: '#999', fontSize: '8px', fontWeight: 'bold' }}>NA</span>;
      default:
        return null;
    }
  };

  const getStageStatusLabel = (stage: string, stageName: string) => {
    const statusLabels: Record<string, string> = {
      'completed': 'Completed',
      'on-track': 'On Track',
      'delayed': 'Delayed',
      'in-progress': 'In Progress',
      'not-started': 'Not Started',
      'at-risk': 'At Risk',
      'na': 'Not Applicable',
      'not-applicable': 'Not Applicable'
    };

    return `${stageLabels[stageName] || stageName}: ${statusLabels[stage] || stage}`;
  };

  // Stages column - only show for non-draft projects  
  const stagesColumn: any = {
    title: (
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        gap: '0px',
        width: '100%',
        fontSize: '11px',
        color: '#666'
      }}>
        {STAGE_ORDER.map((stageName, index) => (
          <div key={stageName} style={{
            textAlign: 'center',
            borderRight: index < 4 ? '1px solid #f0f0f0' : 'none',
            padding: '4px 2px'
          }}>
            {stageLabels[stageName] || stageName}
          </div>
        ))}
      </div>
    ),
    dataIndex: 'stages',
    key: 'stage',
    width: 350,
    ellipsis: true,
    filters: [
      { text: 'Completed', value: 'completed' },
      { text: 'On Track', value: 'on-track' },
      { text: 'Delayed', value: 'delayed' },
      { text: 'Not Applicable', value: 'na' }
    ],
    filterSearch: true,
    onFilter: (value: boolean | React.Key, record: TableProjectData) => {
      const targetValue = String(value);
      const statusesToCheck = targetValue === 'na' ? ['na', 'not-applicable'] : [targetValue];
      return Object.values(record.stages || {}).some(status => statusesToCheck.includes(status as string));
    },
    render: (_: any, record: TableProjectData) => {
      // Skip rendering stages for draft projects
      if (record.lifecycleStatus === 'draft') {
        return <div style={{ color: '#999', fontStyle: 'italic' }}>No stages for draft projects</div>;
      }



      return (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '0px',
          width: '100%',
          minHeight: '40px',
          alignItems: 'center'
        }}>
          {STAGE_ORDER.map((stageName, index) => {
            let stageStatus = (record.stages[stageName as keyof typeof record.stages] as string) || 'on-track';
            if (!ALLOWED_STAGE_STATUSES.includes(stageStatus)) stageStatus = 'on-track';
            return (
              <div key={stageName} style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                borderRight: index < 4 ? '1px solid #f0f0f0' : 'none',
                padding: '8px 4px',
                minHeight: '40px'
              }}>
                <Tooltip
                  title={getStageStatusLabel(stageStatus, stageName)}
                  placement="top"
                >
                  <div
                    style={{
                      backgroundColor: getStageColor(stageStatus),
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {getStageIcon(stageStatus)}
                  </div>
                </Tooltip>
              </div>
            );
          })}
        </div>
      );
    }
  };

  // Timeline column
  const timelineColumn: any = {
    title: (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>Timeline</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '10px', color: '#666' }}>Gantt View</span>
            <Switch
              size="small"
              checked={timelineViewMode === 'gantt'}
              onChange={(checked) => setTimelineViewMode(checked ? 'gantt' : 'timeline')}
            />
          </div>
        </div>
        {timelineViewMode === 'gantt' && (
          <div style={{
            display: 'flex',
            fontSize: '9px',
            color: '#666',
            backgroundColor: '#f8f9fa',
            padding: '0px',
            borderRadius: '4px',
            border: '1px solid #e8e8e8',
            marginTop: '0px'
          }}>
            {timelineDates.slice(0, 6).map((date, index) => (
              <div key={index} style={{
                flex: 1,
                textAlign: 'center',
                borderRight: index < 5 ? '1px solid #d9d9d9' : 'none',
                padding: '0px 0',
                backgroundColor: 'white',
                borderRadius: '2px',
                margin: '0 1px'
              }}>
                {dayjs(date).format('D MMM YYYY')}
              </div>
            ))}
          </div>
        )}
      </div>
    ),
    dataIndex: 'timeline',
    key: 'timeline',
    width: 350,
    ellipsis: true,
    render: (_: any, record: TableProjectData) => {
      if (timelineViewMode === 'gantt') {
        const projectIndex = tableData.findIndex(p => p.key === record.key);

        // Define bar data based on project index
        const barData = [
          { actual: { left: 5, width: 85, color: '#1890ff' }, baseline: { left: 10, width: 80, color: '#e0e0e0' } }, // Blue - long bar
          { actual: { left: 45, width: 20, color: '#52c41a' }, baseline: { left: 50, width: 15, color: '#e0e0e0' } }, // Green - short bar
          { actual: { left: 70, width: 25, color: '#faad14' }, baseline: { left: 75, width: 20, color: '#e0e0e0' } }, // Orange - medium bar
          { actual: { left: 5, width: 20, color: '#ff4d4f' }, baseline: { left: 10, width: 15, color: '#e0e0e0' } }  // Red - short bar
        ];

        const currentBar = barData[projectIndex % barData.length];

        return (
          <div style={{
            height: '50px',
            padding: '8px 0',
            display: 'flex',
            alignItems: 'center'
          }}>
            <div style={{
              position: 'relative',
              height: '34px',
              width: '100%',
              backgroundColor: 'white',
              padding: '4px'
            }}>
              {/* Date grid lines within each row */}
              {timelineDates.slice(0, 6).map((_, index) => (
                <div
                  key={`row-grid-${index}`}
                  style={{
                    position: 'absolute',
                    left: `${(index / 5) * 100}%`,
                    width: '1px',
                    height: 'calc(100% + 26px)',
                    top: '-19px',
                    bottom: '10',
                    backgroundColor: '#f0f0f0',
                    borderLeft: '1px solid #e8e8e8',
                    zIndex: 0,
                    marginLeft: index === 0 ? '-2px' : '0px'
                  }}
                />
              ))}


              {/* Top bar - Actual status bar */}
              <div style={{
                position: 'absolute',
                left: `${currentBar.actual.left}%`,
                width: `${currentBar.actual.width}%`,
                height: '10px',
                backgroundColor: currentBar.actual.color,
                borderRadius: '2px',
                top: '6px',
                zIndex: 2
              }} />

              {/* Bottom bar - Baseline/planned bar */}
              <div style={{
                position: 'absolute',
                left: `${currentBar.baseline.left}%`,
                width: `${currentBar.baseline.width}%`,
                height: '10px',
                backgroundColor: currentBar.baseline.color,
                borderRadius: '2px',
                bottom: '6px',
                zIndex: 1
              }} />
            </div>
          </div>
        );
      }

      return (
        <div style={{ height: '120px', overflow: 'hidden' }}>
          <ProjectGanttTimeline project={record} />
        </div>
      );
    }
  };

  // FC column
  const fcColumn: any = {
    title: 'FC',
    dataIndex: 'fcDate',
    key: 'fcDate',
    width: 100,
    ellipsis: true,
    render: (_: any, record: TableProjectData) => (
      <div>
        <Text style={{ fontSize: '12px', fontWeight: '500' }}>
          {formatDate(record.fcDate || '')}
        </Text>
        <div style={{ marginTop: '2px' }}>
          <Tag color="blue" style={{ fontSize: '10px', padding: '1px 6px' }}>
            FC {record.fcVersion || 1}
          </Tag>
        </div>
      </div>
    )
  };

  // Combine columns based on whether we have draft projects
  const columns = useMemo(() => {
    const cols = [...baseColumns];

    // Only add stages column if we have non-draft projects OR if not in drafts-only mode
    if (hasNonDraftProjects && !isDraftsOnly) {
      cols.push(stagesColumn);
    }

    // Only add timeline/progress column if not in drafts-only mode
    if (!isDraftsOnly) {
      cols.push(timelineColumn);
    }

    // Only add FC column if not in drafts-only mode
    if (!isDraftsOnly) {
      cols.push(fcColumn);
    }

    return cols;
  }, [baseColumns, hasNonDraftProjects, isDraftsOnly, timelineViewMode, stagesColumn, timelineColumn, fcColumn]);

  return (
    <div style={{ position: 'relative' }}>
      <style>
        {`
          .custom-table-row .ant-table-cell {
            height: 60px !important;
            vertical-align: middle !important;
          }
        `}
      </style>
      <Table
        dataSource={tableData}
        columns={columns}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} projects`,
          style: { paddingRight: '16px' }
        }}
        scroll={{ x: 1200 }}
        size="small"
        style={{
          backgroundColor: 'white',
          borderRadius: '8px'
        }}
        rowClassName={() => 'custom-table-row'}
        onChange={(pagination, filters, sorter) => {
          if (onTableFilterChange) {
            onTableFilterChange(filters);
          }
        }}
      />
      {/* Date grid lines that span across all rows */}
      {timelineViewMode === 'gantt' && (
        <>
          {/* Today indicator line that spans across all rows */}
          <div style={{
            position: 'absolute',
            top: '55px', // Adjust based on header height
            left: `${300 + (400 * todayPosition / 100)}px`, // Adjust based on column positions
            width: '1px',
            height: `${tableData.length * 40}px`, // Adjust based on row height
            backgroundColor: '#000',
            zIndex: 10,
            pointerEvents: 'none'
          }}>
            <div style={{
              position: 'absolute',
              top: '-8px',
              left: '-12px',
              backgroundColor: '#000',
              color: 'white',
              padding: '1px 4px',
              borderRadius: '2px',
              fontSize: '8px',
              fontWeight: 'bold',
              whiteSpace: 'nowrap'
            }}>
              Today
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ProjectsTable; 