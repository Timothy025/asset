import React, { useState, useMemo, useEffect, useRef } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import {
  Tabs,
  Card,
  Row,
  Col,
  Typography,
  Button,
  Space,
  Breadcrumb,
  Divider,
  Tag,
  Progress,
  Avatar,
  Tooltip,
  Modal,
  Dropdown,
  message,
  DatePicker,
  Input,
  Badge,
  Timeline,
  Select,
  Drawer,
  Calendar,
  Collapse,
  Form,
  Radio,
  Upload,
  Popover,
  Checkbox
} from 'antd'
import {
  ArrowLeftOutlined,
  SettingOutlined,
  UserOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  EnvironmentOutlined,
  BellOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  InboxOutlined,
  DownOutlined,
  EditOutlined,
  HomeOutlined,
  FilterOutlined,
  PlusOutlined,
  DeleteOutlined,
  EyeOutlined,
  ArrowUpOutlined,
  ShareAltOutlined,
  MoreOutlined,
  UploadOutlined,
  PaperClipOutlined,
  SendOutlined,
  SwapOutlined,
  SaveOutlined
} from '@ant-design/icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBolt, faInfoCircle, faMapMarkerAlt, faBell, faFilter, faImage } from '@fortawesome/free-solid-svg-icons'
import { colors, spacing, typography } from '../../styles/theme'
import ActivityModal from '../../components/ActivityModal'
import AttachmentModal from '../../components/AttachmentModal'
import './WorkDetailPage.css'
import dayjs from 'dayjs'

const { Title, Text } = Typography
const { TextArea } = Input
const { TabPane } = Tabs
const { Panel } = Collapse
const { Option } = Select

// Work Detail Interfaces
interface WorkDetailData {
  id: string
  workId: string
  title: string
  description: string
  status: 'unassigned' | 'assigned' | 'working' | 'completed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  owner: string
  members: string[]
  stationName: string
  chargePoint: string
  stationContact: string
  scheduledDate: string
  sla: string
  workAge: string
  createdBy: string
  assignedBy: string
  templateType: 'Service' | 'Preventive'
  templateId: string
  checklist: ChecklistItem[]
  attachments: Attachment[]
  activities: Activity[]
  location: {
    address: string
    coordinates: {
      lat: number
      lng: number
    }
  }
}

interface ChecklistItem {
  id: string
  description: string
  dataType: 'text' | 'multiple-choice' | 'image' | 'number' | 'date' | 'checkbox' | 'radio' | 'textarea'
  answer?: any
  options?: string[]
  required: boolean
  completed: boolean
}

interface Attachment {
  id: string
  name: string
  type: 'document' | 'image' | 'video'
  url: string
  size: string
  uploadedBy: string
  uploadedAt: string
  thumbnail?: string
}

interface Activity {
  id: string
  type: 'work_created' | 'field_edit' | 'attachment_added' | 'checklist_updated' | 'comment_added' | 'status_changed' | 'task' | 'comment' | 'status' | 'assignment' | 'timeline' | 'approval' | 'baseline'
  title: string
  description: string
  user: string
  timestamp: string
  status?: string
  priority?: string
  taskName?: string
  stage?: string
  approvalType?: 'task' | 'work' | 'baseline'
  attachments?: Array<{
    id: string
    name: string
    type: 'image' | 'document'
    url: string
    thumbnail?: string
  }>
  details?: any
}

const WorkDetailPage: React.FC = () => {
  const { workId } = useParams<{ workId: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  
  // State management
  const [work, setWork] = useState<WorkDetailData>({
    id: '1',
    workId: workId || 'SW001',
    title: 'Charger Maintenance - Station A',
    description: 'Routine maintenance and inspection of charging station equipment',
    status: 'assigned',
    priority: 'high',
    owner: 'John Smith',
    members: ['Alice Johnson', 'Bob Wilson'],
    stationName: 'Downtown Station A',
    chargePoint: 'CP001',
    stationContact: '+1-555-0123',
    scheduledDate: '2024-01-20',
    sla: '24 hours',
    workAge: '2 days',
    createdBy: 'Manager A',
    assignedBy: 'Manager B',
    templateType: 'Service',
    templateId: 'TMP001',
    checklist: [
      {
        id: '1',
        description: 'Check charging cable condition',
        dataType: 'checkbox',
        completed: false,
        required: true
      },
      {
        id: '2',
        description: 'Test charging functionality',
        dataType: 'multiple-choice',
        options: ['Working', 'Not Working', 'Needs Repair'],
        completed: false,
        required: true
      },
      {
        id: '3',
        description: 'Upload maintenance photos',
        dataType: 'image',
        completed: false,
        required: false
      }
    ],
    attachments: [
      {
        id: '1',
        name: 'Maintenance Manual.pdf',
        type: 'document',
        url: '/attachments/maintenance-manual.pdf',
        size: '2.4 MB',
        uploadedBy: 'John Smith',
        uploadedAt: '2024-01-15T10:30:00Z'
      },
      {
        id: '2',
        name: 'Station Photos',
        type: 'image',
        url: '/attachments/station-photos.jpg',
        size: '1.8 MB',
        uploadedBy: 'Alice Johnson',
        uploadedAt: '2024-01-16T14:15:00Z',
        thumbnail: '/images/image_1.jpg'
      }
    ],
    activities: [
      {
        id: '1',
        type: 'work_created',
        title: 'Work Created',
        description: 'Work created',
        user: 'Manager A',
        timestamp: '2024-01-15T10:30:00Z'
      },
      {
        id: '2',
        type: 'status_changed',
        title: 'Status Changed',
        description: 'Status changed from unassigned to assigned',
        user: 'Manager B',
        timestamp: '2024-01-16T09:15:00Z'
      },
      {
        id: '3',
        type: 'attachment_added',
        title: 'Attachment Added',
        description: 'Maintenance Manual.pdf uploaded',
        user: 'John Smith',
        timestamp: '2024-01-16T14:15:00Z'
      }
    ],
    location: {
      address: '123 Main Street, Downtown, City',
      coordinates: {
        lat: 40.7128,
        lng: -74.0060
      }
    }
  })

  // Modal states
  const [isActivityModalVisible, setIsActivityModalVisible] = useState(false)
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false)
  const [isSwapTemplateModalVisible, setIsSwapTemplateModalVisible] = useState(false)
  const [isShareModalVisible, setIsShareModalVisible] = useState(false)
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false)
  const [isAddChecklistModalVisible, setIsAddChecklistModalVisible] = useState(false)
  const [isMapModalVisible, setIsMapModalVisible] = useState(false)
  
  // Editing states
  const [isEditingOwner, setIsEditingOwner] = useState(false)
  const [isEditingMembers, setIsEditingMembers] = useState(false)
  const [isEditingScheduledDate, setIsEditingScheduledDate] = useState(false)
  const [tempOwner, setTempOwner] = useState('')
  const [tempMembers, setTempMembers] = useState<string[]>([])
  const [tempScheduledDate, setTempScheduledDate] = useState('')
  
  // Form states
  const [swapTemplateForm] = Form.useForm()
  const [addChecklistForm] = Form.useForm()
  
  // New checklist item state
  const [newChecklistItem, setNewChecklistItem] = useState({
    description: '',
    dataType: 'text' as const,
    required: false
  })

  // Handle inline editing
  const handleOwnerEdit = () => {
    setTempOwner(work.owner)
    setIsEditingOwner(true)
  }

  const handleOwnerSave = () => {
    setWork(prev => ({ ...prev, owner: tempOwner }))
    setIsEditingOwner(false)
    message.success('Owner updated successfully')
  }

  const handleOwnerCancel = () => {
    setTempOwner('')
    setIsEditingOwner(false)
  }

  const handleMembersEdit = () => {
    setTempMembers([...work.members])
    setIsEditingMembers(true)
  }

  const handleMembersSave = () => {
    setWork(prev => ({ ...prev, members: tempMembers }))
    setIsEditingMembers(false)
    message.success('Members updated successfully')
  }

  const handleMembersCancel = () => {
    setTempMembers([])
    setIsEditingMembers(false)
  }

  const handleScheduledDateEdit = () => {
    setTempScheduledDate(work.scheduledDate)
    setIsEditingScheduledDate(true)
  }

  const handleScheduledDateSave = () => {
    setWork(prev => ({ ...prev, scheduledDate: tempScheduledDate }))
    setIsEditingScheduledDate(false)
    message.success('Scheduled date updated successfully')
  }

  const handleScheduledDateCancel = () => {
    setTempScheduledDate('')
    setIsEditingScheduledDate(false)
  }

  // Handle checklist operations
  const handleAddChecklistItem = () => {
    if (newChecklistItem.description.trim()) {
      const newItem: ChecklistItem = {
        id: Date.now().toString(),
        description: newChecklistItem.description,
        dataType: newChecklistItem.dataType,
        required: newChecklistItem.required,
        completed: false
      }
      setWork(prev => ({
        ...prev,
        checklist: [...prev.checklist, newItem]
      }))
      setNewChecklistItem({ description: '', dataType: 'text', required: false })
      message.success('Checklist item added successfully')
    }
  }

  const handleDeleteChecklistItem = (itemId: string) => {
    setWork(prev => ({
      ...prev,
      checklist: prev.checklist.filter(item => item.id !== itemId)
    }))
    message.success('Checklist item deleted successfully')
  }

  const handleChecklistUpdate = (itemId: string, updates: Partial<ChecklistItem>) => {
    setWork(prev => ({
      ...prev,
      checklist: prev.checklist.map(item =>
        item.id === itemId ? { ...item, ...updates } : item
      )
    }))
  }

  // Handle attachment operations
  const handleAddAttachment = (file: any) => {
    const newAttachment: Attachment = {
      id: Date.now().toString(),
      name: file.name,
      type: file.type.startsWith('image/') ? 'image' : 'document',
      url: URL.createObjectURL(file),
      size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
      uploadedBy: 'Current User',
      uploadedAt: new Date().toISOString()
    }
    setWork(prev => ({
      ...prev,
      attachments: [...prev.attachments, newAttachment]
    }))
    message.success('Attachment added successfully')
  }

  const handleDeleteAttachment = (attachmentId: string) => {
    setWork(prev => ({
      ...prev,
      attachments: prev.attachments.filter(att => att.id !== attachmentId)
    }))
    message.success('Attachment deleted successfully')
  }

  // Handle workflow actions
  const handleForwardWork = () => {
    setWork(prev => ({ ...prev, status: 'unassigned' }))
    message.success('Work forwarded successfully')
  }

  const handleShareWork = () => {
    setIsShareModalVisible(true)
  }

  const handleDeleteWork = () => {
    setIsDeleteModalVisible(true)
  }

  const confirmDeleteWork = () => {
    message.success('Work deleted successfully')
    navigate('/work-management')
  }

  // Handle template swap
  const handleSwapTemplate = (values: any) => {
    setWork(prev => ({ ...prev, templateId: values.templateId }))
    setIsSwapTemplateModalVisible(false)
    swapTemplateForm.resetFields()
    message.success('Template swapped successfully')
  }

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

  // Render checklist item based on data type
  const renderChecklistItem = (item: ChecklistItem) => {
    const commonProps = {
      style: { fontSize: '12px' },
      placeholder: `Enter ${item.dataType}...`
    }

    switch (item.dataType) {
      case 'text':
        return (
          <Input
            {...commonProps}
            value={item.answer || ''}
            onChange={(e) => handleChecklistUpdate(item.id, { answer: e.target.value })}
          />
        )
      case 'textarea':
        return (
          <TextArea
            {...commonProps}
            rows={3}
            value={item.answer || ''}
            onChange={(e) => handleChecklistUpdate(item.id, { answer: e.target.value })}
          />
        )
      case 'number':
        return (
          <Input
            {...commonProps}
            type="number"
            value={item.answer || ''}
            onChange={(e) => handleChecklistUpdate(item.id, { answer: e.target.value })}
          />
        )
      case 'date':
        return (
          <DatePicker
            style={{ width: '100%', fontSize: '12px' }}
            value={item.answer ? dayjs(item.answer) : null}
            onChange={(date) => handleChecklistUpdate(item.id, { answer: date?.format('YYYY-MM-DD') })}
          />
        )
      case 'checkbox':
        return (
          <Checkbox
            checked={item.answer || false}
            onChange={(e) => handleChecklistUpdate(item.id, { answer: e.target.checked, completed: e.target.checked })}
          >
            {item.answer ? 'Completed' : 'Not Completed'}
          </Checkbox>
        )
      case 'multiple-choice':
        return (
          <Select
            {...commonProps}
            style={{ width: '100%' }}
            value={item.answer}
            onChange={(value) => handleChecklistUpdate(item.id, { answer: value, completed: !!value })}
            placeholder="Select option"
          >
            {item.options?.map(option => (
              <Option key={option} value={option}>{option}</Option>
            ))}
          </Select>
        )
      case 'radio':
        return (
          <Radio.Group
            value={item.answer}
            onChange={(e) => handleChecklistUpdate(item.id, { answer: e.target.value, completed: !!e.target.value })}
          >
            {item.options?.map(option => (
              <Radio key={option} value={option} style={{ fontSize: '12px' }}>
                {option}
              </Radio>
            ))}
          </Radio.Group>
        )
      case 'image':
        return (
          <Upload
            beforeUpload={(file) => {
              handleChecklistUpdate(item.id, { answer: file.name, completed: true })
              return false
            }}
            showUploadList={false}
          >
            <Button size="small" icon={<UploadOutlined />}>
              Upload Image
            </Button>
          </Upload>
        )
      default:
        return <Input {...commonProps} />
    }
  }

  return (
    <div className="work-detail-page">
      {/* Header */}
      <div className="work-header" style={{ marginBottom: '0px' }}>
        <Space direction="vertical" size="small" style={{ width: '100%' }}>
          <Breadcrumb style={{ color: '#666666' }}>
            <Breadcrumb.Item>
              <Button
                type="text"
                icon={<HomeOutlined style={{ color: '#666666' }} />}
                onClick={() => navigate('/')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              />
            </Breadcrumb.Item>
            <Breadcrumb.Item>
              <Button
                type="text"
                onClick={() => navigate('/work-management')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              >
                Work Management
              </Button>
            </Breadcrumb.Item>
            <Breadcrumb.Item>{work.title}</Breadcrumb.Item>
          </Breadcrumb>

          <Row justify="space-between" align="middle">
            <Col>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                <Title level={4} style={{ margin: 0, color: colors.text.primary }}>
                  {work.title}
                </Title>
                <Tag color={getStatusColor(work.status)}>
                  {work.status.charAt(0).toUpperCase() + work.status.slice(1)}
                </Tag>
                <Tag color={getPriorityColor(work.priority)}>
                  {work.priority.charAt(0).toUpperCase() + work.priority.slice(1)}
                </Tag>
                <Tag color="blue">{work.templateType}</Tag>
              </div>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                Work ID: {work.workId} | Created by {work.createdBy} | {work.workAge} ago
              </Text>
            </Col>
            <Col>
              <Space>
                <Button
                  icon={<BellOutlined />}
                  onClick={() => setIsActivityModalVisible(true)}
                >
                  Activity
                </Button>
                <Button
                  icon={<PaperClipOutlined />}
                  onClick={() => setIsAttachmentModalVisible(true)}
                >
                  Attachments
                </Button>
                <Dropdown
                  menu={{
                    items: [
                      {
                        key: 'swap',
                        label: 'Swap Template',
                        icon: <SwapOutlined />,
                        onClick: () => setIsSwapTemplateModalVisible(true)
                      },
                      {
                        key: 'share',
                        label: 'Share Work',
                        icon: <ShareAltOutlined />,
                        onClick: handleShareWork
                      },
                      {
                        key: 'delete',
                        label: 'Delete Work',
                        icon: <DeleteOutlined />,
                        danger: true,
                        onClick: handleDeleteWork
                      }
                    ]
                  }}
                  trigger={['click']}
                >
                  <Button icon={<MoreOutlined />}>
                    Actions <DownOutlined />
                  </Button>
                </Dropdown>
              </Space>
            </Col>
          </Row>
        </Space>
      </div>

      {/* Main Content */}
      <div className="work-content">
        <Row gutter={[24, 24]}>
          {/* Left Column - Work Details */}
          <Col xs={24} lg={16}>
            <Card title="Work Details" className="work-details-card">
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <div className="detail-item">
                    <Text strong>Owner:</Text>
                    {isEditingOwner ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Input
                          value={tempOwner}
                          onChange={(e) => setTempOwner(e.target.value)}
                          size="small"
                          style={{ flex: 1 }}
                        />
                        <Button size="small" type="primary" onClick={handleOwnerSave}>
                          <SaveOutlined />
                        </Button>
                        <Button size="small" onClick={handleOwnerCancel}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Text>{work.owner || 'Unassigned'}</Text>
                        <Button
                          type="text"
                          size="small"
                          icon={<EditOutlined />}
                          onClick={handleOwnerEdit}
                        />
                      </div>
                    )}
                  </div>
                </Col>
                
                <Col xs={24} sm={12}>
                  <div className="detail-item">
                    <Text strong>Members:</Text>
                    {isEditingMembers ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Select
                          mode="multiple"
                          value={tempMembers}
                          onChange={setTempMembers}
                          size="small"
                          style={{ flex: 1 }}
                          placeholder="Select members"
                        >
                          <Option value="Alice Johnson">Alice Johnson</Option>
                          <Option value="Bob Wilson">Bob Wilson</Option>
                          <Option value="John Smith">John Smith</Option>
                          <Option value="Sarah Davis">Sarah Davis</Option>
                        </Select>
                        <Button size="small" type="primary" onClick={handleMembersSave}>
                          <SaveOutlined />
                        </Button>
                        <Button size="small" onClick={handleMembersCancel}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div>
                          {work.members.length > 0 ? (
                            <Space wrap>
                              {work.members.map(member => (
                                <Tag key={member}>{member}</Tag>
                              ))}
                            </Space>
                          ) : (
                            <Text type="secondary">No members assigned</Text>
                          )}
                        </div>
                        <Button
                          type="text"
                          size="small"
                          icon={<EditOutlined />}
                          onClick={handleMembersEdit}
                        />
                      </div>
                    )}
                  </div>
                </Col>
                
                <Col xs={24} sm={12}>
                  <div className="detail-item">
                    <Text strong>Scheduled Date:</Text>
                    {isEditingScheduledDate ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <DatePicker
                          value={tempScheduledDate ? dayjs(tempScheduledDate) : null}
                          onChange={(date) => setTempScheduledDate(date?.format('YYYY-MM-DD') || '')}
                          size="small"
                          style={{ flex: 1 }}
                        />
                        <Button size="small" type="primary" onClick={handleScheduledDateSave}>
                          <SaveOutlined />
                        </Button>
                        <Button size="small" onClick={handleScheduledDateCancel}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Text>{dayjs(work.scheduledDate).format('DD MMM YYYY')}</Text>
                        <Button
                          type="text"
                          size="small"
                          icon={<EditOutlined />}
                          onClick={handleScheduledDateEdit}
                        />
                      </div>
                    )}
                  </div>
                </Col>
                
                <Col xs={24} sm={12}>
                  <div className="detail-item">
                    <Text strong>Station:</Text>
                    <Text>{work.stationName}</Text>
                  </div>
                </Col>
                
                <Col xs={24} sm={12}>
                  <div className="detail-item">
                    <Text strong>Charge Point:</Text>
                    <Text>{work.chargePoint}</Text>
                  </div>
                </Col>
                
                <Col xs={24} sm={12}>
                  <div className="detail-item">
                    <Text strong>Contact:</Text>
                    <Text>{work.stationContact}</Text>
                  </div>
                </Col>
                
                <Col xs={24}>
                  <div className="detail-item">
                    <Text strong>Description:</Text>
                    <Text>{work.description}</Text>
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Checklist Section */}
            <Card 
              title="Worklist" 
              className="checklist-card"
              extra={
                <Button
                  type="primary"
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() => setIsAddChecklistModalVisible(true)}
                >
                  Add Item
                </Button>
              }
            >
              <div className="checklist-items">
                {work.checklist.map((item) => (
                  <div key={item.id} className="checklist-item">
                    <Row gutter={[16, 16]} align="middle">
                      <Col flex="1">
                        <div style={{ marginBottom: '8px' }}>
                          <Text strong style={{ fontSize: '12px' }}>
                            {item.description}
                            {item.required && <Text type="danger"> *</Text>}
                          </Text>
                        </div>
                        {renderChecklistItem(item)}
                      </Col>
                      <Col>
                        <Button
                          type="text"
                          icon={<DeleteOutlined />}
                          onClick={() => handleDeleteChecklistItem(item.id)}
                          style={{
                            color: '#E23151',
                            border: 'none',
                            boxShadow: 'none'
                          }}
                        />
                      </Col>
                    </Row>
                  </div>
                ))}
              </div>
            </Card>
          </Col>

          {/* Right Column - Activity and Attachments */}
          <Col xs={24} lg={8}>
            {/* Activity Card */}
            <Card title="Activity" className="activity-card">
              <Timeline
                items={work.activities.map(activity => ({
                  children: (
                    <div>
                      <Text strong style={{ fontSize: '12px' }}>
                        {activity.description}
                      </Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: '11px' }}>
                        {activity.user} • {dayjs(activity.timestamp).format('DD MMM YYYY, HH:mm')}
                      </Text>
                    </div>
                  )
                }))}
              />
              <Button
                type="dashed"
                block
                icon={<PlusOutlined />}
                onClick={() => setIsActivityModalVisible(true)}
                style={{ marginTop: '16px' }}
              >
                Add Comment
              </Button>
            </Card>

            {/* Attachments Card */}
            <Card title="Attachments" className="attachments-card">
              <div className="attachments-list">
                {work.attachments.map((attachment) => (
                  <div key={attachment.id} className="attachment-item">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <PaperClipOutlined />
                      <div style={{ flex: 1 }}>
                        <Text strong style={{ fontSize: '12px' }}>
                          {attachment.name}
                        </Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: '11px' }}>
                          {attachment.size} • {attachment.uploadedBy}
                        </Text>
                      </div>
                      <Button
                        type="text"
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={() => handleDeleteAttachment(attachment.id)}
                        style={{ color: '#E23151' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <Upload
                beforeUpload={handleAddAttachment}
                showUploadList={false}
              >
                <Button
                  type="dashed"
                  block
                  icon={<UploadOutlined />}
                  style={{ marginTop: '16px' }}
                >
                  Upload File
                </Button>
              </Upload>
            </Card>

            {/* Location Card */}
            <Card title="Location" className="location-card">
              <div className="location-info">
                <Text style={{ fontSize: '12px' }}>{work.location.address}</Text>
                <br />
                <Button
                  type="link"
                  icon={<EnvironmentOutlined />}
                  onClick={() => setIsMapModalVisible(true)}
                  style={{ padding: 0, height: 'auto' }}
                >
                  View on Map
                </Button>
              </div>
            </Card>
          </Col>
        </Row>
      </div>

      {/* Modals */}
      <ActivityModal
        visible={isActivityModalVisible}
        onClose={() => setIsActivityModalVisible(false)}
        activities={work.activities}
      />

      <AttachmentModal
        visible={isAttachmentModalVisible}
        onClose={() => setIsAttachmentModalVisible(false)}
        attachments={work.attachments}
      />

      {/* Swap Template Modal */}
      <Modal
        title="Swap Template"
        open={isSwapTemplateModalVisible}
        onCancel={() => {
          setIsSwapTemplateModalVisible(false)
          swapTemplateForm.resetFields()
        }}
        footer={null}
        width={500}
      >
        <Form
          form={swapTemplateForm}
          layout="vertical"
          onFinish={handleSwapTemplate}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="templateId"
            label="Select Template"
            rules={[{ required: true, message: 'Please select a template.' }]}
          >
            <Select placeholder="Select template">
              <Option value="TMP001">Service Template 1</Option>
              <Option value="TMP002">Service Template 2</Option>
              <Option value="TMP003">Service Template 3</Option>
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
              setIsSwapTemplateModalVisible(false)
              swapTemplateForm.resetFields()
            }}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit">
              Swap Template
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Add Checklist Item Modal */}
      <Modal
        title="Add Checklist Item"
        open={isAddChecklistModalVisible}
        onCancel={() => {
          setIsAddChecklistModalVisible(false)
          setNewChecklistItem({ description: '', dataType: 'text', required: false })
        }}
        footer={null}
        width={500}
      >
        <Form
          form={addChecklistForm}
          layout="vertical"
          onFinish={handleAddChecklistItem}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Please enter description.' }]}
          >
            <Input
              placeholder="Enter checklist item description"
              value={newChecklistItem.description}
              onChange={(e) => setNewChecklistItem(prev => ({ ...prev, description: e.target.value }))}
            />
          </Form.Item>
          <Form.Item
            name="dataType"
            label="Data Type"
            rules={[{ required: true, message: 'Please select data type.' }]}
          >
            <Select
              value={newChecklistItem.dataType}
              onChange={(value) => setNewChecklistItem(prev => ({ ...prev, dataType: value }))}
            >
              <Option value="text">Text</Option>
              <Option value="textarea">Long Text</Option>
              <Option value="number">Number</Option>
              <Option value="date">Date</Option>
              <Option value="checkbox">Checkbox</Option>
              <Option value="multiple-choice">Multiple Choice</Option>
              <Option value="radio">Radio</Option>
              <Option value="image">Image</Option>
            </Select>
          </Form.Item>
          <Form.Item name="required" valuePropName="checked">
            <Checkbox
              checked={newChecklistItem.required}
              onChange={(e) => setNewChecklistItem(prev => ({ ...prev, required: e.target.checked }))}
            >
              Required
            </Checkbox>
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
              setIsAddChecklistModalVisible(false)
              setNewChecklistItem({ description: '', dataType: 'text', required: false })
            }}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit">
              Add Item
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Share Modal */}
      <Modal
        title="Share Work"
        open={isShareModalVisible}
        onCancel={() => setIsShareModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsShareModalVisible(false)}>
            Cancel
          </Button>,
          <Button key="share" type="primary" onClick={() => {
            setIsShareModalVisible(false)
            message.success('Work shared successfully')
          }}>
            Share
          </Button>
        ]}
      >
        <p>Share this work with team members or external stakeholders.</p>
        <Input placeholder="Enter email addresses" />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        title="Delete Work"
        open={isDeleteModalVisible}
        onCancel={() => setIsDeleteModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsDeleteModalVisible(false)}>
            Cancel
          </Button>,
          <Button key="delete" type="primary" danger onClick={confirmDeleteWork}>
            Delete
          </Button>
        ]}
      >
        <p>Are you sure you want to delete this work? This action cannot be undone.</p>
      </Modal>

      {/* Map Modal */}
      <Modal
        title="Location"
        open={isMapModalVisible}
        onCancel={() => setIsMapModalVisible(false)}
        footer={null}
        width={600}
      >
        <div style={{ height: '400px', background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Text type="secondary">Map integration would be implemented here</Text>
        </div>
      </Modal>
    </div>
  )
}

export default WorkDetailPage
