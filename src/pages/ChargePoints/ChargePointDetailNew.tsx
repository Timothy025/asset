import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Button,
  Breadcrumb,
  Table,
  Tag,
  Space,
  Card,
  Row,
  Col,
  Descriptions,
  Tabs,
  Modal,
  Dropdown,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  message,
  Popconfirm,
  Spin,
  Tooltip,
  Checkbox,
  Collapse,
  Badge
} from 'antd';
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faMapMarkerAlt, faTriangleExclamation, faCircleCheck, faCircleXmark, faCircleInfo, faEdit, faRotateRight, faDownload, faGear, faCaretDown, faCircleExclamation, faBell, faPlus, faFilePdf, faEye } from '@fortawesome/free-solid-svg-icons';
import './ChargePointDetailNew.css';
import '../ChargingSessions/ChargingSessionsPage.css';
import { colors } from '../../styles/theme';
import { inventoryStore } from '../../utils/inventoryStore';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';
import ChargerHealthReportPreview from '../../components/ChargerHealthReportPreview/ChargerHealthReportPreview';
import { generateChargerHealthReportMockData, ChargerHealthReportData } from '../../utils/chargerHealthReportMockData';
import ccs2Icon from '../../assets/CCS2.svg';
import type2Icon from '../../assets/Type 2.svg';

const { Title, Text } = Typography;
const { Panel } = Collapse;

// Google Maps API configuration
const GOOGLE_MAPS_API_KEY = 'AIzaSyAOcbvs0MtHhAiHevyu63o1kkp7OXHfVRY';

// Function to get address from coordinates using Google Maps Geocoding API
const getAddressFromCoordinates = async (latitude: number, longitude: number): Promise<string> => {
  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_MAPS_API_KEY}`
    );
    const data = await response.json();

    if (data.status === 'OK' && data.results.length > 0) {
      return data.results[0].formatted_address;
    }
    return 'Address not found';
  } catch (error) {
    console.error('Error fetching address:', error);
    return 'Address not available';
  }
};

interface ChargePointDetailData {
  // Basic Information
  cpid: string;
  serialNumber: string;
  chargeStation: string;
  oem: string;
  model: string;
  type: string;
  power: number;
  status: string;
  connectorStatus: string;

  // Performance Metrics
  performanceScore: number; // R-score
  utilization: number; // Average utilization percentage
  energyDelivered: number;
  sessions: number;

  // Technical Specifications
  technicalSpecs: {
    outputVoltage: string; // DC/AC Output Voltage based on charger type
    outputCurrent: string; // DC/AC Output Current based on charger type
    acInputVoltage: string;
    acInputCurrent: string;
    connectorType: string;
    communicationProtocol: string;
    ipRating: string;
    operatingTemperature: string;
    firmwareVersion: string;
    maxPowerOutput: number;
    connectorCount: number;
  };

  // Location & Warranty
  location: {
    address: string;
    coordinates: [number, number];
  };
  warrantyExpiry: string;
  warrantyStart: string;
  ownership: 'Company' | 'Client';
  manufacturingDate: string;
  commissionedDate: string;

  // Live Session Data (if active)
  liveSession?: {
    vehicleId: string;
    userId: string;
    startTime: string;
    duration: number;
    energyDelivered: number;
    currentPower: number;
    voltage: number;
    current: number;
  };

  // Connector Details
  connectors: Array<{
    id: string;
    type: string;
    power: number;
    status: string;
    voltage: number;
    current: number;
  }>;

  // Historical Data
  sessionsHistory: Array<{
    id: string;
    sessionId: string;
    date: string;
    transactionId: string;
    idTag: string;
    transactionMode: 'auto_charge' | 'rfid' | 'mobile' | 'cms';
    chargingStation: string;
    cpid: string;
    chargerSerialNumber: string;
    chargerMake: string;
    chargerModel: string;
    chargerType: 'AC' | 'DC';
    capacity: number;
    sessionDuration: number;
    startSoC: number;
    endSoC: number;
    unitsConsumed: number;
    stopReason: 'user_stop' | 'emergency_stop' | 'ev_disconnected' | 'power_loss' | 'reboot' | 'remote' | 'unlock_command' | 'de_authorized' | 'energy_limit_reached' | 'time_limit_reached' | 'error';
    errors: Array<{ code: string; info: string }> | string[];
    vehicleMake: string;
    vehicleModel: string;
  }>;

  // Maintenance & Service
  maintenanceHistory: Array<{
    id: string;
    workOrderId: string;
    chargerStation: string;
    cpid: string;
    workTitle: string;
    priority: 'Highest' | 'High' | 'Medium' | 'Low';
    age: number;
    scheduledStart: string;
    scheduledEnd: string;
    type: 'Maintenance' | 'Replacement' | 'Preventive';
    date: string;
    technician: string;
    description: string;
    status: 'Completed' | 'Working' | 'Scheduled' | 'Cancelled';
  }>;

  // Spare Parts
  assignedSpares: Array<{
    partId: string;
    name: string;
    quantity: number;
    assignmentDate: string;
    status: string;
    // Extended fields to match Spare Management table style
    category?: string;
    partner?: string;
    location?: string;
    batch?: string;
    currentStock?: number;
  }>;

  // Archived Spare Parts
  archivedSpares: Array<{
    partId: string;
    name: string;
    quantity: number;
    assignmentDate: string;
    status: string;
    category?: string;
    partner?: string;
    location?: string;
    batch?: string;
    currentStock?: number;
    lastUpdated: string;
    updatedBy: string;
    reason: string;
  }>;

  // Alerts & Issues
  alerts: Array<{
    id: string;
    type: string;
    message: string;
    timestamp: string;
    resolved: boolean;
  }>;

  // Alerts table data
  alertsTable: Array<{
    id: string;
    alertId?: string;
    receivedOn: string;
    received?: string;
    reportedBy: string;
    alert: string;
    type: string;
    priority: string;
    status: string;
    suggestion: string;
    actions: string;
    occurrences?: number;
    charger?: any;
    cpid?: string;
    chargerSerialNumber?: string;
    chargerMake?: string;
    chargerModel?: string;
    cpType?: string;
    serialId?: string;
  }>;

  // Lifecycle timeline data
  lifecycleEvents: Array<{
    id: string;
    timestamp: string;
    event: string;
    description: string;
    operator?: string;
    notes?: string;
  }>;
}

type MaintenanceHistoryItem = ChargePointDetailData['maintenanceHistory'][number];

interface PreventiveMaintenanceWork {
  key: string;
  id: string;
  serialNumber: string;
  workTitle: string;
  stationName: string;
  cpId: string;
  commissionedOn: string;
  maintenanceDue: string;
  lastService: string;
  workAge: string;
  overdueBy: string;
  scheduledStart?: string;
  sla: string;
  status: 'Unassigned' | 'Assigned' | 'Working' | 'Completed';
  priority: number;
  location: string;
  make: string;
  model: string;
  chargerType: 'AC' | 'DC';
  chargerOwnership: 'Company' | 'Client';
  soldBy: 'Company' | 'Third Party';
  charger: string;
  assignee?: string;
  skipped?: boolean;
}

const getPreventiveStatusColor = (status: PreventiveMaintenanceWork['status']) => {
  switch (status) {
    case 'Unassigned': return '#ff4d4f';
    case 'Assigned': return '#faad14';
    case 'Working': return '#1890ff';
    case 'Completed': return '#52c41a';
    default: return '#d9d9d9';
  }
};

const getPreventivePriorityScore = (priority: MaintenanceHistoryItem['priority']) => {
  const priorityMap: Record<MaintenanceHistoryItem['priority'], number> = {
    Highest: 4,
    High: 3,
    Medium: 2,
    Low: 1,
  };

  return priorityMap[priority] || 1;
};

const getPreventiveWorkStatus = (work: MaintenanceHistoryItem): PreventiveMaintenanceWork['status'] => {
  switch (work.status) {
    case 'Completed':
      return 'Completed';
    case 'Working':
      return 'Working';
    case 'Scheduled':
      return 'Assigned';
    default:
      return 'Unassigned';
  }
};

function ChargePointDetailNew() {
  const [isEditingCommissioned, setIsEditingCommissioned] = useState(false);
  const [commissionedDateStr, setCommissionedDateStr] = useState<string | null>(null);
  const { cpid, serialNumber: serialParam } = useParams<{ cpid?: string; serialNumber?: string }>();
  const originalSerialNumber = useMemo(() => {
    return inventoryStore.getOriginalSN(serialParam || 'FHVM982389');
  }, [serialParam]);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('general');
  const [alertCategory, setAlertCategory] = useState('Active');
  const [searchValue, setSearchValue] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAssignSpareModalOpen, setIsAssignSpareModalOpen] = useState(false);
  const [isUnassignSpareModalOpen, setIsUnassignSpareModalOpen] = useState(false);
  const [selectedSpareForUnassign, setSelectedSpareForUnassign] = useState<any>(null);
  const [selectedSparesForUnassign, setSelectedSparesForUnassign] = useState<any[]>([]);
  const [chargerType, setChargerType] = useState<string>('network');
  const [assignmentReason, setAssignmentReason] = useState<string>('');
  // Inventory list for Assign Spare dropdown with rich details (prototype)
  const availableSpares = useMemo(() => (
    [
      { partNumber: 'SP001-01', partName: 'DC Connector Type 2', category: 'Connectors', partner: 'ABB Ltd', currentStock: 15, location: 'A-12-3', batch: 'B-2024-01' },
      { partNumber: 'SP001-02', partName: 'DC Connector Type 2', category: 'Connectors', partner: 'ABB Ltd', currentStock: 12, location: 'A-12-4', batch: 'B-2024-01' },
      { partNumber: 'SP002-01', partName: 'AC Wallbox Controller', category: 'Controllers', partner: 'Siemens', currentStock: 8, location: 'B-03-7', batch: 'B-2024-02' },
      { partNumber: 'SP003-01', partName: 'Power Module 50kW', category: 'Power Modules', partner: 'Delta', currentStock: 4, location: 'C-09-2', batch: 'B-2024-03' },
      { partNumber: 'SP004-01', partName: 'Communication Board', category: 'Communication', partner: 'Phoenix Contact', currentStock: 6, location: 'D-05-1', batch: 'B-2024-04' },
      { partNumber: 'SP005-01', partName: 'Display Screen 7"', category: 'Display Components', partner: 'TechCorp', currentStock: 9, location: 'E-08-4', batch: 'B-2024-05' }
    ]
  ), []);
  const [isGlobalUnassignModalOpen, setIsGlobalUnassignModalOpen] = useState(false);
  const [editForm] = Form.useForm();
  const [assignSpareForm] = Form.useForm();
  const [unassignSpareForm] = Form.useForm();
  const [globalUnassignForm] = Form.useForm();
  // Watch spare location in unassign form to show warehouse dropdown
  const watchedUnassignSpareLocation = Form.useWatch('spareLocation', unassignSpareForm);
  const [dynamicAddress, setDynamicAddress] = useState<string>('');
  const [selectedCpid, setSelectedCpid] = useState<string>('CPID001'); // Default to first CPID
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDecommissioned, setIsDecommissioned] = useState(false);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [lifecycleRange, setLifecycleRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [lifecycleType, setLifecycleType] = useState<string>('All Activities');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [exportDateRange, setExportDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [previewData, setPreviewData] = useState<{
    sessions: any[];
    alerts: any[];
    workOrders: any[];
  }>({ sessions: [], alerts: [], workOrders: [] });
  const [healthReportData, setHealthReportData] = useState<ChargerHealthReportData | null>(null);
  const [previewComponentRef, setPreviewComponentRef] = useState<HTMLDivElement | null>(null);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Recalculate pages when content changes
  useEffect(() => {
    if (previewComponentRef && healthReportData) {
      const calculatePages = () => {
        const contentHeight = previewComponentRef.scrollHeight || previewComponentRef.offsetHeight;
        const A4_HEIGHT_PX = 1123; // A4 height at 96 DPI
        const pages = Math.max(1, Math.ceil(contentHeight / A4_HEIGHT_PX));
        setTotalPages(pages);
      };

      // Calculate after initial render
      setTimeout(calculatePages, 1000);
      // Recalculate after charts render
      setTimeout(calculatePages, 2000);
    }
  }, [previewComponentRef, healthReportData]);

  // CPID-based metadata for commissioned date and warranty expiry
  const cpidMeta: Record<string, { commissionedDate: string; warrantyExpiry: string }> = {
    CPID001: { commissionedDate: '2023-06-12', warrantyExpiry: '2028-06-12' },
    CPID0101: { commissionedDate: '2022-11-01', warrantyExpiry: '2027-11-01' },
    CPID0102: { commissionedDate: '2024-01-20', warrantyExpiry: '2029-01-20' },
  };
  const effectiveMeta = cpidMeta[selectedCpid] || cpidMeta['CPID001'];

  // (cpidDetails/effectiveDetails and filtered data declared after base data)

  // Mock data for the charge point
  const chargePointData: ChargePointDetailData = {
    cpid: cpid || 'CPID001',
    serialNumber: serialParam || 'FHVM982389',
    chargeStation: 'Kolhapur Railway Station',
    oem: 'ABB',
    model: 'Terra 54',
    type: 'DC',
    power: 50,
    status: 'Active',
    connectorStatus: 'Available',
    energyDelivered: 1250,
    sessions: 45,
    performanceScore: 0.87,
    utilization: 9,
    technicalSpecs: {
      outputVoltage: '400V',
      outputCurrent: '125A',
      acInputVoltage: '380-440V',
      acInputCurrent: '80A',
      connectorType: 'CCS',
      communicationProtocol: 'OCPP 1.6',
      ipRating: 'IP54',
      operatingTemperature: '-25°C to +50°C',
      firmwareVersion: 'V12.3u90',
      maxPowerOutput: 50,
      connectorCount: 3
    },
    location: {
      address: 'Kolhapur Railway Station, Maharashtra, India',
      coordinates: [16.7047, 74.2433]
    },
    warrantyExpiry: '2028-06-12',
    warrantyStart: '2023-06-12',
    ownership: 'Company',
    manufacturingDate: '2023-05-15',
    commissionedDate: '2023-06-12',
    liveSession: {
      vehicleId: 'VEH001',
      userId: 'USER123',
      startTime: '2024-01-15T10:30:00',
      duration: 45,
      energyDelivered: 18.5,
      currentPower: 18,
      voltage: 220,
      current: 100
    },
    connectors: [
      { id: 'CONN001', type: 'CCS', power: 50, status: 'Charging', voltage: 220, current: 100 },
      { id: 'CONN002', type: 'CCS', power: 43, status: 'Available', voltage: 0, current: 0 }
    ],
    sessionsHistory: [
      {
        id: '1',
        sessionId: 'CS001',
        date: '2024-01-15T10:30:00Z',
        transactionId: 'TXN001',
        idTag: 'CARD001',
        transactionMode: 'auto_charge',
        chargingStation: 'Ornate Restaurant Station',
        cpid: 'CPID001',
        chargerSerialNumber: 'FHVM982389',
        chargerMake: 'ABB',
        chargerModel: 'Terra 54',
        chargerType: 'DC',
        capacity: 50,
        sessionDuration: 75,
        startSoC: 20,
        endSoC: 85,
        unitsConsumed: 45.5,
        stopReason: 'user_stop',
        errors: [],
        vehicleMake: 'Tesla',
        vehicleModel: 'Model 3'
      },
      {
        id: '2',
        sessionId: 'CS002',
        date: '2024-01-14T12:00:00Z',
        transactionId: 'TXN002',
        idTag: 'CARD002',
        transactionMode: 'rfid',
        chargingStation: 'Ornate Restaurant Station',
        cpid: 'CPID001',
        chargerSerialNumber: 'FHVM982389',
        chargerMake: 'ABB',
        chargerModel: 'Terra 54',
        chargerType: 'DC',
        capacity: 50,
        sessionDuration: 45,
        startSoC: 15,
        endSoC: 65,
        unitsConsumed: 28.3,
        stopReason: 'energy_limit_reached',
        errors: [],
        vehicleMake: 'Nissan',
        vehicleModel: 'Leaf'
      },
      {
        id: '3',
        sessionId: 'CS003',
        date: '2024-01-13T16:45:00Z',
        transactionId: 'TXN003',
        idTag: 'CARD003',
        transactionMode: 'mobile',
        chargingStation: 'Ornate Restaurant Station',
        cpid: 'CPID001',
        chargerSerialNumber: 'FHVM982389',
        chargerMake: 'ABB',
        chargerModel: 'Terra 54',
        chargerType: 'DC',
        capacity: 50,
        sessionDuration: 38,
        startSoC: 25,
        endSoC: 70,
        unitsConsumed: 15.8,
        stopReason: 'user_stop',
        errors: [{ code: 'COMM_TIMEOUT', info: 'Communication timeout' }] as any,
        vehicleMake: 'BMW',
        vehicleModel: 'i3'
      },
      {
        id: '4',
        sessionId: 'CS004',
        date: '2024-01-12T09:15:00Z',
        transactionId: 'TXN004',
        idTag: 'CARD004',
        transactionMode: 'cms',
        chargingStation: 'Ornate Restaurant Station',
        cpid: 'CPID001',
        chargerSerialNumber: 'FHVM982389',
        chargerMake: 'ABB',
        chargerModel: 'Terra 54',
        chargerType: 'DC',
        capacity: 50,
        sessionDuration: 65,
        startSoC: 10,
        endSoC: 80,
        unitsConsumed: 28.7,
        stopReason: 'user_stop',
        errors: [],
        vehicleMake: 'Chevrolet',
        vehicleModel: 'Bolt'
      },
      {
        id: '5',
        sessionId: 'CS005',
        date: '2024-01-11T14:20:00Z',
        transactionId: 'TXN005',
        idTag: 'CARD005',
        transactionMode: 'auto_charge',
        chargingStation: 'Ornate Restaurant Station',
        cpid: 'CPID001',
        chargerSerialNumber: 'FHVM982389',
        chargerMake: 'ABB',
        chargerModel: 'Terra 54',
        chargerType: 'DC',
        capacity: 50,
        sessionDuration: 44,
        startSoC: 30,
        endSoC: 75,
        unitsConsumed: 19.2,
        stopReason: 'user_stop',
        errors: [],
        vehicleMake: 'Audi',
        vehicleModel: 'e-tron'
      },
      {
        id: '6',
        sessionId: 'CS006',
        date: '2024-01-10T08:30:00Z',
        transactionId: 'TXN006',
        idTag: 'CARD006',
        transactionMode: 'rfid',
        chargingStation: 'Ornate Restaurant Station',
        cpid: 'CPID001',
        chargerSerialNumber: 'FHVM982389',
        chargerMake: 'ABB',
        chargerModel: 'Terra 54',
        chargerType: 'DC',
        capacity: 50,
        sessionDuration: 90,
        startSoC: 5,
        endSoC: 95,
        unitsConsumed: 52.3,
        stopReason: 'energy_limit_reached',
        errors: [],
        vehicleMake: 'Tesla',
        vehicleModel: 'Model S'
      },
      {
        id: '7',
        sessionId: 'CS007',
        date: '2024-01-09T15:45:00Z',
        transactionId: 'TXN007',
        idTag: 'CARD007',
        transactionMode: 'mobile',
        chargingStation: 'Ornate Restaurant Station',
        cpid: 'CPID001',
        chargerSerialNumber: 'FHVM982389',
        chargerMake: 'ABB',
        chargerModel: 'Terra 54',
        chargerType: 'DC',
        capacity: 50,
        sessionDuration: 25,
        startSoC: 40,
        endSoC: 60,
        unitsConsumed: 12.5,
        stopReason: 'ev_disconnected',
        errors: [],
        vehicleMake: 'Hyundai',
        vehicleModel: 'Kona Electric'
      },
      {
        id: '8',
        sessionId: 'CS008',
        date: '2024-01-08T11:20:00Z',
        transactionId: 'TXN008',
        idTag: 'CARD008',
        transactionMode: 'auto_charge',
        chargingStation: 'Ornate Restaurant Station',
        cpid: 'CPID001',
        chargerSerialNumber: 'FHVM982389',
        chargerMake: 'ABB',
        chargerModel: 'Terra 54',
        chargerType: 'DC',
        capacity: 50,
        sessionDuration: 55,
        startSoC: 20,
        endSoC: 75,
        unitsConsumed: 32.8,
        stopReason: 'user_stop',
        errors: [{ code: 'VOLT_FLUCT', info: 'Voltage fluctuation detected' }] as any,
        vehicleMake: 'Ford',
        vehicleModel: 'Mustang Mach-E'
      }
    ],
    maintenanceHistory: [
      {
        id: 'WID:7773',
        workOrderId: 'WO-2024-001',
        chargerStation: "Ornate Restaurant Station",
        cpid: 'CPID001',
        workTitle: 'new_SessionFailure',
        priority: 'High',
        age: 4,
        scheduledStart: '2025-10-01',
        scheduledEnd: '2025-10-09',
        type: 'Maintenance',
        date: '2024-01-10',
        technician: 'Tech A',
        description: 'Routine inspection',
        status: 'Completed'
      },
      {
        id: 'WID:7767',
        workOrderId: 'WO-2024-002',
        chargerStation: "Ornate Restaurant Station",
        cpid: 'CPID001',
        workTitle: 'new_SessionFailure',
        priority: 'High',
        age: 8,
        scheduledStart: '2025-09-17',
        scheduledEnd: '2025-09-24',
        type: 'Replacement',
        date: '2024-01-05',
        technician: 'Tech B',
        description: 'Connector replacement',
        status: 'Completed'
      },
      {
        id: 'WID:7766',
        workOrderId: 'WO-2023-045',
        chargerStation: 'Ornate Restaurant Station',
        cpid: 'CPID001',
        workTitle: 'new_SessionFailure',
        priority: 'Medium',
        age: 8,
        scheduledStart: '2025-09-30',
        scheduledEnd: '2025-09-30',
        type: 'Maintenance',
        date: '2023-12-20',
        technician: 'Tech C',
        description: 'Safety check',
        status: 'Completed'
      },
      {
        id: 'WID:7400',
        workOrderId: 'WO-2024-003',
        chargerStation: 'Ornate Restaurant Station',
        cpid: 'CPID001',
        workTitle: 'testt',
        priority: 'Medium',
        age: 10,
        scheduledStart: '2025-09-05',
        scheduledEnd: '2025-09-13',
        type: 'Maintenance',
        date: '2024-01-15',
        technician: 'Tech D',
        description: 'Test maintenance',
        status: 'Scheduled'
      },
      {
        id: 'WID:7399',
        workOrderId: 'WO-2024-004',
        chargerStation: 'Ornate Restaurant Station',
        cpid: 'CPID001',
        workTitle: 'test work',
        priority: 'Highest',
        age: 10,
        scheduledStart: '2025-09-29',
        scheduledEnd: '2025-09-30',
        type: 'Maintenance',
        date: '2024-01-12',
        technician: 'Tech E',
        description: 'Integration testing',
        status: 'Working'
      },
      {
        id: 'WID:6816',
        workOrderId: 'WO-2024-005',
        chargerStation: 'Ornate Restaurant Station',
        cpid: 'CPID001',
        workTitle: 'test Work 11/',
        priority: 'Highest',
        age: 30,
        scheduledStart: '2025-09-21',
        scheduledEnd: '2025-09-22',
        type: 'Maintenance',
        date: '2024-01-08',
        technician: 'Tech F',
        description: 'Restaurant station check',
        status: 'Scheduled'
      },
      {
        id: 'WID:6798',
        workOrderId: 'WO-2024-006',
        chargerStation: 'Ornate Restaurant Station',
        cpid: 'CPID001',
        workTitle: 'Test work',
        priority: 'Highest',
        age: 30,
        scheduledStart: '2025-09-10',
        scheduledEnd: '2025-09-20',
        type: 'Preventive',
        date: '2024-01-06',
        technician: 'Tech G',
        description: 'Preventive maintenance',
        status: 'Scheduled'
      },
      {
        id: 'WID:6797',
        workOrderId: 'WO-2024-007',
        chargerStation: 'Ornate Restaurant Station',
        cpid: 'CPID001',
        workTitle: 'test work',
        priority: 'Low',
        age: 30,
        scheduledStart: '2025-09-10',
        scheduledEnd: '2025-09-19',
        type: 'Maintenance',
        date: '2024-01-04',
        technician: 'Tech H',
        description: 'Low priority check',
        status: 'Completed'
      }
    ],
    assignedSpares: [
      { partId: 'PART001', name: 'CCS Connector', quantity: 2, assignmentDate: '2024-01-10', status: 'Installed', category: 'Connectors', partner: 'ABB Ltd', location: 'Zone A - S1 - B3', batch: 'B-2024-01', currentStock: 12 },
      { partId: 'PART002', name: 'Communication Board', quantity: 1, assignmentDate: '2024-01-05', status: 'Installed', category: 'Communication', partner: 'Phoenix Contact', location: 'Zone B - S2 - B1', batch: 'B-2023-12', currentStock: 5 },
      { partId: 'PART003', name: 'Power Module', quantity: 1, assignmentDate: '2024-01-01', status: 'In Stock', category: 'Power Modules', partner: 'Delta Electronics', location: 'Zone C - S4 - B7', batch: 'B-2023-11', currentStock: 3 }
    ],
    archivedSpares: [
      { partId: 'PART-ARCH-001', name: 'Legacy AC Connector', quantity: 1, assignmentDate: '2023-06-15', status: 'Archived', category: 'Connectors', partner: 'Legacy Electronics', location: 'Archive Storage', batch: 'B-2023-06', currentStock: 0, lastUpdated: '2024-01-15T10:30:00', updatedBy: 'System Admin', reason: 'Obsolete - Replaced by newer model' },
      { partId: 'PART-ARCH-002', name: 'Old DC Cable', quantity: 1, assignmentDate: '2023-08-20', status: 'Archived', category: 'Cables', partner: 'Old Tech Corp', location: 'Archive Storage', batch: 'B-2023-08', currentStock: 0, lastUpdated: '2024-02-20T14:45:00', updatedBy: 'Inventory Manager', reason: 'End of life - No longer supported' },
      { partId: 'PART-ARCH-003', name: 'Vintage Charging Module', quantity: 1, assignmentDate: '2023-09-10', status: 'Archived', category: 'Modules', partner: 'Vintage Electronics', location: 'Archive Storage', batch: 'B-2023-09', currentStock: 0, lastUpdated: '2024-03-10T09:15:00', updatedBy: 'Technical Lead', reason: 'Discontinued - Replaced by newer version' }
    ],
    alerts: [
      { id: 'ALERT001', type: 'Warning', message: 'High temperature detected', timestamp: '2024-01-15T14:30:00', resolved: false },
      { id: 'ALERT002', type: 'Info', message: 'Maintenance due in 7 days', timestamp: '2024-01-14T09:00:00', resolved: false },
      { id: 'ALERT003', type: 'Error', message: 'Communication timeout', timestamp: '2024-01-13T16:45:00', resolved: true }
    ],
    // Alerts table data - matching Alerts module structure
    alertsTable: [
      {
        id: 'ALERT001',
        alertId: 'ALERT001',
        receivedOn: '2024-01-15T14:30:00',
        received: '2024-01-15T14:30:00',
        reportedBy: 'System',
        alert: 'High temperature warning',
        type: 'Warning',
        priority: 'Medium',
        status: 'Active',
        suggestion: 'Check cooling system',
        actions: 'Create Work',
        occurrences: 3,
        charger: {
          station: 'Ornate Restaurant Station',
          cpid: 'CPID001',
          connectorId: 1,
          make: 'ABB',
          model: 'Terra 54',
          type: 'DC',
          capacity: '50 kW'
        },
        cpid: 'CPID001',
        chargerSerialNumber: 'FHVM982389',
        chargerMake: 'ABB',
        chargerModel: 'Terra 54',
        cpType: 'DC'
      },
      {
        id: 'ALERT002',
        alertId: 'ALERT002',
        receivedOn: '2024-01-14T09:00:00',
        received: '2024-01-14T09:00:00',
        reportedBy: 'Maintenance Scheduler',
        alert: 'Maintenance due in 7 days',
        type: 'Info',
        priority: 'Low',
        status: 'Acknowledged',
        suggestion: 'Schedule maintenance',
        actions: 'Create Work',
        occurrences: 1,
        charger: {
          station: 'Ornate Restaurant Station',
          cpid: 'CPID001',
          connectorId: 1,
          make: 'ABB',
          model: 'Terra 54',
          type: 'DC',
          capacity: '50 kW'
        },
        cpid: 'CPID001',
        chargerSerialNumber: 'FHVM982389',
        chargerMake: 'ABB',
        chargerModel: 'Terra 54',
        cpType: 'DC'
      },
      {
        id: 'ALERT003',
        alertId: 'ALERT003',
        receivedOn: '2024-01-13T16:45:00',
        received: '2024-01-13T16:45:00',
        reportedBy: 'System',
        alert: 'Communication timeout',
        type: 'Error',
        priority: 'High',
        status: 'Active',
        suggestion: 'Check network connection',
        actions: 'View Details',
        occurrences: 5,
        charger: {
          station: 'Ornate Restaurant Station',
          cpid: 'CPID001',
          connectorId: 1,
          make: 'ABB',
          model: 'Terra 54',
          type: 'DC',
          capacity: '50 kW'
        },
        cpid: 'CPID001',
        chargerSerialNumber: 'FHVM982389',
        chargerMake: 'ABB',
        chargerModel: 'Terra 54',
        cpType: 'DC'
      },
      {
        id: 'ALERT004',
        alertId: 'ALERT004',
        receivedOn: '2024-01-12T11:20:00',
        received: '2024-01-12T11:20:00',
        reportedBy: 'System',
        alert: 'Power delivery fluctuation',
        type: 'Warning',
        priority: 'Medium',
        status: 'Active',
        suggestion: 'Check power supply',
        actions: 'Create Work',
        occurrences: 2,
        charger: {
          station: 'Ornate Restaurant Station',
          cpid: 'CPID001',
          connectorId: 1,
          make: 'ABB',
          model: 'Terra 54',
          type: 'DC',
          capacity: '50 kW'
        },
        cpid: 'CPID001',
        chargerSerialNumber: 'FHVM982389',
        chargerMake: 'ABB',
        chargerModel: 'Terra 54',
        cpType: 'DC'
      },
      {
        id: 'ALERT005',
        alertId: 'ALERT005',
        receivedOn: '2024-01-11T08:15:00',
        received: '2024-01-11T08:15:00',
        reportedBy: 'System',
        alert: 'Contactor wear',
        type: 'Warning',
        priority: 'High',
        status: 'Promoted',
        suggestion: 'Replace contactor',
        actions: 'View Details',
        occurrences: 1,
        charger: {
          station: 'Ornate Restaurant Station',
          cpid: 'CPID001',
          connectorId: 1,
          make: 'ABB',
          model: 'Terra 54',
          type: 'DC',
          capacity: '50 kW'
        },
        cpid: 'CPID001',
        chargerSerialNumber: 'FHVM982389',
        chargerMake: 'ABB',
        chargerModel: 'Terra 54',
        cpType: 'DC'
      },
      {
        id: 'ALERT006',
        alertId: 'ALERT006',
        receivedOn: '2024-01-10T13:30:00',
        received: '2024-01-10T13:30:00',
        reportedBy: 'System',
        alert: 'Voltage fluctuation',
        type: 'Error',
        priority: 'Medium',
        status: 'Acknowledged',
        suggestion: 'Check voltage regulator',
        actions: 'Create Work',
        occurrences: 4,
        charger: {
          station: 'Ornate Restaurant Station',
          cpid: 'CPID001',
          connectorId: 1,
          make: 'ABB',
          model: 'Terra 54',
          type: 'DC',
          capacity: '50 kW'
        },
        cpid: 'CPID001',
        chargerSerialNumber: 'FHVM982389',
        chargerMake: 'ABB',
        chargerModel: 'Terra 54',
        cpType: 'DC'
      }
    ],
    // Lifecycle timeline data
    lifecycleEvents: [
      {
        id: 'LIFE001',
        timestamp: '2023-06-12T10:00:00',
        event: 'Installed',
        description: 'Charger installed at CPID001 - Ornate Restaurant Station',
      },
      {
        id: 'LIFE002',
        timestamp: '2023-08-15T14:30:00',
        event: 'Moved',
        description: 'Charger moved from CPID001 to CPID002 - The Gateway Station',
      },
      {
        id: 'LIFE003',
        timestamp: '2023-12-20T09:15:00',
        event: 'Serviced',
        description: 'Routine preventive maintenance at CPID002',
      },
      {
        id: 'LIFE004',
        timestamp: '2024-01-05T11:45:00',
        event: 'Moved',
        description: 'Charger moved from CPID002 to CPID003 - Office Complex Station',
      },
      {
        id: 'LIFE005',
        timestamp: '2024-02-10T08:00:00',
        event: 'Uninstalled',
        description: 'Charger uninstalled from CPID003 for maintenance',
      },
      {
        id: 'LIFE006',
        timestamp: '2024-02-15T13:20:00',
        event: 'Moved to Inventory',
        description: 'Charger moved to inventory warehouse for storage',
      },
      {
        id: 'LIFE007',
        timestamp: '2024-03-01T10:30:00',
        event: 'Installed',
        description: 'Charger installed at CPID005 - Park Station',
      },
      {
        id: 'LIFE008',
        timestamp: '2024-03-20T15:00:00',
        event: 'Moved',
        description: 'Charger moved from CPID005 to CPID001 - Ornate Restaurant Station',
      },
      {
        id: 'LIFE009',
        timestamp: '2024-04-10T11:00:00',
        event: 'Spare Part Installed',
        description: 'Connector assembly (Part: CN-001) installed at CPID001',
      },
      {
        id: 'LIFE010',
        timestamp: '2024-05-15T14:30:00',
        event: 'Spare Part Installed',
        description: 'Power module (Part: PM-002) installed at CPID001',
      }
    ]
  };

  // CPID specific overrides to reflect station/charger variations per CPID
  const cpidDetails: Record<string, Partial<ChargePointDetailData>> = {
    CPID001: {
      chargeStation: 'Ornate Restaurant Station',
      type: 'DC',
      location: {
        address: '123 Main Street, Downtown Area, City, State 12345',
        coordinates: [40.7128, -74.0060]
      },
      technicalSpecs: {
        ...chargePointData.technicalSpecs,
        outputVoltage: '400V',
        outputCurrent: '625A',
        maxPowerOutput: 250,
      } as any,
    },
    CPID0101: {
      chargeStation: 'Phoenix Mall Station',
      type: 'DC',
      location: {
        address: 'Phoenix Marketcity, Viman Nagar, Pune, India',
        coordinates: [18.5616, 73.9170]
      },
      technicalSpecs: {
        ...chargePointData.technicalSpecs,
        outputVoltage: '500V',
        outputCurrent: '300A',
        maxPowerOutput: 150,
      } as any,
    },
    CPID0102: {
      chargeStation: 'Airport Parking Station',
      type: 'DC',
      location: {
        address: 'Terminal 2 Parking, International Airport, City',
        coordinates: [19.0968, 72.8747]
      },
      technicalSpecs: {
        ...chargePointData.technicalSpecs,
        outputVoltage: '800V',
        outputCurrent: '200A',
        maxPowerOutput: 150,
      } as any,
    },
  };

  const effectiveDetails: ChargePointDetailData = {
    ...chargePointData,
    ...(cpidDetails[selectedCpid] || {}),
    // Ensure Make & Model remain tied to the serial number, not CPID
    oem: chargePointData.oem,
    model: chargePointData.model,
  } as ChargePointDetailData;

  // Filtered data by CPID
  const filteredAlerts = useMemo(() => {
    return (chargePointData.alertsTable || [])
      .filter((a: any) => !a.cpid || a.cpid === selectedCpid)
      .map((a: any) => ({
        ...a,
        chargerSerialNumber: originalSerialNumber
      }));
  }, [chargePointData.alertsTable, selectedCpid, originalSerialNumber]);

  const filteredSessions = useMemo(() => {
    return (chargePointData.sessionsHistory || [])
      .filter((s: any) => !s.cpid || s.cpid === selectedCpid)
      .map((s: any) => ({
        ...s,
        chargerSerialNumber: originalSerialNumber
      }));
  }, [chargePointData.sessionsHistory, selectedCpid, originalSerialNumber]);

  const filteredWorkOrders = useMemo(() => {
    return (chargePointData.maintenanceHistory || []).filter((w: any) => !w.cpid || w.cpid === selectedCpid);
  }, [chargePointData.maintenanceHistory, selectedCpid]);

  const preventiveMaintenanceWorks = useMemo<PreventiveMaintenanceWork[]>(() => {
    return (chargePointData.maintenanceHistory || [])
      .filter((work) => work.type === 'Preventive')
      .filter((work) => selectedCpid === 'ALL' || !work.cpid || work.cpid === selectedCpid)
      .map((work) => {
        const maintenanceDue = work.scheduledStart || work.scheduledEnd || work.date;
        const dueDate = dayjs(maintenanceDue);
        const overdueDays = dayjs().diff(dueDate, 'day');
        const chargerType: PreventiveMaintenanceWork['chargerType'] = effectiveDetails.type === 'AC' ? 'AC' : 'DC';
        const soldBy: PreventiveMaintenanceWork['soldBy'] = effectiveDetails.ownership === 'Company' ? 'Company' : 'Third Party';

        return {
          key: work.id,
          id: work.id,
          serialNumber: effectiveDetails.serialNumber,
          workTitle: work.workTitle || 'Preventive Maintenance',
          stationName: work.chargerStation || effectiveDetails.chargeStation,
          cpId: work.cpid || selectedCpid,
          commissionedOn: effectiveMeta.commissionedDate,
          maintenanceDue,
          lastService: work.date || effectiveMeta.commissionedDate,
          workAge: work.age === 30 ? 'a month ago' : `${work.age} day${work.age !== 1 ? 's' : ''} ago`,
          overdueBy: overdueDays > 0 ? `${overdueDays} days` : 'N/A',
          sla: 'N/A',
          status: getPreventiveWorkStatus(work),
          priority: getPreventivePriorityScore(work.priority),
          location: effectiveDetails.location.address,
          make: effectiveDetails.oem,
          model: effectiveDetails.model,
          chargerType,
          chargerOwnership: effectiveDetails.ownership,
          soldBy,
          charger: `${effectiveDetails.oem} ${effectiveDetails.model}`,
          assignee: work.technician,
        };
      })
      .sort((a, b) => dayjs(a.maintenanceDue).valueOf() - dayjs(b.maintenanceDue).valueOf());
  }, [chargePointData.maintenanceHistory, effectiveDetails, effectiveMeta.commissionedDate, selectedCpid]);

  // Fetch address from Google Maps API when component mounts
  useEffect(() => {
    const fetchAddress = async () => {
      const address = await getAddressFromCoordinates(
        chargePointData.location.coordinates[0],
        chargePointData.location.coordinates[1]
      );
      setDynamicAddress(address);
    };

    fetchAddress();
  }, [chargePointData.location.coordinates]);

  // Connector status colors (matching alerts modal)
  const CONNECTOR_STATUS_COLORS: Record<string, string> = {
    Available: '#22c55e',
    Preparing: '#facc15',
    Charging: '#f87171',
    Finishing: '#60a5fa',
    Faulted: '#b91c1c',
    'Suspended EVSE': '#f59e42',
    'Suspended EV': '#a855f7',
    Unavailable: '#888',
  };

  // Mock uptime data for different CPIDs over time
  const cpidUptimeData = useMemo(() => ({
    'CPID001': {
      periods: ['2024-Jan', '2024-Feb', '2024-Mar', '2024-Apr', '2024-May', '2024-Jun', '2024-Jul', '2024-Aug', '2024-Sep', '2024-Oct', '2024-Nov', '2024-Dec'],
      data: [96, 98, 94, 97, 95, 99, 96, 98, 97, 99, 98, 96],
      isCurrent: true
    },
    'CPID0101': {
      periods: ['2022-Jul', '2022-Aug', '2022-Sep', '2022-Oct', '2022-Nov', '2022-Dec', '2023-Jan', '2023-Feb', '2023-Mar', '2023-Apr', '2023-May', '2023-Jun'],
      data: [94, 97, 93, 95, 98, 96, 99, 97, 95, 98, 97, 96],
      isCurrent: false
    },
    'CPID0102': {
      periods: ['2023-Jul', '2023-Aug', '2023-Sep', '2023-Oct', '2023-Nov', '2023-Dec'],
      data: [96, 98, 94, 97, 95, 99],
      isCurrent: false
    }
  }), []);

  // Uptime history (improved ECharts line with SLA line and area shading)
  const uptimeVerticalOptions = useMemo(() => {
    // When 'ALL' is selected, average uptime across all CPIDs for each period
    const selectedData = selectedCpid === 'ALL'
      ? (() => {
        const keys = Object.keys(cpidUptimeData) as (keyof typeof cpidUptimeData)[];
        const base = cpidUptimeData[keys[0]];
        const averagedData = base.data.map((_, idx) => {
          const sum = keys.reduce((acc, k) => acc + cpidUptimeData[k].data[idx], 0);
          return Math.round(sum / keys.length);
        });
        return { ...base, data: averagedData, isCurrent: false };
      })()
      : (cpidUptimeData[selectedCpid as keyof typeof cpidUptimeData] || cpidUptimeData['CPID001']);
    const slaTarget = 97; // SLA threshold line
    return {
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => {
          const data = params[0];
          return (
            `${data.name}<br/>` +
            `${effectiveDetails.chargeStation} · ${selectedCpid}<br/>` +
            `Uptime: <b>${data.value}%</b>`
          );
        }
      },
      grid: { left: 48, right: 20, top: 16, bottom: 36, containLabel: true },
      xAxis: {
        type: 'category',
        data: selectedData.periods,
        axisLabel: {
          rotate: 45,
          fontSize: 10,
          interval: 0,
          margin: 6
        }
      },
      yAxis: {
        type: 'value',
        name: 'Uptime %',
        min: 80,
        max: 100,
        axisLabel: { formatter: '{value}%' }
      },
      legend: { show: false },
      dataZoom: [
        {
          type: 'slider',
          start: selectedData.isCurrent ? 50 : 0,
          end: 100,
          bottom: 2,
          height: 12
        },
        { type: 'inside' }
      ],
      series: [
        {
          name: 'Uptime %',
          type: 'bar',
          itemStyle: { color: '#52c41a' },
          barWidth: '60%',
          data: selectedData.data,
          markLine: {
            silent: true,
            symbol: 'none',
            lineStyle: { type: 'dash', color: '#faad14' },
            label: { formatter: `SLA ${slaTarget}%`, position: 'end', color: '#faad14' },
            data: [{ yAxis: slaTarget }]
          },
          markPoint: {
            data: [
              { type: 'max', name: 'Max' },
              { type: 'min', name: 'Min' }
            ],
            itemStyle: { color: '#1890ff' }
          }
        }
      ]
    };
  }, [selectedCpid, effectiveDetails.chargeStation, cpidUptimeData]);

  // Mock data for 7 days - each day has different status patterns
  const mockDailyStatus = [
    {
      day: 'Mon', date: '2024-01-15', intervals: [
        { start: 0, end: 480, status: 'Available' },     // 00:00-08:00
        { start: 480, end: 720, status: 'Charging' },   // 08:00-12:00
        { start: 720, end: 900, status: 'Available' },   // 12:00-15:00
        { start: 900, end: 1080, status: 'Charging' }, // 15:00-18:00
        { start: 1080, end: 1440, status: 'Available' } // 18:00-24:00
      ]
    },
    {
      day: 'Tue', date: '2024-01-16', intervals: [
        { start: 0, end: 120, status: 'Available' },    // 00:00-02:00
        { start: 120, end: 180, status: 'Faulted' },    // 02:00-03:00
        { start: 180, end: 600, status: 'Available' },  // 03:00-10:00
        { start: 600, end: 840, status: 'Charging' },   // 10:00-14:00
        { start: 840, end: 1440, status: 'Available' }  // 14:00-24:00
      ]
    },
    {
      day: 'Wed', date: '2024-01-17', intervals: [
        { start: 0, end: 360, status: 'Available' },     // 00:00-06:00
        { start: 360, end: 480, status: 'Maintenance' }, // 06:00-08:00
        { start: 480, end: 1200, status: 'Available' },  // 08:00-20:00
        { start: 1200, end: 1440, status: 'Charging' }   // 20:00-24:00
      ]
    },
    {
      day: 'Thu', date: '2024-01-18', intervals: [
        { start: 0, end: 1440, status: 'Available' }     // 24h Available
      ]
    },
    {
      day: 'Fri', date: '2024-01-19', intervals: [
        { start: 0, end: 300, status: 'Available' },     // 00:00-05:00
        { start: 300, end: 600, status: 'Charging' },   // 05:00-10:00
        { start: 600, end: 900, status: 'Available' },   // 10:00-15:00
        { start: 900, end: 1200, status: 'Charging' },  // 15:00-20:00
        { start: 1200, end: 1440, status: 'Available' } // 20:00-24:00
      ]
    },
    {
      day: 'Sat', date: '2024-01-20', intervals: [
        { start: 0, end: 720, status: 'Available' },     // 00:00-12:00
        { start: 720, end: 960, status: 'Charging' },   // 12:00-16:00
        { start: 960, end: 1440, status: 'Available' }  // 16:00-24:00
      ]
    },
    {
      day: 'Sun', date: '2024-01-21', intervals: [
        { start: 0, end: 480, status: 'Available' },     // 00:00-08:00
        { start: 480, end: 720, status: 'Charging' },   // 08:00-12:00
        { start: 720, end: 1080, status: 'Available' }, // 12:00-18:00
        { start: 1080, end: 1320, status: 'Charging' },  // 18:00-22:00
        { start: 1320, end: 1440, status: 'Available' } // 22:00-24:00
      ]
    }
  ];

  // Mock alert data for timeline - maps day index and hour to alert details
  const timelineAlerts: Record<string, Array<{ hour: number; alertId: string; alertName: string; errorCode: string }>> = {
    '1': [ // Tuesday (dayIndex 1)
      { hour: 2, alertId: 'ALERT001', alertName: 'High temperature detected', errorCode: 'ERR-001' },
      { hour: 8, alertId: 'ALERT002', alertName: 'Communication timeout', errorCode: 'ERR-002' }
    ],
    '4': [ // Friday (dayIndex 4)
      { hour: 6, alertId: 'ALERT003', alertName: 'Power module failure', errorCode: 'ERR-003' },
      { hour: 18, alertId: 'ALERT004', alertName: 'Connector fault detected', errorCode: 'ERR-004' }
    ]
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
      case 'Available':
      case 'Charging':
        return 'green';
      case 'Inactive':
      case 'Faulted':
      case 'Unavailable':
        return 'red';
      case 'Maintenance':
        return 'orange';
      default:
        return 'default';
    }
  };

  const getAlertTypeColor = (type: string) => {
    switch (type) {
      case 'Warning':
        return 'orange';
      case 'Error':
        return 'red';
      case 'Info':
        return 'blue';
      default:
        return 'default';
    }
  };

  const getAlertTypeIcon = (type: string) => {
    switch (type) {
      case 'Warning':
        return <FontAwesomeIcon icon={faTriangleExclamation} />;
      case 'Error':
        return <FontAwesomeIcon icon={faCircleExclamation} />;
      case 'Info':
        return <FontAwesomeIcon icon={faCircleInfo} />;
      default:
        return <FontAwesomeIcon icon={faBell} />;
    }
  };

  const handleEdit = () => {
    setIsEditModalOpen(true);
    editForm.setFieldsValue({
      cpid: chargePointData.cpid,
      serialNumber: chargePointData.serialNumber,
      chargeStation: chargePointData.chargeStation,
      oem: chargePointData.oem,
      model: chargePointData.model,
      power: chargePointData.power,
      status: chargePointData.status
    });
  };

  const handleEditSubmit = (values: any) => {
    console.log('Edit values:', values);
    message.success('Charge point updated successfully!');
    setIsEditModalOpen(false);
    editForm.resetFields();
  };


  const handleUnassignCharger = () => {
    Modal.confirm({
      title: 'Unlink Charger',
      content: 'Are you sure you want to unassign this charger from the current CPID? This action will remove the charger from the current charge point.',
      okText: 'Yes, Unassign',
      cancelText: 'Cancel',
      okType: 'danger',
      onOk() {
        message.success('Charger unassigned successfully!');
        // Here you would typically make an API call to unassign the charger
        console.log('Unassigning charger:', chargePointData.serialNumber);
      },
    });
  };

  // Export functionality
  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) {
      message.warning('No data to export');
      return;
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    message.success('Data exported to CSV successfully!');
  };

  // Charger config dropdown actions
  const handleChargerAction = ({ key }: { key: string }) => {
    switch (key) {
      case 'view-config':
        message.info('Opening charger configuration...');
        break;
      case 'hard-reset':
        message.warning('Initiating hard reset...');
        break;
      case 'soft-reset':
        message.info('Initiating soft reset...');
        break;
      case 'firmware-upgrade':
        message.info('Starting firmware upgrade...');
        break;
      default:
        break;
    }
  };

  const exportToPDF = () => {
    message.info('PDF export functionality would be implemented here');
    // In a real implementation, you would use a library like jsPDF or react-pdf
  };

  const handleExportSessions = () => {
    exportToCSV(chargePointData.sessionsHistory, `sessions_${chargePointData.serialNumber}`);
  };

  const handleExportWorkOrders = () => {
    exportToCSV(chargePointData.maintenanceHistory, `work_orders_${chargePointData.serialNumber}`);
  };

  const handleExportAlerts = () => {
    exportToCSV(chargePointData.alertsTable, `alerts_${chargePointData.serialNumber}`);
  };

  // Get filtered data based on date range
  const getFilteredData = (dateRange: [dayjs.Dayjs, dayjs.Dayjs] | null) => {
    if (!dateRange || !dateRange[0] || !dateRange[1]) {
      return { sessions: [], alerts: [], workOrders: [] };
    }

    const startDate = dateRange[0].startOf('day');
    const endDate = dateRange[1].endOf('day');

    // Filter sessions by date range
    const filteredSessions = chargePointData.sessionsHistory.filter((session: any) => {
      const sessionDate = dayjs(session.date).startOf('day');
      return (sessionDate.isAfter(startDate.subtract(1, 'day')) && sessionDate.isBefore(endDate.add(1, 'day')));
    });

    // Filter alerts by date range
    const filteredAlerts = chargePointData.alertsTable.filter((alert: any) => {
      const alertDate = dayjs(alert.receivedOn).startOf('day');
      return (alertDate.isAfter(startDate.subtract(1, 'day')) && alertDate.isBefore(endDate.add(1, 'day')));
    });

    // Filter work orders by date range
    const filteredWorkOrders = chargePointData.maintenanceHistory.filter((work: any) => {
      const workDate = dayjs(work.scheduledFor).startOf('day');
      return (workDate.isAfter(startDate.subtract(1, 'day')) && workDate.isBefore(endDate.add(1, 'day')));
    });

    return { sessions: filteredSessions, alerts: filteredAlerts, workOrders: filteredWorkOrders };
  };

  // Generate PDF for preview
  const generatePDF = (dateRange: [dayjs.Dayjs, dayjs.Dayjs]) => {
    const filtered = getFilteredData(dateRange);
    const startDate = dateRange[0];
    const endDate = dateRange[1];

    // Calculate metrics
    const totalSessions = filtered.sessions.length;
    const failedSessions = filtered.sessions.filter((session: any) => {
      const hasErrors = session.errors && session.errors.length > 0;
      const isFailedStopReason = ['emergency_stop', 'ev_disconnected', 'power_loss', 'reboot', 'error'].includes(session.stopReason);
      return hasErrors || isFailedStopReason;
    });
    const sessionFailures = failedSessions.length;
    const successfulSessions = totalSessions - sessionFailures;
    const averageUptime = totalSessions > 0 ? ((successfulSessions / totalSessions) * 100).toFixed(1) : '0.0';

    // Get failed transaction details
    const failedTransactions = failedSessions.map((session: any) => {
      const errorCode = session.errors && session.errors.length > 0
        ? (typeof session.errors[0] === 'string' ? session.errors[0] : session.errors[0].code)
        : '';
      const errorInfo = session.errors && session.errors.length > 0
        ? (typeof session.errors[0] === 'string' ? '' : session.errors[0].info)
        : '';

      // Map stop reason to OCPP error
      const ocppErrorMap: Record<string, string> = {
        'emergency_stop': 'EVCommunicationError',
        'ev_disconnected': 'EVCommunicationError',
        'power_loss': 'OtherError',
        'reboot': 'OtherError',
        'error': 'OtherError'
      };
      const ocppError = ocppErrorMap[session.stopReason] || errorCode || 'OtherError';

      // Map to status notification
      const statusMap: Record<string, string> = {
        'emergency_stop': 'Faulted',
        'ev_disconnected': 'Faulted',
        'power_loss': 'Unavailable',
        'reboot': 'Faulted',
        'error': 'Faulted'
      };
      const statusNotificationStatus = statusMap[session.stopReason] || 'Faulted';

      const statusErrorMap: Record<string, string> = {
        'emergency_stop': 'ConnectorLockFailure',
        'ev_disconnected': 'ConnectorLockFailure',
        'power_loss': 'PowerLoss',
        'reboot': 'OverCurrent',
        'error': 'OverCurrent'
      };
      const statusNotificationError = statusErrorMap[session.stopReason] || errorCode || 'ConnectorLockFailure';

      return {
        tid: session.transactionId,
        receivedOn: dayjs(session.date).format('D MMM YYYY\nhh:mm:ss A'),
        ocppStopError: ocppError,
        statusNotificationStatus: statusNotificationStatus,
        statusNotificationError: statusNotificationError,
        statusNotificationInfo: errorInfo || (session.stopReason === 'power_loss' ? 'Grid interruption' : session.stopReason === 'reboot' ? 'Current exceeded limit' : 'Lock mechanism stuck')
      };
    });

    // Create PDF
    const doc = new jsPDF();

    // Header
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Charger Health Report - Serial Number: ' + chargePointData.serialNumber, 14, 20);

    // Date Range
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Date Range: ${startDate.format('D MMM YYYY')} - ${endDate.format('D MMM YYYY')}`, 14, 30);

    // Summary Table
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Data for the selected date range', 14, 45);

    const summaryData = [
      ['Average Uptime %', 'Total Sessions', 'Session Failures'],
      [`${averageUptime}%`, totalSessions.toString(), sessionFailures.toString()]
    ];

    autoTable(doc, {
      startY: 50,
      head: [summaryData[0]],
      body: [summaryData[1]],
      theme: 'grid',
      headStyles: { fillColor: [226, 49, 81], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 10, cellPadding: 3 },
      columnStyles: {
        0: { cellWidth: 60 },
        1: { cellWidth: 60 },
        2: { cellWidth: 60 }
      }
    });

    // Failed Transaction Details
    if (failedTransactions.length > 0) {
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      const finalY = (doc as any).lastAutoTable?.finalY || 70;
      doc.text('Details of Failed Transaction IDs', 14, finalY + 15);

      const failedTableData = failedTransactions.map(ft => [
        ft.tid,
        ft.receivedOn,
        ft.ocppStopError,
        ft.statusNotificationStatus,
        ft.statusNotificationError,
        ft.statusNotificationInfo
      ]);

      autoTable(doc, {
        startY: finalY + 20,
        head: [['TID', 'Received\nOn', 'OCPP Stop\nError', 'Status Notification\nStatus', 'Status Notification\nError', 'Status Notification\nInfo']],
        body: failedTableData,
        theme: 'grid',
        headStyles: { fillColor: [226, 49, 81], textColor: 255, fontStyle: 'bold', fontSize: 8 },
        bodyStyles: { fontSize: 8, cellPadding: 2 },
        styles: { fontSize: 8, cellPadding: 2, overflow: 'linebreak', cellWidth: 'wrap' },
        columnStyles: {
          0: { cellWidth: 30 },
          1: { cellWidth: 35 },
          2: { cellWidth: 30 },
          3: { cellWidth: 30 },
          4: { cellWidth: 30 },
          5: { cellWidth: 35 }
        }
      });
    }

    // Generate blob for download
    const pdfBlob = doc.output('blob');

    return { filtered, pdfBlob };
  };

  // Show preview modal
  const handleShowPreview = () => {
    if (!exportDateRange || !exportDateRange[0] || !exportDateRange[1]) {
      message.warning('Please select both start and end dates');
      return;
    }

    // Validate date range - start date must be earlier than end date
    if (exportDateRange[0].isAfter(exportDateRange[1]) || exportDateRange[0].isSame(exportDateRange[1], 'day')) {
      message.error('Start date must be earlier than end date');
      return;
    }

    // Generate mock health report data
    const mockData = generateChargerHealthReportMockData(
      chargePointData.serialNumber,
      exportDateRange[0].format('YYYY-MM-DD'),
      exportDateRange[1].format('YYYY-MM-DD')
    );

    // Update mock data with actual charger details if available
    mockData.make = chargePointData.oem;
    mockData.model = chargePointData.model;
    mockData.station = chargePointData.chargeStation;
    mockData.capacity = `${chargePointData.technicalSpecs.maxPowerOutput} kW`;

    setHealthReportData(mockData);
    setIsExportModalOpen(false);
    setIsPreviewModalOpen(true);
  };

  // Export charger health report to PDF
  const handleExportChargerHealthReport = async () => {
    if (!healthReportData) {
      message.error('Report data not available. Please try again.');
      return;
    }

    try {
      message.loading({ content: 'Generating PDF...', key: 'pdf-gen', duration: 0 });

      // Wait longer to ensure all charts are fully rendered
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Try to get the preview element - use ref if available, otherwise query for it
      let previewElement: HTMLDivElement | null = previewComponentRef;

      if (!previewElement) {
        // Try to find the element by class name
        const foundElement = document.querySelector('.pdf-report-container') as HTMLDivElement;
        if (foundElement) {
          previewElement = foundElement;
        }
      }

      if (!previewElement) {
        message.error({ content: 'Preview element not found. Please reopen the preview.', key: 'pdf-gen' });
        return;
      }

      // Check if element is still in DOM
      if (!previewElement.parentElement && !document.contains(previewElement)) {
        message.error({ content: 'Preview element is not in the DOM. Please reopen the preview.', key: 'pdf-gen' });
        return;
      }

      // A4 size in mm (for jsPDF)
      const A4_WIDTH_MM = 210;
      const A4_HEIGHT_MM = 297;

      // Container is 794px wide (A4 at 96 DPI)
      // Use scale 2 for better quality in PDF
      const scale = 2;

      // Get content dimensions
      const contentWidth = previewElement.scrollWidth || previewElement.offsetWidth || 794;
      const contentHeight = previewElement.scrollHeight || previewElement.offsetHeight;

      if (!contentWidth || !contentHeight) {
        message.error({ content: 'Cannot determine content dimensions. Please try again.', key: 'pdf-gen' });
        return;
      }

      // Capture the preview component as canvas
      let canvas;
      try {
        canvas = await html2canvas(previewElement, {
          allowTaint: true,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
          scale: scale,
          width: contentWidth,
          height: contentHeight,
          windowWidth: contentWidth,
          windowHeight: contentHeight,
        } as any);
      } catch (canvasError) {
        console.error('html2canvas error:', canvasError);
        message.error({ content: 'Failed to capture preview. Please try again.', key: 'pdf-gen' });
        return;
      }

      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        message.error({ content: 'Failed to generate canvas. Please try again.', key: 'pdf-gen' });
        return;
      }

      const pdf = new jsPDF('p', 'mm', 'a4');

      // Calculate the scaling to fit A4 width
      // Canvas is at contentWidth * scale, we need to fit it to 210mm
      const imgWidthMm = A4_WIDTH_MM; // Always fit to A4 width
      const imgHeightMm = (canvas.height / canvas.width) * A4_WIDTH_MM;

      // Calculate page height in canvas pixels
      const pageHeightPx = (A4_HEIGHT_MM / imgHeightMm) * canvas.height;

      // Calculate number of pages needed
      const totalPages = Math.ceil(imgHeightMm / A4_HEIGHT_MM) || 1;

      // Split image into pages
      for (let page = 0; page < totalPages; page++) {
        if (page > 0) {
          pdf.addPage();
        }

        // Calculate the source Y position in pixels
        const sourceYPx = page * pageHeightPx;
        const currentPageHeightPx = Math.min(pageHeightPx, canvas.height - sourceYPx);

        if (currentPageHeightPx <= 0) break;

        // Create a canvas for this page
        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = canvas.width;
        pageCanvas.height = currentPageHeightPx;
        const pageCtx = pageCanvas.getContext('2d');

        if (!pageCtx) {
          console.error('Failed to get 2d context for page canvas');
          continue;
        }

        try {
          // Draw the portion of the image for this page
          pageCtx.drawImage(
            canvas,
            0, sourceYPx, canvas.width, currentPageHeightPx, // source rectangle
            0, 0, canvas.width, currentPageHeightPx // destination rectangle
          );

          const pageImgData = pageCanvas.toDataURL('image/png', 1.0);

          if (!pageImgData || pageImgData === 'data:,') {
            console.error('Failed to generate image data for page', page);
            continue;
          }

          const currentPageHeightMm = (currentPageHeightPx / canvas.height) * imgHeightMm;

          // Add image to PDF page - fit to A4 width
          pdf.addImage(pageImgData, 'PNG', 0, 0, A4_WIDTH_MM, currentPageHeightMm, undefined, 'FAST');
        } catch (pageError) {
          console.error('Error processing page', page, ':', pageError);
          // Continue with next page
        }
      }

      // Generate filename
      const startDate = exportDateRange?.[0]?.startOf('day') || dayjs();
      const endDate = exportDateRange?.[1]?.startOf('day') || dayjs();
      const filename = `Charger_Health_Report_${chargePointData.serialNumber}_${startDate.format('YYYY-MM-DD')}_to_${endDate.format('YYYY-MM-DD')}.pdf`;

      // Download PDF
      try {
        pdf.save(filename);
        message.success({ content: 'Report downloaded successfully', key: 'pdf-gen' });
      } catch (saveError) {
        console.error('Error saving PDF:', saveError);
        message.error({ content: 'Failed to save PDF. Please try again.', key: 'pdf-gen' });
        return;
      }

      // Close modals
      setIsPreviewModalOpen(false);
      setIsExportModalOpen(false);
      setExportDateRange(null);
    } catch (error) {
      console.error('Error generating PDF:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      message.error({ content: `Failed to generate PDF: ${errorMessage}. Please try again.`, key: 'pdf-gen', duration: 5 });
    }
  };

  // Date filtering functionality for connector status history (7-day limit)
  const handleDateRangeChange = (dates: any, dateStrings: [string, string]) => {
    if (dates && dates[0] && dates[1]) {
      const diffDays = dates[1].diff(dates[0], 'day');
      if (diffDays > 7) {
        message.warning('Please select a maximum of 7 days for connector status history');
        return;
      }
    }
    setDateRange(dates);
  };

  const handleAssignSpare = () => {
    setIsAssignSpareModalOpen(true);
  };

  const handleAssignSpareSubmit = (values: any) => {
    const assignedToSerial = serialParam || chargePointData.serialNumber;
    const liveCpid = selectedCpid;
    const partList = Array.isArray(values.selectedPartNumbers) ? values.selectedPartNumbers.join(', ') : values.selectedPartNumbers;
    console.log('Assign spare values:', { ...values, assignedToSerial, liveCpid });
    message.success(`Assigned ${Array.isArray(values.selectedPartNumbers) ? values.selectedPartNumbers.length : 1} part(s) [${partList}] to Serial ${assignedToSerial} (CPID: ${liveCpid})`);
    setIsAssignSpareModalOpen(false);
    assignSpareForm.resetFields();
  };

  const handleUnassignSpare = (record: any) => {
    setSelectedSpareForUnassign(record);
    setIsUnassignSpareModalOpen(true);
    // Pre-populate form with existing data
    unassignSpareForm.setFieldsValue({
      currentLocation: record.location || 'A-12-3',
      partNumber: record.partId,
      unassignmentReason: ''
    });
  };

  const handleUnassignSpareSubmit = (values: any) => {
    console.log('Unassign spare:', values);
    message.success('Spare part unassigned successfully!');
    setIsUnassignSpareModalOpen(false);
    unassignSpareForm.resetFields();
    setSelectedSpareForUnassign(null);
  };

  const handleGlobalUnassignSubmit = (values: any) => {
    console.log('Global unassign spares:', values);
    message.success(`${selectedSparesForUnassign.length} spare parts unassigned successfully!`);
    setIsGlobalUnassignModalOpen(false);
    globalUnassignForm.resetFields();
    setSelectedSparesForUnassign([]);
  };

  const handleGlobalUnassign = () => {
    if (selectedSparesForUnassign.length === 0) {
      message.warning('Please select spare parts to unassign');
      return;
    }
    setIsGlobalUnassignModalOpen(true);
    globalUnassignForm.setFieldsValue({
      partNumbers: selectedSparesForUnassign.map(spare => spare.partId).join(', ')
    });
  };

  // Edge case handling
  const validateSerialNumber = (serialNumber: string) => {
    if (!serialNumber) {
      setError('Invalid Serial Number. Please verify and try again.');
      return false;
    }
    // Add more validation logic here if needed
    return true;
  };

  const checkIfDecommissioned = () => {
    // Mock logic to check if charger is decommissioned
    // In real implementation, this would be an API call
    return false; // For now, assume not decommissioned
  };

  const checkIfUnassigned = () => {
    // Mock logic to check if serial number is unassigned
    // In real implementation, this would be an API call
    return false; // For now, assume assigned
  };

  // Load data with error handling
  useEffect(() => {
    const loadSerialNumberData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Validate serial number
        if (!validateSerialNumber(serialParam || '')) {
          return;
        }

        // Check if decommissioned
        const decommissioned = checkIfDecommissioned();
        setIsDecommissioned(decommissioned);

        // Check if unassigned
        const unassigned = checkIfUnassigned();


        // Load address
        if (chargePointData.location.coordinates) {
          const address = await getAddressFromCoordinates(
            chargePointData.location.coordinates[0],
            chargePointData.location.coordinates[1]
          );
          setDynamicAddress(address);
        }

      } catch (err) {
        setError('Failed to load serial number data. Please try again later or contact support.');
        console.error('Error loading serial number data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadSerialNumberData();
  }, [serialParam, chargePointData.location.coordinates]);

  // Show error state
  if (error) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', color: '#ff4d4f', marginBottom: '16px' }}>
          <FontAwesomeIcon icon={faCircleExclamation} />
        </div>
        <Title level={2} style={{ color: '#ff4d4f', marginBottom: '16px' }}>
          {error}
        </Title>
        <Button
          type="primary"
          onClick={() => window.location.reload()}
          style={{
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }}
        >
          Try Again
        </Button>
      </div>
    );
  }


  // Table columns for sessions history
  const sessionsColumns = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      sorter: (a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime(),
      filters: [
        { text: 'Today', value: 'today' },
        { text: 'This Week', value: 'week' },
        { text: 'This Month', value: 'month' },
        { text: 'Last 3 Months', value: 'quarter' },
      ],
      onFilter: (value: any, record: any) => {
        const recordDate = dayjs(record.date);
        const now = dayjs();
        switch (value) {
          case 'today':
            return recordDate.isSame(now, 'day');
          case 'week':
            return recordDate.isAfter(now.subtract(1, 'week'));
          case 'month':
            return recordDate.isAfter(now.subtract(1, 'month'));
          case 'quarter':
            return recordDate.isAfter(now.subtract(3, 'month'));
          default:
            return true;
        }
      },
    },
    {
      title: 'User',
      dataIndex: 'user',
      key: 'user',
      filters: [
        { text: 'John Doe', value: 'John Doe' },
        { text: 'Jane Smith', value: 'Jane Smith' },
        { text: 'Mike Johnson', value: 'Mike Johnson' },
        { text: 'Sarah Wilson', value: 'Sarah Wilson' },
      ],
      onFilter: (value: any, record: any) => record.user === value,
      filterSearch: true,
    },
    {
      title: 'Energy (kWh)',
      dataIndex: 'energy',
      key: 'energy',
      sorter: (a: any, b: any) => a.energy - b.energy,
      filters: [
        { text: '0-10 kWh', value: 'low' },
        { text: '10-30 kWh', value: 'medium' },
        { text: '30+ kWh', value: 'high' },
      ],
      onFilter: (value: any, record: any) => {
        switch (value) {
          case 'low':
            return record.energy >= 0 && record.energy < 10;
          case 'medium':
            return record.energy >= 10 && record.energy < 30;
          case 'high':
            return record.energy >= 30;
          default:
            return true;
        }
      },
    },
    {
      title: 'Duration (min)',
      dataIndex: 'duration',
      key: 'duration',
      sorter: (a: any, b: any) => a.duration - b.duration,
      filters: [
        { text: '0-30 min', value: 'short' },
        { text: '30-60 min', value: 'medium' },
        { text: '60+ min', value: 'long' },
      ],
      onFilter: (value: any, record: any) => {
        switch (value) {
          case 'short':
            return record.duration >= 0 && record.duration < 30;
          case 'medium':
            return record.duration >= 30 && record.duration < 60;
          case 'long':
            return record.duration >= 60;
          default:
            return true;
        }
      },
    },
    {
      title: 'Cost (₹)',
      dataIndex: 'cost',
      key: 'cost',
      sorter: (a: any, b: any) => a.cost - b.cost,
      filters: [
        { text: '0-100 ₹', value: 'low' },
        { text: '100-500 ₹', value: 'medium' },
        { text: '500+ ₹', value: 'high' },
      ],
      onFilter: (value: any, record: any) => {
        switch (value) {
          case 'low':
            return record.cost >= 0 && record.cost < 100;
          case 'medium':
            return record.cost >= 100 && record.cost < 500;
          case 'high':
            return record.cost >= 500;
          default:
            return true;
        }
      },
    },
  ];

  // Table columns for alerts - mirror Alerts module
  const alertsColumns = [
    {
      title: 'Alert ID',
      dataIndex: 'id',
      key: 'alertId',
      width: 90,
      ellipsis: true,
      sorter: (a: any, b: any) => (a.id || '').localeCompare(b.id || ''),
      render: (text: string) => (
        <span style={{ fontSize: '13px', color: '#262626', fontWeight: 500 }}>{text}</span>
      )
    },
    {
      title: 'Received On',
      dataIndex: 'receivedOn',
      key: 'received',
      width: 120,
      ellipsis: true,
      sorter: (a: any, b: any) => dayjs(a.receivedOn).valueOf() - dayjs(b.receivedOn).valueOf(),
      filters: [
        { text: 'Today', value: 'today' },
        { text: 'This Week', value: 'week' },
        { text: 'This Month', value: 'month' },
        { text: 'Last 3 Months', value: 'quarter' },
      ],
      onFilter: (value: any, record: any) => {
        const recordDate = dayjs(record.receivedOn);
        const now = dayjs();
        switch (value) {
          case 'today':
            return recordDate.isSame(now, 'day');
          case 'week':
            return recordDate.isAfter(now.subtract(1, 'week'));
          case 'month':
            return recordDate.isAfter(now.subtract(1, 'month'));
          case 'quarter':
            return recordDate.isAfter(now.subtract(3, 'month'));
          default:
            return true;
        }
      },
      render: (val: string) => {
        const dateStr = dayjs(val).format('D MMM YYYY')
        const timeStr = dayjs(val).format('hh:mm A')
        return (
          <div>
            <div>{dateStr}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{timeStr}</div>
          </div>
        )
      }
    },
    {
      title: 'Charging Station',
      dataIndex: 'charger',
      key: 'station',
      width: 150,
      ellipsis: true,
      render: () => (
        <div>
          <div>{effectiveDetails.chargeStation}</div>
          <div>
            <Typography.Link
              style={{ fontSize: '12px', padding: 0, height: 'auto', color: '#E23151' }}
              onClick={() => navigate(`/charge-points/${selectedCpid}`)}
            >
              {selectedCpid}
            </Typography.Link>
          </div>
        </div>
      ),
    },
    {
      title: 'Charger Details',
      key: 'charger',
      width: 170,
      ellipsis: true,
      render: () => (
        <div>
          <div style={{ fontSize: '13px', color: '#E23151', fontWeight: 400 }}>
            {effectiveDetails.serialNumber}
          </div>
          <div style={{ fontSize: '12px', color: '#9ca3af', fontWeight: 500 }}>
            {effectiveDetails.oem} {effectiveDetails.model}
          </div>
        </div>
      ),
    },
    {
      title: 'CP Type',
      key: 'chargerType',
      width: 90,
      ellipsis: true,
      render: () => (
        <div>
          <div style={{ fontSize: '13px', fontWeight: 500, color: '#333' }}>{effectiveDetails.type}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{effectiveDetails.technicalSpecs.maxPowerOutput}</div>
        </div>
      ),
    },
    {
      title: 'Alert',
      dataIndex: 'alert',
      key: 'alert',
      width: 160,
      ellipsis: true,
      filters: [
        { text: 'Temperature', value: 'temperature' },
        { text: 'Communication', value: 'communication' },
        { text: 'Power', value: 'power' },
        { text: 'Maintenance', value: 'maintenance' },
        { text: 'Error', value: 'error' },
      ],
      onFilter: (value: any, record: any) => {
        const alertText = record.alert.toLowerCase();
        switch (value) {
          case 'temperature':
            return alertText.includes('temperature') || alertText.includes('thermal');
          case 'communication':
            return alertText.includes('communication') || alertText.includes('timeout') || alertText.includes('connection');
          case 'power':
            return alertText.includes('power') || alertText.includes('voltage') || alertText.includes('current');
          case 'maintenance':
            return alertText.includes('maintenance') || alertText.includes('service') || alertText.includes('repair');
          case 'error':
            return alertText.includes('error') || alertText.includes('fault') || alertText.includes('failure');
          default:
            return true;
        }
      },
      filterSearch: true,
      render: (text: string) => (
        <span style={{ fontSize: '13px', color: '#262626' }}>{text}</span>
      )
    },
    {
      title: 'Occurrences',
      dataIndex: 'occurrences',
      key: 'occurrences',
      width: 90,
      ellipsis: true,
      render: () => <span>1x</span>,
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 90,
      ellipsis: true,
      filters: [
        { text: 'High', value: 'High' },
        { text: 'Medium', value: 'Medium' },
        { text: 'Low', value: 'Low' },
      ],
      onFilter: (value: any, record: any) => record.priority === value,
      render: (priority: string) => (
        <Tag
          style={{ fontWeight: 400, fontSize: '12px', padding: '2px 8px', borderRadius: '4px' }}
          color={priority === 'High' ? 'red' : priority === 'Medium' ? 'orange' : 'green'}
        >
          {priority}
        </Tag>
      ),
    },

    {
      title: '# Transactions',
      key: 'transaction',
      width: 120,
      ellipsis: true,
      render: () => (
        <span style={{
          fontSize: '13px', fontWeight: 500, color: '#999', background: '#f5f5f5',
          padding: '2px 8px', borderRadius: '12px', border: '1px solid #d9d9d9'
        }}>
          0
        </span>
      ),
    },
    {
      title: 'Stop Reason',
      key: 'stopReason',
      width: 110,
      ellipsis: true,
      render: () => (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px', borderRadius: '6px',
          backgroundColor: '#f0f8ff', border: '1px solid #91d5ff', fontSize: 12
        }}>
          <span style={{ color: '#1890ff' }}><FontAwesomeIcon icon={faCircleInfo} /></span>
          <span style={{ color: '#262626', fontSize: 12, fontWeight: 500 }}>None</span>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: string) => (
        <Tag color={status === 'Active' ? 'red' : status === 'Acknowledged' ? 'orange' : 'green'}>
          {status}
        </Tag>
      ),
      filters: [
        { text: 'Active', value: 'Active' },
        { text: 'Acknowledged', value: 'Acknowledged' },
      ],
      onFilter: (value: any, record: any) => record.status === value,
    },
    {
      title: <span>Actions</span>,
      key: 'actions',
      width: 60,
      fixed: 'right' as const,
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Tooltip title="Create Work">
            <Button
              type="default"
              icon={<FontAwesomeIcon icon={faPlus} />}
              style={{
                color: '#E23151',
                borderColor: '#E23151',
                padding: '4px 8px',
                minWidth: 'auto',
                height: 'auto'
              }}
              onClick={e => { e.stopPropagation(); /* hook to create work */ }}
            />
          </Tooltip>
        </div>
      ),
    },
  ];

  // Table columns for spare items
  const sparePartsColumns = [
    {
      title: 'Part ID',
      dataIndex: 'partId',
      key: 'partId',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
    },
    {
      title: 'Assignment Date',
      dataIndex: 'assignmentDate',
      key: 'assignmentDate',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'Installed' ? 'green' : 'blue'}>
          {status}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: any) => (
        <Space>
          <Popconfirm
            title="Are you sure you want to unassign this spare part?"
            onConfirm={() => handleUnassignSpare(record.partId)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="link" size="small" danger>
              Unassign
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const preventiveStationFilters = Array.from(new Set(preventiveMaintenanceWorks.map((work) => work.stationName)))
    .map((stationName) => ({ text: stationName, value: stationName }));
  const preventiveChargerFilters = Array.from(new Set(preventiveMaintenanceWorks.map((work) => work.charger)))
    .map((charger) => ({ text: charger, value: charger }));

  const preventiveMaintenanceColumns: any[] = [
    {
      title: 'Charging Station',
      dataIndex: 'stationName',
      key: 'station',
      width: 180,
      ellipsis: true,
      filters: preventiveStationFilters,
      filterSearch: true,
      onFilter: (value: any, record: PreventiveMaintenanceWork) => record.stationName === value,
      render: (stationName: string, record: PreventiveMaintenanceWork) => (
        <div>
          <div>{stationName}</div>
          <div>
            <Typography.Link
              style={{ fontSize: '12px', padding: 0, height: 'auto', color: '#E23151' }}
              onClick={() => navigate(`/charge-points/${record.cpId}`)}
            >
              {record.cpId}_1
            </Typography.Link>
          </div>
        </div>
      ),
    },
    {
      title: 'Work Name',
      dataIndex: 'workTitle',
      key: 'workName',
      width: 150,
      ellipsis: true,
      render: (title: string) => title || 'Preventive Maintenance'
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          Work Age
          <Tooltip title="Number of days since the preventive maintenance work was issued">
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
        </div>
      ),
      dataIndex: 'workAge',
      key: 'workAge',
      width: 110,
      sorter: (a: PreventiveMaintenanceWork, b: PreventiveMaintenanceWork) => {
        const aNum = parseInt(a.workAge) || 0;
        const bNum = parseInt(b.workAge) || 0;
        return aNum - bNum;
      },
      render: (age: string) => age || 'N/A'
    },
    {
      title: 'CP Type',
      dataIndex: 'chargerType',
      key: 'chargerType',
      width: 90,
      ellipsis: true,
      filters: [
        { text: 'AC', value: 'AC' },
        { text: 'DC', value: 'DC' }
      ],
      onFilter: (value: any, record: PreventiveMaintenanceWork) => record.chargerType === value,
      render: (chargerType: string) => (
        <div style={{ fontSize: '13px', fontWeight: 500, color: '#333' }}>
          {chargerType}
        </div>
      ),
    },
    {
      title: 'Charger Ownership',
      dataIndex: 'chargerOwnership',
      key: 'chargerOwnership',
      width: 110,
      filters: [
        { text: 'Company', value: 'Company' },
        { text: 'Client', value: 'Client' }
      ],
      onFilter: (value: any, record: PreventiveMaintenanceWork) => record.chargerOwnership === value,
      render: (ownership: string) => ownership,
    },
    {
      title: 'Sold By',
      dataIndex: 'soldBy',
      key: 'soldBy',
      width: 100,
      filters: [
        { text: 'Company', value: 'Company' },
        { text: 'Third Party', value: 'Third Party' }
      ],
      onFilter: (value: any, record: PreventiveMaintenanceWork) => record.soldBy === value,
      render: (soldBy: string) => soldBy,
    },
    {
      title: 'Commissioned on',
      dataIndex: 'commissionedOn',
      key: 'commissionedOn',
      width: 120,
      sorter: (a: PreventiveMaintenanceWork, b: PreventiveMaintenanceWork) => dayjs(a.commissionedOn).valueOf() - dayjs(b.commissionedOn).valueOf(),
      render: (date: string) => dayjs(date).format('D MMM YYYY')
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          Maintenance Due
          <Tooltip title="Scheduled date by which the preventive maintenance work should be completed">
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
        </div>
      ),
      dataIndex: 'maintenanceDue',
      key: 'maintenanceDue',
      width: 120,
      defaultSortOrder: 'ascend' as const,
      sorter: (a: PreventiveMaintenanceWork, b: PreventiveMaintenanceWork) => dayjs(a.maintenanceDue).valueOf() - dayjs(b.maintenanceDue).valueOf(),
      render: (date: string) => dayjs(date).format('D MMM YYYY')
    },
    {
      title: 'Completed on',
      dataIndex: 'lastService',
      key: 'lastService',
      width: 120,
      sorter: (a: PreventiveMaintenanceWork, b: PreventiveMaintenanceWork) => dayjs(a.lastService).valueOf() - dayjs(b.lastService).valueOf(),
      render: (date: string) => dayjs(date).format('D MMM YYYY')
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          Maintenance due deviation
          <Tooltip title="Difference between the Maintenance Due date and the actual work execution date">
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
        </div>
      ),
      dataIndex: 'overdueBy',
      key: 'overdueBy',
      width: 170,
      filters: [
        { text: 'Delayed', value: 'Delayed' },
        { text: 'Ahead', value: 'Ahead' },
        { text: 'On-Time', value: 'On-Time' }
      ],
      filterMultiple: true,
      onFilter: (value: boolean | React.Key, record: PreventiveMaintenanceWork) => {
        const deviationDays = dayjs(record.maintenanceDue).startOf('day').diff(dayjs().startOf('day'), 'day');
        const deviationStatus = deviationDays < 0 ? 'Delayed' : deviationDays > 0 ? 'Ahead' : 'On-Time';
        return deviationStatus === String(value);
      },
      sorter: (a: PreventiveMaintenanceWork, b: PreventiveMaintenanceWork) => {
        const aDays = dayjs(a.maintenanceDue).startOf('day').diff(dayjs().startOf('day'), 'day');
        const bDays = dayjs(b.maintenanceDue).startOf('day').diff(dayjs().startOf('day'), 'day');
        return aDays - bDays;
      },
      render: (_val: string, record: PreventiveMaintenanceWork) => {
        const deviationDays = dayjs(record.maintenanceDue).startOf('day').diff(dayjs().startOf('day'), 'day');

        if (deviationDays < 0) {
          return <span style={{ color: '#ff4d4f', fontWeight: 500 }}>{Math.abs(deviationDays)}days delay</span>;
        }

        if (deviationDays > 0) {
          return <span style={{ color: '#52c41a', fontWeight: 500 }}>{deviationDays}days ahead</span>;
        }

        return <span style={{ color: '#1677ff', fontWeight: 500 }}>On-Time</span>;
      }
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          Scheduled start deviation
          <Tooltip title="Difference between the Scheduled Start date and current/execution date (shows '-' for unissued works)">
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
        </div>
      ),
      dataIndex: 'scheduledStartDeviation',
      key: 'scheduledStartDeviation',
      width: 180,
      filters: [
        { text: 'Delayed', value: 'Delayed' },
        { text: 'Ahead', value: 'Ahead' },
        { text: 'On-Time', value: 'On-Time' },
        { text: 'Not Issued', value: '-' }
      ],
      filterMultiple: true,
      onFilter: (value: boolean | React.Key, record: PreventiveMaintenanceWork) => {
        if (record.status === 'Unassigned') {
          return String(value) === '-' || String(value) === 'Not Issued';
        }
        const schedDate = record.scheduledStart || record.maintenanceDue;
        const deviationDays = dayjs(schedDate).startOf('day').diff(dayjs().startOf('day'), 'day');
        const deviationStatus = deviationDays < 0 ? 'Delayed' : deviationDays > 0 ? 'Ahead' : 'On-Time';
        return deviationStatus === String(value);
      },
      sorter: (a: PreventiveMaintenanceWork, b: PreventiveMaintenanceWork) => {
        const aIsUnassigned = a.status === 'Unassigned';
        const bIsUnassigned = b.status === 'Unassigned';
        if (aIsUnassigned && bIsUnassigned) return 0;
        if (aIsUnassigned) return 1;
        if (bIsUnassigned) return -1;
        const aSched = a.scheduledStart || a.maintenanceDue;
        const bSched = b.scheduledStart || b.maintenanceDue;
        const aDays = dayjs(aSched).startOf('day').diff(dayjs().startOf('day'), 'day');
        const bDays = dayjs(bSched).startOf('day').diff(dayjs().startOf('day'), 'day');
        return aDays - bDays;
      },
      render: (_val: string, record: PreventiveMaintenanceWork) => {
        if (record.status === 'Unassigned') {
          return <span style={{ color: '#8c8c8c' }}>-</span>;
        }
        const schedDate = record.scheduledStart || record.maintenanceDue;
        const deviationDays = dayjs(schedDate).startOf('day').diff(dayjs().startOf('day'), 'day');

        if (deviationDays < 0) {
          return <span style={{ color: '#ff4d4f', fontWeight: 500 }}>{Math.abs(deviationDays)}days delay</span>;
        }

        if (deviationDays > 0) {
          return <span style={{ color: '#52c41a', fontWeight: 500 }}>{deviationDays}days ahead</span>;
        }

        return <span style={{ color: '#1677ff', fontWeight: 500 }}>On-Time</span>;
      }
    },
    {
      title: 'Work Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      filters: [
        { text: 'Unassigned', value: 'Unassigned' },
        { text: 'Assigned', value: 'Assigned' },
        { text: 'Working', value: 'Working' },
        { text: 'Completed', value: 'Completed' }
      ],
      onFilter: (value: any, record: PreventiveMaintenanceWork) => record.status === value,
      render: (status: PreventiveMaintenanceWork['status']) => (
        <Tag
          color={status === 'Completed' ? 'green' :
            status === 'Working' ? 'blue' :
              status === 'Assigned' ? 'orange' : 'default'}
          style={{
            color: getPreventiveStatusColor(status),
            fontWeight: 500,
            border: 'none',
            borderRadius: '4px'
          }}
        >
          {status}
        </Tag>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      width: 120,
      render: (_: any, record: PreventiveMaintenanceWork) => {
        const hasEarlierUnissued = preventiveMaintenanceWorks.some(t => 
          t.cpId === record.cpId && 
          t.id !== record.id && 
          dayjs(t.maintenanceDue).isBefore(dayjs(record.maintenanceDue)) &&
          t.status === 'Unassigned' && 
          !t.skipped
        );

        return (
          <Space size="small">
            {record.status === 'Unassigned' && !record.skipped ? (
              <Tooltip title={hasEarlierUnissued ? "Previous sequence work must be issued first" : undefined}>
                <span>
                  <Button
                    type="primary"
                    danger
                    size="small"
                    disabled={hasEarlierUnissued}
                    style={{
                      backgroundColor: hasEarlierUnissued ? '#f5f5f5' : '#E23151',
                      borderColor: hasEarlierUnissued ? '#d9d9d9' : '#E23151',
                      color: hasEarlierUnissued ? 'rgba(0, 0, 0, 0.25)' : '#fff',
                      fontSize: '12px',
                      height: '24px',
                      padding: '0 8px'
                    }}
                    onClick={() => message.info(`Issue work for ${record.id}`)}
                  >
                    + Issue work
                  </Button>
                </span>
              </Tooltip>
            ) : (
              <Button
                type="default"
                size="small"
                icon={<FontAwesomeIcon icon={faEye} />}
                style={{
                  fontSize: '12px',
                  height: '24px',
                  padding: '0 8px'
                }}
                onClick={() => navigate(`/work/${encodeURIComponent(record.id)}`)}
              >
                View Work
              </Button>
            )}
          </Space>
        );
      }
    }
  ];

  return (
    <div className="charge-point-detail-page">
      {/* Page Header */}
      <div className="page-header">
        <Breadcrumb
          items={[
            {
              title: <Button
                type="text"
                icon={<FontAwesomeIcon icon={faHome} style={{ color: '#666666' }} />}
                onClick={() => navigate('/')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              />
            },
            { title: 'Charge Points', href: '/charge-points' },
            { title: chargePointData.serialNumber }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1>Serial Number {chargePointData.serialNumber}</h1>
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
              placeholder="Search for alerts, sessions, maintenance etc."
              value={searchValue}
              onChange={setSearchValue}
              maxWidth={400}
            />
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <Button
              size="large"
              type="primary"
              onClick={() => setIsExportModalOpen(true)}
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                color: '#fff',
                height: 40,
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 14,
                fontFamily: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif",
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '0 16px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#F04161';
                e.currentTarget.style.borderColor = '#F04161';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#E23151';
                e.currentTarget.style.borderColor = '#E23151';
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.backgroundColor = '#D12141';
                e.currentTarget.style.borderColor = '#D12141';
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.backgroundColor = '#F04161';
                e.currentTarget.style.borderColor = '#F04161';
              }}
            >
              Charger Health Report
            </Button>
            <Dropdown
              menu={{
                items: [
                  { key: 'view-config', label: 'View Charger Config', icon: <FontAwesomeIcon icon={faGear} /> },
                  { key: 'hard-reset', label: 'Hard Reset', icon: <FontAwesomeIcon icon={faRotateRight} /> },
                  { key: 'soft-reset', label: 'Soft Reset', icon: <FontAwesomeIcon icon={faRotateRight} /> },
                  { key: 'firmware-upgrade', label: 'Firmware Upgrade', icon: <FontAwesomeIcon icon={faDownload} /> },
                ],
                onClick: handleChargerAction
              }}
              trigger={['click']}
            >
              <Button
                size="large"
                style={{
                  background: '#f5f5f5',
                  border: '1px solid #d9d9d9',
                  color: '#333',
                  height: 40,
                  borderRadius: 6,
                  fontWeight: 600,
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '0 16px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}
              >
                <FontAwesomeIcon icon={faGear} />
                Charger Config
                <FontAwesomeIcon icon={faCaretDown} />
              </Button>
            </Dropdown>
          </div>
        </div>
      </div>


      {/* Uptime History & CPIDs (Top Context) */}
      {/* CPID history chips - moved outside the card */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '0 0 8px 8px' }}>
        {/* All chip */}
        <Tag
          color={selectedCpid === 'ALL' ? 'processing' : 'default'}
          style={{ cursor: 'pointer' }}
          onClick={() => setSelectedCpid('ALL')}
        >
          All
        </Tag>
        {['CPID001', 'CPID0101', 'CPID0102'].map((id) => {
          const isSelected = id === selectedCpid;
          return (
            <Tag
              key={id}
              color={isSelected ? 'processing' : 'default'}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedCpid(id)}
            >
              {id}
            </Tag>
          );
        })}
      </div>
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <Text strong style={{ fontSize: 14 }}>Uptime History</Text>
          <DatePicker.RangePicker
            value={dateRange}
            onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs] | null)}
            allowEmpty={[true, true]}
            placeholder={['Start Date', 'End Date']}
            size="small"
            style={{ width: 240 }}
          />
        </div>
        <div style={{ height: 220 }}>
          <ReactECharts option={uptimeVerticalOptions} style={{ height: '100%', width: '100%' }} />
        </div>
      </Card>

      {/* Decommissioned Banner */}
      {isDecommissioned && (
        <div style={{
          background: '#ff4d4f',
          color: 'white',
          padding: '12px 24px',
          textAlign: 'center',
          fontWeight: 'bold',
          fontSize: '16px'
        }}>
          ⚠️ Decommissioned on {dayjs().format('D MMM YYYY')} - Actions disabled
        </div>
      )}

      {/* Removed Common Header overview card (Make & Model, Warranty) as requested */}

      {/* Main Content Tabs */}
      <Tabs
        defaultActiveKey={activeTab}
        activeKey={activeTab}
        onChange={setActiveTab}
        style={{ marginLeft: 8, marginRight: 8 }}
        items={[

          {
            key: 'general',
            label: 'General Information',
            children: (
              <>
                <Row gutter={[16, 16]} align="stretch">
                  <Col xs={24} lg={16}>
                    <Card title="Charger Details" size="small" style={{ height: '100%' }}>
                      <Descriptions
                        column={3}
                        size="small"
                        labelStyle={{ fontSize: 12, color: '#8c8c8c' }}
                        contentStyle={{ fontSize: 12, fontWeight: 500, color: '#262626' }}
                      >
                        <Descriptions.Item label="Serial Number">
                          <Text code>{effectiveDetails.serialNumber}</Text>
                        </Descriptions.Item>
                        <Descriptions.Item label="Make & Model">
                          {effectiveDetails.oem} {effectiveDetails.model}
                        </Descriptions.Item>
                        <Descriptions.Item label="Charging Station">
                          {chargePointData.chargeStation}
                        </Descriptions.Item>
                        <Descriptions.Item label="Peak Power">
                          {effectiveDetails.technicalSpecs.maxPowerOutput} kW
                        </Descriptions.Item>
                        <Descriptions.Item label={effectiveDetails.type === 'DC' ? 'DC Output Voltage' : 'AC Output Voltage'}>
                          {effectiveDetails.technicalSpecs.outputVoltage}
                        </Descriptions.Item>
                        <Descriptions.Item label={effectiveDetails.type === 'DC' ? 'DC Output Current' : 'AC Output Current'}>
                          {effectiveDetails.technicalSpecs.outputCurrent}
                        </Descriptions.Item>
                        <Descriptions.Item label="AC Input Voltage">
                          {effectiveDetails.technicalSpecs.acInputVoltage}
                        </Descriptions.Item>
                        <Descriptions.Item label="AC Input Current">
                          {effectiveDetails.technicalSpecs.acInputCurrent}
                        </Descriptions.Item>
                        <Descriptions.Item label="Connectors">
                          <Space size="middle">
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <img src={ccs2Icon} alt="CCS2" style={{ height: 24, width: 24 }} />
                              <span style={{ fontSize: 8, color: '#8c8c8c', marginTop: 2 }}>CCS2</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <img src={type2Icon} alt="Type 2" style={{ height: 24, width: 24 }} />
                              <span style={{ fontSize: 8, color: '#8c8c8c', marginTop: 2 }}>Type 2</span>
                            </div>
                          </Space>
                        </Descriptions.Item>
                        <Descriptions.Item label="Commissioned On">
                          {isEditingCommissioned ? (
                            <DatePicker
                              size="small"
                              defaultValue={dayjs(commissionedDateStr || effectiveMeta.commissionedDate)}
                              onChange={(date) => {
                                if (date) setCommissionedDateStr(date.toISOString());
                                setIsEditingCommissioned(false);
                              }}
                              onOpenChange={(open) => {
                                if (!open) setIsEditingCommissioned(false);
                              }}
                              autoFocus
                              open
                            />
                          ) : (
                            <Space>
                              {dayjs(commissionedDateStr || effectiveMeta.commissionedDate).format('D MMM YYYY')}
                              <Button
                                type="text"
                                size="small"
                                icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />}
                                onClick={() => setIsEditingCommissioned(true)}
                              />
                            </Space>
                          )}
                        </Descriptions.Item>
                        <Descriptions.Item label="Warranty Expiry">
                          {dayjs(effectiveMeta.warrantyExpiry).format('D MMM YYYY')}
                        </Descriptions.Item>
                        <Descriptions.Item label="Ownership">
                          <Tag color={chargePointData.ownership === 'Company' ? 'green' : 'blue'}>
                            {chargePointData.ownership}
                          </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="Operated By">
                          {chargePointData.ownership === 'Company' ? 'Company' : 'Client'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Charger Type">
                          {effectiveDetails.type}
                        </Descriptions.Item>
                        <Descriptions.Item label="Status">
                          {(() => {
                            const currentCpidData = cpidUptimeData[selectedCpid as keyof typeof cpidUptimeData];
                            const isCurrentCpid = currentCpidData?.isCurrent || false;

                            const statusTag = (
                              <Tag color="red" style={{ cursor: isCurrentCpid ? 'pointer' : 'default' }}>
                                Unlinked charger
                              </Tag>
                            );

                            if (isCurrentCpid) {
                              return (
                                <Popconfirm
                                  title="Unlink Charger"
                                  description="Are you sure you want to unassign this charger from the current CPID? This action will remove the charger from the current charge point."
                                  onConfirm={handleUnassignCharger}
                                  okText="Yes, Unassign"
                                  cancelText="Cancel"
                                  okType="danger"
                                >
                                  {statusTag}
                                </Popconfirm>
                              );
                            }

                            return statusTag;
                          })()}
                        </Descriptions.Item>
                        {/* CPID row removed as requested */}
                        {(() => {
                          try {
                            const stored = localStorage.getItem('masterDataCustomFields');
                            if (stored) {
                              const parsed = JSON.parse(stored);
                              const fields = Array.isArray(parsed) ? parsed.filter((f: any) => f.category === 'charger-details') : [];
                              return fields.map((field: any) => {
                                const seed = effectiveDetails.serialNumber ? effectiveDetails.serialNumber.charCodeAt(effectiveDetails.serialNumber.length - 1) : 0;
                                let mockValue = '-';
                                if (field.datatype === 'date') {
                                  mockValue = `2026-08-${10 + (seed % 15)}`;
                                } else if (field.datatype === 'select' && field.options && field.options.length > 0) {
                                  mockValue = field.options[seed % field.options.length];
                                } else if (field.datatype === 'text') {
                                  mockValue = `OP-${seed * 123}`;
                                } else if (field.datatype === 'number') {
                                  mockValue = String(seed * 10);
                                }
                                return (
                                  <Descriptions.Item key={`cd_${field.id}`} label={field.title}>
                                    {mockValue}
                                  </Descriptions.Item>
                                );
                              });
                            }
                          } catch (e) {
                            console.error('Failed to load custom fields', e);
                          }
                          return null;
                        })()}
                      </Descriptions>
                    </Card>
                  </Col>
                  <Col xs={24} lg={8}>
                    <Card title="Location" size="small" style={{ height: '100%' }}>
                      <div style={{ height: '150px', width: '100%' }}>
                        <iframe
                          title="Google Maps Embed"
                          width="100%"
                          height="100%"
                          style={{ border: 0, borderRadius: '4px' }}
                          src={`https://www.google.com/maps/embed/v1/place?key=${GOOGLE_MAPS_API_KEY}&q=${chargePointData.location.coordinates[0]},${chargePointData.location.coordinates[1]}&zoom=15`}
                          allowFullScreen
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                        />
                      </div>
                      <div style={{ marginTop: 6 }}>
                        <Space size={4}>
                          <FontAwesomeIcon icon={faMapMarkerAlt} style={{ fontSize: '10px' }} />
                          <Text style={{ fontSize: '11px' }}>
                            {dynamicAddress || chargePointData.location.address}
                          </Text>
                        </Space>
                      </div>
                    </Card>
                  </Col>
                </Row>

                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                  <Col xs={24}>
                    <Card title="Connector Status" size="small">
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px', fontSize: '11px' }}>
                        {Object.entries(CONNECTOR_STATUS_COLORS).map(([status, color]) => (
                          <div key={status} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: color, display: 'inline-block' }} />
                            <span style={{ color: '#595959' }}>{status}</span>
                          </div>
                        ))}
                      </div>
                      <Row gutter={[16, 16]}>
                        {chargePointData.connectors.map((connector) => {
                          const bg = connector.status === 'Available' ? '#f6ffed' :
                            connector.status === 'Charging' ? '#e6f7ff' : '#fff2f0'
                          const border = connector.status === 'Available' ? '#b7eb8f' :
                            connector.status === 'Charging' ? '#91d5ff' : '#ffccc7'
                          const color = connector.status === 'Available' ? '#52c41a' :
                            connector.status === 'Charging' ? '#1890ff' : '#ff4d4f'
                          return (
                            <Col xs={24} sm={12} key={connector.id}>
                              <Card
                                size="small"
                                style={{
                                  textAlign: 'center',
                                  background: bg,
                                  borderColor: border
                                }}
                                bodyStyle={{ padding: 12 }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
                                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: color, display: 'inline-block' }} />
                                  <Text strong style={{ color }}>{connector.status}</Text>
                                </div>
                                <div style={{ marginTop: 8 }}>
                                  <Text strong style={{ color: '#262626' }}>{connector.power} kW {connector.type}</Text>
                                </div>
                              </Card>
                            </Col>
                          )
                        })}
                      </Row>
                    </Card>
                  </Col>
                </Row>


                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                  <Col xs={24}>
                    <Card title="Connector Status History (Last 7 Days)" size="small">
                      <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0', width: '100%' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                          <div style={{ fontWeight: 600, fontSize: 14, color: '#262626' }}>Availability Timeline (Last 7 Days)</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 14, color: '#faad14' }} />
                              <span style={{ fontSize: 12, color: '#666' }}>12 alerts</span>
                            </div>
                            <DatePicker.RangePicker
                              value={dateRange}
                              onChange={handleDateRangeChange}
                              style={{ width: 250 }}
                              placeholder={['Start Date', 'End Date']}
                              disabledDate={(current) => {
                                // Only allow 7-day ranges
                                if (!dateRange) return false;
                                const start = dateRange[0];
                                const end = dateRange[1];
                                if (start && end) {
                                  const diffDays = end.diff(start, 'day');
                                  return diffDays > 7 || diffDays < 0;
                                }
                                return false;
                              }}
                              onCalendarChange={(dates) => {
                                if (dates && dates[0] && dates[1]) {
                                  const diffDays = dates[1].diff(dates[0], 'day');
                                  if (diffDays > 7) {
                                    message.warning('Please select a maximum of 7 days');
                                    return;
                                  }
                                }
                              }}
                            />
                          </div>
                        </div>

                        {/* Compact Legend */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                          {Object.entries(CONNECTOR_STATUS_COLORS).map(([label, color]) => (
                            <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: '#666' }}>
                              <span style={{ width: 10, height: 6, borderRadius: 1, background: color, display: 'inline-block' }} /> {label}
                            </span>
                          ))}
                        </div>

                        {/* 7 Daily Horizontal Timeline Bars */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8 }}>
                          {mockDailyStatus.map((dayData, dayIndex) => (
                            <div key={dayIndex} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              {/* Date Label */}
                              <div style={{
                                minWidth: 60,
                                fontSize: 11,
                                color: '#666',
                                fontWeight: 500,
                                textAlign: 'right'
                              }}>
                                {dayData.date.split('-')[2]} {dayData.day}
                              </div>

                              {/* Timeline Bar */}
                              <div style={{
                                position: 'relative',
                                background: '#eee',
                                borderRadius: 3,
                                height: 20,
                                flex: 1,
                                overflow: 'hidden',
                                display: 'flex',
                                border: '1px solid #d9d9d9'
                              }}>
                                {dayData.intervals.map((seg, i) => {
                                  const widthPct = ((seg.end - seg.start) / 1440) * 100
                                  const formatTime = (mins: number) => {
                                    const h = Math.floor(mins / 60);
                                    const m = mins % 60;
                                    const ampm = h >= 12 ? 'PM' : 'AM';
                                    const displayH = h % 12 || 12;
                                    return `${String(displayH).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
                                  };
                                  return (
                                    <Tooltip key={i} title={`${seg.status} (${formatTime(seg.start)} - ${formatTime(seg.end)})`}>
                                      <div style={{
                                        width: `${widthPct}%`,
                                        height: '100%',
                                        background: CONNECTOR_STATUS_COLORS[seg.status],
                                        borderTopLeftRadius: i === 0 ? 2 : 0,
                                        borderBottomLeftRadius: i === 0 ? 2 : 0,
                                        borderTopRightRadius: i === dayData.intervals.length - 1 ? 2 : 0,
                                        borderBottomRightRadius: i === dayData.intervals.length - 1 ? 2 : 0,
                                      }} />
                                    </Tooltip>
                                  )
                                })}

                                {/* Alert markers for this day */}
                                {timelineAlerts[dayIndex.toString()]?.map((alertData, alertIndex) => {
                                  const leftPct = (alertData.hour * 60 / 1440) * 100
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
                                          Alert Details
                                        </div>
                                        <div style={{
                                          padding: '4px',
                                          backgroundColor: 'white',
                                          borderRadius: '3px',
                                          border: '1px solid #e9ecef'
                                        }}>
                                          <div style={{ fontSize: '12px', lineHeight: '1.3' }}>
                                            <div><strong>Alert Name:</strong> {alertData.alertName}</div>
                                            <div><strong>Alert ID:</strong> <span style={{ color: '#E23151', fontWeight: 600 }}>{alertData.alertId}</span></div>
                                            <div><strong>Error Code:</strong> {alertData.errorCode}</div>
                                            <div><strong>Received On:</strong> {dayjs(dayData.date).format('DD MMM YYYY')}, {String(alertData.hour).padStart(2, '0')}:00</div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )

                                  return (
                                    <Tooltip
                                      key={alertIndex}
                                      title={tooltipContent}
                                      placement="top"
                                      overlayStyle={{ maxWidth: '320px' }}
                                    >
                                      <div style={{
                                        position: 'absolute',
                                        left: `calc(${leftPct}% - 1px)`,
                                        top: 0,
                                        width: 2,
                                        height: '100%',
                                        background: '#ff4d4f',
                                        zIndex: 3,
                                        cursor: 'pointer',
                                        boxShadow: '0 0 4px #ff4d4f',
                                        borderRadius: '1px'
                                      }}>
                                        <div style={{
                                          position: 'absolute',
                                          top: '50%',
                                          left: '50%',
                                          transform: 'translate(-50%, -50%)',
                                          width: '10px',
                                          height: '10px',
                                          background: '#ff4d4f',
                                          borderRadius: '50%',
                                          border: '1px solid #fff',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          fontSize: '7px',
                                          fontWeight: 'bold',
                                          color: '#fff',
                                          boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                                          zIndex: 4
                                        }}>
                                          {alertIndex + 1}
                                        </div>
                                      </div>
                                    </Tooltip>
                                  )
                                })}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Time Labels - Horizontal */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#888', marginTop: 4, marginLeft: 72 }}>
                          <span>00:00</span>
                          <span>06:00</span>
                          <span>12:00</span>
                          <span>18:00</span>
                          <span>23:59</span>
                        </div>
                      </div>
                    </Card>
                  </Col>
                </Row>

                {/* Note: Service & Maintenance and Spare Parts moved to Sessions tab per spec */}
              </>
            )
          },
          {
            key: 'alerts',
            label: 'Alerts',
            children: (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div style={{ fontSize: 14, color: '#666' }}>
                    {chargePointData.alertsTable.length} alert{chargePointData.alertsTable.length !== 1 ? 's' : ''} for this serial number
                    {chargePointData.alertsTable.length === 0 && (
                      <span style={{ color: '#999', fontStyle: 'italic' }}> - No alerts recorded</span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button
                      type="default"
                      size="small"
                      icon={<FontAwesomeIcon icon={faDownload} />}
                      onClick={handleExportAlerts}
                      disabled={chargePointData.alertsTable.length === 0}
                    >
                      Export CSV
                    </Button>
                    <Button
                      type="default"
                      size="small"
                      icon={<FontAwesomeIcon icon={faFilePdf} />}
                      onClick={exportToPDF}
                      disabled={chargePointData.alertsTable.length === 0}
                    >
                      Export PDF
                    </Button>
                  </div>
                </div>
                <Table
                  columns={alertsColumns}
                  dataSource={filteredAlerts}
                  pagination={{ pageSize: 10, showSizeChanger: true, showQuickJumper: true }}
                  size="small"
                  scroll={{ x: 1000 }}
                />
              </>
            )
          },
          {
            key: 'sessions',
            label: 'Sessions',
            children: (
              <>
                {/* Sessions Table - Matching ChargingSessionsPage design */}
                <div style={{ marginBottom: 16 }}>
                  {/* Results counter */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}>
                    <div style={{ fontSize: 14, color: '#666' }}>
                      {chargePointData.sessionsHistory.length} session{chargePointData.sessionsHistory.length !== 1 ? 's' : ''} for this serial number
                      {chargePointData.sessionsHistory.length === 0 && (
                        <span style={{ color: '#999', fontStyle: 'italic' }}> - No sessions recorded</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Button
                        type="default"
                        size="small"
                        icon={<FontAwesomeIcon icon={faDownload} />}
                        onClick={handleExportSessions}
                        disabled={chargePointData.sessionsHistory.length === 0}
                      >
                        Export CSV
                      </Button>
                      <Button
                        type="default"
                        size="small"
                        icon={<FontAwesomeIcon icon={faFilePdf} />}
                        onClick={exportToPDF}
                        disabled={chargePointData.sessionsHistory.length === 0}
                      >
                        Export PDF
                      </Button>
                    </div>
                  </div>

                  <Table
                    columns={[
                      {
                        title: 'Session',
                        dataIndex: 'sessionId',
                        key: 'sessionId',
                        sorter: (a, b) => a.sessionId.localeCompare(b.sessionId),
                        render: (text) => <span className="session-id">{text}</span>,
                      },
                      {
                        title: 'Date',
                        dataIndex: 'date',
                        key: 'date',
                        sorter: (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
                        render: (text) => dayjs(text).format('D MMM YYYY'),
                      },
                      {
                        title: 'Txn ID',
                        dataIndex: 'transactionId',
                        key: 'transactionId',
                        sorter: (a, b) => a.transactionId.localeCompare(b.transactionId),
                        render: (text) => <span className="transaction-id">{text}</span>
                      },
                      {
                        title: 'ID Tag',
                        dataIndex: 'idTag',
                        key: 'idTag',
                        sorter: (a, b) => a.idTag.localeCompare(b.idTag),
                        render: (text) => <span className="id-tag">{text}</span>
                      },
                      {
                        title: 'Mode',
                        dataIndex: 'transactionMode',
                        key: 'transactionMode',
                        sorter: (a, b) => a.transactionMode.localeCompare(b.transactionMode),
                        render: (text) => {
                          const modeConfig = {
                            auto_charge: { color: 'blue', text: 'Auto Charge' },
                            rfid: { color: 'green', text: 'RFID' },
                            mobile: { color: 'orange', text: 'Mobile' },
                            cms: { color: 'purple', text: 'CMS' }
                          }
                          const config = modeConfig[text as keyof typeof modeConfig]
                          return <Tag color={config.color}>{config.text}</Tag>
                        }
                      },
                      {
                        title: 'Station / CPID',
                        key: 'station',
                        render: (_, record) => (
                          <div>
                            <div className="station-name">{record.chargingStation}</div>
                            <div className="cpid">{record.cpid}</div>
                          </div>
                        )
                      },
                      {
                        title: 'Charger',
                        key: 'charger',
                        render: (_, record) => (
                          <div>
                            <div className="serial-number">{record.chargerSerialNumber}</div>
                            <div className="make-model">{record.chargerMake} {record.chargerModel}</div>
                          </div>
                        )
                      },
                      {
                        title: 'Type / kW',
                        key: 'typeCapacity',
                        render: (_, record) => (
                          <div>
                            <div className="charger-type">{record.chargerType}</div>
                            <div className="capacity">{record.capacity} kW</div>
                          </div>
                        )
                      },
                      {
                        title: 'Duration',
                        dataIndex: 'sessionDuration',
                        key: 'sessionDuration',
                        sorter: (a, b) => a.sessionDuration - b.sessionDuration,
                        render: (duration, record) => {
                          const startTime = new Date(record.date)
                          const endTime = new Date(startTime.getTime() + (record.sessionDuration * 60 * 1000))

                          const tooltipContent = (
                            <div style={{ textAlign: 'left' }}>
                              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                                <div style={{
                                  width: '8px',
                                  height: '8px',
                                  borderRadius: '50%',
                                  backgroundColor: '#52c41a',
                                  marginRight: '8px'
                                }}></div>
                                <span>Start: {startTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true })}</span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center' }}>
                                <div style={{
                                  width: '8px',
                                  height: '8px',
                                  borderRadius: '50%',
                                  backgroundColor: '#ff4d4f',
                                  marginRight: '8px'
                                }}></div>
                                <span>End: {endTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true })}</span>
                              </div>
                            </div>
                          )

                          return (
                            <Tooltip title={tooltipContent} placement="top">
                              <span style={{ cursor: 'pointer' }}>{duration} min</span>
                            </Tooltip>
                          )
                        }
                      },
                      {
                        title: 'SoC',
                        key: 'soc',
                        render: (_, record) => (
                          <div>
                            <div className="soc-range">{record.startSoC}% → {record.endSoC}%</div>
                            <div className="soc-gain">+{record.endSoC - record.startSoC}%</div>
                          </div>
                        )
                      },
                      {
                        title: 'kWh',
                        dataIndex: 'unitsConsumed',
                        key: 'unitsConsumed',
                        sorter: (a, b) => a.unitsConsumed - b.unitsConsumed,
                        render: (units) => `${units.toFixed(1)} kWh`
                      },
                      {
                        title: 'Reason',
                        dataIndex: 'stopReason',
                        key: 'stopReason',
                        render: (reason) => {
                          const reasonConfig = {
                            user_stop: { color: 'success', icon: <FontAwesomeIcon icon={faCircleCheck} />, text: 'User Stop' },
                            emergency_stop: { color: 'error', icon: <FontAwesomeIcon icon={faCircleXmark} />, text: 'Emergency Stop' },
                            ev_disconnected: { color: 'error', icon: <FontAwesomeIcon icon={faCircleXmark} />, text: 'EV Disconnected' },
                            power_loss: { color: 'error', icon: <FontAwesomeIcon icon={faCircleXmark} />, text: 'Power Loss' },
                            reboot: { color: 'error', icon: <FontAwesomeIcon icon={faCircleXmark} />, text: 'Reboot' },
                            remote: { color: 'success', icon: <FontAwesomeIcon icon={faCircleCheck} />, text: 'Remote' },
                            unlock_command: { color: 'success', icon: <FontAwesomeIcon icon={faCircleCheck} />, text: 'Unlock Command' },
                            de_authorized: { color: 'error', icon: <FontAwesomeIcon icon={faCircleXmark} />, text: 'De-authorized' },
                            energy_limit_reached: { color: 'success', icon: <FontAwesomeIcon icon={faCircleCheck} />, text: 'Energy Limit' },
                            time_limit_reached: { color: 'error', icon: <FontAwesomeIcon icon={faCircleXmark} />, text: 'Time Limit' },
                            error: { color: 'error', icon: <FontAwesomeIcon icon={faCircleXmark} />, text: 'Error' }
                          }
                          const config = reasonConfig[reason as keyof typeof reasonConfig]
                          return (
                            <Tag color={config.color} icon={config.icon}>
                              {config.text}
                            </Tag>
                          )
                        }
                      },
                      {
                        title: 'Errors',
                        dataIndex: 'errors',
                        key: 'errors',
                        render: (errors) => {
                          if (errors.length === 0) {
                            return <span className="no-errors">No errors</span>
                          }

                          const tooltipContent = (
                            <div style={{ textAlign: 'left' }}>
                              <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>
                                Error Details:
                              </div>
                              {errors.map((error: string, index: number) => (
                                <div key={index} style={{
                                  display: 'flex',
                                  alignItems: 'flex-start',
                                  marginBottom: '4px',
                                  fontSize: '12px'
                                }}>
                                  <span style={{
                                    color: '#ff4d4f',
                                    marginRight: '6px',
                                    fontSize: '10px',
                                    lineHeight: '1.2'
                                  }}>•</span>
                                  <span>{error}</span>
                                </div>
                              ))}
                            </div>
                          )

                          return (
                            <Tooltip title={tooltipContent} placement="top">
                              <Tag color="error" icon={<FontAwesomeIcon icon={faCircleXmark} />} style={{ cursor: 'pointer' }}>
                                {errors.length} error{errors.length > 1 ? 's' : ''}
                              </Tag>
                            </Tooltip>
                          )
                        }
                      },
                      {
                        title: 'Vehicle',
                        key: 'vehicle',
                        render: (_, record) => (
                          <div>
                            <div className="vehicle-make">{record.vehicleMake}</div>
                            <div className="vehicle-model">{record.vehicleModel}</div>
                          </div>
                        )
                      }
                    ]}
                    dataSource={filteredSessions}
                    rowKey="id"
                    pagination={{
                      total: chargePointData.sessionsHistory.length,
                      pageSize: 20,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} sessions`
                    }}
                    className="sessions-table"
                    scroll={{ x: 1500 }}
                  />
                </div>

                {/* Work Orders Section moved to Work and Services tab */}
              </>
            )
          },
          {
            key: 'preventive-maintenance',
            label: 'Preventive Maintenance',
            children: (
              <>
                <div className="charge-point-preventive-maintenance" style={{ marginTop: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div style={{ fontSize: 14, color: '#666' }}>
                      {preventiveMaintenanceWorks.length} preventive maintenance work{preventiveMaintenanceWorks.length !== 1 ? 's' : ''} for this charge point
                      {preventiveMaintenanceWorks.length === 0 && (
                        <span style={{ color: '#999', fontStyle: 'italic' }}> - No preventive maintenance works recorded</span>
                      )}
                    </div>
                  </div>

                  <Table
                    columns={preventiveMaintenanceColumns}
                    dataSource={preventiveMaintenanceWorks}
                    rowKey="key"
                    pagination={{
                      total: preventiveMaintenanceWorks.length,
                      pageSize: 20,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      pageSizeOptions: ['10', '20', '50', '100'],
                      showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
                    }}
                    scroll={{ x: 'max-content' }}
                    style={{ borderRadius: 4, overflow: 'hidden' }}
                    locale={{
                      emptyText: (
                        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                          No preventive maintenance works found
                        </div>
                      )
                    }}
                  />
                </div>
              </>
            )
          },
          {
            key: 'work',
            label: 'Work and Services',
            children: (
              <>
                <div style={{ marginTop: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <Title level={4} style={{ margin: 0, color: '#333' }}>
                      Work Orders
                    </Title>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Button
                        type="default"
                        size="small"
                        icon={<FontAwesomeIcon icon={faDownload} />}
                        onClick={handleExportWorkOrders}
                        disabled={chargePointData.maintenanceHistory.length === 0}
                      >
                        Export CSV
                      </Button>
                      <Button
                        type="default"
                        size="small"
                        icon={<FontAwesomeIcon icon={faFilePdf} />}
                        onClick={exportToPDF}
                        disabled={chargePointData.maintenanceHistory.length === 0}
                      >
                        Export PDF
                      </Button>
                    </div>
                  </div>

                  <Table
                    columns={[
                      {
                        title: 'ID',
                        dataIndex: 'id',
                        key: 'id',
                        width: 100,
                        sorter: (a: any, b: any) => a.id.localeCompare(b.id),
                        render: (text: string) => (
                          <span style={{ color: '#E23151', fontWeight: 500 }}>{text}</span>
                        ),
                      },
                      {
                        title: 'Charging Station',
                        key: 'station',
                        width: 150,
                        ellipsis: true,
                        sorter: (a: any, b: any) => a.chargerStation.localeCompare(b.chargerStation),
                        render: (_: any, record: any) => (
                          <div>
                            <div>{record.chargerStation}</div>
                            <Typography.Link
                              style={{ fontSize: '12px', padding: 0, height: 'auto', color: '#E23151' }}
                              onClick={() => navigate(`/charge-points/${record.cpid}`)}
                            >
                              {record.cpid}
                            </Typography.Link>
                          </div>
                        ),
                      },
                      {
                        title: 'Charger Details',
                        key: 'charger',
                        width: 170,
                        ellipsis: true,
                        render: () => (
                          <div>
                            <div style={{ fontSize: '13px', color: '#E23151', fontWeight: 400, cursor: 'pointer', textDecoration: 'underline', marginBottom: '4px' }} onClick={() => navigate(`/serial-numbers/${effectiveDetails.serialNumber}`)}>
                              {effectiveDetails.serialNumber}
                            </div>
                            <div style={{ fontSize: '12px', color: '#9ca3af', fontWeight: 500 }}>
                              {effectiveDetails.oem} {effectiveDetails.model}
                            </div>
                          </div>
                        ),
                      },
                      {
                        title: 'Work Title',
                        dataIndex: 'workTitle',
                        key: 'workTitle',
                        width: 180,
                        sorter: (a: any, b: any) => a.workTitle.localeCompare(b.workTitle),
                        render: (text: string) => (
                          <span style={{ fontSize: '13px', color: '#262626' }}>{text}</span>
                        ),
                      },
                      {
                        title: 'Priority',
                        dataIndex: 'priority',
                        key: 'priority',
                        width: 130,
                        sorter: (a: any, b: any) => {
                          const order = { 'Highest': 4, 'High': 3, 'Medium': 2, 'Low': 1 };
                          return (order[a.priority as keyof typeof order] || 0) - (order[b.priority as keyof typeof order] || 0);
                        },
                        filters: [
                          { text: 'Highest', value: 'Highest' },
                          { text: 'High', value: 'High' },
                          { text: 'Medium', value: 'Medium' },
                          { text: 'Low', value: 'Low' },
                        ],
                        onFilter: (value: any, record: any) => record.priority === value,
                        render: (priority: string) => {
                          const priorityStyles = {
                            'Highest': {
                              background: '#fff2f0',
                              color: '#ff4d4f',
                              border: '1px solid #ff4d4f'
                            },
                            'High': {
                              background: '#fff2f0',
                              color: '#ff4d4f',
                              border: '1px solid #ff4d4f'
                            },
                            'Medium': {
                              background: '#fffbe6',
                              color: '#faad14',
                              border: '1px solid #faad14'
                            },
                            'Low': {
                              background: '#f6ffed',
                              color: '#52c41a',
                              border: '1px solid #52c41a'
                            }
                          };
                          const style = priorityStyles[priority as keyof typeof priorityStyles];
                          return (
                            <Tag
                              style={{
                                ...style,
                                fontWeight: 400,
                                fontSize: '12px',
                                padding: '3px 10px',
                                borderRadius: '4px',
                                lineHeight: '18px',
                                height: '24px'
                              }}
                            >
                              {priority}
                            </Tag>
                          );
                        },
                      },
                      {
                        title: 'Status',
                        dataIndex: 'status',
                        key: 'status',
                        width: 150,
                        filters: [
                          { text: 'Completed', value: 'Completed' },
                          { text: 'In Progress', value: 'In Progress' },
                          { text: 'Scheduled', value: 'Scheduled' },
                          { text: 'Cancelled', value: 'Cancelled' },
                        ],
                        onFilter: (value: any, record: any) => record.status === value,
                        render: (status: string) => {
                          const statusStyles: Record<string, any> = {
                            'Completed': {
                              background: '#f6ffed',
                              color: '#52c41a',
                              border: '1px solid #b7eb8f'
                            },
                            'In Progress': {
                              background: '#e6f7ff',
                              color: '#1890ff',
                              border: '1px solid #91d5ff'
                            },
                            'Scheduled': {
                              background: '#fff7e6',
                              color: '#faad14',
                              border: '1px solid #ffd591'
                            },
                            'Cancelled': {
                              background: '#f5f5f5',
                              color: '#8c8c8c',
                              border: '1px solid #d9d9d9'
                            }
                          };
                          const style = statusStyles[status] || statusStyles['Scheduled'];
                          return (
                            <Tag
                              style={{
                                ...style,
                                fontWeight: 400,
                                fontSize: '12px',
                                padding: '3px 10px',
                                borderRadius: '4px',
                                lineHeight: '18px',
                                height: '24px'
                              }}
                            >
                              {status}
                            </Tag>
                          );
                        },
                      },
                      {
                        title: 'Age',
                        dataIndex: 'age',
                        key: 'age',
                        width: 120,
                        sorter: (a: any, b: any) => a.age - b.age,
                        render: (age: number) => (
                          <span style={{ fontSize: '13px', color: '#262626' }}>
                            {age === 30 ? 'a month ago' : `${age} day${age !== 1 ? 's' : ''} ago`}
                          </span>
                        ),
                      },
                      {
                        title: 'Scheduled For',
                        key: 'scheduled',
                        width: 180,
                        sorter: (a: any, b: any) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime(),
                        render: (_: any, record: any) => {
                          const startDate = dayjs(record.scheduledStart).format('D MMM YYYY');
                          const endDate = dayjs(record.scheduledEnd).format('D MMM YYYY');
                          return (
                            <span style={{ fontSize: '13px', color: '#262626' }}>
                              {startDate} - {endDate}
                            </span>
                          );
                        },
                      }
                    ]}
                    dataSource={filteredWorkOrders}
                    rowKey="id"
                    pagination={{
                      total: chargePointData.maintenanceHistory.length,
                      pageSize: 10,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      pageSizeOptions: ['10', '20', '50', '100'],
                      showTotal: (total, range) => `Total ${total} items`
                    }}
                    size="middle"
                    scroll={{ x: 1200 }}
                  />
                </div>
              </>
            )
          },
          {
            key: 'lifecycle',
            label: 'Charger Lifecycle',
            children: (
              <>
                <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 14, color: '#666' }}>
                    {chargePointData.lifecycleEvents.length} lifecycle event{chargePointData.lifecycleEvents.length !== 1 ? 's' : ''}
                    {chargePointData.lifecycleEvents.length === 0 && (
                      <span style={{ color: '#999', fontStyle: 'italic' }}> - No lifecycle events</span>
                    )}
                  </div>
                </div>
                <Table
                  columns={[
                    {
                      title: 'Date',
                      dataIndex: 'timestamp',
                      key: 'timestamp',
                      width: 160,
                      sorter: (a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
                      render: (date: string) => dayjs(date).format('D MMM YYYY HH:mm')
                    },
                    {
                      title: 'Event',
                      dataIndex: 'event',
                      key: 'event',
                      width: 180,
                      sorter: (a: any, b: any) => (a.event || '').localeCompare(b.event || ''),
                      render: (ev: string) => <Tag color="blue">{ev}</Tag>
                    },
                    {
                      title: 'Description',
                      dataIndex: 'description',
                      key: 'description',
                      ellipsis: true,
                    }
                  ]}
                  dataSource={chargePointData.lifecycleEvents}
                  rowKey={(row: any) => row.id || `${row.timestamp}-${row.event}`}
                  pagination={{ pageSize: 10, showSizeChanger: true, showQuickJumper: true }}
                  scroll={{ x: 900 }}
                  size="small"
                />
              </>
            )
          },
          {
            key: 'spares',
            label: 'Spare Items',
            children: (
              <>
                <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 14, color: '#666' }}>
                    {chargePointData.assignedSpares.length} spare item{chargePointData.assignedSpares.length !== 1 ? 's' : ''} assigned to this serial number
                    {chargePointData.assignedSpares.length === 0 && (
                      <span style={{ color: '#999', fontStyle: 'italic' }}> - No spare items assigned</span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {selectedSparesForUnassign.length > 0 && (
                      <Button
                        danger
                        onClick={handleGlobalUnassign}
                        disabled={selectedSparesForUnassign.length === 0}
                      >
                        Unassign Selected ({selectedSparesForUnassign.length})
                      </Button>
                    )}
                    <Button
                      type="primary"
                      icon={<FontAwesomeIcon icon={faPlus} />}
                      onClick={handleAssignSpare}
                      style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
                    >
                      Assign Spare Part
                    </Button>
                  </div>
                </div>
                <Table
                  columns={[
                    {
                      title: (
                        <Checkbox
                          checked={selectedSparesForUnassign.length === chargePointData.assignedSpares.length && chargePointData.assignedSpares.length > 0}
                          indeterminate={selectedSparesForUnassign.length > 0 && selectedSparesForUnassign.length < chargePointData.assignedSpares.length}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedSparesForUnassign([...chargePointData.assignedSpares]);
                            } else {
                              setSelectedSparesForUnassign([]);
                            }
                          }}
                        />
                      ),
                      key: 'select',
                      width: 60,
                      fixed: 'left',
                      render: (_, record) => (
                        <Checkbox
                          checked={selectedSparesForUnassign.some(spare => spare.partId === record.partId)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedSparesForUnassign([...selectedSparesForUnassign, record]);
                            } else {
                              setSelectedSparesForUnassign(selectedSparesForUnassign.filter(spare => spare.partId !== record.partId));
                            }
                          }}
                        />
                      ),
                    },
                    {
                      title: 'Part Number',
                      dataIndex: 'partId',
                      key: 'partId',
                      width: 180,
                      ellipsis: true,
                      fixed: 'left',
                      sorter: (a: any, b: any) => a.partId.localeCompare(b.partId),
                      render: (text: string, record: any) => (
                        <div style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ fontWeight: 500, color: '#E23151', fontSize: '13px' }}>{text}</div>
                          <div style={{ fontSize: '11px', color: '#666', marginTop: '2px' }}>{record.name}</div>
                        </div>
                      ),
                    },
                    {
                      title: 'Category',
                      dataIndex: 'category',
                      key: 'category',
                      width: 180,
                      ellipsis: true,
                      sorter: (a: any, b: any) => (a.category || '').localeCompare(b.category || ''),
                      render: (text: string) => (
                        <div style={{ whiteSpace: 'nowrap', fontSize: '13px' }}>{text}</div>
                      ),
                      filters: [
                        { text: 'Connectors', value: 'Connectors' },
                        { text: 'Controllers', value: 'Controllers' },
                        { text: 'Power Modules', value: 'Power Modules' },
                        { text: 'Communication', value: 'Communication' },
                      ],
                      onFilter: (value: any, record: any) => record.category === value,
                    },
                    {
                      title: 'Partner',
                      dataIndex: 'partner',
                      key: 'partner',
                      width: 180,
                      ellipsis: true,
                      sorter: (a: any, b: any) => (a.partner || '').localeCompare(b.partner || ''),
                      render: (text: string) => (
                        <div style={{ whiteSpace: 'nowrap', fontSize: '13px' }}>{text}</div>
                      ),
                    },
                    {
                      title: 'Batch',
                      dataIndex: 'batch',
                      key: 'batch',
                      width: 160,
                      ellipsis: true,
                      sorter: (a: any, b: any) => (a.batch || '').localeCompare(b.batch || ''),
                      render: (text: string) => (
                        <div style={{ whiteSpace: 'nowrap', fontSize: '13px' }}>{text}</div>
                      ),
                    },
                    {
                      title: 'Assignment Date',
                      dataIndex: 'assignmentDate',
                      key: 'assignmentDate',
                      width: 160,
                      ellipsis: true,
                      sorter: (a: any, b: any) => new Date(a.assignmentDate).getTime() - new Date(b.assignmentDate).getTime(),
                      render: (text: string) => (
                        <div style={{ whiteSpace: 'nowrap', fontSize: '13px' }}>{text}</div>
                      ),
                    },
                    // Status column removed as requested
                    {
                      title: 'Actions',
                      key: 'actions',
                      width: 120,
                      fixed: 'right',
                      render: (_: any, record: any) => (
                        <Button
                          type="link"
                          danger
                          size="small"
                          onClick={() => handleUnassignSpare(record)}
                          style={{ fontSize: '12px', padding: '4px 8px' }}
                        >
                          Unassign
                        </Button>
                      )
                    }
                  ]}
                  dataSource={chargePointData.assignedSpares}
                  rowKey="partId"
                  pagination={{ pageSize: 10, showSizeChanger: true, showQuickJumper: true }}
                  className="sessions-table"
                  scroll={{ x: 1200 }}
                />
              </>
            )
          }

        ]}
      />

      {/* Edit Modal */}
      <Modal
        title="Edit Serial Number"
        open={isEditModalOpen}
        onCancel={() => {
          setIsEditModalOpen(false);
          editForm.resetFields();
        }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleEditSubmit}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="cpid"
            label="Charge Point ID"
            rules={[{ required: true, message: 'Please enter CPID' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="serialNumber"
            label="Serial Number"
            rules={[{ required: true, message: 'Please enter serial number' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="chargeStation"
            label="Charge Station"
            rules={[{ required: true, message: 'Please enter station name' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="oem"
            label="OEM"
            rules={[{ required: true, message: 'Please enter OEM' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="model"
            label="Model"
            rules={[{ required: true, message: 'Please enter model' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="power"
            label="Power (kW)"
            rules={[{ required: true, message: 'Please enter power rating' }]}
          >
            <Input type="number" />
          </Form.Item>

          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: 'Please select status' }]}
          >
            <Select>
              <Select.Option value="Active">Active</Select.Option>
              <Select.Option value="Inactive">Inactive</Select.Option>
              <Select.Option value="Maintenance">Maintenance</Select.Option>
              <Select.Option value="Fault">Fault</Select.Option>
            </Select>
          </Form.Item>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button onClick={() => setIsEditModalOpen(false)}>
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
              Save Changes
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Assign Spare Modal */}
      <Modal
        title="Assign Spare Part"
        open={isAssignSpareModalOpen}
        onCancel={() => {
          setIsAssignSpareModalOpen(false);
          assignSpareForm.resetFields();
          setChargerType('network');
          setAssignmentReason('');
        }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={assignSpareForm}
          layout="vertical"
          onFinish={handleAssignSpareSubmit}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="selectedPartNumbers"
            label="Part Number(s)"
            rules={[{ required: true, message: 'Please select at least one part number' }]}
          >
            <Select
              mode="multiple"
              placeholder="Search and select part numbers from spare inventory"
              showSearch
              optionFilterProp="label"
              maxTagCount="responsive"
              options={availableSpares.map(s => ({ value: s.partNumber, label: s.partNumber }))}
              optionRender={(option) => {
                const spare = availableSpares.find(s => s.partNumber === option.data.value)
                if (!spare) return option.label
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.3 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 600, color: '#E23151' }}>{option.data.value}</span>
                      <span style={{ fontSize: 12, color: '#666' }}>Stock: {spare.currentStock}</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#333' }}>{spare.partName}</div>
                    <div style={{ fontSize: 11, color: '#777' }}>
                      {spare.category} • {spare.partner} • Loc {spare.location} • Batch {spare.batch}
                    </div>
                  </div>
                )
              }}
            />
          </Form.Item>

          <Form.Item
            name="reason"
            label="Assignment Reason (Optional)"
          >
            <Input.TextArea
              placeholder="Enter reason for assignment"
              rows={3}
            />
          </Form.Item>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button onClick={() => {
              setIsAssignSpareModalOpen(false);
              assignSpareForm.resetFields();
              setChargerType('network');
              setAssignmentReason('');
            }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151'
              }}
            >
              Assign Parts
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Unassign Spare Modal */}
      <Modal
        title="Unassign Spare Part"
        open={isUnassignSpareModalOpen}
        onCancel={() => {
          setIsUnassignSpareModalOpen(false);
          unassignSpareForm.resetFields();
          setSelectedSpareForUnassign(null);
        }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={unassignSpareForm}
          layout="vertical"
          onFinish={handleUnassignSpareSubmit}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="partNumber"
            label="Part Number"
            rules={[{ required: true, message: 'Part number is required' }]}
          >
            <Input disabled placeholder={selectedSpareForUnassign?.partId} />
          </Form.Item>

          <Form.Item
            name="chargerCondition"
            label="Spare Condition"
            rules={[{ required: true, message: 'Please select spare condition' }]}
            initialValue="operational"
          >
            <Select
              placeholder="Select spare condition"
              options={[
                { value: 'operational', label: 'Operational' },
                { value: 'damaged', label: 'Damaged' }
              ]}
            />
          </Form.Item>

          <Form.Item
            name="spareLocation"
            label="Spare Location"
            rules={[{ required: true, message: 'Please select spare location' }]}
            initialValue="spare_inventory"
          >
            <Select
              placeholder="Select spare location"
              options={[
                { value: 'spare_inventory', label: 'Spare Inventory' },
                { value: 'archive', label: 'Archive' }
              ]}
            />
          </Form.Item>

          {watchedUnassignSpareLocation && (
            <Form.Item
              name="warehouseLocation"
              label="Warehouse Location"
              rules={[{ required: true, message: 'Please select warehouse location' }]}
            >
              <Select
                placeholder="Select warehouse location"
                options={[
                  { value: 'main', label: 'Main Warehouse' },
                  { value: 'service', label: 'Service Center' },
                  { value: 'a12', label: 'Warehouse A - Shelf 12' },
                  { value: 'b05', label: 'Warehouse B - Shelf 5' },
                  { value: 'c03', label: 'Warehouse C - Shelf 3' }
                ]}
                showSearch
                filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
              />
            </Form.Item>
          )}

          <Form.Item
            name="unassignmentReason"
            label="Unassignment Reason (Optional)"
          >
            <Input.TextArea
              placeholder="Enter reason for unassignment"
              rows={3}
            />
          </Form.Item>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button onClick={() => {
              setIsUnassignSpareModalOpen(false);
              unassignSpareForm.resetFields();
              setSelectedSpareForUnassign(null);
            }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151'
              }}
            >
              Unassign Part
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Global Unassign Spare Modal */}
      <Modal
        title="Unassign Multiple Spare Items"
        open={isGlobalUnassignModalOpen}
        onCancel={() => {
          setIsGlobalUnassignModalOpen(false);
          globalUnassignForm.resetFields();
          setSelectedSparesForUnassign([]);
        }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={globalUnassignForm}
          layout="vertical"
          onFinish={handleGlobalUnassignSubmit}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="partNumbers"
            label="Part Numbers"
            rules={[{ required: true, message: 'Part numbers are required' }]}
          >
            <Input.TextArea
              disabled
              placeholder={selectedSparesForUnassign.map(spare => spare.partId).join(', ')}
              rows={3}
            />
          </Form.Item>

          <Form.Item
            name="chargerCondition"
            label="Spare Condition"
            rules={[{ required: true, message: 'Please select spare condition' }]}
            initialValue="operational"
          >
            <Select
              placeholder="Select spare condition"
              options={[
                { value: 'operational', label: 'Operational' },
                { value: 'damaged', label: 'Damaged' }
              ]}
            />
          </Form.Item>

          <Form.Item
            name="spareLocation"
            label="Spare Location"
            rules={[{ required: true, message: 'Please select spare location' }]}
            initialValue="spare_inventory"
          >
            <Select
              placeholder="Select spare location"
              options={[
                { value: 'spare_inventory', label: 'Spare Inventory' },
                { value: 'archive', label: 'Archive' }
              ]}
            />
          </Form.Item>

          <Form.Item
            name="unassignmentReason"
            label="Unassignment Reason (Optional)"
          >
            <Input.TextArea
              placeholder="Enter reason for unassignment"
              rows={3}
            />
          </Form.Item>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button onClick={() => {
              setIsGlobalUnassignModalOpen(false);
              globalUnassignForm.resetFields();
              setSelectedSparesForUnassign([]);
            }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151'
              }}
            >
              Unassign Parts
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Export Charger Health Report Modal */}
      <Modal
        open={isExportModalOpen}
        title={<span style={{ fontWeight: 700, fontSize: 20 }}>Download Charger Health Report</span>}
        onCancel={() => {
          setIsExportModalOpen(false);
          setExportDateRange(null);
        }}
        footer={[
          <Button
            key="cancel"
            onClick={() => {
              setIsExportModalOpen(false);
              setExportDateRange(null);
            }}
          >
            Cancel
          </Button>,
          <Button
            key="ok"
            type="primary"
            onClick={handleShowPreview}
            style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
          >
            Preview
          </Button>
        ]}
        width={480}
        zIndex={1005}
        maskStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
        destroyOnClose={false}
        centered={true}
      >
        <div style={{ padding: '0' }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8, color: '#222' }}>Date range</div>
          <DatePicker.RangePicker
            value={exportDateRange}
            onChange={(dates: any) => {
              setExportDateRange(dates);
            }}
            style={{
              width: '100%',
              height: 40,
              border: '1.5px solid #d72660',
              borderRadius: 8,
              background: '#fff',
              color: '#222',
              padding: '4px 12px',
              fontWeight: 600
            }}
            placeholder={['Start date', 'End date'] as any}
            format="YYYY-MM-DD"
            size="large"
          />
        </div>
      </Modal>

      {/* Preview Modal - PDF Viewer Style */}
      <Modal
        open={isPreviewModalOpen}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <FontAwesomeIcon icon={faFilePdf} style={{ color: '#E23151', fontSize: 20 }} />
            <span style={{ fontWeight: 700, fontSize: 18 }}>PDF Preview - Charger Health Report</span>
          </div>
        }
        onCancel={() => {
          setIsPreviewModalOpen(false);
          setIsExportModalOpen(true);
        }}
        footer={[
          <Button
            key="cancel"
            onClick={() => {
              setIsPreviewModalOpen(false);
              setIsExportModalOpen(true);
            }}
          >
            Cancel
          </Button>,
          <Button
            key="download"
            type="primary"
            icon={<FontAwesomeIcon icon={faDownload} style={{ marginRight: 8 }} />}
            onClick={handleExportChargerHealthReport}
            disabled={!previewComponentRef || !healthReportData}
            style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
          >
            Download PDF
          </Button>
        ]}
        width={900}
        zIndex={1006}
        maskStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.75)' }}
        destroyOnClose={true}
        centered={true}
        style={{ top: 20 }}
        bodyStyle={{
          padding: 0,
          maxHeight: '85vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#525659'
        }}
      >
        {/* PDF Viewer Container */}
        <div style={{
          padding: '24px',
          height: '85vh',
          overflowY: 'auto',
          overflowX: 'hidden',
          backgroundColor: '#525659',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24
        }}>
          {healthReportData ? (
            <>
              {/* A4 Page Container(s) */}
              <div style={{
                width: '794px', /* A4 width at 96 DPI */
                backgroundColor: '#ffffff',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
                borderRadius: 2,
                position: 'relative',
                overflow: 'visible',
                minHeight: '1123px' /* A4 height at 96 DPI */
              }}>
                {/* Page Content */}
                <ChargerHealthReportPreview
                  data={healthReportData}
                  onRefReady={(ref) => {
                    setPreviewComponentRef(ref);
                    // Calculate number of pages based on content height
                    if (ref) {
                      // Use multiple timeouts to ensure charts are fully rendered
                      setTimeout(() => {
                        const contentHeight = ref.scrollHeight || ref.offsetHeight;
                        const A4_HEIGHT_PX = 1123; // A4 height at 96 DPI
                        const pages = Math.max(1, Math.ceil(contentHeight / A4_HEIGHT_PX));
                        setTotalPages(pages);
                      }, 1000);

                      // Recalculate after a longer delay to catch any late renders
                      setTimeout(() => {
                        const contentHeight = ref.scrollHeight || ref.offsetHeight;
                        const A4_HEIGHT_PX = 1123;
                        const pages = Math.max(1, Math.ceil(contentHeight / A4_HEIGHT_PX));
                        setTotalPages(pages);
                      }, 2000);
                    }
                  }}
                />
              </div>

              {/* Page Info */}
              <div style={{
                color: 'rgba(255, 255, 255, 0.7)',
                fontSize: 12,
                textAlign: 'center',
                padding: '8px 16px',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                borderRadius: 4
              }}>
                Page 1 of {totalPages} • Ready to download
              </div>
            </>
          ) : (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%',
              padding: '40px'
            }}>
              <Spin size="large" />
              <Text style={{ color: 'rgba(255, 255, 255, 0.7)', marginLeft: 16 }}>Generating preview...</Text>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}

export default ChargePointDetailNew;
