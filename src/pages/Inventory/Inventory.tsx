import React, { useState } from 'react';
import { Typography, Button, Table, Tag, Space, Input, Breadcrumb, Tabs } from 'antd';
import { SearchOutlined, PlusOutlined, DownloadOutlined, HomeOutlined, EditOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';
import './Inventory.css';

const { Title } = Typography;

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
  ownership: 'Company Owned' | 'Customer Owned';
  warrantyExpiration: string;
  status: 'Operational' | 'Faulted' | 'Maintenance Required' | 'Offline';
}

interface WarehouseData {
  key: string;
  serialNumber: string;
  invoiceNumber: string;
  make: string;
  model: string;
  type: 'AC' | 'DC';
  power: string;
  connectors: number;
  warrantyExpiration: string;
  warehouse: string;
  ownership: 'Company Owned' | 'Franchise';
  condition: 'New' | 'Used' | 'Damaged' | 'Refurbished';
  lastUpdated: string;
}

interface CustomerChargerData {
  key: string;
  serialNumber: string;
  make: string;
  model: string;
  type: 'AC' | 'DC';
  power: string;
  connectors: number;
  customer: string;
  location: string;
  status: 'Active' | 'Inactive' | 'Maintenance';
  lastUpdated: string;
}

const Inventory: React.FC = () => {
  const navigate = useNavigate();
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
      ownership: 'Customer Owned',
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
    }
  ];

  // Mock data for Warehouse
  const warehouseData: WarehouseData[] = [
    {
      key: '1',
      serialNumber: 'BB78421C6D4408',
      invoiceNumber: 'BB/25-26/072',
      make: 'BrightBlu',
      model: 'Jolt 22',
      type: 'AC',
      power: '22 kW',
      connectors: 1,
      warrantyExpiration: 'Yet to be commissioned',
      warehouse: 'TIRUPUR',
      ownership: 'Company Owned',
      condition: 'New',
      lastUpdated: '2024-01-15'
    },
    {
      key: '2',
      serialNumber: 'BB78421C6D4409',
      invoiceNumber: 'BB/25-26/073',
      make: 'ABB',
      model: 'Terra 44',
      type: 'DC',
      power: '44 kW',
      connectors: 1,
      warrantyExpiration: 'Yet to be commissioned',
      warehouse: 'TIRUPUR',
      ownership: 'Company Owned',
      condition: 'New',
      lastUpdated: '2024-01-15'
    },
    {
      key: '3',
      serialNumber: 'BB78421C6D4410',
      invoiceNumber: 'BB/25-26/074',
      make: 'BrightBlu',
      model: 'Jolt 22',
      type: 'AC',
      power: '22 kW',
      connectors: 1,
      warrantyExpiration: 'Yet to be commissioned',
      warehouse: 'TIRUPUR',
      ownership: 'Franchise',
      condition: 'New',
      lastUpdated: '2024-01-15'
    }
  ];

  // Mock data for Customer Chargers
  const customerChargersData: CustomerChargerData[] = [
    {
      key: '1',
      serialNumber: 'BB78421C6D4408',
      make: 'BrightBlu',
      model: 'Jolt 22',
      type: 'AC',
      power: '22 kW',
      connectors: 1,
      customer: 'Company A',
      location: 'Customer Site A',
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
      customer: 'Company B',
      location: 'Customer Site B',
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
      connectors: 1,
      customer: 'Company C',
      location: 'Customer Site C',
      status: 'Maintenance',
      lastUpdated: '2024-01-15'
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <div style={{ color: '#ff4d4f', fontWeight: '500' }}>{record.serialNumber}</div>
          <div style={{ color: '#8c8c8c', fontSize: '12px' }}>Invoice: {record.invoiceNumber}</div>
        </div>
      ),
    },
    {
      title: 'CP id | Station',
      key: 'cpStation',
      width: 150,
      sorter: (a, b) => a.cpId.localeCompare(b.cpId),
      filters: [{ text: 'CP001', value: 'CP001' }, { text: 'CP002', value: 'CP002' }],
      onFilter: (value, record) => record.cpId === value,
      render: (_, record) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <div style={{ fontWeight: '500' }}>{record.cpId}</div>
          <div style={{ color: '#8c8c8c', fontSize: '12px' }}>{record.station}</div>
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
      title: 'Ownership',
      dataIndex: 'ownership',
      key: 'ownership',
      width: 120,
      sorter: (a, b) => a.ownership.localeCompare(b.ownership),
      filters: [{ text: 'Company Owned', value: 'Company Owned' }, { text: 'Customer Owned', value: 'Customer Owned' }],
      onFilter: (value, record) => record.ownership === value,
      render: (ownership: string) => (
        <Tag color={ownership === 'Company Owned' ? 'blue' : 'purple'}>{ownership}</Tag>
      ),
    },
    {
      title: 'Warranty Expiration',
      dataIndex: 'warrantyExpiration',
      key: 'warrantyExpiration',
      width: 150,
      sorter: (a, b) => a.warrantyExpiration.localeCompare(b.warrantyExpiration),
      filters: [{ text: '2025-12-31', value: '2025-12-31' }, { text: '2026-06-30', value: '2026-06-30' }],
      onFilter: (value, record) => record.warrantyExpiration === value,
      render: (warranty: string) => (
        <div style={{ color: warranty === 'Yet to be commissioned' ? '#fa8c16' : '#52c41a', fontWeight: '500' }}>
          {warranty}
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      sorter: (a, b) => a.status.localeCompare(b.status),
      filters: [
        { text: 'Operational', value: 'Operational' },
        { text: 'Faulted', value: 'Faulted' },
        { text: 'Maintenance Required', value: 'Maintenance Required' },
        { text: 'Offline', value: 'Offline' }
      ],
      onFilter: (value, record) => record.status === value,
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          'Operational': 'green',
          'Faulted': 'red',
          'Maintenance Required': 'orange',
          'Offline': 'default'
        };
        return <Tag color={colorMap[status]}>{status}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
      render: () => (
        <Button type="text" icon={<EditOutlined style={{ color: '#1890ff' }} />} size="small" />
      ),
    },
  ];

  // Warehouse columns
  const warehouseColumns: ColumnsType<WarehouseData> = [
    {
      title: 'Serial # | Invoice #',
      key: 'serialInvoice',
      width: 150,
      sorter: (a, b) => a.serialNumber.localeCompare(b.serialNumber),
      filters: [{ text: 'BB78', value: 'BB78' }, { text: 'BB94', value: 'BB94' }],
      onFilter: (value, record) => record.serialNumber.includes(value as string),
      render: (_, record) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <div style={{ color: '#ff4d4f', fontWeight: '500' }}>{record.serialNumber}</div>
          <div style={{ color: '#8c8c8c', fontSize: '12px' }}>Invoice: {record.invoiceNumber}</div>
        </div>
      ),
    },
    {
      title: 'OEM | Model',
      key: 'oemModel',
      width: 150,
      sorter: (a, b) => a.make.localeCompare(b.make),
      filters: [{ text: 'BrightBlu', value: 'BrightBlu' }],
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
      filters: [{ text: '1', value: 1 }],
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
      title: 'Warranty Expiration',
      dataIndex: 'warrantyExpiration',
      key: 'warrantyExpiration',
      width: 150,
      sorter: (a, b) => a.warrantyExpiration.localeCompare(b.warrantyExpiration),
      filters: [{ text: 'Yet to be commissioned', value: 'Yet to be commissioned' }],
      onFilter: (value, record) => record.warrantyExpiration === value,
      render: (warranty: string) => (
        <div style={{ color: warranty === 'Yet to be commissioned' ? '#fa8c16' : '#52c41a', fontWeight: '500' }}>
          {warranty}
        </div>
      ),
    },
    {
      title: 'Warehouse',
      dataIndex: 'warehouse',
      key: 'warehouse',
      width: 120,
      sorter: (a, b) => a.warehouse.localeCompare(b.warehouse),
      filters: [{ text: 'TIRUPUR', value: 'TIRUPUR' }],
      onFilter: (value, record) => record.warehouse === value,
    },
    {
      title: 'Ownership',
      dataIndex: 'ownership',
      key: 'ownership',
      width: 120,
      sorter: (a, b) => a.ownership.localeCompare(b.ownership),
      filters: [{ text: 'Company Owned', value: 'Company Owned' }, { text: 'Franchise', value: 'Franchise' }],
      onFilter: (value, record) => record.ownership === value,
      render: (ownership: string) => (
        <Tag color={ownership === 'Company Owned' ? 'blue' : 'purple'}>{ownership}</Tag>
      ),
    },
    {
      title: 'Condition',
      dataIndex: 'condition',
      key: 'condition',
      width: 100,
      sorter: (a, b) => a.condition.localeCompare(b.condition),
      filters: [{ text: 'New', value: 'New' }, { text: 'Used', value: 'Used' }, { text: 'Damaged', value: 'Damaged' }, { text: 'Refurbished', value: 'Refurbished' }],
      onFilter: (value, record) => record.condition === value,
      render: (condition: string) => (
        <Tag color={condition === 'New' ? 'blue' : condition === 'Used' ? 'green' : condition === 'Damaged' ? 'red' : 'orange'}>{condition}</Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 200,
      render: () => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Button type="text" icon={<EditOutlined style={{ color: '#ff4d4f' }} />} size="small" style={{ padding: '4px', minWidth: 'auto' }} />
          <span style={{ color: '#ff4d4f', textDecoration: 'underline', fontSize: '12px' }}>Move to Sold & Service</span>
        </div>
      ),
    },
  ];

  // Customer Chargers columns
  const customerChargersColumns: ColumnsType<CustomerChargerData> = [
    {
      title: 'Serial Number',
      dataIndex: 'serialNumber',
      key: 'serialNumber',
      width: 150,
      sorter: (a, b) => a.serialNumber.localeCompare(b.serialNumber),
      filters: [{ text: 'BB78', value: 'BB78' }],
      onFilter: (value, record) => record.serialNumber.includes(value as string),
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
      title: 'Customer',
      dataIndex: 'customer',
      key: 'customer',
      width: 120,
      sorter: (a, b) => a.customer.localeCompare(b.customer),
      filters: [{ text: 'Company A', value: 'Company A' }, { text: 'Company B', value: 'Company B' }, { text: 'Company C', value: 'Company C' }],
      onFilter: (value, record) => record.customer === value,
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
      width: 150,
      sorter: (a, b) => a.location.localeCompare(b.location),
      filters: [{ text: 'Customer Site A', value: 'Customer Site A' }, { text: 'Customer Site B', value: 'Customer Site B' }, { text: 'Customer Site C', value: 'Customer Site C' }],
      onFilter: (value, record) => record.location === value,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      sorter: (a, b) => a.status.localeCompare(b.status),
      filters: [
        { text: 'Active', value: 'Active' },
        { text: 'Inactive', value: 'Inactive' },
        { text: 'Maintenance', value: 'Maintenance' }
      ],
      onFilter: (value, record) => record.status === value,
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          'Active': 'green',
          'Inactive': 'red',
          'Maintenance': 'orange'
        };
        return <Tag color={colorMap[status]}>{status}</Tag>;
      },
    },
    {
      title: 'Last Updated',
      dataIndex: 'lastUpdated',
      key: 'lastUpdated',
      width: 120,
      sorter: (a, b) => a.lastUpdated.localeCompare(b.lastUpdated),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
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
      case 'customer':
        data = customerChargersData;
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
            pagination={{ pageSize: 10, showSizeChanger: true }}
            size="small"
            className="inventory-table"
          />
        </div>
      ),
    },
    {
      key: 'warehouse',
      label: 'Warehouse',
      children: (
        <div style={{ overflowX: 'auto' }}>
          <Table
            columns={warehouseColumns}
            dataSource={getFilteredData('warehouse')}
            pagination={{ pageSize: 10, showSizeChanger: true }}
            size="small"
            className="inventory-table"
          />
        </div>
      ),
    },
    {
      key: 'customer',
      label: 'Customer Charger',
      children: (
        <div style={{ overflowX: 'auto' }}>
          <Table
            columns={customerChargersColumns}
            dataSource={getFilteredData('customer')}
            pagination={{ pageSize: 10, showSizeChanger: true }}
            size="small"
            className="inventory-table"
          />
        </div>
      ),
    },
  ];

  return (
    <div className="inventory-page">
      <div className="page-header">
        <Breadcrumb
          items={[
            { title: <HomeOutlined />, href: '/' },
            { title: 'Inventory' }
          ]}
          className="page-breadcrumb"
        />
        <Title level={2}>Inventory Management</Title>
      </div>

      <div className="page-content">
        <div className="tab-header">
          <div className="search-section">
            <Input
              placeholder="Search for chargers, warehouses, customers, etc."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 300 }}
              allowClear
            />
          </div>
          <div className="actions-section">
            <Button type="primary" icon={<PlusOutlined />}>
              Add New
            </Button>
            <Button icon={<DownloadOutlined />}>
              Export
            </Button>
          </div>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          className="inventory-tabs"
        />
      </div>
    </div>
  );
};

export default Inventory;
