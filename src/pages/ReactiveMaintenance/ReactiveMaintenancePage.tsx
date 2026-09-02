import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

interface WorkTask {
  id: string;
  title: string;
  description?: string;
  stage: string;
  assignee?: string;
  [key: string]: any;
}
import {
  Breadcrumb,
  Button,
  Space,
  Tag,
  Input,
  Select,
  DatePicker,
  Radio,
  Upload,
  Row,
  Col,
  Modal,
  Form,
  message,
  Tooltip,
  Dropdown,
  Progress,
  Table,
  Typography,
  Card,
  Steps,
  Avatar,
  Drawer,
  Switch,
  Badge,
  Menu,
  Tree,
  Empty,
  Slider
} from 'antd';
import { colors } from '../../styles/theme';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperclip, faHome, faPlus, faEye, faTrash, faEllipsisVertical, faInfoCircle, faSearch, faDownload, faAnglesUp, faAngleUp, faEquals, faAngleDown, faAnglesDown, faRightLeft, faGripVertical, faClone } from '@fortawesome/free-solid-svg-icons';
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
import IssueWorkModal from '../../components/IssueWorkModal';
import PriorityDisplay from '../../components/PriorityDisplay';
import WorkDetailsModal from '../../components/WorkDetailsModal/WorkDetailsModal';
import ExportWorkReportModal from '../../components/ExportWorkReportModal';
import {
  MockTemplate,
  WORK_MOCK_TEMPLATES,
  DEFAULT_WORK_TEMPLATE,
  getTemplateTasks
} from '../../data/mockTemplateData';
import { getDataTypeOptions, CHOICE_DATA_TYPES, MULTI_INPUT_DATA_TYPES, usesTaskOptions, maxMultiInputSlots, showsPerSlotRemarks, isMediaAttachmentType, isMediaUploadRestricted, MEDIA_SLOT_LIMIT_INFO } from '../../utils/checklistDataTypes';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import dayjs from 'dayjs';
import './ReactiveMaintenancePage.css';
import '../../components/IssueWorkModal/IssueWorkModal.css';
import '../TemplateBuilder/TemplateBuilderPage.css';

const { Option } = Select;

// Reactive Maintenance Interfaces
export type WorkStage = 'unassigned' | 'assigned' | 'accepted' | 'working' | 'in-review' | 'completed';

export interface ServiceWork {
  key: string;
  id: string;
  workId: string;
  title: string;
  description: string;
  template: string;
  stage: WorkStage;
  state: string;
  lead: string;
  priority: 'low' | 'medium' | 'high' | 'urgent' | 'lowest';
  status: 'not-started' | 'in-progress' | 'completed' | 'delayed';
  owner: string;
  members: string[];
  scheduledDate: string;
  createdDate: string;
  location: string;
  progress: number;
  estimatedHours: number;
  actualHours: number;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  assignee?: string;
  createdBy: string;
  assignedBy: string;
  dueDate?: string;
  dependencies?: string[];
  tags?: string[];
  attachments?: any[];
  activities?: any[];
  charger?: string;
  typePower?: string;
  approvers?: string[];
  scheduledStartDeviation?: string | number;
  workAge?: string | number;
  assignedWorkAge?: string | number;
  acceptedWorkAge?: string | number;
  workingWorkAge?: string | number;
  underReviewApprover1WorkAge?: string | number;
  underReviewApprover2WorkAge?: string | number;
  completedOn?: string;
}

interface ScheduledPmWork {
  id: string;
  serialNumber: string;
  workTitle: string;
  stationName: string;
  location: string;
  cpId?: string;
  priority: number;
  maintenanceDue: string;
  assignee: string;
  charger: string;
  status: 'UnAssigned' | 'Assigned' | 'In Progress' | 'Completed' | 'Overdue';
  workScope?: 'Station' | 'Asset';
}

const scheduledPmWorksData: ScheduledPmWork[] = [
  {
    id: 'PM-1000',
    serialNumber: 'TWBCE-HU1-4622-131',
    workTitle: 'Monthly PM for EV Infra',
    stationName: 'Pune Central Station',
    location: 'Shivajinagar',
    cpId: 'CPID-KN-01',
    priority: 1,
    maintenanceDue: dayjs().add(3, 'day').format('YYYY-MM-DD'),
    assignee: 'Tim',
    charger: 'ABB Terra 54',
    status: 'Assigned',
    workScope: 'Station'
  },
  {
    id: 'PM-1001',
    serialNumber: 'SN-CP001-A',
    workTitle: 'Monthly PM for EV Charger',
    stationName: 'Shell Recharge',
    location: 'Downtown Charging Hub',
    cpId: 'CP001',
    priority: 2,
    maintenanceDue: dayjs().add(7, 'day').format('YYYY-MM-DD'),
    assignee: 'John Smith',
    charger: 'ABB Terra 54',
    status: 'UnAssigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-1002',
    serialNumber: '-',
    workTitle: 'Half yearly PM for HT Yard',
    stationName: 'Tesco Extra',
    location: 'Mall Area',
    priority: 3,
    maintenanceDue: dayjs().add(20, 'day').format('YYYY-MM-DD'),
    assignee: 'Mike Wilson',
    charger: '-',
    status: 'UnAssigned',
    workScope: 'Station'
  },
  {
    id: 'PM-1003',
    serialNumber: 'SN-CP001-A',
    workTitle: 'DC Fast Charger Filter Replacement',
    stationName: 'Shell Recharge',
    location: 'Downtown Charging Hub',
    cpId: 'CP001',
    priority: 2,
    maintenanceDue: dayjs().add(45, 'day').format('YYYY-MM-DD'),
    assignee: 'Sarah Johnson',
    charger: 'ABB Terra 54',
    status: 'Assigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-1003b',
    serialNumber: 'SN-CP002-A',
    workTitle: 'CCS2 Connector Cable Inspection',
    stationName: 'Shell Recharge',
    location: 'Downtown Charging Hub',
    cpId: 'CP002',
    priority: 4,
    maintenanceDue: dayjs().add(18, 'day').format('YYYY-MM-DD'),
    assignee: 'Mike Wilson',
    charger: 'Delta UFC 150',
    status: 'UnAssigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-ST-1001',
    serialNumber: '-',
    workTitle: 'Station Electrical Panel Inspection',
    stationName: 'Shell Recharge',
    location: 'Downtown Charging Hub',
    priority: 2,
    maintenanceDue: dayjs().add(14, 'day').format('YYYY-MM-DD'),
    assignee: 'John Smith',
    charger: '-',
    status: 'UnAssigned',
    workScope: 'Station'
  },
  {
    id: 'PM-1004',
    serialNumber: 'SN-CP003-B',
    workTitle: 'RFID Reader Firmware Update',
    stationName: 'Tesco Extra',
    location: 'Mall Area',
    cpId: 'CP003',
    priority: 3,
    maintenanceDue: dayjs().add(11, 'day').format('YYYY-MM-DD'),
    assignee: 'Lisa Brown',
    charger: 'Exicom Harmony',
    status: 'UnAssigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-ST-1002',
    serialNumber: '-',
    workTitle: 'Station Grounding Inspection',
    stationName: 'Tesco Extra',
    location: 'Mall Area',
    priority: 3,
    maintenanceDue: dayjs().add(55, 'day').format('YYYY-MM-DD'),
    assignee: 'Mike Wilson',
    charger: '-',
    status: 'UnAssigned',
    workScope: 'Station'
  },
  {
    id: 'PM-1005',
    serialNumber: 'SN-CP004-C',
    workTitle: 'Power Module Calibration',
    stationName: 'Heathrow T5',
    location: 'Airport Parking',
    cpId: 'CP004',
    priority: 2,
    maintenanceDue: dayjs().add(36, 'day').format('YYYY-MM-DD'),
    assignee: 'David Foster',
    charger: 'Tritium RTM75',
    status: 'Assigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-ST-1003',
    serialNumber: '-',
    workTitle: 'Site Civil & Canopy Inspection',
    stationName: 'Heathrow T5',
    location: 'Airport Parking',
    priority: 2,
    maintenanceDue: dayjs().add(28, 'day').format('YYYY-MM-DD'),
    assignee: 'Lisa Brown',
    charger: '-',
    status: 'UnAssigned',
    workScope: 'Station'
  },
  {
    id: 'PM-1006',
    serialNumber: 'SN-CP005-D',
    workTitle: 'Cooling System Maintenance',
    stationName: 'Moto Services',
    location: 'Highway Plaza',
    cpId: 'CP005',
    priority: 3,
    maintenanceDue: dayjs().add(26, 'day').format('YYYY-MM-DD'),
    assignee: 'Emma Green',
    charger: 'Tesla Supercharger V3',
    status: 'UnAssigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-1007',
    serialNumber: 'SN-CP002-A',
    workTitle: 'Grid Connection Stability Check',
    stationName: 'Shell Recharge',
    location: 'Downtown Charging Hub',
    cpId: 'CP002',
    priority: 1,
    maintenanceDue: dayjs().add(74, 'day').format('YYYY-MM-DD'),
    assignee: 'Carol Evans',
    charger: 'Delta UFC 150',
    status: 'Assigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-1008',
    serialNumber: 'SN-CP006-E',
    workTitle: 'AC Charger Contactor Replacement',
    stationName: 'Westfield',
    location: 'Shopping Center',
    cpId: 'CP006',
    priority: 3,
    maintenanceDue: dayjs().add(21, 'day').format('YYYY-MM-DD'),
    assignee: 'Alice Cooper',
    charger: 'ABB Terra 54',
    status: 'UnAssigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-ST-1004',
    serialNumber: '-',
    workTitle: 'Station Lighting & CCTV Check',
    stationName: 'Westfield',
    location: 'Shopping Center',
    priority: 3,
    maintenanceDue: dayjs().add(16, 'day').format('YYYY-MM-DD'),
    assignee: 'Emma Green',
    charger: '-',
    status: 'UnAssigned',
    workScope: 'Station'
  }
];

const serviceWorksData: ServiceWork[] = [
  {
    key: '0',
    id: '0',
    workId: 'SW000',
    title: 'Monthly PM for EV Infra',
    description: 'Monthly PM for EV Infra — visual checks with Yes/No radios and conditional remarks.',
    template: 'Monthly PM for EV Infra',
    stage: 'assigned',
    priority: 'high',
    status: 'in-progress',
    owner: 'Tim',
    members: ['Tim', 'Laura'],
    scheduledDate: dayjs().add(3, 'day').format('YYYY-MM-DD'),
    createdDate: dayjs().format('YYYY-MM-DD'),
    location: 'Pune Central Station - Shivajinagar',
    progress: 0,
    estimatedHours: 6,
    actualHours: 0,
    completed: false,
    createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    state: 'Maharashtra',
    lead: 'John Smith',
    createdBy: 'Admin User',
    assignedBy: 'Andrea Meuschke',
    assignee: 'Tim',
    dueDate: dayjs().add(3, 'day').format('YYYY-MM-DD'),
    charger: 'Kempower Satellite',
    typePower: 'AC | 22kW',
    workAge: '18d',
    assignedWorkAge: '17d',
    acceptedWorkAge: '14d',
    workingWorkAge: '13d',
    underReviewApprover1WorkAge: '12d',
    underReviewApprover2WorkAge: '11d'
  },
  {
    key: '1',
    id: '1',
    workId: 'SW001',
    title: 'Monthly PM for EV Charger',
    description: 'Monthly PM for EV Charger — visual checks, remarks, and progressive media uploads.',
    template: 'Monthly PM for EV Charger',
    stage: 'assigned',
    priority: 'medium',
    status: 'in-progress',
    owner: 'John Smith',
    members: ['John Smith', 'Sarah Johnson'],
    scheduledDate: dayjs().add(7, 'day').format('YYYY-MM-DD'),
    createdDate: dayjs().format('YYYY-MM-DD'),
    location: 'Shell Recharge - Downtown',
    progress: 0,
    estimatedHours: 4,
    actualHours: 0,
    completed: false,
    createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    state: 'Maharashtra',
    lead: 'John Smith',
    createdBy: 'Admin User',
    assignedBy: 'Manager Craig',
    assignee: 'John Smith',
    dueDate: dayjs().add(7, 'day').format('YYYY-MM-DD'),
    charger: 'Kempower Satellite',
    typePower: 'DC | 150kW',
    workAge: '9d',
    assignedWorkAge: '7d',
    acceptedWorkAge: '6d',
    workingWorkAge: '4d',
    underReviewApprover1WorkAge: '3d',
    underReviewApprover2WorkAge: '2d'
  },
  {
    key: '2',
    id: '2',
    workId: 'SW002',
    title: 'Half yearly PM for HT Yard',
    description: 'Half yearly PM for HT Yard — visual checks, remarks, and evidence uploads.',
    template: 'Half yearly PM for HT Yard',
    stage: 'assigned',
    priority: 'high',
    status: 'in-progress',
    owner: 'Mike Wilson',
    members: ['Mike Wilson', 'Emily Davis'],
    scheduledDate: dayjs().add(20, 'day').format('YYYY-MM-DD'),
    createdDate: dayjs().format('YYYY-MM-DD'),
    location: 'Tesco Extra - Mall Area',
    progress: 0,
    estimatedHours: 6,
    actualHours: 0,
    completed: false,
    createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    state: 'Karnataka',
    lead: 'Sarah Johnson',
    createdBy: 'System',
    assignedBy: 'Marcus Hale',
    assignee: 'Mike Wilson',
    dueDate: dayjs().add(20, 'day').format('YYYY-MM-DD'),
    charger: 'Tritium RTM75',
    typePower: 'DC | 200kW',
    workAge: '29d',
    assignedWorkAge: '25d',
    acceptedWorkAge: '22d',
    workingWorkAge: '20d',
    underReviewApprover1WorkAge: '19d',
    underReviewApprover2WorkAge: '18d'
  },
  {
    key: '3',
    id: '3',
    workId: 'SW003',
    title: 'Charger OS Software Update - Heathrow T5',
    description: 'Update charging station software to latest version',
    template: 'Software Update Template',
    stage: 'unassigned',
    priority: 'low',
    status: 'not-started',
    owner: '',
    members: [],
    scheduledDate: '2024-01-25',
    createdDate: '2024-01-17',
    location: 'Heathrow T5 - Airport',
    progress: 0,
    estimatedHours: 1,
    actualHours: 0,
    completed: false,
    createdAt: '2024-01-17 14:15:00',
    updatedAt: '2024-01-17 14:15:00',
    state: 'Tamil Nadu',
    lead: 'Mike Wilson',
    createdBy: 'James Carter',
    assignedBy: 'Daniel Brooks',
    dueDate: '2024-01-25',
    charger: 'ABB Terra 54',
    typePower: 'DC | 200kW',
    workAge: '13d',
    assignedWorkAge: '10d',
    acceptedWorkAge: '9d',
    workingWorkAge: '8d',
    underReviewApprover1WorkAge: '7d',
    underReviewApprover2WorkAge: '6d'
  },
  {
    key: '4',
    id: '4',
    workId: 'SW004',
    title: 'DC Fast Charger Emergency Repair - Moto Services',
    description: 'Emergency repair for power supply issue',
    template: 'Emergency Service Template',
    stage: 'completed',
    priority: 'urgent',
    status: 'completed',
    owner: 'David Brown',
    members: ['David Brown', 'Lisa Anderson'],
    scheduledDate: '2024-01-17',
    createdDate: '2024-01-17',
    location: 'Moto Services - Highway',
    progress: 100,
    estimatedHours: 6,
    actualHours: 5.5,
    completed: true,
    createdAt: '2024-01-17 08:00:00',
    updatedAt: '2024-01-17 16:30:00',
    state: 'Delhi',
    lead: 'Lisa Brown',
    createdBy: 'Marcus Hale',
    assignedBy: 'Admin User',
    assignee: 'David Brown',
    completedOn: dayjs().subtract(7, 'day').format('YYYY-MM-DD'),
    dueDate: '2024-01-17',
    charger: 'ChargePoint Express',
    typePower: 'DC | 75kW',
    workAge: '6d',
    assignedWorkAge: '2d',
    acceptedWorkAge: '1d',
    workingWorkAge: '0d',
    underReviewApprover1WorkAge: '0d',
    underReviewApprover2WorkAge: '0d'
  },
  // Additional Unassigned Work Items
  {
    key: '5',
    id: '5',
    workId: 'SW005',
    title: 'Liquid Cooled Cable Inspection - Westfield',
    description: 'Inspect and test charging cables for wear and tear',
    template: 'Inspection Template',
    stage: 'unassigned',
    priority: 'medium',
    status: 'not-started',
    owner: '',
    members: [],
    scheduledDate: '2024-01-22',
    createdDate: '2024-01-18',
    location: 'Westfield - Shopping Center',
    progress: 0,
    estimatedHours: 3,
    actualHours: 0,
    completed: false,
    createdAt: '2024-01-18 11:00:00',
    updatedAt: '2024-01-18 11:00:00',
    state: 'Gujarat',
    lead: 'David Chen',
    createdBy: 'Daniel Brooks',
    assignedBy: 'James Carter',
    dueDate: '2024-01-22',
    charger: 'ABB Terra 54',
    typePower: 'DC | 50kW',
    workAge: '9d',
    assignedWorkAge: '5d',
    acceptedWorkAge: '2d',
    workingWorkAge: '0d',
    underReviewApprover1WorkAge: '0d',
    underReviewApprover2WorkAge: '0d'
  },
  {
    key: '6',
    id: '6',
    workId: 'SW006',
    title: 'HMI Touch Screen Calibration',
    description: 'Calibrate touch screen display for better user experience',
    template: 'Calibration Template',
    stage: 'unassigned',
    priority: 'low',
    status: 'not-started',
    owner: '',
    members: [],
    scheduledDate: '2024-01-24',
    createdDate: '2024-01-19',
    location: 'WeWork - Office Complex',
    progress: 0,
    estimatedHours: 2,
    actualHours: 0,
    completed: false,
    createdAt: '2024-01-19 13:30:00',
    updatedAt: '2024-01-19 13:30:00',
    state: 'Telangana',
    lead: 'Tom Anderson',
    createdBy: 'Admin User',
    assignedBy: 'Marcus Hale',
    dueDate: '2024-01-24',
    charger: 'Kempower Satellite',
    typePower: 'DC | 75kW',
    workAge: '21d',
    assignedWorkAge: '19d',
    acceptedWorkAge: '18d',
    workingWorkAge: '16d',
    underReviewApprover1WorkAge: '15d',
    underReviewApprover2WorkAge: '14d'
  },
  {
    key: '7',
    id: '7',
    workId: 'SW007',
    title: 'OCPP Network Connectivity Check',
    description: 'Verify network connectivity and data transmission',
    template: 'Network Template',
    stage: 'unassigned',
    priority: 'medium',
    status: 'not-started',
    owner: '',
    members: [],
    scheduledDate: '2024-01-26',
    createdDate: '2024-01-20',
    location: 'Greenwich Peninsula - Residential Area',
    progress: 0,
    estimatedHours: 1.5,
    actualHours: 0,
    completed: false,
    createdAt: '2024-01-20 09:15:00',
    updatedAt: '2024-01-20 09:15:00',
    state: 'Uttar Pradesh',
    lead: 'John Smith',
    createdBy: 'System',
    assignedBy: 'System Auto',
    dueDate: '2024-01-26',
    charger: 'Kempower Satellite',
    typePower: 'DC | 50kW',
    workAge: '24d',
    assignedWorkAge: '20d',
    acceptedWorkAge: '17d',
    workingWorkAge: '15d',
    underReviewApprover1WorkAge: '14d',
    underReviewApprover2WorkAge: '13d'
  },
  // Additional Assigned Work Items
  {
    key: '8',
    id: '8',
    workId: 'SW008',
    title: 'AC Charger Ground Fault Testing - Park Royal',
    description: 'Test ground fault protection systems',
    template: 'Safety Testing Template',
    stage: 'assigned',
    priority: 'high',
    status: 'in-progress',
    owner: 'Sarah Johnson',
    members: ['Sarah Johnson', 'Tom Wilson'],
    scheduledDate: '2024-01-21',
    createdDate: '2024-01-19',
    location: 'Park Royal - Industrial Zone',
    progress: 15,
    estimatedHours: 4,
    actualHours: 0.6,
    completed: false,
    createdAt: '2024-01-19 14:20:00',
    updatedAt: '2024-01-19 14:20:00',
    state: 'Maharashtra',
    lead: 'Sarah Johnson',
    createdBy: 'James Carter',
    assignedBy: 'Admin User',
    assignee: 'Sarah Johnson',
    dueDate: '2024-01-21',
    charger: 'Kempower Satellite',
    typePower: 'DC | 150kW',
    workAge: '5d',
    assignedWorkAge: '3d',
    acceptedWorkAge: '1d',
    workingWorkAge: '0d',
    underReviewApprover1WorkAge: '0d',
    underReviewApprover2WorkAge: '0d'
  },
  {
    key: '9',
    id: '9',
    workId: 'SW009',
    title: 'RFID Payment System Update',
    description: 'Update payment processing system to latest version',
    template: 'Payment System Template',
    stage: 'assigned',
    priority: 'medium',
    status: 'in-progress',
    owner: 'Mike Wilson',
    members: ['Mike Wilson'],
    scheduledDate: '2024-01-23',
    createdDate: '2024-01-20',
    location: 'Canary Wharf - Business District',
    progress: 30,
    estimatedHours: 3,
    actualHours: 0.9,
    completed: false,
    createdAt: '2024-01-20 10:45:00',
    updatedAt: '2024-01-20 10:45:00',
    state: 'Karnataka',
    lead: 'Mike Wilson',
    createdBy: 'Marcus Hale',
    assignedBy: 'James Carter',
    assignee: 'Mike Wilson',
    dueDate: '2024-01-23',
    charger: 'ABB Terra 54',
    typePower: 'DC | 75kW',
    workAge: '12d',
    assignedWorkAge: '8d',
    acceptedWorkAge: '6d',
    workingWorkAge: '4d',
    underReviewApprover1WorkAge: '3d',
    underReviewApprover2WorkAge: '2d'
  },
  // Additional Working Work Items
  {
    key: '10',
    id: '10',
    workId: 'SW010',
    title: 'Cooling System Fluid Replacement',
    description: 'Clean and service cooling fans and heat sinks',
    template: 'Cooling Maintenance Template',
    stage: 'working',
    priority: 'medium',
    status: 'in-progress',
    owner: 'Emily Davis',
    members: ['Emily Davis', 'Alex Chen'],
    scheduledDate: '2024-01-19',
    createdDate: '2024-01-18',
    location: 'Oxford Uni - University Campus',
    progress: 75,
    estimatedHours: 2.5,
    actualHours: 1.9,
    completed: false,
    createdAt: '2024-01-18 16:00:00',
    updatedAt: '2024-01-19 11:30:00',
    state: 'Tamil Nadu',
    lead: 'Lisa Brown',
    createdBy: 'Daniel Brooks',
    assignedBy: 'Supervisor Grant',
    assignee: 'Emily Davis',
    dueDate: '2024-01-19',
    charger: 'Kempower Satellite',
    typePower: 'AC | 22kW',
    workAge: '24d',
    assignedWorkAge: '22d',
    acceptedWorkAge: '21d',
    workingWorkAge: '19d',
    underReviewApprover1WorkAge: '18d',
    underReviewApprover2WorkAge: '17d'
  },
  {
    key: '11',
    id: '11',
    workId: 'SW011',
    title: 'Type 2 Charging Port Cleaning',
    description: 'Deep clean and sanitize all charging ports',
    template: 'Cleaning Template',
    stage: 'working',
    priority: 'low',
    status: 'in-progress',
    owner: 'Lisa Anderson',
    members: ['Lisa Anderson'],
    scheduledDate: '2024-01-20',
    createdDate: '2024-01-19',
    location: 'St Thomas Hospital - Hospital',
    progress: 45,
    estimatedHours: 2,
    actualHours: 0.9,
    completed: false,
    createdAt: '2024-01-19 08:30:00',
    updatedAt: '2024-01-19 15:45:00',
    state: 'Delhi',
    lead: 'David Chen',
    createdBy: 'Admin User',
    assignedBy: 'Daniel Brooks',
    assignee: 'Lisa Anderson',
    dueDate: '2024-01-20',
    charger: 'Delta UFC 200',
    typePower: 'DC | 75kW',
    workAge: '17d',
    assignedWorkAge: '14d',
    acceptedWorkAge: '12d',
    workingWorkAge: '11d',
    underReviewApprover1WorkAge: '10d',
    underReviewApprover2WorkAge: '9d'
  },
  {
    key: '12',
    id: '12',
    workId: 'SW012',
    title: 'High Voltage Safety Inspection - Wembley Stadium',
    description: 'Comprehensive safety inspection of all components',
    template: 'Safety Inspection Template',
    stage: 'working',
    priority: 'high',
    status: 'in-progress',
    owner: 'David Brown',
    members: ['David Brown', 'Sarah Johnson'],
    scheduledDate: '2024-01-18',
    createdDate: '2024-01-17',
    location: 'Wembley Stadium - Sports Complex',
    progress: 85,
    estimatedHours: 5,
    actualHours: 4.2,
    completed: false,
    createdAt: '2024-01-17 12:00:00',
    updatedAt: '2024-01-18 14:20:00',
    state: 'Gujarat',
    lead: 'Tom Anderson',
    createdBy: 'System',
    assignedBy: 'Admin User',
    assignee: 'David Brown',
    dueDate: '2024-01-18',
    charger: 'ABB Terra 54',
    typePower: 'AC | 22kW',
    workAge: '17d',
    assignedWorkAge: '13d',
    acceptedWorkAge: '10d',
    workingWorkAge: '8d',
    underReviewApprover1WorkAge: '7d',
    underReviewApprover2WorkAge: '6d'
  },
  // Additional Completed Work Items
  {
    key: '13',
    id: '13',
    workId: 'SW013',
    title: 'EVSE Routine Maintenance - Hyde Park',
    description: 'Scheduled routine maintenance completed successfully',
    template: 'Routine Maintenance Template',
    stage: 'completed',
    priority: 'medium',
    status: 'completed',
    owner: 'John Smith',
    members: ['John Smith'],
    scheduledDate: '2024-01-16',
    createdDate: '2024-01-15',
    location: 'Hyde Park - Park Area',
    progress: 100,
    estimatedHours: 3,
    actualHours: 2.8,
    completed: true,
    createdAt: '2024-01-15 09:00:00',
    updatedAt: '2024-01-16 12:30:00',
    state: 'Telangana',
    lead: 'John Smith',
    createdBy: 'James Carter',
    assignedBy: 'Director Claire',
    assignee: 'John Smith',
    completedOn: dayjs().subtract(1, 'day').format('YYYY-MM-DD'),
    dueDate: '2024-01-16',
    charger: 'Tesla Supercharger V3',
    typePower: 'DC | 75kW',
    workAge: '5d',
    assignedWorkAge: '2d',
    acceptedWorkAge: '1d',
    workingWorkAge: '0d',
    underReviewApprover1WorkAge: '0d',
    underReviewApprover2WorkAge: '0d'
  },
  {
    key: '14',
    id: '14',
    workId: 'SW014',
    title: 'Power Module Firmware Update - British Library',
    description: 'Successfully updated firmware to version 2.1.3',
    template: 'Firmware Update Template',
    stage: 'completed',
    priority: 'low',
    status: 'completed',
    owner: 'Mike Wilson',
    members: ['Mike Wilson'],
    scheduledDate: '2024-01-15',
    createdDate: '2024-01-14',
    location: 'British Library - Library',
    progress: 100,
    estimatedHours: 1,
    actualHours: 0.8,
    completed: true,
    createdAt: '2024-01-14 14:00:00',
    updatedAt: '2024-01-15 10:15:00',
    state: 'Uttar Pradesh',
    lead: 'Sarah Johnson',
    createdBy: 'Marcus Hale',
    assignedBy: 'Marcus Hale',
    assignee: 'Mike Wilson',
    completedOn: dayjs().subtract(10, 'day').format('YYYY-MM-DD'),
    dueDate: '2024-01-15',
    charger: 'ChargePoint Express',
    typePower: 'DC | 75kW',
    workAge: '29d',
    assignedWorkAge: '26d',
    acceptedWorkAge: '25d',
    workingWorkAge: '24d',
    underReviewApprover1WorkAge: '23d',
    underReviewApprover2WorkAge: '22d'
  },
  {
    key: '15',
    id: '15',
    workId: 'SW015',
    title: 'DC Cable Replacement - King\'s Cross',
    description: 'Replaced damaged charging cable with new one',
    template: 'Cable Replacement Template',
    stage: 'completed',
    priority: 'high',
    status: 'completed',
    owner: 'Emily Davis',
    members: ['Emily Davis', 'Alex Chen'],
    scheduledDate: '2024-01-14',
    createdDate: '2024-01-13',
    location: 'King\'s Cross - Train Station',
    progress: 100,
    estimatedHours: 2,
    actualHours: 1.5,
    completed: true,
    createdAt: '2024-01-13 11:30:00',
    updatedAt: '2024-01-14 13:45:00',
    state: 'Maharashtra',
    lead: 'Mike Wilson',
    createdBy: 'Daniel Brooks',
    assignedBy: 'Daniel Brooks',
    assignee: 'Emily Davis',
    completedOn: dayjs().subtract(4, 'day').format('YYYY-MM-DD'),
    dueDate: '2024-01-14',
    charger: 'ChargePoint Express',
    typePower: 'DC | 150kW',
    workAge: '12d',
    assignedWorkAge: '8d',
    acceptedWorkAge: '6d',
    workingWorkAge: '5d',
    underReviewApprover1WorkAge: '4d',
    underReviewApprover2WorkAge: '3d'
  },
  // Additional work items for better container population
  {
    key: '16',
    id: '16',
    workId: 'SW016',
    title: 'Controller Board Software Update - Cambridge Uni',
    description: 'Update charging station software to latest version',
    template: 'Software Service Template',
    stage: 'unassigned',
    priority: 'medium',
    status: 'not-started',
    owner: '',
    members: [],
    scheduledDate: '2024-01-25',
    createdDate: '2024-01-20',
    location: 'Cambridge Uni - University',
    progress: 0,
    estimatedHours: 2,
    actualHours: 0,
    completed: false,
    createdAt: '2024-01-20 11:00:00',
    updatedAt: '2024-01-20 11:00:00',
    state: 'Karnataka',
    lead: 'Lisa Brown',
    createdBy: 'Admin User',
    assignedBy: 'Manager Craig',
    assignee: 'James Carter',
    dueDate: '2024-01-25',
    charger: 'ChargePoint Express',
    typePower: 'DC | 200kW',
    workAge: '17d',
    assignedWorkAge: '13d',
    acceptedWorkAge: '12d',
    workingWorkAge: '10d',
    underReviewApprover1WorkAge: '9d',
    underReviewApprover2WorkAge: '8d'
  },
  {
    key: '17',
    id: '17',
    workId: 'SW017',
    title: 'Charging Gun Cable Inspection - Guy\'s Hospital',
    description: 'Inspect and test all power cables at Guy\'s Hospital',
    template: 'Cable Service Template',
    stage: 'unassigned',
    priority: 'high',
    status: 'not-started',
    owner: '',
    members: [],
    scheduledDate: '2024-01-22',
    createdDate: '2024-01-19',
    location: 'Guy\'s Hospital - Hospital',
    progress: 0,
    estimatedHours: 4,
    actualHours: 0,
    completed: false,
    createdAt: '2024-01-19 15:30:00',
    updatedAt: '2024-01-19 15:30:00',
    state: 'Tamil Nadu',
    lead: 'David Chen',
    createdBy: 'System',
    assignedBy: 'James Carter',
    assignee: 'Marcus Hale',
    dueDate: '2024-01-22',
    charger: 'ChargePoint Express',
    typePower: 'AC | 22kW',
    workAge: '27d',
    assignedWorkAge: '24d',
    acceptedWorkAge: '21d',
    workingWorkAge: '19d',
    underReviewApprover1WorkAge: '18d',
    underReviewApprover2WorkAge: '17d'
  },
  {
    key: '18',
    id: '18',
    workId: 'SW018',
    title: 'LED Display Screen Repair - Bluewater',
    description: 'Repair cracked display screen on Bluewater',
    template: 'Display Service Template',
    stage: 'assigned',
    priority: 'medium',
    status: 'in-progress',
    owner: 'David Brown',
    members: ['David Brown'],
    scheduledDate: '2024-01-21',
    createdDate: '2024-01-18',
    location: 'Bluewater - Shopping Center',
    progress: 30,
    estimatedHours: 3,
    actualHours: 0.9,
    completed: false,
    createdAt: '2024-01-18 09:15:00',
    updatedAt: '2024-01-18 09:15:00',
    state: 'Delhi',
    lead: 'Tom Anderson',
    createdBy: 'James Carter',
    assignedBy: 'Marcus Hale',
    assignee: 'David Brown',
    dueDate: '2024-01-21',
    charger: 'ChargePoint Express',
    typePower: 'DC | 50kW',
    workAge: '26d',
    assignedWorkAge: '22d',
    acceptedWorkAge: '20d',
    workingWorkAge: '19d',
    underReviewApprover1WorkAge: '18d',
    underReviewApprover2WorkAge: '17d'
  },
  {
    key: '19',
    id: '19',
    workId: 'SW019',
    title: 'Card Reader Payment Test - Bank',
    description: 'Test and calibrate payment system at Bank',
    template: 'Payment Service Template',
    stage: 'assigned',
    priority: 'low',
    status: 'in-progress',
    owner: 'Sarah Johnson',
    members: ['Sarah Johnson', 'Tom Wilson'],
    scheduledDate: '2024-01-23',
    createdDate: '2024-01-20',
    location: 'Bank - Business District',
    progress: 15,
    estimatedHours: 2.5,
    actualHours: 0.4,
    completed: false,
    createdAt: '2024-01-20 13:45:00',
    updatedAt: '2024-01-20 13:45:00',
    state: 'Gujarat',
    lead: 'John Smith',
    createdBy: 'Marcus Hale',
    assignedBy: 'Admin User',
    assignee: 'Sarah Johnson',
    dueDate: '2024-01-23',
    charger: 'ABB Terra 54',
    typePower: 'DC | 75kW',
    workAge: '9d',
    assignedWorkAge: '5d',
    acceptedWorkAge: '2d',
    workingWorkAge: '1d',
    underReviewApprover1WorkAge: '0d',
    underReviewApprover2WorkAge: '0d'
  },
  {
    key: '20',
    id: '20',
    workId: 'SW020',
    title: 'Inverter Ground Fault Testing - Slough Trading Estate',
    description: 'Perform ground fault testing on Slough Trading Estate',
    template: 'Electrical Service Template',
    stage: 'working',
    priority: 'high',
    status: 'in-progress',
    owner: 'Mike Wilson',
    members: ['Mike Wilson', 'Emily Davis'],
    scheduledDate: '2024-01-19',
    createdDate: '2024-01-17',
    location: 'Slough Trading Estate - Industrial Zone',
    progress: 75,
    estimatedHours: 3.5,
    actualHours: 2.6,
    completed: false,
    createdAt: '2024-01-17 08:00:00',
    updatedAt: '2024-01-17 08:00:00',
    state: 'Telangana',
    lead: 'Sarah Johnson',
    createdBy: 'Daniel Brooks',
    assignedBy: 'Admin User',
    assignee: 'Mike Wilson',
    dueDate: '2024-01-19',
    charger: 'Delta UFC 200',
    typePower: 'DC | 350kW',
    workAge: '6d',
    assignedWorkAge: '3d',
    acceptedWorkAge: '2d',
    workingWorkAge: '0d',
    underReviewApprover1WorkAge: '0d',
    underReviewApprover2WorkAge: '0d'
  },
  {
    key: '21',
    id: '21',
    workId: 'SW021',
    title: 'Thermal Management System Maintenance - Sainsbury\'s',
    description: 'Clean and maintain cooling system at Sainsbury\'s',
    template: 'Cooling Service Template',
    stage: 'working',
    priority: 'medium',
    status: 'in-progress',
    owner: 'John Smith',
    members: ['John Smith'],
    scheduledDate: '2024-01-20',
    createdDate: '2024-01-18',
    location: 'Sainsbury\'s - Residential Area',
    progress: 50,
    estimatedHours: 2,
    actualHours: 1,
    completed: false,
    createdAt: '2024-01-18 10:30:00',
    updatedAt: '2024-01-18 10:30:00',
    state: 'Uttar Pradesh',
    lead: 'Mike Wilson',
    createdBy: 'Admin User',
    assignedBy: 'James Carter',
    assignee: 'John Smith',
    dueDate: '2024-01-20',
    charger: 'Kempower Satellite',
    typePower: 'AC | 22kW',
    workAge: '15d',
    assignedWorkAge: '12d',
    acceptedWorkAge: '11d',
    workingWorkAge: '10d',
    underReviewApprover1WorkAge: '9d',
    underReviewApprover2WorkAge: '8d'
  },
  {
    key: '22',
    id: '22',
    workId: 'SW022',
    title: 'Emergency Shutdown Safety Inspection - Asda Supercentre',
    description: 'Complete safety inspection and certification for Asda Supercentre',
    template: 'Safety Service Template',
    stage: 'completed',
    priority: 'high',
    status: 'completed',
    owner: 'Lisa Chen',
    members: ['Lisa Chen', 'Robert Kim'],
    scheduledDate: '2024-01-15',
    createdDate: '2024-01-12',
    location: 'Asda Supercentre - Government Building',
    progress: 100,
    estimatedHours: 4,
    actualHours: 3.8,
    completed: true,
    createdAt: '2024-01-12 09:00:00',
    updatedAt: '2024-01-15 17:00:00',
    state: 'Maharashtra',
    lead: 'Lisa Brown',
    createdBy: 'System',
    assignedBy: 'System Auto',
    assignee: 'Lisa Chen',
    completedOn: dayjs().subtract(7, 'day').format('YYYY-MM-DD'),
    dueDate: '2024-01-15',
    charger: 'Delta UFC 200',
    typePower: 'DC | 150kW',
    workAge: '30d',
    assignedWorkAge: '29d',
    acceptedWorkAge: '27d',
    workingWorkAge: '26d',
    underReviewApprover1WorkAge: '25d',
    underReviewApprover2WorkAge: '24d'
  },
  {
    key: '23',
    id: '23',
    workId: 'SW023',
    title: '4G Communication Module Update - IKEA',
    description: 'Update communication module firmware at IKEA',
    template: 'Communication Service Template',
    stage: 'completed',
    priority: 'medium',
    status: 'completed',
    owner: 'Alex Turner',
    members: ['Alex Turner'],
    scheduledDate: '2024-01-14',
    createdDate: '2024-01-11',
    location: 'IKEA - Tech Park',
    progress: 100,
    estimatedHours: 1.5,
    actualHours: 1.3,
    completed: true,
    createdAt: '2024-01-11 14:20:00',
    updatedAt: '2024-01-14 11:45:00',
    state: 'Karnataka',
    lead: 'David Chen',
    createdBy: 'James Carter',
    assignedBy: 'Daniel Brooks',
    assignee: 'Alex Turner',
    completedOn: dayjs().subtract(3, 'day').format('YYYY-MM-DD'),
    dueDate: '2024-01-14',
    charger: 'ABB Terra 54',
    typePower: 'DC | 350kW',
    workAge: '25d',
    assignedWorkAge: '23d',
    acceptedWorkAge: '20d',
    workingWorkAge: '19d',
    underReviewApprover1WorkAge: '18d',
    underReviewApprover2WorkAge: '17d'
  },
  {
    key: '24',
    id: '24',
    workId: 'SW024',
    title: 'E-Stop Button Test - Marriott Hotel',
    description: 'Test emergency stop functionality at Marriott Hotel',
    template: 'Emergency Service Template',
    stage: 'unassigned',
    priority: 'urgent',
    status: 'not-started',
    owner: '',
    members: [],
    scheduledDate: '2024-01-24',
    createdDate: '2024-01-21',
    location: 'Marriott Hotel - School District',
    progress: 0,
    estimatedHours: 1,
    actualHours: 0,
    completed: false,
    createdAt: '2024-01-21 16:00:00',
    updatedAt: '2024-01-21 16:00:00',
    state: 'Tamil Nadu',
    lead: 'Tom Anderson',
    createdBy: 'Marcus Hale',
    assignedBy: 'Admin User',
    assignee: 'Daniel Brooks',
    dueDate: '2024-01-24',
    charger: 'Tesla Supercharger V3',
    typePower: 'DC | 200kW',
    workAge: '10d',
    assignedWorkAge: '9d',
    acceptedWorkAge: '7d',
    workingWorkAge: '5d',
    underReviewApprover1WorkAge: '4d',
    underReviewApprover2WorkAge: '3d'
  },
  {
    key: '25',
    id: '25',
    workId: 'SW025',
    title: 'Max Power Load Testing - NCP Car Park',
    description: 'Perform load testing on NCP Car Park charging capacity',
    template: 'Load Test Service Template',
    stage: 'assigned',
    priority: 'low',
    status: 'in-progress',
    owner: 'Emily Davis',
    members: ['Emily Davis'],
    scheduledDate: '2024-01-26',
    createdDate: '2024-01-22',
    location: 'NCP Car Park - Sports Complex',
    progress: 20,
    estimatedHours: 5,
    actualHours: 1,
    completed: false,
    createdAt: '2024-01-22 12:00:00',
    updatedAt: '2024-01-22 12:00:00',
    state: 'Delhi',
    lead: 'John Smith',
    createdBy: 'Daniel Brooks',
    assignedBy: 'Supervisor Grant',
    assignee: 'Emily Davis',
    dueDate: '2024-01-26',
    charger: 'Kempower Satellite',
    typePower: 'AC | 22kW',
    workAge: '6d',
    assignedWorkAge: '5d',
    acceptedWorkAge: '4d',
    workingWorkAge: '3d',
    underReviewApprover1WorkAge: '2d',
    underReviewApprover2WorkAge: '1d'
  },
  // In-Review status mock data
  {
    key: '26',
    id: '26',
    workId: 'SW026',
    title: 'Commissioning Final Inspection - Waitrose',
    description: 'Conduct final inspection and quality check for Waitrose',
    template: 'Inspection Service Template',
    stage: 'in-review',
    priority: 'high',
    status: 'in-progress',
    owner: 'Lisa Chen',
    members: ['Lisa Chen', 'Robert Kim'],
    scheduledDate: '2024-01-21',
    createdDate: '2024-01-19',
    location: 'Waitrose - Corporate Office',
    progress: 90,
    estimatedHours: 3,
    actualHours: 2.7,
    completed: false,
    createdAt: '2024-01-19 14:30:00',
    updatedAt: '2024-01-21 10:15:00',
    state: 'Gujarat',
    lead: 'Sarah Johnson',
    createdBy: 'Admin User',
    assignedBy: 'Marcus Hale',
    assignee: 'Lisa Chen',
    dueDate: '2024-01-21',
    charger: 'ABB Terra 54',
    typePower: 'DC | 350kW',
    workAge: '24d',
    assignedWorkAge: '20d',
    acceptedWorkAge: '18d',
    workingWorkAge: '16d',
    underReviewApprover1WorkAge: '15d',
    underReviewApprover2WorkAge: '14d'
  },
  {
    key: '27',
    id: '27',
    workId: 'SW027',
    title: 'Compliance Documentation Review - Shell RechargeA',
    description: 'Review and approve all documentation for Shell RechargeA installation',
    template: 'Documentation Service Template',
    stage: 'in-review',
    priority: 'medium',
    status: 'in-progress',
    owner: 'Alex Turner',
    members: ['Alex Turner'],
    scheduledDate: '2024-01-23',
    createdDate: '2024-01-20',
    location: 'Shell RechargeA - Research Center',
    progress: 85,
    estimatedHours: 2,
    actualHours: 1.7,
    completed: false,
    createdAt: '2024-01-20 09:45:00',
    updatedAt: '2024-01-22 16:20:00',
    state: 'Telangana',
    lead: 'Mike Wilson',
    createdBy: 'System',
    assignedBy: 'Daniel Brooks',
    assignee: 'Alex Turner',
    dueDate: '2024-01-23',
    charger: 'ABB Terra 54',
    typePower: 'DC | 50kW',
    workAge: '29d',
    assignedWorkAge: '26d',
    acceptedWorkAge: '24d',
    workingWorkAge: '22d',
    underReviewApprover1WorkAge: '21d',
    underReviewApprover2WorkAge: '20d'
  },
  {
    key: '28',
    id: '28',
    workId: 'SW028',
    title: 'Electrical Safety Compliance Check - Tesco ExtraB',
    description: 'Verify safety compliance and regulatory requirements for Tesco ExtraB',
    template: 'Safety Compliance Template',
    stage: 'in-review',
    priority: 'urgent',
    status: 'in-progress',
    owner: 'Mike Wilson',
    members: ['Mike Wilson', 'Sarah Johnson'],
    scheduledDate: '2024-01-22',
    createdDate: '2024-01-21',
    location: 'Tesco ExtraB - Manufacturing Plant',
    progress: 95,
    estimatedHours: 4,
    actualHours: 3.8,
    completed: false,
    createdAt: '2024-01-21 11:00:00',
    updatedAt: '2024-01-22 14:30:00',
    state: 'Uttar Pradesh',
    lead: 'Lisa Brown',
    createdBy: 'James Carter',
    assignedBy: 'Director Claire',
    assignee: 'Mike Wilson',
    dueDate: '2024-01-22',
    charger: 'ChargePoint Express',
    typePower: 'DC | 50kW',
    workAge: '9d',
    assignedWorkAge: '6d',
    acceptedWorkAge: '3d',
    workingWorkAge: '2d',
    underReviewApprover1WorkAge: '1d',
    underReviewApprover2WorkAge: '0d'
  },
  {
    key: '29',
    id: '29',
    workId: 'SW029',
    title: 'Charging Speed Performance Testing - Heathrow T5C',
    description: 'Complete performance testing and validation for Heathrow T5C',
    template: 'Performance Test Template',
    stage: 'in-review',
    priority: 'medium',
    status: 'in-progress',
    owner: 'John Smith',
    members: ['John Smith', 'David Brown'],
    scheduledDate: '2024-01-24',
    createdDate: '2024-01-22',
    location: 'Heathrow T5C - Distribution Center',
    progress: 88,
    estimatedHours: 3.5,
    actualHours: 3.1,
    completed: false,
    createdAt: '2024-01-22 08:30:00',
    updatedAt: '2024-01-23 12:45:00',
    state: 'Maharashtra',
    lead: 'David Chen',
    createdBy: 'Marcus Hale',
    assignedBy: 'James Carter',
    assignee: 'John Smith',
    dueDate: '2024-01-24',
    charger: 'Tritium RTM75',
    typePower: 'DC | 200kW',
    workAge: '21d',
    assignedWorkAge: '17d',
    acceptedWorkAge: '14d',
    workingWorkAge: '13d',
    underReviewApprover1WorkAge: '12d',
    underReviewApprover2WorkAge: '11d'
  }
];

const CustomTreeFilterDropdown = ({ setSelectedKeys, selectedKeys, confirm, clearFilters, treeData, placeholder }: any) => {
  const [searchText, setSearchText] = useState('');

  const filteredTreeData = useMemo(() => {
    const formatNodes = (nodes: any[], isSearch: boolean): any[] => {
      return nodes.map(node => {
        const title = node.title || node.text;
        const key = node.key || node.value;
        const match = !isSearch || String(title).toLowerCase().includes(searchText.toLowerCase());
        
        let processedNode = { ...node, title, key };

        if (node.children) {
          const processedChildren = formatNodes(node.children, isSearch);
          if (match || processedChildren.length > 0) {
            return { ...processedNode, children: processedChildren };
          }
        } else if (match) {
          return processedNode;
        }
        return null;
      }).filter(Boolean);
    };

    return formatNodes(treeData, !!searchText);
  }, [searchText, treeData]);

  return (
    <div style={{ padding: 8, width: 250 }}>
      <Input
        placeholder={placeholder}
        value={searchText}
        onChange={e => setSearchText(e.target.value)}
        style={{ marginBottom: 8, display: 'block' }}
        onPressEnter={() => confirm()}
      />
      <div style={{ maxHeight: 250, overflow: 'auto', marginBottom: 8 }}>
        <Tree
          checkable
          treeData={filteredTreeData}
          checkedKeys={selectedKeys}
          onCheck={(checkedKeysValue) => {
            const keys = Array.isArray(checkedKeysValue) ? checkedKeysValue : checkedKeysValue.checked;
            setSelectedKeys(keys);
          }}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button
          type="primary"
          onClick={() => confirm()}
          size="small"
          style={{ width: 90, backgroundColor: colors.primary.main, borderColor: colors.primary.main }}
        >
          Search
        </Button>
        <Button onClick={() => { clearFilters(); confirm() }} size="small" style={{ width: 90 }}>
          Reset
        </Button>
      </div>
    </div>
  );
};

interface CreateWorkTaskItem {
  id: string;
  description?: string;
  dataType?: string;
  required?: boolean;
  options?: string[];
}

/** Mirrors TemplateBuilder SortableTaskOnlyItem + ChecklistItemView (edit mode). */
const SortableCreateWorkTaskItem: React.FC<{
  task: CreateWorkTaskItem;
  onUpdate: (id: string, updates: Partial<CreateWorkTaskItem>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (task: CreateWorkTaskItem) => void;
}> = ({ task, onUpdate, onDelete, onDuplicate }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };

  const handleDataTypeChange = (value: string) => {
    const updates: Partial<CreateWorkTaskItem> = { dataType: value };
    if (usesTaskOptions(value) && (!task.options || task.options.length === 0)) {
      updates.options = [''];
    }
    if (!usesTaskOptions(value) && task.options) {
      updates.options = undefined;
    }
    onUpdate(task.id, updates);
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} id={`task-only-${task.id}`}>
      <div
        className="checklist-task-item"
        style={{
          position: 'relative',
          marginBottom: 8,
          padding: '8px 12px',
          background: '#fff',
          borderRadius: 6,
          border: '1px solid #f0f0f0'
        }}
      >
        <div
          {...listeners}
          style={{
            cursor: 'grab',
            position: 'absolute',
            left: '8px',
            top: '12px',
            padding: '4px',
            color: '#999',
            zIndex: 1
          }}
        >
          <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: '13px' }} />
        </div>
        <div style={{ marginLeft: '24px' }}>
          <div style={{ marginBottom: 0 }}>
            <Row gutter={[6, 6]} align="middle">
              <Col flex="1">
                <Input
                  placeholder="Enter task description"
                  defaultValue={task.description || ''}
                  onBlur={(e) => {
                    const newValue = e.target.value;
                    if (newValue !== task.description) {
                      onUpdate(task.id, { description: newValue });
                    }
                  }}
                  onPressEnter={(e) => {
                    const newValue = e.currentTarget.value;
                    if (newValue !== task.description) {
                      onUpdate(task.id, { description: newValue });
                    }
                  }}
                  style={{ fontSize: '13px', fontWeight: 500, padding: '2px 0' }}
                  bordered={false}
                />
              </Col>
              <Col style={{ width: '160px' }}>
                <Select
                  placeholder="Data Type"
                  style={{ width: '100%' }}
                  value={task.dataType || 'text'}
                  onChange={handleDataTypeChange}
                  size="small"
                >
                  {getDataTypeOptions().map(opt => (
                    <Option key={opt.value} value={opt.value}>{opt.label}</Option>
                  ))}
                </Select>
              </Col>
              <Col>
                <Space size="small">
                  <Tooltip title="Duplicate">
                    <Button
                      type="text"
                      icon={<FontAwesomeIcon icon={faClone} />}
                      onClick={() => onDuplicate(task)}
                      size="small"
                      style={{
                        color: '#000000',
                        border: 'none',
                        boxShadow: 'none'
                      }}
                    />
                  </Tooltip>
                  <Button
                    type="text"
                    icon={<FontAwesomeIcon icon={faTrash} />}
                    onClick={() => onDelete(task.id)}
                    size="small"
                    style={{
                      color: '#E23151',
                      border: 'none',
                      boxShadow: 'none'
                    }}
                  />
                </Space>
              </Col>
            </Row>

            {(CHOICE_DATA_TYPES as readonly string[]).includes(task.dataType || '') && (
              <div className="task-options-container" style={{ marginTop: 6 }}>
                <Space direction="vertical" style={{ width: '100%' }} size={2}>
                  {(task.options || ['']).map((option, optionIndex) => (
                    <div key={optionIndex} className="task-option-item">
                      <input
                        type={task.dataType === 'checkbox' || task.dataType === 'multiple_choice' ? 'checkbox' : 'radio'}
                        disabled
                        className="task-option-indicator"
                      />
                      <Input
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...(task.options || [''])];
                          newOptions[optionIndex] = e.target.value;
                          onUpdate(task.id, { options: newOptions });
                        }}
                        placeholder="Option text"
                        size="small"
                        bordered={false}
                        style={{ flex: 1, fontSize: '12px' }}
                      />
                      {(task.options || []).length > 1 && (
                        <Button
                          type="text"
                          danger
                          size="small"
                          icon={<FontAwesomeIcon icon={faTrash} />}
                          onClick={() => {
                            const newOptions = (task.options || []).filter((_, i) => i !== optionIndex);
                            onUpdate(task.id, { options: newOptions.length > 0 ? newOptions : [''] });
                          }}
                        />
                      )}
                    </div>
                  ))}
                  <Button
                    type="text"
                    onClick={() => {
                      const newOptions = [...(task.options || ['']), ''];
                      onUpdate(task.id, { options: newOptions });
                    }}
                    className="add-option-button"
                  >
                    + Add Item
                  </Button>
                </Space>
              </div>
            )}

            {(MULTI_INPUT_DATA_TYPES as readonly string[]).includes(task.dataType || '') && (
              <div className="task-options-container" style={{ marginTop: 6 }}>
                <Space direction="vertical" style={{ width: '100%' }} size={4}>
                  {(task.options || ['']).map((option, optionIndex) => (
                    <div key={optionIndex} className="task-option-item" style={{ display: 'flex', gap: '8px' }}>
                      <div style={{ flex: 3 }}>
                        {task.dataType === 'text' && (
                          <Input placeholder="Response" size="small" disabled style={{ fontSize: '11px' }} />
                        )}
                        {task.dataType === 'number' && (
                          <Input type="number" placeholder="Response" size="small" disabled style={{ fontSize: '11px' }} />
                        )}
                        {task.dataType === 'date' && (
                          <DatePicker placeholder="Response" size="small" disabled style={{ width: '100%', fontSize: '11px' }} />
                        )}
                        {(task.dataType === 'media' || task.dataType === 'image') && (
                          <Button type="dashed" size="small" disabled>
                            + Upload {task.dataType === 'media' ? 'Media' : 'Image'}
                          </Button>
                        )}
                      </div>
                      {showsPerSlotRemarks(task.dataType, (task.options || ['']).length) && (
                        <Input
                          value={option}
                          onChange={(e) => {
                            const newOptions = [...(task.options || [''])];
                            newOptions[optionIndex] = e.target.value;
                            onUpdate(task.id, { options: newOptions });
                          }}
                          placeholder={(task.options || ['']).length === 1 && (task.dataType === 'media' || task.dataType === 'image') ? 'Remarks' : `Remarks ${optionIndex + 1}`}
                          size="small"
                          bordered={false}
                          style={{ flex: 1, fontSize: '12px', fontWeight: 500, textAlign: 'left' }}
                        />
                      )}
                      {(task.options || []).length > 1 && (
                        <Button
                          type="text"
                          danger
                          size="small"
                          icon={<FontAwesomeIcon icon={faTrash} />}
                          onClick={() => {
                            const newOptions = (task.options || []).filter((_, i) => i !== optionIndex);
                            onUpdate(task.id, { options: newOptions.length > 0 ? newOptions : [''] });
                          }}
                        />
                      )}
                    </div>
                  ))}
                  {(task.dataType !== 'media' && task.dataType !== 'image')
                    && (task.options || []).length < maxMultiInputSlots(task.dataType) && (
                    <div style={{ marginTop: 4 }}>
                      <Button
                        type="text"
                        onClick={() => {
                          const newOptions = [...(task.options || ['']), ''];
                          onUpdate(task.id, { options: newOptions });
                        }}
                        className="add-option-button"
                      >
                        + Add Another
                      </Button>
                    </div>
                  )}
                  {isMediaAttachmentType(task.dataType) && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                      {(task.options || []).length < maxMultiInputSlots(task.dataType) && (
                        <Button
                          type="text"
                          onClick={() => {
                            const newOptions = [...(task.options || ['']), ''];
                            onUpdate(task.id, { options: newOptions });
                          }}
                          className="add-option-button"
                        >
                          + Add Another
                        </Button>
                      )}
                      <Tooltip title={MEDIA_SLOT_LIMIT_INFO}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 11,
                            color: isMediaUploadRestricted(task.dataType, task.options) ? '#E23151' : '#8c8c8c',
                            cursor: 'help'
                          }}
                        >
                          <FontAwesomeIcon icon={faInfoCircle} />
                          {isMediaUploadRestricted(task.dataType, task.options)
                            ? `Limited to ${(task.options || []).length} uploads`
                            : 'Unlimited uploads unless you add slots'}
                        </span>
                      </Tooltip>
                    </div>
                  )}
                </Space>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ReactiveMaintenancePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState<string>('');
  const [isCreateWorkModalOpen, setIsCreateWorkModalOpen] = useState(false);
  const [selectedWork, setSelectedWork] = useState<ServiceWork | null>(null);
  const [worksData, setWorksData] = useState<ServiceWork[]>(serviceWorksData);
  const [createWorkForm] = Form.useForm();
  const [selectedTemplate, setSelectedTemplate] = useState<MockTemplate>({ templateId: '', templateTitle: '' } as any as MockTemplate);
  const [localTasks, setLocalTasks] = useState<CreateWorkTaskItem[]>([]);
  const taskListEndRef = React.useRef<HTMLDivElement>(null);
  const createWorkRightColRef = React.useRef<HTMLDivElement>(null);
  const taskSensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  React.useEffect(() => {
    if (isCreateWorkModalOpen) {
      if (selectedTemplate.templateId) {
        setLocalTasks(getTemplateTasks(selectedTemplate));
      } else {
        setLocalTasks([]);
      }
    } else {
      setSelectedTemplate({ templateId: '', templateTitle: '' } as any as MockTemplate);
      setLocalTasks([]);
    }
  }, [selectedTemplate, isCreateWorkModalOpen]);

  const handleTemplateSelect = (templateId: string) => {
    const template = WORK_MOCK_TEMPLATES.find((item) => item.templateId === templateId);
    if (!template) return;

    setSelectedTemplate(template);
    createWorkForm.setFieldValue('template', templateId);
  };

  const scrollToNewTask = () => {
    setTimeout(() => {
      taskListEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const handleAddTaskClick = () => {
    const newId = `newTask-${Date.now()}`;
    setLocalTasks(prev => [...prev, {
      id: newId,
      description: 'New Task',
      dataType: 'text',
      required: true
    }]);
    scrollToNewTask();
  };

  const handleUpdateCreateWorkTask = (id: string, updates: Partial<CreateWorkTaskItem>) => {
    setLocalTasks(prev => prev.map(task => (task.id === id ? { ...task, ...updates } : task)));
  };

  const handleDeleteCreateWorkTask = (id: string) => {
    setLocalTasks(prev => prev.filter(task => task.id !== id));
  };

  const handleDuplicateCreateWorkTask = (task: CreateWorkTaskItem) => {
    const newId = `newTask-${Date.now()}`;
    setLocalTasks(prev => {
      const index = prev.findIndex(item => item.id === task.id);
      const duplicate: CreateWorkTaskItem = {
        ...task,
        id: newId,
        description: `${task.description || 'New Task'} (copy)`,
        options: task.options ? [...task.options] : undefined
      };
      if (index < 0) return [...prev, duplicate];
      const next = [...prev];
      next.splice(index + 1, 0, duplicate);
      return next;
    });
  };

  const handleCreateWorkTaskDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setLocalTasks(prev => {
      const oldIndex = prev.findIndex(task => task.id === active.id);
      const newIndex = prev.findIndex(task => task.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  const handleSwapClick = () => {
      };

  const [showAllChargerPmWorks, setShowAllChargerPmWorks] = useState(false);
  const [showAllStationPmWorks, setShowAllStationPmWorks] = useState(false);
  const [showCombinedWorks, setShowCombinedWorks] = useState(false);
  const [linkedWorkIds, setLinkedWorkIds] = useState<string[]>([]);
  const [isIssueWorkModalVisible, setIsIssueWorkModalVisible] = useState(false);
  const [selectedIssueWork, setSelectedIssueWork] = useState<ScheduledPmWork | null>(null);
  const [activeCard, setActiveCard] = useState<string>('All');
  const [editingWork, setEditingWork] = useState<ServiceWork | null>(null);
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const selectedChargingStation = Form.useWatch('chargingStation', createWorkForm);

  const chargingStationTreeData = useMemo(() => {
    const stationMap = new Map();

    serviceWorksData.forEach((work, index) => {
      const parts = work.location.split(' - ');
      const station = parts[0] || 'Unknown Station';
      // Use a consistent fake CPID derived from the work ID or just use random but stable
      const cpId = `CP${String(parseInt(work.id, 10) * 123456).padStart(8, '0')}`;

      if (!stationMap.has(station)) {
        stationMap.set(station, {
          title: station,
          key: station,
          value: station,
          children: new Map()
        });
      }

      const stationNode = stationMap.get(station);

      if (!stationNode.children.has(cpId)) {
        stationNode.children.set(cpId, {
          title: cpId,
          key: cpId,
          value: `${station}_${cpId}`
        });
      }
    });

    return Array.from(stationMap.values()).map(station => ({
      ...station,
      children: Array.from(station.children.values())
    }));
  }, []);

  // Filter data based on search, priority, and active card
  const filteredData = useMemo(() => {
    let filtered = worksData;

    // Filter by Active Card
    if (activeCard !== 'All') {
      if (activeCard === 'Unassigned') filtered = filtered.filter(w => w.stage === 'unassigned');
      if (activeCard === 'Assigned') filtered = filtered.filter(w => w.stage === 'assigned' || (w.status === 'in-progress' && w.progress > 0 && w.progress < 10 && w.stage !== 'working'));
      if (activeCard === 'Working') filtered = filtered.filter(w => w.stage === 'working');
      if (activeCard === 'Under Review' || activeCard === 'Under review') filtered = filtered.filter(w => w.stage === 'in-review');
      if (activeCard === 'Completed') filtered = filtered.filter(w => w.stage === 'completed');
    }

    // Search filter
    if (searchValue) {
      filtered = filtered.filter(work =>
        work.state.toLowerCase().includes(searchValue.toLowerCase()) ||
        work.lead.toLowerCase().includes(searchValue.toLowerCase()) ||
        (work.assignee || '').toLowerCase().includes(searchValue.toLowerCase()) ||
        work.createdBy.toLowerCase().includes(searchValue.toLowerCase()) ||
        work.assignedBy.toLowerCase().includes(searchValue.toLowerCase()) ||
        work.title.toLowerCase().includes(searchValue.toLowerCase()) ||
        work.workId.toLowerCase().includes(searchValue.toLowerCase()) ||
        work.description.toLowerCase().includes(searchValue.toLowerCase()) ||
        work.location.toLowerCase().includes(searchValue.toLowerCase())
      );
    }

    return filtered;
  }, [searchValue, activeCard, worksData]);

  const pmScheduleWindow = useMemo(() => ({
    start: dayjs().startOf('day'),
    end: dayjs().add(1, 'month').endOf('day')
  }), []);

  const isPmWorkInNextMonth = (work: ScheduledPmWork) => {
    const dueDate = dayjs(work.maintenanceDue);
    return !dueDate.isBefore(pmScheduleWindow.start) && !dueDate.isAfter(pmScheduleWindow.end);
  };

  const sortPmWorksByDueDate = (works: ScheduledPmWork[]) => (
    [...works].sort((a, b) => dayjs(a.maintenanceDue).valueOf() - dayjs(b.maintenanceDue).valueOf())
  );

  const stationPmWorks = useMemo(() => {
    if (!selectedChargingStation) {
      return [];
    }

    const allStations = Array.from(new Set(scheduledPmWorksData.map((w) => w.stationName)));
    const selectedIndex = allStations.indexOf(selectedChargingStation);
    const nearbyStations = [
      selectedChargingStation,
      allStations[(selectedIndex + 1) % allStations.length],
      allStations[(selectedIndex + 2) % allStations.length],
    ].filter(Boolean);

    return sortPmWorksByDueDate(
      scheduledPmWorksData.filter((work) => nearbyStations.includes(work.stationName))
    );
  }, [selectedChargingStation]);

  const handleCloseCreateWorkModal = () => {
    setIsCreateWorkModalOpen(false);
    setEditingWork(null);
    setShowAllChargerPmWorks(false);
    setShowAllStationPmWorks(false);
    setShowCombinedWorks(false);
    setLinkedWorkIds([]);
    createWorkForm.resetFields();
  };

  const handleIssuePmWork = (work: ScheduledPmWork) => {
    setSelectedIssueWork(work);
    setIsIssueWorkModalVisible(true);
    setIsCreateWorkModalOpen(false);
  };

  const handleIssueWorkConfirm = (formData: any) => {
    console.log('Issue PM work from Reactive Maintenance:', formData);
    setIsIssueWorkModalVisible(false);
    setSelectedIssueWork(null);
  };

  const handleIssueWorkClose = () => {
    setIsIssueWorkModalVisible(false);
    setSelectedIssueWork(null);
  };

  const renderPmScheduleSection = (
    title: string,
    works: ScheduledPmWork[],
    showAll: boolean,
    onToggleShowAll: () => void,
    emptyScopeText: string
  ) => {
    const nextMonthWorks = works.filter(isPmWorkInNextMonth);
    const visibleWorks = showAll ? works : nextMonthWorks;
    const hasMoreScheduledWorks = works.length > nextMonthWorks.length;

    return (
      <div className="pm-schedule-section">
        <div className="pm-schedule-section-header">
          <div>
            <div className="pm-schedule-section-title">{title}</div>
            <div className="pm-schedule-section-subtitle">
              {showAll ? `${works.length} scheduled work${works.length !== 1 ? 's' : ''}` : `${nextMonthWorks.length} scheduled in the next month`}
            </div>
          </div>
          {hasMoreScheduledWorks && (
            <Button type="link" size="small" onClick={onToggleShowAll}>
              {showAll ? 'Show next month' : 'See more'}
            </Button>
          )}
        </div>

        {visibleWorks.length === 0 ? (
          <div className="pm-schedule-empty">
            {works.length === 0 ? emptyScopeText : 'No PM works scheduled in the next month.'}
          </div>
        ) : (
          <div className="pm-schedule-list">
            {visibleWorks.map((work) => (
              <div key={`${title}-${work.id}`} className="pm-schedule-item">
                <div className="pm-schedule-item-main">
                  <div className="pm-schedule-item-title">{work.workTitle}</div>
                  <div className="pm-schedule-item-meta">
                    <span>{work.id}</span>
                    <span>{work.stationName}</span>
                    <span>{work.cpId || '-'}</span>
                    <span>{work.charger}</span>
                  </div>
                  <div className="pm-schedule-item-meta">
                    <span>Due {dayjs(work.maintenanceDue).format('D MMM YYYY')}</span>
                    <span>Assignee {work.assignee}</span>
                  </div>
                </div>
                <div className="pm-schedule-item-actions">
                  <Tag color={work.status === 'UnAssigned' ? 'default' : work.status === 'Completed' ? 'green' : 'blue'}>
                    {work.status}
                  </Tag>
                  <Button
                    type="primary"
                    size="small"
                    onClick={() => handleIssuePmWork(work)}
                    style={{
                      backgroundColor: colors.primary.main,
                      borderColor: colors.primary.main
                    }}
                  >
                    Issue work
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Stage configuration for Kanban view
  const stageOrder: WorkStage[] = ['unassigned', 'assigned', 'accepted', 'working', 'in-review', 'completed'];
  const stageLabels: Record<WorkStage, string> = {
    unassigned: 'Unassigned',
    assigned: 'Assigned',
    accepted: 'Accepted',
    working: 'Working',
    'in-review': 'In Review',
    completed: 'Completed'
  };

  // Group tasks by stage for Kanban view
  const tasksByStage = useMemo(() => {
    return filteredData.reduce((acc, work) => {
      if (!acc[work.stage]) {
        acc[work.stage] = [];
      }
      acc[work.stage].push(work);
      return acc;
    }, {} as Record<WorkStage, ServiceWork[]>);
  }, [filteredData]);

  // Helper functions
  const getStageColor = (stage: WorkStage) => {
    switch (stage) {
      case 'unassigned': return '#f0f0f0';
      case 'assigned': return '#e6f7ff';
      case 'accepted': return '#e6fffb';
      case 'working': return '#fff7e6';
      case 'in-review': return '#f9f0ff';
      case 'completed': return '#f6ffed';
      default: return '#f0f0f0';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'blue';
      case 'medium': return 'green';
      case 'high': return 'orange';
      case 'urgent': return 'red';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'not-started': return 'default';
      case 'in-progress': return 'blue';
      case 'completed': return 'green';
      case 'delayed': return 'red';
      default: return 'default';
    }
  };

  // Task update handler for WorkKanbanView (WorkDetails.Task)
  const handleWorkTaskUpdate = (taskId: string, updates: Partial<WorkTask>) => {
    // In a real app, this would update the backend
    console.log('Update work task:', taskId, updates);
    message.success('Work task updated successfully');
  };

  // Task move handler
  const handleTaskMove = (taskId: string, newStage: WorkStage) => {
    // In a real app, this would update the backend
    console.log('Move task:', taskId, 'to stage:', newStage);
    message.success('Task moved successfully');
  };


  // Handle create work
  const handleCreateWork = (values: any) => {
    console.log('Create work:', values);
    message.success('Service work created successfully.');
    handleCloseCreateWorkModal();

    // Generate a new work ID
    const newWorkId = `SW${String(serviceWorksData.length + 1).padStart(3, '0')} `;

    // Navigation to /work-details removed as the page has been deleted
    console.log('Would navigate to work details for:', newWorkId, values);
  };

  const handleWorkCardClick = (work: ServiceWork) => {
    setSelectedWork(work);
  };

  const handleWorkStatusChange = (workId: string, stage: WorkStage) => {
    const applyStage = (work: ServiceWork): ServiceWork => ({
      ...work,
      stage,
      status:
        stage === 'completed'
          ? 'completed'
          : stage === 'unassigned'
            ? 'not-started'
            : 'in-progress',
      completed: stage === 'completed',
      updatedAt: new Date().toISOString()
    });

    setWorksData((prev) =>
      prev.map((work) =>
        work.workId === workId || work.id === workId ? applyStage(work) : work
      )
    );
    setSelectedWork((prev) =>
      prev && (prev.workId === workId || prev.id === workId) ? applyStage(prev) : prev
    );
  };

  const handleTaskCardClick = (task: WorkTask) => {
    console.log('handleTaskCardClick called with task:', task);
    // Convert Task to ServiceWork format
    const work: ServiceWork = {
      key: task.id,
      id: task.id,
      workId: task.id,
      title: task.title,
      description: task.description || '',
      template: 'Service Template', // Default template
      stage: task.stage as WorkStage,
      state: 'Karnataka',
      lead: task.assignee || '',
      createdBy: 'System',
      assignedBy: task.assignee ? 'System' : '',
      priority: task.priority,
      status: task.status,
      owner: task.assignee || '',
      members: task.assignee ? [task.assignee] : [],
      scheduledDate: task.dueDate || '',
      createdDate: task.createdAt || '',
      location: 'Service Location', // Default location
      progress: task.progress || 0,
      estimatedHours: task.estimatedHours || 0,
      actualHours: task.actualHours || 0,
      completed: task.completed || false,
      createdAt: task.createdAt || '',
      updatedAt: task.updatedAt || '',
      assignee: task.assignee || '',
      dueDate: task.dueDate || ''
    };
    console.log('Converted work object:', work);
    handleWorkCardClick(work);
  };

  // Table columns
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const columns = [
    {
      title: 'Work ID',
      dataIndex: 'workId',
      key: 'workId',
      width: 100,
      sorter: (a: ServiceWork, b: ServiceWork) => a.workId.localeCompare(b.workId),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search work ID"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              size="small"
              style={{
                width: 90,
                backgroundColor: colors.primary.main,
                borderColor: colors.primary.main
              }}
            >
              Search
            </Button>
            <Button onClick={() => { clearFilters(); confirm() }} size="small" style={{ width: 90 }}>Reset</Button>
          </div>
        </div >
      ),
      onFilter: (value: any, record: ServiceWork) => record.workId.toLowerCase().includes(value.toLowerCase()),
      render: (text: string, record: ServiceWork) => (
        <Button
          type="link"
          onClick={() => navigate('/work-details/' + record.workId, { state: { workData: record } })}
          style={{ padding: 0, fontWeight: 500, color: '#E23151' }}
        >
          {text}
        </Button>
      ),
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      width: 250,
      ellipsis: true,
      sorter: (a: ServiceWork, b: ServiceWork) => a.title.localeCompare(b.title),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search title"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              size="small"
              style={{
                width: 90,
                backgroundColor: colors.primary.main,
                borderColor: colors.primary.main
              }}
            >
              Search
            </Button>
            <Button onClick={() => { clearFilters(); confirm() }} size="small" style={{ width: 90 }}>Reset</Button>
          </div>
        </div>
      ),
      onFilter: (value: any, record: ServiceWork) => record.title.toLowerCase().includes(value.toLowerCase()),
      render: (text: string) => (
        <div style={{ fontWeight: 500 }}>{text}</div>
      ),
    },
    {
      title: 'Template',
      dataIndex: 'template',
      key: 'template',
      width: 200,
      ellipsis: true,
      filters: [
        { text: 'Standard Service Template', value: 'Standard Service Template' },
        { text: 'Connector Service Template', value: 'Connector Service Template' },
        { text: 'Software Update Template', value: 'Software Update Template' },
        { text: 'Emergency Service Template', value: 'Emergency Service Template' },
      ],
      onFilter: (value: any, record: ServiceWork) => record.template === value,
      render: (text: string) => (
        <Tag color="blue">{text}</Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      fixed: 'right' as const,
      width: 120,
      filters: [
        { text: 'Unassigned', value: 'Unassigned' },
        { text: 'Assigned', value: 'Assigned' },
        { text: 'Working', value: 'Working' },
        { text: 'Completed', value: 'Completed' },
      ],
      onFilter: (value: any, record: ServiceWork) => record.status === value,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{status}</Tag>
      ),
    },

    {
      title: 'State',
      dataIndex: 'state',
      key: 'state',
      width: 130,
      ellipsis: true,
      filters: Array.from(new Set(serviceWorksData.map(w => w.state).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
      onFilter: (value: any, record: ServiceWork) => record.state === value,
      sorter: (a: ServiceWork, b: ServiceWork) => (a.state || '').localeCompare(b.state || ''),
      render: (state: string) => state || '-',
    },
    {
      title: 'Team Lead',
      dataIndex: 'lead',
      key: 'lead',
      width: 130,
      ellipsis: true,
      filters: Array.from(new Set(serviceWorksData.map(w => w.lead).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
      onFilter: (value: any, record: ServiceWork) => record.lead === value,
      sorter: (a: ServiceWork, b: ServiceWork) => (a.lead || '').localeCompare(b.lead || ''),
      render: (lead: string) => lead || '-',
    },
    {
      title: 'Assignee',
      dataIndex: 'assignee',
      key: 'assigneeCol',
      width: 130,
      ellipsis: true,
      filters: Array.from(new Set(serviceWorksData.map(w => w.assignee).filter(Boolean))).sort().map(name => ({ text: name as string, value: name as string })),
      onFilter: (value: any, record: ServiceWork) => record.assignee === value,
      sorter: (a: ServiceWork, b: ServiceWork) => (a.assignee || '').localeCompare(b.assignee || ''),
      render: (assignee: string) => assignee || '-',
    },
    {
      title: 'Created By',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 130,
      ellipsis: true,
      filters: Array.from(new Set(serviceWorksData.map(w => w.createdBy).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
      onFilter: (value: any, record: ServiceWork) => record.createdBy === value,
      sorter: (a: ServiceWork, b: ServiceWork) => (a.createdBy || '').localeCompare(b.createdBy || ''),
      render: (createdBy: string) => createdBy || '-',
    },
    {
      title: 'Assigned By',
      dataIndex: 'assignedBy',
      key: 'assignedBy',
      width: 130,
      ellipsis: true,
      filters: Array.from(new Set(serviceWorksData.map(w => w.assignedBy).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
      onFilter: (value: any, record: ServiceWork) => record.assignedBy === value,
      sorter: (a: ServiceWork, b: ServiceWork) => (a.assignedBy || '').localeCompare(b.assignedBy || ''),
      render: (assignedBy: string) => assignedBy || '-',
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      filters: [
        { text: 'Low', value: 'Low' },
        { text: 'Medium', value: 'Medium' },
        { text: 'High', value: 'High' },
        { text: 'Critical', value: 'Critical' },
      ],
      onFilter: (value: any, record: ServiceWork) => record.priority === value,
      render: (priority: string) => (
        <PriorityDisplay priority={priority} />
      ),
    },
    {
      title: 'Owner',
      dataIndex: 'owner',
      key: 'owner',
      width: 160,
      ellipsis: { showTitle: false },
      filters: [
        { text: 'John Smith', value: 'John Smith' },
        { text: 'Mike Wilson', value: 'Mike Wilson' },
        { text: 'David Brown', value: 'David Brown' },
        { text: 'Unassigned', value: '' },
      ],
      onFilter: (value: any, record: ServiceWork) => record.owner === value,
      render: (owner: string) => {
        if (!owner) {
          return <span>-</span>;
        }

        // Convert single owner to array format to match assignees styling
        const owners = [owner];
        const displayOwners = owners.slice(0, 3);
        const remainingCount = owners.length - 3;

        return (
          <span style={{ display: 'flex', flexWrap: 'nowrap', gap: '4px', alignItems: 'center', overflow: 'hidden' }}>
            {displayOwners.map((ownerName, index) => (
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
                {ownerName}
              </Tag>
            ))}
            {remainingCount > 0 && (
              <Tooltip
                title={
                  <div>
                    {owners.slice(3).map((ownerName, index) => (
                      <div key={index} style={{ fontSize: '12px', marginBottom: '2px' }}>
                        {ownerName}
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
      },
    },
    {
      title: 'Scheduled Date',
      dataIndex: 'scheduledDate',
      key: 'scheduledDate',
      width: 120,
      sorter: (a: ServiceWork, b: ServiceWork) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime(),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <DatePicker
            value={selectedKeys[0] ? dayjs(selectedKeys[0]) : null}
            onChange={(date) => setSelectedKeys(date ? [date.format('YYYY-MM-DD')] : [])}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              size="small"
              style={{
                width: 90,
                backgroundColor: colors.primary.main,
                borderColor: colors.primary.main
              }}
            >
              Search
            </Button>
            <Button onClick={() => { clearFilters(); confirm() }} size="small" style={{ width: 90 }}>Reset</Button>
          </div>
        </div>
      ),
      onFilter: (value: any, record: ServiceWork) => record.scheduledDate === value,
      render: (date: string) => (
        <span>{dayjs(date).format('D MMM YYYY')}</span>
      ),
    },
    {
      title: 'Progress',
      dataIndex: 'progress',
      key: 'progress',
      width: 100,
      ellipsis: { showTitle: false },
      sorter: (a: any, b: any) => (a.progress || 0) - (b.progress || 0),
      sortDirections: ['ascend', 'descend'] as any[],
      render: (_: any, record: any) => {
        const progressPercent = record.progress || 0;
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
            <span style={{ fontSize: '13px', marginLeft: '4px' }}>{progressPercent}%</span>
          </span>
        );
      },
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
      width: 150,
      ellipsis: true,
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search location"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              size="small"
              style={{
                width: 90,
                backgroundColor: colors.primary.main,
                borderColor: colors.primary.main
              }}
            >
              Search
            </Button>
            <Button onClick={() => { clearFilters(); confirm() }} size="small" style={{ width: 90 }}>Reset</Button>
          </div>
        </div>
      ),
      onFilter: (value: any, record: ServiceWork) => record.location.toLowerCase().includes(value.toLowerCase()),
      render: (location: string) => (
        <span>{location}</span>
      ),
    },

  ];

  const getPriorityRender = (priority: string) => {
    let text = priority;
    let label = '';
    let svg = null;
    
    if (priority === 'urgent' || priority === 'high') {
      label = priority === 'urgent' ? '1' : '2';
      text = priority === 'urgent' ? 'Highest' : 'High';
      const color = priority === 'urgent' ? '#f5222d' : '#ff4d4f';
      svg = (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L23 21H1L12 2Z" fill={color} />
          <text x="12" y="17" fill="white" fontSize="12" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">{label}</text>
        </svg>
      );
    } else if (priority === 'medium') {
      label = '3';
      text = 'Medium';
      svg = (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="11" fill="#faad14" />
          <text x="12" y="16.5" fill="white" fontSize="12" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">{label}</text>
        </svg>
      );
    } else {
      label = priority === 'low' ? '4' : '5';
      text = priority === 'low' ? 'Low' : 'Lowest';
      svg = (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1 3H23L12 22L1 3Z" fill="#52c41a" />
          <text x="12" y="13.5" fill="white" fontSize="12" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">{label}</text>
        </svg>
      );
    }

    return (
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '8px', whiteSpace: 'nowrap', width: '100%' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          {svg}
        </span>
        <span className="priority-text">{text}</span>
      </span>
    );
  };

  const getAge = (createdDate: string) => {
    const diff = Math.max(0, dayjs().diff(dayjs(createdDate), 'day'));
    return `${diff}d`;
  };

  const getScheduledRange = (start: string, end?: string) => {
    const startDate = dayjs(start).format('DD MMM YYYY');
    const endDate = end ? dayjs(end).format('DD MMM YYYY') : startDate;
    return `${startDate} - ${endDate}`;
  };

  // New Summary Cards Data
  const summaryCards = [
    { key: 'All', label: 'All', count: worksData.length },
    { key: 'Unassigned', label: 'Unassigned', count: worksData.filter(w => w.stage === 'unassigned').length },
    { key: 'Assigned', label: 'Assigned', count: worksData.filter(w => w.stage === 'assigned' || (w.status === 'in-progress' && w.progress > 0 && w.progress < 10 && w.stage !== 'working')).length },
    { key: 'Accepted', label: 'Accepted', count: worksData.filter(w => w.stage === 'accepted').length },
    { key: 'Working', label: 'Working', count: worksData.filter(w => w.stage === 'working').length },
    { key: 'Under Review', label: 'Under Review', count: worksData.filter(w => w.stage === 'in-review').length },
    { key: 'Completed', label: 'Completed', count: worksData.filter(w => w.stage === 'completed').length },
  ];

  // Table columns mimicking screenshot

  const makeModelTreeData = useMemo(() => {
    const makeMap = new Map()

    serviceWorksData.forEach(task => {
      const parts = (task.charger || '').split(' ');
      const make = parts[0] || 'Unknown';
      const model = parts.slice(1).join(' ') || 'Unknown';
      const makeModelKey = `${make}_${model}`

      if (!makeMap.has(make)) {
        makeMap.set(make, {
          text: make,
          value: make,
          children: new Map()
        })
      }

      const makeNode = makeMap.get(make)

      if (!makeNode.children.has(model)) {
        makeNode.children.set(model, {
          text: model,
          value: makeModelKey
        })
      }
    })

    return Array.from(makeMap.values()).map(make => ({
      ...make,
      children: Array.from(make.children.values())
    }))
  }, [serviceWorksData])

  const typePowerTreeData = useMemo(() => {
    const typeMap = new Map()

    serviceWorksData.forEach(task => {
      const type = task.typePower || 'Unknown';
      // simplified tree logic for Type and Power
      if (!typeMap.has(type)) {
        typeMap.set(type, {
          text: type,
          value: type,
        })
      }
    })

    return Array.from(typeMap.values())
  }, [serviceWorksData])


const WORK_AGE_SLIDER_MIN = 0;
const WORK_AGE_SLIDER_MAX = 90;

const matchesWorkAgeRange = (days: number, value: any): boolean => {
  if (!value) return true;
  const min = value.min !== '' && value.min !== undefined ? Number(value.min) : WORK_AGE_SLIDER_MIN;
  const max = value.max !== '' && value.max !== undefined ? Number(value.max) : WORK_AGE_SLIDER_MAX;
  if (
    Number.isNaN(min) ||
    Number.isNaN(max) ||
    (min === WORK_AGE_SLIDER_MIN && max === WORK_AGE_SLIDER_MAX)
  ) {
    return true;
  }
  return days >= min && days <= max;
};

const NumberFilterDropdown = ({ setSelectedKeys, selectedKeys, confirm, clearFilters, title }: any) => {
  const selected = selectedKeys?.[0];
  const [range, setRange] = React.useState<[number, number]>([
    typeof selected?.min === 'number' ? selected.min : WORK_AGE_SLIDER_MIN,
    typeof selected?.max === 'number' ? selected.max : WORK_AGE_SLIDER_MAX,
  ]);

  const handleSearch = () => {
    setSelectedKeys([{ min: range[0], max: range[1] }]);
    confirm();
  };

  const handleReset = () => {
    setRange([WORK_AGE_SLIDER_MIN, WORK_AGE_SLIDER_MAX]);
    clearFilters && clearFilters();
    setSelectedKeys([]);
    confirm();
  };

  return (
    <div style={{ padding: 16, width: 300 }}>
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
          {title || 'Work Age'} (Days):
        </label>
        <Slider
          range
          min={WORK_AGE_SLIDER_MIN}
          max={WORK_AGE_SLIDER_MAX}
          value={range}
          onChange={(value) => setRange(value as [number, number])}
          marks={{
            0: '0',
            30: '30',
            60: '60',
            90: '90'
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 12, color: '#666' }}>
          <span>{range[0]}d</span>
          <span>{range[1]}d</span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button
          type="primary"
          onClick={handleSearch}
          size="small"
          style={{ width: 90, backgroundColor: '#E23151', borderColor: '#E23151' }}
        >
          Filter
        </Button>
        <Button onClick={handleReset} size="small" style={{ width: 90 }}>
          Reset
        </Button>
      </div>
    </div>
  );
};

  const tableColumns = [

    {
      title: 'ID',
      dataIndex: 'workId',
      key: 'workId',
      width: 120,
      className: 'id-col',
      render: (text: string, record: ServiceWork) => (
        <span style={{ cursor: 'pointer', fontWeight: 500 }} onClick={() => navigate('/work-details/' + record.workId, { state: { workData: record } })}>
          {text.replace('SW0', 'WID:198')}
        </span>
      ),
    },
    {
      title: 'Charging station',
      key: 'station',
      width: 200,
      align: 'left' as const,
      ellipsis: true,
      sorter: (a: ServiceWork, b: ServiceWork) => a.location.localeCompare(b.location),
      filters: chargingStationTreeData,
      filterDropdown: (props: any) => (
        <CustomTreeFilterDropdown
          {...props}
          treeData={chargingStationTreeData}
          placeholder="Search stations"
        />
      ),
      onFilter: (value: any, record: ServiceWork) => {
        const selectedValue = String(value);
        const parts = record.location.split(' - ');
        const station = parts[0] || 'Unknown Station';
        const cpId = `CP${String(parseInt(record.id, 10) * 123456).padStart(8, '0')}`;
        
        if (selectedValue === station) {
          return true;
        }

        return selectedValue === `${station}_${cpId}`;
      },
      render: (_: any, record: ServiceWork) => {
        const parts = record.location.split(' - ');
        const stationName = parts[0] || 'Unknown Station';
        const cpid = `CP${String(parseInt(record.id, 10) * 123456).padStart(8, '0')}`; 
        return (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left', width: '100%' }}>
            <span style={{ fontSize: '13px', color: '#262626' }}>{`STN-DEL-005 ${stationName}`}</span>
            <span style={{ fontSize: '12px', color: '#e23151' }}>{cpid}</span>
          </div>
        );
      },
    },
    {
      title: 'Charger Details',
      dataIndex: 'charger',
      key: 'charger',
      width: 150,
      ellipsis: true,
      sorter: (a: ServiceWork, b: ServiceWork) => (a.charger || '').localeCompare(b.charger || ''),
      filters: makeModelTreeData,
      filterDropdown: (props: any) => (
        <CustomTreeFilterDropdown
          {...props}
          treeData={makeModelTreeData}
          placeholder="Search make & model"
        />
      ),
      onFilter: (value: any, record: ServiceWork) => {
        const parts = (record.charger || '').split(' ');
        const make = parts[0] || 'Unknown';
        const model = parts.slice(1).join(' ') || 'Unknown';
        if (value === make) return true;
        return value === `${make}_${model}`;
      },
      render: (text: string) => <span style={{ fontSize: '13px' }}>{text || '-'}</span>
    },
    {
      title: 'Type | Power',
      dataIndex: 'typePower',
      key: 'typePower',

      sorter: (a: ServiceWork, b: ServiceWork) => (a.typePower || '').localeCompare(b.typePower || ''),
      width: 120,
      filters: typePowerTreeData,
      onFilter: (value: any, record: ServiceWork) => record.typePower === value,
      render: (text: string) => <span style={{ fontSize: '13px' }}>{text || '-'}</span>
    },
    {
      title: 'Work Name',
      dataIndex: 'title',
      key: 'title',

      sorter: (a: ServiceWork, b: ServiceWork) => (a.title || '').localeCompare(b.title || ''),
      ellipsis: true,
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search work name"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
            <Button onClick={() => { clearFilters(); confirm() }} size="small" style={{ width: 90 }}>Reset</Button>
          </div>
        </div>
      ),
      onFilter: (value: any, record: ServiceWork) => record.title.toLowerCase().includes(String(value).toLowerCase()),
      render: (text: string) => (
        <span style={{ fontSize: '13px', color: '#262626' }}>{text}</span>
      )
    },
    {
      title: 'Assignees',

      sorter: (a: ServiceWork, b: ServiceWork) => (a.lead || '').localeCompare(b.lead || ''),
      key: 'assigneeCol',
      width: 350,
      ellipsis: true,
      filters: Array.from(new Set(serviceWorksData.flatMap(w => [w.lead, ...(w.members || [])]).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
      filterMultiple: true,
      onFilter: (value: any, record: ServiceWork) => record.lead === value || (record.members || []).includes(String(value)),
      render: (_: any, record: ServiceWork) => {
        const lead = record.lead;
        const members = record.members || [];
        const allAssignees = lead ? [lead, ...members.filter(m => m !== lead)] : members;
        
        if (allAssignees.length === 0) return <span>-</span>;

        const displayMembers = allAssignees.slice(0, 2);
        const remainingCount = allAssignees.length - displayMembers.length;

        return (
          <span style={{ display: 'flex', flexWrap: 'nowrap', gap: '4px', alignItems: 'center', overflow: 'hidden' }}>
            {displayMembers.map((member, index) => {
              const isLead = lead && member === lead;
              return (
                <Tag
                  key={index}
                  style={{
                    margin: 0,
                    fontSize: '13px',
                    padding: '2px 6px',
                    height: '20px',
                    lineHeight: '16px',
                    backgroundColor: isLead ? '#1890ff' : '#e6f7ff',
                    color: isLead ? '#ffffff' : '#1890ff',
                    border: isLead ? '1px solid #1890ff' : '1px solid #91d5ff',
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: isLead ? '120px' : '80px'
                  }}
                >
                  {member}
                </Tag>
              );
            })}
            {remainingCount > 0 && (
              <Tooltip
                title={
                  <div>
                    {allAssignees.slice(2).map((member, index) => (
                      <div key={index} style={{ fontSize: '12px', marginBottom: '2px' }}>
                         {member}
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
      },
    },
    {
      title: 'Approvers',
      dataIndex: 'approvers',
      key: 'approvers',

      sorter: (a: ServiceWork, b: ServiceWork) => { const aFirst = a.approvers?.[0] || 'Alex Manager'; const bFirst = b.approvers?.[0] || 'Alex Manager'; return aFirst.localeCompare(bFirst); },
      filters: Array.from(new Set(serviceWorksData.flatMap(t => t.approvers || ['Alex Manager', 'Sam Reviewer']))).filter(Boolean).sort().map(name => ({ text: name, value: name })),
      filterMultiple: true,
      onFilter: (value: boolean | React.Key, record: ServiceWork) => {
        const approvers = record.approvers?.length ? record.approvers : ['Alex Manager', 'Sam Reviewer'];
        return approvers.includes(String(value));
      },
      width: 250,
      ellipsis: true,
      render: (approvers: string[], record: ServiceWork) => {
        let uniqueApprovers = approvers || [];
        if (uniqueApprovers.length === 0) {
          uniqueApprovers = ['Alex Manager', 'Sam Reviewer'];
        }

        const displayMembers = uniqueApprovers.slice(0, 2);
        const remainingCount = uniqueApprovers.length - displayMembers.length;

        return (
          <span style={{ display: 'flex', flexWrap: 'nowrap', gap: '4px', alignItems: 'center', overflow: 'hidden' }}>
            {displayMembers.map((member, index) => {
              const isPrimary = index === 0;
              return (
                <Tag
                  key={index}
                  style={{
                    margin: 0,
                    fontSize: '13px',
                    padding: '2px 6px',
                    height: '20px',
                    lineHeight: '16px',
                    backgroundColor: isPrimary ? '#1890ff' : '#e6f7ff',
                    color: isPrimary ? '#ffffff' : '#1890ff',
                    border: isPrimary ? '1px solid #1890ff' : '1px solid #91d5ff',
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: isPrimary ? '120px' : '120px'
                  }}
                >
                  {member}
                </Tag>
              );
            })}
            {remainingCount > 0 && (
              <Tooltip
                title={
                  <div>
                    {uniqueApprovers.slice(2).map((member, index) => (
                      <div key={index} style={{ fontSize: '12px', marginBottom: '2px' }}>
                        {member}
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
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',

      sorter: (a: ServiceWork, b: ServiceWork) => { const pMap: any = { lowest: 1, low: 2, medium: 3, high: 4, urgent: 5 }; return (pMap[a.priority] || 0) - (pMap[b.priority] || 0); },
      width: 130,
      align: 'left' as const,
      filters: [
        { text: 'Highest', value: 'urgent' },
        { text: 'High', value: 'high' },
        { text: 'Medium', value: 'medium' },
        { text: 'Low', value: 'low' },
        { text: 'Lowest', value: 'lowest' },
      ],
      onFilter: (value: any, record: ServiceWork) => record.priority === value,
      render: (text: string) => getPriorityRender(text),
    },
    {
      title: 'State',
      dataIndex: 'state',
      key: 'state',
      width: 130,
      ellipsis: true,
      filters: Array.from(new Set(serviceWorksData.map(w => w.state).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
      onFilter: (value: any, record: ServiceWork) => record.state === value,
      sorter: (a: ServiceWork, b: ServiceWork) => (a.state || '').localeCompare(b.state || ''),
      render: (state: string) => <span style={{ fontSize: '13px' }}>{state || '-'}</span>,
    },
    {
      title: 'Scheduled date',
      dataIndex: 'scheduledDate',
      key: 'scheduledDate',
      width: 120,
      sorter: (a: ServiceWork, b: ServiceWork) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime(),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <DatePicker.RangePicker
            onChange={(dates) => {
              if (dates && dates[0] && dates[1]) {
                setSelectedKeys([`${dates[0].format('YYYY-MM-DD')},${dates[1].format('YYYY-MM-DD')}`])
              } else {
                setSelectedKeys([])
              }
            }}
            style={{ marginBottom: 8, display: 'flex' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
            <Button onClick={() => { clearFilters(); confirm() }} size="small" style={{ width: 90 }}>Reset</Button>
          </div>
        </div>
      ),
      onFilter: (value: any, record: ServiceWork) => {
        if (!record.scheduledDate) return false;
        const [start, end] = String(value).split(',');
        const recordDate = dayjs(record.scheduledDate);
        return recordDate.isAfter(dayjs(start).startOf('day')) && recordDate.isBefore(dayjs(end).endOf('day'));
      },
      render: (date: string) => (
        <span style={{ fontSize: '13px' }}>{date ? dayjs(date).format('D MMM YYYY') : '-'}</span>
      ),
    },
    {
      title: 'Schedule start deviation',
      dataIndex: 'scheduledStartDeviation',
      key: 'scheduledStartDeviation',

      sorter: (a: ServiceWork, b: ServiceWork) => { const getDev = (record: ServiceWork) => dayjs(record.scheduledDate || record.createdDate).startOf('day').diff(dayjs().startOf('day'), 'day'); return getDev(a) - getDev(b); },
      width: 160,
      filters: [
        { text: 'Delayed', value: 'Delayed' },
        { text: 'Ahead', value: 'Ahead' },
        { text: 'On-Time', value: 'On-Time' }
      ],
      onFilter: (value: any, record: ServiceWork) => {
        const schedDate = record.scheduledDate || record.createdDate;
        if (!schedDate) return false;
        const deviationDays = dayjs(schedDate).startOf('day').diff(dayjs().startOf('day'), 'day');
        const deviationStatus = deviationDays < 0 ? 'Delayed' : deviationDays > 0 ? 'Ahead' : 'On-Time';
        return deviationStatus === String(value);
      },
      render: (_: any, record: ServiceWork) => {
        const schedDate = record.scheduledDate || record.createdDate;
        if (!schedDate) return <span style={{ fontSize: '13px' }}>-</span>;
        const deviationDays = dayjs(schedDate).startOf('day').diff(dayjs().startOf('day'), 'day');
        if (deviationDays < 0) {
          return <span style={{ color: '#E23151', fontWeight: 500, fontSize: '13px' }}>Delayed ({Math.abs(deviationDays)}d)</span>;
        } else if (deviationDays > 0) {
          return <span style={{ color: '#52c41a', fontSize: '13px' }}>Ahead ({deviationDays}d)</span>;
        }
        return <span style={{ color: '#1890ff', fontSize: '13px' }}>On-Time</span>;
      }
    },
    {
      title: 'Total work age',
      dataIndex: 'workAge',
      key: 'workAge',

      sorter: (a: ServiceWork, b: ServiceWork) => parseInt(String(a.workAge || '0')) - parseInt(String(b.workAge || '0')),
      filterDropdown: (props: any) => <NumberFilterDropdown {...props} title="Total Work Age" />,
      onFilter: (value: any, record: ServiceWork) => {
        const days = parseInt(String(record.workAge || '0'));
        return matchesWorkAgeRange(days, value);
      },
      width: 120,
      render: (text: string | number, record: ServiceWork) => <span style={{ fontSize: '13px' }}>{text || getAge(record.createdDate)}</span>
    },
    {
      title: 'Assigned work age',
      dataIndex: 'assignedWorkAge',
      key: 'assignedWorkAge',

      sorter: (a: ServiceWork, b: ServiceWork) => parseInt(String(a.assignedWorkAge || '0')) - parseInt(String(b.assignedWorkAge || '0')),
      filterDropdown: (props: any) => <NumberFilterDropdown {...props} title="Assigned Work Age" />,
      onFilter: (value: any, record: ServiceWork) => {
        const days = parseInt(String(record.assignedWorkAge || '0'));
        return matchesWorkAgeRange(days, value);
      },
      width: 140,
      render: (text: string | number) => <span style={{ fontSize: '13px' }}>{text || '-'}</span>
    },
    {
      title: 'Accepted work age',
      dataIndex: 'acceptedWorkAge',
      key: 'acceptedWorkAge',

      sorter: (a: ServiceWork, b: ServiceWork) => parseInt(String(a.acceptedWorkAge || '0')) - parseInt(String(b.acceptedWorkAge || '0')),
      filterDropdown: (props: any) => <NumberFilterDropdown {...props} title="Accepted Work Age" />,
      onFilter: (value: any, record: ServiceWork) => {
        const days = parseInt(String(record.acceptedWorkAge || '0'));
        return matchesWorkAgeRange(days, value);
      },
      width: 140,
      render: (text: string | number) => <span style={{ fontSize: '13px' }}>{text || '-'}</span>
    },
    {
      title: 'Working work age',
      dataIndex: 'workingWorkAge',
      key: 'workingWorkAge',

      sorter: (a: ServiceWork, b: ServiceWork) => parseInt(String(a.workingWorkAge || '0')) - parseInt(String(b.workingWorkAge || '0')),
      filterDropdown: (props: any) => <NumberFilterDropdown {...props} title="Working Work Age" />,
      onFilter: (value: any, record: ServiceWork) => {
        const days = parseInt(String(record.workingWorkAge || '0'));
        return matchesWorkAgeRange(days, value);
      },
      width: 140,
      render: (text: string | number) => <span style={{ fontSize: '13px' }}>{text || '-'}</span>
    },
    {
      title: 'Under review (Pri approver) work age',
      dataIndex: 'underReviewApprover1WorkAge',
      key: 'underReviewApprover1WorkAge',

      sorter: (a: ServiceWork, b: ServiceWork) => parseInt(String(a.underReviewApprover1WorkAge || '0')) - parseInt(String(b.underReviewApprover1WorkAge || '0')),
      filterDropdown: (props: any) => <NumberFilterDropdown {...props} title="Under Review (Pri approver)" />,
      onFilter: (value: any, record: ServiceWork) => {
        const days = parseInt(String(record.underReviewApprover1WorkAge || '0'));
        return matchesWorkAgeRange(days, value);
      },
      width: 230,
      render: (text: string | number) => <span style={{ fontSize: '13px' }}>{text || '-'}</span>
    },
    {
      title: 'Under review (Sec approver) work age',
      dataIndex: 'underReviewApprover2WorkAge',
      key: 'underReviewApprover2WorkAge',

      sorter: (a: ServiceWork, b: ServiceWork) => parseInt(String(a.underReviewApprover2WorkAge || '0')) - parseInt(String(b.underReviewApprover2WorkAge || '0')),
      filterDropdown: (props: any) => <NumberFilterDropdown {...props} title="Under Review (Sec approver)" />,
      onFilter: (value: any, record: ServiceWork) => {
        const days = parseInt(String(record.underReviewApprover2WorkAge || '0'));
        return matchesWorkAgeRange(days, value);
      },
      width: 230,
      render: (text: string | number) => <span style={{ fontSize: '13px' }}>{text || '-'}</span>
    },
    {
      title: 'Completed On',
      dataIndex: 'completedOn',
      key: 'completedOn',
      width: 120,
      sorter: (a: ServiceWork, b: ServiceWork) => new Date(a.completedOn || '').getTime() - new Date(b.completedOn || '').getTime(),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <DatePicker.RangePicker
            onChange={(dates) => {
              if (dates && dates[0] && dates[1]) {
                setSelectedKeys([`${dates[0].format('YYYY-MM-DD')},${dates[1].format('YYYY-MM-DD')}`])
              } else {
                setSelectedKeys([])
              }
            }}
            style={{ marginBottom: 8, display: 'flex' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
            <Button onClick={() => { clearFilters(); confirm() }} size="small" style={{ width: 90 }}>Reset</Button>
          </div>
        </div>
      ),
      onFilter: (value: any, record: ServiceWork) => {
        if (!record.completedOn) return false;
        const [start, end] = String(value).split(',');
        const recordDate = dayjs(record.completedOn);
        return recordDate.isAfter(dayjs(start).startOf('day')) && recordDate.isBefore(dayjs(end).endOf('day'));
      },
      render: (date: string) => <span style={{ fontSize: '13px' }}>{date ? dayjs(date).format('D MMM YYYY') : '-'}</span>
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      fixed: 'right' as const,

      sorter: (a: ServiceWork, b: ServiceWork) => (a.stage || '').localeCompare(b.stage || ''),
      filters: [
        { text: 'Requested', value: 'Requested' },
        { text: 'Unassigned', value: 'Unassigned' },
        { text: 'Assigned', value: 'Assigned' },
        { text: 'Accepted', value: 'Accepted' },
        { text: 'Working', value: 'Working' },
        { text: 'Under Review', value: 'Under Review' },
        { text: 'Completed', value: 'Completed' }
      ],
      onFilter: (value: boolean | React.Key, record: ServiceWork) =>
        (record.status || record.stage) === value,
      width: 120,
      render: (status: string, record: ServiceWork) => (
        <Tag color={getStatusColor(status || record.stage)}>{status || record.stage}</Tag>
      ),
    },
  ];

  return (
    <div className="reactive-maintenance-page">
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
            { title: 'Reactive Maintenance' }
          ]} 
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1>Reactive Maintenance</h1>
          </div>

          {/* Search Bar - Center aligned */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flex: 1,
            margin: '0 24px'
          }}>
            <CommonSearchInput
              placeholder="Search for work, assignees, locations..."
              value={searchValue}
              onChange={setSearchValue}
              maxWidth={300}
            />
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexShrink: 0 }}>
            <Button icon={<FontAwesomeIcon icon={faDownload} />} onClick={() => setExportModalVisible(true)}>Export</Button>
            <Button
              type="primary"
              size="middle"
              icon={<FontAwesomeIcon icon={faPlus} />}
              onClick={() => {
                setShowAllChargerPmWorks(false);
                setShowAllStationPmWorks(false);
                setIsCreateWorkModalOpen(true);
              }}
              style={{
                backgroundColor: '#e23151',
                borderColor: '#e23151',
                borderRadius: 4,
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              Create Service Work
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="page-content">
        {/* Summary Cards */}
        <div className="summary-cards-container">
          {summaryCards.map(card => (
            <div 
              key={card.key} 
              className={`summary-card ${activeCard === card.key ? 'active' : ''}`}
              onClick={() => setActiveCard(card.key)}
            >
              <span className="summary-card-title">{card.label}</span>
              <span className="summary-card-count">{card.count}</span>
            </div>
          ))}
        </div>

        {/* Table View */}
        <div className="table-panel">
           <Table
              className="projects-table"
              columns={tableColumns}
              dataSource={filteredData}
              rowKey="id"
              scroll={{ x: 850 }}
              tableLayout="fixed"
              style={{ borderRadius: 4, overflow: 'hidden' }}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                style: { padding: '16px 24px 16px 0' },
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
              }}
              onRow={(record) => ({
                onClick: () => handleWorkCardClick(record),
                className: 'clickable-row'
              })}
              locale={{
                emptyText: (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                    {searchValue ? `No work items found matching "${searchValue}"` : 'No work items found'}
                  </div>
                )
              }}
           />
        </div>
      </div>

      {/* Create Service Work Modal */}
      <Modal
        className="create-service-work-modal"
        title={
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '16px',
            fontWeight: 600,
            paddingRight: '40px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FontAwesomeIcon icon={faPlus} style={{ color: '#E23151', fontSize: '14px' }} />
              {editingWork ? 'Edit Service Work' : 'Create Service Work'}
            </div>
          </div>
        }
        open={isCreateWorkModalOpen}
        onCancel={handleCloseCreateWorkModal}
        footer={null}
        width={1350}
        style={{ top: 20 }}
        destroyOnHidden
        styles={{ body: { padding: '16px' } }}
      >
        <Form
          form={createWorkForm}
          layout="vertical"
          onFinish={handleCreateWork}
          requiredMark={false}
        >
          <div className="create-service-work-columns">
            {/* Left Column - Form Fields */}
            <div className="create-service-work-col-left">
              <div className="create-service-work-section-card" style={{ marginBottom: '8px' }}>
                <Form.Item
                  name="title"
                  label={<span>Work Title <span style={{ color: '#ff4d4f' }}>*</span></span>}
                  rules={[
                    { required: true, message: 'Please enter the work title.' },
                    { max: 100, message: 'Title cannot exceed 100 characters.' }
                  ]}
                  style={{ marginBottom: 8 }}
                >
                  <Input
                    placeholder="Enter work title (max 100 characters)"
                    maxLength={100}
                    suffix={<span style={{ color: '#999', fontSize: '12px' }}>
                      {createWorkForm.getFieldValue('title')?.length || 0} / 100
                    </span>}
                  />
                </Form.Item>

                <Form.Item
                  name="priority"
                  label={<span>Priority <span style={{ color: '#ff4d4f' }}>*</span></span>}
                  rules={[
                    { required: true, message: 'Please select priority.' }
                  ]}
                  style={{ marginBottom: 8 }}
                >
                  <Select placeholder="Choose priority">
                    <Option value="Low">Low</Option>
                    <Option value="Medium">Medium</Option>
                    <Option value="High">High</Option>
                    <Option value="Critical">Critical</Option>
                  </Select>
                </Form.Item>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <Form.Item
                    name="chargingStation"
                    label={<span>Charging Station <span style={{ color: '#ff4d4f' }}>*</span></span>}
                    rules={[
                      { required: true, message: 'Please select a charging station.' }
                    ]}
                    style={{ marginBottom: 8 }}
                  >
                    <Select placeholder="Choose charge station">
                      <Option value="Shell Recharge">Shell Recharge</Option>
                      <Option value="Tesco Extra">Tesco Extra</Option>
                      <Option value="Heathrow T5">Heathrow T5</Option>
                      <Option value="Moto Services">Moto Services</Option>
                      <Option value="Westfield">Westfield</Option>
                    </Select>
                  </Form.Item>
                  <Form.Item
                    name="chargePoint"
                    label="Charge Point"
                    style={{ marginBottom: 8 }}
                  >
                    <Select placeholder="Choose CPID">
                      <Option value="CP001">CP001</Option>
                      <Option value="CP002">CP002</Option>
                      <Option value="CP003">CP003</Option>
                      <Option value="CP004">CP004</Option>
                      <Option value="CP005">CP005</Option>
                    </Select>
                  </Form.Item>
                </div>
              </div>

              <div className="preventive-work-feature">
                {selectedChargingStation && !showCombinedWorks && (
                  <div className="preventive-work-feature-card">
                    <div className="preventive-work-feature-copy">
                      <div className="preventive-work-feature-title">Recommended preventive works available</div>
                      <div className="preventive-work-feature-meta">
                        {stationPmWorks.length} scheduled for {selectedChargingStation} and nearby stations (10km radius)
                      </div>
                    </div>
                    <Button 
                      type="primary" 
                      icon={<FontAwesomeIcon icon={faEye} />}
                      className="view-preventive-work-btn"
                      onClick={() => setShowCombinedWorks(true)}
                    >
                      View
                    </Button>
                  </div>
                )}
                
                {showCombinedWorks && (
                  <div className="preventive-work-ai-panel">
                    <div className="preventive-work-ai-header">
                      <div>
                        <h4>Preventive Works for Selected and Nearby Station(s)</h4>
                      </div>
                      <Button type="text" size="small" onClick={() => setShowCombinedWorks(false)}>
                        Hide
                      </Button>
                    </div>
                    <Table
                      className="preventive-work-ai-table"
                      dataSource={stationPmWorks.map(work => ({
                        key: work.id,
                        id: work.id,
                        title: work.workTitle,
                        date: work.maintenanceDue,
                        status: work.status,
                        assignee: work.assignee,
                        stationName: work.stationName,
                        cpId: work.cpId || '-',
                        workScope: work.workScope || (work.cpId ? 'Asset' : 'Station')
                      }))}
                      rowSelection={{
                        selectedRowKeys: linkedWorkIds,
                        onChange: (selectedRowKeys) => {
                          setLinkedWorkIds(selectedRowKeys.map(key => String(key)));
                        }
                      }}
                      pagination={{ pageSize: 5 }}
                      size="small"
                      columns={[
                        {
                          title: 'CPID',
                          dataIndex: 'cpId',
                          key: 'cpId',
                          render: (cpId: string) => (
                            <span style={{ color: cpId === '-' ? '#8c8c8c' : undefined }}>{cpId}</span>
                          )
                        },
                        { title: 'Station', dataIndex: 'stationName', key: 'stationName' },
                        { title: 'Work ID', dataIndex: 'id', key: 'id' },
                        { title: 'Title', dataIndex: 'title', key: 'title' },
                        { 
                          title: 'Date', 
                          dataIndex: 'date', 
                          key: 'date',
                          render: (date: string) => dayjs(date).format('D MMM YYYY')
                        },
                        {
                          title: 'Action',
                          key: 'action',
                          render: (_, record) => {
                            const isLinked = linkedWorkIds.includes(record.id);
                            return (
                              <Button
                                type={isLinked ? 'default' : 'primary'}
                                size="small"
                                onClick={() => {
                                  setLinkedWorkIds(prev => 
                                    prev.includes(record.id) 
                                      ? prev.filter(id => id !== record.id)
                                      : [...prev, record.id]
                                  );
                                }}
                                style={{
                                  backgroundColor: isLinked ? undefined : colors.primary.main,
                                  borderColor: isLinked ? undefined : colors.primary.main,
                                  color: isLinked ? colors.primary.main : undefined
                                }}
                              >
                                {isLinked ? 'Remove' : 'Include'}
                              </Button>
                            );
                          }
                        }
                      ]}
                    />
                    {linkedWorkIds.length > 0 && (
                      <div className="linked-work-summary">
                        <span style={{ color: colors.primary.main }}>{linkedWorkIds.join(', ')}</span> will be issued along with this service work based on the details entered in this modal.
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="create-service-work-section-card">
                <Form.Item
                  name="dateRange"
                  label={<span>Date Range <span style={{ color: '#ff4d4f' }}>*</span></span>}
                  rules={[
                    { required: true, message: 'Please select date range.' }
                  ]}
                  style={{ marginBottom: 8 }}
                >
                  <DatePicker.RangePicker
                    style={{ width: '100%' }}
                    placeholder={['Start date', 'End date']}
                  />
                </Form.Item>

                {/* Service Type (Hidden, Defaults to Internal) */}
                <Form.Item name="serviceType" initialValue="Internal" hidden>
                  <Input />
                </Form.Item>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <Form.Item
                    name="primaryApprover"
                    label="Primary Approver"
                    style={{ marginBottom: 8 }}
                  >
                    <Select placeholder="Choose primary approver" allowClear>
                      <Option value="Alex Turner">Alex Turner</Option>
                      <Option value="Sarah Johnson">Sarah Johnson</Option>
                      <Option value="Mike Wilson">Mike Wilson</Option>
                      <Option value="Manager Craig">Manager Craig</Option>
                      <Option value="David Lee">David Lee</Option>
                    </Select>
                  </Form.Item>
                  <Form.Item
                    name="secondaryApprover"
                    label="Secondary Approver"
                    style={{ marginBottom: 8 }}
                  >
                    <Select placeholder="Choose secondary approver" allowClear>
                      <Option value="Alex Turner">Alex Turner</Option>
                      <Option value="Sarah Johnson">Sarah Johnson</Option>
                      <Option value="Mike Wilson">Mike Wilson</Option>
                      <Option value="Manager Craig">Manager Craig</Option>
                      <Option value="David Lee">David Lee</Option>
                    </Select>
                  </Form.Item>
                  <Form.Item
                    name="teamLead"
                    label={<span>Team Lead <span style={{ color: '#ff4d4f' }}>*</span></span>}
                    rules={[
                      { required: true, message: 'Please select a team lead.' }
                    ]}
                    style={{ marginBottom: 8 }}
                  >
                    <Select placeholder="Choose lead">
                      <Option value="John Smith">John Smith</Option>
                      <Option value="Sarah Johnson">Sarah Johnson</Option>
                      <Option value="Mike Wilson">Mike Wilson</Option>
                      <Option value="Lisa Brown">Lisa Brown</Option>
                    </Select>
                  </Form.Item>
                  <Form.Item
                    name="teamMembers"
                    label={<span>Assignee <span style={{ color: '#ff4d4f' }}>*</span></span>}
                    rules={[
                      { required: true, message: 'Please select assignees.' }
                    ]}
                    style={{ marginBottom: 8 }}
                  >
                    <Select
                      mode="multiple"
                      placeholder="Choose assignees"
                      style={{ borderColor: createWorkForm.getFieldError('teamMembers') ? 'red' : undefined }}
                    >
                      <Option value="Alice Cooper">Alice Cooper</Option>
                      <Option value="Bob Davis">Bob Davis</Option>
                      <Option value="Carol Evans">Carol Evans</Option>
                      <Option value="David Foster">David Foster</Option>
                      <Option value="Emma Green">Emma Green</Option>
                    </Select>
                  </Form.Item>
                </div>

                <Form.Item label="Attachments" style={{ marginBottom: 0 }}>
                  <Upload.Dragger
                    name="files"
                    multiple
                    beforeUpload={() => false}
                    style={{
                      border: '1px dashed #d9d9d9',
                      borderRadius: '6px',
                      backgroundColor: '#ffffff',
                      padding: '8px'
                    }}
                  >
                    <div style={{ padding: '4px' }}>
                      <FontAwesomeIcon icon={faPaperclip} style={{
                        fontSize: '18px',
                        color: '#E23151',
                        marginBottom: '4px'
                      }} />
                      <p style={{ margin: 0, color: '#666', fontSize: '13px' }}>
                        Click or drag file to this area to upload
                      </p>
                    </div>
                  </Upload.Dragger>
                </Form.Item>
              </div>
            </div>

            {/* Right Column - Template Selection and Tasks */}
            <div className="create-service-work-col-right" ref={createWorkRightColRef}>
              <Form.Item name="template" hidden>
                <Input />
              </Form.Item>

              <div className="create-service-work-section-card create-service-work-tasks-panel">
                {(!selectedTemplate.templateId && localTasks.length === 0) ? (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: '8px',
                    gap: '8px'
                  }}>
                    <Button
                      icon={<FontAwesomeIcon icon={faPlus} />}
                      onClick={handleAddTaskClick}
                      style={{ borderRadius: '6px', flex: 1 }}
                    >
                      Add Task
                    </Button>
                    <Select
                      showSearch
                      placeholder="Select Template"
                      style={{ flex: 1 }}
                      value={selectedTemplate.templateId || undefined}
                      onChange={handleTemplateSelect}
                      optionFilterProp="children"
                      filterOption={(input, option) => {
                        const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                        return label.toLowerCase().includes(input.toLowerCase());
                      }}
                    >
                      {WORK_MOCK_TEMPLATES.map((template) => (
                        <Option key={template.templateId} value={template.templateId}>
                          {template.templateTitle}
                        </Option>
                      ))}
                    </Select>
                  </div>
                ) : (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#262626',
                      flexShrink: 0
                    }}>
                      Tasks
                    </div>
                    <Select
                      showSearch
                      placeholder="Select Template"
                      style={{ width: 260, maxWidth: '60%' }}
                      value={selectedTemplate.templateId || undefined}
                      onChange={handleTemplateSelect}
                      optionFilterProp="children"
                      filterOption={(input, option) => {
                        const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                        return label.toLowerCase().includes(input.toLowerCase());
                      }}
                      allowClear
                      onClear={() => {
                        setSelectedTemplate({ templateId: '', templateTitle: '' } as any as MockTemplate);
                        createWorkForm.setFieldValue('template', undefined);
                      }}
                    >
                      {WORK_MOCK_TEMPLATES.map((template) => (
                        <Option key={template.templateId} value={template.templateId}>
                          {template.templateTitle}
                        </Option>
                      ))}
                    </Select>
                  </div>
                )}
                
                <div className="create-service-work-tasks-panel-body">
                  {!selectedTemplate.templateId && localTasks.length === 0 ? (
                    <Empty 
                      image={Empty.PRESENTED_IMAGE_SIMPLE} 
                      description="Select a template or add a task"
                      style={{ marginTop: '60px' }}
                    />
                  ) : localTasks.length === 0 ? (
                    <Empty 
                      image={Empty.PRESENTED_IMAGE_SIMPLE} 
                      description="No tasks configured for this template"
                      style={{ marginTop: '40px', marginBottom: '24px' }}
                    />
                  ) : (
                    <DndContext
                      sensors={taskSensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleCreateWorkTaskDragEnd}
                    >
                      <SortableContext
                        items={localTasks.map(task => task.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        <div className="template-builder-page issue-work-template-task-list">
                          {localTasks.map((task) => (
                            <SortableCreateWorkTaskItem
                              key={task.id}
                              task={task}
                              onUpdate={handleUpdateCreateWorkTask}
                              onDelete={handleDeleteCreateWorkTask}
                              onDuplicate={handleDuplicateCreateWorkTask}
                            />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  )}
                  {(!!selectedTemplate.templateId || localTasks.length > 0) && (
                    <>
                      <div ref={taskListEndRef} />
                      <Button
                        type="dashed"
                        block
                        icon={<FontAwesomeIcon icon={faPlus} />}
                        onClick={handleAddTaskClick}
                        style={{ marginTop: '8px', borderRadius: '6px' }}
                      >
                        Add Task
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px',
            marginTop: '16px',
            flexShrink: 0
          }}>
            <Button
              onClick={handleCloseCreateWorkModal}
              style={{ borderRadius: '6px' }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                borderRadius: '6px',
                color: '#ffffff'
              }}
            >
              {editingWork ? 'Update' : 'Create Work'}
            </Button>
          </div>
        </Form>
      </Modal>



      <IssueWorkModal
        visible={isIssueWorkModalVisible}
        onClose={handleIssueWorkClose}
        onOk={handleIssueWorkConfirm}
        initialData={selectedIssueWork ? {
          ...selectedIssueWork,
          cpId: selectedIssueWork.cpId || '-'
        } : undefined}
      />

      <ExportWorkReportModal
        visible={exportModalVisible}
        onClose={() => setExportModalVisible(false)}
      />

      <WorkDetailsModal
        isOpen={!!selectedWork}
        onClose={() => setSelectedWork(null)}
        work={selectedWork}
        onStatusChange={handleWorkStatusChange}
      />
    </div>
  );
};

export default ReactiveMaintenancePage;
