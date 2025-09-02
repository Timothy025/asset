import React, { useState } from 'react';
import { Button, Table, Tag, Input, Breadcrumb, Tabs } from 'antd';
import { SearchOutlined, PlusOutlined, DownloadOutlined, HomeOutlined, EditOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import './Inventory.css';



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
  status: 'Operational' | 'Faulted' | 'Maintenance Required' | 'Offline';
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
  status: 'Operational' | 'Faulted' | 'Maintenance Required' | 'Offline';
  warehouseLocation: string;
}

interface ClientChargerData {
  key: string;
  serialNumber: string;
  make: string;
  model: string;
  type: 'AC' | 'DC';
  power: string;
  connectors: number;
  client: string;
  location: string;
  status: 'Active' | 'Inactive' | 'Maintenance';
  lastUpdated: string;
}

const Inventory: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState('network');

  // Mock data for Network Chargers
  const networkChargersData: ChargerData[] = [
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
      status: 'Operational'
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
      status: 'Operational'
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
      status: 'Maintenance Required'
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
      status: 'Operational'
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
      status: 'Faulted'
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
      status: 'Offline'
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
      status: 'Operational'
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
      status: 'Maintenance Required'
    }
  ];

  // Mock data for Warehouse
  const warehouseData: WarehouseData[] = [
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
      status: 'Operational',
      warehouseLocation: 'Main Warehouse'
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
      status: 'Operational',
      warehouseLocation: 'Regional Hub'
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
      status: 'Maintenance Required',
      warehouseLocation: 'Secondary Storage'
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
      status: 'Operational',
      warehouseLocation: 'Main Warehouse'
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
      status: 'Offline',
      warehouseLocation: 'Regional Hub'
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
      status: 'Faulted',
      warehouseLocation: 'Secondary Storage'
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
      status: 'Operational',
      warehouseLocation: 'Main Warehouse'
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
      status: 'Maintenance Required',
      warehouseLocation: 'Regional Hub'
    }
  ];

  // Mock data for Client Chargers
  const clientChargersData: ClientChargerData[] = [
    {
      key: '1',
      serialNumber: 'BB78421C6D4408',
      make: 'BrightBlu',
      model: 'Jolt 22',
      type: 'AC',
      power: '22 kW',
      connectors: 2,
      client: 'Company A',
      location: 'Client Site A',
      status: 'Active',
      lastUpdated: '2024-01-15'
    },
    {
      key: '2',
      serialNumber: 'BB78421C6D4409',
      make: 'ABB',
      model: 'Terra 44',
      type: 'DC',
      power: '44 kW',
      connectors: 1,
      client: 'Company B',
      location: 'Client Site B',
      status: 'Active',
      lastUpdated: '2024-01-15'
    },
    {
      key: '3',
      serialNumber: 'BB78421C6D4410',
      make: 'BrightBlu',
      model: 'Jolt 22',
      type: 'AC',
      power: '22 kW',
      connectors: 2,
      client: 'Company C',
      location: 'Client Site C',
      status: 'Maintenance',
      lastUpdated: '2024-01-15'
    },
    {
      key: '4',
      serialNumber: 'BB78421C6D4424',
      make: 'BrightBlu',
      model: 'Jolt 35',
      type: 'AC',
      power: '35 kW',
      connectors: 2,
      client: 'Company D',
      location: 'Client Site D',
      status: 'Active',
      lastUpdated: '2024-01-20'
    },
    {
      key: '5',
      serialNumber: 'BB78421C6D4425',
      make: 'ABB',
      model: 'Terra 75',
      type: 'DC',
      power: '75 kW',
      connectors: 2,
      client: 'Company E',
      location: 'Client Site E',
      status: 'Inactive',
      lastUpdated: '2024-01-18'
    },
    {
      key: '6',
      serialNumber: 'BB78421C6D4426',
      make: 'BrightBlu',
      model: 'Jolt 28',
      type: 'AC',
      power: '28 kW',
      connectors: 3,
      client: 'Company F',
      location: 'Client Site F',
      status: 'Active',
      lastUpdated: '2024-01-22'
    },
    {
      key: '7',
      serialNumber: 'BB78421C6D4427',
      make: 'ABB',
      model: 'Terra 100',
      type: 'DC',
      power: '100 kW',
      connectors: 1,
      client: 'Company G',
      location: 'Client Site G',
      status: 'Maintenance',
      lastUpdated: '2024-01-19'
    },
    {
      key: '8',
      serialNumber: 'BB78421C6D4428',
      make: 'BrightBlu',
      model: 'Jolt 45',
      type: 'AC',
      power: '45 kW',
      connectors: 2,
      client: 'Company H',
      location: 'Client Site H',
      status: 'Active',
      lastUpdated: '2024-01-21'
    }
  ];

  // Network Chargers columns
  const networkChargersColumns: ColumnsType<ChargerData> = [
    {
      title: 'Serial # | Invoice #',
      key: 'serialInvoice',
      width: 150,
      sorter: (a, b) => a.serialNumber.localeCompare(b.serialNumber),
      filters: [{ text: 'BB78', value: 'BB78' }, { text: 'BB94', value: 'BB94' }],
      onFilter: (value, record) => record.serialNumber.includes(value as string),
      render: (_, record) => (
        <div>
          <div className="serial-number">{record.serialNumber}</div>
          <div className="invoice-number">Invoice: {record.invoiceNumber}</div>
        </div>
      ),
    },
    {
      title: 'CPID | Station',
      key: 'cpStation',
      width: 150,
      sorter: (a, b) => a.cpId.localeCompare(b.cpId),
      filters: [{ text: 'CP001', value: 'CP001' }, { text: 'CP002', value: 'CP002' }],
      onFilter: (value, record) => record.cpId === value,
      render: (_, record) => (
        <div>
          <div className="cp-id">{record.cpId}</div>
          <div className="station-name">{record.station}</div>
        </div>
      ),
    },
    {
      title: 'OEM | Model',
      key: 'oemModel',
      width: 150,
      sorter: (a, b) => a.make.localeCompare(b.make),
      filters: [{ text: 'BrightBlu', value: 'BrightBlu' }, { text: 'ABB', value: 'ABB' }],
      onFilter: (value, record) => record.make === value,
      render: (_, record) => (
        <div>
          <div className="oem-name">{record.make}</div>
          <div className="model-name">{record.model}</div>
        </div>
      ),
    },
    {
      title: 'Type | Power',
      key: 'typePower',
      width: 120,
      sorter: (a, b) => a.type.localeCompare(b.type),
      filters: [{ text: 'AC', value: 'AC' }, { text: 'DC', value: 'DC' }],
      onFilter: (value, record) => record.type === value,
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
      onFilter: (value, record) => record.connectors === value,
      render: (_, record) => (
        <div>
          <div className="connector-count">{record.connectors}</div>
        </div>
      ),
    },
    {
      title: 'Ownership',
      key: 'ownership',
      width: 140,
      sorter: (a, b) => a.ownership.localeCompare(b.ownership),
      filters: [{ text: 'Company Owned', value: 'Company Owned' }, { text: 'Client Owned', value: 'Client Owned' }],
      onFilter: (value, record) => record.ownership === value,
      render: (_, record) => (
        <Tag color={record.ownership === 'Company Owned' ? 'blue' : 'purple'}>
          {record.ownership === 'Company Owned' ? 'Company' : 'Client'}
        </Tag>
      ),
    },
    {
      title: 'Warranty',
      key: 'warrantyExpiration',
      width: 150,
      sorter: (a, b) => a.warrantyExpiration.localeCompare(b.warrantyExpiration),
      filters: [{ text: '2025-12-31', value: '2025-12-31' }, { text: '2026-06-30', value: '2026-06-30' }],
      onFilter: (value, record) => record.warrantyExpiration === value,
      render: (_, record) => (
        <div className="warranty-date">{record.warrantyExpiration}</div>
      ),
    },
    {
            title: 'Status',
      key: 'status',
      width: 140,
      sorter: (a, b) => a.status.localeCompare(b.status),
      filters: [
        { text: 'Operational', value: 'Operational' },
        { text: 'Faulted', value: 'Faulted' },
        { text: 'Maintenance Required', value: 'Maintenance Required' },
        { text: 'Offline', value: 'Offline' }
      ],
      onFilter: (value, record) => record.status === value,
      render: (_, record) => {
        const colorMap: Record<string, string> = {
          'Operational': 'green',
          'Faulted': 'red',
          'Maintenance Required': 'orange',
          'Offline': 'default'
        };
        return <Tag color={colorMap[record.status]}>{record.status}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: () => (
        <div>
          <div className="action-button">
            <Button type="text" icon={<EditOutlined style={{ color: '#1890ff' }} />} size="small" />
          </div>
        </div>
      ),
    },
  ];

  // Warehouse columns
  const warehouseColumns: ColumnsType<WarehouseData> = [
    {
      title: 'Serial # | Invoice #',
      key: 'serialNumber',
      width: 150,
      sorter: (a, b) => a.serialNumber.localeCompare(b.serialNumber),
      filters: [{ text: 'BB78', value: 'BB78' }],
      onFilter: (value, record) => record.serialNumber.includes(value as string),
      render: (_, record) => (
        <div>
          <div className="serial-number">{record.serialNumber}</div>
          <div className="invoice-number">Invoice: {record.invoiceNumber}</div>
        </div>
      ),
    },
    {
      title: 'CPID | Station',
      key: 'cpId',
      width: 140,
      sorter: (a, b) => a.cpId.localeCompare(b.cpId),
      filters: [{ text: 'CP004', value: 'CP004' }, { text: 'CP005', value: 'CP005' }],
      onFilter: (value, record) => record.cpId === value,
      render: (_, record) => (
        <div>
          <div className="cp-id">{record.cpId}</div>
          <div className="station-name">{record.station}</div>
        </div>
      ),
    },
    {
      title: 'OEM | Model',
      key: 'oemModel',
      width: 150,
      sorter: (a, b) => a.make.localeCompare(b.make),
      filters: [{ text: 'BrightBlu', value: 'BrightBlu' }, { text: 'ABB', value: 'ABB' }],
      onFilter: (value, record) => record.make === value,
      render: (_, record) => (
        <div>
          <div className="oem-name">{record.make}</div>
          <div className="model-name">{record.model}</div>
        </div>
      ),
    },
    {
      title: 'Type | Power',
      key: 'typePower',
      width: 120,
      sorter: (a, b) => a.type.localeCompare(b.type),
      filters: [{ text: 'AC', value: 'AC' }, { text: 'DC', value: 'DC' }],
      onFilter: (value, record) => record.type === value,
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
      onFilter: (value, record) => record.connectors === value,
      render: (_, record) => (
        <div>
          <div className="connector-count">{record.connectors}</div>
        </div>
      ),
    },
    {
      title: 'Ownership',
      key: 'ownership',
      width: 140,
      render: () => (
        <Tag color="blue">Company</Tag>
      ),
    },
    {
      title: 'Warranty',
      key: 'warrantyExpiration',
      width: 150,
      sorter: (a, b) => a.warrantyExpiration.localeCompare(b.warrantyExpiration),
      filters: [{ text: '2025-12-31', value: '2025-12-31' }, { text: '2026-06-30', value: '2026-06-30' }],
      onFilter: (value, record) => record.warrantyExpiration === value,
      render: (_, record) => (
        <div className="warranty-date">{record.warrantyExpiration}</div>
      ),
    },
    {
      title: 'Warehouse',
      key: 'warehouseLocation',
      width: 140,
      sorter: (a, b) => a.warehouseLocation.localeCompare(b.warehouseLocation),
      filters: [{ text: 'Main Warehouse', value: 'Main Warehouse' }, { text: 'Regional Hub', value: 'Regional Hub' }],
      onFilter: (value, record) => record.warehouseLocation === value,
      render: (_, record) => (
        <Tag color="default">{record.warehouseLocation}</Tag>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 140,
      sorter: (a, b) => a.status.localeCompare(b.status),
      filters: [
        { text: 'Operational', value: 'Operational' },
        { text: 'Faulted', value: 'Faulted' },
        { text: 'Maintenance Required', value: 'Maintenance Required' },
        { text: 'Offline', value: 'Offline' }
      ],
      onFilter: (value, record) => record.status === value,
      render: (_, record) => {
        const colorMap: Record<string, string> = {
          'Operational': 'green',
          'Faulted': 'red',
          'Maintenance Required': 'orange',
          'Offline': 'default'
        };
        return <Tag color={colorMap[record.status]}>{record.status}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: () => (
        <div>
          <div className="action-button">
            <Button type="text" icon={<EditOutlined style={{ color: '#1890ff' }} />} size="small" />
          </div>
        </div>
      ),
    },
  ];

  // Client Chargers columns
  const clientChargersColumns: ColumnsType<ClientChargerData> = [
    {
      title: 'Serial # | ID',
      key: 'serialNumber',
      width: 150,
      sorter: (a, b) => a.serialNumber.localeCompare(b.serialNumber),
      filters: [{ text: 'BB78', value: 'BB78' }],
      onFilter: (value, record) => record.serialNumber.includes(value as string),
      render: (_, record) => (
        <div>
          <div className="serial-number">{record.serialNumber}</div>
          <div className="serial-id">ID: {record.serialNumber.slice(-8)}</div>
        </div>
      ),
    },
    {
      title: 'Make | Model',
      key: 'makeModel',
      width: 150,
      sorter: (a, b) => a.make.localeCompare(b.make),
      filters: [{ text: 'BrightBlu', value: 'BrightBlu' }, { text: 'ABB', value: 'ABB' }],
      onFilter: (value, record) => record.make === value,
      render: (_, record) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <div style={{ fontWeight: '500' }}>{record.make}</div>
          <div style={{ color: '#8c8c8c', fontSize: '12px' }}>{record.model}</div>
        </div>
      ),
    },
    {
      title: 'Type | Power',
      key: 'typePower',
      width: 120,
      sorter: (a, b) => a.type.localeCompare(b.type),
      filters: [{ text: 'AC', value: 'AC' }, { text: 'DC', value: 'DC' }],
      onFilter: (value, record) => record.type === value,
      render: (_, record) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <div style={{ fontWeight: '500' }}>{record.type}</div>
          <div style={{ color: '#8c8c8c', fontSize: '12px' }}>{record.power}</div>
        </div>
      ),
    },
    {
      title: 'Connectors',
      dataIndex: 'connectors',
      key: 'connectors',
      width: 100,
      sorter: (a, b) => a.connectors - b.connectors,
      filters: [{ text: '1', value: 1 }, { text: '2', value: 2 }],
      onFilter: (value, record) => record.connectors === value,
      render: (connectors: number) => (
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
          {Array.from({ length: connectors }, (_, i) => (
            <div
              key={i}
              style={{
                width: '16px', height: '16px', backgroundColor: '#1890ff', borderRadius: '2px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
                fontSize: '10px', fontWeight: 'bold'
              }}
            >
              {connectors}
            </div>
          ))}
        </div>
      ),
    },
    {
      title: 'Client | Type',
      key: 'client',
      width: 140,
      sorter: (a, b) => a.client.localeCompare(b.client),
      filters: [{ text: 'Company A', value: 'Company A' }, { text: 'Company B', value: 'Company B' }, { text: 'Company C', value: 'Company C' }],
      onFilter: (value, record) => record.client === value,
      render: (_, record) => (
        <div>
          <div className="client-name">{record.client}</div>
          <div className="client-type">Business Client</div>
        </div>
      ),
    },
    {
      title: 'Location | Site',
      key: 'location',
      width: 160,
      sorter: (a, b) => a.location.localeCompare(b.location),
      filters: [{ text: 'Client Site A', value: 'Client Site A' }, { text: 'Client Site B', value: 'Client Site B' }, { text: 'Client Site C', value: 'Client Site C' }],
      onFilter: (value, record) => record.location === value,
      render: (_, record) => (
        <div>
          <div className="location-name">{record.location}</div>
          <div className="site-type">Charging Station</div>
        </div>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 140,
      sorter: (a, b) => a.status.localeCompare(b.status),
      filters: [
        { text: 'Active', value: 'Active' },
        { text: 'Inactive', value: 'Inactive' },
        { text: 'Maintenance', value: 'Maintenance' }
      ],
      onFilter: (value, record) => record.status === value,
      render: (_, record) => {
        const colorMap: Record<string, string> = {
          'Active': 'green',
          'Inactive': 'red',
          'Maintenance': 'orange'
        };
        return <Tag color={colorMap[record.status]}>{record.status}</Tag>;
      },
    },
    {
      title: 'Last Updated | Age',
      key: 'lastUpdated',
      width: 140,
      sorter: (a, b) => a.lastUpdated.localeCompare(b.lastUpdated),
      render: (_, record) => (
        <div>
          <div className="update-date">{record.lastUpdated}</div>
          <div className="update-age">2 days ago</div>
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: () => (
        <div>
          <div className="action-button">
            <Button type="text" icon={<EditOutlined style={{ color: '#1890ff' }} />} size="small" />
          </div>
        </div>
      ),
    },
  ];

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
      default:
        data = networkChargersData;
    }

    if (searchText) {
      return data.filter(item => 
        Object.values(item).some(value => 
          value && value.toString().toLowerCase().includes(searchText.toLowerCase())
        )
      );
    }
    return data;
  };

  const tabItems = [
    {
      key: 'network',
      label: 'Network Chargers',
      children: (
        <div style={{ overflowX: 'auto' }}>
          <Table
            columns={networkChargersColumns}
            dataSource={getFilteredData('network')}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} chargers`,
            }}
            rowKey="key"
          />
        </div>
      )
    },
    {
      key: 'warehouse',
      label: 'Warehouse',
      children: (
        <div style={{ overflowX: 'auto' }}>
          <Table
            columns={warehouseColumns}
            dataSource={getFilteredData('warehouse')}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} chargers`,
            }}
            rowKey="key"
          />
        </div>
      )
    },
    {
      key: 'client',
      label: 'Client Charger',
      children: (
        <div style={{ overflowX: 'auto' }}>
          <Table
            columns={clientChargersColumns}
            dataSource={getFilteredData('client')}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} chargers`,
            }}
            rowKey="key"
          />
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
              title: <HomeOutlined />,
            },
            {
              title: 'Inventory'
            }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h1>Inventory Management</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Input
              placeholder="Search for chargers, warehouses, clients, etc."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 300 }}
            />
            <Button type="primary" icon={<PlusOutlined />}>
              Add Charger
            </Button>
            <Button icon={<DownloadOutlined />}>
              Export
            </Button>
          </div>
        </div>
      </div>

      <div className="page-content">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
        />
      </div>
    </div>
  );
};

export default Inventory;
