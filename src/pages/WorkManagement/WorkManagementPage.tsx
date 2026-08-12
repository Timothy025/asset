import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Task as WorkTask, WorkDetailsData } from '../WorkDetails/WorkDetailsPage';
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
  Tree
} from 'antd';
import { colors } from '../../styles/theme';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperclip, faHome, faPlus, faEye, faEdit, faTrash, faEllipsisVertical, faInfoCircle, faSearch, faDownload, faAnglesUp, faAngleUp, faEquals, faAngleDown, faAnglesDown, faCheck, faTimes, faRightLeft } from '@fortawesome/free-solid-svg-icons';
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
import IssueWorkModal from '../../components/IssueWorkModal';
import WorkDetailsModal from '../../components/WorkDetailsModal';
import PriorityDisplay from '../../components/PriorityDisplay';
import ExportWorkReportModal from '../../components/ExportWorkReportModal';
import { serviceWorkToWorkDetailsData } from '../../utils/workDetailsMapping';
import {
  MockTemplate,
  WORK_MOCK_TEMPLATES,
  DEFAULT_WORK_TEMPLATE,
  getTemplateTasks
} from '../../data/mockTemplateData';
import { getDataTypeLabel, getDataTypeColor } from '../../utils/checklistDataTypes';
import dayjs from 'dayjs';
import './WorkManagementPage.css';
import '../../components/IssueWorkModal/IssueWorkModal.css';

// { Title } = Typography is not needed if the warning says it's unused.
// const { Title } = Typography;
const { Option } = Select;

// Work Management Interfaces
export type WorkStage = 'unassigned' | 'assigned' | 'working' | 'in-review' | 'completed';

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
  priority: 'low' | 'medium' | 'high' | 'urgent';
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
}

interface ScheduledPmWork {
  id: string;
  serialNumber: string;
  workTitle: string;
  stationName: string;
  location: string;
  cpId: string;
  priority: number;
  maintenanceDue: string;
  assignee: string;
  charger: string;
  status: 'UnAssigned' | 'Assigned' | 'In Progress' | 'Completed' | 'Overdue';
}

const scheduledPmWorksData: ScheduledPmWork[] = [
  {
    id: 'PM-1001',
    serialNumber: 'SN-CP001-A',
    workTitle: 'Preventive Maintenance',
    stationName: 'Station A',
    location: 'Downtown Charging Hub',
    cpId: 'CP001',
    priority: 3,
    maintenanceDue: dayjs().add(7, 'day').format('YYYY-MM-DD'),
    assignee: 'John Smith',
    charger: 'ABB Terra 54',
    status: 'UnAssigned'
  },
  {
    id: 'PM-1002',
    serialNumber: 'SN-CP001-A',
    workTitle: 'Quarterly Preventive Maintenance',
    stationName: 'Station A',
    location: 'Downtown Charging Hub',
    cpId: 'CP001',
    priority: 2,
    maintenanceDue: dayjs().add(45, 'day').format('YYYY-MM-DD'),
    assignee: 'Sarah Johnson',
    charger: 'ABB Terra 54',
    status: 'Assigned'
  },
  {
    id: 'PM-1003',
    serialNumber: 'SN-CP002-A',
    workTitle: 'Preventive Maintenance',
    stationName: 'Station A',
    location: 'Downtown Charging Hub',
    cpId: 'CP002',
    priority: 4,
    maintenanceDue: dayjs().add(18, 'day').format('YYYY-MM-DD'),
    assignee: 'Mike Wilson',
    charger: 'Delta UFC 150',
    status: 'UnAssigned'
  },
  {
    id: 'PM-1004',
    serialNumber: 'SN-CP003-B',
    workTitle: 'Preventive Maintenance',
    stationName: 'Station B',
    location: 'Mall Area',
    cpId: 'CP003',
    priority: 3,
    maintenanceDue: dayjs().add(11, 'day').format('YYYY-MM-DD'),
    assignee: 'Lisa Brown',
    charger: 'Exicom Harmony',
    status: 'UnAssigned'
  },
  {
    id: 'PM-1005',
    serialNumber: 'SN-CP004-C',
    workTitle: 'Safety Preventive Maintenance',
    stationName: 'Station C',
    location: 'Airport Parking',
    cpId: 'CP004',
    priority: 2,
    maintenanceDue: dayjs().add(36, 'day').format('YYYY-MM-DD'),
    assignee: 'David Foster',
    charger: 'Tritium RTM75',
    status: 'Assigned'
  },
  {
    id: 'PM-1006',
    serialNumber: 'SN-CP005-D',
    workTitle: 'Preventive Maintenance',
    stationName: 'Station D',
    location: 'Highway Plaza',
    cpId: 'CP005',
    priority: 3,
    maintenanceDue: dayjs().add(26, 'day').format('YYYY-MM-DD'),
    assignee: 'Emma Green',
    charger: 'Tesla Supercharger V3',
    status: 'UnAssigned'
  },
  {
    id: 'PM-1007',
    serialNumber: 'SN-CP002-A',
    workTitle: 'Biannual Preventive Maintenance',
    stationName: 'Station A',
    location: 'Downtown Charging Hub',
    cpId: 'CP002',
    priority: 1,
    maintenanceDue: dayjs().add(74, 'day').format('YYYY-MM-DD'),
    assignee: 'Carol Evans',
    charger: 'Delta UFC 150',
    status: 'Assigned'
  },
  {
    id: 'PM-1008',
    serialNumber: 'SN-CP006-E',
    workTitle: 'Preventive Maintenance',
    stationName: 'Station E',
    location: 'Shopping Center',
    cpId: 'CP006',
    priority: 3,
    maintenanceDue: dayjs().add(21, 'day').format('YYYY-MM-DD'),
    assignee: 'Alice Cooper',
    charger: 'ABB Terra 54',
    status: 'UnAssigned'
  }
];

const serviceWorksData: ServiceWork[] = [
  {
    key: '1',
    id: '1',
    workId: 'SW001',
    title: 'Charger Maintenance - Station A',
    description: 'Routine maintenance for DC fast charger at Station A',
    template: 'Standard Service Template',
    stage: 'assigned',
    priority: 'medium',
    status: 'in-progress',
    owner: 'John Smith',
    members: ['John Smith', 'Sarah Johnson'],
    scheduledDate: '2024-01-20',
    createdDate: '2024-01-15',
    location: 'Station A - Downtown',
    progress: 25,
    estimatedHours: 4,
    actualHours: 1,
    completed: false,
    createdAt: '2024-01-15 09:00:00',
    updatedAt: '2024-01-15 09:00:00',
    state: 'Maharashtra',
    lead: 'John Smith',
    createdBy: 'Admin User',
    assignedBy: 'Manager Ravi',
    assignee: 'John Smith',
    dueDate: '2024-01-20'
  },
  {
    key: '2',
    id: '2',
    workId: 'SW002',
    title: 'Connector Replacement - Station B',
    description: 'Replace damaged Type 2 connector at Station B',
    template: 'Connector Service Template',
    stage: 'working',
    priority: 'high',
    status: 'in-progress',
    owner: 'Mike Wilson',
    members: ['Mike Wilson', 'Emily Davis'],
    scheduledDate: '2024-01-18',
    createdDate: '2024-01-16',
    location: 'Station B - Mall Area',
    progress: 60,
    estimatedHours: 2,
    actualHours: 1.2,
    completed: false,
    createdAt: '2024-01-16 10:30:00',
    updatedAt: '2024-01-16 10:30:00',
    state: 'Karnataka',
    lead: 'Sarah Johnson',
    createdBy: 'System',
    assignedBy: 'Tamizh Vanan',
    assignee: 'Mike Wilson',
    dueDate: '2024-01-18'
  },
  {
    key: '3',
    id: '3',
    workId: 'SW003',
    title: 'Software Update - Station C',
    description: 'Update charging station software to latest version',
    template: 'Software Update Template',
    stage: 'unassigned',
    priority: 'low',
    status: 'not-started',
    owner: '',
    members: [],
    scheduledDate: '2024-01-25',
    createdDate: '2024-01-17',
    location: 'Station C - Airport',
    progress: 0,
    estimatedHours: 1,
    actualHours: 0,
    completed: false,
    createdAt: '2024-01-17 14:15:00',
    updatedAt: '2024-01-17 14:15:00',
    state: 'Tamil Nadu',
    lead: 'Mike Wilson',
    createdBy: 'Rohit Kumar',
    assignedBy: 'Arvind Sharma',
    dueDate: '2024-01-25'
  },
  {
    key: '4',
    id: '4',
    workId: 'SW004',
    title: 'Emergency Repair - Station D',
    description: 'Emergency repair for power supply issue',
    template: 'Emergency Service Template',
    stage: 'completed',
    priority: 'urgent',
    status: 'completed',
    owner: 'David Brown',
    members: ['David Brown', 'Lisa Anderson'],
    scheduledDate: '2024-01-17',
    createdDate: '2024-01-17',
    location: 'Station D - Highway',
    progress: 100,
    estimatedHours: 6,
    actualHours: 5.5,
    completed: true,
    createdAt: '2024-01-17 08:00:00',
    updatedAt: '2024-01-17 16:30:00',
    state: 'Delhi',
    lead: 'Lisa Brown',
    createdBy: 'Tamizh Vanan',
    assignedBy: 'Admin User',
    assignee: 'David Brown',
    dueDate: '2024-01-17'
  },
  // Additional Unassigned Work Items
  {
    key: '5',
    id: '5',
    workId: 'SW005',
    title: 'Cable Inspection - Station E',
    description: 'Inspect and test charging cables for wear and tear',
    template: 'Inspection Template',
    stage: 'unassigned',
    priority: 'medium',
    status: 'not-started',
    owner: '',
    members: [],
    scheduledDate: '2024-01-22',
    createdDate: '2024-01-18',
    location: 'Station E - Shopping Center',
    progress: 0,
    estimatedHours: 3,
    actualHours: 0,
    completed: false,
    createdAt: '2024-01-18 11:00:00',
    updatedAt: '2024-01-18 11:00:00',
    state: 'Gujarat',
    lead: 'David Chen',
    createdBy: 'Arvind Sharma',
    assignedBy: 'Rohit Kumar',
    dueDate: '2024-01-22'
  },
  {
    key: '6',
    id: '6',
    workId: 'SW006',
    title: 'Display Screen Calibration',
    description: 'Calibrate touch screen display for better user experience',
    template: 'Calibration Template',
    stage: 'unassigned',
    priority: 'low',
    status: 'not-started',
    owner: '',
    members: [],
    scheduledDate: '2024-01-24',
    createdDate: '2024-01-19',
    location: 'Station F - Office Complex',
    progress: 0,
    estimatedHours: 2,
    actualHours: 0,
    completed: false,
    createdAt: '2024-01-19 13:30:00',
    updatedAt: '2024-01-19 13:30:00',
    state: 'Telangana',
    lead: 'Tom Anderson',
    createdBy: 'Admin User',
    assignedBy: 'Tamizh Vanan',
    dueDate: '2024-01-24'
  },
  {
    key: '7',
    id: '7',
    workId: 'SW007',
    title: 'Network Connectivity Check',
    description: 'Verify network connectivity and data transmission',
    template: 'Network Template',
    stage: 'unassigned',
    priority: 'medium',
    status: 'not-started',
    owner: '',
    members: [],
    scheduledDate: '2024-01-26',
    createdDate: '2024-01-20',
    location: 'Station G - Residential Area',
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
    dueDate: '2024-01-26'
  },
  // Additional Assigned Work Items
  {
    key: '8',
    id: '8',
    workId: 'SW008',
    title: 'Ground Fault Testing - Station H',
    description: 'Test ground fault protection systems',
    template: 'Safety Testing Template',
    stage: 'assigned',
    priority: 'high',
    status: 'in-progress',
    owner: 'Sarah Johnson',
    members: ['Sarah Johnson', 'Tom Wilson'],
    scheduledDate: '2024-01-21',
    createdDate: '2024-01-19',
    location: 'Station H - Industrial Zone',
    progress: 15,
    estimatedHours: 4,
    actualHours: 0.6,
    completed: false,
    createdAt: '2024-01-19 14:20:00',
    updatedAt: '2024-01-19 14:20:00',
    state: 'Maharashtra',
    lead: 'Sarah Johnson',
    createdBy: 'Rohit Kumar',
    assignedBy: 'Admin User',
    assignee: 'Sarah Johnson',
    dueDate: '2024-01-21'
  },
  {
    key: '9',
    id: '9',
    workId: 'SW009',
    title: 'Payment System Update',
    description: 'Update payment processing system to latest version',
    template: 'Payment System Template',
    stage: 'assigned',
    priority: 'medium',
    status: 'in-progress',
    owner: 'Mike Wilson',
    members: ['Mike Wilson'],
    scheduledDate: '2024-01-23',
    createdDate: '2024-01-20',
    location: 'Station I - Business District',
    progress: 30,
    estimatedHours: 3,
    actualHours: 0.9,
    completed: false,
    createdAt: '2024-01-20 10:45:00',
    updatedAt: '2024-01-20 10:45:00',
    state: 'Karnataka',
    lead: 'Mike Wilson',
    createdBy: 'Tamizh Vanan',
    assignedBy: 'Rohit Kumar',
    assignee: 'Mike Wilson',
    dueDate: '2024-01-23'
  },
  // Additional Working Work Items
  {
    key: '10',
    id: '10',
    workId: 'SW010',
    title: 'Cooling System Maintenance',
    description: 'Clean and service cooling fans and heat sinks',
    template: 'Cooling Maintenance Template',
    stage: 'working',
    priority: 'medium',
    status: 'in-progress',
    owner: 'Emily Davis',
    members: ['Emily Davis', 'Alex Chen'],
    scheduledDate: '2024-01-19',
    createdDate: '2024-01-18',
    location: 'Station J - University Campus',
    progress: 75,
    estimatedHours: 2.5,
    actualHours: 1.9,
    completed: false,
    createdAt: '2024-01-18 16:00:00',
    updatedAt: '2024-01-19 11:30:00',
    state: 'Tamil Nadu',
    lead: 'Lisa Brown',
    createdBy: 'Arvind Sharma',
    assignedBy: 'Supervisor Amit',
    assignee: 'Emily Davis',
    dueDate: '2024-01-19'
  },
  {
    key: '11',
    id: '11',
    workId: 'SW011',
    title: 'Charging Port Cleaning',
    description: 'Deep clean and sanitize all charging ports',
    template: 'Cleaning Template',
    stage: 'working',
    priority: 'low',
    status: 'in-progress',
    owner: 'Lisa Anderson',
    members: ['Lisa Anderson'],
    scheduledDate: '2024-01-20',
    createdDate: '2024-01-19',
    location: 'Station K - Hospital',
    progress: 45,
    estimatedHours: 2,
    actualHours: 0.9,
    completed: false,
    createdAt: '2024-01-19 08:30:00',
    updatedAt: '2024-01-19 15:45:00',
    state: 'Delhi',
    lead: 'David Chen',
    createdBy: 'Admin User',
    assignedBy: 'Arvind Sharma',
    assignee: 'Lisa Anderson',
    dueDate: '2024-01-20'
  },
  {
    key: '12',
    id: '12',
    workId: 'SW012',
    title: 'Safety Inspection - Station L',
    description: 'Comprehensive safety inspection of all components',
    template: 'Safety Inspection Template',
    stage: 'working',
    priority: 'high',
    status: 'in-progress',
    owner: 'David Brown',
    members: ['David Brown', 'Sarah Johnson'],
    scheduledDate: '2024-01-18',
    createdDate: '2024-01-17',
    location: 'Station L - Sports Complex',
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
    dueDate: '2024-01-18'
  },
  // Additional Completed Work Items
  {
    key: '13',
    id: '13',
    workId: 'SW013',
    title: 'Routine Maintenance - Station M',
    description: 'Scheduled routine maintenance completed successfully',
    template: 'Routine Maintenance Template',
    stage: 'completed',
    priority: 'medium',
    status: 'completed',
    owner: 'John Smith',
    members: ['John Smith'],
    scheduledDate: '2024-01-16',
    createdDate: '2024-01-15',
    location: 'Station M - Park Area',
    progress: 100,
    estimatedHours: 3,
    actualHours: 2.8,
    completed: true,
    createdAt: '2024-01-15 09:00:00',
    updatedAt: '2024-01-16 12:30:00',
    state: 'Telangana',
    lead: 'John Smith',
    createdBy: 'Rohit Kumar',
    assignedBy: 'Director Priya',
    assignee: 'John Smith',
    dueDate: '2024-01-16'
  },
  {
    key: '14',
    id: '14',
    workId: 'SW014',
    title: 'Firmware Update - Station N',
    description: 'Successfully updated firmware to version 2.1.3',
    template: 'Firmware Update Template',
    stage: 'completed',
    priority: 'low',
    status: 'completed',
    owner: 'Mike Wilson',
    members: ['Mike Wilson'],
    scheduledDate: '2024-01-15',
    createdDate: '2024-01-14',
    location: 'Station N - Library',
    progress: 100,
    estimatedHours: 1,
    actualHours: 0.8,
    completed: true,
    createdAt: '2024-01-14 14:00:00',
    updatedAt: '2024-01-15 10:15:00',
    state: 'Uttar Pradesh',
    lead: 'Sarah Johnson',
    createdBy: 'Tamizh Vanan',
    assignedBy: 'Tamizh Vanan',
    assignee: 'Mike Wilson',
    dueDate: '2024-01-15'
  },
  {
    key: '15',
    id: '15',
    workId: 'SW015',
    title: 'Cable Replacement - Station O',
    description: 'Replaced damaged charging cable with new one',
    template: 'Cable Replacement Template',
    stage: 'completed',
    priority: 'high',
    status: 'completed',
    owner: 'Emily Davis',
    members: ['Emily Davis', 'Alex Chen'],
    scheduledDate: '2024-01-14',
    createdDate: '2024-01-13',
    location: 'Station O - Train Station',
    progress: 100,
    estimatedHours: 2,
    actualHours: 1.5,
    completed: true,
    createdAt: '2024-01-13 11:30:00',
    updatedAt: '2024-01-14 13:45:00',
    state: 'Maharashtra',
    lead: 'Mike Wilson',
    createdBy: 'Arvind Sharma',
    assignedBy: 'Arvind Sharma',
    assignee: 'Emily Davis',
    dueDate: '2024-01-14'
  },
  // Additional work items for better container population
  {
    key: '16',
    id: '16',
    workId: 'SW016',
    title: 'Software Update - Station P',
    description: 'Update charging station software to latest version',
    template: 'Software Service Template',
    stage: 'unassigned',
    priority: 'medium',
    status: 'not-started',
    owner: '',
    members: [],
    scheduledDate: '2024-01-25',
    createdDate: '2024-01-20',
    location: 'Station P - University',
    progress: 0,
    estimatedHours: 2,
    actualHours: 0,
    completed: false,
    createdAt: '2024-01-20 11:00:00',
    updatedAt: '2024-01-20 11:00:00',
    state: 'Karnataka',
    lead: 'Lisa Brown',
    createdBy: 'Admin User',
    assignedBy: 'Manager Ravi',
    assignee: 'Rohit Kumar',
    dueDate: '2024-01-25'
  },
  {
    key: '17',
    id: '17',
    workId: 'SW017',
    title: 'Cable Inspection - Station Q',
    description: 'Inspect and test all power cables at Station Q',
    template: 'Cable Service Template',
    stage: 'unassigned',
    priority: 'high',
    status: 'not-started',
    owner: '',
    members: [],
    scheduledDate: '2024-01-22',
    createdDate: '2024-01-19',
    location: 'Station Q - Hospital',
    progress: 0,
    estimatedHours: 4,
    actualHours: 0,
    completed: false,
    createdAt: '2024-01-19 15:30:00',
    updatedAt: '2024-01-19 15:30:00',
    state: 'Tamil Nadu',
    lead: 'David Chen',
    createdBy: 'System',
    assignedBy: 'Rohit Kumar',
    assignee: 'Tamizh Vanan',
    dueDate: '2024-01-22'
  },
  {
    key: '18',
    id: '18',
    workId: 'SW018',
    title: 'Display Screen Repair - Station R',
    description: 'Repair cracked display screen on Station R',
    template: 'Display Service Template',
    stage: 'assigned',
    priority: 'medium',
    status: 'in-progress',
    owner: 'David Brown',
    members: ['David Brown'],
    scheduledDate: '2024-01-21',
    createdDate: '2024-01-18',
    location: 'Station R - Shopping Center',
    progress: 30,
    estimatedHours: 3,
    actualHours: 0.9,
    completed: false,
    createdAt: '2024-01-18 09:15:00',
    updatedAt: '2024-01-18 09:15:00',
    state: 'Delhi',
    lead: 'Tom Anderson',
    createdBy: 'Rohit Kumar',
    assignedBy: 'Tamizh Vanan',
    assignee: 'David Brown',
    dueDate: '2024-01-21'
  },
  {
    key: '19',
    id: '19',
    workId: 'SW019',
    title: 'Payment System Test - Station S',
    description: 'Test and calibrate payment system at Station S',
    template: 'Payment Service Template',
    stage: 'assigned',
    priority: 'low',
    status: 'in-progress',
    owner: 'Sarah Johnson',
    members: ['Sarah Johnson', 'Tom Wilson'],
    scheduledDate: '2024-01-23',
    createdDate: '2024-01-20',
    location: 'Station S - Business District',
    progress: 15,
    estimatedHours: 2.5,
    actualHours: 0.4,
    completed: false,
    createdAt: '2024-01-20 13:45:00',
    updatedAt: '2024-01-20 13:45:00',
    state: 'Gujarat',
    lead: 'John Smith',
    createdBy: 'Tamizh Vanan',
    assignedBy: 'Admin User',
    assignee: 'Sarah Johnson',
    dueDate: '2024-01-23'
  },
  {
    key: '20',
    id: '20',
    workId: 'SW020',
    title: 'Ground Fault Testing - Station T',
    description: 'Perform ground fault testing on Station T',
    template: 'Electrical Service Template',
    stage: 'working',
    priority: 'high',
    status: 'in-progress',
    owner: 'Mike Wilson',
    members: ['Mike Wilson', 'Emily Davis'],
    scheduledDate: '2024-01-19',
    createdDate: '2024-01-17',
    location: 'Station T - Industrial Zone',
    progress: 75,
    estimatedHours: 3.5,
    actualHours: 2.6,
    completed: false,
    createdAt: '2024-01-17 08:00:00',
    updatedAt: '2024-01-17 08:00:00',
    state: 'Telangana',
    lead: 'Sarah Johnson',
    createdBy: 'Arvind Sharma',
    assignedBy: 'Admin User',
    assignee: 'Mike Wilson',
    dueDate: '2024-01-19'
  },
  {
    key: '21',
    id: '21',
    workId: 'SW021',
    title: 'Cooling System Maintenance - Station U',
    description: 'Clean and maintain cooling system at Station U',
    template: 'Cooling Service Template',
    stage: 'working',
    priority: 'medium',
    status: 'in-progress',
    owner: 'John Smith',
    members: ['John Smith'],
    scheduledDate: '2024-01-20',
    createdDate: '2024-01-18',
    location: 'Station U - Residential Area',
    progress: 50,
    estimatedHours: 2,
    actualHours: 1,
    completed: false,
    createdAt: '2024-01-18 10:30:00',
    updatedAt: '2024-01-18 10:30:00',
    state: 'Uttar Pradesh',
    lead: 'Mike Wilson',
    createdBy: 'Admin User',
    assignedBy: 'Rohit Kumar',
    assignee: 'John Smith',
    dueDate: '2024-01-20'
  },
  {
    key: '22',
    id: '22',
    workId: 'SW022',
    title: 'Safety Inspection - Station V',
    description: 'Complete safety inspection and certification for Station V',
    template: 'Safety Service Template',
    stage: 'completed',
    priority: 'high',
    status: 'completed',
    owner: 'Lisa Chen',
    members: ['Lisa Chen', 'Robert Kim'],
    scheduledDate: '2024-01-15',
    createdDate: '2024-01-12',
    location: 'Station V - Government Building',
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
    dueDate: '2024-01-15'
  },
  {
    key: '23',
    id: '23',
    workId: 'SW023',
    title: 'Communication Module Update - Station W',
    description: 'Update communication module firmware at Station W',
    template: 'Communication Service Template',
    stage: 'completed',
    priority: 'medium',
    status: 'completed',
    owner: 'Alex Turner',
    members: ['Alex Turner'],
    scheduledDate: '2024-01-14',
    createdDate: '2024-01-11',
    location: 'Station W - Tech Park',
    progress: 100,
    estimatedHours: 1.5,
    actualHours: 1.3,
    completed: true,
    createdAt: '2024-01-11 14:20:00',
    updatedAt: '2024-01-14 11:45:00',
    state: 'Karnataka',
    lead: 'David Chen',
    createdBy: 'Rohit Kumar',
    assignedBy: 'Arvind Sharma',
    assignee: 'Alex Turner',
    dueDate: '2024-01-14'
  },
  {
    key: '24',
    id: '24',
    workId: 'SW024',
    title: 'Emergency Stop Test - Station X',
    description: 'Test emergency stop functionality at Station X',
    template: 'Emergency Service Template',
    stage: 'unassigned',
    priority: 'urgent',
    status: 'not-started',
    owner: '',
    members: [],
    scheduledDate: '2024-01-24',
    createdDate: '2024-01-21',
    location: 'Station X - School District',
    progress: 0,
    estimatedHours: 1,
    actualHours: 0,
    completed: false,
    createdAt: '2024-01-21 16:00:00',
    updatedAt: '2024-01-21 16:00:00',
    state: 'Tamil Nadu',
    lead: 'Tom Anderson',
    createdBy: 'Tamizh Vanan',
    assignedBy: 'Admin User',
    assignee: 'Arvind Sharma',
    dueDate: '2024-01-24'
  },
  {
    key: '25',
    id: '25',
    workId: 'SW025',
    title: 'Load Testing - Station Y',
    description: 'Perform load testing on Station Y charging capacity',
    template: 'Load Test Service Template',
    stage: 'assigned',
    priority: 'low',
    status: 'in-progress',
    owner: 'Emily Davis',
    members: ['Emily Davis'],
    scheduledDate: '2024-01-26',
    createdDate: '2024-01-22',
    location: 'Station Y - Sports Complex',
    progress: 20,
    estimatedHours: 5,
    actualHours: 1,
    completed: false,
    createdAt: '2024-01-22 12:00:00',
    updatedAt: '2024-01-22 12:00:00',
    state: 'Delhi',
    lead: 'John Smith',
    createdBy: 'Arvind Sharma',
    assignedBy: 'Supervisor Amit',
    assignee: 'Emily Davis',
    dueDate: '2024-01-26'
  },
  // In-Review status mock data
  {
    key: '26',
    id: '26',
    workId: 'SW026',
    title: 'Final Inspection - Station Z',
    description: 'Conduct final inspection and quality check for Station Z',
    template: 'Inspection Service Template',
    stage: 'in-review',
    priority: 'high',
    status: 'in-progress',
    owner: 'Lisa Chen',
    members: ['Lisa Chen', 'Robert Kim'],
    scheduledDate: '2024-01-21',
    createdDate: '2024-01-19',
    location: 'Station Z - Corporate Office',
    progress: 90,
    estimatedHours: 3,
    actualHours: 2.7,
    completed: false,
    createdAt: '2024-01-19 14:30:00',
    updatedAt: '2024-01-21 10:15:00',
    state: 'Gujarat',
    lead: 'Sarah Johnson',
    createdBy: 'Admin User',
    assignedBy: 'Tamizh Vanan',
    assignee: 'Lisa Chen',
    dueDate: '2024-01-21'
  },
  {
    key: '27',
    id: '27',
    workId: 'SW027',
    title: 'Documentation Review - Station AA',
    description: 'Review and approve all documentation for Station AA installation',
    template: 'Documentation Service Template',
    stage: 'in-review',
    priority: 'medium',
    status: 'in-progress',
    owner: 'Alex Turner',
    members: ['Alex Turner'],
    scheduledDate: '2024-01-23',
    createdDate: '2024-01-20',
    location: 'Station AA - Research Center',
    progress: 85,
    estimatedHours: 2,
    actualHours: 1.7,
    completed: false,
    createdAt: '2024-01-20 09:45:00',
    updatedAt: '2024-01-22 16:20:00',
    state: 'Telangana',
    lead: 'Mike Wilson',
    createdBy: 'System',
    assignedBy: 'Arvind Sharma',
    assignee: 'Alex Turner',
    dueDate: '2024-01-23'
  },
  {
    key: '28',
    id: '28',
    workId: 'SW028',
    title: 'Safety Compliance Check - Station BB',
    description: 'Verify safety compliance and regulatory requirements for Station BB',
    template: 'Safety Compliance Template',
    stage: 'in-review',
    priority: 'urgent',
    status: 'in-progress',
    owner: 'Mike Wilson',
    members: ['Mike Wilson', 'Sarah Johnson'],
    scheduledDate: '2024-01-22',
    createdDate: '2024-01-21',
    location: 'Station BB - Manufacturing Plant',
    progress: 95,
    estimatedHours: 4,
    actualHours: 3.8,
    completed: false,
    createdAt: '2024-01-21 11:00:00',
    updatedAt: '2024-01-22 14:30:00',
    state: 'Uttar Pradesh',
    lead: 'Lisa Brown',
    createdBy: 'Rohit Kumar',
    assignedBy: 'Director Priya',
    assignee: 'Mike Wilson',
    dueDate: '2024-01-22'
  },
  {
    key: '29',
    id: '29',
    workId: 'SW029',
    title: 'Performance Testing - Station CC',
    description: 'Complete performance testing and validation for Station CC',
    template: 'Performance Test Template',
    stage: 'in-review',
    priority: 'medium',
    status: 'in-progress',
    owner: 'John Smith',
    members: ['John Smith', 'David Brown'],
    scheduledDate: '2024-01-24',
    createdDate: '2024-01-22',
    location: 'Station CC - Distribution Center',
    progress: 88,
    estimatedHours: 3.5,
    actualHours: 3.1,
    completed: false,
    createdAt: '2024-01-22 08:30:00',
    updatedAt: '2024-01-23 12:45:00',
    state: 'Maharashtra',
    lead: 'David Chen',
    createdBy: 'Tamizh Vanan',
    assignedBy: 'Rohit Kumar',
    assignee: 'John Smith',
    dueDate: '2024-01-24'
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

const WorkManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState<string>('');
  const [isCreateWorkModalOpen, setIsCreateWorkModalOpen] = useState(false);
  const [createWorkForm] = Form.useForm();
  const [isWorkDetailsModalVisible, setIsWorkDetailsModalVisible] = useState(false);
  const [selectedWorkDetails, setSelectedWorkDetails] = useState<WorkDetailsData | null>(null);
  const [isTemplateSwapMode, setIsTemplateSwapMode] = useState(false);
  const [isViewTemplateModalOpen, setIsViewTemplateModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<MockTemplate>(DEFAULT_WORK_TEMPLATE);
  const [localTasks, setLocalTasks] = useState<any[]>([]);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskType, setNewTaskType] = useState('string');

  React.useEffect(() => {
    if (isCreateWorkModalOpen) {
      setLocalTasks(getTemplateTasks(selectedTemplate));
      setEditingTaskId(null);
      setIsAddingTask(false);
    } else {
      setIsTemplateSwapMode(false);
      setIsViewTemplateModalOpen(false);
      setSelectedTemplate(DEFAULT_WORK_TEMPLATE);
    }
  }, [selectedTemplate, isCreateWorkModalOpen]);

  const handleTemplateSelect = (templateId: string) => {
    const template = WORK_MOCK_TEMPLATES.find((item) => item.templateId === templateId);
    if (!template) return;

    setSelectedTemplate(template);
    createWorkForm.setFieldValue('template', templateId);
    setIsTemplateSwapMode(false);
  };

  const handleSwapClick = () => {
    setIsTemplateSwapMode((prev) => !prev);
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
    let filtered = serviceWorksData;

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
  }, [searchValue, activeCard]);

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
    console.log('Issue PM work from Work Management:', formData);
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
                    <span>{work.cpId}</span>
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
  const stageOrder: WorkStage[] = ['unassigned', 'assigned', 'working', 'in-review', 'completed'];
  const stageLabels: Record<WorkStage, string> = {
    unassigned: 'Unassigned',
    assigned: 'Assigned',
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

    // Navigate to work details page
    navigate('/work-details/' + newWorkId, {
      state: {
        workData: {
          workId: newWorkId,
          title: values.title,
          description: values.description,
          template: values.template,
          status: 'Unassigned',
          priority: values.priority,
          owner: values.teamLead || '',
          members: values.teamMembers || [],
          scheduledDate: values.dateRange?.[0]?.format('YYYY-MM-DD'),
          endDate: values.dateRange?.[1]?.format('YYYY-MM-DD'),
          createdDate: new Date().toISOString().split('T')[0],
          location: `${values.chargingStation} - ${values.chargePoint} `,
          progress: 0,
          serviceType: values.serviceType || 'Internal',
          attachments: [],
          checklist: []
        }
      }
    });
  };

  const handleWorkCardClick = (work: ServiceWork) => {
    setSelectedWorkDetails(serviceWorkToWorkDetailsData(work));
    setIsWorkDetailsModalVisible(true);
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
      title: 'Lead',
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
    const diff = dayjs().diff(dayjs(createdDate), 'day');
    return `${diff} days`;
  };

  const getScheduledRange = (start: string, end?: string) => {
    const startDate = dayjs(start).format('DD MMM YYYY');
    const endDate = end ? dayjs(end).format('DD MMM YYYY') : startDate;
    return `${startDate} - ${endDate}`;
  };

  // New Summary Cards Data
  const summaryCards = [
    { key: 'All', label: 'All', count: serviceWorksData.length },
    { key: 'Unassigned', label: 'Unassigned', count: serviceWorksData.filter(w => w.stage === 'unassigned').length },
    { key: 'Assigned', label: 'Assigned', count: serviceWorksData.filter(w => w.stage === 'assigned' || (w.status === 'in-progress' && w.progress > 0 && w.progress < 10 && w.stage !== 'working')).length },
    { key: 'Working', label: 'Working', count: serviceWorksData.filter(w => w.stage === 'working').length },
    { key: 'Under Review', label: 'Under Review', count: serviceWorksData.filter(w => w.stage === 'in-review').length },
    { key: 'Completed', label: 'Completed', count: serviceWorksData.filter(w => w.stage === 'completed').length },
  ];

  // Table columns mimicking screenshot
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
      title: 'Charger Station & CPID',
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
        // Mocking station name and CPID consistently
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
      title: 'Work Title',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (text: string) => {
        // Simplified title matching mock
        let simpleTitle = 'service';
        if (text.toLowerCase().includes('connector')) simpleTitle = 'Connector replacement work';
        else if (text.toLowerCase().includes('cable')) simpleTitle = 'Cable issue';
        else if (text.toLowerCase().includes('update')) simpleTitle = 'test issue';
        else if (text.toLowerCase().includes('repair')) simpleTitle = 'attachment';
        else if (text.toLowerCase().includes('test')) simpleTitle = 'test';
        else if (text.toLowerCase().includes('cooling')) simpleTitle = 'coolent change';
        else if (text.toLowerCase().includes('inspection')) simpleTitle = 'TET';

        return <span style={{ fontSize: '13px', color: '#262626' }}>{simpleTitle}</span>;
      }
    },
    {
      title: 'Assignees',
      key: 'assignees',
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
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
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
      title: 'Age',
      dataIndex: 'createdDate',
      key: 'age',
      width: 100,
      render: (text: string) => (
        <span style={{ fontSize: '13px', color: '#262626' }}>{getAge(text)}</span>
      ),
    },
    {
      title: 'Scheduled For',
      key: 'scheduled',
      width: 200,
      render: (_: any, record: ServiceWork) => (
        <span style={{ fontSize: '13px', color: '#262626' }}>{getScheduledRange(record.scheduledDate, record.dueDate)}</span>
      ),
    },

  ];

  return (
    <div className="work-management-page">
      <div className="page-header">
        <Breadcrumb style={{ color: '#666666' }}>
          <Breadcrumb.Item>
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faHome} style={{ color: '#666666' }} />}
              onClick={() => navigate('/')}
              style={{ padding: 0, height: 'auto', color: '#666666' }}
            />
          </Breadcrumb.Item>
          <Breadcrumb.Item>Work Management</Breadcrumb.Item>
        </Breadcrumb>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1>Work Management</h1>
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
        title={editingWork ? 'Edit Service Work' : 'Create Service Work'}
        open={isCreateWorkModalOpen}
        onCancel={handleCloseCreateWorkModal}
        footer={null}
        width={860}
        destroyOnClose
        bodyStyle={{ padding: '16px' }}
      >
        <Form
          form={createWorkForm}
          layout="vertical"
          onFinish={handleCreateWork}
          style={{ marginTop: 8 }}
        >
          {/* Work Title */}
          <Form.Item
            name="title"
            label="Work Title"
            rules={[
              { required: true, message: 'Please enter the work title.' },
              { max: 100, message: 'Title cannot exceed 100 characters.' }
            ]}
            style={{ marginBottom: 16 }}
          >
            <Input
              placeholder="Enter work title (max 100 characters)"
              maxLength={100}
              suffix={<span style={{ color: '#999', fontSize: '12px' }}>
                {createWorkForm.getFieldValue('title')?.length || 0} / 100
              </span>}
            />
          </Form.Item>

          {/* Template Selection */}
          <Form.Item
            label="Template"
            required
            className="issue-work-template-field"
            style={{ marginBottom: 16 }}
          >
            <div className="issue-work-template-row">
              <div className="issue-work-template-content">
                {isTemplateSwapMode ? (
                  <Select
                    placeholder="Select template"
                    value={selectedTemplate.templateId}
                    onChange={handleTemplateSelect}
                  >
                    {WORK_MOCK_TEMPLATES.map((template) => (
                      <Option key={template.templateId} value={template.templateId}>
                        {template.templateTitle}
                      </Option>
                    ))}
                  </Select>
                ) : (
                  <div className="issue-work-template-display">
                    {selectedTemplate.templateTitle}
                  </div>
                )}
              </div>
              <div className="issue-work-template-actions">
                <Button
                  size="small"
                  icon={<FontAwesomeIcon icon={faEye} />}
                  onClick={() => setIsViewTemplateModalOpen(true)}
                >
                  View
                </Button>
                <Button
                  size="small"
                  icon={<FontAwesomeIcon icon={faRightLeft} />}
                  onClick={handleSwapClick}
                >
                  Swap
                </Button>
              </div>
            </div>
          </Form.Item>

          {/* Priority */}
          <Form.Item
            name="priority"
            label="Priority"
            rules={[
              { required: true, message: 'Please select priority.' }
            ]}
            style={{ marginBottom: 16 }}
          >
            <Select placeholder="Choose priority">
              <Option value="Low">Low</Option>
              <Option value="Medium">Medium</Option>
              <Option value="High">High</Option>
              <Option value="Critical">Critical</Option>
            </Select>
          </Form.Item>

          {/* Charging Station and Charge Point Row */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="chargingStation"
                label="Charging Station"
                rules={[
                  { required: true, message: 'Please select a charging station.' }
                ]}
                style={{ marginBottom: 16 }}
              >
                <Select placeholder="Choose charge station">
                  <Option value="Station A">Station A</Option>
                  <Option value="Station B">Station B</Option>
                  <Option value="Station C">Station C</Option>
                  <Option value="Station D">Station D</Option>
                  <Option value="Station E">Station E</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="chargePoint"
                label="Charge Point"
                rules={[
                  { required: true, message: 'Please select a charge point.' }
                ]}
                style={{ marginBottom: 16 }}
              >
                <Select placeholder="Choose CPID">
                  <Option value="CP001">CP001</Option>
                  <Option value="CP002">CP002</Option>
                  <Option value="CP003">CP003</Option>
                  <Option value="CP004">CP004</Option>
                  <Option value="CP005">CP005</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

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
                  Recommended preventive works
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
                    cpId: work.cpId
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
                    { title: 'CPID', dataIndex: 'cpId', key: 'cpId' },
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

          {/* Date Range */}
          <Form.Item
            name="dateRange"
            label="Date Range"
            rules={[
              { required: true, message: 'Please select date range.' }
            ]}
            style={{ marginBottom: 16 }}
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

          {/* Team Lead and Team Members Row */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="teamLead"
                label="Team Lead"
                rules={[
                  { required: true, message: 'Please select a team lead.' }
                ]}
                style={{ marginBottom: 16 }}
              >
                <Select placeholder="Choose lead">
                  <Option value="John Smith">John Smith</Option>
                  <Option value="Sarah Johnson">Sarah Johnson</Option>
                  <Option value="Mike Wilson">Mike Wilson</Option>
                  <Option value="Lisa Brown">Lisa Brown</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="teamMembers"
                label="Team Members"
                rules={[
                  { required: true, message: 'Please select team members.' }
                ]}
                style={{ marginBottom: 16 }}
              >
                <Select
                  mode="multiple"
                  placeholder="Choose team members"
                  style={{ borderColor: createWorkForm.getFieldError('teamMembers') ? 'red' : undefined }}
                >
                  <Option value="Alice Cooper">Alice Cooper</Option>
                  <Option value="Bob Davis">Bob Davis</Option>
                  <Option value="Carol Evans">Carol Evans</Option>
                  <Option value="David Foster">David Foster</Option>
                  <Option value="Emma Green">Emma Green</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {/* Attachments */}
          <Form.Item label="Attachments" style={{ marginBottom: 16 }}>
            <Upload.Dragger
              name="files"
              multiple
              beforeUpload={() => false}
              style={{
                border: '2px dashed #d9d9d9',
                borderRadius: '6px',
                backgroundColor: '#fafafa',
                padding: '12px'
              }}
            >
              <div style={{ padding: '8px' }}>
                <FontAwesomeIcon icon={faPaperclip} style={{
                  fontSize: '24px',
                  color: '#ff4d4f',
                  marginBottom: '8px'
                }} />
                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
                  Click or drag file to this area to upload
                </p>
              </div>
            </Upload.Dragger>
          </Form.Item>

          {/* Footer */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '16px',
            paddingTop: '12px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button
              onClick={handleCloseCreateWorkModal}
              style={{
                border: '1px solid #d9d9d9',
                backgroundColor: 'white',
                color: '#262626'
              }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                backgroundColor: colors.primary.main,
                borderColor: colors.primary.main
              }}
            >
              {editingWork ? 'Update' : 'OK'}
            </Button>
          </div>
        </Form>
      </Modal>

      <Modal
        title={`Template Tasks — ${selectedTemplate.templateTitle}`}
        open={isViewTemplateModalOpen}
        onCancel={() => setIsViewTemplateModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsViewTemplateModalOpen(false)}>
            Close
          </Button>
        ]}
        width={720}
        className="issue-work-template-view-modal"
        centered
        destroyOnClose
      >
        <div className="issue-work-template-task-list" style={{ paddingBottom: 16 }}>
          {localTasks.length === 0 ? (
            <div className="issue-work-template-empty">No tasks configured for this template.</div>
          ) : (
            <div className="template-builder-page">
              {localTasks.map((task) => (
                <div
                  key={task.id}
                  className="checklist-task-item"
                  style={{
                    position: 'relative',
                    marginBottom: 12,
                    padding: '12px 16px',
                    background: '#fff',
                    borderRadius: 4,
                    border: '1px solid #f0f0f0'
                  }}
                >
                  <Row gutter={[6, 6]} align="middle">
                    <Col flex="1">
                      {editingTaskId === task.id ? (
                        <Input 
                          value={editingText} 
                          onChange={(e) => setEditingText(e.target.value)} 
                          size="small" 
                        />
                      ) : (
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#333', padding: '4px 0' }}>
                          {task.description || 'No description'}
                          {task.required && (
                            <span style={{ color: '#ff4d4f', marginLeft: 4 }}>*</span>
                          )}
                        </div>
                      )}
                    </Col>
                    <Col style={{ width: '160px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px' }}>
                      {editingTaskId !== task.id && (
                        <Tag
                          color={getDataTypeColor(task.dataType)}
                          style={{
                            fontSize: '11px',
                            fontWeight: 500,
                            padding: '2px 8px',
                            borderRadius: '4px',
                            border: 'none',
                            margin: 0
                          }}
                        >
                          {getDataTypeLabel(task.dataType) || '-'}
                        </Tag>
                      )}
                      {editingTaskId === task.id ? (
                        <>
                          <Button 
                            type="text" 
                            size="small" 
                            icon={<FontAwesomeIcon icon={faCheck} style={{ color: '#52c41a' }} />} 
                            onClick={() => {
                              setLocalTasks(localTasks.map(t => t.id === task.id ? { ...t, description: editingText } : t));
                              setEditingTaskId(null);
                            }}
                          />
                          <Button 
                            type="text" 
                            size="small" 
                            icon={<FontAwesomeIcon icon={faTimes} style={{ color: '#ff4d4f' }} />} 
                            onClick={() => setEditingTaskId(null)}
                          />
                        </>
                      ) : (
                        <>
                          <Button 
                            type="text" 
                            size="small" 
                            icon={<FontAwesomeIcon icon={faEdit} />} 
                            onClick={() => {
                              setEditingTaskId(task.id);
                              setEditingText(task.description);
                            }}
                          />
                          <Button 
                            type="text" 
                            size="small" 
                            icon={<FontAwesomeIcon icon={faTrash} style={{ color: '#ff4d4f' }} />} 
                            onClick={() => {
                              setLocalTasks(localTasks.filter(t => t.id !== task.id));
                            }}
                          />
                        </>
                      )}
                    </Col>
                  </Row>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '16px' }}>
          {isAddingTask ? (
            <div
              className="checklist-task-item"
              style={{
                position: 'relative',
                background: '#fff',
                borderRadius: 4,
                border: '1px solid #1890ff',
                padding: '12px 16px'
              }}
            >
              <Row gutter={[6, 6]} align="middle">
                <Col flex="1">
                  <Input 
                    placeholder="Task description"
                    value={newTaskText} 
                    onChange={(e) => setNewTaskText(e.target.value)} 
                    size="small" 
                    onPressEnter={() => {
                      if (newTaskText.trim()) {
                        setLocalTasks([...localTasks, { id: `task-${Date.now()}`, description: newTaskText, dataType: newTaskType, required: true }]);
                        setIsAddingTask(false);
                        setNewTaskText('');
                      }
                    }}
                  />
                </Col>
                <Col style={{ width: '160px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px' }}>
                  <Select 
                    value={newTaskType} 
                    onChange={(val) => setNewTaskType(val)}
                    size="small"
                    style={{ width: 90 }}
                  >
                    <Option value="string">Text</Option>
                    <Option value="boolean">Yes/No</Option>
                    <Option value="image">Image</Option>
                  </Select>
                  <Button 
                    type="text" 
                    size="small" 
                    icon={<FontAwesomeIcon icon={faCheck} style={{ color: '#52c41a' }} />} 
                    onClick={() => {
                      if (newTaskText.trim()) {
                        setLocalTasks([...localTasks, { id: `task-${Date.now()}`, description: newTaskText, dataType: newTaskType, required: true }]);
                        setIsAddingTask(false);
                        setNewTaskText('');
                      }
                    }}
                  />
                  <Button 
                    type="text" 
                    size="small" 
                    icon={<FontAwesomeIcon icon={faTimes} style={{ color: '#ff4d4f' }} />} 
                    onClick={() => {
                      setIsAddingTask(false);
                      setNewTaskText('');
                    }}
                  />
                </Col>
              </Row>
            </div>
          ) : (
            <Button 
              type="dashed" 
              block 
              icon={<FontAwesomeIcon icon={faPlus} />} 
              onClick={() => setIsAddingTask(true)}
            >
              Add Task
            </Button>
          )}
        </div>
      </Modal>

      <WorkDetailsModal
        open={isWorkDetailsModalVisible}
        workData={selectedWorkDetails}
        onClose={() => {
          setIsWorkDetailsModalVisible(false);
          setSelectedWorkDetails(null);
        }}
      />

      <IssueWorkModal
        visible={isIssueWorkModalVisible}
        onClose={handleIssueWorkClose}
        onOk={handleIssueWorkConfirm}
        initialData={selectedIssueWork || undefined}
      />

      <ExportWorkReportModal
        visible={exportModalVisible}
        onClose={() => setExportModalVisible(false)}
      />
    </div>
  );
};

export default WorkManagementPage;
