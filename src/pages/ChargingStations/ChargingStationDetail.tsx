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
  Tooltip,
  Popconfirm,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Checkbox
} from 'antd';
import {
  HomeOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  MailOutlined,
  PlusOutlined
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
  const [isAssignSpareModalOpen, setIsAssignSpareModalOpen] = useState(false);
  const [assignSpareForm] = Form.useForm();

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
    operationalSince: '2024-01-01',
    createdOn: '2023-12-15',
    businessUnit: 'North America Operations',
    landmark: 'Near Central Park',
    hierarchyLevel: 'Regional Hub'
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

  const handleUnassignSpare = (record: any) => {
    message.success(`Spare part ${record.partId} unassigned successfully`);
  };

  const handleAssignSpare = () => {
    setIsAssignSpareModalOpen(true);
  };

  const handleAssignSpareSubmit = (values: any) => {
    console.log('Assign spare part:', values);
    message.success('Spare part assigned successfully');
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
      supplier: 'ABB Ltd',
      batch: 'B-2024-01',
      assignmentDate: '2024-01-15'
    },
    {
      key: '2',
      partId: 'SP002-01',
      name: 'Power Module 250kW',
      category: 'Power Modules',
      supplier: 'Delta Electronics',
      batch: 'B-2024-02',
      assignmentDate: '2024-01-10'
    },
    {
      key: '3',
      partId: 'SP003-01',
      name: 'Cooling System Fan',
      category: 'Cooling',
      supplier: 'Noctua',
      batch: 'B-2024-03',
      assignmentDate: '2024-01-12'
    },
    {
      key: '4',
      partId: 'SP004-01',
      name: 'Communication Board',
      category: 'Communication',
      supplier: 'Phoenix Contact',
      batch: 'B-2024-04',
      assignmentDate: '2024-01-08'
    },
    {
      key: '5',
      partId: 'SP005-01',
      name: 'Safety Relay Module',
      category: 'Safety',
      supplier: 'Schneider Electric',
      batch: 'B-2023-12',
      assignmentDate: '2024-01-05'
    }
  ];

  const [selectedSparesForUnassign, setSelectedSparesForUnassign] = useState<any[]>([]);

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
    },
    {
      title: 'Supplier',
      dataIndex: 'supplier',
      key: 'supplier',
      width: 180,
      ellipsis: true,
    },
    {
      title: 'Batch',
      dataIndex: 'batch',
      key: 'batch',
      width: 160,
      ellipsis: true,
    },
    {
      title: 'Assignment Date',
      dataIndex: 'assignmentDate',
      key: 'assignmentDate',
      width: 160,
      ellipsis: true,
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
              style={{ height: '280px' }}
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
                <Descriptions.Item label="Created On">
                  <span style={{ fontSize: '12px' }}>{new Date(stationDetails.createdOn).toLocaleDateString('en-GB')}</span>
                </Descriptions.Item>
                <Descriptions.Item label="Business Unit">
                  <span style={{ fontSize: '12px' }}>{stationDetails.businessUnit}</span>
                </Descriptions.Item>
                <Descriptions.Item label="Landmark">
                  <span style={{ fontSize: '12px' }}>{stationDetails.landmark}</span>
                </Descriptions.Item>
                <Descriptions.Item label="Hierarchy Level">
                  <span style={{ fontSize: '12px' }}>{stationDetails.hierarchyLevel}</span>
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
              style={{ height: '280px' }}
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
                <div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                    <Button 
                      type="primary" 
                      icon={<PlusOutlined />}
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
                placeholder="Select part numbers"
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
              />
            </Form.Item>

            <Form.Item
              name="assignmentDate"
              label="Date of Assigning"
              rules={[{ required: true, message: 'Please select assignment date' }]}
            >
              <DatePicker
                style={{ width: '100%' }}
                placeholder="Select assignment date"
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
      </div>
    </div>
  );
}

export default ChargingStationDetail;
