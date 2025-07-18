import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Card, Row, Col, Breadcrumb, Select, Switch, Button, Input, Tabs } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import { HomeOutlined } from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { colors } from '../../styles/theme';
import ProjectsList, { ProjectData } from '../../components/ProjectsList/ProjectsList';
import './Installation.css';
import { parseISO } from 'date-fns';
import { subDays, addDays } from 'date-fns';
import prototypeData from '../../assets/prototypeData.json';
import Lottie from 'lottie-react';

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
        <ResponsiveContainer width="100%" height={40}>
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
    const [stageFilter, setStageFilter] = useState('all'); // for legacy reset
    const [selectedStageProcess, setSelectedStageProcess] = useState<{ stage: string, status: string } | null>(null);
    const [programFilter, setProgramFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    // Stage process options
    const stageNames = ['planning', 'design', 'procurement', 'installation', 'commissioning'];
    const processStatuses = [
        { value: 'not-started', label: 'Not Started' },
        { value: 'in-progress', label: 'In Progress' },
        { value: 'on-track', label: 'On Track' },
        { value: 'delayed', label: 'Delayed' },
        { value: 'at-risk', label: 'At Risk' },
        { value: 'completed', label: 'Completed' },
    ];

    // Filtered projects
    const filteredProjects = useMemo(() => {
        return projectsData.filter(project => {
            const statusMatch = statusFilter === 'all' || project.status === statusFilter;
            const stageMatch = stageFilter === 'all' || Object.values(project.stages).includes(stageFilter as StageStatusType);
            const programMatch = programFilter === 'all' || programsData.find(p => p.name === programFilter)?.projects.some(proj => proj.key === project.key);
            const searchMatch = !searchTerm || project.stationName.toLowerCase().includes(searchTerm.toLowerCase());
            const stageProcessMatch = !selectedStageProcess || (project.stages[selectedStageProcess.stage as keyof typeof project.stages] === selectedStageProcess.status);
            return statusMatch && stageMatch && programMatch && searchMatch && stageProcessMatch;
        });
    }, [projectsData, statusFilter, stageFilter, programFilter, programsData, searchTerm, selectedStageProcess]);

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

    const tabTimelineRange = useMemo(() => getTabTimelineRange(), [getTabTimelineRange]);

    return (
        <div className="installation-page">
            <div className="page-header">
                <Breadcrumb items={[
                    { title: <HomeOutlined /> },
                    { title: 'Installation' }
                ]} />
                <h1>Installation</h1>
            </div>
            <div className="page-content">
                <Row gutter={[24, 24]}>
                    <Col xs={24} md={24} lg={10}>
                        <Card className="stats-card metrics-card">
                            <div className="total-chargers">
                                <div className="number">{projects.length}</div>
                                <div className="label">Active Projects</div>
                            </div>
                            <div className="progress-chart">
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
                        </Card>
                    </Col>

                    <Col xs={24} md={24} lg={14}>
                        <Card className="charger-stats-card">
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
                                                <div className="type-number">{chargerStats.ac}</div>
                                                <div className="type-percentage" style={{
                                                    fontSize: '16px',
                                                    fontWeight: 600,
                                                    color: '#CF1322'
                                                }}>
                                                    {Math.round((chargerStats.ac / chargerStats.total) * 100)}%
                                                </div>
                                            </div>
                                        </div>
                                        <div className="type-card dc">
                                            <div className="type-label">DC</div>
                                            <div className="type-info">
                                                <div className="type-number">{chargerStats.dc}</div>
                                                <div className="type-percentage" style={{
                                                    fontSize: '16px',
                                                    fontWeight: 600,
                                                    color: '#D46B08'
                                                }}>
                                                    {Math.round((chargerStats.dc / chargerStats.total) * 100)}%
                                                </div>
                                            </div>
                                        </div>
                                        <div className="type-card hpc">
                                            <div className="type-label">HPC</div>
                                            <div className="type-info">
                                                <div className="type-number">{chargerStats.hpc}</div>
                                                <div className="type-percentage" style={{
                                                    fontSize: '16px',
                                                    fontWeight: 600,
                                                    color: '#0065FF'
                                                }}>
                                                    {Math.round((chargerStats.hpc / chargerStats.total) * 100)}%
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </Col>
                </Row>

                <Row style={{ marginTop: '24px' }}>
                    <Col span={24}>
                        <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>Projects</div>
                        <Tabs
                            activeKey={selectedTab}
                            onChange={setSelectedTab}
                            style={{ marginBottom: 16 }}
                            items={[
                                { key: 'draft', label: 'Draft' },
                                { key: 'in-progress', label: 'In Progress' },
                                { key: 'completed', label: 'Completed' },
                                { key: 'archived', label: 'Archived' },
                            ]}
                        />
                        <div className="project-list-filters-bar">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1 }}>
                                <Switch checked={groupByProgram} onChange={setGroupByProgram} />
                                <span style={{ fontWeight: 500 }}>Group by program</span>
                                <Select
                                    placeholder="Stage"
                                    style={{ width: 180 }}
                                    value={selectedStageProcess ? `${selectedStageProcess.stage}:${selectedStageProcess.status}` : 'all'}
                                    onChange={val => {
                                        if (val === 'all') setSelectedStageProcess(null);
                                        else {
                                            const [stage, status] = val.split(':');
                                            setSelectedStageProcess({ stage, status });
                                        }
                                    }}
                                    suffixIcon={<DownOutlined />}
                                    dropdownStyle={{ borderRadius: 8 }}
                                >
                                    <Select.Option value="all">All Stages</Select.Option>
                                    {stageNames.map(stage => (
                                        <Select.OptGroup key={stage} label={stage.charAt(0).toUpperCase() + stage.slice(1)}>
                                            {processStatuses.map(proc => (
                                                <Select.Option key={`${stage}:${proc.value}`} value={`${stage}:${proc.value}`}>
                                                    {proc.label}
                                                </Select.Option>
                                            ))}
                                        </Select.OptGroup>
                                    ))}
                                </Select>
                                {selectedTab === 'in-progress' && (
                                    <Select
                                        placeholder="Status"
                                        style={{ width: 120, marginLeft: 16 }}
                                        value={statusFilter}
                                        onChange={setStatusFilter}
                                        suffixIcon={<DownOutlined />}
                                        options={[{ value: 'all', label: 'All Statuses' }, ...statusOptionsByTab['in-progress']]}
                                        dropdownStyle={{ borderRadius: 8 }}
                                    />
                                )}
                                {selectedTab === 'archived' && (
                                    <Select
                                        placeholder="Status"
                                        style={{ width: 120, marginLeft: 16 }}
                                        value={statusFilter}
                                        onChange={setStatusFilter}
                                        suffixIcon={<DownOutlined />}
                                        options={[{ value: 'all', label: 'All Statuses' }, ...statusOptionsByTab['archived']]}
                                        dropdownStyle={{ borderRadius: 8 }}
                                    />
                                )}
                                <Select
                                    placeholder="Program"
                                    style={{ width: 140, marginLeft: 8 }}
                                    value={programFilter}
                                    onChange={setProgramFilter}
                                    suffixIcon={<DownOutlined />}
                                    options={programsData.map(p => ({ value: p.name, label: p.name })).concat({ value: 'all', label: 'All Programs' })}
                                    dropdownStyle={{ borderRadius: 8 }}
                                />
                                <Button onClick={() => { setStatusFilter('all'); setStageFilter('all'); setProgramFilter('all'); setSelectedStageProcess(null); }} style={{ marginLeft: 16, background: '#f5f7fa', border: 'none', borderRadius: 8, fontWeight: 500 }}>
                                    Reset Filters
                                </Button>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                <Select
                                    value={timelineMode}
                                    onChange={v => setTimelineMode(v)}
                                    suffixIcon={<DownOutlined />}
                                    options={[
                                        { value: 'day', label: 'Day' },
                                        { value: 'month', label: 'Month' }
                                    ]}
                                    style={{ width: 120, background: '#f5f7fa', border: 'none', borderRadius: 8, fontWeight: 500 }}
                                    dropdownStyle={{ borderRadius: 8 }}
                                />
                                <Input.Search
                                    placeholder="Search projects"
                                    allowClear
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                    style={{ width: 200, background: '#f5f7fa', border: 'none', borderRadius: 8 }}
                                />
                            </div>
                        </div>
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
                                <Card className="projects-list-card">
                                    <ProjectsList
                                        projects={tabFilteredProjects}
                                        onStatusChange={handleStatusChange}
                                        timelineMode={timelineMode}
                                        setTimelineMode={setTimelineMode}
                                        overallTimelineRange={tabTimelineRange}
                                        programsData={tabFilteredProgramsData}
                                        groupByProgram={groupByProgram}
                                        hideStatusColumn={selectedTab === 'completed' || selectedTab === 'draft'}
                                        statusOptions={statusOptionsByTab[selectedTab]}
                                    />
                                </Card>
                            ) : (
                                <Card className="projects-list-card">
                                    <ProjectsList
                                        projects={tabFilteredProjects}
                                        onStatusChange={handleStatusChange}
                                        timelineMode={timelineMode}
                                        setTimelineMode={setTimelineMode}
                                        overallTimelineRange={tabTimelineRange}
                                        hideStatusColumn={selectedTab === 'completed' || selectedTab === 'draft'}
                                        statusOptions={statusOptionsByTab[selectedTab]}
                                    />
                                </Card>
                            )
                        }
                    </Col>
                </Row>
            </div>
        </div>
    );
};

export default Installation; 