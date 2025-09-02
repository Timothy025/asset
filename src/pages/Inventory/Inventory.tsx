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
  invoiceNumber: string;
  cpId: string;
  station: string;
  make: string;
  model: string;
  type: 'AC' | 'DC';
  power: string;
  connectors: number;
  ownership: 'Client Owned';
  warrantyExpiration: string;
  status: 'Operational' | 'Faulted' | 'Maintenance Required' | 'Offline';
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
      status: 'Operational'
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
      status: 'Faulted'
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
      status: 'Operational'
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
      status: 'Offline'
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
      status: 'Maintenance Required'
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
      status: 'Operational'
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
      status: 'Operational'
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
      status: 'Operational',
      warehouseLocation: 'Main Warehouse'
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
      status: 'Faulted',
      warehouseLocation: 'Secondary Storage'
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
      status: 'Operational',
      warehouseLocation: 'Regional Hub'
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
      status: 'Offline',
      warehouseLocation: 'Main Warehouse'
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
      status: 'Maintenance Required',
      warehouseLocation: 'Secondary Storage'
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
      status: 'Operational',
      warehouseLocation: 'Regional Hub'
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
      status: 'Operational',
      warehouseLocation: 'Main Warehouse'
    }
  ];

  // Mock data for Client Chargers
  const clientChargersData: ClientChargerData[] = [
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
      warrantyExpiration: '2025-12-31',
      status: 'Operational'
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
      warrantyExpiration: '2026-06-30',
      status: 'Operational'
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
      warrantyExpiration: '2025-12-31',
      status: 'Maintenance Required'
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
      warrantyExpiration: '2026-12-31',
      status: 'Operational'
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
      warrantyExpiration: '2025-08-15',
      status: 'Offline'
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
      warrantyExpiration: '2026-03-20',
      status: 'Operational'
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
      warrantyExpiration: '2025-11-30',
      status: 'Maintenance Required'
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
      warrantyExpiration: '2026-09-15',
      status: 'Operational'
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
      warrantyExpiration: '2026-05-15',
      status: 'Operational'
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
      warrantyExpiration: '2025-07-20',
      status: 'Offline'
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
      warrantyExpiration: '2026-02-28',
      status: 'Operational'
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
      warrantyExpiration: '2025-10-10',
      status: 'Maintenance Required'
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
      warrantyExpiration: '2026-08-30',
      status: 'Operational'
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
      warrantyExpiration: '2025-11-25',
      status: 'Operational'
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
      warrantyExpiration: '2026-01-15',
      status: 'Offline'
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
      filters: [{ text: 'CP001', value: 'CP001' }, { text: 'CP002', value: 'CP002' }, { text: 'CP003', value: 'CP003' }],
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
      onFilter: (value, record) => record.connectors === value,
      render: (connectors: number) => connectors,
    },
    {
      title: 'Ownership',
      key: 'ownership',
      width: 140,
      render: () => (
        <Tag color="purple">Client</Tag>
      ),
    },
    {
      title: 'Warranty',
      key: 'warrantyExpiration',
      width: 120,
      sorter: (a, b) => a.warrantyExpiration.localeCompare(b.warrantyExpiration),
      filters: [
        { text: '2025', value: '2025' },
        { text: '2026', value: '2026' }
      ],
      onFilter: (value, record) => record.warrantyExpiration.includes(value as string),
      render: (_, record) => record.warrantyExpiration,
    },
    {
      title: 'Status',
      key: 'status',
      width: 140,
      sorter: (a, b) => a.status.localeCompare(b.status),
      filters: [
        { text: 'Operational', value: 'Operational' },
        { text: 'Maintenance Required', value: 'Maintenance Required' },
        { text: 'Offline', value: 'Offline' }
      ],
      onFilter: (value, record) => record.status === value,
      render: (_, record) => {
        const colorMap: Record<string, string> = {
          'Operational': 'green',
          'Maintenance Required': 'orange',
          'Offline': 'red',
          'Faulted': 'red'
        };
        return <Tag color={colorMap[record.status]}>{record.status}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: () => (
        <Button type="text" icon={<EditOutlined style={{ color: '#1890ff' }} />} size="small" />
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
