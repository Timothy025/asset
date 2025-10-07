import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  Card,
  Row,
  Col,
  Typography,
  Button,
  Space,
  Breadcrumb,
  Divider,
  Tag,
  Modal,
  message,
  Timeline,
  Form,
  Input,
  Select,
  Table,
  Tabs,
  DatePicker,
  Slider,
  Tooltip
} from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  InfoCircleOutlined,
  ExclamationCircleOutlined,
  EditOutlined,
  HomeOutlined,
  PhoneOutlined,
  MailOutlined,
  PictureOutlined,
  FileOutlined,
  EyeOutlined,
  DownloadOutlined,
  VideoCameraOutlined,
  PlusOutlined,
  PaperClipOutlined,
  HistoryOutlined,
  SearchOutlined
} from '@ant-design/icons';
import AttachmentModal from '../../components/AttachmentModal';

import CompanyOperatedModal from '../../components/CompanyOperatedModal/CompanyOperatedModal';
import ClientOperatedModal from '../../components/ClientOperatedModal/ClientOperatedModal';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faInfoCircle, faHistory } from '@fortawesome/free-solid-svg-icons';
import { colors } from '../../styles/theme';
import './ClientDetail.css';

const { RangePicker } = DatePicker;

const { Title, Text } = Typography;
const { TabPane } = Tabs;

// Warranty Filter Component
const WarrantyFilterDropdown: React.FC<{
  setSelectedKeys: (keys: any[]) => void;
  selectedKeys: any[];
  confirm: () => void;
  clearFilters?: () => void;
}> = ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => {
  const [warrantyType, setWarrantyType] = useState<'all' | 'warranty' | 'amc'>('all');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null]>([null, null]);

  const handleFilter = () => {
    setSelectedKeys([{ warrantyType, dateRange } as any]);
    confirm();
  };

  const handleReset = () => {
    setWarrantyType('all');
    setDateRange([null, null]);
    if (clearFilters) clearFilters();
    confirm();
  };

  return (
    <div style={{ padding: 16, width: 350 }}>
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>Warranty Type:</label>
        <Select
          value={warrantyType}
          onChange={setWarrantyType}
          style={{ width: '100%' }}
          options={[
            { value: 'all', label: 'All Types' },
            { value: 'warranty', label: 'Warranty (W)' },
            { value: 'amc', label: 'AMC (A)' }
          ]}
        />
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>Date Range:</label>
        <RangePicker
          value={dateRange}
          onChange={(dates) => setDateRange(dates as [dayjs.Dayjs | null, dayjs.Dayjs | null])}
          style={{ width: '100%' }}
          format="DD MMM YYYY"
          placeholder={['Start Date', 'End Date']}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button
          type="primary"
          onClick={handleFilter}
          size="small"
          style={{ width: 90, color: '#fff' }}
        >
          Filter
        </Button>
        <Button
          onClick={handleReset}
          size="small"
          style={{ width: 90 }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
};

interface ChargerInfo {
  key: string;
  serialNumber: string;
  invoiceNumber: string;
  invoiceAttachment?: string;
  cpId: string;
  station: string;
  make: string;
  model: string;
  type: 'AC' | 'DC';
  power: string;
  connectors: number;
  ownership: 'Company' | 'Client';
  operations: 'Company' | 'Client';
  soldBy: 'Company' | '3rd party';
  warrantyExpiration: string;
  warrantyType: 'Warranty' | 'AMC';
  status: 'Operational' | 'Faulted' | 'Waiting for Replacement';
  installationDate: string;
  lastMaintenance: string;
  nextMaintenance: string;
  amcDate?: string;
}

interface StationInfo {
  name: string;
  address: string;
  totalChargers: number;
  operationalChargers: number;
  faultedChargers: number;
  waitingChargers: number;
  revenue: number;
  utilization: number;
}

interface ClientData {
  key: string;
  clientName: string;
  ownedBy: string;
  operateBy: string;
  warrantyAmc: string;
  maintainedBy: string;
  contractStartDate: string;
  contractEndDate: string;
  contractValue: number;
  paymentTerms: string;
  billingCycle: string;
  stations: StationInfo[];
  chargers: ChargerInfo[];
  noOfChargers: number;
  companyOperatedChargers: number;
  clientOperatedChargers: number;
  contactPerson: string;
  mailId: string;
  phoneNumber: string;
  businessType: string;
  industry: string;
  annualRevenue: number;
  employeeCount: number;
  gst: string;
  address: string;
  primaryContact: {
    name: string;
    email: string;
    phone: string;
    role: string;
  };
  technicalContact: {
    name: string;
    email: string;
    phone: string;
    role: string;
  };
  billingContact: {
    name: string;
    email: string;
    phone: string;
    role: string;
  };
}

const ClientDetail: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const [client, setClient] = useState<ClientData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isAttachmentsModalOpen, setIsAttachmentsModalOpen] = useState(false);

  const [isCompanyOperatedModalOpen, setIsCompanyOperatedModalOpen] = useState(false);
  const [isClientOperatedModalOpen, setIsClientOperatedModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('company-operates');
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [editForm] = Form.useForm();
  const [tableFilters, setTableFilters] = useState<{
    serialNumber?: string | string[];
    invoiceNumber?: string | string[];
    cpId?: string | string[];
    station?: string | string[];
    charger?: string | string[];
    type?: string | string[];
    power?: string | string[];
    connectors?: string | string[];
    soldBy?: string | string[];
    status?: string | string[];
    nextMaintenance?: string | string[];
    activityType?: string | string[];
    description?: string | string[];
    location?: string | string[];
  }>({});

  // Handle table filter changes
  const handleTableFilterChange = (filters: any) => {
    const newTableFilters: any = {};

    Object.keys(filters).forEach(key => {
      if (filters[key] && filters[key].length > 0) {
        if (key === 'station') {
          newTableFilters.station = filters[key];
        } else if (key === 'charger') {
          newTableFilters.charger = filters[key];
        } else {
          newTableFilters[key] = filters[key];
        }
      }
    });

    setTableFilters(newTableFilters);
  };

  // Filter data based on search text
  const filterDataBySearch = (data: any[]) => {
    if (!searchText) return data;
    
    return data.filter(item => 
      item.serialNumber?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.invoiceNumber?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.cpId?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.station?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.make?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.model?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.type?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.power?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.connectors?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.soldBy?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.warrantyExpiration?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.nextMaintenance?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.amcDate?.toLowerCase().includes(searchText.toLowerCase())
    );
  };

  // Build tree data for make/model filter
  const makeModelTreeData = useMemo(() => {
    if (!client?.chargers) return [];

    const makeMap = new Map();

    client.chargers.forEach(charger => {
      const make = charger.make;
      const model = charger.model;
      const makeModelKey = `${make}_${model}`;

      if (!makeMap.has(make)) {
        makeMap.set(make, {
          text: make,
          value: make,
          children: new Map()
        });
      }

      const makeNode = makeMap.get(make);

      if (!makeNode.children.has(model)) {
        makeNode.children.set(model, {
          text: model,
          value: makeModelKey
        });
      }
    });

    // Convert to array format
    const result = Array.from(makeMap.values()).map(makeNode => ({
      ...makeNode,
      children: Array.from(makeNode.children.values())
    }));

    return result;
  }, [client?.chargers]);

  // Mock data - in real app this would come from API
  const mockClientData: ClientData[] = useMemo(() => [
    {
      key: '1',
      clientName: 'TechCorp Solutions',
      ownedBy: 'Company',
      operateBy: 'Company',
      warrantyAmc: '3 Years',
      maintainedBy: 'Internal Team',
      contractStartDate: '2024-01-15',
      contractEndDate: '2027-01-15',
      contractValue: 150000,
      paymentTerms: 'Net 30',
      billingCycle: 'Monthly',
      stations: [
        {
          name: 'Downtown Station',
          address: '123 Main St, Downtown, Springfield',
          totalChargers: 4,
          operationalChargers: 3,
          faultedChargers: 1,
          waitingChargers: 0,
          revenue: 2500,
          utilization: 75
        },
        {
          name: 'Business Park Station',
          address: '890 Corporate Blvd, Business District, Springfield',
          totalChargers: 3,
          operationalChargers: 3,
          faultedChargers: 0,
          waitingChargers: 0,
          revenue: 1800,
          utilization: 90
        },
        {
          name: 'Airport Station',
          address: '1 Terminal Rd, Intl Airport, Springfield',
          totalChargers: 3,
          operationalChargers: 2,
          faultedChargers: 0,
          waitingChargers: 1,
          revenue: 3200,
          utilization: 67
        }
      ],
      chargers: [
        {
          key: '2',
          serialNumber: 'BB78421C6D4409',
          invoiceNumber: 'BB/25-26/073',
          invoiceAttachment: 'invoice_073.pdf',
          cpId: 'CP002',
          station: 'Downtown Station',
          make: 'Tesla',
          model: 'Supercharger V3',
          type: 'DC',
          power: '250kW',
          connectors: 2,
          ownership: 'Client',
          operations: 'Company',
          soldBy: 'Company',
          warrantyExpiration: '2027-01-15',
          warrantyType: 'Warranty',
          status: 'Operational',
          installationDate: '2024-01-15',
          lastMaintenance: '2024-11-15',
          nextMaintenance: '2025-02-15',
          amcDate: '2027-06-15'
        },
        {
          key: '3',
          serialNumber: 'BB78421C6D4410',
          invoiceNumber: 'BB/25-26/074',
          cpId: 'CP003',
          station: 'Downtown Station',
          make: 'Tesla',
          model: 'Supercharger V3',
          type: 'DC',
          power: '250kW',
          connectors: 2,
          ownership: 'Client',
          operations: 'Client',
          soldBy: 'Company',
          warrantyExpiration: '2027-01-15',
          warrantyType: 'Warranty',
          status: 'Faulted',
          installationDate: 'N/A',
          lastMaintenance: '2024-11-15',
          nextMaintenance: 'N/A',
          amcDate: '2027-08-20'
        },
        {
          key: '4',
          serialNumber: 'BB78421C6D4411',
          invoiceNumber: 'BB/25-26/075',
          invoiceAttachment: 'invoice_075.pdf',
          cpId: 'CP004',
          station: 'Downtown Station',
          make: 'Tesla',
          model: 'Supercharger V3',
          type: 'DC',
          power: '250kW',
          connectors: 2,
          ownership: 'Client',
          operations: 'Company',
          soldBy: 'Company',
          warrantyExpiration: '2027-01-15',
          warrantyType: 'Warranty',
          status: 'Operational',
          installationDate: '2024-01-15',
          lastMaintenance: 'N/A',
          nextMaintenance: '2025-02-15',
          amcDate: '2027-09-10'
        },
        {
          key: '5',
          serialNumber: 'BB78421C6D4412',
          invoiceNumber: 'BB/25-26/076',
          cpId: 'CP005',
          station: 'Business Park Station',
          make: 'ABB',
          model: 'Terra 184',
          type: 'DC',
          power: '184kW',
          connectors: 2,
          ownership: 'Client',
          operations: 'Company',
          soldBy: 'Company',
          warrantyExpiration: '2027-01-15',
          warrantyType: 'Warranty',
          status: 'Operational',
          installationDate: 'N/A',
          lastMaintenance: 'N/A',
          nextMaintenance: '2025-02-15'
        },
        {
          key: '6',
          serialNumber: 'BB78421C6D4413',
          invoiceNumber: 'BB/25-26/077',
          cpId: 'CP006',
          station: 'Business Park Station',
          make: 'ABB',
          model: 'Terra 184',
          type: 'DC',
          power: '184kW',
          connectors: 2,
          ownership: 'Client',
          operations: 'Company',
          soldBy: 'Company',
          warrantyExpiration: '2027-01-15',
          warrantyType: 'Warranty',
          status: 'Operational',
          installationDate: '2024-01-15',
          lastMaintenance: '2024-11-15',
          nextMaintenance: 'N/A'
        },
        {
          key: '7',
          serialNumber: 'BB78421C6D4414',
          invoiceNumber: 'BB/25-26/078',
          invoiceAttachment: 'invoice_078.pdf',
          cpId: 'CP007',
          station: 'Business Park Station',
          make: 'ABB',
          model: 'Terra 184',
          type: 'DC',
          power: '184kW',
          connectors: 2,
          ownership: 'Client',
          operations: 'Company',
          soldBy: 'Company',
          warrantyExpiration: '2027-01-15',
          warrantyType: 'Warranty',
          status: 'Operational',
          installationDate: 'N/A',
          lastMaintenance: 'N/A',
          nextMaintenance: 'N/A'
        },
        {
          key: '8',
          serialNumber: 'BB78421C6D4415',
          invoiceNumber: 'BB/25-26/079',
          cpId: 'CP008',
          station: 'Airport Station',
          make: 'Tesla',
          model: 'Supercharger V3',
          type: 'DC',
          power: '250kW',
          connectors: 2,
          ownership: 'Client',
          operations: 'Company',
          soldBy: 'Company',
          warrantyExpiration: '2027-01-15',
          warrantyType: 'Warranty',
          status: 'Operational',
          installationDate: '2024-01-15',
          lastMaintenance: '2024-11-15',
          nextMaintenance: '2025-02-15'
        },
        {
          key: '9',
          serialNumber: 'BB78421C6D4416',
          invoiceNumber: 'BB/25-26/080',
          cpId: 'CP009',
          station: 'Airport Station',
          make: 'Tesla',
          model: 'Supercharger V3',
          type: 'DC',
          power: '250kW',
          connectors: 2,
          ownership: 'Client',
          operations: 'Company',
          soldBy: 'Company',
          warrantyExpiration: '2027-01-15',
          warrantyType: 'Warranty',
          status: 'Operational',
          installationDate: '2024-01-15',
          lastMaintenance: '2024-11-15',
          nextMaintenance: '2025-02-15'
        },
        {
          key: '10',
          serialNumber: 'BB78421C6D4417',
          invoiceNumber: 'BB/25-26/081',
          invoiceAttachment: 'invoice_081.pdf',
          cpId: 'CP010',
          station: 'Airport Station',
          make: 'Tesla',
          model: 'Supercharger V3',
          type: 'DC',
          power: '250kW',
          connectors: 2,
          ownership: 'Client',
          operations: 'Company',
          soldBy: 'Company',
          warrantyExpiration: '2027-01-15',
          warrantyType: 'Warranty',
          status: 'Waiting for Replacement',
          installationDate: '2024-01-15',
          lastMaintenance: '2024-11-15',
          nextMaintenance: '2025-02-15'
        },
        {
          key: '1',
          serialNumber: 'BB78421C6D4408',
          invoiceNumber: 'BB/25-26/072',
          cpId: 'CP001',
          station: 'Downtown Station',
          make: 'Tesla',
          model: 'Supercharger V3',
          type: 'DC',
          power: '250kW',
          connectors: 2,
          ownership: 'Client',
          operations: 'Company',
          soldBy: 'Company',
          warrantyExpiration: '2027-01-15',
          warrantyType: 'Warranty',
          status: 'Operational',
          installationDate: '2024-01-15',
          lastMaintenance: '2024-11-15',
          nextMaintenance: '2025-02-15'
        },
        {
          key: '11',
          serialNumber: 'BB78421C6D4418',
          invoiceNumber: 'BB/25-26/081',
          cpId: 'CP011',
          station: 'Downtown Station',
          make: 'Tesla',
          model: 'Supercharger V3',
          type: 'DC',
          power: '250kW',
          connectors: 2,
          ownership: 'Client',
          operations: 'Client',
          soldBy: '3rd party',
          warrantyExpiration: '2027-06-15',
          warrantyType: 'AMC',
          status: 'Operational',
          installationDate: '2024-03-15',
          lastMaintenance: '2024-12-15',
          nextMaintenance: '2025-05-15'
        },
        {
          key: '12',
          serialNumber: 'BB78421C6D4419',
          invoiceNumber: 'BB/25-26/082',
          invoiceAttachment: 'invoice_082.pdf',
          cpId: 'CP012',
          station: 'Business Park Station',
          make: 'ABB',
          model: 'Terra 184',
          type: 'DC',
          power: '184kW',
          connectors: 1,
          ownership: 'Client',
          operations: 'Client',
          soldBy: '3rd party',
          warrantyExpiration: '2027-08-15',
          warrantyType: 'AMC',
          status: 'Operational',
          installationDate: '2024-04-15',
          lastMaintenance: '2024-12-15',
          nextMaintenance: '2025-06-15'
        },
        {
          key: '13',
          serialNumber: 'BB78421C6D4420',
          invoiceNumber: 'BB/25-26/083',
          invoiceAttachment: 'invoice_083.pdf',
          cpId: 'CP013',
          station: 'Airport Station',
          make: 'Tesla',
          model: 'Supercharger V3',
          type: 'DC',
          power: '250kW',
          connectors: 2,
          ownership: 'Client',
          operations: 'Client',
          soldBy: '3rd party',
          warrantyExpiration: '2027-09-15',
          warrantyType: 'AMC',
          status: 'Faulted',
          installationDate: '2024-05-15',
          lastMaintenance: '2024-11-15',
          nextMaintenance: '2025-07-15'
        }
      ],
      noOfChargers: 13,
      companyOperatedChargers: 8,
      clientOperatedChargers: 5,
      contactPerson: 'John Smith',
      mailId: 'john.smith@techcorp.com',
      phoneNumber: '+1-555-0123',
      businessType: 'Technology Solutions',
      industry: 'Information Technology',
      annualRevenue: 5000000,
      employeeCount: 150,
      primaryContact: {
        name: 'John Smith',
        email: 'john.smith@techcorp.com',
        phone: '+1-555-0123',
        role: 'CEO'
      },
      technicalContact: {
        name: 'Mike Johnson',
        email: 'mike.johnson@techcorp.com',
        phone: '+1-555-0124',
        role: 'CTO'
      },
      billingContact: {
        name: 'Sarah Wilson',
        email: 'sarah.wilson@techcorp.com',
        phone: '+1-555-0125',
        role: 'Finance Manager'
      },
      gst: '29ABCDE1234F1Z5',
      address: '123 Main Street, Downtown, Springfield, IL 62701'
    }
  ], []);

  // Activity data for the modal
  const activityData = [
    {
      key: '1',
      activityType: 'Maintenance',
      description: 'Downtown Station maintenance completed successfully',
      location: 'Downtown Station',
      cpid: 'CP001',
      charger: 'ABB Terra AC',
      status: 'Completed',
      date: '2 hours ago',
      priority: 'Medium'
    },
    {
      key: '2',
      activityType: 'Maintenance',
      description: 'Next maintenance scheduled for Business Park Station',
      location: 'Business Park Station',
      cpid: 'CP002',
      charger: 'Tesla Supercharger',
      status: 'Scheduled',
      date: '1 day ago',
      priority: 'Low'
    },
    {
      key: '3',
      activityType: 'Installation',
      description: 'ABB Terra 184 charger installed at Airport Station',
      location: 'Airport Station',
      cpid: 'CP003',
      charger: 'ABB Terra 184',
      status: 'Completed',
      date: '3 days ago',
      priority: 'Medium'
    },
    {
      key: '4',
      activityType: 'Warranty',
      description: 'Warranty claim for Downtown Station charger approved',
      location: 'Downtown Station',
      cpid: 'CP004',
      charger: 'ChargePoint Express',
      status: 'Completed',
      date: '5 days ago',
      priority: 'High'
    },
    {
      key: '5',
      activityType: 'Maintenance',
      description: 'Preventive maintenance check completed for all stations',
      location: 'All Stations',
      cpid: 'Multiple',
      charger: 'Multiple Chargers',
      status: 'Completed',
      date: '2 days ago',
      priority: 'Low'
    },
    {
      key: '6',
      activityType: 'Installation',
      description: 'New charging infrastructure setup initiated',
      location: 'Downtown Station',
      cpid: 'CP005',
      charger: 'EVBox Fast',
      status: 'Pending',
      date: '4 days ago',
      priority: 'Medium'
    }
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const foundClient = mockClientData.find(c => c.key === clientId);
      if (foundClient) {
        setClient(foundClient);
      } else {
        message.error('Client not found');
        navigate('/clients');
      }
      setLoading(false);
    }, 500);
  }, [clientId, navigate]);

  const handleEditClient = async () => {
    try {
      const values = await editForm.validateFields();
      // In real app, this would update the client via API
      setClient(prev => prev ? { ...prev, ...values } : null);
      setIsEditModalOpen(false);
      message.success('Client updated successfully');
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };


  const getOwnershipColor = (ownedBy: string) => {
    switch (ownedBy) {
      case 'Company':
        return 'blue';
      case 'Customer':
        return 'purple';
      default:
        return 'default';
    }
  };

  const getOperationColor = (operateBy: string) => {
    switch (operateBy) {
      case 'Company':
        return 'blue';
      case 'Customer':
        return 'green';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <div className="client-detail">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <div className="ant-spin-dot">
            <i></i><i></i><i></i><i></i>
          </div>
          <div style={{ marginTop: '16px' }}>Loading client details...</div>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="client-detail">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <div>Client not found</div>
          <Button type="primary" onClick={() => navigate('/clients')} style={{ marginTop: '16px' }}>
            Back to Clients
          </Button>
        </div>
      </div>
    );
  }

  const chargerColumns = [
    {
      title: 'Serial Number',
      dataIndex: 'serialNumber',
      key: 'serialNumber',
    },
    {
      title: 'CP ID',
      dataIndex: 'cpId',
      key: 'cpId',
    },
    {
      title: 'Station',
      dataIndex: 'station',
      key: 'station',
    },
    {
      title: 'Make/Model',
      key: 'makeModel',
      render: (record: ChargerInfo) => (
        <span>{record.make} {record.model}</span>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={type === 'DC' ? 'blue' : 'purple'}>
          {type}
        </Tag>
      ),
    },
    {
      title: 'Power',
      dataIndex: 'power',
      key: 'power',
    },
    {
      title: 'Connectors',
      dataIndex: 'connectors',
      key: 'connectors',
    },
    {
      title: 'Ownership',
      dataIndex: 'ownership',
      key: 'ownership',
      render: (ownership: string) => (
        <Tag color={ownership === 'Client' ? 'blue' : 'purple'}>
          {ownership}
        </Tag>
      ),
    },
    {
      title: 'Operations',
      dataIndex: 'operations',
      key: 'operations',
      render: (operations: string) => (
        <Tag color={operations === 'Company' ? 'blue' : 'purple'}>
          {operations}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        let color = 'default';
        switch (status) {
          case 'Operational':
            color = 'green';
            break;
          case 'Faulted':
            color = 'red';
            break;
          case 'Waiting for Replacement':
            color = 'orange';
            break;
        }
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: 'Warranty Expiry',
      dataIndex: 'warrantyExpiration',
      key: 'warrantyExpiration',
    },
    {
      title: 'Next Maintenance',
      dataIndex: 'nextMaintenance',
      key: 'nextMaintenance',
    },
  ];

  const stationColumns = [
    {
      title: 'Station Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: 'Total Chargers',
      dataIndex: 'totalChargers',
      key: 'totalChargers',
    },
    {
      title: 'Operational',
      dataIndex: 'operationalChargers',
      key: 'operationalChargers',
      render: (value: number) => (
        <Tag color="green">{value}</Tag>
      ),
    },
    {
      title: 'Faulted',
      dataIndex: 'faultedChargers',
      key: 'faultedChargers',
      render: (value: number) => (
        <Tag color="red">{value}</Tag>
      ),
    },
    {
      title: 'Waiting',
      dataIndex: 'waitingChargers',
      key: 'waitingChargers',
      render: (value: number) => (
        <Tag color="orange">{value}</Tag>
      ),
    },

  ];



  return (
    <div className="client-detail">
      <div className="client-header">
        <Breadcrumb
          items={[
            {
              title: <Button
                type="text"
                icon={<HomeOutlined style={{ color: '#666666' }} />}
                onClick={() => navigate('/')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              />
            },
            {
              title: <Button
                type="text"
                onClick={() => navigate('/clients')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              >
                Clients
              </Button>
            },
            { title: client.clientName }
          ]}
          style={{ color: '#666666' }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Title level={2} style={{ margin: 0, fontSize: '24px', fontWeight: 600, color: '#262626', fontFamily: "'IBM Plex Mono', monospace" }}>{client.clientName}</Title>
            <Button
              icon={<FontAwesomeIcon icon={faInfoCircle} style={{ color: '#666666', fontSize: '16px' }} />}
              onClick={() => setIsDetailsModalOpen(true)}
              style={{
                height: '32px',
                width: '32px',
                padding: '0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #d9d9d9',
                backgroundColor: '#fff'
              }}
            />
          </div>

          {/* Search Bar - Center aligned */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            flex: 1,
            margin: '0 24px'
          }}>
            <Input
              placeholder="Search chargers by serial number, station, make, model, type, power, connectors, sold by, warranty, maintenance, or AMC date..."
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{
                width: '100%',
                maxWidth: '600px',
                height: '32px',
                fontSize: '14px'
              }}
              allowClear
            />
          </div>

          <Space>
            {activeTab === 'client-operates' && (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  setIsClientOperatedModalOpen(true);
                }}
                style={{
                  height: '32px',
                  padding: '0 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#E23151',
                  borderColor: '#E23151',
                  color: '#fff'
                }}
              >
                Add Charger
              </Button>
            )}
            <Button
              icon={<FontAwesomeIcon icon={faHistory} style={{ fontSize: '16px' }} />}
              onClick={() => {
                setIsActivityModalOpen(true);
              }}
              style={{
                height: '32px',
                padding: '0 8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderColor: '#d9d9d9',
                color: '#666'
              }}
              title="View Recent Activity"
            />
          </Space>
        </div>
      </div>

      <div className="client-content">

        {/* Tabs Section */}
        <div style={{ marginTop: '0px' }}>
          {/* Filter Chips Section */}
          {Object.keys(tableFilters).some(key => tableFilters[key as keyof typeof tableFilters]) && (
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
              padding: '8px 0',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 14, color: '#666' }}>
                  {Object.keys(tableFilters).some(key => tableFilters[key as keyof typeof tableFilters]) ? 'Filters Applied' : ''}
                </div>

                {/* Filter Tags */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  {tableFilters.serialNumber && (
                    <>
                      {Array.isArray(tableFilters.serialNumber) ? tableFilters.serialNumber.map((value: string, index: number) => (
                        <Tag
                          key={`serial-filter-${value}-${index}`}
                          closable
                          onClose={() => {
                            if (Array.isArray(tableFilters.serialNumber)) {
                              const newValues = tableFilters.serialNumber.filter((v: string, i: number) => i !== index)
                              setTableFilters(prev => ({
                                ...prev,
                                serialNumber: newValues.length > 0 ? newValues : undefined
                              }))
                            }
                          }}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Serial:</span> {value}
                        </Tag>
                      )) : (
                        <Tag
                          key={`serial-filter-${tableFilters.serialNumber}`}
                          closable
                          onClose={() => setTableFilters(prev => ({ ...prev, serialNumber: undefined }))}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Serial:</span> {tableFilters.serialNumber}
                        </Tag>
                      )}
                    </>
                  )}
                  {tableFilters.station && (
                    <>
                      {Array.isArray(tableFilters.station) ? tableFilters.station.map((value: string, index: number) => (
                        <Tag
                          key={`station-filter-${value}-${index}`}
                          closable
                          onClose={() => {
                            if (Array.isArray(tableFilters.station)) {
                              const newValues = tableFilters.station.filter((v: string, i: number) => i !== index)
                              setTableFilters(prev => ({
                                ...prev,
                                station: newValues.length > 0 ? newValues : undefined
                              }))
                            }
                          }}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Station:</span> {value}
                        </Tag>
                      )) : (
                        <Tag
                          key={`station-filter-${tableFilters.station}`}
                          closable
                          onClose={() => setTableFilters(prev => ({ ...prev, station: undefined }))}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Station:</span> {tableFilters.station}
                        </Tag>
                      )}
                    </>
                  )}
                  {tableFilters.charger && (
                    <>
                      {Array.isArray(tableFilters.charger) ? tableFilters.charger.map((value: string, index: number) => (
                        <Tag
                          key={`charger-filter-${value}-${index}`}
                          closable
                          onClose={() => {
                            if (Array.isArray(tableFilters.charger)) {
                              const newValues = tableFilters.charger.filter((v: string, i: number) => i !== index)
                              setTableFilters(prev => ({
                                ...prev,
                                charger: newValues.length > 0 ? newValues : undefined
                              }))
                            }
                          }}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Charger:</span> {value}
                        </Tag>
                      )) : (
                        <Tag
                          key={`charger-filter-${tableFilters.charger}`}
                          closable
                          onClose={() => setTableFilters(prev => ({ ...prev, charger: undefined }))}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Charger:</span> {tableFilters.charger}
                        </Tag>
                      )}
                    </>
                  )}
                  {tableFilters.status && (
                    <>
                      {Array.isArray(tableFilters.status) ? tableFilters.status.map((value: string, index: number) => (
                        <Tag
                          key={`status-filter-${value}-${index}`}
                          closable
                          onClose={() => {
                            if (Array.isArray(tableFilters.status)) {
                              const newValues = tableFilters.status.filter((v: string, i: number) => i !== index)
                              setTableFilters(prev => ({
                                ...prev,
                                status: newValues.length > 0 ? newValues : undefined
                              }))
                            }
                          }}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Status:</span> {value}
                        </Tag>
                      )) : (
                        <Tag
                          key={`status-filter-${tableFilters.status}`}
                          closable
                          onClose={() => setTableFilters(prev => ({ ...prev, status: undefined }))}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Status:</span> {tableFilters.status}
                        </Tag>
                      )}
                    </>
                  )}
                  {Object.keys(tableFilters).some(key => tableFilters[key as keyof typeof tableFilters]) && (
                    <Tag
                      key="clear-all-filters"
                      closable
                      onClose={() => setTableFilters({})}
                      className="filter-tag"
                      style={{
                        color: '#E23151',
                        borderColor: '#E23151',
                        backgroundColor: 'rgba(226, 49, 81, 0.15)'
                      }}
                    >
                      <span style={{ fontWeight: 600, color: '#E23151' }}>Clear All Filters</span>
                    </Tag>
                  )}
                </div>
              </div>
            </div>
          )}

          <Tabs
            defaultActiveKey="company-operates"
            activeKey={activeTab}
            onChange={setActiveTab}
            className="client-tabs"
          >
            <TabPane tab="Company Operated" key="company-operates">
              <Table
                className="nowrap-table"
                onChange={(pagination, filters, sorter) => {
                  handleTableFilterChange(filters);
                }}
                columns={[
                  {
                    title: 'Serial Number',
                    dataIndex: 'serialNumber',
                    key: 'serialNumber',
                    filters: [
                      { text: 'BB78421C6D4408', value: 'BB78421C6D4408' },
                      { text: 'BB78421C6D4409', value: 'BB78421C6D4409' },
                      { text: 'BB78421C6D4410', value: 'BB78421C6D4410' },
                      { text: 'BB78421C6D4411', value: 'BB78421C6D4411' },
                      { text: 'BB78421C6D4412', value: 'BB78421C6D4412' },
                    ],
                    onFilter: (value, record) => record.serialNumber.includes(String(value)),
                    filterSearch: true,
                    render: (serialNumber: string, record: any) => (
                      <a
                        href={`/client-operated/${serialNumber}`}
                        style={{
                          color: '#E23151',
                          cursor: 'pointer',
                          textDecoration: 'none'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                        onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                      >
                        {serialNumber}
                      </a>
                    ),
                  },
                  {
                    title: 'Invoice',
                    dataIndex: 'invoiceNumber',
                    key: 'invoiceNumber',
                    filters: [
                      { text: 'BB/25-26/072', value: 'BB/25-26/072' },
                      { text: 'BB/25-26/073', value: 'BB/25-26/073' },
                      { text: 'BB/25-26/074', value: 'BB/25-26/074' },
                      { text: 'BB/25-26/075', value: 'BB/25-26/075' },
                      { text: 'BB/25-26/076', value: 'BB/25-26/076' },
                    ],
                    onFilter: (value, record) => record.invoiceNumber.includes(String(value)),
                    filterSearch: true,
                    render: (text, record) => (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>{text}</span>
                        {record.invoiceAttachment && (
                          <Tooltip title={`Attachment: ${record.invoiceAttachment}`}>
                            <PaperClipOutlined
                              style={{
                                color: '#666666',
                                cursor: 'pointer',
                                fontSize: '14px'
                              }}
                              onClick={() => {
                                Modal.info({
                                  title: 'Invoice Attachment',
                                  content: (
                                    <div>
                                      <p><strong>Invoice Number:</strong> {text}</p>
                                      <p><strong>Attachment:</strong> {record.invoiceAttachment}</p>
                                      <Button
                                        type="primary"
                                        onClick={() => {
                                          // In a real app, this would open/download the attachment
                                          message.success('Opening attachment...');
                                          Modal.destroyAll();
                                        }}
                                      >
                                        Open Attachment
                                      </Button>
                                    </div>
                                  ),
                                  width: 400,
                                });
                              }}
                            />
                          </Tooltip>
                        )}
                      </div>
                    ),
                  },
                  {
                    title: 'CP ID',
                    dataIndex: 'cpId',
                    key: 'cpId',
                    filters: [
                      { text: 'CP001', value: 'CP001' },
                      { text: 'CP002', value: 'CP002' },
                      { text: 'CP003', value: 'CP003' },
                      { text: 'CP004', value: 'CP004' },
                      { text: 'CP005', value: 'CP005' },
                    ],
                    onFilter: (value, record) => record.cpId.includes(String(value)),
                    filterSearch: true,
                  },
                  {
                    title: 'Station',
                    dataIndex: 'station',
                    key: 'station',
                    filters: [
                      { text: 'Downtown Station', value: 'Downtown Station' },
                      { text: 'Business Park Station', value: 'Business Park Station' },
                      { text: 'Airport Station', value: 'Airport Station' },
                    ],
                    onFilter: (value, record) => record.station === value,
                    filterSearch: true,
                    render: (station: string) => (
                      <span style={{
                        color: '#E23151',
                        cursor: 'pointer',
                        textDecoration: 'none'
                      }}>
                        {station}
                      </span>
                    ),
                  },
                  {
                    title: 'Charger',
                    key: 'charger',
                    width: 150,
                    sorter: (a, b) => a.make.localeCompare(b.make),
                    filters: makeModelTreeData,
                    filterMode: 'tree' as const,
                    filterSearch: true,
                    filterMultiple: true,
                    onFilter: (value, record) => {
                      const selectedValues = Array.isArray(value) ? value : [value];
                      return selectedValues.some(selectedValue => {
                        if (selectedValue === record.make) {
                          // Make level - match any model from this make
                          return true;
                        } else if (selectedValue.includes('_')) {
                          // Model level - match specific make and model
                          const [make, model] = selectedValue.split('_');
                          return record.make === make && record.model === model;
                        }
                        return false;
                      });
                    },
                    render: (_, record) => (
                      <span>{record.make} {record.model}</span>
                    ),
                  },
                  {
                    title: 'Type',
                    dataIndex: 'type',
                    key: 'type',
                    filters: [
                      { text: 'AC', value: 'AC' },
                      { text: 'DC', value: 'DC' },
                    ],
                    onFilter: (value, record) => record.type === value,
                    filterSearch: true,
                    render: (type: string) => (
                      <Tag color={type === 'DC' ? 'blue' : 'purple'}>
                        {type}
                      </Tag>
                    ),
                  },
                  {
                    title: 'Power',
                    dataIndex: 'power',
                    key: 'power',
                    filters: [
                      { text: '250kW', value: '250kW' },
                      { text: '184kW', value: '184kW' },
                    ],
                    onFilter: (value, record) => record.power === value,
                    filterSearch: true,
                  },
                  {
                    title: 'Connectors',
                    dataIndex: 'connectors',
                    key: 'connectors',
                    filters: [
                      { text: '2', value: 2 },
                      { text: '1', value: 1 },
                    ],
                    onFilter: (value, record) => record.connectors === value,
                    filterSearch: true,
                  },
                  {
                    title: 'Sold by',
                    dataIndex: 'soldBy',
                    key: 'soldBy',
                    filters: [
                      { text: 'Company', value: 'Company' },
                      { text: '3rd party', value: '3rd party' },
                    ],
                    onFilter: (value, record) => record.soldBy === value,
                    filterSearch: true,
                    render: (soldBy: string) => (
                      <Tag color={soldBy === 'Company' ? 'green' : 'orange'}>
                        {soldBy}
                      </Tag>
                    ),
                  },
                  {
                    title: 'Warranty Expiry',
                    dataIndex: 'warrantyExpiration',
                    key: 'warrantyExpiration',
                    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
                      <WarrantyFilterDropdown
                        setSelectedKeys={setSelectedKeys}
                        selectedKeys={selectedKeys}
                        confirm={confirm}
                        clearFilters={clearFilters}
                      />
                    ),
                    onFilter: (value, record) => {
                      if (!value || typeof value !== 'object') return true;
                      const filterValue = value as any;
                      if (!filterValue.warrantyType || !filterValue.dateRange) return true;

                      // Check warranty type
                      const isClientOwnedAndOperated = record.ownership === "Client" && record.operations === "Client";
                      const recordWarrantyType = isClientOwnedAndOperated ? 'amc' : 'warranty';

                      if (filterValue.warrantyType !== 'all' && filterValue.warrantyType !== recordWarrantyType) {
                        return false;
                      }

                      // Check date range
                      if (!filterValue.dateRange[0] || !filterValue.dateRange[1]) return true;
                      
                      const recordDate = dayjs(record.warrantyExpiration);
                      const startDate = filterValue.dateRange[0];
                      const endDate = filterValue.dateRange[1];

                      return recordDate.isAfter(startDate.subtract(1, 'day')) && recordDate.isBefore(endDate.add(1, 'day'));
                    },
                    render: (warrantyExpiration: string, record: any) => (
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span>{warrantyExpiration}</span>
                        <Tag color={record.ownership === "Client" && record.operations === "Client" ? "purple" : "blue"} >
                          {record.ownership === "Client" && record.operations === "Client" ? "A" : "W"}
                        </Tag>
                      </div>
                    ),
                  },
                  {
                    title: 'Next Maintenance',
                    dataIndex: 'nextMaintenance',
                    key: 'nextMaintenance',
                    filters: [
                      { text: '2025-02-15', value: '2025-02-15' },
                      { text: '2025-03-15', value: '2025-03-15' },
                    ],
                    onFilter: (value, record) => record.nextMaintenance === value,
                    filterSearch: true,
                  },
                  {
                    title: 'AMC',
                    dataIndex: 'amcDate',
                    key: 'amcDate',
                    width: 120,
                    render: (amcDate: string, record: any) => {
                      const isEditable = record.soldBy === 'Company';
                      const currentDate = amcDate ? dayjs(amcDate) : null;
                      const warrantyExpirationDate = dayjs(record.warrantyExpiration);
                      
                      return (
                        <div style={{ display: 'inline-block' }}>
                          <DatePicker
                            value={currentDate}
                            format="DD MMM YYYY"
                            size="small"
                            suffixIcon={null}
                            allowClear={false}
                            disabled={!isEditable}
                            disabledDate={(current) => {
                              // Disable dates before or on the warranty expiration date
                              return current && current.isBefore(warrantyExpirationDate.add(1, 'day'));
                            }}
              style={{
                border: 'none',
                background: 'transparent',
                padding: '4px 6px',
                borderRadius: '4px',
                cursor: isEditable ? 'pointer' : 'not-allowed',
                fontSize: '12px',
                width: '110px',
                flexShrink: 0,
                opacity: isEditable ? 1 : 0.6
              }}
                            onClick={(e) => e.stopPropagation()}
                            onMouseDown={(e) => e.stopPropagation()}
                            onFocus={(e) => e.stopPropagation()}
                            onChange={(date) => {
                              if (date) {
                                // Update the record with new AMC date
                                console.log('AMC date updated:', date.format('YYYY-MM-DD'));
                                // Here you would typically update the data source
                              }
                            }}
                          />
                        </div>
                      );
                    },
                  },
                  {
                    title: 'Action',
                    key: 'action',
                    width: 80,
                    render: (_, record) => (
                      <Space size="small">
                        <a
                          onClick={() => {
                            Modal.confirm({
                              title: 'Unlink Charger',
                              content: `Are you sure you want to unlink charger ${record.serialNumber}?`,
                              okText: 'Unlink',
                              cancelText: 'Cancel',
                              okType: 'danger',
                              icon: null,
                              onOk: () => {
                                message.success('Charger unlinked successfully');
                              }
                            });
                          }}
                          style={{
                            color: '#E23151',
                            textDecoration: 'none',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          unlink
                        </a>
                      </Space>
                    ),
                  },
                ]}
                dataSource={filterDataBySearch(client.chargers.filter(charger => charger.operations === 'Company'))}
                pagination={{ pageSize: 10 }}
                rowKey="key"
                scroll={{ x: 'max-content' }}
              />
            </TabPane>

            <TabPane tab="Client Operated" key="client-operates">
              <Table
                className="nowrap-table"
                onChange={(pagination, filters, sorter) => {
                  handleTableFilterChange(filters);
                }}
                columns={[
                  {
                    title: 'Serial Number',
                    dataIndex: 'serialNumber',
                    key: 'serialNumber',
                    filters: [
                      { text: 'BB78421C6D4408', value: 'BB78421C6D4408' },
                      { text: 'BB78421C6D4409', value: 'BB78421C6D4409' },
                      { text: 'BB78421C6D4410', value: 'BB78421C6D4410' },
                      { text: 'BB78421C6D4411', value: 'BB78421C6D4411' },
                      { text: 'BB78421C6D4412', value: 'BB78421C6D4412' },
                    ],
                    onFilter: (value, record) => record.serialNumber.includes(String(value)),
                    filterSearch: true,
                  },
                  {
                    title: 'Invoice',
                    dataIndex: 'invoiceNumber',
                    key: 'invoiceNumber',
                    filters: [
                      { text: 'BB/25-26/081', value: 'BB/25-26/081' },
                      { text: 'BB/25-26/082', value: 'BB/25-26/082' },
                      { text: 'BB/25-26/083', value: 'BB/25-26/083' },
                    ],
                    onFilter: (value, record) => record.invoiceNumber.includes(String(value)),
                    filterSearch: true,
                    render: (text, record) => (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>{text}</span>
                        {record.invoiceAttachment && (
                          <Tooltip title={`Attachment: ${record.invoiceAttachment}`}>
                            <PaperClipOutlined
                              style={{
                                color: '#666666',
                                cursor: 'pointer',
                                fontSize: '14px'
                              }}
                              onClick={() => {
                                Modal.info({
                                  title: 'Invoice Attachment',
                                  content: (
                                    <div>
                                      <p><strong>Invoice Number:</strong> {text}</p>
                                      <p><strong>Attachment:</strong> {record.invoiceAttachment}</p>
                                      <Button
                                        type="primary"
                                        onClick={() => {
                                          // In a real app, this would open/download the attachment
                                          message.success('Opening attachment...');
                                          Modal.destroyAll();
                                        }}
                                      >
                                        Open Attachment
                                      </Button>
                                    </div>
                                  ),
                                  width: 400,
                                });
                              }}
                            />
                          </Tooltip>
                        )}
                      </div>
                    ),
                  },
                  {
                    title: 'Charger',
                    key: 'charger',
                    width: 150,
                    sorter: (a, b) => a.make.localeCompare(b.make),
                    filters: makeModelTreeData,
                    filterMode: 'tree' as const,
                    filterSearch: true,
                    filterMultiple: true,
                    onFilter: (value, record) => {
                      const selectedValues = Array.isArray(value) ? value : [value];
                      return selectedValues.some(selectedValue => {
                        if (selectedValue === record.make) {
                          // Make level - match any model from this make
                          return true;
                        } else if (selectedValue.includes('_')) {
                          // Model level - match specific make and model
                          const [make, model] = selectedValue.split('_');
                          return record.make === make && record.model === model;
                        }
                        return false;
                      });
                    },
                    render: (_, record) => (
                      <span>{record.make} {record.model}</span>
                    ),
                  },
                  {
                    title: 'Type',
                    dataIndex: 'type',
                    key: 'type',
                    filters: [
                      { text: 'AC', value: 'AC' },
                      { text: 'DC', value: 'DC' },
                    ],
                    onFilter: (value, record) => record.type === value,
                    filterSearch: true,
                    render: (type: string) => (
                      <Tag color={type === 'DC' ? 'blue' : 'purple'}>
                        {type}
                      </Tag>
                    ),
                  },
                  {
                    title: 'Power',
                    dataIndex: 'power',
                    key: 'power',
                    filters: [
                      { text: '250kW', value: '250kW' },
                      { text: '184kW', value: '184kW' },
                    ],
                    onFilter: (value, record) => record.power === value,
                    filterSearch: true,
                  },
                  {
                    title: 'Connectors',
                    dataIndex: 'connectors',
                    key: 'connectors',
                    filters: [
                      { text: '2', value: 2 },
                      { text: '1', value: 1 },
                    ],
                    onFilter: (value, record) => record.connectors === value,
                    filterSearch: true,
                  },
                  {
                    title: 'Sold by',
                    dataIndex: 'soldBy',
                    key: 'soldBy',
                    filters: [
                      { text: 'Company', value: 'Company' },
                      { text: '3rd party', value: '3rd party' },
                    ],
                    onFilter: (value, record) => record.soldBy === value,
                    filterSearch: true,
                    render: (soldBy: string) => (
                      <Tag color={soldBy === 'Company' ? 'green' : 'orange'}>
                        {soldBy}
                      </Tag>
                    ),
                  },
                  {
                    title: 'Warranty Expiry',
                    dataIndex: 'warrantyExpiration',
                    key: 'warrantyExpiration',
                    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
                      <WarrantyFilterDropdown
                        setSelectedKeys={setSelectedKeys}
                        selectedKeys={selectedKeys}
                        confirm={confirm}
                        clearFilters={clearFilters}
                      />
                    ),
                    onFilter: (value, record) => {
                      if (!value || typeof value !== 'object') return true;
                      const filterValue = value as any;
                      if (!filterValue.warrantyType || !filterValue.dateRange) return true;

                      // Check warranty type
                      const isClientOwnedAndOperated = record.ownership === "Client" && record.operations === "Client";
                      const recordWarrantyType = isClientOwnedAndOperated ? 'amc' : 'warranty';

                      if (filterValue.warrantyType !== 'all' && filterValue.warrantyType !== recordWarrantyType) {
                        return false;
                      }

                      // Check date range
                      if (!filterValue.dateRange[0] || !filterValue.dateRange[1]) return true;
                      
                      const recordDate = dayjs(record.warrantyExpiration);
                      const startDate = filterValue.dateRange[0];
                      const endDate = filterValue.dateRange[1];

                      return recordDate.isAfter(startDate.subtract(1, 'day')) && recordDate.isBefore(endDate.add(1, 'day'));
                    },
                    render: (warrantyExpiration: string, record: any) => (
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span>{warrantyExpiration}</span>
                        <Tag color={record.ownership === "Client" && record.operations === "Client" ? "purple" : "blue"} >
                          {record.ownership === "Client" && record.operations === "Client" ? "A" : "W"}
                        </Tag>
                      </div>
                    ),
                  },
                  {
                    title: 'Next Maintenance',
                    dataIndex: 'nextMaintenance',
                    key: 'nextMaintenance',
                    filters: [
                      { text: '2025-02-15', value: '2025-02-15' },
                      { text: '2025-03-15', value: '2025-03-15' },
                    ],
                    onFilter: (value, record) => record.nextMaintenance === value,
                    filterSearch: true,
                  },
                  {
                    title: 'AMC',
                    dataIndex: 'amcDate',
                    key: 'amcDate',
                    width: 120,
                    render: (amcDate: string, record: any) => {
                      const isEditable = record.soldBy === 'Company';
                      const currentDate = amcDate ? dayjs(amcDate) : null;
                      const warrantyExpirationDate = dayjs(record.warrantyExpiration);
                      
                      return (
                        <div style={{ display: 'inline-block' }}>
                          <DatePicker
                            value={currentDate}
                            format="DD MMM YYYY"
                            size="small"
                            suffixIcon={null}
                            allowClear={false}
                            disabled={!isEditable}
                            disabledDate={(current) => {
                              // Disable dates before or on the warranty expiration date
                              return current && current.isBefore(warrantyExpirationDate.add(1, 'day'));
                            }}
              style={{
                border: 'none',
                background: 'transparent',
                padding: '4px 6px',
                borderRadius: '4px',
                cursor: isEditable ? 'pointer' : 'not-allowed',
                fontSize: '12px',
                width: '110px',
                flexShrink: 0,
                opacity: isEditable ? 1 : 0.6
              }}
                            onClick={(e) => e.stopPropagation()}
                            onMouseDown={(e) => e.stopPropagation()}
                            onFocus={(e) => e.stopPropagation()}
                            onChange={(date) => {
                              if (date) {
                                // Update the record with new AMC date
                                console.log('AMC date updated:', date.format('YYYY-MM-DD'));
                                // Here you would typically update the data source
                              }
                            }}
                          />
                        </div>
                      );
                    },
                  },
                  {
                    title: 'Action',
                    key: 'action',
                    width: 80,
                    render: (_, record) => (
                      <Space size="small">
                        <a
                          onClick={() => {
                            Modal.confirm({
                              title: 'Unlink Charger',
                              content: `Are you sure you want to unlink charger ${record.serialNumber}?`,
                              okText: 'Unlink',
                              cancelText: 'Cancel',
                              okType: 'danger',
                              icon: null,
                              onOk: () => {
                                message.success('Charger unlinked successfully');
                              }
                            });
                          }}
                          style={{
                            color: '#E23151',
                            textDecoration: 'none',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          unlink
                        </a>
                      </Space>
                    ),
                  },
                ]}
                dataSource={filterDataBySearch(client.chargers.filter(charger => charger.operations === 'Client'))}
                pagination={{ pageSize: 10 }}
                rowKey="key"
                scroll={{ x: 'max-content' }}
              />
            </TabPane>





          </Tabs>
        </div>
      </div>

      {/* Edit Client Modal */}
      <Modal
        title="Edit Client"
        open={isEditModalOpen}
        onOk={handleEditClient}
        onCancel={() => setIsEditModalOpen(false)}
        okText="Update"
        okButtonProps={{ type: 'primary' }}
      >
        <Form form={editForm} layout="vertical" initialValues={client}>
          <Form.Item name="clientName" label="Client Name" rules={[{ required: true, message: 'Please enter client name' }]}>
            <Input placeholder="Enter client name" />
          </Form.Item>
          <Form.Item name="contactPerson" label="Contact Person" rules={[{ required: true, message: 'Please enter contact person' }]}>
            <Input placeholder="Enter contact person" />
          </Form.Item>
          <Form.Item name="mailId" label="Email ID" rules={[{ required: true, type: 'email', message: 'Please enter valid email' }]}>
            <Input placeholder="Enter email" />
          </Form.Item>
          <Form.Item name="phoneNumber" label="Phone Number" rules={[{ required: true, message: 'Please enter phone number' }]}>
            <Input placeholder="Enter phone number" />
          </Form.Item>
          <Form.Item name="gst" label="GST Number" rules={[{ required: true, message: 'Please enter GST number' }]}>
            <Input placeholder="Enter GST number" />
          </Form.Item>
          <Form.Item name="address" label="Address" rules={[{ required: true, message: 'Please enter address' }]}>
            <Input.TextArea placeholder="Enter address" rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Client Details Modal */}
      <Modal
        title={null}
        open={isDetailsModalOpen}
        onCancel={() => setIsDetailsModalOpen(false)}
        footer={null}
        width={1400}
        zIndex={1000}
        maskStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }}
        destroyOnClose={false}
        centered={true}
        closeIcon={null}
      >
        <div style={{ background: '#fff', borderRadius: 8, padding: '4px', width: '100%', boxSizing: 'border-box' }}>
          {/* Compact Header */}
          <div style={{ padding: '2px 0 2px 0', borderBottom: '1px solid #f0f0f0', width: '100%', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 2 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FontAwesomeIcon icon={faInfoCircle} style={{ color: '#E23151', fontSize: '16px' }} />
                  <span style={{
                    background: '#E23151',
                    color: '#fff',
                    borderRadius: 4,
                    padding: '2px 8px',
                    fontWeight: 500,
                    fontSize: 11
                  }}>
                    {client.clientName}
                  </span>
                </div>
              </div>
              <Button
                type="text"

                icon={<span style={{ color: '#666', fontSize: 16, fontWeight: 700 }}>&times;</span>}
                style={{
                  height: 'auto',
                  padding: '4px',
                  minWidth: 'auto',
                  border: 'none'
                }}
                onClick={() => setIsDetailsModalOpen(false)}
              />
            </div>
          </div>

          {/* Split Content */}
          <div style={{
            display: 'flex',
            height: 'auto'
          }}>
            {/* Left Side - Client Details */}
            <div style={{
              flex: '1',
              padding: '8px 0',
              borderRight: '1px solid #f0f0f0'
            }}>
              {/* Client Overview Section */}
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
                    Client Overview
                  </span>
                </div>

                <div style={{ padding: '0 12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '3px' }}>Client Name</span>
                      {isEditing ? (
                        <Input
                          defaultValue={client.clientName}

                          style={{ fontSize: '13px' }}
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#262626', fontWeight: 500 }}>{client.clientName}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '3px' }}>Contact Person</span>
                      {isEditing ? (
                        <Input
                          defaultValue={client.contactPerson}

                          style={{ fontSize: '13px' }}
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#262626', fontWeight: 500 }}>{client.contactPerson}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '3px' }}>Email</span>
                      {isEditing ? (
                        <Input
                          defaultValue={client.mailId}

                          style={{ fontSize: '13px' }}
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#262626', fontWeight: 500 }}>{client.mailId}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '3px' }}>Phone</span>
                      {isEditing ? (
                        <Input
                          defaultValue={client.phoneNumber}

                          style={{ fontSize: '13px' }}
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#262626', fontWeight: 500 }}>{client.phoneNumber}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '3px' }}>Business Type</span>
                      {isEditing ? (
                        <Input
                          defaultValue={client.businessType}

                          style={{ fontSize: '13px' }}
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#262626', fontWeight: 500 }}>{client.businessType}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '3px' }}>Industry</span>
                      {isEditing ? (
                        <Input
                          defaultValue={client.industry}

                          style={{ fontSize: '13px' }}
                        />
                      ) : (
                        <span style={{ fontSize: '13px', color: '#262626', fontWeight: 500 }}>{client.industry}</span>
                      )}
                    </div>



                  </div>
                </div>
              </div>

              {/* Contract Information Section */}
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
                    Contract Information
                  </span>
                </div>

                <div style={{ padding: '0 12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: 600, marginBottom: '3px' }}>Contract Start</span>
                      <span style={{ fontSize: '13px', color: '#262626', fontWeight: 500 }}>{dayjs(client.contractStartDate).format('DD MMM YYYY')}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: '600', marginBottom: '3px' }}>Contract End</span>
                      <span style={{ fontSize: '13px', color: '#262626', fontWeight: '500' }}>{dayjs(client.contractEndDate).format('DD MMM YYYY')}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: '600', marginBottom: '3px' }}>Payment Terms</span>
                      <span style={{ fontSize: '13px', color: '#262626', fontWeight: '500' }}>{client.paymentTerms}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', color: '#6b778c', fontWeight: '600', marginBottom: '3px' }}>Billing Cycle</span>
                      <span style={{ fontSize: '13px', color: '#262626', fontWeight: '500' }}>{client.billingCycle}</span>
                    </div>
                  </div>
                </div>
              </div>


            </div>

            {/* Right Side - Attachments */}
            <div style={{
              flex: '1',
              padding: '8px 0',
              paddingLeft: '12px'
            }}>
              {/* Attachments Section */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{
                  padding: '6px 12px',
                  background: '#f8f9fa',
                  borderRadius: '6px',
                  marginBottom: '8px',
                  border: '1px solid #e9ecef'
                }}>
                  <span style={{ fontSize: '14px', color: '#333', fontWeight: 500 }}>
                    Contract Attachments
                  </span>
                </div>

                <div style={{
                  padding: '0 12px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                  gap: '8px'
                }}>
                  {/* Mock attachments - in real app this would come from API */}
                  {[
                    {
                      id: '1',
                      name: 'Service Agreement - TechCorp Solutions.pdf',
                      type: 'document',
                      size: '2.4 MB',
                      uploadedBy: 'Legal Team',
                      uploadedAt: '2024-01-15',
                      url: '#'
                    },
                    {
                      id: '2',
                      name: 'Warranty Certificate.pdf',
                      type: 'document',
                      size: '1.8 MB',
                      uploadedBy: 'Technical Team',
                      uploadedAt: '2024-01-15',
                      url: '#'
                    },
                    {
                      id: '3',
                      name: 'Installation Photos',
                      type: 'image',
                      size: '4.2 MB',
                      uploadedBy: 'Installation Team',
                      uploadedAt: '2024-01-16',
                      url: '#'
                    },
                    {
                      id: '4',
                      name: 'Maintenance Schedule.xlsx',
                      type: 'document',
                      size: '0.8 MB',
                      uploadedBy: 'Operations Team',
                      uploadedAt: '2024-01-17',
                      url: '#'
                    },
                    {
                      id: '5',
                      name: 'Contract Terms & Conditions.pdf',
                      type: 'document',
                      size: '3.1 MB',
                      uploadedBy: 'Legal Team',
                      uploadedAt: '2024-01-18',
                      url: '#'
                    },
                    {
                      id: '6',
                      name: 'Site Survey Report.pdf',
                      type: 'document',
                      size: '1.5 MB',
                      uploadedBy: 'Engineering Team',
                      uploadedAt: '2024-01-19',
                      url: '#'
                    },
                    {
                      id: '7',
                      name: 'Installation Progress Video.mp4',
                      type: 'video',
                      size: '15.7 MB',
                      uploadedBy: 'Installation Team',
                      uploadedAt: '2024-01-20',
                      url: '#'
                    },
                    {
                      id: '8',
                      name: 'Equipment Specifications.pdf',
                      type: 'document',
                      size: '2.1 MB',
                      uploadedBy: 'Engineering Team',
                      uploadedAt: '2024-01-21',
                      url: '#'
                    }
                  ].map((attachment) => (
                    <div
                      key={attachment.id}
                      style={{
                        backgroundColor: 'white',
                        borderRadius: '6px',
                        border: '1px solid #f0f0f0',
                        overflow: 'hidden',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = 'none';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      {/* Thumbnail/Preview */}
                      <div style={{
                        height: '80px',
                        backgroundColor: '#fafafa',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative'
                      }}>
                        <div style={{
                          fontSize: '24px',
                          color: (attachment.type === 'image' ? '#52c41a' : attachment.type === 'video' ? '#1890ff' : '#faad14') + '40'
                        }}>
                          {attachment.type === 'image' ? <PictureOutlined /> : attachment.type === 'video' ? <VideoCameraOutlined /> : <FileOutlined />}
                        </div>

                        {/* Type badge */}
                        <div style={{
                          position: 'absolute',
                          top: '4px',
                          right: '4px',
                          backgroundColor: (attachment.type === 'image' ? '#52c41a' : attachment.type === 'video' ? '#1890ff' : '#faad14') + '20',
                          borderRadius: '3px',
                          padding: '1px 4px'
                        }}>
                          <Text style={{
                            fontSize: '8px',
                            color: attachment.type === 'image' ? '#52c41a' : attachment.type === 'video' ? '#1890ff' : '#faad14',
                            fontWeight: '500'
                          }}>
                            {attachment.type.toUpperCase()}
                          </Text>
                        </div>
                      </div>

                      {/* Content */}
                      <div style={{ padding: '8px' }}>
                        <Text strong style={{
                          fontSize: '11px',
                          color: '#262626',
                          display: 'block',
                          marginBottom: '3px',
                          lineHeight: '1.2',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {attachment.name}
                        </Text>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '3px' }}>
                          <Text style={{
                            fontSize: '9px',
                            color: '#8c8c8c'
                          }}>
                            {attachment.size}
                          </Text>
                          <Text style={{
                            fontSize: '9px',
                            color: '#bfbfbf'
                          }}>
                            {dayjs(attachment.uploadedAt).format('DD MMM YYYY')}
                          </Text>
                        </div>

                        <Text style={{
                          fontSize: '9px',
                          color: '#8c8c8c',
                          display: 'block',
                          marginBottom: '4px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          by {attachment.uploadedBy}
                        </Text>

                        {/* Action buttons */}
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <Button

                            icon={<EyeOutlined />}
                            onClick={() => console.log('Preview:', attachment.name)}
                            style={{
                              fontSize: '9px',
                              height: '20px',
                              width: '20px',
                              padding: '0',
                              backgroundColor: 'rgba(245, 245, 245, 0.8)',
                              border: '1px solid #f0f0f0',
                              color: '#666',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          />
                          <Button

                            icon={<DownloadOutlined />}
                            onClick={() => console.log('Download:', attachment.name)}
                            style={{
                              fontSize: '9px',
                              height: '20px',
                              width: '20px',
                              padding: '0',
                              backgroundColor: 'rgba(245, 245, 245, 0.8)',
                              border: '1px solid #f0f0f0',
                              color: '#666',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>


            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div style={{
          borderTop: '1px solid #f0f0f0',
          padding: '12px 16px',
          background: '#fafafa',
          borderRadius: '0 0 8px 8px',
          margin: '0 -4px -4px -4px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            {isEditing ? (
              <>
                <Button
                  onClick={() => setIsEditing(false)}
                  style={{
                    border: '1px solid #d9d9d9',
                    backgroundColor: '#fff',
                    color: '#666'
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="primary"
                  onClick={() => {
                    // Handle save logic here
                    message.success('Client updated successfully');
                    setIsEditing(false);
                  }}
                  style={{
                    backgroundColor: '#E23151',
                    borderColor: '#E23151',
                    color: '#fff'
                  }}
                >
                  Save
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={() => setIsDetailsModalOpen(false)}
                  style={{
                    border: '1px solid #d9d9d9',
                    backgroundColor: '#fff',
                    color: '#666'
                  }}
                >
                  Close
                </Button>
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  onClick={() => setIsEditing(true)}
                  style={{
                    backgroundColor: '#E23151',
                    borderColor: '#E23151',
                    color: '#fff'
                  }}
                >
                  Edit
                </Button>
              </>
            )}
          </div>
        </div>
      </Modal>

      {/* Attachments Modal */}
      <AttachmentModal
        visible={isAttachmentsModalOpen}
        onClose={() => setIsAttachmentsModalOpen(false)}
        attachments={[
          {
            id: '1',
            name: 'Service Agreement - TechCorp Solutions.pdf',
            type: 'document',
            size: '2.4 MB',
            uploadedBy: 'Legal Team',
            uploadedAt: '2024-01-15',
            url: '#'
          },
          {
            id: '2',
            name: 'Warranty Certificate.pdf',
            type: 'document',
            size: '1.8 MB',
            uploadedBy: 'Technical Team',
            uploadedAt: '2024-01-15',
            url: '#'
          },
          {
            id: '3',
            name: 'Installation Photos',
            type: 'image',
            size: '4.2 MB',
            uploadedBy: 'Installation Team',
            uploadedAt: '2024-01-16',
            url: '#'
          },
          {
            id: '4',
            name: 'Maintenance Schedule.xlsx',
            type: 'document',
            size: '0.8 MB',
            uploadedBy: 'Operations Team',
            uploadedAt: '2024-01-17',
            url: '#'
          },
          {
            id: '5',
            name: 'Contract Terms & Conditions.pdf',
            type: 'document',
            size: '3.1 MB',
            uploadedBy: 'Legal Team',
            uploadedAt: '2024-01-18',
            url: '#'
          },
          {
            id: '6',
            name: 'Site Survey Report.pdf',
            type: 'document',
            size: '1.5 MB',
            uploadedBy: 'Engineering Team',
            uploadedAt: '2024-01-19',
            url: '#'
          },
          {
            id: '7',
            name: 'Installation Progress Video.mp4',
            type: 'video',
            size: '15.7 MB',
            uploadedBy: 'Installation Team',
            uploadedAt: '2024-01-20',
            url: '#'
          },
          {
            id: '8',
            name: 'Equipment Specifications.pdf',
            type: 'document',
            size: '2.1 MB',
            uploadedBy: 'Engineering Team',
            uploadedAt: '2024-01-21',
            url: '#'
          }
        ]}
        taskName={client.clientName}
      />

      {/* Company Operated Modal */}
      <CompanyOperatedModal
        visible={isCompanyOperatedModalOpen}
        onClose={() => setIsCompanyOperatedModalOpen(false)}
        onAdd={(chargerData: any) => {
          message.success('Company operated charger added successfully');
          setIsCompanyOperatedModalOpen(false);

          // Create new company operated charger entry
          const newCharger: ChargerInfo = {
            key: Date.now().toString(),
            serialNumber: chargerData.serialNumber,
            invoiceNumber: 'INV-' + Math.floor(Math.random() * 10000).toString().padStart(4, '0'),
            invoiceAttachment: chargerData.invoiceAttachment,
            cpId: chargerData.cpId,
            station: chargerData.station,
            make: chargerData.make,
            model: chargerData.model,
            type: chargerData.type,
            power: chargerData.type === 'DC' ? '75 kW' : '28 kW',
            connectors: chargerData.type === 'DC' ? 2 : 1,
            ownership: chargerData.ownership,
            operations: chargerData.operations,
            soldBy: 'Company',
            warrantyExpiration: '2027-12-31',
            warrantyType: 'Warranty',
            status: 'Operational',
            installationDate: new Date().toISOString().split('T')[0],
            lastMaintenance: new Date().toISOString().split('T')[0],
            nextMaintenance: '2026-06-30'
          };

          // Add to client's chargers list
          if (client) {
            setClient({
              ...client,
              chargers: [...client.chargers, newCharger]
            });
          }
        }}
      />

      {/* Client Operated Modal */}
      <ClientOperatedModal
        visible={isClientOperatedModalOpen}
        onClose={() => setIsClientOperatedModalOpen(false)}
        onAdd={(chargerData: any) => {
          message.success('Client operated charger added successfully');
          setIsClientOperatedModalOpen(false);

          // Create new client operated charger entry
          const newCharger: ChargerInfo = {
            key: Date.now().toString(),
            serialNumber: chargerData.serialNumber,
            invoiceNumber: chargerData.invoiceNumber,
            invoiceAttachment: chargerData.invoiceAttachment,
            cpId: chargerData.cpId,
            station: chargerData.station,
            make: chargerData.make,
            model: chargerData.model,
            type: chargerData.type,
            power: chargerData.type === 'DC' ? '75 kW' : '28 kW',
            connectors: chargerData.type === 'DC' ? 2 : 1,
            ownership: chargerData.ownership,
            operations: chargerData.operations,
            soldBy: '3rd party',
            warrantyExpiration: '2027-12-31',
            warrantyType: 'AMC',
            status: 'Operational',
            installationDate: new Date().toISOString().split('T')[0],
            lastMaintenance: new Date().toISOString().split('T')[0],
            nextMaintenance: '2026-06-30'
          };

          // Add to client's chargers list
          if (client) {
            setClient({
              ...client,
              chargers: [...client.chargers, newCharger]
            });
          }
        }}
      />

      {/* Recent Activity Modal */}
      <Modal
        title="Recent Activity"
        open={isActivityModalOpen}
        onCancel={() => setIsActivityModalOpen(false)}
        footer={null}
        width={1200}
      >
        <Table
          className="nowrap-table"
          columns={[
            {
              title: 'Activity Type',
              dataIndex: 'activityType',
              key: 'activityType',
              filters: [
                { text: 'Maintenance', value: 'Maintenance' },
                { text: 'Installation', value: 'Installation' },
                { text: 'Warranty', value: 'Warranty' },
              ],
              onFilter: (value, record) => record.activityType === value,
              filterSearch: true,
              render: (activityType: string) => {
                let color = 'default';
                let icon = null;
                switch (activityType) {
                  case 'Maintenance':
                    color = 'green';
                    icon = <CheckCircleOutlined style={{ color: '#52c41a' }} />;
                    break;
                  case 'Installation':
                    color = 'blue';
                    icon = <InfoCircleOutlined style={{ color: '#1890ff' }} />;
                    break;
                  case 'Warranty':
                    color = 'orange';
                    icon = <CheckCircleOutlined style={{ color: '#fa8c16' }} />;
                    break;
                }
                return (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {icon}
                    <Tag color={color}>{activityType}</Tag>
                  </div>
                );
              },
            },
            {
              title: 'CPID',
              dataIndex: 'cpid',
              key: 'cpid',
              filters: [
                { text: 'CP001', value: 'CP001' },
                { text: 'CP002', value: 'CP002' },
                { text: 'CP003', value: 'CP003' },
                { text: 'CP004', value: 'CP004' },
                { text: 'CP005', value: 'CP005' },
                { text: 'Multiple', value: 'Multiple' },
              ],
              onFilter: (value, record) => record.cpid === value,
              filterSearch: true,
            },
            {
              title: 'Charger',
              dataIndex: 'charger',
              key: 'charger',
              filters: [
                { text: 'ABB Terra AC', value: 'ABB Terra AC' },
                { text: 'Tesla Supercharger', value: 'Tesla Supercharger' },
                { text: 'ABB Terra 184', value: 'ABB Terra 184' },
                { text: 'ChargePoint Express', value: 'ChargePoint Express' },
                { text: 'EVBox Fast', value: 'EVBox Fast' },
                { text: 'Multiple Chargers', value: 'Multiple Chargers' },
              ],
              onFilter: (value, record) => record.charger === value,
              filterSearch: true,
            },
            {
              title: 'Description',
              dataIndex: 'description',
              key: 'description',
              filters: [
                { text: 'Completed', value: 'Completed' },
                { text: 'Scheduled', value: 'Scheduled' },
                { text: 'Installed', value: 'Installed' },
                { text: 'Processed', value: 'Processed' },
                { text: 'Renewed', value: 'Renewed' },
              ],
              onFilter: (value, record) => record.description.includes(String(value)),
              filterSearch: true,
            },
            {
              title: 'Location',
              dataIndex: 'location',
              key: 'location',
              filters: [
                { text: 'Downtown Station', value: 'Downtown Station' },
                { text: 'Business Park Station', value: 'Business Park Station' },
                { text: 'Airport Station', value: 'Airport Station' },
                { text: 'All Stations', value: 'All Stations' },
              ],
              onFilter: (value, record) => record.location === value,
              filterSearch: true,
            },
            {
              title: 'Date',
              dataIndex: 'date',
              key: 'date',
              filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
                <div style={{ padding: 8 }}>
                  <DatePicker
                    style={{ width: 200, marginBottom: 8, display: 'block' }}
                    placeholder="Select date"
                    value={selectedKeys[0] ? dayjs(selectedKeys[0] as string) : null}
                    onChange={(date) => {
                      setSelectedKeys(date ? [date.format('YYYY-MM-DD')] : []);
                    }}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button
                      type="primary"
                      size="small"
                      onClick={() => confirm()}
                      style={{ width: 90 }}
                    >
                      Filter
                    </Button>
                    <Button
                      size="small"
                      onClick={() => {
                        clearFilters?.();
                        confirm();
                      }}
                      style={{ width: 90 }}
                    >
                      Reset
                    </Button>
                  </div>
                </div>
              ),
              onFilter: (value, record) => {
                // Convert relative dates to actual dates for filtering
                const now = dayjs();
                let recordDate = now;
                
                if (record.date.includes('hours ago')) {
                  const hours = parseInt(record.date.match(/\d+/)?.[0] || '0');
                  recordDate = now.subtract(hours, 'hour');
                } else if (record.date.includes('day ago')) {
                  const days = parseInt(record.date.match(/\d+/)?.[0] || '0');
                  recordDate = now.subtract(days, 'day');
                } else if (record.date.includes('week ago')) {
                  const weeks = parseInt(record.date.match(/\d+/)?.[0] || '0');
                  recordDate = now.subtract(weeks, 'week');
                }
                
                return recordDate.format('YYYY-MM-DD') === value;
              },
              filterSearch: true,
            },
          ]}
          dataSource={activityData}
          pagination={{ pageSize: 10 }}
          rowKey="key"
          scroll={{ x: 'max-content' }}
          size="small"
        />
      </Modal>

    </div>
  );
};

export default ClientDetail;

