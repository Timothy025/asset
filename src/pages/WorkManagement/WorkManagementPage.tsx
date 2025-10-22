import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Breadcrumb,
  Button,
  Card,
  Row,
  Col,
  Typography,
  Space,
  Tag,
  Table,
  Modal,
  Form,
  Select,
  Input,
  DatePicker,
  message,
  Tooltip,
  Dropdown,
  Menu,
  Badge,
  Avatar,
  Progress,
  Divider
} from 'antd';
import {
  HomeOutlined,
  PlusOutlined,
  SearchOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
  UserOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
import { colors } from '../../styles/theme';
import dayjs from 'dayjs';
import './WorkManagementPage.css';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

// Work Management Interfaces
interface ServiceWork {
  key: string;
  workId: string;
  title: string;
  description: string;
  template: string;
  status: 'Unassigned' | 'Assigned' | 'Working' | 'Completed';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  owner: string;
  members: string[];
  scheduledDate: string;
  createdDate: string;
  location: string;
  progress: number;
  estimatedHours: number;
  actualHours: number;
}

const WorkManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState<string>('');
  const [isCreateWorkModalOpen, setIsCreateWorkModalOpen] = useState(false);
  const [createWorkForm] = Form.useForm();

  // Mock data for service works
  const serviceWorksData: ServiceWork[] = [
    {
      key: '1',
      workId: 'SW001',
      title: 'Charger Maintenance - Station A',
      description: 'Routine maintenance for DC fast charger at Station A',
      template: 'Standard Service Template',
      status: 'Assigned',
      priority: 'Medium',
      owner: 'John Smith',
      members: ['John Smith', 'Sarah Johnson'],
      scheduledDate: '2024-01-20',
      createdDate: '2024-01-15',
      location: 'Station A - Downtown',
      progress: 25,
      estimatedHours: 4,
      actualHours: 1
    },
    {
      key: '2',
      workId: 'SW002',
      title: 'Connector Replacement - Station B',
      description: 'Replace damaged Type 2 connector at Station B',
      template: 'Connector Service Template',
      status: 'Working',
      priority: 'High',
      owner: 'Mike Wilson',
      members: ['Mike Wilson', 'Emily Davis'],
      scheduledDate: '2024-01-18',
      createdDate: '2024-01-16',
      location: 'Station B - Mall Area',
      progress: 60,
      estimatedHours: 2,
      actualHours: 1.2
    },
    {
      key: '3',
      workId: 'SW003',
      title: 'Software Update - Station C',
      description: 'Update charging station software to latest version',
      template: 'Software Update Template',
      status: 'Unassigned',
      priority: 'Low',
      owner: '',
      members: [],
      scheduledDate: '2024-01-25',
      createdDate: '2024-01-17',
      location: 'Station C - Airport',
      progress: 0,
      estimatedHours: 1,
      actualHours: 0
    },
    {
      key: '4',
      workId: 'SW004',
      title: 'Emergency Repair - Station D',
      description: 'Emergency repair for power supply issue',
      template: 'Emergency Service Template',
      status: 'Completed',
      priority: 'Critical',
      owner: 'David Brown',
      members: ['David Brown', 'Lisa Anderson'],
      scheduledDate: '2024-01-17',
      createdDate: '2024-01-17',
      location: 'Station D - Highway',
      progress: 100,
      estimatedHours: 6,
      actualHours: 5.5
    }
  ];

  // Filter data based on search
  const filteredData = useMemo(() => {
    let filtered = serviceWorksData;

    // Search filter
    if (searchValue) {
      filtered = filtered.filter(work =>
        work.title.toLowerCase().includes(searchValue.toLowerCase()) ||
        work.workId.toLowerCase().includes(searchValue.toLowerCase()) ||
        work.description.toLowerCase().includes(searchValue.toLowerCase()) ||
        work.location.toLowerCase().includes(searchValue.toLowerCase())
      );
    }

    return filtered;
  }, [searchValue]);

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Unassigned':
        return 'default';
      case 'Assigned':
        return 'blue';
      case 'Working':
        return 'orange';
      case 'Completed':
        return 'green';
      default:
        return 'default';
    }
  };

  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Low':
        return 'green';
      case 'Medium':
        return 'blue';
      case 'High':
        return 'orange';
      case 'Critical':
        return 'red';
      default:
        return 'default';
    }
  };

  // Handle create work
  const handleCreateWork = (values: any) => {
    console.log('Create work:', values);
    message.success('Service work created successfully.');
    setIsCreateWorkModalOpen(false);
    createWorkForm.resetFields();
    // Navigate to work details page
    navigate('/work-details/SW005', {
      state: {
        workData: {
          workId: 'SW005',
          title: values.title,
          description: values.description,
          template: values.template,
          status: 'Unassigned',
          priority: values.priority,
          owner: '',
          members: [],
          scheduledDate: values.scheduledDate,
          createdDate: new Date().toISOString().split('T')[0],
          location: values.location,
          progress: 0,
          estimatedHours: values.estimatedHours,
          actualHours: 0
        }
      }
    });
  };

  // Table columns
  const columns = [
    {
      title: 'Work ID',
      dataIndex: 'workId',
      key: 'workId',
      width: 100,
      sorter: (a: ServiceWork, b: ServiceWork) => a.workId.localeCompare(b.workId),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search work ID"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
            <Button onClick={() => { clearFilters(); confirm() }} size="small" style={{ width: 90 }}>Reset</Button>
          </div>
        </div>
      ),
      onFilter: (value: any, record: ServiceWork) => record.workId.toLowerCase().includes(value.toLowerCase()),
      render: (text: string, record: ServiceWork) => (
        <Button
          type="link"
          onClick={() => navigate('/work-details/' + record.workId, { state: { workData: record } })}
          style={{ padding: 0, fontWeight: 500 }}
        >
          {text}
        </Button>
      ),
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      width: 250,
      ellipsis: true,
      sorter: (a: ServiceWork, b: ServiceWork) => a.title.localeCompare(b.title),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search title"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
            <Button onClick={() => { clearFilters(); confirm() }} size="small" style={{ width: 90 }}>Reset</Button>
          </div>
        </div>
      ),
      onFilter: (value: any, record: ServiceWork) => record.title.toLowerCase().includes(value.toLowerCase()),
      render: (text: string) => (
        <div style={{ fontWeight: 500 }}>{text}</div>
      ),
    },
    {
      title: 'Template',
      dataIndex: 'template',
      key: 'template',
      width: 200,
      ellipsis: true,
      filters: [
        { text: 'Standard Service Template', value: 'Standard Service Template' },
        { text: 'Connector Service Template', value: 'Connector Service Template' },
        { text: 'Software Update Template', value: 'Software Update Template' },
        { text: 'Emergency Service Template', value: 'Emergency Service Template' },
      ],
      onFilter: (value: any, record: ServiceWork) => record.template === value,
      render: (text: string) => (
        <Tag color="blue">{text}</Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      filters: [
        { text: 'Unassigned', value: 'Unassigned' },
        { text: 'Assigned', value: 'Assigned' },
        { text: 'Working', value: 'Working' },
        { text: 'Completed', value: 'Completed' },
      ],
      onFilter: (value: any, record: ServiceWork) => record.status === value,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{status}</Tag>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      filters: [
        { text: 'Low', value: 'Low' },
        { text: 'Medium', value: 'Medium' },
        { text: 'High', value: 'High' },
        { text: 'Critical', value: 'Critical' },
      ],
      onFilter: (value: any, record: ServiceWork) => record.priority === value,
      render: (priority: string) => (
        <Tag color={getPriorityColor(priority)}>{priority}</Tag>
      ),
    },
    {
      title: 'Owner',
      dataIndex: 'owner',
      key: 'owner',
      width: 120,
      filters: [
        { text: 'John Smith', value: 'John Smith' },
        { text: 'Mike Wilson', value: 'Mike Wilson' },
        { text: 'David Brown', value: 'David Brown' },
        { text: 'Unassigned', value: '' },
      ],
      onFilter: (value: any, record: ServiceWork) => record.owner === value,
      render: (owner: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Avatar size="small" icon={<UserOutlined />} />
          <span>{owner || 'Unassigned'}</span>
        </div>
      ),
    },
    {
      title: 'Scheduled Date',
      dataIndex: 'scheduledDate',
      key: 'scheduledDate',
      width: 120,
      sorter: (a: ServiceWork, b: ServiceWork) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime(),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <DatePicker
            value={selectedKeys[0] ? dayjs(selectedKeys[0]) : null}
            onChange={(date) => setSelectedKeys(date ? [date.format('YYYY-MM-DD')] : [])}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
            <Button onClick={() => { clearFilters(); confirm() }} size="small" style={{ width: 90 }}>Reset</Button>
          </div>
        </div>
      ),
      onFilter: (value: any, record: ServiceWork) => record.scheduledDate === value,
      render: (date: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <CalendarOutlined style={{ color: '#666' }} />
          <span>{new Date(date).toLocaleDateString()}</span>
        </div>
      ),
    },
    {
      title: 'Progress',
      dataIndex: 'progress',
      key: 'progress',
      width: 120,
      filters: [
        { text: '0-25%', value: '0-25' },
        { text: '26-50%', value: '26-50' },
        { text: '51-75%', value: '51-75' },
        { text: '76-100%', value: '76-100' },
      ],
      onFilter: (value: any, record: ServiceWork) => {
        const progress = record.progress;
        switch (value) {
          case '0-25': return progress >= 0 && progress <= 25;
          case '26-50': return progress >= 26 && progress <= 50;
          case '51-75': return progress >= 51 && progress <= 75;
          case '76-100': return progress >= 76 && progress <= 100;
          default: return true;
        }
      },
      render: (progress: number) => (
        <Progress
          percent={progress}
          size="small"
          status={progress === 100 ? 'success' : 'active'}
        />
      ),
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
      width: 150,
      ellipsis: true,
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search location"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
            <Button onClick={() => { clearFilters(); confirm() }} size="small" style={{ width: 90 }}>Reset</Button>
          </div>
        </div>
      ),
      onFilter: (value: any, record: ServiceWork) => record.location.toLowerCase().includes(value.toLowerCase()),
      render: (location: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <EnvironmentOutlined style={{ color: '#666' }} />
          <span>{location}</span>
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      dataIndex: 'actions',
      width: 100,
      render: (text: string, record: ServiceWork) => (
        <Space>
          <Tooltip title="View Details">
            <Button
              type="text"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => navigate('/work-details/' + record.workId, { state: { workData: record } })}
            />
          </Tooltip>
          <Tooltip title="More Actions">
            <Dropdown
              menu={{
                items: [
                  {
                    key: 'edit',
                    label: 'Edit',
                    icon: <EditOutlined />,
                    onClick: () => navigate('/work-details/' + record.workId, { state: { workData: record } })
                  },
                  {
                    key: 'delete',
                    label: 'Delete',
                    icon: <DeleteOutlined />,
                    danger: true,
                    onClick: () => {
                      Modal.confirm({
                        title: 'Delete Work',
                        content: 'Are you sure you want to delete this work?',
                        onOk: () => message.success('Work deleted successfully.'),
                      });
                    }
                  }
                ]
              }}
              trigger={['click']}
            >
              <Button type="text" icon={<MoreOutlined />} size="small" />
            </Dropdown>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className="work-management-page">
      <div className="page-header">
        <Breadcrumb style={{ color: '#666666' }}>
          <Breadcrumb.Item>
            <Button
              type="text"
              icon={<HomeOutlined style={{ color: '#666666' }} />}
              onClick={() => navigate('/')}
              style={{ padding: 0, height: 'auto', color: '#666666' }}
            />
          </Breadcrumb.Item>
          <Breadcrumb.Item>Work Management</Breadcrumb.Item>
        </Breadcrumb>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1>Work Management</h1>
          </div>

          {/* Search Bar - Center aligned */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, margin: '0 24px', minWidth: 250 }}>
            <Input
              placeholder="Search for work, assignees, locations etc."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              style={{ width: '100%', maxWidth: 300, minWidth: 200 }}
              size="middle"
              allowClear
            />
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexShrink: 0 }}>
            <Button
              type="primary"
              size="large"
              icon={<PlusOutlined />}
              onClick={() => setIsCreateWorkModalOpen(true)}
              style={{
                height: 40,
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 14,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 12px'
              }}
            >
              Create Service Work
            </Button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <Text type="secondary">Total Works</Text>
                <div style={{ fontSize: 24, fontWeight: 600, marginTop: 4 }}>
                  {serviceWorksData.length}
                </div>
              </div>
              <Badge count={serviceWorksData.length} style={{ backgroundColor: '#1890ff' }} />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <Text type="secondary">In Progress</Text>
                <div style={{ fontSize: 24, fontWeight: 600, marginTop: 4, color: '#faad14' }}>
                  {serviceWorksData.filter(w => w.status === 'Working').length}
                </div>
              </div>
              <ClockCircleOutlined style={{ fontSize: 24, color: '#faad14' }} />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <Text type="secondary">Completed</Text>
                <div style={{ fontSize: 24, fontWeight: 600, marginTop: 4, color: '#52c41a' }}>
                  {serviceWorksData.filter(w => w.status === 'Completed').length}
                </div>
              </div>
              <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a' }} />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <Text type="secondary">Unassigned</Text>
                <div style={{ fontSize: 24, fontWeight: 600, marginTop: 4, color: '#ff4d4f' }}>
                  {serviceWorksData.filter(w => w.status === 'Unassigned').length}
                </div>
              </div>
              <ExclamationCircleOutlined style={{ fontSize: 24, color: '#ff4d4f' }} />
            </div>
          </Card>
        </Col>
      </Row>

      {/* Works Table */}
      <div className="table-panel">
        <Table
          className="projects-table"
          columns={columns}
          dataSource={filteredData}
          rowKey="key"
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showQuickJumper: true,
            style: {
              padding: '16px 16px 16px 16px',
              borderTop: '1px solid #f0f0f0',
              backgroundColor: '#fafafa',
              margin: 0
            },
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
          }}
          scroll={{ x: 'max-content' }}
          style={{ borderRadius: 4 }}
          size="small"
          sortDirections={['ascend', 'descend']}
          components={{
            body: {
              row: (props: any) => (
                <tr {...props} className="clickable-row" style={{ height: '32px' }} />
              )
            }
          }}
          onRow={(record) => ({
            onClick: (event: React.MouseEvent) => {
              const target = event.target as HTMLElement;
              const actionsCell = target.closest('td[data-column-key="actions"]');
              if (actionsCell) {
                return;
              }
              navigate('/work-details/' + record.workId, { state: { workData: record } });
            },
            style: { cursor: 'pointer' }
          })}
          locale={{
            emptyText: (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                No matching records found
              </div>
            )
          }}
        />
      </div>

      {/* Create Service Work Modal */}
      <Modal
        title="Create Service Work"
        open={isCreateWorkModalOpen}
        onCancel={() => {
          setIsCreateWorkModalOpen(false);
          createWorkForm.resetFields();
        }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={createWorkForm}
          layout="vertical"
          onFinish={handleCreateWork}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="title"
            label="Work Title"
            rules={[
              { required: true, message: 'Please enter the work title.' }
            ]}
          >
            <Input placeholder="Enter work title" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[
              { required: true, message: 'Please enter the work description.' }
            ]}
          >
            <Input.TextArea rows={3} placeholder="Enter work description" />
          </Form.Item>

          <Form.Item
            name="template"
            label="Template"
            rules={[
              { required: true, message: 'Please select a template.' }
            ]}
          >
            <Select placeholder="Select template">
              <Option value="Standard Service Template">Standard Service Template</Option>
              <Option value="Connector Service Template">Connector Service Template</Option>
              <Option value="Software Update Template">Software Update Template</Option>
              <Option value="Emergency Service Template">Emergency Service Template</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="priority"
            label="Priority"
            rules={[
              { required: true, message: 'Please select priority.' }
            ]}
          >
            <Select placeholder="Select priority">
              <Option value="Low">Low</Option>
              <Option value="Medium">Medium</Option>
              <Option value="High">High</Option>
              <Option value="Critical">Critical</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="scheduledDate"
            label="Scheduled Date"
            rules={[
              { required: true, message: 'Please select scheduled date.' }
            ]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="location"
            label="Location"
            rules={[
              { required: true, message: 'Please enter the location.' }
            ]}
          >
            <Input placeholder="Enter location" />
          </Form.Item>

          <Form.Item
            name="estimatedHours"
            label="Estimated Hours"
            rules={[
              { required: true, message: 'Please enter estimated hours.' }
            ]}
          >
            <Input type="number" placeholder="Enter estimated hours" />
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
              setIsCreateWorkModalOpen(false);
              createWorkForm.resetFields();
            }}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit">
              Create Work
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default WorkManagementPage;
