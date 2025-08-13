import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Card, Row, Col, Breadcrumb, Switch, Button, Tabs, Space, Typography } from 'antd';
import { RightOutlined } from '@ant-design/icons';
import { HomeOutlined } from '@ant-design/icons';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { colors } from '../../styles/theme';
import ProjectsTable from '../../components/ProjectsTable/ProjectsTable';
import ProjectDetail from '../ProjectDetail/ProjectDetail';
import type { ProjectData } from '../../components/ProjectsList/ProjectsList';
import './Installation.css';
import { parseISO } from 'date-fns';
import { subDays, addDays } from 'date-fns';
import prototypeData from '../../assets/prototypeData.json';
import Lottie from 'lottie-react';
import { useNavigate, useParams } from 'react-router-dom';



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
        stages: {
            planning: p.stages.planning as StageStatusType,
            design: p.stages.design as StageStatusType,
            procurement: p.stages.procurement as StageStatusType,
            installation: p.stages.installation as StageStatusType,
            commissioning: p.stages.commissioning as StageStatusType,
        },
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

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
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

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [timelineMode, setTimelineMode] = useState<'day' | 'month'>('day');
    const [groupByProgram, setGroupByProgram] = useState(false);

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
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [stageFilter, setStageFilter] = useState('all'); // for legacy reset
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [selectedStageProcess, setSelectedStageProcess] = useState<{ stage: string, status: string } | null>(null);
    const [programFilter, setProgramFilter] = useState('all');
    const [assigneeFilter, setAssigneeFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    // Enhanced filter state for table filters
    const [tableFilters, setTableFilters] = useState<TableFilters>({});

    // Stage process options
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const stageNames = ['planning', 'design', 'procurement', 'installation', 'commissioning'];
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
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
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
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
    useEffect(() => {
        fetch('https://assets-v2.lottiefiles.com/a/2b2e2e3d-116b-4e7e-8e2e-2e2e2e2e2e2e/empty-state-illustration.json')
            .then(res => res.json())
            .then(setLottieData)
            .catch(() => setLottieData(null));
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

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const tabTimelineRange = useMemo(() => getTabTimelineRange(), [getTabTimelineRange]);

    // If a project ID is present, show the project detail view
    if (projectId) {
        return <ProjectDetail />;
    }

    return (
        <div className="installation-page">
            <div className="page-header">
                <Breadcrumb style={{ color: '#666666' }}>
                    <Breadcrumb.Item>
                        <Button
                            type="text"
                            icon={<ArrowLeftOutlined />}
                            onClick={() => navigate(-1)}
                            style={{ padding: 0, height: 'auto' }}
                        />
                    </Breadcrumb.Item>
                    <Breadcrumb.Item>
                        <Button
                            type="text"
                            icon={<HomeOutlined />}
                            onClick={() => navigate('/')}
                            style={{ padding: 0, height: 'auto' }}
                        />
                    </Breadcrumb.Item>
                    <Breadcrumb.Item>Installation</Breadcrumb.Item>
                </Breadcrumb>
                <h1>Installation</h1>
            </div>


            <div className="page-content">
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

                <Row style={{ marginTop: 16 }}>
                    <Col span={24}>
                        <div style={{ width: '100%' }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginBottom: '8px'
                            }}>
                                <Typography.Title level={4} style={{ margin: 0 }}>Projects</Typography.Title>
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
                            </div>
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

                        {/* New Projects Table with Timeline */}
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
                                                {/* Left Section */}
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

                                                {/* Middle Section - Progress */}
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

                                                {/* Right Section */}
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
                    </Col>
                </Row>
            </div>
        </div>
    );
};

export default Installation; 