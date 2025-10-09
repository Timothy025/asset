import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Button,
  Breadcrumb,
  message,
  Table,
  Tag,
  Space,
  Card,
  Row,
  Col,
  Descriptions,
  Tabs,
  Tooltip
} from 'antd';
import {
  HomeOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  MailOutlined
} from '@ant-design/icons';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './ChargingStationsPage.css';

const { Title } = Typography;

function ChargingStationDetail() {
  const { stationId } = useParams<{ stationId: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('chargers');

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
      commissionedDate: '2024-01-15'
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
      commissionedDate: '2024-01-20'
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
      commissionedDate: '2024-02-10'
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
      commissionedDate: '2024-02-15'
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
      commissionedDate: '2024-02-20'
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
      commissionedDate: '2024-03-05'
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
      commissionedDate: '2024-03-10'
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
      commissionedDate: '2024-03-15'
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
      commissionedDate: '2024-01-10'
    }
  ];

  // Station details data
  const stationDetails = {
    name: chargerData[0]?.station || `Station ${stationId}`,
    address: '123 Main Street, Downtown Area, City, State 12345',
    contactPerson: 'John Smith',
    phone: '+1 (555) 123-4567',
    email: 'john.smith@company.com',
    status: 'Active',
    totalChargers: chargerData.length,
    operationalSince: '2024-01-01'
  };

  // Map coordinates (example coordinates for downtown area)
  const mapCenter = [40.7128, -74.0060]; // New York City coordinates
  const stationLocation = [40.7128, -74.0060];

  const handleClearCache = (record: any) => {
    message.success(`Cache cleared for charger ${record.cpid}`);
  };

  const handleUnlinkCharger = (record: any) => {
    message.success(`Charger ${record.cpid} unlinked successfully`);
  };

  // Mock spare parts data for this station
  const sparePartsData = [
    {
      key: '1',
      partNumber: 'SP001',
      partName: 'DC Connector Type 2',
      category: 'Connectors',
      supplier: 'ABB Ltd',
      currentStock: 5,
      minStock: 2,
      maxStock: 10,
      unitCost: 450.00,
      totalValue: 2250.00,
      location: 'A-1-01',
      status: 'In Stock',
      lastUpdated: '2024-01-15',
      criticality: 'High',
      compatibleChargers: ['CP002', 'CP004'],
      batch: 'BATCH001',
      assignedToCPID: 'CP002'
    },
    {
      key: '2',
      partNumber: 'SP002',
      partName: 'Power Module 250kW',
      category: 'Power Modules',
      supplier: 'Tesla',
      currentStock: 2,
      minStock: 1,
      maxStock: 5,
      unitCost: 2500.00,
      totalValue: 5000.00,
      location: 'A-2-03',
      status: 'Low Stock',
      lastUpdated: '2024-01-10',
      criticality: 'High',
      compatibleChargers: ['CP002', 'CP004'],
      batch: 'BATCH002',
      assignedToCPID: 'CP004'
    },
    {
      key: '3',
      partNumber: 'SP003',
      partName: 'Cooling System Fan',
      category: 'Cooling Systems',
      supplier: 'Delta Electronics',
      currentStock: 8,
      minStock: 3,
      maxStock: 12,
      unitCost: 120.00,
      totalValue: 960.00,
      location: 'B-1-05',
      status: 'In Stock',
      lastUpdated: '2024-01-12',
      criticality: 'Medium',
      compatibleChargers: ['CP002', 'CP004', 'CP005'],
      batch: 'BATCH003',
      assignedToCPID: 'CP005'
    },
    {
      key: '4',
      partNumber: 'SP004',
      partName: 'Communication Board',
      category: 'Communication',
      supplier: 'Phoenix Contact',
      currentStock: 3,
      minStock: 2,
      maxStock: 8,
      unitCost: 800.00,
      totalValue: 2400.00,
      location: 'B-2-02',
      status: 'In Stock',
      lastUpdated: '2024-01-08',
      criticality: 'High',
      compatibleChargers: ['CP002', 'CP004', 'CP005', 'CP006'],
      batch: 'BATCH004',
      assignedToCPID: 'CP006'
    },
    {
      key: '5',
      partNumber: 'SP005',
      partName: 'Safety Relay Module',
      category: 'Safety Systems',
      supplier: 'Siemens',
      currentStock: 0,
      minStock: 2,
      maxStock: 6,
      unitCost: 350.00,
      totalValue: 0.00,
      location: 'C-1-01',
      status: 'Out of Stock',
      lastUpdated: '2024-01-05',
      criticality: 'High',
      compatibleChargers: ['CP002', 'CP004', 'CP005', 'CP006'],
      batch: 'BATCH005',
      assignedToCPID: null
    }
  ];

  // Table columns
  const columns = [
    {
      title: 'Serial Number',
      dataIndex: 'serialNumber',
      key: 'serialNumber',
      sorter: (a: any, b: any) => a.serialNumber.localeCompare(b.serialNumber),
      render: (text: string, record: any) => (
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            navigate(`/serial-numbers/${text}`);
          }}
          style={{
            color: '#E23151',
            textDecoration: 'none',
            fontWeight: 500
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.textDecoration = 'underline'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.textDecoration = 'none'
          }}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'CP ID',
      dataIndex: 'cpid',
      key: 'cpid',
      sorter: (a: any, b: any) => a.cpid.localeCompare(b.cpid),
      render: (text: string, record: any) => (
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            message.info(`Viewing details for CP ID: ${text}`);
          }}
          style={{
            color: '#E23151',
            textDecoration: 'none',
            fontWeight: 500
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.textDecoration = 'underline'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.textDecoration = 'none'
          }}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'Charger',
      dataIndex: 'model',
      key: 'model',
      sorter: (a: any, b: any) => a.model.localeCompare(b.model),
      render: (text: string, record: any) => `${record.make} ${text}`,
    },
    {
      title: 'Commissioned Date',
      dataIndex: 'commissionedDate',
      key: 'commissionedDate',
      sorter: (a: any, b: any) => new Date(a.commissionedDate).getTime() - new Date(b.commissionedDate).getTime(),
      render: (date: string) => new Date(date).toLocaleDateString('en-GB'),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      sorter: (a: any, b: any) => a.type.localeCompare(b.type),
      render: (text: string) => (
        <Tag color="blue">{text}</Tag>
      ),
    },
    {
      title: 'Power',
      dataIndex: 'power',
      key: 'power',
      sorter: (a: any, b: any) => a.power - b.power,
      render: (power: number) => `${power}kW`,
    },
    {
      title: 'Connectors',
      dataIndex: 'numberOfConnectors',
      key: 'numberOfConnectors',
      sorter: (a: any, b: any) => a.numberOfConnectors - b.numberOfConnectors,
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

  // Spare parts table columns
  const sparePartsColumns = [
    {
      title: 'Part Number',
      dataIndex: 'partNumber',
      key: 'partNumber',
      width: 120,
      sorter: (a: any, b: any) => a.partNumber.localeCompare(b.partNumber),
      render: (text: string) => (
        <span style={{ color: '#E23151', fontWeight: 500 }}>{text}</span>
      ),
    },
    {
      title: 'Part Name',
      dataIndex: 'partName',
      key: 'partName',
      width: 200,
      sorter: (a: any, b: any) => a.partName.localeCompare(b.partName),
      render: (text: string) => (
        <div style={{ fontWeight: 500 }}>{text}</div>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      sorter: (a: any, b: any) => a.category.localeCompare(b.category),
    },
    {
      title: 'Supplier',
      dataIndex: 'supplier',
      key: 'supplier',
      width: 150,
      sorter: (a: any, b: any) => a.supplier.localeCompare(b.supplier),
    },
    {
      title: 'Current Stock',
      dataIndex: 'currentStock',
      key: 'currentStock',
      width: 100,
      sorter: (a: any, b: any) => a.currentStock - b.currentStock,
      render: (stock: number, record: any) => (
        <span style={{ 
          color: stock === 0 ? '#ff4d4f' : stock <= record.minStock ? '#faad14' : '#52c41a',
          fontWeight: 500 
        }}>
          {stock}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      sorter: (a: any, b: any) => a.status.localeCompare(b.status),
      render: (status: string) => {
        const getStatusColor = (status: string) => {
          switch (status) {
            case 'In Stock':
              return 'green';
            case 'Low Stock':
              return 'orange';
            case 'Out of Stock':
              return 'red';
            case 'Maintenance Required':
              return 'purple';
            case 'In Transit':
              return 'blue';
            case 'Allocated':
              return 'cyan';
            case 'Installed':
              return 'green';
            case 'Damaged':
              return 'red';
            default:
              return 'default';
          }
        };
        return <Tag color={getStatusColor(status)}>{status}</Tag>;
      },
    },
    {
      title: 'Assigned to CPID',
      dataIndex: 'assignedToCPID',
      key: 'assignedToCPID',
      width: 140,
      render: (cpid: string) => (
        <span style={{ 
          color: cpid ? '#E23151' : '#999',
          fontWeight: cpid ? 500 : 400 
        }}>
          {cpid || 'Unassigned'}
        </span>
      ),
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
      width: 100,
      sorter: (a: any, b: any) => a.location.localeCompare(b.location),
    },
    {
      title: 'Criticality',
      dataIndex: 'criticality',
      key: 'criticality',
      width: 100,
      sorter: (a: any, b: any) => a.criticality.localeCompare(b.criticality),
      render: (criticality: string) => {
        const getCriticalityColor = (criticality: string) => {
          switch (criticality) {
            case 'High':
              return 'red';
            case 'Medium':
              return 'orange';
            case 'Low':
              return 'green';
            default:
              return 'default';
          }
        };
        return <Tag color={getCriticalityColor(criticality)}>{criticality}</Tag>;
      },
    },
    {
      title: 'Last Updated',
      dataIndex: 'lastUpdated',
      key: 'lastUpdated',
      width: 120,
      sorter: (a: any, b: any) => new Date(a.lastUpdated).getTime() - new Date(b.lastUpdated).getTime(),
      render: (date: string) => new Date(date).toLocaleDateString('en-GB'),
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
                icon={<HomeOutlined style={{ color: '#666666' }} />} 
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h1>{chargerData[0]?.station || `Station ${stationId}`}</h1>
          </div>
        </div>
      </div>

      <div className="page-content">
        {/* Station Details and Map Cards */}
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} lg={12}>
            <Card 
              title="Station Details" 
              size="small"
              style={{ height: '200px' }}
              bodyStyle={{ padding: '12px' }}
            >
              <Descriptions column={2} size="small" labelStyle={{ fontSize: '12px' }} contentStyle={{ fontSize: '12px' }}>
                <Descriptions.Item label="Station Name" span={2}>
                  <strong style={{ fontSize: '13px' }}>{stationDetails.name}</strong>
                </Descriptions.Item>
                <Descriptions.Item label="Address" span={2}>
                  <Space size={4}>
                    <EnvironmentOutlined style={{ fontSize: '12px' }} />
                    <span style={{ fontSize: '12px' }}>{stationDetails.address}</span>
                  </Space>
                </Descriptions.Item>
                <Descriptions.Item label="Contact">
                  <span style={{ fontSize: '12px' }}>{stationDetails.contactPerson}</span>
                </Descriptions.Item>
                <Descriptions.Item label="Phone">
                  <Space size={4}>
                    <PhoneOutlined style={{ fontSize: '12px' }} />
                    <span style={{ fontSize: '12px' }}>{stationDetails.phone}</span>
                  </Space>
                </Descriptions.Item>
                <Descriptions.Item label="Email" span={2}>
                  <Space size={4}>
                    <MailOutlined style={{ fontSize: '12px' }} />
                    <span style={{ fontSize: '12px' }}>{stationDetails.email}</span>
                  </Space>
                </Descriptions.Item>
                <Descriptions.Item label="Total Chargers" span={2}>
                  <span style={{ fontSize: '12px' }}>{stationDetails.totalChargers}</span>
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card 
              title="Location" 
              size="small"
              style={{ height: '200px' }}
              bodyStyle={{ padding: '12px' }}
            >
              <div style={{ height: '150px', width: '100%' }}>
                <MapContainer
                  center={mapCenter as [number, number]}
                  zoom={15}
                  style={{ height: '100%', width: '100%' }}
                  scrollWheelZoom={true}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={stationLocation as [number, number]}>
                    <Popup>
                      <strong>{stationDetails.name}</strong><br />
                      {stationDetails.address}
                    </Popup>
                  </Marker>
                </MapContainer>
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
                <Table
                  columns={columns}
                  dataSource={chargerData}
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
              )
            },
            {
              key: 'spareParts',
              label: `Spare Parts (${sparePartsData.length})`,
              children: (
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
                  scroll={{ x: 'max-content' }}
                  style={{ borderRadius: 4, overflow: 'hidden' }}
                  locale={{
                    emptyText: (
                      <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                        No spare parts data found
                      </div>
                    )
                  }}
                />
              )
            }
          ]}
        />
      </div>
    </div>
  );
}

export default ChargingStationDetail;
