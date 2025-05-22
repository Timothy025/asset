import React, { useState, useMemo, useCallback } from 'react';
import { Card, Row, Col, Breadcrumb, Select, Switch, Button, Input, Dropdown, Menu, Tabs } from 'antd';
import { HomeOutlined } from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { colors } from '../../styles/theme';
import ProjectsList, { ProjectData } from '../../components/ProjectsList/ProjectsList';
import './Installation.css';
import { isBefore, isAfter, parseISO } from 'date-fns';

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
    const chartBarData = useMemo(() => [{
        name: 'Projects',
        ...chartData.reduce((acc, item) => ({
            ...acc,
            [item.name]: item.value
        }), {})
    }], [chartData]);

    const handleMouseEnter = useCallback((name: string, value: number, color: string) => {
        setHoveredSegment({ name, value, color });
    }, [setHoveredSegment]);

    const handleMouseLeave = useCallback(() => {
        setHoveredSegment(null);
    }, [setHoveredSegment]);

    return (
        <ResponsiveContainer width="100%" height={40}>
            <BarChart
                data={chartBarData}
                layout="vertical"
                margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
            >
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" hide />
                {hoveredSegment && (
                    <RechartsTooltip
                        cursor={{ fill: 'transparent' }}
                        content={() => {
                            const totalValue = chartData.reduce((sum, item) => sum + item.value, 0);
                            const percentage = Math.round((hoveredSegment.value / totalValue) * 100);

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
                    onMouseEnter={() => handleMouseEnter('On Track', projectStats.onTrack, colors.status['on-track'].primary)}
                    onMouseLeave={handleMouseLeave}
                />
                <Bar
                    dataKey="At Risk"
                    stackId="a"
                    fill={colors.status['at-risk'].primary}
                    isAnimationActive={false}
                    onMouseEnter={() => handleMouseEnter('At Risk', projectStats.atRisk, colors.status['at-risk'].primary)}
                    onMouseLeave={handleMouseLeave}
                />
                <Bar
                    dataKey="Delayed"
                    stackId="a"
                    fill={colors.status.delayed.primary}
                    isAnimationActive={false}
                    onMouseEnter={() => handleMouseEnter('Delayed', projectStats.delayed, colors.status.delayed.primary)}
                    onMouseLeave={handleMouseLeave}
                />
                <Bar
                    dataKey="Completed"
                    stackId="a"
                    fill={colors.status.completed.primary}
                    radius={[0, 4, 4, 0]}
                    isAnimationActive={false}
                    onMouseEnter={() => handleMouseEnter('Completed', projectStats.completed, colors.status.completed.primary)}
                    onMouseLeave={handleMouseLeave}
                />
            </BarChart>
        </ResponsiveContainer>
    );
});

const Installation: React.FC = () => {
    // Mock data for the progress chart
    const projectStats = {
        onTrack: 50,
        atRisk: 40,
        delayed: 5,
        completed: 25,
    };

    // Move chartData outside of render to maintain stable reference
    const chartData: ChartDataItem[] = [
        { name: 'On Track', value: projectStats.onTrack, color: colors.status['on-track'].primary },
        { name: 'At Risk', value: projectStats.atRisk, color: colors.status['at-risk'].primary },
        { name: 'Delayed', value: projectStats.delayed, color: colors.status.delayed.primary },
        { name: 'Completed', value: projectStats.completed, color: colors.status.completed.primary },
    ];

    const [hoveredSegment, setHoveredSegment] = useState<ChartDataItem | null>(null);

    // Mock data for chargers
    const chargerStats = {
        total: 240,
        ac: 150,
        dc: 60,
        hpc: 30
    };

    // Mock data for projects list
    const [projectsData, setProjectsData] = useState<ProjectData[]>(
        [
            {
                key: '1',
                stationName: 'Airport Metro Station',
                status: 'on-track',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'on-track',
                    installation: 'not-started',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-04-27',
                plannedEnd: '2025-05-15',
                actualStart: '2025-04-28',
                lifecycleStatus: 'in-progress',
            },
            {
                key: '2',
                stationName: 'IT Expressway North',
                status: 'delayed',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'delayed',
                    installation: 'not-started',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-04-29',
                plannedEnd: '2025-05-20',
                actualStart: '2025-05-02',
                lifecycleStatus: 'archived',
                archivedType: 'on-hold',
            },
            {
                key: '3',
                stationName: 'Tambaram Bus Stand',
                status: 'at-risk',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'completed',
                    installation: 'on-track',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-04-30',
                plannedEnd: '2025-05-25',
                actualStart: '2025-05-01',
                actualEnd: '2025-05-06',
                lifecycleStatus: 'completed',
            },
            {
                key: '4',
                stationName: 'Perungudi Station',
                status: 'na',
                stages: {
                    planning: 'on-track',
                    design: 'not-started',
                    procurement: 'not-started',
                    installation: 'not-started',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-05-05',
                plannedEnd: '2025-05-25',
                actualStart: '2025-05-05',
                lifecycleStatus: 'draft',
            },
            {
                key: '5',
                stationName: 'Guindy Industrial Estate',
                status: 'on-track',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'completed',
                    installation: 'on-track',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-04-27',
                plannedEnd: '2025-05-20',
                actualStart: '2025-04-28',
                lifecycleStatus: 'archived',
                archivedType: 'deactivated',
            },
            {
                key: '6',
                stationName: 'Central Bus Depot',
                status: 'completed',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'completed',
                    installation: 'completed',
                    commissioning: 'completed'
                },
                plannedStart: '2025-03-01',
                plannedEnd: '2025-04-01',
                actualStart: '2025-03-01',
                actualEnd: '2025-03-30',
                lifecycleStatus: 'completed',
            },
            {
                key: '7',
                stationName: 'City Mall Parking',
                status: 'at-risk',
                stages: {
                    planning: 'completed',
                    design: 'at-risk',
                    procurement: 'not-started',
                    installation: 'not-started',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-06-01',
                plannedEnd: '2025-07-01',
                actualStart: '2025-06-01',
                lifecycleStatus: 'in-progress',
            },
            {
                key: '8',
                stationName: 'Tech Park',
                status: 'delayed',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'delayed',
                    installation: 'not-started',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-05-10',
                plannedEnd: '2025-06-10',
                actualStart: '2025-05-12',
                lifecycleStatus: 'in-progress',
            },
            {
                key: '9',
                stationName: 'Suburban Station',
                status: 'on-track',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'on-track',
                    installation: 'on-track',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-05-15',
                plannedEnd: '2025-06-15',
                actualStart: '2025-05-15',
                lifecycleStatus: 'in-progress',
            },
            {
                key: '10',
                stationName: 'Old Town Square',
                status: 'na',
                stages: {
                    planning: 'not-started',
                    design: 'not-started',
                    procurement: 'not-started',
                    installation: 'not-started',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-07-01',
                plannedEnd: '2025-08-01',
                lifecycleStatus: 'draft',
            },
            {
                key: '11',
                stationName: 'Harbor View',
                status: 'on-track',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'completed',
                    installation: 'completed',
                    commissioning: 'in-progress'
                },
                plannedStart: '2025-04-10',
                plannedEnd: '2025-05-10',
                actualStart: '2025-04-10',
                lifecycleStatus: 'in-progress',
            },
            {
                key: '12',
                stationName: 'University Campus',
                status: 'at-risk',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'completed',
                    installation: 'at-risk',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-05-20',
                plannedEnd: '2025-06-20',
                actualStart: '2025-05-21',
                lifecycleStatus: 'in-progress',
            },
            {
                key: '13',
                stationName: 'Science Park',
                status: 'delayed',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'completed',
                    installation: 'delayed',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-06-01',
                plannedEnd: '2025-07-01',
                actualStart: '2025-06-02',
                lifecycleStatus: 'in-progress',
            },
            {
                key: '14',
                stationName: 'Green Energy Hub',
                status: 'completed',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'completed',
                    installation: 'completed',
                    commissioning: 'completed'
                },
                plannedStart: '2025-02-01',
                plannedEnd: '2025-03-01',
                actualStart: '2025-02-01',
                actualEnd: '2025-02-28',
                lifecycleStatus: 'completed',
            },
            {
                key: '15',
                stationName: 'Downtown Plaza',
                status: 'on-track',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'on-track',
                    installation: 'not-started',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-05-01',
                plannedEnd: '2025-06-01',
                actualStart: '2025-05-01',
                lifecycleStatus: 'in-progress',
            },
            {
                key: '16',
                stationName: 'Airport Terminal 2',
                status: 'delayed',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'completed',
                    installation: 'delayed',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-06-10',
                plannedEnd: '2025-07-10',
                actualStart: '2025-06-12',
                lifecycleStatus: 'archived',
                archivedType: 'on-hold',
            },
            {
                key: '17',
                stationName: 'Tech City',
                status: 'at-risk',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'completed',
                    installation: 'at-risk',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-06-15',
                plannedEnd: '2025-07-15',
                actualStart: '2025-06-16',
                lifecycleStatus: 'archived',
                archivedType: 'deactivated',
            },
            {
                key: '18',
                stationName: 'City Center',
                status: 'completed',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'completed',
                    installation: 'completed',
                    commissioning: 'completed'
                },
                plannedStart: '2025-01-01',
                plannedEnd: '2025-02-01',
                actualStart: '2025-01-01',
                actualEnd: '2025-01-30',
                lifecycleStatus: 'completed',
            },
            {
                key: '19',
                stationName: 'Expressway South',
                status: 'na',
                stages: {
                    planning: 'not-started',
                    design: 'not-started',
                    procurement: 'not-started',
                    installation: 'not-started',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-08-01',
                plannedEnd: '2025-09-01',
                lifecycleStatus: 'draft',
            },
            {
                key: '20',
                stationName: 'Harbor Terminal',
                status: 'on-track',
                stages: {
                    planning: 'completed',
                    design: 'completed',
                    procurement: 'on-track',
                    installation: 'not-started',
                    commissioning: 'not-started'
                },
                plannedStart: '2025-05-20',
                plannedEnd: '2025-06-20',
                actualStart: '2025-05-20',
                lifecycleStatus: 'in-progress',
            },
        ]
    );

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

    // Calculate overall timeline range
    const getOverallTimelineRange = useCallback(() => {
        let minDate: Date | null = null;
        let maxDate: Date | null = null;
        projectsData.forEach(p => {
            if (p.plannedStart) {
                const d = parseISO(p.plannedStart);
                if (!minDate || isBefore(d, minDate)) minDate = d;
                if (!maxDate || isAfter(d, maxDate)) maxDate = d;
            }
            if (p.plannedEnd) {
                const d = parseISO(p.plannedEnd);
                if (!minDate || isBefore(d, minDate)) minDate = d;
                if (!maxDate || isAfter(d, maxDate)) maxDate = d;
            }
        });
        const today = new Date();
        if (!minDate || isBefore(today, minDate)) minDate = today;
        if (!maxDate || isAfter(today, maxDate)) maxDate = today;
        return { minDate, maxDate };
    }, [projectsData]);

    const overallTimelineRange = useMemo(() => getOverallTimelineRange(), [getOverallTimelineRange]);

    // Example grouped data for demonstration
    const programsData: ProgramData[] = [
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
    ];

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
    }, [projectsData, statusFilter, stageFilter, programFilter, searchTerm, selectedStageProcess]);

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
                                <div className="number">120</div>
                                <div className="label">Total Projects</div>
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
                                        options={[{ value: 'all', label: 'All Statuses' }, ...statusOptionsByTab['archived']]}
                                        dropdownStyle={{ borderRadius: 8 }}
                                    />
                                )}
                                <Select
                                    placeholder="Program"
                                    style={{ width: 140, marginLeft: 8 }}
                                    value={programFilter}
                                    onChange={setProgramFilter}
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
                        {tabFilteredProjects.length === 0 && (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 0', background: 'white', borderRadius: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: 24 }}>
                                <img src="https://assets-v2.lottiefiles.com/a/2b2e2e3d-116b-4e7e-8e2e-2e2e2e2e2e2e/empty-state-illustration.json" alt="No projects found" style={{ width: 180, marginBottom: 24 }} />
                                <div style={{ fontSize: 20, fontWeight: 600, color: '#222', marginBottom: 8 }}>No projects found</div>
                                <div style={{ color: '#888', fontSize: 16, marginBottom: 16 }}>Try adjusting your filters or search to see more results.</div>
                            </div>
                        )}
                        {groupByProgram ? (
                            <Card className="projects-list-card">
                                <ProjectsList
                                    projects={tabFilteredProjects}
                                    onStatusChange={handleStatusChange}
                                    timelineMode={timelineMode}
                                    setTimelineMode={setTimelineMode}
                                    overallTimelineRange={overallTimelineRange}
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
                                    overallTimelineRange={overallTimelineRange}
                                    hideStatusColumn={selectedTab === 'completed' || selectedTab === 'draft'}
                                    statusOptions={statusOptionsByTab[selectedTab]}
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