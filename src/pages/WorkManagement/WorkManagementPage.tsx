import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Breadcrumb, 
  Button, 
  Input, 
  Table, 
  Tag, 
  message, 
  Select, 
  Modal, 
  Form,
  Tabs,
  Space,
  Tooltip,
  Typography,
  DatePicker,
  Card,
  Row,
  Col,
  Badge,
  Popover,
  Dropdown
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  HomeOutlined,
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  FilterOutlined,
  MoreOutlined,
  UserOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  DownOutlined
} from '@ant-design/icons'
import './WorkManagementPage.css'
import dayjs from 'dayjs'

const { Title, Text } = Typography
const { RangePicker } = DatePicker
const { Option } = Select

// Work Management Interfaces
interface ServiceWork {
  key: string
  workId: string
  title: string
  status: 'unassigned' | 'assigned' | 'working' | 'completed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  owner: string
  members: string[]
  stationName: string
  chargePoint: string
  scheduledDate: string
  createdDate: string
  createdBy: string
  templateType: 'Service'
  sla: string
  workAge: string
}

interface PreventiveWork {
  key: string
  workId: string
  title: string
  status: 'unassigned' | 'assigned' | 'working' | 'completed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  owner: string
  members: string[]
  stationName: string
  chargePoint: string
  scheduledDate: string
  createdDate: string
  createdBy: string
  templateType: 'Preventive'
  sla: string
  workAge: string
}

type WorkItem = ServiceWork | PreventiveWork

const WorkManagementPage: React.FC = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<string>('all')
  const [searchValue, setSearchValue] = useState<string>('')
  const [isCreateServiceWorkModalOpen, setIsCreateServiceWorkModalOpen] = useState(false)
  const [isCreatePreventiveWorkModalOpen, setIsCreatePreventiveWorkModalOpen] = useState(false)
  const [createServiceWorkForm] = Form.useForm()
  const [createPreventiveWorkForm] = Form.useForm()
  
  // Filter states
  const [statusFilter, setStatusFilter] = useState<string[]>([])
  const [priorityFilter, setPriorityFilter] = useState<string[]>([])
  const [templateTypeFilter, setTemplateTypeFilter] = useState<string[]>([])
  
  // Handle template type filter toggle
  const handleTemplateTypeToggle = (type: string) => {
    setTemplateTypeFilter(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type) 
        : [...prev, type]
    )
  }
  
  // Mock data for service works
  const serviceWorksData: ServiceWork[] = [
    {
      key: '1',
      workId: 'SW001',
      title: 'Charger Maintenance - Station A',
      status: 'assigned',
      priority: 'high',
      owner: 'John Smith',
      members: ['Alice Johnson', 'Bob Wilson'],
      stationName: 'Downtown Station A',
      chargePoint: 'CP001',
      scheduledDate: '2024-01-20',
      createdDate: '2024-01-15',
      createdBy: 'Manager A',
      templateType: 'Service',
      sla: '24 hours',
      workAge: '2 days'
    },
    {
      key: '2',
      workId: 'SW002',
      title: 'Emergency Repair - Station B',
      status: 'working',
      priority: 'urgent',
      owner: 'Sarah Davis',
      members: ['Mike Brown'],
      stationName: 'Mall Station B',
      chargePoint: 'CP002',
      scheduledDate: '2024-01-18',
      createdDate: '2024-01-17',
      createdBy: 'Manager B',
      templateType: 'Service',
      sla: '4 hours',
      workAge: '1 day'
    },
    {
      key: '3',
      workId: 'SW003',
      title: 'Routine Inspection - Station C',
      status: 'unassigned',
      priority: 'medium',
      owner: '',
      members: [],
      stationName: 'Airport Station C',
      chargePoint: 'CP003',
      scheduledDate: '2024-01-25',
      createdDate: '2024-01-16',
      createdBy: 'Manager C',
      templateType: 'Service',
      sla: '48 hours',
      workAge: '3 days'
    }
  ]

  // Mock data for preventive works
  const preventiveWorksData: PreventiveWork[] = [
    {
      key: '4',
      workId: 'PW001',
      title: 'Monthly Maintenance Check',
      status: 'completed',
      priority: 'low',
      owner: 'Tom Wilson',
      members: ['Jane Doe'],
      stationName: 'Office Station D',
      chargePoint: 'CP004',
      scheduledDate: '2024-01-10',
      createdDate: '2024-01-05',
      createdBy: 'Manager D',
      templateType: 'Preventive',
      sla: '72 hours',
      workAge: '12 days'
    },
    {
      key: '5',
      workId: 'PW002',
      title: 'Quarterly System Check',
      status: 'assigned',
      priority: 'medium',
      owner: 'Lisa Anderson',
      members: ['David Lee', 'Emma Taylor'],
      stationName: 'Hospital Station E',
      chargePoint: 'CP005',
      scheduledDate: '2024-01-30',
      createdDate: '2024-01-12',
      createdBy: 'Manager E',
      templateType: 'Preventive',
      sla: '96 hours',
      workAge: '5 days'
    }
  ]

  // Combine all works
  const allWorksData: WorkItem[] = [...serviceWorksData, ...preventiveWorksData]

  // Filter data based on search and filters
  const filteredData = useMemo(() => {
    let filtered = allWorksData

    // Apply search filter
    if (searchValue) {
      filtered = filtered.filter(work =>
        work.title.toLowerCase().includes(searchValue.toLowerCase()) ||
        work.workId.toLowerCase().includes(searchValue.toLowerCase()) ||
        work.stationName.toLowerCase().includes(searchValue.toLowerCase()) ||
        work.owner.toLowerCase().includes(searchValue.toLowerCase())
      )
    }

    // Apply status filter
    if (statusFilter.length > 0) {
      filtered = filtered.filter(work => statusFilter.includes(work.status))
    }

    // Apply priority filter
    if (priorityFilter.length > 0) {
      filtered = filtered.filter(work => priorityFilter.includes(work.priority))
    }

    // Apply template type filter
    if (templateTypeFilter.length > 0) {
      filtered = filtered.filter(work => templateTypeFilter.includes(work.templateType))
    }

    return filtered
  }, [searchValue, statusFilter, priorityFilter, templateTypeFilter])

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'unassigned':
        return 'default'
      case 'assigned':
        return 'blue'
      case 'working':
        return 'orange'
      case 'completed':
        return 'green'
      default:
        return 'default'
    }
  }

  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low':
        return 'green'
      case 'medium':
        return 'blue'
      case 'high':
        return 'orange'
      case 'urgent':
        return 'red'
      default:
        return 'default'
    }
  }

  // Work columns
  const workColumns: ColumnsType<WorkItem> = [
    {
      title: 'Work ID',
      dataIndex: 'workId',
      key: 'workId',
      width: 100,
      ellipsis: true,
      sorter: (a, b) => a.workId.localeCompare(b.workId),
      render: (text: string) => (
        <span style={{ fontWeight: 500 }}>{text}</span>
      ),
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      width: 250,
      ellipsis: true,
      sorter: (a, b) => a.title.localeCompare(b.title),
      render: (text: string, record: WorkItem) => (
        <Button 
          type="link" 
          onClick={() => navigate(`/work-detail/${record.workId}`)}
          style={{ padding: 0, fontWeight: 500, color: '#000000', textAlign: 'left' }}
        >
          {text}
        </Button>
      ),
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>Status</span>
          <Popover
            content={
              <div style={{ width: 150 }}>
                <div style={{ padding: '4px 0' }}>
                  <div 
                    style={{ 
                      padding: '6px 12px', 
                      cursor: 'pointer',
                      backgroundColor: statusFilter.includes('unassigned') ? '#e6f7ff' : 'transparent',
                      color: statusFilter.includes('unassigned') ? '#1890ff' : '#262626',
                      borderRadius: '4px',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                    onClick={() => setStatusFilter(prev => 
                      prev.includes('unassigned') 
                        ? prev.filter(s => s !== 'unassigned') 
                        : [...prev, 'unassigned']
                    )}
                  >
                    <span style={{ 
                      width: '12px', 
                      height: '12px', 
                      border: '1px solid #d9d9d9',
                      borderRadius: '2px',
                      backgroundColor: statusFilter.includes('unassigned') ? '#1890ff' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '8px',
                      color: 'white'
                    }}>
                      {statusFilter.includes('unassigned') && '✓'}
                    </span>
                    Unassigned
                  </div>
                  <div 
                    style={{ 
                      padding: '6px 12px', 
                      cursor: 'pointer',
                      backgroundColor: statusFilter.includes('assigned') ? '#e6f7ff' : 'transparent',
                      color: statusFilter.includes('assigned') ? '#1890ff' : '#262626',
                      borderRadius: '4px',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                    onClick={() => setStatusFilter(prev => 
                      prev.includes('assigned') 
                        ? prev.filter(s => s !== 'assigned') 
                        : [...prev, 'assigned']
                    )}
                  >
                    <span style={{ 
                      width: '12px', 
                      height: '12px', 
                      border: '1px solid #d9d9d9',
                      borderRadius: '2px',
                      backgroundColor: statusFilter.includes('assigned') ? '#1890ff' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '8px',
                      color: 'white'
                    }}>
                      {statusFilter.includes('assigned') && '✓'}
                    </span>
                    Assigned
                  </div>
                  <div 
                    style={{ 
                      padding: '6px 12px', 
                      cursor: 'pointer',
                      backgroundColor: statusFilter.includes('working') ? '#e6f7ff' : 'transparent',
                      color: statusFilter.includes('working') ? '#1890ff' : '#262626',
                      borderRadius: '4px',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                    onClick={() => setStatusFilter(prev => 
                      prev.includes('working') 
                        ? prev.filter(s => s !== 'working') 
                        : [...prev, 'working']
                    )}
                  >
                    <span style={{ 
                      width: '12px', 
                      height: '12px', 
                      border: '1px solid #d9d9d9',
                      borderRadius: '2px',
                      backgroundColor: statusFilter.includes('working') ? '#1890ff' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '8px',
                      color: 'white'
                    }}>
                      {statusFilter.includes('working') && '✓'}
                    </span>
                    Working
                  </div>
                  <div 
                    style={{ 
                      padding: '6px 12px', 
                      cursor: 'pointer',
                      backgroundColor: statusFilter.includes('completed') ? '#e6f7ff' : 'transparent',
                      color: statusFilter.includes('completed') ? '#1890ff' : '#262626',
                      borderRadius: '4px',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                    onClick={() => setStatusFilter(prev => 
                      prev.includes('completed') 
                        ? prev.filter(s => s !== 'completed') 
                        : [...prev, 'completed']
                    )}
                  >
                    <span style={{ 
                      width: '12px', 
                      height: '12px', 
                      border: '1px solid #d9d9d9',
                      borderRadius: '2px',
                      backgroundColor: statusFilter.includes('completed') ? '#1890ff' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '8px',
                      color: 'white'
                    }}>
                      {statusFilter.includes('completed') && '✓'}
                    </span>
                    Completed
                  </div>
                  {statusFilter.length > 0 && (
                    <div 
                      style={{ 
                        padding: '6px 12px', 
                        cursor: 'pointer',
                        color: '#ff4d4f',
                        fontSize: '12px',
                        borderTop: '1px solid #f0f0f0',
                        marginTop: '4px'
                      }}
                      onClick={() => setStatusFilter([])}
                    >
                      Clear All Filters
                    </div>
                  )}
                </div>
              </div>
            }
            title="Filter by Status"
            trigger="click"
            placement="bottomRight"
          >
            <FilterOutlined 
              style={{ 
                color: statusFilter.length > 0 ? '#1890ff' : '#999', 
                cursor: 'pointer',
                fontSize: '12px'
              }} 
            />
          </Popover>
        </div>
      ),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      ellipsis: true,
      sorter: (a, b) => a.status.localeCompare(b.status),
      render: (status: string) => {
        const color = getStatusColor(status)
        return <Tag color={color}>{status.charAt(0).toUpperCase() + status.slice(1)}</Tag>
      },
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      ellipsis: true,
      sorter: (a, b) => a.priority.localeCompare(b.priority),
      render: (priority: string) => {
        const color = getPriorityColor(priority)
        return <Tag color={color}>{priority.charAt(0).toUpperCase() + priority.slice(1)}</Tag>
      },
    },
    {
      title: 'Owner',
      dataIndex: 'owner',
      key: 'owner',
      width: 120,
      ellipsis: true,
      sorter: (a, b) => a.owner.localeCompare(b.owner),
      render: (owner: string) => (
        <span style={{ fontWeight: 500 }}>{owner || 'Unassigned'}</span>
      ),
    },
    {
      title: 'Station',
      dataIndex: 'stationName',
      key: 'stationName',
      width: 150,
      ellipsis: true,
      sorter: (a, b) => a.stationName.localeCompare(b.stationName),
      render: (text: string) => (
        <span style={{ fontWeight: 500 }}>{text}</span>
      ),
    },
    {
      title: 'Scheduled Date',
      dataIndex: 'scheduledDate',
      key: 'scheduledDate',
      width: 120,
      ellipsis: true,
      sorter: (a, b) => dayjs(a.scheduledDate).unix() - dayjs(b.scheduledDate).unix(),
      render: (date: string) => dayjs(date).format('DD MMM YYYY'),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (text: string, record: WorkItem) => (
        <Space size="small">
          <Tooltip title="View Details">
            <Button
              type="text"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => navigate(`/work-detail/${record.workId}`)}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button
              type="text"
              icon={<EditOutlined />}
              size="small"
              onClick={() => navigate(`/work-detail/${record.workId}`)}
            />
          </Tooltip>
        </Space>
      ),
    }
  ]

  // Handle create service work
  const handleCreateServiceWork = (values: any) => {
    console.log('Create service work:', values)
    message.success('Service work created successfully.')
    setIsCreateServiceWorkModalOpen(false)
    createServiceWorkForm.resetFields()
    // Navigate to work detail page
    navigate('/work-detail/SW001') // This would be the actual work ID
  }

  // Handle create preventive work
  const handleCreatePreventiveWork = (values: any) => {
    console.log('Create preventive work:', values)
    message.success('Preventive work created successfully.')
    setIsCreatePreventiveWorkModalOpen(false)
    createPreventiveWorkForm.resetFields()
    // Navigate to work detail page
    navigate('/work-detail/PW001') // This would be the actual work ID
  }

  return (
    <div className="work-management-page">
      {/* Page Header */}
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
            { title: 'Work Management' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <h1>Work Management</h1>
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
              placeholder="Search works..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              style={{ width: 400 }}
              size="middle"
              prefix={<SearchOutlined style={{ color: '#999' }} />}
              allowClear
            />
          </div>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <Dropdown
              menu={{
                items: [
                  {
                    key: 'service',
                    label: 'Create Service Work',
                    icon: <PlusOutlined />,
                    onClick: () => setIsCreateServiceWorkModalOpen(true)
                  },
                  {
                    key: 'preventive',
                    label: 'Create Preventive Work',
                    icon: <PlusOutlined />,
                    onClick: () => setIsCreatePreventiveWorkModalOpen(true)
                  }
                ]
              }}
              trigger={['click']}
            >
              <Button type="primary" icon={<PlusOutlined />}>
                Create Work <DownOutlined />
              </Button>
            </Dropdown>
          </div>
        </div>
      </div>

      {/* Page Content */}
      <div className="page-content">
        <Card>
          <Table
            columns={workColumns}
            dataSource={filteredData}
            rowKey="key"
            pagination={{
              total: filteredData.length,
              pageSize: 15,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
              size: 'small',
              showLessItems: true,
            }}
            scroll={{ x: 'max-content' }}
            size="small"
            bordered={false}
            showHeader={true}
            tableLayout="fixed"
          />
        </Card>
      </div>

      {/* Create Service Work Modal */}
      <Modal
        title="Create Service Work"
        open={isCreateServiceWorkModalOpen}
        onCancel={() => {
          setIsCreateServiceWorkModalOpen(false)
          createServiceWorkForm.resetFields()
        }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={createServiceWorkForm}
          layout="vertical"
          onFinish={handleCreateServiceWork}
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
            name="template"
            label="Template"
            rules={[
              { required: true, message: 'Please select a template.' }
            ]}
          >
            <Select placeholder="Select template">
              <Option value="service-template-1">Service Template 1</Option>
              <Option value="service-template-2">Service Template 2</Option>
              <Option value="service-template-3">Service Template 3</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="stationName"
            label="Station Name"
            rules={[
              { required: true, message: 'Please enter the station name.' }
            ]}
          >
            <Input placeholder="Enter station name" />
          </Form.Item>

          <Form.Item
            name="chargePoint"
            label="Charge Point"
            rules={[
              { required: true, message: 'Please enter the charge point.' }
            ]}
          >
            <Input placeholder="Enter charge point" />
          </Form.Item>

          <Form.Item
            name="scheduledDate"
            label="Scheduled Date"
            rules={[
              { required: true, message: 'Please select the scheduled date.' }
            ]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="priority"
            label="Priority"
            rules={[
              { required: true, message: 'Please select the priority.' }
            ]}
          >
            <Select placeholder="Select priority">
              <Option value="low">Low</Option>
              <Option value="medium">Medium</Option>
              <Option value="high">High</Option>
              <Option value="urgent">Urgent</Option>
            </Select>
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
              setIsCreateServiceWorkModalOpen(false)
              createServiceWorkForm.resetFields()
            }}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit">
              Create Work
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Create Preventive Work Modal */}
      <Modal
        title="Create Preventive Work"
        open={isCreatePreventiveWorkModalOpen}
        onCancel={() => {
          setIsCreatePreventiveWorkModalOpen(false)
          createPreventiveWorkForm.resetFields()
        }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={createPreventiveWorkForm}
          layout="vertical"
          onFinish={handleCreatePreventiveWork}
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
            name="template"
            label="Template"
            rules={[
              { required: true, message: 'Please select a template.' }
            ]}
          >
            <Select placeholder="Select template">
              <Option value="preventive-template-1">Preventive Template 1</Option>
              <Option value="preventive-template-2">Preventive Template 2</Option>
              <Option value="preventive-template-3">Preventive Template 3</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="stationName"
            label="Station Name"
            rules={[
              { required: true, message: 'Please enter the station name.' }
            ]}
          >
            <Input placeholder="Enter station name" />
          </Form.Item>

          <Form.Item
            name="chargePoint"
            label="Charge Point"
            rules={[
              { required: true, message: 'Please enter the charge point.' }
            ]}
          >
            <Input placeholder="Enter charge point" />
          </Form.Item>

          <Form.Item
            name="scheduledDate"
            label="Scheduled Date"
            rules={[
              { required: true, message: 'Please select the scheduled date.' }
            ]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="priority"
            label="Priority"
            rules={[
              { required: true, message: 'Please select the priority.' }
            ]}
          >
            <Select placeholder="Select priority">
              <Option value="low">Low</Option>
              <Option value="medium">Medium</Option>
              <Option value="high">High</Option>
              <Option value="urgent">Urgent</Option>
            </Select>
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
              setIsCreatePreventiveWorkModalOpen(false)
              createPreventiveWorkForm.resetFields()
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
  )
}

export default WorkManagementPage
