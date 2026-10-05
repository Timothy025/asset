import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import ApprovalModal from '../../components/ApprovalModal';
import ExportReportModal from '../../components/ExportReportModal';
import CreateProjectModal from '../../components/CreateProjectModal';
import { Row, Col, Breadcrumb, Select, Switch, Button, Input, Tabs, Table, Tag, Tooltip, DatePicker, Space, Typography, Badge, Progress, Modal, Timeline, Pagination, Collapse, Dropdown, Checkbox, Tree, message, Popover, Slider } from 'antd';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend, getEmptyImage } from 'react-dnd-html5-backend';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faPlus, faCheck, faClock, faFolderPlus, faFileExport, faCircleInfo, faCaretUp, faCaretDown, faColumns, faHome, faCheckDouble, faHourglassStart, faGripVertical, faFlag, faFilter, faSearch, faBan, faCaretRight } from '@fortawesome/free-solid-svg-icons';
import { FilterFilled, RightOutlined } from '@ant-design/icons';

import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { colors } from '../../styles/theme';
import { ProjectData } from '../../components/ProjectsList/ProjectsList';
import ProjectDetail from '../ProjectDetail/ProjectDetail';
import DraftProjectDetail from '../ProjectDetail/DraftProjectDetail';
import ProjectDragPreview from './ProjectDragPreview';
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
// Reverted: remove external Gantt library usage
import './Installation.css';
import { parseISO } from 'date-fns';
import { subDays, addDays } from 'date-fns';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import prototypeData from '../../assets/prototypeData.json';
import Lottie from 'lottie-react';
import { useNavigate, useParams } from 'react-router-dom';
import useLocalStorage from '../../hooks/useLocalStorage';
import { t } from '../../utils/i18n';

// Extend dayjs with ISO week plugin
dayjs.extend(isoWeek);

const { Text } = Typography;

// Number Filter Component
const NumberFilterDropdown = ({ setSelectedKeys, selectedKeys, confirm, clearFilters, title }: any) => {
    const selected = selectedKeys?.[0];
    const [range, setRange] = React.useState<[number, number]>([
        typeof selected?.min === 'number' ? selected.min : 0,
        typeof selected?.max === 'number' ? selected.max : 365,
    ]);

    const handleSearch = () => {
        setSelectedKeys([{ min: range[0], max: range[1] }]);
        confirm();
    };

    const handleReset = () => {
        setRange([0, 365]);
        clearFilters && clearFilters();
        setSelectedKeys([]);
        confirm();
    };

    return (
        <div style={{ padding: 16, width: 300 }}>
            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                    {title || 'Days'}:
                </label>
                <Slider
                    range
                    min={0}
                    max={365}
                    value={range}
                    onChange={(value) => setRange(value as [number, number])}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                    <span>{range[0]}</span>
                    <span>{range[1]}</span>
                </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <Button size="small" onClick={handleReset}>
                    Reset
                </Button>
                <Button type="primary" size="small" onClick={handleSearch}>
                    OK
                </Button>
            </div>
        </div>
    );
};


const type = 'DraggableBodyRow';
const PROGRAM_DROP_TYPE = 'ProgramDrop';
const DEFAULT_VISIBLE_COLUMN_KEYS = [
    'projectId',
    'stationName',
    'projectPlannedStart',
    'projectActualStart',
    'projectPlannedEnd',
    'projectActualEnd',
    'chargers',
    'stage5',
    'stage6',
    'stage7',
    'stage8',
    'stage9',
    'projectDelayDays',
    'financeStatus',
    'archivedDate',
    'progress',
    'liveCharger',
    'fc',
    'fcProjectEndDate'
];
type ColumnConfigOption = {
    key: string;
    label: string;
    children?: Array<{
        key: string;
        label: string;
    }>;
};

const STAGE_COLUMN_CONFIG_CHILDREN: NonNullable<ColumnConfigOption['children']> = [
    { key: 'stage1', label: 'Site Survey' },
    { key: 'stage2', label: 'Prelim Quote' },
    { key: 'stage3', label: 'Exec Design' },
    { key: 'stage4', label: 'Quotation' },
    { key: 'stage5', label: 'Permitting' },
    { key: 'stage6', label: 'Install Plan' },
    { key: 'stage7', label: 'Installation' },
    { key: 'stage8', label: 'Grid Wait' },
    { key: 'stage9', label: 'Commissioning' }
];

const PROJECT_DETAILS_COLUMN_CONFIG_CHILDREN: NonNullable<ColumnConfigOption['children']> = [
    { key: 'projectPlannedStart', label: 'Project Planned Start' },
    { key: 'projectActualStart', label: 'Project Actual Start' },
    { key: 'projectPlannedEnd', label: 'Project Planned End' },
    { key: 'projectActualEnd', label: 'Project Actual End' },
    { key: 'signatureDate', label: 'Signature Date' }
];

const LIVE_CHARGER_STATUS_OPTIONS = [
    { label: 'All chargers live', value: 'all_live' },
    { label: 'No chargers live', value: 'none_live' },
    { label: 'Few chargers live', value: 'few_live' }
];

const BASE_COLUMN_CONFIG_OPTIONS: ColumnConfigOption[] = [
    { key: 'projectId', label: 'ID' },
    { key: 'stationName', label: 'Station Name' },
    { key: 'projectDetails', label: 'Project details', children: PROJECT_DETAILS_COLUMN_CONFIG_CHILDREN },
    { key: 'stationFields', label: 'Station fields' },
    { key: 'projectFields', label: 'Project fields' },
    { key: 'status', label: 'Status' },
    { key: 'chargers', label: 'Charger' },
    { key: 'assignees', label: 'Assignees' },
    { key: 'stage', label: 'Stage', children: STAGE_COLUMN_CONFIG_CHILDREN },
    { key: 'projectDelayDays', label: 'Project delay days' },
    { key: 'financeStatus', label: 'Finance Status' },
    { key: 'archivedDate', label: 'Archived Date' },
    { key: 'progress', label: 'Progress' },
    { key: 'liveCharger', label: 'Live Charger' },
    { key: 'fc', label: 'Forecast' }
];

// Draggable Body Row Component - Ant Design Official Pattern
const DraggableBodyRow = ({ index, moveRow, programName, projectKey, projectsForDrag, className, style, ...restProps }: any) => {
    const ref = React.useRef<HTMLTableRowElement>(null);

    const [{ isOver, dropClassName }, drop] = useDrop({
        accept: type,
        collect: (monitor) => {
            const { index: dragIndex, programName: dragProgramName } = monitor.getItem() || {};
            if (dragIndex === index && dragProgramName === programName) {
                return {};
            }
            return {
                isOver: monitor.isOver(),
                dropClassName: dragIndex < index ? ' drop-over-downward' : ' drop-over-upward',
            };
        },
        drop: (item: any) => {
            // Only move within same program
            if (item.programName === programName) {
                moveRow(item.index, index);
            }
        },
    });

    const [, drag, preview] = useDrag({
        type,
        item: {
            index,
            programName,
            projectKey,
            // Pass the projects array used by ProjectDragPreview
            projects: projectsForDrag || [],
        },
    });

    // Hide the default browser drag preview so our custom drag layer can be used
    React.useEffect(() => {
        preview(getEmptyImage(), { captureDraggingState: true });
    }, [preview]);

    drop(drag(ref));

    return (
        <tr
            ref={ref}
            className={className}
            style={{ cursor: 'move', ...style }}
            {...restProps}
        />
    );
};

// Droppable Program Panel Component
const DroppableProgramPanel = ({ children, programName, onDrop, ...props }: any) => {
    const [{ isOver, canDrop }, drop] = useDrop({
        accept: [type, PROGRAM_DROP_TYPE],
        collect: (monitor) => {
            const item = monitor.getItem<{ programName?: string }>() || {};
            const isDifferentProgram = Boolean(item.programName && item.programName !== programName);
            return {
                isOver: monitor.isOver(),
                canDrop: isDifferentProgram && monitor.getItemType() === type
            };
        },
        drop: (item: any) => {
            if (onDrop && item.programName !== programName) {
                onDrop(item, programName);
            }
        },
    });

    const showMarker = isOver && canDrop;

    const style = {
        ...props.style,
        backgroundColor: showMarker ? `${colors.primary.main}15` : 'transparent',
        border: showMarker ? `2px dashed ${colors.primary.main}` : '2px dashed transparent',
        borderRadius: '8px',
        padding: showMarker ? '8px' : '0',
        transition: 'all 0.2s',
        minHeight: '50px',
        position: 'relative' as const
    };

    return (
        <div ref={drop} style={style} {...props}>
            {children}
        </div>
    );
};

// Progress Ring Component
const ProgressRing = ({
    completionPercentage,
    isDelayed = false,
    isCompleted = false,
    isNA = false,
    size = 24
}: {
    completionPercentage: number;
    isDelayed?: boolean;
    isCompleted?: boolean;
    isNA?: boolean;
    size?: number;
}) => {
    const radius = (size - 6) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (completionPercentage / 100) * circumference;

    const tooltipContent = (
        <div style={{ fontSize: '13px', padding: '4px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '2px' }}>
                {isNA ? 'Not Applicable' : isCompleted ? 'Completed' : isDelayed ? 'Delayed' : 'In Progress'}
            </div>
            {!isNA && <div>Progress: {completionPercentage}%</div>}
        </div>
    );



    if (isNA) {
        return (
            <Tooltip title={tooltipContent} placement="top">
                <div style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    display: 'inline-block',
                    cursor: 'pointer'
                }}>
                    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                        <circle
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="none"
                            stroke="#ff4d4f"
                            strokeWidth="3"
                        />
                        <line 
                            x1={size / 2 - radius * 0.6} 
                            y1={size / 2 + radius * 0.6} 
                            x2={size / 2 + radius * 0.6} 
                            y2={size / 2 - radius * 0.6} 
                            stroke="#ff4d4f" 
                            strokeWidth="2" 
                        />
                    </svg>
                </div>
            </Tooltip>
        );
    }

    if (isCompleted) {
        return (
            <Tooltip title={tooltipContent} placement="top">
                <div style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    display: 'inline-block',
                    cursor: 'pointer'
                }}>
                    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                        <circle
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="none"
                            stroke="#1890ff"
                            strokeWidth="3"
                        />
                        <path
                            d={`M ${size / 2 - 3} ${size / 2} L ${size / 2 - 1} ${size / 2 + 2} L ${size / 2 + 3} ${size / 2 - 2}`}
                            stroke="#1890ff"
                            strokeWidth="2"
                            fill="none"
                        />
                    </svg>
                </div>
            </Tooltip>
        );
    }

    const ringContent = (
        <div style={{
            position: 'relative',
            width: `${size}px`,
            height: `${size}px`,
            display: 'inline-block',
            cursor: 'pointer'
        }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="#f0f0f0"
                    strokeWidth="3"
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={isDelayed ? "#ff4d4f" : "#faad14"}
                    strokeWidth="3"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                />
            </svg>
        </div>
    );



    return (
        <Tooltip title={tooltipContent} placement="top">
            {ringContent}
        </Tooltip>
    );
};

type StatusType = 'on-track' | 'at-risk' | 'delayed' | 'na' | 'completed' | 'approved' | 'assigned' | 'requested';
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
    financeStatus?: string;
    stage1?: string;
    stage2?: string;
    stage3?: string;
    stage4?: string;
    stage5?: string;
    stage6?: string;
    stage7?: string;
    stage8?: string;
    stage9?: string;
    liveChargerStatus?: string;
    liveChargerDateRange?: [dayjs.Dayjs | null, dayjs.Dayjs | null];
    [key: string]: any; // allow column keys from Table onChange (e.g. stationName, chargers)
}

const stageFilterOptions = [
    { text: 'Not started', value: 'not-started' },
    { text: 'In-progress', value: 'in-progress' },
    { text: 'Completed', value: 'completed' },
    { text: 'Not applicable', value: 'not-applicable' },
];

const MASTER_DATA_MILESTONE_TEMPLATES_STORAGE_KEY = 'masterDataMilestoneTemplates';
const MASTER_DATA_CUSTOM_FIELDS_STORAGE_KEY = 'masterDataCustomFields';

interface MasterDataCustomField {
    id: string;
    title: string;
    datatype: 'text' | 'number' | 'textarea' | 'date' | 'select' | 'image' | 'video' | 'document' | 'checkbox' | 'radio' | 'media' | 'multiselect';
    value?: any;
    options?: string[];
    mandatory?: boolean;
    category: 'charging-stations' | 'project-details' | 'charger-details';
    sectionName?: string;
    selectionMode?: 'single' | 'multiple';
    optionSource?: 'manual' | 'spares-list' | 'partner-list' | 'partners-dso' | 'partners-supplier' | 'partners-municipality';
}

type ProjectMilestoneEntry = NonNullable<ProjectData['milestoneHistory']>[number];

interface MasterDataMilestoneTemplateSnapshot {
    id: string;
    name: string;
    milestones: Array<{
        id: string;
        name: string;
        description?: string;
        isPromotedToFC?: boolean;
    }>;
}

interface PromotedMilestoneFCColumn {
    key: string;
    label: string;
    matchTexts: string[];
}

const normalizeMilestoneText = (value?: string) => (value || '').trim().toLowerCase();

const getMilestoneFCLabel = (milestone: { name?: string; condition?: string; description?: string }) => {
    const milestoneName = (milestone.name || '').trim();
    const milestoneCondition = (milestone.description || milestone.condition || '').trim();
    const hasGenericName = /^milestone\s+\d+$/i.test(milestoneName);

    if (milestoneCondition && (hasGenericName || !milestoneName)) {
        return milestoneCondition;
    }

    return milestoneName || milestoneCondition || 'Milestone Forecast';
};

const getProjectMilestoneEntryForFC = (project: ProjectData, column: PromotedMilestoneFCColumn): ProjectMilestoneEntry | null => {
    const milestoneEntries = project.milestoneHistory || [];

    return milestoneEntries.find(entry => {
        const projectTexts = [entry.name, entry.condition]
            .map(normalizeMilestoneText)
            .filter(Boolean);

        return column.matchTexts.some(text => projectTexts.includes(text));
    }) || null;
};

const getCurrentMilestoneFCSnapshot = (project: ProjectData, column: PromotedMilestoneFCColumn) => {
    const milestoneEntry = getProjectMilestoneEntryForFC(project, column);
    if (!milestoneEntry) return null;

    if (milestoneEntry.fcHistory && milestoneEntry.fcHistory.length > 0) {
        return [...milestoneEntry.fcHistory]
            .sort((a, b) => b.version - a.version)[0];
    }

    if (milestoneEntry.date) {
        return {
            version: 1,
            date: milestoneEntry.date,
            changedAt: milestoneEntry.changedAt,
            changedBy: milestoneEntry.changedBy
        };
    }

    return null;
};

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
    return rawProjects.map((p, index) => {
        // Generate mock budget and spent values based on project key for consistency
        const projectKeyHash = p.key ? p.key.split('').reduce((a: number, b: string) => a + b.charCodeAt(0), 0) : index;
        const baseBudget = 5000000 + (projectKeyHash % 10) * 500000; // Budget between 5M and 9.5M
        const spentPercentage = 0.7 + (projectKeyHash % 4) * 0.1; // 70% to 100%
        const totalBudget = baseBudget;
        const actualSpent = Math.round(totalBudget * spentPercentage);

        const baseStart = p.plannedStart || '2025-06-15';
        const signatureDate = p.signatureDate || dayjs(baseStart).subtract(20 + (projectKeyHash % 15), 'day').format('YYYY-MM-DD');
        const foc = p.foc || dayjs(baseStart).add(35 + (projectKeyHash % 20), 'day').format('YYYY-MM-DD');
        const cod = p.cod || dayjs(baseStart).add(75 + (projectKeyHash % 25), 'day').format('YYYY-MM-DD');
        const landlord = p.landlord || ['Penny Market Italia S.r.l.', 'Comune di Poggio Rusco', 'Conad Centro Nord', 'Immobiliare Retail Nord S.p.A.', 'Esselunga Real Estate', 'Coop Alleanza 3.0'][projectKeyHash % 6];
        const actualStart = p.actualStart || dayjs(baseStart).add(projectKeyHash % 4, 'day').format('YYYY-MM-DD');
        const actualEnd = p.actualEnd || (p.lifecycleStatus === 'completed' ? (p.plannedEnd || '2025-09-30') : (projectKeyHash % 3 === 0 ? dayjs(baseStart).add(80, 'day').format('YYYY-MM-DD') : null));
        const serialNumber = p.serialNumber || `SN-${(p.charger || 'ABB').slice(0, 3).toUpperCase()}-${String(1000 + projectKeyHash * 137).slice(-4)}`;
        const manufacturer = p.manufacturer || (p.chargers && p.chargers[0]?.make) || (typeof p.charger === 'string' ? p.charger.split(' ')[0] : 'ABB');
        const model = p.model || (p.chargers && p.chargers[0]?.model) || p.charger || 'Terra 184';
        const powerRating = p.powerRating || (p.chargers && p.chargers[0]?.capacity ? parseInt(String(p.chargers[0].capacity).replace(/\D/g, '')) || 150 : [150, 180, 250, 300, 60][projectKeyHash % 5]);
        const installationDate = p.installationDate || actualStart || baseStart;
        const eta = p.eta || dayjs(baseStart).add(14 + (projectKeyHash % 10), 'day').format('YYYY-MM-DD');
        const destinationWarehouse = p.destinationWarehouse || ['Main Warehouse - Downtown', 'North Distribution Center', 'South Storage Facility'][projectKeyHash % 3];
        const accessories = p.accessories || ['Cable', 'RFID Card', 'Pedestal', 'Cable, RFID Card'][projectKeyHash % 4];
        const operationCode = p.operationCode || p.codiceOperation || `OP-${2025}-${String(1000 + projectKeyHash * 43).slice(-4)}`;

        const customFields = {
            ...(p.customFields || {}),
            'field-pd-1': foc,
            'field-pd-2': cod,
            'field-1': ['Accordo commerciale retail', 'Convenzione con ente locale', 'Accordo con proprietario area', 'Protocollo intesa logistica'][projectKeyHash % 4],
            'field-2': signatureDate,
            'field-3': landlord,
            'field-4': projectKeyHash % 2 === 0 ? 'SI' : 'NO',
            'field-5': 10000 + ((projectKeyHash * 7919) % 89999),
            'field-9': projectKeyHash % 3 === 0 ? 'NO' : 'SI',
            'field-11': projectKeyHash % 2 === 0 ? 'PUBBLICO' : 'PRIVATO',
            'field-12': projectKeyHash % 2 === 1 ? 'SI' : 'NO',
            'field-13': projectKeyHash % 2 === 0 ? 'DEDICATED' : 'SHARED',
            'field-14': ['In Corso', 'Approvato', 'Pianificato', 'In Verifica'][projectKeyHash % 4],
            'field-15': Array.isArray(p.assignees) ? p.assignees.join(', ') : 'Sarah Johnson',
            'field-16': Array.isArray(p.assignees) && p.assignees[0] ? p.assignees[0] : 'Sarah Johnson',
            'field-17': ['Active', 'In Progress', 'Pending Review'][projectKeyHash % 3],
            'field-18': projectKeyHash % 6 === 0 ? 'SI' : 'NO',
            'field-19': projectKeyHash % 6 === 0 ? dayjs(baseStart).add(10, 'day').format('YYYY-MM-DD') : null,
            'field-20': projectKeyHash % 6 === 0 ? 'Fattibilità tecnica non conforme' : 'Nessuna anomalia',
            'field-21': serialNumber,
            'field-22': manufacturer,
            'field-23': model,
            'field-24': powerRating,
            'field-25': installationDate,
            'field-cd-1': eta,
            'field-cd-2': destinationWarehouse,
            'field-cd-3': accessories,
            'field-cd-4': installationDate,
            'field-cd-5': operationCode,
        };

        const milestoneHistory = (p.milestoneHistory || []).map((ms: any, mIdx: number) => {
            const msDate = ms.date || dayjs(baseStart).add(20 * (mIdx + 1), 'day').format('YYYY-MM-DD');
            return {
                ...ms,
                date: msDate,
                plannedStart: ms.plannedStart || dayjs(msDate).subtract(10, 'day').format('YYYY-MM-DD'),
                actualStart: ms.actualStart || dayjs(msDate).subtract(7, 'day').format('YYYY-MM-DD'),
                plannedEnd: ms.plannedEnd || dayjs(msDate).add(14, 'day').format('YYYY-MM-DD'),
                actualEnd: ms.actualEnd || dayjs(msDate).add(10, 'day').format('YYYY-MM-DD'),
            };
        });

        return {
            ...p,
            signatureDate,
            actualStart,
            actualEnd,
            foc,
            cod,
            landlord,
            serialNumber,
            manufacturer,
            model,
            powerRating,
            installationDate,
            eta,
            destinationWarehouse,
            accessories,
            operationCode,
            customFields,
            milestoneHistory,
            status: ['approved', 'assigned', 'requested'][projectKeyHash % 3] as StatusType,
            stages: p.stages, // Keep the original stages object as it has the correct stage names
            lifecycleStatus: p.lifecycleStatus as ProjectData['lifecycleStatus'],
            archivedType: p.archivedType as ProjectData['archivedType'] | undefined,
            totalBudget,
            actualSpent,
            chargers: (p.chargers || []).map((c: any, i: number) => ({
                ...c,
                status: ['approved', 'assigned', 'requested'][(projectKeyHash + i) % 3]
            }))
        };
    });
}

type MilestoneDateKind = 'plannedStart' | 'actualStart' | 'plannedEnd' | 'actualEnd';

const getDateSortValue = (date?: string | null) => {
    if (!date) return 0;
    const parsedDate = dayjs(date);
    return parsedDate.isValid() ? parsedDate.valueOf() : 0;
};

const getSignatureDate = (record: any) =>
    record.signatureDate || record.customFields?.['field-2'];

const getMilestoneDateValue = (milestone: any, kind: MilestoneDateKind) => {
    if (!milestone) return undefined;

    switch (kind) {
        case 'plannedStart':
            return milestone.plannedStart || milestone.plannedStartDate || milestone.startDatePlanned || milestone.startDate || milestone.date;
        case 'actualStart':
            return milestone.actualStart || milestone.actualStartDate || milestone.startDateActual || milestone.startedAt || (milestone.date ? dayjs(milestone.date).subtract(3, 'day').format('YYYY-MM-DD') : undefined);
        case 'plannedEnd':
            return milestone.plannedEnd || milestone.plannedEndDate || milestone.endDatePlanned || milestone.endDate || (milestone.date ? dayjs(milestone.date).add(14, 'day').format('YYYY-MM-DD') : undefined);
        case 'actualEnd':
            return milestone.actualEnd || milestone.actualEndDate || milestone.endDateActual || milestone.completedAt || milestone.completionDate || (milestone.date ? dayjs(milestone.date).add(10, 'day').format('YYYY-MM-DD') : undefined);
        default:
            return undefined;
    }
};

const getFieldValue = (field: MasterDataCustomField, record: any) => {
    let value: any = undefined;
    const customFields = record.customFields as any;

    if (Array.isArray(customFields)) {
        const item = customFields.find((f: any) => f.id === field.id || f.key === field.id || f.title === field.title);
        if (item !== undefined) value = item.value;
    } else if (customFields && typeof customFields === 'object') {
        value = customFields[field.id] !== undefined ? customFields[field.id] : customFields[field.title];
    }

    if (value === undefined && record[field.id] !== undefined) {
        value = record[field.id];
    }

    // Special mappings for well-known master data fields
    if (value === undefined) {
        if (field.id === 'field-2' && (record.signatureDate || record.customFields?.['field-2'])) {
            value = record.signatureDate || record.customFields?.['field-2'];
        } else if (field.id === 'field-pd-1' && (record.foc || record.customFields?.['field-pd-1'])) {
            value = record.foc || record.customFields?.['field-pd-1'];
        } else if (field.id === 'field-pd-2' && (record.cod || record.customFields?.['field-pd-2'])) {
            value = record.cod || record.customFields?.['field-pd-2'];
        } else if (field.id === 'field-14') {
            value = record.status || record.lifecycleStatus;
        } else if (field.id === 'field-3' && (record.landlord || record.customFields?.['field-3'])) {
            value = record.landlord || record.customFields?.['field-3'];
        } else if (field.id === 'field-15' && record.assignees) {
            value = Array.isArray(record.assignees) ? record.assignees.join(', ') : record.assignees;
        } else if (field.id === 'field-16') {
            value = record.pm || (Array.isArray(record.assignees) ? record.assignees[0] : record.assignees);
        } else if (field.id === 'field-21') {
            value = record.serialNumber || record.serial || (record.key ? `SN-${String(record.key).padStart(4, '0')}` : undefined);
        } else if (field.id === 'field-22') {
            value = record.manufacturer || (record.chargers && record.chargers[0]?.make) || (typeof record.charger === 'string' ? record.charger.split(' ')[0] : undefined);
        } else if (field.id === 'field-23') {
            value = record.model || (record.chargers && record.chargers[0]?.model) || record.charger;
        } else if (field.id === 'field-24') {
            value = record.powerRating || (record.chargers && record.chargers[0]?.capacity);
        } else if (field.id === 'field-25') {
            value = record.installationDate || record.actualStart || record.plannedStart;
        }
    }

    if (value === undefined && field.value !== undefined && field.value !== null && field.value !== '') {
        value = field.value;
    }

    // Deterministic fallback generator so no custom field cell ever renders empty
    if (value === undefined || value === null || value === '') {
        const keySeed = String(record.key || record.id || '1') + field.id + field.title;
        const hash = keySeed.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
        const baseDate = record.plannedStart || '2025-06-15';

        if (field.datatype === 'date') {
            value = dayjs(baseDate).add((hash % 40) - 10, 'day').format('YYYY-MM-DD');
        } else if (field.datatype === 'select' || field.datatype === 'multiselect') {
            if (field.options && field.options.length > 0) {
                value = field.options[hash % field.options.length];
            } else {
                value = hash % 2 === 0 ? 'SI' : 'NO';
            }
        } else if (field.datatype === 'number') {
            value = ((hash % 12) + 1) * 25;
        } else if (field.datatype === 'checkbox') {
            value = hash % 2 === 0;
        } else {
            const titleLower = field.title.toLowerCase();
            if (titleLower.includes('warehouse')) {
                value = ['Main Warehouse - Downtown', 'North Distribution Center', 'South Storage Facility'][hash % 3];
            } else if (titleLower.includes('accessor')) {
                value = ['Cable', 'RFID Card', 'Pedestal', 'Cable, RFID Card'][hash % 4];
            } else if (titleLower.includes('code') || titleLower.includes('comessa') || titleLower.includes('operation')) {
                value = `OP-2025-${String(1000 + (hash % 9000))}`;
            } else if (titleLower.includes('serial')) {
                value = `SN-${String(10000 + (hash % 90000))}`;
            } else if (titleLower.includes('landlord')) {
                value = ['Penny Market Italia S.r.l.', 'Comune di Poggio Rusco', 'Conad Centro Nord', 'Immobiliare Retail Nord S.p.A.'][hash % 4];
            } else if (titleLower.includes('hubspot')) {
                value = 10000 + (hash % 90000);
            } else if (titleLower.includes('dico') || titleLower.includes('stellantis') || titleLower.includes('cpi')) {
                value = hash % 2 === 0 ? 'SI' : 'NO';
            } else if (titleLower.includes('pod')) {
                value = hash % 2 === 0 ? 'DEDICATED' : 'SHARED';
            } else if (titleLower.includes('parcheggio')) {
                value = hash % 2 === 0 ? 'PUBBLICO' : 'PRIVATO';
            } else if (titleLower.includes('ko')) {
                value = hash % 6 === 0 ? 'Valutazione tecnica in corso' : 'Nessuna anomalia';
            } else {
                value = `${field.title} #${(hash % 99) + 1}`;
            }
        }
    }

    return value;
};

const Installation: React.FC = () => {
    const navigate = useNavigate();
    const { projectId } = useParams<{ projectId: string }>();



    // Load prototype data from JSON
    const { projects } = prototypeData;

    // Calculate project stats for the chart
    const projectStats = {
        onTrack: projects.filter(p => p.status === 'on-track' && p.lifecycleStatus !== 'completed').length,
        delayed: projects.filter(p => p.status === 'delayed' && p.lifecycleStatus !== 'completed').length,
        completed: projects.filter(p => p.lifecycleStatus === 'completed').length,
    };

    const chartData: ChartDataItem[] = [
        { name: t('on_track'), value: projectStats.onTrack, color: colors.status['on-track'].primary },
        { name: t('delayed'), value: projectStats.delayed, color: colors.status.delayed.primary },
        { name: t('completed'), value: projectStats.completed, color: colors.status.completed.primary },
    ];

    const [hoveredSegment, setHoveredSegment] = useState<ChartDataItem | null>(null);

    // Calculate charger stats from all projects
    const chargerStats = useMemo(() => {
        const stats = { total: 0, ac: 0, dc: 0 };
        projects.forEach(project => {
            if (Array.isArray(project.chargers)) {
                project.chargers.forEach(charger => {
                    if (charger.type === 'ac' || charger.type === 'dc') {
                        stats.total += charger.count;
                        if (charger.type === 'ac') stats.ac += charger.count;
                        if (charger.type === 'dc') stats.dc += charger.count;
                    }
                });
            }
        });
        return stats;
    }, [projects]);

    // Use state for projects if you want to allow editing in the UI
    const [projectsData, setProjectsData] = useState<ProjectData[]>(castProjectsFromJson(projects));
    const [masterDataMilestoneTemplates, setMasterDataMilestoneTemplates] = useState<MasterDataMilestoneTemplateSnapshot[]>([]);
    const [projectDetailCustomFields, setProjectDetailCustomFields] = useState<MasterDataCustomField[]>([]);
    const [stationCustomFields, setStationCustomFields] = useState<MasterDataCustomField[]>([]);

    const loadMasterDataMilestoneTemplates = useCallback(() => {
        try {
            const storedMilestoneTemplates = localStorage.getItem(MASTER_DATA_MILESTONE_TEMPLATES_STORAGE_KEY);
            if (!storedMilestoneTemplates) {
                setMasterDataMilestoneTemplates([]);
                return;
            }

            const parsedMilestoneTemplates = JSON.parse(storedMilestoneTemplates);
            if (Array.isArray(parsedMilestoneTemplates)) {
                setMasterDataMilestoneTemplates(parsedMilestoneTemplates as MasterDataMilestoneTemplateSnapshot[]);
                return;
            }
        } catch (error) {
            console.error('Failed to load milestone templates from localStorage:', error);
        }

        setMasterDataMilestoneTemplates([]);
    }, []);

    const isMediaCustomField = (datatype?: string) => {
        const dt = (datatype || '').toLowerCase();
        return dt === 'media' || dt === 'image' || dt === 'video' || dt === 'document';
    };

    const DEFAULT_PROJECT_DETAIL_CUSTOM_FIELDS: MasterDataCustomField[] = [
        { id: 'field-pd-1', title: 'FOC', datatype: 'date', mandatory: false, category: 'project-details' },
        { id: 'field-pd-2', title: 'COD', datatype: 'date', mandatory: false, category: 'project-details' },
        { id: 'field-1', title: 'BD - INFORMAZIONI BASE', datatype: 'text', mandatory: false, category: 'project-details' },
        { id: 'field-2', title: 'DATA DI FIRMA', datatype: 'date', mandatory: true, category: 'project-details' },
        { id: 'field-3', title: 'Landlord', datatype: 'text', mandatory: false, category: 'project-details' },
        { id: 'field-4', title: 'STELLANTIS', datatype: 'select', mandatory: false, category: 'project-details', options: ['SI', 'NO'] },
        { id: 'field-5', title: 'ID Hubspot', datatype: 'number', mandatory: false, category: 'project-details' },
        { id: 'field-9', title: 'DICO', datatype: 'select', mandatory: false, category: 'project-details', options: ['SI', 'NO'] },
        { id: 'field-11', title: "PROPRIETA' PARCHEGGIO", datatype: 'select', mandatory: false, category: 'project-details', options: ['PUBBLICO', 'PRIVATO'] },
        { id: 'field-12', title: 'CPI', datatype: 'select', mandatory: false, category: 'project-details', options: ['SI', 'NO'] },
        { id: 'field-13', title: 'POD', datatype: 'select', mandatory: false, category: 'project-details', options: ['SHARED', 'DEDICATED'] },
        { id: 'field-14', title: 'STATUS PROGETTO', datatype: 'text', mandatory: true, category: 'project-details' },
        { id: 'field-15', title: 'ASSEGNAZIONE', datatype: 'multiselect', mandatory: false, category: 'project-details' },
        { id: 'field-16', title: 'PM', datatype: 'text', mandatory: false, category: 'project-details' },
        { id: 'field-17', title: 'STATUS', datatype: 'text', mandatory: false, category: 'project-details' },
        { id: 'field-18', title: 'PROPOSTA KO', datatype: 'text', mandatory: false, category: 'project-details' },
        { id: 'field-19', title: 'DATA KO', datatype: 'date', mandatory: false, category: 'project-details' },
        { id: 'field-20', title: 'MOTIVAZIONE KO', datatype: 'text', mandatory: false, category: 'project-details' },
        { id: 'field-pd-multi-1', title: 'All stakeholders involved', datatype: 'multiselect', mandatory: false, category: 'project-details', options: ['Municipality', 'DSO', 'Supplier', 'Contractor'] },
    ];

    const DEFAULT_STATION_CUSTOM_FIELDS: MasterDataCustomField[] = [
        { id: 'field-21', title: 'Serial Number', datatype: 'text', mandatory: true, category: 'charging-stations' },
        { id: 'field-22', title: 'Manufacturer', datatype: 'text', mandatory: true, category: 'charging-stations' },
        { id: 'field-23', title: 'Model', datatype: 'text', mandatory: true, category: 'charging-stations' },
        { id: 'field-24', title: 'Power Rating', datatype: 'number', mandatory: false, category: 'charging-stations' },
        { id: 'field-25', title: 'Installation Date', datatype: 'date', mandatory: false, category: 'charging-stations' },
    ];

    const DEFAULT_CHARGER_DETAIL_CUSTOM_FIELDS: MasterDataCustomField[] = [
        { id: 'field-cd-1', title: 'ETA', datatype: 'date', mandatory: false, category: 'charger-details' },
        { id: 'field-cd-2', title: 'Destination warehouse', datatype: 'select', options: ['Main Warehouse - Downtown', 'North Distribution Center', 'South Storage Facility'], mandatory: false, category: 'charger-details' },
        { id: 'field-cd-3', title: 'Accessories', datatype: 'select', options: ['Cable', 'RFID Card', 'Pedestal'], mandatory: false, category: 'charger-details' },
        { id: 'field-cd-4', title: 'Installation date', datatype: 'date', mandatory: false, category: 'charger-details' },
        { id: 'field-cd-5', title: 'Codice comessa operation', datatype: 'text', mandatory: false, category: 'charger-details' },
    ];

    const loadMasterDataCustomFields = useCallback(() => {
        try {
            const storedCustomFields = localStorage.getItem(MASTER_DATA_CUSTOM_FIELDS_STORAGE_KEY);
            if (!storedCustomFields) {
                setProjectDetailCustomFields(DEFAULT_PROJECT_DETAIL_CUSTOM_FIELDS);
                setStationCustomFields(DEFAULT_STATION_CUSTOM_FIELDS);
                return;
            }

            const parsedCustomFields = JSON.parse(storedCustomFields);
            if (Array.isArray(parsedCustomFields)) {
                let updatedParsed = [...parsedCustomFields];
                let storageNeedsUpdate = false;

                const hasChargerDetails = updatedParsed.some((f: any) => f.category === 'charger-details');
                if (!hasChargerDetails) {
                    updatedParsed = [...updatedParsed, ...DEFAULT_CHARGER_DETAIL_CUSTOM_FIELDS];
                    storageNeedsUpdate = true;
                }

                const hasStationDetails = updatedParsed.some((f: any) => f.category === 'charging-stations');
                if (!hasStationDetails) {
                    updatedParsed = [...updatedParsed, ...DEFAULT_STATION_CUSTOM_FIELDS];
                    storageNeedsUpdate = true;
                }
                
                const hasAllStakeholders = updatedParsed.some((f: any) => f.id === 'field-pd-multi-1');
                if (!hasAllStakeholders) {
                    updatedParsed.push({ id: 'field-pd-multi-1', title: 'All stakeholders involved', datatype: 'multiselect', mandatory: false, category: 'project-details', options: ['Municipality', 'DSO', 'Supplier', 'Contractor'] });
                    storageNeedsUpdate = true;
                }

                if (storageNeedsUpdate) {
                    try {
                        localStorage.setItem(MASTER_DATA_CUSTOM_FIELDS_STORAGE_KEY, JSON.stringify(updatedParsed));
                    } catch (e) {
                        console.error('Failed to update localStorage with default custom fields:', e);
                    }
                }

                const projectFiltered = updatedParsed.filter(
                    (f: any) => f.category === 'project-details' && !isMediaCustomField(f.datatype)
                );
                const stationFiltered = updatedParsed.filter(
                    (f: any) => f.category === 'charging-stations' && !isMediaCustomField(f.datatype)
                );

                setProjectDetailCustomFields(projectFiltered.length > 0 ? projectFiltered : DEFAULT_PROJECT_DETAIL_CUSTOM_FIELDS);
                setStationCustomFields(stationFiltered.length > 0 ? stationFiltered : DEFAULT_STATION_CUSTOM_FIELDS);
                return;
            }
        } catch (error) {
            console.error('Failed to load custom fields from localStorage:', error);
        }

        setProjectDetailCustomFields(DEFAULT_PROJECT_DETAIL_CUSTOM_FIELDS);
        setStationCustomFields(DEFAULT_STATION_CUSTOM_FIELDS);
    }, []);

    useEffect(() => {
        loadMasterDataMilestoneTemplates();
        loadMasterDataCustomFields();
    }, [loadMasterDataMilestoneTemplates, loadMasterDataCustomFields]);

    useEffect(() => {
        const handleWindowFocus = () => {
            loadMasterDataMilestoneTemplates();
            loadMasterDataCustomFields();
        };

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                loadMasterDataMilestoneTemplates();
                loadMasterDataCustomFields();
            }
        };

        window.addEventListener('focus', handleWindowFocus);
        window.addEventListener('storage', handleWindowFocus);
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            window.removeEventListener('focus', handleWindowFocus);
            window.removeEventListener('storage', handleWindowFocus);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [loadMasterDataMilestoneTemplates, loadMasterDataCustomFields]);

    const promotedMilestoneFCColumns = useMemo<PromotedMilestoneFCColumn[]>(() => {
        const masterDataPromotedMilestones = masterDataMilestoneTemplates.flatMap(template =>
            (template.milestones || [])
                .filter(milestone => milestone.isPromotedToFC)
                .map(milestone => ({
                    id: milestone.id,
                    name: milestone.name,
                    description: milestone.description,
                    isPromotedToFC: true
                }))
        );

        // Collect ALL milestones from project data (not just promoted ones)
        // to match what the FC modal in ProjectDetail shows
        const allProjectMilestones = projectsData
            .flatMap(project => project.milestoneHistory || [])
            .map(milestone => ({
                id: milestone.id,
                name: milestone.name,
                description: milestone.condition,
                isPromotedToFC: !!milestone.isPromotedToFC
            }));

        // If there are explicitly promoted milestones (from master data or projects),
        // use those first. Otherwise, include all milestones from projects.
        const promotedOnly = [
            ...masterDataPromotedMilestones,
            ...allProjectMilestones.filter(m => m.isPromotedToFC)
        ];

        const sourceMilestones = promotedOnly.length > 0
            ? promotedOnly
            : allProjectMilestones;

        // If we have master data promoted milestones, also add any
        // project milestones that aren't already covered
        const finalSourceMilestones = masterDataPromotedMilestones.length > 0
            ? [...masterDataPromotedMilestones, ...allProjectMilestones]
            : sourceMilestones;

        const uniqueColumns = new Map<string, PromotedMilestoneFCColumn>();

        finalSourceMilestones.forEach(milestone => {
            const matchTexts = Array.from(new Set(
                [milestone.name, milestone.description]
                    .map(normalizeMilestoneText)
                    .filter(Boolean)
            ));

            const lookupKey = matchTexts.join('|') || normalizeMilestoneText(getMilestoneFCLabel(milestone)) || milestone.id;
            if (!lookupKey || uniqueColumns.has(lookupKey)) {
                return;
            }

            uniqueColumns.set(lookupKey, {
                key: lookupKey,
                label: getMilestoneFCLabel(milestone),
                matchTexts
            });
        });

        return Array.from(uniqueColumns.values());
    }, [masterDataMilestoneTemplates, projectsData]);

    const handleStatusChange = (key: string, newStatus: StatusType) => {
        setProjectsData(prevData =>
            prevData.map(item =>
                item.key === key
                    ? { ...item, status: newStatus }
                    : item
            )
        );
    };

    const handleConfirmMove = () => {
        if (!moveProjectData) return;

        // Find the full project object from projectsData to ensure we have the complete data
        const fullProject = projectsData.find(p => p.key === moveProjectData.project.key);
        if (!fullProject) {
            setIsMoveConfirmModalVisible(false);
            setMoveProjectData(null);
            return;
        }

        // Update programsData state
        setProgramsData(prev => prev.map((program) => {
            if (program.name === moveProjectData.fromProgram) {
                // Remove project from source program
                return {
                    ...program,
                    projects: program.projects.filter((p) => p.key !== moveProjectData.project.key),
                };
            }
            if (program.name === moveProjectData.toProgram) {
                // Add project to target program using the full project object
                // Check if project already exists to avoid duplicates
                const projectExists = program.projects.some(p => p.key === fullProject.key);
                if (!projectExists) {
                    return {
                        ...program,
                        projects: [...program.projects, fullProject],
                    };
                }
            }
            return program;
        }));

        setIsMoveConfirmModalVisible(false);
        setMoveProjectData(null);
    };

    const handleProjectClick = (project: ProjectData) => {
        let url: string;

        if (project.lifecycleStatus === 'draft') {
            url = `/installation/project/${project.key}?view=list`;
        } else {
            url = `/installation/project/${project.key}?view=kanban&expandAll=true`;
        }

        // Preserve context when navigating from Archived tab for On-Hold projects
        if (project.lifecycleStatus === 'archived' && project.archivedType === 'on-hold') {
            const separator = url.includes('?') ? '&' : '?';
            url = `${url}${separator}tab=archived&archivedType=on-hold`;
        }

        navigate(url);
    };

    const [timelineMode, setTimelineMode] = useLocalStorage<'day' | 'month'>('installation-timeline-mode', 'day');
    const [groupByProgram, setGroupByProgram] = useLocalStorage<boolean>('installation-group-by-program', false);
    const [expandedPrograms, setExpandedPrograms] = useLocalStorage<string[]>('installation-expanded-programs', []);

    // Convert array to Set for compatibility with existing code
    const expandedProgramsSet = useMemo(() => new Set(expandedPrograms), [expandedPrograms]);
    const setExpandedProgramsSet = (programs: Set<string>) => {
        setExpandedPrograms(Array.from(programs));
    };

    // Example grouped data for demonstration - using state to allow drag and drop updates
    const [programsData, setProgramsData] = useState<ProgramData[]>([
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
    ]);

    // Update programsData when projectsData changes (but preserve manual moves)
    useEffect(() => {
        // Only update if we haven't made manual changes
        // This is a simplified approach - in production you'd track which projects were manually moved
        setProgramsData(prev => {
            const totalProjects = prev.reduce((sum, p) => sum + p.projects.length, 0);
            if (totalProjects === projectsData.length) {
                // Projects count matches, likely no manual changes, so update
                return [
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
            }
            return prev; // Keep existing state if projects were manually moved
        });
    }, [projectsData.length]); // Only react to length changes, not content

    const [statusFilter, setStatusFilter] = useState('all');
    const [stageFilter, setStageFilter] = useState('all'); // for legacy reset
    const [selectedStageProcess, setSelectedStageProcess] = useState<{ stage: string, status: string } | null>(null);
    const [programFilter, setProgramFilter] = useState('all');
    const [assigneeFilter, setAssigneeFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    // Enhanced filter state for table filters
    const [tableFilters, setTableFilters] = useState<TableFilters>({});
    const [liveChargerSortType, setLiveChargerSortType] = useState<'ratio' | 'liveDate' | 'totalChargers' | 'liveChargers'>('ratio');

    // FC editing state
    const [isFCEditModalVisible, setIsFCEditModalVisible] = useState(false);
    const [editingProject, setEditingProject] = useState<ProjectData | null>(null);
    const [newFCDate, setNewFCDate] = useState<string>('');
    const [isCalendarModalVisible, setIsCalendarModalVisible] = useState(false);
    const [tempSelectedFCDate, setTempSelectedFCDate] = useState<string>('');

    // Drag and drop state
    const [isMoveConfirmModalVisible, setIsMoveConfirmModalVisible] = useState(false);
    const [moveProjectData, setMoveProjectData] = useState<{ project: ProjectData; fromProgram: string; toProgram: string } | null>(null);
    const [selectedProjectKeys, setSelectedProjectKeys] = useState<string[]>([]);
    const [isBulkMoveModalVisible, setIsBulkMoveModalVisible] = useState(false);
    const [bulkMoveTarget, setBulkMoveTarget] = useState<string | null>(null);

    // Inline FC editing state
    const [inlineEditingProject, setInlineEditingProject] = useState<string | null>(null);
    const stageNames = ['planning', 'design', 'procurement', 'installation', 'commissioning'];

    const handleFCConfirm = () => {
        if (editingProject && tempSelectedFCDate) {
            const updatedProjects = projectsData.map(project => {
                if (project.key === editingProject.key) {
                    return {
                        ...project,
                        fcDate: tempSelectedFCDate,
                        fcVersion: (project.fcVersion || 1) + 1
                    };
                }
                return project;
            });
            setProjectsData(updatedProjects);
            setIsFCEditModalVisible(false);
            setEditingProject(null);
            setNewFCDate('');
            setTempSelectedFCDate('');
        }
    };

    const handleProjectSelect = useCallback(({ projectKey, isSelected }: { projectKey: string; isSelected: boolean }) => {
        setSelectedProjectKeys(prev => {
            if (isSelected) {
                if (prev.includes(projectKey)) return prev;
                return [...prev, projectKey];
            }
            return prev.filter(key => key !== projectKey);
        });
    }, []);

    const handleClearSelection = useCallback(() => {
        setSelectedProjectKeys([]);
    }, []);



    const handleBulkMoveCancel = useCallback(() => {
        setIsBulkMoveModalVisible(false);
        setBulkMoveTarget(null);
    }, []);

    const handleBulkMoveConfirm = useCallback(() => {
        if (!bulkMoveTarget || selectedProjectKeys.length === 0) {
            setIsBulkMoveModalVisible(false);
            return;
        }

        setProgramsData(prevPrograms =>
            prevPrograms.map(program => {
                const remainingProjects = program.projects.filter(p => !selectedProjectKeys.includes(p.key));
                if (program.name !== bulkMoveTarget) {
                    return { ...program, projects: remainingProjects };
                }

                const projectsToMove = selectedProjectKeys
                    .map(key => projectsData.find(project => project.key === key))
                    .filter((project): project is ProjectData => Boolean(project));

                const mergedProjects = [...remainingProjects];
                projectsToMove.forEach(project => {
                    const alreadyPresent = mergedProjects.some(existing => existing.key === project.key);
                    if (!alreadyPresent) mergedProjects.push(project);
                });

                return { ...program, projects: mergedProjects };
            })
        );

        setIsBulkMoveModalVisible(false);
        setBulkMoveTarget(null);
        handleClearSelection();
    }, [bulkMoveTarget, selectedProjectKeys, projectsData, handleClearSelection]);

    const isMoveActionEnabled = selectedProjectKeys.length > 0;
    const processStatuses = [
        { value: 'not-started', label: 'Not Started' },
        { value: 'in-progress', label: 'In Progress' },
        { value: 'on-track', label: 'On Track' },
        { value: 'delayed', label: 'Delayed' },
        { value: 'completed', label: 'Completed' },
    ];

    // Handle table filter changes
    const handleTableFilterChange = useCallback((filters: any) => {
        const newTableFilters: TableFilters = {};

        // Convert Ant Design filter format to our format
        Object.keys(filters).forEach(key => {
            if (filters[key] && filters[key].length > 0) {
                newTableFilters[key as keyof TableFilters] = filters[key].length === 1 ? filters[key][0] : filters[key];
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

    const resetStageFilters = useCallback(() => {
        const newFilters = { ...tableFilters };
        Object.keys(newFilters).forEach(key => {
            if (key.startsWith('stage')) {
                delete newFilters[key];
            }
        });
        setTableFilters(newFilters);
    }, [tableFilters]);

    // Enhanced filtered projects with table filters
    const filteredProjects = useMemo(() => {
        return projectsData.filter(project => {
            const statusMatch = statusFilter === 'all' || project.status === statusFilter;
            const stageMatch = stageFilter === 'all' || true; // Simplified for now
            const programMatch = programFilter === 'all' || programsData.find(p => p.name === programFilter)?.projects.some(proj => proj.key === project.key);
            const searchMatch = !searchTerm || project.stationName.toLowerCase().includes(searchTerm.toLowerCase());
            const stageProcessMatch = !selectedStageProcess || true; // Simplified for now

            // Table filters (keys match column keys from Table onChange: stationName, assignees, etc.)
            const stationFilterVal = tableFilters.stationName ?? tableFilters.projectName;
            const projectNameMatch = !stationFilterVal ||
                (Array.isArray(stationFilterVal) ? stationFilterVal.includes(project.stationName) : project.stationName === stationFilterVal);

            const assigneeFilterVal = tableFilters.assignees ?? tableFilters.assignee;
            const assigneeMatch = !assigneeFilterVal || (project.assignees && (
                Array.isArray(assigneeFilterVal)
                    ? assigneeFilterVal.some(a => project.assignees.includes(a))
                    : project.assignees.includes(assigneeFilterVal)
            ));

            const teamLeadMatch = !tableFilters.teamLead || (project.assignees?.[0] === tableFilters.teamLead);
            const tableStatusMatch = !tableFilters.status ||
                (Array.isArray(tableFilters.status) ? tableFilters.status.includes(project.status) : project.status === tableFilters.status);
            const tableProgramMatch = !tableFilters.program || programsData.find(p => p.name === tableFilters.program)?.projects.some(proj => proj.key === project.key);
            const stageFilterMatch = !tableFilters.stage || Object.values(project.stages).some((stage: any) =>
                stage.isCompleted || (stage.progress > 0 && !stage.isCompleted)
            );
            const chargerTypeMatch = !tableFilters.chargerType || (() => {
                // Since charger is a string, we'll check if it contains the charger type
                if (!project.charger) return false;
                return project.charger.toLowerCase().includes(tableFilters.chargerType?.toLowerCase() || '');
            })();
            const financeStatusMatch = !tableFilters.financeStatus || (() => {
                const totalBudget = (project as any).totalBudget || 0;
                const actualSpent = (project as any).actualSpent || 0;
                const isOverBudget = actualSpent > totalBudget;
                if (tableFilters.financeStatus === 'on-budget') return !isOverBudget;
                if (tableFilters.financeStatus === 'over-budget') return isOverBudget;
                return true;
            })();
            // Priority filter removed since ProjectData doesn't have a priority property
            const priorityMatch = true;

            // Stage-specific filters
            const checkStageMatch = (stageKey: string, filterValue?: string) => {
                if (!filterValue) return true;
                const stageData = (project.stages as any)?.[stageKey] || { progress: 0, isCompleted: false };
                const isNA = stageData === 'na' || stageData === 'not-applicable' || stageData?.isNA === true || stageData?.status === 'na';
                if (filterValue === 'not-applicable') return isNA;
                if (filterValue === 'not-started') return !stageData.isCompleted && stageData.progress === 0 && !isNA;
                if (filterValue === 'in-progress') return !stageData.isCompleted && stageData.progress > 0 && !isNA;
                if (filterValue === 'completed') return stageData.isCompleted && !isNA;
                return true;
            };

            const stage1Match = checkStageMatch('technical-site-survey', tableFilters.stage1);
            const stage2Match = checkStageMatch('preliminary-quotation', tableFilters.stage2);
            const stage3Match = checkStageMatch('executive-design', tableFilters.stage3);
            const stage4Match = checkStageMatch('quotation', tableFilters.stage4);
            const stage5Match = checkStageMatch('permitting', tableFilters.stage5);
            const stage6Match = checkStageMatch('installation-planning', tableFilters.stage6);
            const stage7Match = checkStageMatch('installation', tableFilters.stage7);
            const stage8Match = checkStageMatch('grid-connection-waiting', tableFilters.stage8);
            const stage9Match = checkStageMatch('commissioning', tableFilters.stage9);

            // Live Charger Filters
            const liveChargerMatch = (() => {
                const statusFilterValue = tableFilters.liveChargerStatus;
                const dateRangeFilterValue = tableFilters.liveChargerDateRange;
                
                if (!statusFilterValue && !dateRangeFilterValue) return true;

                const chargers = (project as any).chargers || [];
                const totalChargers = chargers.reduce((sum: number, c: any) => {
                    const type = c.type.toUpperCase();
                    if (type === 'AC' || type === 'DC') return sum + c.count;
                    return sum;
                }, 0);

                if (totalChargers === 0) return !statusFilterValue || statusFilterValue === 'none_live';

                const stageKeys = [
                    'technical-site-survey', 'preliminary-quotation', 'executive-design',
                    'quotation', 'permitting', 'installation-planning', 'installation',
                    'grid-connection-waiting', 'commissioning'
                ];

                let progressPercent = 0;
                if (project.stages) {
                    let totalStageProgress = 0;
                    stageKeys.forEach(key => {
                        const stage = (project.stages as any)[key];
                        if (stage) totalStageProgress += stage.progress || 0;
                    });
                    progressPercent = totalStageProgress / stageKeys.length;
                } else {
                    progressPercent = project.progress || 0;
                }

                let liveChargers = Math.floor(totalChargers * (progressPercent / 100));
                if (project.lifecycleStatus === 'completed') liveChargers = totalChargers;
                const liveChargerStatus =
                    liveChargers === totalChargers
                        ? 'all_live'
                        : liveChargers === 0
                            ? 'none_live'
                            : 'few_live';

                // Status match
                if (statusFilterValue && statusFilterValue !== liveChargerStatus) return false;

                // Date range match
                if (dateRangeFilterValue && dateRangeFilterValue[0] && dateRangeFilterValue[1]) {
                    const [start, end] = dateRangeFilterValue;
                    let hasChargerInRange = false;
                    
                    if (project.fcDate && project.plannedStart) {
                        const fcDate = dayjs(project.fcDate);
                        const plannedStart = dayjs(project.plannedStart);
                        const totalDays = fcDate.diff(plannedStart, 'day');
                        
                        for (let i = 0; i < liveChargers; i++) {
                            const chargerProgress = (i + 1) / liveChargers;
                            const liveDate = plannedStart.add(totalDays * chargerProgress, 'day');
                            if (liveDate.isAfter(start.startOf('day')) && liveDate.isBefore(end.endOf('day'))) {
                                hasChargerInRange = true;
                                break;
                            }
                        }
                    } else {
                        // If no specific dates, and there are live chargers, check if current date range is relevant
                        // This is a simplified fallback
                        hasChargerInRange = liveChargers > 0;
                    }
                    if (!hasChargerInRange) return false;
                }

                return true;
            })();

            // Project Detail Date Filters
            const checkDateFilter = (filterVal: any, dateVal: any) => {
                if (!filterVal || (Array.isArray(filterVal) && filterVal.length === 0)) return true;
                if (!dateVal) return false;
                const formatted = dayjs(dateVal).isValid() ? dayjs(dateVal).format('D MMM YYYY') : String(dateVal);
                if (Array.isArray(filterVal)) {
                    return filterVal.some(f => f === formatted || f === dateVal);
                }
                return filterVal === formatted || filterVal === dateVal;
            };

            const plannedStartMatch = checkDateFilter(tableFilters.projectPlannedStart, project.plannedStart);
            const actualStartMatch = checkDateFilter(tableFilters.projectActualStart, project.actualStart);
            const plannedEndMatch = checkDateFilter(tableFilters.projectPlannedEnd, project.plannedEnd);
            const actualEndMatch = checkDateFilter(tableFilters.projectActualEnd, project.actualEnd || (project.lifecycleStatus === 'completed' ? project.plannedEnd : undefined));
            const signatureDateMatch = checkDateFilter(tableFilters.signatureDate, getSignatureDate(project));

            // Custom fields matching across project details & charging stations
            const allCustomFields = [...projectDetailCustomFields, ...stationCustomFields];
            const customFieldsMatch = allCustomFields.every(field => {
                const filterVal = tableFilters[field.id];
                if (!filterVal || (Array.isArray(filterVal) && filterVal.length === 0)) return true;
                const recordVal = getFieldValue(field, project);

                if (field.datatype === 'date') {
                    return checkDateFilter(filterVal, recordVal);
                }
                if (field.datatype === 'checkbox') {
                    const isYes = recordVal === true || recordVal === 'true' || recordVal === 'Yes' || recordVal === 'SI' || recordVal === 1 || recordVal === '1';
                    const targetYes = Array.isArray(filterVal) ? filterVal.includes('Yes') : filterVal === 'Yes';
                    const targetNo = Array.isArray(filterVal) ? filterVal.includes('No') : filterVal === 'No';
                    if (targetYes && targetNo) return true;
                    if (targetYes) return isYes;
                    if (targetNo) return !isYes;
                    return true;
                }
                if (field.datatype === 'number') {
                    const filterArr = Array.isArray(filterVal) ? filterVal : [filterVal];
                    return filterArr.some(f => String(f) === String(recordVal));
                }
                if (Array.isArray(recordVal)) {
                    const filterArr = Array.isArray(filterVal) ? filterVal : [filterVal];
                    return filterArr.some(f => recordVal.some(v => String(v).toLowerCase() === String(f).toLowerCase()));
                }
                const filterArr = Array.isArray(filterVal) ? filterVal : [filterVal];
                return filterArr.some(f => String(recordVal ?? '').toLowerCase().includes(String(f).toLowerCase()));
            });

            return statusMatch && stageMatch && programMatch && searchMatch && stageProcessMatch &&
                projectNameMatch && assigneeMatch && teamLeadMatch && tableStatusMatch && tableProgramMatch &&
                stageFilterMatch && chargerTypeMatch && priorityMatch && financeStatusMatch &&
                stage1Match && stage2Match && stage3Match && stage4Match && stage5Match &&
                stage6Match && stage7Match && stage8Match && stage9Match && liveChargerMatch &&
                plannedStartMatch && actualStartMatch && plannedEndMatch && actualEndMatch && signatureDateMatch &&
                customFieldsMatch;
        });
    }, [projectsData, statusFilter, stageFilter, programFilter, programsData, searchTerm, selectedStageProcess, tableFilters, projectDetailCustomFields, stationCustomFields]);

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
                const stageMatch = stageFilter === 'all' || true; // Simplified for now
                const searchMatch = !searchTerm || project.stationName.toLowerCase().includes(searchTerm.toLowerCase());
                const stageProcessMatch = !selectedStageProcess || true; // Simplified for now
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

    // Move row function for each program - Ant Design pattern
    const createMoveRow = useCallback((programName: string, programProjects: ProjectData[]) => {
        return (dragIndex: number, hoverIndex: number) => {
            if (dragIndex === hoverIndex) return;

            const dragRow = programProjects[dragIndex];
            if (!dragRow) return;

            // Update programsData
            setProgramsData(prev => prev.map(p => {
                if (p.name === programName) {
                    const newProjects = [...programProjects];
                    newProjects.splice(dragIndex, 1);
                    newProjects.splice(hoverIndex, 0, dragRow);
                    return {
                        ...p,
                        projects: newProjects
                    };
                }
                return p;
            }));
        };
    }, []);

    // Handle drop between programs
    const handleDropBetweenPrograms = useCallback((item: any, targetProgramName: string) => {
        const project = tabFilteredProjects.find((p: ProjectData) => p.key === item.projectKey);
        if (!project) return;

        const sourceProgram = tabFilteredProgramsData.find((program) =>
            program.projects.some((p) => p.key === item.projectKey)
        );
        if (!sourceProgram) return;

        // Don't show confirmation if moving to same program
        if (sourceProgram.name === targetProgramName) {
            return;
        }

        // Show confirmation modal
        setMoveProjectData({
            project,
            fromProgram: sourceProgram.name,
            toProgram: targetProgramName,
        });
        setIsMoveConfirmModalVisible(true);
    }, [tabFilteredProjects, tabFilteredProgramsData]);

    // Initialize expanded programs only once (so collapsing all won't re-expand them)
    const hasInitializedExpandedPrograms = useRef(false);
    useEffect(() => {
        if (!hasInitializedExpandedPrograms.current) {
            if (groupByProgram && expandedPrograms.length === 0) {
                setExpandedPrograms(tabFilteredProgramsData.map(p => p.name));
            }
            hasInitializedExpandedPrograms.current = true;
        }
    }, [groupByProgram, tabFilteredProgramsData]);

    // Define status options for each tab, using Record<string, ...> and empty arrays for draft/completed
    const statusOptionsByTab: Record<string, { value: string; label: string }[]> = {
        'draft': [],
        'in-progress': [
            { value: 'na', label: 'NA' },
            { value: 'on-track', label: 'On Track' },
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
    const [showTimeline, setShowTimeline] = useState(false);

    // Timeline pagination state
    const [timelinePagination, setTimelinePagination] = useState({
        current: 1,
        pageSize: 20,
        total: 0
    });

    const [searchValue, setSearchValue] = useState('');

    // Calculate paginated projects for timeline view
    const getPaginatedTimelineProjects = () => {
        const startIndex = (timelinePagination.current - 1) * timelinePagination.pageSize;
        const endIndex = startIndex + timelinePagination.pageSize;
        return tabFilteredProjects.slice(startIndex, endIndex);
    };

    const paginatedTimelineProjects = getPaginatedTimelineProjects();

    // Update timeline pagination total when filtered projects change
    React.useEffect(() => {
        setTimelinePagination(prev => ({
            ...prev,
            total: tabFilteredProjects.length,
            current: Math.min(prev.current, Math.ceil(tabFilteredProjects.length / prev.pageSize) || 1)
        }));
    }, [tabFilteredProjects.length]);

    // Helper function to format dates for tooltips
    const formatTooltipDate = (dateString: string | null) => {
        if (!dateString) return 'Not set';
        return dayjs(dateString).format('D MMM YYYY');
    };

    // Helper function to generate timeline bar tooltip content
    const getTimelineTooltipContent = (project: any, barType: 'actual' | 'baseline') => {
        const today = new Date();
        const plannedStart = project.plannedStart;
        const plannedEnd = project.plannedEnd;
        const actualStartVal = project.actualStart || project.plannedStart;
        const actualEndVal = project.actualEnd ? project.actualEnd : null;

        const format = (d: string | null) => (d ? dayjs(d).format('D MMM YYYY') : 'Not set');
        const baselineText = `${format(plannedStart)} to ${format(plannedEnd)}`;
        const actualText = actualEndVal
            ? `${format(actualStartVal)} to ${format(actualEndVal)}`
            : `${format(actualStartVal)} (Ongoing)`;

        // Status text and color
        let statusText = 'On-track';
        let statusColor = '#52c41a';
        if (project.lifecycleStatus === 'completed') {
            statusText = 'Completed';
            statusColor = '#1890ff';
        } else if (plannedEnd && new Date(plannedEnd) < today) {
            statusText = 'Delayed';
            statusColor = '#ff4d4f';
        }
        const progress = typeof project.progress === 'number' ? project.progress : 0;

        return (
            <div style={{ maxWidth: 280 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, color: '#fff' }}>{project.stationName}</div>

                <div style={{ fontSize: 11, color: '#fff', marginBottom: 2 }}>Baseline Timeline</div>
                <div style={{ fontSize: 14, color: '#fff', marginBottom: 10 }}>{baselineText}</div>

                <div style={{ fontSize: 11, color: '#fff', marginBottom: 2 }}>Actual Timeline</div>
                <div style={{ fontSize: 14, color: '#fff', marginBottom: 10 }}>{actualText}</div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ color: '#fff', fontWeight: 600, fontSize: 12 }}>{statusText}</span>
                    <span style={{ color: '#fff', fontSize: 12 }}>{progress}%</span>
                </div>
                <div style={{ height: 6, width: '100%', borderRadius: 4, background: '#d9d9d9' }}>
                    <div style={{ height: '100%', width: `${progress}%`, background: statusColor, borderRadius: 4 }} />
                </div>
            </div>
        );
    };

    // Helper functions for Gantt chart
    const getProjectStatusColor = (project: any) => {
        // Completed projects are blue
        if (project.lifecycleStatus === 'completed') return '#1890ff';

        // In-progress: use the same logic as TimelineTable
        if (project.plannedStart && project.plannedEnd && project.actualStart) {
            const plannedStart = new Date(project.plannedStart);
            const plannedEnd = new Date(project.plannedEnd);
            const today = new Date();
            const totalDuration = +plannedEnd - +plannedStart;
            const elapsed = +today - +plannedStart;
            if (today > plannedEnd) {
                // Overdue
                return '#ff4d4f'; // delayed
            } else if (elapsed / totalDuration > 0.9) {
                // Last 10% of duration
                return '#faad14'; // at-risk
            } else {
                // More than 10% duration left
                return '#52c41a'; // on-track
            }
        }

        // Not started or NA
        return '#bfbfbf';
    };

    const getProjectBarStyle = (project: any) => {
        const timelineStart = timelineRangeStart;
        const timelineEnd = timelineRangeEnd;
        const totalDays = Math.max(1, (timelineEnd.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));

        // Actual dates (actual start/end or planned if actual not available)
        const actualStart = project.actualStart ? new Date(project.actualStart) : new Date(project.plannedStart);
        let actualEnd = project.actualEnd ? new Date(project.actualEnd) : new Date();

        // Constrain actual timeline to not exceed today's date
        const today = new Date();
        if (actualEnd > today) {
            actualEnd = today;
        }

        // If actual start is after today, don't show actual timeline at all
        if (actualStart > today) {
            actualEnd = actualStart; // This will result in zero width
        }

        // Baseline dates (planned)
        const baselineStart = new Date(project.plannedStart);
        const baselineEnd = new Date(project.plannedEnd);

        // Calculate positions
        const actualLeftDays = Math.max(0, (actualStart.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));
        const actualDurDays = Math.max(0, (actualEnd.getTime() - actualStart.getTime()) / (1000 * 60 * 60 * 24));

        const baselineLeftDays = Math.max(0, (baselineStart.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));
        const baselineDurDays = Math.max(1, (baselineEnd.getTime() - baselineStart.getTime()) / (1000 * 60 * 60 * 24));

        const result = {
            actualLeft: `${(actualLeftDays / totalDays) * 100}%`,
            actualWidth: `${(actualDurDays / totalDays) * 100}%`,
            baselineLeft: `${(baselineLeftDays / totalDays) * 100}%`,
            baselineWidth: `${(baselineDurDays / totalDays) * 100}%`
        };

        // Debug logging for projects with actual bars
        if (actualDurDays > 0) {
            console.log(`Project ${project.key} - Bar Style:`, {
                actualStart: actualStart.toISOString().split('T')[0],
                actualEnd: actualEnd.toISOString().split('T')[0],
                actualWidth: result.actualWidth,
                actualLeft: result.actualLeft,
                actualDurDays: actualDurDays.toFixed(2)
            });
        }

        return result;
    };

    // Main timeline milestone positions calculation
    const getMainTimelineMilestonePositions = (project: any, barStyle: any) => {
        // Generate mock milestone data based on actual bar position
        const actualBarLeft = parseFloat(barStyle.actualLeft);
        const actualBarWidth = parseFloat(barStyle.actualWidth);

        // If bar is too small or doesn't exist, return empty
        if (actualBarWidth < 5) return [];

        // Mock milestone names
        const milestoneNames = [
            'Site Preparation Complete',
            'Installation Started',
            'Testing & Commissioning'
        ];

        // Generate 3 milestones at 30%, 60%, and 85% of the actual bar
        const milestonePercentages = [
            actualBarLeft + (actualBarWidth * 0.3),
            actualBarLeft + (actualBarWidth * 0.6),
            actualBarLeft + (actualBarWidth * 0.85)
        ];

        const today = new Date();
        const timelineStart = timelineRangeStart;
        const timelineEnd = timelineRangeEnd;
        const totalTimelineDays = Math.max(1, (timelineEnd.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));

        return milestonePercentages.map((percent, index) => {
            // Calculate the date for this milestone
            const leftDays = (percent / 100) * totalTimelineDays;
            const milestoneDate = new Date(timelineStart.getTime() + (leftDays * 24 * 60 * 60 * 1000));

            return {
                left: `${percent}%`,
                milestoneName: milestoneNames[index] || `Milestone ${index + 1}`,
                milestoneDate: dayjs(milestoneDate).format('D MMM YYYY'),
                color: '#722ed1', // Milestone color
                isCrossed: milestoneDate <= today
            };
        });
    };

    // Main timeline FC positions calculation (relative to actual bar)
    const getMainTimelineFCPositions = (project: any, barStyle: any) => {
        // Use the actual FC date from the project data
        if (!project.fcDate) return [];

        const fcDate = new Date(project.fcDate);
        const today = new Date();
        const fcVersion = project.fcVersion || 1;

        const timelineStart = timelineRangeStart;
        const timelineEnd = timelineRangeEnd;
        const totalDays = Math.max(1, (timelineEnd.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));

        // Check if FC date is within the visible timeline
        if (fcDate < timelineStart || fcDate > timelineEnd) return [];

        // Get actual bar start position (parse percentage)
        const actualBarLeft = parseFloat(barStyle.actualLeft);
        const actualBarWidth = parseFloat(barStyle.actualWidth);

        // Calculate FC position on timeline
        const leftDays = Math.max(0, (fcDate.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));
        const fcTimelinePercent = (leftDays / totalDays) * 100;

        // Calculate position relative to timeline (not constrained to actual bar)
        const fcAbsolutePercent = fcTimelinePercent;

        // Determine if FC is crossed (past) or future
        const isCrossed = fcDate <= today;
        const fcColor = isCrossed ? '#ff4d4f' : '#1890ff'; // Red for crossed, blue for future

        // Show FC marker at its actual timeline position
        return [{
            left: `${fcAbsolutePercent}%`,
            fcNumber: fcVersion,
            fcDate: dayjs(fcDate).format('D MMM YYYY'),
            color: fcColor,
            isCrossed: isCrossed
        }];
    };

    const getTodayPosition = () => {
        // Use the same logic as the main todayPosition calculation
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (timelineWeeks.length === 0) return 50;

        // Find which week today falls into by ISO week number
        const todayISOWeek = dayjs(today).isoWeek();
        const todayYear = dayjs(today).year();

        // Find the matching week in our timeline
        const todayWeekIndex = timelineWeeks.findIndex(week =>
            week.weekNumber === todayISOWeek && week.year === todayYear
        );

        if (todayWeekIndex === -1) {
            // If today's week is not found in timeline, calculate position based on dates
            const timelineStart = timelineDates[0];
            const timelineEnd = timelineDates[timelineDates.length - 1];

            if (timelineStart && timelineEnd) {
                const normalizedStart = new Date(timelineStart);
                normalizedStart.setHours(0, 0, 0, 0);

                const normalizedEnd = new Date(timelineEnd);
                normalizedEnd.setHours(0, 0, 0, 0);

                const totalDays = (normalizedEnd.getTime() - normalizedStart.getTime()) / (1000 * 60 * 60 * 24);
                const todayOffset = (today.getTime() - normalizedStart.getTime()) / (1000 * 60 * 60 * 24);
                const position = (todayOffset / totalDays) * 100;

                return Math.max(0, Math.min(100, position));
            }
            return 50;
        }

        // Calculate position within the correct week
        const targetWeek = timelineWeeks[todayWeekIndex];
        const weekStartDate = new Date(targetWeek.startDate);
        weekStartDate.setHours(0, 0, 0, 0);

        // Calculate how far into the week today is (0-6 days)
        const daysIntoWeek = Math.floor((today.getTime() - weekStartDate.getTime()) / (1000 * 60 * 60 * 24));
        const weekProgressPercent = (daysIntoWeek / 7) * 100;

        // Calculate week-based position: each week takes up (100 / totalWeeks)% of the timeline
        const weekWidth = 100 / timelineWeeks.length;
        const basePosition = todayWeekIndex * weekWidth;
        const finalPosition = basePosition + (weekProgressPercent * weekWidth / 100);

        return Math.max(0, Math.min(100, finalPosition));
    };
    const [checkCount, setCheckCount] = useState(5);
    const [approvalModalVisible, setApprovalModalVisible] = useState(false);
    const [exportModalVisible, setExportModalVisible] = useState(false);
    const [visibleColumnKeys, setVisibleColumnKeys] = useLocalStorage<string[]>(
        'installation-visible-columns',
        DEFAULT_VISIBLE_COLUMN_KEYS
    );
    const [expandedColumnGroup, setExpandedColumnGroup] = useState<string | null>(null);

    const milestoneColumnConfigChildren = useMemo<NonNullable<ColumnConfigOption['children']>>(
        () => promotedMilestoneFCColumns.flatMap((column) => [
            { key: `ms:${column.key}:ps`, label: `${column.label} Planned Start` },
            { key: `ms:${column.key}:as`, label: `${column.label} Actual Start` },
            { key: `ms:${column.key}:pe`, label: `${column.label} Planned End` },
            { key: `ms:${column.key}:ae`, label: `${column.label} Actual End` }
        ]),
        [promotedMilestoneFCColumns]
    );

    const fcColumnConfigChildren = useMemo<NonNullable<ColumnConfigOption['children']>>(
        () => [
            { key: 'fcProjectEndDate', label: 'Project End Date Forecast' },
            ...promotedMilestoneFCColumns.map((column) => ({
                key: `milestoneFc:${column.key}`,
                label: column.label
            }))
        ],
        [promotedMilestoneFCColumns]
    );

    const projectDetailCustomFieldsColumnConfigChildren = useMemo<NonNullable<ColumnConfigOption['children']>>(
        () => projectDetailCustomFields.map((field) => ({ key: field.id, label: field.title })),
        [projectDetailCustomFields]
    );

    const stationCustomFieldsColumnConfigChildren = useMemo<NonNullable<ColumnConfigOption['children']>>(
        () => stationCustomFields.map((field) => ({ key: field.id, label: field.title })),
        [stationCustomFields]
    );

    const defaultVisibleColumnKeys = useMemo(
        () => Array.from(new Set([
            ...DEFAULT_VISIBLE_COLUMN_KEYS,
            'projectDetails',
            ...PROJECT_DETAILS_COLUMN_CONFIG_CHILDREN.map((child) => child.key),
            ...fcColumnConfigChildren.map((child) => child.key),
            ...milestoneColumnConfigChildren.map((child) => child.key),
        ])),
        [
            fcColumnConfigChildren,
            milestoneColumnConfigChildren,
            projectDetailCustomFieldsColumnConfigChildren,
            stationCustomFieldsColumnConfigChildren
        ]
    );

    const groupedColumnConfigOptions = useMemo<ColumnConfigOption[]>(
        () => [
            { 
                key: 'projectDetails', 
                label: 'Project details', 
                children: [
                    ...PROJECT_DETAILS_COLUMN_CONFIG_CHILDREN,
                    ...milestoneColumnConfigChildren
                ] 
            },
            ...(stationCustomFields.length > 0 ? [{
                key: 'stationFields',
                label: 'Station fields',
                children: stationCustomFieldsColumnConfigChildren
            }] : []),
            ...(projectDetailCustomFields.length > 0 ? [{
                key: 'projectFields',
                label: 'Project fields',
                children: projectDetailCustomFieldsColumnConfigChildren
            }] : []),
            { key: 'stage', label: 'Stage', children: STAGE_COLUMN_CONFIG_CHILDREN },
            { key: 'fc', label: 'Forecast', children: fcColumnConfigChildren }
        ],
        [
            fcColumnConfigChildren,
            milestoneColumnConfigChildren,
            projectDetailCustomFieldsColumnConfigChildren,
            projectDetailCustomFields,
            stationCustomFields,
            stationCustomFieldsColumnConfigChildren
        ]
    );

    const effectiveVisibleColumnKeys = useMemo(() => {
        const next = new Set(visibleColumnKeys);

        groupedColumnConfigOptions.forEach((option) => {
            const childKeys = option.children?.map((child) => child.key) || [];
            if (next.has(option.key) && !childKeys.some((key) => next.has(key))) {
                childKeys.forEach((key) => next.add(key));
            }
        });

        return Array.from(next);
    }, [groupedColumnConfigOptions, visibleColumnKeys]);

    // Migration: automatically add new columns to existing localStorage state
    useEffect(() => {
        let newKeys = [...visibleColumnKeys];
        let changed = false;
        
        // Remove old projectDelayPercentage
        if (newKeys.includes('projectDelayPercentage')) {
            newKeys = newKeys.filter(k => k !== 'projectDelayPercentage');
            changed = true;
        }

        // Cleanse chargerDetails and its child keys if present in localStorage
        if (newKeys.includes('chargerDetails') || newKeys.some(k => k.startsWith('field-cd-'))) {
            newKeys = newKeys.filter(k => k !== 'chargerDetails' && !k.startsWith('field-cd-'));
            changed = true;
        }
        
        if (!newKeys.includes('projectDelayDays')) {
            const stage9Index = newKeys.indexOf('stage9');
            if (stage9Index !== -1) {
                newKeys.splice(stage9Index + 1, 0, 'projectDelayDays');
            } else {
                newKeys.push('projectDelayDays');
            }
            changed = true;
        }

        // Ensure projectDetails is in visible keys if not present
        if (!newKeys.includes('projectDetails')) {
            const stationNameIndex = newKeys.indexOf('stationName');
            if (stationNameIndex !== -1) {
                newKeys.splice(stationNameIndex + 1, 0, 'projectDetails');
            } else {
                newKeys.push('projectDetails');
            }
            changed = true;
        }

        // Ensure stationFields is in visible keys if not present
        if (!newKeys.includes('stationFields') && stationCustomFields.length > 0) {
            const projectDetailsIndex = newKeys.indexOf('projectDetails');
            if (projectDetailsIndex !== -1) {
                newKeys.splice(projectDetailsIndex + 1, 0, 'stationFields');
            } else {
                newKeys.push('stationFields');
            }
            changed = true;
        }

        // Ensure status is in visible keys if not present
        if (!newKeys.includes('status')) {
            const stationFieldsIndex = newKeys.indexOf('stationFields');
            const projectDetailsIndex = newKeys.indexOf('projectDetails');
            const insertIndex = stationFieldsIndex !== -1 ? stationFieldsIndex + 1 : (projectDetailsIndex !== -1 ? projectDetailsIndex + 1 : -1);
            if (insertIndex !== -1) {
                newKeys.splice(insertIndex, 0, 'status');
            } else {
                newKeys.push('status');
            }
            changed = true;
        }

        // Ensure base project details and custom fields are in visible keys
        const initialRequiredKeys = [
            ...PROJECT_DETAILS_COLUMN_CONFIG_CHILDREN.map(c => c.key),
            ...projectDetailCustomFieldsColumnConfigChildren.map(c => c.key),
            ...stationCustomFieldsColumnConfigChildren.map(c => c.key)
        ];
        initialRequiredKeys.forEach(key => {
            if (!newKeys.includes(key)) {
                newKeys.push(key);
                changed = true;
            }
        });
        
        if (changed) {
            setVisibleColumnKeys(newKeys);
        }
    }, [
        projectDetailCustomFieldsColumnConfigChildren,
        stationCustomFields,
        stationCustomFieldsColumnConfigChildren
    ]);

    useEffect(() => {
        const hasDifferentKeys =
            effectiveVisibleColumnKeys.length !== visibleColumnKeys.length ||
            effectiveVisibleColumnKeys.some((key) => !visibleColumnKeys.includes(key));

        if (hasDifferentKeys) {
            setVisibleColumnKeys(effectiveVisibleColumnKeys);
        }
    }, [effectiveVisibleColumnKeys, setVisibleColumnKeys, visibleColumnKeys]);

    const availableColumnOptions = useMemo<ColumnConfigOption[]>(() => {
        const options = [...BASE_COLUMN_CONFIG_OPTIONS];

        return options
            .map((option) => {
                if (option.key === 'projectDetails') {
                    return {
                        ...option,
                        children: [
                            ...PROJECT_DETAILS_COLUMN_CONFIG_CHILDREN,
                            ...milestoneColumnConfigChildren
                        ]
                    };
                }
                if (option.key === 'projectFields') {
                    return {
                        ...option,
                        children: projectDetailCustomFieldsColumnConfigChildren
                    };
                }
                if (option.key === 'stationFields') {
                    return {
                        ...option,
                        children: stationCustomFieldsColumnConfigChildren
                    };
                }
                if (option.key === 'fc') {
                    return {
                        ...option,
                        children: fcColumnConfigChildren
                    };
                }
                return option;
            })
            .filter((option) => {
                if (option.key === 'projectFields' && projectDetailCustomFields.length === 0) return false;
                if (option.key === 'stationFields' && stationCustomFields.length === 0) return false;
                if (option.key === 'stage') return selectedTab !== 'completed' && selectedTab !== 'draft';
                if (option.key === 'financeStatus') return selectedTab === 'in-progress' || selectedTab === 'completed';
                if (option.key === 'archivedDate') return selectedTab === 'archived';
                if (option.key === 'liveCharger') return selectedTab === 'in-progress' || selectedTab === 'completed';
                if (option.key === 'fc') return selectedTab !== 'draft';
                return true;
            });
    }, [
        fcColumnConfigChildren,
        selectedTab,
        milestoneColumnConfigChildren,
        projectDetailCustomFieldsColumnConfigChildren,
        projectDetailCustomFields,
        stationCustomFields,
        stationCustomFieldsColumnConfigChildren
    ]);

    const handleColumnOptionToggle = useCallback((option: ColumnConfigOption, checked: boolean) => {
        setVisibleColumnKeys((prevKeys) => {
            const nextKeys = new Set(prevKeys);
            const childKeys = option.children?.map((child) => child.key) || [];

            if (checked) {
                nextKeys.add(option.key);
                childKeys.forEach((key) => nextKeys.add(key));
            } else {
                nextKeys.delete(option.key);
                childKeys.forEach((key) => nextKeys.delete(key));
            }

            return Array.from(nextKeys);
        });
    }, [setVisibleColumnKeys]);

    const handleNestedColumnOptionToggle = useCallback((option: ColumnConfigOption, childKey: string, checked: boolean) => {
        const siblingKeys = option.children?.map((child) => child.key) || [];

        setVisibleColumnKeys((prevKeys) => {
            const nextKeys = new Set(prevKeys);

            if (checked) {
                nextKeys.add(option.key);
                nextKeys.add(childKey);
            } else {
                nextKeys.delete(childKey);
                const hasRemainingSelectedChildren = siblingKeys.some((key) => key !== childKey && nextKeys.has(key));
                if (!hasRemainingSelectedChildren) {
                    nextKeys.delete(option.key);
                }
            }

            return Array.from(nextKeys);
        });
    }, [setVisibleColumnKeys]);

    useEffect(() => {
        if (
            expandedColumnGroup &&
            !availableColumnOptions.some((option) => option.key === expandedColumnGroup && option.children)
        ) {
            setExpandedColumnGroup(null);
        }
    }, [availableColumnOptions, expandedColumnGroup]);



    const [createProjectModalVisible, setCreateProjectModalVisible] = useState(false);
    const [prefillProgram, setPrefillProgram] = useState<string | undefined>(undefined);
    const [isCreateProgramModalVisible, setIsCreateProgramModalVisible] = useState(false);
    const [newProgramName, setNewProgramName] = useState<string>('');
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
        const newSet = new Set(expandedProgramsSet);
        if (newSet.has(programName)) {
            newSet.delete(programName);
        } else {
            newSet.add(programName);
        }
        setExpandedProgramsSet(newSet);
    }, [expandedProgramsSet, setExpandedProgramsSet]);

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

        // If no projects, use a reasonable default range
        if (startDates.length === 0 || endDates.length === 0) {
            const today = new Date();
            return [subDays(today, 10), addDays(today, 10)];
        }

        // Use only project dates, no hardcoded additions
        const minDate = new Date(Math.min(...startDates.map(d => d.getTime())));
        const maxDate = new Date(Math.max(...endDates.map(d => d.getTime())));

        return [minDate, maxDate];
    }, [tabFilteredProjects]);

    const tabTimelineRange = useMemo(() => getTabTimelineRange(), [getTabTimelineRange]);

    // Calculate timeline dates for Gantt view
    const timelineDates = useMemo(() => {
        const startDates: Date[] = [];
        const endDates: Date[] = [];

        // Helper function to parse date strings and normalize them
        const parseProjectDate = (dateString: string): Date | null => {
            if (!dateString) return null;
            const date = new Date(dateString + 'T00:00:00'); // Add time to avoid timezone issues
            return !isNaN(date.getTime()) ? date : null;
        };

        tabFilteredProjects.forEach(project => {
            if (project.plannedStart) {
                const d = parseProjectDate(project.plannedStart);
                if (d) startDates.push(d);
            }
            if (project.actualStart) {
                const d = parseProjectDate(project.actualStart);
                if (d) startDates.push(d);
            }
            if (project.plannedEnd) {
                const d = parseProjectDate(project.plannedEnd);
                if (d) endDates.push(d);
            }
            if (project.actualEnd) {
                const d = parseProjectDate(project.actualEnd);
                if (d) endDates.push(d);
            }
        });

        if (startDates.length === 0 || endDates.length === 0) {
            // If no project dates, use a reasonable default range
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const defaultStart = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
            const defaultEnd = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
            return [defaultStart, defaultEnd];
        }

        const minDate = new Date(Math.min(...startDates.map(d => d.getTime())));
        const maxDate = new Date(Math.max(...endDates.map(d => d.getTime())));

        // Always include today in the timeline range for better context
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const finalMinDate = new Date(Math.min(minDate.getTime(), today.getTime()));
        const finalMaxDate = new Date(Math.max(maxDate.getTime(), today.getTime()));

        // Debug: Log the date range being used
        console.log('Timeline Date Range:', {
            originalMinDate: minDate.toISOString().split('T')[0],
            originalMaxDate: maxDate.toISOString().split('T')[0],
            finalMinDate: finalMinDate.toISOString().split('T')[0],
            finalMaxDate: finalMaxDate.toISOString().split('T')[0],
            today: today.toISOString().split('T')[0],
            startDates: startDates.map(d => d.toISOString().split('T')[0]),
            endDates: endDates.map(d => d.toISOString().split('T')[0])
        });

        // Debug: Today's week should be included in timeline
        console.log('Today Timeline Check:', {
            today: today.toISOString().split('T')[0],
            todayWeek: dayjs(today).isoWeek(),
            finalMinDate: finalMinDate.toISOString().split('T')[0],
            finalMaxDate: finalMaxDate.toISOString().split('T')[0]
        });

        // Generate dates for the timeline using the final range that includes today
        const dates = [];
        const totalDays = Math.ceil((finalMaxDate.getTime() - finalMinDate.getTime()) / (1000 * 60 * 60 * 24));

        for (let i = 0; i <= totalDays; i++) {
            const date = new Date(finalMinDate);
            date.setDate(finalMinDate.getDate() + i);
            dates.push(date);
        }

        return dates;
    }, [tabFilteredProjects]);

    // Generate dynamic timeline weeks based on project dates with calendar week numbers
    const timelineWeeks = useMemo(() => {
        // Helper to parse a date string safely
        const parseDate = (value?: string | null): Date | null => {
            if (!value) return null;
            const d = new Date(value);
            return isNaN(d.getTime()) ? null : d;
        };

        if (!tabFilteredProjects || tabFilteredProjects.length === 0) return [];

        // Collect candidate dates
        const startCandidates: number[] = [];
        const plannedEnds: number[] = [];
        const actualEnds: number[] = [];
        tabFilteredProjects.forEach(p => {
            const ps = parseDate(p.plannedStart);
            const as = parseDate(p.actualStart);
            const pe = parseDate(p.plannedEnd);
            const ae = parseDate(p.actualEnd);
            if (ps) startCandidates.push(ps.getTime());
            if (as) startCandidates.push(as.getTime());
            if (pe) plannedEnds.push(pe.getTime());
            if (ae) actualEnds.push(ae.getTime());
        });

        // Include today in start calculation as well
        const today = new Date(); today.setHours(0, 0, 0, 0);
        startCandidates.push(today.getTime());

        if (startCandidates.length === 0) return [];

        // Start: earliest of planned start, actual start, today (aligned to ISO week start)
        const earliestStart = new Date(Math.min(...startCandidates));
        const startOfFirstISOWeek = dayjs(earliestStart).startOf('isoWeek');

        // End: latest of (52 weeks from start), latest planned end, latest actual end, today
        const end52 = startOfFirstISOWeek.add(52, 'week').endOf('isoWeek').toDate();
        const latestPlanned = plannedEnds.length ? new Date(Math.max(...plannedEnds)) : null;
        const latestActual = actualEnds.length ? new Date(Math.max(...actualEnds)) : null;

        let latestEnd = end52;
        if (latestPlanned && latestPlanned > latestEnd) latestEnd = latestPlanned;
        if (latestActual && latestActual > latestEnd) latestEnd = latestActual;
        if (today > latestEnd) latestEnd = today;

        // Generate weeks up to and including the ISO week covering latestEnd
        const weeks: Array<{ week: string; weekNumber: number; year: number; startDate: Date; endDate: Date }> = [];
        let current = startOfFirstISOWeek.clone();
        const lastWeekEnd = dayjs(latestEnd).endOf('isoWeek');
        while (current.isBefore(lastWeekEnd) || current.isSame(lastWeekEnd)) {
            const weekNumber = current.isoWeek();
            const year = current.year();
            weeks.push({
                week: `W ${weekNumber}`,
                weekNumber,
                year,
                startDate: current.startOf('isoWeek').toDate(),
                endDate: current.endOf('isoWeek').toDate()
            });
            current = current.add(1, 'week');
        }

        return weeks;
    }, [tabFilteredProjects]);

    // Use week-based timeline range consistently for all position calculations
    const timelineRangeStart: Date = useMemo(() => (
        timelineWeeks.length > 0 ? timelineWeeks[0].startDate : new Date()
    ), [timelineWeeks]);

    const timelineRangeEnd: Date = useMemo(() => (
        timelineWeeks.length > 0 ? timelineWeeks[timelineWeeks.length - 1].endDate : new Date()
    ), [timelineWeeks]);

    // Responsive week width based on available container width
    const timelineContainerRef = useRef<HTMLDivElement | null>(null);
    const [timelineContainerWidth, setTimelineContainerWidth] = useState<number>(0);

    useEffect(() => {
        const el = timelineContainerRef.current;
        if (!el) {
            // Fallback to window width if ref not yet available
            setTimelineContainerWidth(Math.max(0, window.innerWidth - 300));
            return;
        }

        const updateWidth = () => {
            setTimelineContainerWidth(el.clientWidth);
        };

        updateWidth();

        // Observe size changes
        const ResizeObs = (window as any).ResizeObserver;
        const resizeObserver = ResizeObs ? new ResizeObs((entries: any) => {
            for (const entry of entries) {
                if (entry.contentRect) {
                    setTimelineContainerWidth(Math.floor(entry.contentRect.width));
                }
            }
        }) : null;
        if (resizeObserver && resizeObserver.observe) resizeObserver.observe(el);

        // Window resize fallback
        window.addEventListener('resize', updateWidth);

        return () => {
            window.removeEventListener('resize', updateWidth);
            if (resizeObserver && resizeObserver.disconnect) resizeObserver.disconnect();
        };
    }, [timelineWeeks.length]);

    const { weekWidthPx, timelineWidthCss, weekWidthCssVar } = useMemo(() => {
        // Fixed week width 60px, always 52 weeks
        const clampedWeek = 60;
        const totalWeeks = Math.max(1, timelineWeeks.length);
        const totalWidth = clampedWeek * totalWeeks;
        // If container is larger than totalWidth, stretch to 100% to avoid a small strip
        const widthCss = timelineContainerWidth > totalWidth ? '100%' : `${totalWidth}px`;
        return {
            weekWidthPx: clampedWeek,
            timelineWidthCss: widthCss,
            weekWidthCssVar: `${clampedWeek}px`
        };
    }, [timelineWeeks.length, timelineContainerWidth]);

    // Generate month/year headers for timeline
    const monthYearHeaders = useMemo(() => {
        if (timelineWeeks.length === 0) return [];

        const headers: Array<{
            monthYear: string;
            startIndex: number;
            endIndex: number;
            width: number;
            startDate: Date;
            endDate: Date;
        }> = [];

        let currentMonthYear = '';
        let startIndex = 0;

        timelineWeeks.forEach((week, index) => {
            // Determine the primary month for this week
            // If week spans multiple months, use the month that contains the middle of the week
            const weekMiddle = new Date(week.startDate.getTime() + (week.endDate.getTime() - week.startDate.getTime()) / 2);
            const monthYear = `${dayjs(weekMiddle).format('MMM YYYY')}`;

            if (monthYear !== currentMonthYear) {
                // Save previous month/year group
                if (currentMonthYear !== '') {
                    const endIndex = index - 1;
                    const width = (endIndex - startIndex + 1) * parseFloat(weekWidthCssVar || '60');
                    headers.push({
                        monthYear: currentMonthYear,
                        startIndex,
                        endIndex,
                        width,
                        startDate: timelineWeeks[startIndex].startDate,
                        endDate: timelineWeeks[endIndex].endDate
                    });
                }

                // Start new month/year group
                currentMonthYear = monthYear;
                startIndex = index;
            }
        });

        // Add the last group
        if (currentMonthYear !== '') {
            const endIndex = timelineWeeks.length - 1;
            const width = (endIndex - startIndex + 1) * parseFloat(weekWidthCssVar || '60');
            headers.push({
                monthYear: currentMonthYear,
                startIndex,
                endIndex,
                width,
                startDate: timelineWeeks[startIndex].startDate,
                endDate: timelineWeeks[endIndex].endDate
            });
        }

        return headers;
    }, [timelineWeeks, weekWidthCssVar]);

    // Calculate today's position in the timeline aligned with ISO weeks
    const todayPosition = useMemo(() => {
        // Normalize today's date to remove time component
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (timelineWeeks.length === 0) return 50;

        // Find which week today falls into by ISO week number
        const todayISOWeek = dayjs(today).isoWeek();
        const todayYear = dayjs(today).year();

        // Find the matching week in our timeline
        const todayWeekIndex = timelineWeeks.findIndex(week =>
            week.weekNumber === todayISOWeek && week.year === todayYear
        );

        if (todayWeekIndex === -1) {
            // If today's week is not found in timeline, calculate position based on dates
            const timelineStart = timelineDates[0];
            const timelineEnd = timelineDates[timelineDates.length - 1];

            if (timelineStart && timelineEnd) {
                const normalizedStart = new Date(timelineStart);
                normalizedStart.setHours(0, 0, 0, 0);

                const normalizedEnd = new Date(timelineEnd);
                normalizedEnd.setHours(0, 0, 0, 0);

                const totalDays = (normalizedEnd.getTime() - normalizedStart.getTime()) / (1000 * 60 * 60 * 24);
                const todayOffset = (today.getTime() - normalizedStart.getTime()) / (1000 * 60 * 60 * 24);
                const position = (todayOffset / totalDays) * 100;

                console.log('Today Position (Date-based fallback):', {
                    today: today.toISOString().split('T')[0],
                    todayISOWeek,
                    todayYear,
                    timelineStart: normalizedStart.toISOString().split('T')[0],
                    timelineEnd: normalizedEnd.toISOString().split('T')[0],
                    position: position.toFixed(2) + '%'
                });

                return Math.max(0, Math.min(100, position));
            }
            return 50;
        }

        // Calculate position within the correct week
        const targetWeek = timelineWeeks[todayWeekIndex];
        const weekStartDate = new Date(targetWeek.startDate);
        weekStartDate.setHours(0, 0, 0, 0);

        // Calculate how far into the week today is (0-6 days)
        const daysIntoWeek = Math.floor((today.getTime() - weekStartDate.getTime()) / (1000 * 60 * 60 * 24));
        const weekProgressPercent = (daysIntoWeek / 7) * 100;

        // Calculate week-based position: each week takes up (100 / totalWeeks)% of the timeline
        const weekWidth = 100 / timelineWeeks.length;
        const basePosition = todayWeekIndex * weekWidth;
        const finalPosition = basePosition + (weekProgressPercent * weekWidth / 100);

        console.log('Today Position (Week-based):', {
            today: today.toISOString().split('T')[0],
            todayISOWeek,
            todayYear,
            foundWeekIndex: todayWeekIndex,
            weekStart: weekStartDate.toISOString().split('T')[0],
            daysIntoWeek,
            weekProgressPercent: weekProgressPercent.toFixed(1) + '%',
            weekWidth: weekWidth.toFixed(2) + '%',
            basePosition: basePosition.toFixed(2) + '%',
            finalPosition: finalPosition.toFixed(2) + '%'
        });

        return Math.max(0, Math.min(100, finalPosition));
    }, [timelineDates, timelineWeeks]);

    // Gantt Timeline Component for Drawer (reverted custom timeline)
    const GanttTimelineDrawer: React.FC = () => {
        // Use previously computed timelineDates, timelineWeeks, todayPosition
        const getActualProjectBarStyle = (project: any) => {
            let start = project.actualStart ? new Date(project.actualStart) : project.plannedStart ? new Date(project.plannedStart) : timelineRangeStart;
            let end = project.actualEnd ? new Date(project.actualEnd) : new Date();
            if (isNaN(start.getTime())) start = timelineRangeStart;
            if (isNaN(end.getTime())) end = new Date();

            // Constrain actual timeline to not exceed today's date
            const today = new Date();
            if (end > today) {
                end = today;
            }

            // If actual start is after today, don't show actual timeline at all
            if (start > today) {
                end = start; // This will result in zero width
            }

            const total = Math.max(1, (timelineRangeEnd.getTime() - timelineRangeStart.getTime()) / 86400000);
            const leftDays = Math.max(0, (start.getTime() - timelineRangeStart.getTime()) / 86400000);
            const durDays = Math.max(0, (end.getTime() - start.getTime()) / 86400000);
            return { left: `${(leftDays / total) * 100}%`, width: `${(durDays / total) * 100}%` };
        };

        const getBaselineProjectBarStyle = (project: any) => {
            let start = project.plannedStart ? new Date(project.plannedStart) : timelineDates[0];
            let end = project.plannedEnd ? new Date(project.plannedEnd) : timelineDates[timelineDates.length - 1];
            if (isNaN(start.getTime())) start = timelineDates[0];
            if (isNaN(end.getTime())) end = timelineDates[timelineDates.length - 1];
            const total = (timelineDates[timelineDates.length - 1].getTime() - timelineDates[0].getTime()) / 86400000;
            const leftDays = Math.max(0, (start.getTime() - timelineDates[0].getTime()) / 86400000);
            const durDays = Math.max(1, (end.getTime() - start.getTime()) / 86400000);
            return { left: `${(leftDays / total) * 100}%`, width: `${(durDays / total) * 100}%` };
        };

        const getStatusColor = (project: any) => {
            // Completed projects are blue
            if (project.lifecycleStatus === 'completed') return '#1890ff';

            // Check if progress extends over FC dot
            if (project.fcDate) {
                const fcDate = new Date(project.fcDate);
                const today = new Date();
                if (today > fcDate) {
                    return '#ff4d4f'; // Red if progress extends over FC dot
                }
            }

            // In-progress/draft: red if today > plannedEnd, else green
            const plannedEnd = project.plannedEnd ? new Date(project.plannedEnd) : null;
            const today = new Date();
            if (plannedEnd && today > plannedEnd) return '#ff4d4f';
            return '#52c41a';
        };

        const getFCPositions = (project: any, actualStart: number, actualWidth: number) => {
            // Use the actual FC date from the project data
            if (!project.fcDate) return [];

            const fcDate = new Date(project.fcDate);
            const today = new Date();
            const fcVersion = project.fcVersion || 1;

            // Check if FC date is within the visible timeline
            if (fcDate < timelineRangeStart || fcDate > timelineRangeEnd) return [];

            // Calculate FC position on timeline
            const total = Math.max(1, (timelineRangeEnd.getTime() - timelineRangeStart.getTime()) / 86400000);
            const leftDays = Math.max(0, (fcDate.getTime() - timelineRangeStart.getTime()) / 86400000);
            const fcTimelinePercent = (leftDays / total) * 100;

            // Determine if FC is crossed (past) or future
            const isCrossed = fcDate <= today;
            const fcColor = isCrossed ? '#ff4d4f' : '#1890ff'; // Red for crossed, blue for future

            // Show FC marker at its actual timeline position
            return [{
                left: `${fcTimelinePercent}%`,
                fcNumber: fcVersion,
                fcDate: dayjs(fcDate).format('D MMM YYYY'),
                color: fcColor,
                isCrossed: isCrossed
            }];
        };

        const getMilestonePositions = (project: any, actualStart: number, actualWidth: number) => {
            // Generate mock milestone data for all projects - use actual bar position
            // Calculate milestones based on the actual bar position and width
            const totalTimelineDays = Math.max(1, (timelineRangeEnd.getTime() - timelineRangeStart.getTime()) / 86400000);

            // Use actual bar start and width to position milestones
            const barStartPercent = actualStart;
            const barEndPercent = actualStart + actualWidth;

            // Mock milestone names
            const milestoneNames = [
                'Site Preparation Complete',
                'Installation Started',
                'Testing & Commissioning'
            ];

            // Generate 3 milestones at 30%, 60%, and 85% of the actual bar
            const milestonePercentages = [
                barStartPercent + (actualWidth * 0.3),
                barStartPercent + (actualWidth * 0.6),
                barStartPercent + (actualWidth * 0.85)
            ];

            const today = new Date();

            return milestonePercentages.map((percent, index) => {
                // Calculate the date for this milestone
                const leftDays = (percent / 100) * totalTimelineDays;
                const milestoneDate = new Date(timelineRangeStart.getTime() + (leftDays * 24 * 60 * 60 * 1000));

                return {
                    left: `${percent}%`,
                    milestoneName: milestoneNames[index] || `Milestone ${index + 1}`,
                    milestoneDate: dayjs(milestoneDate).format('D MMM YYYY'),
                    color: '#722ed1', // Milestone color
                    isCrossed: milestoneDate <= today
                };
            });
        };

        return (
            <div style={{ padding: '0px' }}>


                {/* Gantt Chart Container */}
                <div ref={timelineContainerRef} style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                    {/* Timeline Panel */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: timelineWidthCss }}>
                        {/* Timeline Header */}
                        <div style={{
                            display: 'flex',
                            borderBottom: '1px solid #f0f0f0',
                            backgroundColor: 'white',
                            height: '80px'
                        }}>
                            {/* Project Info Column */}
                            <div style={{
                                width: '300px',
                                borderRight: '1px solid #f0f0f0',
                                backgroundColor: 'white',
                                display: 'flex',
                                flexDirection: 'column'
                            }}>
                                {/* Main Header */}
                                <div style={{
                                    height: '40px',
                                    padding: '12px 16px',
                                    borderBottom: '1px solid #f0f0f0',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Typography.Text style={{ fontSize: '13px', fontWeight: '600', color: '#262626' }}>
                                        Projects
                                    </Typography.Text>
                                </div>
                                {/* Sub Headers */}
                                <div style={{
                                    height: '40px',
                                    padding: '8px 16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}>
                                    <Typography.Text style={{ fontSize: '12px', fontWeight: '600', color: '#666', width: '60px' }}>
                                        ID
                                    </Typography.Text>
                                    <Typography.Text style={{ fontSize: '12px', fontWeight: '600', color: '#666', flex: 1 }}>
                                        Station Name
                                    </Typography.Text>
                                </div>
                            </div>
                            {/* Timeline weeks */}
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                {/* Timeline main header */}
                                <div style={{
                                    height: '40px',
                                    borderBottom: '1px solid #f0f0f0',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Typography.Text style={{ fontSize: '13px', fontWeight: '600', color: '#262626' }}>
                                        Timeline
                                    </Typography.Text>
                                </div>
                                {/* Timeline weeks row */}
                                <div style={{ height: '40px', display: 'flex', width: timelineWidthCss, overflow: 'hidden', ['--weekWidth' as any]: weekWidthCssVar } as React.CSSProperties}>
                                    {timelineWeeks.map((weekData, index) => (
                                        <div key={index} className={`timeline-week-header ${index === timelineWeeks.length - 1 ? 'last-child' : ''}`} style={{
                                            textAlign: 'center',
                                            position: 'relative'
                                        }}>
                                            <div style={{ position: 'relative', zIndex: 1 }}>
                                                <Typography.Text style={{ fontSize: '10px', fontWeight: 'bold', color: '#262626', display: 'block', marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {weekData.week}
                                                </Typography.Text>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Gantt Chart Content */}
                        <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
                            {/* Project Info and Timeline grid */}
                            <div style={{ position: 'relative', height: `${tabFilteredProjects.length * 32}px`, minHeight: '100%', margin: 0, padding: 0, display: 'flex' }}>
                                {/* Project Info Column */}
                                <div style={{
                                    width: '300px',
                                    borderRight: '1px solid #f0f0f0',
                                    backgroundColor: 'white',
                                    position: 'relative'
                                }}>
                                    {/* Project rows */}
                                    {tabFilteredProjects.map((project, index) => (
                                        <div key={project.key} style={{
                                            position: 'absolute',
                                            top: index * 32,
                                            left: 0,
                                            right: 0,
                                            height: 32,
                                            display: 'flex',
                                            alignItems: 'center',
                                            padding: '0 16px',
                                            gap: '8px',
                                            borderBottom: '1px solid #f0f0f0'
                                        }}>
                                            <Typography.Text style={{ fontSize: '13px', color: '#666666', width: '60px' }}>
                                                {project.key}
                                            </Typography.Text>
                                            <Typography.Text style={{ fontSize: '13px', color: '#000000', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {project.stationName}
                                            </Typography.Text>
                                        </div>
                                    ))}
                                </div>
                                {/* Timeline Grid */}
                                <div style={{ flex: 1, position: 'relative' }}>
                                    {/* Grid lines */}
                                    <div style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                        display: 'flex',
                                        width: timelineWidthCss,
                                        ['--weekWidth' as any]: weekWidthCssVar
                                    } as React.CSSProperties}>
                                        {timelineWeeks.map((weekData, index) => (
                                            <div key={index} className={`timeline-week-content ${index === timelineWeeks.length - 1 ? 'last-child' : ''}`} />
                                        ))}
                                    </div>

                                    {/* Project bars */}
                                    {tabFilteredProjects.map((project, index) => {
                                        const actualBarStyle = getActualProjectBarStyle(project);
                                        const baselineBarStyle = getBaselineProjectBarStyle(project);

                                        // Generate deterministic mock data based on project key
                                        const projectKeyHash = project.key ? project.key.split('').reduce((a: number, b: string) => a + b.charCodeAt(0), 0) : 0;
                                        const mockStart = (projectKeyHash % 20); // Start from first week (0-20% of timeline)
                                        const baseWidth = 15 + (projectKeyHash % 25); // Base width between 15-40%

                                        // Make some projects have actual timeline longer than baseline (for FC demonstration)
                                        // Projects with even hash will have extended actual timeline
                                        const isExtendedProject = (projectKeyHash % 2) === 0;
                                        let actualWidth = isExtendedProject ? baseWidth + 10 : baseWidth; // Extended projects are 10% wider
                                        const baselineWidth = baseWidth;

                                        // Constrain actual timeline to not exceed today's position
                                        const actualEnd = mockStart + actualWidth;
                                        if (actualEnd > todayPosition) {
                                            actualWidth = Math.max(0, todayPosition - mockStart); // Allow zero width
                                        }

                                        // If actual start is after today's position, don't show actual timeline at all
                                        if (mockStart > todayPosition) {
                                            actualWidth = 0; // No actual timeline to show
                                        }

                                        // Use mock data for consistent timeline display
                                        const actualStart = mockStart;
                                        const baselineStart = mockStart;

                                        const fcMarkerStyle = getFCPositions(project, actualStart, actualWidth);
                                        const milestonePositions = getMilestonePositions(project, actualStart, actualWidth);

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
                                                {actualWidth > 1 && (
                                                    <Tooltip
                                                        title={getTimelineTooltipContent(project, 'actual')}
                                                        placement="top"
                                                    >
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
                                                        </div>
                                                    </Tooltip>
                                                )}

                                                {/* FC Markers - Diamond symbols inline with actual timeline bar */}
                                                {fcMarkerStyle.map((pos, idx) => (
                                                    <Tooltip
                                                        key={`fc-${idx}`}
                                                        title={`FC ${pos.fcNumber} - ${pos.fcDate} ${pos.isCrossed ? '(Crossed)' : '(Future)'}`}
                                                        placement="top"
                                                    >
                                                        <div
                                                            style={{
                                                                position: 'absolute',
                                                                left: `calc(${pos.left} - 6px)`, // Center the diamond
                                                                width: '12px',
                                                                height: '12px',
                                                                backgroundColor: pos.color,
                                                                top: 2,
                                                                zIndex: 6, // keep below sticky left projects column (zIndex: 10)
                                                                cursor: 'pointer',
                                                                transform: 'rotate(45deg)', // Create diamond shape
                                                                border: '1px solid white'
                                                            }}
                                                        />
                                                    </Tooltip>
                                                ))}

                                                {/* Milestone Markers - Green flag icons inline with actual timeline bar */}
                                                {milestonePositions.map((pos, idx) => (
                                                    <Tooltip
                                                        key={`milestone-${idx}`}
                                                        title={`Milestone: ${pos.milestoneName} - ${pos.milestoneDate} ${pos.isCrossed ? '(Crossed)' : '(Future)'}`}
                                                        placement="top"
                                                    >
                                                        <div
                                                            style={{
                                                                position: 'absolute',
                                                                left: `calc(${pos.left} - 8px)`, // Center the flag icon
                                                                top: 0,
                                                                zIndex: 6, // keep below sticky left projects column (zIndex: 10)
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

                                                {/* Bottom bar - Baseline/planned bar */}
                                                <Tooltip
                                                    title={getTimelineTooltipContent(project, 'baseline')}
                                                    placement="bottom"
                                                >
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
                                                </Tooltip>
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
                                        zIndex: 5, // keep below sticky left projects column (zIndex: 10)
                                        pointerEvents: 'none',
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
                                width: '1px',
                                height: '12px',
                                backgroundColor: '#000000'
                            }} />
                            <span style={{ fontSize: '12px', color: '#666' }}>FC Marker</span>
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

            </div >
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
            <ExportReportModal
                visible={exportModalVisible}
                onClose={() => setExportModalVisible(false)}
            />
            <div className="installation-page">
                <div className="page-header">
                    <Breadcrumb 
                        style={{ color: '#666666' }} 
                        items={[
                            {
                                title: (
                                    <Button
                                        type="text"
                                        icon={<FontAwesomeIcon icon={faHome} style={{ color: '#666666' }} />}
                                        onClick={() => navigate('/')}
                                        style={{ padding: 0, height: 'auto', color: '#666666' }}
                                    />
                                )
                            },
                            { title: 'Projects' }
                        ]} 
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 16 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <h1>Projects</h1>
                        </div>

                        {/* Search Bar - Center aligned */}
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, margin: '0 24px', minWidth: 250 }}>
                            <CommonSearchInput
                                placeholder={t('Search for projects, chargers, assignees etc.')}
                                value={searchValue}
                                onChange={handleSearch}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexShrink: 0 }}>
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
                            <Space size="small">
                                <Typography.Text type="secondary" style={{ fontSize: 13 }}>
                                    Timeline
                                </Typography.Text>
                                <Switch
                                    checked={showTimeline}
                                    onChange={setShowTimeline}
                                    size="small"
                                />
                            </Space>

                            <Tooltip title={t('export')}>
                                <Button
                                    size="large"
                                    icon={<FontAwesomeIcon icon={faFileExport} style={{ color: '#E23151' }} />}
                                    style={{
                                        background: 'transparent',
                                        border: '1.5px solid #E23151',
                                        color: '#E23151',
                                        height: 40,
                                        borderRadius: 6,
                                        fontWeight: 600,
                                        fontSize: 14,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: '0 12px'
                                    }}
                                    onClick={() => setExportModalVisible(true)}
                                />
                            </Tooltip>

                            <Badge count={checkCount} size="small" offset={[-4, 4]}>
                                <Button
                                    size="large"
                                    icon={<FontAwesomeIcon icon={faCheck} style={{ color: '#E23151' }} />}
                                    style={{
                                        background: 'transparent',
                                        border: '1.5px solid #E23151',
                                        color: '#E23151',
                                        height: 40,
                                        borderRadius: 6,
                                        fontWeight: 600,
                                        fontSize: 14,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: '0 12px'
                                    }}
                                    onClick={() => {
                                        setApprovalModalVisible(true);
                                    }}
                                />
                            </Badge>
                            <Dropdown
                                trigger={['click']}
                                placement="bottomRight"
                                dropdownRender={() => (
                                    <div
                                        style={{
                                            background: '#fff',
                                            border: '1px solid #f0f0f0',
                                            borderRadius: 8,
                                            boxShadow: '0 6px 24px rgba(0, 0, 0, 0.12)',
                                            padding: '12px',
                                            minWidth: 220
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>
                                            Configure columns
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '350px', overflowY: 'auto', paddingRight: '8px' }}>
                                            {availableColumnOptions.map((option) => {
                                                if (!option.children) {
                                                    return (
                                                        <div
                                                            key={option.key}
                                                            style={{ display: 'flex', alignItems: 'center', minHeight: 32 }}
                                                        >
                                                            <Checkbox
                                                                checked={effectiveVisibleColumnKeys.includes(option.key)}
                                                                onChange={(e) => handleColumnOptionToggle(option, e.target.checked)}
                                                            >
                                                                {option.label}
                                                            </Checkbox>
                                                        </div>
                                                    );
                                                }

                                                const childKeys = option.children.map((child) => child.key);
                                                const selectedChildCount = childKeys.filter((key) => effectiveVisibleColumnKeys.includes(key)).length;
                                                const isChecked = selectedChildCount === childKeys.length && childKeys.length > 0;
                                                const isIndeterminate = selectedChildCount > 0 && selectedChildCount < childKeys.length;
                                                const isExpanded = expandedColumnGroup === option.key;
                                                const hasChildren = childKeys.length > 0;

                                                return (
                                                    <div
                                                        key={option.key}
                                                        style={{ display: 'flex', flexDirection: 'column', gap: 6 }}
                                                    >
                                                        <div
                                                            style={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'space-between',
                                                                minHeight: 32
                                                            }}
                                                        >
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                                <Checkbox
                                                                    checked={isChecked}
                                                                    indeterminate={isIndeterminate}
                                                                    disabled={!hasChildren}
                                                                    onChange={(e) => handleColumnOptionToggle(option, e.target.checked)}
                                                                />
                                                                <span style={{ fontSize: 13, fontWeight: 500, color: hasChildren ? '#262626' : '#8c8c8c' }}>
                                                                    {option.label}
                                                                </span>
                                                                {!hasChildren && <span style={{ fontSize: 11, color: '#bfbfbf', fontStyle: 'italic' }}>(No fields defined)</span>}
                                                            </div>
                                                            {hasChildren && (
                                                                <Button
                                                                    type="text"
                                                                    size="small"
                                                                    icon={<FontAwesomeIcon icon={faCaretRight} style={{ transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', fontSize: 11 }} />}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setExpandedColumnGroup((prev) => prev === option.key ? null : option.key);
                                                                    }}
                                                                    style={{
                                                                        color: '#262626',
                                                                        width: 20,
                                                                        height: 20,
                                                                        padding: 0,
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center'
                                                                    }}
                                                                />
                                                            )}
                                                        </div>
                                                        {hasChildren && isExpanded && (
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingLeft: 28 }}>
                                                                {option.children.map((child) => (
                                                                    <Checkbox
                                                                        key={child.key}
                                                                        checked={effectiveVisibleColumnKeys.includes(child.key)}
                                                                        onChange={(e) => handleNestedColumnOptionToggle(option, child.key, e.target.checked)}
                                                                    >
                                                                        {child.label}
                                                                    </Checkbox>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
                                            <Button
                                                type="link"
                                                size="small"
                                                onClick={() => setVisibleColumnKeys(defaultVisibleColumnKeys)}
                                                style={{ padding: 0 }}
                                            >
                                                Reset
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            >
                                <Button
                                    size="large"
                                    icon={<FontAwesomeIcon icon={faColumns} />}
                                    style={{
                                        borderColor: '#E23151',
                                        color: '#E23151',
                                        height: 40,
                                        borderRadius: 4,
                                        fontWeight: 600,
                                        borderWidth: '1.5px',
                                        fontSize: 14
                                    }}
                                />
                            </Dropdown>
                            <Button
                                size="large"
                                icon={<FontAwesomeIcon icon={faFolderPlus} />}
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
                                    setIsCreateProgramModalVisible(true);
                                }}
                            />
                            <Button
                                type="primary"
                                size="large"
                                icon={<FontAwesomeIcon icon={faPlus} />}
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
                                                    <FontAwesomeIcon icon={faCaretRight} style={{ color: '#8c8c8c', fontSize: '10px' }} />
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
                                                                `${dayjs(program.projects[0].plannedStart).format('D MMM YYYY')} - ${dayjs(program.projects[0].plannedEnd || program.projects[0].plannedStart).format('D MMM YYYY')}` 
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
                                    isDraftsOnly={selectedTab === 'draft'}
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
                                </div>

                                {/* Split Layout: Table and Gantt Chart */}
                                {!showTimeline ? (
                                    <div className="table-panel">
                                        {(() => {
                                            // Define all columns with conditional widths for draft tab
                                            const allVisibleSelected = tabFilteredProjects.length > 0 &&
                                                tabFilteredProjects.every(project => selectedProjectKeys.includes(project.key));

                                            const someVisibleSelected = tabFilteredProjects.some(project =>
                                                selectedProjectKeys.includes(project.key)
                                            ) && !allVisibleSelected;

                                            const handleToggleSelectAllVisible = (checked: boolean) => {
                                                if (checked) {
                                                    const visibleKeys = tabFilteredProjects.map(project => project.key);
                                                    setSelectedProjectKeys(prev => Array.from(new Set([...prev, ...visibleKeys])));
                                                    return;
                                                }
                                                setSelectedProjectKeys(prev =>
                                                    prev.filter(key => !tabFilteredProjects.some(project => project.key === key))
                                                );
                                            };

                                            const selectionColumn = groupByProgram ? [{
                                                title: (
                                                    <Checkbox
                                                        checked={allVisibleSelected}
                                                        indeterminate={someVisibleSelected}
                                                        onChange={(e) => handleToggleSelectAllVisible(e.target.checked)}
                                                        onClick={(e) => e.stopPropagation()}
                                                    />
                                                ),
                                                key: 'select',
                                                width: 40,
                                                fixed: 'left' as const,
                                                render: (_: any, record: ProjectData) => {
                                                    const isChecked = selectedProjectKeys.includes(record.key);
                                                    return (
                                                        <div className={`project-select-checkbox ${isChecked ? 'project-select-checkbox--active' : ''}`}>
                                                            <Checkbox
                                                                checked={isChecked}
                                                                onChange={(e) => handleProjectSelect({ projectKey: record.key, isSelected: e.target.checked })}
                                                                onClick={(e) => e.stopPropagation()}
                                                            />
                                                        </div>
                                                    );
                                                }
                                            }] : [];

                                            // Helper for rendering truncating column titles
                                            const renderColumnTitle = (title: string, fullTitle?: string) => (
                                                <Tooltip title={fullTitle || title}>
                                                    <div style={{
                                                        fontSize: '13px',
                                                        fontWeight: 'normal',
                                                        whiteSpace: 'nowrap',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        maxWidth: 'calc(100% - 15px)', // Adjust for filter icon
                                                        display: 'block'
                                                    }}>
                                                        {title}
                                                    </div>
                                                </Tooltip>
                                            );

                                            const renderFilterIcon = (filtered: boolean) => (
                                                <FilterFilled style={{ color: filtered ? colors.primary.main : undefined }} />
                                            );


                                            // Helper to render DSO Application Status
                                            const renderDsoStatus = (record: any) => {
                                                // Mock logic to generate deterministic status based on project ID
                                                // In a real app, these values would come from the backend api
                                                const projectId = parseInt(record.key || '0', 10);
                                                const scenario = projectId % 4;

                                                // Scenario 0: Completed
                                                if (scenario === 0) {
                                                    return (
                                                        <span style={{ display: 'inline-flex', flexDirection: 'row', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
                                                            <div style={{
                                                                backgroundColor: '#52c41a',
                                                                width: '12px',
                                                                height: '12px',
                                                                borderRadius: '50%',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                flexShrink: 0
                                                            }}>
                                                                <FontAwesomeIcon
                                                                    icon={faCheck}
                                                                    style={{ color: 'white', fontSize: '7px' }}
                                                                />
                                                            </div>
                                                            <span style={{
                                                                color: '#52c41a',
                                                                fontWeight: 500,
                                                                fontSize: '13px'
                                                            }}>
                                                                Completed
                                                            </span>
                                                        </span>
                                                    );
                                                }

                                                let elapsedDays, totalDays;

                                                // Scenario 1: Red (Crossed deadline)
                                                if (scenario === 1) {
                                                    totalDays = 30;
                                                    elapsedDays = 35;
                                                }
                                                // Scenario 2: Amber (Less than 7 days remaining)
                                                else if (scenario === 2) {
                                                    totalDays = 30;
                                                    elapsedDays = 25; // 5 days remaining
                                                }
                                                // Scenario 3: Green (More than 7 days remaining)
                                                else {
                                                    totalDays = 45;
                                                    elapsedDays = 20; // 25 days remaining
                                                }

                                                const remainingDays = totalDays - elapsedDays;
                                                let color = '#52c41a'; // Green

                                                if (remainingDays < 0) {
                                                    color = '#f5222d'; // Red
                                                } else if (remainingDays < 7) {
                                                    color = '#fa8c16'; // Amber
                                                }

                                                return (
                                                    <span style={{
                                                        color: color,
                                                        fontWeight: 500,
                                                        fontSize: '13px'
                                                    }}>
                                                        {elapsedDays}/{totalDays} days
                                                    </span>
                                                );
                                            };

                                            const renderReadonlyFCCell = (fcDate?: string, fcVersion?: number) => {
                                                if (!fcDate) {
                                                    return <Text type="secondary" style={{ fontSize: '12px' }}>-</Text>;
                                                }

                                                return (
                                                    <span className="fc-column-content" style={{ display: 'flex', flexWrap: 'nowrap', gap: '4px', alignItems: 'center', overflow: 'hidden' }}>
                                                        <span style={{
                                                            fontSize: '13px',
                                                            fontWeight: 500,
                                                            whiteSpace: 'nowrap',
                                                            minWidth: '110px'
                                                        }}>
                                                            {dayjs(fcDate).format('D MMM YYYY')}
                                                        </span>
                                                        <Tag color="blue" style={{ fontSize: '13px', margin: 0, flexShrink: 0, whiteSpace: 'nowrap' }}>
                                                            FC {fcVersion || 1}
                                                        </Tag>
                                                    </span>
                                                );
                                            };

                                             const renderDateCell = (date?: string | null) => {
                                                 if (!date) {
                                                     return <Text type="secondary" style={{ fontSize: '13px' }}>-</Text>;
                                                 }

                                                 const parsedDate = dayjs(date);
                                                 if (!parsedDate.isValid()) {
                                                     return <Text type="secondary" style={{ fontSize: '13px' }}>-</Text>;
                                                 }

                                                 return (
                                                     <span style={{ fontSize: '13px', color: '#666666', whiteSpace: 'nowrap' }}>
                                                         {parsedDate.format('D MMM YYYY')}
                                                     </span>
                                                 );
                                             };

                                             const getMilestoneDateItems = (record: any, kind: MilestoneDateKind) =>
                                                 (record.milestoneHistory || [])
                                                     .map((milestone: any, index: number) => {
                                                         const date = getMilestoneDateValue(milestone, kind);
                                                         if (!date) return null;
                                                         return {
                                                             label: getMilestoneFCLabel(milestone) || `Milestone ${index + 1}`,
                                                             date
                                                         };
                                                     })
                                                     .filter(Boolean) as Array<{ label: string; date: string }>;

                                             const renderMilestoneDateValueCell = (record: any, matchTexts: string[], kind: MilestoneDateKind) => {
                                                 let milestone = (record.milestoneHistory || []).find((m: any) => {
                                                     const texts = [m.name, m.condition].map(normalizeMilestoneText).filter(Boolean);
                                                     return matchTexts.some(t => texts.includes(t));
                                                 });

                                                 if (!milestone && (record.milestoneHistory || []).length > 0) {
                                                     milestone = record.milestoneHistory[0];
                                                 }

                                                 if (!milestone) return <Text type="secondary" style={{ fontSize: '13px' }}>-</Text>;

                                                 const date = getMilestoneDateValue(milestone, kind) || milestone.date || record.plannedStart;
                                                 return renderDateCell(date);
                                             };

                                             const renderCustomFieldCell = (field: MasterDataCustomField, record: any) => {
                                                 let value = getFieldValue(field, record);
                                                 if (value === undefined || value === null || value === '') {
                                                     return <Text type="secondary" style={{ fontSize: '13px' }}>-</Text>;
                                                 }
                                                 if (field.datatype === 'date') {
                                                     return renderDateCell(value);
                                                 }
                                                 if (field.datatype === 'number' && typeof value === 'string') {
                                                     const num = parseFloat(value.replace(/[^0-9.-]+/g, ''));
                                                     if (!isNaN(num)) value = num;
                                                 }
                                                 const isSpecialMultiField = field.title.toLowerCase() === 'assegnazione' || field.title.toLowerCase().includes('stakeholder');
                                                 if (field.datatype === 'multiselect' || Array.isArray(value) || (isSpecialMultiField && typeof value === 'string' && value.includes(','))) {
                                                     const items = Array.isArray(value) ? value : String(value).split(',').map(s => s.trim()).filter(Boolean);
                                                     if (items.length === 0) return <Text type="secondary" style={{ fontSize: '13px' }}>-</Text>;
                                                     if (items.length === 1) return <span style={{ fontSize: '13px', color: '#666666' }}>{items[0]}</span>;
                                                     
                                                     const first = items[0];
                                                     const rest = items.slice(1);
                                                     return (
                                                         <span style={{ display: 'flex', alignItems: 'center', width: '100%', overflow: 'hidden', flexWrap: 'nowrap' }}>
                                                             <span style={{ flex: '0 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                                 <span style={{ fontSize: '13px', color: '#666666' }}>{first}</span>
                                                             </span>
                                                             <span style={{ flex: '0 0 auto', marginLeft: '4px' }}>
                                                                 <Popover 
                                                                     overlayInnerStyle={{ border: '1px solid black', padding: 0 }}
                                                                     content={
                                                                         <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                                             {rest.map((r: string | number, index: number) => (
                                                                                 <React.Fragment key={r}>
                                                                                     {index > 0 && <div style={{ height: '1px', backgroundColor: '#e8e8e8', width: '100%' }} />}
                                                                                     <span style={{ padding: '8px 12px' }}>{r}</span>
                                                                                 </React.Fragment>
                                                                             ))}
                                                                         </div>
                                                                     }
                                                                 >
                                                                     <Tag style={{ margin: 0, padding: '0 4px', fontSize: '12px', lineHeight: '18px' }}>+{rest.length}</Tag>
                                                                 </Popover>
                                                             </span>
                                                         </span>
                                                     );
                                                 }
                                                 if (typeof value === 'boolean') {
                                                     return <span style={{ fontSize: '13px', color: '#666666' }}>{value ? 'Yes' : 'No'}</span>;
                                                 }
                                                 return <span style={{ fontSize: '13px', color: '#666666' }}>{String(value)}</span>;
                                             };

                                             const getCustomFieldColumnDefinition = (field: MasterDataCustomField) => {

                                                 let sorter: any = (a: any, b: any) => {
                                                     const valA = getFieldValue(field, a);
                                                     const valB = getFieldValue(field, b);
                                                     const strA = Array.isArray(valA) ? valA.join(', ') : String(valA ?? '');
                                                     const strB = Array.isArray(valB) ? valB.join(', ') : String(valB ?? '');
                                                     return strA.localeCompare(strB);
                                                 };

                                                 let filters: Array<{ text: string; value: any }> | undefined = [];
                                                 let filterDropdown: any = undefined;
                                                 let filterSearch: boolean | undefined = undefined;

                                                 let onFilter: any = (value: boolean | React.Key, record: any) => {
                                                     const val = getFieldValue(field, record);
                                                     if (val === undefined || val === null || val === '') return false;
                                                     return String(val).toLowerCase().includes(String(value).toLowerCase());
                                                 };

                                                 if (field.datatype === 'date') {
                                                     sorter = (a: any, b: any) => {
                                                         const valA = getFieldValue(field, a);
                                                         const valB = getFieldValue(field, b);
                                                         return getDateSortValue(valA) - getDateSortValue(valB);
                                                     };
                                                     
                                                     filters = undefined;
                                                     
                                                     filterDropdown = ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                                                            <div style={{ padding: 8 }}>
                                                                <DatePicker.RangePicker
                                                                    style={{ marginBottom: 8, display: 'flex', width: '280px' }}
                                                                    onChange={(dates) => {
                                                                        if (!dates) {
                                                                            setSelectedKeys([]);
                                                                            confirm({ closeDropdown: false });
                                                                            return;
                                                                        }
                                                                        const [start, end] = dates;
                                                                        if (!start || !end) {
                                                                            setSelectedKeys([]);
                                                                            confirm({ closeDropdown: false });
                                                                            return;
                                                                        }
                                                                        setSelectedKeys([JSON.stringify({
                                                                            start: start.startOf('day').toISOString(),
                                                                            end: end.endOf('day').toISOString()
                                                                        })]);
                                                                        confirm({ closeDropdown: false });
                                                                    }}
                                                                />
                                                                <Space>
                                                                    <Button
                                                                        type="link"
                                                                        size="small"
                                                                        onClick={() => {
                                                                            clearFilters?.();
                                                                            confirm();
                                                                        }}
                                                                    >
                                                                        Reset
                                                                    </Button>
                                                                    <Button
                                                                        type="primary"
                                                                        size="small"
                                                                        onClick={() => confirm()}
                                                                    >
                                                                        OK
                                                                    </Button>
                                                                </Space>
                                                            </div>
                                                        );

                                                     onFilter = (value: boolean | React.Key, record: any) => {
                                                         const val = getFieldValue(field, record);
                                                         if (!val) return false;
                                                         try {
                                                             const { start, end } = JSON.parse(String(value));
                                                             const recordDate = dayjs(val).valueOf();
                                                             return recordDate >= dayjs(start).valueOf() && recordDate <= dayjs(end).valueOf();
                                                         } catch (e) {
                                                             return false;
                                                         }
                                                     };
                                                 } else if (field.datatype === 'number') {
                                                     sorter = (a: any, b: any) => {
                                                         const valA = parseFloat(String(getFieldValue(field, a)).replace(/[^0-9.-]+/g, ''));
                                                         const valB = parseFloat(String(getFieldValue(field, b)).replace(/[^0-9.-]+/g, ''));
                                                         const numA = isNaN(valA) ? 0 : valA;
                                                         const numB = isNaN(valB) ? 0 : valB;
                                                         return numA - numB;
                                                     };
                                                     
                                                     filters = undefined;
                                                     filterDropdown = (props: any) => <NumberFilterDropdown {...props} title={field.title} />;

                                                     onFilter = (value: boolean | React.Key, record: any) => {
                                                         const val = getFieldValue(field, record);
                                                         if (val === undefined || val === null || val === '') return false;
                                                         const numVal = parseFloat(String(val).replace(/[^0-9.-]+/g, ''));
                                                         if (isNaN(numVal)) return false;
                                                         
                                                         try {
                                                             const { min, max } = JSON.parse(String(value));
                                                             if (min !== undefined && numVal < min) return false;
                                                             if (max !== undefined && numVal > max) return false;
                                                             return true;
                                                         } catch (e) {
                                                             return false;
                                                         }
                                                     };
                                                 } else if (field.datatype === 'text') {
                                                     sorter = undefined;
                                                     filters = undefined;
                                                     onFilter = undefined;
                                                 } else if (field.datatype === 'checkbox') {
                                                     sorter = (a: any, b: any) => {
                                                         const valA = getFieldValue(field, a);
                                                         const valB = getFieldValue(field, b);
                                                         const boolA = valA === true || valA === 'true' || valA === 'Yes' || valA === 'SI' || valA === 1 || valA === '1' ? 1 : 0;
                                                         const boolB = valB === true || valB === 'true' || valB === 'Yes' || valB === 'SI' || valB === 1 || valB === '1' ? 1 : 0;
                                                         return boolA - boolB;
                                                     };
                                                     filters = [
                                                         { text: 'Yes', value: 'Yes' },
                                                         { text: 'No', value: 'No' }
                                                     ];
                                                     onFilter = (value: boolean | React.Key, record: any) => {
                                                         const val = getFieldValue(field, record);
                                                         const isYes = val === true || val === 'true' || val === 'Yes' || val === 'SI' || val === 1 || val === '1';
                                                         return value === 'Yes' ? isYes : !isYes;
                                                     };
                                                 } else if (field.datatype === 'select' || field.datatype === 'multiselect' || field.datatype === 'radio') {
                                                     const optionsSet = new Set<string>();
                                                     if (Array.isArray(field.options)) {
                                                         field.options.forEach(opt => { if (opt) optionsSet.add(opt); });
                                                     }
                                                     tabFilteredProjects.forEach(p => {
                                                         const val = getFieldValue(field, p);
                                                         if (Array.isArray(val)) {
                                                             val.forEach(v => { if (v) optionsSet.add(String(v)); });
                                                         } else if (val !== undefined && val !== null && val !== '') {
                                                             optionsSet.add(String(val));
                                                         }
                                                     });
                                                     const optionsList = Array.from(optionsSet).sort((a, b) => a.localeCompare(b));
                                                     filters = optionsList.map(opt => ({ text: opt, value: opt }));
                                                     filterSearch = true;
                                                     onFilter = (value: boolean | React.Key, record: any) => {
                                                         const val = getFieldValue(field, record);
                                                         if (Array.isArray(val)) {
                                                             return val.some(v => String(v).toLowerCase() === String(value).toLowerCase());
                                                         }
                                                         return String(val ?? '').toLowerCase() === String(value).toLowerCase();
                                                     };
                                                 } else {
                                                     const uniqueStrings = Array.from(new Set(
                                                         tabFilteredProjects
                                                             .map(p => {
                                                                 const val = getFieldValue(field, p);
                                                                 return (val !== undefined && val !== null && String(val).trim() !== '') ? String(val).trim() : null;
                                                             })
                                                             .filter(Boolean) as string[]
                                                     )).sort((a, b) => a.localeCompare(b));

                                                     filters = uniqueStrings.map(s => ({ text: s, value: s }));
                                                     filterSearch = filters.length > 5;
                                                     onFilter = (value: boolean | React.Key, record: any) => {
                                                         const val = getFieldValue(field, record);
                                                         if (val === undefined || val === null || val === '') return false;
                                                         return String(val).toLowerCase().includes(String(value).toLowerCase());
                                                     };
                                                 }

                                                 const activeFilter = tableFilters[field.id];
                                                 
                                                 const columnDef: any = {
                                                     title: renderColumnTitle(field.title),
                                                     key: field.id,
                                                     width: 150,
                                                     ellipsis: { showTitle: false },
                                                     filteredValue: activeFilter ? (Array.isArray(activeFilter) ? activeFilter : [activeFilter]) : null,
                                                     
                                                     render: (_: any, record: ProjectData) => renderCustomFieldCell(field, record)
                                                 };

                                                 if (sorter !== undefined) {
                                                     columnDef.sorter = sorter;
                                                     columnDef.sortDirections = ['ascend', 'descend'];
                                                 }
                                                 
                                                 if (filters !== undefined) {
                                                     columnDef.filters = filters;
                                                     columnDef.filterSearch = filterSearch !== undefined ? filterSearch : (filters && filters.length > 5);
                                                     columnDef.onFilter = onFilter;
                                                 }
                                                 
                                                 if (filterDropdown !== undefined) {
                                                     columnDef.filterDropdown = filterDropdown;
                                                     columnDef.onFilter = onFilter;
                                                 }
                                                 
                                                 if (filters !== undefined || filterDropdown !== undefined) {
                                                     columnDef.filterIcon = renderFilterIcon;
                                                 }

                                                 return columnDef;
                                             };

                                             const projectDetailColumns = [
                                                 {
                                                     title: renderColumnTitle('Project Planned Start'),
                                                     dataIndex: 'plannedStart',
                                                     key: 'projectPlannedStart',
                                                     width: 160,
                                                     ellipsis: { showTitle: false },
                                                     sorter: (a: any, b: any) => getDateSortValue(a.plannedStart) - getDateSortValue(b.plannedStart),
                                                     sortDirections: ['ascend', 'descend'] as any[],
                                                     filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                                                            <div style={{ padding: 8 }}>
                                                                <DatePicker.RangePicker
                                                                    style={{ marginBottom: 8, display: 'flex', width: '280px' }}
                                                                    onChange={(dates) => {
                                                                        if (!dates) {
                                                                            setSelectedKeys([]);
                                                                            confirm({ closeDropdown: false });
                                                                            return;
                                                                        }
                                                                        const [start, end] = dates;
                                                                        if (!start || !end) {
                                                                            setSelectedKeys([]);
                                                                            confirm({ closeDropdown: false });
                                                                            return;
                                                                        }
                                                                        setSelectedKeys([JSON.stringify({
                                                                            start: start.startOf('day').toISOString(),
                                                                            end: end.endOf('day').toISOString()
                                                                        })]);
                                                                        confirm({ closeDropdown: false });
                                                                    }}
                                                                />
                                                                <Space>
                                                                    <Button
                                                                        type="link"
                                                                        size="small"
                                                                        onClick={() => {
                                                                            clearFilters?.();
                                                                            confirm();
                                                                        }}
                                                                    >
                                                                        Reset
                                                                    </Button>
                                                                    <Button
                                                                        type="primary"
                                                                        size="small"
                                                                        onClick={() => confirm()}
                                                                    >
                                                                        OK
                                                                    </Button>
                                                                </Space>
                                                            </div>
                                                        ),
                                                     onFilter: (value: boolean | React.Key, record: any) => {
                                                         const val = record.plannedStart;
                                                         if (!val) return false;
                                                         try {
                                                             const { start, end } = JSON.parse(String(value));
                                                             const recordDate = dayjs(val).valueOf();
                                                             return recordDate >= dayjs(start).valueOf() && recordDate <= dayjs(end).valueOf();
                                                         } catch (e) {
                                                             return false;
                                                         }
                                                     },
                                                     render: (date: string) => renderDateCell(date)
                                                 },
                                                 {
                                                     title: renderColumnTitle('Project Actual Start'),
                                                     dataIndex: 'actualStart',
                                                     key: 'projectActualStart',
                                                     width: 150,
                                                     ellipsis: { showTitle: false },
                                                     sorter: (a: any, b: any) => getDateSortValue(a.actualStart) - getDateSortValue(b.actualStart),
                                                     sortDirections: ['ascend', 'descend'] as any[],
                                                     filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                                                            <div style={{ padding: 8 }}>
                                                                <DatePicker.RangePicker
                                                                    style={{ marginBottom: 8, display: 'flex', width: '280px' }}
                                                                    onChange={(dates) => {
                                                                        if (!dates) {
                                                                            setSelectedKeys([]);
                                                                            confirm({ closeDropdown: false });
                                                                            return;
                                                                        }
                                                                        const [start, end] = dates;
                                                                        if (!start || !end) {
                                                                            setSelectedKeys([]);
                                                                            confirm({ closeDropdown: false });
                                                                            return;
                                                                        }
                                                                        setSelectedKeys([JSON.stringify({
                                                                            start: start.startOf('day').toISOString(),
                                                                            end: end.endOf('day').toISOString()
                                                                        })]);
                                                                        confirm({ closeDropdown: false });
                                                                    }}
                                                                />
                                                                <Space>
                                                                    <Button
                                                                        type="link"
                                                                        size="small"
                                                                        onClick={() => {
                                                                            clearFilters?.();
                                                                            confirm();
                                                                        }}
                                                                    >
                                                                        Reset
                                                                    </Button>
                                                                    <Button
                                                                        type="primary"
                                                                        size="small"
                                                                        onClick={() => confirm()}
                                                                    >
                                                                        OK
                                                                    </Button>
                                                                </Space>
                                                            </div>
                                                        ),
                                                     onFilter: (value: boolean | React.Key, record: any) => {
                                                         const val = record.actualStart;
                                                         if (!val) return false;
                                                         try {
                                                             const { start, end } = JSON.parse(String(value));
                                                             const recordDate = dayjs(val).valueOf();
                                                             return recordDate >= dayjs(start).valueOf() && recordDate <= dayjs(end).valueOf();
                                                         } catch (e) {
                                                             return false;
                                                         }
                                                     },
                                                     render: (date: string) => renderDateCell(date)
                                                 },
                                                 {
                                                     title: renderColumnTitle('Project Planned End'),
                                                     dataIndex: 'plannedEnd',
                                                     key: 'projectPlannedEnd',
                                                     width: 150,
                                                     ellipsis: { showTitle: false },
                                                     sorter: (a: any, b: any) => getDateSortValue(a.plannedEnd) - getDateSortValue(b.plannedEnd),
                                                     sortDirections: ['ascend', 'descend'] as any[],
                                                     filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                                                            <div style={{ padding: 8 }}>
                                                                <DatePicker.RangePicker
                                                                    style={{ marginBottom: 8, display: 'flex', width: '280px' }}
                                                                    onChange={(dates) => {
                                                                        if (!dates) {
                                                                            setSelectedKeys([]);
                                                                            confirm({ closeDropdown: false });
                                                                            return;
                                                                        }
                                                                        const [start, end] = dates;
                                                                        if (!start || !end) {
                                                                            setSelectedKeys([]);
                                                                            confirm({ closeDropdown: false });
                                                                            return;
                                                                        }
                                                                        setSelectedKeys([JSON.stringify({
                                                                            start: start.startOf('day').toISOString(),
                                                                            end: end.endOf('day').toISOString()
                                                                        })]);
                                                                        confirm({ closeDropdown: false });
                                                                    }}
                                                                />
                                                                <Space>
                                                                    <Button
                                                                        type="link"
                                                                        size="small"
                                                                        onClick={() => {
                                                                            clearFilters?.();
                                                                            confirm();
                                                                        }}
                                                                    >
                                                                        Reset
                                                                    </Button>
                                                                    <Button
                                                                        type="primary"
                                                                        size="small"
                                                                        onClick={() => confirm()}
                                                                    >
                                                                        OK
                                                                    </Button>
                                                                </Space>
                                                            </div>
                                                        ),
                                                     onFilter: (value: boolean | React.Key, record: any) => {
                                                         const val = record.plannedEnd;
                                                         if (!val) return false;
                                                         try {
                                                             const { start, end } = JSON.parse(String(value));
                                                             const recordDate = dayjs(val).valueOf();
                                                             return recordDate >= dayjs(start).valueOf() && recordDate <= dayjs(end).valueOf();
                                                         } catch (e) {
                                                             return false;
                                                         }
                                                     },
                                                     render: (date: string) => renderDateCell(date)
                                                 },
                                                 {
                                                     title: renderColumnTitle('Project Actual End'),
                                                     dataIndex: 'actualEnd',
                                                     key: 'projectActualEnd',
                                                     width: 150,
                                                     ellipsis: { showTitle: false },
                                                     sorter: (a: any, b: any) => {
                                                         const aVal = a.actualEnd || (a.lifecycleStatus === 'completed' ? a.plannedEnd : undefined);
                                                         const bVal = b.actualEnd || (b.lifecycleStatus === 'completed' ? b.plannedEnd : undefined);
                                                         return getDateSortValue(aVal) - getDateSortValue(bVal);
                                                     },
                                                     sortDirections: ['ascend', 'descend'] as any[],
                                                     filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                                                            <div style={{ padding: 8 }}>
                                                                <DatePicker.RangePicker
                                                                    style={{ marginBottom: 8, display: 'flex', width: '280px' }}
                                                                    onChange={(dates) => {
                                                                        if (!dates) {
                                                                            setSelectedKeys([]);
                                                                            confirm({ closeDropdown: false });
                                                                            return;
                                                                        }
                                                                        const [start, end] = dates;
                                                                        if (!start || !end) {
                                                                            setSelectedKeys([]);
                                                                            confirm({ closeDropdown: false });
                                                                            return;
                                                                        }
                                                                        setSelectedKeys([JSON.stringify({
                                                                            start: start.startOf('day').toISOString(),
                                                                            end: end.endOf('day').toISOString()
                                                                        })]);
                                                                        confirm({ closeDropdown: false });
                                                                    }}
                                                                />
                                                                <Space>
                                                                    <Button
                                                                        type="link"
                                                                        size="small"
                                                                        onClick={() => {
                                                                            clearFilters?.();
                                                                            confirm();
                                                                        }}
                                                                    >
                                                                        Reset
                                                                    </Button>
                                                                    <Button
                                                                        type="primary"
                                                                        size="small"
                                                                        onClick={() => confirm()}
                                                                    >
                                                                        OK
                                                                    </Button>
                                                                </Space>
                                                            </div>
                                                        ),
                                                     onFilter: (value: boolean | React.Key, record: any) => {
                                                         const val = record.actualEnd || (record.lifecycleStatus === 'completed' ? record.plannedEnd : undefined);
                                                         if (!val) return false;
                                                         try {
                                                             const { start, end } = JSON.parse(String(value));
                                                             const recordDate = dayjs(val).valueOf();
                                                             return recordDate >= dayjs(start).valueOf() && recordDate <= dayjs(end).valueOf();
                                                         } catch (e) {
                                                             return false;
                                                         }
                                                     },
                                                     render: (date: string, record: any) => {
                                                         const val = date || record.actualEnd || (record.lifecycleStatus === 'completed' ? record.plannedEnd : undefined);
                                                         return renderDateCell(val);
                                                     }
                                                 },
                                                 {
                                                     title: renderColumnTitle('Signature Date'),
                                                     key: 'signatureDate',
                                                     width: 140,
                                                     ellipsis: { showTitle: false },
                                                     sorter: (a: any, b: any) => getDateSortValue(getSignatureDate(a)) - getDateSortValue(getSignatureDate(b)),
                                                     sortDirections: ['ascend', 'descend'] as any[],
                                                     filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                                                            <div style={{ padding: 8 }}>
                                                                <DatePicker.RangePicker
                                                                    style={{ marginBottom: 8, display: 'flex', width: '280px' }}
                                                                    onChange={(dates) => {
                                                                        if (!dates) {
                                                                            setSelectedKeys([]);
                                                                            confirm({ closeDropdown: false });
                                                                            return;
                                                                        }
                                                                        const [start, end] = dates;
                                                                        if (!start || !end) {
                                                                            setSelectedKeys([]);
                                                                            confirm({ closeDropdown: false });
                                                                            return;
                                                                        }
                                                                        setSelectedKeys([JSON.stringify({
                                                                            start: start.startOf('day').toISOString(),
                                                                            end: end.endOf('day').toISOString()
                                                                        })]);
                                                                        confirm({ closeDropdown: false });
                                                                    }}
                                                                />
                                                                <Space>
                                                                    <Button
                                                                        type="link"
                                                                        size="small"
                                                                        onClick={() => {
                                                                            clearFilters?.();
                                                                            confirm();
                                                                        }}
                                                                    >
                                                                        Reset
                                                                    </Button>
                                                                    <Button
                                                                        type="primary"
                                                                        size="small"
                                                                        onClick={() => confirm()}
                                                                    >
                                                                        OK
                                                                    </Button>
                                                                </Space>
                                                            </div>
                                                        ),
                                                     onFilter: (value: boolean | React.Key, record: any) => {
                                                         const val = getSignatureDate(record);
                                                         if (!val) return false;
                                                         try {
                                                             const { start, end } = JSON.parse(String(value));
                                                             const recordDate = dayjs(val).valueOf();
                                                             return recordDate >= dayjs(start).valueOf() && recordDate <= dayjs(end).valueOf();
                                                         } catch (e) {
                                                             return false;
                                                         }
                                                     },
                                                     render: (_: any, record: any) => renderDateCell(getSignatureDate(record))
                                                 },
                                                 ...promotedMilestoneFCColumns.flatMap(ms => [
                                                     {
                                                         title: renderColumnTitle(`${ms.label} Planned Start`),
                                                         key: `ms:${ms.key}:ps`,
                                                         width: 160,
                                                         ellipsis: { showTitle: false },
                                                         sorter: (a: any, b: any) =>
                                                             getDateSortValue(getMilestoneDateValue((a.milestoneHistory || []).find((m: any) => {
                                                                 const texts = [m.name, m.condition].map(normalizeMilestoneText).filter(Boolean);
                                                                 return ms.matchTexts.some(t => texts.includes(t));
                                                             }), 'plannedStart')) -
                                                             getDateSortValue(getMilestoneDateValue((b.milestoneHistory || []).find((m: any) => {
                                                                 const texts = [m.name, m.condition].map(normalizeMilestoneText).filter(Boolean);
                                                                 return ms.matchTexts.some(t => texts.includes(t));
                                                             }), 'plannedStart')),
                                                         sortDirections: ['ascend', 'descend'] as any[],
                                                         render: (_: any, record: any) => renderMilestoneDateValueCell(record, ms.matchTexts, 'plannedStart')
                                                     },
                                                     {
                                                         title: renderColumnTitle(`${ms.label} Actual Start`),
                                                         key: `ms:${ms.key}:as`,
                                                         width: 160,
                                                         ellipsis: { showTitle: false },
                                                         sorter: (a: any, b: any) =>
                                                             getDateSortValue(getMilestoneDateValue((a.milestoneHistory || []).find((m: any) => {
                                                                 const texts = [m.name, m.condition].map(normalizeMilestoneText).filter(Boolean);
                                                                 return ms.matchTexts.some(t => texts.includes(t));
                                                             }), 'actualStart')) -
                                                             getDateSortValue(getMilestoneDateValue((b.milestoneHistory || []).find((m: any) => {
                                                                 const texts = [m.name, m.condition].map(normalizeMilestoneText).filter(Boolean);
                                                                 return ms.matchTexts.some(t => texts.includes(t));
                                                             }), 'actualStart')),
                                                         sortDirections: ['ascend', 'descend'] as any[],
                                                         render: (_: any, record: any) => renderMilestoneDateValueCell(record, ms.matchTexts, 'actualStart')
                                                     },
                                                     {
                                                         title: renderColumnTitle(`${ms.label} Planned End`),
                                                         key: `ms:${ms.key}:pe`,
                                                         width: 160,
                                                         ellipsis: { showTitle: false },
                                                         sorter: (a: any, b: any) =>
                                                             getDateSortValue(getMilestoneDateValue((a.milestoneHistory || []).find((m: any) => {
                                                                 const texts = [m.name, m.condition].map(normalizeMilestoneText).filter(Boolean);
                                                                 return ms.matchTexts.some(t => texts.includes(t));
                                                             }), 'plannedEnd')) -
                                                             getDateSortValue(getMilestoneDateValue((b.milestoneHistory || []).find((m: any) => {
                                                                 const texts = [m.name, m.condition].map(normalizeMilestoneText).filter(Boolean);
                                                                 return ms.matchTexts.some(t => texts.includes(t));
                                                             }), 'plannedEnd')),
                                                         sortDirections: ['ascend', 'descend'] as any[],
                                                         render: (_: any, record: any) => renderMilestoneDateValueCell(record, ms.matchTexts, 'plannedEnd')
                                                     },
                                                     {
                                                         title: renderColumnTitle(`${ms.label} Actual End`),
                                                         key: `ms:${ms.key}:ae`,
                                                         width: 160,
                                                         ellipsis: { showTitle: false },
                                                         sorter: (a: any, b: any) =>
                                                             getDateSortValue(getMilestoneDateValue((a.milestoneHistory || []).find((m: any) => {
                                                                 const texts = [m.name, m.condition].map(normalizeMilestoneText).filter(Boolean);
                                                                 return ms.matchTexts.some(t => texts.includes(t));
                                                             }), 'actualEnd')) -
                                                             getDateSortValue(getMilestoneDateValue((b.milestoneHistory || []).find((m: any) => {
                                                                 const texts = [m.name, m.condition].map(normalizeMilestoneText).filter(Boolean);
                                                                 return ms.matchTexts.some(t => texts.includes(t));
                                                             }), 'actualEnd')),
                                                         sortDirections: ['ascend', 'descend'] as any[],
                                                         render: (_: any, record: any) => renderMilestoneDateValueCell(record, ms.matchTexts, 'actualEnd')
                                                     }
                                                 ])
                                             ];

                                             const projectFieldsColumns = projectDetailCustomFields.map(getCustomFieldColumnDefinition);
                                             const chargingStationColumns = stationCustomFields.map(getCustomFieldColumnDefinition);

                                             const allColumns = [
                                                ...selectionColumn,
                                                // Drag handle column - only show when groupByProgram is enabled
                                                ...(groupByProgram ? [{
                                                    title: '',
                                                    key: 'dragHandle',
                                                    width: 40,
                                                    fixed: 'left' as const,
                                                    render: () => (
                                                        <FontAwesomeIcon icon={faGripVertical}
                                                            style={{
                                                                cursor: 'grab',
                                                                color: '#999',
                                                                fontSize: '12px'
                                                            }}
                                                        />
                                                    )
                                                }] : []),
                                                {
                                                    title: 'ID',
                                                    dataIndex: 'key',
                                                    key: 'projectId',
                                                    width: 80,
                                                    ellipsis: { showTitle: false },
                                                    fixed: 'left' as const,
                                                    sorter: (a: any, b: any) => a.key.localeCompare(b.key),
                                                    sortDirections: ['ascend', 'descend'] as any[],
                                                    render: (text: string) => (
                                                        <span
                                                            style={{ fontSize: '13px', color: '#666666', whiteSpace: 'nowrap' }}
                                                        >
                                                            {text}
                                                        </span>
                                                    )
                                                },
                                                {
                                                    title: 'Station Name',
                                                    dataIndex: 'stationName',
                                                    key: 'stationName',
                                                    width: selectedTab === 'draft' ? 400 : 240,
                                                    ellipsis: { showTitle: false },
                                                    filters: Array.from(new Set(tabFilteredProjects.map(project => project.stationName))).map(name => ({
                                                        text: name,
                                                        value: name
                                                    })),
                                                    filterIcon: renderFilterIcon,
                                                    filterSearch: true,
                                                    filteredValue: tableFilters.stationName ? [tableFilters.stationName] : null,
                                                    onFilter: (value: boolean | React.Key, record: any) => record.stationName === value,
                                                    sorter: (a: any, b: any) => a.stationName.localeCompare(b.stationName),
                                                    sortDirections: ['ascend', 'descend'] as any[],
                                                    render: (text: string, record: any) => (
                                                        <span
                                                            className="station-name-cell"
                                                            style={{
                                                                cursor: 'pointer',
                                                                color: '#262626',
                                                                fontWeight: 500,
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '8px'
                                                            }}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleProjectClick(record);
                                                            }}
                                                        >
                                                            {text}
                                                        </span>
                                                    )
                                                },
                                                {
                                                    title: 'Project details',
                                                    key: 'projectDetails',
                                                    width: projectDetailColumns.reduce((sum, column) => sum + column.width, 0),
                                                    children: projectDetailColumns
                                                },
                                                ...(stationCustomFields.length > 0 ? [{
                                                    title: 'Station fields',
                                                    key: 'stationFields',
                                                    width: chargingStationColumns.reduce((sum, column) => sum + column.width, 0),
                                                    children: chargingStationColumns
                                                }] : []),
                                                ...(projectDetailCustomFields.length > 0 ? [{
                                                    title: 'Project fields',
                                                    key: 'projectFields',
                                                    width: projectFieldsColumns.reduce((sum, column) => sum + column.width, 0),
                                                    children: projectFieldsColumns
                                                }] : []),
                                                {
                                                    title: t('status'),
                                                    dataIndex: 'status',
                                                    key: 'status',
                                                    width: 130,
                                                    filters: [
                                                        { text: t('approved'), value: 'approved' },
                                                        { text: t('assigned'), value: 'assigned' },
                                                        { text: t('requested'), value: 'requested' }
                                                    ],
                                                    filterIcon: renderFilterIcon,
                                                    onFilter: (value: boolean | React.Key, record: any) => record.status === value,
                                                    render: (status: string) => {
                                                        const color = status === 'approved' ? '#52c41a' : status === 'assigned' ? '#1890ff' : '#faad14';
                                                        return (
                                                            <span
                                                                style={{
                                                                    textTransform: 'capitalize',
                                                                    fontSize: '13px',
                                                                    fontWeight: '600',
                                                                    color: color
                                                                }}
                                                            >
                                                                {t(status)}
                                                            </span>
                                                        );
                                                    }
                                                },
                                                ...(selectedTab !== 'archived'
                                                    ? [{
                                                        title: t('charger'),
                                                        dataIndex: 'chargers',
                                                        key: 'chargers',
                                                        width: selectedTab === 'draft' ? 200 : 80,
                                                        align: 'left' as const,
                                                        ellipsis: { showTitle: false },
                                                        sorter: (a: any, b: any) => {
                                                            const aTotal = a.chargers?.reduce((sum: number, c: any) => sum + c.count, 0) || 0;
                                                            const bTotal = b.chargers?.reduce((sum: number, c: any) => sum + c.count, 0) || 0;
                                                            return aTotal - bTotal;
                                                        },
                                                        sortDirections: ['ascend', 'descend'] as any[],
                                                        filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                                                            <div style={{ padding: '8px', minWidth: '220px' }}>
                                                                <Tree
                                                                    checkable
                                                                    blockNode
                                                                    onCheck={(checkedKeys: any) => {
                                                                        const keys = Array.isArray(checkedKeys) ? checkedKeys : checkedKeys.checked;
                                                                        // Only set leaf node values for filtering
                                                                        setSelectedKeys(keys.filter((k: string) => !['type-root', 'status-root'].includes(k)));
                                                                    }}
                                                                    checkedKeys={selectedKeys}
                                                                    treeData={[
                                                                        {
                                                                            title: <span style={{ fontSize: '13px', fontWeight: 600 }}>Charger Type</span>,
                                                                            key: 'type-root',
                                                                            children: [
                                                                                { title: <span style={{ fontSize: '13px' }}>AC Only</span>, key: 'AC' },
                                                                                { title: <span style={{ fontSize: '13px' }}>DC Only</span>, key: 'DC' },
                                                                                { title: <span style={{ fontSize: '13px' }}>Mixed</span>, key: 'Mixed' },
                                                                                { title: <span style={{ fontSize: '13px' }}>No Chargers</span>, key: 'None' },
                                                                            ]
                                                                        },
                                                                        {
                                                                            title: <span style={{ fontSize: '13px', fontWeight: 600 }}>{t('status')}</span>,
                                                                            key: 'status-root',
                                                                            children: [
                                                                                { title: <span style={{ fontSize: '13px' }}>{t('approved')}</span>, key: 'approved' },
                                                                                { title: <span style={{ fontSize: '13px' }}>{t('assigned')}</span>, key: 'assigned' },
                                                                                { title: <span style={{ fontSize: '13px' }}>{t('requested')}</span>, key: 'requested' },
                                                                                { title: <span style={{ fontSize: '13px' }}>{t('unassigned')}</span>, key: 'unassigned' }
                                                                            ]
                                                                        }
                                                                    ]}
                                                                    defaultExpandAll
                                                                />
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', borderTop: '1px solid #f0f0f0', paddingTop: '8px' }}>
                                                                    <Button
                                                                        size="small"
                                                                        onClick={() => {
                                                                            clearFilters?.();
                                                                            confirm();
                                                                        }}
                                                                        style={{ fontSize: '12px' }}
                                                                    >
                                                                        Reset
                                                                    </Button>
                                                                    <Button
                                                                        type="primary"
                                                                        size="small"
                                                                        onClick={() => confirm()}
                                                                        style={{ fontSize: '12px', backgroundColor: colors.primary.main, borderColor: colors.primary.main }}
                                                                    >
                                                                        OK
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        ),
                                                        filterIcon: renderFilterIcon,
                                                        filteredValue: tableFilters.chargers ? (Array.isArray(tableFilters.chargers) ? tableFilters.chargers : [tableFilters.chargers]) : null,
                                                        onFilter: (value: boolean | React.Key, record: any) => {
                                                            const val = value as string;
                                                            if (['approved', 'assigned', 'requested', 'unassigned'].includes(val)) {
                                                                return record.chargers?.some((c: any) => c.status === val);
                                                            }

                                                            if (!record.chargers || record.chargers.length === 0) {
                                                                return val === 'None';
                                                            }

                                                            const hasAC = record.chargers.some((c: any) => c.type.toUpperCase() === 'AC');
                                                            const hasDC = record.chargers.some((c: any) => c.type.toUpperCase() === 'DC');

                                                            if (val === 'AC') return hasAC && !hasDC;
                                                            if (val === 'DC') return hasDC && !hasAC;
                                                            if (val === 'Mixed') return hasAC && hasDC;
                                                            return false;
                                                        },
                                                        render: (chargers: any[]) => {
                                                            if (!chargers || chargers.length === 0) {
                                                                return <span>-</span>;
                                                            }

                                                            const groupedByType = chargers.reduce((acc, charger) => {
                                                                const type = charger.type.toUpperCase();
                                                                if (type === 'AC' || type === 'DC') {
                                                                    if (!acc[type]) acc[type] = 0;
                                                                    acc[type] += charger.count;
                                                                }
                                                                return acc;
                                                            }, {} as Record<string, number>);

                                                            if (Object.keys(groupedByType).length === 0) return <span>-</span>;

                                                            const groupedChargers = chargers.reduce((acc, charger) => {
                                                                const key = `${charger.make}-${charger.model}-${charger.capacity}-${charger.status}`;
                                                                if (!acc[key]) {
                                                                    acc[key] = {
                                                                        make: charger.make,
                                                                        model: charger.model,
                                                                        capacity: charger.capacity,
                                                                        type: charger.type,
                                                                        status: charger.status,
                                                                        count: 0
                                                                    };
                                                                }
                                                                acc[key].count += charger.count;
                                                                return acc;
                                                            }, {} as Record<string, any>);

                                                            const uniqueChargers = Object.values(groupedChargers).sort((a: any, b: any) => {
                                                                if (a.make !== b.make) return a.make.localeCompare(b.make);
                                                                if (a.model !== b.model) return a.model.localeCompare(b.model);
                                                                return a.capacity.localeCompare(b.capacity);
                                                            });

                                                            const tooltipContent = (
                                                                <div style={{ maxWidth: '320px' }}>
                                                                    <div style={{
                                                                        color: '#666',
                                                                        fontSize: '13px',
                                                                        padding: '8px',
                                                                        backgroundColor: '#f8f9fa',
                                                                        borderRadius: '4px',
                                                                        border: '1px solid #e9ecef'
                                                                    }}>
                                                                        <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333', fontSize: '13px' }}>
                                                                            Charger Configuration
                                                                        </div>
                                                                        {uniqueChargers.map((charger: any, index) => (
                                                                            <div key={index} style={{
                                                                                marginBottom: '4px',
                                                                                padding: '4px',
                                                                                backgroundColor: 'white',
                                                                                borderRadius: '3px',
                                                                                border: '1px solid #e9ecef'
                                                                            }}>
                                                                                <div style={{ fontSize: '13px', lineHeight: '1.3' }}>
                                                                                    <div><strong>Make:</strong> {charger.make || 'N/A'}</div>
                                                                                    <div><strong>Model:</strong> {charger.model || 'N/A'}</div>
                                                                                    <div><strong>Type:</strong> {charger.type.toUpperCase()}</div>
                                                                                    <div style={{ marginTop: '4px' }}>
                                                                                        <strong>Status:</strong> 
                                                                                        <span 
                                                                                            style={{ 
                                                                                                marginLeft: '4px', 
                                                                                                textTransform: 'capitalize', 
                                                                                                fontSize: '13px', 
                                                                                                fontWeight: '600',
                                                                                                color: charger.status === 'approved' ? '#52c41a' : charger.status === 'assigned' ? '#1890ff' : '#faad14'
                                                                                            }}
                                                                                        >
                                                                                            {charger.status || 'requested'}
                                                                                        </span>
                                                                                    </div>
                                                                                    <div><strong>Count:</strong> {charger.count}</div>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                        <div style={{
                                                                            marginTop: '6px',
                                                                            paddingTop: '4px',
                                                                            borderTop: '1px solid #e9ecef',
                                                                            fontWeight: 'bold',
                                                                            color: '#333',
                                                                            fontSize: '13px'
                                                                        }}>
                                                                            Total: {chargers.reduce((sum, c) => sum + c.count, 0)} chargers
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            );

                                                            return (
                                                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap' }}>
                                                                    <span style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                                                                        {Object.entries(groupedByType).map(([type, count]) => (
                                                                            <Tag
                                                                                key={type}
                                                                                style={{
                                                                                    margin: 0,
                                                                                    fontSize: '13px',
                                                                                    padding: '1px 4px',
                                                                                    height: '18px',
                                                                                    lineHeight: '16px',
                                                                                    backgroundColor: '#f5f5f5',
                                                                                    color: '#666666',
                                                                                    border: '1px solid #d9d9d9',
                                                                                    borderRadius: '3px'
                                                                                }}
                                                                            >
                                                                                {type}-{count as number}
                                                                            </Tag>
                                                                        ))}
                                                                    </span>
                                                                    <Tooltip
                                                                        title={tooltipContent}
                                                                        placement="right"
                                                                        overlayStyle={{ maxWidth: '320px' }}
                                                                    >
                                                                        <span
                                                                            style={{
                                                                                display: 'inline-block',
                                                                                width: '14px',
                                                                                height: '14px',
                                                                                borderRadius: '50%',
                                                                                border: '1px solid #d9d9d9',
                                                                                backgroundColor: '#f5f5f5',
                                                                                fontSize: '9px',
                                                                                color: '#666666',
                                                                                cursor: 'pointer',
                                                                                textAlign: 'center',
                                                                                lineHeight: '14px',
                                                                                flexShrink: 0
                                                                            }}
                                                                        >
                                                                            i
                                                                        </span>
                                                                    </Tooltip>
                                                                </span>
                                                            );
                                                        }
                                                    }]
                                                    : []),
                                                ...(selectedTab === 'archived'
                                                    ? [
                                                        {
                                                            title: 'Team Lead',
                                                            dataIndex: 'assignees',
                                                            key: 'teamLead',
                                                            width: 160,
                                                            ellipsis: { showTitle: false },
                                                            sorter: (a: any, b: any) => {
                                                                const leadA = a.assignees?.[0] || '';
                                                                const leadB = b.assignees?.[0] || '';
                                                                return leadA.localeCompare(leadB);
                                                            },
                                                            sortDirections: ['ascend', 'descend'] as any[],
                                                            filters: Array.from(
                                                                new Set(
                                                                    tabFilteredProjects
                                                                        .map(project => (project.assignees && project.assignees[0]) || null)
                                                                        .filter(Boolean) as string[]
                                                                )
                                                            ).map(name => ({
                                                                text: name,
                                                                value: name
                                                            })),
                                                            filterIcon: renderFilterIcon,
                                                            filterSearch: true,
                                                            filteredValue: tableFilters.teamLead ? [tableFilters.teamLead] : null,
                                                            onFilter: (value: boolean | React.Key, record: any) => {
                                                                const lead = record.assignees?.[0];
                                                                return !!lead && lead === value;
                                                            },
                                                            render: (assignees: string[]) => {
                                                                const lead = assignees && assignees.length > 0 ? assignees[0] : null;
                                                                if (!lead) return <span>-</span>;
                                                                return (
                                                                    <Tag
                                                                        style={{
                                                                            margin: 0,
                                                                            fontSize: '13px',
                                                                            padding: '2px 6px',
                                                                            height: '20px',
                                                                            lineHeight: '16px',
                                                                            backgroundColor: '#1890ff',
                                                                            color: '#ffffff',
                                                                            border: '1px solid #1890ff',
                                                                            whiteSpace: 'nowrap',
                                                                            maxWidth: '120px',
                                                                            overflow: 'hidden',
                                                                            textOverflow: 'ellipsis'
                                                                        }}
                                                                    >
                                                                        {lead}
                                                                    </Tag>
                                                                );
                                                            }
                                                        },
                                                        {
                                                            title: 'Assignees',
                                                            dataIndex: 'assignees',
                                                            key: 'assignees',
                                                            width: 300,
                                                            ellipsis: { showTitle: false },
                                                            sorter: (a: any, b: any) => (a.assignees?.length || 0) - (b.assignees?.length || 0),
                                                            sortDirections: ['ascend', 'descend'] as any[],
                                                            filters: Array.from(
                                                                new Set(
                                                                    tabFilteredProjects.flatMap(project => project.assignees || [])
                                                                )
                                                            ).map(name => ({
                                                                text: name,
                                                                value: name
                                                            })),
                                                            filterIcon: renderFilterIcon,
                                                            filterSearch: true,
                                                            filteredValue: tableFilters.assignees ? [tableFilters.assignees] : null,
                                                            onFilter: (value: boolean | React.Key, record: any) => {
                                                                return record.assignees?.includes(value.toString()) || false;
                                                            },
                                                            render: (assignees: string[]) => {
                                                                if (!assignees || assignees.length === 0) return <span>-</span>;

                                                                const displayAssignees = assignees.slice(0, 2);
                                                                const remainingCount = assignees.length - displayAssignees.length;

                                                                return (
                                                                    <span style={{ display: 'flex', flexWrap: 'nowrap', gap: '4px', alignItems: 'center', overflow: 'hidden' }}>
                                                                        {displayAssignees.map((assignee, index) => (
                                                                            <Tag
                                                                                key={index}
                                                                                style={{
                                                                                    margin: 0,
                                                                                    fontSize: '13px',
                                                                                    padding: '2px 6px',
                                                                                    height: '20px',
                                                                                    lineHeight: '16px',
                                                                                    backgroundColor: '#e6f7ff',
                                                                                    color: '#1890ff',
                                                                                    border: '1px solid #91d5ff',
                                                                                    flexShrink: 0,
                                                                                    whiteSpace: 'nowrap',
                                                                                    overflow: 'hidden',
                                                                                    textOverflow: 'ellipsis',
                                                                                    maxWidth: '80px'
                                                                                }}
                                                                            >
                                                                                {assignee}
                                                                            </Tag>
                                                                        ))}
                                                                        {remainingCount > 0 && (
                                                                            <Tooltip
                                                                                title={
                                                                                    <div>
                                                                                        {assignees.slice(2).map((assignee, index) => (
                                                                                            <div key={index} style={{ fontSize: '12px', marginBottom: '2px' }}>
                                                                                                {assignee}
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                }
                                                                                placement="top"
                                                                            >
                                                                                <Tag
                                                                                    style={{
                                                                                        margin: 0,
                                                                                        fontSize: '13px',
                                                                                        padding: '2px 6px',
                                                                                        height: '20px',
                                                                                        lineHeight: '16px',
                                                                                        cursor: 'pointer',
                                                                                        backgroundColor: '#f0f0f0',
                                                                                        color: '#666666',
                                                                                        border: '1px solid #d9d9d9',
                                                                                        flexShrink: 0,
                                                                                        whiteSpace: 'nowrap'
                                                                                    }}
                                                                                >
                                                                                    +{remainingCount}
                                                                                </Tag>
                                                                            </Tooltip>
                                                                        )}
                                                                    </span>
                                                                );
                                                            }
                                                        }
                                                    ]
                                                    : [
                                                        {
                                                            title: 'Assignees',
                                                            dataIndex: 'assignees',
                                                            key: 'assignees',
                                                            width: selectedTab === 'draft' ? 350 : 250,
                                                            ellipsis: { showTitle: false },
                                                            sorter: (a: any, b: any) => (a.assignees?.length || 0) - (b.assignees?.length || 0),
                                                            sortDirections: ['ascend', 'descend'] as any[],
                                                            filters: [
                                                                { text: 'Sarah Johnson', value: 'Sarah Johnson' },
                                                                { text: 'Mike Chen', value: 'Mike Chen' },
                                                                { text: 'Emma Davis', value: 'Emma Davis' },
                                                                { text: 'David Wilson', value: 'David Wilson' },
                                                                { text: 'Lisa Rodriguez', value: 'Lisa Rodriguez' },
                                                                { text: 'Alex Thompson', value: 'Alex Thompson' },
                                                                { text: 'Maria Garcia', value: 'Maria Garcia' },
                                                                { text: 'John Smith', value: 'John Smith' },
                                                                { text: 'Anna Lee', value: 'Anna Lee' },
                                                                { text: 'Robert Brown', value: 'Robert Brown' },
                                                                { text: 'Jennifer White', value: 'Jennifer White' },
                                                                { text: 'Dr. Michael Chang', value: 'Dr. Michael Chang' },
                                                                { text: 'Nurse Sarah Park', value: 'Nurse Sarah Park' },
                                                                { text: 'Carlos Mendez', value: 'Carlos Mendez' },
                                                                { text: 'Sophie Turner', value: 'Sophie Turner' },
                                                                { text: 'Ryan Adams', value: 'Ryan Adams' },
                                                                { text: 'Tom Anderson', value: 'Tom Anderson' },
                                                                { text: 'Jessica Kim', value: 'Jessica Kim' },
                                                                { text: 'Amanda Foster', value: 'Amanda Foster' },
                                                                { text: 'Daniel Lee', value: 'Daniel Lee' },
                                                                { text: 'Rachel Green', value: 'Rachel Green' },
                                                                { text: 'Kevin Martinez', value: 'Kevin Martinez' },
                                                                { text: 'Lisa Wang', value: 'Lisa Wang' },
                                                                { text: 'Mark Johnson', value: 'Mark Johnson' },
                                                                { text: 'Patricia Davis', value: 'Patricia Davis' },
                                                                { text: 'Steve Wilson', value: 'Steve Wilson' },
                                                                { text: 'Karen Brown', value: 'Karen Brown' }
                                                            ],
                                                            filterIcon: renderFilterIcon,
                                                            filterSearch: true,
                                                            filteredValue: tableFilters.assignees ? [tableFilters.assignees] : null,
                                                            onFilter: (value: boolean | React.Key, record: any) => {
                                                                return record.assignees?.includes(value.toString()) || false;
                                                            },
                                                            render: (assignees: string[]) => {
                                                                if (!assignees || assignees.length === 0) {
                                                                    return <span>-</span>;
                                                                }

                                                                const displayAssignees = assignees.slice(0, 3);
                                                                const remainingCount = assignees.length - 3;

                                                                return (
                                                                    <span style={{ display: 'flex', flexWrap: 'nowrap', gap: '4px', alignItems: 'center', overflow: 'hidden' }}>
                                                                        {displayAssignees.map((assignee, index) => (
                                                                            <Tag
                                                                                key={index}
                                                                                style={{
                                                                                    margin: 0,
                                                                                    fontSize: '13px',
                                                                                    padding: '2px 6px',
                                                                                    height: '20px',
                                                                                    lineHeight: '16px',
                                                                                    backgroundColor: index === 0 ? '#1890ff' : '#e6f7ff',
                                                                                    color: index === 0 ? '#ffffff' : '#1890ff',
                                                                                    border: index === 0 ? '1px solid #1890ff' : '1px solid #91d5ff',
                                                                                    flexShrink: 0,
                                                                                    whiteSpace: 'nowrap',
                                                                                    overflow: 'hidden',
                                                                                    textOverflow: 'ellipsis',
                                                                                    maxWidth: index === 0 ? '80px' : '60px'
                                                                                }}
                                                                            >
                                                                                {assignee}
                                                                            </Tag>
                                                                        ))}
                                                                        {remainingCount > 0 && (
                                                                            <Tooltip
                                                                                title={
                                                                                    <div>
                                                                                        {assignees.slice(3).map((assignee, index) => (
                                                                                            <div key={index} style={{ fontSize: '12px', marginBottom: '2px' }}>
                                                                                                {assignee}
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                }
                                                                                placement="top"
                                                                            >
                                                                                <Tag
                                                                                    style={{
                                                                                        margin: 0,
                                                                                        fontSize: '13px',
                                                                                        padding: '2px 6px',
                                                                                        height: '20px',
                                                                                        lineHeight: '16px',
                                                                                        cursor: 'pointer',
                                                                                        backgroundColor: '#f0f0f0',
                                                                                        color: '#666666',
                                                                                        border: '1px solid #d9d9d9',
                                                                                        flexShrink: 0,
                                                                                        whiteSpace: 'nowrap'
                                                                                    }}
                                                                                >
                                                                                    +{remainingCount}
                                                                                </Tag>
                                                                            </Tooltip>
                                                                        )}
                                                                    </span>
                                                                );
                                                            }
                                                        }
                                                    ]),
                                                // Status column for archived tab
                                                ...(selectedTab === 'archived' ? [{
                                                    title: 'Status',
                                                    dataIndex: 'archivedType',
                                                    key: 'archivedType',
                                                    width: 120,
                                                    align: 'left' as const,
                                                    ellipsis: { showTitle: false },
                                                    filters: [
                                                        { text: 'On-Hold', value: 'on-hold' },
                                                        { text: 'Deactivated', value: 'deactivated' }
                                                    ],
                                                    filterIcon: renderFilterIcon,
                                                    filterSearch: true,
                                                    filteredValue: tableFilters.archivedType ? [tableFilters.archivedType] : null,
                                                    onFilter: (value: boolean | React.Key, record: any) => record.archivedType === value,
                                                    render: (archivedType: string) => {
                                                        if (!archivedType) return <span style={{ textAlign: 'left', display: 'block' }}>-</span>;

                                                        const isOnHold = archivedType === 'on-hold';
                                                        return (
                                                            <Tag
                                                                style={{
                                                                    margin: 0,
                                                                    fontSize: '12px',
                                                                    padding: '4px 8px',
                                                                    height: '22px',
                                                                    lineHeight: '14px',
                                                                    backgroundColor: isOnHold ? '#fff7e6' : '#fff2f0',
                                                                    color: isOnHold ? '#d46b08' : '#cf1322',
                                                                    border: isOnHold ? '1px solid #ffd591' : '1px solid #ffccc7',
                                                                    borderRadius: '4px',
                                                                    fontWeight: '500',
                                                                    float: 'left'
                                                                }}
                                                            >
                                                                {isOnHold ? 'On-Hold' : 'Deactivated'}
                                                            </Tag>
                                                        );
                                                    }
                                                },
                                                {
                                                    title: 'Reason',
                                                    dataIndex: 'archiveReason',
                                                    key: 'archiveReason',
                                                    width: 200,
                                                    align: 'left' as const,
                                                    ellipsis: { showTitle: false },
                                                    sorter: (a: any, b: any) => (a.archiveReason || '').localeCompare(b.archiveReason || ''),
                                                    sortDirections: ['ascend', 'descend'] as any[],
                                                    render: (archiveReason: string, record: any) => {
                                                        if (!archiveReason) {
                                                            // Generate default reasons based on archivedType
                                                            const isOnHold = record.archivedType === 'on-hold';
                                                            const defaultReasons = isOnHold
                                                                ? ['Pending approval', 'Budget review', 'Technical issues', 'Resource constraints']
                                                                : ['Project completed', 'Scope change', 'Budget cuts', 'Strategic realignment'];

                                                            // Use project key to generate consistent mock reason
                                                            const projectKeyHash = record.key ? record.key.split('').reduce((a: number, b: string) => a + b.charCodeAt(0), 0) : 0;
                                                            const mockReason = defaultReasons[projectKeyHash % defaultReasons.length];

                                                            return (
                                                                <span style={{
                                                                    fontSize: '12px',
                                                                    color: '#666666',
                                                                    fontStyle: 'italic',
                                                                    textAlign: 'left',
                                                                    display: 'block'
                                                                }}>
                                                                    {mockReason}
                                                                </span>
                                                            );
                                                        }

                                                        return (
                                                            <span style={{
                                                                fontSize: '12px',
                                                                color: '#262626',
                                                                textAlign: 'left',
                                                                display: 'block'
                                                            }}>
                                                                {archiveReason}
                                                            </span>
                                                        );
                                                    }
                                                }] : []),
                                                // Stage column - not shown in completed tab
                                                ...(selectedTab !== 'completed' ? [{
                                                    title: (
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', width: '100%', minHeight: '24px' }}>
                                                            <span>Stage</span>
                                                            {Object.keys(tableFilters).some(key => key.startsWith('stage')) && (
                                                                <div style={{ position: 'absolute', right: 0 }}>
                                                                    <Tooltip title="Reset all stage filters">
                                                                        <Button
                                                                            type="link"
                                                                            size="small"
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                resetStageFilters();
                                                                            }}
                                                                            style={{
                                                                                padding: '0 4px',
                                                                                height: 'auto',
                                                                                lineHeight: 1,
                                                                                fontSize: '11px',
                                                                                color: colors.primary.main,
                                                                                fontWeight: '500'
                                                                            }}
                                                                        >
                                                                            Reset
                                                                        </Button>
                                                                    </Tooltip>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ),
                                                    key: 'stage',
                                                    width: 720, // 9 stages × 80px each
                                                    children: [
                                                        {
                                                            title: renderColumnTitle('Tech Survey', 'Technical Site Survey'),
                                                            dataIndex: 'stage1',
                                                            key: 'stage1',
                                                            width: 80,
                                                            align: 'center' as const,
                                                            filters: stageFilterOptions,
                                                            filterIcon: renderFilterIcon,
                                                            filterMultiple: false,
                                                            filteredValue: tableFilters.stage1 ? [tableFilters.stage1] : null,
                                                            render: (_: any, record: any) => {
                                                                const stageData = record.stages?.['technical-site-survey'] || { progress: 0, isCompleted: false, isDelayed: false };
                                                                const isNA = stageData === 'na' || stageData === 'not-applicable' || stageData?.isNA === true || stageData?.status === 'na';
                                                                                                                                return (
                                                                    <ProgressRing
                                                                        completionPercentage={stageData.progress || 0}
                                                                        isCompleted={stageData.isCompleted}
                                                                        isDelayed={stageData.isDelayed}
                                                                        isNA={isNA}
                                                                    />
                                                                );
                                                            }
                                                        },
                                                        {
                                                            title: renderColumnTitle('Prelim Quote', 'Preliminary Quotation'),
                                                            dataIndex: 'stage2',
                                                            key: 'stage2',
                                                            width: 80,
                                                            align: 'center' as const,
                                                            filters: stageFilterOptions,
                                                            filterIcon: renderFilterIcon,
                                                            filterMultiple: false,
                                                            filteredValue: tableFilters.stage2 ? [tableFilters.stage2] : null,
                                                            render: (_: any, record: any) => {
                                                                const stageData = record.stages?.['preliminary-quotation'] || { progress: 0, isCompleted: false, isDelayed: false };
                                                                const isNA = stageData === 'na' || stageData === 'not-applicable' || stageData?.isNA === true || stageData?.status === 'na';
                                                                                                                                return (
                                                                    <ProgressRing
                                                                        completionPercentage={stageData.progress || 0}
                                                                        isCompleted={stageData.isCompleted}
                                                                        isDelayed={stageData.isDelayed}
                                                                        isNA={isNA}
                                                                    />
                                                                );
                                                            }
                                                        },
                                                        {
                                                            title: renderColumnTitle('Exec Design', 'Executive Design'),
                                                            dataIndex: 'stage3',
                                                            key: 'stage3',
                                                            width: 80,
                                                            align: 'center' as const,
                                                            filters: stageFilterOptions,
                                                            filterIcon: renderFilterIcon,
                                                            filterMultiple: false,
                                                            filteredValue: tableFilters.stage3 ? [tableFilters.stage3] : null,
                                                            render: (_: any, record: any) => {
                                                                const stageData = record.stages?.['executive-design'] || { progress: 0, isCompleted: false, isDelayed: false };
                                                                const isNA = stageData === 'na' || stageData === 'not-applicable' || stageData?.isNA === true || stageData?.status === 'na';
                                                                                                                                return (
                                                                    <ProgressRing
                                                                        completionPercentage={stageData.progress || 0}
                                                                        isCompleted={stageData.isCompleted}
                                                                        isDelayed={stageData.isDelayed}
                                                                        isNA={isNA}
                                                                    />
                                                                );
                                                            }
                                                        },
                                                        {
                                                            title: renderColumnTitle('Quotation'),
                                                            dataIndex: 'stage4',
                                                            key: 'stage4',
                                                            width: 80,
                                                            align: 'center' as const,
                                                            filters: stageFilterOptions,
                                                            filterIcon: renderFilterIcon,
                                                            filterMultiple: false,
                                                            filteredValue: tableFilters.stage4 ? [tableFilters.stage4] : null,
                                                            render: (_: any, record: any) => {
                                                                const stageData = record.stages?.['quotation'] || { progress: 0, isCompleted: false, isDelayed: false };
                                                                const isNA = stageData === 'na' || stageData === 'not-applicable' || stageData?.isNA === true || stageData?.status === 'na';
                                                                                                                                return (
                                                                    <ProgressRing
                                                                        completionPercentage={stageData.progress || 0}
                                                                        isCompleted={stageData.isCompleted}
                                                                        isDelayed={stageData.isDelayed}
                                                                        isNA={isNA}
                                                                    />
                                                                );
                                                            }
                                                        },
                                                        {
                                                            title: renderColumnTitle('Permitting'),
                                                            dataIndex: 'stage5',
                                                            key: 'stage5',
                                                            width: 80,
                                                            align: 'center' as const,
                                                            filters: stageFilterOptions,
                                                            filterIcon: renderFilterIcon,
                                                            filterMultiple: false,
                                                            filteredValue: tableFilters.stage5 ? [tableFilters.stage5] : null,
                                                            render: (_: any, record: any) => {
                                                                const stageData = record.stages?.['permitting'] || { progress: 0, isCompleted: false, isDelayed: false };
                                                                const isNA = stageData === 'na' || stageData === 'not-applicable' || stageData?.isNA === true || stageData?.status === 'na';
                                                                                                                                return (
                                                                    <ProgressRing
                                                                        completionPercentage={stageData.progress || 0}
                                                                        isCompleted={stageData.isCompleted}
                                                                        isDelayed={stageData.isDelayed}
                                                                        isNA={isNA}
                                                                    />
                                                                );
                                                            }
                                                        },
                                                        {
                                                            title: renderColumnTitle('Install Plan', 'Installation Planning'),
                                                            dataIndex: 'stage6',
                                                            key: 'stage6',
                                                            width: 80,
                                                            align: 'center' as const,
                                                            filters: stageFilterOptions,
                                                            filterIcon: renderFilterIcon,
                                                            filterMultiple: false,
                                                            filteredValue: tableFilters.stage6 ? [tableFilters.stage6] : null,
                                                            render: (_: any, record: any) => {
                                                                const stageData = record.stages?.['installation-planning'] || { progress: 0, isCompleted: false, isDelayed: false };
                                                                const isNA = stageData === 'na' || stageData === 'not-applicable' || stageData?.isNA === true || stageData?.status === 'na';
                                                                                                                                return (
                                                                    <ProgressRing
                                                                        completionPercentage={stageData.progress || 0}
                                                                        isCompleted={stageData.isCompleted}
                                                                        isDelayed={stageData.isDelayed}
                                                                        isNA={isNA}
                                                                    />
                                                                );
                                                            }
                                                        },
                                                        {
                                                            title: renderColumnTitle('Installation'),
                                                            dataIndex: 'stage7',
                                                            key: 'stage7',
                                                            width: 80,
                                                            align: 'center' as const,
                                                            filters: stageFilterOptions,
                                                            filterIcon: renderFilterIcon,
                                                            filterMultiple: false,
                                                            filteredValue: tableFilters.stage7 ? [tableFilters.stage7] : null,
                                                            render: (_: any, record: any) => {
                                                                const stageData = record.stages?.['installation'] || { progress: 0, isCompleted: false, isDelayed: false };
                                                                const isNA = stageData === 'na' || stageData === 'not-applicable' || stageData?.isNA === true || stageData?.status === 'na';
                                                                                                                                return (
                                                                    <ProgressRing
                                                                        completionPercentage={stageData.progress || 0}
                                                                        isCompleted={stageData.isCompleted}
                                                                        isDelayed={stageData.isDelayed}
                                                                        isNA={isNA}
                                                                    />
                                                                );
                                                            }
                                                        },
                                                        {
                                                            title: renderColumnTitle('Grid Wait', 'Grid Connection Waiting'),
                                                            dataIndex: 'stage8',
                                                            key: 'stage8',
                                                            width: 80,
                                                            align: 'center' as const,
                                                            filters: stageFilterOptions,
                                                            filterIcon: renderFilterIcon,
                                                            filterMultiple: false,
                                                            filteredValue: tableFilters.stage8 ? [tableFilters.stage8] : null,
                                                            render: (_: any, record: any) => {
                                                                const stageData = record.stages?.['grid-connection-waiting'] || { progress: 0, isCompleted: false, isDelayed: false };
                                                                const isNA = stageData === 'na' || stageData === 'not-applicable' || stageData?.isNA === true || stageData?.status === 'na';
                                                                                                                                return (
                                                                    <ProgressRing
                                                                        completionPercentage={stageData.progress || 0}
                                                                        isCompleted={stageData.isCompleted}
                                                                        isDelayed={stageData.isDelayed}
                                                                        isNA={isNA}
                                                                    />
                                                                );
                                                            }
                                                        },
                                                        {
                                                            title: renderColumnTitle('Commissioning'),
                                                            dataIndex: 'stage9',
                                                            key: 'stage9',
                                                            width: 80,
                                                            align: 'center' as const,
                                                            filters: stageFilterOptions,
                                                            filterIcon: renderFilterIcon,
                                                            filterMultiple: false,
                                                            filteredValue: tableFilters.stage9 ? [tableFilters.stage9] : null,
                                                            render: (_: any, record: any) => {
                                                                const stageData = record.stages?.['commissioning'] || { progress: 0, isCompleted: false, isDelayed: false };
                                                                const isNA = stageData === 'na' || stageData === 'not-applicable' || stageData?.isNA === true || stageData?.status === 'na';
                                                                                                                                return (
                                                                    <ProgressRing
                                                                        completionPercentage={stageData.progress || 0}
                                                                        isCompleted={stageData.isCompleted}
                                                                        isDelayed={stageData.isDelayed}
                                                                        isNA={isNA}
                                                                    />
                                                                );
                                                            }
                                                        },
                                                    ]
                                                }] : []),
                                                {
                                                    title: (
                                                        <Tooltip title="Project delay days">
                                                            <div style={{
                                                                fontSize: '13px',
                                                                fontWeight: 'bold',
                                                                whiteSpace: 'nowrap',
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis',
                                                                color: '#262626'
                                                            }}>
                                                                Project delay days
                                                            </div>
                                                        </Tooltip>
                                                    ),
                                                    key: 'projectDelayDays',
                                                    width: 190,
                                                    ellipsis: { showTitle: false },
                                                    sorter: (a: any, b: any) => {
                                                        const getDelayDays = (p: any) => {
                                                            if (!p.plannedEnd) return -1;
                                                            const end = new Date(p.plannedEnd).getTime();
                                                            const actual = p.actualEnd ? new Date(p.actualEnd).getTime() : new Date().getTime();
                                                            const delayMs = actual - end;
                                                            if (delayMs <= 0) return 0;
                                                            return Math.ceil(delayMs / (1000 * 60 * 60 * 24));
                                                        };
                                                        return getDelayDays(a) - getDelayDays(b);
                                                    },
                                                    filterDropdown: (props: any) => <NumberFilterDropdown {...props} title="Project Delay Days" />,
                                                    onFilter: (value: any, record: any) => {
                                                        if (!record.plannedEnd) return false;
                                                        const end = new Date(record.plannedEnd).getTime();
                                                        const actual = record.actualEnd ? new Date(record.actualEnd).getTime() : new Date().getTime();
                                                        const delayMs = actual - end;
                                                        const days = delayMs <= 0 ? 0 : Math.ceil(delayMs / (1000 * 60 * 60 * 24));
                                                        return days >= value.min && days <= value.max;
                                                    },
                                                    sortDirections: ['ascend', 'descend'] as any[],
                                                    render: (_: any, record: any) => {
                                                        if (!record.plannedEnd) return <span style={{ color: '#bfbfbf', fontSize: '13px' }}>N/A</span>;
                                                        const end = new Date(record.plannedEnd).getTime();
                                                        const actual = record.actualEnd ? new Date(record.actualEnd).getTime() : new Date().getTime();
                                                        const delayMs = actual - end;
                                                        if (delayMs <= 0) return <span style={{ color: '#52c41a', fontSize: '13px' }}>0 days</span>;
                                                        const days = Math.ceil(delayMs / (1000 * 60 * 60 * 24));
                                                        return <span style={{ color: '#ff4d4f', fontWeight: 600, fontSize: '13px' }}>{days} {days === 1 ? 'day' : 'days'}</span>;
                                                    }
                                                },
                                                {
                                                    title: 'DSO Appln. Status',
                                                    key: 'dsoStatus',
                                                    width: 140,
                                                    align: 'left' as const,
                                                    render: (text: string, record: any) => renderDsoStatus(record)
                                                },
                                                // Finance Status column - only for in-progress and completed tabs
                                                ...(selectedTab === 'in-progress' || selectedTab === 'completed' ? [{
                                                    title: 'Finance Status',
                                                    dataIndex: 'financeStatus',
                                                    key: 'financeStatus',
                                                    width: 140,
                                                    ellipsis: { showTitle: false },
                                                    filters: [
                                                        { text: 'On Budget', value: 'on-budget' },
                                                        { text: 'Over Budget', value: 'over-budget' }
                                                    ],
                                                    filterIcon: renderFilterIcon,
                                                    filterSearch: false,
                                                    filteredValue: tableFilters.financeStatus ? [tableFilters.financeStatus] : null,
                                                    onFilter: (value: boolean | React.Key, record: any) => {
                                                        const totalBudget = record.totalBudget || 0;
                                                        const actualSpent = record.actualSpent || 0;
                                                        const isOverBudget = actualSpent > totalBudget;
                                                        if (value === 'on-budget') return !isOverBudget;
                                                        if (value === 'over-budget') return isOverBudget;
                                                        return true;
                                                    },
                                                    render: (_: any, record: any) => {
                                                        const totalBudget = record.totalBudget || 0;
                                                        const actualSpent = record.actualSpent || 0;
                                                        const isOverBudget = actualSpent > totalBudget;
                                                        const formatCurrency = (amount: number) => {
                                                            return new Intl.NumberFormat('en-IN', {
                                                                style: 'currency',
                                                                currency: 'INR',
                                                                maximumFractionDigits: 0
                                                            }).format(amount);
                                                        };

                                                        return (
                                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap' }}>
                                                                <Tag
                                                                    style={{
                                                                        margin: 0,
                                                                        fontSize: '13px',
                                                                        padding: '2px 8px',
                                                                        height: '22px',
                                                                        lineHeight: '18px',
                                                                        backgroundColor: isOverBudget ? '#fff1f0' : '#f6ffed',
                                                                        color: isOverBudget ? '#cf1322' : '#389e0d',
                                                                        border: `1px solid ${isOverBudget ? '#ffccc7' : '#b7eb8f'}`,
                                                                        cursor: 'pointer'
                                                                    }}
                                                                >
                                                                    {isOverBudget ? 'Over Budget' : 'On Budget'}
                                                                </Tag>
                                                                <Tooltip
                                                                    title={
                                                                        <div style={{ maxWidth: '320px' }}>
                                                                            <div style={{
                                                                                color: '#666',
                                                                                fontSize: '13px',
                                                                                padding: '8px',
                                                                                backgroundColor: '#f8f9fa',
                                                                                borderRadius: '4px',
                                                                                border: '1px solid #e9ecef'
                                                                            }}>
                                                                                <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333', fontSize: '13px' }}>
                                                                                    Budget Details
                                                                                </div>
                                                                                <div style={{
                                                                                    marginBottom: '4px',
                                                                                    padding: '4px',
                                                                                    backgroundColor: 'white',
                                                                                    borderRadius: '3px',
                                                                                    border: '1px solid #e9ecef'
                                                                                }}>
                                                                                    <div style={{ fontSize: '12px', lineHeight: '1.3' }}>
                                                                                        <div><strong>Total Budget:</strong> {formatCurrency(totalBudget)}</div>
                                                                                        <div><strong>Actual Spent:</strong> {formatCurrency(actualSpent)}</div>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    }
                                                                    placement="right"
                                                                    overlayStyle={{ maxWidth: '320px' }}
                                                                >
                                                                    <span
                                                                        style={{
                                                                            display: 'inline-block',
                                                                            width: '14px',
                                                                            height: '14px',
                                                                            borderRadius: '50%',
                                                                            border: '1px solid #d9d9d9',
                                                                            backgroundColor: '#f5f5f5',
                                                                            fontSize: '9px',
                                                                            color: '#666666',
                                                                            cursor: 'pointer',
                                                                            textAlign: 'center',
                                                                            lineHeight: '14px',
                                                                            fontWeight: 'bold',
                                                                            flexShrink: 0
                                                                        }}
                                                                    >
                                                                        i
                                                                    </span>
                                                                </Tooltip>
                                                            </span>
                                                        );
                                                    }
                                                }] : []),
                                                ...(selectedTab === 'archived'
                                                    ? [{
                                                        title: 'Archived Date',
                                                        dataIndex: 'archivedDate',
                                                        key: 'archivedDate',
                                                        width: 160,
                                                        ellipsis: { showTitle: false },
                                                        fixed: 'right' as const,
                                                        sorter: (a: any, b: any) => {
                                                            const getDate = (record: any) => {
                                                                const baseDate = record.archivedDate || record.actualEnd || record.fcDate;
                                                                if (!baseDate) return 0;
                                                                const time = new Date(baseDate).getTime();
                                                                return Number.isNaN(time) ? 0 : time;
                                                            };
                                                            return getDate(a) - getDate(b);
                                                        },
                                                        sortDirections: ['ascend', 'descend'] as any[],
                                                        filteredValue: tableFilters.archivedDate ? [tableFilters.archivedDate] : null,
                                                        filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                                                            <div style={{ padding: 8 }}>
                                                                <DatePicker.RangePicker
                                                                    style={{ marginBottom: 8, display: 'flex', width: '280px' }}
                                                                    onChange={(dates) => {
                                                                        if (!dates) {
                                                                            setSelectedKeys([]);
                                                                            confirm({ closeDropdown: false });
                                                                            return;
                                                                        }
                                                                        const [start, end] = dates;
                                                                        if (!start || !end) {
                                                                            setSelectedKeys([]);
                                                                            confirm({ closeDropdown: false });
                                                                            return;
                                                                        }
                                                                        setSelectedKeys([JSON.stringify({
                                                                            start: start.startOf('day').toISOString(),
                                                                            end: end.endOf('day').toISOString()
                                                                        })]);
                                                                        confirm({ closeDropdown: false });
                                                                    }}
                                                                />
                                                                <Space>
                                                                    <Button
                                                                        type="link"
                                                                        size="small"
                                                                        onClick={() => {
                                                                            clearFilters?.();
                                                                            confirm();
                                                                        }}
                                                                    >
                                                                        Reset
                                                                    </Button>
                                                                </Space>
                                                            </div>
                                                        ),
                                                        filterIcon: (filtered: boolean) => (
                                                            <FontAwesomeIcon icon={faCalendar} style={{ color: filtered ? colors.primary.main : undefined }} />
                                                        ),
                                                        onFilter: (value: boolean | React.Key, record: any) => {
                                                            if (!value) return true;
                                                            const raw = String(value);
                                                            let range: { start: string; end: string } | null = null;
                                                            try {
                                                                range = JSON.parse(raw);
                                                            } catch {
                                                                return true;
                                                            }
                                                            const baseDate = record.archivedDate || record.actualEnd || record.fcDate;
                                                            if (!range || !baseDate) return false;
                                                            const time = new Date(baseDate).getTime();
                                                            const startTime = new Date(range.start).getTime();
                                                            const endTime = new Date(range.end).getTime();
                                                            if (Number.isNaN(time) || Number.isNaN(startTime) || Number.isNaN(endTime)) return false;
                                                            return time >= startTime && time <= endTime;
                                                        },
                                                        render: (_: any, record: any) => {
                                                            const baseDate = record.archivedDate || record.actualEnd || record.fcDate;
                                                            if (!baseDate) return <span>-</span>;
                                                            const date = new Date(baseDate);
                                                            if (Number.isNaN(date.getTime())) return <span>-</span>;
                                                            const formatted = dayjs(date).format('D MMM YYYY');
                                                            return (
                                                                <span>{formatted}</span>
                                                            );
                                                        }
                                                    }]
                                                    : []),
                                                {
                                                    title: 'Progress Forecast',
                                                    dataIndex: 'progress',
                                                    key: 'progress',
                                                    width: 120,
                                                    ellipsis: { showTitle: false },
                                                    fixed: 'right' as const,
                                                    sorter: (a: any, b: any) => (a.progress || 0) - (b.progress || 0),
                                                    sortDirections: ['ascend', 'descend'] as any[],
                                                    render: (_: any, record: any) => {
                                                        // Calculate progress based on FC date
                                                        let progressPercent = record.progress || 0;

                                                        const stageKeys = [
                                                            'technical-site-survey',
                                                            'preliminary-quotation',
                                                            'executive-design',
                                                            'quotation',
                                                            'permitting',
                                                            'installation-planning',
                                                            'installation',
                                                            'grid-connection-waiting',
                                                            'commissioning'
                                                        ];

                                                        if (record.stages) {
                                                            let totalStageProgress = 0;
                                                            stageKeys.forEach(key => {
                                                                const stage = record.stages[key];
                                                                if (stage) {
                                                                    totalStageProgress += stage.progress || 0;
                                                                }
                                                            });
                                                            progressPercent = Math.round(totalStageProgress / stageKeys.length);
                                                        }

                                                        return (
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '120px' }}>
                                                                <div style={{ 
                                                                    flex: 1, 
                                                                    height: '8px', 
                                                                    backgroundColor: '#f0f0f0', 
                                                                    borderRadius: '4px', 
                                                                    overflow: 'hidden' 
                                                                }}>
                                                                    <div style={{ 
                                                                        width: `${progressPercent}%`, 
                                                                        height: '100%', 
                                                                        backgroundColor: '#1890ff', 
                                                                        borderRadius: '4px' 
                                                                    }} />
                                                                </div>
                                                                <span style={{ fontSize: '12px', color: '#666', minWidth: '30px', textAlign: 'left' }}>
                                                                    {Math.round(progressPercent)}%
                                                                </span>
                                                            </div>
                                                        );
                                                    }
                                                },
                                                ...(selectedTab === 'in-progress' || selectedTab === 'completed' ? [{
                                                    title: (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', width: '100%' }}>
                                                            <Dropdown
                                                                menu={{
                                                                    items: [
                                                                        {
                                                                            key: 'ratio',
                                                                            label: 'Sort by Ratio',
                                                                            onClick: () => setLiveChargerSortType('ratio')
                                                                        },
                                                                        {
                                                                            key: 'liveDate',
                                                                            label: 'Sort by Live Date',
                                                                            onClick: () => setLiveChargerSortType('liveDate')
                                                                        },
                                                                        {
                                                                            key: 'totalChargers',
                                                                            label: 'Sort by Assigned Chargers',
                                                                            onClick: () => setLiveChargerSortType('totalChargers')
                                                                        },
                                                                        {
                                                                            key: 'liveChargers',
                                                                            label: 'Sort by Live Chargers',
                                                                            onClick: () => setLiveChargerSortType('liveChargers')
                                                                        }
                                                                    ]
                                                                }}
                                                                trigger={['click']}
                                                                placement="bottomRight"
                                                                overlayStyle={{ zIndex: 1000 }}
                                                            >
                                                                <div
                                                                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', flex: 1 }}
                                                                    onClick={(e) => e.stopPropagation()}
                                                                >
                                                                    <span style={{ whiteSpace: 'nowrap' }}>Live Charger</span>
                                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0px', height: '16px', justifyContent: 'center' }}>
                                                                        <FontAwesomeIcon icon={faCaretUp} style={{ fontSize: '10px', color: liveChargerSortType !== 'ratio' ? colors.primary.main : '#bfbfbf', lineHeight: '1', marginBottom: '-2px' }} />
                                                                        <FontAwesomeIcon icon={faCaretDown} style={{ fontSize: '10px', color: '#bfbfbf', lineHeight: '1', marginTop: '-2px' }} />
                                                                    </div>
                                                                </div>
                                                            </Dropdown>
                                                            <Popover
                                                                 content={
                                                                     <div style={{ padding: '8px', width: '280px' }}>
                                                                         <div style={{ marginBottom: '12px' }}>
                                                                             <div style={{ fontWeight: 500, marginBottom: '4px', fontSize: '12px' }}>Filter by Status</div>
                                                                             <Select
                                                                                 style={{ width: '100%' }}
                                                                                 placeholder="Select status"
                                                                                 allowClear
                                                                                 value={tableFilters.liveChargerStatus}
                                                                                 onChange={(val) => setTableFilters(prev => ({ ...prev, liveChargerStatus: val }))}
                                                                                 options={LIVE_CHARGER_STATUS_OPTIONS}
                                                                             />
                                                                         </div>
                                                                         <div>
                                                                             <div style={{ fontWeight: 500, marginBottom: '4px', fontSize: '12px' }}>Filter by Live Date</div>
                                                                             <DatePicker.RangePicker
                                                                                 style={{ width: '100%' }}
                                                                                 onChange={(dates) => setTableFilters(prev => ({ ...prev, liveChargerDateRange: dates }))}
                                                                             />
                                                                         </div>
                                                                         <div style={{ marginTop: '12px', textAlign: 'right' }}>
                                                                             <Button size="small" onClick={() => setTableFilters(prev => ({ ...prev, liveChargerStatus: undefined, liveChargerDateRange: undefined }))}>
                                                                                 Reset Filters
                                                                             </Button>
                                                                         </div>
                                                                     </div>
                                                                 }
                                                                 title={<span style={{ fontSize: '13px', fontWeight: 600 }}>Live Charger Filters</span>}
                                                                 trigger="click"
                                                                 placement="bottomRight"
                                                            >
                                                                <FilterFilled 
                                                                    style={{ 
                                                                        fontSize: '11px', 
                                                                        cursor: 'pointer',
                                                                        color: (tableFilters.liveChargerStatus || tableFilters.liveChargerDateRange) ? colors.primary.main : '#bfbfbf',
                                                                        marginLeft: '4px'
                                                                    }} 
                                                                />
                                                            </Popover>
                                                        </div>
                                                    ),
                                                    dataIndex: 'chargers',
                                                    key: 'liveCharger',
                                                    width: 150,
                                                    align: 'center' as const,
                                                    ellipsis: { showTitle: false },
                                                    fixed: 'right' as const,

                                                    render: (chargers: any[], record: any) => {
                                                        if (!chargers || chargers.length === 0) {
                                                            return <span style={{ fontSize: '12px', color: '#999' }}>-</span>;
                                                        }

                                                        // Archived projects cannot have live chargers
                                                        if (record.lifecycleStatus === 'archived') {
                                                            return <span style={{ fontSize: '12px', color: '#999' }}>-</span>;
                                                        }

                                                        // Calculate total chargers using the same logic as the Charger column
                                                        const totalChargers = chargers.reduce((sum: number, c: any) => {
                                                            const type = c.type.toUpperCase();
                                                            // Only include AC and DC types (same as Charger column)
                                                            if (type === 'AC' || type === 'DC') {
                                                                return sum + c.count;
                                                            }
                                                            return sum;
                                                        }, 0);

                                                        if (totalChargers === 0) {
                                                            return <span style={{ fontSize: '12px', color: '#999' }}>-</span>;
                                                        }

                                                        // Calculate live chargers based on stage progress
                                                        let liveChargers = 0;

                                                        // Calculate progress based on stages (same logic as Progress FC column)
                                                        const stageKeys = [
                                                            'technical-site-survey',
                                                            'preliminary-quotation',
                                                            'executive-design',
                                                            'quotation',
                                                            'permitting',
                                                            'installation-planning',
                                                            'installation',
                                                            'grid-connection-waiting',
                                                            'commissioning'
                                                        ];

                                                        let progressPercent = 0;
                                                        if (record.stages) {
                                                            let totalStageProgress = 0;
                                                            stageKeys.forEach(key => {
                                                                const stage = record.stages[key];
                                                                if (stage) {
                                                                    totalStageProgress += stage.progress || 0;
                                                                }
                                                            });
                                                            progressPercent = totalStageProgress / stageKeys.length;
                                                        } else {
                                                            progressPercent = record.progress || 0;
                                                        }

                                                        // Calculate live chargers based on calculated progress percentage
                                                        liveChargers = Math.floor(totalChargers * (progressPercent / 100));

                                                        // For completed projects, all chargers are live
                                                        if (record.lifecycleStatus === 'completed' || selectedTab === 'completed') {
                                                            liveChargers = totalChargers;
                                                        }

                                                        // Generate live charger details based on FC date
                                                        const liveChargerDetails = chargers.slice(0, liveChargers).map((charger, index) => {
                                                            // Calculate live date based on FC date and progress
                                                            let liveDate = dayjs();
                                                            if (record.fcDate && record.plannedStart) {
                                                                const fcDate = dayjs(record.fcDate);
                                                                const plannedStart = dayjs(record.plannedStart);
                                                                const totalDays = fcDate.diff(plannedStart, 'day');
                                                                // Distribute live dates evenly from planned start to FC date
                                                                const chargerProgress = (index + 1) / liveChargers;
                                                                liveDate = plannedStart.add(totalDays * chargerProgress, 'day');
                                                            } else {
                                                                // Fallback: random date in past 30 days
                                                                liveDate = dayjs(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
                                                            }

                                                            return {
                                                                cpid: `CPID${String(record.key || index).padStart(3, '0')}`,
                                                                make: charger.make || 'ABB',
                                                                model: charger.model || 'Terra 184',
                                                                liveDate: liveDate.format('D MMM YYYY')
                                                            };
                                                        });

                                                        return (
                                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center', flexWrap: 'nowrap', whiteSpace: 'nowrap' }}>
                                                                <span style={{ 
                                                                    backgroundColor: '#f5f5f5', 
                                                                    color: '#595959', 
                                                                    padding: '2px 8px', 
                                                                    borderRadius: '4px', 
                                                                    border: '1px solid #d9d9d9',
                                                                    fontSize: '12px',
                                                                    fontWeight: 500,
                                                                    minWidth: '45px',
                                                                    display: 'inline-block',
                                                                    textAlign: 'center'
                                                                }}>
                                                                    {liveChargers}/{totalChargers}
                                                                </span>
                                                                <Tooltip
                                                                    title={
                                                                        <div style={{ maxWidth: '320px' }}>
                                                                            <div style={{
                                                                                color: '#666',
                                                                                fontSize: '13px',
                                                                                padding: '8px',
                                                                                backgroundColor: '#f8f9fa',
                                                                                borderRadius: '4px',
                                                                                border: '1px solid #e9ecef'
                                                                            }}>
                                                                                <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333', fontSize: '13px' }}>
                                                                                    Live Charger Details
                                                                                </div>
                                                                                {liveChargerDetails.map((charger, index) => (
                                                                                    <div key={index} style={{
                                                                                        marginBottom: '4px',
                                                                                        padding: '4px',
                                                                                        backgroundColor: 'white',
                                                                                        borderRadius: '3px',
                                                                                        border: '1px solid #e9ecef'
                                                                                    }}>
                                                                                        <div style={{ fontSize: '12px', lineHeight: '1.3' }}>
                                                                                            <div><strong>CPID:</strong> {charger.cpid}</div>
                                                                                            <div><strong>Make:</strong> {charger.make}</div>
                                                                                            <div><strong>Model:</strong> {charger.model}</div>
                                                                                            <div><strong>Live Date:</strong> {charger.liveDate}</div>
                                                                                        </div>
                                                                                    </div>
                                                                                ))}
                                                                                <div style={{
                                                                                    marginTop: '6px',
                                                                                    paddingTop: '4px',
                                                                                    borderTop: '1px solid #e9ecef',
                                                                                    fontWeight: 'bold',
                                                                                    color: '#333',
                                                                                    fontSize: '13px'
                                                                                }}>
                                                                                    Total: {liveChargers} live chargers
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    }
                                                                    placement="right"
                                                                    overlayStyle={{ maxWidth: '320px' }}
                                                                >
                                                                    <span
                                                                        style={{
                                                                            display: 'inline-block',
                                                                            width: '14px',
                                                                            height: '14px',
                                                                            borderRadius: '50%',
                                                                            border: '1px solid #d9d9d9',
                                                                            backgroundColor: '#f5f5f5',
                                                                            fontSize: '9px',
                                                                            color: '#666666',
                                                                            cursor: 'pointer',
                                                                            textAlign: 'center',
                                                                            lineHeight: '14px',
                                                                            fontWeight: 'bold',
                                                                            flexShrink: 0
                                                                        }}
                                                                    >
                                                                        i
                                                                    </span>
                                                                </Tooltip>
                                                            </span>
                                                        );
                                                    }
                                                }] : []),
                                                {
                                                    title: (
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', width: '100%' }}>
                                                            <span>Forecast</span>
                                                            <Tooltip
                                                                title="Forecast - The most recent estimated completion date for this project"
                                                                placement="top"
                                                            >
                                                                <FontAwesomeIcon icon={faCircleInfo}
                                                                    style={{
                                                                        fontSize: '12px',
                                                                        color: '#8c8c8c',
                                                                        cursor: 'pointer'
                                                                    }}
                                                                />
                                                            </Tooltip>
                                                        </div>
                                                    ),
                                                    key: 'fc',
                                                    width: 180 * (1 + promotedMilestoneFCColumns.length),
                                                    onHeaderCell: () => ({
                                                        style: {
                                                            width: 180 * (1 + promotedMilestoneFCColumns.length),
                                                            minWidth: 180 * (1 + promotedMilestoneFCColumns.length),
                                                            textAlign: 'center' as const
                                                        }
                                                    }),
                                                    children: [
                                                        {
                                                            title: 'Project End Date Forecast',
                                                            dataIndex: 'fcDate',
                                                            key: 'fcProjectEndDate',
                                                            width: 180,
                                                            ellipsis: { showTitle: false },
                                                            sorter: (a: any, b: any) => new Date(a.fcDate || 0).getTime() - new Date(b.fcDate || 0).getTime(),
                                                            sortDirections: ['ascend', 'descend'] as any[],
                                                            filteredValue: tableFilters.fcProjectEndDate ? [tableFilters.fcProjectEndDate] : null,
                                                            filterDropdown: ({ setSelectedKeys, confirm, clearFilters }: any) => (
                                                                <div style={{ padding: 8 }}>
                                                                    <DatePicker.RangePicker
                                                                    style={{ marginBottom: 8, display: 'flex', width: '280px' }}
                                                                        onChange={(dates) => {
                                                                            if (!dates) {
                                                                                setSelectedKeys([]);
                                                                                confirm({ closeDropdown: false });
                                                                                return;
                                                                            }
                                                                            const [start, end] = dates;
                                                                            if (!start || !end) {
                                                                                setSelectedKeys([]);
                                                                                confirm({ closeDropdown: false });
                                                                                return;
                                                                            }
                                                                            setSelectedKeys([JSON.stringify({
                                                                                start: start.startOf('day').toISOString(),
                                                                                end: end.endOf('day').toISOString()
                                                                            })]);
                                                                            confirm({ closeDropdown: false });
                                                                        }}
                                                                    />
                                                                    <Space>
                                                                        <Button
                                                                            type="link"
                                                                            size="small"
                                                                            onClick={() => {
                                                                                clearFilters?.();
                                                                                confirm();
                                                                            }}
                                                                        >
                                                                            Reset
                                                                        </Button>
                                                                    </Space>
                                                                </div>
                                                            ),
                                                            filterIcon: (filtered: boolean) => (
                                                                <FontAwesomeIcon icon={faCalendar} style={{ color: filtered ? colors.primary.main : undefined }} />
                                                            ),
                                                            onFilter: (value: boolean | React.Key, record: any) => {
                                                                if (!value) return true;
                                                                const raw = String(value);
                                                                let range: { start: string; end: string } | null = null;
                                                                try {
                                                                    range = JSON.parse(raw);
                                                                } catch {
                                                                    return true;
                                                                }
                                                                if (!range || !record.fcDate) return false;
                                                                const time = new Date(record.fcDate).getTime();
                                                                const startTime = new Date(range.start).getTime();
                                                                const endTime = new Date(range.end).getTime();
                                                                if (Number.isNaN(time) || Number.isNaN(startTime) || Number.isNaN(endTime)) return false;
                                                                return time >= startTime && time <= endTime;
                                                            },
                                                            render: (_: any, record: any) => {
                                                                const fcDate = record.fcDate || '2020-11-08';
                                                                const fcVersion = record.fcVersion || 1;

                                                                return (
                                                                    <span className="fc-column-content" style={{ display: 'flex', flexWrap: 'nowrap', gap: '4px', alignItems: 'center', overflow: 'hidden' }}>
                                                                        <div
                                                                            onClick={(e) => e.stopPropagation()}
                                                                            onMouseDown={(e) => e.stopPropagation()}
                                                                            onFocus={(e) => e.stopPropagation()}
                                                                            style={{ display: 'inline-block' }}
                                                                        >
                                                                            <DatePicker
                                                                                value={dayjs(fcDate)}
                                                                                format="D MMM YYYY"
                                                                                size="small"
                                                                                suffixIcon={null}
                                                                                allowClear={false}
                                                                                style={{
                                                                                    border: 'none',
                                                                                    background: 'transparent',
                                                                                    padding: '4px 6px',
                                                                                    borderRadius: '4px',
                                                                                    cursor: 'pointer',
                                                                                    fontSize: '13px',
                                                                                    width: '110px',
                                                                                    flexShrink: 0
                                                                                }}
                                                                                onClick={(e) => e.stopPropagation()}
                                                                                onMouseDown={(e) => e.stopPropagation()}
                                                                                onFocus={(e) => e.stopPropagation()}
                                                                                onOpenChange={(open) => {
                                                                                    if (open) {
                                                                                        setTimeout(() => {
                                                                                            const datePickerPanel = document.querySelector('.ant-picker-panel');
                                                                                            if (datePickerPanel) {
                                                                                                datePickerPanel.addEventListener('click', (e) => e.stopPropagation(), { once: true });
                                                                                            }
                                                                                        }, 0);
                                                                                    }
                                                                                }}
                                                                                onChange={(date) => {
                                                                                    if (date) {
                                                                                        const newDate = date.format('YYYY-MM-DD');
                                                                                        const updatedProjects = projectsData.map(p =>
                                                                                            p.key === record.key
                                                                                                ? {
                                                                                                    ...p,
                                                                                                    fcDate: newDate,
                                                                                                    fcVersion: (p.fcVersion || 1) + 1
                                                                                                }
                                                                                                : p
                                                                                        );
                                                                                        setProjectsData(updatedProjects);
                                                                                        console.log(`Updated FC date for ${record.stationName} to ${newDate}, FC version: ${(record.fcVersion || 1) + 1}`);
                                                                                    }
                                                                                }}
                                                                            />
                                                                        </div>
                                                                        <Tag color="blue" style={{ fontSize: '13px', margin: 0, flexShrink: 0, whiteSpace: 'nowrap' }}>
                                                                            Forecast {fcVersion}
                                                                        </Tag>
                                                                    </span>
                                                                );
                                                            }
                                                        },
                                                        ...promotedMilestoneFCColumns.map((promotedFCColumn) => {
                                                            const colFilterKey = `milestoneFc:${promotedFCColumn.key}`;
                                                            return {
                                                            title: (
                                                                <Tooltip title={promotedFCColumn.label} placement="top">
                                                                    <span>{promotedFCColumn.label}</span>
                                                                </Tooltip>
                                                            ),
                                                            key: colFilterKey,
                                                            width: 180,
                                                            ellipsis: { showTitle: false },
                                                            sorter: (a: any, b: any) => {
                                                                const fcA = getCurrentMilestoneFCSnapshot(a, promotedFCColumn);
                                                                const fcB = getCurrentMilestoneFCSnapshot(b, promotedFCColumn);
                                                                return new Date(fcA?.date || 0).getTime() - new Date(fcB?.date || 0).getTime();
                                                            },
                                                            sortDirections: ['ascend', 'descend'] as any[],
                                                            filteredValue: tableFilters[colFilterKey] ? [tableFilters[colFilterKey]] : null,
                                                            filterDropdown: ({ setSelectedKeys, confirm, clearFilters }: any) => (
                                                                <div style={{ padding: 8 }}>
                                                                    <DatePicker.RangePicker
                                                                    style={{ marginBottom: 8, display: 'flex', width: '280px' }}
                                                                        onChange={(dates) => {
                                                                            if (!dates) {
                                                                                setSelectedKeys([]);
                                                                                confirm({ closeDropdown: false });
                                                                                return;
                                                                            }
                                                                            const [start, end] = dates;
                                                                            if (!start || !end) {
                                                                                setSelectedKeys([]);
                                                                                confirm({ closeDropdown: false });
                                                                                return;
                                                                            }
                                                                            setSelectedKeys([JSON.stringify({
                                                                                start: start.startOf('day').toISOString(),
                                                                                end: end.endOf('day').toISOString()
                                                                            })]);
                                                                            confirm({ closeDropdown: false });
                                                                        }}
                                                                    />
                                                                    <Space>
                                                                        <Button
                                                                            type="link"
                                                                            size="small"
                                                                            onClick={() => {
                                                                                clearFilters?.();
                                                                                confirm();
                                                                            }}
                                                                        >
                                                                            Reset
                                                                        </Button>
                                                                    </Space>
                                                                </div>
                                                            ),
                                                            filterIcon: (filtered: boolean) => (
                                                                <FontAwesomeIcon icon={faCalendar} style={{ color: filtered ? colors.primary.main : undefined }} />
                                                            ),
                                                            onFilter: (value: boolean | React.Key, record: any) => {
                                                                if (!value) return true;
                                                                const raw = String(value);
                                                                let range: { start: string; end: string } | null = null;
                                                                try {
                                                                    range = JSON.parse(raw);
                                                                } catch {
                                                                    return true;
                                                                }
                                                                const milestoneFC = getCurrentMilestoneFCSnapshot(record, promotedFCColumn);
                                                                if (!range || !milestoneFC?.date) return false;
                                                                const time = new Date(milestoneFC.date).getTime();
                                                                const startTime = new Date(range.start).getTime();
                                                                const endTime = new Date(range.end).getTime();
                                                                if (Number.isNaN(time) || Number.isNaN(startTime) || Number.isNaN(endTime)) return false;
                                                                return time >= startTime && time <= endTime;
                                                            },
                                                            render: (_: any, record: ProjectData) => {
                                                                const milestoneFC = getCurrentMilestoneFCSnapshot(record, promotedFCColumn);
                                                                return renderReadonlyFCCell(milestoneFC?.date, milestoneFC?.version);
                                                            }
                                                        };
                                                        })
                                                    ]
                                                }
                                            ];

                                            const finalAllColumns = allColumns;

                                            const userConfiguredColumns = finalAllColumns.reduce((acc: any[], column: any) => {
                                                const key = typeof column?.key === 'string' ? column.key : '';
                                                if (key === 'select' || key === 'dragHandle' || !key) {
                                                    acc.push(column);
                                                    return acc;
                                                }

                                                if (Array.isArray(column.children) && column.children.length > 0) {
                                                    const visibleChildren = column.children.filter((child: any) => {
                                                        const childKey = typeof child?.key === 'string' ? child.key : '';
                                                        return childKey ? effectiveVisibleColumnKeys.includes(childKey) : true;
                                                    });

                                                    if (visibleChildren.length === 0) {
                                                        return acc;
                                                    }

                                                    const groupedWidth = visibleChildren.reduce((sum: number, child: any) => {
                                                        const childWidth = typeof child?.width === 'number' ? child.width : 0;
                                                        return sum + childWidth;
                                                    }, 0);

                                                    acc.push({
                                                        ...column,
                                                        width: groupedWidth || column.width,
                                                        onHeaderCell: () => ({
                                                            style: {
                                                                width: groupedWidth || column.width,
                                                                minWidth: groupedWidth || column.width
                                                            }
                                                        }),
                                                        children: visibleChildren
                                                    });
                                                    return acc;
                                                }

                                                if (effectiveVisibleColumnKeys.includes(key)) {
                                                    acc.push(column);
                                                }

                                                return acc;
                                            }, []);



                                            // Filter columns based on selected tab - hide Stage, Progress FC, and FC columns for draft tab
                                            const visibleColumns = selectedTab === 'draft'
                                                ? userConfiguredColumns.filter((column: any) =>
                                                    column.key !== 'stage' &&
                                                    column.key !== 'progress' &&
                                                    column.key !== 'fc'
                                                )
                                                : userConfiguredColumns;

                                            // Calculate scroll width: sum of all column widths
                                            const calculateScrollWidth = (): number => {
                                                if (!visibleColumns || visibleColumns.length === 0) {
                                                    return 2000; // Default minimum width
                                                }
                                                let totalWidth = 0;
                                                visibleColumns.forEach((col: any) => {
                                                    if (col.width) {
                                                        totalWidth += typeof col.width === 'number' ? col.width : 0;
                                                    } else if (col.children && Array.isArray(col.children)) {
                                                        // For grouped columns, sum children widths
                                                        col.children.forEach((child: any) => {
                                                            if (child.width) {
                                                                totalWidth += typeof child.width === 'number' ? child.width : 0;
                                                            }
                                                        });
                                                    }
                                                });
                                                // Ensure minimum width to trigger horizontal scrolling for fixed columns
                                                // Add padding for borders and spacing, and ensure it's wider than viewport
                                                // Fixed columns need the table to be scrollable, so make sure width is sufficient
                                                return Math.max(totalWidth + 300, window.innerWidth + 100);
                                            };

                                            return (
                                                groupByProgram ? (
                                                    <DndProvider backend={HTML5Backend}>
                                                        <ProjectDragPreview />
                                                        <Collapse
                                                            className="installation-collapse"
                                                            activeKey={expandedPrograms}
                                                            onChange={(keys) => {
                                                                const nextKeys = Array.isArray(keys) ? keys as string[] : [String(keys)];
                                                                setExpandedPrograms(nextKeys);
                                                            }}
                                                            expandIconPosition="start"
                                                            style={{ background: 'transparent' }}
                                                        >
                                                            {tabFilteredProgramsData.map((program) => {
                                                                // Get projects from program.projects and match with tabFilteredProjects to get full project data
                                                                const programProjects = program.projects
                                                                    .map(p => tabFilteredProjects.find(tp => tp.key === p.key))
                                                                    .filter((p): p is ProjectData => p !== undefined);

                                                                return (
                                                                    <Collapse.Panel
                                                                        header={
                                                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                                                    <span style={{ fontSize: 12, fontWeight: 600, color: '#262626' }}>{program.name}</span>
                                                                                    <Badge
                                                                                        count={programProjects.length}
                                                                                        style={{ backgroundColor: '#1890ff' }}
                                                                                    />
                                                                                </div>
                                                                                <div>
                                                                                    <Button
                                                                                        type="link"
                                                                                        size="small"
                                                                                        icon={<FontAwesomeIcon icon={faPlus} />}
                                                                                        style={{ color: colors.primary.main }}
                                                                                        onClick={(e) => {
                                                                                            e.stopPropagation();
                                                                                            setCreateProjectModalVisible(true);
                                                                                            // Prefill program in modal via defaultProgram prop
                                                                                            setPrefillProgram(program.name);
                                                                                        }}
                                                                                    >
                                                                                        Create Project
                                                                                    </Button>
                                                                                </div>
                                                                            </div>
                                                                        }
                                                                        key={program.name}
                                                                    >
                                                                        <DroppableProgramPanel
                                                                            programName={program.name}
                                                                            onDrop={handleDropBetweenPrograms}
                                                                            style={{ minHeight: '50px' }}
                                                                        >
                                                                            <Table
                                                                                className="projects-table"
                                                                                columns={visibleColumns}
                                                                                dataSource={programProjects}
                                                                                rowKey="key"
                                                                                onChange={(pagination, filters, sorter) => {
                                                                                    handleTableFilterChange(filters);
                                                                                }}
                                                                                pagination={{
                                                                                    pageSize: 10,
                                                                                    showSizeChanger: true,
                                                                                    showQuickJumper: true,
                                                                                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
                                                                                }}
                                                                                scroll={{ x: calculateScrollWidth() }}
                                                                                style={{ borderRadius: 4 }}
                                                                                size="small"
                                                                                sortDirections={['ascend', 'descend']}
                                                                                components={{
                                                                                    body: {
                                                                                        row: DraggableBodyRow,
                                                                                    }
                                                                                }}
                                                                                locale={{
                                                                                    emptyText: (
                                                                                        <div style={{ textAlign: 'center', padding: '24px 12px', color: '#666' }}>
                                                                                            No projects in this program
                                                                                        </div>
                                                                                    )
                                                                                }}
                                                                                onRow={(record, index) => {
                                                                                    const isRecordSelected = selectedProjectKeys.includes(record.key);
                                                                                    const dragProjects = isRecordSelected
                                                                                        ? programProjects.filter(p => selectedProjectKeys.includes(p.key))
                                                                                        : [record];

                                                                                    return {
                                                                                        index,
                                                                                        programName: program.name,
                                                                                        projectKey: record.key,
                                                                                        projectsForDrag: dragProjects,
                                                                                        moveRow: createMoveRow(program.name, programProjects),
                                                                                        onClick: (e: any) => {
                                                                                            // Don't navigate if clicking on drag handle or selection checkbox
                                                                                            const target = e.target as HTMLElement;
                                                                                            if (target.closest('.anticon-menu')) {
                                                                                                return;
                                                                                            }
                                                                                            if (target.closest('.project-select-checkbox')) {
                                                                                                return;
                                                                                            }
                                                                                            handleProjectClick(record);
                                                                                        },
                                                                                        className: 'clickable-row project-row'
                                                                                    };
                                                                                }}
                                                                            />
                                                                        </DroppableProgramPanel>
                                                                    </Collapse.Panel>
                                                                );
                                                            })}
                                                        </Collapse>
                                                    </DndProvider>
                                                ) : (
                                                    <Table
                                                        className="projects-table"
                                                        columns={visibleColumns}
                                                        dataSource={tabFilteredProjects}
                                                        rowKey="key"
                                                        onChange={(pagination, filters, sorter) => {
                                                            handleTableFilterChange(filters);
                                                        }}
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
                                                        scroll={{ x: calculateScrollWidth() }}
                                                        style={{ borderRadius: 4 }}
                                                        size="small"
                                                        sortDirections={['ascend', 'descend']}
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
                                                        onRow={(record) => ({
                                                            onClick: (e: any) => {
                                                                const target = e.target as HTMLElement;
                                                                if (target.closest('.project-select-checkbox')) return;
                                                                handleProjectClick(record);
                                                            },
                                                            style: { cursor: 'pointer' },
                                                            className: 'clickable-row project-row'
                                                        })}
                                                    />
                                                )
                                            );
                                        })()}
                                    </div>
                                ) : (
                                    // Gantt Chart View
                                    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                        {/* Gantt Chart Header with Legend */}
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
                                                    <div style={{ width: 16, height: 8, backgroundColor: '#52c41a', borderRadius: 2 }} />
                                                    <Text style={{ fontSize: '12px' }}>On Track</Text>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <div style={{ width: 16, height: 8, backgroundColor: '#ff4d4f', borderRadius: 2 }} />
                                                    <Text style={{ fontSize: '12px' }}>Delayed</Text>
                                                </div>

                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <div style={{ width: 16, height: 8, backgroundColor: '#1890ff', borderRadius: 2 }} />
                                                    <Text style={{ fontSize: '12px' }}>Completed</Text>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <div style={{ width: 16, height: 8, backgroundColor: '#bfbfbf', borderRadius: 2 }} />
                                                    <Text style={{ fontSize: '12px' }}>Baseline</Text>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Gantt Chart Container */}
                                        <div style={{
                                            flex: 1,
                                            display: 'flex',
                                            overflowX: 'auto',
                                            overflowY: 'hidden'
                                        }}>
                                            {/* Left Panel - Projects (Fixed) */}
                                            <div style={{
                                                width: 300,
                                                borderRight: '1px solid #f0f0f0',
                                                backgroundColor: 'white',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                position: 'sticky',
                                                left: 0,
                                                zIndex: 10,
                                                flexShrink: 0
                                            }}>
                                                {/* Projects Header */}
                                                <div style={{
                                                    borderBottom: '1px solid #f0f0f0',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    height: '70px'
                                                }}>
                                                    <div style={{ width: 60, textAlign: 'center', fontWeight: 600, fontSize: '12px', color: '#262626' }}>ID</div>
                                                    <div style={{ flex: 1, textAlign: 'left', paddingLeft: '16px' }}>
                                                        <Text strong style={{ fontSize: '14px' }}>Station Name</Text>
                                                    </div>
                                                </div>

                                                {/* Projects List */}
                                                <div style={{ flex: 1, overflow: 'hidden' }}>
                                                    {tabFilteredProjects.map((project, index) => (
                                                        <div key={project.key} style={{
                                                            height: 40,
                                                            borderBottom: '1px solid #f0f0f0',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            backgroundColor: 'white'
                                                        }}>
                                                            {/* ID cell */}
                                                            <div style={{ width: 60, textAlign: 'center', fontSize: '12px', color: '#666' }}>{project.key}</div>
                                                            {/* Project name and status */}
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, padding: '0 16px' }}>
                                                                <div style={{
                                                                    width: 8,
                                                                    height: 8,
                                                                    borderRadius: '50%',
                                                                    backgroundColor: getProjectStatusColor(project)
                                                                }} />
                                                                <Text style={{ fontSize: '13px', flex: 1 }}>
                                                                    {project.stationName}
                                                                </Text>
                                                                <Text style={{ fontSize: '11px', color: '#666' }}>
                                                                    {project.progress}%
                                                                </Text>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Right Panel - Timeline (Scrollable) */}
                                            <div style={{
                                                flex: 1,
                                                display: 'flex',
                                                flexDirection: 'column',
                                                minWidth: timelineWidthCss,
                                                overflowX: 'hidden',
                                                overflowY: 'hidden'
                                            }}>
                                                {/* Month/Year Header */}
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        borderBottom: '1px solid #f0f0f0',
                                                        backgroundColor: '#fafafa',
                                                        height: '30px',
                                                        boxSizing: 'border-box',
                                                        width: `calc(${timelineWidthCss} + 60px)`,
                                                        overflow: 'hidden',
                                                        ['--weekWidth' as any]: weekWidthCssVar
                                                    } as React.CSSProperties}
                                                >
                                                    {/* Leading ID header spacer to align with left ID column */}
                                                    <div style={{ width: 60 }} />
                                                    {monthYearHeaders.map((header, index) => (
                                                        <div
                                                            key={index}
                                                            style={{
                                                                width: `${header.width}px`,
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                borderRight: index === monthYearHeaders.length - 1 ? 'none' : '1px solid #f0f0f0',
                                                                backgroundColor: '#fafafa',
                                                                fontSize: '11px',
                                                                fontWeight: '600',
                                                                color: '#666',
                                                                whiteSpace: 'nowrap'
                                                            }}
                                                        >
                                                            {header.monthYear}
                                                        </div>
                                                    ))}
                                                </div>
                                                {/* Timeline Header */}
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        borderBottom: '1px solid #f0f0f0',
                                                        backgroundColor: 'white',
                                                        height: '40px',
                                                        boxSizing: 'border-box',
                                                        width: `calc(${timelineWidthCss} + 60px)`,
                                                        overflow: 'hidden',
                                                        ['--weekWidth' as any]: weekWidthCssVar
                                                    } as React.CSSProperties}
                                                >
                                                    {/* Leading ID header spacer to align with left ID column */}
                                                    <div style={{ width: 60 }} />
                                                    {timelineWeeks.map((weekData, index) => (
                                                        <div key={index} className={`timeline-week-header ${index === timelineWeeks.length - 1 ? 'last-child' : ''}`}>
                                                            <Tooltip
                                                                title={`${dayjs(weekData.startDate).format('D MMM YYYY')} - ${dayjs(weekData.endDate).format('D MMM YYYY')}`}
                                                                placement="top"
                                                            >
                                                                <Text style={{ fontSize: '10px', fontWeight: 'bold', color: '#262626', whiteSpace: 'nowrap' }}>
                                                                    {weekData.week}
                                                                </Text>
                                                            </Tooltip>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Gantt Chart Content */}
                                                <div
                                                    style={{
                                                        flex: 1,
                                                        position: 'relative',
                                                        width: `calc(${timelineWidthCss} + 60px)`,
                                                        ['--weekWidth' as any]: weekWidthCssVar,
                                                        overflowX: 'hidden',
                                                        overflowY: 'hidden'
                                                    } as React.CSSProperties}
                                                >
                                                    {/* Timeline grid - Remove absolute positioning to match header exactly */}
                                                    <div
                                                        style={{
                                                            height: `${tabFilteredProjects.length * 40}px`,
                                                            minHeight: '100%',
                                                            position: 'relative',
                                                            width: `calc(${timelineWidthCss} + 60px)`,
                                                            ['--weekWidth' as any]: weekWidthCssVar
                                                        } as React.CSSProperties}
                                                    >
                                                        {/* Grid lines */}
                                                        <div
                                                            style={{
                                                                display: 'flex',
                                                                position: 'absolute',
                                                                top: 0,
                                                                left: 0,
                                                                right: 0,
                                                                bottom: 0,
                                                                width: `calc(${timelineWidthCss} + 60px)`,
                                                                ['--weekWidth' as any]: weekWidthCssVar
                                                            } as React.CSSProperties}
                                                        >
                                                            {/* Leading ID grid spacer */}
                                                            <div style={{ width: 60, borderRight: '1px solid #f0f0f0', background: '#fff' }} />
                                                            {timelineWeeks.map((weekData, index) => (
                                                                <div key={index} className={`timeline-week-content ${index === timelineWeeks.length - 1 ? 'last-child' : ''}`} />
                                                            ))}
                                                        </div>

                                                        {/* Project bars */}
                                                        {paginatedTimelineProjects.map((project, index) => {
                                                            const barStyle = getProjectBarStyle(project);
                                                            const mainFCPositions = getMainTimelineFCPositions(project, barStyle);
                                                            const mainMilestonePositions = getMainTimelineMilestonePositions(project, barStyle);

                                                            return (
                                                                <div key={project.key} style={{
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
                                                                    {parseFloat(barStyle.actualWidth) > 1 && (
                                                                        <Tooltip
                                                                            title={getTimelineTooltipContent(project, 'actual')}
                                                                            placement="top"
                                                                        >
                                                                            <div style={{
                                                                                position: 'absolute',
                                                                                left: barStyle.actualLeft,
                                                                                width: barStyle.actualWidth,
                                                                                height: 12,
                                                                                backgroundColor: getProjectStatusColor(project),
                                                                                borderRadius: 2,
                                                                                cursor: 'pointer',
                                                                                top: 6
                                                                            }}>
                                                                            </div>
                                                                        </Tooltip>
                                                                    )}

                                                                    {/* FC Markers - Diamond symbols inline with actual timeline bar */}
                                                                    {mainFCPositions.map((pos, idx) => (
                                                                        <Tooltip
                                                                            key={`fc-${idx}`}
                                                                            title={`FC ${pos.fcNumber} - ${pos.fcDate} ${pos.isCrossed ? '(Crossed)' : '(Future)'}`}
                                                                            placement="top"
                                                                        >
                                                                            <div
                                                                                style={{
                                                                                    position: 'absolute',
                                                                                    left: `calc(${pos.left} - 6px)`, // Center the diamond
                                                                                    width: '12px',
                                                                                    height: '12px',
                                                                                    backgroundColor: pos.color,
                                                                                    top: 6,
                                                                                    zIndex: 6, // keep below sticky left projects column (zIndex: 10)
                                                                                    cursor: 'pointer',
                                                                                    transform: 'rotate(45deg)', // Create diamond shape
                                                                                    border: '1px solid white'
                                                                                }}
                                                                            />
                                                                        </Tooltip>
                                                                    ))}

                                                                    {/* Milestone Markers - Green flag icons inline with actual timeline bar */}
                                                                    {mainMilestonePositions.map((pos, idx) => (
                                                                        <Tooltip
                                                                            key={`milestone-${idx}`}
                                                                            title={`Milestone: ${pos.milestoneName} - ${pos.milestoneDate} ${pos.isCrossed ? '(Crossed)' : '(Future)'}`}
                                                                            placement="top"
                                                                        >
                                                                            <div
                                                                                style={{
                                                                                    position: 'absolute',
                                                                                    left: `calc(${pos.left} - 6px)`, // Center the flag
                                                                                    top: 6,
                                                                                    zIndex: 6, // keep below sticky left projects column (zIndex: 10)
                                                                                    cursor: 'pointer',
                                                                                    display: 'flex',
                                                                                    alignItems: 'center',
                                                                                    justifyContent: 'center'
                                                                                }}
                                                                            >
                                                                                <FontAwesomeIcon
                                                                                    icon={faFlag}
                                                                                    style={{
                                                                                        fontSize: '12px',
                                                                                        color: '#722ed1', // Purple color for milestones (distinct from On Track, Delayed, Completed, Baseline)
                                                                                        filter: 'drop-shadow(-1px -1px 0 white) drop-shadow(1px -1px 0 white) drop-shadow(-1px 1px 0 white) drop-shadow(1px 1px 0 white) drop-shadow(0 -1px 0 white) drop-shadow(0 1px 0 white) drop-shadow(-1px 0 0 white) drop-shadow(1px 0 0 white)',
                                                                                        WebkitFilter: 'drop-shadow(-1px -1px 0 white) drop-shadow(1px -1px 0 white) drop-shadow(-1px 1px 0 white) drop-shadow(1px 1px 0 white) drop-shadow(0 -1px 0 white) drop-shadow(0 1px 0 white) drop-shadow(-1px 0 0 white) drop-shadow(1px 0 0 white)'
                                                                                    }}
                                                                                />
                                                                            </div>
                                                                        </Tooltip>
                                                                    ))}

                                                                    {/* Bottom bar - Baseline/planned bar */}
                                                                    <Tooltip
                                                                        title={getTimelineTooltipContent(project, 'baseline')}
                                                                        placement="bottom"
                                                                    >
                                                                        <div style={{
                                                                            position: 'absolute',
                                                                            left: barStyle.baselineLeft,
                                                                            width: barStyle.baselineWidth,
                                                                            height: 12,
                                                                            backgroundColor: '#bfbfbf',
                                                                            borderRadius: 2,
                                                                            cursor: 'pointer',
                                                                            bottom: 6
                                                                        }} />
                                                                    </Tooltip>
                                                                </div>
                                                            );
                                                        })}

                                                        {/* Today indicator line */}
                                                        {(() => {
                                                            return (
                                                                <div style={{
                                                                    position: 'absolute',
                                                                    top: 0,
                                                                    left: `${Math.max(0, todayPosition)}%`,
                                                                    width: '0px',
                                                                    height: '100%',
                                                                    zIndex: 5,
                                                                    pointerEvents: 'none',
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
                                                        {paginatedTimelineProjects.map((_, index) => (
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

                                        {/* Timeline Pagination */}
                                        <div style={{
                                            padding: '16px',
                                            borderTop: '1px solid #f0f0f0',
                                            backgroundColor: '#fafafa',
                                            display: 'flex',
                                            justifyContent: 'flex-end'
                                        }}>
                                            <Pagination
                                                current={timelinePagination.current}
                                                pageSize={timelinePagination.pageSize}
                                                total={timelinePagination.total}
                                                showSizeChanger={true}
                                                showQuickJumper={true}
                                                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
                                                onChange={(page, pageSize) => {
                                                    setTimelinePagination(prev => ({
                                                        ...prev,
                                                        current: page,
                                                        pageSize: pageSize || prev.pageSize
                                                    }));
                                                }}
                                                onShowSizeChange={(current, size) => {
                                                    setTimelinePagination(prev => ({
                                                        ...prev,
                                                        current: 1,
                                                        pageSize: size
                                                    }));
                                                }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Col>
                    </Row>
                </div>
            </div>

            {/* Create Project Modal */}
            <CreateProjectModal
                visible={createProjectModalVisible}
                onClose={() => { setCreateProjectModalVisible(false); setPrefillProgram(undefined); }}
                defaultProgram={undefined}
                onSave={(projectData) => {
                    console.log('New project data:', projectData);

                    // Generate a unique key for the new project
                    const newKey = `project-${Date.now()}`;

                    // Create new project object with draft status
                    const newProject: ProjectData & { totalBudget?: number; actualSpent?: number } = {
                        key: newKey,
                        stationName: projectData.stationName || projectData.name || 'New Project',
                        status: 'on-track',
                        assignees: projectData.assignees || [],
                        charger: projectData.chargers?.[0]?.chargerType || 'AC | DC',
                        progress: 0,
                        lifecycleStatus: 'draft',
                        stages: {
                            'executive-project': 'not-started',
                            'permitting': 'not-started',
                            'installation-planning': 'not-started',
                            'in-installation': 'not-started',
                            'operational': 'not-started'
                        },
                        plannedStart: projectData.startDate || undefined,
                        plannedEnd: projectData.endDate || undefined,
                        actualStart: undefined,
                        actualEnd: undefined,
                        milestoneHistory: [],
                        totalBudget: 0,
                        actualSpent: 0
                    };

                    // Add to the top of projectsData array
                    setProjectsData(prev => [newProject, ...prev]);

                    // Switch to draft tab to show the newly created project
                    setSelectedTab('draft');

                    message.success('Project created successfully and added to Draft tab!');
                    setCreateProjectModalVisible(false);
                    setPrefillProgram(undefined);

                    // Optionally navigate to the draft project detail page
                    // navigate(`/installation/${newKey}`);
                }}
            />

            {/* Create Program Modal */}
            <Modal
                title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <FontAwesomeIcon icon={faFolderPlus} style={{ color: '#E23151' }} />
                        <span>Create Program</span>
                    </div>
                }
                open={isCreateProgramModalVisible}
                onCancel={() => { setIsCreateProgramModalVisible(false); setNewProgramName(''); }}
                onOk={() => {
                    const name = newProgramName.trim();
                    if (!name) return;
                    // Integrate with your real program creation here
                    console.log('Created program:', name);
                    setIsCreateProgramModalVisible(false);
                    setNewProgramName('');
                }}
                okButtonProps={{
                    disabled: !newProgramName.trim(),
                    style: newProgramName.trim() ? { color: '#ffffff' } : undefined
                }}
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <Typography.Text>Program name</Typography.Text>
                    <Input
                        placeholder="Enter program name"
                        value={newProgramName}
                        onChange={(e) => setNewProgramName(e.target.value)}
                    />
                </div>
            </Modal>

            {/* Bulk Move Projects Modal */}
            <Modal
                title="Move Projects"
                open={isBulkMoveModalVisible}
                onOk={handleBulkMoveConfirm}
                onCancel={handleBulkMoveCancel}
                okButtonProps={{ disabled: !bulkMoveTarget }}
                okText="Move"
            >
                <p style={{ marginBottom: 12 }}>
                    Select a program to move {selectedProjectKeys.length} project{selectedProjectKeys.length === 1 ? '' : 's'} into.
                </p>
                <Select
                    placeholder="Select target program"
                    value={bulkMoveTarget || undefined}
                    onChange={(value) => setBulkMoveTarget(value)}
                    style={{ width: '100%' }}
                    options={programsData.map(program => ({ value: program.name, label: program.name }))}
                />
            </Modal>

            {/* Move Project Confirmation Modal */}
            <Modal
                title="Move Project"
                open={isMoveConfirmModalVisible}
                onOk={handleConfirmMove}
                onCancel={() => {
                    setIsMoveConfirmModalVisible(false);
                    setMoveProjectData(null);
                }}
                okText="Move"
                cancelText="Cancel"
                okButtonProps={{ style: { backgroundColor: '#E23151', borderColor: '#E23151' } }}
            >
                {moveProjectData && (
                    <div>
                        <p>Are you sure you want to move the project <strong>"{moveProjectData.project.stationName}"</strong>?</p>
                        <p>
                            From: <strong>{moveProjectData.fromProgram}</strong><br />
                            To: <strong>{moveProjectData.toProgram}</strong>
                        </p>
                    </div>
                )}
            </Modal>

            {/* FC Edit Modal */}
            <Modal
                title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FontAwesomeIcon icon={faClock} style={{ color: '#1890ff' }} />
                        <span>Forecast (FC) - {editingProject?.stationName}</span>
                    </div>
                }
                open={isFCEditModalVisible}
                onCancel={() => {
                    setIsFCEditModalVisible(false);
                    setIsCalendarModalVisible(false);
                    setEditingProject(null);
                    setNewFCDate('');
                    setTempSelectedFCDate('');
                }}
                footer={null}
                width={500}
                style={{ top: 20 }}
            >
                <div style={{ padding: '4px' }}>
                    {/* FC History */}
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
                                                            FC {editingProject?.fcVersion || 1}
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
                                                            {editingProject?.fcDate ? dayjs(editingProject.fcDate).format('D MMM YYYY') : 'Not set'}
                                                        </Text>
                                                    </div>
                                                    <div style={{ position: 'relative' }}>
                                                        <Button
                                                            type="text"
                                                            icon={<FontAwesomeIcon icon={faPlus} />}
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
                                                                                        disabled={!tempSelectedFCDate}
                                                                                        onClick={() => {
                                                                                            if (tempSelectedFCDate) {
                                                                                                setNewFCDate(tempSelectedFCDate);
                                                                                                setIsCalendarModalVisible(false);
                                                                                                setIsFCEditModalVisible(false);
                                                                                                handleFCConfirm();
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
                                                                                setTempSelectedFCDate(dateString);
                                                                            }
                                                                        }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <Text type="secondary" style={{ fontSize: '10px', color: '#6b778c' }}>
                                                    Current FC for {editingProject?.stationName}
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
