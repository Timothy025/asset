import React from 'react';
import { Table, Card, Button, Progress, Tooltip, Tag, Space, Typography } from 'antd';
import { CalendarOutlined } from '@ant-design/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faCheckDouble, faHourglassStart } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';

const { Text } = Typography;

// Predefined stages in order
const STAGE_ORDER = ['executive-project', 'permitting', 'installation-planning', 'in-installation', 'operational'];

// Only allow these statuses for stages
const ALLOWED_STAGE_STATUSES = ['on-track', 'delayed', 'completed'];

export type StatusType = 'on-track' | 'at-risk' | 'delayed' | 'na' | 'completed';
export type StageStatusType = 'completed' | 'in-progress' | 'not-started' | 'on-track' | 'delayed' | 'at-risk';

export interface ProjectData {
    key: string;
    stationName: string;
    status: StatusType;
    assignees: string[];
    charger: string;
    progress: number;
    lbeDate: string;
    lbeVersion: number;
    stages: {
        'executive-project': StageStatusType;
        'permitting': StageStatusType;
        'installation-planning': StageStatusType;
        'in-installation': StageStatusType;
        'operational': StageStatusType;
    };
    plannedStart?: string;
    plannedEnd?: string;
    actualStart?: string;
    actualEnd?: string;
    lifecycleStatus: 'draft' | 'in-progress' | 'completed' | 'archived';
    archivedType?: 'on-hold' | 'deactivated';
}

interface ProgramGroup {
    name: string;
    projects: ProjectData[];
}

interface ProjectsListProps {
    projects: ProjectData[];
    onStatusChange: (key: string, newStatus: StatusType, newArchivedType?: 'on-hold' | 'deactivated') => void;
    programsData?: ProgramGroup[];
    groupByProgram?: boolean;
    hideStatusColumn?: boolean;
    statusOptions?: { value: string; label: string }[];
    onProjectClick?: (project: ProjectData) => void;
}

type AllowedStageStatus = 'on-track' | 'delayed' | 'completed';

const ProjectsList: React.FC<ProjectsListProps> = ({ 
    projects, 
    onStatusChange, 
    programsData, 
    groupByProgram, 
    hideStatusColumn, 
    statusOptions, 
    onProjectClick 
}) => {
    const navigate = useNavigate();

    const getStageColor = (stage: StageStatusType) => {
        switch (stage) {
            case 'completed':
                return '#1890ff'; // Blue for completed (double checkmark)
            case 'on-track':
                return '#52c41a'; // Green for on-track (single checkmark)
            case 'delayed':
                return '#fa8c16'; // Orange for delayed (hourglass)
            default:
                return '#D9D9D9'; // fallback gray
        }
    };

    const getStageIcon = (stage: StageStatusType) => {
        switch (stage) {
            case 'completed':
                return <FontAwesomeIcon icon={faCheckDouble} style={{ color: 'white', fontSize: '8px' }} />;
            case 'on-track':
                return <FontAwesomeIcon icon={faCheck} style={{ color: 'white', fontSize: '8px' }} />;
            case 'delayed':
                return <FontAwesomeIcon icon={faHourglassStart} style={{ color: 'white', fontSize: '8px' }} />;
            default:
                return null;
        }
    };

    const getStageStatusLabel = (stage: StageStatusType, stageName: string) => {
        const stageLabels: Record<string, string> = {
            'executive-project': 'Executive Project',
            'permitting': 'Permitting',
            'installation-planning': 'Installation Planning',
            'in-installation': 'In Installation',
            'operational': 'Operational'
        };
        
        const statusLabels: Record<string, string> = {
            'completed': 'Completed',
            'on-track': 'On Track',
            'delayed': 'Delayed',
            'in-progress': 'In Progress',
            'not-started': 'Not Started',
            'at-risk': 'At Risk'
        };
        
        return `${stageLabels[stageName] || stageName}: ${statusLabels[stage] || stage}`;
    };

    const formatAssignees = (assignees: string[]) => {
        if (assignees.length === 0) return 'Unassigned';
        if (assignees.length === 1) return assignees[0];
        return `${assignees[0]} +${assignees.length - 1}`;
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString();
    };

    // Define table columns
    const columns = [
        {
            title: 'Project Name',
            dataIndex: 'stationName',
            key: 'stationName',
            width: 200,
            fixed: 'left' as const,
            render: (text: string, record: ProjectData) => (
                <Button 
                    type="link" 
                    style={{ padding: 0, height: 'auto', color: '#1890ff' }}
                    onClick={() => onProjectClick?.(record)}
                >
                    {text}
                </Button>
            ),
        },
        {
            title: 'Assignee',
            dataIndex: 'assignees',
            key: 'assignee',
            width: 120,
            render: (assignees: string[]) => formatAssignees(assignees || []),
        },
        {
            title: 'Charger',
            dataIndex: 'charger',
            key: 'charger',
            width: 120,
            render: (charger: string) => charger || 'ABB ModelA',
        },
        {
            title: (
                <div style={{ textAlign: 'center', width: '100%' }}>
                    <div style={{ marginBottom: '4px', fontSize: '12px', fontWeight: 600 }}>Stage</div>
                    <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(5, 1fr)',
                        gap: '0px',
                        fontSize: '9px',
                        color: '#666'
                    }}>
                        <div>Executive</div>
                        <div>Permitting</div>
                        <div>Installation</div>
                        <div>In Install</div>
                        <div>Operational</div>
                    </div>
                </div>
            ),
            key: 'stage',
            width: 300,
            render: (record: ProjectData) => (
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(5, 1fr)',
                    gap: '0px',
                    width: '100%'
                }}>
                    {STAGE_ORDER.map((stageName, index) => {
                        let stageStatus = (record.stages[stageName as keyof typeof record.stages] as StageStatusType) || 'on-track';
                        if (!ALLOWED_STAGE_STATUSES.includes(stageStatus)) stageStatus = 'on-track';
                        return (
                            <div key={stageName} style={{ 
                                display: 'flex', 
                                justifyContent: 'center',
                                alignItems: 'center',
                                borderRight: index < 4 ? '1px solid #f0f0f0' : 'none',
                                padding: '4px'
                            }}>
                                <Tooltip 
                                    title={getStageStatusLabel(stageStatus as AllowedStageStatus, stageName)}
                                    placement="top"
                                >
                                    <div
                                        style={{ 
                                            backgroundColor: getStageColor(stageStatus as AllowedStageStatus),
                                            width: '16px',
                                            height: '16px',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                    >
                                        {getStageIcon(stageStatus as AllowedStageStatus)}
                                    </div>
                                </Tooltip>
                            </div>
                        );
                    })}
                </div>
            ),
        },
        {
            title: 'Progress',
            dataIndex: 'progress',
            key: 'progress',
            width: 120,
            render: (progress: number) => (
                <Space>
                    <Progress 
                        percent={progress || 40} 
                        size="small" 
                        showInfo={false}
                        strokeColor="#1890ff"
                        style={{ width: '60px' }}
                    />
                    <Text style={{ fontSize: '12px', color: '#666' }}>{progress || 40}%</Text>
                </Space>
            ),
        },
        {
            title: 'Planned Start',
            dataIndex: 'plannedStart',
            key: 'plannedStart',
            width: 120,
            render: (date: string) => formatDate(date),
        },
        {
            title: 'Actual Start',
            dataIndex: 'actualStart',
            key: 'actualStart',
            width: 120,
            render: (date: string) => formatDate(date),
        },
        {
            title: 'Planned End',
            dataIndex: 'plannedEnd',
            key: 'plannedEnd',
            width: 120,
            render: (date: string) => formatDate(date),
        },
        {
            title: 'Actual End',
            dataIndex: 'actualEnd',
            key: 'actualEnd',
            width: 120,
            render: (date: string, record: ProjectData) => 
                record.lifecycleStatus === 'completed' ? formatDate(date) : '-',
        },
        {
            title: 'LBE',
            key: 'lbe',
            width: 140,
            fixed: 'right' as const,
            render: (record: ProjectData) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Button 
                        size="small"
                        style={{ 
                            backgroundColor: 'white', 
                            border: '1px solid #d9d9d9',
                            borderRadius: '4px',
                            fontSize: '10px',
                            height: '24px',
                            padding: '0 6px',
                            flex: 1
                        }}
                    >
                        {record.lbeDate || '2020-11-08'}
                    </Button>
                    <Tag 
                        color="blue" 
                        style={{ 
                            backgroundColor: '#e6f7ff', 
                            color: '#1890ff',
                            fontSize: '9px',
                            fontWeight: 500,
                            margin: 0,
                            padding: '2px 4px',
                            flexShrink: 0
                        }}
                    >
                        LBE {record.lbeVersion || 1}
                    </Tag>
                </div>
            ),
        },
    ];



    return (
        <Card style={{ width: '100%' }}>
            <Table
                columns={columns}
                dataSource={projects}
                pagination={false}
                size="small"
                style={{ width: '100%' }}
                scroll={{ x: 1200 }}
            />
        </Card>
    );
};

export default ProjectsList; 