import React, { useState, useEffect } from 'react';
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
  Progress,
  Statistic,
  Modal,
  Form,
  Select,
  DatePicker,
  message
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faMapMarkerAlt, faTriangleExclamation, faEdit, faRotateRight, faDownload } from '@fortawesome/free-solid-svg-icons';
// Google Maps API integration
import './ChargePointDetail.css';
import dayjs from 'dayjs';

const { Text } = Typography;
const { TabPane } = Tabs;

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
  cpid: string;
  serialNumber: string;
  chargeStation: string;
  oem: string;
  model: string;
  type: 'AC' | 'DC';
  power: number;
  status: 'Active' | 'Inactive' | 'Maintenance' | 'Fault';
  connectorStatus: 'Available' | 'Occupied' | 'Fault' | 'Offline' | 'Maintenance';
  energyDelivered: number;
  sessions: number;
  failureProbability7Days: 'High' | 'Medium' | 'Low';
  failureProbability21Days: 'High' | 'Medium' | 'Low';
  possibleFailures: string[];
  lastMaintenance: string;
  nextMaintenance: string;
  warrantyExpiry: string;
  location: {
    address: string;
    coordinates: [number, number];
  };
  technicalSpecs: {
    voltage: string;
    current: string;
    connectorType: string;
    communicationProtocol: string;
    ipRating: string;
    operatingTemperature: string;
  };
  performanceMetrics: {
    uptime: number;
    efficiency: number;
    averageSessionTime: number;
    peakPowerUsage: number;
    nextAirFilterChange: string;
  };
  maintenanceHistory: Array<{
    date: string;
    type: string;
    description: string;
    technician: string;
    status: 'Completed' | 'Pending' | 'In Progress';
  }>;
  alerts: Array<{
    id: string;
    type: 'Warning' | 'Error' | 'Info';
    message: string;
    timestamp: string;
    resolved: boolean;
  }>;
}

function ChargePointDetail() {
  const { cpid } = useParams<{ cpid: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm] = Form.useForm();
  const [dynamicAddress, setDynamicAddress] = useState<string>('');

  // Mock data for the charge point
  const chargePointData: ChargePointDetailData = {
    cpid: cpid || 'CPID001',
    serialNumber: '2190192948213221',
    chargeStation: 'Ornate Restaurant Station',
    oem: 'Tesla',
    model: 'Supercharger V3',
    type: 'DC',
    power: 250,
    status: 'Active',
    connectorStatus: 'Available',
    energyDelivered: 33,
    sessions: 0,
    failureProbability7Days: 'High',
    failureProbability21Days: 'High',
    possibleFailures: ['Communication Error', 'Overheating', 'Power Supply Issue', 'Connector Malfunction'],
    lastMaintenance: '2024-07-15',
    nextMaintenance: '2024-09-15',
    warrantyExpiry: '2026-01-15',
    location: {
      address: '123 Main Street, Downtown Area, City, State 12345',
      coordinates: [40.7128, -74.0060]
    },
    technicalSpecs: {
      voltage: '400V DC',
      current: '625A',
      connectorType: 'CCS Type 2',
      communicationProtocol: 'OCPP 1.6',
      ipRating: 'IP54',
      operatingTemperature: '-25°C to +50°C'
    },
    performanceMetrics: {
      uptime: 95.2,
      efficiency: 92.8,
      averageSessionTime: 45,
      peakPowerUsage: 240,
      nextAirFilterChange: '2024-10-15'
    },
    maintenanceHistory: [
      {
        date: '2024-07-15',
        type: 'Preventive',
        description: 'Routine inspection and cleaning',
        technician: 'John Smith',
        status: 'Completed'
      },
      {
        date: '2024-06-20',
        type: 'Repair',
        description: 'Replaced faulty communication module',
        technician: 'Jane Doe',
        status: 'Completed'
      },
      {
        date: '2024-08-20',
        type: 'Preventive',
        description: 'Scheduled maintenance check',
        technician: 'Mike Johnson',
        status: 'Pending'
      }
    ],
    alerts: [
      {
        id: 'ALERT001',
        type: 'Warning',
        message: 'High temperature detected in power module',
        timestamp: '2024-08-16T10:30:00',
        resolved: false
      },
      {
        id: 'ALERT002',
        type: 'Error',
        message: 'Communication timeout with backend server',
        timestamp: '2024-08-15T14:20:00',
        resolved: true
      },
      {
        id: 'ALERT003',
        type: 'Info',
        message: 'Firmware update available',
        timestamp: '2024-08-14T09:15:00',
        resolved: false
      }
    ]
  };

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'green';
      case 'Inactive':
        return 'red';
      case 'Maintenance':
        return 'orange';
      case 'Fault':
        return 'red';
      default:
        return 'default';
    }
  };

  const getConnectorStatusColor = (status: string) => {
    switch (status) {
      case 'Available':
        return 'green';
      case 'Occupied':
        return 'blue';
      case 'Fault':
        return 'red';
      case 'Offline':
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

  const handleEdit = () => {
    setIsEditModalOpen(true);
    editForm.setFieldsValue(chargePointData);
  };

  const handleEditSubmit = async (values: any) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      message.success('Charge point updated successfully!');
      setIsEditModalOpen(false);
    } catch (error) {
      message.error('Failed to update charge point');
    }
  };

  const handleClearCache = () => {
    message.success('Cache cleared successfully!');
  };

  const handleUnlink = () => {
    message.success('Charge point unlinked successfully!');
  };

  const handleDownloadReport = () => {
    message.success('Report download started!');
  };

  // Maintenance History Table Columns
  const maintenanceColumns = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => dayjs(date).format('DD MMM YYYY'),
      sorter: (a: any, b: any) => dayjs(a.date).unix() - dayjs(b.date).unix(),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={type === 'Preventive' ? 'blue' : 'orange'}>{type}</Tag>
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Technician',
      dataIndex: 'technician',
      key: 'technician',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'Completed' ? 'green' : status === 'Pending' ? 'orange' : 'blue'}>
          {status}
        </Tag>
      ),
    },
  ];

  // Alerts Table Columns
  const alertsColumns = [
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={getAlertTypeColor(type)}>{type}</Tag>
      ),
    },
    {
      title: 'Message',
      dataIndex: 'message',
      key: 'message',
    },
    {
      title: 'Timestamp',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (timestamp: string) => dayjs(timestamp).format('DD MMM YYYY HH:mm'),
      sorter: (a: any, b: any) => dayjs(a.timestamp).unix() - dayjs(b.timestamp).unix(),
    },
    {
      title: 'Status',
      dataIndex: 'resolved',
      key: 'resolved',
      render: (resolved: boolean) => (
        <Tag color={resolved ? 'green' : 'red'}>
          {resolved ? 'Resolved' : 'Active'}
        </Tag>
      ),
    },
  ];

  return (
    <div className="charge-point-detail-page">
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
                onClick={() => navigate('/charge-points')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              >
                Charge Points
              </Button>
            },
            { title: chargePointData.cpid }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h1>{chargePointData.cpid} - {chargePointData.oem} {chargePointData.model}</h1>
            <Tag color={getStatusColor(chargePointData.status)}>{chargePointData.status}</Tag>
            <Tag color={getConnectorStatusColor(chargePointData.connectorStatus)}>
              {chargePointData.connectorStatus}
            </Tag>
          </div>
          <Space>
            <Button icon={<FontAwesomeIcon icon={faEdit} />} onClick={handleEdit}>
              Edit
            </Button>
            <Button icon={<FontAwesomeIcon icon={faRotateRight} />} onClick={handleClearCache}>
              Clear Cache
            </Button>
            <Button type="default" icon={<FontAwesomeIcon icon={faDownload} />} onClick={handleDownloadReport}>
              Download Report
            </Button>
            <Button type="primary" danger onClick={handleUnlink}>
              Unlink Charger
            </Button>
          </Space>
        </div>
      </div>

      <div className="page-content">
        {/* Overview Cards */}
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={12} sm={6}>
            <Card size="small">
              <Statistic
                title="Energy Delivered"
                value={chargePointData.energyDelivered}
                suffix="kWh"
                valueStyle={{ color: '#3f8600', fontSize: '16px' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card size="small">
              <Statistic
                title="Total Sessions"
                value={chargePointData.sessions}
                valueStyle={{ color: '#1890ff', fontSize: '16px' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card size="small">
              <Statistic
                title="Uptime"
                value={chargePointData.performanceMetrics.uptime}
                suffix="%"
                valueStyle={{ color: '#722ed1', fontSize: '16px' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card size="small">
              <Statistic
                title="Efficiency"
                value={chargePointData.performanceMetrics.efficiency}
                suffix="%"
                valueStyle={{ color: '#13c2c2', fontSize: '16px' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Main Content Tabs */}
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="Overview" key="overview">
            <Row gutter={[12, 12]}>
              <Col xs={24} lg={12}>
                <Card title="Charge Point Details" size="small">
                  <Descriptions column={1} size="small" labelStyle={{ fontSize: '11px' }} contentStyle={{ fontSize: '12px' }}>
                    <Descriptions.Item label="CPID">
                      <Text strong style={{ fontSize: '12px' }}>{chargePointData.cpid}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="Serial Number">
                      <Text code style={{ fontSize: '11px' }}>{chargePointData.serialNumber}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="Station">
                      <Text style={{ fontSize: '12px' }}>{chargePointData.chargeStation}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="OEM">
                      <Text style={{ fontSize: '12px' }}>{chargePointData.oem}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="Model">
                      <Text style={{ fontSize: '12px' }}>{chargePointData.model}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="Type">
                      <Tag color="blue" style={{ fontSize: '10px' }}>{chargePointData.type}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Power">
                      <Text style={{ fontSize: '12px' }}>{chargePointData.power}kW</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="Status">
                      <Tag color={getStatusColor(chargePointData.status)} style={{ fontSize: '10px' }}>
                        {chargePointData.status}
                      </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Connector Status">
                      <Tag color={getConnectorStatusColor(chargePointData.connectorStatus)} style={{ fontSize: '10px' }}>
                        {chargePointData.connectorStatus}
                      </Tag>
                    </Descriptions.Item>
                  </Descriptions>
                </Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card title="Location" size="small">
                  <div style={{ height: '150px', width: '100%' }}>
                    <iframe
                      width="100%"
                      height="100%"
                      title="Google Maps Embed"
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

            <Row gutter={[12, 12]} style={{ marginTop: 12 }}>
              <Col xs={24} lg={12}>
                <Card title="Technical Specifications" size="small">
                  <Descriptions column={1} size="small" labelStyle={{ fontSize: '11px' }} contentStyle={{ fontSize: '12px' }}>
                    <Descriptions.Item label="Voltage">
                      <Text style={{ fontSize: '12px' }}>{chargePointData.technicalSpecs.voltage}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="Current">
                      <Text style={{ fontSize: '12px' }}>{chargePointData.technicalSpecs.current}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="Connector Type">
                      <Text style={{ fontSize: '12px' }}>{chargePointData.technicalSpecs.connectorType}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="Communication Protocol">
                      <Text style={{ fontSize: '12px' }}>{chargePointData.technicalSpecs.communicationProtocol}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="IP Rating">
                      <Text style={{ fontSize: '12px' }}>{chargePointData.technicalSpecs.ipRating}</Text>
                    </Descriptions.Item>
                    <Descriptions.Item label="Operating Temperature">
                      <Text style={{ fontSize: '12px' }}>{chargePointData.technicalSpecs.operatingTemperature}</Text>
                    </Descriptions.Item>
                  </Descriptions>
                </Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card title="Performance Metrics" size="small">
                  <Space direction="vertical" style={{ width: '100%' }} size="small">
                    <div>
                      <Text style={{ fontSize: '11px' }}>Uptime</Text>
                      <Progress
                        percent={chargePointData.performanceMetrics.uptime}
                        size="small"
                        strokeColor="#52c41a"
                        showInfo={false}
                      />
                    </div>
                    <div>
                      <Text style={{ fontSize: '11px' }}>Efficiency</Text>
                      <Progress
                        percent={chargePointData.performanceMetrics.efficiency}
                        size="small"
                        strokeColor="#1890ff"
                        showInfo={false}
                      />
                    </div>
                    <div>
                      <Text style={{ fontSize: '11px' }}>Average Session Time: {chargePointData.performanceMetrics.averageSessionTime} minutes</Text>
                    </div>
                    <div>
                      <Text style={{ fontSize: '11px' }}>Peak Power Usage: {chargePointData.performanceMetrics.peakPowerUsage}kW</Text>
                    </div>
                    <div>
                      <Text style={{ fontSize: '11px' }}>Next Air Filter Change</Text>
                      <div style={{ marginTop: 4 }}>
                        <Tag color="cyan">{dayjs(chargePointData.performanceMetrics.nextAirFilterChange).format('DD MMM YYYY')}</Tag>
                      </div>
                    </div>
                  </Space>
                </Card>
              </Col>
            </Row>
          </TabPane>

          <TabPane tab="Maintenance" key="maintenance">
            <Row gutter={[12, 12]}>
              <Col xs={24} lg={12}>
                <Card title="Maintenance Schedule" size="small">
                  <Space direction="vertical" style={{ width: '100%' }} size="small">
                    <div>
                      <Text strong style={{ fontSize: '11px' }}>Last Maintenance:</Text>
                      <Text style={{ marginLeft: 8, fontSize: '12px' }}>
                        {dayjs(chargePointData.lastMaintenance).format('DD MMM YYYY')}
                      </Text>
                    </div>
                    <div>
                      <Text strong style={{ fontSize: '11px' }}>Next Maintenance:</Text>
                      <Text style={{ marginLeft: 8, fontSize: '12px' }}>
                        {dayjs(chargePointData.nextMaintenance).format('DD MMM YYYY')}
                      </Text>
                    </div>
                    <div>
                      <Text strong style={{ fontSize: '11px' }}>Warranty Expiry:</Text>
                      <Text style={{ marginLeft: 8, fontSize: '12px' }}>
                        {dayjs(chargePointData.warrantyExpiry).format('DD MMM YYYY')}
                      </Text>
                    </div>
                  </Space>
                </Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card title="Maintenance History" size="small">
                  <Table
                    columns={maintenanceColumns}
                    dataSource={chargePointData.maintenanceHistory}
                    pagination={false}
                    size="small"
                    scroll={{ y: 150 }}
                  />
                </Card>
              </Col>
            </Row>
          </TabPane>

          <TabPane tab="Alerts & Issues" key="alerts">
            <Card title="Active Alerts" size="small">
              <Table
                columns={alertsColumns}
                dataSource={chargePointData.alerts}
                pagination={false}
                size="small"
                rowKey="id"
                scroll={{ y: 200 }}
              />
            </Card>
          </TabPane>

          <TabPane tab="Failure Analysis" key="failure">
            <Row gutter={[12, 12]}>
              <Col xs={24} lg={12}>
                <Card title="Failure Probabilities" size="small">
                  <Space direction="vertical" style={{ width: '100%' }} size="small">
                    <div>
                      <Text style={{ fontSize: '11px' }}>7-Day Failure Probability:</Text>
                      <Tag
                        color={chargePointData.failureProbability7Days === 'High' ? 'red' :
                          chargePointData.failureProbability7Days === 'Medium' ? 'orange' : 'green'}
                        style={{ marginLeft: 8, fontSize: '10px' }}
                      >
                        {chargePointData.failureProbability7Days}
                      </Tag>
                    </div>
                    <div>
                      <Text style={{ fontSize: '11px' }}>21-Day Failure Probability:</Text>
                      <Tag
                        color={chargePointData.failureProbability21Days === 'High' ? 'red' :
                          chargePointData.failureProbability21Days === 'Medium' ? 'orange' : 'green'}
                        style={{ marginLeft: 8, fontSize: '10px' }}
                      >
                        {chargePointData.failureProbability21Days}
                      </Tag>
                    </div>
                  </Space>
                </Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card title="Possible Failures" size="small">
                  <Space direction="vertical" style={{ width: '100%' }} size="small">
                    {chargePointData.possibleFailures.map((failure, index) => (
                      <div key={index} style={{ display: 'flex', alignItems: 'center' }}>
                        <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#faad14', marginRight: 6, fontSize: '10px' }} />
                        <Text style={{ fontSize: '11px' }}>{failure}</Text>
                      </div>
                    ))}
                  </Space>
                </Card>
              </Col>
            </Row>
          </TabPane>
        </Tabs>
      </div>

      {/* Edit Modal */}
      <Modal
        title="Edit Charge Point"
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        footer={null}
        width={600}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleEditSubmit}
        >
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

          <Form.Item
            name="connectorStatus"
            label="Connector Status"
            rules={[{ required: true, message: 'Please select connector status' }]}
          >
            <Select>
              <Select.Option value="Available">Available</Select.Option>
              <Select.Option value="Occupied">Occupied</Select.Option>
              <Select.Option value="Fault">Fault</Select.Option>
              <Select.Option value="Offline">Offline</Select.Option>
              <Select.Option value="Maintenance">Maintenance</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="nextMaintenance"
            label="Next Maintenance Date"
            rules={[{ required: true, message: 'Please select next maintenance date' }]}
          >
            <DatePicker style={{ width: '100%' }} />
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
                backgroundColor: '#E23151',
                borderColor: '#E23151'
              }}
            >
              Update Charge Point
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}

export default ChargePointDetail;
