import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Button,
  Breadcrumb,
  message,
  Table,
  Tag,
  Space,
  Card,
  Row,
  Col,
  Tabs,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Slider,
  Checkbox,
  Tooltip
} from 'antd';
import type { SortOrder } from 'antd/es/table/interface';
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
import type { Key } from 'antd/es/table/interface';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faMapMarkerAlt, faPhone, faEnvelope, faPlus, faSearch, faEdit, faArrowUpRightFromSquare, faExpand, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import './ChargingStationsPage.css';
import dayjs from 'dayjs';

// Google Maps API configuration
const GOOGLE_MAPS_API_KEY = 'AIzaSyAOcbvs0MtHhAiHevyu63o1kkp7OXHfVRY';

function NewChargingStationDetail() {
  const { stationId } = useParams<{ stationId: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('chargers');
  const [isAssignSpareModalOpen, setIsAssignSpareModalOpen] = useState(false);
  const [isUnassignSpareModalOpen, setIsUnassignSpareModalOpen] = useState(false);
  const [isMoreDetailsModalOpen, setIsMoreDetailsModalOpen] = useState(false);
  const [selectedSpareForUnassign, setSelectedSpareForUnassign] = useState<any>(null);
  const [assignSpareForm] = Form.useForm();
  const [unassignSpareForm] = Form.useForm();
  const selectedPartNumbers = Form.useWatch('selectedPartNumbers', assignSpareForm);
  const watchedUnassignSpareLocation = Form.useWatch('spareLocation', unassignSpareForm);
  const [searchText, setSearchText] = useState('');

  // Mock charger data based on the image
  const chargerData = [
    {
      key: '1',
      cpid: 'CP002',
      make: 'Tesla',
      model: 'Supercharger V3',
      type: 'DC',
      power: 250,
      serialNumber: 'BB78421C6D4409',
      numberOfConnectors: 2,
      operatedBy: 'Company',
      isNew: false,
      station: 'Downtown Station',
      commissionedDate: '2024-01-15',
      connectorStatus: 'Available',
      energyDelivered: 15420,
      sessions: 342
    },
    {
      key: '2',
      cpid: 'CP004',
      make: 'Tesla',
      model: 'Supercharger V3',
      type: 'DC',
      power: 250,
      serialNumber: 'BB78421C6D4411',
      numberOfConnectors: 2,
      operatedBy: 'Company',
      isNew: false,
      station: 'Downtown Station',
      commissionedDate: '2024-01-20',
      connectorStatus: 'Charging',
      energyDelivered: 12850,
      sessions: 289
    },
    {
      key: '3',
      cpid: 'CP005',
      make: 'ABB',
      model: 'Terra 184',
      type: 'DC',
      power: 184,
      serialNumber: 'BB78421C6D4412',
      numberOfConnectors: 2,
      operatedBy: 'Company',
      isNew: false,
      station: 'Business Park Station',
      commissionedDate: '2024-02-10',
      connectorStatus: 'Available',
      energyDelivered: 9870,
      sessions: 198
    },
    {
      key: '4',
      cpid: 'CP006',
      make: 'ABB',
      model: 'Terra 184',
      type: 'DC',
      power: 184,
      serialNumber: 'BB78421C6D4413',
      numberOfConnectors: 2,
      operatedBy: 'Company',
      isNew: false,
      station: 'Business Park Station',
      commissionedDate: '2024-02-15',
      connectorStatus: 'Faulted',
      energyDelivered: 5430,
      sessions: 112
    },
    {
      key: '5',
      cpid: 'CP007',
      make: 'ABB',
      model: 'Terra 184',
      type: 'DC',
      power: 184,
      serialNumber: 'BB78421C6D4414',
      numberOfConnectors: 2,
      operatedBy: 'Company',
      isNew: false,
      station: 'Business Park Station',
      commissionedDate: '2024-02-20',
      connectorStatus: 'Unavailable',
      energyDelivered: 3210,
      sessions: 67
    },
    {
      key: '6',
      cpid: 'CP008',
      make: 'Tesla',
      model: 'Supercharger V3',
      type: 'DC',
      power: 250,
      serialNumber: 'BB78421C6D4415',
      numberOfConnectors: 2,
      operatedBy: 'Company',
      isNew: false,
      station: 'Airport Station',
      commissionedDate: '2024-03-05',
      connectorStatus: 'Available',
      energyDelivered: 8760,
      sessions: 201
    },
    {
      key: '7',
      cpid: 'CP009',
      make: 'Tesla',
      model: 'Supercharger V3',
      type: 'DC',
      power: 250,
      serialNumber: 'BB78421C6D4416',
      numberOfConnectors: 2,
      operatedBy: 'Company',
      isNew: false,
      station: 'Airport Station',
      commissionedDate: '2024-03-10',
      connectorStatus: 'Charging',
      energyDelivered: 11240,
      sessions: 256
    },
    {
      key: '8',
      cpid: 'CP010',
      make: 'Tesla',
      model: 'Supercharger V3',
      type: 'DC',
      power: 250,
      serialNumber: 'BB78421C6D4417',
      numberOfConnectors: 2,
      operatedBy: 'Company',
      isNew: false,
      station: 'Airport Station',
      commissionedDate: '2024-03-15',
      connectorStatus: 'Preparing',
      energyDelivered: 4520,
      sessions: 98
    },
    {
      key: '9',
      cpid: 'CP001',
      make: 'Tesla',
      model: 'Supercharger V3',
      type: 'DC',
      power: 250,
      serialNumber: 'BB78421C6D4408',
      numberOfConnectors: 2,
      operatedBy: 'Company',
      isNew: false,
      station: 'Downtown Station',
      commissionedDate: '2024-01-10',
      connectorStatus: 'Available',
      energyDelivered: 18950,
      sessions: 421
    }
  ];

  // Station details data
  const stationDetails = {
    name: chargerData[0]?.station || `Station ${stationId}`,
    address: '123 Main Street, Downtown Area, City, State 12345',
    contactPerson: 'John Smith',
    phone: '+1 (555) 123-4567',
    email: 'john.smith@company.com',
    status: 'New',
    totalChargers: chargerData.length,
    operationalSince: '2024-01-01',
    createdOn: '2023-12-15',
    businessUnit: 'North America Operations',
    landmark: 'Near Central Park',
    hierarchyLevel: 'India > South > Tamil Nadu > Coimbatore',
    // Other details
    siteCapacity: '12',
    ownership: 'Company',
    operations: 'Company',
    pincode: '12345',
    area: 'Downtown Area',
    city: 'City',
    state: 'State',
    country: 'United States',
    coordinates: '40.7128, -74.0060',
    codiceOperation: 'OP-12345',
    landlordType: 'Company',
    pnrr: 'PNRR-2024-001',
    landlord: 'ABC Properties Ltd',
    contattoLandlord: '+1 (555) 987-6543',
    mailLandlord: 'contact@abcproperties.com',
    stationLevelAcp: [
      {
        work: 'Preventive Maintenance for EV Infra',
        frequencyMonths: 1,
        templateType: 'Work'
      }
    ]
  };

  type StationPmStatus = 'Requested' | 'Unassigned' | 'Assigned' | 'Working' | 'Under Review' | 'Completed';

  interface StationPmWork {
    key: string;
    id: string;
    workTitle: string;
    workAge: string;
    chargerType: 'AC' | 'DC';
    chargerOwnership: 'Company' | 'Client';
    soldBy: 'Company' | 'Third Party';
    commissionedOn: string;
    maintenanceDue: string;
    lastService: string;
    scheduledStart?: string;
    status: StationPmStatus;
    state: string;
    lead: string;
    assignees: string[];
    skipped?: boolean;
  }

  const getPmStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return '#52c41a';
      case 'Working': return '#1677ff';
      case 'Assigned': return '#fa8c16';
      case 'Under Review': return '#722ed1';
      case 'Unassigned': return '#ff4d4f';
      case 'Requested': return '#13c2c2';
      default: return '#8c8c8c';
    }
  };

  const stationPmWorks: StationPmWork[] = useMemo(() => [
    {
      key: 'spm-1',
      id: 'WID:ST-1001',
      workTitle: 'Preventive Maintenance for EV Infra',
      workAge: '7 days ago',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company',
      commissionedOn: stationDetails.operationalSince,
      maintenanceDue: dayjs().add(5, 'day').format('YYYY-MM-DD'),
      lastService: dayjs().subtract(25, 'day').format('YYYY-MM-DD'),
      scheduledStart: dayjs().subtract(2, 'day').format('YYYY-MM-DD'),
      status: 'Assigned',
      state: 'Tamil Nadu',
      lead: 'John Smith',
      assignees: ['Rohit Kumar']
    },
    {
      key: 'spm-2',
      id: 'WID:ST-1002',
      workTitle: 'Station Level Infrastructure Check',
      workAge: '2 days ago',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company',
      commissionedOn: stationDetails.operationalSince,
      maintenanceDue: dayjs().subtract(3, 'day').format('YYYY-MM-DD'),
      lastService: dayjs().subtract(40, 'day').format('YYYY-MM-DD'),
      status: 'Unassigned',
      state: 'Tamil Nadu',
      lead: 'Sarah Johnson',
      assignees: []
    },
    {
      key: 'spm-3',
      id: 'WID:ST-1003',
      workTitle: 'Preventive Maintenance for EV Infra',
      workAge: '14 days ago',
      chargerType: 'AC',
      chargerOwnership: 'Company',
      soldBy: 'Third Party',
      commissionedOn: stationDetails.operationalSince,
      maintenanceDue: dayjs().subtract(20, 'day').format('YYYY-MM-DD'),
      lastService: dayjs().subtract(20, 'day').format('YYYY-MM-DD'),
      scheduledStart: dayjs().subtract(22, 'day').format('YYYY-MM-DD'),
      status: 'Completed',
      state: 'Tamil Nadu',
      lead: 'John Smith',
      assignees: ['Tamizh Vanan', 'Andrea Meuschke']
    },
    {
      key: 'spm-4',
      id: 'WID:ST-1004',
      workTitle: 'HT Yard Safety Inspection',
      workAge: '1 day ago',
      chargerType: 'DC',
      chargerOwnership: 'Client',
      soldBy: 'Company',
      commissionedOn: stationDetails.operationalSince,
      maintenanceDue: dayjs().add(12, 'day').format('YYYY-MM-DD'),
      lastService: dayjs().subtract(60, 'day').format('YYYY-MM-DD'),
      scheduledStart: dayjs().add(1, 'day').format('YYYY-MM-DD'),
      status: 'Working',
      state: 'Karnataka',
      lead: 'Lukas Weber',
      assignees: ['Rohit Kumar']
    }
  ], [stationDetails.operationalSince]);

  const stationPmColumns: any[] = useMemo(() => [
    {
      title: 'Work Name',
      dataIndex: 'workTitle',
      key: 'workName',
      width: 180,
      fixed: 'left' as const,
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
      sorter: (a: StationPmWork, b: StationPmWork) => {
        const aNum = parseInt(a.workAge) || 0;
        const bNum = parseInt(b.workAge) || 0;
        return aNum - bNum;
      },
      sortDirections: ['ascend', 'descend'] as SortOrder[],
      render: (age: string) => age || 'N/A'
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
      onFilter: (value: boolean | Key, record: StationPmWork) => record.chargerOwnership === value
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
      onFilter: (value: boolean | Key, record: StationPmWork) => record.soldBy === value
    },
    {
      title: 'Commissioned on',
      dataIndex: 'commissionedOn',
      key: 'commissionedOn',
      width: 120,
      sorter: (a: StationPmWork, b: StationPmWork) => dayjs(a.commissionedOn).valueOf() - dayjs(b.commissionedOn).valueOf(),
      sortDirections: ['ascend', 'descend'] as SortOrder[],
      render: (date: string) => dayjs(date).format('D MMM YYYY')
    },
    {
      title: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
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
        </span>
      ),
      dataIndex: 'maintenanceDue',
      key: 'maintenanceDue',
      width: 160,
      sorter: (a: StationPmWork, b: StationPmWork) => dayjs(a.maintenanceDue).valueOf() - dayjs(b.maintenanceDue).valueOf(),
      sortDirections: ['ascend', 'descend'] as SortOrder[],
      render: (date: string) => dayjs(date).format('D MMM YYYY')
    },
    {
      title: 'Completed on',
      dataIndex: 'lastService',
      key: 'lastService',
      width: 120,
      sorter: (a: StationPmWork, b: StationPmWork) => dayjs(a.lastService).valueOf() - dayjs(b.lastService).valueOf(),
      sortDirections: ['ascend', 'descend'] as SortOrder[],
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
      key: 'overdueBy',
      width: 170,
      filters: [
        { text: 'Delayed', value: 'Delayed' },
        { text: 'Ahead', value: 'Ahead' },
        { text: 'On-Time', value: 'On-Time' }
      ],
      filterMultiple: true,
      onFilter: (value: boolean | Key, record: StationPmWork) => {
        const deviationDays = dayjs(record.maintenanceDue).startOf('day').diff(dayjs().startOf('day'), 'day');
        const deviationStatus = deviationDays < 0 ? 'Delayed' : deviationDays > 0 ? 'Ahead' : 'On-Time';
        return deviationStatus === String(value);
      },
      render: (_: string, record: StationPmWork) => {
        const deviationDays = dayjs(record.maintenanceDue).startOf('day').diff(dayjs().startOf('day'), 'day');
        if (deviationDays < 0) {
          return <span style={{ color: '#ff4d4f', fontWeight: 500 }}>{Math.abs(deviationDays)} days delay</span>;
        }
        if (deviationDays > 0) {
          return <span style={{ color: '#52c41a', fontWeight: 500 }}>{deviationDays} days ahead</span>;
        }
        return <span style={{ color: '#1677ff', fontWeight: 500 }}>On-Time</span>;
      }
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          Scheduled start deviation
          <Tooltip title="Difference between the Scheduled Start date and actual date (shows '-' for unissued works)">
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
      key: 'scheduledStartDeviation',
      width: 180,
      filters: [
        { text: 'Delayed', value: 'Delayed' },
        { text: 'Ahead', value: 'Ahead' },
        { text: 'On-Time', value: 'On-Time' }
      ],
      filterMultiple: true,
      onFilter: (value: boolean | Key, record: StationPmWork) => {
        if (record.status === 'Unassigned') {
          return String(value) === '-' || String(value) === 'Not Issued';
        }
        const schedDate = record.scheduledStart || record.maintenanceDue;
        const deviationDays = dayjs(schedDate).startOf('day').diff(dayjs().startOf('day'), 'day');
        const deviationStatus = deviationDays < 0 ? 'Delayed' : deviationDays > 0 ? 'Ahead' : 'On-Time';
        return deviationStatus === String(value);
      },
      render: (_: string, record: StationPmWork) => {
        if (record.status === 'Unassigned') {
          return <span style={{ color: '#8c8c8c' }}>-</span>;
        }
        const schedDate = record.scheduledStart || record.maintenanceDue;
        const deviationDays = dayjs(schedDate).startOf('day').diff(dayjs().startOf('day'), 'day');
        if (deviationDays < 0) {
          return <span style={{ color: '#ff4d4f', fontWeight: 500 }}>{Math.abs(deviationDays)} days delay</span>;
        }
        if (deviationDays > 0) {
          return <span style={{ color: '#52c41a', fontWeight: 500 }}>{deviationDays} days ahead</span>;
        }
        return <span style={{ color: '#1677ff', fontWeight: 500 }}>On-Time</span>;
      }
    },
    {
      title: 'Work Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      filters: [
        { text: 'Requested', value: 'Requested' },
        { text: 'Unassigned', value: 'Unassigned' },
        { text: 'Assigned', value: 'Assigned' },
        { text: 'Working', value: 'Working' },
        { text: 'Under Review', value: 'Under Review' },
        { text: 'Completed', value: 'Completed' }
      ],
      onFilter: (value: boolean | Key, record: StationPmWork) => record.status === value,
      render: (status: StationPmStatus) => {
        let tagColor = 'default';
        if (status === 'Completed') tagColor = 'green';
        else if (status === 'Working') tagColor = 'blue';
        else if (status === 'Assigned') tagColor = 'orange';
        else if (status === 'Under Review') tagColor = 'purple';
        else if (status === 'Unassigned') tagColor = 'red';
        else if (status === 'Requested') tagColor = 'cyan';

        return (
          <Tag
            color={tagColor}
            style={{
              color: getPmStatusColor(status),
              fontWeight: 500,
              border: 'none',
              borderRadius: '4px'
            }}
          >
            {status}
          </Tag>
        );
      }
    },
    {
      title: 'State',
      dataIndex: 'state',
      key: 'state',
      width: 130,
      ellipsis: true,
      filters: Array.from(new Set(stationPmWorks.map(t => t.state).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
      onFilter: (value: boolean | Key, record: StationPmWork) => record.state === String(value),
      sorter: (a: StationPmWork, b: StationPmWork) => (a.state || '').localeCompare(b.state || ''),
      sortDirections: ['ascend', 'descend'] as SortOrder[],
      render: (state: string) => state || '-'
    },
    {
      title: 'Assignees',
      key: 'assigneesCol',
      width: 220,
      ellipsis: true,
      render: (_: unknown, record: StationPmWork) => {
        const lead = record.lead;
        const assignees = record.assignees || [];
        const allAssignees = lead ? [lead, ...assignees.filter(a => a !== lead)] : assignees;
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
              <Tooltip title={allAssignees.slice(2).join(', ')}>
                <Tag style={{ margin: 0, fontSize: '13px', padding: '2px 6px', height: '20px', lineHeight: '16px' }}>
                  +{remainingCount}
                </Tag>
              </Tooltip>
            )}
          </span>
        );
      }
    },
    {
      title: 'Action',
      key: 'action',
      width: 140,
      fixed: 'right' as const,
      render: (_: unknown, record: StationPmWork) => {
        if (record.status === 'Unassigned' && !record.skipped) {
          return (
            <Button
              type="primary"
              size="small"
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                height: 24,
                fontSize: 12
              }}
              onClick={() => message.success(`Issue work started for ${record.id}`)}
            >
              + Issue work
            </Button>
          );
        }

        return (
          <Button
            type="link"
            size="small"
            style={{ color: '#E23151', padding: 0, height: 'auto', fontWeight: 500 }}
            onClick={() => navigate(`/work-details/${record.id}`)}
          >
            View Work
          </Button>
        );
      }
    }
  ], [navigate, stationPmWorks]);

  // Map coordinates (example coordinates for downtown area)
  const mapCenter = [40.7128, -74.0060]; // New York City coordinates

  const handleClearCache = (record: any) => {
    message.success(`Cache cleared for charger ${record.cpid}`);
  };

  const handleUnlinkCharger = (record: any) => {
    message.success(`Charger ${record.cpid} unlinked successfully`);
  };

  const handleUnassignSpare = (record: any) => {
    setSelectedSpareForUnassign(record);
    setIsUnassignSpareModalOpen(true);
    // Pre-populate form with existing data
    unassignSpareForm.setFieldsValue({
      partNumber: record.partId,
      currentLocation: record.name || 'Current Location',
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

  const handleAssignSpare = () => {
    setIsAssignSpareModalOpen(true);
  };

  const handleAssignSpareSubmit = (values: any) => {
    console.log('Assign spare part:', values);
    const assignmentDate = values.assignmentDate ? dayjs(values.assignmentDate).format('D MMM YYYY') : 'N/A';
    const chargePoint = values.chargePoint || 'N/A';
    message.success(`Spare part assigned successfully to ${chargePoint} on ${assignmentDate}`);
    setIsAssignSpareModalOpen(false);
    assignSpareForm.resetFields();
  };

  // Mock spare parts data for this station (matching serial number page format)
  const sparePartsData = [
    {
      key: '1',
      partId: 'SP001-01',
      name: 'DC Connector Type 2',
      category: 'Connectors',
      partner: 'ABB Ltd',
      batch: 'B-2024-01',
      assignmentDate: '2024-01-15'
    },
    {
      key: '2',
      partId: 'SP002-01',
      name: 'Power Module 250kW',
      category: 'Power Modules',
      partner: 'Delta Electronics',
      batch: 'B-2024-02',
      assignmentDate: '2024-01-10'
    },
    {
      key: '3',
      partId: 'SP003-01',
      name: 'Cooling System Fan',
      category: 'Cooling',
      partner: 'Noctua',
      batch: 'B-2024-03',
      assignmentDate: '2024-01-12'
    },
    {
      key: '4',
      partId: 'SP004-01',
      name: 'Communication Board',
      category: 'Communication',
      partner: 'Phoenix Contact',
      batch: 'B-2024-04',
      assignmentDate: '2024-01-08'
    },
    {
      key: '5',
      partId: 'SP005-01',
      name: 'Safety Relay Module',
      category: 'Safety',
      partner: 'Schneider Electric',
      batch: 'B-2023-12',
      assignmentDate: '2024-01-05'
    }
  ];

  const [selectedSparesForUnassign, setSelectedSparesForUnassign] = useState<any[]>([]);

  // Filter charger data based on search text
  const filteredChargerData = useMemo(() => {
    if (!searchText) return chargerData;
    const searchLower = searchText.toLowerCase();
    return chargerData.filter(charger =>
      charger.serialNumber.toLowerCase().includes(searchLower) ||
      charger.cpid.toLowerCase().includes(searchLower) ||
      charger.model.toLowerCase().includes(searchLower) ||
      charger.make.toLowerCase().includes(searchLower) ||
      dayjs(charger.commissionedDate).format('D MMM YYYY').toLowerCase().includes(searchLower)
    );
  }, [searchText, chargerData]);

  // Range boundaries for numeric filters
  const minEnergyDelivered = Math.min(...chargerData.map(c => c.energyDelivered));
  const maxEnergyDelivered = Math.max(...chargerData.map(c => c.energyDelivered));
  const minSessions = Math.min(...chargerData.map(c => c.sessions));
  const maxSessions = Math.max(...chargerData.map(c => c.sessions));

  // Get unique values for filters
  const uniqueConnectorStatuses = Array.from(new Set(chargerData.map(c => c.connectorStatus))).sort();
  const uniquePowerValues = Array.from(new Set(chargerData.map(c => c.power))).sort((a, b) => a - b);

  // Get unique values for spare parts filters
  const uniqueSpareCategories = Array.from(new Set(sparePartsData.map(s => s.category))).sort();
  const uniqueSparePartners = Array.from(new Set(sparePartsData.map(s => s.partner))).sort();

  // Table columns
  const columns = [
    {
      title: 'Serial Number',
      dataIndex: 'serialNumber',
      key: 'serialNumber',
      sorter: (a: any, b: any) => a.serialNumber.localeCompare(b.serialNumber),
      render: (text: string) => (
        <Button
          type="link"
          onClick={() => navigate(`/serial-numbers/${text}`)}
          style={{
            padding: 0,
            height: 'auto',
            color: '#E23151',
            fontWeight: 500
          }}
        >
          {text}
        </Button>
      ),
    },
    {
      title: 'CP ID',
      dataIndex: 'cpid',
      key: 'cpid',
      sorter: (a: any, b: any) => a.cpid.localeCompare(b.cpid),
      render: (text: string) => (
        <Button
          type="link"
          onClick={() => message.info(`Viewing details for CP ID: ${text}`)}
          style={{
            padding: 0,
            height: 'auto',
            color: '#E23151',
            fontWeight: 500
          }}
        >
          {text}
        </Button>
      ),
    },
    {
      title: 'Charger',
      dataIndex: 'model',
      key: 'model',
      sorter: (a: any, b: any) => a.model.localeCompare(b.model),
      filters: Array.from(new Set(chargerData.map(c => `${c.make} ${c.model}`))).map(charger => ({
        text: charger,
        value: charger
      })),
      filterSearch: true,
      onFilter: (value: boolean | Key, record: any) => {
        const target = `${record.make} ${record.model}`;
        return target === String(value);
      },
      render: (text: string, record: any) => `${record.make} ${text}`,
    },
    {
      title: 'Commissioned Date',
      dataIndex: 'commissionedDate',
      key: 'commissionedDate',
      sorter: (a: any, b: any) => new Date(a.commissionedDate).getTime() - new Date(b.commissionedDate).getTime(),
      render: (date: string) => dayjs(date).format('D MMM YYYY'),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      sorter: (a: any, b: any) => a.type.localeCompare(b.type),
      filters: [
        { text: 'AC', value: 'AC' },
        { text: 'DC', value: 'DC' },
      ],
      onFilter: (value: boolean | Key, record: any) => record.type === value,
      render: (text: string) => (
        <Tag color="blue">{text}</Tag>
      ),
    },
    {
      title: 'Power',
      dataIndex: 'power',
      key: 'power',
      sorter: (a: any, b: any) => a.power - b.power,
      filters: uniquePowerValues.map(power => ({ text: `${power} kW`, value: power })),
      onFilter: (value: boolean | Key, record: any) => record.power === value,
      render: (power: number) => `${power}kW`,
    },
    {
      title: 'Connectors',
      dataIndex: 'numberOfConnectors',
      key: 'numberOfConnectors',
      sorter: (a: any, b: any) => a.numberOfConnectors - b.numberOfConnectors,
    },
    {
      title: 'Connector Status',
      dataIndex: 'connectorStatus',
      key: 'connectorStatus',
      sorter: (a: any, b: any) => a.connectorStatus.localeCompare(b.connectorStatus),
      filters: uniqueConnectorStatuses.map(status => ({ text: status, value: status })),
      onFilter: (value: boolean | Key, record: any) => record.connectorStatus === value,
      render: (status: string) => {
        const statusConfig: { [key: string]: { color: string; text: string } } = {
          'Available': { color: 'green', text: 'Available' },
          'Charging': { color: 'blue', text: 'Charging' },
          'Faulted': { color: 'red', text: 'Faulted' },
          'Unavailable': { color: 'orange', text: 'Unavailable' },
          'Preparing': { color: 'cyan', text: 'Preparing' },
          'Finishing': { color: 'purple', text: 'Finishing' }
        };
        const config = statusConfig[status] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: 'Energy Delivered',
      dataIndex: 'energyDelivered',
      key: 'energyDelivered',
      sorter: (a: any, b: any) => a.energyDelivered - b.energyDelivered,
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => {
        const [min, max] = (selectedKeys[0] as [number, number]) || [minEnergyDelivered, maxEnergyDelivered];
        return (
          <div style={{ padding: 12, width: 260 }}>
            <div style={{ marginBottom: 8, fontSize: 12 }}>Energy delivered range (kWh)</div>
            <Slider
              range
              min={minEnergyDelivered}
              max={maxEnergyDelivered}
              value={[min, max]}
              onChange={(value: number | number[]) => {
                if (Array.isArray(value) && value.length === 2) setSelectedKeys([value as [number, number]])
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 12 }}>
              <span>{min.toLocaleString()} kWh</span>
              <span>{max.toLocaleString()} kWh</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
              <Button
                type="primary"
                onClick={() => confirm()}
                size="small"
                style={{ width: 90 }}
              >
                Apply
              </Button>
              <Button
                onClick={() => {
                  clearFilters()
                  confirm()
                }}
                size="small"
                style={{ width: 90 }}
              >
                Reset
              </Button>
            </div>
          </div>
        );
      },
      onFilter: (value: boolean | Key, record: any) => {
        const [min, max] = value as unknown as [number, number];
        return record.energyDelivered >= min && record.energyDelivered <= max;
      },
      render: (energy: number) => `${energy.toLocaleString()} kWh`,
    },
    {
      title: 'Sessions',
      dataIndex: 'sessions',
      key: 'sessions',
      sorter: (a: any, b: any) => a.sessions - b.sessions,
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => {
        const [min, max] = (selectedKeys[0] as [number, number]) || [minSessions, maxSessions];
        return (
          <div style={{ padding: 12, width: 260 }}>
            <div style={{ marginBottom: 8, fontSize: 12 }}>Sessions range</div>
            <Slider
              range
              min={minSessions}
              max={maxSessions}
              value={[min, max]}
              onChange={(value: number | number[]) => {
                if (Array.isArray(value) && value.length === 2) setSelectedKeys([value as [number, number]])
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 12 }}>
              <span>{min.toLocaleString()}</span>
              <span>{max.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
              <Button
                type="primary"
                onClick={() => confirm()}
                size="small"
                style={{ width: 90 }}
              >
                Apply
              </Button>
              <Button
                onClick={() => {
                  clearFilters()
                  confirm()
                }}
                size="small"
                style={{ width: 90 }}
              >
                Reset
              </Button>
            </div>
          </div>
        );
      },
      onFilter: (value: boolean | Key, record: any) => {
        const [min, max] = value as unknown as [number, number];
        return record.sessions >= min && record.sessions <= max;
      },
      render: (sessions: number) => sessions.toLocaleString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (text: any, record: any) => (
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            handleClearCache(record);
          }}
          style={{ color: '#E23151' }}
        >
          Clear Cache
        </a>
      ),
    },
    {
      title: 'Unlink Charger',
      key: 'unlinkCharger',
      render: (text: any, record: any) => (
        <Button
          type="link"
          size="small"
          onClick={() => handleUnlinkCharger(record)}
          style={{ color: '#E23151', padding: 0 }}
        >
          Unlink Charger
        </Button>
      ),
    },
  ];

  // Spare parts table columns (mirrors serial number page)
  const sparePartsColumns = [
    {
      title: (
        <Checkbox
          checked={selectedSparesForUnassign.length === sparePartsData.length && sparePartsData.length > 0}
          indeterminate={selectedSparesForUnassign.length > 0 && selectedSparesForUnassign.length < sparePartsData.length}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedSparesForUnassign([...sparePartsData]);
            } else {
              setSelectedSparesForUnassign([]);
            }
          }}
        />
      ),
      key: 'select',
      width: 60,
      fixed: 'left' as const,
      render: (_: any, record: any) => (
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
      fixed: 'left' as const,
      sorter: (a: any, b: any) => a.partId.localeCompare(b.partId),
      filterIcon: (filtered: boolean) => <FontAwesomeIcon icon={faSearch} style={{ color: filtered ? '#1890ff' : undefined, marginLeft: '2px' }} />,
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search part number"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<FontAwesomeIcon icon={faSearch} />}
              size="small"
              style={{ width: 90 }}
            >
              Search
            </Button>
            <Button
              onClick={() => {
                clearFilters()
                confirm()
              }}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </div>
        </div>
      ),
      onFilter: (value: boolean | Key, record: any) =>
        record.partId.toLowerCase().includes(String(value).toLowerCase()),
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
      sorter: (a: any, b: any) => a.category.localeCompare(b.category),
      filters: uniqueSpareCategories.map(cat => ({ text: cat, value: cat })),
      onFilter: (value: boolean | Key, record: any) => record.category === value,
    },
    {
      title: 'Partner',
      dataIndex: 'partner',
      key: 'partner',
      width: 180,
      ellipsis: true,
      sorter: (a: any, b: any) => a.partner.localeCompare(b.partner),
      filters: uniqueSparePartners.map(sup => ({ text: sup, value: sup })),
      onFilter: (value: boolean | Key, record: any) => record.partner === value,
    },
    {
      title: 'Batch',
      dataIndex: 'batch',
      key: 'batch',
      width: 160,
      ellipsis: true,
      sorter: (a: any, b: any) => a.batch.localeCompare(b.batch),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search batch"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<FontAwesomeIcon icon={faSearch} />}
              size="small"
              style={{ width: 90 }}
            >
              Search
            </Button>
            <Button
              onClick={() => {
                clearFilters()
                confirm()
              }}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </div>
        </div>
      ),
      onFilter: (value: boolean | Key, record: any) =>
        record.batch.toLowerCase().includes(String(value).toLowerCase()),
    },
    {
      title: 'Assignment Date',
      dataIndex: 'assignmentDate',
      key: 'assignmentDate',
      width: 160,
      ellipsis: true,
      sorter: (a: any, b: any) => new Date(a.assignmentDate).getTime() - new Date(b.assignmentDate).getTime(),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <DatePicker
            placeholder="Filter by date"
            value={selectedKeys[0] ? dayjs(selectedKeys[0]) : null}
            onChange={(date) => setSelectedKeys(date ? [date.format('YYYY-MM-DD')] : [])}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<FontAwesomeIcon icon={faSearch} />}
              size="small"
              style={{ width: 90 }}
            >
              Filter
            </Button>
            <Button
              onClick={() => {
                clearFilters()
                confirm()
              }}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </div>
        </div>
      ),
      onFilter: (value: boolean | Key, record: any) =>
        dayjs(record.assignmentDate).format('YYYY-MM-DD') === String(value),
      render: (date: string) => dayjs(date).format('D MMM YYYY'),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      fixed: 'right' as const,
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
      ),
    },
  ];

  return (
    <div className="charging-stations-page">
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
            {
              title: <Button
                type="text"
                onClick={() => navigate('/charging-stations')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              >
                Charging stations
              </Button>
            },
            { title: `Station ${stationId}` }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1 style={{ margin: 0 }}>{chargerData[0]?.station || `Station ${stationId}`}</h1>
            <Tag color="green" style={{ fontSize: '12px', padding: '2px 8px' }}>
              {stationDetails.status}
            </Tag>
          </div>
          <Space>
            <Button
              type="primary"
              icon={<FontAwesomeIcon icon={faEdit} style={{ fontSize: '14px' }} />}
              onClick={() => {
                // Parse address to extract components
                const addressParts = stationDetails.address.split(',').map(part => part.trim());
                const addressLength = addressParts.length;

                // Extract coordinates from mapCenter
                const coordinates = `${mapCenter[0]}, ${mapCenter[1]}`;

                // Parse phone number - remove all non-digits
                const phoneNumber = stationDetails.phone?.replace(/[^\d]/g, '') || '';

                // Navigate with state containing station data
                navigate('/charging-stations/add', {
                  state: {
                    editMode: true,
                    stationId: stationId,
                    formData: {
                      stationName: stationDetails.name,
                      businessUnit: stationDetails.businessUnit || '',
                      hierarchyLevels: stationDetails.hierarchyLevel || '',
                      coordinates: coordinates,
                      mainAddress: stationDetails.address,
                      area: addressLength > 3 ? addressParts[addressLength - 4] || '' : '',
                      city: addressLength > 2 ? addressParts[addressLength - 3] || '' : '',
                      state: addressLength > 1 ? addressParts[addressLength - 2] || '' : '',
                      country: addressLength > 0 ? addressParts[addressLength - 1] || '' : '',
                      pincode: addressParts.find(part => /^\d{5,6}$/.test(part)) || '',
                      landmark: stationDetails.landmark || '',
                      commissionedDate: stationDetails.operationalSince ? stationDetails.operationalSince : null,
                      contactPersonName: stationDetails.contactPerson || '',
                      contactPersonNumber: phoneNumber,
                      siteCapacity: ''
                    },
                    markerPosition: mapCenter
                  }
                });
              }}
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
                padding: '0 16px'
              }}
            >
              Edit Station
            </Button>
            {stationDetails.status === 'New' && (
              <Button
                danger
                icon={<FontAwesomeIcon icon={faTrashAlt} style={{ fontSize: '14px' }} />}
                onClick={() => {
                  Modal.confirm({
                    title: 'Delete Station',
                    content: 'Are you sure you want to delete this station? This action cannot be undone.',
                    okText: 'Delete',
                    okType: 'danger',
                    cancelText: 'Cancel',
                    onOk() {
                      message.success('Station deleted successfully');
                      navigate('/charging-stations');
                    },
                  });
                }}
                style={{
                  height: 40,
                  borderRadius: 6,
                  fontWeight: 600,
                  fontSize: 14,
                  fontFamily: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif",
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '0 16px'
                }}
              >
                Delete Station
              </Button>
            )}
          </Space>
        </div>
      </div>

      <div className="page-content">
        {/* Station Details and Map Cards */}
        <Row gutter={[16, 16]} style={{ marginBottom: 16, display: 'flex' }}>
          <Col xs={24} lg={12} style={{ display: 'flex' }}>
            <Card
              title="Station Details"
              extra={<Button type="link" onClick={() => setIsMoreDetailsModalOpen(true)} style={{ padding: 0, color: '#e23151' }}><Space size={4}><span>More Details</span><FontAwesomeIcon icon={faArrowUpRightFromSquare} /></Space></Button>}
              size="small"
              styles={{ body: { padding: '12px', display: 'flex', flexDirection: 'column' } }}
              style={{ width: '100%', display: 'flex', flexDirection: 'column' }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                {/* Contact Information Section */}
                <div style={{ paddingTop: '0px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#8c8c8c', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Contact Information
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px 12px', fontSize: '12px' }}>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Contact Person:</span>
                      <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetails.contactPerson}</span>
                    </div>
                    <div style={{ color: '#262626' }}>
                      <Space size={4}>
                        <FontAwesomeIcon icon={faPhone} style={{ fontSize: '11px', color: '#666' }} />
                        <span>{stationDetails.phone}</span>
                      </Space>
                    </div>
                    <div style={{ color: '#262626' }}>
                      <Space size={4}>
                        <FontAwesomeIcon icon={faEnvelope} style={{ fontSize: '11px', color: '#666' }} />
                        <span>{stationDetails.email}</span>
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
                      <span style={{ marginLeft: '4px', fontWeight: 500, color: '#262626' }}>{stationDetails.totalChargers}</span>
                    </div>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Site Capacity:</span>
                      <span style={{ marginLeft: '4px', fontWeight: 500, color: '#262626' }}>{stationDetails.siteCapacity}</span>
                    </div>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Operational Since:</span>
                      <span style={{ marginLeft: '4px', color: '#262626' }}>{dayjs(stationDetails.operationalSince).format('D MMM YYYY')}</span>
                    </div>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Created On:</span>
                      <span style={{ marginLeft: '4px', color: '#262626' }}>{dayjs(stationDetails.createdOn).format('D MMM YYYY')}</span>
                    </div>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Business Unit:</span>
                      <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetails.businessUnit}</span>
                    </div>
                  </div>
                </div></div>
            </Card>
          </Col>
          <Col xs={24} lg={12} style={{ display: 'flex' }}>
            <Card
              title="Location"
              size="small"
              styles={{ body: { padding: '12px', display: 'flex', flexDirection: 'column', flex: 1 } }}
              style={{ width: '100%', display: 'flex', flexDirection: 'column' }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* Map Section */}
                <div style={{ height: '140px', width: '100%' }}>
                  <iframe
                    title="Charging station location map"
                    width="100%"
                    height="100%"
                    style={{ border: 0, borderRadius: '4px' }}
                    src={`https://www.google.com/maps/embed/v1/place?key=${GOOGLE_MAPS_API_KEY}&q=${mapCenter[0]},${mapCenter[1]}&zoom=15`}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>

                {/* Location Details Section */}
                <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '10px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#8c8c8c', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Location Details
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
                    <div style={{ color: '#262626' }}>
                      <Space size={4}>
                        <FontAwesomeIcon icon={faMapMarkerAlt} style={{ fontSize: '11px', color: '#666' }} />
                        <span>{stationDetails.address}</span>
                      </Space>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', fontSize: '12px' }}>
                      {stationDetails.landmark && (
                        <div style={{ color: '#262626' }}>
                          <span style={{ color: '#8c8c8c' }}>Landmark:</span>
                          <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetails.landmark}</span>
                        </div>
                      )}
                      {stationDetails.hierarchyLevel && (
                        <div style={{ color: '#262626' }}>
                          <span style={{ color: '#8c8c8c' }}>Hierarchy Level:</span>
                          <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetails.hierarchyLevel}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </Col>
        </Row>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'chargers',
              label: `Chargers (${chargerData.length})`,
              children: (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                    <CommonSearchInput
                      placeholder="Search by serial number, CP ID, charger..."
                      value={searchText}
                      onChange={setSearchText}
                      maxWidth={320}
                    />
                  </div>
                  <Table
                    columns={columns}
                    dataSource={filteredChargerData}
                    rowKey="key"
                    pagination={{
                      pageSize: 20,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      style: { padding: '16px 24px 16px 0' },
                      showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
                    }}
                    scroll={{ x: 'max-content' }}
                    style={{ borderRadius: 4, overflow: 'hidden' }}
                    locale={{
                      emptyText: (
                        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                          No charger data found
                        </div>
                      )
                    }}
                  />
                </div>
              )
            },
            {
              key: 'spareParts',
              label: `Spare Parts (${sparePartsData.length})`,
              children: (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                    <Button
                      type="primary"
                      icon={<FontAwesomeIcon icon={faPlus} />}
                      onClick={handleAssignSpare}
                      style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
                    >
                      Assign Spare Part
                    </Button>
                  </div>
                  <Table
                    columns={sparePartsColumns}
                    dataSource={sparePartsData}
                    rowKey="key"
                    pagination={{
                      pageSize: 20,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      style: { padding: '16px 24px 16px 0' },
                      showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
                    }}
                    scroll={{ x: 1200 }}
                    style={{ borderRadius: 4, overflow: 'hidden' }}
                    locale={{
                      emptyText: (
                        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                          No spare parts data found
                        </div>
                      )
                    }}
                  />
                </div>
              )
            },
            {
              key: 'preventive-maintenance',
              label: `Preventive Maintenance (${stationPmWorks.length})`,
              children: (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div style={{ fontSize: 14, color: '#666' }}>
                      {stationPmWorks.length} station-level preventive maintenance work{stationPmWorks.length !== 1 ? 's' : ''} for this station
                    </div>
                  </div>
                  <Table
                    columns={stationPmColumns}
                    dataSource={stationPmWorks}
                    rowKey="key"
                    pagination={{
                      pageSize: 20,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      style: { padding: '16px 24px 16px 0' },
                      showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
                    }}
                    scroll={{ x: 'max-content' }}
                    style={{ borderRadius: 4, overflow: 'hidden' }}
                    locale={{
                      emptyText: (
                        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                          No station-level preventive maintenance works found
                        </div>
                      )
                    }}
                  />
                </div>
              )
            }
          ]}
        />

        {/* Assign Spare Part Modal */}
        <Modal
          title="Assign Spare Part"
          open={isAssignSpareModalOpen}
          onCancel={() => {
            setIsAssignSpareModalOpen(false);
            assignSpareForm.resetFields();
          }}
          footer={null}
          width={600}
          destroyOnHidden
        >
          <Form
            form={assignSpareForm}
            layout="vertical"
            onFinish={handleAssignSpareSubmit}
            style={{ marginTop: 16 }}
          >
            {(() => {
              // Shared spare parts data with stock and minimum quantity information
              const spareData = {
                'SP001-01': { partName: 'DC Connector Type 2', category: 'Connectors', partner: 'ABB Ltd', currentStock: 15, minimumQuantity: 10, location: 'A-12-3', batch: 'B-2024-01' },
                'SP001-02': { partName: 'DC Connector Type 2', category: 'Connectors', partner: 'ABB Ltd', currentStock: 12, minimumQuantity: 10, location: 'A-12-4', batch: 'B-2024-01' },
                'SP002-01': { partName: 'AC Wallbox Controller', category: 'Controllers', partner: 'Siemens', currentStock: 8, minimumQuantity: 10, location: 'B-03-7', batch: 'B-2024-02' },
                'SP003-01': { partName: 'Power Module 50kW', category: 'Power Modules', partner: 'Delta', currentStock: 4, minimumQuantity: 5, location: 'C-09-2', batch: 'B-2024-03' },
                'SP004-01': { partName: 'Communication Board', category: 'Communication', partner: 'Phoenix Contact', currentStock: 6, minimumQuantity: 8, location: 'D-05-1', batch: 'B-2024-04' },
                'SP005-01': { partName: 'Display Screen 7"', category: 'Display Components', partner: 'TechCorp', currentStock: 9, minimumQuantity: 10, location: 'E-08-4', batch: 'B-2024-05' }
              };

              // Spare parts data for stock validation
              const validationSpareData: Record<string, { partName: string; currentStock: number; minimumQuantity: number }> = {
                'SP001-01': { partName: 'DC Connector Type 2', currentStock: 15, minimumQuantity: 10 },
                'SP001-02': { partName: 'DC Connector Type 2', currentStock: 12, minimumQuantity: 10 },
                'SP002-01': { partName: 'AC Wallbox Controller', currentStock: 8, minimumQuantity: 10 },
                'SP003-01': { partName: 'Power Module 50kW', currentStock: 4, minimumQuantity: 5 },
                'SP004-01': { partName: 'Communication Board', currentStock: 6, minimumQuantity: 8 },
                'SP005-01': { partName: 'Display Screen 7"', currentStock: 9, minimumQuantity: 10 }
              };

              // Check for low stock parts
              const lowStockParts = selectedPartNumbers && selectedPartNumbers.length > 0
                ? selectedPartNumbers.filter((partNumber: string) => {
                  const spare = validationSpareData[partNumber];
                  return spare && spare.currentStock <= spare.minimumQuantity;
                })
                : [];

              return (
                <Form.Item
                  name="selectedPartNumbers"
                  label="Part Number"
                  rules={[{ required: true, message: 'Please select at least one part number' }]}
                  extra={
                    lowStockParts.length > 0 ? (
                      <div style={{
                        marginTop: 8,
                        padding: '8px 12px',
                        backgroundColor: '#fff7e6',
                        border: '1px solid #ffd591',
                        borderRadius: 4,
                        color: '#d46b08',
                        fontSize: 13,
                        lineHeight: '1.5'
                      }}>
                        Warning - Stock of the selected item "{lowStockParts.map((partNumber: string) => {
                          const spare = validationSpareData[partNumber];
                          return spare?.partName || partNumber;
                        }).join(', ')}" is lesser than minimum quantity.
                      </div>
                    ) : undefined
                  }
                >
                  <Select
                    mode="multiple"
                    placeholder="Search and select part numbers"
                    showSearch
                    optionFilterProp="label"
                    maxTagCount="responsive"
                    options={[
                      { value: 'SP001-01', label: 'SP001-01' },
                      { value: 'SP001-02', label: 'SP001-02' },
                      { value: 'SP002-01', label: 'SP002-01' },
                      { value: 'SP003-01', label: 'SP003-01' },
                      { value: 'SP004-01', label: 'SP004-01' },
                      { value: 'SP005-01', label: 'SP005-01' }
                    ]}
                    optionRender={(option) => {
                      const spare = spareData[option.data.value as keyof typeof spareData];
                      if (!spare) return option.label;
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
                      );
                    }}
                  />
                </Form.Item>
              );
            })()}

            <Form.Item
              name="chargePoint"
              label="Select charge point (optional)"
            >
              <Select
                placeholder="Select charge point (optional)"
                showSearch
                optionFilterProp="label"
                allowClear
                options={chargerData.map(charger => ({
                  value: charger.cpid,
                  label: `${charger.cpid} - ${charger.make} ${charger.model}`
                }))}
              />
            </Form.Item>

            <Form.Item
              name="assignmentDate"
              label="Date of Assigning"
              rules={[{ required: true, message: 'Please select assignment date' }]}
            >
              <DatePicker
                style={{ width: '100%' }}
                placeholder="Select date of assigning"
                format="D MMM YYYY"
              />
            </Form.Item>

            <Form.Item
              name="reason"
              label="Assignment Reason (optional)"
            >
              <Select
                placeholder="Select assignment reason"
                allowClear
                options={[
                  { value: 'maintenance', label: 'Maintenance' },
                  { value: 'repair', label: 'Repair' },
                  { value: 'replacement', label: 'Replacement' },
                  { value: 'upgrade', label: 'Upgrade' },
                  { value: 'preventive', label: 'Preventive Maintenance' },
                  { value: 'other', label: 'Other' }
                ]}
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
                Assign Part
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
          destroyOnHidden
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


      </div>
          <Modal
        title="More Details"
        open={isMoreDetailsModalOpen}
        onCancel={() => setIsMoreDetailsModalOpen(false)}
        footer={null}
        width={800}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Contact Information Section */}
                <div style={{ paddingTop: '0px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#8c8c8c', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Contact Information
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px 12px', fontSize: '12px' }}>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Contact Person:</span>
                      <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetails.contactPerson}</span>
                    </div>
                    <div style={{ color: '#262626' }}>
                      <Space size={4}>
                        <FontAwesomeIcon icon={faPhone} style={{ fontSize: '11px', color: '#666' }} />
                        <span>{stationDetails.phone}</span>
                      </Space>
                    </div>
                    <div style={{ color: '#262626' }}>
                      <Space size={4}>
                        <FontAwesomeIcon icon={faEnvelope} style={{ fontSize: '11px', color: '#666' }} />
                        <span>{stationDetails.email}</span>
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
                      <span style={{ marginLeft: '4px', fontWeight: 500, color: '#262626' }}>{stationDetails.totalChargers}</span>
                    </div>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Site Capacity:</span>
                      <span style={{ marginLeft: '4px', fontWeight: 500, color: '#262626' }}>{stationDetails.siteCapacity}</span>
                    </div>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Operational Since:</span>
                      <span style={{ marginLeft: '4px', color: '#262626' }}>{dayjs(stationDetails.operationalSince).format('D MMM YYYY')}</span>
                    </div>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Created On:</span>
                      <span style={{ marginLeft: '4px', color: '#262626' }}>{dayjs(stationDetails.createdOn).format('D MMM YYYY')}</span>
                    </div>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Business Unit:</span>
                      <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetails.businessUnit}</span>
                    </div>
                  </div>
                </div>
                
          {/* Custom Fields Section */}
                <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '10px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#8c8c8c', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Custom Fields
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px 12px', fontSize: '12px' }}>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Codice Operation:</span>
                      <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetails.codiceOperation}</span>
                    </div>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Landlord Type:</span>
                      <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetails.landlordType}</span>
                    </div>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>PNRR:</span>
                      <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetails.pnrr}</span>
                    </div>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Landlord:</span>
                      <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetails.landlord}</span>
                    </div>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Contatto Landlord:</span>
                      <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetails.contattoLandlord}</span>
                    </div>
                    <div>
                      <span style={{ color: '#8c8c8c' }}>Mail Landlord:</span>
                      <span style={{ marginLeft: '4px', color: '#262626' }}>{stationDetails.mailLandlord}</span>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid #f0f0f0', marginTop: '10px', paddingTop: '10px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#8c8c8c', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Station Maintenance Plan
                    </div>
                    {stationDetails.stationLevelAcp.length > 0 ? (
                      stationDetails.stationLevelAcp.map((acp, index) => (
                        <div key={`${acp.work}-${index}`} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px 12px', fontSize: '12px', marginBottom: index < stationDetails.stationLevelAcp.length - 1 ? '8px' : 0 }}>
                          <div>
                            <span style={{ color: '#8c8c8c' }}>Work Name:</span>
                            <span style={{ marginLeft: '4px', color: '#262626' }}>{acp.work}</span>
                          </div>
                          <div>
                            <span style={{ color: '#8c8c8c' }}>Frequency:</span>
                            <span style={{ marginLeft: '4px', color: '#262626' }}>{acp.frequencyMonths} {acp.frequencyMonths === 1 ? 'Month' : 'Months'}</span>
                          </div>
                          <div>
                            <span style={{ color: '#8c8c8c' }}>Template Type:</span>
                            <span style={{ marginLeft: '4px', color: '#262626' }}>{acp.templateType}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <span style={{ fontSize: '12px', color: '#8c8c8c' }}>No station maintenance plan configured</span>
                    )}
                  </div>
                </div>
              
        </div>
      </Modal>


</div>
  );
}

export default NewChargingStationDetail;
