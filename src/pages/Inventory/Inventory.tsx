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
  ownership: 'Company Owned' | 'Customer Owned';
  warrantyExpiration: string;
  status: 'Operational' | 'Faulted' | 'Maintenance Required' | 'Offline';
}

interface WarehouseData {
  key: string;
  location: string;
  capacity: number;
  available: number;
  status: 'Active' | 'Maintenance' | 'Inactive';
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
      location: 'Main Warehouse',
      capacity: 1000,
      available: 800,
      status: 'Active',
      lastUpdated: '2024-01-15'
    },
    {
      key: '2',
      location: 'Regional Hub',
      capacity: 500,
      available: 400,
      status: 'Active',
      lastUpdated: '2024-01-15'
    },
    {
      key: '3',
      location: 'Secondary Storage',
      capacity: 300,
      available: 250,
      status: 'Maintenance',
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
      connectors: 2,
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
      connectors: 2,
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
        <div>
          <div className="serial-number">{record.serialNumber}</div>
          <div className="invoice-number">Invoice: {record.invoiceNumber}</div>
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
      title: 'Connectors | Count',
      key: 'connectors',
      width: 120,
      sorter: (a, b) => a.connectors - b.connectors,
      filters: [{ text: '1', value: 1 }, { text: '2', value: 2 }],
      onFilter: (value, record) => record.connectors === value,
      render: (_, record) => (
        <div>
          <div className="connector-icons">
            {Array.from({ length: record.connectors }, (_, i) => (
              <div
                key={i}
                style={{
                  width: '16px', height: '16px', backgroundColor: '#1890ff', borderRadius: '2px',
                  display: 'inline-block', marginRight: '2px'
                }}
              />
            ))}
          </div>
          <div className="connector-count">{record.connectors} connector(s)</div>
        </div>
      ),
    },
    {
      title: 'Ownership | Type',
      key: 'ownership',
      width: 140,
      sorter: (a, b) => a.ownership.localeCompare(b.ownership),
      filters: [{ text: 'Company Owned', value: 'Company Owned' }, { text: 'Customer Owned', value: 'Customer Owned' }],
      onFilter: (value, record) => record.ownership === value,
      render: (_, record) => (
        <div>
          <div className="ownership-status">{record.ownership}</div>
          <div className="ownership-type">
            <Tag color={record.ownership === 'Company Owned' ? 'blue' : 'purple'}>
              {record.ownership === 'Company Owned' ? 'Company' : 'Customer'}
            </Tag>
          </div>
        </div>
      ),
    },
    {
      title: 'Warranty | Status',
      key: 'warrantyExpiration',
      width: 150,
      sorter: (a, b) => a.warrantyExpiration.localeCompare(b.warrantyExpiration),
      filters: [{ text: '2025-12-31', value: '2025-12-31' }, { text: '2026-06-30', value: '2026-06-30' }],
      onFilter: (value, record) => record.warrantyExpiration === value,
      render: (_, record) => (
        <div>
          <div className="warranty-date">{record.warrantyExpiration}</div>
          <div className="warranty-status">
            <Tag color={record.warrantyExpiration === 'Yet to be commissioned' ? 'orange' : 'green'}>
              {record.warrantyExpiration === 'Yet to be commissioned' ? 'Pending' : 'Active'}
            </Tag>
          </div>
        </div>
      ),
    },
    {
      title: 'Status | Health',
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
        return (
          <div>
            <div className="status-main">
              <Tag color={colorMap[record.status]}>{record.status}</Tag>
            </div>
            <div className="status-health">
                          <Tag color={record.status === 'Operational' ? 'green' : 'red'}>
              {record.status === 'Operational' ? 'Healthy' : 'Needs Attention'}
            </Tag>
            </div>
          </div>
        );
      },
    },
    {
      title: 'Actions | Edit',
      key: 'actions',
      width: 100,
      render: () => (
        <div>
          <div className="action-button">
            <Button type="text" icon={<EditOutlined style={{ color: '#1890ff' }} />} size="small" />
          </div>
          <div className="action-text">Edit Charger</div>
        </div>
      ),
    },
  ];

  // Warehouse columns
  const warehouseColumns: ColumnsType<WarehouseData> = [
    {
      title: 'Location | Address',
      key: 'location',
      width: 180,
      sorter: (a, b) => a.location.localeCompare(b.location),
      filters: [{ text: 'Main Warehouse', value: 'Main Warehouse' }, { text: 'Regional Hub', value: 'Regional Hub' }],
      onFilter: (value, record) => record.location === value,
      render: (_, record) => (
        <div>
          <div className="warehouse-location">{record.location}</div>
          <div className="warehouse-address">123 Industrial Ave, Zone A</div>
        </div>
      ),
    },
    {
      title: 'Capacity | Total',
      key: 'capacity',
      width: 140,
      sorter: (a, b) => a.capacity - b.capacity,
      filters: [{ text: '1000', value: 1000 }, { text: '500', value: 500 }],
      onFilter: (value, record) => record.capacity === value,
      render: (_, record) => (
        <div>
          <div className="capacity-value">{record.capacity} units</div>
          <div className="capacity-type">Charging Equipment</div>
        </div>
      ),
    },
    {
      title: 'Available | Free',
      key: 'available',
      width: 140,
      sorter: (a, b) => a.available - b.available,
      filters: [{ text: '800', value: 800 }, { text: '400', value: 400 }],
      onFilter: (value, record) => record.available === value,
      render: (_, record) => (
        <div>
          <div className="available-value">{record.available} units</div>
          <div className="available-status">Ready for deployment</div>
        </div>
      ),
    },
    {
      title: 'Utilization | Rate',
      key: 'utilization',
      width: 140,
      render: (_, record) => {
        const percentage = ((record.capacity - record.available) / record.capacity) * 100;
        return (
          <div>
            <div className="utilization-percentage">{percentage.toFixed(1)}%</div>
            <div className="utilization-status">
              {percentage > 80 ? 'High' : percentage > 50 ? 'Medium' : 'Low'}
            </div>
          </div>
        );
      },
    },
    {
      title: 'Status | Condition',
      key: 'status',
      width: 140,
      sorter: (a, b) => a.status.localeCompare(b.status),
      filters: [{ text: 'Active', value: 'Active' }, { text: 'Maintenance', value: 'Maintenance' }],
      onFilter: (value, record) => record.status === value,
      render: (_, record) => (
        <div>
          <div className="status-main">
            <Tag color={record.status === 'Active' ? 'green' : 'orange'}>{record.status}</Tag>
          </div>
          <div className="status-condition">
            {record.status === 'Active' ? 'Operational' : 'Under Maintenance'}
          </div>
        </div>
      ),
    },
  ];

  // Customer Chargers columns
  const customerChargersColumns: ColumnsType<CustomerChargerData> = [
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
      title: 'Customer | Type',
      key: 'customer',
      width: 140,
      sorter: (a, b) => a.customer.localeCompare(b.customer),
      filters: [{ text: 'Company A', value: 'Company A' }, { text: 'Company B', value: 'Company B' }, { text: 'Company C', value: 'Company C' }],
      onFilter: (value, record) => record.customer === value,
      render: (_, record) => (
        <div>
          <div className="customer-name">{record.customer}</div>
          <div className="customer-type">Business Client</div>
        </div>
      ),
    },
    {
      title: 'Location | Site',
      key: 'location',
      width: 160,
      sorter: (a, b) => a.location.localeCompare(b.location),
      filters: [{ text: 'Customer Site A', value: 'Customer Site A' }, { text: 'Customer Site B', value: 'Customer Site B' }, { text: 'Customer Site C', value: 'Customer Site C' }],
      onFilter: (value, record) => record.location === value,
      render: (_, record) => (
        <div>
          <div className="location-name">{record.location}</div>
          <div className="site-type">Charging Station</div>
        </div>
      ),
    },
    {
      title: 'Status | Health',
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
        return (
          <div>
            <div className="status-main">
              <Tag color={colorMap[record.status]}>{record.status}</Tag>
            </div>
            <div className="status-health">
              {record.status === 'Active' ? 'Operational' : record.status === 'Inactive' ? 'Offline' : 'Under Service'}
            </div>
          </div>
        );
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
      title: 'Actions | Edit',
      key: 'actions',
      width: 100,
      render: () => (
        <div>
          <div className="action-button">
            <Button type="text" icon={<EditOutlined style={{ color: '#1890ff' }} />} size="small" />
          </div>
          <div className="action-text">Edit Charger</div>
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
          <div className="tab-header">
            <div className="actions-section">
              <Button type="primary" icon={<PlusOutlined />}>
                Add Network Charger
              </Button>
              <Button icon={<DownloadOutlined />}>
                Export
              </Button>
            </div>
          </div>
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
          <div className="tab-header">
            <div className="actions-section">
              <Button type="primary" icon={<PlusOutlined />}>
                Add Charger to Warehouse
              </Button>
              <Button icon={<DownloadOutlined />}>
                Export
              </Button>
            </div>
          </div>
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
      key: 'customer',
      label: 'Customer Charger',
      children: (
        <div style={{ overflowX: 'auto' }}>
          <div className="tab-header">
            <div className="actions-section">
              <Button type="primary" icon={<PlusOutlined />}>
                Add Customer Charger
              </Button>
              <Button icon={<DownloadOutlined />}>
                Export
              </Button>
            </div>
          </div>
          <Table
            columns={customerChargersColumns}
            dataSource={getFilteredData('customer')}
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
          <div style={{ display: 'flex', gap: 12 }}>
            <Input
              placeholder="Search for chargers, warehouses, clients, etc."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 300 }}
            />
          </div>
        </div>
      </div>

      <div className="page-content">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          style={{ marginLeft: 8, marginRight: 8 }}
        />
      </div>
    </div>
  );
};

export default Inventory;
