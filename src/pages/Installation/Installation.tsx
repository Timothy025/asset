import React, { useState, useMemo, useCallback, useEffect } from 'react';
import ApprovalModal from '../../components/ApprovalModal';
import { Card, Row, Col, Breadcrumb, Select, Switch, Button, Input, Tabs, Table, Tag, Tooltip, DatePicker, Popover, Space, Typography, Badge, Progress } from 'antd';
import { RightOutlined, InfoCircleOutlined, CalendarOutlined, PlusOutlined, CheckOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { HomeOutlined } from '@ant-design/icons';


import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { colors } from '../../styles/theme';
import ProjectsList, { ProjectData } from '../../components/ProjectsList/ProjectsList';
import ProjectsTable from '../../components/ProjectsTable/ProjectsTable';
import ProjectDetail from '../ProjectDetail/ProjectDetail';
import './Installation.css';
import { parseISO } from 'date-fns';
import { subDays, addDays } from 'date-fns';
import prototypeData from '../../assets/prototypeData.json';
import Lottie from 'lottie-react';
import { useNavigate, useParams } from 'react-router-dom';

const { Text } = Typography;

type StatusType = 'on-track' | 'at-risk' | 'delayed' | 'na' | 'completed';
type StageStatusType = 'completed' | 'in-progress' | 'not-started' | 'on-track' | 'delayed' | 'at-risk';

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
    
    // Add CSS for single-line table rows
    useEffect(() => {
        const tableStyles = `
            .single-line-row .ant-table-cell {
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
                font-size: 14px !important;
            }
            
            .single-line-row .ant-table-cell .ant-typography {
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
            }
            
            .single-line-row .ant-table-cell .ant-tag {
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
                flex-shrink: 0 !important;
                max-width: 60px !important;
                height: 20px !important;
                line-height: 18px !important;
            }
            
            .single-line-row .ant-table-cell .ant-progress {
                white-space: nowrap !important;
            }
            
            .single-line-row .ant-table-cell img {
                white-space: nowrap !important;
            }
            
            .single-line-row .ant-table-cell span {
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
            }
            
            .single-line-row .ant-table-tbody > tr > td[data-column-key*="stage"] {
                text-align: center !important;
                padding: 4px 8px !important;
            }
            
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage1"],
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage2"],
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage3"],
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage4"],
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage5"] {
                text-align: center !important;
                padding: 4px 8px !important;
            }
            
            .single-line-row .ant-table-tbody > tr > td[data-column-key*="stage"] div {
                text-align: center !important;
                display: flex !important;
                justify-content: center !important;
                align-items: center !important;
            }
            
            /* Target individual stage sub-columns */
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage1"],
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage2"],
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage3"],
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage4"],
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage5"] {
                text-align: center !important;
                padding: 4px 8px !important;
            }
            
            /* Target the div containers inside stage cells */
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage1"] > div,
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage2"] > div,
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage3"] > div,
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage4"] > div,
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage5"] > div {
                text-align: center !important;
                display: flex !important;
                justify-content: center !important;
                align-items: center !important;
                width: 100% !important;
            }
            
            /* Target the images inside stage cells */
            .single-line-row .ant-table-tbody > tr > td[data-column-key*="stage"] img {
                display: block !important;
                margin: 0 !important;
                padding: 0 !important;
            }
            
            /* Remove padding and margin from stage cell containers */
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage1"] > div,
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage2"] > div,
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage3"] > div,
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage4"] > div,
            .single-line-row .ant-table-tbody > tr > td[data-column-key="stage5"] > div {
                text-align: center !important;
                display: flex !important;
                justify-content: center !important;
                align-items: center !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
            }
            
            /* More aggressive targeting for stage columns */
            .ant-table-tbody > tr > td[data-column-key*="stage"] {
                text-align: center !important;
                padding: 4px 8px !important;
            }
            
            .ant-table-tbody > tr > td[data-column-key*="stage"] > div {
                text-align: center !important;
                display: flex !important;
                justify-content: center !important;
                align-items: center !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
            }
            
            .ant-table-tbody > tr > td[data-column-key*="stage"] img {
                display: block !important;
                margin: 0 !important;
                padding: 0 !important;
            }
            
            /* Ensure stage headers are also centered */
            .ant-table-thead > tr > th[data-column-key*="stage"] {
                text-align: center !important;
            }
            
            /* Center the stage header text */
            .ant-table-thead > tr > th[data-column-key="stage1"],
            .ant-table-thead > tr > th[data-column-key="stage2"],
            .ant-table-thead > tr > th[data-column-key="stage3"],
            .ant-table-thead > tr > th[data-column-key="stage4"],
            .ant-table-thead > tr > th[data-column-key="stage5"] {
                text-align: center !important;
                padding: 8px 4px !important;
            }
            
            /* Ensure perfect alignment between header and content */
            .ant-table-tbody > tr > td[data-column-key="stage1"],
            .ant-table-tbody > tr > td[data-column-key="stage2"],
            .ant-table-tbody > tr > td[data-column-key="stage3"],
            .ant-table-tbody > tr > td[data-column-key="stage4"],
            .ant-table-tbody > tr > td[data-column-key="stage5"] {
                text-align: center !important;
                padding: 4px 4px !important;
                vertical-align: middle !important;
            }
            
            .compact-table .ant-table-thead > tr > th {
                padding: 8px 12px !important;
                background-color: #fafafa !important;
                border-bottom: 1px solid #f0f0f0 !important;
                font-weight: 600 !important;
                font-size: 12px !important;
                line-height: 1.2 !important;
            }
            
            .compact-table .ant-table-tbody > tr > td {
                padding: 8px 12px !important;
                border-bottom: 1px solid #f0f0f0 !important;
                line-height: 1.2 !important;
                font-size: 14px !important;
            }
            
            .compact-table .ant-table-tbody > tr {
                padding: 8px 0 !important;
            }
            
            .compact-table .ant-table-tbody > tr:hover > td {
                background-color: #f5f5f5 !important;
            }
            

            
            .compact-table .ant-table-cell .charger-count {
                color: #666 !important;
                font-size: 12px !important;
            }
            
            .compact-table .ant-table-tbody > tr > td[data-column-key="chargers"],
            .compact-table .ant-table-tbody > tr > td[data-column-key="lbe"] {
                text-align: left !important;
                padding-left: 16px !important;
            }
            
            .compact-table .ant-table-tbody > tr > td[data-column-key*="stage"] {
                text-align: center !important;
                padding: 4px 8px !important;
            }
            
            .compact-table .ant-table-cell .ant-typography {
                font-size: 16px !important;
                font-weight: 500 !important;
            }
            
            .compact-table .ant-table-tbody > tr > td:nth-child(4),
            .compact-table .ant-table-tbody > tr > td:nth-child(5),
            .compact-table .ant-table-tbody > tr > td:nth-child(6),
            .compact-table .ant-table-tbody > tr > td:nth-child(7),
            .compact-table .ant-table-tbody > tr > td:nth-child(8) {
                padding-left: 24px !important;
            }
        `;
        
        const styleSheet = document.createElement('style');
        styleSheet.textContent = tableStyles;
        document.head.appendChild(styleSheet);
        
        return () => {
            document.head.removeChild(styleSheet);
        };
    }, []);
    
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
        navigate(`/installation/project/${project.key}?view=kanban&expandAll=true`);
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

    const stageNames = ['planning', 'design', 'procurement', 'installation', 'commissioning'];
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

        // Generate timeline weeks for header
        const timelineWeeks = useMemo(() => {
            const weeks = [];
            const startDate = tabTimelineRange.minDate;
            const endDate = tabTimelineRange.maxDate;
            const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
            const weeksCount = Math.ceil(totalDays / 7);
            
            for (let i = 0; i < Math.min(weeksCount, 8); i++) {
                const weekStart = new Date(startDate.getTime() + i * 7 * 24 * 60 * 60 * 1000);
                const weekEnd = new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000);
                weeks.push({
                    week: `Week ${i + 1}`,
                    startDate: weekStart,
                    endDate: weekEnd,
                    month: weekStart.toLocaleDateString('en-US', { month: 'short' })
                });
            }
            return weeks;
        }, [tabTimelineRange]);

        // Calculate project bar position and width for actual dates
        const getActualProjectBarStyle = (project: any) => {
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

        // Calculate project bar position and width for baseline/planned dates
        const getBaselineProjectBarStyle = (project: any) => {
            // Use planned dates for baseline, with some variation to show difference
            const projectStart = project.plannedStart ? new Date(project.plannedStart) : timelineDates[0];
            const projectEnd = project.plannedEnd ? new Date(project.plannedEnd) : timelineDates[timelineDates.length - 1];
            
            // Add some variation to baseline to make it different from actual
            const baselineStart = new Date(projectStart.getTime() - (Math.random() * 7 - 3) * 24 * 60 * 60 * 1000);
            const baselineEnd = new Date(projectEnd.getTime() + (Math.random() * 7 - 3) * 24 * 60 * 60 * 1000);
                                    
                                    const timelineStart = timelineDates[0];
                                    const timelineEnd = timelineDates[timelineDates.length - 1];
                                    
                                    const totalDays = (timelineEnd.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24);
            const startOffset = Math.max(0, (baselineStart.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));
            const duration = Math.max(1, (baselineEnd.getTime() - baselineStart.getTime()) / (1000 * 60 * 60 * 24));
                                    
                                    const left = (startOffset / totalDays) * 100;
                                    const width = (duration / totalDays) * 100;
                                    
                                    return {
                                        left: `${Math.max(0, left)}%`,
                                        width: `${Math.min(width, 100 - left)}%`
                                    };
                                };

        // Get project status color with LBE logic
        const getStatusColor = (project: any) => {
            // If project is completed, always show blue
            if (project.status === 'completed') return '#1890ff';
            
            // Return different colors based on project status for actual bars
            switch (project.status) {
                case 'on-track': return '#52c41a'; // Green
                case 'at-risk': return '#faad14'; // Orange/Yellow
                case 'delayed': return '#ff4d4f'; // Red
                case 'completed': return '#1890ff'; // Blue
                default: return '#52c41a'; // Default to green
            }
        };

        // Calculate LBE marker position relative to actual bar
        const getLBEPositionStyle = (project: any) => {
            // Generate random position within the actual bar
            const randomPosition = 30 + Math.random() * 40; // Random position between 30-70% of the bar
            return {
                left: `${randomPosition}%`,
                width: '3px',
                backgroundColor: '#ffffff'
            };
        };

                                return (
            <div style={{ padding: '16px 16px 8px 16px' }}>


                {/* Gantt Chart Container */}
                <div style={{ flex: 1, display: 'flex', overflow: 'auto' }}>
                    {/* Timeline Panel */}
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
                            <div style={{ position: 'relative', height: `${tabFilteredProjects.length * 32}px`, minHeight: '100%' }}>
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
                                {tabFilteredProjects.map((project, index) => {
                                    const actualBarStyle = getActualProjectBarStyle(project);
                                    const baselineBarStyle = getBaselineProjectBarStyle(project);
                                    const lbeMarkerStyle = getLBEPositionStyle(project);
                                    
                                    // Generate random positions for each project - same start for both bars
                                    const randomStart = Math.random() * 60; // Random start between 0-60%
                                    const randomWidth = 20 + Math.random() * 40; // Random width between 20-60%
                                    // Baseline uses same start position as actual
                                    const baselineStart = randomStart;
                                    const baselineWidth = randomWidth;
                                    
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
                                            gap: 2
                                        }}>
                                            {/* Top bar - Actual progress bar */}
                                            <div
                                                style={{
                                                    position: 'absolute',
                                                    left: `${randomStart}%`,
                                                    width: `${randomWidth}%`,
                                                    height: 12,
                                                    backgroundColor: getStatusColor(project),
                                                    borderRadius: 3,
                                                    cursor: 'pointer',
                                                    top: 2
                                                }}
                                                onClick={() => handleProjectClick(project)}
                                            >
                                                {/* LBE Marker inside actual bar */}
                                                {lbeMarkerStyle && (
                                                    <>
                                                        <div
                                                            style={{
                                                                position: 'absolute',
                                                                left: lbeMarkerStyle.left,
                                                                width: '3px',
                                                                height: '100%',
                                                                backgroundColor: '#ffffff',
                                                                top: 0,
                                                                zIndex: 10,
                                                                border: '1px solid #000000'
                                                            }}
                                                        />
                                                        <div
                                                            style={{
                                                                position: 'absolute',
                                                                left: lbeMarkerStyle.left,
                                                                top: '-18px',
                                                                transform: 'translateX(-50%)',
                                                                color: '#000000',
                                                                fontSize: '9px',
                                                                fontWeight: 'bold',
                                                                whiteSpace: 'nowrap',
                                                                zIndex: 11,
                                                                backgroundColor: '#ffffff',
                                                                padding: '1px 3px',
                                                                borderRadius: '2px'
                                                            }}
                                                        >
                                                            LBE {project.lbeVersion || 1}
                                                        </div>
                                                    </>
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
                            })}

                                                                {/* Today indicator line */}
                                <div style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: `${todayPosition}%`,
                                    width: '1px',
                                    height: '100%',
                                    zIndex: 10,
                                    backgroundColor: '#000000',
                                    opacity: 0.8
                                }}>
                                    {/* Today label */}
                                    <div style={{ 
                                        position: 'absolute',
                                        top: '8px',
                                        left: '4px',
                                        backgroundColor: '#000000',
                                        color: 'white',
                                        padding: '2px 6px',
                                        fontSize: '10px',
                                        fontWeight: 'bold',
                                        whiteSpace: 'nowrap',
                                        zIndex: 11,
                                        borderRadius: '2px'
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
                        <div style={{ position: 'relative' }}>
                            <Select
                                placeholder="Select date range"
                                size="middle"
                                style={{
                                    height: 32,
                                    borderRadius: 4,
                                    borderColor: '#d9d9d9',
                                    fontWeight: 500,
                                    width: 140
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
                                    { value: 'last30days', label: 'Last 30 Days.' },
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
                                width: 500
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
                            icon={<PlusOutlined />}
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
                                console.log('Create Project clicked')
                            }}
                        >
                            Create Project
                        </Button>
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
                                console.log('Create Program clicked')
                            }}
                        >
                            Create Program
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
                            <Button
                                type="primary"
                                icon={drawerVisible ? <ArrowRightOutlined rotate={180} style={{ color: '#ffffff' }} /> : <ArrowRightOutlined style={{ color: '#ffffff' }} />}
                                size="small"
                                style={{
                                    position: 'absolute',
                                    right: '-40px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    zIndex: 10,
                                    borderRadius: '50%',
                                    width: '32px',
                                    height: '32px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: '#E23151',
                                    borderColor: '#E23151',
                                    boxShadow: '0 2px 8px rgba(226, 49, 81, 0.3)'
                                }}
                                onClick={() => setDrawerVisible(!drawerVisible)}
                                title={drawerVisible ? "Hide Timeline Gantt View" : "Show Timeline Gantt View"}
                            />
                            
                            <div style={{ display: 'flex', gap: '16px' }}>
                                {/* Table Section - 50% width */}
                                <div style={{ 
                                    flex: drawerVisible ? '1' : '1',
                                    minWidth: drawerVisible ? '50%' : '100%'
                                }}>
                                    <Table
                                        columns={[
                                            {
                                                title: 'Project Name',
                                                dataIndex: 'stationName',
                                                key: 'stationName',
                                                width: 180,
                                                ellipsis: { showTitle: false },
                                                fixed: 'left' as const,
                                                sorter: (a: any, b: any) => a.stationName.localeCompare(b.stationName),
                                                sortDirections: ['ascend', 'descend'] as any[],
                                                render: (text: string, record: any) => (
                                                    <Typography.Link
                                                        style={{ fontSize: '12px', padding: 0, height: 'auto', color: '#E23151', whiteSpace: 'nowrap' }}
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
                                                ellipsis: { showTitle: false },
                                    render: (chargers: any[], record: any) => {
                                        // Calculate total charger count
                                        const totalChargers = record.chargers ? 
                                            record.chargers.reduce((total: number, charger: any) => total + charger.count, 0) : 0;
                                        
                                        // Get charger model from record
                                        const chargerModel = record.charger || 'Unknown Model';
                                        
                                        // Prepare individual charger details for tooltip
                                        const chargerDetails = record.chargers ? record.chargers.flatMap((charger: any, typeIndex: number) => {
                                            // Create an array of individual chargers based on count
                                            const individualChargers = [];
                                            for (let i = 0; i < charger.count; i++) {
                                                // Generate different models for each charger based on type and index
                                                const getChargerModel = (type: string, index: number) => {
                                                    const models: { [key: string]: string[] } = {
                                                        'ac': [
                                                            'ABB Terra AC Wallbox', 'Siemens VersiCharge', 'ChargePoint Home Flex', 'JuiceBox Pro 40',
                                                            'Tesla Wall Connector', 'ClipperCreek HCS-40', 'Enel X JuiceBox 40', 'Wallbox Pulsar Plus',
                                                            'EVBox BusinessLine', 'Schneider Electric EVlink', 'Delta Electronics AC Max', 'Phoenix Contact CHARX',
                                                            'Eaton Green Motion', 'Legrand Green\'Up', 'Hager EV Charger', 'Keba KeContact P30',
                                                            'Garage EV Charger', 'Pod Point Solo 3', 'Rolec EV Charger', 'Zappi v2.1',
                                                            'EO Mini Pro 3', 'Andersen A2', 'Ohme Home Pro', 'Hypervolt Home 2.0',
                                                            'Project EV Homecharge', 'Easee One', 'Go-e Charger Gemini', 'Alfen Eve Single'
                                                        ],
                                                        'dc': [
                                                            'ABB Terra 184', 'Siemens Sicharge D', 'ChargePoint Express 250', 'Electrify America HPC',
                                                            'Tesla Supercharger V3', 'Ionity HPC', 'Fastned Charger', 'Allego Ultra-Fast',
                                                            'Shell Recharge', 'BP Pulse', 'EVgo Fast Charger', 'Greenlots DC Fast',
                                                            'Blink DC Fast', 'EV Connect DC', 'SemaConnect DC', 'Volta DC Fast',
                                                            'FLO DC Fast', 'Circuit Electrique', 'Petro-Canada DC', 'Canadian Tire DC',
                                                            'Ultium Charge 360', 'GM Ultium', 'Ford BlueOval', 'Volkswagen Electrify America',
                                                            'BMW Charging', 'Mercedes-Benz Charging', 'Audi e-tron Charging', 'Porsche Charging',
                                                            'Nissan Leaf Charger', 'Hyundai IONIQ Charging', 'Kia EV Charging', 'Rivian Adventure Network'
                                                        ],
                                                        'hpc': [
                                                            'ABB Terra 360', 'Siemens Sicharge HPC', 'Tesla Supercharger V4', 'Ionity HPC 350kW',
                                                            'Porsche Turbo Charging', 'Audi e-tron GT Charging', 'BMW i4 Charging', 'Mercedes EQS Charging',
                                                            'Volkswagen ID.4 Charging', 'Ford Mustang Mach-E Charging', 'GM Hummer EV Charging', 'Rivian R1T Charging',
                                                            'Lucid Air Charging', 'Rimac Nevera Charging', 'Pininfarina Battista Charging', 'Lotus Eletre Charging',
                                                            'McLaren EV Charging', 'Ferrari EV Charging', 'Lamborghini EV Charging', 'Bugatti EV Charging',
                                                            'Rolls-Royce EV Charging', 'Bentley EV Charging', 'Aston Martin EV Charging', 'Jaguar I-Pace Charging',
                                                            'Land Rover EV Charging', 'Range Rover EV Charging', 'Mini EV Charging', 'Alpine EV Charging',
                                                            'Peugeot e-208 Charging', 'Renault Zoe Charging', 'Citroen e-C4 Charging', 'Opel Corsa-e Charging'
                                                        ]
                                                    };
                                                    
                                                    const typeModels = models[type] || models['ac'];
                                                    const modelIndex = (typeIndex + i) % typeModels.length;
                                                    return typeModels[modelIndex];
                                                };
                                                
                                                individualChargers.push({
                                                    type: charger.type,
                                                    model: getChargerModel(charger.type, i),
                                                    index: individualChargers.length + 1
                                                });
                                            }
                                            return individualChargers;
                                        }).map((charger: any, index: number) => (
                                            <div key={index} style={{ 
                                                marginBottom: '8px', 
                                                padding: '8px', 
                                                backgroundColor: '#f8f9fa', 
                                                borderRadius: '4px',
                                                border: '1px solid #e9ecef'
                                            }}>
                                                <div style={{ 
                                                    fontWeight: '600', 
                                                    color: '#262626', 
                                                    fontSize: '12px',
                                                    marginBottom: '4px'
                                                }}>
                                                    Charger #{index + 1}
                                                </div>
                                                <div style={{ color: '#666', fontSize: '11px', marginBottom: '2px' }}>
                                                    <strong>Type:</strong> {charger.type?.toUpperCase() || 'Unknown'}
                                                </div>
                                                <div style={{ color: '#666', fontSize: '11px', marginBottom: '2px' }}>
                                                    <strong>Model:</strong> {charger.model}
                                                </div>
                                            </div>
                                        )) : [];
                                        
                                        const tooltipContent = (
                                            <div style={{ maxWidth: '280px' }}>
                                                <div style={{ 
                                                    fontWeight: '600', 
                                                    color: '#262626', 
                                                    fontSize: '14px', 
                                                    marginBottom: '8px',
                                                    borderBottom: '2px solid #1890ff',
                                                    paddingBottom: '4px'
                                                }}>
                                                    EV Charger Details
                                                </div>
                                                
                                                <div style={{ 
                                                    marginBottom: '8px',
                                                    padding: '6px',
                                                    backgroundColor: '#e6f7ff',
                                                    borderRadius: '4px',
                                                    border: '1px solid #91d5ff'
                                                }}>
                                                    <div style={{ fontWeight: '600', color: '#1890ff', fontSize: '12px' }}>
                                                        Model: {chargerModel}
                                                    </div>
                                                </div>
                                                
                                                {chargerDetails.length > 0 ? (
                                                    chargerDetails
                                                ) : (
                                                    <div style={{ 
                                                        color: '#666', 
                                                        fontSize: '11px',
                                                        padding: '8px',
                                                        backgroundColor: '#f8f9fa',
                                                        borderRadius: '4px',
                                                        border: '1px solid #e9ecef'
                                                    }}>
                                                        No charger information available
                                                    </div>
                                                )}
                                                
                                                <div style={{ 
                                                    borderTop: '2px solid #f0f0f0', 
                                                    marginTop: '12px', 
                                                    paddingTop: '8px',
                                                    backgroundColor: '#fafafa',
                                                    padding: '6px',
                                                    borderRadius: '4px'
                                                }}>
                                                    <div style={{ fontWeight: '600', color: '#262626', fontSize: '12px' }}>
                                                        Total: {totalChargers} chargers
                                                    </div>
                                                    <div style={{ color: '#666', fontSize: '10px', marginTop: '2px' }}>
                                                        Station capacity: {totalChargers} simultaneous charging sessions
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                        
                                        return (
                                            <span>
                                                {totalChargers} 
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
                                                            textAlign: 'center', 
                                                            lineHeight: '14px', 
                                                            fontSize: '10px', 
                                                            color: '#1890ff', 
                                                            marginLeft: '4px',
                                                            cursor: 'pointer'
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
                                    render: (assignees: string[]) => (
                                        <span>
                                            <Tag color="blue">{assignees && assignees.length > 0 ? assignees[0] : '-'}</Tag>
                                            {assignees && assignees.length > 1 && (
                                                <Tag color="default" style={{ marginLeft: '4px' }}>{assignees[1]}</Tag>
                                            )}
                                            {assignees && assignees.length > 2 && (
                                                <Tag color="default" style={{ marginLeft: '4px' }}>+{assignees.length - 2}</Tag>
                                            )}
                                        </span>
                                    )
                                },
                                {
                                    title: 'Stage',
                                    children: [
                                        {
                                            title: <span style={{ fontSize: '11px' }}>Exec</span>,
                                            dataIndex: 'stage1',
                                            key: 'stage1',
                                            width: 50,
                                            align: 'center' as const,
                                            render: () => (
                                                <div style={{ textAlign: 'center', fontSize: '11px' }}>
                                                    <img
                                                        src="/stages/completed.svg"
                                                        alt="Executive Project"
                                                        style={{
                                                            width: '18px',
                                                            height: '18px'
                                                        }}
                                                    />
                                                </div>
                                            )
                                        },
                                        {
                                            title: <span style={{ fontSize: '11px' }}>Perm</span>,
                                            dataIndex: 'stage2',
                                            key: 'stage2',
                                            width: 50,
                                            align: 'center' as const,
                                            render: () => (
                                                <div style={{ textAlign: 'center', fontSize: '11px' }}>
                                                    <img
                                                        src="/stages/working.svg"
                                                        alt="Permitting"
                                                        style={{
                                                            width: '18px',
                                                            height: '18px'
                                                        }}
                                                    />
                                                </div>
                                            )
                                        },
                                        {
                                            title: <span style={{ fontSize: '11px' }}>Inst Plan</span>,
                                            dataIndex: 'stage3',
                                            key: 'stage3',
                                            width: 50,
                                            align: 'center' as const,
                                            render: () => (
                                                <div style={{ textAlign: 'center', fontSize: '11px' }}>
                                                    <img
                                                        src="/stages/delayed.svg"
                                                        alt="Installation Planning"
                                                        style={{
                                                            width: '18px',
                                                            height: '18px'
                                                        }}
                                                    />
                                                </div>
                                            )
                                        },
                                        {
                                            title: <span style={{ fontSize: '11px' }}>Install</span>,
                                            dataIndex: 'stage4',
                                            key: 'stage4',
                                            width: 50,
                                            align: 'center' as const,
                                            render: () => (
                                                <div style={{ textAlign: 'center', fontSize: '11px' }}>
                                                    <img
                                                        src="/stages/working.svg"
                                                        alt="In Installation"
                                                        style={{
                                                            width: '18px',
                                                            height: '18px'
                                                        }}
                                                    />
                                                </div>
                                            )
                                        },
                                        {
                                            title: <span style={{ fontSize: '11px' }}>Oper</span>,
                                            dataIndex: 'stage5',
                                            key: 'stage5',
                                            width: 50,
                                            align: 'center' as const,
                                            render: () => (
                                                <div style={{ textAlign: 'center', fontSize: '11px' }}>
                                                    <img
                                                        src="/stages/unassinged.svg"
                                                        alt="Operational"
                                                        style={{
                                                            width: '18px',
                                                            height: '18px'
                                                        }}
                                                    />
                                                </div>
                                            )
                                        }
                                    ]
                                },
                                {
                                    title: 'Progress',
                                    dataIndex: 'progress',
                                    key: 'progress',
                                    width: 100,
                                    ellipsis: { showTitle: false },
                                    render: (_, record: any) => {
                                        // Get the actual progress from the project data
                                        const progressPercent = record.progress || 0;
                                        
                                        return (
                                            <Progress
                                                percent={progressPercent}
                                                size="small"
                                                showInfo={true}
                                                strokeColor="#1890ff"
                                                trailColor="#f0f0f0"
                                                format={(percent) => `${percent}%`}
                                            />
                                        );
                                    }
                                },
                                {
                                    title: 'LBE',
                                    dataIndex: 'lbe',
                                    key: 'lbe',
                                    width: 140,
                                    sorter: (a: any, b: any) => new Date(a.lbe || 0).getTime() - new Date(b.lbe || 0).getTime(),
                                    sortDirections: ['ascend', 'descend'] as any[],
                                    render: (_, record: any) => {
                                        const lbeDate = record.lbeDate || '2020-11-08';
                                        const lbeVersion = record.lbeVersion || 1;
                                        
                                        // Format date to DD Mon YYYY
                                        const date = new Date(lbeDate);
                                        const formattedDate = date.toLocaleDateString('en-GB', {
                                            day: '2-digit',
                                            month: 'short',
                                            year: 'numeric'
                                        });
                                        
                                        return (
                                            <span>{formattedDate} <Tag color="blue">LBE {lbeVersion}</Tag></span>
                                        );
                                    }
                                }
                            ]}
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
                            className="single-line-row"
                            rowClassName="single-line-row"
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
                                
                                {/* Gantt Chart for In Progress Projects */}
                                {selectedTab === 'in-progress' && (
                                    <div style={{ 
                                        backgroundColor: 'white', 
                                        borderRadius: '8px', 
                                        overflow: 'hidden',
                                        marginLeft: '-16px'
                                    }}>
                                        <GanttTimelineDrawer />
                                    </div>
                                )}
                                
                                {/* Timeline Section - 50% width when visible */}
                                {drawerVisible && (
                                    <div style={{ 
                                        flex: '1',
                                        minWidth: '50%',
                                        backgroundColor: 'white', 
                                        borderRadius: '8px', 
                                        border: '1px solid #f0f0f0',
                                        overflow: 'hidden'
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
        </React.Fragment>
    );
};

export default Installation; 