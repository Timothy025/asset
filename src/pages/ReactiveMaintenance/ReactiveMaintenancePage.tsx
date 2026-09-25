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
, Checkbox } from 'antd';
import { colors } from '../../styles/theme';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperclip, faHome, faPlus, faEye, faTrash, faEllipsisVertical, faInfoCircle, faSearch, faDownload, faAnglesUp, faAngleUp, faEquals, faAngleDown, faAnglesDown, faRightLeft, faGripVertical, faClone } from '@fortawesome/free-solid-svg-icons';
import { faColumns, faCaretRight } from '@fortawesome/free-solid-svg-icons';
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
import IssueWorkModal from '../../components/IssueWorkModal';
import PriorityDisplay from '../../components/PriorityDisplay';
import WorkDetailsModal from '../../components/WorkDetailsModal/WorkDetailsModal';
import ExportWorkReportModal from '../../components/ExportWorkReportModal';
import {
  MockTemplate,
  WORK_MOCK_TEMPLATES,
  DEFAULT_WORK_TEMPLATE,
  getTemplateTasks,
  getWorkTemplateTree
} from '../../data/mockTemplateData';
import WorkTemplateCanvas from '../TemplateBuilder/WorkTemplateCanvas';
import { WorkTemplateItem, createFlatTaskFromPalette } from '../../utils/workTemplateModel';
import { getDataTypeOptions, CHOICE_DATA_TYPES, MULTI_INPUT_DATA_TYPES, usesTaskOptions, maxMultiInputSlots, showsPerSlotRemarks, isMediaAttachmentType, isMediaUploadRestricted, MEDIA_SLOT_LIMIT_INFO } from '../../utils/checklistDataTypes';
import dayjs from 'dayjs';
import { ScheduledPmWork, scheduledPmWorksData, getNearbyStationPmWorks } from '../../data/scheduledPmWorksData';
import StationPolicyAssignmentModal, { StationAssignment, StationWorkSummary } from '../../components/StationPolicyAssignmentModal/StationPolicyAssignmentModal';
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
  unassignedWorkAge?: string | number;
  completedOn?: string;
}

export const formatScheduledDateRange = (scheduledDate?: string, dueDate?: string): string => {
  if (!scheduledDate && !dueDate) return '-';

  if (scheduledDate && (scheduledDate.includes(' - ') || scheduledDate.includes(' – '))) {
    const parts = scheduledDate.split(/ - | – /);
    const s = dayjs(parts[0]);
    const e = dayjs(parts[1]);
    if (s.isValid() && e.isValid()) {
      return `${s.format('D MMM YYYY')} - ${e.format('D MMM YYYY')}`;
    }
    return scheduledDate;
  }

  const start = scheduledDate && dayjs(scheduledDate).isValid() ? dayjs(scheduledDate) : null;
  const end = dueDate && dayjs(dueDate).isValid() ? dayjs(dueDate) : start;

  if (start && end) {
    return `${start.format('D MMM YYYY')} - ${end.format('D MMM YYYY')}`;
  }
  if (start) {
    return `${start.format('D MMM YYYY')} - ${start.format('D MMM YYYY')}`;
  }
  if (end) {
    return `${end.format('D MMM YYYY')} - ${end.format('D MMM YYYY')}`;
  }

  return '-';
};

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
    dueDate: dayjs().add(5, 'day').format('YYYY-MM-DD'),
    charger: 'Kempower Satellite',
    typePower: 'AC | 22kW',
    workAge: '18 days',
    unassignedWorkAge: '17 days',
    assignedWorkAge: '17 days',
    acceptedWorkAge: '14 days',
    workingWorkAge: '13 days',
    underReviewApprover1WorkAge: '12 days',
    underReviewApprover2WorkAge: '11 days'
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
    workAge: '9 days',
    unassignedWorkAge: '8 days',
    assignedWorkAge: '7 days',
    acceptedWorkAge: '6 days',
    workingWorkAge: '4 days',
    underReviewApprover1WorkAge: '3 days',
    underReviewApprover2WorkAge: '2 days'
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
    dueDate: dayjs().add(22, 'day').format('YYYY-MM-DD'),
    charger: 'Tritium RTM75',
    typePower: 'DC | 200kW',
    workAge: '29 days',
    unassignedWorkAge: '28 days',
    assignedWorkAge: '25 days',
    acceptedWorkAge: '22 days',
    workingWorkAge: '20 days',
    underReviewApprover1WorkAge: '19 days',
    underReviewApprover2WorkAge: '18 days'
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
    dueDate: '2024-01-27',
    charger: 'ABB Terra 54',
    typePower: 'DC | 200kW',
    workAge: '13 days',
    unassignedWorkAge: '12 days',
    assignedWorkAge: '10 days',
    acceptedWorkAge: '9 days',
    workingWorkAge: '8 days',
    underReviewApprover1WorkAge: '7 days',
    underReviewApprover2WorkAge: '6 days'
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
    workAge: '6 days',
    unassignedWorkAge: '5 days',
    assignedWorkAge: '2 days',
    acceptedWorkAge: '1 days',
    workingWorkAge: '0 days',
    underReviewApprover1WorkAge: '0 days',
    underReviewApprover2WorkAge: '0 days'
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
    workAge: '9 days',
    unassignedWorkAge: '8 days',
    assignedWorkAge: '5 days',
    acceptedWorkAge: '2 days',
    workingWorkAge: '0 days',
    underReviewApprover1WorkAge: '0 days',
    underReviewApprover2WorkAge: '0 days'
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
    workAge: '21 days',
    unassignedWorkAge: '20 days',
    assignedWorkAge: '19 days',
    acceptedWorkAge: '18 days',
    workingWorkAge: '16 days',
    underReviewApprover1WorkAge: '15 days',
    underReviewApprover2WorkAge: '14 days'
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
    workAge: '24 days',
    unassignedWorkAge: '23 days',
    assignedWorkAge: '20 days',
    acceptedWorkAge: '17 days',
    workingWorkAge: '15 days',
    underReviewApprover1WorkAge: '14 days',
    underReviewApprover2WorkAge: '13 days'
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
    workAge: '5 days',
    unassignedWorkAge: '4 days',
    assignedWorkAge: '3 days',
    acceptedWorkAge: '1 days',
    workingWorkAge: '0 days',
    underReviewApprover1WorkAge: '0 days',
    underReviewApprover2WorkAge: '0 days'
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
    workAge: '12 days',
    unassignedWorkAge: '11 days',
    assignedWorkAge: '8 days',
    acceptedWorkAge: '6 days',
    workingWorkAge: '4 days',
    underReviewApprover1WorkAge: '3 days',
    underReviewApprover2WorkAge: '2 days'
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
    workAge: '24 days',
    unassignedWorkAge: '23 days',
    assignedWorkAge: '22 days',
    acceptedWorkAge: '21 days',
    workingWorkAge: '19 days',
    underReviewApprover1WorkAge: '18 days',
    underReviewApprover2WorkAge: '17 days'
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
    workAge: '17 days',
    unassignedWorkAge: '16 days',
    assignedWorkAge: '14 days',
    acceptedWorkAge: '12 days',
    workingWorkAge: '11 days',
    underReviewApprover1WorkAge: '10 days',
    underReviewApprover2WorkAge: '9 days'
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
    workAge: '17 days',
    unassignedWorkAge: '16 days',
    assignedWorkAge: '13 days',
    acceptedWorkAge: '10 days',
    workingWorkAge: '8 days',
    underReviewApprover1WorkAge: '7 days',
    underReviewApprover2WorkAge: '6 days'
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
    workAge: '5 days',
    unassignedWorkAge: '4 days',
    assignedWorkAge: '2 days',
    acceptedWorkAge: '1 days',
    workingWorkAge: '0 days',
    underReviewApprover1WorkAge: '0 days',
    underReviewApprover2WorkAge: '0 days'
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
    workAge: '29 days',
    unassignedWorkAge: '28 days',
    assignedWorkAge: '26 days',
    acceptedWorkAge: '25 days',
    workingWorkAge: '24 days',
    underReviewApprover1WorkAge: '23 days',
    underReviewApprover2WorkAge: '22 days'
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
    workAge: '12 days',
    unassignedWorkAge: '11 days',
    assignedWorkAge: '8 days',
    acceptedWorkAge: '6 days',
    workingWorkAge: '5 days',
    underReviewApprover1WorkAge: '4 days',
    underReviewApprover2WorkAge: '3 days'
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
    workAge: '17 days',
    unassignedWorkAge: '16 days',
    assignedWorkAge: '13 days',
    acceptedWorkAge: '12 days',
    workingWorkAge: '10 days',
    underReviewApprover1WorkAge: '9 days',
    underReviewApprover2WorkAge: '8 days'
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
    workAge: '27 days',
    unassignedWorkAge: '26 days',
    assignedWorkAge: '24 days',
    acceptedWorkAge: '21 days',
    workingWorkAge: '19 days',
    underReviewApprover1WorkAge: '18 days',
    underReviewApprover2WorkAge: '17 days'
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
    workAge: '26 days',
    unassignedWorkAge: '25 days',
    assignedWorkAge: '22 days',
    acceptedWorkAge: '20 days',
    workingWorkAge: '19 days',
    underReviewApprover1WorkAge: '18 days',
    underReviewApprover2WorkAge: '17 days'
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
    workAge: '9 days',
    unassignedWorkAge: '8 days',
    assignedWorkAge: '5 days',
    acceptedWorkAge: '2 days',
    workingWorkAge: '1 days',
    underReviewApprover1WorkAge: '0 days',
    underReviewApprover2WorkAge: '0 days'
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
    workAge: '6 days',
    unassignedWorkAge: '5 days',
    assignedWorkAge: '3 days',
    acceptedWorkAge: '2 days',
    workingWorkAge: '0 days',
    underReviewApprover1WorkAge: '0 days',
    underReviewApprover2WorkAge: '0 days'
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
    workAge: '15 days',
    unassignedWorkAge: '14 days',
    assignedWorkAge: '12 days',
    acceptedWorkAge: '11 days',
    workingWorkAge: '10 days',
    underReviewApprover1WorkAge: '9 days',
    underReviewApprover2WorkAge: '8 days'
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
    workAge: '30 days',
    unassignedWorkAge: '29 days',
    assignedWorkAge: '29 days',
    acceptedWorkAge: '27 days',
    workingWorkAge: '26 days',
    underReviewApprover1WorkAge: '25 days',
    underReviewApprover2WorkAge: '24 days'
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
    workAge: '25 days',
    unassignedWorkAge: '24 days',
    assignedWorkAge: '23 days',
    acceptedWorkAge: '20 days',
    workingWorkAge: '19 days',
    underReviewApprover1WorkAge: '18 days',
    underReviewApprover2WorkAge: '17 days'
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
    workAge: '10 days',
    unassignedWorkAge: '9 days',
    assignedWorkAge: '9 days',
    acceptedWorkAge: '7 days',
    workingWorkAge: '5 days',
    underReviewApprover1WorkAge: '4 days',
    underReviewApprover2WorkAge: '3 days'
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
    workAge: '6 days',
    unassignedWorkAge: '5 days',
    assignedWorkAge: '5 days',
    acceptedWorkAge: '4 days',
    workingWorkAge: '3 days',
    underReviewApprover1WorkAge: '2 days',
    underReviewApprover2WorkAge: '1 days'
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
    workAge: '24 days',
    unassignedWorkAge: '23 days',
    assignedWorkAge: '20 days',
    acceptedWorkAge: '18 days',
    workingWorkAge: '16 days',
    underReviewApprover1WorkAge: '15 days',
    underReviewApprover2WorkAge: '14 days'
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
    workAge: '29 days',
    unassignedWorkAge: '28 days',
    assignedWorkAge: '26 days',
    acceptedWorkAge: '24 days',
    workingWorkAge: '22 days',
    underReviewApprover1WorkAge: '21 days',
    underReviewApprover2WorkAge: '20 days'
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
    workAge: '9 days',
    unassignedWorkAge: '8 days',
    assignedWorkAge: '6 days',
    acceptedWorkAge: '3 days',
    workingWorkAge: '2 days',
    underReviewApprover1WorkAge: '1 days',
    underReviewApprover2WorkAge: '0 days'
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
    workAge: '21 days',
    unassignedWorkAge: '20 days',
    assignedWorkAge: '17 days',
    acceptedWorkAge: '14 days',
    workingWorkAge: '13 days',
    underReviewApprover1WorkAge: '12 days',
    underReviewApprover2WorkAge: '11 days'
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


import useLocalStorage from '../../hooks/useLocalStorage';

export type ColumnConfigOption = {
  key: string;
  label: string;
  children?: Array<{
    key: string;
    label: string;
  }>;
};

const DEFAULT_VISIBLE_COLUMN_KEYS = [
  'workId',
  'station',
  'charger',
  'typePower',
  'title',
  'lead',
  'assigneeCol',
  'approvers',
  'priority',
  'state',
  'scheduledDate',
  'scheduledStartDeviation',
  'workAgeGroup',
  'workAge',
  'unassignedWorkAge',
  'assignedWorkAge',
  'acceptedWorkAge',
  'workingWorkAge',
  'underReviewApprover1WorkAge',
  'underReviewApprover2WorkAge',
  'completedOn',
  'status'
];

const BASE_RM_COLUMN_CONFIG_OPTIONS: ColumnConfigOption[] = [
  { key: 'workId', label: 'ID' },
  { key: 'station', label: 'Charging station' },
  { key: 'charger', label: 'Charger Details' },
  { key: 'typePower', label: 'Type | Power' },
  { key: 'title', label: 'Work Name' },
  { key: 'lead', label: 'Team Lead' },
  { key: 'assigneeCol', label: 'Assignees' },
  { key: 'approvers', label: 'Approvers' },
  { key: 'priority', label: 'Priority' },
  { key: 'state', label: 'State' },
  { key: 'scheduledDate', label: 'Scheduled date range' },
  { key: 'scheduledStartDeviation', label: 'Schedule start deviation' },
  {
    key: 'workAgeGroup',
    label: 'Work Age Breakdown',
    children: [
      { key: 'workAge', label: 'Total work age' },
      { key: 'unassignedWorkAge', label: 'Unassigned work age' },
      { key: 'assignedWorkAge', label: 'Assigned work age' },
      { key: 'acceptedWorkAge', label: 'Accepted work age' },
      { key: 'workingWorkAge', label: 'Working work age' },
      { key: 'underReviewApprover1WorkAge', label: 'Under review (Pri approver) work age' },
      { key: 'underReviewApprover2WorkAge', label: 'Under review (Sec approver) work age' }
    ]
  },
  { key: 'completedOn', label: 'Completed On' },
  { key: 'status', label: 'Status' }
];

const ReactiveMaintenancePage: React.FC = () => {
  const navigate = useNavigate();

  const [visibleColumnKeys, setVisibleColumnKeys] = useLocalStorage<string[]>(
    'rm-visible-columns-v2',
    DEFAULT_VISIBLE_COLUMN_KEYS
  );
  const [expandedColumnGroup, setExpandedColumnGroup] = useState<string | null>(null);

  const groupedColumnConfigOptions = React.useMemo<ColumnConfigOption[]>(
    () => BASE_RM_COLUMN_CONFIG_OPTIONS,
    []
  );

  const effectiveVisibleColumnKeys = React.useMemo(() => {
    return Array.from(new Set(visibleColumnKeys));
  }, [visibleColumnKeys]);

  React.useEffect(() => {
    if (visibleColumnKeys.length > 0 && !visibleColumnKeys.includes('lead') && visibleColumnKeys.includes('assigneeCol')) {
      const idx = visibleColumnKeys.indexOf('assigneeCol');
      const next = [...visibleColumnKeys];
      next.splice(idx, 0, 'lead');
      setVisibleColumnKeys(next);
      return;
    }

    if (visibleColumnKeys.length > 0) return;

    const initialKeys: string[] = [];
    groupedColumnConfigOptions.forEach((option) => {
      initialKeys.push(option.key);
      if (option.children) {
        option.children.forEach((child) => initialKeys.push(child.key));
      }
    });
    setVisibleColumnKeys(initialKeys);
  }, [groupedColumnConfigOptions, visibleColumnKeys, setVisibleColumnKeys]);

  const availableColumnOptions = React.useMemo<ColumnConfigOption[]>(
    () => BASE_RM_COLUMN_CONFIG_OPTIONS,
    []
  );

  const handleColumnOptionToggle = React.useCallback((option: ColumnConfigOption, checked: boolean) => {
    setVisibleColumnKeys((prevKeys) => {
      const childKeys = option.children?.map((child) => child.key) || []
      const keysToToggle = [option.key, ...childKeys]

      if (!checked) {
        return prevKeys.filter((key) => !keysToToggle.includes(key))
      }

      const next = [...prevKeys]
      keysToToggle.forEach((key) => {
        if (!next.includes(key)) next.push(key)
      })
      return next
    });
  }, [setVisibleColumnKeys]);

  const handleNestedColumnOptionToggle = React.useCallback((option: ColumnConfigOption, childKey: string, checked: boolean) => {
    const siblingKeys = option.children?.map((child) => child.key) || [];

    setVisibleColumnKeys((prevKeys) => {
      if (!checked) {
        const next = prevKeys.filter((key) => key !== childKey)
        const hasRemainingSelectedChildren = siblingKeys.some(
          (key) => key !== childKey && next.includes(key)
        )
        if (!hasRemainingSelectedChildren) {
          return next.filter((key) => key !== option.key)
        }
        return next
      }

      const next = [...prevKeys]
      if (!next.includes(option.key)) next.push(option.key)
      if (!next.includes(childKey)) next.push(childKey)
      return next
    });
  }, [setVisibleColumnKeys]);


  const [searchValue, setSearchValue] = useState<string>('');
  const [isCreateWorkModalOpen, setIsCreateWorkModalOpen] = useState(false);
  const [selectedWork, setSelectedWork] = useState<ServiceWork | null>(null);
  const [worksData, setWorksData] = useState<ServiceWork[]>(serviceWorksData);
  const [createWorkForm] = Form.useForm();
  const [selectedTemplate, setSelectedTemplate] = useState<MockTemplate>({ templateId: '', templateTitle: '' } as any as MockTemplate);
  const [localWorkTasks, setLocalWorkTasks] = useState<WorkTemplateItem[]>([]);
  const createWorkRightColRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (isCreateWorkModalOpen) {
      if (selectedTemplate.templateId) {
        setLocalWorkTasks(getWorkTemplateTree(selectedTemplate));
      } else {
        setLocalWorkTasks([]);
      }
    } else {
      setSelectedTemplate({ templateId: '', templateTitle: '' } as any as MockTemplate);
      setLocalWorkTasks([]);
    }
  }, [selectedTemplate.templateId, isCreateWorkModalOpen]);

  const handleClearTemplate = () => {
    setSelectedTemplate({ templateId: '', templateTitle: '' } as any as MockTemplate);
    createWorkForm.setFieldValue('template', undefined);
    setLocalWorkTasks([]);
  };

  const handleTemplateSelect = (templateId?: string) => {
    if (!templateId) {
      handleClearTemplate();
      return;
    }
    const template = WORK_MOCK_TEMPLATES.find((item) => item.templateId === templateId);
    if (!template) {
      handleClearTemplate();
      return;
    }

    setSelectedTemplate(template);
    createWorkForm.setFieldValue('template', templateId);
    setLocalWorkTasks(getWorkTemplateTree(template));
  };

  const handleSwapClick = () => {
      };

  const [showAllChargerPmWorks, setShowAllChargerPmWorks] = useState(false);
  const [showAllStationPmWorks, setShowAllStationPmWorks] = useState(false);
  const [showCombinedWorks, setShowCombinedWorks] = useState(false);
  const [linkedWorkIds, setLinkedWorkIds] = useState<string[]>([]);
  const [isStationPolicyModalOpen, setIsStationPolicyModalOpen] = useState(false);
  const [pendingCreateWorkData, setPendingCreateWorkData] = useState<any>(null);
  const [isIssueWorkModalVisible, setIsIssueWorkModalVisible] = useState(false);
  const [selectedIssueWork, setSelectedIssueWork] = useState<ScheduledPmWork | null>(null);
  const [activeCard, setActiveCard] = useState<string>('All');
  const [editingWork, setEditingWork] = useState<ServiceWork | null>(null);
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [chargerOperationType, setChargerOperationType] = useState<'Client' | 'Network'>('Network');
  const [selectedClientName, setSelectedClientName] = useState<string | undefined>(undefined);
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
    return getNearbyStationPmWorks(selectedChargingStation);
  }, [selectedChargingStation]);

  const linkedWorkSummaries: StationWorkSummary[] = useMemo(() => {
    return stationPmWorks
      .filter((w) => linkedWorkIds.includes(w.id))
      .map((w) => ({
        id: w.id,
        stationName: w.stationName,
        title: w.workTitle,
        cpId: w.cpId,
        assignee: w.assignee,
        priority: w.priority,
        dateRange: w.maintenanceDue
      }));
  }, [stationPmWorks, linkedWorkIds]);

  const handleCloseCreateWorkModal = () => {
    setIsCreateWorkModalOpen(false);
    setIsStationPolicyModalOpen(false);
    setPendingCreateWorkData(null);
    setEditingWork(null);
    setShowAllChargerPmWorks(false);
    setShowAllStationPmWorks(false);
    setShowCombinedWorks(false);
    setLinkedWorkIds([]);
    setChargerOperationType('Network');
    setSelectedClientName(undefined);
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


  const finishCreateWork = (values: any, stationAssignments?: Record<string, StationAssignment>) => {
    console.log('Create work:', values, 'Station assignments:', stationAssignments);
    const count = linkedWorkIds.length;
    if (count > 0) {
      message.success(`Reactive maintenance created and ${count} preventive ${count === 1 ? 'work' : 'works'} issued across stations.`);
    } else {
      message.success(editingWork ? 'Reactive maintenance updated successfully.' : 'Reactive maintenance created successfully.');
    }

    const dateRange = values?.dateRange;
    const startDate = dateRange && dateRange[0] ? dayjs(dateRange[0]).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');
    const endDate = dateRange && dateRange[1] ? dayjs(dateRange[1]).format('YYYY-MM-DD') : startDate;

    if (editingWork) {
      setWorksData((prev) =>
        prev.map((w) => {
          if ((w.workId || w.id) === (editingWork.workId || editingWork.id)) {
            return {
              ...w,
              title: values.title || w.title,
              description: values.description !== undefined ? values.description : w.description,
              scheduledDate: startDate,
              dueDate: endDate,
              lead: values.teamLead !== undefined ? values.teamLead : w.lead,
              members: values.teamMembers || w.members,
              priority: (values.priority || w.priority).toLowerCase(),
              charger: values.chargePoint || values.serialNumber || w.charger,
              location: values.clientName
                ? String(values.clientName).split('|')[0].trim()
                : values.chargingStation
                ? String(values.chargingStation).split('|')[0].trim()
                : w.location,
            };
          }
          return w;
        })
      );
    } else {
      const newWorkId = `SW${String(serviceWorksData.length + 1).padStart(3, '0')}`;
      const newWork: ServiceWork = {
        key: String(Date.now()),
        id: newWorkId,
        workId: newWorkId,
        title: values.title || 'New Reactive Work',
        description: values.description || '',
        template: 'Reactive Maintenance Template',
        stage: 'unassigned',
        state: 'Maharashtra',
        lead: values.teamLead || '',
        priority: (values.priority || 'medium').toLowerCase(),
        status: 'not-started',
        owner: values.teamLead || '',
        members: values.teamMembers || [],
        scheduledDate: startDate,
        dueDate: endDate,
        createdDate: dayjs().format('YYYY-MM-DD'),
        location: values.clientName
          ? String(values.clientName).split('|')[0].trim()
          : values.chargingStation
          ? String(values.chargingStation).split('|')[0].trim()
          : 'Pune Central Station',
        progress: 0,
        estimatedHours: 4,
        actualHours: 0,
        completed: false,
        createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        createdBy: 'Admin User',
        assignedBy: '',
        charger: values.chargePoint || values.serialNumber || 'Kempower Satellite',
        typePower: 'DC | 150kW',
        approvers: [values.primaryApprover, values.secondaryApprover].filter(Boolean),
        workAge: '0 days',
        unassignedWorkAge: '0 days',
      };
      setWorksData((prev) => [newWork, ...prev]);
    }

    handleCloseCreateWorkModal();
  };

  // Handle create work
  const handleCreateWork = (values: any) => {
    const selectedLinked = stationPmWorks.filter((w) => linkedWorkIds.includes(w.id));
    const stationFromValues = String(values.clientName || values.chargingStation || selectedChargingStation || '').split('|')[0].trim();
    const uniqueStations = Array.from(
      new Set([stationFromValues, ...selectedLinked.map((w) => w.stationName)].filter(Boolean))
    );

    // If PM works are included in recommendation
    if (linkedWorkIds.length > 0) {
      setPendingCreateWorkData(values);
      setIsStationPolicyModalOpen(true);
      return;
    }

    finishCreateWork(values);
  };

  const handleStationPolicyConfirm = (stationAssignments: Record<string, StationAssignment>) => {
    if (pendingCreateWorkData) {
      finishCreateWork(pendingCreateWorkData, stationAssignments);
    }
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
      title: 'Scheduled Date Range',
      dataIndex: 'scheduledDate',
      key: 'scheduledDate',
      width: 210,
      sorter: (a: ServiceWork, b: ServiceWork) => {
        const aStart = a.scheduledDate ? new Date(a.scheduledDate).getTime() : 0;
        const bStart = b.scheduledDate ? new Date(b.scheduledDate).getTime() : 0;
        if (aStart !== bStart) return aStart - bStart;
        const aEnd = a.dueDate ? new Date(a.dueDate).getTime() : aStart;
        const bEnd = b.dueDate ? new Date(b.dueDate).getTime() : bStart;
        return aEnd - bEnd;
      },
      render: (_: any, record: ServiceWork) => (
        <span>{formatScheduledDateRange(record.scheduledDate, record.dueDate)}</span>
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
    return `${diff} days`;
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

  const baseColumns: any[] = [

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
      title: 'Team Lead',
      dataIndex: 'lead',
      key: 'lead',
      width: 150,
      ellipsis: true,
      sorter: (a: ServiceWork, b: ServiceWork) => (a.lead || '').localeCompare(b.lead || ''),
      filters: Array.from(new Set(serviceWorksData.map(w => w.lead).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
      filterMultiple: true,
      onFilter: (value: any, record: ServiceWork) => record.lead === value,
      render: (lead: string) => {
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
              borderRadius: '4px',
              whiteSpace: 'nowrap',
              maxWidth: '130px',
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
      key: 'assigneeCol',
      width: 250,
      ellipsis: true,
      sorter: (a: ServiceWork, b: ServiceWork) => {
        const aAssignees = (a.members || []).filter(m => m !== a.lead);
        const bAssignees = (b.members || []).filter(m => m !== b.lead);
        const aFirst = aAssignees[0] || (a.assignee !== a.lead ? a.assignee : '') || '';
        const bFirst = bAssignees[0] || (b.assignee !== b.lead ? b.assignee : '') || '';
        return aFirst.localeCompare(bFirst);
      },
      filters: Array.from(
        new Set(
          serviceWorksData.flatMap(w => {
            const assignees = (w.members || []).filter(m => m !== w.lead);
            if (assignees.length > 0) return assignees;
            if (w.assignee && w.assignee !== w.lead) return [w.assignee];
            return [];
          }).filter(Boolean)
        )
      ).sort().map(name => ({ text: name, value: name })),
      filterMultiple: true,
      onFilter: (value: any, record: ServiceWork) => {
        const assignees = (record.members || []).filter(m => m !== record.lead);
        if (assignees.length > 0) return assignees.includes(String(value));
        if (record.assignee && record.assignee !== record.lead) return record.assignee === value;
        return false;
      },
      render: (_: any, record: ServiceWork) => {
        const lead = record.lead;
        let assignees = (record.members || []).filter(m => m !== lead);
        if (assignees.length === 0 && record.assignee && record.assignee !== lead) {
          assignees = [record.assignee];
        }
        
        if (assignees.length === 0) return <span>-</span>;

        const displayMembers = assignees.slice(0, 2);
        const remainingCount = assignees.length - displayMembers.length;

        return (
          <span style={{ display: 'flex', flexWrap: 'nowrap', gap: '4px', alignItems: 'center', overflow: 'hidden' }}>
            {displayMembers.map((member, index) => (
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
                  borderRadius: '4px',
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '90px'
                }}
              >
                {member}
              </Tag>
            ))}
            {remainingCount > 0 && (
              <Tooltip
                title={
                  <div>
                    {assignees.slice(2).map((member, index) => (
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
                    borderRadius: '4px',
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
      title: 'Scheduled Date Range',
      dataIndex: 'scheduledDate',
      key: 'scheduledDate',
      width: 210,
      sorter: (a: ServiceWork, b: ServiceWork) => {
        const aStart = a.scheduledDate ? new Date(a.scheduledDate).getTime() : 0;
        const bStart = b.scheduledDate ? new Date(b.scheduledDate).getTime() : 0;
        if (aStart !== bStart) return aStart - bStart;
        const aEnd = a.dueDate ? new Date(a.dueDate).getTime() : aStart;
        const bEnd = b.dueDate ? new Date(b.dueDate).getTime() : bStart;
        return aEnd - bEnd;
      },
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <DatePicker.RangePicker
            onChange={(dates) => {
              if (dates && dates[0] && dates[1]) {
                setSelectedKeys([`${dates[0].format('YYYY-MM-DD')},${dates[1].format('YYYY-MM-DD')}`]);
              } else {
                setSelectedKeys([]);
              }
            }}
            style={{ marginBottom: 8, display: 'flex' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
            <Button onClick={() => { clearFilters(); confirm(); }} size="small" style={{ width: 90 }}>Reset</Button>
          </div>
        </div>
      ),
      onFilter: (value: any, record: ServiceWork) => {
        if (!record.scheduledDate && !record.dueDate) return false;
        const [startStr, endStr] = String(value).split(',');
        const filterStart = dayjs(startStr).startOf('day');
        const filterEnd = dayjs(endStr).endOf('day');

        const workStart = record.scheduledDate ? dayjs(record.scheduledDate).startOf('day') : null;
        const workEnd = record.dueDate ? dayjs(record.dueDate).endOf('day') : workStart?.endOf('day');

        if (!workStart && !workEnd) return false;
        const effectiveStart = workStart || workEnd!;
        const effectiveEnd = workEnd || workStart!;

        return !effectiveStart.isAfter(filterEnd) && !effectiveEnd.isBefore(filterStart);
      },
      render: (_: any, record: ServiceWork) => (
        <span style={{ fontSize: '13px', whiteSpace: 'nowrap' }}>
          {formatScheduledDateRange(record.scheduledDate, record.dueDate)}
        </span>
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
      title: 'Unassigned work age',
      dataIndex: 'unassignedWorkAge',
      key: 'unassignedWorkAge',
      sorter: (a: ServiceWork, b: ServiceWork) => parseInt(String(a.unassignedWorkAge || '0')) - parseInt(String(b.unassignedWorkAge || '0')),
      filterDropdown: (props: any) => <NumberFilterDropdown {...props} title="Unassigned Work Age" />,
      onFilter: (value: any, record: ServiceWork) => {
        const days = parseInt(String(record.unassignedWorkAge || '0'));
        return matchesWorkAgeRange(days, value);
      },
      width: 155,
      render: (text: string | number) => <span style={{ fontSize: '13px' }}>{text || '-'}</span>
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

  const tableColumns = React.useMemo(() => baseColumns.filter(c => effectiveVisibleColumnKeys.includes(c.key)), [effectiveVisibleColumnKeys]);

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
            <Dropdown
              trigger={['click']}
              dropdownRender={() => (
                <div
                  style={{
                    backgroundColor: '#fff',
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
                              onChange={(e: any) => handleColumnOptionToggle(option, e.target.checked)}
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
                                onChange={(e: any) => handleColumnOptionToggle(option, e.target.checked)}
                              />
                              <span style={{ fontSize: 13, fontWeight: 500, color: hasChildren ? '#262626' : '#8c8c8c' }}>
                                {option.label}
                              </span>
                            </div>
                            {hasChildren && (
                              <Button
                                type="text"
                                size="small"
                                icon={<FontAwesomeIcon icon={faCaretRight} style={{ transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', fontSize: 11 }} />}
                                onClick={(e: any) => {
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
                                  onChange={(e: any) => handleNestedColumnOptionToggle(option, child.key, e.target.checked)}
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
                      onClick={() => setVisibleColumnKeys(DEFAULT_VISIBLE_COLUMN_KEYS)}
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
              icon={<FontAwesomeIcon icon={faDownload} />}
              onClick={() => setExportModalVisible(true)}
              style={{
                height: 40,
                borderRadius: 4,
                fontWeight: 500,
                fontSize: 14,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              Export
            </Button>
            <Button
              type="primary"
              size="large"
              className="create-rm-btn"
              icon={<FontAwesomeIcon icon={faPlus} />}
              onClick={() => {
                setShowAllChargerPmWorks(false);
                setShowAllStationPmWorks(false);
                setIsCreateWorkModalOpen(true);
              }}
              style={{
                backgroundColor: '#e23151',
                borderColor: '#e23151',
                height: 40,
                minHeight: 40,
                padding: '0 20px',
                borderRadius: 4,
                fontWeight: 600,
                fontSize: 14,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                maxWidth: 'none',
                width: 'auto',
                minWidth: 'max-content',
                whiteSpace: 'nowrap',
                overflow: 'visible',
              }}
            >
              Create Reactive Maintenance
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

      {/* Create Reactive Maintenance Modal */}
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
              {editingWork ? 'Edit Reactive Maintenance' : 'Create Reactive Maintenance'}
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

                {/* Charger Operation Type Toggle */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', paddingBottom: '10px', borderBottom: '1px solid #f0f0f0' }}>
                  <span style={{ fontSize: '13px', color: '#595959', fontWeight: 500 }}>Charger Operation Type</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: chargerOperationType === 'Client' ? '#ffffff' : '#595959',
                        backgroundColor: chargerOperationType === 'Client' ? '#E23151' : '#f0f0f0',
                        padding: '2px 10px',
                        borderRadius: '12px 0 0 12px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        userSelect: 'none'
                      }}
                      onClick={() => {
                        setChargerOperationType('Client');
                        setSelectedClientName(undefined);
                        createWorkForm.setFieldsValue({ chargingStation: undefined, chargePoint: undefined, clientName: undefined, serialNumber: undefined });
                      }}
                    >
                      Client
                    </span>
                    <Switch
                      size="small"
                      checked={chargerOperationType === 'Network'}
                      onChange={(checked) => {
                        const type = checked ? 'Network' : 'Client';
                        setChargerOperationType(type);
                        setSelectedClientName(undefined);
                        createWorkForm.setFieldsValue({ chargingStation: undefined, chargePoint: undefined, clientName: undefined, serialNumber: undefined });
                      }}
                      style={{ backgroundColor: chargerOperationType === 'Network' ? '#8c8c8c' : '#E23151' }}
                    />
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: chargerOperationType === 'Network' ? '#ffffff' : '#595959',
                        backgroundColor: chargerOperationType === 'Network' ? '#8c8c8c' : '#f0f0f0',
                        padding: '2px 10px',
                        borderRadius: '0 12px 12px 0',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        userSelect: 'none'
                      }}
                      onClick={() => {
                        setChargerOperationType('Network');
                        setSelectedClientName(undefined);
                        createWorkForm.setFieldsValue({ chargingStation: undefined, chargePoint: undefined, clientName: undefined, serialNumber: undefined });
                      }}
                    >
                      Network
                    </span>
                  </div>
                </div>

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
                  name="description"
                  label="Description"
                  style={{ marginBottom: 8 }}
                >
                  <Input.TextArea
                    rows={3}
                    placeholder="Enter work description"
                    maxLength={500}
                    showCount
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

                {/* Conditional fields based on Charger Operation Type */}
                {chargerOperationType === 'Client' ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <Form.Item
                      name="clientName"
                      label={<span>Client Name <span style={{ color: '#ff4d4f' }}>*</span></span>}
                      rules={[
                        { required: true, message: 'Please select a client.' }
                      ]}
                      style={{ marginBottom: 8 }}
                    >
                      <Select
                        placeholder="Choose client"
                        onChange={(val) => {
                          setSelectedClientName(val);
                          createWorkForm.setFieldsValue({ serialNumber: undefined });
                        }}
                      >
                        <Option value="TechCorp Solutions">TechCorp Solutions</Option>
                        <Option value="Mike Chen">Mike Chen</Option>
                        <Option value="Lisa Rodriguez">Lisa Rodriguez</Option>
                        <Option value="Metro Transit Authority">Metro Transit Authority</Option>
                        <Option value="Acme Logistics Pvt Ltd">Acme Logistics Pvt Ltd</Option>
                        <Option value="Sun Mobility Pvt Ltd">Sun Mobility Pvt Ltd</Option>
                        <Option value="GreenFleet India">GreenFleet India</Option>
                      </Select>
                    </Form.Item>
                    <Form.Item
                      name="serialNumber"
                      label={<span>Serial Number <span style={{ color: '#ff4d4f' }}>*</span></span>}
                      rules={[
                        { required: true, message: 'Please select a serial number.' }
                      ]}
                      style={{ marginBottom: 8 }}
                    >
                      <Select
                        placeholder={selectedClientName ? 'Select serial number' : 'Select a client first'}
                        disabled={!selectedClientName}
                        allowClear
                        showSearch
                      >
                        {selectedClientName === 'TechCorp Solutions' && <>
                          <Option value="BB78421C6D4408">BB78421C6D4408</Option>
                          <Option value="BB78421C6D4409">BB78421C6D4409</Option>
                          <Option value="BB78421C6D4410">BB78421C6D4410</Option>
                        </>}
                        {selectedClientName === 'Mike Chen' && <>
                          <Option value="MC78421A1D0901">MC78421A1D0901</Option>
                          <Option value="MC78421A1D0902">MC78421A1D0902</Option>
                          <Option value="MC78421A1D0903">MC78421A1D0903</Option>
                        </>}
                        {selectedClientName === 'Lisa Rodriguez' && <>
                          <Option value="LR99321B2E4411">LR99321B2E4411</Option>
                          <Option value="LR99321B2E4412">LR99321B2E4412</Option>
                          <Option value="LR99321B2E4413">LR99321B2E4413</Option>
                          <Option value="LR99321B2E4414">LR99321B2E4414</Option>
                        </>}
                        {selectedClientName === 'Metro Transit Authority' && <>
                          <Option value="MTA00112C3F5521">MTA00112C3F5521</Option>
                          <Option value="MTA00112C3F5522">MTA00112C3F5522</Option>
                          <Option value="MTA00112C3F5523">MTA00112C3F5523</Option>
                        </>}
                        {selectedClientName === 'Acme Logistics Pvt Ltd' && <>
                          <Option value="ACME001X7Y1001">ACME001X7Y1001</Option>
                          <Option value="ACME001X7Y1002">ACME001X7Y1002</Option>
                        </>}
                        {selectedClientName === 'Sun Mobility Pvt Ltd' && <>
                          <Option value="SUN20240001">SUN20240001</Option>
                          <Option value="SUN20240002">SUN20240002</Option>
                        </>}
                        {selectedClientName === 'GreenFleet India' && <>
                          <Option value="GF-IN-2024-001">GF-IN-2024-001</Option>
                          <Option value="GF-IN-2024-002">GF-IN-2024-002</Option>
                        </>}
                        {!selectedClientName && <Option value="" disabled>Select a client first</Option>}
                      </Select>
                    </Form.Item>
                  </div>
                ) : (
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
                )}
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
                      style={{ minWidth: 'auto', width: 'auto', height: 32, padding: '0 16px', flexShrink: 0 }}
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
                        <span style={{ color: colors.primary.main }}>{linkedWorkIds.join(', ')}</span> will be issued along with this reactive maintenance based on the details entered in this modal.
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
                    label="Team Lead"
                    style={{ marginBottom: 8 }}
                  >
                    <Select placeholder="Choose lead" allowClear>
                      <Option value="John Smith">John Smith</Option>
                      <Option value="Sarah Johnson">Sarah Johnson</Option>
                      <Option value="Mike Wilson">Mike Wilson</Option>
                      <Option value="Lisa Brown">Lisa Brown</Option>
                    </Select>
                  </Form.Item>
                  <Form.Item
                    name="teamMembers"
                    label="Assignee"
                    style={{ marginBottom: 8 }}
                  >
                    <Select
                      mode="multiple"
                      placeholder="Choose assignees"
                      allowClear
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
                {(!selectedTemplate.templateId && localWorkTasks.length === 0) ? (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: '8px',
                    gap: '8px'
                  }}>
                    <Button
                      icon={<FontAwesomeIcon icon={faPlus} />}
                      onClick={() => {
                        setLocalWorkTasks([createFlatTaskFromPalette('none')]);
                      }}
                      style={{ borderRadius: '6px', flex: 1 }}
                    >
                      Add Task
                    </Button>
                    <Select
                      showSearch
                      allowClear
                      placeholder="Select Template"
                      style={{ flex: 1 }}
                      value={selectedTemplate.templateId || undefined}
                      onChange={handleTemplateSelect}
                      onClear={handleClearTemplate}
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', maxWidth: '75%' }}>
                      <Select
                        showSearch
                        placeholder="Select Template"
                        style={{ minWidth: 200, flex: 1 }}
                        value={selectedTemplate.templateId || undefined}
                        onChange={handleTemplateSelect}
                        optionFilterProp="children"
                        filterOption={(input, option) => {
                          const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                          return label.toLowerCase().includes(input.toLowerCase());
                        }}
                        allowClear
                        onClear={handleClearTemplate}
                      >
                        {WORK_MOCK_TEMPLATES.map((template) => (
                          <Option key={template.templateId} value={template.templateId}>
                            {template.templateTitle}
                          </Option>
                        ))}
                      </Select>
                      <Button
                        size="small"
                        onClick={handleClearTemplate}
                        style={{ fontSize: '12px', color: '#595959', whiteSpace: 'nowrap' }}
                      >
                        Cancel Template
                      </Button>
                    </div>
                  </div>
                )}
                
                <div className="create-service-work-tasks-panel-body">
                  {!selectedTemplate.templateId && localWorkTasks.length === 0 ? (
                    <Empty 
                      image={Empty.PRESENTED_IMAGE_SIMPLE} 
                      description="Select a template or add a task"
                      style={{ marginTop: '60px' }}
                    />
                  ) : (
                    <WorkTemplateCanvas
                      tasks={localWorkTasks}
                      isEditMode={true}
                      onChange={setLocalWorkTasks}
                    />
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

      <StationPolicyAssignmentModal
        visible={isStationPolicyModalOpen}
        onCancel={() => setIsStationPolicyModalOpen(false)}
        onConfirm={handleStationPolicyConfirm}
        primaryStationName={String(pendingCreateWorkData?.chargingStation || selectedChargingStation || '').split('|')[0].trim()}
        primaryWorkTitle={pendingCreateWorkData?.title || createWorkForm.getFieldValue('title') || 'Reactive Maintenance'}
        primaryChargePoint={pendingCreateWorkData?.chargePoint || createWorkForm.getFieldValue('chargePoint')}
        primaryFormValues={{
          teamLead: pendingCreateWorkData?.teamLead || createWorkForm.getFieldValue('teamLead'),
          teamMembers: pendingCreateWorkData?.teamMembers || createWorkForm.getFieldValue('teamMembers'),
          primaryApprover: pendingCreateWorkData?.primaryApprover || createWorkForm.getFieldValue('primaryApprover'),
          secondaryApprover: pendingCreateWorkData?.secondaryApprover || createWorkForm.getFieldValue('secondaryApprover'),
          priority: pendingCreateWorkData?.priority || createWorkForm.getFieldValue('priority'),
          dateRange: pendingCreateWorkData?.dateRange || createWorkForm.getFieldValue('dateRange')
        }}
        linkedWorks={linkedWorkSummaries}
        isCreate={!editingWork}
      />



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
        onDeleteWork={(workId) => {
          setWorksData((prev) => prev.filter((w) => (w.workId || w.id) !== workId));
          setSelectedWork(null);
        }}
        onEditWork={(updates) => {
          setWorksData((prev) =>
            prev.map((w) => ((w.workId || w.id) === updates.id ? { ...w, ...updates } : w))
          );
          if (selectedWork && (selectedWork.workId || selectedWork.id) === updates.id) {
            setSelectedWork((prev) => (prev ? { ...prev, ...updates } : null));
          }
        }}
      />
    </div>
  );
};

export default ReactiveMaintenancePage;
