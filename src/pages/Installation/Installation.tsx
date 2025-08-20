import React, { useState, useMemo, useCallback, useEffect } from 'react';
import ApprovalModal from '../../components/ApprovalModal';
import CreateProjectModal from '../../components/CreateProjectModal';
import { Card, Row, Col, Breadcrumb, Select, Switch, Button, Input, Tabs, Table, Tag, Tooltip, DatePicker, Popover, Space, Typography, Badge, Progress, Modal, Timeline } from 'antd';
import { RightOutlined, InfoCircleOutlined, CalendarOutlined, PlusOutlined, CheckOutlined, ArrowRightOutlined, MenuOutlined, SettingOutlined, EditOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { HomeOutlined } from '@ant-design/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faCheckDouble, faHourglassStart, faChevronRight, faChevronLeft, faClipboard, faListCheck } from '@fortawesome/free-solid-svg-icons';

import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { colors } from '../../styles/theme';
import ProjectsList, { ProjectData } from '../../components/ProjectsList/ProjectsList';
import ProjectsTable from '../../components/ProjectsTable/ProjectsTable';
import ProjectDetail from '../ProjectDetail/ProjectDetail';
import DraftProjectDetail from '../ProjectDetail/DraftProjectDetail';
import './Installation.css';
import { parseISO } from 'date-fns';
import { subDays, addDays } from 'date-fns';
import dayjs from 'dayjs';
import prototypeData from '../../assets/prototypeData.json';
import Lottie from 'lottie-react';
import { useNavigate, useParams } from 'react-router-dom';

const { Text } = Typography;

type StatusType = 'on-track' | 'at-risk' | 'delayed' | 'na' | 'completed';
type StageStatusType = 'completed' | 'in-progress' | 'not-started' | 'on-track' | 'delayed' | 'at-risk';

// Function to get stage icons (from alerts_v2)
const getStageIcon = (stage: StageStatusType) => {
    switch (stage) {
        case 'on-track':
            return <FontAwesomeIcon icon={faCheck} style={{ color: 'white', fontSize: '8px' }} />;
        case 'delayed':
            return <FontAwesomeIcon icon={faHourglassStart} style={{ color: 'white', fontSize: '8px' }} />;
        case 'completed':
            return <FontAwesomeIcon icon={faCheckDouble} style={{ color: 'white', fontSize: '8px' }} />;
        default:
            return <FontAwesomeIcon icon={faCheck} style={{ color: 'white', fontSize: '8px' }} />;
    }
};

// Function to get stage color (from alerts_v2)
const getStageColor = (stage: StageStatusType) => {
    switch (stage) {
        case 'on-track':
            return '#52c41a'; // Green
        case 'delayed':
            return '#ff4d4f'; // Red
        case 'completed':
            return '#1890ff'; // Blue
        default:
            return '#d9d9d9'; // Gray
    }
};

interface ChartDataItem {
    name: string;
    value: number;
    color: string;
}

interface ProgramData {
    name: string;
    projects: ProjectData[];
}

interface TableFilters {
    projectName?: string;
    assignee?: string;
    status?: string;
    program?: string;
    stage?: string;
    chargerType?: string;
}

const ProjectChart = React.memo(({
    chartData,
    projectStats,
    hoveredSegment,
    setHoveredSegment
}: {
    chartData: Array<{ name: string, value: number, color: string }>,
    projectStats: { onTrack: number, atRisk: number, delayed: number, completed: number },
    hoveredSegment: { name: string, value: number, color: string } | null,
    setHoveredSegment: (segment: { name: string, value: number, color: string } | null) => void
}) => {
    const total = chartData.reduce((sum, item) => sum + item.value, 0);
    // Prepare percentage data for the chart
    const percentChartData = [{
        name: 'Projects',
        ...chartData.reduce((acc, item) => ({
            ...acc,
            [item.name]: total > 0 ? (item.value / total) * 100 : 0
        }), {})
    }];

    const handleMouseEnter = useCallback((name: string, value: number, color: string) => {
        setHoveredSegment({ name, value, color });
    }, [setHoveredSegment]);

    const handleMouseLeave = useCallback(() => {
        setHoveredSegment(null);
    }, [setHoveredSegment]);

    return (
        <ResponsiveContainer width="100%" height={24}>
            <BarChart
                data={percentChartData}
                layout="vertical"
                margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                barCategoryGap={0}
            >
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis type="category" dataKey="name" hide />
                {hoveredSegment && (
                    <RechartsTooltip
                        cursor={{ fill: 'transparent' }}
                        content={() => {
                            const totalValue = chartData.reduce((sum, item) => sum + item.value, 0);
                            const percentage = totalValue > 0 ? Math.round((hoveredSegment.value / totalValue) * 100) : 0;

                            return (
                                <div className="custom-tooltip" style={{ borderColor: hoveredSegment.color }}>
                                    <div className="tooltip-header" style={{ color: hoveredSegment.color }}>
                                        {hoveredSegment.name}
                                    </div>
                                    <div className="tooltip-content">
                                        <div className="tooltip-value" style={{ color: hoveredSegment.color }}>
                                            {hoveredSegment.value} projects
                                        </div>
                                        <div className="tooltip-percentage">
                                            {percentage}% of total
                                        </div>
                                    </div>
                                </div>
                            );
                        }}
                    />
                )}
                <Bar
                    dataKey="On Track"
                    stackId="a"
                    fill={colors.status['on-track'].primary}
                    radius={[4, 0, 0, 4]}
                    isAnimationActive={false}
                    onMouseEnter={() => handleMouseEnter('On Track', chartData[0].value, colors.status['on-track'].primary)}
                    onMouseLeave={handleMouseLeave}
                />
                <Bar
                    dataKey="At Risk"
                    stackId="a"
                    fill={colors.status['at-risk'].primary}
                    isAnimationActive={false}
                    onMouseEnter={() => handleMouseEnter('At Risk', chartData[1].value, colors.status['at-risk'].primary)}
                    onMouseLeave={handleMouseLeave}
                />
                <Bar
                    dataKey="Delayed"
                    stackId="a"
                    fill={colors.status.delayed.primary}
                    isAnimationActive={false}
                    onMouseEnter={() => handleMouseEnter('Delayed', chartData[2].value, colors.status.delayed.primary)}
                    onMouseLeave={handleMouseLeave}
                />
                <Bar
                    dataKey="Completed"
                    stackId="a"
                    fill={colors.status.completed.primary}
                    radius={[0, 4, 4, 0]}
                    isAnimationActive={false}
                    onMouseEnter={() => handleMouseEnter('Completed', chartData[3].value, colors.status.completed.primary)}
                    onMouseLeave={handleMouseLeave}
                />
            </BarChart>
        </ResponsiveContainer>
    );
});

// Helper to cast project data from JSON to correct types
function castProjectsFromJson(rawProjects: any[]): ProjectData[] {
    return rawProjects.map((p) => ({
        ...p,
        status: p.status as StatusType,
        stages: p.stages, // Keep the original stages object as it has the correct stage names
        lifecycleStatus: p.lifecycleStatus as ProjectData['lifecycleStatus'],
        archivedType: p.archivedType as ProjectData['archivedType'] | undefined,
    }));
}



const Installation: React.FC = () => {
    const navigate = useNavigate();
    const { projectId } = useParams<{ projectId: string }>();
    

    
    // Load prototype data from JSON
    const { projects } = prototypeData;

    // Calculate project stats for the chart
    const projectStats = {
        onTrack: projects.filter(p => p.status === 'on-track' && p.lifecycleStatus !== 'completed').length,
        atRisk: projects.filter(p => p.status === 'at-risk' && p.lifecycleStatus !== 'completed').length,
        delayed: projects.filter(p => p.status === 'delayed' && p.lifecycleStatus !== 'completed').length,
        completed: projects.filter(p => p.lifecycleStatus === 'completed').length,
    };

    const chartData: ChartDataItem[] = [
        { name: 'On Track', value: projectStats.onTrack, color: colors.status['on-track'].primary },
        { name: 'At Risk', value: projectStats.atRisk, color: colors.status['at-risk'].primary },
        { name: 'Delayed', value: projectStats.delayed, color: colors.status.delayed.primary },
        { name: 'Completed', value: projectStats.completed, color: colors.status.completed.primary },
    ];

    const [hoveredSegment, setHoveredSegment] = useState<ChartDataItem | null>(null);

    // Calculate charger stats from all projects
    const chargerStats = useMemo(() => {
        const stats = { total: 0, ac: 0, dc: 0, hpc: 0 };
        projects.forEach(project => {
            if (Array.isArray(project.chargers)) {
                project.chargers.forEach(charger => {
                    stats.total += charger.count;
                    if (charger.type === 'ac') stats.ac += charger.count;
                    if (charger.type === 'dc') stats.dc += charger.count;
                    if (charger.type === 'hpc') stats.hpc += charger.count;
                });
            }
        });
        return stats;
    }, [projects]);

    // Use state for projects if you want to allow editing in the UI
    const [projectsData, setProjectsData] = useState<ProjectData[]>(castProjectsFromJson(projects));

    const handleStatusChange = (key: string, newStatus: StatusType) => {
        setProjectsData(prevData =>
            prevData.map(item =>
                item.key === key
                    ? { ...item, status: newStatus }
                    : item
            )
        );
    };

    const handleProjectClick = (project: ProjectData) => {
        if (project.lifecycleStatus === 'draft') {
            navigate(`/installation/project/${project.key}?view=list`);
        } else {
            navigate(`/installation/project/${project.key}?view=kanban&expandAll=true`);
        }
    };

    const [timelineMode, setTimelineMode] = useState<'day' | 'month'>('day');
    const [groupByProgram, setGroupByProgram] = useState(false);
    const [expandedPrograms, setExpandedPrograms] = useState<Set<string>>(new Set());

    // Example grouped data for demonstration
    const programsData: ProgramData[] = useMemo(() => [
        {
            name: 'Metro Expansion',
            projects: projectsData.slice(0, 2),
        },
        {
            name: 'Bus Stand Upgrades',
            projects: projectsData.slice(2, 4),
        },
        {
            name: 'Industrial Upgrades',
            projects: projectsData.slice(4),
        },
    ], [projectsData]);

    const [statusFilter, setStatusFilter] = useState('all');
    const [stageFilter, setStageFilter] = useState('all'); // for legacy reset
    const [selectedStageProcess, setSelectedStageProcess] = useState<{ stage: string, status: string } | null>(null);
    const [programFilter, setProgramFilter] = useState('all');
    const [assigneeFilter, setAssigneeFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    
    // Enhanced filter state for table filters
    const [tableFilters, setTableFilters] = useState<TableFilters>({});

    // LBE editing state
    const [isLBEEditModalVisible, setIsLBEEditModalVisible] = useState(false);
    const [editingProject, setEditingProject] = useState<ProjectData | null>(null);
    const [newLBEDate, setNewLBEDate] = useState<string>('');
    const [isCalendarModalVisible, setIsCalendarModalVisible] = useState(false);
    const [tempSelectedLBEDate, setTempSelectedLBEDate] = useState<string>('');
    
    // Inline LBE editing state
    const [inlineEditingProject, setInlineEditingProject] = useState<string | null>(null);

    const stageNames = ['planning', 'design', 'procurement', 'installation', 'commissioning'];

    // LBE editing handlers
    const handleLBEEdit = (project: ProjectData) => {
        setEditingProject(project);
        setNewLBEDate(project.lbeDate || '');
        setIsLBEEditModalVisible(true);
    };

    const handleLBESave = () => {
        if (editingProject && newLBEDate) {
            const updatedProjects = projectsData.map(project => {
                if (project.key === editingProject.key) {
                    return {
                        ...project,
                        lbeDate: newLBEDate,
                        lbeVersion: (project.lbeVersion || 1) + 1
                    };
                }
                return project;
            });
            setProjectsData(updatedProjects);
            setIsLBEEditModalVisible(false);
            setEditingProject(null);
            setNewLBEDate('');
            setTempSelectedLBEDate('');
        }
    };

    const handleLBECancel = () => {
        setIsLBEEditModalVisible(false);
        setEditingProject(null);
        setNewLBEDate('');
        setTempSelectedLBEDate('');
    };

    const handleLBEConfirm = () => {
        if (editingProject && tempSelectedLBEDate) {
            const updatedProjects = projectsData.map(project => {
                if (project.key === editingProject.key) {
                    return {
                        ...project,
                        lbeDate: tempSelectedLBEDate,
                        lbeVersion: (project.lbeVersion || 1) + 1
                    };
                }
                return project;
            });
            setProjectsData(updatedProjects);
            setIsLBEEditModalVisible(false);
            setEditingProject(null);
            setNewLBEDate('');
            setTempSelectedLBEDate('');
        }
    };

    const handleLBEConfirmCancel = () => {
        setIsLBEEditModalVisible(false);
        setEditingProject(null);
        setNewLBEDate('');
        setTempSelectedLBEDate('');
    };

    // Inline LBE editing handlers
    const handleInlineLBEEdit = (projectKey: string) => {
        setInlineEditingProject(projectKey);
    };

    const handleInlineLBESave = (projectKey: string, newDate: string) => {
        if (newDate) {
            const updatedProjects = projectsData.map(project => {
                if (project.key === projectKey) {
                    return {
                        ...project,
                        lbeDate: newDate,
                        lbeVersion: (project.lbeVersion || 1) + 1
                    };
                }
                return project;
            });
            setProjectsData(updatedProjects);
        }
        setInlineEditingProject(null);
    };

    const handleInlineLBECancel = () => {
        setInlineEditingProject(null);
    };
    const processStatuses = [
        { value: 'not-started', label: 'Not Started' },
        { value: 'in-progress', label: 'In Progress' },
        { value: 'on-track', label: 'On Track' },
        { value: 'delayed', label: 'Delayed' },
        { value: 'at-risk', label: 'At Risk' },
        { value: 'completed', label: 'Completed' },
    ];

    // Handle table filter changes
    const handleTableFilterChange = useCallback((filters: any) => {
        const newTableFilters: TableFilters = {};

        // Convert Ant Design filter format to our format
        Object.keys(filters).forEach(key => {
            if (filters[key] && filters[key].length > 0) {
                newTableFilters[key as keyof TableFilters] = filters[key][0];
            }
        });

        setTableFilters(newTableFilters);
    }, []);

    // Clear all filters
    const clearAllFilters = useCallback(() => {
        setSearchTerm('');
        setStatusFilter('all');
        setProgramFilter('all');
        setAssigneeFilter('all');
        setTableFilters({});
    }, []);

    // Enhanced filtered projects with table filters
    const filteredProjects = useMemo(() => {
        return projectsData.filter(project => {
            const statusMatch = statusFilter === 'all' || project.status === statusFilter;
            const stageMatch = stageFilter === 'all' || Object.values(project.stages).includes(stageFilter as StageStatusType);
            const programMatch = programFilter === 'all' || programsData.find(p => p.name === programFilter)?.projects.some(proj => proj.key === project.key);
            const searchMatch = !searchTerm || project.stationName.toLowerCase().includes(searchTerm.toLowerCase());
            const stageProcessMatch = !selectedStageProcess || (project.stages[selectedStageProcess.stage as keyof typeof project.stages] === selectedStageProcess.status);
            
            // Table filters
            const projectNameMatch = !tableFilters.projectName || project.stationName === tableFilters.projectName;
            const assigneeMatch = !tableFilters.assignee || (project.assignees && project.assignees.includes(tableFilters.assignee));
            const tableStatusMatch = !tableFilters.status || project.status === tableFilters.status;
            const tableProgramMatch = !tableFilters.program || programsData.find(p => p.name === tableFilters.program)?.projects.some(proj => proj.key === project.key);
            const stageFilterMatch = !tableFilters.stage || Object.values(project.stages).includes(tableFilters.stage as StageStatusType);
            const chargerTypeMatch = !tableFilters.chargerType || (() => {
                // Since charger is a string, we'll check if it contains the charger type
                if (!project.charger) return false;
                return project.charger.toLowerCase().includes(tableFilters.chargerType?.toLowerCase() || '');
            })();
            // Priority filter removed since ProjectData doesn't have a priority property
            const priorityMatch = true;

            return statusMatch && stageMatch && programMatch && searchMatch && stageProcessMatch &&
                   projectNameMatch && assigneeMatch && tableStatusMatch && tableProgramMatch && 
                   stageFilterMatch && chargerTypeMatch && priorityMatch;
        });
    }, [projectsData, statusFilter, stageFilter, programFilter, programsData, searchTerm, selectedStageProcess, tableFilters]);

    // Filtered programsData for group view
    const filteredProgramsData = useMemo(() => {
        if (programFilter !== 'all') {
            const program = programsData.find(p => p.name === programFilter);
            return program ? [program] : [];
        }
        return programsData.map(program => ({
            ...program,
            projects: program.projects.filter(project => {
                const statusMatch = statusFilter === 'all' || project.status === statusFilter;
                const stageMatch = stageFilter === 'all' || Object.values(project.stages).includes(stageFilter as StageStatusType);
                const searchMatch = !searchTerm || project.stationName.toLowerCase().includes(searchTerm.toLowerCase());
                const stageProcessMatch = !selectedStageProcess || (project.stages[selectedStageProcess.stage as keyof typeof project.stages] === selectedStageProcess.status);
                return statusMatch && stageMatch && searchMatch && stageProcessMatch;
            })
        })).filter(program => program.projects.length > 0);
    }, [programsData, statusFilter, stageFilter, programFilter, searchTerm, selectedStageProcess]);

    const [selectedTab, setSelectedTab] = useState('in-progress');

    // Filtered projects by tab
    const tabFilteredProjects = useMemo(() => {
        return filteredProjects.filter(project => {
            if (selectedTab === 'archived') return project.lifecycleStatus === 'archived';
            return project.lifecycleStatus === selectedTab;
        });
    }, [filteredProjects, selectedTab]);

    // Filtered programsData for group view by tab
    const tabFilteredProgramsData = useMemo(() => {
        return filteredProgramsData.map(program => ({
            ...program,
            projects: program.projects.filter(project => {
                if (selectedTab === 'archived') return project.lifecycleStatus === 'archived';
                return project.lifecycleStatus === selectedTab;
            })
        })).filter(program => program.projects.length > 0);
    }, [filteredProgramsData, selectedTab]);

    // Define status options for each tab, using Record<string, ...> and empty arrays for draft/completed
    const statusOptionsByTab: Record<string, { value: string; label: string }[]> = {
        'draft': [],
        'in-progress': [
            { value: 'na', label: 'NA' },
            { value: 'on-track', label: 'On Track' },
            { value: 'at-risk', label: 'At Risk' },
            { value: 'delayed', label: 'Delayed' },
        ],
        'completed': [],
        'archived': [
            { value: 'on-hold', label: 'On Hold' },
            { value: 'deactivated', label: 'Deactivated' },
        ],
    };

    const [lottieData, setLottieData] = useState<any>(null);
    const [headerDateFilter, setHeaderDateFilter] = useState<string>('last30days');
    const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
    const [searchValue, setSearchValue] = useState('');
    const [checkCount, setCheckCount] = useState(5);
    const [approvalModalVisible, setApprovalModalVisible] = useState(false);
    const [drawerVisible, setDrawerVisible] = useState(false);
    const [createProjectModalVisible, setCreateProjectModalVisible] = useState(false);
    useEffect(() => {
        fetch('https://assets-v2.lottiefiles.com/a/2b2e2e3d-116b-4e7e-8e2e-2e2e2e2e2e2e/empty-state-illustration.json')
            .then(res => res.json())
            .then(setLottieData)
            .catch(() => setLottieData(null));
    }, []);

    // Search handler
    const handleSearch = useCallback((value: string) => {
        setSearchValue(value);
        setSearchTerm(value);
    }, []);

    // Toggle program expansion
    const toggleProgramExpansion = useCallback((programName: string) => {
        setExpandedPrograms(prev => {
            const newSet = new Set(prev);
            if (newSet.has(programName)) {
                newSet.delete(programName);
            } else {
                newSet.add(programName);
            }
            return newSet;
        });
    }, []);

    // Calculate timeline range for the current tab
    const getTabTimelineRange = useCallback(() => {
        // Collect all relevant start and end dates from the current tab's projects
        const startDates: Date[] = [];
        const endDates: Date[] = [];
        tabFilteredProjects.forEach(p => {
            if (p.plannedStart) {
                const d = parseISO(p.plannedStart);
                if (!isNaN(d.getTime())) startDates.push(d);
            }
            if (p.actualStart) {
                const d = parseISO(p.actualStart);
                if (!isNaN(d.getTime())) startDates.push(d);
            }
            if (p.plannedEnd) {
                const d = parseISO(p.plannedEnd);
                if (!isNaN(d.getTime())) endDates.push(d);
            }
            if (p.actualEnd) {
                const d = parseISO(p.actualEnd);
                if (!isNaN(d.getTime())) endDates.push(d);
            }
        });
        const today = new Date();
        // Always include today - 10 days for min, today + 10 days for max
        startDates.push(subDays(today, 10));
        endDates.push(addDays(today, 10));
        // If no projects, just use today-10 and today+10
        if (startDates.length === 0 || endDates.length === 0) {
            return { minDate: subDays(today, 10), maxDate: addDays(today, 10) };
        }
        const minDate = new Date(Math.min(...startDates.map(d => d.getTime())));
        const maxDate = new Date(Math.max(...endDates.map(d => d.getTime())));
            return { minDate, maxDate };
}, [tabFilteredProjects]);

    const tabTimelineRange = useMemo(() => getTabTimelineRange(), [getTabTimelineRange]);

    // Gantt Timeline Component for Drawer
    const GanttTimelineDrawer: React.FC = () => {
        // Calculate timeline dates for Gantt view
        const timelineDates = useMemo(() => {
            const dates = [];
            const startDate = tabTimelineRange.minDate;
            const endDate = tabTimelineRange.maxDate;
            const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
            
            for (let i = 0; i <= Math.min(totalDays, 30); i++) {
                dates.push(new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000));
            }
            return dates;
        }, [tabTimelineRange]);

        const todayPosition = useMemo(() => {
            // Position Today indicator in the 4th week (approximately 50% of the timeline)
            return 50;
        }, [tabTimelineRange]);

        // Generate timeline weeks for header with actual calendar dates
        const timelineWeeks = useMemo(() => {
            const weeks = [];
            const startDate = tabTimelineRange.minDate;
            const endDate = tabTimelineRange.maxDate;
            const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
            const weeksCount = Math.ceil(totalDays / 7);
            
            for (let i = 0; i < Math.min(weeksCount, 8); i++) {
                const weekStart = new Date(startDate.getTime() + i * 7 * 24 * 60 * 60 * 1000);
                const weekEnd = new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000);
                
                // Format the week label to show actual dates
                const startDay = weekStart.getDate();
                const endDay = weekEnd.getDate();
                const startMonth = weekStart.toLocaleDateString('en-US', { month: 'short' });
                const endMonth = weekEnd.toLocaleDateString('en-US', { month: 'short' });
                
                // Create week label with actual dates
                let weekLabel;
                if (startMonth === endMonth) {
                    weekLabel = `${startMonth} ${startDay}-${endDay}`;
                } else {
                    weekLabel = `${startMonth} ${startDay}-${endMonth} ${endDay}`;
                }
                
                weeks.push({
                    week: weekLabel,
                    startDate: weekStart,
                    endDate: weekEnd,
                    month: weekStart.toLocaleDateString('en-US', { month: 'short' })
                });
            }
            return weeks;
        }, [tabTimelineRange]);

        // Calculate project bar position and width for actual dates
        const getActualProjectBarStyle = (project: any) => {
            // Ensure we have valid dates, with fallbacks
            let projectStart: Date;
            let projectEnd: Date;
            
            try {
                projectStart = project.actualStart ? new Date(project.actualStart) : 
                              project.plannedStart ? new Date(project.plannedStart) : timelineDates[0];
                projectEnd = project.actualEnd ? new Date(project.actualEnd) : 
                            project.plannedEnd ? new Date(project.plannedEnd) : timelineDates[timelineDates.length - 1];
                
                // Validate dates
                if (isNaN(projectStart.getTime())) projectStart = timelineDates[0];
                if (isNaN(projectEnd.getTime())) projectEnd = timelineDates[timelineDates.length - 1];
            } catch (error) {
                // Fallback to timeline bounds if date parsing fails
                projectStart = timelineDates[0];
                projectEnd = timelineDates[timelineDates.length - 1];
            }
            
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

        // Calculate project bar position and width for baseline/planned dates
        const getBaselineProjectBarStyle = (project: any) => {
            // Use actual planned dates for baseline (no artificial variations)
            let projectStart: Date;
            let projectEnd: Date;
            
            try {
                projectStart = project.plannedStart ? new Date(project.plannedStart) : timelineDates[0];
                projectEnd = project.plannedEnd ? new Date(project.plannedEnd) : timelineDates[timelineDates.length - 1];
                
                // Validate dates
                if (isNaN(projectStart.getTime())) projectStart = timelineDates[0];
                if (isNaN(projectEnd.getTime())) projectEnd = timelineDates[timelineDates.length - 1];
            } catch (error) {
                // Fallback to timeline bounds if date parsing fails
                projectStart = timelineDates[0];
                projectEnd = timelineDates[timelineDates.length - 1];
            }
            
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

        // Get project status color based on actual vs baseline timeline comparison
        const getStatusColor = (project: any) => {
            // If project is completed, always show blue
            if (project.lifecycleStatus === 'completed') return '#1890ff';
            
            // Get actual and baseline dates for comparison
            const actualStart = project.actualStart ? new Date(project.actualStart) : 
                               project.plannedStart ? new Date(project.plannedStart) : null;
            const actualEnd = project.actualEnd ? new Date(project.actualEnd) : 
                             project.plannedEnd ? new Date(project.plannedEnd) : null;
            const baselineStart = project.plannedStart ? new Date(project.plannedStart) : null;
            const baselineEnd = project.plannedEnd ? new Date(project.plannedEnd) : null;
            
            // If we don't have enough date information, fall back to width comparison
            if (!actualEnd || !baselineEnd) {
                const actualBarStyle = getActualProjectBarStyle(project);
                const baselineBarStyle = getBaselineProjectBarStyle(project);
                const actualWidth = parseFloat(actualBarStyle.width);
                const baselineWidth = parseFloat(baselineBarStyle.width);
                
                if (actualWidth <= baselineWidth) {
                    return '#52c41a'; // Green - working/on track
                } else {
                    return '#ff4d4f'; // Red - delayed/extended beyond baseline
                }
            }
            
            // Compare actual end date with baseline end date
            const today = new Date();
            const isActualEndAfterBaseline = actualEnd > baselineEnd;
            const isProjectOverdue = actualEnd > today && baselineEnd < today;
            
            // Color logic: Blue for completed, Green for working/on track, Red for delayed
            if (project.lifecycleStatus === 'completed') {
                return '#1890ff'; // Blue - completed
            } else if (isActualEndAfterBaseline || isProjectOverdue) {
                return '#ff4d4f'; // Red - delayed/extended beyond baseline
            } else {
                return '#52c41a'; // Green - working/on track
            }
        };

        // Calculate LBE marker position at baseline end within actual bar
        const getLBEPositionStyle = (project: any, actualWidth: number, baselineWidth: number) => {
            // Only show LBE if actual timeline is longer than baseline timeline
            if (actualWidth <= baselineWidth) {
                return null; // Don't show LBE
            }
            
            // Position LBE at the end of the baseline bar (within the actual bar)
            const actualStart = parseFloat(getActualProjectBarStyle(project).left);
            const baselineEnd = actualStart + baselineWidth;
            
            // Ensure LBE is within the actual bar bounds
            const actualEnd = actualStart + actualWidth;
            const lbePosition = Math.min(baselineEnd, actualEnd - 3);
            
            return {
                left: `${lbePosition}%`,
                width: '3px',
                backgroundColor: '#ffffff'
            };
        };

                                console.log('GanttTimelineDrawer - tabFilteredProjects:', tabFilteredProjects.length, tabFilteredProjects);
        return (
            <div style={{ padding: '0px' }}>


                {/* Gantt Chart Container */}
                <div style={{ flex: 1, display: 'flex', overflow: 'auto' }}>
                    {/* Timeline Panel */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: '800px' }}>
                        {/* Timeline Header */}
                        <div style={{ 
                                        display: 'flex',
                            borderBottom: '1px solid #f0f0f0',
                            backgroundColor: 'white',
                            height: '80px'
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
                                            <Typography.Text style={{ fontSize: '13px', fontWeight: 'bold', color: '#262626', display: 'block', marginBottom: '4px' }}>
                                                {weekData.week}
                                            </Typography.Text>
                                            <Typography.Text style={{ fontSize: '11px', color: '#666', display: 'block' }}>
                                                {weekData.month}
                                            </Typography.Text>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Gantt Chart Content */}
                        <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
                            {/* Timeline grid */}
                            <div style={{ position: 'relative', height: `${Math.max(tabFilteredProjects.length * 32, 200)}px`, minHeight: '200px', margin: 0, padding: 0 }}>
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

                                {/* Project bars */}
                                {tabFilteredProjects.length === 0 ? (
                                    <div style={{ 
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        height: 200,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#666',
                                        fontSize: '14px'
                                    }}>
                                        No projects to display in timeline
                                    </div>
                                ) : (
                                    tabFilteredProjects.map((project, index) => {
                                    const actualBarStyle = getActualProjectBarStyle(project);
                                    const baselineBarStyle = getBaselineProjectBarStyle(project);
                                    
                                    // Use actual calculated bar styles instead of mock data
                                    const actualStart = parseFloat(actualBarStyle.left);
                                    const actualWidth = parseFloat(actualBarStyle.width);
                                    const baselineStart = parseFloat(baselineBarStyle.left);
                                    const baselineWidth = parseFloat(baselineBarStyle.width);
                                    
                                    const lbeMarkerStyle = getLBEPositionStyle(project, actualWidth, baselineWidth);
                                    
                                    return (
                                        <div key={project.key} style={{ 
                                            position: 'absolute',
                                            top: index * 32,
                                            left: 0,
                                            right: 0,
                                            height: 32,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'center',
                                            gap: 2,
                                            margin: 0,
                                            padding: 0
                                        }}>
                                            {/* Top bar - Actual progress bar */}
                                            <div
                                                style={{
                                                    position: 'absolute',
                                                    left: `${actualStart}%`,
                                                    width: `${actualWidth}%`,
                                                    height: 12,
                                                    backgroundColor: getStatusColor(project),
                                                    borderRadius: 3,
                                                    cursor: 'pointer',
                                                    top: 2
                                                }}
                                                onClick={() => handleProjectClick(project)}
                                            >
                                                {/* LBE Marker at baseline end within actual bar */}
                                                {lbeMarkerStyle && (
                                                    <Tooltip 
                                                        title={`LBE ${project.lbeVersion || 1} - Extended Timeline`}
                                                        placement="top"
                                                    >
                                                        <div
                                                            style={{
                                                                position: 'absolute',
                                                                left: lbeMarkerStyle.left,
                                                                width: '3px',
                                                                height: '100%',
                                                                backgroundColor: '#ffffff',
                                                                top: 0,
                                                                zIndex: 10,
                                                                border: '1px solid #000000',
                                                                cursor: 'pointer'
                                                            }}
                                                        />
                                                    </Tooltip>
                                                )}
                                            </div>
                                            
                                            {/* Bottom bar - Baseline/planned bar */}
                                            <div
                                                style={{
                                                    position: 'absolute',
                                                    left: `${baselineStart}%`,
                                                    width: `${baselineWidth}%`,
                                                    height: 12,
                                                    backgroundColor: '#d0d0d0',
                                                    borderRadius: 3,
                                                    cursor: 'pointer',
                                                    bottom: 2,
                                                    opacity: 0.9
                                                }}
                                                onClick={() => handleProjectClick(project)}
                                            />
                                    </div>
                                );
                            })
                                )}

                                                                {/* Today indicator line */}
                                <div style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: `${todayPosition}%`,
                                    width: '1px',
                                    height: '100%',
                                    zIndex: 100,
                                    backgroundColor: '#666666',
                                    opacity: 0.6,
                                    borderLeft: '1px dotted #666666'
                                }}>
                                    {/* Today label */}
                                    <div style={{ 
                                        position: 'absolute',
                                        top: '-20px',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        color: '#000000',
                                        fontSize: '10px',
                                        fontWeight: 'bold',
                                        whiteSpace: 'nowrap',
                                        zIndex: 101,
                                        backgroundColor: 'white',
                                        padding: '2px 4px',
                                        borderRadius: '2px',
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                                    }}>
                                        Today
                                    </div>
                                </div>

                                {/* Horizontal grid lines */}
                                {tabFilteredProjects.map((_, index) => (
                                    <div key={index} style={{ 
                                        position: 'absolute',
                                        top: (index + 1) * 32,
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

                {/* Legend */}
                <div style={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    gap: '24px', 
                    padding: '12px 16px',
                    borderTop: '1px solid #f0f0f0',
                    backgroundColor: '#fafafa'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ 
                            width: '16px', 
                            height: '12px', 
                            backgroundColor: '#52c41a', 
                            borderRadius: '3px' 
                        }} />
                        <span style={{ fontSize: '12px', color: '#666' }}>Actual</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ 
                            width: '16px', 
                            height: '12px', 
                            backgroundColor: '#d0d0d0', 
                            borderRadius: '3px' 
                        }} />
                        <span style={{ fontSize: '12px', color: '#666' }}>Baseline</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ 
                            width: '16px', 
                            height: '12px', 
                            backgroundColor: '#1890ff', 
                            borderRadius: '3px' 
                        }} />
                        <span style={{ fontSize: '12px', color: '#666' }}>Completed</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ 
                            width: '16px', 
                            height: '12px', 
                            backgroundColor: '#ff4d4f', 
                            borderRadius: '3px' 
                        }} />
                        <span style={{ fontSize: '12px', color: '#666' }}>Delayed</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ 
                            width: '3px', 
                            height: '12px', 
                            backgroundColor: '#000000',
                            border: '1px solid #000000'
                        }} />
                        <span style={{ fontSize: '12px', color: '#666' }}>LBE Marker</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ 
                            width: '1px', 
                            height: '12px', 
                            backgroundColor: '#000000' 
                        }} />
                        <span style={{ fontSize: '12px', color: '#666' }}>Today</span>
                    </div>
                </div>

            </div>
        );
    };

    // If a project ID is present, show the project detail view
    if (projectId) {
        // Find the project to determine if it's a draft
        const project = projectsData.find(p => p.key === projectId);
        if (project && project.lifecycleStatus === 'draft') {
            return <DraftProjectDetail />;
        }
        return <ProjectDetail />;
    }

    return (
        <React.Fragment>
            <ApprovalModal 
                visible={approvalModalVisible}
                onClose={() => setApprovalModalVisible(false)}
            />
            <div className="installation-page">
            <div className="page-header">
                <Breadcrumb style={{ color: '#666666' }}>
                    <Breadcrumb.Item>
                        <Button 
                            type="text" 
                            icon={<HomeOutlined style={{ color: '#666666' }} />} 
                            onClick={() => navigate('/')}
                            style={{ padding: 0, height: 'auto', color: '#666666' }}
                        />
                    </Breadcrumb.Item>
                    <Breadcrumb.Item>Projects</Breadcrumb.Item>
                </Breadcrumb>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <h1>Projects</h1>
                    </div>
                    
                    {/* Search Bar - Center aligned */}
                    <div style={{ 
                        display: 'flex', 
                        justifyContent: 'center', 
                        alignItems: 'center',
                        flex: 1,
                        margin: '0 24px'
                    }}>
                        <Input
                            placeholder="Search for projects, chargers, assignees etc."
                            value={searchValue}
                            onChange={(e) => handleSearch(e.target.value)}
                            style={{
                                width: 300
                            }}
                            size="middle"
                            allowClear
                        />
                    </div>
                    
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <Space size="small">
                            <Typography.Text type="secondary" style={{ fontSize: 13 }}>
                                Group by program
                            </Typography.Text>
                            <Switch 
                                checked={groupByProgram} 
                                onChange={setGroupByProgram}
                                size="small"
                            />
                        </Space>
                        <Badge count={checkCount} size="small" offset={[-4, 4]}>
                            <Button
                                size="large"
                                icon={<CheckOutlined style={{ color: 'white' }} />}
                                style={{
                                    background: '#E23151',
                                    border: '1px solid #E23151',
                                    color: 'white',
                                    height: 40,
                                    borderRadius: 6,
                                    fontWeight: 600,
                                    fontSize: 14,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '0 12px',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                                }}
                                onClick={() => {
                                    setApprovalModalVisible(true);
                                }}
                            />
                        </Badge>
                        <Button
                            size="large"
                            icon={<FontAwesomeIcon icon={faListCheck} style={{ fontSize: '14px' }} />}
                            style={{
                                borderColor: '#E23151',
                                color: '#E23151',
                                height: 40,
                                borderRadius: 4,
                                fontWeight: 600,
                                borderWidth: '1.5px',
                                fontSize: 14
                            }}
                            onClick={() => {
                                console.log('Create Program clicked')
                            }}
                        />
                        <Button 
                            type="primary" 
                            size="large" 
                            icon={<PlusOutlined />}
                            style={{
                                borderRadius: 4,
                                fontSize: 14,
                                color: '#fff',
                                fontWeight: 500,
                                height: 40
                            }}
                            onClick={() => {
                                setCreateProjectModalVisible(true);
                            }}
                        >
                            Create Project
                        </Button>
                    </div>
                </div>
            </div>


            <div className="page-content">
                {/* Commented out metric cards
                <Row gutter={[12, 12]}>
                    <Col xs={24} md={24} lg={10}>
                        <Card size="small" className="stats-card">
                            <div className="stats-card-content">
                                <div className="total-chargers">
                                    <div className="number">{projects.length}</div>
                                    <div className="label">Active Projects</div>
                                </div>
                                <div className="chart-section">
                                    <div className="chart-container">
                                        <div className="chart-row">
                                            <div className="chart-bar">
                                                <ProjectChart
                                                    chartData={chartData}
                                                    projectStats={projectStats}
                                                    hoveredSegment={hoveredSegment}
                                                    setHoveredSegment={setHoveredSegment}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="progress-legend">
                                        {chartData.map((entry, index) => (
                                            <div key={`legend-${index}`} className="legend-item">
                                                <span className="dot" style={{ backgroundColor: entry.color }}></span>
                                                <span>{entry.name} ({entry.value})</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </Col>

                    <Col xs={24} md={24} lg={14}>
                        <Card size="small" className="charger-stats-card">
                            <div className="charger-stats">
                                <div className="charger-stats-row">
                                    <div className="total-chargers">
                                        <div className="number">{chargerStats.total}</div>
                                        <div className="label">Total Chargers</div>
                                    </div>
                                    <div className="charger-types">
                                        <div className="type-card ac">
                                            <div className="type-label">AC</div>
                                            <div className="type-info">
                                                <div className="type-number">
                                                    {chargerStats.ac}
                                                    <span className="type-percentage" style={{
                                                        fontSize: '14px',
                                                        fontWeight: 600,
                                                        color: '#CF1322'
                                                    }}>
                                                        {Math.round((chargerStats.ac / chargerStats.total) * 100)}%
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="type-card dc">
                                            <div className="type-label">DC</div>
                                            <div className="type-info">
                                                <div className="type-number">
                                                    {chargerStats.dc}
                                                    <span className="type-percentage" style={{
                                                        fontSize: '14px',
                                                        fontWeight: 600,
                                                        color: '#D46B08'
                                                    }}>
                                                        {Math.round((chargerStats.dc / chargerStats.total) * 100)}%
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="type-card hpc">
                                            <div className="type-label">HPC</div>
                                            <div className="type-info">
                                                <div className="type-number">
                                                    {chargerStats.hpc}
                                                    <span className="type-percentage" style={{
                                                        fontSize: '14px',
                                                        fontWeight: 600,
                                                        color: '#0065FF'
                                                    }}>
                                                        {Math.round((chargerStats.hpc / chargerStats.total) * 100)}%
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </Col>
                </Row>
                */}

                <Row style={{ marginTop: 16 }}>
                    <Col span={24}>
                        <div style={{ width: '100%' }}>

                            <Tabs
                                activeKey={selectedTab}
                                onChange={setSelectedTab}
                                size="small"
                                items={[
                                    { key: 'draft', label: 'Draft' },
                                    { key: 'in-progress', label: 'In Progress' },
                                    { key: 'completed', label: 'Completed' },
                                    { key: 'archived', label: 'Archived' },
                                ]}
                            />
                        </div>

                        {/* Commented out original table
                        {tabFilteredProjects.length === 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 0', background: 'white', borderRadius: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: 24 }}>
                                {lottieData && (
                                    <Lottie
                                        animationData={lottieData}
                                        style={{ width: 180, marginBottom: 24 }}
                                        loop
                                        autoplay
                                    />
                                )}
                                <div style={{ fontSize: 20, fontWeight: 600, color: '#222', marginBottom: 8 }}>No projects found</div>
                                <div style={{ color: '#888', fontSize: 16, marginBottom: 16 }}>Try adjusting your filters or search to see more results.</div>
                            </div>
                        ) :
                            groupByProgram ? (
                                <Card size="small" className="projects-list-card">
                                    <ProjectsList
                                        projects={tabFilteredProjects}
                                        onStatusChange={handleStatusChange}
                                        programsData={tabFilteredProgramsData}
                                        groupByProgram={groupByProgram}
                                        hideStatusColumn={selectedTab === 'completed' || selectedTab === 'draft'}
                                        statusOptions={statusOptionsByTab[selectedTab]}
                                        onProjectClick={handleProjectClick}
                                    />
                                </Card>
                            ) : (
                                <Card size="small" className="projects-list-card">
                                    <ProjectsList
                                        projects={tabFilteredProjects}
                                        onStatusChange={handleStatusChange}
                                        hideStatusColumn={selectedTab === 'completed' || selectedTab === 'draft'}
                                        statusOptions={statusOptionsByTab[selectedTab]}
                                        onProjectClick={handleProjectClick}
                                    />
                                </Card>
                            )
                        }
                        */}

                        {/* Commented out current table implementation */}
                        {/*
                        {tabFilteredProjects.length === 0 ? (
                            <Card size="small">
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 0' }}>
                                    {lottieData && (
                                        <Lottie
                                            animationData={lottieData}
                                            style={{ width: 120, marginBottom: 16 }}
                                            loop
                                            autoplay
                                        />
                                    )}
                                    <Typography.Title level={4} style={{ marginBottom: 8 }}>No projects found</Typography.Title>
                                    <Typography.Text type="secondary">Try adjusting your filters or search to see more results.</Typography.Text>
                                </div>
                            </Card>
                        ) : groupByProgram ? (
                            // Collapsed Program View
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {tabFilteredProgramsData.map((program) => {
                                    const programProjects = tabFilteredProjects.filter(project => 
                                        program.projects.some(p => p.key === project.key)
                                    );
                                    const totalProjects = programProjects.length;
                                    const completedProjects = programProjects.filter(p => p.status === 'completed').length;
                                    const progressPercentage = totalProjects > 0 ? Math.round((completedProjects / totalProjects) * 100) : 0;
                                    
                                    return (
                                        <Card 
                                            key={program.name}
                                            size="small" 
                                            style={{ 
                                                borderRadius: '6px',
                                                border: '1px solid #f0f0f0',
                                                boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                                            }}
                                        >
                                            <div style={{ 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'space-between',
                                                padding: '6px 0'
                                            }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <RightOutlined style={{ color: '#8c8c8c', fontSize: '10px' }} />
                                                    <div>
                                                        <div style={{ fontSize: '9px', color: '#8c8c8c', marginBottom: '1px' }}>
                                                            Program
                                                        </div>
                                                        <div style={{ fontSize: '12px', fontWeight: '600', color: '#262626' }}>
                                                            {program.name}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, maxWidth: '160px' }}>
                                                    <div style={{ 
                                                        flex: 1, 
                                                        height: '6px', 
                                                        backgroundColor: '#f5f5f5', 
                                                        borderRadius: '3px',
                                                        overflow: 'hidden'
                                                    }}>
                                                        <div style={{
                                                            width: `${progressPercentage}%`,
                                                            height: '100%',
                                                            backgroundColor: '#52c41a',
                                                            borderRadius: '3px',
                                                            transition: 'width 0.3s ease'
                                                        }} />
                                                    </div>
                                                    <span style={{ fontSize: '10px', color: '#8c8c8c', minWidth: '25px' }}>
                                                        {progressPercentage}%
                                                    </span>
                                                </div>

                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <div style={{ textAlign: 'right' }}>
                                                        <div style={{ fontSize: '9px', color: '#8c8c8c', marginBottom: '1px' }}>
                                                            Schedule
                                                        </div>
                                                        <div style={{ fontSize: '10px', color: '#262626' }}>
                                                            {program.projects[0]?.plannedStart ? 
                                                                `${new Date(program.projects[0].plannedStart).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} - ${new Date(program.projects[0].plannedEnd || program.projects[0].plannedStart).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` 
                                                                : 'TBD'
                                                            }
                                                        </div>
                                                    </div>
                                                    <Button 
                                                        type="primary" 
                                                        size="small"
                                                        style={{
                                                            backgroundColor: '#E23151',
                                                            borderColor: '#E23151',
                                                            borderRadius: '4px',
                                                            height: '28px',
                                                            padding: '0 12px',
                                                            fontSize: '11px',
                                                            fontWeight: '500',
                                                            color: 'white'
                                                        }}
                                                    >
                                                        New Project
                                                    </Button>
                                                </div>
                                            </div>
                                        </Card>
                                    );
                                })}
                            </div>
                        ) : (
                            <Card size="small" className="projects-list-card">
                                <ProjectsTable
                                    projects={tabFilteredProjects}
                                    onProjectClick={handleProjectClick}
                                    searchTerm={searchTerm}
                                    onSearchChange={setSearchTerm}
                                    statusFilter={statusFilter}
                                    onStatusFilterChange={setStatusFilter}
                                    programFilter={programFilter}
                                    onProgramFilterChange={setProgramFilter}
                                    assigneeFilter={assigneeFilter || 'all'}
                                    onAssigneeFilterChange={setAssigneeFilter}
                                    onResetFilters={clearAllFilters}
                                    onTableFilterChange={handleTableFilterChange}
                                    tableFilters={tableFilters}
                                />
                            </Card>
                        )}
                        */}

                        {/* Projects Table and Timeline Layout */}
                        <div style={{ position: 'relative' }}>
                            {/* Table Header with Toggle Button */}
                            <div style={{ 
                                display: 'flex', 
                                justifyContent: 'space-between', 
                                alignItems: 'center',
                                marginBottom: '8px',
                                marginTop: '-16px',
                                padding: '0px'
                            }}>
                                {/* Left side - Date Filter Dropdown (only for completed tab) or empty space */}
                                <div style={{ flex: 1 }}>
                                    {selectedTab === 'completed' && (
                                        <div style={{ position: 'relative' }}>
                                            <Select
                                                placeholder="Select date range"
                                                size="small"
                                                style={{
                                                    height: 28,
                                                    borderRadius: 4,
                                                    borderColor: '#d9d9d9',
                                                    fontWeight: 500,
                                                    width: 120,
                                                    fontSize: '12px'
                                                }}
                                                value={headerDateFilter}
                                                onChange={(value) => {
                                                    if (value === 'custom') {
                                                        setShowCustomDatePicker(true)
                                                    } else {
                                                        setHeaderDateFilter(value)
                                                        setShowCustomDatePicker(false)
                                                    }
                                                    console.log('Selected date range:', value)
                                                }}
                                                options={[
                                                    { value: 'today', label: 'Today' },
                                                    { value: 'last7days', label: 'Last 7 days' },
                                                    { value: 'last15days', label: 'Last 15 days' },
                                                    { value: 'last30days', label: 'Last 30 Days' },
                                                    { value: 'custom', label: 'Custom' }
                                                ]}
                                            />
                                            {showCustomDatePicker && (
                                                <div style={{
                                                    position: 'absolute',
                                                    top: '100%',
                                                    left: 0,
                                                    zIndex: 1000,
                                                    background: '#fff',
                                                    border: '1px solid #d9d9d9',
                                                    borderRadius: 4,
                                                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                                    padding: 8,
                                                    marginTop: 4
                                                }}>
                                                    <DatePicker
                                                        placeholder="Select custom date"
                                                        format="YYYY-MM-DD"
                                                        open={true}
                                                        onChange={(date, dateString) => {
                                                            setHeaderDateFilter(`custom:${dateString}`)
                                                            setShowCustomDatePicker(false)
                                                        }}
                                                        onOpenChange={(open) => {
                                                            if (!open) {
                                                                setShowCustomDatePicker(false)
                                                            }
                                                        }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                                
                                {/* Right side - Timeline Toggle (always visible) */}
                                <div style={{ 
                                    flex: 0, 
                                    marginLeft: 'auto',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    whiteSpace: 'nowrap'
                                }}>
                                    <Typography.Text type="secondary" style={{ 
                                        fontSize: 13, 
                                        lineHeight: 1,
                                        whiteSpace: 'nowrap'
                                    }}>
                                        Timeline
                                    </Typography.Text>
                                    <Switch 
                                        checked={drawerVisible} 
                                        onChange={setDrawerVisible}
                                        size="small"
                                    />
                                </div>
                            </div>
                            
                            <div style={{ display: 'flex', gap: '16px', height: '600px' }}>
                                {/* Table Section - 50% width */}
                                <div style={{ 
                                    flex: drawerVisible ? '1' : '1',
                                    minWidth: drawerVisible ? '50%' : '100%',
                                    position: 'relative',
                                    height: '100%'
                                }}>
                                    <Table
                                        columns={(() => {
                                            // Base columns that are always shown
                                            const baseColumns = [
                                                {
                                                    title: <span style={{ fontWeight: 'bold', color: '#000000' }}>Project Name</span>,
                                                    dataIndex: 'stationName',
                                                    key: 'stationName',
                                                    width: 180,
                                                    ellipsis: { showTitle: false },
                                                    fixed: 'left' as const,
                                                    filters: projectsData.map(project => ({ text: project.stationName, value: project.stationName })),
                                                    onFilter: (value: any, record: any) => record.stationName === value,
                                                    filterSearch: true,
                                                    sorter: (a: any, b: any) => a.stationName.localeCompare(b.stationName),
                                                    sortDirections: ['ascend', 'descend'] as any[],
                                                    render: (text: string, record: any) => (
                                                        <Typography.Link
                                                            style={{ fontSize: '12px', padding: 0, height: 'auto', color: '#000000', whiteSpace: 'nowrap' }}
                                                            onClick={() => handleProjectClick(record)}
                                                        >
                                                            {text}
                                                        </Typography.Link>
                                                    )
                                                },
                                                {
                                                    title: 'Charger',
                                                    dataIndex: 'chargers',
                                                    key: 'chargers',
                                                    width: 80,
                                                    align: 'left' as const,
                                                    ellipsis: { showTitle: false },
                                                    filters: [
                                                        { text: 'AC Chargers', value: 'AC' },
                                                        { text: 'DC Chargers', value: 'DC' },
                                                        { text: 'HPC Chargers', value: 'HPC' },
                                                        { text: 'Mixed Types', value: 'Mixed' }
                                                    ],
                                                    onFilter: (value: any, record: any) => {
                                                        const chargerType = record.charger || '';
                                                        switch (value) {
                                                            case 'AC': return chargerType.toLowerCase().includes('ac');
                                                            case 'DC': return chargerType.toLowerCase().includes('dc');
                                                            case 'HPC': return chargerType.toLowerCase().includes('hpc');
                                                            case 'Mixed': return chargerType.toLowerCase().includes('mixed');
                                                            default: return true;
                                                        }
                                                    },
                                                    render: (_: any, record: any) => {
                                                        // Get charger information from the record
                                                        const chargerInfo = record.charger || 'Unknown';
                                                        
                                                        const tooltipContent = (
                                                            <div style={{ maxWidth: '280px' }}>
                                                                <div style={{ 
                                                                    color: '#666', 
                                                                    fontSize: '11px',
                                                                    padding: '8px',
                                                                    backgroundColor: '#f8f9fa',
                                                                    borderRadius: '4px',
                                                                    border: '1px solid #e9ecef'
                                                                }}>
                                                                    <strong>Charger Type:</strong> {chargerInfo}
                                                                </div>
                                                            </div>
                                                        );
                                                        
                                                        return (
                                                            <span>
                                                                1
                                                                <Tooltip 
                                                                    title={tooltipContent}
                                                                    placement="right"
                                                                    overlayStyle={{ maxWidth: '250px' }}
                                                                >
                                                                    <span 
                                                                        style={{ 
                                                                            display: 'inline-block',
                                                                            width: '16px', 
                                                                            height: '16px', 
                                                                            borderRadius: '50%', 
                                                                            border: '1px solid #1890ff', 
                                                                            backgroundColor: '#e6f7ff', 
                                                                            fontSize: '10px', 
                                                                            color: '#1890ff', 
                                                                            cursor: 'pointer',
                                                                            textAlign: 'center',
                                                                            lineHeight: '16px',
                                                                            marginLeft: '4px'
                                                                        }}
                                                                    >
                                                                        i
                                                                    </span>
                                                                </Tooltip>
                                                            </span>
                                                        );
                                                    }
                                                },
                                                {
                                                    title: 'Assignee',
                                                    dataIndex: 'assignees',
                                                    key: 'assignees',
                                                    width: 100,
                                                    ellipsis: { showTitle: false },
                                                    filters: Array.from(new Set(projectsData.flatMap(project => project.assignees || []))).map(assignee => ({ text: assignee, value: assignee })),
                                                    onFilter: (value: any, record: any) => record.assignees && record.assignees.includes(value as string),
                                                    filterSearch: true,
                                                    render: (assignees: string[]) => (
                                                        <span>
                                                            <Tag color="blue">{assignees && assignees.length > 0 ? assignees[0] : '-'}</Tag>
                                                            {assignees && assignees.length > 1 && (
                                                                <Tag color="default" style={{ marginLeft: '4px' }}>{assignees[1]}</Tag>
                                                            )}
                                                            {assignees && assignees.length > 2 && (
                                                                <Tooltip 
                                                                    title={
                                                                        <div>
                                                                            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Additional Assignees:</div>
                                                                            {assignees.slice(2).map((assignee, index) => (
                                                                                <div key={index} style={{ fontSize: '12px', marginBottom: '2px' }}>
                                                                                    {assignee}
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    }
                                                                    placement="top"
                                                                >
                                                                    <Tag color="default" style={{ marginLeft: '4px', cursor: 'pointer' }}>
                                                                        +{assignees.length - 2}
                                                                    </Tag>
                                                                </Tooltip>
                                                            )}
                                                        </span>
                                                    )
                                                }
                                            ];

                                            // Check if current tab has any draft projects
                                            const hasDraftProjects = tabFilteredProjects.some(project => project.lifecycleStatus === 'draft');
                                            
                                            // Check if current tab is "completed"
                                            const isCompletedTab = selectedTab === 'completed';
                                            
                                            // Check if current tab is "archived"
                                            const isArchivedTab = selectedTab === 'archived';
                                            
                                            // Additional columns for non-draft projects
                                            const additionalColumns = [
                                                // Status column - only show in archived tab
                                                ...(isArchivedTab ? [{
                                                    title: 'Status',
                                                    dataIndex: 'archivedType',
                                                    key: 'archivedType',
                                                    width: 120,
                                                    ellipsis: { showTitle: false },
                                                    filters: [
                                                        { text: 'On-hold', value: 'on-hold' },
                                                        { text: 'Deactivated', value: 'deactivated' }
                                                    ],
                                                    onFilter: (value: any, record: any) => record.archivedType === value,
                                                    filterSearch: true,
                                                    render: (archivedType: string) => {
                                                        if (archivedType === 'on-hold') {
                                                            return <Tag color="orange">On-hold</Tag>;
                                                        } else if (archivedType === 'deactivated') {
                                                            return <Tag color="red">Deactivated</Tag>;
                                                        }
                                                        return null;
                                                    }
                                                }] : []),
                                                {
                                                    title: 'Stage',
                                                    children: [
                                                        {
                                                            title: <span style={{ fontSize: '11px', fontWeight: 'normal' }}>Exec</span>,
                                                            dataIndex: 'stage1',
                                                            key: 'stage1',
                                                            width: 50,
                                                            align: 'center' as const,
                                                            render: () => (
                                                                <img
                                                                    src="/stages/completed.svg"
                                                                    alt="Executive Project"
                                                                    style={{
                                                                        width: '18px',
                                                                        height: '18px',
                                                                        display: 'block',
                                                                        margin: '0 auto'
                                                                    }}
                                                                />
                                                            )
                                                        },
                                                        {
                                                            title: <span style={{ fontSize: '11px', fontWeight: 'normal' }}>Perm</span>,
                                                            dataIndex: 'stage2',
                                                            key: 'stage2',
                                                            width: 50,
                                                            align: 'center' as const,
                                                            render: () => (
                                                                <img
                                                                    src={isCompletedTab ? "/stages/completed.svg" : "/stages/working.svg"}
                                                                    alt="Permitting"
                                                                    style={{
                                                                        width: '18px',
                                                                        height: '18px',
                                                                        display: 'block',
                                                                        margin: '0 auto'
                                                                    }}
                                                                />
                                                            )
                                                        },
                                                        {
                                                            title: <span style={{ fontSize: '11px', fontWeight: 'normal' }}>Inst Plan</span>,
                                                            dataIndex: 'stage3',
                                                            key: 'stage3',
                                                            width: 50,
                                                            align: 'center' as const,
                                                            render: () => (
                                                                <img
                                                                    src={isCompletedTab ? "/stages/completed.svg" : "/stages/delayed.svg"}
                                                                    alt="Installation Planning"
                                                                    style={{
                                                                        width: '18px',
                                                                        height: '18px',
                                                                        display: 'block',
                                                                        margin: '0 auto'
                                                                    }}
                                                                />
                                                            )
                                                        },
                                                        {
                                                            title: <span style={{ fontSize: '11px', fontWeight: 'normal' }}>Install</span>,
                                                            dataIndex: 'stage4',
                                                            key: 'stage4',
                                                            width: 50,
                                                            align: 'center' as const,
                                                            render: () => (
                                                                <img
                                                                    src={isCompletedTab ? "/stages/completed.svg" : "/stages/working.svg"}
                                                                    alt="In Installation"
                                                                    style={{
                                                                        width: '18px',
                                                                        height: '18px',
                                                                        display: 'block',
                                                                        margin: '0 auto'
                                                                    }}
                                                                />
                                                            )
                                                        },
                                                        {
                                                            title: <span style={{ fontSize: '11px', fontWeight: 'normal' }}>Oper</span>,
                                                            dataIndex: 'stage5',
                                                            key: 'stage5',
                                                            width: 50,
                                                            align: 'center' as const,
                                                            render: () => (
                                                                <img
                                                                    src={isCompletedTab ? "/stages/completed.svg" : "/stages/unassinged.svg"}
                                                                    alt="Operational"
                                                                    style={{
                                                                        width: '18px',
                                                                        height: '18px',
                                                                        display: 'block',
                                                                        margin: '0 auto'
                                                                    }}
                                                                />
                                                            )
                                                        }
                                                    ]
                                                },
                                                {
                                                    title: 'Progress',
                                                    dataIndex: 'progress',
                                                    key: 'progress',
                                                    width: 150,
                                                    ellipsis: { showTitle: false },
                                                    filters: [
                                                        { text: '0-25%', value: '0-25' },
                                                        { text: '26-50%', value: '26-50' },
                                                        { text: '51-75%', value: '51-75' },
                                                        { text: '76-100%', value: '76-100' }
                                                    ],
                                                    onFilter: (value: any, record: any) => {
                                                        const progress = record.progress || 0;
                                                        switch (value) {
                                                            case '0-25': return progress >= 0 && progress <= 25;
                                                            case '26-50': return progress >= 26 && progress <= 50;
                                                            case '51-75': return progress >= 51 && progress <= 75;
                                                            case '76-100': return progress >= 76 && progress <= 100;
                                                            default: return true;
                                                        }
                                                    },
                                                    render: (_: any, record: any) => {
                                                        // Get the actual progress from the project data
                                                        const progressPercent = isCompletedTab ? 100 : (record.progress || 0);
                                                        
                                                        return (
                                                            <span>
                                                                <Progress
                                                                    percent={progressPercent}
                                                                    size="small"
                                                                    showInfo={false}
                                                                    strokeColor="#1890ff"
                                                                    trailColor="#f0f0f0"
                                                                    strokeWidth={8}
                                                                    style={{ width: '70px', display: 'inline-block' }}
                                                                />
                                                                <span style={{ fontSize: '11px', marginLeft: '4px' }}>{progressPercent}%</span>
                                                            </span>
                                                        );
                                                    }
                                                },
                                                {
                                                    title: 'LBE',
                                                    dataIndex: 'lbe',
                                                    key: 'lbe',
                                                    width: 140,
                                                    ellipsis: { showTitle: false },
                                                    filters: [
                                                        { text: 'LBE v1', value: '1' },
                                                        { text: 'LBE v2', value: '2' },
                                                        { text: 'LBE v3', value: '3' },
                                                        { text: 'LBE v4+', value: '4+' }
                                                    ],
                                                    onFilter: (value: any, record: any) => {
                                                        const version = record.lbeVersion || 1;
                                                        switch (value) {
                                                            case '1': return version === 1;
                                                            case '2': return version === 2;
                                                            case '3': return version === 3;
                                                            case '4+': return version >= 4;
                                                            default: return true;
                                                        }
                                                    },
                                                    sorter: (a: any, b: any) => new Date(a.lbe || 0).getTime() - new Date(b.lbe || 0).getTime(),
                                                    sortDirections: ['ascend', 'descend'] as any[],
                                                    render: (_: any, record: any) => {
                                                        const lbeDate = record.lbeDate || '2020-11-08';
                                                        const lbeVersion = record.lbeVersion || 1;
                                                        
                                                        // Format date to DD Mon YYYY
                                                        const date = new Date(lbeDate);
                                                        const formattedDate = date.toLocaleDateString('en-GB', {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric'
                                                        });
                                                        
                                                        // Check if editing should be disabled for completed or archived projects
                                                        const isEditingDisabled = isCompletedTab || isArchivedTab;
                                                        const isInlineEditing = inlineEditingProject === record.key;
                                                        
                                                        return (
                                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                                {isInlineEditing ? (
                                                                    <DatePicker
                                                                        size="small"
                                                                        format="YYYY-MM-DD"
                                                                        defaultValue={dayjs(lbeDate)}
                                                                        onChange={(date) => {
                                                                            if (date) {
                                                                                handleInlineLBESave(record.key, date.format('YYYY-MM-DD'));
                                                                            }
                                                                        }}
                                                                        onOpenChange={(open) => {
                                                                            if (!open) {
                                                                                handleInlineLBECancel();
                                                                            }
                                                                        }}
                                                                        style={{
                                                                            width: '120px',
                                                                            fontSize: '11px'
                                                                        }}
                                                                        autoFocus
                                                                    />
                                                                ) : (
                                                                    <>
                                                                        {formattedDate} <Tag color="blue">LBE {lbeVersion}</Tag>
                                                                        {!isEditingDisabled && (
                                                                            <Button
                                                                                type="text"
                                                                                size="small"
                                                                                icon={<EditOutlined style={{ fontSize: '12px' }} />}
                                                                                onClick={(e) => {
                                                                                    e.stopPropagation();
                                                                                    handleInlineLBEEdit(record.key);
                                                                                }}
                                                                                style={{
                                                                                    padding: '2px',
                                                                                    height: 'auto',
                                                                                    minWidth: 'auto',
                                                                                    color: '#666'
                                                                                }}
                                                                            />
                                                                        )}
                                                                    </>
                                                                )}
                                                            </span>
                                                        );
                                                    }
                                                }
                                            ];
                                            
                                            // If there are draft projects in the current tab, only show base columns
                                            // Otherwise show all columns
                                            return hasDraftProjects ? baseColumns : [...baseColumns, ...additionalColumns];
                                        })()}
                            dataSource={tabFilteredProjects}
                            rowKey="key"
                            pagination={{
                                pageSize: 20,
                                showSizeChanger: true,
                                showQuickJumper: true,
                                style: { 
                                    padding: '16px 16px 16px 16px',
                                    borderTop: '1px solid #f0f0f0',
                                    backgroundColor: '#fafafa',
                                    margin: 0
                                },
                                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
                            }}
                            scroll={{ x: 'max-content' }}
                            style={{ borderRadius: 4, overflow: 'hidden' }}
                            size="small"

                            components={{
                                body: {
                                    row: (props: any) => (
                                        <tr {...props} style={{ height: '32px' }} />
                                    )
                                }
                            }}
                            locale={{
                                emptyText: (
                                    <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                                        No projects found
                                    </div>
                                )
                            }}
                            />
                                    </div>
                                
                                {/* Gantt Chart for All Projects */}
                                <div style={{ 
                                    backgroundColor: 'white', 
                                    borderRadius: '8px', 
                                    overflow: 'hidden',
                                    marginLeft: '-16px',
                                    padding: '0px'
                                }}>
                                    <GanttTimelineDrawer />
                                </div>
                                
                                {/* Timeline Section - 50% width when visible */}
                                {drawerVisible && (
                                    <div style={{ 
                                        flex: '1',
                                        minWidth: '50%',
                                        backgroundColor: 'white', 
                                        borderRadius: '8px', 
                                        border: '1px solid #f0f0f0',
                                        overflow: 'hidden',
                                        padding: '0px',
                                        height: '100%'
                                    }}>
                                        <GanttTimelineDrawer />
                                    </div>
                                )}
                            </div>
                        </div>
                    </Col>
                </Row>
            </div>
        </div>

        {/* Create Project Modal */}
        <CreateProjectModal
            visible={createProjectModalVisible}
            onClose={() => setCreateProjectModalVisible(false)}
            onSave={(projectData) => {
                console.log('New project data:', projectData);
                // Here you would typically save the project to your backend
                // For now, we'll just close the modal
                setCreateProjectModalVisible(false);
            }}
        />

        {/* LBE Edit Modal */}
        <Modal
            title={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ClockCircleOutlined style={{ color: '#1890ff' }} />
                    <span>Last Best Estimate (LBE) - {editingProject?.stationName}</span>
                </div>
            }
            open={isLBEEditModalVisible}
            onCancel={() => {
                setIsLBEEditModalVisible(false);
                setIsCalendarModalVisible(false);
                setEditingProject(null);
                setNewLBEDate('');
                setTempSelectedLBEDate('');
            }}
            footer={null}
            width={500}
            style={{ top: 20 }}
        >
            <div style={{ padding: '4px' }}>
                {/* LBE History */}
                <div style={{ marginBottom: '8px', marginTop: '8px' }}>
                    <div style={{ maxHeight: '180px', overflowY: 'auto', marginTop: '2px' }}>
                        <Timeline
                            style={{ margin: 0 }}
                            items={[
                                {
                                    color: '#1890ff',
                                    children: (
                                        <div style={{ padding: '2px 0px', marginTop: '8px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <Text strong style={{ fontSize: '12px', color: '#172b4d' }}>
                                                        LBE {editingProject?.lbeVersion || 1}
                                                    </Text>
                                                    <Tag
                                                        style={{
                                                            fontSize: '10px',
                                                            padding: '2px 8px',
                                                            height: '20px',
                                                            lineHeight: '16px',
                                                            backgroundColor: '#E23151',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '12px',
                                                            fontWeight: '600',
                                                            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                                                        }}
                                                    >
                                                        CURRENT
                                                    </Tag>
                                                    <Text style={{ fontSize: '11px', color: '#1890ff', fontWeight: '500' }}>
                                                        {editingProject?.lbeDate ? dayjs(editingProject.lbeDate).format('DD MMM YYYY') : 'Not set'}
                                                    </Text>
                                                </div>
                                                <div style={{ position: 'relative' }}>
                                                    <Button
                                                        type="text"
                                                        icon={<PlusOutlined />}
                                                        onClick={() => setIsCalendarModalVisible(!isCalendarModalVisible)}
                                                        style={{
                                                            width: '24px',
                                                            height: '24px',
                                                            padding: '0',
                                                            border: '1px solid #E23151',
                                                            borderRadius: '6px',
                                                            backgroundColor: '#fff2f0',
                                                            color: '#E23151',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center'
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.currentTarget.style.backgroundColor = '#ffe7e6';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.currentTarget.style.backgroundColor = '#fff2f0';
                                                        }}
                                                    />
                                                    {isCalendarModalVisible && (
                                                        <div
                                                            style={{
                                                                position: 'absolute',
                                                                top: '100%',
                                                                right: 0,
                                                                zIndex: 9998,
                                                                marginTop: '4px',
                                                                padding: '0',
                                                                minWidth: '280px',
                                                                backgroundColor: 'white',
                                                                borderRadius: '8px',
                                                                border: '1px solid #e8e8e8',
                                                                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                                                                overflow: 'hidden'
                                                            }}
                                                            onClick={(e) => e.stopPropagation()}
                                                        >
                                                            <div style={{ padding: '0' }}>
                                                                <DatePicker
                                                                    open={true}
                                                                    showTime={false}
                                                                    format="YYYY-MM-DD"
                                                                    inputReadOnly={false}
                                                                    allowClear={false}
                                                                    suffixIcon={null}
                                                                    showToday={true}
                                                                    style={{
                                                                        border: 'none',
                                                                        backgroundColor: 'transparent',
                                                                        width: '100%'
                                                                    }}
                                                                    popupStyle={{
                                                                        border: 'none',
                                                                        boxShadow: 'none',
                                                                        backgroundColor: 'transparent',
                                                                        zIndex: 9999,
                                                                        padding: '0'
                                                                    }}
                                                                    panelRender={(panelNode) => (
                                                                        <div style={{
                                                                            backgroundColor: 'white',
                                                                            borderRadius: '8px',
                                                                            border: '1px solid #e8e8e8',
                                                                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                                                                            overflow: 'hidden'
                                                                        }}>
                                                                            {panelNode}
                                                                            <div style={{ 
                                                                                display: 'flex', 
                                                                                gap: '8px', 
                                                                                justifyContent: 'flex-end',
                                                                                padding: '8px',
                                                                                borderTop: '1px solid #f0f0f0',
                                                                                backgroundColor: '#fafafa'
                                                                            }}>
                                                                                <Button
                                                                                    size="small"
                                                                                    type="primary"
                                                                                    disabled={!tempSelectedLBEDate}
                                                                                    onClick={() => {
                                                                                        if (tempSelectedLBEDate) {
                                                                                            setNewLBEDate(tempSelectedLBEDate);
                                                                                            setIsCalendarModalVisible(false);
                                                                                            setIsLBEEditModalVisible(false);
                                                                                            handleLBEConfirm();
                                                                                        }
                                                                                    }}
                                                                                    style={{
                                                                                        fontSize: '12px',
                                                                                        padding: '4px 12px',
                                                                                        height: '28px',
                                                                                        borderRadius: '4px',
                                                                                        backgroundColor: '#E23151',
                                                                                        borderColor: '#E23151',
                                                                                        color: 'white'
                                                                                    }}
                                                                                >
                                                                                    OK
                                                                                </Button>
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                    onChange={(date) => {
                                                                        if (date) {
                                                                            const dateString = date.format('YYYY-MM-DD');
                                                                            setTempSelectedLBEDate(dateString);
                                                                        }
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <Text type="secondary" style={{ fontSize: '10px', color: '#6b778c' }}>
                                                Current LBE for {editingProject?.stationName}
                                            </Text>
                                        </div>
                                    )
                                }
                            ]}
                        />
                    </div>
                </div>
            </div>
        </Modal>
        </React.Fragment>
    );
};

export default Installation; 