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
  Empty
} from 'antd';
import { colors } from '../../styles/theme';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperclip, faHome, faPlus, faEye, faEdit, faTrash, faEllipsisVertical, faInfoCircle, faSearch, faDownload, faAnglesUp, faAngleUp, faEquals, faAngleDown, faAnglesDown, faCheck, faTimes, faRightLeft, faPen } from '@fortawesome/free-solid-svg-icons';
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
    workTitle: 'EV Charger Diagnostics and Repair',
    stationName: 'Shell Recharge',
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
    workTitle: 'DC Fast Charger Filter Replacement',
    stationName: 'Shell Recharge',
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
    workTitle: 'CCS2 Connector Cable Inspection',
    stationName: 'Shell Recharge',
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
    workTitle: 'RFID Reader Firmware Update',
    stationName: 'Tesco Extra',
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
    workTitle: 'Power Module Calibration',
    stationName: 'Heathrow T5',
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
    workTitle: 'Cooling System Maintenance',
    stationName: 'Moto Services',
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
    workTitle: 'Grid Connection Stability Check',
    stationName: 'Shell Recharge',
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
    workTitle: 'AC Charger Contactor Replacement',
    stationName: 'Westfield',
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
    title: 'EV Charger Preventive Maintenance - Shell Recharge',
    description: 'Routine maintenance for DC fast charger at Shell Recharge',
    template: 'Standard Service Template',
    stage: 'assigned',
    priority: 'medium',
    status: 'in-progress',
    owner: 'John Smith',
    members: ['John Smith', 'Sarah Johnson'],
    scheduledDate: '2024-01-20',
    createdDate: '2024-01-15',
    location: 'Shell Recharge - Downtown',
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
    title: 'CCS2 Connector Replacement - Tesco Extra',
    description: 'Replace damaged Type 2 connector at Tesco Extra',
    template: 'Connector Service Template',
    stage: 'working',
    priority: 'high',
    status: 'in-progress',
    owner: 'Mike Wilson',
    members: ['Mike Wilson', 'Emily Davis'],
    scheduledDate: '2024-01-18',
    createdDate: '2024-01-16',
    location: 'Tesco Extra - Mall Area',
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
    createdBy: 'Rohit Kumar',
    assignedBy: 'Arvind Sharma',
    dueDate: '2024-01-25'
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
    createdBy: 'Arvind Sharma',
    assignedBy: 'Rohit Kumar',
    dueDate: '2024-01-22'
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
    assignedBy: 'Tamizh Vanan',
    dueDate: '2024-01-24'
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
    dueDate: '2024-01-26'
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
    createdBy: 'Rohit Kumar',
    assignedBy: 'Admin User',
    assignee: 'Sarah Johnson',
    dueDate: '2024-01-21'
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
    createdBy: 'Arvind Sharma',
    assignedBy: 'Supervisor Amit',
    assignee: 'Emily Davis',
    dueDate: '2024-01-19'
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
    assignedBy: 'Arvind Sharma',
    assignee: 'Lisa Anderson',
    dueDate: '2024-01-20'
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
    dueDate: '2024-01-18'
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
    createdBy: 'Rohit Kumar',
    assignedBy: 'Director Priya',
    assignee: 'John Smith',
    dueDate: '2024-01-16'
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
    createdBy: 'Tamizh Vanan',
    assignedBy: 'Tamizh Vanan',
    assignee: 'Mike Wilson',
    dueDate: '2024-01-15'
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
    assignedBy: 'Manager Ravi',
    assignee: 'Rohit Kumar',
    dueDate: '2024-01-25'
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
    assignedBy: 'Rohit Kumar',
    assignee: 'Tamizh Vanan',
    dueDate: '2024-01-22'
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
    createdBy: 'Rohit Kumar',
    assignedBy: 'Tamizh Vanan',
    assignee: 'David Brown',
    dueDate: '2024-01-21'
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
    createdBy: 'Tamizh Vanan',
    assignedBy: 'Admin User',
    assignee: 'Sarah Johnson',
    dueDate: '2024-01-23'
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
    createdBy: 'Arvind Sharma',
    assignedBy: 'Admin User',
    assignee: 'Mike Wilson',
    dueDate: '2024-01-19'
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
    assignedBy: 'Rohit Kumar',
    assignee: 'John Smith',
    dueDate: '2024-01-20'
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
    dueDate: '2024-01-15'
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
    createdBy: 'Rohit Kumar',
    assignedBy: 'Arvind Sharma',
    assignee: 'Alex Turner',
    dueDate: '2024-01-14'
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
    createdBy: 'Tamizh Vanan',
    assignedBy: 'Admin User',
    assignee: 'Arvind Sharma',
    dueDate: '2024-01-24'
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
    assignedBy: 'Tamizh Vanan',
    assignee: 'Lisa Chen',
    dueDate: '2024-01-21'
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
    assignedBy: 'Arvind Sharma',
    assignee: 'Alex Turner',
    dueDate: '2024-01-23'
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
    createdBy: 'Rohit Kumar',
    assignedBy: 'Director Priya',
    assignee: 'Mike Wilson',
    dueDate: '2024-01-22'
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
  const [selectedWork, setSelectedWork] = useState<ServiceWork | null>(null);
  const [worksData, setWorksData] = useState<ServiceWork[]>(serviceWorksData);
  const [createWorkForm] = Form.useForm();
      const [selectedTemplate, setSelectedTemplate] = useState<MockTemplate>({ templateId: '', templateTitle: '' } as any as MockTemplate);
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
                  setSelectedTemplate({ templateId: '', templateTitle: '' } as any as MockTemplate);
    }
  }, [selectedTemplate, isCreateWorkModalOpen]);

  const handleTemplateSelect = (templateId: string) => {
    const template = WORK_MOCK_TEMPLATES.find((item) => item.templateId === templateId);
    if (!template) return;

    setSelectedTemplate(template);
    createWorkForm.setFieldValue('template', templateId);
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
    { key: 'All', label: 'All', count: worksData.length },
    { key: 'Unassigned', label: 'Unassigned', count: worksData.filter(w => w.stage === 'unassigned').length },
    { key: 'Assigned', label: 'Assigned', count: worksData.filter(w => w.stage === 'assigned' || (w.status === 'in-progress' && w.progress > 0 && w.progress < 10 && w.stage !== 'working')).length },
    { key: 'Working', label: 'Working', count: worksData.filter(w => w.stage === 'working').length },
    { key: 'Under Review', label: 'Under Review', count: worksData.filter(w => w.stage === 'in-review').length },
    { key: 'Completed', label: 'Completed', count: worksData.filter(w => w.stage === 'completed').length },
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
      render: (text: string) => (
        <span style={{ fontSize: '13px', color: '#262626' }}>{text}</span>
      )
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
            { title: 'Work Management' }
          ]} 
        />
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
        width={1350}
        destroyOnHidden
        styles={{ body: { padding: '24px' } }}
      >
        <Form
          form={createWorkForm}
          layout="vertical"
          onFinish={handleCreateWork}
          style={{ marginTop: 8 }}
        >
          <Row gutter={24}>
            {/* Left Column - Form Fields */}
            <Col span={12} style={{ maxHeight: '65vh', overflowY: 'auto', paddingRight: '16px' }}>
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
                      <Option value="Shell Recharge">Shell Recharge</Option>
                      <Option value="Tesco Extra">Tesco Extra</Option>
                      <Option value="Heathrow T5">Heathrow T5</Option>
                      <Option value="Moto Services">Moto Services</Option>
                      <Option value="Westfield">Westfield</Option>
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
            </Col>

            {/* Right Column - Template Selection and Tasks */}
            <Col span={12} style={{ maxHeight: '65vh', overflowY: 'auto', paddingLeft: '8px', paddingRight: '8px' }}>
              <Form.Item
                name="template"
                label="Template"
                required
                style={{ marginBottom: 16 }}
              >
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
              </Form.Item>

              <div style={{ marginTop: '16px', background: '#fafafa', padding: '16px', borderRadius: '8px', border: '1px solid #f0f0f0', minHeight: '300px' }}>
                <h4 style={{ marginTop: 0, marginBottom: '16px', color: '#262626' }}>Template Tasks</h4>
                
                {!selectedTemplate.templateId ? (
                  <Empty 
                    image={Empty.PRESENTED_IMAGE_SIMPLE} 
                    description="Select a template above to view its tasks"
                    style={{ marginTop: '60px' }}
                  />
                ) : (
                  <>
                    {localTasks.length === 0 ? (
                      <Empty 
                        image={Empty.PRESENTED_IMAGE_SIMPLE} 
                        description="No tasks configured for this template"
                        style={{ marginTop: '40px', marginBottom: '24px' }}
                      />
                    ) : (
                      <div className="issue-work-template-task-list">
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
                              border: '1px solid #e8e8e8'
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
                              <Col style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px' }}>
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
                                      icon={<FontAwesomeIcon icon={faPen} style={{ color: '#8c8c8c' }} />} 
                                      onClick={() => {
                                        setEditingTaskId(task.id);
                                        setEditingText(task.description);
                                      }}
                                    />
                                    <Button 
                                      type="text" 
                                      size="small" 
                                      icon={<FontAwesomeIcon icon={faTrash} style={{ color: '#ff4d4f' }} />} 
                                      onClick={() => setLocalTasks(localTasks.filter(t => t.id !== task.id))}
                                    />
                                  </>
                                )}
                              </Col>
                            </Row>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
              <Button 
                type="dashed" 
                block 
                icon={<FontAwesomeIcon icon={faPlus} />} 
                onClick={() => {
                  const newId = `newTask-${Date.now()}`;
                  setLocalTasks([...localTasks, {
                    id: newId,
                    description: 'New Task',
                    dataType: 'checkbox',
                    required: true
                  }]);
                  setEditingTaskId(newId);
                  setEditingText('New Task');
                }}
                style={{ marginTop: '24px' }}
              >
                Add Task
              </Button>
            </Col>
          </Row>

          {/* Footer */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '16px',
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
              {editingWork ? 'Update' : 'Create Work'}
            </Button>
          </div>
        </Form>
      </Modal>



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

      <WorkDetailsModal
        isOpen={!!selectedWork}
        onClose={() => setSelectedWork(null)}
        work={selectedWork}
        onStatusChange={handleWorkStatusChange}
      />
    </div>
  );
};

export default WorkManagementPage;
