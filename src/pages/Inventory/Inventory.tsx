import React, { useState, useMemo, useEffect } from 'react';
import { Button, Table, Tag, Tree, Input, InputNumber, Breadcrumb, Tabs, TreeSelect, Card, Select, Slider, Modal, Form, message, Space, DatePicker, Upload, Badge, Tooltip, Popover, Typography, Checkbox, Dropdown, Radio } from 'antd';
import { SearchableFilter, type SearchableFilterGroup } from '../../components/SearchableFilter/SearchableFilter';
import dayjs from 'dayjs';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faPlus, faDownload, faHome, faEdit, faXmark, faInbox, faBell, faCheck, faCaretDown, faHistory, faLock, faUnlock, faUserShield } from '@fortawesome/free-solid-svg-icons';
import type { ColumnsType } from 'antd/es/table';
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
import { colors } from '../../styles/theme';
import { inventoryStore } from '../../utils/inventoryStore';
import './Inventory.css';

// Warranty Filter Component
const WarrantyFilterDropdown: React.FC<{
  setSelectedKeys: (keys: any[]) => void;
  selectedKeys: any[];
  confirm: () => void;
  clearFilters?: () => void;
}> = ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => {
  const [warrantyType, setWarrantyType] = useState<'all' | 'warranty' | 'amc'>('all');
  const [dateRange, setDateRange] = useState<[number, number]>([0, 100]);

  const handleFilter = () => {
    setSelectedKeys([{ warrantyType, dateRange } as any]);
    confirm();
  };

  const handleReset = () => {
    setWarrantyType('all');
    setDateRange([0, 100]);
    if (clearFilters) clearFilters();
    confirm();
  };

  return (
    <div style={{ padding: 16, width: 300 }}>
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
        <Slider
          range
          min={0}
          max={100}
          value={dateRange}
          onChange={(value) => setDateRange(value as [number, number])}
          marks={{
            0: '2025',
            25: '2026',
            50: '2027',
            75: '2028',
            100: '2029'
          }}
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

interface ChargerData {
  key: string;
  serialNumber: string;
  invoiceNumber: string;
  cpId: string;
  station: string;
  make: string;
  model: string;
  type: 'AC' | 'DC';
  power: string;
  connectors: number;
  ownership: 'Company Owned' | 'Client Owned';
  warrantyExpiration: string;
  status: 'Operational' | 'Faulted' | 'Waiting for Replacement' | 'Requested' | 'Assigned' | 'Approved' | 'Rejected';
  amcDate?: string;
  eta?: string;
  destinationWarehouse?: string;
  accessories?: string;
  installationDate?: string;
  codiceComessa?: string;
  projectName?: string;
  projectStatus?: string;
  quantity?: number;
  requestedBy?: string;
  requestedTo?: string;
  requestedTime?: string;
  chargerCustomFields?: string;
  projectSignatureDate?: string;
  requestEditHistory?: Array<{ make: string, model: string, power: string, timestamp: string }>;
}

interface WarehouseData {
  key: string;
  serialNumber: string;
  invoiceNumber: string;
  cpId: string;
  station: string;
  make: string;
  model: string;
  type: 'AC' | 'DC';
  power: string;
  connectors: number;
  ownership: 'Company Owned' | 'Client Owned';
  warrantyExpiration: string;
  status: 'Operational' | 'Faulted' | 'Waiting for Replacement' | 'New';
  warehouseLocation: string;
  purchaseDate: string;
  eta?: string;
  destinationWarehouse?: string;
  accessories?: string;
  installationDate?: string;
  codiceComessa?: string;
}

interface ClientChargerData {
  key: string;
  serialNumber: string;
  invoiceNumber: string;
  cpId: string;
  station: string;
  make: string;
  model: string;
  type: 'AC' | 'DC';
  power: string;
  connectors: number;
  ownership: 'Client Owned';
  operations: 'Company' | 'Client';
  soldBy: 'Company' | '3rd party';
  warrantyExpiration: string;
  warrantyType: 'Warranty' | 'AMC';
  status: 'Operational' | 'Faulted' | 'Waiting for Replacement';
  eta?: string;
  destinationWarehouse?: string;
  accessories?: string;
  installationDate?: string;
  codiceComessa?: string;
  amcDate?: string;
}

interface ChargerRequestNotification {
  id: string;
  projectName: string;
  requestedChargerModel: string;
  cpid: string;
}

const renderSNHistoryPopover = (originalSN: string) => {
  const history = inventoryStore.getSNEditRecord(originalSN);
  if (!history) return <div style={{ padding: 8 }}>No history available</div>;
  
  const oldSNs = history.previousValues && history.previousValues.length > 0 
    ? history.previousValues 
    : [history.originalSN];
  
  return (
    <div style={{ maxWidth: 250, padding: 4 }}>
      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: '#262626' }}>
        Previous Serial Numbers
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {oldSNs.map((sn, idx) => (
          <div key={idx} style={{ fontSize: 13, color: '#666', fontFamily: 'IBM Plex Mono' }}>
            • {sn}
          </div>
        ))}
      </div>
    </div>
  );
};
const MetricButton: React.FC<{
  label: string;
  value: number | string;
  color: string;
  activeBgColor: string;
  isActive: boolean;
  onClick: (isActive: boolean) => void;
  isLarge?: boolean;
  labelSize?: number;
  valueSize?: number;
}> = ({ label, value, color, activeBgColor, isActive, onClick, isLarge, labelSize, valueSize }) => {
  const [isHovered, setIsHovered] = React.useState(false);
  
  return (
    <div
      className="inventory-metric-button"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isLarge ? 12 : 6,
        cursor: 'pointer',
        padding: '3px 8px',
        borderRadius: '6px',
        backgroundColor: isActive ? activeBgColor : (isHovered ? activeBgColor + '80' : 'transparent'),
        transition: 'all 0.2s',
        userSelect: 'none',
      }}
      onClick={() => onClick(isActive)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={{ fontSize: labelSize || (isLarge ? 16 : 13), color: color, fontWeight: isLarge ? 600 : 500 }}>
        {label}
      </div>
      <div style={{ fontSize: valueSize || (isLarge ? 36 : 18), color: color, fontWeight: 'bold', lineHeight: 1 }}>
        {value}
      </div>
    </div>
  );
};

const Inventory: React.FC = () => {
  const { Text } = Typography;
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState('network');
  const [cardFilter, setCardFilter] = useState<{ key: string, value: string } | null>(null);
  const [tableFilters, setTableFilters] = useState<{
    station?: string | string[];
    makeModel?: string | string[];
    typePower?: string | string[];
    ownership?: string | string[];
    status?: string | string[];
  }>({});
  const [isRequestPopoverOpen, setIsRequestPopoverOpen] = useState(false);
  const [hiddenRequestIds, setHiddenRequestIds] = useState<string[]>([]);
  const [isExportModalVisible, setIsExportModalVisible] = useState(false);
  const [exportFields, setExportFields] = useState({
    forecastDates: false,
    stationCustomFields: false,
    projectCustomFields: false,
    chargerCustomFields: false
  });
  const [isSerialModalVisible, setIsSerialModalVisible] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ChargerRequestNotification | null>(null);
  const [selectedSerial, setSelectedSerial] = useState<string | null>(null);
  const [isSwappingModel, setIsSwappingModel] = useState<boolean>(false);
  const [swapReason, setSwapReason] = useState<string>('');

  useEffect(() => {
    // Seed some example edits for demonstration
    if (inventoryStore.getOriginalSN('BB78421C6D9999') === 'BB78421C6D9999') {
      inventoryStore.addSNEdit('BB78421C6D4408', 'BB78421C6D9999', 'System Admin', 'Replaced faulty module');
    }
    if (inventoryStore.getOriginalSN('BB78421C6D8888') === 'BB78421C6D8888') {
      inventoryStore.addSNEdit('BB78421C6D4409', 'BB78421C6D8888', 'Station Manager', 'Upgraded hardware board');
    }
  }, []);

  const handleOpenSerialModal = (request: ChargerRequestNotification) => {
    setSelectedRequest(request);
    setSelectedSerial(null);
    setIsSwappingModel(false);
    setSwapReason('');
    setIsSerialModalVisible(true);
    setIsRequestPopoverOpen(false);
  };

  const handleConfirmSerial = () => {
    if (!selectedSerial || !selectedRequest) {
      message.warning('Please select a serial number');
      return;
    }

    // Process acceptance
    setHiddenRequestIds(prev => [...prev, selectedRequest.id]);
    message.success(`Charger request for ${selectedRequest.projectName} approved with serial ${selectedSerial}`);
    setIsSerialModalVisible(false);
    setSelectedRequest(null);
    setSelectedSerial(null);
    setIsSwappingModel(false);
    setSwapReason('');
  };

  // Handle table filter changes
  const handleTableFilterChange = (filters: any) => {
    const newTableFilters: any = {};

    Object.keys(filters).forEach(key => {
      if (filters[key] && filters[key].length > 0) {
        if (key === 'oemModel') {
          newTableFilters.makeModel = filters[key];
        } else if (key === 'typePower') {
          newTableFilters.typePower = filters[key];
        } else {
          newTableFilters[key] = filters[key];
        }
      }
    });

    setTableFilters(newTableFilters);
  };

  // Modal states
  const [isWarehouseModalOpen, setIsWarehouseModalOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isMoveToClientModalOpen, setIsMoveToClientModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCharger, setEditingCharger] = useState<ChargerData | null>(null);
  const [warehouseForm] = Form.useForm();
  const [clientForm] = Form.useForm();
  const [moveToClientForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Client options for dropdown
  const clientOptions = [
    { value: 'client1', label: 'TechCorp Solutions' },
    { value: 'client2', label: 'Green Energy Ltd' },
    { value: 'client3', label: 'Urban Mobility Inc' },
    { value: 'client4', label: 'Smart City Corp' },
    { value: 'client5', label: 'Future Transport Co' },
    { value: 'client6', label: 'EcoCharge Systems' },
    { value: 'client7', label: 'Metro Electric' },
    { value: 'client8', label: 'City Power Solutions' }
  ];

  // Charger options for edit modal
  const chargerOptions = [
    {
      label: 'ABB Terra 44',
      value: 'ABB_Terra44_DC',
      category: 'Charger',
      make: 'ABB',
      model: 'Terra 44',
      serial: 'HFHEI124232',
      type: 'DC',
      warrantyPeriod: 24,
      isOutOfWarranty: false
    },
    {
      label: 'ABB Terra 7',
      value: 'ABB_Terra7_AC',
      category: 'Charger',
      make: 'ABB',
      model: 'Terra 7',
      serial: 'ASD-0232D',
      type: 'AC',
      warrantyPeriod: 12,
      isOutOfWarranty: false
    },
    {
      label: 'Siemens Tera',
      value: 'Siemens_Tera_DC',
      category: 'Charger',
      make: 'Siemens',
      model: 'Tera',
      serial: 'ASD-0233D',
      type: 'DC',
      warrantyPeriod: 18,
      isOutOfWarranty: false
    },
    {
      label: 'Tesla Terra',
      value: 'Tesla_Terra_DC',
      category: 'Charger',
      make: 'Tesla',
      model: 'Terra',
      serial: 'ASD-0234D',
      type: 'DC',
      warrantyPeriod: 36,
      isOutOfWarranty: false
    },
    {
      label: 'ABB Tera',
      value: 'ABB_Tera_AC',
      category: 'Charger',
      make: 'ABB',
      model: 'Tera',
      serial: 'ASD-0235D',
      type: 'AC',
      warrantyPeriod: 24,
      isOutOfWarranty: false
    }
  ];

  // Mock data for Network Chargers
  const staticNetworkChargersData: ChargerData[] = [
    {
      key: '1',
      serialNumber: 'BB78421C6D4408',
      invoiceNumber: 'BB/25-26/072',
      cpId: 'CP001',
      station: 'Station A',
      make: 'BrightBlu',
      model: 'Jolt 22',
      type: 'AC',
      power: '22 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2025-12-31',
      status: 'Operational',
      amcDate: '2026-03-15',
      eta: '2026-08-15',
      destinationWarehouse: 'North Distribution Center',
      accessories: 'Cables, Mounting Kit',
      installationDate: '2024-05-12',
      codiceComessa: 'OP-49201-A'
    },
    {
      key: '2',
      serialNumber: 'BB78421C6D4409',
      invoiceNumber: 'BB/25-26/073',
      cpId: 'CP002',
      station: 'Station B',
      make: 'ABB',
      model: 'Terra 44',
      type: 'DC',
      power: '44 kW',
      connectors: 1,
      ownership: 'Client Owned',
      warrantyExpiration: '2026-06-30',
      status: 'Operational',
      eta: '2026-09-01',
      destinationWarehouse: 'Main Warehouse - Downtown',
      accessories: 'RFID Cards',
      installationDate: '2025-01-20',
      codiceComessa: 'OP-49201-B'
    },
    {
      key: '3',
      serialNumber: 'BB78421C6D4410',
      invoiceNumber: 'BB/25-26/074',
      cpId: 'CP003',
      station: 'Station C',
      make: 'BrightBlu',
      model: 'Jolt 22',
      type: 'AC',
      power: '22 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2025-12-31',
      status: 'Waiting for Replacement',
      amcDate: '2026-02-20',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '4',
      serialNumber: 'BB78421C6D4414',
      invoiceNumber: 'BB/25-26/078',
      cpId: 'CP007',
      station: 'Station D',
      make: 'ABB',
      model: 'Terra 184',
      type: 'DC',
      power: '184 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2026-12-31',
      status: 'Operational',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '5',
      serialNumber: 'BB78421C6D4415',
      invoiceNumber: 'BB/25-26/079',
      cpId: 'CP008',
      station: 'Station E',
      make: 'BrightBlu',
      model: 'Jolt 50',
      type: 'AC',
      power: '50 kW',
      connectors: 3,
      ownership: 'Client Owned',
      warrantyExpiration: '2025-08-15',
      status: 'Faulted',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '6',
      serialNumber: 'BB78421C6D4416',
      invoiceNumber: 'BB/25-26/080',
      cpId: 'CP009',
      station: 'Station F',
      make: 'ABB',
      model: 'Terra 60',
      type: 'DC',
      power: '60 kW',
      connectors: 1,
      ownership: 'Company Owned',
      warrantyExpiration: '2026-03-20',
      status: 'Waiting for Replacement',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '7',
      serialNumber: 'BB78421C6D4417',
      invoiceNumber: 'BB/25-26/081',
      cpId: 'CP010',
      station: 'Station G',
      make: 'BrightBlu',
      model: 'Jolt 30',
      type: 'AC',
      power: '30 kW',
      connectors: 2,
      ownership: 'Client Owned',
      warrantyExpiration: '2025-11-30',
      status: 'Operational',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '8',
      serialNumber: 'BB78421C6D4418',
      invoiceNumber: 'BB/25-26/082',
      cpId: 'CP011',
      station: 'Station H',
      make: 'ABB',
      model: 'Terra 90',
      type: 'DC',
      power: '90 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2026-09-15',
      status: 'Waiting for Replacement',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '9',
      serialNumber: 'BB78421C6D4430',
      invoiceNumber: 'BB/25-26/088',
      cpId: 'CP017',
      station: 'Station I',
      make: 'ABB',
      model: 'Terra 250',
      type: 'DC',
      power: '250 kW',
      connectors: 2,
      ownership: 'Client Owned',
      warrantyExpiration: '2026-05-15',
      status: 'Operational',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '10',
      serialNumber: 'BB78421C6D4431',
      invoiceNumber: 'BB/25-26/089',
      cpId: 'CP018',
      station: 'Station J',
      make: 'BrightBlu',
      model: 'Jolt 55',
      type: 'AC',
      power: '55 kW',
      connectors: 3,
      ownership: 'Company Owned',
      warrantyExpiration: '2025-07-20',
      status: 'Faulted',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '11',
      serialNumber: 'BB78421C6D4432',
      invoiceNumber: 'BB/25-26/090',
      cpId: 'CP019',
      station: 'Station K',
      make: 'ABB',
      model: 'Terra 110',
      type: 'DC',
      power: '110 kW',
      connectors: 1,
      ownership: 'Client Owned',
      warrantyExpiration: '2026-02-28',
      status: 'Operational',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '12',
      serialNumber: 'BB78421C6D4433',
      invoiceNumber: 'BB/25-26/091',
      cpId: 'CP020',
      station: 'Station L',
      make: 'BrightBlu',
      model: 'Jolt 38',
      type: 'AC',
      power: '38 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2025-10-10',
      status: 'Waiting for Replacement',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '13',
      serialNumber: 'BB78421C6D4434',
      invoiceNumber: 'BB/25-26/092',
      cpId: 'CP021',
      station: 'Station M',
      make: 'ABB',
      model: 'Terra 180',
      type: 'DC',
      power: '180 kW',
      connectors: 2,
      ownership: 'Client Owned',
      warrantyExpiration: '2026-08-30',
      status: 'Waiting for Replacement',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '14',
      serialNumber: 'BB78421C6D4435',
      invoiceNumber: 'BB/25-26/093',
      cpId: 'CP022',
      station: 'Station N',
      make: 'BrightBlu',
      model: 'Jolt 42',
      type: 'AC',
      power: '42 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2025-11-25',
      status: 'Operational',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '15',
      serialNumber: 'BB78421C6D4436',
      invoiceNumber: 'BB/25-26/094',
      cpId: 'CP023',
      station: 'Station O',
      make: 'ABB',
      model: 'Terra 95',
      type: 'DC',
      power: '95 kW',
      connectors: 1,
      ownership: 'Client Owned',
      warrantyExpiration: '2026-01-15',
      status: 'Operational',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    }
  ];

  // Mock data for Warehouse
  const staticWarehouseData: WarehouseData[] = [
    {
      key: '1',
      serialNumber: 'BB78421C6D4411',
      invoiceNumber: 'BB/25-26/075',
      cpId: 'CP004',
      station: 'Warehouse A',
      make: 'BrightBlu',
      model: 'Jolt 22',
      type: 'AC',
      power: '22 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2025-12-31',
      status: 'New',
      warehouseLocation: 'Main Warehouse',
      purchaseDate: '2024-01-15'
    },
    {
      key: '2',
      serialNumber: 'BB78421C6D4412',
      invoiceNumber: 'BB/25-26/076',
      cpId: 'CP005',
      station: 'Warehouse B',
      make: 'ABB',
      model: 'Terra 44',
      type: 'DC',
      power: '44 kW',
      connectors: 1,
      ownership: 'Company Owned',
      warrantyExpiration: '2026-06-30',
      status: 'New',
      warehouseLocation: 'Regional Hub',
      purchaseDate: '2024-02-20'
    },
    {
      key: '3',
      serialNumber: 'BB78421C6D4413',
      invoiceNumber: 'BB/25-26/077',
      cpId: 'CP006',
      station: 'Warehouse C',
      make: 'BrightBlu',
      model: 'Jolt 22',
      type: 'AC',
      power: '22 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2025-12-31',
      status: 'New',
      warehouseLocation: 'Secondary Storage',
      purchaseDate: '2024-03-10'
    },
    {
      key: '4',
      serialNumber: 'BB78421C6D4419',
      invoiceNumber: 'BB/25-26/083',
      cpId: 'CP012',
      station: 'Warehouse D',
      make: 'ABB',
      model: 'Terra 120',
      type: 'DC',
      power: '120 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2026-07-15',
      status: 'New',
      warehouseLocation: 'Main Warehouse',
      purchaseDate: '2024-04-05'
    },
    {
      key: '5',
      serialNumber: 'BB78421C6D4420',
      invoiceNumber: 'BB/25-26/084',
      cpId: 'CP013',
      station: 'Warehouse E',
      make: 'BrightBlu',
      model: 'Jolt 40',
      type: 'AC',
      power: '40 kW',
      connectors: 3,
      ownership: 'Company Owned',
      warrantyExpiration: '2025-10-20',
      status: 'New',
      warehouseLocation: 'Regional Hub',
      purchaseDate: '2024-05-12'
    },
    {
      key: '6',
      serialNumber: 'BB78421C6D4421',
      invoiceNumber: 'BB/25-26/085',
      cpId: 'CP014',
      station: 'Warehouse F',
      make: 'ABB',
      model: 'Terra 80',
      type: 'DC',
      power: '80 kW',
      connectors: 1,
      ownership: 'Company Owned',
      warrantyExpiration: '2026-01-10',
      status: 'New',
      warehouseLocation: 'Secondary Storage',
      purchaseDate: '2024-06-18'
    },
    {
      key: '7',
      serialNumber: 'BB78421C6D4422',
      invoiceNumber: 'BB/25-26/086',
      cpId: 'CP015',
      station: 'Warehouse G',
      make: 'BrightBlu',
      model: 'Jolt 25',
      type: 'AC',
      power: '25 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2025-09-30',
      status: 'New',
      warehouseLocation: 'Main Warehouse',
      purchaseDate: '2024-07-25'
    },
    {
      key: '8',
      serialNumber: 'BB78421C6D4423',
      invoiceNumber: 'BB/25-26/087',
      cpId: 'CP016',
      station: 'Warehouse H',
      make: 'ABB',
      model: 'Terra 150',
      type: 'DC',
      power: '150 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2026-11-25',
      status: 'New',
      warehouseLocation: 'Regional Hub',
      purchaseDate: '2024-08-30'
    },
    {
      key: '9',
      serialNumber: 'BB78421C6D4437',
      invoiceNumber: 'BB/25-26/095',
      cpId: 'CP024',
      station: 'Warehouse I',
      make: 'BrightBlu',
      model: 'Jolt 32',
      type: 'AC',
      power: '32 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2025-12-05',
      status: 'New',
      warehouseLocation: 'Main Warehouse',
      purchaseDate: '2024-09-14'
    },
    {
      key: '10',
      serialNumber: 'BB78421C6D4438',
      invoiceNumber: 'BB/25-26/096',
      cpId: 'CP025',
      station: 'Warehouse J',
      make: 'ABB',
      model: 'Terra 130',
      type: 'DC',
      power: '130 kW',
      connectors: 1,
      ownership: 'Company Owned',
      warrantyExpiration: '2026-04-20',
      status: 'New',
      warehouseLocation: 'Secondary Storage',
      purchaseDate: '2024-10-22'
    },
    {
      key: '11',
      serialNumber: 'BB78421C6D4439',
      invoiceNumber: 'BB/25-26/097',
      cpId: 'CP026',
      station: 'Warehouse K',
      make: 'BrightBlu',
      model: 'Jolt 48',
      type: 'AC',
      power: '48 kW',
      connectors: 3,
      ownership: 'Company Owned',
      warrantyExpiration: '2025-08-30',
      status: 'New',
      warehouseLocation: 'Regional Hub',
      purchaseDate: '2024-11-08'
    },
    {
      key: '12',
      serialNumber: 'BB78421C6D4440',
      invoiceNumber: 'BB/25-26/098',
      cpId: 'CP027',
      station: 'Warehouse L',
      make: 'ABB',
      model: 'Terra 160',
      type: 'DC',
      power: '160 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2026-10-15',
      status: 'New',
      warehouseLocation: 'Main Warehouse',
      purchaseDate: '2024-12-03'
    },
    {
      key: '13',
      serialNumber: 'BB78421C6D4441',
      invoiceNumber: 'BB/25-26/099',
      cpId: 'CP028',
      station: 'Warehouse M',
      make: 'BrightBlu',
      model: 'Jolt 36',
      type: 'AC',
      power: '36 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2025-09-25',
      status: 'New',
      warehouseLocation: 'Secondary Storage',
      purchaseDate: '2025-01-11'
    },
    {
      key: '14',
      serialNumber: 'BB78421C6D4442',
      invoiceNumber: 'BB/25-26/100',
      cpId: 'CP029',
      station: 'Warehouse N',
      make: 'ABB',
      model: 'Terra 85',
      type: 'DC',
      power: '85 kW',
      connectors: 1,
      ownership: 'Company Owned',
      warrantyExpiration: '2026-03-10',
      status: 'New',
      warehouseLocation: 'Regional Hub',
      purchaseDate: '2025-02-28'
    },
    {
      key: '15',
      serialNumber: 'BB78421C6D4443',
      invoiceNumber: 'BB/25-26/101',
      cpId: 'CP030',
      station: 'Warehouse O',
      make: 'BrightBlu',
      model: 'Jolt 52',
      type: 'AC',
      power: '52 kW',
      connectors: 2,
      ownership: 'Company Owned',
      warrantyExpiration: '2025-06-15',
      status: 'New',
      warehouseLocation: 'Main Warehouse',
      purchaseDate: '2025-03-15'
    }
  ];

  // Mock data for Client Chargers
  const staticClientChargersData: ClientChargerData[] = [
    {
      key: '1',
      serialNumber: 'BB78421C6D4408',
      invoiceNumber: 'BB/25-26/072',
      cpId: 'CP001',
      station: 'Client Site A',
      make: 'BrightBlu',
      model: 'Jolt 22',
      type: 'AC',
      power: '22 kW',
      connectors: 2,
      ownership: 'Client Owned',
      operations: 'Company',
      soldBy: 'Company',
      warrantyExpiration: '2025-12-31',
      warrantyType: 'Warranty',
      status: 'Operational',
      amcDate: '2026-06-15',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '2',
      serialNumber: 'BB78421C6D4409',
      invoiceNumber: 'BB/25-26/073',
      cpId: 'CP002',
      station: 'Client Site B',
      make: 'ABB',
      model: 'Terra 44',
      type: 'DC',
      power: '44 kW',
      connectors: 1,
      ownership: 'Client Owned',
      operations: 'Client',
      soldBy: '3rd party',
      warrantyExpiration: '2026-06-30',
      warrantyType: 'AMC',
      status: 'Operational',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '3',
      serialNumber: 'BB78421C6D4410',
      invoiceNumber: 'BB/25-26/074',
      cpId: 'CP003',
      station: 'Client Site C',
      make: 'BrightBlu',
      model: 'Jolt 22',
      type: 'AC',
      power: '22 kW',
      connectors: 2,
      ownership: 'Client Owned',
      operations: 'Company',
      soldBy: 'Company',
      warrantyExpiration: '2025-12-31',
      warrantyType: 'Warranty',
      status: 'Waiting for Replacement',
      amcDate: '2026-08-20',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '4',
      serialNumber: 'BB78421C6D4424',
      invoiceNumber: 'BB/25-26/078',
      cpId: 'CP007',
      station: 'Client Site D',
      make: 'BrightBlu',
      model: 'Jolt 35',
      type: 'AC',
      power: '35 kW',
      connectors: 2,
      ownership: 'Client Owned',
      operations: 'Client',
      soldBy: '3rd party',
      warrantyExpiration: '2026-12-31',
      warrantyType: 'AMC',
      status: 'Operational',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '5',
      serialNumber: 'BB78421C6D4425',
      invoiceNumber: 'BB/25-26/079',
      cpId: 'CP008',
      station: 'Client Site E',
      make: 'ABB',
      model: 'Terra 75',
      type: 'DC',
      power: '75 kW',
      connectors: 2,
      ownership: 'Client Owned',
      operations: 'Company',
      soldBy: 'Company',
      warrantyExpiration: '2025-08-15',
      warrantyType: 'Warranty',
      status: 'Waiting for Replacement',
      amcDate: '2025-12-10',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '6',
      serialNumber: 'BB78421C6D4426',
      invoiceNumber: 'BB/25-26/080',
      cpId: 'CP009',
      station: 'Client Site F',
      make: 'BrightBlu',
      model: 'Jolt 28',
      type: 'AC',
      power: '28 kW',
      connectors: 3,
      ownership: 'Client Owned',
      operations: 'Client',
      soldBy: '3rd party',
      warrantyExpiration: '2026-03-20',
      warrantyType: 'AMC',
      status: 'Operational',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '7',
      serialNumber: 'BB78421C6D4427',
      invoiceNumber: 'BB/25-26/081',
      cpId: 'CP010',
      station: 'Client Site G',
      make: 'ABB',
      model: 'Terra 100',
      type: 'DC',
      power: '100 kW',
      connectors: 1,
      ownership: 'Client Owned',
      operations: 'Company',
      soldBy: 'Company',
      warrantyExpiration: '2025-11-30',
      warrantyType: 'Warranty',
      status: 'Waiting for Replacement',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '8',
      serialNumber: 'BB78421C6D4428',
      invoiceNumber: 'BB/25-26/082',
      cpId: 'CP011',
      station: 'Client Site H',
      make: 'BrightBlu',
      model: 'Jolt 45',
      type: 'AC',
      power: '45 kW',
      connectors: 2,
      ownership: 'Client Owned',
      operations: 'Client',
      soldBy: '3rd party',
      warrantyExpiration: '2026-09-15',
      warrantyType: 'AMC',
      status: 'Operational',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '9',
      serialNumber: 'BB78421C6D4444',
      invoiceNumber: 'BB/25-26/088',
      cpId: 'CP017',
      station: 'Client Site I',
      make: 'ABB',
      model: 'Terra 125',
      type: 'DC',
      power: '125 kW',
      connectors: 2,
      ownership: 'Client Owned',
      operations: 'Company',
      soldBy: 'Company',
      warrantyExpiration: '2026-05-15',
      warrantyType: 'Warranty',
      status: 'Operational',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '10',
      serialNumber: 'BB78421C6D4445',
      invoiceNumber: 'BB/25-26/089',
      cpId: 'CP018',
      station: 'Client Site J',
      make: 'BrightBlu',
      model: 'Jolt 33',
      type: 'AC',
      power: '33 kW',
      connectors: 2,
      ownership: 'Client Owned',
      operations: 'Client',
      soldBy: '3rd party',
      warrantyExpiration: '2025-07-20',
      warrantyType: 'AMC',
      status: 'Waiting for Replacement',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '11',
      serialNumber: 'BB78421C6D4446',
      invoiceNumber: 'BB/25-26/090',
      cpId: 'CP019',
      station: 'Client Site K',
      make: 'ABB',
      model: 'Terra 140',
      type: 'DC',
      power: '140 kW',
      connectors: 1,
      ownership: 'Client Owned',
      operations: 'Company',
      soldBy: 'Company',
      warrantyExpiration: '2026-02-28',
      warrantyType: 'Warranty',
      status: 'Operational',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '12',
      serialNumber: 'BB78421C6D4447',
      invoiceNumber: 'BB/25-26/091',
      cpId: 'CP020',
      station: 'Client Site L',
      make: 'BrightBlu',
      model: 'Jolt 58',
      type: 'AC',
      power: '58 kW',
      connectors: 3,
      ownership: 'Client Owned',
      operations: 'Client',
      soldBy: 'Company',
      warrantyExpiration: '2025-10-10',
      warrantyType: 'Warranty',
      status: 'Waiting for Replacement',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '13',
      serialNumber: 'BB78421C6D4448',
      invoiceNumber: 'BB/25-26/092',
      cpId: 'CP021',
      station: 'Client Site M',
      make: 'ABB',
      model: 'Terra 175',
      type: 'DC',
      power: '175 kW',
      connectors: 2,
      ownership: 'Client Owned',
      operations: 'Company',
      soldBy: 'Company',
      warrantyExpiration: '2026-08-30',
      warrantyType: 'Warranty',
      status: 'Operational',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '14',
      serialNumber: 'BB78421C6D4449',
      invoiceNumber: 'BB/25-26/093',
      cpId: 'CP022',
      station: 'Client Site N',
      make: 'BrightBlu',
      model: 'Jolt 40',
      type: 'AC',
      power: '40 kW',
      connectors: 2,
      ownership: 'Client Owned',
      operations: 'Client',
      soldBy: 'Company',
      warrantyExpiration: '2025-11-25',
      warrantyType: 'Warranty',
      status: 'Operational',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    },
    {
      key: '15',
      serialNumber: 'BB78421C6D4450',
      invoiceNumber: 'BB/25-26/094',
      cpId: 'CP023',
      station: 'Client Site O',
      make: 'ABB',
      model: 'Terra 220',
      type: 'DC',
      power: '220 kW',
      connectors: 2,
      ownership: 'Client Owned',
      operations: 'Company',
      soldBy: 'Company',
      warrantyExpiration: '2026-01-15',
      warrantyType: 'Warranty',
      status: 'Waiting for Replacement',
      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'
    }
  ];

  // React states initialized by merging mock data with persistent custom store mappings
  const [networkChargersData, setNetworkChargersData] = useState<ChargerData[]>(() =>
    staticNetworkChargersData.map(item => ({
      ...item,
      serialNumber: inventoryStore.getCurrentSN(item.serialNumber)
    }))
  );

  const [warehouseData, setWarehouseData] = useState<WarehouseData[]>(() =>
    staticWarehouseData.map(item => ({
      ...item,
      serialNumber: inventoryStore.getCurrentSN(item.serialNumber)
    }))
  );

  const [clientChargersData, setClientChargersData] = useState<ClientChargerData[]>(() =>
    staticClientChargersData.map(item => ({
      ...item,
      serialNumber: inventoryStore.getCurrentSN(item.serialNumber)
    }))
  );

  const [chargerRequestsData, setChargerRequestsData] = useState<ChargerData[]>(() => {
    const projectStatuses = ['In-progress', 'Completed', 'Draft', 'In-progress', 'Draft', 'Completed'];
    const requestStatuses: Array<ChargerData['status']> = ['Requested', 'Approved', 'Assigned', 'Rejected', 'Approved', 'Requested'];
    return staticNetworkChargersData.slice(0, 6).map((item, index) => ({
      ...item,
      serialNumber: inventoryStore.getCurrentSN(item.serialNumber),
      status: requestStatuses[index % requestStatuses.length],
      source: 'request' as const,
      projectName: `Project ${String.fromCharCode(65 + index)} Expansion`,
      projectStatus: projectStatuses[index % projectStatuses.length],
      quantity: Math.floor(Math.random() * 5) + 1,
      requestedBy: index % 2 === 0 ? 'Sarah Johnson' : 'Michael Thompson',
      requestedTo: 'Warehouse Team',
      requestedTime: `2026-07-${15 + index} 10:30 AM`,
      chargerCustomFields: 'ETA, Accessories',
      projectSignatureDate: `2026-06-${10 + index}`,
      ...(index === 0 ? {
        requestEditHistory: [{
          make: 'Tesla',
          model: 'Supercharger V3',
          power: '250kW',
          timestamp: new Date().toISOString()
        }]
      } : {})
    }));
  });

  // Active Role and RBAC State - Hardcoded to 'Business Admin' to keep edit buttons working without role switcher
  const [currentRole] = useState<string>('Business Admin');

  // Edit Serial Number Modal States
  const [isSNModalOpen, setIsSNModalOpen] = useState(false);
  const [editingSNRecord, setEditingSNRecord] = useState<any>(null);
  const [snEditForm] = Form.useForm();

  // Edit Request Modal States
  const [isRequestEditModalOpen, setIsRequestEditModalOpen] = useState(false);
  const [editingRequestRecord, setEditingRequestRecord] = useState<ChargerData | null>(null);
  const [requestEditForm] = Form.useForm();

  const handleEditRequestClick = (record: ChargerData) => {
    setEditingRequestRecord(record);
    requestEditForm.resetFields();
    requestEditForm.setFieldsValue({
      make: record.make,
      model: record.model,
      power: record.power,
    });
    setIsRequestEditModalOpen(true);
  };

  const handleEditSNClick = (record: any) => {
    setEditingSNRecord(record);
    snEditForm.resetFields();
    snEditForm.setFieldsValue({
      originalSerialNumber: inventoryStore.getOriginalSN(record.serialNumber),
      newSerialNumber: record.serialNumber,
      reason: ''
    });
    setIsSNModalOpen(true);
  };

  const handleSNSave = () => {
    snEditForm.validateFields().then((values) => {
      setLoading(true);
      const originalSN = inventoryStore.getOriginalSN(editingSNRecord.serialNumber);
      const success = inventoryStore.addSNEdit(originalSN, values.newSerialNumber, currentRole, values.reason);
      
      if (success) {
        const updatedSN = values.newSerialNumber.trim();
        
        // Instantly reflect updated serials in react state
        setNetworkChargersData(prev => prev.map(item => 
          inventoryStore.getOriginalSN(item.serialNumber) === originalSN 
            ? { ...item, serialNumber: updatedSN } 
            : item
        ));
        
        setWarehouseData(prev => prev.map(item => 
          inventoryStore.getOriginalSN(item.serialNumber) === originalSN 
            ? { ...item, serialNumber: updatedSN } 
            : item
        ));
        
        setClientChargersData(prev => prev.map(item => 
          inventoryStore.getOriginalSN(item.serialNumber) === originalSN 
            ? { ...item, serialNumber: updatedSN } 
            : item
        ));
        
        message.success(`Serial number updated successfully to ${updatedSN}!`);
        setIsSNModalOpen(false);
        setEditingSNRecord(null);
      } else {
        message.error('Failed to update serial number.');
      }
      setLoading(false);
    }).catch(err => {
      console.error('Validation error', err);
    });
  };

  // Edit Legend Details History Modal States
  const [isHistoryModalVisible, setIsHistoryModalVisible] = useState(false);
  const [selectedHistorySN, setSelectedHistorySN] = useState<string | null>(null);

  const handleShowSNHistory = (serialNumber: string) => {
    const originalSN = inventoryStore.getOriginalSN(serialNumber);
    setSelectedHistorySN(originalSN);
    setIsHistoryModalVisible(true);
  };

  const editedSNsCount = useMemo(() => {
    return inventoryStore.getSNEditHistory().length;
  }, [networkChargersData, warehouseData, clientChargersData]);

  const requestNotifications = useMemo<ChargerRequestNotification[]>(() => {
    const sourceData = [
      ...networkChargersData.map(item => ({ ...item, source: 'network' as const })),
      ...clientChargersData.map(item => ({ ...item, source: 'client' as const }))
    ];

    return sourceData
      .filter(item => item.status === 'Waiting for Replacement')
      .map(item => ({
        id: `${item.source}-${item.key}`,
        projectName: item.station,
        requestedChargerModel: `${item.make} ${item.model}`,
        cpid: item.cpId
      }))
      .filter(item => !hiddenRequestIds.includes(item.id));
  }, [networkChargersData, clientChargersData, hiddenRequestIds]);

  const handleRequestAction = (requestId: string, action: 'accept' | 'reject') => {
    setHiddenRequestIds(prev => [...prev, requestId]);
    message.success(
      action === 'accept'
        ? 'Requested charger accepted successfully.'
        : 'Requested charger rejected.'
    );
  };

  const requestPopoverContent = (
    <div className="inventory-request-popover-content" style={{ width: 'min(340px, calc(100vw - 32px))', maxHeight: 400, overflowY: 'auto' }}>
      {requestNotifications.length === 0 ? (
        <div style={{ padding: '32px 16px', textAlign: 'center' }}>
          <div style={{ marginBottom: 12, color: '#d9d9d9', fontSize: '32px' }}>
            <FontAwesomeIcon icon={faInbox} />
          </div>
          <Text type="secondary" style={{ fontSize: 14 }}>
            No pending charger requests
          </Text>
        </div>
      ) : (
        requestNotifications.map(request => (
          <div key={request.id} className="request-item">
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ minWidth: 0 }}>
                <div className="request-item-projectName">
                  {request.projectName}
                </div>
                <div className="request-item-details">
                  {request.requestedChargerModel}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexShrink: 0, alignItems: 'flex-start' }}>
                <Tooltip title="Accept Request">
                  <Button
                    type="text"
                    size="small"
                    className="request-action-btn request-action-btn-accept"
                    icon={<FontAwesomeIcon icon={faCheck} />}
                    onClick={() => handleOpenSerialModal(request)}
                  />
                </Tooltip>
                <Tooltip title="Reject Request">
                  <Button
                    type="text"
                    size="small"
                    className="request-action-btn request-action-btn-reject"
                    icon={<FontAwesomeIcon icon={faXmark} />}
                    onClick={() => handleRequestAction(request.id, 'reject')}
                  />
                </Tooltip>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );

  // Build tree data for station filter
  const stationTreeData = useMemo(() => {
    const stationMap = new Map()

    const allData = [...networkChargersData, ...warehouseData, ...clientChargersData]

    allData.forEach(charger => {
      const station = charger.station
      const cpid = charger.cpId

      if (!stationMap.has(station)) {
        stationMap.set(station, {
          text: station,
          value: station,
          children: new Map()
        })
      }

      const stationNode = stationMap.get(station)

      if (!stationNode.children.has(cpid)) {
        stationNode.children.set(cpid, {
          text: cpid,
          value: `${station}-${cpid}`
        })
      }
    })

    // Convert Map to array format
    const result = Array.from(stationMap.values()).map(station => ({
      ...station,
      children: Array.from(station.children.values())
    }))

    return result
  }, [networkChargersData, warehouseData, clientChargersData])

  // Build tree data for make/model filter
  const makeModelTreeData = useMemo(() => {
    const makeMap = new Map()

    const allData = [...networkChargersData, ...warehouseData, ...clientChargersData]

    allData.forEach(charger => {
      const make = charger.make
      const model = charger.model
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

    // Convert Map to array format
    const result = Array.from(makeMap.values()).map(make => ({
      ...make,
      children: Array.from(make.children.values())
    }))

    return result
  }, [networkChargersData, warehouseData, clientChargersData])

  const makeModelFilterGroups: SearchableFilterGroup[] = useMemo(
    () =>
      makeModelTreeData.map(makeNode => ({
        label: String(makeNode.text),
        options: (makeNode.children || []).map((child: any) => ({
          label: String(child.text),
          value: String(child.value)
        }))
      })),
    [makeModelTreeData]
  )

  // Build tree data for type/power filter
  const typePowerTreeData = useMemo(() => {
    const typeMap = new Map()

    const allData = [...networkChargersData, ...warehouseData, ...clientChargersData]

    allData.forEach(charger => {
      const type = charger.type
      const power = charger.power
      const typePowerKey = `${type}_${power}`

      if (!typeMap.has(type)) {
        typeMap.set(type, {
          text: type,
          value: type,
          children: new Map()
        })
      }

      const typeNode = typeMap.get(type)

      if (!typeNode.children.has(power)) {
        typeNode.children.set(power, {
          text: power,
          value: typePowerKey
        })
      }
    })

    // Convert Map to array format
    const result = Array.from(typeMap.values()).map(type => ({
      ...type,
      children: Array.from(type.children.values())
    }))

    return result
  }, [networkChargersData, warehouseData, clientChargersData])

  // Build tree data for ownership filter
  const ownershipTreeData = useMemo(() => {
    const ownershipMap = new Map()

    const allData = [...networkChargersData, ...warehouseData, ...clientChargersData]

    allData.forEach(charger => {
      const ownership = charger.ownership
      const operations = 'operations' in charger ? charger.operations : null
      const soldBy = 'soldBy' in charger ? charger.soldBy : null

      if (!ownershipMap.has(ownership)) {
        ownershipMap.set(ownership, {
          text: ownership,
          value: ownership,
          children: []
        })
      }

      const ownershipNode = ownershipMap.get(ownership)

      if (operations && !ownershipNode.children.find((child: any) => child.value === operations)) {
        ownershipNode.children.push({
          text: operations,
          value: `${ownership}_${operations}`
        })
      }

      if (soldBy && !ownershipNode.children.find((child: any) => child.value === soldBy)) {
        ownershipNode.children.push({
          text: soldBy,
          value: `${ownership}_${soldBy}`
        })
      }
    })

    return Array.from(ownershipMap.values())
  }, [networkChargersData, warehouseData, clientChargersData])

  // Build tree data for status filter
  const statusTreeData = useMemo(() => {
    const statusMap = new Map()

    const allData = [...networkChargersData, ...warehouseData, ...clientChargersData]

    allData.forEach(charger => {
      const status = charger.status

      if (!statusMap.has(status)) {
        statusMap.set(status, {
          text: status,
          value: status
        })
      }
    })

    return Array.from(statusMap.values())
  }, [networkChargersData, warehouseData, clientChargersData])

  // Clear all filters
  const clearAllFilters = () => {
    setTableFilters({})
  }

  // Make-Model mapping for auto-population
  const makeModelMapping = {
    'ABB': ['Terra 75', 'Terra 100', 'Terra 125', 'Terra 175', 'Terra 184', 'Terra 44', 'Terra 60', 'Terra 90', 'Terra 110', 'Terra 180', 'Terra 95', 'Terra 250', 'Terra 120', 'Terra 80', 'Terra 150', 'Terra 130', 'Terra 160', 'Terra 85'],
    'BrightBlu': ['Jolt 22', 'Jolt 50', 'Jolt 30', 'Jolt 55', 'Jolt 38', 'Jolt 42', 'Jolt 25', 'Jolt 32', 'Jolt 48', 'Jolt 36', 'Jolt 52', 'Jolt 28', 'Jolt 33', 'Jolt 40', 'Jolt 45', 'Jolt 58'],
    'ChargePoint': ['CT4000', 'CT5000', 'CT6000', 'Express 250'],
    'EVBox': ['Pulsar Plus', 'BusinessLine', 'Elvi', 'Ionity'],
    'Siemens': ['VersiCharge', 'Sicharge'],
    'Tesla': ['Supercharger V3', 'Supercharger V2', 'Wall Connector'],
    'Wallbox': ['Pulsar Plus', 'Quasar'],
    'Electrify America': ['Ultra-Fast']
  };

  // Handle make selection to auto-populate models
  const handleMakeChange = (make: string, form: any) => {
    form.setFieldsValue({ model: undefined }); // Reset model when make changes
  };

  // Handle warehouse charger addition
  const handleWarehouseAdd = async () => {
    try {
      setLoading(true);
      const values = await warehouseForm.validateFields();

      // Extract charger details from selection
      const selectedCharger = chargerOptions.find(opt => opt.value === values.chargerSelection);

      if (!selectedCharger) {
        message.error('Please select a valid charger');
        return;
      }

      // Create multiple charger entries based on quantity
      const quantity = values.quantity || 1;
      const newChargers: WarehouseData[] = [];

      for (let i = 0; i < quantity; i++) {
        const newCharger: WarehouseData = {
          key: String(warehouseData.length + i + 1),
          serialNumber: `${values.serialNumber}${quantity > 1 ? `-${String(i + 1).padStart(2, '0')}` : ''}`,
          invoiceNumber: values.invoiceNumber,
          cpId: `CP${String(warehouseData.length + i + 100).padStart(3, '0')}`,
          station: 'Warehouse',
          make: selectedCharger.make,
          model: selectedCharger.model,
          type: selectedCharger.type as 'AC' | 'DC',
          power: selectedCharger.model.includes('44') ? '44 kW' : '22 kW', // Extract power from model
          connectors: selectedCharger.type === 'DC' ? 1 : 2, // DC typically has 1 connector, AC has 2
          ownership: 'Company Owned',
          warrantyExpiration: '2025-12-31', // Default value since warranty section was removed
          status: 'New',
          warehouseLocation: values.warehouseLocation,
          purchaseDate: values.purchaseDate.format('YYYY-MM-DD')
        };
        newChargers.push(newCharger);
      }

      // In a real app, you would update the state here
      message.success(`${quantity} charger${quantity > 1 ? 's' : ''} added to warehouse successfully!`);
      warehouseForm.resetFields();
      setIsWarehouseModalOpen(false);
    } catch (error) {
      console.error('Validation failed:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle client charger addition
  const handleClientAdd = async () => {
    try {
      setLoading(true);
      const values = await clientForm.validateFields();

      // Extract charger details from selection
      const selectedCharger = chargerOptions.find(opt => opt.value === values.chargerSelection);

      if (!selectedCharger) {
        message.error('Please select a valid charger');
        return;
      }

      const newCharger: ClientChargerData = {
        key: String(clientChargersData.length + 1),
        serialNumber: values.serialNumber,
        invoiceNumber: `BB/25-26/${String(clientChargersData.length + 200).padStart(3, '0')}`,
        cpId: `CP${String(clientChargersData.length + 200).padStart(3, '0')}`,
        station: `${values.clientName} Station`, // Default to client name + Station
        make: selectedCharger.make,
        model: selectedCharger.model,
        type: selectedCharger.type as 'AC' | 'DC',
        power: '22 kW', // Default value since power field was removed
        connectors: 2, // Default value since connectors field was removed
        ownership: 'Client Owned',
        operations: 'Client', // Always client operated
        soldBy: '3rd party', // Always 3rd party
        warrantyExpiration: '2025-12-31', // Default warranty expiration
        warrantyType: 'Warranty', // Default warranty type
        status: 'Operational'
      };

      // In a real app, you would update the state here
      message.success('Charger added to client inventory successfully!');
      clientForm.resetFields();
      setIsClientModalOpen(false);
    } catch (error) {
      console.error('Validation failed:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle modal cancel
  const handleModalCancel = (form: any, setIsOpen: (open: boolean) => void) => {
    form.resetFields();
    setIsOpen(false);
  };

  // Handle move to client
  const handleMoveToClient = () => {
    moveToClientForm.validateFields().then((values) => {
      setLoading(true);

      // Log the form values including the new sales date
      console.log('Move to Client form values:', {
        clientName: values.clientName,
        invoiceNumber: values.invoiceNumber,
        salesDate: values.salesDate?.format('YYYY-MM-DD'),
        amcDate: values.amcDate?.format('YYYY-MM-DD'),
        attachments: values.attachments
      });

      // Simulate API call
      setTimeout(() => {
        message.success('Charger moved to client inventory successfully!');
        moveToClientForm.resetFields();
        setIsMoveToClientModalOpen(false);
        setLoading(false);
      }, 1000);
    }).catch((errorInfo) => {
      console.log('Validation failed:', errorInfo);
    });
  };

  const handleEditCharger = (record: ChargerData) => {
    setEditingCharger(record);
    editForm.setFieldsValue({
      chargerSelection: `${record.make}_${record.model}_${record.type}`,
      serialNumber: record.serialNumber,
      cpId: record.cpId,
      station: record.station,
      ownership: record.ownership
    });
    setIsEditModalOpen(true);
  };

  const handleEditSave = () => {
    editForm.validateFields().then((values) => {
      setLoading(true);

      // Simulate API call
      setTimeout(() => {
        message.success('Charger updated successfully!');
        editForm.resetFields();
        setIsEditModalOpen(false);
        setEditingCharger(null);
        setLoading(false);
      }, 1000);
    }).catch((errorInfo) => {
      console.log('Validation failed:', errorInfo);
    });
  };


const generateDateTree = (start: string | null, end: string | null) => {
  if (!start || !end) return { treeData: [], allKeys: [] };
  let curr = dayjs(start);
  const endDay = dayjs(end);
  const yearsMap = new Map();
  const allKeys: string[] = [];
  let count = 0;
  
  while ((curr.isBefore(endDay, 'day') || curr.isSame(endDay, 'day')) && count < 2000) {
    const y = curr.format('YYYY');
    const m = curr.format('MMMM');
    const d = curr.format('DD');
    const yKey = `year-${y}`;
    const mKey = `month-${y}-${m}`;
    const dKey = curr.format('YYYY-MM-DD');

    allKeys.push(dKey);

    if (!yearsMap.has(yKey)) {
      yearsMap.set(yKey, { title: y, key: yKey, children: new Map() });
      allKeys.push(yKey);
    }
    const yearNode = yearsMap.get(yKey);

    if (!yearNode.children.has(mKey)) {
      yearNode.children.set(mKey, { title: m, key: mKey, children: [] });
      allKeys.push(mKey);
    }
    const monthNode = yearNode.children.get(mKey);

    monthNode.children.push({ title: d, key: dKey });

    curr = curr.add(1, 'day');
    count++;
  }

  const treeData: any[] = Array.from(yearsMap.values()).map((y: any) => ({
    title: y.title,
    key: y.key,
    children: Array.from(y.children.values()) as any[]
  }));

  return { treeData, allKeys };
};

const getDateFilterDropdown = ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => {
  const filterState = selectedKeys[0] || {};
  const { treeData, allKeys } = filterState.dateRange 
    ? generateDateTree(filterState.dateRange[0], filterState.dateRange[1])
    : { treeData: [], allKeys: [] };

  return (
    <div style={{ padding: 12, minWidth: 280, maxWidth: 350 }}>
      <div style={{ marginBottom: 16 }}>
        <Radio.Group 
          value={filterState.mode} 
          onChange={(e) => setSelectedKeys([{ ...filterState, mode: e.target.value, dateRange: null, checkedKeys: [] }])}
          style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
        >
          <Radio value="no-data">No Data</Radio>
          <Radio value="with-date">With Date Value</Radio>
        </Radio.Group>
      </div>
      
      {filterState.mode === 'with-date' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          <DatePicker.RangePicker 
            value={filterState.dateRange ? [dayjs(filterState.dateRange[0]), dayjs(filterState.dateRange[1])] : null} 
            onChange={(dates) => {
              if (dates) {
                const start = dates[0]?.toISOString();
                const end = dates[1]?.toISOString();
                const { allKeys } = generateDateTree(start || null, end || null);
                setSelectedKeys([{ ...filterState, dateRange: [start, end], checkedKeys: allKeys }]);
              } else {
                setSelectedKeys([{ ...filterState, dateRange: null, checkedKeys: [] }]);
              }
            }}
            style={{ width: '100%' }}
          />
          
          {treeData.length > 0 && (
            <div style={{ maxHeight: 250, overflowY: 'auto', border: '1px solid #d9d9d9', borderRadius: 4, padding: 8, marginTop: 8 }}>
              <Tree
                checkable
                treeData={treeData}
                checkedKeys={filterState.checkedKeys || allKeys}
                onCheck={(checkedKeysValue) => {
                  setSelectedKeys([{ ...filterState, checkedKeys: checkedKeysValue }]);
                }}
              />
            </div>
          )}
        </div>
      )}
      
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
        <Button onClick={() => { clearFilters?.(); confirm(); }} size="small" style={{ width: 90 }}>Reset</Button>
      </div>
    </div>
  );
};

const getDateFilterDropdownWithoutTree = ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => {
  const filterState = selectedKeys[0] || {};
  
  return (
    <div style={{ padding: 12, minWidth: 280, maxWidth: 350 }}>
      <div style={{ marginBottom: 16 }}>
        <Radio.Group 
          value={filterState.mode} 
          onChange={(e) => setSelectedKeys([{ ...filterState, mode: e.target.value, dateRange: null, checkedKeys: [] }])}
          style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
        >
          <Radio value="no-data">No Data</Radio>
          <Radio value="with-date">With Date Value</Radio>
        </Radio.Group>
      </div>
      
      {filterState.mode === 'with-date' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          <DatePicker.RangePicker 
            value={filterState.dateRange ? [dayjs(filterState.dateRange[0]), dayjs(filterState.dateRange[1])] : null} 
            onChange={(dates) => {
              if (dates) {
                const start = dates[0]?.toISOString();
                const end = dates[1]?.toISOString();
                const { allKeys } = generateDateTree(start || null, end || null);
                setSelectedKeys([{ ...filterState, dateRange: [start, end], checkedKeys: allKeys }]);
              } else {
                setSelectedKeys([{ ...filterState, dateRange: null, checkedKeys: [] }]);
              }
            }}
            style={{ width: '100%' }}
          />
        </div>
      )}
      
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
        <Button onClick={() => { clearFilters?.(); confirm(); }} size="small" style={{ width: 90 }}>Reset</Button>
      </div>
    </div>
  );
};

const getDateOnFilter = (dataIndex: string) => (value: any, record: any) => {
  const filterState = value;
  if (!filterState || !filterState.mode) return true;
  if (filterState.mode === 'no-data') return !record[dataIndex];
  
  if (filterState.mode === 'with-date' && filterState.dateRange) {
    if (!record[dataIndex]) return false;
    const recordDate = dayjs(record[dataIndex]).format('YYYY-MM-DD');
    
    if (filterState.checkedKeys && filterState.checkedKeys.length > 0) {
      return filterState.checkedKeys.includes(recordDate);
    } else {
      return false;
    }
  }
  return true;
};

  // Network Chargers columns
  const networkChargersColumns: ColumnsType<ChargerData> = [
    {
      title: 'Serial # | Invoice #',
      key: 'serialInvoice',
      width: 150,
      sorter: (a, b) => a.serialNumber.localeCompare(b.serialNumber),
      render: (_, record) => {
        const originalSN = inventoryStore.getOriginalSN(record.serialNumber);
        const currentSN = record.serialNumber;
        const isEdited = currentSN !== originalSN;
        return (
          <div>
            <div className="serial-number" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'nowrap' }}>
              <a
                href={`/client-operated/${record.serialNumber}`}
                style={{
                  color: '#E23151',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  fontFamily: 'IBM Plex Mono',
                  fontWeight: 600
                }}
                onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
              >
                {record.serialNumber}
              </a>
              {isEdited && (
                <Popover 
                  content={renderSNHistoryPopover(originalSN)} 
                  trigger={["click", "hover"]} 
                  placement="top"
                >
                  <div 
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: '#1677ff',
                      cursor: 'pointer',
                      display: 'inline-block',
                      marginLeft: 4,
                      marginTop: 2
                    }} 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  />
                </Popover>
              )}
              {inventoryStore.canEditSN(currentRole) ? (
                <Tooltip title="Edit Serial Number">
                  <Button
                    type="text"
                    size="small"
                    icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000', fontSize: '11px' }} />}
                    style={{ padding: 0, width: '18px', height: '18px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleEditSNClick(record);
                    }}
                  />
                </Tooltip>
              ) : (
                <Tooltip title={`Permission Denied: role "${currentRole}" cannot edit serial numbers`}>
                  <Button
                    type="text"
                    size="small"
                    disabled
                    icon={<FontAwesomeIcon icon={faLock} style={{ color: '#bfbfbf', fontSize: '11px' }} />}
                    style={{ padding: 0, width: '18px', height: '18px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                  />
                </Tooltip>
              )}
            </div>
            <div className="invoice-number">Invoice: {record.invoiceNumber}</div>
          </div>
        );
      },
    },
    {
      title: 'CPID | Station',
      key: 'station',
      width: 150,
      sorter: (a, b) => a.cpId.localeCompare(b.cpId),
      filters: stationTreeData,
      filterMode: 'tree' as const,
      filterSearch: true,
      filterMultiple: true,
      onFilter: (value, record) => {
        const selectedValues = Array.isArray(value) ? value : [value];

        return selectedValues.some(selectedValue => {
          if (selectedValue === record.station) return true;

          if (typeof selectedValue === 'string' && selectedValue.includes('-')) {
            const [station, cpId] = selectedValue.split('-');
            return record.station === station && record.cpId === cpId;
          }

          return false;
        });
      },
      render: (_, record) => (
        <div>
          <div className="cp-id">{record.cpId}</div>
          <div className="station-name">{record.station}</div>
        </div>
      ),
    },
    {
      title: 'Charger',
      key: 'oemModel',
      width: 150,
      sorter: (a, b) => a.make.localeCompare(b.make),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => {
        const selectedValues = (selectedKeys as React.Key[] | undefined)?.map(String) || [];

        return (
          <div style={{ padding: 8 }}>
            <SearchableFilter
              value={selectedValues}
              onChange={(next) => {
                setSelectedKeys(next);
              }}
              groups={makeModelFilterGroups}
              placeholder="Search make / model"
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <Button
                type="primary"
                size="small"
                style={{ width: 90 }}
                onClick={() => confirm()}
              >
                OK
              </Button>
              <Button
                size="small"
                style={{ width: 90 }}
                onClick={() => {
                  clearFilters?.();
                  confirm();
                }}
              >
                Reset
              </Button>
            </div>
          </div>
        );
      },
      onFilter: (value, record) => {
        const selectedValues = Array.isArray(value) ? value : [value]
        return selectedValues.some(selectedValue => {
          if (selectedValue === record.make) {
            // Make level - match any model from this make
            return true
          } else if (selectedValue.includes('_')) {
            // Model level - match specific make and model
            const [make, model] = selectedValue.split('_')
            return record.make === make && record.model === model
          }
          return false
        })
      },
      render: (_, record) => (
        <span>{record.make} {record.model}</span>
      ),
    },
    {
      title: 'Type | Power',
      key: 'typePower',
      width: 120,
      sorter: (a, b) => a.type.localeCompare(b.type),
      filters: typePowerTreeData,
      filterMode: 'tree' as const,
      filterSearch: true,
      filterMultiple: true,
      onFilter: (value, record) => {
        const selectedValues = Array.isArray(value) ? value : [value]
        return selectedValues.some(selectedValue => {
          if (selectedValue === record.type) {
            // Type level - match any power from this type
            return true
          } else if (selectedValue.includes('_')) {
            // Power level - match specific type and power
            const [type, power] = selectedValue.split('_')
            return record.type === type && record.power === power
          }
          return false
        })
      },
      render: (_, record) => (
        <div>
          <div className="charger-type">{record.type}</div>
          <div className="power-rating">{record.power}</div>
        </div>
      ),
    },
    {
      title: 'Connectors',
      key: 'connectors',
      width: 120,
      sorter: (a, b) => a.connectors - b.connectors,
      filters: [{ text: '1', value: 1 }, { text: '2', value: 2 }],
      filterSearch: true,
      onFilter: (value, record) => record.connectors === value,
      render: (_, record) => (
        <div>
          <div className="connector-count">{record.connectors}</div>
        </div>
      ),
    },
    {
      title: 'Warranty',
      key: 'warrantyExpiration',
      width: 120,
      sorter: (a, b) => a.warrantyExpiration.localeCompare(b.warrantyExpiration),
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

        // Check warranty type - for Network chargers, all are warranty (not AMC)
        if (filterValue.warrantyType !== 'all' && filterValue.warrantyType !== 'warranty') {
          return false;
        }

        // Check date range
        const recordDate = new Date(record.warrantyExpiration);
        const year = recordDate.getFullYear();
        const yearPercent = ((year - 2025) / 4) * 100; // 2025-2029 range

        return yearPercent >= filterValue.dateRange[0] && yearPercent <= filterValue.dateRange[1];
      },
      render: (_, record) => {
        const today = new Date();
        const warrantyDate = new Date(record.warrantyExpiration);
        const isExpired = warrantyDate < today;

        if (isExpired) {
          return <span style={{ color: '#ff4d4f' }}>Out of Warranty</span>;
        }

        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>{record.warrantyExpiration}</span>
            <Tag color="blue">W</Tag>
          </div>
        );
      },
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
              format="D MMM YYYY"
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
                fontSize: '12px',
                width: '100%',
                padding: '0'
              }}
              onChange={(date) => {
                if (date) {
                  // Update the record with new AMC date
                  const updatedData = networkChargersData.map(item =>
                    item.key === record.key
                      ? { ...item, amcDate: date.format('YYYY-MM-DD') }
                      : item
                  );
                  // You can add a callback here to update the parent state if needed
                }
              }}
            />
          </div>
        );
      },
    },
    {
      title: 'Status',
      key: 'status',
      width: 140,
      filters: [
        { text: 'Operational', value: 'Operational' },
        { text: 'Faulted', value: 'Faulted' },
        { text: 'Waiting for Replacement', value: 'Waiting for Replacement' }
      ],
      defaultFilteredValue: ['Operational', 'Faulted', 'Waiting for Replacement'],
      onFilter: (value, record) => record.status === value,
      render: (_, record) => {
        const colorMap: Record<string, string> = {
          'Operational': 'green',
          'Faulted': 'red',
          'Waiting for Replacement': 'orange'
        };
        return <Tag color={colorMap[record.status]}>{record.status}</Tag>;
      },
    },
    {
      title: 'ETA',
      key: 'eta',
      dataIndex: 'eta',
      width: 120,
      sorter: (a, b) => new Date(a.eta || '').getTime() - new Date(b.eta || '').getTime(),
      filterDropdown: getDateFilterDropdownWithoutTree,
      onFilter: getDateOnFilter('eta'),
      render: (val) => val ? dayjs(val).format('DD MMM YYYY') : '-',
    },
    {
      title: 'Destination Warehouse',
      key: 'destinationWarehouse',
      dataIndex: 'destinationWarehouse',
      width: 170,
      sorter: (a, b) => (a.destinationWarehouse || '').localeCompare(b.destinationWarehouse || ''),
      filters: [
        { text: 'Main Warehouse - Downtown', value: 'Main Warehouse - Downtown' },
        { text: 'North Distribution Center', value: 'North Distribution Center' },
        { text: 'South Storage Facility', value: 'South Storage Facility' },
        { text: 'East Regional Hub', value: 'East Regional Hub' },
        { text: 'West Logistics Center', value: 'West Logistics Center' },
        { text: 'Central Inventory Hub', value: 'Central Inventory Hub' }
      ],
      filterSearch: true,
      onFilter: (value, record: any) => record.destinationWarehouse === value,
    },
    {
      title: 'Accessories',
      key: 'accessories',
      dataIndex: 'accessories',
      width: 120,
      sorter: (a, b) => (a.accessories || '').localeCompare(b.accessories || ''),
      filters: [
        { text: 'Cables', value: 'Cables' },
        { text: 'Mounting Kit', value: 'Mounting Kit' },
        { text: 'RFID Cards', value: 'RFID Cards' }
      ],
      filterSearch: true,
      onFilter: (value, record: any) => {
        if (!record.accessories) return false;
        return record.accessories.includes(value as string);
      },
    },
    {
      title: 'Installation Date',
      key: 'installationDate',
      dataIndex: 'installationDate',
      width: 140,
      sorter: (a, b) => new Date(a.installationDate || '').getTime() - new Date(b.installationDate || '').getTime(),
      filterDropdown: getDateFilterDropdownWithoutTree,
      onFilter: getDateOnFilter('installationDate'),
      render: (val) => val ? dayjs(val).format('DD MMM YYYY') : '-',
    },
    {
      title: 'Codice Comessa Operation',
      key: 'codiceComessa',
      dataIndex: 'codiceComessa',
      width: 200,
    },

    ...(() => {
      try {
        const stored = localStorage.getItem('masterDataCustomFields');
        if (stored) {
          const parsed = JSON.parse(stored);
          const seededIds = ['field-cd-1', 'field-cd-2', 'field-cd-3', 'field-cd-4', 'field-cd-5'];
          const fields = Array.isArray(parsed) ? parsed.filter((f: any) => f.category === 'charger-details' && !seededIds.includes(f.id)) : [];
          return fields.map((field: any) => {
            const props: any = {
              title: field.title,
              key: `custom_${field.id}`,
              width: 150,
              render: (_: any, record: ChargerData) => {
                const seed = record.serialNumber ? record.serialNumber.charCodeAt(record.serialNumber.length - 1) : 0;
                if (field.datatype === 'date') {
                  return dayjs(`2026-08-${10 + (seed % 15)}`).format('DD MMM YYYY');
                }
                if (field.datatype === 'select' && field.options && field.options.length > 0) {
                  return field.options[seed % field.options.length];
                }
                if (field.datatype === 'text') {
                  return `OP-${seed * 123}`;
                }
                if (field.datatype === 'number') {
                  return seed * 10;
                }
                return 'N/A';
              }
            };
            if (field.datatype === 'date') {
              props.sorter = (a: any, b: any) => {
                const getSeed = (rec: any) => rec.serialNumber ? rec.serialNumber.charCodeAt(rec.serialNumber.length - 1) : 0;
                return new Date(`2026-08-${10 + (getSeed(a) % 15)}`).getTime() - new Date(`2026-08-${10 + (getSeed(b) % 15)}`).getTime();
              };
              props.filterDropdown = ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                <div style={{ padding: 8 }}>
                  <DatePicker.RangePicker
                    value={selectedKeys[0] && selectedKeys[0] !== 'no-date' ? [dayjs(selectedKeys[0][0]), dayjs(selectedKeys[0][1])] : null}
                    onChange={(dates) => setSelectedKeys(dates ? [[dates[0]?.toISOString(), dates[1]?.toISOString()]] : [])}
                    style={{ marginBottom: 8, display: 'flex' }}
                  />
                  <Checkbox 
                    checked={selectedKeys[0] === 'no-date'} 
                    onChange={(e) => setSelectedKeys(e.target.checked ? ['no-date'] : [])}
                    style={{ marginBottom: 8 }}
                  >
                    No date
                  </Checkbox>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
                    <Button onClick={() => { clearFilters?.(); confirm(); }} size="small" style={{ width: 90 }}>Reset</Button>
                  </div>
                </div>
              );
              props.onFilter = (value: any, record: any) => {
                const seed = record.serialNumber ? record.serialNumber.charCodeAt(record.serialNumber.length - 1) : 0;
                const dateStr = `2026-08-${10 + (seed % 15)}`; // Mock date
                const hasValue = !!dateStr; // In real app, check if value exists
                
                if (value === 'no-date') return !hasValue; 
                if (Array.isArray(value) && value.length === 2) {
                  if (!hasValue) return false;
                  const recordDate = dayjs(dateStr);
                  const start = dayjs(value[0]);
                  const end = dayjs(value[1]);
                  return (recordDate.isAfter(start, 'day') || recordDate.isSame(start, 'day')) && 
                         (recordDate.isBefore(end, 'day') || recordDate.isSame(end, 'day'));
                }
                return true;
              };
            } else if (field.datatype === 'select' && field.options) {
              props.sorter = (a: any, b: any) => {
                const getVal = (rec: any) => {
                  const seed = rec.serialNumber ? rec.serialNumber.charCodeAt(rec.serialNumber.length - 1) : 0;
                  return field.options[seed % field.options.length];
                };
                return (getVal(a) || '').localeCompare(getVal(b) || '');
              };
              props.filters = field.options.map((opt: string) => ({ text: opt, value: opt }));
              props.filterSearch = true;
              props.onFilter = (value: any, record: any) => {
                const seed = record.serialNumber ? record.serialNumber.charCodeAt(record.serialNumber.length - 1) : 0;
                return field.options[seed % field.options.length] === value;
              };
            } else if (field.datatype === 'number') {
              props.sorter = (a: any, b: any) => {
                const getSeed = (rec: any) => rec.serialNumber ? rec.serialNumber.charCodeAt(rec.serialNumber.length - 1) : 0;
                return (getSeed(a) * 10) - (getSeed(b) * 10);
              };
            }
            return props;
          });
        }
      } catch (e) {
        console.error('Failed to load custom fields for columns', e);
      }
      return [];
    })(),
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <div>
          <a
            onClick={() => setIsMoveToClientModalOpen(true)}
            style={{
              color: '#E23151',
              textDecoration: 'none',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            change ownership
          </a>
        </div>
      ),
    },
  ];




  const chargerRequestsColumns: ColumnsType<ChargerData> = [
    {
      title: 'Project Name',
      dataIndex: 'projectName',
      key: 'projectName',
      width: 150,
      sorter: (a, b) => (a.projectName || '').localeCompare(b.projectName || ''),
      filters: Array.from(new Set(chargerRequestsData.map(item => item.projectName))).filter((val: any): val is string => Boolean(val)).map(val => ({ text: val, value: val })),
      filterSearch: true,
      onFilter: (value, record) => record.projectName === value,
    },
    {
      title: 'Project Status',
      dataIndex: 'projectStatus',
      key: 'projectStatus',
      width: 120,
      filters: Array.from(new Set(chargerRequestsData.map(item => item.projectStatus))).filter((val: any): val is string => Boolean(val)).map(val => ({ text: val, value: val })),
      filterSearch: true,
      onFilter: (value, record) => record.projectStatus === value,
      render: (status) => {
        let color = 'gold';
        if (status === 'Completed') color = 'green';
        else if (status === 'Draft') color = 'default';
        else if (status === 'In-progress') color = 'gold';
        return <Tag color={color}>{status}</Tag>;
      }
    },
    {
      title: 'Project Signature Date',
      dataIndex: 'projectSignatureDate',
      key: 'projectSignatureDate',
      width: 150,
      sorter: (a, b) => new Date(a.projectSignatureDate || '').getTime() - new Date(b.projectSignatureDate || '').getTime(),
      filterDropdown: getDateFilterDropdownWithoutTree,
      onFilter: getDateOnFilter('projectSignatureDate'),
      render: (val) => val ? dayjs(val).format('DD MMM YYYY') : '-',
    },
    {
      title: 'Charger',
      key: 'oemModel',
      width: 150,
      sorter: (a, b) => (a.make || '').localeCompare(b.make || ''),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => {
        const selectedValues = (selectedKeys as React.Key[] | undefined)?.map(String) || [];

        return (
          <div style={{ padding: 8 }}>
            <SearchableFilter
              value={selectedValues}
              onChange={(next) => {
                setSelectedKeys(next);
              }}
              groups={makeModelFilterGroups}
              placeholder="Search make / model"
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <Button
                type="primary"
                size="small"
                style={{ width: 90 }}
                onClick={() => confirm()}
              >
                OK
              </Button>
              <Button
                size="small"
                style={{ width: 90 }}
                onClick={() => {
                  clearFilters?.();
                  confirm();
                }}
              >
                Reset
              </Button>
            </div>
          </div>
        );
      },
      onFilter: (value, record) => {
        const selectedValues = Array.isArray(value) ? value : [value]
        return selectedValues.some(selectedValue => {
          if (selectedValue === record.make) {
            // Make level - match any model from this make
            return true
          } else if (selectedValue.includes('_')) {
            // Model level - match specific make and model
            const [make, model] = selectedValue.split('_')
            return record.make === make && record.model === model
          }
          return false
        })
      },
      render: (_, record) => {
        const hasHistory = record.requestEditHistory && record.requestEditHistory.length > 0;
        return (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span>{record.make} {record.model}</span>
            {hasHistory && (
              <Popover
                content={
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: 8 }}>Previous Request</div>
                    {record.requestEditHistory!.map((hist, idx) => (
                      <div key={idx} style={{ fontSize: 13, marginBottom: 4 }}>
                        {hist.make} {hist.model} {hist.power}
                      </div>
                    ))}
                  </div>
                }
                trigger={["click", "hover"]}
                placement="top"
              >
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    backgroundColor: '#1677ff',
                    cursor: 'pointer',
                    display: 'inline-block',
                    marginLeft: 6,
                  }}
                />
              </Popover>
            )}
          </div>
        );
      },
    },
    {
      title: 'Type | Power',
      key: 'typePower',
      width: 120,
      sorter: (a, b) => (a.type || '').localeCompare(b.type || ''),
      filters: typePowerTreeData,
      filterMode: 'tree' as const,
      filterSearch: true,
      filterMultiple: true,
      onFilter: (value, record) => {
        const selectedValues = Array.isArray(value) ? value : [value]
        return selectedValues.some(selectedValue => {
          if (selectedValue === record.type) {
            // Type level - match any power from this type
            return true
          } else if (selectedValue.includes('_')) {
            // Power level - match specific type and power
            const [type, power] = selectedValue.split('_')
            return record.type === type && String(record.power) === String(power)
          }
          return false
        })
      },
      render: (_, record) => (
        <div>
          <div className="charger-type">{record.type}</div>
          <div className="power-rating">{record.power}</div>
        </div>
      ),
    },
    {
      title: 'Requested By',
      dataIndex: 'requestedBy',
      key: 'requestedBy',
      width: 150,
      sorter: (a, b) => (a.requestedBy || '').localeCompare(b.requestedBy || ''),
      filters: Array.from(new Set(chargerRequestsData.map(item => item.requestedBy))).filter((val: any): val is string => Boolean(val)).map(val => ({ text: val, value: val })),
      filterSearch: true,
      onFilter: (value, record) => record.requestedBy === value,
    },
    {
      title: 'Requested To',
      dataIndex: 'requestedTo',
      key: 'requestedTo',
      width: 150,
      sorter: (a, b) => (a.requestedTo || '').localeCompare(b.requestedTo || ''),
      filters: Array.from(new Set(chargerRequestsData.map(item => item.requestedTo))).filter((val: any): val is string => Boolean(val)).map(val => ({ text: val, value: val })),
      filterSearch: true,
      onFilter: (value, record) => record.requestedTo === value,
    },
    {
      title: 'Requested Time',
      dataIndex: 'requestedTime',
      key: 'requestedTime',
      width: 150,
      sorter: (a, b) => new Date(a.requestedTime || '').getTime() - new Date(b.requestedTime || '').getTime(),
      render: (val) => val ? dayjs(val).format('DD MMM YYYY hh:mm A') : '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      filters: Array.from(new Set(chargerRequestsData.map(item => item.status))).filter((val: any): val is string => Boolean(val)).map(val => ({ text: val, value: val })),
      onFilter: (value, record) => record.status === value,
      render: (status) => {
        let color = 'blue';
        if (status === 'Requested') color = 'gold';
        else if (status === 'Approved') color = 'green';
        else if (status === 'Assigned') color = 'blue';
        else if (status === 'Rejected') color = 'red';
        return <Tag color={color}>{status}</Tag>;
      }
    },
    {
      title: 'ETA',
      key: 'eta',
      dataIndex: 'eta',
      width: 120,
      sorter: (a, b) => new Date(a.eta || '').getTime() - new Date(b.eta || '').getTime(),
      filterDropdown: getDateFilterDropdownWithoutTree,
      onFilter: getDateOnFilter('eta'),
      render: (val) => val ? dayjs(val).format('DD MMM YYYY') : '-',
    },
    {
      title: 'Destination Warehouse',
      key: 'destinationWarehouse',
      dataIndex: 'destinationWarehouse',
      width: 170,
      sorter: (a, b) => (a.destinationWarehouse || '').localeCompare(b.destinationWarehouse || ''),
      filters: [
        { text: 'Main Warehouse - Downtown', value: 'Main Warehouse - Downtown' },
        { text: 'North Distribution Center', value: 'North Distribution Center' },
        { text: 'South Storage Facility', value: 'South Storage Facility' },
        { text: 'East Regional Hub', value: 'East Regional Hub' },
        { text: 'West Logistics Center', value: 'West Logistics Center' },
        { text: 'Central Inventory Hub', value: 'Central Inventory Hub' }
      ],
      filterSearch: true,
      onFilter: (value, record: any) => record.destinationWarehouse === value,
    },
    {
      title: 'Accessories',
      key: 'accessories',
      dataIndex: 'accessories',
      width: 120,
      sorter: (a, b) => (a.accessories || '').localeCompare(b.accessories || ''),
      filters: [
        { text: 'Cables', value: 'Cables' },
        { text: 'Mounting Kit', value: 'Mounting Kit' },
        { text: 'RFID Cards', value: 'RFID Cards' }
      ],
      filterSearch: true,
      onFilter: (value, record: any) => {
        if (!record.accessories) return false;
        return record.accessories.includes(value as string);
      },
    },
    {
      title: 'Installation Date',
      key: 'installationDate',
      dataIndex: 'installationDate',
      width: 140,
      sorter: (a, b) => new Date(a.installationDate || '').getTime() - new Date(b.installationDate || '').getTime(),
      filterDropdown: getDateFilterDropdownWithoutTree,
      onFilter: getDateOnFilter('installationDate'),
      render: (val) => val ? dayjs(val).format('DD MMM YYYY') : '-',
    },
    {
      title: 'Codice Comessa Operation',
      key: 'codiceComessa',
      dataIndex: 'codiceComessa',
      width: 200,
    },
    ...(() => {
      try {
        const stored = localStorage.getItem('masterDataCustomFields');
        if (stored) {
          const parsed = JSON.parse(stored);
          const seededIds = ['field-cd-1', 'field-cd-2', 'field-cd-3', 'field-cd-4', 'field-cd-5'];
          const fields = Array.isArray(parsed) ? parsed.filter((f: any) => f.category === 'charger-details' && !seededIds.includes(f.id)) : [];
          return fields.map((field: any) => {
            const props: any = {
              title: field.title,
              key: `custom_${field.id}`,
              width: 150,
              render: (_: any, record: ChargerData) => {
                const seed = record.serialNumber ? record.serialNumber.charCodeAt(record.serialNumber.length - 1) : 0;
                if (field.datatype === 'date') {
                  return dayjs(`2026-08-${10 + (seed % 15)}`).format('DD MMM YYYY');
                }
                if (field.datatype === 'select' && field.options && field.options.length > 0) {
                  return field.options[seed % field.options.length];
                }
                if (field.datatype === 'text') {
                  return `OP-${seed * 123}`;
                }
                if (field.datatype === 'number') {
                  return seed * 10;
                }
                return 'N/A';
              }
            };
            if (field.datatype === 'date') {
              props.sorter = (a: any, b: any) => {
                const getSeed = (rec: any) => rec.serialNumber ? rec.serialNumber.charCodeAt(rec.serialNumber.length - 1) : 0;
                return new Date(`2026-08-${10 + (getSeed(a) % 15)}`).getTime() - new Date(`2026-08-${10 + (getSeed(b) % 15)}`).getTime();
              };
              props.filterDropdown = ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                <div style={{ padding: 8 }}>
                  <DatePicker.RangePicker
                    value={selectedKeys[0] && selectedKeys[0] !== 'no-date' ? [dayjs(selectedKeys[0][0]), dayjs(selectedKeys[0][1])] : null}
                    onChange={(dates) => setSelectedKeys(dates ? [[dates[0]?.toISOString(), dates[1]?.toISOString()]] : [])}
                    style={{ marginBottom: 8, display: 'flex' }}
                  />
                  <Checkbox 
                    checked={selectedKeys[0] === 'no-date'} 
                    onChange={(e) => setSelectedKeys(e.target.checked ? ['no-date'] : [])}
                    style={{ marginBottom: 8 }}
                  >
                    No date
                  </Checkbox>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
                    <Button onClick={() => { clearFilters?.(); confirm(); }} size="small" style={{ width: 90 }}>Reset</Button>
                  </div>
                </div>
              );
              props.onFilter = (value: any, record: any) => {
                const seed = record.serialNumber ? record.serialNumber.charCodeAt(record.serialNumber.length - 1) : 0;
                const dateStr = `2026-08-${10 + (seed % 15)}`; // Mock date
                const hasValue = !!dateStr; // In real app, check if value exists
                
                if (value === 'no-date') return !hasValue; 
                if (Array.isArray(value) && value.length === 2) {
                  if (!hasValue) return false;
                  const recordDate = dayjs(dateStr);
                  const start = dayjs(value[0]);
                  const end = dayjs(value[1]);
                  return (recordDate.isAfter(start, 'day') || recordDate.isSame(start, 'day')) && 
                         (recordDate.isBefore(end, 'day') || recordDate.isSame(end, 'day'));
                }
                return true;
              };
            } else if (field.datatype === 'select' && field.options) {
              props.sorter = (a: any, b: any) => {
                const getVal = (rec: any) => {
                  const seed = rec.serialNumber ? rec.serialNumber.charCodeAt(rec.serialNumber.length - 1) : 0;
                  return field.options[seed % field.options.length];
                };
                return (getVal(a) || '').localeCompare(getVal(b) || '');
              };
              props.filters = field.options.map((opt: string) => ({ text: opt, value: opt }));
              props.filterSearch = true;
              props.onFilter = (value: any, record: any) => {
                const seed = record.serialNumber ? record.serialNumber.charCodeAt(record.serialNumber.length - 1) : 0;
                return field.options[seed % field.options.length] === value;
              };
            } else if (field.datatype === 'number') {
              props.sorter = (a: any, b: any) => {
                const getSeed = (rec: any) => rec.serialNumber ? rec.serialNumber.charCodeAt(rec.serialNumber.length - 1) : 0;
                return (getSeed(a) * 10) - (getSeed(b) * 10);
              };
            }
            return props;
          });
        }
      } catch (e) {
        console.error('Failed to load custom fields for columns', e);
      }
      return [];
    })(),
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <div style={{ display: 'flex', gap: '12px' }}>
          <Tooltip title="Approve">
            <Button 
              type="text" 
              size="small" 
              icon={<FontAwesomeIcon icon={faCheck} style={{ color: '#52c41a' }} />} 
              onClick={() => {
                setChargerRequestsData(prev => prev.filter(item => item.key !== record.key));
                message.success('Request approved');
              }}
            />
          </Tooltip>
          <Tooltip title="Reject">
            <Button 
              type="text" 
              size="small" 
              icon={<FontAwesomeIcon icon={faXmark} style={{ color: '#ff4d4f' }} />} 
              onClick={() => {
                setChargerRequestsData(prev => prev.filter(item => item.key !== record.key));
                message.error('Request rejected');
              }}
            />
          </Tooltip>
        </div>
      ),
    }
  ];

  // Warehouse columns
  const warehouseColumns: ColumnsType<WarehouseData> = [
    {
      title: 'Serial # | Invoice #',
      key: 'serialNumber',
      width: 150,
      sorter: (a, b) => a.serialNumber.localeCompare(b.serialNumber),
      render: (_, record) => {
        const originalSN = inventoryStore.getOriginalSN(record.serialNumber);
        const currentSN = record.serialNumber;
        const isEdited = currentSN !== originalSN;
        return (
          <div>
            <div className="serial-number" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'nowrap' }}>
              <a
                href={`/serial-numbers/${record.serialNumber}`}
                style={{
                  color: '#E23151',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  fontFamily: 'IBM Plex Mono',
                  fontWeight: 600
                }}
                onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
              >
                {record.serialNumber}
              </a>
              {isEdited && (
                <Popover 
                  content={renderSNHistoryPopover(originalSN)} 
                  trigger={["click", "hover"]} 
                  placement="top"
                >
                  <div 
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: '#1677ff',
                      cursor: 'pointer',
                      display: 'inline-block',
                      marginLeft: 4,
                      marginTop: 2
                    }} 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  />
                </Popover>
              )}
              {inventoryStore.canEditSN(currentRole) ? (
                <Tooltip title="Edit Serial Number">
                  <Button
                    type="text"
                    size="small"
                    icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000', fontSize: '11px' }} />}
                    style={{ padding: 0, width: '18px', height: '18px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleEditSNClick(record);
                    }}
                  />
                </Tooltip>
              ) : (
                <Tooltip title={`Permission Denied: role "${currentRole}" cannot edit serial numbers`}>
                  <Button
                    type="text"
                    size="small"
                    disabled
                    icon={<FontAwesomeIcon icon={faLock} style={{ color: '#bfbfbf', fontSize: '11px' }} />}
                    style={{ padding: 0, width: '18px', height: '18px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                  />
                </Tooltip>
              )}
            </div>
            <div className="invoice-number">Invoice: {record.invoiceNumber}</div>
          </div>
        );
      },
    },
    {
      title: 'Charger',
      key: 'oemModel',
      width: 150,
      sorter: (a, b) => a.make.localeCompare(b.make),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => {
        const selectedValues = (selectedKeys as React.Key[] | undefined)?.map(String) || [];

        return (
          <div style={{ padding: 8 }}>
            <SearchableFilter
              value={selectedValues}
              onChange={(next) => {
                setSelectedKeys(next);
              }}
              groups={makeModelFilterGroups}
              placeholder="Search make / model"
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <Button
                type="primary"
                size="small"
                style={{ width: 90 }}
                onClick={() => confirm()}
              >
                OK
              </Button>
              <Button
                size="small"
                style={{ width: 90 }}
                onClick={() => {
                  clearFilters?.();
                  confirm();
                }}
              >
                Reset
              </Button>
            </div>
          </div>
        );
      },
      onFilter: (value, record) => {
        const selectedValues = Array.isArray(value) ? value : [value]
        return selectedValues.some(selectedValue => {
          if (selectedValue === record.make) {
            // Make level - match any model from this make
            return true
          } else if (selectedValue.includes('_')) {
            // Model level - match specific make and model
            const [make, model] = selectedValue.split('_')
            return record.make === make && record.model === model
          }
          return false
        })
      },
      render: (_, record) => (
        <span>{record.make} {record.model}</span>
      ),
    },
    {
      title: 'Type | Power',
      key: 'typePower',
      width: 120,
      sorter: (a, b) => a.type.localeCompare(b.type),
      filters: typePowerTreeData,
      filterMode: 'tree' as const,
      filterSearch: true,
      filterMultiple: true,
      onFilter: (value, record) => {
        const selectedValues = Array.isArray(value) ? value : [value]
        return selectedValues.some(selectedValue => {
          if (selectedValue === record.type) {
            // Type level - match any power from this type
            return true
          } else if (selectedValue.includes('_')) {
            // Power level - match specific type and power
            const [type, power] = selectedValue.split('_')
            return record.type === type && record.power === power
          }
          return false
        })
      },
      render: (_, record) => (
        <div>
          <div className="charger-type">{record.type}</div>
          <div className="power-rating">{record.power}</div>
        </div>
      ),
    },
    {
      title: 'Connectors',
      key: 'connectors',
      width: 120,
      sorter: (a, b) => a.connectors - b.connectors,
      filters: [{ text: '1', value: 1 }, { text: '2', value: 2 }],
      filterSearch: true,
      onFilter: (value, record) => record.connectors === value,
      render: (_, record) => (
        <div>
          <div className="connector-count">{record.connectors}</div>
        </div>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 140,
      filters: [
        { text: 'New', value: 'New' },
        { text: 'Operational', value: 'Operational' },
        { text: 'Faulted', value: 'Faulted' },
        { text: 'Waiting for Replacement', value: 'Waiting for Replacement' }
      ],
      defaultFilteredValue: ['New', 'Operational', 'Faulted', 'Waiting for Replacement'],
      onFilter: (value, record) => record.status === value,
      render: (_, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Tag color="blue">{record.status}</Tag>
          <Button
            type="text"
            icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000', fontSize: '12px' }} />}
            size="small"
            onClick={() => {
              // Handle status edit - you can implement a modal or dropdown here
              console.log('Edit status for:', record.serialNumber);
            }}
          />
        </div>
      ),
    },

    {
      title: 'Purchase Date',
      key: 'purchaseDate',
      width: 120,
      sorter: (a, b) => a.purchaseDate.localeCompare(b.purchaseDate),
      render: (_, record) => (
        <span>{record.purchaseDate}</span>
      ),
    },
    {
      title: 'Yet to Commissioned',
      key: 'yetToCommissioned',
      width: 150,
      render: (_, record) => (
        <Tag color="orange">Yet to Commissioned</Tag>
      ),
    },
    {
      title: 'Warehouse',
      key: 'warehouseLocation',
      width: 140,
      sorter: (a, b) => a.warehouseLocation.localeCompare(b.warehouseLocation),
      filters: [{ text: 'Main Warehouse', value: 'Main Warehouse' }, { text: 'Regional Hub', value: 'Regional Hub' }],
      filterSearch: true,
      onFilter: (value, record) => record.warehouseLocation === value,
      render: (_, record) => (
        <Tag color="default">{record.warehouseLocation}</Tag>
      ),
    },


    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      render: () => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Button type="text" icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />} size="small" />
          <a
            onClick={() => setIsMoveToClientModalOpen(true)}
            style={{
              color: '#E23151',
              textDecoration: 'none',
              fontSize: '12px',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
          >
            move to client inventory
          </a>
        </div>
      ),
    },
  ];

  // Client Chargers columns
  const clientChargersColumns: ColumnsType<ClientChargerData> = [
    {
      title: 'Serial # | Invoice #',
      key: 'serialInvoice',
      width: 150,
      sorter: (a, b) => a.serialNumber.localeCompare(b.serialNumber),
      render: (_, record) => {
        const originalSN = inventoryStore.getOriginalSN(record.serialNumber);
        const currentSN = record.serialNumber;
        const isEdited = currentSN !== originalSN;
        return (
          <div>
            <div className="serial-number" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'nowrap' }}>
              <a
                href={`/serial-numbers/${record.serialNumber}`}
                style={{
                  color: '#E23151',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  fontFamily: 'IBM Plex Mono',
                  fontWeight: 600
                }}
                onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
              >
                {record.serialNumber}
              </a>
              {isEdited && (
                <Popover 
                  content={renderSNHistoryPopover(originalSN)} 
                  trigger={["click", "hover"]} 
                  placement="top"
                >
                  <div 
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: '#1677ff',
                      cursor: 'pointer',
                      display: 'inline-block',
                      marginLeft: 4,
                      marginTop: 2
                    }} 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  />
                </Popover>
              )}
              {inventoryStore.canEditSN(currentRole) ? (
                <Tooltip title="Edit Serial Number">
                  <Button
                    type="text"
                    size="small"
                    icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000', fontSize: '11px' }} />}
                    style={{ padding: 0, width: '18px', height: '18px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleEditSNClick(record);
                    }}
                  />
                </Tooltip>
              ) : (
                <Tooltip title={`Permission Denied: role "${currentRole}" cannot edit serial numbers`}>
                  <Button
                    type="text"
                    size="small"
                    disabled
                    icon={<FontAwesomeIcon icon={faLock} style={{ color: '#bfbfbf', fontSize: '11px' }} />}
                    style={{ padding: 0, width: '18px', height: '18px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                  />
                </Tooltip>
              )}
            </div>
            <div className="invoice-number">Invoice: {record.invoiceNumber}</div>
          </div>
        );
      },
    },
    {
      title: 'Charger',
      key: 'oemModel',
      width: 150,
      sorter: (a, b) => a.make.localeCompare(b.make),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => {
        const selectedValues = (selectedKeys as React.Key[] | undefined)?.map(String) || [];

        return (
          <div style={{ padding: 8 }}>
            <SearchableFilter
              value={selectedValues}
              onChange={(next) => {
                setSelectedKeys(next);
              }}
              groups={makeModelFilterGroups}
              placeholder="Search make / model"
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <Button
                type="primary"
                size="small"
                style={{ width: 90 }}
                onClick={() => confirm()}
              >
                OK
              </Button>
              <Button
                size="small"
                style={{ width: 90 }}
                onClick={() => {
                  clearFilters?.();
                  confirm();
                }}
              >
                Reset
              </Button>
            </div>
          </div>
        );
      },
      onFilter: (value, record) => {
        const selectedValues = Array.isArray(value) ? value : [value]
        return selectedValues.some(selectedValue => {
          if (selectedValue === record.make) {
            // Make level - match any model from this make
            return true
          } else if (selectedValue.includes('_')) {
            // Model level - match specific make and model
            const [make, model] = selectedValue.split('_')
            return record.make === make && record.model === model
          }
          return false
        })
      },
      render: (_, record) => (
        <span>{record.make} {record.model}</span>
      ),
    },
    {
      title: 'Type | Power',
      key: 'typePower',
      width: 120,
      sorter: (a, b) => a.type.localeCompare(b.type),
      filters: typePowerTreeData,
      filterMode: 'tree' as const,
      filterSearch: true,
      filterMultiple: true,
      onFilter: (value, record) => {
        const selectedValues = Array.isArray(value) ? value : [value]
        return selectedValues.some(selectedValue => {
          if (selectedValue === record.type) {
            // Type level - match any power from this type
            return true
          } else if (selectedValue.includes('_')) {
            // Power level - match specific type and power
            const [type, power] = selectedValue.split('_')
            return record.type === type && record.power === power
          }
          return false
        })
      },
      render: (_, record) => (
        <div>
          <div className="type-name">{record.type}</div>
          <div className="power-value">{record.power}</div>
        </div>
      ),
    },
    {
      title: 'Connectors',
      dataIndex: 'connectors',
      key: 'connectors',
      width: 100,
      sorter: (a, b) => a.connectors - b.connectors,
      filters: [{ text: '1', value: 1 }, { text: '2', value: 2 }, { text: '3', value: 3 }],
      filterSearch: true,
      onFilter: (value, record) => record.connectors === value,
      render: (connectors: number) => connectors,
    },

    {
      title: 'Operations',
      key: 'operations',
      width: 140,
      sorter: (a, b) => a.operations.localeCompare(b.operations),
      filters: [
        { text: 'Company', value: 'Company' },
        { text: 'Client', value: 'Client' }
      ],
      filterSearch: true,
      onFilter: (value, record) => record.operations === value,
      render: (_, record) => {
        const colorMap: Record<string, string> = {
          'Company': 'blue',
          'Client': 'green'
        };
        return <Tag color={colorMap[record.operations]}>{record.operations}</Tag>;
      },
    },
    {
      title: 'Sold By',
      key: 'soldBy',
      width: 120,
      sorter: (a, b) => a.soldBy.localeCompare(b.soldBy),
      filters: [
        { text: 'Company', value: 'Company' },
        { text: '3rd party', value: '3rd party' }
      ],
      filterSearch: true,
      onFilter: (value, record) => record.soldBy === value,
      render: (_, record) => {
        const colorMap: Record<string, string> = {
          'Company': 'blue',
          '3rd party': 'purple'
        };
        return <Tag color={colorMap[record.soldBy]}>{record.soldBy}</Tag>;
      },
    },
    {
      title: 'Warranty | AMC',
      key: 'warrantyExpiration',
      width: 120,
      sorter: (a, b) => a.warrantyExpiration.localeCompare(b.warrantyExpiration),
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

        // Check warranty type - for Client chargers, check if it's AMC or Warranty
        const isClientOwnedAndOperated = record.ownership === "Client Owned" && record.operations === "Client";
        const recordWarrantyType = isClientOwnedAndOperated ? 'amc' : 'warranty';

        if (filterValue.warrantyType !== 'all' && filterValue.warrantyType !== recordWarrantyType) {
          return false;
        }

        // Check date range
        const recordDate = new Date(record.warrantyExpiration);
        const year = recordDate.getFullYear();
        const yearPercent = ((year - 2025) / 4) * 100; // 2025-2029 range

        return yearPercent >= filterValue.dateRange[0] && yearPercent <= filterValue.dateRange[1];
      },
      render: (_, record) => {
        const today = new Date();
        const warrantyDate = new Date(record.warrantyExpiration);
        const isExpired = warrantyDate < today;

        if (isExpired) {
          return <span style={{ color: '#ff4d4f' }}>Out of {record.warrantyType}</span>;
        }

        const chipText = record.warrantyType === 'Warranty' ? 'W' : 'AMC';
        const chipColor = record.warrantyType === 'Warranty' ? 'blue' : 'green';

        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>{record.warrantyExpiration}</span>
            <Tag color={chipColor}>{chipText}</Tag>
          </div>
        );
      },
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
              format="D MMM YYYY"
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
      title: 'Status',
      key: 'status',
      width: 140,
      filters: statusTreeData,
      filterMode: 'tree' as const,
      filterSearch: true,
      filterMultiple: true,
      defaultFilteredValue: ['Operational', 'Faulted', 'Waiting for Replacement', 'New', 'Requested', 'Rejected'],
      onFilter: (value, record) => {
        const selectedValues = Array.isArray(value) ? value : [value]
        return selectedValues.some(selectedValue => record.status === selectedValue)
      },
      render: (_, record) => {
        const colorMap: Record<string, string> = {
          'Operational': 'green',
          'Faulted': 'red',
          'Waiting for Replacement': 'orange'
        };
        return <Tag color={colorMap[record.status]}>{record.status}</Tag>;
      },
    },

    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: () => (
        <Button type="text" icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />} size="small" />
      ),
    },
  ];

  const getDataForTab = (tab: string) => {
    switch (tab) {
      case 'network':
        return networkChargersData;
      case 'warehouse':
        return warehouseData;
      case 'client':
        return clientChargersData;
      case 'requests':
        return chargerRequestsData;
      default:
        return networkChargersData;
    }
  };

  const getFilteredData = (tab: string) => {
    let data: any[] = [];
    switch (tab) {
      case 'network':
        data = networkChargersData;
        break;
      case 'warehouse':
        data = warehouseData;
        break;
      case 'client':
        data = clientChargersData;
        break;
      case 'requests':
        data = chargerRequestsData;
        break;
      default:
        data = networkChargersData;
    }

    if (searchText) {
      data = data.filter(item =>
        Object.values(item).some(value =>
          value && value.toString().toLowerCase().includes(searchText.toLowerCase())
        )
      );
    }
    
    if (cardFilter) {
      data = data.filter(item => item[cardFilter.key] === cardFilter.value);
    }

    return data;
  };

  const renderResultsAndFilters = (tabKey: string) => (
    <div className="inventory-results-filters">
      <div className="inventory-results-content">
        <div style={{ fontSize: 14, color: '#666' }}>
          {(() => {
            const totalItems = getFilteredData(tabKey).length
            const allItems = getDataForTab(tabKey).length
            const hasFilter = searchText || Object.keys(tableFilters).some(key => tableFilters[key as keyof typeof tableFilters])

            if (hasFilter && totalItems !== allItems) {
              return `${totalItems} out of ${allItems} result${allItems !== 1 ? 's' : ''}`
            } else {
              return `${totalItems} result${totalItems !== 1 ? 's' : ''}`
            }
          })()}
        </div>

        {/* Filter Tags */}
        {(searchText || Object.keys(tableFilters).some(key => tableFilters[key as keyof typeof tableFilters])) && (
          <div className="inventory-filter-tags-wrap">
            {searchText && (
              <Tag
                key="search-filter"
                closable
                onClose={() => setSearchText('')}
                className="filter-tag"
              >
                <span style={{ fontWeight: 600 }}>Search:</span> {searchText}
              </Tag>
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
            {tableFilters.makeModel && (
              <>
                {Array.isArray(tableFilters.makeModel) ? tableFilters.makeModel.map((value: string, index: number) => (
                  <Tag
                    key={`make-model-filter-${value}-${index}`}
                    closable
                    onClose={() => {
                      if (Array.isArray(tableFilters.makeModel)) {
                        const newValues = tableFilters.makeModel.filter((v: string, i: number) => i !== index)
                        setTableFilters(prev => ({
                          ...prev,
                          makeModel: newValues.length > 0 ? newValues : undefined
                        }))
                      }
                    }}
                    className="filter-tag"
                  >
                    <span style={{ fontWeight: 600 }}>Make/Model:</span> {value}
                  </Tag>
                )) : (
                  <Tag
                    key={`make-model-filter-${tableFilters.makeModel}`}
                    closable
                    onClose={() => setTableFilters(prev => ({ ...prev, makeModel: undefined }))}
                    className="filter-tag"
                  >
                    <span style={{ fontWeight: 600 }}>Make/Model:</span> {tableFilters.makeModel}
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
            {(searchText || Object.keys(tableFilters).some(key => tableFilters[key as keyof typeof tableFilters])) && (
              <Tag
                key="clear-all-filters"
                closable
                onClose={() => {
                  setSearchText('');
                  setTableFilters({});
                }}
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
        )}
      </div>
    </div>
  );

  const tabItems = [
    {
      key: 'network',
      label: 'Network Inventory',
      children: (
        <div>
          {renderResultsAndFilters('network')}
          <div className="inventory-table-wrapper">
            <Table
              columns={networkChargersColumns}
              dataSource={getFilteredData('network')}
              onChange={(pagination, filters, sorter) => {
                handleTableFilterChange(filters);
              }}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} chargers`,
              }}
              rowKey="key"
              scroll={{ x: 'max-content' }}
            />
          </div>
        </div>
      )
    },
    {
      key: 'warehouse',
      label: 'Warehouse Inventory',
      children: (
        <div>
          {renderResultsAndFilters('warehouse')}
          <div className="inventory-table-wrapper">
            <Table
              columns={warehouseColumns}
              dataSource={getFilteredData('warehouse')}
              onChange={(pagination, filters, sorter) => {
                handleTableFilterChange(filters);
              }}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} chargers`,
              }}
              rowKey="key"
              scroll={{ x: 'max-content' }}
            />
          </div>
        </div>
      )
    },
    {
      key: 'client',
      label: 'Client Inventory',
      children: (
        <div>
          {renderResultsAndFilters('client')}
          <div className="inventory-table-wrapper">
            <Table
              columns={clientChargersColumns}
              dataSource={getFilteredData('client')}
              onChange={(pagination, filters, sorter) => {
                handleTableFilterChange(filters);
              }}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} chargers`,
              }}
              rowKey="key"
              scroll={{ x: 'max-content' }}
            />
          </div>
        </div>
      )
    },
    {
      key: 'requests',
      label: 'Charger Requests',
      children: (
        <div>
          {renderResultsAndFilters('requests')}
          <div className="inventory-table-wrapper">
            <Table
              columns={chargerRequestsColumns}
              dataSource={getFilteredData('requests')}
              onChange={(pagination, filters, sorter) => {
                handleTableFilterChange(filters);
              }}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} chargers`,
              }}
              rowKey="key"
              scroll={{ x: 'max-content' }}
            />
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="inventory-page">
      <div className="page-header">
        <Breadcrumb
          items={[
            {
              title: <FontAwesomeIcon icon={faHome} />,
            },
            {
              title: 'Inventory'
            }
          ]}
          style={{ color: '#666666' }}
        />
        <div className="inventory-header-top">
          <div className="inventory-header-title-actions">
            <div className="inventory-header-title">
              <h1>Inventory Management</h1>
            </div>
            <div className="inventory-header-secondary-actions">
              <Popover
                content={requestPopoverContent}
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text strong style={{ fontSize: 16 }}>Charger Requests</Text>
                    <Badge
                      count={requestNotifications.length}
                      style={{ backgroundColor: requestNotifications.length > 0 ? colors.primary.main : '#d9d9d9' }}
                    />
                  </div>
                }
                trigger="click"
                placement="bottomRight"
                overlayClassName="inventory-request-popover"
                open={isRequestPopoverOpen}
                onOpenChange={setIsRequestPopoverOpen}
              >
                <div style={{ cursor: 'pointer', position: 'relative' }}>
                  <Badge
                    count={requestNotifications.length}
                    size="small"
                    offset={[-2, 2]}
                    style={{ backgroundColor: colors.primary.main }}
                  >
                    <Button
                      icon={<FontAwesomeIcon icon={faBell} />}
                      className={`inventory-notification-btn ${isRequestPopoverOpen ? 'active' : ''}`}
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1px solid #e5e5e5',
                        backgroundColor: isRequestPopoverOpen ? colors.primary.light : '#fff',
                        color: isRequestPopoverOpen ? colors.primary.main : '#666',
                      }}
                    />
                  </Badge>
                </div>
              </Popover>
              <Dropdown
                menu={{
                  items: [
                    {
                      key: '1',
                      label: 'Download report',
                      onClick: () => message.info('Downloading report...')
                    },
                    {
                      key: '2',
                      label: 'Download stock report',
                      onClick: () => message.info('Downloading stock report...')
                    },
                    {
                      key: '3',
                      label: 'Charger allocation report',
                      onClick: () => setIsExportModalVisible(true)
                    }
                  ]
                }}
                placement="bottomRight"
              >
                <Button type="default" className="inventory-download-btn">
                  <Space>
                    <FontAwesomeIcon icon={faDownload} />
                    <span className="inventory-download-text">Download reports</span>
                    <FontAwesomeIcon icon={faCaretDown} style={{ fontSize: '12px', marginLeft: '4px' }} />
                  </Space>
                </Button>
              </Dropdown>
            </div>
          </div>
          
          <div className="inventory-header-search">
            <CommonSearchInput
              placeholder="Search for chargers, warehouses, clients, etc."
              value={searchText}
              onChange={setSearchText}
              maxWidth="100%"
              minWidth="0"
            />
          </div>

          {(activeTab === 'warehouse' || activeTab === 'client') && (
            <div className="inventory-header-primary-actions">
              {activeTab === 'warehouse' && (
                <Button
                  type="primary"
                  icon={<FontAwesomeIcon icon={faPlus} />}
                  onClick={() => setIsWarehouseModalOpen(true)}
                  className="inventory-add-charger-btn"
                >
                  Add Charger
                </Button>
              )}
              {activeTab === 'client' && (
                <Button
                  type="primary"
                  icon={<FontAwesomeIcon icon={faPlus} />}
                  onClick={() => setIsClientModalOpen(true)}
                  className="inventory-add-charger-btn"
                >
                  Add Charger
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Metric Cards */}
      <div className="inventory-metrics-wrapper">
        <div className="inventory-metrics-container">
          {/* Network Inventory Card */}
          <Card
            className="inventory-metric-card"
            style={{
              backgroundColor: '#f6ffed',
              border: '1px solid #d9f7be'
            }}
            styles={{ body: {
              padding: '8px 10px',
              backgroundColor: '#f6ffed',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            } }}
          >
            <div className="inventory-card-content">
              <div className="inventory-card-header">
                <div 
                  style={{ fontSize: 13, color: '#52c41a', fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => { setActiveTab('network'); setCardFilter(null); }}
                >
                  Network Inventory
                </div>
                <div 
                  style={{ fontSize: 16, color: '#52c41a', fontWeight: 'bold', lineHeight: 1, cursor: 'pointer' }}
                  onClick={() => { setActiveTab('network'); setCardFilter(null); }}
                >
                  {networkChargersData.length}
                </div>
              </div>
              <div className="inventory-card-metrics-grid">
                <MetricButton 
                  label="Installed" 
                  value={networkChargersData.filter(c => c.status === 'Operational').length}
                  color="#52c41a"
                  activeBgColor="#d9f7be"
                  isActive={activeTab === 'network' && cardFilter?.key === 'status' && cardFilter?.value === 'Operational'}
                  onClick={(isActive) => { setActiveTab('network'); setCardFilter(isActive ? null : { key: 'status', value: 'Operational' }); }}
                  labelSize={11}
                  valueSize={13}
                />
                <MetricButton 
                  label="AC" 
                  value={networkChargersData.filter(c => c.type === 'AC').length}
                  color="#52c41a"
                  activeBgColor="#d9f7be"
                  isActive={activeTab === 'network' && cardFilter?.key === 'type' && cardFilter?.value === 'AC'}
                  onClick={(isActive) => { setActiveTab('network'); setCardFilter(isActive ? null : { key: 'type', value: 'AC' }); }}
                  labelSize={11}
                  valueSize={13}
                />
                <MetricButton 
                  label="In-progress" 
                  value={networkChargersData.filter(c => c.status === 'Waiting for Replacement').length}
                  color="#fa8c16"
                  activeBgColor="#ffe7ba"
                  isActive={activeTab === 'network' && cardFilter?.key === 'status' && cardFilter?.value === 'Waiting for Replacement'}
                  onClick={(isActive) => { setActiveTab('network'); setCardFilter(isActive ? null : { key: 'status', value: 'Waiting for Replacement' }); }}
                  labelSize={11}
                  valueSize={13}
                />
                <MetricButton 
                  label="DC" 
                  value={networkChargersData.filter(c => c.type === 'DC').length}
                  color="#52c41a"
                  activeBgColor="#d9f7be"
                  isActive={activeTab === 'network' && cardFilter?.key === 'type' && cardFilter?.value === 'DC'}
                  onClick={(isActive) => { setActiveTab('network'); setCardFilter(isActive ? null : { key: 'type', value: 'DC' }); }}
                  labelSize={11}
                  valueSize={13}
                />
              </div>
            </div>
          </Card>

          {/* Warehouse Inventory Card */}
          <Card
            className="inventory-metric-card"
            style={{
              backgroundColor: '#fff7e6',
              border: '1px solid #ffd591'
            }}
            styles={{ body: {
              padding: '8px 10px',
              backgroundColor: '#fff7e6',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            } }}
          >
            <div className="inventory-card-content">
              <div className="inventory-card-header">
                <div 
                  style={{ fontSize: 13, color: '#fa8c16', fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => { setActiveTab('warehouse'); setCardFilter(null); }}
                >
                  Warehouse Inventory
                </div>
                <div 
                  style={{ fontSize: 16, color: '#fa8c16', fontWeight: 'bold', lineHeight: 1, cursor: 'pointer' }}
                  onClick={() => { setActiveTab('warehouse'); setCardFilter(null); }}
                >
                  {warehouseData.length}
                </div>
              </div>
              <div className="inventory-card-metrics-grid">
                <MetricButton 
                  label="Operational" 
                  value={warehouseData.filter(c => c.status === 'Operational').length}
                  color="#52c41a"
                  activeBgColor="#d9f7be"
                  isActive={activeTab === 'warehouse' && cardFilter?.key === 'status' && cardFilter?.value === 'Operational'}
                  onClick={(isActive) => { setActiveTab('warehouse'); setCardFilter(isActive ? null : { key: 'status', value: 'Operational' }); }}
                  labelSize={11}
                  valueSize={13}
                />
                <MetricButton 
                  label="AC" 
                  value={warehouseData.filter(c => c.type === 'AC').length}
                  color="#fa8c16"
                  activeBgColor="#ffe7ba"
                  isActive={activeTab === 'warehouse' && cardFilter?.key === 'type' && cardFilter?.value === 'AC'}
                  onClick={(isActive) => { setActiveTab('warehouse'); setCardFilter(isActive ? null : { key: 'type', value: 'AC' }); }}
                  labelSize={11}
                  valueSize={13}
                />
                <MetricButton 
                  label="Faulted" 
                  value={warehouseData.filter(c => c.status === 'Faulted').length}
                  color="#ff4d4f"
                  activeBgColor="#ffccc7"
                  isActive={activeTab === 'warehouse' && cardFilter?.key === 'status' && cardFilter?.value === 'Faulted'}
                  onClick={(isActive) => { setActiveTab('warehouse'); setCardFilter(isActive ? null : { key: 'status', value: 'Faulted' }); }}
                  labelSize={11}
                  valueSize={13}
                />
                <MetricButton 
                  label="DC" 
                  value={warehouseData.filter(c => c.type === 'DC').length}
                  color="#fa8c16"
                  activeBgColor="#ffe7ba"
                  isActive={activeTab === 'warehouse' && cardFilter?.key === 'type' && cardFilter?.value === 'DC'}
                  onClick={(isActive) => { setActiveTab('warehouse'); setCardFilter(isActive ? null : { key: 'type', value: 'DC' }); }}
                  labelSize={11}
                  valueSize={13}
                />
              </div>
            </div>
          </Card>

          {/* Client Inventory Card */}
          <Card
            className="inventory-metric-card"
            style={{
              backgroundColor: '#f0f9ff',
              border: '1px solid #bae7ff'
            }}
            styles={{ body: {
              padding: '8px 10px',
              backgroundColor: '#f0f9ff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            } }}
          >
            <div className="inventory-card-content">
              <div className="inventory-card-header">
                <div 
                  style={{ fontSize: 13, color: '#1890ff', fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => { setActiveTab('client'); setCardFilter(null); }}
                >
                  Client Inventory
                </div>
                <div 
                  style={{ fontSize: 16, color: '#1890ff', fontWeight: 'bold', lineHeight: 1, cursor: 'pointer' }}
                  onClick={() => { setActiveTab('client'); setCardFilter(null); }}
                >
                  {clientChargersData.length}
                </div>
              </div>
              <div className="inventory-card-metrics-grid">
                <MetricButton 
                  label="Operational" 
                  value={clientChargersData.filter(c => c.status === 'Operational').length}
                  color="#52c41a"
                  activeBgColor="#d9f7be"
                  isActive={activeTab === 'client' && cardFilter?.key === 'status' && cardFilter?.value === 'Operational'}
                  onClick={(isActive) => { setActiveTab('client'); setCardFilter(isActive ? null : { key: 'status', value: 'Operational' }); }}
                  labelSize={11}
                  valueSize={13}
                />
                <MetricButton 
                  label="AC" 
                  value={clientChargersData.filter(c => c.type === 'AC').length}
                  color="#1890ff"
                  activeBgColor="#bae7ff"
                  isActive={activeTab === 'client' && cardFilter?.key === 'type' && cardFilter?.value === 'AC'}
                  onClick={(isActive) => { setActiveTab('client'); setCardFilter(isActive ? null : { key: 'type', value: 'AC' }); }}
                  labelSize={11}
                  valueSize={13}
                />
                <MetricButton 
                  label="Waiting" 
                  value={clientChargersData.filter(c => c.status === 'Waiting for Replacement').length}
                  color="#fa8c16"
                  activeBgColor="#ffe7ba"
                  isActive={activeTab === 'client' && cardFilter?.key === 'status' && cardFilter?.value === 'Waiting for Replacement'}
                  onClick={(isActive) => { setActiveTab('client'); setCardFilter(isActive ? null : { key: 'status', value: 'Waiting for Replacement' }); }}
                  labelSize={11}
                  valueSize={13}
                />
                <MetricButton 
                  label="DC" 
                  value={clientChargersData.filter(c => c.type === 'DC').length}
                  color="#1890ff"
                  activeBgColor="#bae7ff"
                  isActive={activeTab === 'client' && cardFilter?.key === 'type' && cardFilter?.value === 'DC'}
                  onClick={(isActive) => { setActiveTab('client'); setCardFilter(isActive ? null : { key: 'type', value: 'DC' }); }}
                  labelSize={11}
                  valueSize={13}
                />
              </div>
            </div>
          </Card>

          {/* Charger Requests Card */}
          <Card
            className="inventory-metric-card"
            style={{
              backgroundColor: '#f9f0ff',
              border: '1px solid #d3adf7'
            }}
            styles={{ body: {
              padding: '8px 10px',
              backgroundColor: '#f9f0ff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            } }}
          >
            <div className="inventory-card-content">
              <div className="inventory-card-header">
                <div 
                  style={{ fontSize: 13, color: '#722ed1', fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => { setActiveTab('requests'); setCardFilter(null); }}
                >
                  Charger Requests
                </div>
                <div 
                  style={{ fontSize: 16, color: '#722ed1', fontWeight: 'bold', lineHeight: 1, cursor: 'pointer' }}
                  onClick={() => { setActiveTab('requests'); setCardFilter(null); }}
                >
                  {chargerRequestsData.length}
                </div>
              </div>
              <div className="inventory-card-metrics-grid">
                <MetricButton 
                  label="Requested" 
                  value={chargerRequestsData.filter(c => c.status === 'Requested').length}
                  color="#722ed1"
                  activeBgColor="#efdbff"
                  isActive={activeTab === 'requests' && cardFilter?.key === 'status' && cardFilter?.value === 'Requested'}
                  onClick={(isActive) => { setActiveTab('requests'); setCardFilter(isActive ? null : { key: 'status', value: 'Requested' }); }}
                  labelSize={11}
                  valueSize={13}
                />
                <MetricButton 
                  label="AC" 
                  value={chargerRequestsData.filter(c => c.type === 'AC').length}
                  color="#722ed1"
                  activeBgColor="#efdbff"
                  isActive={activeTab === 'requests' && cardFilter?.key === 'type' && cardFilter?.value === 'AC'}
                  onClick={(isActive) => { setActiveTab('requests'); setCardFilter(isActive ? null : { key: 'type', value: 'AC' }); }}
                  labelSize={11}
                  valueSize={13}
                />
                <MetricButton 
                  label="Approved" 
                  value={chargerRequestsData.filter(c => c.status === 'Approved').length}
                  color="#52c41a"
                  activeBgColor="#d9f7be"
                  isActive={activeTab === 'requests' && cardFilter?.key === 'status' && cardFilter?.value === 'Approved'}
                  onClick={(isActive) => { setActiveTab('requests'); setCardFilter(isActive ? null : { key: 'status', value: 'Approved' }); }}
                  labelSize={11}
                  valueSize={13}
                />
                <MetricButton 
                  label="DC" 
                  value={chargerRequestsData.filter(c => c.type === 'DC').length}
                  color="#722ed1"
                  activeBgColor="#efdbff"
                  isActive={activeTab === 'requests' && cardFilter?.key === 'type' && cardFilter?.value === 'DC'}
                  onClick={(isActive) => { setActiveTab('requests'); setCardFilter(isActive ? null : { key: 'type', value: 'DC' }); }}
                  labelSize={11}
                  valueSize={13}
                />
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div className="page-content inventory-tabs-wrapper">
        <Tabs
          activeKey={activeTab}
          onChange={(key) => { setActiveTab(key); setCardFilter(null); }}
          items={tabItems}
          tabBarExtraContent={
            <div className="inventory-tab-legend">
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#1677ff', flexShrink: 0 }} />
              <span className="inventory-tab-legend-text">
                <span className="inventory-tab-legend-full">
                  {activeTab !== 'requests' ? 'Edited Serial Number' : 'Edited Request'}
                </span>
                <span className="inventory-tab-legend-short">
                  {activeTab !== 'requests' ? 'Edited SN' : 'Edited'}
                </span>
              </span>
            </div>
          }
        />
      </div>

      {/* Warehouse Add Charger Modal */}
      <Modal
        title="Add New Charger to Warehouse"
        open={isWarehouseModalOpen}
        onCancel={() => handleModalCancel(warehouseForm, setIsWarehouseModalOpen)}
        maskClosable={true}
        footer={null}
        width="min(700px, 95vw)"
        className="inventory-modal"
        destroyOnHidden
        closeIcon={<FontAwesomeIcon icon={faXmark} />}
      >
        <Form
          form={warehouseForm}
          layout="vertical"
        >
          {/* Basic Information Section */}
          <div style={{ marginBottom: '24px' }}>
            <div className="inventory-modal-grid">
              <Form.Item
                name="chargerSelection"
                label="Charger"
                rules={[{ required: true, message: 'Please select a charger' }]}
              >
                <Select
                  placeholder="Select charger"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) => {
                    const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                    return label.toLowerCase().includes(input.toLowerCase());
                  }}
                  tagRender={(props) => {
                    const { label, value, closable, onClose } = props;
                    const option = chargerOptions.find(opt => opt.value === value);
                    return (
                      <Tag
                        color="blue"
                        closable={closable}
                        onClose={onClose}
                        style={{ marginRight: 3 }}
                      >
                        {option ? `${option.make} ${option.model}` : label}
                      </Tag>
                    );
                  }}
                  style={{ width: '100%' }}
                >
                  {chargerOptions.map(option => (
                    <Select.Option key={option.value} value={option.value} label={`${option.make} ${option.model} ${option.type}`}>
                      {option.make} {option.model} ({option.type})
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="serialNumber"
                label="Serial Number"
                rules={[{ required: true, message: 'Please enter serial number' }]}
              >
                <Input placeholder="Enter serial number" />
              </Form.Item>

              <Form.Item
                name="quantity"
                label="Quantity"
                rules={[{ required: true, message: 'Please enter quantity' }]}
              >
                <InputNumber
                  placeholder="Enter quantity"
                  min={1}
                  style={{ width: '100%' }}
                />
              </Form.Item>

              <Form.Item
                name="invoiceNumber"
                label="Invoice Number"
                rules={[{ required: true, message: 'Please enter invoice number' }]}
              >
                <Input placeholder="Enter invoice number" />
              </Form.Item>

              <Form.Item
                name="purchaseDate"
                label="Purchase Date"
                rules={[{ required: true, message: 'Please select purchase date' }]}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  placeholder="Select purchase date"
                  format="DD MMM YYYY"
                />
              </Form.Item>

              <Form.Item
                name="warehouseLocation"
                label="Warehouse Location"
                rules={[{ required: true, message: 'Please select warehouse location' }]}
              >
                <Select placeholder="Select warehouse location">
                  <Select.Option value="Main Warehouse">Main Warehouse</Select.Option>
                  <Select.Option value="Regional Hub">Regional Hub</Select.Option>
                  <Select.Option value="Secondary Storage">Secondary Storage</Select.Option>
                </Select>
              </Form.Item>
            </div>
          </div>

          {/* Action Button */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            borderTop: '1px solid #f0f0f0',
            paddingTop: '16px'
          }}>
            <Space>
              <Button onClick={() => handleModalCancel(warehouseForm, setIsWarehouseModalOpen)}>
                Cancel
              </Button>
              <Button
                type="primary"
                onClick={handleWarehouseAdd}
                loading={loading}
                style={{
                  backgroundColor: '#E23151',
                  borderColor: '#E23151',
                  color: 'white'
                }}
              >
                Add to Warehouse
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>

      {/* Client Add Charger Modal */}
      <Modal
        title="Add New Charger to Client Inventory"
        open={isClientModalOpen}
        onCancel={() => handleModalCancel(clientForm, setIsClientModalOpen)}
        maskClosable={true}
        footer={null}
        width="min(500px, 95vw)"
        className="inventory-modal"
        destroyOnHidden
        closeIcon={<FontAwesomeIcon icon={faXmark} />}
      >
        <Form
          form={clientForm}
          layout="vertical"
          initialValues={{
            soldBy: '3rd party' // Always 3rd party
          }}
        >
          <div style={{ padding: '8px 0' }}>
            <Form.Item
              name="clientName"
              label="Client Name"
              rules={[{ required: true, message: 'Please select client name' }]}
              style={{ marginBottom: '12px' }}
            >
              <Select
                placeholder="Select client name"
                showSearch
                optionFilterProp="children"
                filterOption={(input, option) => {
                  const label = option?.label?.toString() || '';
                  return label.toLowerCase().includes(input.toLowerCase());
                }}
              >
                <Select.Option value="TechCorp Solutions">TechCorp Solutions</Select.Option>
                <Select.Option value="PowerGrid Distributors">PowerGrid Distributors</Select.Option>
                <Select.Option value="Mike Chen">Mike Chen</Select.Option>
                <Select.Option value="Lisa Rodriguez">Lisa Rodriguez</Select.Option>
                <Select.Option value="GreenEnergy Corp">GreenEnergy Corp</Select.Option>
                <Select.Option value="Metro Transit Authority">Metro Transit Authority</Select.Option>
                <Select.Option value="Robert Martinez">Robert Martinez</Select.Option>
                <Select.Option value="FleetCharge Solutions">FleetCharge Solutions</Select.Option>
                <Select.Option value="Emily Davis">Emily Davis</Select.Option>
                <Select.Option value="RetailMax Corporation">RetailMax Corporation</Select.Option>
                <Select.Option value="UrbanCharge Networks">UrbanCharge Networks</Select.Option>
                <Select.Option value="James Wilson">James Wilson</Select.Option>
                <Select.Option value="EcoFleet Logistics">EcoFleet Logistics</Select.Option>
                <Select.Option value="Maria Gonzalez">Maria Gonzalez</Select.Option>
                <Select.Option value="SmartCity Infrastructure">SmartCity Infrastructure</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="chargerSelection"
              label="Charger"
              rules={[{ required: true, message: 'Please select a charger' }]}
              style={{ marginBottom: '12px' }}
            >
              <Select
                placeholder="Select charger"
                showSearch
                optionFilterProp="children"
                filterOption={(input, option) => {
                  const label = option?.label?.toString() || '';
                  return label.toLowerCase().includes(input.toLowerCase());
                }}
                style={{ width: '100%' }}
              >
                {chargerOptions.map(option => (
                  <Select.Option key={option.value} value={option.value} label={`${option.make} ${option.model} ${option.type}`}>
                    {option.make} {option.model} ({option.type})
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="serialNumber"
              label="Serial Number"
              rules={[{ required: true, message: 'Please enter serial number' }]}
              style={{ marginBottom: '16px' }}
            >
              <Input placeholder="Enter serial number" />
            </Form.Item>

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '8px',
              borderTop: '1px solid #f0f0f0',
              paddingTop: '12px',
              marginTop: '8px'
            }}>
              <Button onClick={() => handleModalCancel(clientForm, setIsClientModalOpen)}>
                Cancel
              </Button>
              <Button
                type="primary"
                onClick={handleClientAdd}
                loading={loading}
                style={{
                  backgroundColor: '#E23151',
                  borderColor: '#E23151',
                  color: 'white'
                }}
              >
                Add to Client Inventory
              </Button>
            </div>
          </div>
        </Form>
      </Modal>

      {/* Move to Client Inventory Modal */}
      <Modal
        title="Move to Client Inventory"
        open={isMoveToClientModalOpen}
        onCancel={() => handleModalCancel(moveToClientForm, setIsMoveToClientModalOpen)}
        maskClosable={true}
        footer={null}
        width="min(600px, 95vw)"
        className="inventory-modal"
        destroyOnHidden
        closeIcon={<FontAwesomeIcon icon={faXmark} />}
      >
        <Form
          form={moveToClientForm}
          layout="vertical"
          initialValues={{}}
        >
          <div style={{ padding: '20px 0' }}>
            <Form.Item
              label={<span style={{ fontWeight: 'bold' }}>Client Name</span>}
              name="clientName"
              rules={[{ required: true, message: 'Please select client name' }]}
            >
              <Select
                placeholder="Select client name"
                options={clientOptions}
                showSearch
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
              />
            </Form.Item>

            <Form.Item
              label={<span style={{ fontWeight: 'bold' }}>Invoice Number</span>}
              name="invoiceNumber"
              rules={[{ required: true, message: 'Please enter invoice number' }]}
            >
              <Input placeholder="Enter the Invoice Number" />
            </Form.Item>

            <Form.Item
              label={<span style={{ fontWeight: 'bold' }}>Sales/Invoice Date</span>}
              name="salesDate"
              rules={[{ required: true, message: 'Please select sales/invoice date' }]}
            >
              <DatePicker
                style={{ width: '100%' }}
                placeholder="Select sales/invoice date"
                format="D MMM YYYY"
              />
            </Form.Item>

            <Form.Item
              label={<span style={{ fontWeight: 'bold' }}>Add AMC</span>}
              name="amcDate"
            >
              <DatePicker
                style={{ width: '100%' }}
                placeholder="Select AMC date (optional)"
                format="D MMM YYYY"
              />
            </Form.Item>

            <Form.Item
              label={<span style={{ fontWeight: 'bold' }}>Add Spare Items</span>}
              name="spareParts"
            >
              <Button
                type="dashed"
                style={{ width: '100%', height: '40px' }}
                onClick={() => {
                  // This will show spare items details
                  console.log('Add Spare Items clicked - showing spare items details');
                }}
              >
                + Add Spare Items
              </Button>
            </Form.Item>

            <Form.Item
              label={<span style={{ fontWeight: 'bold' }}>Attachments</span>}
              name="attachments"
            >
              <Upload.Dragger
                name="file"
                multiple={false}
                beforeUpload={() => false}
                style={{
                  border: '2px dashed #d9d9d9',
                  borderRadius: '6px',
                  backgroundColor: '#fafafa'
                }}
              >
                <p className="ant-upload-drag-icon">
                  <FontAwesomeIcon icon={faInbox} style={{ fontSize: '48px', color: '#E23151' }} />
                </p>
                <p className="ant-upload-text" style={{ fontSize: '16px', fontWeight: 'bold' }}>
                  Click or drag file to this area to upload
                </p>
                <p className="ant-upload-hint" style={{ fontSize: '12px', color: '#666' }}>
                  Support for a single upload at a time. Strictly prohibited from uploading company data or other banned files.
                </p>
              </Upload.Dragger>
            </Form.Item>

            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px',
              marginTop: '24px',
              paddingTop: '16px',
              borderTop: '1px solid #f0f0f0'
            }}>
              <Button onClick={() => handleModalCancel(moveToClientForm, setIsMoveToClientModalOpen)}>
                Cancel
              </Button>
              <Button
                type="primary"
                onClick={handleMoveToClient}
                loading={loading}
                style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
              >
                Confirm
              </Button>
            </div>
          </div>
        </Form>
      </Modal>

      {/* Edit Charger Modal */}
      <Modal
        title="Edit Charger"
        open={isEditModalOpen}
        onCancel={() => handleModalCancel(editForm, setIsEditModalOpen)}
        maskClosable={true}
        footer={null}
        width="min(600px, 95vw)"
        className="inventory-modal"
        destroyOnHidden
        closeIcon={<FontAwesomeIcon icon={faXmark} />}
      >
        <Form
          form={editForm}
          layout="vertical"
          initialValues={{}}
        >
          <div style={{ padding: '20px 0' }}>
            {/* Charger Selection */}
            <div style={{ marginBottom: '16px' }}>
              <Form.Item
                label={<span style={{ fontWeight: 'bold' }}>Charger Selection</span>}
                name="chargerSelection"
                rules={[{ required: true, message: 'Please select a charger' }]}
              >
                <Select
                  showSearch
                  placeholder="Select charger"
                  optionFilterProp="children"
                  filterOption={(input, option) => {
                    const label = option?.label?.toString() || '';
                    return label.toLowerCase().includes(input.toLowerCase());
                  }}
                  style={{ width: '100%' }}
                >
                  {chargerOptions.map(option => (
                    <Select.Option key={option.value} value={option.value} label={`${option.make} ${option.model} ${option.type}`}>
                      {option.make} {option.model} ({option.type})
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </div>

            {/* Serial Number */}
            <div style={{ marginBottom: '16px' }}>
              <Form.Item
                label={<span style={{ fontWeight: 'bold' }}>Serial Number</span>}
                name="serialNumber"
                rules={[{ required: true, message: 'Please enter serial number' }]}
              >
                <Input placeholder="Enter serial number" />
              </Form.Item>
            </div>

            {/* CPID */}
            <div style={{ marginBottom: '16px' }}>
              <Form.Item
                label={<span style={{ fontWeight: 'bold' }}>CPID</span>}
                name="cpId"
                rules={[{ required: true, message: 'Please enter CPID' }]}
              >
                <Input placeholder="Enter CPID" />
              </Form.Item>
            </div>

            {/* Station */}
            <div style={{ marginBottom: '16px' }}>
              <Form.Item
                label={<span style={{ fontWeight: 'bold' }}>Station</span>}
                name="station"
                rules={[{ required: true, message: 'Please select station' }]}
              >
                <Select
                  placeholder="Select station"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) => {
                    const label = option?.label?.toString() || '';
                    return label.toLowerCase().includes(input.toLowerCase());
                  }}
                >
                  <Select.Option value="Station A">Station A</Select.Option>
                  <Select.Option value="Station B">Station B</Select.Option>
                  <Select.Option value="Station C">Station C</Select.Option>
                  <Select.Option value="Station D">Station D</Select.Option>
                  <Select.Option value="Station E">Station E</Select.Option>
                  <Select.Option value="Station F">Station F</Select.Option>
                  <Select.Option value="Station G">Station G</Select.Option>
                  <Select.Option value="Station H">Station H</Select.Option>
                  <Select.Option value="Station I">Station I</Select.Option>
                  <Select.Option value="Station J">Station J</Select.Option>
                  <Select.Option value="Station K">Station K</Select.Option>
                  <Select.Option value="Station L">Station L</Select.Option>
                  <Select.Option value="Station M">Station M</Select.Option>
                  <Select.Option value="Station N">Station N</Select.Option>
                  <Select.Option value="Station O">Station O</Select.Option>
                  <Select.Option value="Warehouse A">Warehouse A</Select.Option>
                  <Select.Option value="Warehouse B">Warehouse B</Select.Option>
                  <Select.Option value="Warehouse C">Warehouse C</Select.Option>
                  <Select.Option value="Warehouse D">Warehouse D</Select.Option>
                  <Select.Option value="Warehouse E">Warehouse E</Select.Option>
                  <Select.Option value="Warehouse F">Warehouse F</Select.Option>
                  <Select.Option value="Warehouse G">Warehouse G</Select.Option>
                  <Select.Option value="Warehouse H">Warehouse H</Select.Option>
                  <Select.Option value="Warehouse I">Warehouse I</Select.Option>
                  <Select.Option value="Warehouse J">Warehouse J</Select.Option>
                  <Select.Option value="Warehouse K">Warehouse K</Select.Option>
                  <Select.Option value="Warehouse L">Warehouse L</Select.Option>
                  <Select.Option value="Warehouse M">Warehouse M</Select.Option>
                  <Select.Option value="Warehouse N">Warehouse N</Select.Option>
                  <Select.Option value="Warehouse O">Warehouse O</Select.Option>
                  <Select.Option value="Client Site A">Client Site A</Select.Option>
                  <Select.Option value="Client Site B">Client Site B</Select.Option>
                  <Select.Option value="Client Site C">Client Site C</Select.Option>
                  <Select.Option value="Client Site D">Client Site D</Select.Option>
                  <Select.Option value="Client Site E">Client Site E</Select.Option>
                  <Select.Option value="Client Site F">Client Site F</Select.Option>
                  <Select.Option value="Client Site G">Client Site G</Select.Option>
                  <Select.Option value="Client Site H">Client Site H</Select.Option>
                  <Select.Option value="Client Site I">Client Site I</Select.Option>
                  <Select.Option value="Client Site J">Client Site J</Select.Option>
                  <Select.Option value="Client Site K">Client Site K</Select.Option>
                  <Select.Option value="Client Site L">Client Site L</Select.Option>
                  <Select.Option value="Client Site M">Client Site M</Select.Option>
                  <Select.Option value="Client Site N">Client Site N</Select.Option>
                  <Select.Option value="Client Site O">Client Site O</Select.Option>
                </Select>
              </Form.Item>
            </div>

            {/* Add Spare Parts Field */}
            <div style={{ marginBottom: '16px' }}>
              <Form.Item
                label={<span style={{ fontWeight: 'bold' }}>Add Spare Items</span>}
                name="spareParts"
              >
                <Button
                  type="dashed"
                  style={{ width: '100%', height: '40px' }}
                  onClick={() => {
                    // This will show spare parts details
                    console.log('Add Spare Parts clicked - showing spare parts details');
                  }}
                >
                  + Add Spare Items
                </Button>
              </Form.Item>
            </div>

            {/* Move to Client Inventory Button */}
            <div style={{ marginBottom: '24px' }}>
              <Button
                type="default"
                onClick={() => setIsMoveToClientModalOpen(true)}
                style={{
                  borderColor: '#E23151',
                  color: '#E23151',
                  width: '100%'
                }}
              >
                Change Ownership
              </Button>
            </div>

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px',
              marginTop: '24px',
              paddingTop: '16px',
              borderTop: '1px solid #f0f0f0'
            }}>
              <Button onClick={() => handleModalCancel(editForm, setIsEditModalOpen)}>
                Cancel
              </Button>
              <Button
                type="primary"
                onClick={handleEditSave}
                loading={loading}
                style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
              >
                Save Changes
              </Button>
            </div>
          </div>
        </Form>
      </Modal>

      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FontAwesomeIcon icon={faCheck} style={{ color: colors.primary.main }} />
            <span>Approve Charger Request</span>
          </div>
        }
        open={isSerialModalVisible}
        onOk={handleConfirmSerial}
        onCancel={() => setIsSerialModalVisible(false)}
        okText="Approve & Assign"
        cancelText="Cancel"
        okButtonProps={{ style: { backgroundColor: '#E23151', borderColor: '#E23151' } }}
        centered
        width="min(420px, 95vw)"
        className="inventory-modal"
      >
        <div style={{ marginBottom: 20 }}>
          <div style={{ marginBottom: 12 }}>
            <Text type="secondary" style={{ fontSize: 13 }}>
              You are approving the request for <strong>{selectedRequest?.projectName}</strong>.
            </Text>
          </div>
          <Card size="small" style={{ backgroundColor: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 8 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text type="secondary" style={{ fontSize: 12 }}>Model Requested:</Text>
                <Text strong style={{ fontSize: 12 }}>{selectedRequest?.requestedChargerModel}</Text>
              </div>
            </div>
          </Card>
          <div style={{ marginTop: 12 }}>
            <Checkbox checked={isSwappingModel} onChange={(e) => setIsSwappingModel(e.target.checked)}>
              Swap charger model
            </Checkbox>
          </div>
        </div>

        <div style={{ marginBottom: 8 }}>
          <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>Available Units in Inventory:</Text>
          <Select
            showSearch
            placeholder={isSwappingModel ? "Search any model or serial" : "Search serial number from warehouse"}
            style={{ width: '100%' }}
            onChange={setSelectedSerial}
            value={selectedSerial}
            optionFilterProp="children"
            dropdownStyle={{ borderRadius: 8 }}
          >
            {warehouseData
              .filter(item => {
                if (isSwappingModel) return item.status === 'New';
                const requestedModel = selectedRequest?.requestedChargerModel?.toLowerCase() || '';
                const currentModel = `${item.make} ${item.model}`.toLowerCase();
                return currentModel === requestedModel && item.status === 'New';
              })
              .map(item => (
                <Select.Option key={item.serialNumber} value={item.serialNumber} label={item.serialNumber}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <span style={{ fontFamily: isSwappingModel ? 'IBM Plex Sans' : 'IBM Plex Mono', fontSize: 12 }}>
                      {isSwappingModel ? `${item.make} ${item.model} - ${item.serialNumber}` : item.serialNumber}
                    </span>
                    <Tag style={{ fontSize: 10, margin: 0 }}>{item.warehouseLocation}</Tag>
                  </div>
                </Select.Option>
              ))}
          </Select>

          {isSwappingModel && (
            <div style={{ marginTop: 16 }}>
              <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>
                Reason for swap:
              </Text>
              <Input.TextArea
                rows={3}
                placeholder="Add a comment to explain why this model is being swapped..."
                value={swapReason}
                onChange={(e) => setSwapReason(e.target.value)}
              />
            </div>
          )}

          {!isSwappingModel && warehouseData.filter(item => {
            const requestedModel = selectedRequest?.requestedChargerModel?.toLowerCase() || '';
            const currentModel = `${item.make} ${item.model}`.toLowerCase();
            return currentModel === requestedModel && item.status === 'New';
          }).length === 0 && (
              <div style={{ marginTop: 12, padding: '8px 12px', backgroundColor: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6 }}>
                <Text type="danger" style={{ fontSize: 12, display: 'block' }}>
                  <FontAwesomeIcon icon={faXmark} style={{ marginRight: 8 }} />
                  No available "{selectedRequest?.requestedChargerModel}" units in inventory.
                </Text>
              </div>
            )}
        </div>
      </Modal>

      {/* Edit Serial Number Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FontAwesomeIcon icon={faEdit} style={{ color: '#E23151' }} />
            <span>Edit Serial Number</span>
          </div>
        }
        open={isSNModalOpen}
        onOk={handleSNSave}
        onCancel={() => {
          setIsSNModalOpen(false);
          setEditingSNRecord(null);
        }}
        okText="Save Changes"
        cancelText="Cancel"
        okButtonProps={{ style: { backgroundColor: '#E23151', borderColor: '#E23151' }, loading: loading }}
        centered
        width="min(400px, 95vw)"
        className="inventory-modal"
        destroyOnHidden
      >
        <Form form={snEditForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item label="Original Serial Number" name="originalSerialNumber">
            <Input disabled style={{ fontFamily: 'IBM Plex Mono' }} />
          </Form.Item>
          <Form.Item 
            label="New Serial Number" 
            name="newSerialNumber" 
            rules={[
              { required: true, message: 'Please enter a new serial number' },
              { whitespace: true, message: 'Serial number cannot be empty whitespace' }
            ]}
          >
            <Input placeholder="Enter new serial number" style={{ fontFamily: 'IBM Plex Mono' }} />
          </Form.Item>
          <Form.Item 
            label="Reason for Change" 
            name="reason" 
            rules={[
              { required: true, message: 'Please enter a reason for the change' },
              { whitespace: true, message: 'Reason cannot be empty whitespace' }
            ]}
          >
            <Input.TextArea placeholder="Provide a brief explanation for editing the serial number..." rows={2} style={{ resize: 'none' }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Edited Serial Number Legend History Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FontAwesomeIcon icon={faHistory} style={{ color: '#E23151' }} />
            <span>Legend: Edited Serial Numbers History</span>
          </div>
        }
        open={isHistoryModalVisible}
        onCancel={() => {
          setIsHistoryModalVisible(false);
          setSelectedHistorySN(null);
        }}
        footer={[
          <Button key="close" type="primary" onClick={() => setIsHistoryModalVisible(false)} style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}>
            Close
          </Button>
        ]}
        centered
        width="min(750px, 95vw)"
        className="inventory-modal"
        destroyOnHidden
      >
        <div style={{ marginTop: 16 }}>
          <Table
            dataSource={inventoryStore.getSNEditHistory()}
            rowKey="originalSN"
            pagination={{ pageSize: 5 }}
            scroll={{ x: 'max-content' }}
            columns={[
              {
                title: 'Original SN',
                dataIndex: 'originalSN',
                key: 'originalSN',
                render: (val) => <span style={{ fontFamily: 'IBM Plex Mono', fontWeight: 500 }}>{val}</span>
              },
              {
                title: 'Current Edited Serial Number',
                dataIndex: 'currentSN',
                key: 'currentSN',
                render: (val) => <span style={{ fontFamily: 'IBM Plex Mono', color: '#E23151', fontWeight: 600 }}>{val}</span>
              },
              {
                title: 'Edited By',
                dataIndex: 'editedBy',
                key: 'editedBy',
                render: (val) => <Tag color="blue">{val}</Tag>
              },
              {
                title: 'Reason for Change',
                dataIndex: 'reason',
                key: 'reason',
                render: (val) => <span style={{ fontStyle: 'italic', color: '#555' }}>{val || 'No reason provided'}</span>
              },
              {
                title: 'Last Modified',
                dataIndex: 'timestamp',
                key: 'timestamp',
                render: (val) => dayjs(val).format('D MMM YYYY, h:mm a')
              },
              {
                title: 'Previous Values',
                dataIndex: 'previousValues',
                key: 'previousValues',
                render: (vals) => (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {vals && vals.length > 0 ? (
                      vals.map((v: string) => <Tag key={v} style={{ fontFamily: 'IBM Plex Mono', fontSize: 10 }}>{v}</Tag>)
                    ) : (
                      <span style={{ color: '#999', fontSize: 11 }}>None</span>
                    )}
                  </div>
                )
              }
            ]}
          />
        </div>
      </Modal>

      <Modal
        title="Export Charger Allocation Report"
        open={isExportModalVisible}
        onOk={() => {
          setIsExportModalVisible(false);
          message.success('Charger allocation report downloaded successfully.');
          setExportFields({
            forecastDates: false,
            stationCustomFields: false,
            projectCustomFields: false,
            chargerCustomFields: false
          });
        }}
        onCancel={() => setIsExportModalVisible(false)}
        okText="Export"
        cancelText="Cancel"
        okButtonProps={{ style: { backgroundColor: '#E23151', borderColor: '#E23151' } }}
        width="min(500px, 95vw)"
        className="inventory-modal"
      >
        <div style={{ marginBottom: 16 }}>
          <Text strong>Fields to include in the report in both charger and request sheet:</Text>
        </div>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Checkbox 
            checked={exportFields.forecastDates}
            onChange={(e) => setExportFields(prev => ({ ...prev, forecastDates: e.target.checked }))}
          >
            Forecast Dates
          </Checkbox>
          <Checkbox 
            checked={exportFields.stationCustomFields}
            onChange={(e) => setExportFields(prev => ({ ...prev, stationCustomFields: e.target.checked }))}
          >
            Station Custom Fields
          </Checkbox>
          <Checkbox 
            checked={exportFields.projectCustomFields}
            onChange={(e) => setExportFields(prev => ({ ...prev, projectCustomFields: e.target.checked }))}
          >
            Project Custom Fields
          </Checkbox>
          <Checkbox 
            checked={exportFields.chargerCustomFields}
            onChange={(e) => setExportFields(prev => ({ ...prev, chargerCustomFields: e.target.checked }))}
          >
            Charger Custom Fields
          </Checkbox>
        </Space>
      </Modal>

      {/* Edit Request Modal */}
      <Modal
        title="Edit Charger Request"
        open={isRequestEditModalOpen}
        onCancel={() => {
          setIsRequestEditModalOpen(false);
          setEditingRequestRecord(null);
        }}
        width="min(500px, 95vw)"
        className="inventory-modal"
        onOk={() => {
          requestEditForm.validateFields().then(values => {
            if (editingRequestRecord) {
              setChargerRequestsData(prev => prev.map(item => {
                if (item.key === editingRequestRecord.key) {
                  const historyItem = {
                    make: item.make,
                    model: item.model,
                    power: item.power,
                    timestamp: new Date().toISOString()
                  };
                  return {
                    ...item,
                    make: values.make,
                    model: values.model,
                    power: values.power,
                    requestEditHistory: [...(item.requestEditHistory || []), historyItem]
                  };
                }
                return item;
              }));
              message.success('Request updated successfully');
            }
            setIsRequestEditModalOpen(false);
            setEditingRequestRecord(null);
          });
        }}
        okText="Save"
        cancelText="Cancel"
      >
        <Form form={requestEditForm} layout="vertical">
          <Form.Item name="make" label="Make" rules={[{ required: true, message: 'Please enter Make' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="model" label="Model" rules={[{ required: true, message: 'Please enter Model' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="power" label="Power" rules={[{ required: true, message: 'Please enter Power' }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Inventory;
