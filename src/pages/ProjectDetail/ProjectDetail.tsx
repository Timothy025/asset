import React, { useState, useMemo, useEffect, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Tabs,
  Card,
  Row,
  Col,
  Typography,
  Button,
  Space,
  Breadcrumb,
  Divider,
  Tag,
  Tooltip,
  Modal,
  Dropdown,
  message,
  DatePicker,
  Input,
  InputNumber,
  Badge,
  Timeline,
  Select,
  Collapse,
  Radio,
  Table,
  Checkbox,
  Upload
} from 'antd';
import AttachmentGallery from '../../components/AttachmentGallery';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faGear, faUser, faCalendar, faCircleCheck, faClock, faCircleExclamation, faCircleInfo, faTriangleExclamation, faMapMarkerAlt, faBell, faCirclePlay, faRotateRight, faInbox, faCaretDown, faEdit, faHome, faPlus, faTrash, faEye, faArrowUp, faFlag, faBars, faBolt, faInfoCircle, faImage, faCheck, faXmark, faChartLine, faPaperclip, faUpload, faPhone, faEnvelope, faChargingStation, faSearch } from '@fortawesome/free-solid-svg-icons';
import { ClockCircleOutlined, FlagFilled, PlusOutlined, MenuOutlined, InboxOutlined, PlayCircleOutlined, ArrowUpOutlined, ReloadOutlined, DownOutlined, UploadOutlined } from '@ant-design/icons';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { colors, spacing, typography, primaryButtonStyle, secondaryButtonStyle } from '../../styles/theme';
import KanbanView, { mockKanbanTasks } from './views/KanbanView';
import ListView from './views/ListView';
import GanttView from './views/GanttView';
import CalendarView from './views/CalendarView';
import BlankFinanceView from './views/BlankFinanceView';
import ActivityModal from '../../components/ActivityModal';
import { FilterState } from '../../components/FilterModal';
import AttachmentModal from '../../components/AttachmentModal';
import ChargerDetailsTable, { ChargerData } from '../../components/ChargerDetailsTable';
import ProjectDetailChargerTable from '../../components/ChargerDetailsTable/ProjectDetailChargerTable';
import CompleteProjectModal from '../../components/CompleteProjectModal';
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
import { mockProjectData, mockTasksData } from './data/mockData';
import prototypeData from '../../assets/prototypeData.json';
import './ProjectDetail.css';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { t } from '../../utils/i18n';

dayjs.extend(customParseFormat);

const { Title, Text } = Typography;

const DATE_DISPLAY_FORMAT = 'D MMM YYYY';
const PROJECT_END_DATE_FC_FILTER = 'project-completion';
const MASTER_DATA_MILESTONE_TEMPLATES_STORAGE_KEY = 'masterDataMilestoneTemplates';
function formatDateDisplay(value: string | undefined): string {
  if (!value || !value.trim()) return value || '-';
  const parsed = dayjs(value, ['DD/MM/YYYY', 'YYYY-MM-DD', 'D MMM YYYY'], true);
  return parsed.isValid() ? parsed.format(DATE_DISPLAY_FORMAT) : value;
}
const { TextArea } = Input;
const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Option } = Select;

const SPARE_OPTIONS = [
  "AC-Socket type-2 22kW/32A with shutter",
  "AC-type 2 cable 3,5m",
  "AC-type 2 cable 5m",
  "Fondazione in Cemento",
  "KIT RETROFIT",
  "Assieme plinto stand OPT compact",
  "OPT Compact Embedded LTE",
  "Stand. Mod.",
  "Kit Wall Mount per Opt Compact (accessorio backlight retroilluminato)",
  "Kit retrofit PAX IM-30 per HYC50 Alpitronic",
  "Smart OPT Compact Wallmount",
  "7KM2200-2EA30-1EA1 (SIEMENS)",
  "7KM2200-2EA40-1EA1 (SIEMENS)",
  "LinkRay 32 Charger Versione",
  "Reduxi Controller STANDARD",
  "Reduxi controller STANDARD DIN",
  "Gateway Plug & Play",
  "Ground Sensor - LoRa",
  "NB- IoT Ground Sensor",
  "OPT Stands (generic)",
  "Solar gateway"
];

const OPT_INST_OPTIONS = ['EMBEDDED', 'STAND ALONE', 'WALLMOUNT'];
const POS_OPTIONS = ['SI', 'NO'];
const PARTNER_LIST_OPTIONS = [
  'WOLFTANK', 'DP', 'PROGER', 'MIDES', 'HEMAG', 'TSG', 'CARGOVE', 'JAM',
  'ALTERECO', 'GRUPHELCO', 'ALL PROJECTS', 'VIATEK', 'RT', 'ARCHIGIA',
  'INGINIUS 2000', 'VOLTING', 'CANARY CHARGER', 'COX', 'MADIC', 'EVECTRA',
  'SELEKTRA', 'LANDLORD'
];

const dsoContacts = [
  { id: '1', name: 'Christian Wagner', phone: '+43 664 1234567', email: 'c.wagner@wienernetze.at' },
  { id: '2', name: 'Thomas Müller', phone: '+43 676 9876543', email: 't.mueller@evn.at' },
  { id: '3', name: 'Stefan Leitner', phone: '+43 650 5551111', email: 's.leitner@netznoe.at' }
];

interface DsoValidationErrors {
  connectionOwnership?: string;
  voltageType?: string;
  requiredPower?: string;
  locationPower?: string;
}

// Sortable Row Component for Milestone Table
interface SortableRowProps {
  children: React.ReactNode;
  id: string;
}

const SortableRow: React.FC<SortableRowProps> = ({ children, id }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    cursor: 'move',
    ...(isDragging ? { position: 'relative', zIndex: 9999 } : {}),
  };

  return (
    <tr ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </tr>
  );
};

const KPI_MILESTONE_FALLBACKS: Record<string, { startMilestoneName: string; endMilestoneName: string; startChecklistName?: string; endChecklistName?: string }> = {
  kpi_time_to_ground: {
    startMilestoneName: 'Project Start',
    endMilestoneName: 'Permits approved',
    startChecklistName: 'Project Initiation',
    endChecklistName: 'Permitting Checklist'
  },
  kpi_time_to_market: {
    startMilestoneName: 'Project Start',
    endMilestoneName: 'Go-live',
    startChecklistName: 'Project Initiation',
    endChecklistName: 'Final Commissioning'
  },
  kpi_awaiting_connection: {
    startMilestoneName: 'Installation completed',
    endMilestoneName: 'Go-live',
    startChecklistName: 'Installation Checklist',
    endChecklistName: 'Final Commissioning'
  },
  kpi_permitting_duration: {
    startMilestoneName: 'Permitting start',
    endMilestoneName: 'Permitting complete',
    startChecklistName: 'Permitting Checklist',
    endChecklistName: 'Permitting Checklist'
  },
  kpi_installation_time: {
    startMilestoneName: 'Installation start',
    endMilestoneName: 'Installation complete',
    startChecklistName: 'Installation Checklist',
    endChecklistName: 'Installation Checklist'
  },
  kpi_commissioning_time: {
    startMilestoneName: 'Commissioning start',
    endMilestoneName: 'Commissioning complete',
    startChecklistName: 'Commissioning Checklist',
    endChecklistName: 'Commissioning Checklist'
  },
  kpi_design_completion: {
    startMilestoneName: 'Design start',
    endMilestoneName: 'Design complete'
  },
  kpi_procurement_time: {
    startMilestoneName: 'Quotation start',
    endMilestoneName: 'Quotation complete'
  }
};

export interface Task {
  id: string;
  title: string;
  description?: string;
  stage: ProjectStage;
  completed: boolean;
  status?: 'not-started' | 'in-progress' | 'completed' | 'delayed' | 'under-review' | 'working' | 'blocked' | 'on-hold';
  dueDate: string;
  startDate?: string; // Task start date for dependency calculations
  dateRange?: [string, string];
  assignee?: string;
  priority: 'lowest' | 'low' | 'medium' | 'high' | 'highest' | 'urgent';
  tags?: string[];
  dataType?: 'text' | 'textarea' | 'number' | 'date' | 'multiple_choice' | 'dropdown' | 'radio' | 'checkbox' | 'image' | 'media' | 'video' | 'document' | 'email' | 'phone' | 'url' | 'currency' | 'percentage';
  value?: any;
  required?: boolean;
  options?: string[];
  estimatedHours?: number;
  actualHours?: number;
  workgroup?: string;
  createdAt: string;
  updatedAt: string;
  rebaselinedStartDate?: string;
  rebaselinedEndDate?: string;
  baselineStartDate?: string; // Baseline start date
  baselineEndDate?: string; // Baseline end date
  dependencies?: Array<{
    taskId: string;
    type: 'FS' | 'FF' | 'SS' | 'SF'; // Finish-to-Start, Finish-to-Finish, Start-to-Start, Start-to-Finish
    leadTime?: number; // Positive for lead (overlap)
    lagTime?: number; // Positive for lag (delay)
    leadLagUnit?: 'days' | 'hours' | 'weeks' | 'months';
  }>;
  isCritical?: boolean; // Calculated field for critical path
  notApplicable?: boolean;
  comments?: Array<{
    id: string;
    user: string;
    avatar: string;
    content: string;
    timestamp: string;
    /** Set when the comment was written while approving or rejecting the checklist */
    approvalAction?: 'approved' | 'rejected';
    /** Images attached to the comment */
    attachments?: Array<{ name: string; url: string }>;
  }>;
}


export type ProjectStage = 'technical-site-survey' | 'preliminary-quotation' | 'executive-design' | 'quotation' | 'permitting' | 'installation-planning' | 'installation' | 'grid-connection-waiting' | 'commissioning';

const stageLabels: Record<ProjectStage, string> = {
  'technical-site-survey': 'Technical Site Survey',
  'preliminary-quotation': 'Preliminary Quotation',
  'executive-design': 'Executive Design',
  'quotation': 'Quotation',
  'permitting': 'Permitting',
  'installation-planning': 'Installation Planning',
  'installation': 'Installation',
  'grid-connection-waiting': 'Grid Connection Waiting',
  'commissioning': 'Commissioning'
};

const stageOrder: ProjectStage[] = [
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

const getStageColor = (stage: ProjectStage) => {
  const stageColors = {
    'technical-site-survey': '#1890ff',
    'preliminary-quotation': '#52c41a',
    'executive-design': '#faad14',
    'quotation': '#722ed1',
    'permitting': '#13c2c2',
    'installation-planning': '#ff4d4f',
    'installation': '#f5222d',
    'grid-connection-waiting': '#fa8c16',
    'commissioning': '#2f54eb'
  };
  return stageColors[stage] || '#000000';
};

const defaultChargerData: ChargerData[] = [
  {
    key: '1',
    cpid: 'NED-30012',
    make: 'ABB',
    model: 'ModelA',
    type: 'DC',
    power: 120,
    serialNumber: '',
    numberOfConnectors: 2,
    operatedBy: 'Company',
    requestStatus: 'not-requested'
  },
  {
    key: '2',
    cpid: 'NED-30012',
    make: 'Delta',
    model: 'ModelZ',
    type: 'AC',
    power: 30,
    serialNumber: '',
    numberOfConnectors: 1,
    operatedBy: 'Client',
    requestStatus: 'approved'
  },
  {
    key: '3',
    cpid: '',
    make: 'Siemens',
    model: 'VersiCharge',
    type: 'AC',
    power: 22,
    serialNumber: 'SVC-77281',
    numberOfConnectors: 2,
    operatedBy: 'Company',
    requestStatus: 'approved'
  }
];

const project1ChargerDataWithoutSerial: ChargerData[] = [
  { key: 'p1-c1', cpid: 'NED-31001', make: 'ABB', model: 'Terra 184', type: 'DC', power: 150, serialNumber: '', numberOfConnectors: 2, operatedBy: 'Company', requestStatus: 'not-requested' },
  { key: 'p1-c2', cpid: 'NED-31002', make: 'Tesla', model: 'Supercharger V3', type: 'DC', power: 250, serialNumber: '', numberOfConnectors: 1, operatedBy: 'Company', requestStatus: 'not-requested' },
  { key: 'p1-c3', cpid: '', make: 'Siemens', model: 'VersiCharge', type: 'AC', power: 22, serialNumber: 'SVC-77281', numberOfConnectors: 2, operatedBy: 'Company', requestStatus: 'approved' }
];

type ProjectAttachment = {
  id: string;
  name: string;
  type: 'image' | 'video' | 'document';
  url: string;
  size: string;
  uploadedBy: string;
  uploadedAt: string;
  thumbnail?: string;
};

export interface ProjectDetailData {
  id: string;
  key?: string;
  projectId?: string;
  name: string;
  stationName?: string;
  description: string;
  status: 'active' | 'completed' | 'on-hold' | 'cancelled' | any;
  lifecycleStatus?: 'not-started' | 'in-progress' | 'completed' | 'delayed' | 'archived';
  startDate: string;
  endDate: string;
  plannedStart?: string;
  plannedEnd?: string;
  actualStart?: string;
  actualEnd?: string;
  signatureDate?: string;
  projectPlannedStart?: string;
  projectActualStart?: string;
  projectPlannedEnd?: string;
  projectActualEnd?: string;
  progress: number;
  manager?: string;
  assignees?: string[];
  team?: string[];
  budget?: number;
  actualCost?: number;
  isLive?: boolean;
  liveFromDate?: string;
  avgEnergySold?: number;
  fcVersion: number;
  fcDate: string;
  fcHistory: Array<{
    version: number;
    date: string;
    changedAt: string;
    changedBy: string;
  }>;
  milestoneHistory?: Array<{
    id: string;
    name: string;
    condition: string;
    date?: string;
    changedAt?: string;
    changedBy?: string;
    isPromotedToFC?: boolean;
    fcHistory?: Array<{
      version: number;
      date: string;
      changedAt: string;
      changedBy: string;
    }>;
    status?: 'completed' | 'delayed' | 'not-started';
    plannedStart?: string;
    plannedEnd?: string;
    plannedStartDate?: string;
    plannedEndDate?: string;
    actualStart?: string;
    actualEnd?: string;
    actualStartDate?: string;
    actualEndDate?: string;
    calculatedDate?: string;
    duration?: number;
    linkedSubStageIds?: string[];
    linkedStageKeys?: string[];
  }>;
  stages: {
    [key in ProjectStage]?: {
      status: 'not-started' | 'in-progress' | 'completed' | 'delayed';
      progress: number;
      startDate?: string;
      endDate?: string;
    };
  } | Record<string, any>;
  customFields?: any[];
  holdHistory?: Array<{
    id: string;
    type: 'on-hold' | 'archived';
    startDate: string;
    endDate?: string;
    reason?: string;
    changedBy: string;
  }>;
  chargers?: ChargerData[];
}

export interface ProjectDetailProps {
  project?: ProjectDetailData;
  onUpdateProject?: (project: ProjectDetailData) => void;
}

interface MasterDataCustomField {
  id: string;
  title: string;
  datatype: 'text' | 'number' | 'date' | 'media' | 'select' | 'multiselect';
  value?: any;
  options?: string[];
  mandatory?: boolean;
  category: 'charging-stations' | 'project-details';
  sectionName?: string;
  selectionMode?: 'single' | 'multiple';
  optionSource?: 'manual' | 'spares-list' | 'partner-list' | 'partners-dso' | 'partners-supplier' | 'partners-municipality';
}

const MASTER_DATA_CUSTOM_FIELDS_STORAGE_KEY = 'masterDataCustomFields';

const DEFAULT_PROJECT_DETAIL_SECTIONS = [
  'Station Details',
  'Team Details',
  'DSO',
  'Contractor Details',
  'Sub Contractor Details',
  'Other Details'
];

interface ProjectPartnerForCompletion {
  name: string;
  role: string;
}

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

type MilestoneFCEntry = NonNullable<ProjectDetailData['milestoneHistory']>[number] & {
  linkedProjectMilestoneId?: string;
  templateMilestoneName?: string;
  templateMilestoneDescription?: string;
};


// Project timeline bar rendered with ECharts. It shows planned baseline, actual activity, holds/delays, and milestone dates.
const ProjectGanttBar: React.FC<{ project: ProjectDetailData }> = ({ project }) => {
  const plannedStart = project.plannedStart || project.startDate;
  const plannedEnd = project.plannedEnd || project.endDate || project.fcDate;
  const actualStart = project.actualStart || project.liveFromDate || project.startDate;
  const actualEnd = project.actualEnd || (project.status === 'completed' ? project.endDate : dayjs().format('YYYY-MM-DD'));

  const toDay = (value?: string | null) => {
    if (!value) return null;
    const parsed = dayjs(value, ['YYYY-MM-DD', 'DD/MM/YYYY', 'D MMM YYYY'], true);
    const fallback = dayjs(value);
    const date = parsed.isValid() ? parsed : fallback;
    return date.isValid() ? date.startOf('day') : null;
  };

  const plannedStartDate = toDay(plannedStart) || dayjs().startOf('day');
  const plannedEndDate = toDay(plannedEnd) || plannedStartDate.add(90, 'day');
  const actualStartDate = toDay(actualStart) || plannedStartDate;
  const rawActualEndDate = toDay(actualEnd) || dayjs().startOf('day');
  const actualEndDate = rawActualEndDate.isBefore(actualStartDate) ? actualStartDate.add(1, 'day') : rawActualEndDate;

  const milestoneMarkers = (project.milestoneHistory || [])
    .map((milestone, index) => {
      const plannedStart = toDay(milestone.plannedStart || milestone.plannedStartDate || milestone.calculatedDate || milestone.date);
      const plannedEnd = toDay(milestone.plannedEnd || milestone.plannedEndDate) || plannedStart;
      const actualStart = toDay(milestone.actualStart || milestone.actualStartDate || milestone.date);
      const actualEnd = toDay(milestone.actualEnd || milestone.actualEndDate) || actualStart;
      
      const pinDate = actualEnd || plannedEnd;

      // Determine Status
      let status = 'Not started';
      if (milestone.actualEnd || milestone.actualEndDate) {
        status = 'Completed';
      } else if (milestone.actualStart || milestone.actualStartDate) {
        status = 'In-Progress';
      } else if (actualEnd) { // fallback if only 'date' is present but we consider it actual
        status = 'Completed';
      } else if (plannedEnd && plannedEnd.isBefore(dayjs(), 'day')) {
        status = 'Delayed';
      } else if (plannedStart) {
        status = 'In-Progress';
      }

      // Find Linked KPI
      const milestoneName = milestone.name || milestone.condition;
      const linkedKPI = Object.entries(KPI_MILESTONE_FALLBACKS).find(([_, config]) => 
        config.startMilestoneName === milestoneName || config.endMilestoneName === milestoneName
      )?.[0];
      
      const kpiLabel = linkedKPI ? linkedKPI.replace('kpi_', '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'General Milestone';

      return { 
        index: index + 1, 
        milestone, 
        plannedStart,
        plannedEnd,
        actualStart,
        actualEnd,
        pinDate,
        status,
        kpiLabel,
        checklist: milestone.condition || 'No checklist linked'
      };
    })
    .filter(marker => marker.pinDate);

  const timelineDates = [plannedStartDate, plannedEndDate, actualStartDate, actualEndDate, 
    ...milestoneMarkers.map(m => m.pinDate).filter((date): date is dayjs.Dayjs => Boolean(date))
  ];
  const dataMin = dayjs(Math.min(...timelineDates.map(date => date.valueOf())));
  const dataMax = dayjs(Math.max(...timelineDates.map(date => date.valueOf())));
  const center = dataMin.add(dataMax.diff(dataMin, 'day') / 2, 'day');
  const minWindow = 96;
  const currentDiff = dataMax.diff(dataMin, 'day');
  const axisStart = currentDiff < minWindow ? center.subtract(minWindow/2, 'day') : dataMin.subtract(5, 'day');
  const axisEnd = currentDiff < minWindow ? center.add(minWindow/2, 'day') : dataMax.add(5, 'day');

  const getProjectColor = () => {
    if (project.status === 'completed') return '#1890ff';
    if (actualEndDate.isAfter(plannedEndDate)) return '#ff4d4f';
    return '#52c41a';
  };

  const holdPeriods = (project.holdHistory || [])
    .map(hold => {
      const start = toDay(hold.startDate);
      const end = toDay(hold.endDate) || dayjs().startOf('day');
      if (!start || !end || end.isBefore(start)) return null;
      return { start, end };
    })
    .filter(Boolean) as Array<{ start: dayjs.Dayjs; end: dayjs.Dayjs }>;

  const activeSegments: Array<{ start: dayjs.Dayjs; end: dayjs.Dayjs }> = [];
  let currentPos = actualStartDate;
  const sortedHolds = [...holdPeriods].sort((a, b) => a.start.diff(b.start));

  sortedHolds.forEach(hold => {
    if (hold.start.isAfter(currentPos)) {
      activeSegments.push({ start: currentPos, end: hold.start });
    }
    currentPos = hold.end.isAfter(currentPos) ? hold.end : currentPos;
  });
  if (actualEndDate.isAfter(currentPos)) {
    activeSegments.push({ start: currentPos, end: actualEndDate });
  }

  const segmentData = [
    { 
      name: 'Overall Planned Schedule', 
      value: [plannedStartDate.valueOf(), plannedEndDate.valueOf(), 0, 'bg'], 
      itemStyle: { color: '#e8e8e8' },
      dates: { start: plannedStartDate.format(DATE_DISPLAY_FORMAT), end: plannedEndDate.format(DATE_DISPLAY_FORMAT) }
    },
    ...activeSegments.map(seg => ({ 
      name: 'Actual Progress', 
      value: [seg.start.valueOf(), seg.end.valueOf(), 0, 'active'], 
      itemStyle: { color: getProjectColor() },
      dates: { start: seg.start.format(DATE_DISPLAY_FORMAT), end: seg.end.format(DATE_DISPLAY_FORMAT) }
    })),
    ...holdPeriods.map(hold => ({ 
      name: 'Project On Hold', 
      value: [hold.start.valueOf(), hold.end.valueOf(), 0, 'hold'], 
      itemStyle: { color: '#ff7875' },
      dates: { start: hold.start.format(DATE_DISPLAY_FORMAT), end: hold.end.format(DATE_DISPLAY_FORMAT) }
    }))
  ];

  const milestoneData = milestoneMarkers.map(m => ({
    name: m.milestone.name || m.milestone.condition,
    value: [m.pinDate!.valueOf(), 0],
    markerIndex: m.index,
    plannedStartLabel: m.plannedStart ? m.plannedStart.format(DATE_DISPLAY_FORMAT) : 'N/A',
    plannedEndLabel: m.plannedEnd ? m.plannedEnd.format(DATE_DISPLAY_FORMAT) : 'N/A',
    actualStartLabel: m.actualStart ? m.actualStart.format(DATE_DISPLAY_FORMAT) : 'Pending',
    actualEndLabel: m.actualEnd ? m.actualEnd.format(DATE_DISPLAY_FORMAT) : 'Pending',
    condition: m.checklist,
    status: m.status,
    kpi: m.kpiLabel
  }));

  const option = {
    animation: false,
    tooltip: { 
      trigger: 'item', 
      confine: true,
      formatter: (params: any) => {
        // Detect Milestone series (scatter)
        if (params.data && params.data.markerIndex) {
          const d = params.data;
          const statusColor = d.status === 'Completed' ? '#1890ff' : d.status === 'Delayed' ? '#ff4d4f' : '#52c41a';
          
          return `<div style="font-weight:600;margin-bottom:4px;color:#172b4d;padding-bottom:4px;border-bottom:1px solid #ebecf0">Milestone ${d.markerIndex}: ${params.name}</div>
                  <div style="margin-bottom:4px">
                    <div style="font-size:11px;color:#8c8c8c;margin-bottom:2px">Planned: <span style="font-weight:500;color:#172b4d">${d.plannedStartLabel}</span> to <span style="font-weight:500;color:#172b4d">${d.plannedEndLabel}</span></div>
                    <div style="font-size:11px;color:#8c8c8c">Actual: <span style="font-weight:500;color:#1890ff">${d.actualStartLabel}</span> to <span style="font-weight:500;color:#1890ff">${d.actualEndLabel}</span></div>
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;padding-top:4px;border-top:1px dashed #ebecf0">
                    <div style="font-size:11px;color:#8c8c8c">KPI: <span style="color:#172b4d">${d.kpi}</span></div>
                    <div style="font-size:11px;font-weight:600;color:${statusColor}">${d.status}</div>
                  </div>`;
        }
        // Timeline segments (custom series) - Unified Project Level Popper
        if (params.data && params.data.dates) {
          return `<div style="font-weight:600;margin-bottom:4px;color:#172b4d;padding-bottom:4px;border-bottom:1px solid #ebecf0">Project Timeline Summary</div>
                  <div style="margin-bottom:4px">
                    <div style="font-size:11px;color:#8c8c8c;margin-bottom:2px">Planned: <span style="font-weight:500;color:#172b4d">${plannedStartDate.format(DATE_DISPLAY_FORMAT)}</span> to <span style="font-weight:500;color:#172b4d">${plannedEndDate.format(DATE_DISPLAY_FORMAT)}</span></div>
                    <div style="font-size:11px;color:#8c8c8c">Actual: <span style="font-weight:500;color:#1890ff">${actualStartDate.format(DATE_DISPLAY_FORMAT)}</span> to <span style="font-weight:500;color:#1890ff">${actualEndDate.format(DATE_DISPLAY_FORMAT)}</span></div>
                  </div>
                  ${params.name === 'Project On Hold' ? `<div style="margin-top:4px;padding:2px 6px;background:#fff1f0;border-radius:3px;color:#cf1322;font-size:10px;font-weight:500;text-align:center">Hovering On-Hold segment</div>` : ''}`;
        }
        return params.name;
      }
    },
    legend: {
      show: true, top: 0, right: 20, itemWidth: 12, itemHeight: 12, textStyle: { color: '#8c8c8c', fontSize: 11 },
      data: [
        { name: 'Planned', icon: 'roundRect', itemStyle: { color: '#e8e8e8' } },
        { name: 'Actual', icon: 'roundRect', itemStyle: { color: '#52c41a' } },
        { name: 'On Hold', icon: 'roundRect', itemStyle: { color: '#ff7875' } }
      ]
    },
    grid: { top: 35, right: 20, bottom: 25, left: 20, containLabel: false },
    xAxis: {
      type: 'time', min: axisStart.valueOf(), max: axisEnd.valueOf(),
      axisLine: { lineStyle: { color: '#d9d9d9' } },
      axisTick: { show: false }, splitLine: { show: false },
      axisLabel: { color: '#8c8c8c', fontSize: 10, formatter: (v: number) => dayjs(v).format('D MMM') }
    },
    yAxis: { type: 'category', data: ['Timeline'], show: false },
    series: [
      {
        name: 'Timeline', type: 'custom',
        renderItem: (_params: any, api: any) => {
          const y = api.value(2);
          const start = api.coord([api.value(0), y]);
          const end = api.coord([api.value(1), y]);
          const type = api.value(3);
          const bgHeight = 22;
          const barHeight = 8;
          if (type === 'bg') {
            return {
              type: 'rect',
              shape: { x: start[0], y: start[1] - bgHeight / 2, width: Math.max(end[0] - start[0], 2), height: bgHeight, r: 4 },
              style: api.style()
            };
          }
          return {
            type: 'rect',
            shape: { x: start[0], y: start[1] - barHeight / 2, width: Math.max(end[0] - start[0], 2), height: barHeight, r: 2 },
            style: api.style()
          };
        },
        encode: { x: [0, 1], y: 2 }, data: segmentData, z: 2
      },
      { name: 'Milestones', type: 'scatter', symbol: 'circle', symbolSize: 18, data: milestoneData, itemStyle: { color: '#ff4d4f', borderColor: '#fff', borderWidth: 2, shadowBlur: 4, shadowColor: 'rgba(0,0,0,0.2)' }, label: { show: true, formatter: (p: any) => p.data.markerIndex, color: '#fff', fontSize: 10, fontWeight: 700 }, z: 12 }
    ]
  };

  return (
    <div style={{ width: '100%', height: 100, backgroundColor: '#fff', borderRadius: 8, marginBottom: 8, padding: '4px 0' }}>
      <ReactECharts option={option} style={{ height: '100%', width: '100%' }} />
    </div>
  );
};

const ProjectProgressBar = ProjectGanttBar;




const ProjectDetail: React.FC<ProjectDetailProps> = ({ project: propsProject, onUpdateProject }) => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const calendarModalRef = useRef<HTMLDivElement>(null);

  // Parse URL parameters for view and expanded stage
  const urlParams = new URLSearchParams(location.search);
  const initialView = urlParams.get('view') || 'kanban';
  const expandAll = urlParams.get('expandAll') === 'true';
  const contextTab = urlParams.get('tab');
  const contextArchivedType = urlParams.get('archivedType');
  const isArchivedOnHoldContext = contextTab === 'archived' && contextArchivedType === 'on-hold';
  const isArchived = contextTab === 'archived';

  console.log('URL params:', location.search);
  console.log('expandAll from URL:', expandAll);

  const [activeTab, setActiveTab] = useState(initialView);
  const [tasks, setTasks] = useState<Task[]>(mockKanbanTasks);
  const currentUserName = 'Sarah Johnson';

  // Try to find project from prototypeData first, fallback to mockProjectData
  const getInitialProjectData = (): ProjectDetailData => {
    const prototypeProject = (prototypeData.projects as any[]).find(p => p.key === projectId);

    if (prototypeProject) {
      // Map prototypeData project to ProjectDetailData format
      return {
        id: prototypeProject.key,
        name: prototypeProject.stationName,
        stationName: prototypeProject.stationName,
        description: '',
        status: prototypeProject.lifecycleStatus === 'completed' ? 'completed' : 'active',
        lifecycleStatus: prototypeProject.lifecycleStatus === 'archived' || isArchived
          ? 'archived'
          : prototypeProject.lifecycleStatus === 'completed' ? 'completed' : undefined,
        startDate: prototypeProject.plannedStart || '2024-01-15',
        endDate: prototypeProject.plannedEnd || '2024-12-31',
        plannedStart: prototypeProject.plannedStart,
        plannedEnd: prototypeProject.plannedEnd,
        actualStart: prototypeProject.actualStart,
        actualEnd: prototypeProject.actualEnd,
        signatureDate: prototypeProject.signatureDate,
        progress: prototypeProject.progress || 0,
        manager: prototypeProject.assignees?.[0] || 'Sarah Johnson',
        team: prototypeProject.assignees || [],
        budget: 2500000,
        actualCost: 1650000,
        isLive: !isArchived && prototypeProject.lifecycleStatus !== 'draft',
        liveFromDate: isArchived ? undefined : prototypeProject.actualStart,
        avgEnergySold: isArchived ? undefined : 245.6,
        fcVersion: prototypeProject.fcVersion || 1,
        fcDate: prototypeProject.fcDate || '2024-12-31',
        fcHistory: mockProjectData.fcHistory,
        milestoneHistory: prototypeProject.milestoneHistory || mockProjectData.milestoneHistory,
        holdHistory: prototypeProject.holdHistory, // Include holdHistory from prototypeData
        stages: mockProjectData.stages
      };
    }

    return {
      ...mockProjectData,
      isLive: !isArchived,
      liveFromDate: isArchived ? undefined : '2024-01-15',
      avgEnergySold: isArchived ? undefined : 245.6
    };
  };

  const [project, setProject] = useState<ProjectDetailData>(propsProject || getInitialProjectData());

  useEffect(() => {
    if (propsProject) {
      setProject(propsProject);
    }
  }, [propsProject]);
  const [isInfoModalVisible, setIsInfoModalVisible] = useState(false);
  const [isFCModalVisible, setIsFCModalVisible] = useState(false);
  const [masterDataMilestoneTemplates, setMasterDataMilestoneTemplates] = useState<MasterDataMilestoneTemplateSnapshot[]>([]);
  const [selectedFCFilterKey, setSelectedFCFilterKey] = useState<string>(PROJECT_END_DATE_FC_FILTER);
  const [isMilestoneModalVisible, setIsMilestoneModalVisible] = useState(false);
  const [isAddMilestoneModalVisible, setIsAddMilestoneModalVisible] = useState(false);
  const [isActivityModalVisible, setIsActivityModalVisible] = useState(false);
  const [isKPIModalVisible, setIsKPIModalVisible] = useState(false);
  const [isArchiveModalVisible, setIsArchiveModalVisible] = useState(false);
  const [selectedFCDate, setSelectedFCDate] = useState<string>('');
  const [selectedMilestoneDate, setSelectedMilestoneDate] = useState<string>('');
  const [newMilestoneDescription, setNewMilestoneDescription] = useState<string>('');
  const [newMilestoneDate, setNewMilestoneDate] = useState<string>('');
  const [milestoneData, setMilestoneData] = useState<any[]>([]);
  const [isEditMilestoneModalVisible, setIsEditMilestoneModalVisible] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<any>(null);
  const [editingMilestoneRules, setEditingMilestoneRules] = useState<string | null>(null);
  const [editingDateMilestoneId, setEditingDateMilestoneId] = useState<string | null>(null);
  const [editingDateValue, setEditingDateValue] = useState<dayjs.Dayjs | null>(null);
  const [editingMilestoneRulesState, setEditingMilestoneRulesState] = useState<{
    dateType?: 'start-date' | 'signature-date' | 'checklist-start-date' | 'checklist-end-date' | 'stage-start-date' | 'stage-end-date' | 'milestone-start-date' | 'milestone-end-date';
    startDateSource?: 'actual' | 'planned';
    offsetDirection?: 'after' | 'before';
    offsetDays?: number;
    linkedStageKeys?: ProjectStage[];
    linkedSubStageIds?: string[];
    duration?: number;
  }>({});

  // New milestone form state with rules
  const [newMilestoneRules, setNewMilestoneRules] = useState<{
    dateType?: 'start-date' | 'signature-date' | 'checklist-start-date' | 'checklist-end-date' | 'stage-start-date' | 'stage-end-date' | 'milestone-start-date' | 'milestone-end-date';
    startDateSource?: 'actual' | 'planned';
    offsetDirection?: 'after' | 'before';
    offsetDays?: number;
    linkedStageKeys?: ProjectStage[];
    linkedSubStageIds?: string[];
    duration?: number;
  }>({});

  // Declarative milestone interface state (matching TemplateBuilderPage)
  const [milestoneNameInput, setMilestoneNameInput] = useState('');
  const [milestoneOffsetDirection, setMilestoneOffsetDirection] = useState<'after' | 'before' | null>(null);
  const [milestoneOffsetDays, setMilestoneOffsetDays] = useState<number | null>(null);
  const [milestoneReferenceDateType, setMilestoneReferenceDateType] = useState<'signature' | 'start-date' | 'end-date' | 'checklist-start-date' | 'checklist-end-date' | 'stage-start-date' | 'stage-end-date' | 'milestone-start-date' | 'milestone-end-date'>('signature');
  const [milestoneReferenceDateSource, setMilestoneReferenceDateSource] = useState<'actual' | 'planned' | null>(null);
  const [milestoneReferenceChecklistId, setMilestoneReferenceChecklistId] = useState<string | null>(null);
  const [milestoneReferenceStageKey, setMilestoneReferenceStageKey] = useState<ProjectStage | null>(null);
  const [milestoneReferenceMilestoneId, setMilestoneReferenceMilestoneId] = useState<string | null>(null);
  const [milestoneEndRuleDirection, setMilestoneEndRuleDirection] = useState<'after' | 'before' | null>('after');
  const [milestoneEndRuleDays, setMilestoneEndRuleDays] = useState<number | null>(150);
  const [milestoneEndRuleUnit, setMilestoneEndRuleUnit] = useState<'days' | 'weeks' | 'months'>('days');
  const [milestoneEndDateMode, setMilestoneEndDateMode] = useState<'duration' | 'date-reference'>('duration');
  const [milestoneLinkedStageKeys, setMilestoneLinkedStageKeys] = useState<ProjectStage[]>([]);
  const [milestoneLinkedChecklistIds, setMilestoneLinkedChecklistIds] = useState<string[]>([]);
  const [completionTargetType, setCompletionTargetType] = useState<'checklist' | 'stage' | 'project'>('stage');

  // Modal visibility states
  const [isMilestoneNameModalOpen, setIsMilestoneNameModalOpen] = useState(false);
  const [isStartRuleModalOpen, setIsStartRuleModalOpen] = useState(false);
  const [isStartReferenceModalOpen, setIsStartReferenceModalOpen] = useState(false);
  const [isEndDateModalOpen, setIsEndDateModalOpen] = useState(false);
  const [ganttExpandAll, setGanttExpandAll] = useState(true);
  const [isCompletionTargetModalOpen, setIsCompletionTargetModalOpen] = useState(false);

  // Calculate milestone status based on date (only completed or delayed)
  const calculateMilestoneStatus = (milestone: any): 'completed' | 'delayed' => {
    if (!milestone.date) return 'delayed';

    const milestoneDate = dayjs(milestone.date);
    const today = dayjs();

    if (milestoneDate.isBefore(today, 'day') || milestoneDate.isSame(today, 'day')) {
      return 'completed';
    } else {
      return 'delayed';
    }
  };

  // Calculate date from rules
  const calculateDateFromRules = (rules: any, project: ProjectDetailData): string | null => {
    if (!rules.dateType) return null;

    if (rules.dateType === 'start-date') {
      const refDate = rules.startDateSource === 'planned'
        ? dayjs(project.startDate)
        : dayjs(project.startDate); // Use actual if available

      if (!refDate.isValid()) return null;

      const offset = rules.offsetDays || 0;
      const calculated = rules.offsetDirection === 'after'
        ? refDate.add(offset, 'day')
        : refDate.subtract(offset, 'day');

      return calculated.format('YYYY-MM-DD');
    }

    // For other date types, would need to check linked stages/checklists
    // For now, return null and let user set manually
    return null;
  };

  const handleMilestoneFieldChange = (id: string, field: 'condition' | 'date' | 'duration', value: string | number) => {
    setMilestoneData(prev => {
      const updated = prev.map(milestone => {
        if (milestone.id !== id) return milestone;

        if (field === 'date') {
          const hasDate = !!value;
          const updatedMilestone = {
            ...milestone,
            date: value as string,
            changedBy: hasDate ? currentUserName : '',
            changedAt: hasDate ? dayjs().format('YYYY-MM-DD') : milestone.changedAt,
            status: hasDate ? calculateMilestoneStatus({ ...milestone, date: value as string }) : milestone.status,
          };
          return updatedMilestone;
        }

        if (field === 'duration') {
          const duration = typeof value === 'number' ? value : parseInt(value as string);
          const startDate = milestone.date ? dayjs(milestone.date) : null;
          const endDate = startDate ? startDate.add(duration, 'day') : null;
          return {
            ...milestone,
            duration,
            endDate: endDate ? endDate.format('YYYY-MM-DD') : undefined,
          };
        }

        return {
          ...milestone,
          [field]: value,
        };
      });

      setProject(prevProject => ({
        ...prevProject,
        milestoneHistory: updated
      }));

      return updated;
    });
  };

  const handleMilestoneRulesChange = (id: string, rules: any) => {
    setMilestoneData(prev => {
      const updated = prev.map(milestone => {
        if (milestone.id !== id) return milestone;

        const calculatedDate = calculateDateFromRules(rules, project);
        const updatedMilestone = {
          ...milestone,
          ...rules,
          calculatedDate,
          date: calculatedDate || milestone.date,
          status: calculatedDate ? calculateMilestoneStatus({ ...milestone, date: calculatedDate }) : milestone.status,
        };
        return updatedMilestone;
      });

      setProject(prevProject => ({
        ...prevProject,
        milestoneHistory: updated
      }));

      return updated;
    });
    setEditingMilestoneRules(null);
  };

  const handleMilestoneDateEdit = (milestoneId: string, currentDate: string | null) => {
    setEditingDateMilestoneId(milestoneId);
    setEditingDateValue(currentDate ? dayjs(currentDate) : null);
  };

  const updateMilestoneFCDate = (
    milestoneId: string,
    newDate: string,
    entrySeed?: MilestoneFCEntry,
    forcePromote?: boolean
  ) => {
    const changedAt = dayjs().format('YYYY-MM-DD');
    const projectMilestones = project.milestoneHistory || [];
    const existingMilestoneIndex = projectMilestones.findIndex(m => m.id === milestoneId);
    const existingMilestone = existingMilestoneIndex >= 0 ? projectMilestones[existingMilestoneIndex] : null;
    const shouldTrackAsFC = Boolean(forcePromote || entrySeed?.isPromotedToFC || existingMilestone?.isPromotedToFC);

    const buildHistory = (milestone?: NonNullable<ProjectDetailData['milestoneHistory']>[number] | null) => {
      if (milestone?.fcHistory && milestone.fcHistory.length > 0) {
        return [...milestone.fcHistory];
      }

      if (milestone?.date) {
        return [{
          version: 1,
          date: milestone.date,
          changedAt: milestone.changedAt,
          changedBy: milestone.changedBy
        }];
      }

      return [] as Array<{
        version: number;
        date: string;
        changedAt: string;
        changedBy: string;
      }>;
    };

    const updatedHistory = existingMilestoneIndex >= 0
      ? projectMilestones.map(m => {
        if (m.id !== milestoneId) return m;

        if (!shouldTrackAsFC) {
          return {
            ...m,
            date: newDate,
            changedAt,
            changedBy: currentUserName,
            status: calculateMilestoneStatus({ ...m, date: newDate })
          };
        }

        const existingFCHistory = buildHistory(m);
        const latestEntry = existingFCHistory[existingFCHistory.length - 1];
        const nextFCHistory =
          latestEntry?.date === newDate
            ? existingFCHistory
            : [
              ...existingFCHistory,
              {
                version: (latestEntry?.version || 0) + 1,
                date: newDate,
                changedAt,
                changedBy: currentUserName
              }
            ];
        const currentFCEntry = nextFCHistory[nextFCHistory.length - 1];

        return {
          ...m,
          date: newDate,
          changedAt: currentFCEntry?.changedAt || changedAt,
          changedBy: currentFCEntry?.changedBy || currentUserName,
          isPromotedToFC: true,
          fcHistory: nextFCHistory,
          status: calculateMilestoneStatus({ ...m, date: newDate })
        };
      })
      : [
        ...projectMilestones,
        {
          id: milestoneId,
          name: (entrySeed?.templateMilestoneName || entrySeed?.name || entrySeed?.condition || 'Milestone FC').trim(),
          condition: (entrySeed?.templateMilestoneDescription || entrySeed?.condition || entrySeed?.templateMilestoneName || entrySeed?.name || 'Milestone FC').trim(),
          date: newDate,
          changedAt,
          changedBy: currentUserName,
          isPromotedToFC: shouldTrackAsFC,
          fcHistory: shouldTrackAsFC ? [{
            version: 1,
            date: newDate,
            changedAt,
            changedBy: currentUserName
          }] : undefined,
          status: calculateMilestoneStatus({ date: newDate })
        }
      ];

    setProject(prevProject => ({
      ...prevProject,
      milestoneHistory: updatedHistory as any
    }));

    setMilestoneData(
      [...updatedHistory]
        .map(m => ({
          ...m,
          status: m.status || calculateMilestoneStatus(m),
          duration: m.duration || 30
        }))
        .sort((a, b) => {
          const dateA = a.date ? dayjs(a.date).valueOf() : 0;
          const dateB = b.date ? dayjs(b.date).valueOf() : 0;
          return dateB - dateA;
        })
    );
  };

  const handleMilestoneDateSave = (milestoneId: string) => {
    if (!editingDateValue) {
      message.warning('Please select a date');
      return;
    }

    const newDate = editingDateValue.format('YYYY-MM-DD');
    const entrySeed = promotedMilestoneFCEntries.find(entry =>
      entry.id === milestoneId || entry.linkedProjectMilestoneId === milestoneId
    );
    updateMilestoneFCDate(milestoneId, newDate, entrySeed, false);

    message.success('Milestone date updated successfully');
    setEditingDateMilestoneId(null);
    setEditingDateValue(null);
  };

  const handleMilestoneDateCancel = () => {
    setEditingDateMilestoneId(null);
    setEditingDateValue(null);
  };

  const handleMilestoneDelete = (id: string) => {
    const updatedHistory = (project.milestoneHistory || []).filter(milestone => milestone.id !== id);

    setProject(prevProject => ({
      ...prevProject,
      milestoneHistory: updatedHistory as any
    }));

    setMilestoneData(prev => prev.filter(milestone => milestone.id !== id));
    message.success('Milestone deleted successfully');
  };

  // Initialize milestone data when modal opens
  useEffect(() => {
    if (isMilestoneModalVisible && project.milestoneHistory) {
      const dataWithStatus = project.milestoneHistory.map(m => ({
        ...m,
        status: m.status || calculateMilestoneStatus(m),
        duration: m.duration || 30 // Ensure duration is always set
      }));
      setMilestoneData([...dataWithStatus].sort((a, b) => {
        const dateA = a.date ? new Date(a.date).getTime() : 0;
        const dateB = b.date ? new Date(b.date).getTime() : 0;
        return dateB - dateA;
      }));
    }
  }, [isMilestoneModalVisible, project.milestoneHistory]);

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Handle drag end
  const handleMilestoneDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setMilestoneData((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        const reordered = arrayMove(items, oldIndex, newIndex);

        // Update project milestone history with reordered milestones
        setProject((prevProject) => ({
          ...prevProject,
          milestoneHistory: reordered
        }));

        return reordered;
      });
    }
  };
  const [archiveStatus, setArchiveStatus] = useState<'on-hold' | 'deactivate' | 'reactivate'>(
    isArchivedOnHoldContext ? 'reactivate' : 'on-hold'
  );
  const [archiveReason, setArchiveReason] = useState<string>('');
  const [isTakeLiveModalVisible, setIsTakeLiveModalVisible] = useState(false);
  const [isLiveEditModalVisible, setIsLiveEditModalVisible] = useState(false);
  const [isRebaselineModalVisible, setIsRebaselineModalVisible] = useState(false);
  const [isAddChecklistModalVisible, setIsAddChecklistModalVisible] = useState(false);
  const [isCompleteProjectModalVisible, setIsCompleteProjectModalVisible] = useState(false);
  const [selectedLiveDate, setSelectedLiveDate] = useState<string>('');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [bulkTakeLiveDate, setBulkTakeLiveDate] = useState<string>('');
  const [includePreventiveMaintenance, setIncludePreventiveMaintenance] = useState(false);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false);
  const [isMapModalVisible, setIsMapModalVisible] = useState(false);
  const [isCalendarModalVisible, setIsCalendarModalVisible] = useState(false);
  const [isFCConfirmModalVisible, setIsFCConfirmModalVisible] = useState(false);
  const [tempSelectedFCDate, setTempSelectedFCDate] = useState<string>('');
  const projectDetailRef = useRef<HTMLDivElement>(null);
  const projectHeaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const headerEl = projectHeaderRef.current;
    const detailEl = projectDetailRef.current;
    if (!headerEl || !detailEl) return;
    const updateOffset = () => {
      const h = headerEl.getBoundingClientRect().height;
      detailEl.style.setProperty('--project-header-bottom', `${64 + h}px`);
    };
    updateOffset();
    const observer = new ResizeObserver(updateOffset);
    observer.observe(headerEl);
    window.addEventListener('resize', updateOffset);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateOffset);
    };
  }, [project]);

  const [isEditing, setIsEditing] = useState(false);
  const [editingSections, setEditingSections] = useState<{
    stationDetails: boolean;
    dsoDetails: boolean;
    otherDetails: boolean;
    partnerDetails: boolean;
    contractorDetails: boolean;
    subContractorDetails: boolean;
    chargersDetails: boolean;
    partnersSectionDetails: boolean;
    teamDetails: boolean;
  }>({
    stationDetails: false,
    dsoDetails: false,
    otherDetails: false,
    partnerDetails: false,
    contractorDetails: false,
    subContractorDetails: false,
    chargersDetails: false,
    partnersSectionDetails: false,
    teamDetails: false
  });
  const [teamLeadBackup, setTeamLeadBackup] = useState<string>('');
  const [editableData, setEditableData] = useState({
    stationName: 'Sri Saravana Bhavan',
    serialNumber: 'Abb-10199',
    chargerType: 'AC | DC',
    scheduledDate: '2 Oct 2024 - 3 Oct 2024',
    signatureDate: '',
    focDate: '',
    codDate: '',
    dsoApplicationNumber: 'A10283999',
    dsoName: 'Wiener Netze',
    dsoDataRichiestaDiAllaccio: '',
    dsoRichiestaAllaccio: [] as any[],
    dsoSpecificaTecnica: [] as any[],
    dsoPreventivo: [] as any[],
    dsoIstanzaUrbanistica: [] as any[],
    dsoQuietanzaPagamento: [] as any[],
    dsoCdr: '',
    dsoScadenzaPreventivo: '',
    dsoRichiestaConnessione: [] as any[],
    dsoRichiestaConnessioneData: '',
    dsoPreventivoRicevuto: [] as any[],
    dsoPreventivoRicevutoData: '',
    dsoPreventivoAccettato: [] as any[],
    dsoPreventivoAccettatoData: '',
    dsoPodPosatoData: '',
    dsoPodAttivoData: '',
    spares: [] as string[],
    optInst: '',
    pos: '',
    ownerEng: '',
    ownerInst: '',
    ownerHse: '',
    ownerFrazionamento: '',
    ownerNonAggravio: '',
    country: 'Austria',
    processStartDate: '14/04/2023',
    contactPerson: 'Oliver Thompson',
    contactNumber: '+43 27299282777',
    createdBy: 'James on 12 Oct 2024',
    assignedBy: 'Marcus Hale on 14 Oct 2024',
    teamLead: 'Liam',
    assignedTo: ['Liam', 'Sofia', 'Zara', 'Ethan'],
    connectionOwnership: 'Company',
    voltageType: 'Low Voltage',
    requiredPower: 0,
    locationPower: 0,
    dsoContactName: dsoContacts[0].name,
    dsoContactPhone: dsoContacts[0].phone,
    dsoContactEmail: dsoContacts[0].email,
    // Other Details fields
    baseInformation: '',
    landlord: '',
    stellantis: '',
    idHubspot: '',
    planimetria: '',
    convenzione: '',
    progettoElettrico: '',
    dico: '',
    visuraCatastale: '',
    proprietaParcheggio: '',
    cpi: '',
    pod: '',
    projectStatus: '',
    assignment: '',
    pm: '',
    status: '',
    propostaKo: '',
    dataKo: '',
    motivazioneKo: '',
    cpFirmatiTotali: 0,
    ac: 0,
    dc: 0,

    dcPlus: 0,
    hpc: 0,
    totaleCpInstallati: 0,
    installationPartner: '',
    projectManager: '',
    sparesContactPerson: '',
    sparesContactNumber: '',
    contractorName: 'Rapid Logistics',
    contractorContact: 'Robert Hayes',
    contractorPhone: '+91 91234 56789',
    contractorEmail: 'robert@rapidlogistics.com',
    subContractorName: 'BrightBlu Charging',
    subContractorContact: 'Natalie Quinn',
    subContractorPhone: '+91 99887 776655',
    subContractorEmail: 'natalie.q@brightblu.com',
    municipalityName: '',
    municipalityContact: '',
    // Additional partner fields matching the image
    dsoRegion: 'Central',
    dsoStatus: 'Application pending',
    dsoStatusEndDate: '',
    dsoDaysLeft: 'NA',
    dsoAttachments: [] as any[]
  });
  const [projectDetailCustomFields, setProjectDetailCustomFields] = useState<MasterDataCustomField[]>([]);

  useEffect(() => {
    try {
      const storedCustomFields = localStorage.getItem(MASTER_DATA_CUSTOM_FIELDS_STORAGE_KEY);
      if (!storedCustomFields) {
        setProjectDetailCustomFields([]);
        return;
      }

      const parsedCustomFields = JSON.parse(storedCustomFields);
      if (!Array.isArray(parsedCustomFields)) {
        setProjectDetailCustomFields([]);
        return;
      }

      setProjectDetailCustomFields(parsedCustomFields as MasterDataCustomField[]);
    } catch (error) {
      console.error('Failed to load master data custom fields:', error);
      setProjectDetailCustomFields([]);
    }
  }, [isInfoModalVisible]);

  const customProjectDetailSections = useMemo(() => {
    const groupedFields = new Map<string, MasterDataCustomField[]>();

    projectDetailCustomFields
      .filter(field => field.category === 'project-details')
      .forEach(field => {
        const sectionName = field.sectionName?.trim();
        if (!sectionName) return;

        const isDefaultSection = DEFAULT_PROJECT_DETAIL_SECTIONS.some(
          defaultSection => defaultSection.toLowerCase() === sectionName.toLowerCase()
        );
        if (isDefaultSection) return;

        if (!groupedFields.has(sectionName)) {
          groupedFields.set(sectionName, []);
        }
        groupedFields.get(sectionName)!.push(field);
      });

    return Array.from(groupedFields.entries()).map(([sectionName, fields]) => ({
      sectionName,
      fields
    }));
  }, [projectDetailCustomFields]);

  const getCustomFieldDisplayValue = (field: MasterDataCustomField): string => {
    const fieldValue = field.value;
    if (Array.isArray(fieldValue)) {
      return fieldValue.length > 0 ? fieldValue.join(', ') : '-';
    }
    if (fieldValue === null || fieldValue === undefined || fieldValue === '') {
      return '-';
    }
    return String(fieldValue);
  };

  const projectPartnersForCompletion = useMemo<ProjectPartnerForCompletion[]>(() => {
    const partnerCandidates: Array<{ name?: string; role: string }> = [
      { name: editableData.dsoName, role: 'DSO' },
      { name: editableData.contractorName, role: 'Contractor' },
      { name: editableData.subContractorName, role: 'Sub Contractor' },
      { name: editableData.installationPartner, role: 'Installation Partner' }
    ];

    const uniquePartners = new Map<string, ProjectPartnerForCompletion>();

    partnerCandidates.forEach(({ name, role }) => {
      const normalizedName = (name || '').trim();
      if (!normalizedName) return;
      const normalizedKey = normalizedName.toLowerCase();

      if (!uniquePartners.has(normalizedKey)) {
        uniquePartners.set(normalizedKey, { name: normalizedName, role });
      }
    });

    return Array.from(uniquePartners.values());
  }, [
    editableData.dsoName,
    editableData.contractorName,
    editableData.subContractorName,
    editableData.installationPartner
  ]);

  const mockSuppliers = [
    {
      name: 'Rapid Logistics',
      type: 'Contractor',
      contactPerson: 'Robert Hayes',
      phone: '+91 91234 56789',
      email: 'robert@rapidlogistics.com'
    },
    {
      name: 'EcoInstall Solutions',
      type: 'Contractor',
      contactPerson: 'Steven Walsh',
      phone: '+43 6649918274',
      email: 's.kumar@ecoinstall.at'
    },
    {
      name: 'BrightBlu Charging',
      type: 'Sub Contractor',
      contactPerson: 'Natalie Quinn',
      phone: '+91 99887 776655',
      email: 'natalie.q@brightblu.com'
    },
    {
      name: 'FastNet Electrical',
      type: 'Sub Contractor',
      contactPerson: 'Marco Rossi',
      phone: '+39 345 678 9012',
      email: 'm.rossi@fastnet.it'
    }
  ];
  const [dsoValidationErrors, setDsoValidationErrors] = useState<DsoValidationErrors>({});
  const [filters, setFilters] = useState<FilterState>({
    keyword: '',
    stage: [],
    assignee: [],
    priority: [],
    status: []
  });

  const [chargerData, setChargerData] = useState<ChargerData[]>(defaultChargerData);

  useEffect(() => {
    if (projectId === '1') {
      setChargerData(project1ChargerDataWithoutSerial);
    } else {
      setChargerData(defaultChargerData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only run when projectId changes
  }, [projectId]);


  // Draft list view state variables
  const [showAddTaskForm, setShowAddTaskForm] = useState<Record<ProjectStage, boolean>>({
    'technical-site-survey': false,
    'preliminary-quotation': false,
    'executive-design': false,
    'quotation': false,
    'permitting': false,
    'installation-planning': false,
    'installation': false,
    'grid-connection-waiting': false,
    'commissioning': false
  });
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignee: '',
    dataType: 'string'
  });

  const getAttachmentTypeFromFile = (file: File): 'image' | 'video' | 'document' => {
    const fileName = file.name.toLowerCase();
    const mimeType = (file.type || '').toLowerCase();

    if (
      mimeType.startsWith('image/') ||
      /\.(jpg|jpeg|png|gif|bmp|webp|svg|tiff|ico)$/.test(fileName)
    ) {
      return 'image';
    }

    if (
      mimeType.startsWith('video/') ||
      /\.(mp4|mov|avi|wmv|flv|webm|mkv|m4v|3gp)$/.test(fileName)
    ) {
      return 'video';
    }

    return 'document';
  };

  const formatAttachmentSize = (sizeInBytes: number): string => {
    if (sizeInBytes >= 1024 * 1024) {
      return `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
    }
    if (sizeInBytes >= 1024) {
      return `${Math.max(1, Math.round(sizeInBytes / 1024))} KB`;
    }
    return `${sizeInBytes} B`;
  };

  // Mock attachment data for the project
  const initialProjectAttachments: ProjectAttachment[] = [
    {
      id: '1',
      name: 'Site Survey Report.pdf',
      type: 'document' as const,
      url: '/attachments/site-survey.pdf',
      size: '2.4 MB',
      uploadedBy: 'John Smith',
      uploadedAt: '2024-01-15T10:30:00Z'
    },
    {
      id: '2',
      name: 'Installation Photos',
      type: 'image' as const,
      url: '/attachments/installation-photos.jpg',
      size: '1.8 MB',
      uploadedBy: 'Sarah Johnson',
      uploadedAt: '2024-01-20T14:15:00Z',
      thumbnail: '/images/image_1.jpg'
    },
    {
      id: '3',
      name: 'Equipment Specifications.docx',
      type: 'document' as const,
      url: '/attachments/equipment-specs.docx',
      size: '856 KB',
      uploadedBy: 'Mike Wilson',
      uploadedAt: '2024-01-18T09:45:00Z'
    },
    {
      id: '4',
      name: 'Site Layout Diagram.png',
      type: 'image' as const,
      url: '/attachments/site-layout.png',
      size: '3.2 MB',
      uploadedBy: 'Lisa Chen',
      uploadedAt: '2024-01-16T16:20:00Z',
      thumbnail: '/images/image_2.jpg'
    },
    {
      id: '5',
      name: 'Installation Progress Video.mp4',
      type: 'video' as const,
      url: '/attachments/progress-video.mp4',
      size: '15.7 MB',
      uploadedBy: 'David Brown',
      uploadedAt: '2024-01-22T11:30:00Z'
    },
    {
      id: '6',
      name: 'Safety Inspection Report.pdf',
      type: 'document' as const,
      url: '/attachments/safety-inspection.pdf',
      size: '1.2 MB',
      uploadedBy: 'Emma Davis',
      uploadedAt: '2024-01-21T13:45:00Z'
    },
    {
      id: '7',
      name: 'Equipment Installation.jpg',
      type: 'image' as const,
      url: '/attachments/equipment-installation.jpg',
      size: '2.1 MB',
      uploadedBy: 'Alex Thompson',
      uploadedAt: '2024-01-19T15:10:00Z',
      thumbnail: '/images/image_3.webp'
    },
    {
      id: '8',
      name: 'Project Timeline.xlsx',
      type: 'document' as const,
      url: '/attachments/project-timeline.xlsx',
      size: '456 KB',
      uploadedBy: 'Rachel Green',
      uploadedAt: '2024-01-17T12:00:00Z'
    }
  ];

  const [projectAttachments, setProjectAttachments] = useState<ProjectAttachment[]>(initialProjectAttachments);

  const handleProjectAttachmentUpload = (file: File) => {
    const attachmentType = getAttachmentTypeFromFile(file);
    const localUrl = URL.createObjectURL(file);

    const newAttachment = {
      id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      type: attachmentType,
      url: localUrl,
      size: formatAttachmentSize(file.size),
      uploadedBy: project.manager || 'Current User',
      uploadedAt: new Date().toISOString(),
      thumbnail: attachmentType === 'image' ? localUrl : undefined
    };

    setProjectAttachments(prev => [...prev, newAttachment]);
    message.success(`${file.name} uploaded successfully`);
    return false;
  };

  const handleProjectAttachmentDelete = (fileUrl: string) => {
    setProjectAttachments(prev => prev.filter(attachment => attachment.url !== fileUrl));
    message.success('Attachment deleted successfully');
  };

  // Convert projectAttachments to AttachmentGallery format
  const convertedProjectAttachments = projectAttachments.map(att => ({
    id: att.id,
    url: att.url,
    fileName: att.name,
    name: att.name,
    fileType: att.type,
    fileSize: parseFloat(att.size.replace(/[^\d.]/g, '')) * (att.size.includes('MB') ? 1024 * 1024 : att.size.includes('KB') ? 1024 : 1),
    createdAt: att.uploadedAt,
    updatedBy: att.uploadedBy,
  }));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return colors.semantic.success.main;
      case 'in-progress': return colors.semantic.info.main;
      case 'delayed': return colors.semantic.error.main;
      default: return colors.neutral[400];
    }
  };

  const loadMasterDataMilestoneTemplates = () => {
    try {
      const storedMilestoneTemplates = localStorage.getItem(MASTER_DATA_MILESTONE_TEMPLATES_STORAGE_KEY);
      if (!storedMilestoneTemplates) {
        setMasterDataMilestoneTemplates([]);
        return;
      }

      const parsedMilestoneTemplates = JSON.parse(storedMilestoneTemplates);
      if (Array.isArray(parsedMilestoneTemplates)) {
        setMasterDataMilestoneTemplates(parsedMilestoneTemplates as MasterDataMilestoneTemplateSnapshot[]);
      }
    } catch (error) {
      console.error('Failed to load milestone templates from localStorage:', error);
      setMasterDataMilestoneTemplates([]);
    }
  };

  useEffect(() => {
    loadMasterDataMilestoneTemplates();
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return colors.semantic.error.main;
      case 'high': return colors.semantic.warning.main;
      case 'medium': return colors.semantic.info.main;
      case 'low': return colors.semantic.success.main;
      default: return colors.neutral[400];
    }
  };

  const handleTaskUpdate = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId ? { ...task, ...updates } : task
    ));
  };

  const handleTaskMove = (taskId: string, newStage: ProjectStage, newStatus?: string) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId ? { ...task, stage: newStage, status: (newStatus as any) || task.status } : task
    ));
  };

  const handleLiveChipClick = () => {
    setIsLiveEditModalVisible(true);
  };

  const handleFCClick = () => {
    loadMasterDataMilestoneTemplates();
    setSelectedFCFilterKey(PROJECT_END_DATE_FC_FILTER);
    setSelectedFCDate(project.fcDate);
    setTempSelectedFCDate('');
    setEditingDateMilestoneId(null);
    setEditingDateValue(null);
    setIsCalendarModalVisible(false);
    setIsFCModalVisible(true);
  };

  const openFCModalForMilestone = (milestoneId: string) => {
    loadMasterDataMilestoneTemplates();
    setSelectedFCFilterKey(`milestone:${milestoneId}`);
    setIsFCModalVisible(true);
  };

  const handleMilestoneClick = () => {
    setIsMilestoneModalVisible(true);
  };

  const handleAddMilestoneClick = () => {
    // Reset all declarative milestone state
    setMilestoneNameInput('');
    setNewMilestoneDescription('');
    setNewMilestoneDate('');
    setNewMilestoneRules({});
    setMilestoneOffsetDirection(null);
    setMilestoneOffsetDays(null);
    setMilestoneReferenceDateType('signature');
    setMilestoneReferenceDateSource(null);
    setMilestoneReferenceChecklistId(null);
    setMilestoneReferenceStageKey(null);
    setMilestoneReferenceMilestoneId(null);
    setMilestoneEndRuleDirection('after');
    setMilestoneEndRuleDays(150);
    setMilestoneEndRuleUnit('days');
    setMilestoneEndDateMode('duration');
    setMilestoneLinkedStageKeys([]);
    setMilestoneLinkedChecklistIds([]);
    setCompletionTargetType('stage');
    setIsAddMilestoneModalVisible(true);
  };

  const handleAddMilestoneSave = () => {
    const name = milestoneNameInput.trim() || newMilestoneDescription.trim();
    if (!name) {
      message.warning('Please enter a milestone name');
      return;
    }

    // Calculate start date from rules
    let calculatedStartDate: string | null = null;

    if (milestoneReferenceDateType === 'signature') {
      // Use project signature date (for now, use start date as placeholder)
      calculatedStartDate = project.startDate;
      if (milestoneOffsetDirection && milestoneOffsetDays != null) {
        const baseDate = dayjs(calculatedStartDate);
        calculatedStartDate = milestoneOffsetDirection === 'after'
          ? baseDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
          : baseDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
      }
    } else if (milestoneReferenceDateType === 'start-date') {
      const refDate = milestoneReferenceDateSource === 'planned'
        ? dayjs(project.startDate)
        : dayjs(project.startDate);
      if (milestoneOffsetDirection && milestoneOffsetDays != null) {
        calculatedStartDate = milestoneOffsetDirection === 'after'
          ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
          : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
      } else {
        calculatedStartDate = refDate.format('YYYY-MM-DD');
      }
    } else if (milestoneReferenceDateType === 'milestone-start-date') {
      // Reference to milestone start date (planned or actual)
      // For now, use project start date as placeholder - would need milestone selection in future
      const refDate = milestoneReferenceDateSource === 'planned'
        ? dayjs(project.startDate)
        : dayjs(project.startDate);
      if (milestoneOffsetDirection && milestoneOffsetDays != null) {
        calculatedStartDate = milestoneOffsetDirection === 'after'
          ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
          : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
      } else {
        calculatedStartDate = refDate.format('YYYY-MM-DD');
      }
    } else if (milestoneReferenceDateType === 'milestone-end-date') {
      // Reference to milestone end date (planned or actual)
      // For now, use project start date + 30 days as placeholder - would need milestone selection in future
      const refDate = milestoneReferenceDateSource === 'planned'
        ? dayjs(project.startDate).add(30, 'day')
        : dayjs(project.startDate).add(30, 'day');
      if (milestoneOffsetDirection && milestoneOffsetDays != null) {
        calculatedStartDate = milestoneOffsetDirection === 'after'
          ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
          : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
      } else {
        calculatedStartDate = refDate.format('YYYY-MM-DD');
      }
    } else if (milestoneReferenceDateType === 'checklist-start-date' || milestoneReferenceDateType === 'checklist-end-date') {
      // Reference to checklist start/end date
      // For now, use project start date as placeholder - would need checklist date lookup in future
      const refDate = milestoneReferenceDateSource === 'planned'
        ? dayjs(project.startDate)
        : dayjs(project.startDate);
      if (milestoneOffsetDirection && milestoneOffsetDays != null) {
        calculatedStartDate = milestoneOffsetDirection === 'after'
          ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
          : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
      } else {
        calculatedStartDate = refDate.format('YYYY-MM-DD');
      }
    } else if (milestoneReferenceDateType === 'stage-start-date' || milestoneReferenceDateType === 'stage-end-date') {
      // Reference to stage start/end date
      if (milestoneReferenceStageKey && project.stages[milestoneReferenceStageKey]) {
        const stageData = project.stages[milestoneReferenceStageKey]
        const stageDate = milestoneReferenceDateType === 'stage-start-date'
          ? (milestoneReferenceDateSource === 'planned' ? stageData.startDate : stageData.startDate)
          : (milestoneReferenceDateSource === 'planned' ? stageData.endDate : stageData.endDate)

        if (stageDate) {
          const refDate = dayjs(stageDate)
          if (milestoneOffsetDirection && milestoneOffsetDays != null) {
            calculatedStartDate = milestoneOffsetDirection === 'after'
              ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
              : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
          } else {
            calculatedStartDate = refDate.format('YYYY-MM-DD');
          }
        } else {
          // Fallback to stage date range
          const [startDate, endDate] = getStageDateRange(milestoneReferenceStageKey)
          const refDate = milestoneReferenceDateType === 'stage-start-date' ? startDate : endDate
          if (milestoneOffsetDirection && milestoneOffsetDays != null) {
            calculatedStartDate = milestoneOffsetDirection === 'after'
              ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
              : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
          } else {
            calculatedStartDate = refDate.format('YYYY-MM-DD');
          }
        }
      } else {
        // Fallback to stage date range
        const [startDate, endDate] = getStageDateRange('technical-site-survey')
        const refDate = milestoneReferenceDateType === 'stage-start-date' ? startDate : endDate
        if (milestoneOffsetDirection && milestoneOffsetDays != null) {
          calculatedStartDate = milestoneOffsetDirection === 'after'
            ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
            : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
        } else {
          calculatedStartDate = refDate.format('YYYY-MM-DD');
        }
      }
    }

    if (!calculatedStartDate) {
      calculatedStartDate = newMilestoneDate || project.startDate;
    }

    // Calculate end date from duration
    let endDate: string | undefined;
    if (milestoneEndDateMode === 'duration' && milestoneEndRuleDays != null && milestoneEndRuleDirection) {
      const startDate = dayjs(calculatedStartDate);
      const days = milestoneEndRuleUnit === 'days'
        ? milestoneEndRuleDays
        : milestoneEndRuleUnit === 'weeks'
          ? milestoneEndRuleDays * 7
          : milestoneEndRuleDays * 30;
      endDate = milestoneEndRuleDirection === 'after'
        ? startDate.add(days, 'day').format('YYYY-MM-DD')
        : startDate.subtract(days, 'day').format('YYYY-MM-DD');
    }

    // Build milestone rules object
    let dateType: string = 'signature-date';
    if (milestoneReferenceDateType === 'signature') {
      dateType = 'signature-date';
    } else if (milestoneReferenceDateType === 'start-date') {
      dateType = 'start-date';
    } else if (milestoneReferenceDateType === 'milestone-start-date') {
      dateType = 'milestone-start-date';
    } else if (milestoneReferenceDateType === 'milestone-end-date') {
      dateType = 'milestone-end-date';
    } else if (milestoneReferenceDateType === 'checklist-start-date') {
      dateType = 'checklist-start-date';
    } else if (milestoneReferenceDateType === 'checklist-end-date') {
      dateType = 'checklist-end-date';
    } else if (milestoneReferenceDateType === 'stage-start-date') {
      dateType = 'stage-start-date';
    } else if (milestoneReferenceDateType === 'stage-end-date') {
      dateType = 'stage-end-date';
    }

    const rules: any = {
      dateType: dateType,
      startDateSource: milestoneReferenceDateSource || 'actual',
      offsetDirection: milestoneOffsetDirection || undefined,
      offsetDays: milestoneOffsetDays || undefined,
      linkedStageKeys: milestoneLinkedStageKeys.length > 0 ? milestoneLinkedStageKeys : (milestoneReferenceStageKey ? [milestoneReferenceStageKey] : undefined),
      linkedSubStageIds: milestoneLinkedChecklistIds.length > 0 ? milestoneLinkedChecklistIds : (milestoneReferenceChecklistId ? [milestoneReferenceChecklistId] : undefined),
      linkedMilestoneId: milestoneReferenceMilestoneId || undefined,
      duration: milestoneEndDateMode === 'duration' && milestoneEndRuleDays != null
        ? (milestoneEndRuleUnit === 'days'
          ? milestoneEndRuleDays
          : milestoneEndRuleUnit === 'weeks'
            ? milestoneEndRuleDays * 7
            : milestoneEndRuleDays * 30)
        : undefined,
    };

    // Add new milestone to project data
    const newMilestone = {
      id: `milestone-${Date.now()}`,
      name: name,
      condition: name,
      date: calculatedStartDate,
      changedAt: dayjs().format('YYYY-MM-DD'),
      changedBy: currentUserName,
      status: calculateMilestoneStatus({ date: calculatedStartDate }),
      ...rules,
      calculatedDate: calculatedStartDate,
      endDate: endDate,
      duration: rules.duration || (endDate && calculatedStartDate ? dayjs(endDate).diff(dayjs(calculatedStartDate), 'day') : 30), // Ensure duration is always set
    };

    // Update project milestone history
    const updatedMilestones = [...(project.milestoneHistory || []), newMilestone];
    setProject((prevProject) => ({
      ...prevProject,
      milestoneHistory: updatedMilestones
    }));

    // Update milestone data state - ensure all milestones have status and duration
    const dataWithStatus = updatedMilestones.map(m => ({
      ...m,
      status: m.status || calculateMilestoneStatus(m),
      duration: m.duration || 30 // Ensure duration is always set
    }));

    setMilestoneData([...dataWithStatus].sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0;
      const dateB = b.date ? new Date(b.date).getTime() : 0;
      return dateB - dateA;
    }));

    message.success('Milestone added successfully');
    setIsAddMilestoneModalVisible(false);
    setNewMilestoneDescription('');
    setNewMilestoneDate('');
    setNewMilestoneRules({});
    setMilestoneNameInput('');
    setMilestoneOffsetDirection(null);
    setMilestoneOffsetDays(null);
    setMilestoneReferenceDateType('signature');
    setMilestoneEndRuleDirection('after');
    setMilestoneEndRuleDays(150);
    setMilestoneEndRuleUnit('days');
    setMilestoneEndDateMode('duration');
    setMilestoneLinkedStageKeys([]);
    setMilestoneLinkedChecklistIds([]);
    setCompletionTargetType('stage');
  };

  const handleEditMilestoneSave = () => {
    if (!editingMilestone) return;

    const name = milestoneNameInput.trim();
    if (!name) {
      message.warning('Please enter a milestone name');
      return;
    }

    // Calculate start date from rules
    let calculatedStartDate: string | null = null;

    if (milestoneReferenceDateType === 'signature') {
      calculatedStartDate = project.startDate;
      if (milestoneOffsetDirection && milestoneOffsetDays != null) {
        const baseDate = dayjs(calculatedStartDate);
        calculatedStartDate = milestoneOffsetDirection === 'after'
          ? baseDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
          : baseDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
      }
    } else if (milestoneReferenceDateType === 'start-date') {
      const refDate = milestoneReferenceDateSource === 'planned'
        ? dayjs(project.startDate)
        : dayjs(project.startDate);
      if (milestoneOffsetDirection && milestoneOffsetDays != null) {
        calculatedStartDate = milestoneOffsetDirection === 'after'
          ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
          : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
      } else {
        calculatedStartDate = refDate.format('YYYY-MM-DD');
      }
    } else if (milestoneReferenceDateType === 'milestone-start-date') {
      // Reference to milestone start date (planned or actual)
      // For now, use project start date as placeholder - would need milestone selection in future
      const refDate = milestoneReferenceDateSource === 'planned'
        ? dayjs(project.startDate)
        : dayjs(project.startDate);
      if (milestoneOffsetDirection && milestoneOffsetDays != null) {
        calculatedStartDate = milestoneOffsetDirection === 'after'
          ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
          : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
      } else {
        calculatedStartDate = refDate.format('YYYY-MM-DD');
      }
    } else if (milestoneReferenceDateType === 'milestone-end-date') {
      // Reference to milestone end date (planned or actual)
      // For now, use project start date + 30 days as placeholder - would need milestone selection in future
      const refDate = milestoneReferenceDateSource === 'planned'
        ? dayjs(project.startDate).add(30, 'day')
        : dayjs(project.startDate).add(30, 'day');
      if (milestoneOffsetDirection && milestoneOffsetDays != null) {
        calculatedStartDate = milestoneOffsetDirection === 'after'
          ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
          : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
      } else {
        calculatedStartDate = refDate.format('YYYY-MM-DD');
      }
    } else if (milestoneReferenceDateType === 'checklist-start-date' || milestoneReferenceDateType === 'checklist-end-date') {
      // Reference to checklist start/end date
      // For now, use project start date as placeholder - would need checklist date lookup in future
      const refDate = milestoneReferenceDateSource === 'planned'
        ? dayjs(project.startDate)
        : dayjs(project.startDate);
      if (milestoneOffsetDirection && milestoneOffsetDays != null) {
        calculatedStartDate = milestoneOffsetDirection === 'after'
          ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
          : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
      } else {
        calculatedStartDate = refDate.format('YYYY-MM-DD');
      }
    } else if (milestoneReferenceDateType === 'stage-start-date' || milestoneReferenceDateType === 'stage-end-date') {
      // Reference to stage start/end date
      if (milestoneReferenceStageKey && project.stages[milestoneReferenceStageKey]) {
        const stageData = project.stages[milestoneReferenceStageKey]
        const stageDate = milestoneReferenceDateType === 'stage-start-date'
          ? (milestoneReferenceDateSource === 'planned' ? stageData.startDate : stageData.startDate)
          : (milestoneReferenceDateSource === 'planned' ? stageData.endDate : stageData.endDate)

        if (stageDate) {
          const refDate = dayjs(stageDate)
          if (milestoneOffsetDirection && milestoneOffsetDays != null) {
            calculatedStartDate = milestoneOffsetDirection === 'after'
              ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
              : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
          } else {
            calculatedStartDate = refDate.format('YYYY-MM-DD');
          }
        } else {
          // Fallback to stage date range
          const [startDate, endDate] = getStageDateRange(milestoneReferenceStageKey)
          const refDate = milestoneReferenceDateType === 'stage-start-date' ? startDate : endDate
          if (milestoneOffsetDirection && milestoneOffsetDays != null) {
            calculatedStartDate = milestoneOffsetDirection === 'after'
              ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
              : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
          } else {
            calculatedStartDate = refDate.format('YYYY-MM-DD');
          }
        }
      } else {
        // Fallback to stage date range
        const [startDate, endDate] = getStageDateRange('technical-site-survey')
        const refDate = milestoneReferenceDateType === 'stage-start-date' ? startDate : endDate
        if (milestoneOffsetDirection && milestoneOffsetDays != null) {
          calculatedStartDate = milestoneOffsetDirection === 'after'
            ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
            : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
        } else {
          calculatedStartDate = refDate.format('YYYY-MM-DD');
        }
      }
    }

    if (!calculatedStartDate) {
      calculatedStartDate = editingMilestone.date || project.startDate;
    }

    // Calculate end date from duration
    let endDate: string | undefined;
    if (milestoneEndDateMode === 'duration' && milestoneEndRuleDays != null && milestoneEndRuleDirection) {
      const startDate = dayjs(calculatedStartDate);
      const days = milestoneEndRuleUnit === 'days'
        ? milestoneEndRuleDays
        : milestoneEndRuleUnit === 'weeks'
          ? milestoneEndRuleDays * 7
          : milestoneEndRuleDays * 30;
      endDate = milestoneEndRuleDirection === 'after'
        ? startDate.add(days, 'day').format('YYYY-MM-DD')
        : startDate.subtract(days, 'day').format('YYYY-MM-DD');
    }

    // Build milestone rules object
    let dateType: string = 'signature-date';
    if (milestoneReferenceDateType === 'signature') {
      dateType = 'signature-date';
    } else if (milestoneReferenceDateType === 'start-date') {
      dateType = 'start-date';
    } else if (milestoneReferenceDateType === 'milestone-start-date') {
      dateType = 'milestone-start-date';
    } else if (milestoneReferenceDateType === 'milestone-end-date') {
      dateType = 'milestone-end-date';
    } else if (milestoneReferenceDateType === 'checklist-start-date') {
      dateType = 'checklist-start-date';
    } else if (milestoneReferenceDateType === 'checklist-end-date') {
      dateType = 'checklist-end-date';
    } else if (milestoneReferenceDateType === 'stage-start-date') {
      dateType = 'stage-start-date';
    } else if (milestoneReferenceDateType === 'stage-end-date') {
      dateType = 'stage-end-date';
    }

    const rules: any = {
      dateType: dateType,
      startDateSource: milestoneReferenceDateSource || 'actual',
      offsetDirection: milestoneOffsetDirection || undefined,
      offsetDays: milestoneOffsetDays || undefined,
      linkedStageKeys: milestoneLinkedStageKeys.length > 0 ? milestoneLinkedStageKeys : undefined,
      linkedSubStageIds: milestoneLinkedChecklistIds.length > 0 ? milestoneLinkedChecklistIds : undefined,
      duration: milestoneEndDateMode === 'duration' && milestoneEndRuleDays != null
        ? (milestoneEndRuleUnit === 'days'
          ? milestoneEndRuleDays
          : milestoneEndRuleUnit === 'weeks'
            ? milestoneEndRuleDays * 7
            : milestoneEndRuleDays * 30)
        : undefined,
    };

    // Update milestone
    setMilestoneData(prev => {
      const updated = prev.map(m => {
        if (m.id === editingMilestone.id) {
          return {
            ...m,
            name: name,
            condition: name,
            date: calculatedStartDate,
            changedAt: dayjs().format('YYYY-MM-DD'),
            changedBy: currentUserName,
            status: calculateMilestoneStatus({ date: calculatedStartDate }),
            ...rules,
            calculatedDate: calculatedStartDate,
            endDate: endDate,
          };
        }
        return m;
      });

      setProject(prevProject => ({
        ...prevProject,
        milestoneHistory: updated
      }));

      return updated;
    });

    message.success('Milestone updated successfully');
    setIsEditMilestoneModalVisible(false);
    setEditingMilestone(null);
    setMilestoneNameInput('');
    setMilestoneOffsetDirection(null);
    setMilestoneOffsetDays(null);
    setMilestoneReferenceDateType('signature');
    setMilestoneEndRuleDirection('after');
    setMilestoneEndRuleDays(150);
    setMilestoneEndRuleUnit('days');
    setMilestoneEndDateMode('duration');
    setMilestoneLinkedStageKeys([]);
    setMilestoneLinkedChecklistIds([]);
    setCompletionTargetType('stage');
  };


  const handleFCChange = (date: any) => {
    if (date) {
      const newDate = date.format('YYYY-MM-DD');
      setSelectedFCDate(newDate);
    }
  };

  const handleFCSave = () => {
    if (selectedFCDate && selectedFCDate !== project.fcDate) {
      setIsFCConfirmModalVisible(true);
    } else {
      message.warning('Please select a different date');
    }
  };

  const handleFCConfirm = () => {
    if (selectedFCDate && selectedFCDate !== project.fcDate) {
      const newVersion = project.fcVersion + 1;
      const changedAt = dayjs().format('YYYY-MM-DD');

      setProject(prevProject => ({
        ...prevProject,
        fcDate: selectedFCDate,
        fcVersion: newVersion,
        fcHistory: [
          ...(prevProject.fcHistory || []),
          {
            version: newVersion,
            date: selectedFCDate,
            changedAt,
            changedBy: currentUserName
          }
        ]
      }) as any);

      message.success(`Project completion FC updated to ${selectedFCDate}`);
      setIsFCConfirmModalVisible(false);
      setIsFCModalVisible(false);
      setSelectedFCFilterKey(PROJECT_END_DATE_FC_FILTER);
      setIsCalendarModalVisible(false);
      setSelectedFCDate('');
      setTempSelectedFCDate('');
    } else {
      message.warning('Please select a different date');
    }
  };

  const handleFCConfirmCancel = () => {
    setIsFCConfirmModalVisible(false);
    setSelectedFCDate('');
    setTempSelectedFCDate('');
  };

  const sortedProjectFCHistory = useMemo(
    () => [...(project.fcHistory || [])].sort((a, b) => b.version - a.version),
    [project.fcHistory]
  );

  const getMilestoneFCLabel = (entry: MilestoneFCEntry, allTasks?: Task[]) => {
    // Priority 1: Linked Checklist (Task) title from project context
    if (allTasks && entry.linkedSubStageIds && entry.linkedSubStageIds.length > 0) {
      const task = allTasks.find(t => t.id === entry.linkedSubStageIds?.[0]);
      if (task) return task.title;
    }

    // Priority 2: Template-defined name/condition
    const milestoneName = (entry.templateMilestoneName || entry.name || '').trim();
    const milestoneCondition = (entry.templateMilestoneDescription || entry.condition || '').trim();
    const hasGenericName = /^milestone\s+\d+$/i.test(milestoneName);

    if (milestoneCondition && (hasGenericName || !milestoneName)) {
      return milestoneCondition;
    }

    return milestoneName || milestoneCondition || 'Milestone FC';
  };

  const promotedMilestoneFCEntries = useMemo<MilestoneFCEntry[]>(() => {
    const milestoneEntries = project.milestoneHistory || [];
    const normalizeMilestoneText = (value?: string) => (value || '').trim().toLowerCase();

    const promotedMasterDataMilestones = masterDataMilestoneTemplates.flatMap(template =>
      (template.milestones || [])
        .filter(milestone => milestone.isPromotedToFC)
        .map(milestone => ({
          templateId: template.id,
          templateName: template.name,
          ...milestone
        }))
    );

    const masterDataEntries = promotedMasterDataMilestones.map((templateMilestone) => {
      const matchedProjectMilestone = milestoneEntries.find(entry => {
        const templateTexts = [templateMilestone.name, templateMilestone.description]
          .map(normalizeMilestoneText)
          .filter(Boolean);
        const projectTexts = [entry.name, entry.condition]
          .map(normalizeMilestoneText)
          .filter(Boolean);
        return templateTexts.some(text => projectTexts.includes(text));
      });

      if (matchedProjectMilestone) {
        return {
          ...matchedProjectMilestone,
          isPromotedToFC: true,
          linkedProjectMilestoneId: matchedProjectMilestone.id,
          templateMilestoneName: templateMilestone.name,
          templateMilestoneDescription: templateMilestone.description
        };
      }

      return {
        id: `master-data-${templateMilestone.id}`,
        name: templateMilestone.name,
        condition: templateMilestone.description || templateMilestone.name,
        date: '',
        changedAt: '',
        changedBy: '',
        isPromotedToFC: true,
        linkedProjectMilestoneId: undefined,
        templateMilestoneName: templateMilestone.name,
        templateMilestoneDescription: templateMilestone.description
      };
    });

    const explicitlyPromotedEntries = milestoneEntries.filter(entry =>
      entry.isPromotedToFC || (entry.linkedSubStageIds && entry.linkedSubStageIds.length > 0)
    );

    // Merge them and remove duplicates based on linkedProjectMilestoneId or id
    const resultEntries = [...masterDataEntries];
    explicitlyPromotedEntries.forEach(entry => {
      const alreadyIncluded = resultEntries.some(res =>
        (res.linkedProjectMilestoneId && res.linkedProjectMilestoneId === entry.id) ||
        res.id === entry.id
      );
      if (!alreadyIncluded) {
        resultEntries.push({
          ...entry,
          isPromotedToFC: true,
          linkedProjectMilestoneId: entry.id,
          templateMilestoneName: entry.name || '',
          templateMilestoneDescription: entry.condition || ''
        });
      }
    });

    return resultEntries.sort((a, b) => {
      const dateA = a.date ? dayjs(a.date).valueOf() : 0;
      const dateB = b.date ? dayjs(b.date).valueOf() : 0;
      return dateB - dateA;
    });
  }, [masterDataMilestoneTemplates, project.milestoneHistory]);

  const fcFilterOptions = useMemo(
    () => [
      { value: PROJECT_END_DATE_FC_FILTER, label: 'Project End Date FC' },
      ...promotedMilestoneFCEntries.map(entry => ({
        value: `milestone:${entry.id}`,
        label: getMilestoneFCLabel(entry, tasks)
      }))
    ],
    [promotedMilestoneFCEntries, getMilestoneFCLabel, tasks]
  );

  const selectedMilestoneFCEntry = useMemo(
    () => promotedMilestoneFCEntries.find(entry => `milestone:${entry.id}` === selectedFCFilterKey) || null,
    [promotedMilestoneFCEntries, selectedFCFilterKey]
  );

  const selectedMilestoneFCHistory = useMemo(() => {
    if (!selectedMilestoneFCEntry) return [];

    if (selectedMilestoneFCEntry.fcHistory && selectedMilestoneFCEntry.fcHistory.length > 0) {
      return [...selectedMilestoneFCEntry.fcHistory].sort((a, b) => b.version - a.version);
    }

    return [
      {
        version: 1,
        date: selectedMilestoneFCEntry.date || '',
        changedAt: selectedMilestoneFCEntry.changedAt || '',
        changedBy: selectedMilestoneFCEntry.changedBy || ''
      }
    ];
  }, [selectedMilestoneFCEntry]);

  useEffect(() => {
    if (selectedFCFilterKey !== PROJECT_END_DATE_FC_FILTER && !selectedMilestoneFCEntry) {
      setSelectedFCFilterKey(PROJECT_END_DATE_FC_FILTER);
    }
  }, [selectedFCFilterKey, selectedMilestoneFCEntry]);

  // Debug effect for FC modal
  useEffect(() => {
    console.log('FC Confirm Modal state changed:', isFCConfirmModalVisible);
  }, [isFCConfirmModalVisible]);

  // Ensure calendar modal closes when FC modal closes
  useEffect(() => {
    if (!isFCModalVisible) {
      setIsCalendarModalVisible(false);
    }
  }, [isFCModalVisible]);

  // Ensure calendar modal closes when Milestone modal closes
  useEffect(() => {
    if (!isMilestoneModalVisible) {
      setIsCalendarModalVisible(false);
    }
  }, [isMilestoneModalVisible]);

  // Handle click outside calendar modal
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (calendarModalRef.current && !calendarModalRef.current.contains(event.target as Node)) {
        setIsCalendarModalVisible(false);
      }
    };

    if (isCalendarModalVisible) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isCalendarModalVisible]);

  const handleNotificationClick = () => {
    setIsActivityModalVisible(true);
  };

  const handleArchiveConfirm = () => {
    if (!archiveStatus) {
      message.error('Please select a status');
      return;
    }

    // Archived On-Hold context: allow Reactivate / Deactivate flows
    if (isArchivedOnHoldContext) {
      if (archiveStatus === 'reactivate') {
        message.success('Project re-activated successfully.');
        console.log(
          `Project ${project.name} re-activated by ${currentUserName}. Reason: ${archiveReason || 'No reason provided'
          }`
        );
        setIsArchiveModalVisible(false);
        setArchiveReason('');
        // In a real app, update project lifecycleStatus to in-progress and log activity
        navigate('/installation'); // In-progress is the default tab
        return;
      }

      if (archiveStatus === 'deactivate') {
        message.success('Project de-activated successfully.');
        console.log(
          `Project ${project.name} de-activated by ${currentUserName}. Reason: ${archiveReason || 'No reason provided'
          }`
        );
        setIsArchiveModalVisible(false);
        setArchiveReason('');
        // In a real app, keep project in archived tab with deactivated status and log activity
        navigate('/installation');
        return;
      }
    }

    // Default archive flow (from non-archived tabs)
    message.success(`Project archived with status: ${archiveStatus}`);
    console.log(
      `Project ${project.name} archived with status "${archiveStatus}" by ${currentUserName}. Reason: ${archiveReason || 'No reason provided'
      }`
    );
    setIsArchiveModalVisible(false);
    setArchiveStatus('on-hold');
    setArchiveReason('');
    // Here you would typically navigate to archived projects or update project status
    navigate('/installation');
  };

  const handleArchiveCancel = () => {
    setIsArchiveModalVisible(false);
    setArchiveStatus('on-hold');
    setArchiveReason('');
  };

  const handleLiveDateChange = (date: any) => {
    if (date) {
      const newDate = date.format('YYYY-MM-DD');
      setSelectedLiveDate(newDate);
    }
  };

  const handleTakeLiveConfirm = () => {
    if (selectedLiveDate) {
      message.success(`Station will go live on ${selectedLiveDate}`);
      setIsTakeLiveModalVisible(false);
      setSelectedLiveDate('');
    } else {
      message.warning('Please select a live date');
    }
  };

  const handleTakeLiveCancel = () => {
    setIsTakeLiveModalVisible(false);
    setSelectedLiveDate('');
  };

  const handleProjectComplete = (completionData: any) => {
    console.log('Project completed with data:', completionData);
    message.success(`Project completed successfully on ${completionData.completionDate}`);

    if (Array.isArray(completionData?.partnerRatings)) {
      try {
        localStorage.setItem(
          `project-partner-ratings-${project.id}`,
          JSON.stringify({
            projectId: project.id,
            savedAt: new Date().toISOString(),
            partnerRatings: completionData.partnerRatings
          })
        );
      } catch (error) {
        console.error('Failed to save partner ratings:', error);
      }
    }

    setProject(prevProject => ({
      ...prevProject,
      status: 'completed'
    }));
    setIsCompleteProjectModalVisible(false);

    navigate('/installation');
  };

  const handleActionClick = (key: string) => {
    switch (key) {
      case 'take-live':
        setIsTakeLiveModalVisible(true);
        break;
      case 'complete':
        setIsCompleteProjectModalVisible(true);
        break;
      case 'rebaseline':
        setIsRebaselineModalVisible(true);
        break;
      case 'archive':
        setIsArchiveModalVisible(true);
        break;
      default:
        message.info('Action executed successfully!');
    }
  };

  const handleEditDetails = () => {
    setIsEditing(true);
  };

  const handleSectionEdit = (section: 'stationDetails' | 'dsoDetails' | 'partnerDetails' | 'otherDetails' | 'contractorDetails' | 'subContractorDetails' | 'chargersDetails' | 'partnersSectionDetails' | 'teamDetails') => {
    if (section === 'teamDetails') {
      setTeamLeadBackup(editableData.teamLead);
    }
    setEditingSections(prev => ({ ...prev, [section]: true }));
  };

  const handleSectionSave = (section: 'stationDetails' | 'dsoDetails' | 'partnerDetails' | 'otherDetails' | 'contractorDetails' | 'subContractorDetails' | 'chargersDetails' | 'partnersSectionDetails' | 'teamDetails') => {
    setEditingSections(prev => ({ ...prev, [section]: false }));
    const sectionName = section === 'stationDetails' ? 'Project' :
      section === 'partnerDetails' ? 'DSO' :
        section === 'contractorDetails' ? 'Contractor' :
          section === 'subContractorDetails' ? 'Sub Contractor' :
            section === 'chargersDetails' ? 'Chargers' :
              section === 'partnersSectionDetails' ? 'Partners' :
                section === 'teamDetails' ? 'Team' : 'Other';
    message.success(`${sectionName} details updated successfully`);
  };

  const handleSectionCancel = (section: 'stationDetails' | 'dsoDetails' | 'partnerDetails' | 'otherDetails' | 'contractorDetails' | 'subContractorDetails' | 'chargersDetails' | 'partnersSectionDetails' | 'teamDetails') => {
    if (section === 'teamDetails') {
      setEditableData(prev => ({ ...prev, teamLead: teamLeadBackup }));
    }
    setEditingSections(prev => ({ ...prev, [section]: false }));
  };

  const handleSaveDetails = () => {
    // Current validation is for the old DSO section fields which are no longer in the UI.
    // We'll reset errors and close editing mode for now.
    setDsoValidationErrors({});
    setIsEditing(false);
    message.success('Project details updated successfully');
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    // Reset to original data if needed
  };

  const handleFieldChange = (field: string, value: any) => {
    if (field === 'dsoContactName') {
      const contact = dsoContacts.find(c => c.name === value);
      if (contact) {
        setEditableData(prev => ({
          ...prev,
          dsoContactName: contact.name,
          dsoContactPhone: contact.phone,
          dsoContactEmail: contact.email
        }));
        return;
      }
    } else if (field === 'dsoContactPhone') {
      const contact = dsoContacts.find(c => c.phone === value);
      if (contact) {
        setEditableData(prev => ({
          ...prev,
          dsoContactName: contact.name,
          dsoContactPhone: contact.phone,
          dsoContactEmail: contact.email
        }));
        return;
      }
    } else if (field === 'dsoContactEmail') {
      const contact = dsoContacts.find(c => c.email === value);
      if (contact) {
        setEditableData(prev => ({
          ...prev,
          dsoContactName: contact.name,
          dsoContactPhone: contact.phone,
          dsoContactEmail: contact.email
        }));
        return;
      }
    }
    setEditableData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const projectProgress = useMemo(() => {
    const completedTasks = tasks.filter(task => task.completed).length;
    return Math.round((completedTasks / tasks.length) * 100);
  }, [tasks]);

  const tasksByStage = useMemo(() => {
    return stageOrder.reduce((acc, stage) => {
      acc[stage] = tasks.filter(task => task.stage === stage);
      return acc;
    }, {} as Record<ProjectStage, Task[]>);
  }, [tasks, stageOrder]);

  // Filter tasks based on current filters
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      // Keyword search
      if (filters.keyword) {
        const searchLower = filters.keyword.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(searchLower);
        const matchesDescription = task.description?.toLowerCase().includes(searchLower);
        const matchesAssignee = task.assignee?.toLowerCase().includes(searchLower);
        
        if (!matchesTitle && !matchesDescription && !matchesAssignee) {
          return false;
        }
      }

      // Stage filter
      if (filters.stage.length > 0 && !filters.stage.includes(task.stage)) {
        return false;
      }

      // Assignee filter
      if (filters.assignee.length > 0 && (!task.assignee || !filters.assignee.includes(task.assignee))) {
        return false;
      }

      // Priority filter
      if (filters.priority.length > 0 && !filters.priority.includes(task.priority)) {
        return false;
      }

      // Status filter (completed vs not completed)
      if (filters.status.length > 0) {
        const taskStatus = task.completed ? 'completed' : 'not-started';
        if (!filters.status.includes(taskStatus)) {
          return false;
        }
      }

      return true;
    });
  }, [tasks, filters]);

  // Update tasksByStage to use filtered tasks
  const filteredTasksByStage = useMemo(() => {
    return stageOrder.reduce((acc, stage) => {
      acc[stage] = filteredTasks.filter(task => task.stage === stage);
      return acc;
    }, {} as Record<ProjectStage, Task[]>);
  }, [filteredTasks, stageOrder]);

  // Get stage date range (using the original logic)
  const getStageDateRange = (stage: ProjectStage) => {
    const ranges = {
      'technical-site-survey': [dayjs('2024-01-15'), dayjs('2024-02-28')],
      'preliminary-quotation': [dayjs('2024-03-01'), dayjs('2024-03-31')],
      'executive-design': [dayjs('2024-04-01'), dayjs('2024-04-30')],
      'quotation': [dayjs('2024-05-01'), dayjs('2024-05-15')],
      'permitting': [dayjs('2024-05-16'), dayjs('2024-06-30')],
      'installation-planning': [dayjs('2024-07-01'), dayjs('2024-08-31')],
      'installation': [dayjs('2024-09-01'), dayjs('2024-10-31')],
      'grid-connection-waiting': [dayjs('2024-11-01'), dayjs('2024-11-30')],
      'commissioning': [dayjs('2024-12-01'), dayjs('2024-12-31')]
    };
    return ranges[stage] || [dayjs('2020-11-08'), dayjs('2020-12-23')];
  };

  // Draft list view handlers
  const handleAddNewChecklistItem = () => {
    message.info('Add checklist functionality would be implemented here');
  };

  const handleAddTask = (stage: ProjectStage) => {
    setShowAddTaskForm(prev => ({ ...prev, [stage]: true }));
    setNewTask({
      title: '',
      description: '',
      assignee: project?.manager || project?.assignees?.[0] || '',
      dataType: 'string'
    });
  };

  const handleSaveNewTask = (stage: ProjectStage) => {
    if (!newTask.title.trim()) {
      message.error('Please enter a task title');
      return;
    }

    const newTaskItem: Task = {
      id: `task-${Date.now()}`,
      title: newTask.title,
      description: newTask.description,
      assignee: newTask.assignee,
      stage: stage,
      dueDate: new Date().toISOString(),
      completed: false,
      priority: 'medium' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setTasks(prev => [...prev, newTaskItem]);
    message.success(`New task "${newTask.title}" added to ${stageLabels[stage]}!`);

    setShowAddTaskForm(prev => ({ ...prev, [stage]: false }));
    setNewTask({
      title: '',
      description: '',
      assignee: '',
      dataType: 'string'
    });
  };

  const handleKanbanTaskAdd = (stage: ProjectStage, task: Partial<Task>) => {
    const newTaskItem: Task = {
      id: `task-${Date.now()}`,
      title: task.title || 'New Task',
      description: task.description || '',
      assignee: task.assignee || '',
      stage: stage,
      dueDate: new Date().toISOString(),
      completed: false,
      priority: 'medium' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...task // Include any extra fields like status
    };

    setTasks(prev => [...prev, newTaskItem]);
  };

  const handleCancelAddTask = (stage: ProjectStage) => {
    setShowAddTaskForm(prev => ({ ...prev, [stage]: false }));
    setNewTask({
      title: '',
      description: '',
      assignee: '',
      dataType: 'string'
    });
  };

  const renderChecklistItem = (task: Task) => {
    return (
      <div
        key={task.id}
        style={{
          padding: '8px 0',
          borderBottom: '1px solid #f0f0f0'
        }}
      >
        <Row gutter={[16, 16]} align="middle">
          <Col flex="1">
            <Input
              placeholder="Enter Description"
              value={task.description || ''}
              onChange={(e) => handleTaskUpdate(task.id, { description: e.target.value })}
              style={{ fontSize: '12px' }}
            />
          </Col>

          <Col style={{ width: '180px' }}>
            <Select
              placeholder="Select Data Type"
              style={{ width: '100%' }}
            >
              <Option value="text">Text</Option>
              <Option value="textarea">Long Text</Option>
              <Option value="number">Number</Option>
              <Option value="date">Date</Option>
              <Option value="multiple_choice">Multiple Choice</Option>
              <Option value="dropdown">Dropdown</Option>
              <Option value="radio">Radio</Option>
              <Option value="checkbox">Checkbox</Option>
              <Option value="image">Image</Option>
              <Option value="video">Video</Option>
              <Option value="document">Document</Option>
              <Option value="email">Email</Option>
            </Select>
          </Col>

          <Col style={{ display: 'flex', alignItems: 'center' }}>
            <Checkbox
              checked={Boolean(task.required)}
              onChange={(e) => handleTaskUpdate(task.id, { required: e.target.checked })}
              style={{ fontSize: '13px' }}
            >
              Required
            </Checkbox>
          </Col>

          <Col>
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faTrash} />}
              onClick={() => message.info('Delete functionality would be implemented here')}
              style={{
                color: '#E23151',
                border: 'none',
                boxShadow: 'none'
              }}
            />
          </Col>
        </Row>

        {task.title && task.title.toLowerCase().includes('choice') && (
          <div style={{ marginTop: '12px', paddingLeft: '16px' }}>
            <Text strong style={{ display: 'block', marginBottom: '8px' }}>
              Options
            </Text>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Radio checked style={{ color: '#E23151' }} />
                <Text>Approved</Text>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Radio style={{ color: '#E23151' }} />
                <Text>Rejected</Text>
              </div>
              <Button
                type="text"
                style={{
                  color: '#E23151',
                  padding: '0',
                  fontSize: '12px',
                  border: 'none',
                  boxShadow: 'none'
                }}
              >
                + Add Option
              </Button>
            </Space>
          </div>
        )}
      </div>
    );
  };

  if (!project) {
    return <div>Project not found</div>;
  }

  return (
    <div ref={projectDetailRef} className="project-detail">
      {/* Header */}
      <div ref={projectHeaderRef} className="project-header" style={{ marginBottom: '0px' }}>
        <Space direction="vertical" size="small" style={{ width: '100%' }}>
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
              {
                title: (
                  <Button
                    type="text"
                    onClick={() => navigate('/installation')}
                    style={{ padding: 0, height: 'auto', color: '#666666' }}
                  >
                    Installation
                  </Button>
                )
              },
              { title: project.name }
            ]} 
          />

          <Row justify="space-between" align="middle">
            <Col>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                <Title level={4} style={{ margin: 0, color: colors.text.primary }}>
                  {project.name}
                </Title>
                {project.isLive && !isArchived && (
                  <Tooltip
                    title={
                      <div>
                        <div>Live from: {project.liveFromDate}</div>
                        <div>Avg Energy Sold per Day: {project.avgEnergySold} kWh</div>
                      </div>
                    }
                  >
                    <Tag
                      icon={<FontAwesomeIcon icon={faBolt} style={{ fontSize: '16px' }} />}
                      color="success"
                      style={{
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 12px',
                        fontSize: '14px',
                        fontWeight: '500'
                      }}
                      onClick={handleLiveChipClick}
                    >
                      Live
                      <FontAwesomeIcon icon={faArrowUp} style={{ fontSize: '12px', transform: 'rotate(45deg)' }} />
                    </Tag>
                  </Tooltip>
                )}



              </div>
            </Col>

            <Col flex="1" style={{ display: 'flex', justifyContent: 'center' }}>
              <div style={{ width: '100%', maxWidth: '400px' }}>
                <CommonSearchInput
                  placeholder={t('Search for checklists')}
                  value={filters.keyword}
                  onChange={(val) => setFilters(prev => ({ ...prev, keyword: val }))}
                />
              </div>
            </Col>

            <Col>
              <Space size="middle">
                <Tooltip title="Project Details">
                  <Badge
                    dot={chargerData.some(c => (!c.cpid || c.cpid.trim() === '') && c.requestStatus === 'approved')}
                    offset={[-2, 5]}
                    style={{ width: '10px', height: '10px', backgroundColor: '#ff4d4f' }}
                  >
                    <Button
                      type="text"
                      icon={<FontAwesomeIcon icon={faInfoCircle} style={{ fontSize: '16px' }} />}
                      onClick={() => setIsInfoModalVisible(true)}
                      style={{
                        width: '40px',
                        height: '40px',
                        padding: '0',
                        border: '1px solid #d9d9d9',
                        borderRadius: '8px',
                        backgroundColor: '#ffffff',
                        color: '#666666',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.border = '1px solid #1890ff';
                        e.currentTarget.style.backgroundColor = '#f0f8ff';
                        e.currentTarget.style.color = '#1890ff';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.border = '1px solid #d9d9d9';
                        e.currentTarget.style.backgroundColor = '#ffffff';
                        e.currentTarget.style.color = '#666666';
                      }}
                    />
                  </Badge>
                </Tooltip>
                <Tooltip title="KPI">
                  <Button
                    type="text"
                    icon={<FontAwesomeIcon icon={faChartLine} style={{ fontSize: '16px' }} />}
                    onClick={() => setIsKPIModalVisible(true)}
                    style={{
                      width: '40px',
                      height: '40px',
                      padding: '0',
                      border: '1px solid #d9d9d9',
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      color: '#666666',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.border = '1px solid #722ed1';
                      e.currentTarget.style.backgroundColor = '#f9f0ff';
                      e.currentTarget.style.color = '#722ed1';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.border = '1px solid #d9d9d9';
                      e.currentTarget.style.backgroundColor = '#ffffff';
                      e.currentTarget.style.color = '#666666';
                    }}
                  />
                </Tooltip>
                <Tooltip title="Station Details">
                  <Button
                    type="text"
                    icon={<FontAwesomeIcon icon={faChargingStation} style={{ fontSize: '16px' }} />}
                    onClick={() => setIsMapModalVisible(true)}
                    style={{
                      width: '40px',
                      height: '40px',
                      padding: '0',
                      border: '1px solid #d9d9d9',
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      color: '#666666',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.border = '1px solid #52c41a';
                      e.currentTarget.style.backgroundColor = '#f6ffed';
                      e.currentTarget.style.color = '#52c41a';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.border = '1px solid #d9d9d9';
                      e.currentTarget.style.backgroundColor = '#ffffff';
                      e.currentTarget.style.color = '#666666';
                    }}
                  />
                </Tooltip>
                <Tooltip title="Gallery">
                  <Button
                    type="text"
                    icon={<FontAwesomeIcon icon={faImage} style={{ fontSize: '16px' }} />}
                    onClick={() => setIsAttachmentModalVisible(true)}
                    style={{
                      width: '40px',
                      height: '40px',
                      padding: '0',
                      border: '1px solid #d9d9d9',
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      color: '#666666',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.border = '1px solid #fa8c16';
                      e.currentTarget.style.backgroundColor = '#fff7e6';
                      e.currentTarget.style.color = '#fa8c16';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.border = '1px solid #d9d9d9';
                      e.currentTarget.style.backgroundColor = '#ffffff';
                      e.currentTarget.style.color = '#666666';
                    }}
                  />
                </Tooltip>
                <Badge count={3} size="small" offset={[-4, 4]}>
                  <Button
                    icon={<FontAwesomeIcon icon={faBell} style={{ fontSize: '16px' }} />}
                    style={{
                      width: '40px',
                      height: '40px',
                      padding: '0',
                      border: '1px solid #d9d9d9',
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      color: '#666666',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.border = '1px solid #ff4d4f';
                      e.currentTarget.style.backgroundColor = '#fff2f0';
                      e.currentTarget.style.color = '#ff4d4f';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.border = '1px solid #d9d9d9';
                      e.currentTarget.style.backgroundColor = '#ffffff';
                      e.currentTarget.style.color = '#666666';
                    }}
                    onClick={handleNotificationClick}
                  />
                </Badge>
                <Button
                  onClick={handleFCClick}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: '#f6f8fa',
                    border: '1px solid #e1e5e9',
                    color: '#172b4d'
                  }}
                >
                  <span style={{ fontWeight: '600', color: '#172b4d' }}>FC</span>
                  <Tooltip
                    title="Forecast (FC) represents the most current and accurate completion date for this project based on all available information and current progress."
                    placement="top"
                  >
                    <FontAwesomeIcon icon={faCircleInfo}
                      style={{
                        fontSize: '12px',
                        color: '#8c8c8c',
                        cursor: 'help',
                        flexShrink: 0
                      }}
                    />
                  </Tooltip>
                </Button>
                <Dropdown
                  menu={{
                    items: [
                      ...(isArchived ? [] : [{
                        key: 'take-live',
                        label: 'Take Live',
                        icon: <FontAwesomeIcon icon={faArrowUp} style={{ transform: 'rotate(45deg)' }} />
                      }]),
                      {
                        key: 'complete',
                        label: 'Complete',
                        icon: <FontAwesomeIcon icon={faCircleCheck} />
                      },
                      {
                        key: 'rebaseline',
                        label: 'Rebaseline',
                        icon: <FontAwesomeIcon icon={faRotateRight} />
                      },
                      {
                        key: 'archive',
                        label: isArchived ? 'Unarchive' : 'Archive',
                        icon: <FontAwesomeIcon icon={faInbox} />
                      }
                    ],
                    onClick: ({ key }) => handleActionClick(key)
                  }}
                >
                  <Button icon={<FontAwesomeIcon icon={faCaretDown} />}>
                    Actions
                  </Button>
                </Dropdown>
              </Space>
            </Col>
          </Row>
        </Space>
      </div>
      

      {/* KPI Metrics and Timeline Section */}
      <Row gutter={[16, 16]}>
        {/* KPI Metric Cards */}
        <Col xs={24}>
          <div style={{ marginBottom: '10px' }}>
            <Title level={5} style={{ margin: 0, marginBottom: 0 }}>KPI Metrics</Title>
          </div>
          <Row gutter={[12, 12]}>
            {(() => {
              type KPITargetCard = {
                id: string;
                name: string;
                targetDays: number;
                startMilestoneName?: string;
                endMilestoneName?: string;
                startChecklistName?: string;
                endChecklistName?: string;
              };

              type KPILinkedMilestoneEntry = {
                phase: 'Start' | 'End';
                milestoneName: string;
                checklistName: string;
                plannedStart?: string;
                actualStart?: string;
                plannedEnd?: string;
                actualEnd?: string;
              };


              // Get KPI targets from master data (localStorage) or use defaults
              const getKpiTargets = (): KPITargetCard[] => {
                try {
                  // Try to get templates from localStorage (where master data stores them)
                  const templatesData = localStorage.getItem('templatesData');
                  if (templatesData) {
                    const templates = JSON.parse(templatesData);
                    // Find the first template with KPI targets (assuming projects use Installation template)
                    const template = templates.find((t: any) =>
                      t.templateType === 'Installation' && t.kpiTargets && t.kpiTargets.length > 0
                    );
                    if (template && template.kpiTargets) {
                      const checklistNameById = new Map<string, string>();
                      (template.stages || []).forEach((stage: any) => {
                        const stageLabel = stage?.stageLabel || stage?.stageKey || 'Stage';
                        (stage?.subStages || []).forEach((subStage: any) => {
                          if (!subStage?.id) return;
                          const checklistTitle = subStage?.title || 'Untitled checklist';
                          checklistNameById.set(subStage.id, `${stageLabel} - ${checklistTitle}`);
                        });
                      });

                      return template.kpiTargets.map((kpi: any) => ({
                        id: kpi.id || `kpi_${String(kpi.name || '').toLowerCase().replace(/\s+/g, '_')}`,
                        name: kpi.name,
                        targetDays: kpi.targetDays || 0,
                        startMilestoneName: kpi.startMilestoneName || KPI_MILESTONE_FALLBACKS[kpi.id]?.startMilestoneName,
                        endMilestoneName: kpi.endMilestoneName || KPI_MILESTONE_FALLBACKS[kpi.id]?.endMilestoneName,
                        startChecklistName: (() => {
                          const linkedChecklistIds = Array.isArray(kpi.linkedChecklistItemIds) ? kpi.linkedChecklistItemIds : [];
                          const startChecklistId = kpi.startChecklistId || linkedChecklistIds[0];
                          if (startChecklistId) return checklistNameById.get(startChecklistId);
                          const fallbackName = KPI_MILESTONE_FALLBACKS[kpi.id]?.startChecklistName;
                          if (fallbackName) return fallbackName;
                          return kpi.dateType === 'project-end-date' ? 'Project End Date' : 'Signature Date';
                        })(),
                        endChecklistName: (() => {
                          const linkedChecklistIds = Array.isArray(kpi.linkedChecklistItemIds) ? kpi.linkedChecklistItemIds : [];
                          const endChecklistId = kpi.endChecklistId || linkedChecklistIds[linkedChecklistIds.length - 1];
                          if (endChecklistId) return checklistNameById.get(endChecklistId);
                          const fallbackName = KPI_MILESTONE_FALLBACKS[kpi.id]?.endChecklistName;
                          if (fallbackName) return fallbackName;
                          if (kpi.completionTargetType === 'project' || kpi.endDateType) {
                            return kpi.endDateType === 'signature-date' ? 'Signature Date' : 'Project End Date';
                          }
                          return undefined;
                        })()
                      }));
                    }
                  }
                } catch (error) {
                  console.error('Error loading KPI targets from master data:', error);
                }

                // Default KPI targets from master data
                const isFirenzeNord = project.stationName === 'Centro Commerciale Firenze Nord';
                const isPoggioRusco = project.stationName === 'Comune di Poggio Rusco - Via Dante Alighieri';

                if (isFirenzeNord) {
                  return [
                    { id: 'kpi_time_to_ground', name: 'Time to ground', targetDays: 90, ...KPI_MILESTONE_FALLBACKS.kpi_time_to_ground },
                    { id: 'kpi_time_to_market', name: 'Time to market', targetDays: 120, ...KPI_MILESTONE_FALLBACKS.kpi_time_to_market },
                    { id: 'kpi_awaiting_connection', name: 'Awaiting connection', targetDays: 30, ...KPI_MILESTONE_FALLBACKS.kpi_awaiting_connection },
                    { id: 'kpi_permitting_duration', name: 'Permitting duration', targetDays: 45, ...KPI_MILESTONE_FALLBACKS.kpi_permitting_duration },
                    { id: 'kpi_installation_time', name: 'Installation time', targetDays: 60, ...KPI_MILESTONE_FALLBACKS.kpi_installation_time },
                    { id: 'kpi_commissioning_time', name: 'Commissioning time', targetDays: 15, ...KPI_MILESTONE_FALLBACKS.kpi_commissioning_time },
                    { id: 'kpi_design_completion', name: 'Design completion', targetDays: 30, ...KPI_MILESTONE_FALLBACKS.kpi_design_completion },
                    { id: 'kpi_procurement_time', name: 'Procurement time', targetDays: 40, ...KPI_MILESTONE_FALLBACKS.kpi_procurement_time }
                  ];
                }

                // Default 3 KPIs for all other projects
                return [
                  { id: 'kpi_time_to_ground', name: 'Time to ground', targetDays: 90, ...KPI_MILESTONE_FALLBACKS.kpi_time_to_ground },
                  { id: 'kpi_time_to_market', name: 'Time to market', targetDays: 120, ...KPI_MILESTONE_FALLBACKS.kpi_time_to_market },
                  { id: 'kpi_awaiting_connection', name: 'Awaiting connection', targetDays: 30, ...KPI_MILESTONE_FALLBACKS.kpi_awaiting_connection }
                ];
              };

              const kpiTargets = getKpiTargets();

              const getKpiLinkedMilestones = (kpi: KPITargetCard): KPILinkedMilestoneEntry[] => {
                const fallback = KPI_MILESTONE_FALLBACKS[kpi.id];
                const startMilestoneName = kpi.startMilestoneName || fallback?.startMilestoneName || 'Start milestone';
                const endMilestoneName = kpi.endMilestoneName || fallback?.endMilestoneName || 'End milestone';
                
                const findMilestoneDates = (name: string) => {
                  let ps, as, pe, ae;
                  
                  if (name === 'Project Start' || name === 'Project start') {
                    ps = project.startDate;
                    as = project.startDate;
                    pe = project.startDate;
                    ae = project.startDate;
                  }

                  const m = (project.milestoneHistory || []).find(mh => (mh.name || mh.condition) === name);
                  if (m) {
                    ps = m.plannedStart || m.plannedStartDate || m.calculatedDate || m.date;
                    as = m.actualStart || m.actualStartDate || m.date;
                    pe = m.plannedEnd || m.plannedEndDate || m.date;
                    ae = m.actualEnd || m.actualEndDate || m.date;
                  }
                  
                  return { 
                    plannedStart: ps, 
                    actualStart: as, 
                    plannedEnd: pe, 
                    actualEnd: ae 
                  };
                };

                const startDates = findMilestoneDates(startMilestoneName);
                const endDates = findMilestoneDates(endMilestoneName);

                const getFinalDates = (dates: any, isStartPhase: boolean) => {
                  const fallback = isStartPhase ? project.startDate : project.endDate;
                  return {
                    plannedStart: dates.plannedStart || fallback,
                    actualStart: dates.actualStart || fallback,
                    plannedEnd: dates.plannedEnd || fallback,
                    actualEnd: dates.actualEnd || fallback
                  };
                };

                const finalStart = getFinalDates(startDates, true);
                const finalEnd = getFinalDates(endDates, false);

                return [
                  {
                    phase: 'Start',
                    milestoneName: startMilestoneName,
                    checklistName: kpi.startChecklistName || 'Not linked',
                    ...finalStart
                  },
                  {
                    phase: 'End',
                    milestoneName: endMilestoneName,
                    checklistName: kpi.endChecklistName || 'Not linked',
                    ...finalEnd
                  }
                ];
              };

              // Calculate actual days for each KPI based on milestones
              const calculateKPIDays = (kpiId: string, targetDays: number): { actualDays: number | null; status: 'in-progress' | 'delayed' | 'not-started' } => {
                if (!project.milestoneHistory || project.milestoneHistory.length === 0) {
                  return { actualDays: null, status: 'not-started' };
                }

                // For Time to ground: from project start to first milestone completion
                if (kpiId === 'kpi_time_to_ground') {
                  const projectStart = dayjs(project.startDate);
                  const firstMilestone = project.milestoneHistory
                    .filter(m => m.date)
                    .sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf())[0];

                  if (firstMilestone && firstMilestone.date) {
                    const actualDays = dayjs(firstMilestone.date).diff(projectStart, 'day');
                    return {
                      actualDays,
                      status: actualDays <= targetDays ? 'in-progress' : 'delayed'
                    };
                  }
                }

                // For Time to market: from project start to last milestone or current date
                if (kpiId === 'kpi_time_to_market') {
                  const projectStart = dayjs(project.startDate);
                  const lastMilestone = project.milestoneHistory
                    .filter(m => m.date)
                    .sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf())[0];

                  if (lastMilestone && lastMilestone.date) {
                    const actualDays = dayjs(lastMilestone.date).diff(projectStart, 'day');
                    return {
                      actualDays,
                      status: actualDays <= targetDays ? 'in-progress' : 'delayed'
                    };
                  }
                }

                // For Awaiting connection: from grid connection waiting stage start to completion
                if (kpiId === 'kpi_awaiting_connection') {
                  const gridStage = project.stages['grid-connection-waiting'];
                  if (gridStage && gridStage.startDate && gridStage.endDate) {
                    const actualDays = dayjs(gridStage.endDate).diff(dayjs(gridStage.startDate), 'day');
                    return {
                      actualDays,
                      status: actualDays <= targetDays ? 'in-progress' : 'delayed'
                    };
                  } else if (gridStage && gridStage.startDate) {
                    // If stage started but not completed, calculate from start to today
                    const actualDays = dayjs().diff(dayjs(gridStage.startDate), 'day');
                    return {
                      actualDays,
                      status: actualDays <= targetDays ? 'in-progress' : 'delayed'
                    };
                  }
                }

                // For Permitting duration: from permitting stage start to completion
                if (kpiId === 'kpi_permitting_duration') {
                  const permittingStage = project.stages['permitting'];
                  if (permittingStage && permittingStage.startDate && permittingStage.endDate) {
                    const actualDays = dayjs(permittingStage.endDate).diff(dayjs(permittingStage.startDate), 'day');
                    return {
                      actualDays,
                      status: actualDays <= targetDays ? 'in-progress' : 'delayed'
                    };
                  } else if (permittingStage && permittingStage.startDate) {
                    const actualDays = dayjs().diff(dayjs(permittingStage.startDate), 'day');
                    return {
                      actualDays,
                      status: actualDays <= targetDays ? 'in-progress' : 'delayed'
                    };
                  }
                }

                // For Installation time: from installation stage start to completion
                if (kpiId === 'kpi_installation_time') {
                  const installationStage = project.stages['installation'];
                  if (installationStage && installationStage.startDate && installationStage.endDate) {
                    const actualDays = dayjs(installationStage.endDate).diff(dayjs(installationStage.startDate), 'day');
                    return {
                      actualDays,
                      status: actualDays <= targetDays ? 'in-progress' : 'delayed'
                    };
                  } else if (installationStage && installationStage.startDate) {
                    const actualDays = dayjs().diff(dayjs(installationStage.startDate), 'day');
                    return {
                      actualDays,
                      status: actualDays <= targetDays ? 'in-progress' : 'delayed'
                    };
                  }
                }

                // For Commissioning time: from commissioning stage start to completion
                if (kpiId === 'kpi_commissioning_time') {
                  const commissioningStage = project.stages['commissioning'];
                  if (commissioningStage && commissioningStage.startDate && commissioningStage.endDate) {
                    const actualDays = dayjs(commissioningStage.endDate).diff(dayjs(commissioningStage.startDate), 'day');
                    return {
                      actualDays,
                      status: actualDays <= targetDays ? 'in-progress' : 'delayed'
                    };
                  } else if (commissioningStage && commissioningStage.startDate) {
                    const actualDays = dayjs().diff(dayjs(commissioningStage.startDate), 'day');
                    return {
                      actualDays,
                      status: actualDays <= targetDays ? 'in-progress' : 'delayed'
                    };
                  }
                }

                // For Design completion: from executive-design stage start to completion
                if (kpiId === 'kpi_design_completion') {
                  const designStage = project.stages['executive-design'];
                  if (designStage && designStage.startDate && designStage.endDate) {
                    const actualDays = dayjs(designStage.endDate).diff(dayjs(designStage.startDate), 'day');
                    return {
                      actualDays,
                      status: actualDays <= targetDays ? 'in-progress' : 'delayed'
                    };
                  } else if (designStage && designStage.startDate) {
                    const actualDays = dayjs().diff(dayjs(designStage.startDate), 'day');
                    return {
                      actualDays,
                      status: actualDays <= targetDays ? 'in-progress' : 'delayed'
                    };
                  }
                }

                // For Procurement time: from quotation stage start to completion
                if (kpiId === 'kpi_procurement_time') {
                  const procurementStage = project.stages['quotation'];
                  if (procurementStage && procurementStage.startDate && procurementStage.endDate) {
                    const actualDays = dayjs(procurementStage.endDate).diff(dayjs(procurementStage.startDate), 'day');
                    return {
                      actualDays,
                      status: actualDays <= targetDays ? 'in-progress' : 'delayed'
                    };
                  } else if (procurementStage && procurementStage.startDate) {
                    const actualDays = dayjs().diff(dayjs(procurementStage.startDate), 'day');
                    return {
                      actualDays,
                      status: actualDays <= targetDays ? 'in-progress' : 'delayed'
                    };
                  }
                }

                return { actualDays: null, status: 'not-started' };
              };

              return kpiTargets.map((kpi, index) => {
                const linkedMilestones = getKpiLinkedMilestones(kpi);

                // Force different statuses for demonstration across all 8 KPIs
                let { actualDays, status } = calculateKPIDays(kpi.id, kpi.targetDays);

                const isPoggioRusco = project.stationName === 'Comune di Poggio Rusco - Via Dante Alighieri';
                // Vary the statuses: in-progress, completed, delayed, in-progress, completed, in-progress, delayed, not-started
                if (isPoggioRusco && kpi.name?.toLowerCase().includes('awaiting connection')) {
                  actualDays = null;
                  status = 'not-started';
                } else if (index === 0) {
                  // First KPI: in-progress
                  if (actualDays === null) {
                    actualDays = Math.floor(kpi.targetDays * 0.4);
                  } else {
                    actualDays = Math.floor(kpi.targetDays * 0.4);
                  }
                  status = 'in-progress';
                } else if (index === 1) {
                  // Second KPI: completed
                  actualDays = kpi.targetDays;
                  status = 'in-progress'; // Will be recalculated as completed below
                } else if (index === 2) {
                  // Third KPI: delayed (only if not Poggio Rusco)
                  if (!isPoggioRusco) {
                    actualDays = Math.floor(kpi.targetDays * 1.5);
                    status = 'delayed';
                  }
                } else if (index === 3) {
                  // Fourth KPI: in-progress
                  actualDays = Math.floor(kpi.targetDays * 0.6);
                  status = 'in-progress';
                } else if (index === 4) {
                  // Fifth KPI: completed
                  actualDays = kpi.targetDays;
                  status = 'in-progress'; // Will be recalculated as completed below
                } else if (index === 5) {
                  // Sixth KPI: in-progress
                  actualDays = Math.floor(kpi.targetDays * 0.3);
                  status = 'in-progress';
                } else if (index === 6) {
                  // Seventh KPI: delayed
                  actualDays = Math.floor(kpi.targetDays * 1.3);
                  status = 'delayed';
                } else if (index === 7) {
                  // Eighth KPI: not-started
                  actualDays = null;
                  status = 'not-started';
                }

                const isDelayed = status === 'delayed';
                const isNotStarted = status === 'not-started';
                // In-progress: actual days is less than target days
                const isInProgress = !isNotStarted && !isDelayed && actualDays !== null && actualDays < kpi.targetDays;
                // Completed: actual days equals or is very close to target days (within 5% tolerance)
                const isCompleted = !isNotStarted && !isDelayed && actualDays !== null && actualDays >= kpi.targetDays * 0.95 && actualDays <= kpi.targetDays;

                const kpiStartName = kpi.startMilestoneName || KPI_MILESTONE_FALLBACKS[kpi.id]?.startMilestoneName || 'Start milestone';
                const isStartMilestoneFound = (kpiStartName === 'Project Start' || kpiStartName === 'Project start') || 
                  (project.milestoneHistory || []).some(mh => (mh.name || mh.condition) === kpiStartName && (mh.date || mh.plannedStart || mh.actualStart));

                // Calculate target date based on project start date and target days
                const getTargetDate = (kpiId: string, targetDays: number): string | null => {
                  const projectStart = dayjs(project.startDate);

                  // For Time to ground: from project start
                  if (kpiId === 'kpi_time_to_ground') {
                    return projectStart.add(targetDays, 'day').format('D MMM YYYY');
                  }

                  // For Time to market: from project start
                  if (kpiId === 'kpi_time_to_market') {
                    return projectStart.add(targetDays, 'day').format('D MMM YYYY');
                  }

                  // For Awaiting connection: from grid connection waiting stage start
                  if (kpiId === 'kpi_awaiting_connection') {
                    const gridStage = project.stages['grid-connection-waiting'];
                    if (gridStage && gridStage.startDate) {
                      return dayjs(gridStage.startDate).add(targetDays, 'day').format('D MMM YYYY');
                    }
                    // If stage hasn't started, calculate from project start as fallback
                    return projectStart.add(targetDays, 'day').format('D MMM YYYY');
                  }

                  return null;
                };

                const targetDate = getTargetDate(kpi.id, kpi.targetDays);

                const isFirenzeNord = project.stationName === 'Centro Commerciale Firenze Nord';

                return (
                  <Col
                    xs={24}
                    sm={isFirenzeNord ? 12 : 8}
                    md={isFirenzeNord ? 6 : 8}
                    lg={isFirenzeNord ? 6 : 8}
                    xl={isFirenzeNord ? 6 : 8}
                    key={kpi.id}
                  >
                    <Card
                      style={{
                        height: '100%',
                        border: '1px solid #d9d9d9',
                        borderRadius: '8px'
                      }}
                      styles={{ body: { padding: '10px 12px' } }}
                    >
                      <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                        <Text style={{ fontSize: '13px', color: '#8c8c8c', fontWeight: 500 }}>
                          {kpi.name}
                        </Text>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {!isNotStarted ? (
                            <Tag
                              color={isDelayed ? 'red' : isCompleted ? 'blue' : 'green'}
                              style={{ fontSize: '11px', padding: '2px 8px', margin: 0 }}
                            >
                              {isDelayed ? 'Delayed' : isCompleted ? 'Completed' : 'In Progress'}
                            </Tag>
                          ) : (
                            <Tag
                              color="default"
                              style={{ 
                                fontSize: '11px', 
                                padding: '2px 8px', 
                                margin: 0, 
                                backgroundColor: '#f0f0f0', 
                                color: '#8c8c8c',
                                border: '1px solid #d9d9d9'
                              }}
                            >
                              Not Yet Started
                            </Tag>
                          )}
                          
                          {isNotStarted && (
                            <Tooltip 
                              overlayClassName="kpi-warning-tooltip"
                              overlayInnerStyle={{ 
                                backgroundColor: '#ffffff', 
                                color: '#262626',
                                borderRadius: '8px',
                                border: '1px solid #d9d9d9',
                                padding: '8px'
                              }}
                              color="#ffffff"
                              title={
                                <div style={{ padding: '0px' }}>
                                  {!isStartMilestoneFound ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                      <div style={{ color: '#d48806', fontWeight: 600, fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <FontAwesomeIcon icon={faTriangleExclamation} />
                                        <span>Start date not available for calculation</span>
                                      </div>
                                      <div style={{ fontSize: '10px', color: '#595959', lineHeight: '1.4' }}>
                                        Warning: Date value for the KPI start milestone is not available yet to begin KPI progress calculation
                                      </div>
                                    </div>
                                  ) : (
                                    <div style={{ fontSize: '11px', color: '#595959' }}>
                                      KPI data is ready for tracking
                                    </div>
                                  )}
                                </div>
                              }
                            >
                              <FontAwesomeIcon 
                                icon={!isStartMilestoneFound ? faTriangleExclamation : faCircleInfo} 
                                style={{ 
                                  fontSize: '14px', 
                                  color: !isStartMilestoneFound ? '#FAAD14' : '#bfbfbf', 
                                  cursor: 'help'
                                }} 
                              />
                            </Tooltip>
                          )}
                        </div>
                      </div>
                      
                      <div style={{ marginBottom: '4px', width: '100%' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', position: 'relative' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '90px', zIndex: 2 }}>
                            <Text style={{ fontSize: '10px', color: '#8c8c8c', fontWeight: 500 }}>
                              Actual
                            </Text>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '2px' }}>
                              <Text style={{ 
                                fontSize: '14px', 
                                fontWeight: 700, 
                                color: isNotStarted ? '#bfbfbf' : (isDelayed ? '#ff4d4f' : isInProgress ? '#52c41a' : '#1890ff') 
                              }}>
                                {actualDays !== null ? actualDays : 0}
                              </Text>
                              <Text style={{ fontSize: '10px', color: '#8c8c8c', fontWeight: 500 }}>
                                days
                              </Text>
                            </div>
                          </div>
                          <div style={{
                            position: 'relative',
                            flex: 1,
                            height: '24px',
                            backgroundColor: '#f0f0f0',
                            borderRadius: '2px',
                            overflow: 'hidden'
                          }}>
                            {/* Target bar (baseline, reduced width when delayed, taller) */}
                            <div style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              width: isDelayed && actualDays !== null ? `${(kpi.targetDays / actualDays) * 100}%` : '100%',
                              height: '100%',
                              backgroundColor: '#d9d9d9',
                              borderRadius: '2px',
                              transition: 'width 0.3s ease'
                            }} />
                            {/* Actual bar (colored, inside target bar, extends beyond when delayed) */}
                            {!isNotStarted && actualDays !== null && (
                              <>
                                <div style={{
                                  position: 'absolute',
                                  top: '8px',
                                  left: 0,
                                  width: `${Math.min((actualDays / kpi.targetDays) * 100, 100)}%`,
                                  height: '8px',
                                  backgroundColor: isDelayed ? '#ff4d4f' : isInProgress ? '#52c41a' : '#1890ff',
                                  borderRadius: '2px',
                                  transition: 'width 0.3s ease',
                                  zIndex: 1
                                }} />
                                {/* Extended actual bar when delayed (extends beyond container) */}
                                {isDelayed && actualDays > kpi.targetDays && (
                                  <div style={{
                                    position: 'absolute',
                                    top: '8px',
                                    left: '100%',
                                    width: `${((actualDays - kpi.targetDays) / kpi.targetDays) * 100}%`,
                                    height: '8px',
                                    backgroundColor: '#ff4d4f',
                                    borderRadius: '2px',
                                    transition: 'width 0.3s ease',
                                    zIndex: 1
                                  }} />
                                )}
                              </>
                            )}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '80px', justifyContent: 'flex-end', zIndex: 2 }}>
                            <Text style={{ fontSize: '10px', color: '#8c8c8c', fontWeight: 500 }}>
                              Target
                            </Text>
                            <Text style={{ fontSize: '10px', color: '#262626', fontWeight: 500 }}>
                              {kpi.targetDays} days
                            </Text>
                          </div>
                        </div>
                      </div>
                      {linkedMilestones.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'row', gap: '8px', padding: '6px', background: '#f8f9fa', borderRadius: '6px', border: '1px solid #e9ecef', marginTop: '12px', width: '100%' }}>
                          {linkedMilestones.map((milestone, idx) => (
                            <React.Fragment key={idx}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: '11px', fontWeight: 600, color: '#172b4d', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={`${milestone.phase} Milestone: ${milestone.milestoneName}`}>
                                  {milestone.phase} Milestone: {milestone.milestoneName}
                                </div>
                                <div style={{ fontSize: '10px', color: '#1890ff', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  Checklist: {milestone.checklistName}
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '9px', marginTop: '4px' }}>
                                  <div style={{ display: 'flex', flexDirection: 'row', gap: '12px', whiteSpace: 'nowrap' }}>
                                    <span style={{ color: '#8c8c8c' }}>Planned Start: <span style={{ color: '#172b4d', fontWeight: 500 }}>{milestone.plannedStart ? dayjs(milestone.plannedStart).format('D MMM YY') : '-'}</span></span>
                                    <span style={{ color: '#8c8c8c' }}>Actual Start: <span style={{ color: '#1890ff', fontWeight: 500 }}>{milestone.actualStart ? dayjs(milestone.actualStart).format('D MMM YY') : '-'}</span></span>
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'row', gap: '12px', whiteSpace: 'nowrap' }}>
                                    <span style={{ color: '#8c8c8c' }}>Planned End: <span style={{ color: '#172b4d', fontWeight: 500 }}>{milestone.plannedEnd ? dayjs(milestone.plannedEnd).format('D MMM YY') : '-'}</span></span>
                                    <span style={{ color: '#8c8c8c' }}>Actual End: <span style={{ color: '#1890ff', fontWeight: 500 }}>{milestone.actualEnd ? dayjs(milestone.actualEnd).format('D MMM YY') : '-'}</span></span>
                                  </div>
                                </div>
                              </div>
                              {idx < linkedMilestones.length - 1 && (
                                <div style={{ width: '1px', background: '#d9d9d9', alignSelf: 'stretch' }} />
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      )}
                    </Card>
                  </Col>
                );
              });
            })()}
          </Row>
        </Col>
      </Row>



      {/* Tabs with Search */}
      <div style={{
        marginTop: '0px',
        marginBottom: activeTab === 'kanban' ? '0px' : '0px',
        display: 'block',
        width: '100%',
        minWidth: 0
      }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          style={{
            margin: 0,
            flex: 1
          }}
          tabBarGutter={32}
          tabBarStyle={{
            marginBottom: '4px',
            padding: '0 0 0 0'
          }}
          tabBarExtraContent={activeTab === 'gantt' ? (
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button
                type="text"
                size="small"
                onClick={() => setGanttExpandAll(!ganttExpandAll)}
                style={{
                  color: '#E23151',
                  textDecoration: 'underline',
                  fontSize: '12px',
                  fontWeight: 500,
                  padding: '0 4px'
                }}
              >
                {ganttExpandAll ? 'Collapse All' : 'Expand All'}
              </Button>
            </div>
          ) : null}
        >
          <TabPane tab="Kanban" key="kanban">
            <KanbanView
              tasks={filteredTasks}
              tasksByStage={filteredTasksByStage}
              stageOrder={stageOrder}
              stageLabels={stageLabels}
              getStageColor={getStageColor}
              getPriorityColor={getPriorityColor}
              onTaskUpdate={handleTaskUpdate}
              onTaskMove={handleTaskMove}
              project={project}
              onProjectUpdate={(updates) => setProject(prev => ({ ...prev, ...updates }))}
              openFCModalForMilestone={openFCModalForMilestone}
              onTaskAdd={(stage, task) => {
                const now = new Date().toISOString();
                const newTask: Task = {
                  id: `task-${Date.now()}`,
                  title: task.title || '',
                  description: task.description || '',
                  assignee: task.assignee || '',
                  stage: stage,
                  priority: task.priority || 'medium',
                  completed: false,
                  dueDate: task.dueDate || now,
                  createdAt: now,
                  updatedAt: now
                };
                setTasks(prev => [...prev, newTask]);
              }}
              searchKeyword={filters.keyword}
            />
          </TabPane>
          <TabPane tab="Timeline" key="gantt">
            <GanttView
              tasks={filteredTasks}
              project={project}
              onProjectUpdate={(updates: Partial<ProjectDetailData>) => setProject(prev => prev ? { ...prev, ...updates } : prev)}
              stageLabels={stageLabels}
              getStageColor={getStageColor}
              onTaskUpdate={handleTaskUpdate}
              isAllExpanded={ganttExpandAll}
            />
          </TabPane>
          <TabPane tab="Finance" key="finance">
            <BlankFinanceView />
          </TabPane>
          {/* <TabPane tab="List" key="list">
          <ListView 
            tasks={filteredTasks}
            stageLabels={stageLabels}
            getStageColor={getStageColor}
            getPriorityColor={getPriorityColor}
            onTaskUpdate={handleTaskUpdate}
          />
        </TabPane>
        <TabPane tab="Calendar" key="calendar">
          <CalendarView 
            tasks={filteredTasks}
            stageLabels={stageLabels}
            getStageColor={getStageColor}
            getPriorityColor={getPriorityColor}
            onTaskUpdate={handleTaskUpdate}
          />
        </TabPane> */}
        </Tabs>
      </div>

      {/* Filter Tags Display */}
      {(filters.stage.length > 0 || filters.assignee.length > 0 || filters.priority.length > 0 || filters.status.length > 0) && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          flexWrap: 'wrap',
          marginTop: '12px',
          padding: '8px 12px',
          backgroundColor: '#fafafa',
          borderRadius: '6px',
          border: '1px solid #e8e8e8'
        }}>
          {filters.stage.map((stage, index) => (
            <Tag
              key={`stage-${stage}`}
              closable
              onClose={() => setFilters(prev => ({
                ...prev,
                stage: prev.stage.filter((_, i) => i !== index)
              }))}
              style={{
                background: 'rgba(0, 0, 0, 0.10)',
                color: '#000000',
                border: 'none',
                margin: 0,
                fontSize: '12px',
                padding: '1px 12px',
                borderRadius: '50px',
                fontWeight: 400,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span style={{ fontWeight: 600 }}>Stage:</span> {stageLabels[stage as ProjectStage] || stage}
            </Tag>
          ))}
          {filters.assignee.map((assignee, index) => (
            <Tag
              key={`assignee-${assignee}`}
              closable
              onClose={() => setFilters(prev => ({
                ...prev,
                assignee: prev.assignee.filter((_, i) => i !== index)
              }))}
              style={{
                background: 'rgba(0, 0, 0, 0.10)',
                color: '#000000',
                border: 'none',
                margin: 0,
                fontSize: '12px',
                padding: '1px 12px',
                borderRadius: '50px',
                fontWeight: 400,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span style={{ fontWeight: 600 }}>Assignee:</span> {assignee}
            </Tag>
          ))}
          {filters.priority.map((priority, index) => (
            <Tag
              key={`priority-${priority}`}
              closable
              onClose={() => setFilters(prev => ({
                ...prev,
                priority: prev.priority.filter((_, i) => i !== index)
              }))}
              style={{
                background: 'rgba(0, 0, 0, 0.10)',
                color: '#000000',
                border: 'none',
                margin: 0,
                fontSize: '12px',
                padding: '1px 12px',
                borderRadius: '50px',
                fontWeight: 400,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span style={{ fontWeight: 600 }}>Priority:</span> {priority.charAt(0).toUpperCase() + priority.slice(1)}
            </Tag>
          ))}
          {filters.status.map((status, index) => (
            <Tag
              key={`status-${status}`}
              closable
              onClose={() => setFilters(prev => ({
                ...prev,
                status: prev.status.filter((_, i) => i !== index)
              }))}
              style={{
                background: 'rgba(0, 0, 0, 0.10)',
                color: '#000000',
                border: 'none',
                margin: 0,
                fontSize: '12px',
                padding: '1px 12px',
                borderRadius: '50px',
                fontWeight: 400,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span style={{ fontWeight: 600 }}>Status:</span> {status === 'not-started' ? 'Not Started' :
                status === 'in-progress' ? 'In Progress' :
                  status.charAt(0).toUpperCase() + status.slice(1)}
            </Tag>
          ))}
        </div>
      )}

      {/* Project Details Modal */}
      <Modal
        title={null}
        open={isInfoModalVisible}
        onCancel={() => setIsInfoModalVisible(false)}
        footer={null}
        width={1200}
        zIndex={1000}
        maskStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }}
        destroyOnHidden={false}
        centered={true}
        closeIcon={null}
        styles={{ body: {
          padding: 0,
          maxHeight: 'calc(100vh - 200px)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        } }}
      >
        <div style={{ background: '#fff', borderRadius: 8, padding: '4px', width: '100%', boxSizing: 'border-box', overflow: 'hidden', maxWidth: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
          {/* Compact Header */}
          <div style={{ padding: '2px 0 2px 0', borderBottom: '1px solid #f0f0f0', width: '100%', position: 'relative', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 2 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ fontSize: 18, fontWeight: 600, color: '#262626' }}>
                    Project Details
                  </div>
                  <span style={{
                    background: '#E23151',
                    color: '#fff',
                    borderRadius: 4,
                    padding: '2px 8px',
                    fontWeight: 500,
                    fontSize: 11
                  }}>
                    {project.name}
                  </span>
                </div>

              </div>
              <Button
                type="text"
                size="small"
                icon={<span style={{ color: '#666', fontSize: 16, fontWeight: 700 }}>&times;</span>}
                style={{
                  height: 'auto',
                  padding: '4px',
                  minWidth: 'auto',
                  border: 'none'
                }}
                onClick={() => setIsInfoModalVisible(false)}
              />
            </div>
          </div>

          {/* Content */}
          <div style={{
            display: 'flex',
            flex: 1,
            overflow: 'hidden',
            maxWidth: '100%',
            minHeight: 0
          }}>
            {/* Project Details */}
            <div style={{
              flex: 1,
              padding: '8px 0',
              overflowY: 'auto',
              overflowX: 'hidden',
              minHeight: 0
            }}>
              {/* Project Details Section */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '6px 12px',
                  background: '#f8f9fa',
                  borderRadius: '6px',
                  marginBottom: '8px',
                  marginRight: '12px',
                  border: '1px solid #e9ecef'
                }}>
                  <span style={{ fontSize: '14px', color: '#333', fontWeight: 500 }}>
                    Project Details
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '11px', color: '#666', fontWeight: 600 }}>Status</span>
                    <span style={{ fontSize: '11px', color: '#52c41a', fontWeight: '500' }}>
                      Active
                    </span>
                    {!editingSections.stationDetails ? (
                      <Button
                        type="text"
                        size="small"
                        icon={<FontAwesomeIcon icon={faEdit} />}
                        onClick={() => handleSectionEdit('stationDetails')}
                        style={{
                          width: '24px',
                          height: '24px',
                          padding: '0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#6b778c'
                        }}
                      />
                    ) : (
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <Button
                          type="text"
                          size="small"
                          icon={<FontAwesomeIcon icon={faCheck} />}
                          onClick={() => handleSectionSave('stationDetails')}
                          style={{
                            width: '24px',
                            height: '24px',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#52c41a'
                          }}
                        />
                        <Button
                          type="text"
                          size="small"
                          icon={<FontAwesomeIcon icon={faXmark} />}
                          onClick={() => handleSectionCancel('stationDetails')}
                          style={{
                            width: '24px',
                            height: '24px',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#ff4d4f'
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ padding: '0 12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '3px', fontFamily: 'IBM Plex Sans, sans-serif' }}>Charge Station Name</span>
                      <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.stationName}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>Scheduled Date</span>
                      {editingSections.stationDetails ? (
                        <Input
                          value={editableData.scheduledDate}
                          onChange={(e) => handleFieldChange('scheduledDate', e.target.value)}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif', height: '28px' }}
                          size="small"
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.scheduledDate}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>Signature Date</span>
                      {editingSections.stationDetails ? (
                        <DatePicker
                          value={editableData.signatureDate ? dayjs(editableData.signatureDate) : null}
                          onChange={(date, dateString) => handleFieldChange('signatureDate', dateString as string)}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif', width: '100%' }}
                          size="small"
                          format="YYYY-MM-DD"
                          placeholder="Select signature date"
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>
                          {editableData.signatureDate || '-'}
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>FOC Date</span>
                      {editingSections.stationDetails ? (
                        <DatePicker
                          value={editableData.focDate ? dayjs(editableData.focDate) : null}
                          onChange={(date, dateString) => handleFieldChange('focDate', dateString as string)}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif', width: '100%' }}
                          size="small"
                          format="YYYY-MM-DD"
                          placeholder="Select FOC date"
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>
                          {editableData.focDate || '-'}
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>COD Date</span>
                      {editingSections.stationDetails ? (
                        <DatePicker
                          value={editableData.codDate ? dayjs(editableData.codDate) : null}
                          onChange={(date, dateString) => handleFieldChange('codDate', dateString as string)}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif', width: '100%' }}
                          size="small"
                          format="YYYY-MM-DD"
                          placeholder="Select COD date"
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>
                          {editableData.codDate || '-'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Include Preventive Maintenance */}
          <div style={{ marginBottom: '16px', padding: '0' }}>
            <Checkbox
              checked={includePreventiveMaintenance}
              onChange={(e) => setIncludePreventiveMaintenance(e.target.checked)}
            >
              Include Preventive Maintenance
            </Checkbox>
          </div>

          {/* Charger Details Section */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '6px 12px',
                  background: '#f8f9fa',
                  borderRadius: '6px',
                  marginBottom: '8px',
                  marginRight: '12px',
                  border: '1px solid #e9ecef'
                }}>
                  <span style={{ fontSize: '14px', color: '#333', fontWeight: '500' }}>
                    Charger Details
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '11px', color: '#666', fontWeight: '600' }}>Chargers</span>
                    <span style={{ fontSize: '11px', color: '#1890ff', fontWeight: '500' }}>
                      {chargerData.length} assigned
                    </span>
                  </div>
                </div>

                <div style={{ padding: '0 12px' }}>
                  <ProjectDetailChargerTable
                    data={chargerData}
                    onDataChange={setChargerData}
                  />
                </div>
              </div>

              {/* Team Details Section */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '6px 12px',
                  background: '#f8f9fa',
                  borderRadius: '6px',
                  marginBottom: '8px',
                  marginRight: '12px',
                  border: '1px solid #e9ecef'
                }}>
                  <span style={{ fontSize: '14px', color: '#333', fontWeight: 500 }}>
                    Team Details
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '11px', color: '#666', fontWeight: 600 }}>Members</span>
                    <span style={{ fontSize: '11px', color: '#1890ff', fontWeight: '500' }}>
                      {editableData.assignedTo.length} assigned
                    </span>
                    {!editingSections.teamDetails ? (
                      <Button
                        type="text"
                        size="small"
                        icon={<FontAwesomeIcon icon={faEdit} />}
                        onClick={() => handleSectionEdit('teamDetails')}
                        style={{
                          width: '24px',
                          height: '24px',
                          padding: '0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#6b778c'
                        }}
                      />
                    ) : (
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <Button
                          type="text"
                          size="small"
                          icon={<FontAwesomeIcon icon={faCheck} />}
                          onClick={() => handleSectionSave('teamDetails')}
                          style={{
                            width: '24px',
                            height: '24px',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#52c41a'
                          }}
                        />
                        <Button
                          type="text"
                          size="small"
                          icon={<FontAwesomeIcon icon={faXmark} />}
                          onClick={() => handleSectionCancel('teamDetails')}
                          style={{
                            width: '24px',
                            height: '24px',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#ff4d4f'
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ padding: '0 12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.4fr', gap: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>Created By</span>
                      <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.createdBy}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>Assigned By</span>
                      <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.assignedBy}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '8px' }}>Assigned To</span>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                        {editingSections.teamDetails ? (
                          <Select
                            showSearch
                            size="small"
                            value={editableData.teamLead}
                            dropdownStyle={{ zIndex: 2000, minWidth: 160 }}
                            onChange={(value) => {
                              setEditableData(prev => ({
                                ...prev,
                                teamLead: value,
                                assignedTo: prev.assignedTo.includes(value)
                                  ? prev.assignedTo
                                  : [value, ...prev.assignedTo]
                              }));
                            }}
                            style={{ minWidth: 150, fontSize: '12px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                            placeholder="Select team lead"
                            optionFilterProp="label"
                            options={[
                              ...Array.from(new Set([
                                ...editableData.assignedTo,
                                'Liam',
                                'Sofia',
                                'Zara',
                                'Ethan',
                                'Sarah Johnson',
                                'Mike Chen',
                                'Emma Davis',
                                'David Wilson',
                                'Lisa Rodriguez',
                                'Alex Thompson',
                                'Maria Garcia',
                                'John Smith',
                                'Anna Lee',
                                'Robert Brown',
                                'Jessica Kim',
                                'Tim',
                                'Manoj Tiwari',
                                'Rohit Mehta',
                                'Karthik Raman'
                              ]))
                            ].map(name => ({ label: name, value: name }))}
                          />
                        ) : (
                          <Tooltip title="Team Lead (click edit to change)">
                            <Tag
                              onClick={() => handleSectionEdit('teamDetails')}
                              style={{
                                fontSize: '11px',
                                padding: '4px 8px',
                                backgroundColor: '#1890ff',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                fontWeight: 500,
                                cursor: 'pointer',
                                margin: 0
                              }}
                            >
                              {editableData.teamLead}
                            </Tag>
                          </Tooltip>
                        )}
                        {editableData.assignedTo
                          .filter(member => member !== editableData.teamLead)
                          .map(member => (
                            <Tag key={member} style={{
                              fontSize: '11px',
                              padding: '4px 8px',
                              backgroundColor: '#f5f5f5',
                              color: '#666',
                              border: '1px solid #f0f0f0',
                              borderRadius: '4px',
                              fontWeight: 500,
                              margin: 0
                            }}>
                              {member}
                            </Tag>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>


              {/* DSO Section (Replacing Partner Details) */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '6px 12px',
                  background: '#f8f9fa',
                  borderRadius: '6px',
                  marginBottom: '16px',
                  marginRight: '12px',
                  border: '1px solid #e9ecef'
                }}>
                  <span style={{ fontSize: '14px', color: '#6b778c', fontWeight: 500, fontFamily: 'IBM Plex Sans, sans-serif' }}>
                    DSO
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {!editingSections.partnerDetails ? (
                      <Button
                        type="text"
                        size="small"
                        icon={<FontAwesomeIcon icon={faEdit} />}
                        onClick={() => handleSectionEdit('partnerDetails')}
                        style={{
                          width: '24px',
                          height: '24px',
                          padding: '0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#6b778c'
                        }}
                      />
                    ) : (
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <Button
                          type="text"
                          size="small"
                          icon={<FontAwesomeIcon icon={faCheck} />}
                          onClick={() => handleSectionSave('partnerDetails')}
                          style={{
                            width: '24px',
                            height: '24px',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#52c41a'
                          }}
                        />
                        <Button
                          type="text"
                          size="small"
                          icon={<FontAwesomeIcon icon={faXmark} />}
                          onClick={() => handleSectionCancel('partnerDetails')}
                          style={{
                            width: '24px',
                            height: '24px',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#ff4d4f'
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ padding: '0 12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '12px', marginBottom: '20px' }}>

                    {/* DSO Name & Application Number */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>DSO Name</span>
                      {editingSections.partnerDetails ? (
                        <Select value={editableData.dsoName} onChange={val => handleFieldChange('dsoName', val)} size="small" style={{ width: '100%', fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}>
                          <Option value="Wiener Netze">Wiener Netze</Option>
                          <Option value="Enel Distribuzione">Enel Distribuzione</Option>
                          <Option value="EVN">EVN</Option>
                        </Select>
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.dsoName || '-'}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>Application Number</span>
                      {editingSections.partnerDetails ? (
                        <Input value={editableData.dsoApplicationNumber} onChange={e => handleFieldChange('dsoApplicationNumber', e.target.value)} size="small" style={{ width: '100%', fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }} />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.dsoApplicationNumber || '-'}</span>
                      )}
                    </div>

                    {/* DSO Contact Person Fields */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>Contact Person</span>
                      {editingSections.partnerDetails ? (
                        <Select
                          value={editableData.dsoContactName}
                          onChange={val => handleFieldChange('dsoContactName', val)}
                          size="small"
                          style={{ width: '100%', fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                        >
                          {dsoContacts.map(contact => (
                            <Option key={contact.id} value={contact.name}>{contact.name}</Option>
                          ))}
                        </Select>
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.dsoContactName || '-'}</span>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>Phone Number</span>
                      {editingSections.partnerDetails ? (
                        <Select
                          value={editableData.dsoContactPhone}
                          onChange={val => handleFieldChange('dsoContactPhone', val)}
                          size="small"
                          style={{ width: '100%', fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                        >
                          {dsoContacts.map(contact => (
                            <Option key={`phone-${contact.id}`} value={contact.phone}>{contact.phone}</Option>
                          ))}
                        </Select>
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.dsoContactPhone || '-'}</span>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>Email Address</span>
                      {editingSections.partnerDetails ? (
                        <Select
                          value={editableData.dsoContactEmail}
                          onChange={val => handleFieldChange('dsoContactEmail', val)}
                          size="small"
                          style={{ width: '100%', fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                        >
                          {dsoContacts.map(contact => (
                            <Option key={`email-${contact.id}`} value={contact.email}>{contact.email}</Option>
                          ))}
                        </Select>
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.dsoContactEmail || '-'}</span>
                      )}
                    </div>

                    {/* New Grid Fields */}
                    {/* DATA RICHIESTA DI ALLACCIO */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>DATA RICHIESTA DI ALLACCIO</span>
                      {editingSections.partnerDetails ? (
                        <DatePicker value={editableData.dsoDataRichiestaDiAllaccio ? dayjs(editableData.dsoDataRichiestaDiAllaccio) : null} onChange={(_, dateStr) => handleFieldChange('dsoDataRichiestaDiAllaccio', dateStr)} size="small" style={{ width: '100%' }} />
                      ) : (
                        <span style={{ fontSize: '13px' }}>{editableData.dsoDataRichiestaDiAllaccio || '-'}</span>
                      )}
                    </div>

                    {/* _RICHIESTA ALLACCIO */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>_RICHIESTA ALLACCIO</span>
                      <Upload fileList={editableData.dsoRichiestaAllaccio} onChange={({ fileList }) => handleFieldChange('dsoRichiestaAllaccio', fileList)} beforeUpload={() => false} disabled={!editingSections.partnerDetails}>
                        <Button icon={<FontAwesomeIcon icon={faUpload} />} disabled={!editingSections.partnerDetails}>Upload</Button>
                      </Upload>
                    </div>

                    {/* _SPECIFICA TECNICA */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>_SPECIFICA TECNICA</span>
                      <Upload fileList={editableData.dsoSpecificaTecnica} onChange={({ fileList }) => handleFieldChange('dsoSpecificaTecnica', fileList)} beforeUpload={() => false} disabled={!editingSections.partnerDetails}>
                        <Button icon={<FontAwesomeIcon icon={faUpload} />} disabled={!editingSections.partnerDetails}>Upload</Button>
                      </Upload>
                    </div>

                    {/* _PREVENTIVO */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>_PREVENTIVO</span>
                      <Upload fileList={editableData.dsoPreventivo} onChange={({ fileList }) => handleFieldChange('dsoPreventivo', fileList)} beforeUpload={() => false} disabled={!editingSections.partnerDetails}>
                        <Button icon={<FontAwesomeIcon icon={faUpload} />} disabled={!editingSections.partnerDetails}>Upload</Button>
                      </Upload>
                    </div>

                    {/* _ISTANZA URBANISTICA */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>_ISTANZA URBANISTICA</span>
                      <Upload fileList={editableData.dsoIstanzaUrbanistica} onChange={({ fileList }) => handleFieldChange('dsoIstanzaUrbanistica', fileList)} beforeUpload={() => false} disabled={!editingSections.partnerDetails}>
                        <Button icon={<FontAwesomeIcon icon={faUpload} />} disabled={!editingSections.partnerDetails}>Upload</Button>
                      </Upload>
                    </div>

                    {/* _QUIETANZA PAGAMENTO */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>_QUIETANZA PAGAMENTO</span>
                      <Upload fileList={editableData.dsoQuietanzaPagamento} onChange={({ fileList }) => handleFieldChange('dsoQuietanzaPagamento', fileList)} beforeUpload={() => false} disabled={!editingSections.partnerDetails}>
                        <Button icon={<FontAwesomeIcon icon={faUpload} />} disabled={!editingSections.partnerDetails}>Upload</Button>
                      </Upload>
                    </div>

                    {/* CDR */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>CDR</span>
                      {editingSections.partnerDetails ? (
                        <Input value={editableData.dsoCdr} onChange={e => handleFieldChange('dsoCdr', e.target.value)} size="small" style={{ width: '100%' }} />
                      ) : (
                        <span style={{ fontSize: '13px' }}>{editableData.dsoCdr || '-'}</span>
                      )}
                    </div>

                    {/* SCADENZA PREVENTIVO */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>SCADENZA PREVENTIVO</span>
                      {editingSections.partnerDetails ? (
                        <DatePicker value={editableData.dsoScadenzaPreventivo ? dayjs(editableData.dsoScadenzaPreventivo) : null} onChange={(_, dateStr) => handleFieldChange('dsoScadenzaPreventivo', dateStr)} size="small" style={{ width: '100%' }} />
                      ) : (
                        <span style={{ fontSize: '13px' }}>{editableData.dsoScadenzaPreventivo || '-'}</span>
                      )}
                    </div>

                    {/* RICHIESTA CONNESSIONE */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>RICHIESTA CONNESSIONE</span>
                      <Upload fileList={editableData.dsoRichiestaConnessione} onChange={({ fileList }) => handleFieldChange('dsoRichiestaConnessione', fileList)} beforeUpload={() => false} disabled={!editingSections.partnerDetails}>
                        <Button icon={<FontAwesomeIcon icon={faUpload} />} disabled={!editingSections.partnerDetails}>Upload</Button>
                      </Upload>
                    </div>

                    {/* RICHIESTA CONNESSIONE DATA */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>RICHIESTA CONNESSIONE DATA</span>
                      {editingSections.partnerDetails ? (
                        <DatePicker value={editableData.dsoRichiestaConnessioneData ? dayjs(editableData.dsoRichiestaConnessioneData) : null} onChange={(_, dateStr) => handleFieldChange('dsoRichiestaConnessioneData', dateStr)} size="small" style={{ width: '100%' }} />
                      ) : (
                        <span style={{ fontSize: '13px' }}>{editableData.dsoRichiestaConnessioneData || '-'}</span>
                      )}
                    </div>

                    {/* PREVENTIVO RICEVUTO */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>PREVENTIVO RICEVUTO</span>
                      <Upload fileList={editableData.dsoPreventivoRicevuto} onChange={({ fileList }) => handleFieldChange('dsoPreventivoRicevuto', fileList)} beforeUpload={() => false} disabled={!editingSections.partnerDetails}>
                        <Button icon={<FontAwesomeIcon icon={faUpload} />} disabled={!editingSections.partnerDetails}>Upload</Button>
                      </Upload>
                    </div>

                    {/* PREVENTIVO RICEVUTO DATA */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>PREVENTIVO RICEVUTO DATA</span>
                      {editingSections.partnerDetails ? (
                        <DatePicker value={editableData.dsoPreventivoRicevutoData ? dayjs(editableData.dsoPreventivoRicevutoData) : null} onChange={(_, dateStr) => handleFieldChange('dsoPreventivoRicevutoData', dateStr)} size="small" style={{ width: '100%' }} />
                      ) : (
                        <span style={{ fontSize: '13px' }}>{editableData.dsoPreventivoRicevutoData || '-'}</span>
                      )}
                    </div>

                    {/* PREVENTIVO ACCETTATO */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>PREVENTIVO ACCETTATO</span>
                      <Upload fileList={editableData.dsoPreventivoAccettato} onChange={({ fileList }) => handleFieldChange('dsoPreventivoAccettato', fileList)} beforeUpload={() => false} disabled={!editingSections.partnerDetails}>
                        <Button icon={<FontAwesomeIcon icon={faUpload} />} disabled={!editingSections.partnerDetails}>Upload</Button>
                      </Upload>
                    </div>

                    {/* PREVENTIVO ACCETTATO + DATA */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>PREVENTIVO ACCETTATO + DATA</span>
                      {editingSections.partnerDetails ? (
                        <DatePicker value={editableData.dsoPreventivoAccettatoData ? dayjs(editableData.dsoPreventivoAccettatoData) : null} onChange={(_, dateStr) => handleFieldChange('dsoPreventivoAccettatoData', dateStr)} size="small" style={{ width: '100%' }} />
                      ) : (
                        <span style={{ fontSize: '13px' }}>{editableData.dsoPreventivoAccettatoData || '-'}</span>
                      )}
                    </div>

                    {/* POD POSATO DATA */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>POD POSATO DATA</span>
                      {editingSections.partnerDetails ? (
                        <DatePicker value={editableData.dsoPodPosatoData ? dayjs(editableData.dsoPodPosatoData) : null} onChange={(_, dateStr) => handleFieldChange('dsoPodPosatoData', dateStr)} size="small" style={{ width: '100%' }} />
                      ) : (
                        <span style={{ fontSize: '13px' }}>{editableData.dsoPodPosatoData || '-'}</span>
                      )}
                    </div>

                    {/* POD ATTIVO DATA */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>POD ATTIVO DATA</span>
                      {editingSections.partnerDetails ? (
                        <DatePicker value={editableData.dsoPodAttivoData ? dayjs(editableData.dsoPodAttivoData) : null} onChange={(_, dateStr) => handleFieldChange('dsoPodAttivoData', dateStr)} size="small" style={{ width: '100%' }} />
                      ) : (
                        <span style={{ fontSize: '13px' }}>{editableData.dsoPodAttivoData || '-'}</span>
                      )}
                    </div>

                  </div>
                </div>
              </div>

              {/* Attachments Section */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '6px 12px',
                  background: '#f8f9fa',
                  borderRadius: '6px',
                  marginBottom: '12px',
                  marginRight: '12px',
                  border: '1px solid #e9ecef'
                }}>
                  <span style={{ fontSize: '14px', color: '#333', fontWeight: 500 }}>
                    Attachments
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '11px', color: '#666', fontWeight: 600 }}>Files</span>
                    <span style={{ fontSize: '11px', color: '#faad14', fontWeight: 500 }}>
                      {projectAttachments.length} total
                    </span>
                  </div>
                </div>

                <div style={{ padding: '0 12px' }}>
                  <AttachmentGallery
                    attachments={convertedProjectAttachments}
                    title=""
                    emptyMessage="No attachments available"
                    simpleMode={true}
                    showDetails={false}
                    wrap={true}
                    appendItem={
                      <Upload
                        multiple
                        showUploadList={false}
                        beforeUpload={(file) => handleProjectAttachmentUpload(file as File)}
                      >
                        <Button
                          type="dashed"
                          icon={<FontAwesomeIcon icon={faPlus} />}
                          style={{
                            width: '5rem',
                            height: '5rem',
                            borderRadius: '6px',
                            borderStyle: 'dashed',
                            borderColor: '#d9d9d9',
                            color: '#666',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexDirection: 'column',
                            gap: '4px',
                            background: '#fff'
                          }}
                        >
                          <span style={{ fontSize: '11px', lineHeight: 1.1 }}>Add</span>
                        </Button>
                      </Upload>
                    }
                    onDelete={handleProjectAttachmentDelete}
                  />
                </div>
              </div>

              {/* Chargers Section */}
              <div style={{ marginBottom: '12px' }}>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '6px 12px',
                  background: '#f8f9fa',
                  borderRadius: '6px',
                  marginBottom: '16px',
                  marginRight: '12px',
                  border: '1px solid #e9ecef'
                }}>
                  <span style={{ fontSize: '14px', color: '#6b778c', fontWeight: 500, fontFamily: 'IBM Plex Sans, sans-serif' }}>
                    Chargers
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {!editingSections.chargersDetails ? (
                      <Button
                        type="text"
                        size="small"
                        icon={<FontAwesomeIcon icon={faEdit} />}
                        onClick={() => handleSectionEdit('chargersDetails')}
                        style={{
                          width: '24px',
                          height: '24px',
                          padding: '0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#6b778c'
                        }}
                      />
                    ) : (
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <Button
                          type="text"
                          size="small"
                          icon={<FontAwesomeIcon icon={faCheck} />}
                          onClick={() => handleSectionSave('chargersDetails')}
                          style={{
                            width: '24px',
                            height: '24px',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#52c41a'
                          }}
                        />
                        <Button
                          type="text"
                          size="small"
                          icon={<FontAwesomeIcon icon={faXmark} />}
                          onClick={() => handleSectionCancel('chargersDetails')}
                          style={{
                            width: '24px',
                            height: '24px',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#ff4d4f'
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ padding: '0 12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '20px' }}>

                    {/* Spares Field */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>Spares</span>
                      {editingSections.chargersDetails ? (
                        <Select
                          mode="multiple"
                          placeholder="Select spares"
                          value={editableData.spares}
                          onChange={val => handleFieldChange('spares', val)}
                          size="small"
                          style={{ width: '100%', fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                          maxTagCount="responsive"
                        >
                          {SPARE_OPTIONS.map(option => (
                            <Option key={option} value={option}>{option}</Option>
                          ))}
                        </Select>
                      ) : (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {editableData.spares && editableData.spares.length > 0 ? (
                            (editableData.spares as string[]).map((spare, idx) => (
                              <Tag key={idx} style={{ margin: 0, fontSize: '12px' }}>{spare}</Tag>
                            ))
                          ) : (
                            <span style={{ fontSize: '13px', color: '#8c8c8c', fontFamily: 'IBM Plex Sans, sans-serif', fontStyle: 'italic' }}>No spares selected</span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* OPT INST Field */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>OPT INST</span>
                      {editingSections.chargersDetails ? (
                        <Select
                          placeholder="Select OPT INST"
                          value={editableData.optInst}
                          onChange={val => handleFieldChange('optInst', val)}
                          size="small"
                          style={{ width: '100%', fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                        >
                          {OPT_INST_OPTIONS.map(option => (
                            <Option key={option} value={option}>{option}</Option>
                          ))}
                        </Select>
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.optInst || '-'}</span>
                      )}
                    </div>

                    {/* POS Field */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>POS</span>
                      {editingSections.chargersDetails ? (
                        <Select
                          placeholder="Select POS"
                          value={editableData.pos}
                          onChange={val => handleFieldChange('pos', val)}
                          size="small"
                          style={{ width: '100%', fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                        >
                          {POS_OPTIONS.map(option => (
                            <Option key={option} value={option}>{option}</Option>
                          ))}
                        </Select>
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.pos || '-'}</span>
                      )}
                    </div>

                  </div>
                </div>
              </div>

              {/* Partners Section */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '6px 12px',
                  background: '#f8f9fa',
                  borderRadius: '6px',
                  marginBottom: '16px',
                  marginRight: '12px',
                  border: '1px solid #e9ecef'
                }}>
                  <span style={{ fontSize: '14px', color: '#6b778c', fontWeight: 500, fontFamily: 'IBM Plex Sans, sans-serif' }}>
                    Partners
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {!editingSections.partnersSectionDetails ? (
                      <Button
                        type="text"
                        size="small"
                        icon={<FontAwesomeIcon icon={faEdit} />}
                        onClick={() => handleSectionEdit('partnersSectionDetails')}
                        style={{
                          width: '24px',
                          height: '24px',
                          padding: '0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#6b778c'
                        }}
                      />
                    ) : (
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <Button
                          type="text"
                          size="small"
                          icon={<FontAwesomeIcon icon={faCheck} />}
                          onClick={() => handleSectionSave('partnersSectionDetails')}
                          style={{
                            width: '24px',
                            height: '24px',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#52c41a'
                          }}
                        />
                        <Button
                          type="text"
                          size="small"
                          icon={<FontAwesomeIcon icon={faXmark} />}
                          onClick={() => handleSectionCancel('partnersSectionDetails')}
                          style={{
                            width: '24px',
                            height: '24px',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#ff4d4f'
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ padding: '0 12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>OWNER ENG</span>
                      {editingSections.partnersSectionDetails ? (
                        <Select
                          showSearch
                          placeholder="Select Owner Eng"
                          value={editableData.ownerEng}
                          onChange={val => handleFieldChange('ownerEng', val)}
                          size="small"
                          style={{ width: '100%', fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                        >
                          {PARTNER_LIST_OPTIONS.map(option => (
                            <Option key={option} value={option}>{option}</Option>
                          ))}
                        </Select>
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.ownerEng || '-'}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>OWNER INST</span>
                      {editingSections.partnersSectionDetails ? (
                        <Select
                          showSearch
                          placeholder="Select Owner Inst"
                          value={editableData.ownerInst}
                          onChange={val => handleFieldChange('ownerInst', val)}
                          size="small"
                          style={{ width: '100%', fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                        >
                          {PARTNER_LIST_OPTIONS.map(option => (
                            <Option key={option} value={option}>{option}</Option>
                          ))}
                        </Select>
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.ownerInst || '-'}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>OWNER HSE</span>
                      {editingSections.partnersSectionDetails ? (
                        <Select
                          showSearch
                          placeholder="Select Owner HSE"
                          value={editableData.ownerHse}
                          onChange={val => handleFieldChange('ownerHse', val)}
                          size="small"
                          style={{ width: '100%', fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                        >
                          {PARTNER_LIST_OPTIONS.map(option => (
                            <Option key={option} value={option}>{option}</Option>
                          ))}
                        </Select>
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.ownerHse || '-'}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>OWNER FRAZIONAMENTO (SE DOVUTO)</span>
                      {editingSections.partnersSectionDetails ? (
                        <Select
                          showSearch
                          placeholder="Select Owner Frazionamento"
                          value={editableData.ownerFrazionamento}
                          onChange={val => handleFieldChange('ownerFrazionamento', val)}
                          size="small"
                          style={{ width: '100%', fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                        >
                          {PARTNER_LIST_OPTIONS.map(option => (
                            <Option key={option} value={option}>{option}</Option>
                          ))}
                        </Select>
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.ownerFrazionamento || '-'}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '4px', fontFamily: 'IBM Plex Sans, sans-serif' }}>OWNER NON AGGRAVIO (SE DOVUTO)</span>
                      {editingSections.partnersSectionDetails ? (
                        <Select
                          showSearch
                          placeholder="Select Owner Non Aggravio"
                          value={editableData.ownerNonAggravio}
                          onChange={val => handleFieldChange('ownerNonAggravio', val)}
                          size="small"
                          style={{ width: '100%', fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                        >
                          {PARTNER_LIST_OPTIONS.map(option => (
                            <Option key={option} value={option}>{option}</Option>
                          ))}
                        </Select>
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.ownerNonAggravio || '-'}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Other Details Section */}
              <div style={{ marginBottom: '12px', marginTop: '12px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '6px 12px',
                  background: '#f8f9fa',
                  borderRadius: '6px',
                  marginBottom: '8px',
                  marginRight: '12px',
                  border: '1px solid #e9ecef'
                }}>
                  <span style={{ fontSize: '14px', color: '#6b778c', fontWeight: 500, fontFamily: 'IBM Plex Sans, sans-serif' }}>
                    Other Details
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {!editingSections.otherDetails ? (
                      <Button
                        type="text"
                        size="small"
                        icon={<FontAwesomeIcon icon={faEdit} />}
                        onClick={() => handleSectionEdit('otherDetails')}
                        style={{
                          width: '24px',
                          height: '24px',
                          padding: '0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#6b778c'
                        }}
                      />
                    ) : (
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <Button
                          type="text"
                          size="small"
                          icon={<FontAwesomeIcon icon={faCheck} />}
                          onClick={() => handleSectionSave('otherDetails')}
                          style={{
                            width: '24px',
                            height: '24px',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#52c41a'
                          }}
                        />
                        <Button
                          type="text"
                          size="small"
                          icon={<FontAwesomeIcon icon={faXmark} />}
                          onClick={() => handleSectionCancel('otherDetails')}
                          style={{
                            width: '24px',
                            height: '24px',
                            padding: '0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#ff4d4f'
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ padding: '0 12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                    {/* BD - INFORMAZIONI BASE */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>BD - INFORMAZIONI BASE</span>
                      {editingSections.otherDetails ? (
                        <Input
                          value={editableData.baseInformation}
                          onChange={(e) => setEditableData(prev => ({ ...prev, baseInformation: e.target.value }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                          size="small"
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.baseInformation || '-'}</span>
                      )}
                    </div>
                    {/* DATA DI FIRMA (Signature Date) */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>DATA DI FIRMA</span>
                      {editingSections.otherDetails ? (
                        <DatePicker
                          value={editableData.signatureDate ? dayjs(editableData.signatureDate) : null}
                          onChange={(date) => setEditableData(prev => ({ ...prev, signatureDate: date ? date.format('YYYY-MM-DD') : '' }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif', width: '100%' }}
                          size="small"
                          format="D MMM YYYY"
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>
                          {editableData.signatureDate ? dayjs(editableData.signatureDate).format('D MMM YYYY') : '-'}
                        </span>
                      )}
                    </div>
                    {/* Landlord */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>Landlord</span>
                      {editingSections.otherDetails ? (
                        <Input
                          value={editableData.landlord}
                          onChange={(e) => setEditableData(prev => ({ ...prev, landlord: e.target.value }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                          size="small"
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.landlord || '-'}</span>
                      )}
                    </div>
                    {/* STELLANTIS */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>STELLANTIS</span>
                      {editingSections.otherDetails ? (
                        <Select
                          value={editableData.stellantis}
                          onChange={(value) => setEditableData(prev => ({ ...prev, stellantis: value }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif', width: '100%' }}
                          size="small"
                          options={[
                            { label: 'SI', value: 'SI' },
                            { label: 'NO', value: 'NO' }
                          ]}
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.stellantis || '-'}</span>
                      )}
                    </div>
                    {/* ID Hubspot */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>ID Hubspot</span>
                      {editingSections.otherDetails ? (
                        <InputNumber
                          value={editableData.idHubspot ? Number(editableData.idHubspot) : undefined}
                          onChange={(value) => setEditableData(prev => ({ ...prev, idHubspot: value ? value.toString() : '' }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif', width: '100%' }}
                          size="small"
                          min={0}
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.idHubspot || '-'}</span>
                      )}
                    </div>
                    {/* PLANIMETRIA */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>PLANIMETRIA</span>
                      {editingSections.otherDetails ? (
                        <Upload
                          beforeUpload={() => false}
                          onChange={(info) => {
                            if (info.fileList.length > 0) {
                              setEditableData(prev => ({ ...prev, planimetria: info.fileList[0].name }));
                            }
                          }}
                          maxCount={1}
                        >
                          <Button icon={<UploadOutlined />} size="small" style={{ fontSize: '12px', width: '100%' }}>
                            Upload File
                          </Button>
                        </Upload>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {editableData.planimetria ? (
                            <>
                              <FontAwesomeIcon icon={faPaperclip} style={{ fontSize: '12px', color: '#1890ff' }} />
                              <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.planimetria}</span>
                            </>
                          ) : (
                            <span style={{ fontSize: '13px', color: '#8c8c8c', fontFamily: 'IBM Plex Sans, sans-serif' }}>-</span>
                          )}
                        </div>
                      )}
                    </div>
                    {/* CONVENZIONE */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>CONVENZIONE</span>
                      {editingSections.otherDetails ? (
                        <Upload
                          beforeUpload={() => false}
                          onChange={(info) => {
                            if (info.fileList.length > 0) {
                              setEditableData(prev => ({ ...prev, convenzione: info.fileList[0].name }));
                            }
                          }}
                          maxCount={1}
                        >
                          <Button icon={<UploadOutlined />} size="small" style={{ fontSize: '12px', width: '100%' }}>
                            Upload File
                          </Button>
                        </Upload>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {editableData.convenzione ? (
                            <>
                              <FontAwesomeIcon icon={faPaperclip} style={{ fontSize: '12px', color: '#1890ff' }} />
                              <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.convenzione}</span>
                            </>
                          ) : (
                            <span style={{ fontSize: '13px', color: '#8c8c8c', fontFamily: 'IBM Plex Sans, sans-serif' }}>-</span>
                          )}
                        </div>
                      )}
                    </div>
                    {/* PROGETTO ELETTRICO */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>PROGETTO ELETTRICO</span>
                      {editingSections.otherDetails ? (
                        <Upload
                          beforeUpload={() => false}
                          onChange={(info) => {
                            if (info.fileList.length > 0) {
                              setEditableData(prev => ({ ...prev, progettoElettrico: info.fileList[0].name }));
                            }
                          }}
                          maxCount={1}
                        >
                          <Button icon={<UploadOutlined />} size="small" style={{ fontSize: '12px', width: '100%' }}>
                            Upload File
                          </Button>
                        </Upload>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {editableData.progettoElettrico ? (
                            <>
                              <FontAwesomeIcon icon={faPaperclip} style={{ fontSize: '12px', color: '#1890ff' }} />
                              <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.progettoElettrico}</span>
                            </>
                          ) : (
                            <span style={{ fontSize: '13px', color: '#8c8c8c', fontFamily: 'IBM Plex Sans, sans-serif' }}>-</span>
                          )}
                        </div>
                      )}
                    </div>
                    {/* DICO */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>DICO</span>
                      {editingSections.otherDetails ? (
                        <Select
                          value={editableData.dico}
                          onChange={(value) => setEditableData(prev => ({ ...prev, dico: value }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif', width: '100%' }}
                          size="small"
                          options={[
                            { label: 'SI', value: 'SI' },
                            { label: 'NO', value: 'NO' }
                          ]}
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.dico || '-'}</span>
                      )}
                    </div>
                    {/* Visura Catastale */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>Visura Catastale</span>
                      {editingSections.otherDetails ? (
                        <Upload
                          beforeUpload={() => false}
                          onChange={(info) => {
                            if (info.fileList.length > 0) {
                              setEditableData(prev => ({ ...prev, visuraCatastale: info.fileList[0].name }));
                            }
                          }}
                          maxCount={1}
                        >
                          <Button icon={<UploadOutlined />} size="small" style={{ fontSize: '12px', width: '100%' }}>
                            Upload File
                          </Button>
                        </Upload>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {editableData.visuraCatastale ? (
                            <>
                              <FontAwesomeIcon icon={faPaperclip} style={{ fontSize: '12px', color: '#1890ff' }} />
                              <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.visuraCatastale}</span>
                            </>
                          ) : (
                            <span style={{ fontSize: '13px', color: '#8c8c8c', fontFamily: 'IBM Plex Sans, sans-serif' }}>-</span>
                          )}
                        </div>
                      )}
                    </div>
                    {/* PROPRIETA' PARCHEGGIO */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>PROPRIETA' PARCHEGGIO</span>
                      {editingSections.otherDetails ? (
                        <Select
                          value={editableData.proprietaParcheggio}
                          onChange={(value) => setEditableData(prev => ({ ...prev, proprietaParcheggio: value }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif', width: '100%' }}
                          size="small"
                          options={[
                            { label: 'PUBBLICO', value: 'PUBBLICO' },
                            { label: 'PRIVATO', value: 'PRIVATO' }
                          ]}
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.proprietaParcheggio || '-'}</span>
                      )}
                    </div>
                    {/* CPI */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>CPI</span>
                      {editingSections.otherDetails ? (
                        <Select
                          value={editableData.cpi}
                          onChange={(value) => setEditableData(prev => ({ ...prev, cpi: value }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif', width: '100%' }}
                          size="small"
                          options={[
                            { label: 'SI', value: 'SI' },
                            { label: 'NO', value: 'NO' }
                          ]}
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.cpi || '-'}</span>
                      )}
                    </div>
                    {/* POD */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>POD</span>
                      {editingSections.otherDetails ? (
                        <Select
                          value={editableData.pod}
                          onChange={(value) => setEditableData(prev => ({ ...prev, pod: value }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif', width: '100%' }}
                          size="small"
                          options={[
                            { label: 'SHARED', value: 'SHARED' },
                            { label: 'DEDICATED', value: 'DEDICATED' }
                          ]}
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.pod || '-'}</span>
                      )}
                    </div>
                    {/* STATUS PROGETTO */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>STATUS PROGETTO</span>
                      {editingSections.otherDetails ? (
                        <Input
                          value={editableData.projectStatus}
                          onChange={(e) => setEditableData(prev => ({ ...prev, projectStatus: e.target.value }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                          size="small"
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.projectStatus || '-'}</span>
                      )}
                    </div>
                    {/* ASSEGNAZIONE */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>ASSEGNAZIONE</span>
                      {editingSections.otherDetails ? (
                        <Input
                          value={editableData.assignment}
                          onChange={(e) => setEditableData(prev => ({ ...prev, assignment: e.target.value }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                          size="small"
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.assignment || '-'}</span>
                      )}
                    </div>
                    {/* PM */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>PM</span>
                      {editingSections.otherDetails ? (
                        <Input
                          value={editableData.pm}
                          onChange={(e) => setEditableData(prev => ({ ...prev, pm: e.target.value }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                          size="small"
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.pm || '-'}</span>
                      )}
                    </div>
                    {/* STATUS */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>STATUS</span>
                      {editingSections.otherDetails ? (
                        <Input
                          value={editableData.status}
                          onChange={(e) => setEditableData(prev => ({ ...prev, status: e.target.value }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                          size="small"
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.status || '-'}</span>
                      )}
                    </div>
                    {/* PROPOSTA KO */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>PROPOSTA KO</span>
                      {editingSections.otherDetails ? (
                        <Input
                          value={editableData.propostaKo}
                          onChange={(e) => setEditableData(prev => ({ ...prev, propostaKo: e.target.value }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                          size="small"
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.propostaKo || '-'}</span>
                      )}
                    </div>
                    {/* DATA KO */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>DATA KO</span>
                      {editingSections.otherDetails ? (
                        <DatePicker
                          value={editableData.dataKo ? dayjs(editableData.dataKo) : null}
                          onChange={(date) => setEditableData(prev => ({ ...prev, dataKo: date ? date.format('YYYY-MM-DD') : '' }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif', width: '100%' }}
                          size="small"
                          format="D MMM YYYY"
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.dataKo || '-'}</span>
                      )}
                    </div>
                    {/* MOTIVAZIONE KO */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>MOTIVAZIONE KO</span>
                      {editingSections.otherDetails ? (
                        <Input
                          value={editableData.motivazioneKo}
                          onChange={(e) => setEditableData(prev => ({ ...prev, motivazioneKo: e.target.value }))}
                          style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}
                          size="small"
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>{editableData.motivazioneKo || '-'}</span>
                      )}
                    </div>
                  </div>

                </div>
              </div>

              {customProjectDetailSections.map(section => (
                <div key={section.sectionName} style={{ marginBottom: '12px', marginTop: '12px' }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '6px 12px',
                    background: '#f8f9fa',
                    borderRadius: '6px',
                    marginBottom: '8px',
                    marginRight: '12px',
                    border: '1px solid #e9ecef'
                  }}>
                    <span style={{ fontSize: '14px', color: '#6b778c', fontWeight: 500, fontFamily: 'IBM Plex Sans, sans-serif' }}>
                      {section.sectionName}
                    </span>
                    <Tag color="geekblue" style={{ marginRight: 0, fontSize: '11px' }}>Custom Section</Tag>
                  </div>

                  <div style={{ padding: '0 12px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                      {section.fields.map(field => (
                        <div key={field.id} style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '11px', color: '#666', fontWeight: 600, marginBottom: '4px' }}>
                            {field.title}
                            {field.mandatory ? <span style={{ color: '#ff4d4f' }}> *</span> : null}
                          </span>
                          <span style={{ fontSize: '13px', color: '#000000', fontFamily: 'IBM Plex Sans, sans-serif' }}>
                            {getCustomFieldDisplayValue(field)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Compact Action Buttons */}
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 0', borderTop: '1px solid #f0f0f0', flexShrink: 0 }}>
            {!isEditing ? (
              <>
                <Button
                  size="small"
                  style={{ height: 32, fontSize: '12px' }}
                  onClick={() => setIsInfoModalVisible(false)}
                >
                  Close
                </Button>
                <Button
                  type="primary"
                  size="small"
                  style={{
                    height: 32,
                    fontSize: '12px',
                    background: '#E23151',
                    borderColor: '#E23151',
                    color: '#fff'
                  }}
                  onClick={handleEditDetails}
                >
                  Edit Details
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="small"
                  style={{ height: 32, fontSize: '12px' }}
                  onClick={handleCancelEdit}
                >
                  Cancel
                </Button>
                <Button
                  type="primary"
                  size="small"
                  style={{
                    height: 32,
                    fontSize: '12px',
                    background: '#52c41a',
                    borderColor: '#52c41a',
                    color: '#fff'
                  }}
                  onClick={handleSaveDetails}
                >
                  Save Changes
                </Button>
              </>
            )}
          </div>
        </div>
      </Modal>

      {/* KPI Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FontAwesomeIcon icon={faChartLine} style={{ color: '#722ed1', fontSize: '16px' }} />
            <span>KPI</span>
          </div>
        }
        open={isKPIModalVisible}
        onCancel={() => setIsKPIModalVisible(false)}
        footer={null}
        width={1200}
        centered={true}
        destroyOnHidden={false}
      >
        <div style={{ padding: '8px' }}>
          <Table
            dataSource={[
              {
                id: '1',
                kpiName: 'Project Completion',
                status: 'In Progress',
                target: '2024-12-31',
                actual: '2024-12-28',
                milestones: [
                  { name: 'Start Milestone: Project Kickoff', assignee: 'Sarah Johnson', checklistName: 'Project Initiation' },
                  { name: 'End Milestone: Final Review', assignee: 'Mike Chen', checklistName: 'Project Closeout' }
                ]
              },
              {
                id: '2',
                kpiName: 'Budget Approval',
                status: 'Delayed',
                target: '2024-11-15',
                actual: '2024-11-20',
                milestones: [
                  { name: 'Start Milestone: Budget Planning', assignee: 'Emily Davis', checklistName: 'Financial Planning' },
                  { name: 'End Milestone: Approval Process', assignee: 'David Kim', checklistName: 'Management Review' }
                ]
              },
              {
                id: '3',
                kpiName: 'Timeline Milestone',
                status: 'In Progress',
                target: '2024-12-15',
                actual: '2024-12-12',
                milestones: [
                  { name: 'Start Milestone: Timeline Setup', assignee: 'Alex Rodriguez', checklistName: 'Project Schedule' },
                  { name: 'End Milestone: Timeline Review', assignee: 'Lisa Chen', checklistName: 'Project Schedule' }
                ]
              },
              {
                id: '4',
                kpiName: 'Quality Inspection',
                status: 'Completed',
                target: '2024-12-20',
                actual: '2024-12-18',
                milestones: [
                  { name: 'Start Milestone: Quality Check', assignee: 'John Smith', checklistName: 'QA Checklist' },
                  { name: 'End Milestone: Final Inspection', assignee: 'Sarah Johnson', checklistName: 'QA Checklist' }
                ]
              },
              {
                id: '5',
                kpiName: 'Safety Compliance Check',
                status: 'Completed',
                target: '2024-12-10',
                actual: '2024-12-10',
                milestones: [
                  { name: 'Start Milestone: Safety Audit', assignee: 'Mike Chen', checklistName: 'Safety Checklist' },
                  { name: 'End Milestone: Compliance Review', assignee: 'Emily Davis', checklistName: 'Safety Checklist' }
                ]
              },
              {
                id: '6',
                kpiName: 'Customer Sign-off',
                status: 'Completed',
                target: '2024-12-25',
                actual: '2024-12-22',
                milestones: [
                  { name: 'Start Milestone: Client Meeting', assignee: 'David Kim', checklistName: 'Customer Relations' },
                  { name: 'End Milestone: Sign-off Process', assignee: 'Sarah Johnson', checklistName: 'Customer Relations' }
                ]
              },
              {
                id: '7',
                kpiName: 'Resource Allocation',
                status: 'Delayed',
                target: '2024-11-30',
                actual: '2024-12-05',
                milestones: [
                  { name: 'Start Milestone: Resource Planning', assignee: 'Alex Rodriguez', checklistName: 'Resource Management' },
                  { name: 'End Milestone: Allocation Review', assignee: 'Lisa Chen', checklistName: 'Resource Management' }
                ]
              },
              {
                id: '8',
                kpiName: 'Charger Installation',
                status: 'In Progress',
                target: '2024-12-30',
                actual: '2024-12-28',
                milestones: [
                  { name: 'Start Milestone: Installation Start', assignee: 'John Smith', checklistName: 'Installation Checklist' },
                  { name: 'End Milestone: Installation Complete', assignee: 'Mike Chen', checklistName: 'Installation Checklist' }
                ]
              }
            ]}
            columns={[
              {
                title: 'KPI Name',
                dataIndex: 'kpiName',
                key: 'kpiName',
                render: (text: string) => (
                  <Text style={{ fontSize: '13px', color: '#172b4d', fontWeight: 500 }}>
                    {text}
                  </Text>
                )
              },
              {
                title: 'Assigned Milestones',
                dataIndex: 'milestones',
                key: 'milestones',
                width: 300,
                render: (milestones: Array<{ name: string; assignee: string }>) => (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {milestones && milestones.length > 0 ? (
                      milestones.map((milestone, index) => (
                        <Text key={index} style={{ fontSize: '12px', color: '#172b4d', fontWeight: 500 }}>
                          {milestone.name}
                        </Text>
                      ))
                    ) : (
                      <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>-</Text>
                    )}
                  </div>
                )
              },
              {
                title: 'Assignee',
                dataIndex: 'milestones',
                key: 'assignees',
                width: 200,
                render: (milestones: Array<{ name: string; assignee: string }>) => (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {milestones && milestones.length > 0 ? (
                      milestones.map((milestone, index) => (
                        <Text key={index} style={{ fontSize: '12px', color: '#172b4d' }}>
                          {milestone.assignee}
                        </Text>
                      ))
                    ) : (
                      <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>-</Text>
                    )}
                  </div>
                )
              },
              {
                title: 'Linked Checklist',
                dataIndex: 'milestones',
                key: 'checklists',
                width: 200,
                render: (milestones: Array<{ name: string; assignee: string; checklistName?: string }>) => (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {milestones && milestones.length > 0 ? (
                      milestones.map((milestone, index) => (
                        <Text key={index} style={{ fontSize: '12px', color: '#1890ff', fontWeight: 500 }}>
                          {milestone.checklistName || '-'}
                        </Text>
                      ))
                    ) : (
                      <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>-</Text>
                    )}
                  </div>
                )
              },
              {
                title: 'Status',
                dataIndex: 'status',
                key: 'status',
                width: 150,
                render: (status: string) => {
                  const statusConfig: Record<string, { backgroundColor: string; color: string; borderColor: string }> = {
                    'In Progress': {
                      backgroundColor: '#e6f7ff',
                      color: '#1890ff',
                      borderColor: '#1890ff'
                    },
                    'Completed': {
                      backgroundColor: '#f6ffed',
                      color: '#52c41a',
                      borderColor: '#52c41a'
                    },
                    'Delayed': {
                      backgroundColor: '#fff2f0',
                      color: '#ff4d4f',
                      borderColor: '#ff4d4f'
                    }
                  };
                  const config = statusConfig[status] || statusConfig['In Progress'];
                  return (
                    <Tag
                      style={{
                        backgroundColor: config.backgroundColor,
                        color: config.color,
                        borderColor: config.borderColor,
                        border: `1px solid ${config.borderColor}`,
                        fontSize: '12px',
                        fontWeight: 500,
                        padding: '3px 10px',
                        borderRadius: '4px',
                        lineHeight: '18px',
                        height: '24px',
                        margin: 0
                      }}
                    >
                      {status}
                    </Tag>
                  );
                }
              },
              {
                title: 'Target',
                dataIndex: 'target',
                key: 'target',
                width: 120,
                render: (text: string, record: any) => {
                  if (!text) return null;

                  // Calculate days from project start date
                  const projectStartDate = project?.startDate ? dayjs(project.startDate) : dayjs('2024-01-15');
                  const targetDate = dayjs(text);
                  const targetDays = Math.abs(targetDate.diff(projectStartDate, 'day'));

                  return (
                    <Text style={{ fontSize: '13px', color: '#172b4d' }}>
                      {targetDays} days
                    </Text>
                  );
                }
              },
              {
                title: 'Actual',
                dataIndex: 'actual',
                key: 'actual',
                width: 150,
                render: (text: string, record: any) => {
                  const status = record.status;

                  // If in progress, don't show actual
                  if (status === 'In Progress') {
                    return null;
                  }

                  if (!text || !record.target) {
                    return null;
                  }

                  // Calculate days from project start date
                  const projectStartDate = project?.startDate ? dayjs(project.startDate) : dayjs('2024-01-15');
                  const actualDate = dayjs(text);
                  const actualDays = Math.abs(actualDate.diff(projectStartDate, 'day'));

                  // Determine color based on delay status
                  const targetDate = dayjs(record.target);
                  const targetDays = Math.abs(targetDate.diff(projectStartDate, 'day'));
                  const isDelayed = actualDays > targetDays;
                  const textColor = isDelayed ? '#ff4d4f' : '#52c41a';

                  return (
                    <Text style={{ fontSize: '13px', color: textColor, fontWeight: 500 }}>
                      {actualDays} days
                    </Text>
                  );
                }
              }
            ]}
            pagination={false}
            size="small"
            rowKey="id"
            style={{ marginTop: '8px' }}
          />
        </div>
      </Modal>

      {/* Compact FC Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ClockCircleOutlined style={{ color: '#1890ff' }} />
            <span>Forecast (FC)</span>
          </div>
        }
        open={isFCModalVisible}
        onCancel={() => {
          console.log('FC Modal cancelled');
          setIsFCModalVisible(false);
          setSelectedFCFilterKey(PROJECT_END_DATE_FC_FILTER);
          setIsCalendarModalVisible(false);
          setEditingDateMilestoneId(null);
          setEditingDateValue(null);
          setSelectedFCDate('');
          setTempSelectedFCDate('');
        }}
        footer={null}
        width={520}
      >
        <div style={{ padding: '8px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              marginBottom: '12px',
              marginTop: '8px'
            }}
          >
            <Text strong style={{ fontSize: '12px', color: '#172b4d' }}>
              {selectedMilestoneFCEntry ? getMilestoneFCLabel(selectedMilestoneFCEntry, tasks) : 'View timeline by FC type'}
            </Text>
            <Select
              value={selectedFCFilterKey}
              onChange={(value) => {
                setSelectedFCFilterKey(value);
                setIsCalendarModalVisible(false);
                setEditingDateMilestoneId(null);
                setEditingDateValue(null);
                setTempSelectedFCDate('');
              }}
              options={fcFilterOptions}
              size="small"
              style={{ minWidth: 220 }}
            />
          </div>

          <div style={{ maxHeight: '240px', overflowY: 'auto', marginTop: '4px' }}>
            {selectedFCFilterKey === PROJECT_END_DATE_FC_FILTER ? (
              <Timeline
                style={{ margin: 0 }}
                items={sortedProjectFCHistory.map((history, index) => ({
                  color: index === 0 ? '#1890ff' : '#d9d9d9',
                  children: (
                    <div style={{ padding: '4px 0px', marginTop: index === 0 ? '12px' : '0px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Text strong style={{ fontSize: '12px', color: '#172b4d' }}>
                            FC {history.version}
                          </Text>
                          {index === 0 && (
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
                          )}
                          <Text style={{ fontSize: '11px', color: '#1890ff', fontWeight: '500' }}>
                            {dayjs(history.date).format('D MMM YYYY')}
                          </Text>
                        </div>
                        {index === 0 && (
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
                                ref={calendarModalRef}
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
                                onMouseLeave={() => setIsCalendarModalVisible(false)}
                                onBlur={() => setIsCalendarModalVisible(false)}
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
                                          padding: '12px',
                                          borderTop: '1px solid #f0f0f0',
                                          backgroundColor: '#fafafa'
                                        }}>
                                          <Button
                                            size="small"
                                            type="primary"
                                            disabled={!tempSelectedFCDate}
                                            onClick={() => {
                                              if (tempSelectedFCDate) {
                                                setSelectedFCDate(tempSelectedFCDate);
                                                setIsCalendarModalVisible(false);
                                                setIsFCConfirmModalVisible(true);
                                                setTempSelectedFCDate('');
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
                                        setTempSelectedFCDate(date.format('YYYY-MM-DD'));
                                      }
                                    }}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <Text type="secondary" style={{ fontSize: '10px', color: '#6b778c' }}>
                        Changed by {history.changedBy} on {dayjs(history.changedAt).format('D MMM YYYY')}
                      </Text>
                    </div>
                  )
                }))}
              />
            ) : selectedMilestoneFCEntry ? (
              <Timeline
                style={{ margin: 0 }}
                items={selectedMilestoneFCHistory.map((history, index) => ({
                  color: index === 0 ? '#1890ff' : '#d9d9d9',
                  children: (
                    <div style={{ padding: '4px 0px', marginTop: index === 0 ? '12px' : '0px' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <Text strong style={{ fontSize: '12px', color: '#172b4d' }}>
                            FC {history.version}
                          </Text>
                          {index === 0 && (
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
                                fontWeight: '600'
                              }}
                            >
                              CURRENT
                            </Tag>
                          )}
                          <Text style={{ fontSize: '11px', color: '#1890ff', fontWeight: '500' }}>
                            {history.date ? dayjs(history.date).format('D MMM YYYY') : 'No FC date added'}
                          </Text>
                        </div>
                        {index === 0 && (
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
                                ref={calendarModalRef}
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
                                onMouseLeave={() => setIsCalendarModalVisible(false)}
                                onBlur={() => setIsCalendarModalVisible(false)}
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
                                          padding: '12px',
                                          borderTop: '1px solid #f0f0f0',
                                          backgroundColor: '#fafafa'
                                        }}>
                                          <Button
                                            size="small"
                                            type="primary"
                                            disabled={!tempSelectedFCDate}
                                            onClick={() => {
                                              if (tempSelectedFCDate) {
                                                updateMilestoneFCDate(
                                                  selectedMilestoneFCEntry.linkedProjectMilestoneId || selectedMilestoneFCEntry.id,
                                                  tempSelectedFCDate,
                                                  selectedMilestoneFCEntry,
                                                  true
                                                );
                                                setIsCalendarModalVisible(false);
                                                setTempSelectedFCDate('');
                                                message.success(`Milestone FC updated to ${tempSelectedFCDate}`);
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
                                        setTempSelectedFCDate(date.format('YYYY-MM-DD'));
                                      }
                                    }}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <Text type="secondary" style={{ fontSize: '10px', color: '#6b778c' }}>
                        {history.changedAt
                          ? `Changed by ${history.changedBy || currentUserName} on ${dayjs(history.changedAt).format('D MMM YYYY')}`
                          : 'No FC updates yet'}
                      </Text>
                    </div>
                  )
                }))}
              />
            ) : (
              <div style={{ padding: '24px 0', textAlign: 'center' }}>
                <Text type="secondary">No FC timeline available for the selected item.</Text>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Milestone Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FlagFilled style={{ color: '#1890ff' }} />
            <span>Milestone</span>
          </div>
        }
        open={isMilestoneModalVisible}
        onCancel={() => {
          setIsMilestoneModalVisible(false);
          setSelectedMilestoneDate('');
        }}
        footer={null}
        width={1000}
      >
        <div style={{ padding: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddMilestoneClick}
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                fontSize: '12px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              Add Milestone
            </Button>
          </div>
          <Table
            dataSource={milestoneData}
            columns={[
              {
                title: '#',
                key: 'sno',
                width: 60,
                render: (_: any, __: any, index: number) => (
                  <Text style={{ fontSize: '12px', color: '#262626' }}>
                    {index + 1}
                  </Text>
                )
              },
              {
                title: 'Milestone',
                dataIndex: 'condition',
                key: 'condition',
                render: (text: string, record: any) => (
                  <Text style={{ fontSize: '12px', color: '#262626' }}>
                    {text}
                  </Text>
                )
              },
              {
                title: 'Status',
                key: 'status',
                width: 100,
                render: (_: any, record: any) => {
                  const status = record.status || calculateMilestoneStatus(record);
                  const statusConfig: Record<string, { backgroundColor: string; color: string; borderColor: string; text: string }> = {
                    'completed': {
                      backgroundColor: '#f6ffed',
                      color: '#52c41a',
                      borderColor: '#52c41a',
                      text: 'Completed'
                    },
                    'delayed': {
                      backgroundColor: '#fff2f0',
                      color: '#ff4d4f',
                      borderColor: '#ff4d4f',
                      text: 'Delayed'
                    }
                  };
                  const config = statusConfig[status] || statusConfig.delayed;
                  return (
                    <Tag
                      style={{
                        backgroundColor: config.backgroundColor,
                        color: config.color,
                        borderColor: config.borderColor,
                        border: `1px solid ${config.borderColor}`,
                        fontSize: '12px',
                        fontWeight: 400,
                        padding: '3px 10px',
                        borderRadius: '4px',
                        lineHeight: '18px',
                        height: '24px',
                        margin: 0
                      }}
                    >
                      {config.text}
                    </Tag>
                  );
                }
              },
              {
                title: 'Completion Date',
                dataIndex: 'date',
                key: 'date',
                width: 200,
                render: (_: string, record: any) => {
                  const isEditing = editingDateMilestoneId === record.id;

                  if (isEditing) {
                    return (
                      <Space size="small">
                        <DatePicker
                          value={editingDateValue}
                          onChange={(date) => setEditingDateValue(date)}
                          format="D MMM YYYY"
                          size="small"
                          style={{ width: 120 }}
                          autoFocus
                        />
                        <Button
                          type="link"
                          size="small"
                          icon={<FontAwesomeIcon icon={faCheck} />}
                          onClick={() => handleMilestoneDateSave(record.id)}
                          style={{ color: '#52c41a', padding: 0 }}
                        />
                        <Button
                          type="link"
                          size="small"
                          icon={<FontAwesomeIcon icon={faXmark} />}
                          onClick={handleMilestoneDateCancel}
                          style={{ color: '#ff4d4f', padding: 0 }}
                          title="Cancel"
                        />
                      </Space>
                    );
                  }

                  return (
                    <Text
                      style={{ fontSize: '12px', color: '#262626', cursor: 'pointer' }}
                      onClick={() => handleMilestoneDateEdit(record.id, record.date)}
                    >
                      {record.date ? dayjs(record.date).format('D MMM YYYY') : '-'}
                    </Text>
                  );
                }
              },
              {
                title: 'Duration',
                key: 'duration',
                width: 120,
                render: (_: any, record: any) => {
                  // Get total days from duration field (default to 30 if missing for mock data)
                  let totalDays = record.duration || 30;

                  // If duration is missing but endDate exists, calculate from dates
                  if (!record.duration && record.endDate && record.date) {
                    const startDate = dayjs(record.date);
                    const endDate = dayjs(record.endDate);
                    totalDays = endDate.diff(startDate, 'day');
                  }

                  // Calculate elapsed days from start date to today
                  let currentDays = 0;
                  if (record.date) {
                    const startDate = dayjs(record.date);
                    const today = dayjs();
                    const elapsedDays = today.diff(startDate, 'day');
                    // Ensure elapsed days doesn't exceed total days and is not negative
                    currentDays = Math.min(Math.max(0, elapsedDays), totalDays);
                  }

                  return (
                    <Text style={{ fontSize: '12px', color: '#262626' }}>
                      {currentDays}/{totalDays} days
                    </Text>
                  );
                }
              },
              {
                title: 'Updated By',
                dataIndex: 'changedBy',
                key: 'changedBy',
                width: 120,
                render: (_: string, record: any) => (
                  record.date ? (
                    <Text style={{ fontSize: '12px', color: '#262626' }}>
                      {record.changedBy}
                    </Text>
                  ) : null
                )
              },
              {
                title: 'Actions',
                key: 'actions',
                width: 120,
                render: (_: any, record: any) => (
                  <Space size="small">
                    <Button
                      type="text"
                      size="small"
                      icon={<FontAwesomeIcon icon={faEdit} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMilestoneDateEdit(record.id, record.date);
                      }}
                      title="Edit date"
                    />
                    <Button
                      type="text"
                      danger
                      size="small"
                      icon={<FontAwesomeIcon icon={faTrash} />}
                      onClick={() => handleMilestoneDelete(record.id)}
                      title="Delete"
                    />
                  </Space>
                )
              }
            ]}
            pagination={false}
            size="small"
            rowKey="id"
            style={{ marginTop: '8px' }}
          />
        </div>
      </Modal>

      {/* Add Milestone Modal - Declarative Sentence Style (Matching Master Data) */}
      <Modal
        title="Add Milestone"
        open={isAddMilestoneModalVisible}
        onCancel={() => {
          setIsAddMilestoneModalVisible(false);
          setNewMilestoneDescription('');
          setNewMilestoneDate('');
          setNewMilestoneRules({});
          setMilestoneNameInput('');
          setMilestoneOffsetDirection(null);
          setMilestoneOffsetDays(null);
          setMilestoneReferenceDateType('signature');
          setMilestoneReferenceDateSource(null);
          setMilestoneReferenceChecklistId(null);
          setMilestoneReferenceStageKey(null);
          setMilestoneReferenceMilestoneId(null);
          setMilestoneEndRuleDirection('after');
          setMilestoneEndRuleDays(150);
          setMilestoneEndRuleUnit('days');
          setMilestoneEndDateMode('duration');
          setMilestoneLinkedStageKeys([]);
          setMilestoneLinkedChecklistIds([]);
          setCompletionTargetType('stage');
        }}
        onOk={handleAddMilestoneSave}
        okText="Save"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        width={820}
        centered
        destroyOnHidden
      >
        <div style={{ marginTop: 8 }}>
          <Typography.Paragraph style={{ fontSize: 16, lineHeight: 1.9, marginBottom: 0 }}>
            {/* Milestone name */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsMilestoneNameModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {milestoneNameInput || 'Milestone name'}
            </Button>
            {' milestone starts '}
            {/* Start rule: exactly / before n days / after n days */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsStartRuleModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (!milestoneOffsetDirection || milestoneOffsetDays == null) return 'exactly'
                const days = milestoneOffsetDays
                const directionLabel =
                  milestoneOffsetDirection === 'after' ? 'after' : 'before'
                return `${directionLabel} ${days} day${days === 1 ? '' : 's'}`
              })()}
            </Button>
            {' '}
            {/* Start reference date */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsStartReferenceModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (milestoneReferenceDateType === 'signature') {
                  return 'on project signature date'
                }
                const sourceLabel = milestoneReferenceDateSource === 'planned' ? 'planned' : 'actual'
                if (milestoneReferenceDateType === 'start-date') {
                  return `on project ${sourceLabel} start date`
                }
                if (milestoneReferenceDateType === 'milestone-start-date') {
                  return `on milestone ${sourceLabel} start date`
                }
                if (milestoneReferenceDateType === 'milestone-end-date') {
                  return `on milestone ${sourceLabel} end date`
                }
                if (milestoneReferenceDateType === 'checklist-start-date') {
                  return `on checklist ${sourceLabel} start date`
                }
                if (milestoneReferenceDateType === 'checklist-end-date') {
                  return `on checklist ${sourceLabel} end date`
                }
                if (milestoneReferenceDateType === 'stage-start-date') {
                  return `on stage ${sourceLabel} start date`
                }
                if (milestoneReferenceDateType === 'stage-end-date') {
                  return `on stage ${sourceLabel} end date`
                }
                return 'on project signature date'
              })()}
            </Button>
            {' and ends '}
            {/* End date configuration */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsEndDateModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (milestoneEndDateMode === 'duration') {
                  if (!milestoneEndRuleDirection || milestoneEndRuleDays == null) return 'exactly from start'
                  const value = milestoneEndRuleDays
                  const directionLabel =
                    milestoneEndRuleDirection === 'after' ? 'after' : 'before'
                  const unitLabel = milestoneEndRuleUnit === 'days'
                    ? `day${value === 1 ? '' : 's'}`
                    : milestoneEndRuleUnit === 'weeks'
                      ? `week${value === 1 ? '' : 's'}`
                      : `month${value === 1 ? '' : 's'}`
                  return `${directionLabel} ${value} ${unitLabel} from start`
                }
                return 'exactly from start'
              })()}
            </Button>
            {'.'}
            <div style={{ marginTop: 12 }}>
              {'The milestone is considered to be completed when '}
              <Button
                type="link"
                size="small"
                onClick={() => setIsCompletionTargetModalOpen(true)}
                style={{
                  padding: '0 6px',
                  height: 'auto',
                  fontSize: 16,
                  color: colors.primary.main,
                  fontWeight: 500,
                  backgroundColor: '#f5f5f5',
                  borderRadius: 4
                }}
              >
                {(() => {
                  if (completionTargetType === 'project') {
                    return 'project (project)'
                  }
                  if (milestoneLinkedChecklistIds.length > 0) {
                    return 'checklist (checklist)'
                  }
                  if (milestoneLinkedStageKeys.length > 0) {
                    const stage = stageOrder.find(key => milestoneLinkedStageKeys.includes(key))
                    return `${stage ? stageLabels[stage] : 'stage'} (stage)`
                  }
                  return 'site survey (stage/checklist)'
                })()}
              </Button>
              {' is completed.'}
            </div>
          </Typography.Paragraph>
        </div>
      </Modal>

      {/* Milestone Name Modal */}
      <Modal
        title="Milestone Name"
        open={isMilestoneNameModalOpen}
        onCancel={() => setIsMilestoneNameModalOpen(false)}
        onOk={() => {
          setNewMilestoneDescription(milestoneNameInput);
          setIsMilestoneNameModalOpen(false);
        }}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={400}
        destroyOnHidden
      >
        <div style={{ marginTop: 8 }}>
          <Input
            value={milestoneNameInput}
            placeholder="Enter milestone name"
            onChange={(e) => setMilestoneNameInput(e.target.value)}
            onPressEnter={() => {
              setNewMilestoneDescription(milestoneNameInput);
              setIsMilestoneNameModalOpen(false);
            }}
            autoFocus
          />
        </div>
      </Modal>

      {/* Start Rule Modal */}
      <Modal
        title="Start Rule"
        open={isStartRuleModalOpen}
        onCancel={() => setIsStartRuleModalOpen(false)}
        onOk={() => setIsStartRuleModalOpen(false)}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={400}
        destroyOnHidden
      >
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              When should the milestone start?
            </Text>
            <Radio.Group
              value={
                !milestoneOffsetDirection || milestoneOffsetDays == null
                  ? 'exactly'
                  : milestoneOffsetDirection
              }
              onChange={(e) => {
                const nextRule = e.target.value as 'exactly' | 'before' | 'after'
                if (nextRule === 'exactly') {
                  setMilestoneOffsetDirection(null)
                  setMilestoneOffsetDays(null)
                } else {
                  setMilestoneOffsetDirection(nextRule)
                  if (milestoneOffsetDays == null) setMilestoneOffsetDays(150)
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <Radio value="exactly" style={{ fontSize: 14 }}>
                Exactly
              </Radio>
              <Radio value="before" style={{ fontSize: 14 }}>
                Before
              </Radio>
              <Radio value="after" style={{ fontSize: 14 }}>
                After
              </Radio>
            </Radio.Group>
            {milestoneOffsetDirection && (
              <div style={{ marginTop: 16 }}>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  How many days?
                </Text>
                <InputNumber
                  min={0}
                  placeholder="Days"
                  value={milestoneOffsetDays ?? undefined}
                  onChange={(value) =>
                    setMilestoneOffsetDays(typeof value === 'number' ? value : null)
                  }
                  style={{ width: '100%' }}
                />
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Start Reference Date Modal */}
      <Modal
        title="Start Reference Date"
        open={isStartReferenceModalOpen}
        onCancel={() => setIsStartReferenceModalOpen(false)}
        onOk={() => setIsStartReferenceModalOpen(false)}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={500}
        destroyOnHidden
      >
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              Which date should this be based on?
            </Text>
            <Select
              showSearch
              placeholder="Select date type"
              value={
                milestoneReferenceDateType === 'signature'
                  ? 'signature'
                  : milestoneReferenceDateType === 'start-date'
                    ? `start-date-${milestoneReferenceDateSource || 'actual'}`
                    : milestoneReferenceDateType === 'milestone-start-date'
                      ? `milestone-start-date-${milestoneReferenceDateSource || 'actual'}`
                      : milestoneReferenceDateType === 'milestone-end-date'
                        ? `milestone-end-date-${milestoneReferenceDateSource || 'actual'}`
                        : milestoneReferenceDateType === 'checklist-start-date'
                          ? `checklist-start-date-${milestoneReferenceDateSource || 'actual'}`
                          : milestoneReferenceDateType === 'checklist-end-date'
                            ? `checklist-end-date-${milestoneReferenceDateSource || 'actual'}`
                            : milestoneReferenceDateType === 'stage-start-date'
                              ? `stage-start-date-${milestoneReferenceDateSource || 'actual'}`
                              : milestoneReferenceDateType === 'stage-end-date'
                                ? `stage-end-date-${milestoneReferenceDateSource || 'actual'}`
                                : undefined
              }
              onChange={(value) => {
                if (value === 'signature') {
                  setMilestoneReferenceDateType('signature')
                  setMilestoneReferenceDateSource(null)
                  setNewMilestoneRules(prev => ({ ...prev, dateType: 'signature-date' }))
                } else {
                  if (!value) return;
                  const parts = value.split('-')
                  const source = parts[parts.length - 1]
                  const dateSource = source === 'planned' ? 'planned' : 'actual'
                  const typePart = parts.slice(0, -1).join('-')

                  if (typePart === 'start-date') {
                    setMilestoneReferenceDateType('start-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setNewMilestoneRules(prev => ({ ...prev, dateType: 'start-date', startDateSource: dateSource }))
                  } else if (typePart === 'milestone-start-date') {
                    setMilestoneReferenceDateType('milestone-start-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceMilestoneId(null)
                    setNewMilestoneRules(prev => ({ ...prev, dateType: 'milestone-start-date', startDateSource: dateSource }))
                  } else if (typePart === 'milestone-end-date') {
                    setMilestoneReferenceDateType('milestone-end-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceMilestoneId(null)
                    setNewMilestoneRules(prev => ({ ...prev, dateType: 'milestone-end-date', startDateSource: dateSource }))
                  } else if (typePart === 'checklist-start-date') {
                    setMilestoneReferenceDateType('checklist-start-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceChecklistId(null)
                    setNewMilestoneRules(prev => ({ ...prev, dateType: 'checklist-start-date', startDateSource: dateSource }))
                  } else if (typePart === 'checklist-end-date') {
                    setMilestoneReferenceDateType('checklist-end-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceChecklistId(null)
                    setNewMilestoneRules(prev => ({ ...prev, dateType: 'checklist-end-date', startDateSource: dateSource }))
                  } else if (typePart === 'stage-start-date') {
                    setMilestoneReferenceDateType('stage-start-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceStageKey(null)
                    setNewMilestoneRules(prev => ({ ...prev, dateType: 'stage-start-date', startDateSource: dateSource }))
                  } else if (typePart === 'stage-end-date') {
                    setMilestoneReferenceDateType('stage-end-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceStageKey(null)
                    setNewMilestoneRules(prev => ({ ...prev, dateType: 'stage-end-date', startDateSource: dateSource }))
                  }
                }
              }}
              style={{ width: '100%' }}
              optionFilterProp="label"
            >
              <Select.Option value="signature" label="Project signature date">
                Project signature date
              </Select.Option>
              <Select.OptGroup label="Project start date">
                <Select.Option value="start-date-planned" label="Project start date - Planned">
                  Project start date - Planned
                </Select.Option>
                <Select.Option value="start-date-actual" label="Project start date - Actual">
                  Project start date - Actual
                </Select.Option>
              </Select.OptGroup>
              <Select.OptGroup label="Milestone start date">
                <Select.Option value="milestone-start-date-planned" label="Milestone start date - Planned">
                  Milestone start date - Planned
                </Select.Option>
                <Select.Option value="milestone-start-date-actual" label="Milestone start date - Actual">
                  Milestone start date - Actual
                </Select.Option>
              </Select.OptGroup>
              <Select.OptGroup label="Milestone end date">
                <Select.Option value="milestone-end-date-planned" label="Milestone end date - Planned">
                  Milestone end date - Planned
                </Select.Option>
                <Select.Option value="milestone-end-date-actual" label="Milestone end date - Actual">
                  Milestone end date - Actual
                </Select.Option>
              </Select.OptGroup>
              <Select.OptGroup label="Checklist start date">
                <Select.Option value="checklist-start-date-planned" label="Checklist start date - Planned">
                  Checklist start date - Planned
                </Select.Option>
                <Select.Option value="checklist-start-date-actual" label="Checklist start date - Actual">
                  Checklist start date - Actual
                </Select.Option>
              </Select.OptGroup>
              <Select.OptGroup label="Checklist end date">
                <Select.Option value="checklist-end-date-planned" label="Checklist end date - Planned">
                  Checklist end date - Planned
                </Select.Option>
                <Select.Option value="checklist-end-date-actual" label="Checklist end date - Actual">
                  Checklist end date - Actual
                </Select.Option>
              </Select.OptGroup>
              <Select.OptGroup label="Stage start date">
                <Select.Option value="stage-start-date-planned" label="Stage start date - Planned">
                  Stage start date - Planned
                </Select.Option>
                <Select.Option value="stage-start-date-actual" label="Stage start date - Actual">
                  Stage start date - Actual
                </Select.Option>
              </Select.OptGroup>
              <Select.OptGroup label="Stage end date">
                <Select.Option value="stage-end-date-planned" label="Stage end date - Planned">
                  Stage end date - Planned
                </Select.Option>
                <Select.Option value="stage-end-date-actual" label="Stage end date - Actual">
                  Stage end date - Actual
                </Select.Option>
              </Select.OptGroup>
            </Select>

            {/* Dependent dropdown for checklist selection */}
            {(milestoneReferenceDateType === 'checklist-start-date' || milestoneReferenceDateType === 'checklist-end-date') && (
              <div style={{ marginTop: 16 }}>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  Which checklist?
                </Text>
                <Select
                  showSearch
                  placeholder="Select checklist"
                  value={milestoneReferenceChecklistId || undefined}
                  onChange={value => {
                    setMilestoneReferenceChecklistId(value)
                    setNewMilestoneRules(prev => ({ ...prev, linkedSubStageIds: value ? [value] : undefined }))
                  }}
                  style={{ width: '100%' }}
                  optionFilterProp="label"
                >
                  {stageOrder.map(stage => {
                    const stageTasks = tasks.filter(t => t.stage === stage)
                    if (stageTasks.length === 0) return null

                    return (
                      <Select.OptGroup key={stage} label={stageLabels[stage]}>
                        {stageTasks.map((task, idx) => {
                          const checklistId = `checklist-${stage}-${task.id}`
                          return (
                            <Select.Option
                              key={checklistId}
                              value={checklistId}
                              label={`${stageLabels[stage]} - ${task.title || 'Untitled checklist'}`}
                            >
                              {task.title || 'Untitled checklist'}
                            </Select.Option>
                          )
                        })}
                      </Select.OptGroup>
                    )
                  })}
                </Select>
              </div>
            )}

            {/* Dependent dropdown for stage selection */}
            {(milestoneReferenceDateType === 'stage-start-date' || milestoneReferenceDateType === 'stage-end-date') && (
              <div style={{ marginTop: 16 }}>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  Which stage?
                </Text>
                <Select
                  showSearch
                  placeholder="Select stage"
                  value={milestoneReferenceStageKey || undefined}
                  onChange={value => {
                    setMilestoneReferenceStageKey(value as ProjectStage)
                    setNewMilestoneRules(prev => ({ ...prev, linkedStageKeys: value ? [value as ProjectStage] : undefined }))
                  }}
                  style={{ width: '100%' }}
                  optionFilterProp="label"
                >
                  {stageOrder.map(stage => (
                    <Select.Option
                      key={stage}
                      value={stage}
                      label={stageLabels[stage]}
                    >
                      {stageLabels[stage]}
                    </Select.Option>
                  ))}
                </Select>
              </div>
            )}

            {/* Dependent dropdown for milestone selection */}
            {(milestoneReferenceDateType === 'milestone-start-date' || milestoneReferenceDateType === 'milestone-end-date') && (
              <div style={{ marginTop: 16 }}>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  Which milestone?
                </Text>
                <Select
                  showSearch
                  placeholder="Select milestone"
                  value={milestoneReferenceMilestoneId || undefined}
                  onChange={value => {
                    setMilestoneReferenceMilestoneId(value)
                    setNewMilestoneRules(prev => ({ ...prev, linkedMilestoneId: value || undefined }))
                  }}
                  style={{ width: '100%' }}
                  optionFilterProp="label"
                >
                  {(project.milestoneHistory || []).map(milestone => (
                    <Select.Option
                      key={milestone.id}
                      value={milestone.id}
                      label={milestone.name || milestone.condition}
                    >
                      {milestone.name || milestone.condition}
                    </Select.Option>
                  ))}
                </Select>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* End Date Configuration Modal */}
      <Modal
        title="Configure End Date"
        open={isEndDateModalOpen}
        onCancel={() => setIsEndDateModalOpen(false)}
        onOk={() => setIsEndDateModalOpen(false)}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={600}
        destroyOnHidden
      >
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              How should the end date be determined?
            </Text>
            <Radio.Group
              value={milestoneEndDateMode}
              onChange={(e) => {
                const mode = e.target.value as 'duration' | 'date-reference'
                setMilestoneEndDateMode(mode)
                if (mode === 'duration') {
                  if (!milestoneEndRuleDirection) {
                    setMilestoneEndRuleDirection('after')
                    setMilestoneEndRuleDays(150)
                  }
                  setMilestoneEndRuleUnit('days')
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <Radio value="duration" style={{ fontSize: 14 }}>
                Duration from start date
              </Radio>
              <Radio value="date-reference" style={{ fontSize: 14 }}>
                Based on project/checklist/stage date
              </Radio>
            </Radio.Group>
          </div>

          {milestoneEndDateMode === 'duration' && (
            <>
              <div>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  How many?
                </Text>
                <InputNumber
                  min={0}
                  placeholder="Number"
                  value={milestoneEndRuleDays ?? undefined}
                  onChange={(value) => {
                    setMilestoneEndRuleDays(typeof value === 'number' ? value : null)
                    if (typeof value === 'number' && !milestoneEndRuleDirection) {
                      setMilestoneEndRuleDirection('after')
                    }
                  }}
                  style={{ width: '100%', marginBottom: 16 }}
                />
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  Unit
                </Text>
                <Radio.Group
                  value={milestoneEndRuleUnit}
                  onChange={(e) => setMilestoneEndRuleUnit(e.target.value)}
                  style={{ display: 'flex', gap: 16 }}
                >
                  <Radio value="days" style={{ fontSize: 14 }}>
                    Days
                  </Radio>
                  <Radio value="weeks" style={{ fontSize: 14 }}>
                    Weeks
                  </Radio>
                  <Radio value="months" style={{ fontSize: 14 }}>
                    Months
                  </Radio>
                </Radio.Group>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Completion Target Modal */}
      <Modal
        title="Completion Target"
        open={isCompletionTargetModalOpen}
        onCancel={() => setIsCompletionTargetModalOpen(false)}
        onOk={() => setIsCompletionTargetModalOpen(false)}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={500}
        destroyOnHidden
      >
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              What should trigger milestone completion?
            </Text>
            <Radio.Group
              value={completionTargetType}
              onChange={(e) => {
                const type = e.target.value as 'checklist' | 'stage' | 'project'
                setCompletionTargetType(type)
                if (type === 'project') {
                  setMilestoneLinkedStageKeys([])
                  setMilestoneLinkedChecklistIds([])
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <Radio value="project" style={{ fontSize: 14 }}>
                Project completion
              </Radio>
              <Radio value="stage" style={{ fontSize: 14 }}>
                Stage completion
              </Radio>
              <Radio value="checklist" style={{ fontSize: 14 }}>
                Checklist completion
              </Radio>
            </Radio.Group>
          </div>

          {completionTargetType === 'stage' && (
            <div>
              <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                Select stages
              </Text>
              {stageOrder.map(stageKey => (
                <div key={stageKey} style={{ marginBottom: 4 }}>
                  <Checkbox
                    checked={milestoneLinkedStageKeys.includes(stageKey)}
                    onChange={() => {
                      const exists = milestoneLinkedStageKeys.includes(stageKey)
                      if (exists) {
                        setMilestoneLinkedStageKeys(prev => prev.filter(key => key !== stageKey))
                      } else {
                        setMilestoneLinkedStageKeys(prev => [...prev, stageKey])
                      }
                    }}
                    style={{ fontSize: 14 }}
                  >
                    {stageLabels[stageKey]}
                  </Checkbox>
                </div>
              ))}
            </div>
          )}

          {completionTargetType === 'checklist' && (
            <div>
              <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                Select checklists
              </Text>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Checklist selection will be available when project has checklists configured.
              </Text>
            </div>
          )}
        </div>
      </Modal>

      {/* Edit Milestone Modal - Declarative Sentence Style (Matching Add Milestone) */}
      <Modal
        title="Edit Milestone"
        open={isEditMilestoneModalVisible}
        onCancel={() => {
          setIsEditMilestoneModalVisible(false);
          setEditingMilestone(null);
          setMilestoneNameInput('');
          setMilestoneOffsetDirection(null);
          setMilestoneOffsetDays(null);
          setMilestoneReferenceDateType('signature');
          setMilestoneReferenceDateSource(null);
          setMilestoneReferenceChecklistId(null);
          setMilestoneReferenceStageKey(null);
          setMilestoneReferenceMilestoneId(null);
          setMilestoneEndRuleDirection('after');
          setMilestoneEndRuleDays(150);
          setMilestoneEndRuleUnit('days');
          setMilestoneEndDateMode('duration');
          setMilestoneLinkedStageKeys([]);
          setMilestoneLinkedChecklistIds([]);
          setCompletionTargetType('stage');
        }}
        onOk={handleEditMilestoneSave}
        okText="Save"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        width={820}
        centered
        destroyOnHidden
      >
        <div style={{ marginTop: 8 }}>
          <Typography.Paragraph style={{ fontSize: 16, lineHeight: 1.9, marginBottom: 0 }}>
            {/* Milestone name */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsMilestoneNameModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {milestoneNameInput || 'Milestone name'}
            </Button>
            {' milestone starts '}
            {/* Start rule: exactly / before n days / after n days */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsStartRuleModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (!milestoneOffsetDirection || milestoneOffsetDays == null) return 'exactly'
                const days = milestoneOffsetDays
                const directionLabel =
                  milestoneOffsetDirection === 'after' ? 'after' : 'before'
                return `${directionLabel} ${days} day${days === 1 ? '' : 's'}`
              })()}
            </Button>
            {' '}
            {/* Start reference date */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsStartReferenceModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (milestoneReferenceDateType === 'signature') {
                  return 'on project signature date'
                }
                const sourceLabel = milestoneReferenceDateSource === 'planned' ? 'planned' : 'actual'
                if (milestoneReferenceDateType === 'start-date') {
                  return `on project ${sourceLabel} start date`
                }
                if (milestoneReferenceDateType === 'milestone-start-date') {
                  return `on milestone ${sourceLabel} start date`
                }
                if (milestoneReferenceDateType === 'milestone-end-date') {
                  return `on milestone ${sourceLabel} end date`
                }
                if (milestoneReferenceDateType === 'checklist-start-date') {
                  return `on checklist ${sourceLabel} start date`
                }
                if (milestoneReferenceDateType === 'checklist-end-date') {
                  return `on checklist ${sourceLabel} end date`
                }
                if (milestoneReferenceDateType === 'stage-start-date') {
                  return `on stage ${sourceLabel} start date`
                }
                if (milestoneReferenceDateType === 'stage-end-date') {
                  return `on stage ${sourceLabel} end date`
                }
                return 'on project signature date'
              })()}
            </Button>
            {' and ends '}
            {/* End date configuration */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsEndDateModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (milestoneEndDateMode === 'duration') {
                  if (!milestoneEndRuleDirection || milestoneEndRuleDays == null) return 'exactly from start'
                  const value = milestoneEndRuleDays
                  const directionLabel =
                    milestoneEndRuleDirection === 'after' ? 'after' : 'before'
                  const unitLabel = milestoneEndRuleUnit === 'days'
                    ? `day${value === 1 ? '' : 's'}`
                    : milestoneEndRuleUnit === 'weeks'
                      ? `week${value === 1 ? '' : 's'}`
                      : `month${value === 1 ? '' : 's'}`
                  return `${directionLabel} ${value} ${unitLabel} from start`
                }
                return 'exactly from start'
              })()}
            </Button>
            {'.'}
            <div style={{ marginTop: 12 }}>
              {'The milestone is considered to be completed when '}
              <Button
                type="link"
                size="small"
                onClick={() => setIsCompletionTargetModalOpen(true)}
                style={{
                  padding: '0 6px',
                  height: 'auto',
                  fontSize: 16,
                  color: colors.primary.main,
                  fontWeight: 500,
                  backgroundColor: '#f5f5f5',
                  borderRadius: 4
                }}
              >
                {(() => {
                  if (completionTargetType === 'project') {
                    return 'project (project)'
                  }
                  if (milestoneLinkedChecklistIds.length > 0) {
                    return 'checklist (checklist)'
                  }
                  if (milestoneLinkedStageKeys.length > 0) {
                    const stage = stageOrder.find(key => milestoneLinkedStageKeys.includes(key))
                    return `${stage ? stageLabels[stage] : 'stage'} (stage)`
                  }
                  return 'site survey (stage/checklist)'
                })()}
              </Button>
              {' is completed.'}
            </div>
          </Typography.Paragraph>
        </div>
      </Modal>

      {/* Edit Milestone Rules Modal */}
      {editingMilestoneRules && (() => {
        const milestone = milestoneData.find(m => m.id === editingMilestoneRules);
        if (!milestone) return null;

        // Initialize editing state when modal opens
        if (!editingMilestoneRulesState.dateType && milestone.dateType) {
          setEditingMilestoneRulesState({
            dateType: milestone.dateType,
            startDateSource: milestone.startDateSource,
            offsetDirection: milestone.offsetDirection,
            offsetDays: milestone.offsetDays,
            duration: milestone.duration,
            linkedStageKeys: milestone.linkedStageKeys || []
          });
        }

        return (
          <Modal
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FlagFilled style={{ color: '#1890ff' }} />
                <span>Edit Milestone Rules</span>
              </div>
            }
            open={!!editingMilestoneRules}
            onCancel={() => {
              setEditingMilestoneRules(null);
              setEditingMilestoneRulesState({});
            }}
            footer={null}
            width={700}
          >
            <div style={{ padding: '8px' }}>
              <div style={{ marginBottom: '16px' }}>
                <Text strong style={{ fontSize: '12px', color: '#262626', marginBottom: '8px', display: 'block' }}>
                  Milestone: {milestone.condition}
                </Text>
              </div>

              <Divider style={{ margin: '12px 0' }} />

              <div style={{ marginBottom: '16px' }}>
                <Text strong style={{ fontSize: '12px', color: '#262626', marginBottom: '8px', display: 'block' }}>
                  Date Configuration
                </Text>
                <Radio.Group
                  value={editingMilestoneRulesState.dateType ? editingMilestoneRulesState.dateType : 'manual'}
                  onChange={(e) => {
                    if (e.target.value === 'manual') {
                      setEditingMilestoneRulesState(prev => ({ ...prev, dateType: undefined }));
                    } else {
                      setEditingMilestoneRulesState(prev => ({ ...prev, dateType: e.target.value as 'start-date' | 'signature-date' | 'checklist-start-date' }));
                    }
                  }}
                  style={{ marginBottom: '12px' }}
                >
                  <Radio value="manual" style={{ fontSize: '12px' }}>Manual Date</Radio>
                  <Radio value="start-date" style={{ fontSize: '12px' }}>Start Date</Radio>
                  <Radio value="signature-date" style={{ fontSize: '12px' }}>Signature Date</Radio>
                  <Radio value="checklist-start-date" style={{ fontSize: '12px' }}>Checklist Start Date</Radio>
                </Radio.Group>

                {editingMilestoneRulesState.dateType === 'start-date' && (
                  <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#fafafa', borderRadius: '6px' }}>
                    <div style={{ marginBottom: '8px' }}>
                      <Text style={{ fontSize: '11px', display: 'block', marginBottom: '4px' }}>Reference Date</Text>
                      <Select
                        size="small"
                        value={editingMilestoneRulesState.startDateSource || 'planned'}
                        onChange={(value) => setEditingMilestoneRulesState(prev => ({ ...prev, startDateSource: value }))}
                        style={{ width: '100%' }}
                      >
                        <Select.Option value="planned">Planned Start Date</Select.Option>
                        <Select.Option value="actual">Actual Start Date</Select.Option>
                      </Select>
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <Text style={{ fontSize: '11px', display: 'block', marginBottom: '4px' }}>Offset Direction</Text>
                      <Radio.Group
                        size="small"
                        value={editingMilestoneRulesState.offsetDirection || 'after'}
                        onChange={(e) => setEditingMilestoneRulesState(prev => ({ ...prev, offsetDirection: e.target.value }))}
                      >
                        <Radio value="after" style={{ fontSize: '11px' }}>After</Radio>
                        <Radio value="before" style={{ fontSize: '11px' }}>Before</Radio>
                      </Radio.Group>
                    </div>
                    <div>
                      <Text style={{ fontSize: '11px', display: 'block', marginBottom: '4px' }}>Offset Days</Text>
                      <InputNumber
                        size="small"
                        min={0}
                        value={editingMilestoneRulesState.offsetDays}
                        onChange={(value) => setEditingMilestoneRulesState(prev => ({ ...prev, offsetDays: value || 0 }))}
                        style={{ width: '100%' }}
                        placeholder="Number of days"
                      />
                    </div>
                  </div>
                )}
              </div>

              <Divider style={{ margin: '12px 0' }} />

              <div style={{ marginBottom: '16px' }}>
                <Text strong style={{ fontSize: '12px', color: '#262626', marginBottom: '8px', display: 'block' }}>
                  Duration (days)
                </Text>
                <InputNumber
                  value={editingMilestoneRulesState.duration}
                  onChange={(value) => setEditingMilestoneRulesState(prev => ({ ...prev, duration: value || undefined }))}
                  min={0}
                  placeholder="Enter duration in days"
                  style={{ width: '100%' }}
                  size="small"
                />
                {editingMilestoneRulesState.duration && milestone.date && (
                  <Text type="secondary" style={{ fontSize: '11px', marginTop: '4px', display: 'block' }}>
                    End Date: {dayjs(milestone.date).add(editingMilestoneRulesState.duration, 'day').format('D MMM YYYY')}
                  </Text>
                )}
              </div>

              <div style={{
                display: 'flex',
                gap: '8px',
                justifyContent: 'flex-end',
                paddingTop: '8px'
              }}>
                <Button
                  onClick={() => {
                    setEditingMilestoneRules(null);
                    setEditingMilestoneRulesState({});
                  }}
                  style={{
                    backgroundColor: '#f5f5f5',
                    border: '1px solid #f0f0f0',
                    borderRadius: '6px',
                    color: '#666',
                    fontSize: '12px',
                    padding: '4px 12px',
                    height: '28px'
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    handleMilestoneRulesChange(editingMilestoneRules, editingMilestoneRulesState);
                    setEditingMilestoneRulesState({});
                  }}
                  style={{
                    backgroundColor: '#E23151',
                    borderColor: '#E23151',
                    borderRadius: '6px',
                    color: 'white',
                    fontSize: '12px',
                    padding: '4px 12px',
                    height: '28px'
                  }}
                >
                  Save Rules
                </Button>
              </div>
            </div>
          </Modal>
        );
      })()}

      {/* FC Confirmation Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ClockCircleOutlined style={{ color: '#1890ff' }} />
            <span>Update FC</span>
          </div>
        }
        open={isFCConfirmModalVisible}
        onCancel={handleFCConfirmCancel}
        footer={null}
        width={400}
        destroyOnHidden
        style={{ top: 20 }}
        zIndex={10000}
      >
        <div style={{
          maxHeight: '60vh',
          overflowY: 'auto',
          padding: '0 4px'
        }}>
          <div style={{
            textAlign: 'left',
            margin: '8px 0 16px 0'
          }}>
            <div style={{ fontSize: '13px', color: '#262626', marginBottom: '4px', fontWeight: 'bold' }}>
              Are you sure you want to update the FC?
            </div>
            <div style={{ fontSize: '11px', color: '#595959' }}>
              This will change the Forecast date to {selectedFCDate ? dayjs(selectedFCDate).format('D MMM YYYY') : ''}
            </div>
          </div>

          <div style={{
            display: 'flex',
            gap: '8px',
            justifyContent: 'flex-end',
            paddingTop: '8px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button
              onClick={handleFCConfirmCancel}
              style={{
                backgroundColor: '#f5f5f5',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#666',
                fontSize: '12px',
                padding: '4px 12px',
                height: '28px'
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleFCConfirm}
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                borderRadius: '6px',
                color: 'white',
                fontSize: '12px',
                padding: '4px 12px',
                height: '28px'
              }}
            >
              Update FC
            </Button>
          </div>
        </div>
      </Modal>

      {/* Archive / Reactivation Confirmation Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <InboxOutlined style={{ color: '#E23151' }} />
            <span>{isArchivedOnHoldContext ? 'Update Project Status' : 'Archive Project'}</span>
          </div>
        }
        open={isArchiveModalVisible}
        onCancel={handleArchiveCancel}
        footer={null}
        width={400}
        destroyOnHidden
        style={{ top: 20 }}
      >
        <div style={{
          maxHeight: '60vh',
          overflowY: 'auto',
          padding: '0 4px'
        }}>
          <div style={{
            textAlign: 'left',
            margin: '8px 0 16px 0'
          }}>
            <div style={{ fontSize: '13px', color: '#262626', marginBottom: '4px', fontWeight: 'bold' }}>
              {isArchivedOnHoldContext
                ? 'Are you sure you want to update the status of this project?'
                : 'Are you sure you want to archive this project?'}
            </div>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              <Text strong style={{ fontSize: '12px', color: '#262626' }}>
                {isArchivedOnHoldContext ? 'New Status' : 'Status'}
              </Text>
              <span style={{ color: '#ff4d4f', fontSize: '12px' }}>*</span>
            </div>
            <Select
              value={archiveStatus}
              onChange={setArchiveStatus}
              style={{
                width: '100%',
                backgroundColor: 'white',
                borderRadius: '6px',
                border: '1px solid #f0f0f0'
              }}
              placeholder={isArchivedOnHoldContext ? 'Select new status' : 'Select status'}
              bordered={false}
            >
              {isArchivedOnHoldContext ? (
                <>
                  <Select.Option value="reactivate">Re-Activated</Select.Option>
                  <Select.Option value="deactivate">Deactivated</Select.Option>
                </>
              ) : (
                <>
                  <Select.Option value="on-hold">On-hold</Select.Option>
                  <Select.Option value="deactivate">Deactivate</Select.Option>
                </>
              )}
            </Select>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              <Text strong style={{ fontSize: '12px', color: '#262626' }}>
                Reason
              </Text>
              <span style={{ color: '#bfbfbf', fontSize: '10px' }}>(Optional)</span>
            </div>
            <TextArea
              value={archiveReason}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setArchiveReason(e.target.value)}
              placeholder="Enter reason for archiving..."
              rows={2}
              style={{
                resize: 'vertical',
                backgroundColor: 'white',
                borderRadius: '6px',
                border: '1px solid #f0f0f0',
                fontSize: '12px'
              }}
              bordered={false}
            />
          </div>

          <div style={{
            display: 'flex',
            gap: '8px',
            justifyContent: 'flex-end',
            paddingTop: '8px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button
              onClick={handleArchiveCancel}
              style={{
                backgroundColor: '#f5f5f5',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#666',
                fontSize: '12px',
                padding: '4px 12px',
                height: '28px'
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleArchiveConfirm}
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                borderRadius: '6px',
                color: 'white',
                fontSize: '12px',
                padding: '4px 12px',
                height: '28px'
              }}
            >
              Archive Project
            </Button>
          </div>
        </div>
      </Modal>

      {/* Take Live Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PlayCircleOutlined style={{ color: '#E23151' }} />
            <span>Take Station Live</span>
          </div>
        }
        open={isTakeLiveModalVisible}
        onCancel={handleTakeLiveCancel}
        footer={null}
        width={1200}
        destroyOnHidden
        style={{ top: 20 }}
      >
        <div style={{
          maxHeight: '70vh',
          overflowY: 'auto',
          padding: '0'
        }}>
          {/* Instructions */}
          <div style={{
            marginBottom: '16px',
            padding: '0'
          }}>
            <div style={{ fontSize: '13px', color: '#262626', fontWeight: '500', marginBottom: '12px' }}>
              Select the chargers to be take live
            </div>

            {/* Bulk Date Picker - Shows when multiple chargers are selected */}
            {selectedRowKeys && selectedRowKeys.length > 1 && (
              <div style={{
                marginBottom: '12px',
                display: 'flex',
                justifyContent: 'flex-end'
              }}>
                <DatePicker
                  value={bulkTakeLiveDate ? dayjs(bulkTakeLiveDate) : null}
                  onChange={(date, dateString) => setBulkTakeLiveDate(dateString as string)}
                  style={{
                    width: '200px',
                    fontSize: '12px'
                  }}
                  format="YYYY-MM-DD"
                  placeholder="Set date for all selected"
                  size="small"
                />
              </div>
            )}
          </div>

          {/* Charger Details Section */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ padding: '0' }}>
              <ChargerDetailsTable
                data={chargerData}
                onDataChange={setChargerData}
                selectedRowKeys={selectedRowKeys}
                onSelectionChange={setSelectedRowKeys}
                showPreventiveMaintenance={true}
              />
            </div>
          </div>

          <div style={{
            display: 'flex',
            gap: '8px',
            justifyContent: 'flex-end',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button
              onClick={handleTakeLiveCancel}
              style={{
                backgroundColor: '#f5f5f5',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#666',
                fontSize: '12px',
                padding: '4px 12px',
                height: '28px'
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleTakeLiveConfirm}
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                borderRadius: '6px',
                color: 'white',
                fontSize: '12px',
                padding: '4px 12px',
                height: '28px'
              }}
            >
              Take Live
            </Button>
          </div>
        </div>
      </Modal>

      {/* Live Edit Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ArrowUpOutlined style={{ color: '#E23151', transform: 'rotate(45deg)' }} />
            <span>Live Charger Details</span>
          </div>
        }
        open={isLiveEditModalVisible}
        onCancel={() => setIsLiveEditModalVisible(false)}
        footer={null}
        width={1200}
        destroyOnHidden
        style={{ top: 20 }}
      >
        <div style={{
          maxHeight: '70vh',
          overflowY: 'auto',
          padding: '0'
        }}>
          {/* Instructions */}
          <div style={{
            marginBottom: '16px',
            padding: '0'
          }}>
          </div>

          {/* Charger Details Section */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ padding: '0' }}>
              <ChargerDetailsTable
                data={chargerData}
                onDataChange={setChargerData}
                selectedRowKeys={selectedRowKeys}
                onSelectionChange={setSelectedRowKeys}
                isLiveMode={true}
                liveDate={project.liveFromDate}
              />
            </div>
          </div>

          <div style={{
            display: 'flex',
            gap: '8px',
            justifyContent: 'flex-end',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button
              onClick={() => setIsLiveEditModalVisible(false)}
              style={{
                backgroundColor: '#f5f5f5',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#666',
                fontSize: '12px',
                padding: '4px 12px',
                height: '28px'
              }}
            >
              Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* Attachment Modal */}
      <AttachmentModal
        visible={isAttachmentModalVisible}
        onClose={() => setIsAttachmentModalVisible(false)}
        attachments={projectAttachments}
        taskName={project.name}
        onDelete={handleProjectAttachmentDelete}
      />

      {/* Enhanced Activity Modal */}
      <ActivityModal
        visible={isActivityModalVisible}
        onClose={() => setIsActivityModalVisible(false)}
        notificationCount={3}
        tasks={tasks}
        onTaskUpdate={handleTaskUpdate}
        project={project}
        onProjectUpdate={(updates) => setProject(prev => ({ ...prev, ...updates }))}
        openFCModalForMilestone={openFCModalForMilestone}
      />

      {/* Map Modal with Google Street View */}
      <Modal
        title={null}
        open={isMapModalVisible}
        onCancel={() => setIsMapModalVisible(false)}
        footer={null}
        width={1000}
        centered={true}
        destroyOnHidden={true}
        styles={{ body: { padding: 0 } }}
      >
        {(() => {
          // Mock data matching the Charging Station Detail UI
          const stationDetailsData = {
            contactPerson: 'John Smith',
            phone: '+1 (555) 123-4567',
            email: 'john.smith@company.com',
            totalChargers: 9,
            siteCapacity: '12',
            operationalSince: '2024-01-01',
            createdOn: '2023-12-15',
            businessUnit: 'North America Operations',
            codiceOperation: 'OP-12345',
            landlordType: 'Company',
            pnrr: 'PNRR-2024-001',
            landlord: 'ABC Properties Ltd',
            contattoLandlord: '+1 (555) 987-6543',
            mailLandlord: 'contact@abcproperties.com',
            address: '123 Main Street, Downtown Area, City, State 12345',
            landmark: 'Near Central Park',
            hierarchyLevel: 'India > South > Tamil Nadu > Coimbatore'
          };

          return (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {/* Modal header styling to match requested UI look */}
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #f0f0f0' }}>
                <Space size={8} align="center">
                  <FontAwesomeIcon icon={faChargingStation} style={{ fontSize: '18px', color: '#666' }} />
                  <Text strong style={{ fontSize: '18px' }}>Station Details</Text>
                </Space>
              </div>

              <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'stretch' }}>
                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
                  {/* Contact Information Section */}
                  <div style={{ paddingTop: '0px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#8c8c8c', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Contact Information
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px 12px', fontSize: '12px' }}>
                      <div>
                        <span style={{ color: '#8c8c8c' }}>Contact Person:</span>
                        <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetailsData.contactPerson}</span>
                      </div>
                      <div style={{ color: '#262626' }}>
                        <Space size={4}>
                          <FontAwesomeIcon icon={faPhone} style={{ fontSize: '11px', color: '#666' }} />
                          <span>{stationDetailsData.phone}</span>
                        </Space>
                      </div>
                      <div style={{ color: '#262626' }}>
                        <Space size={4}>
                          <FontAwesomeIcon icon={faEnvelope} style={{ fontSize: '11px', color: '#666' }} />
                          <span>{stationDetailsData.email}</span>
                        </Space>
                      </div>
                    </div>
                  </div>

                  {/* Station Information Section */}
                  <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '10px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#8c8c8c', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Station Information
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px 12px', fontSize: '12px' }}>
                      <div>
                        <span style={{ color: '#8c8c8c' }}>Total Chargers:</span>
                        <span style={{ marginLeft: '4px', fontWeight: 500, color: '#262626' }}>{stationDetailsData.totalChargers}</span>
                      </div>
                      <div>
                        <span style={{ color: '#8c8c8c' }}>Site Capacity:</span>
                        <span style={{ marginLeft: '4px', fontWeight: 500, color: '#262626' }}>{stationDetailsData.siteCapacity}</span>
                      </div>
                      <div>
                        <span style={{ color: '#8c8c8c' }}>Operational Since:</span>
                        <span style={{ marginLeft: '4px', color: '#262626' }}>{dayjs(stationDetailsData.operationalSince).format('D MMM YYYY')}</span>
                      </div>
                      <div>
                        <span style={{ color: '#8c8c8c' }}>Created On:</span>
                        <span style={{ marginLeft: '4px', color: '#262626' }}>{dayjs(stationDetailsData.createdOn).format('D MMM YYYY')}</span>
                      </div>
                      <div>
                        <span style={{ color: '#8c8c8c' }}>Business Unit:</span>
                        <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetailsData.businessUnit}</span>
                      </div>
                    </div>
                  </div>

                  {/* Other Details Section */}
                  <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '10px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#8c8c8c', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Other Details
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px 12px', fontSize: '12px' }}>
                      <div>
                        <span style={{ color: '#8c8c8c' }}>Codice Operation:</span>
                        <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetailsData.codiceOperation}</span>
                      </div>
                      <div>
                        <span style={{ color: '#8c8c8c' }}>Landlord Type:</span>
                        <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetailsData.landlordType}</span>
                      </div>
                      <div>
                        <span style={{ color: '#8c8c8c' }}>PNRR:</span>
                        <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetailsData.pnrr}</span>
                      </div>
                      <div>
                        <span style={{ color: '#8c8c8c' }}>Landlord:</span>
                        <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetailsData.landlord}</span>
                      </div>
                      <div>
                        <span style={{ color: '#8c8c8c' }}>Contatto Landlord:</span>
                        <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetailsData.contattoLandlord}</span>
                      </div>
                      <div>
                        <span style={{ color: '#8c8c8c' }}>Mail Landlord:</span>
                        <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetailsData.mailLandlord}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right side Map */}
                <div style={{ width: '380px', backgroundColor: '#f5f5f5', borderLeft: '1px solid #f0f0f0', display: 'flex', flexDirection: 'column' }}>
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2659.1234567890123!2d16.3738!3d48.2082!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x476d079e5136ca9f%3A0xfdc2e58a51a25b46!2sVienna%2C%20Austria!5e0!3m2!1sen%2sus!4v1234567890123"
                    width="100%"
                    height="250px"
                    style={{ border: 0 }}
                    title="Project Location Map"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                  <div style={{ padding: '12px 20px', flex: 1, borderTop: '1px solid #e8e8e8' }}>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#8c8c8c', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Location Details
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
                      <div style={{ color: '#262626' }}>
                        <Space size={4} align="center">
                          <FontAwesomeIcon icon={faMapMarkerAlt} style={{ fontSize: '11px', color: '#666' }} />
                          <span>{stationDetailsData.address}</span>
                        </Space>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', fontSize: '12px', marginTop: '4px' }}>
                        <div style={{ color: '#262626', display: 'flex', alignItems: 'center' }}>
                          <span style={{ color: '#8c8c8c' }}>Landmark:</span>
                          <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetailsData.landmark}</span>
                        </div>
                        <div style={{ color: '#262626', display: 'flex', alignItems: 'center' }}>
                          <span style={{ color: '#8c8c8c' }}>Hierarchy Level:</span>
                          <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetailsData.hierarchyLevel}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Rebaseline Modal with List View */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ReloadOutlined style={{ color: '#E23151' }} />
              <span>Rebaseline Project - {project.name}</span>
            </div>
            <Button
              type="text"
              icon={<PlusOutlined />}
              onClick={() => setIsAddChecklistModalVisible(true)}
              style={{
                color: '#E23151',
                fontSize: '12px',
                height: 'auto',
                padding: '4px 8px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                marginRight: '20px'
              }}
            >
              Add Checklist
            </Button>
          </div>
        }
        open={isRebaselineModalVisible}
        onCancel={() => setIsRebaselineModalVisible(false)}
        footer={null}
        width={1200}
        centered={true}
        destroyOnHidden={true}
        style={{ top: 20 }}
        styles={{ body: {
          maxHeight: '70vh',
          overflowY: 'auto',
          padding: '16px 24px'
        } }}
      >

        {/* Stages Accordion */}
        <Collapse
          defaultActiveKey={Object.keys(tasksByStage)}
          ghost
          expandIcon={({ isActive }) => (
            <FontAwesomeIcon icon={faCaretDown} style={{ transform: isActive ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
          )}
        >
          {Object.entries(tasksByStage).map(([stage, stageTasks]) => {
            const completedTasks = stageTasks.filter(task => task.completed).length;
            const totalTasks = stageTasks.length;
            const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
            const [startDate, endDate] = getStageDateRange(stage as ProjectStage);

            return (
              <Panel
                key={stage}
                header={
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    <Space>
                      <Title level={5} style={{ margin: 0, color: '#000000' }}>
                        {stageLabels[stage as ProjectStage]}
                      </Title>
                    </Space>
                    <Space>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Text type="secondary" style={{ fontSize: '11px' }}>Date Range:</Text>
                        <Text style={{ fontSize: '11px' }}>
                          {startDate.format('D MMM YYYY')} - {endDate.format('D MMM YYYY')}
                        </Text>
                        <Button
                          type="text"
                          size="small"
                          icon={<PlusOutlined />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddNewChecklistItem();
                          }}
                          style={{
                            color: '#E23151',
                            fontSize: '11px',
                            height: '24px',
                            padding: '0 8px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            border: 'none',
                            boxShadow: 'none'
                          }}
                        >
                          Add Checklist
                        </Button>
                        <Button
                          type="text"
                          size="small"
                          icon={<FontAwesomeIcon icon={faTrash} />}
                          onClick={(e) => {
                            e.stopPropagation();
                            message.info('Delete checklist functionality would be implemented here');
                          }}
                          style={{
                            color: '#E23151',
                            fontSize: '11px',
                            height: '24px',
                            padding: '0 4px',
                            display: 'flex',
                            alignItems: 'center',
                            border: 'none',
                            boxShadow: 'none'
                          }}
                        />
                      </div>
                    </Space>
                  </div>
                }
              >
                {/* Stage Content Card */}
                <Card
                  style={{
                    borderRadius: '6px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                    marginTop: '2px'
                  }}
                  styles={{ body: { padding: '12px' } }}
                >
                  {/* Stage Header */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px',
                    paddingBottom: '6px',
                    borderBottom: '1px solid #f0f0f0'
                  }}>
                    <Title level={5} style={{ margin: 0, color: '#000000', fontSize: '14px' }}>Project Charter Development</Title>

                    <Space size="large">
                      <Select
                        mode="multiple"
                        placeholder="Select assignees"
                        size="small"
                        style={{ width: '180px', fontSize: '12px' }}
                        tagRender={(props) => {
                          const { label } = props;
                          return (
                            <span style={{
                              display: 'inline',
                              marginRight: '6px',
                              color: '#262626',
                              fontSize: '10px'
                            }}>
                              {label}
                            </span>
                          );
                        }}
                        options={[
                          { label: 'Sarah Johnson', value: 'Sarah Johnson' },
                          { label: 'Mike Chen', value: 'Mike Chen' },
                          { label: 'Alex Rodriguez', value: 'Alex Rodriguez' },
                          { label: 'Emily Davis', value: 'Emily Davis' },
                          { label: 'David Kim', value: 'David Kim' },
                          { label: 'Contractor Team A', value: 'Contractor Team A' },
                          { label: 'Contractor Team B', value: 'Contractor Team B' },
                          { label: 'Project Manager', value: 'Project Manager' },
                          { label: 'Site Engineer', value: 'Site Engineer' },
                          { label: 'Quality Inspector', value: 'Quality Inspector' }
                        ]}
                      />

                      <DatePicker.RangePicker
                        value={[startDate, endDate]}
                        size="small"
                        style={{ width: '220px', fontSize: '12px' }}
                        suffixIcon={<FontAwesomeIcon icon={faCalendar} />}
                      />

                      <Button
                        type="text"
                        size="small"
                        onClick={() => handleAddTask(stage as ProjectStage)}
                        style={{
                          color: '#E23151',
                          border: 'none',
                          boxShadow: 'none',
                          fontSize: '11px',
                          height: '24px',
                          padding: '0 8px'
                        }}
                      >
                        + Add Checklist item
                      </Button>

                      <Button
                        type="text"
                        icon={<FontAwesomeIcon icon={faTrash} />}
                        style={{
                          color: '#E23151',
                          border: 'none',
                          boxShadow: 'none'
                        }}
                      />
                    </Space>
                  </div>

                  {/* Add Task Form */}
                  {showAddTaskForm[stage as ProjectStage] && (
                    <div style={{
                      padding: '12px',
                      backgroundColor: '#fafafa',
                      border: '1px dashed #d9d9d9',
                      borderRadius: '4px',
                      marginBottom: '12px'
                    }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                          <Text strong style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Task Title *</Text>
                          <Input
                            placeholder="Enter task title"
                            value={newTask.title}
                            onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                            size="small"
                          />
                        </div>

                        <div style={{ flex: 1, minWidth: '150px' }}>
                          <Text strong style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Assignee</Text>
                          <Input
                            placeholder="Enter assignee"
                            value={newTask.assignee}
                            onChange={(e) => setNewTask(prev => ({ ...prev, assignee: e.target.value }))}
                            size="small"
                          />
                        </div>

                        <div style={{ flex: 1, minWidth: '120px' }}>
                          <Text strong style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Data Type</Text>
                          <Select
                            value={newTask.dataType}
                            onChange={(value) => setNewTask(prev => ({ ...prev, dataType: value }))}
                            size="small"
                            style={{ width: '100%' }}
                          >
                            <Option value="string">Text</Option>
                            <Option value="number">Number</Option>
                            <Option value="textarea">Long Text</Option>
                            <Option value="date">Date</Option>
                            <Option value="select">Dropdown</Option>
                            <Option value="image">Image</Option>
                            <Option value="video">Video</Option>
                            <Option value="document">Document</Option>
                          </Select>
                        </div>

                        <div style={{ flex: 2, minWidth: '200px' }}>
                          <Text strong style={{ display: 'block', marginBottom: '4px', fontSize: '12px' }}>Description</Text>
                          <Input
                            placeholder="Enter task description"
                            value={newTask.description}
                            onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                            size="small"
                          />
                        </div>

                        <div style={{ display: 'flex', gap: '8px' }}>
                          <Button
                            type="primary"
                            size="small"
                            onClick={() => handleSaveNewTask(stage as ProjectStage)}
                            style={{ color: 'white' }}
                          >
                            Save
                          </Button>
                          <Button
                            size="small"
                            onClick={() => handleCancelAddTask(stage as ProjectStage)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Checklist Items */}
                  <div style={{ marginTop: '8px' }}>
                    {stageTasks.map(renderChecklistItem)}
                  </div>

                </Card>
              </Panel>
            );
          })}
        </Collapse>

        <div style={{
          display: 'flex',
          gap: '8px',
          justifyContent: 'flex-end',
          paddingTop: '16px',
          borderTop: '1px solid #f0f0f0',
          marginTop: '16px'
        }}>
          <Button
            onClick={() => setIsRebaselineModalVisible(false)}
            style={{
              backgroundColor: '#f5f5f5',
              border: '1px solid #f0f0f0',
              borderRadius: '6px',
              color: '#666',
              fontSize: '12px',
              padding: '4px 12px',
              height: '32px'
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              message.success('Project rebaselined successfully!');
              setIsRebaselineModalVisible(false);
            }}
            style={{
              backgroundColor: '#E23151',
              borderColor: '#E23151',
              borderRadius: '6px',
              color: 'white',
              fontSize: '12px',
              padding: '4px 12px',
              height: '32px'
            }}
          >
            Apply Rebaseline
          </Button>
        </div>
      </Modal>

      {/* Add Checklist Modal */}
      <Modal
        title="Create New Checklist"
        open={isAddChecklistModalVisible}
        onCancel={() => setIsAddChecklistModalVisible(false)}
        footer={null}
        width={400}
        centered={true}
        destroyOnHidden={true}
      >
        <div style={{ padding: '20px 0' }}>
          <div style={{ marginBottom: '20px' }}>
            <Text strong style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>
              Checklist Name
            </Text>
            <Input
              placeholder="Enter the title"
              style={{
                fontSize: '14px',
                borderRadius: '4px',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        </div>

        <div style={{
          display: 'flex',
          gap: '8px',
          justifyContent: 'flex-end',
          paddingTop: '16px',
          borderTop: '1px solid #f0f0f0',
          marginTop: '16px'
        }}>
          <Button
            onClick={() => setIsAddChecklistModalVisible(false)}
            style={{
              backgroundColor: '#f5f5f5',
              border: '1px solid #f0f0f0',
              borderRadius: '6px',
              color: '#666',
              fontSize: '12px',
              padding: '4px 12px',
              height: '32px'
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              message.success('Checklist created successfully!');
              setIsAddChecklistModalVisible(false);
            }}
            style={{
              backgroundColor: '#E23151',
              borderColor: '#E23151',
              borderRadius: '6px',
              color: 'white',
              fontSize: '12px',
              padding: '4px 12px',
              height: '32px'
            }}
          >
            Create
          </Button>
        </div>
      </Modal>

      {/* Complete Project Modal */}
      <CompleteProjectModal
        visible={isCompleteProjectModalVisible}
        onClose={() => setIsCompleteProjectModalVisible(false)}
        onComplete={handleProjectComplete}
        projectName={project.name}
        chargerData={chargerData}
        projectPartners={projectPartnersForCompletion}
        defaultLiveFromDate={project.liveFromDate}
      />
    </div>
  );
};

export default ProjectDetail; 
