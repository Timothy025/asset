import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Breadcrumb,
  Button,
  Card,
  Row,
  Col,
  Typography,
  Space,
  Tag,
  Progress,
  Avatar,
  Tooltip,
  Modal,
  Dropdown,
  message,
  DatePicker,
  Input,
  Select,
  Timeline,
  Collapse,
  Form,
  Upload,
  Divider,
  Badge,
  Drawer,
  List
} from 'antd';
import {
  HomeOutlined,
  ArrowLeftOutlined,
  EditOutlined,
  DeleteOutlined,
  ShareAltOutlined,
  MoreOutlined,
  UserOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  EnvironmentOutlined,
  PaperClipOutlined,
  PlusOutlined,
  SendOutlined,
  SwapOutlined,
  EyeOutlined,
  DownloadOutlined,
  UploadOutlined,
  InboxOutlined
} from '@ant-design/icons';
import { colors } from '../../styles/theme';
import dayjs from 'dayjs';
import './WorkDetailsPage.css';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { Panel } = Collapse;
const { Dragger } = Upload;

// Work Details Interfaces
interface WorkDetailsData {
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
  attachments: Attachment[];
  checklist: ChecklistItem[];
  activities: Activity[];
}

interface Attachment {
  id: string;
  name: string;
  type: 'document' | 'image' | 'video';
  size: string;
  uploadedBy: string;
  uploadedAt: string;
  url: string;
}

interface ChecklistItem {
  id: string;
  description: string;
  dataType: 'text' | 'multiple-choice' | 'image' | 'number' | 'date' | 'checkbox' | 'radio' | 'textarea';
  answer?: any;
  options?: string[];
  required: boolean;
  completed: boolean;
}

interface Activity {
  id: string;
  type: 'work_created' | 'field_edit' | 'attachment_added' | 'checklist_updated' | 'comment_added' | 'status_changed';
  description: string;
  user: string;
  timestamp: string;
  details?: any;
}

const WorkDetailsPage: React.FC = () => {
  const { workId } = useParams<{ workId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get work data from location state or use mock data
  const [workData, setWorkData] = useState<WorkDetailsData>(
    location.state?.workData || {
      workId: workId || 'SW001',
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
      actualHours: 1,
      attachments: [
        {
          id: '1',
          name: 'Maintenance_Checklist.pdf',
          type: 'document',
          size: '2.3 MB',
          uploadedBy: 'John Smith',
          uploadedAt: '2024-01-15T10:30:00Z',
          url: '/attachments/maintenance-checklist.pdf'
        },
        {
          id: '2',
          name: 'Charger_Photo.jpg',
          type: 'image',
          size: '1.8 MB',
          uploadedBy: 'Sarah Johnson',
          uploadedAt: '2024-01-16T14:20:00Z',
          url: '/attachments/charger-photo.jpg'
        }
      ],
      checklist: [
        {
          id: '1',
          description: 'Check charging cable condition',
          dataType: 'checkbox',
          required: true,
          completed: false
        },
        {
          id: '2',
          description: 'Test charging functionality',
          dataType: 'multiple-choice',
          options: ['Pass', 'Fail', 'Needs Repair'],
          required: true,
          completed: false
        },
        {
          id: '3',
          description: 'Record temperature readings',
          dataType: 'number',
          required: false,
          completed: false
        }
      ],
      activities: [
        {
          id: '1',
          type: 'work_created',
          description: 'Service work created',
          user: 'Admin User',
          timestamp: '2024-01-15T09:00:00Z'
        },
        {
          id: '2',
          type: 'status_changed',
          description: 'Status changed to Assigned',
          user: 'Admin User',
          timestamp: '2024-01-15T10:00:00Z',
          details: { from: 'Unassigned', to: 'Assigned' }
        },
        {
          id: '3',
          type: 'attachment_added',
          description: 'Added Maintenance_Checklist.pdf',
          user: 'John Smith',
          timestamp: '2024-01-15T10:30:00Z'
        }
      ]
    }
  );

  // State for modals and editing
  const [isSwapTemplateModalOpen, setIsSwapTemplateModalOpen] = useState(false);
  const [isAttachmentModalOpen, setIsAttachmentModalOpen] = useState(false);
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditingOwner, setIsEditingOwner] = useState(false);
  const [isEditingMembers, setIsEditingMembers] = useState(false);
  const [isEditingScheduledDate, setIsEditingScheduledDate] = useState(false);
  const [tempOwner, setTempOwner] = useState(workData.owner);
  const [tempMembers, setTempMembers] = useState(workData.members);
  const [tempScheduledDate, setTempScheduledDate] = useState(workData.scheduledDate);
  const [newComment, setNewComment] = useState('');
  const [swapTemplateForm] = Form.useForm();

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

  // Handle status change
  const handleStatusChange = (newStatus: string) => {
    setWorkData(prev => ({
      ...prev,
      status: newStatus as any,
      activities: [
        ...prev.activities,
        {
          id: Date.now().toString(),
          type: 'status_changed',
          description: `Status changed to ${newStatus}`,
          user: 'Current User',
          timestamp: new Date().toISOString(),
          details: { from: prev.status, to: newStatus }
        }
      ]
    }));
    message.success(`Status updated to ${newStatus}`);
  };

  // Handle owner edit
  const handleOwnerSave = () => {
    setWorkData(prev => ({
      ...prev,
      owner: tempOwner,
      activities: [
        ...prev.activities,
        {
          id: Date.now().toString(),
          type: 'field_edit',
          description: `Owner changed to ${tempOwner}`,
          user: 'Current User',
          timestamp: new Date().toISOString()
        }
      ]
    }));
    setIsEditingOwner(false);
    message.success('Owner updated successfully');
  };

  // Handle members edit
  const handleMembersSave = () => {
    setWorkData(prev => ({
      ...prev,
      members: tempMembers,
      activities: [
        ...prev.activities,
        {
          id: Date.now().toString(),
          type: 'field_edit',
          description: `Members updated`,
          user: 'Current User',
          timestamp: new Date().toISOString()
        }
      ]
    }));
    setIsEditingMembers(false);
    message.success('Members updated successfully');
  };

  // Handle scheduled date edit
  const handleScheduledDateSave = () => {
    setWorkData(prev => ({
      ...prev,
      scheduledDate: tempScheduledDate,
      activities: [
        ...prev.activities,
        {
          id: Date.now().toString(),
          type: 'field_edit',
          description: `Scheduled date changed to ${tempScheduledDate}`,
          user: 'Current User',
          timestamp: new Date().toISOString()
        }
      ]
    }));
    setIsEditingScheduledDate(false);
    message.success('Scheduled date updated successfully');
  };

  // Handle checklist item update
  const handleChecklistUpdate = (itemId: string, updates: Partial<ChecklistItem>) => {
    setWorkData(prev => ({
      ...prev,
      checklist: prev.checklist.map(item =>
        item.id === itemId ? { ...item, ...updates } : item
      ),
      activities: [
        ...prev.activities,
        {
          id: Date.now().toString(),
          type: 'checklist_updated',
          description: `Checklist item updated`,
          user: 'Current User',
          timestamp: new Date().toISOString()
        }
      ]
    }));
  };

  // Handle add checklist item
  const handleAddChecklistItem = () => {
    const newItem: ChecklistItem = {
      id: Date.now().toString(),
      description: '',
      dataType: 'text',
      required: false,
      completed: false
    };
    setWorkData(prev => ({
      ...prev,
      checklist: [...prev.checklist, newItem]
    }));
  };

  // Handle delete checklist item
  const handleDeleteChecklistItem = (itemId: string) => {
    setWorkData(prev => ({
      ...prev,
      checklist: prev.checklist.filter(item => item.id !== itemId)
    }));
    message.success('Checklist item deleted');
  };

  // Handle add comment
  const handleAddComment = () => {
    if (newComment.trim()) {
      setWorkData(prev => ({
        ...prev,
        activities: [
          ...prev.activities,
          {
            id: Date.now().toString(),
            type: 'comment_added',
            description: newComment,
            user: 'Current User',
            timestamp: new Date().toISOString()
          }
        ]
      }));
      setNewComment('');
      message.success('Comment added');
    }
  };

  // Handle attachment upload
  const handleAttachmentUpload = (info: any) => {
    if (info.file.status === 'done') {
      const newAttachment: Attachment = {
        id: Date.now().toString(),
        name: info.file.name,
        type: info.file.type.startsWith('image/') ? 'image' : 'document',
        size: `${(info.file.size / 1024 / 1024).toFixed(1)} MB`,
        uploadedBy: 'Current User',
        uploadedAt: new Date().toISOString(),
        url: info.file.response?.url || '#'
      };
      setWorkData(prev => ({
        ...prev,
        attachments: [...prev.attachments, newAttachment],
        activities: [
          ...prev.activities,
          {
            id: Date.now().toString(),
            type: 'attachment_added',
            description: `Added ${info.file.name}`,
            user: 'Current User',
            timestamp: new Date().toISOString()
          }
        ]
      }));
      message.success('Attachment uploaded successfully');
    }
  };

  // Handle delete attachment
  const handleDeleteAttachment = (attachmentId: string) => {
    setWorkData(prev => ({
      ...prev,
      attachments: prev.attachments.filter(att => att.id !== attachmentId)
    }));
    message.success('Attachment deleted successfully');
  };

  // Handle swap template
  const handleSwapTemplate = (values: any) => {
    setWorkData(prev => ({
      ...prev,
      template: values.template,
      activities: [
        ...prev.activities,
        {
          id: Date.now().toString(),
          type: 'field_edit',
          description: `Template swapped to ${values.template}`,
          user: 'Current User',
          timestamp: new Date().toISOString()
        }
      ]
    }));
    setIsSwapTemplateModalOpen(false);
    swapTemplateForm.resetFields();
    message.success('Template swapped successfully');
  };

  // Handle delete work
  const handleDeleteWork = () => {
    message.success('Work deleted successfully');
    navigate('/work-management');
  };

  // Workflow actions
  const getWorkflowActions = () => {
    const actions = [];
    
    if (workData.status === 'Unassigned') {
      actions.push({
        key: 'assign',
        label: 'Assign',
        onClick: () => handleStatusChange('Assigned')
      });
    }
    
    if (workData.status === 'Assigned') {
      actions.push({
        key: 'start',
        label: 'Start Work',
        onClick: () => handleStatusChange('Working')
      });
    }
    
    if (workData.status === 'Working') {
      actions.push({
        key: 'complete',
        label: 'Complete',
        onClick: () => handleStatusChange('Completed')
      });
    }
    
    if (workData.status === 'Completed') {
      actions.push({
        key: 'reopen',
        label: 'Reopen',
        onClick: () => handleStatusChange('Assigned')
      });
    }
    
    return actions;
  };

  return (
    <div className="work-details-page">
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
            <Breadcrumb.Item>{workData.workId}</Breadcrumb.Item>
          </Breadcrumb>

          <Row justify="space-between" align="middle">
            <Col>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                <Title level={4} style={{ margin: 0, color: colors.text.primary }}>
                  {workData.title}
                </Title>
                <Tag color={getStatusColor(workData.status)}>{workData.status}</Tag>
                <Tag color={getPriorityColor(workData.priority)}>{workData.priority}</Tag>

                {/* Work Progress Bar */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginLeft: '12px'
                }}>
                  <div style={{
                    width: '120px',
                    height: '8px',
                    backgroundColor: '#f0f0f0',
                    borderRadius: '4px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${workData.progress}%`,
                      height: '100%',
                      backgroundColor: '#1890ff',
                      borderRadius: '4px',
                      transition: 'width 0.3s ease'
                    }} />
                  </div>
                  <Text style={{
                    fontSize: '12px',
                    color: '#666666',
                    fontWeight: '500'
                  }}>
                    {workData.progress}%
                  </Text>
                </div>
              </div>
              <Text type="secondary">{workData.description}</Text>
            </Col>

            <Col>
              <Space>
                <Button
                  icon={<ArrowLeftOutlined />}
                  onClick={() => navigate('/work-management')}
                >
                  Back
                </Button>
                <Dropdown
                  menu={{
                    items: [
                      ...getWorkflowActions(),
                      { type: 'divider' },
                      {
                        key: 'swap',
                        label: 'Swap Template',
                        icon: <SwapOutlined />,
                        onClick: () => setIsSwapTemplateModalOpen(true)
                      },
                      {
                        key: 'share',
                        label: 'Share',
                        icon: <ShareAltOutlined />,
                        onClick: () => setIsShareModalOpen(true)
                      },
                      { type: 'divider' },
                      {
                        key: 'delete',
                        label: 'Delete',
                        icon: <DeleteOutlined />,
                        danger: true,
                        onClick: () => setIsDeleteModalOpen(true)
                      }
                    ]
                  }}
                  trigger={['click']}
                >
                  <Button icon={<MoreOutlined />}>
                    Actions
                  </Button>
                </Dropdown>
              </Space>
            </Col>
          </Row>
        </Space>
      </div>

      {/* Main Content */}
      <Row gutter={[24, 24]}>
        {/* Left Column - Work Details */}
        <Col xs={24} lg={16}>
          {/* Work Information Card */}
          <Card title="Work Information" style={{ marginBottom: 24 }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <div>
                  <Text strong>Template:</Text>
                  <div style={{ marginTop: 4 }}>
                    <Tag color="blue">{workData.template}</Tag>
                    <Button
                      type="link"
                      size="small"
                      onClick={() => setIsSwapTemplateModalOpen(true)}
                      style={{ padding: 0, marginLeft: 8 }}
                    >
                      Swap
                    </Button>
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div>
                  <Text strong>Work ID:</Text>
                  <div style={{ marginTop: 4, fontFamily: 'monospace' }}>
                    {workData.workId}
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div>
                  <Text strong>Owner:</Text>
                  <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                    {isEditingOwner ? (
                      <Space.Compact>
                        <Select
                          value={tempOwner}
                          onChange={setTempOwner}
                          style={{ width: 200 }}
                          placeholder="Select owner"
                        >
                          <Option value="John Smith">John Smith</Option>
                          <Option value="Sarah Johnson">Sarah Johnson</Option>
                          <Option value="Mike Wilson">Mike Wilson</Option>
                          <Option value="Emily Davis">Emily Davis</Option>
                        </Select>
                        <Button type="primary" onClick={handleOwnerSave}>Save</Button>
                        <Button onClick={() => setIsEditingOwner(false)}>Cancel</Button>
                      </Space.Compact>
                    ) : (
                      <>
                        <Avatar size="small" icon={<UserOutlined />} />
                        <span>{workData.owner || 'Unassigned'}</span>
                        <Button
                          type="text"
                          size="small"
                          icon={<EditOutlined />}
                          onClick={() => setIsEditingOwner(true)}
                        />
                      </>
                    )}
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div>
                  <Text strong>Members:</Text>
                  <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                    {isEditingMembers ? (
                      <Space.Compact>
                        <Select
                          mode="multiple"
                          value={tempMembers}
                          onChange={setTempMembers}
                          style={{ width: 200 }}
                          placeholder="Select members"
                        >
                          <Option value="John Smith">John Smith</Option>
                          <Option value="Sarah Johnson">Sarah Johnson</Option>
                          <Option value="Mike Wilson">Mike Wilson</Option>
                          <Option value="Emily Davis">Emily Davis</Option>
                        </Select>
                        <Button type="primary" onClick={handleMembersSave}>Save</Button>
                        <Button onClick={() => setIsEditingMembers(false)}>Cancel</Button>
                      </Space.Compact>
                    ) : (
                      <>
                        <div style={{ display: 'flex', gap: 4 }}>
                          {workData.members.map((member, index) => (
                            <Tag key={index}>{member}</Tag>
                          ))}
                        </div>
                        <Button
                          type="text"
                          size="small"
                          icon={<EditOutlined />}
                          onClick={() => setIsEditingMembers(true)}
                        />
                      </>
                    )}
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div>
                  <Text strong>Scheduled Date:</Text>
                  <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                    {isEditingScheduledDate ? (
                      <Space.Compact>
                        <DatePicker
                          value={tempScheduledDate ? dayjs(tempScheduledDate) : null}
                          onChange={(date) => setTempScheduledDate(date?.format('YYYY-MM-DD') || '')}
                          style={{ width: 150 }}
                        />
                        <Button type="primary" onClick={handleScheduledDateSave}>Save</Button>
                        <Button onClick={() => setIsEditingScheduledDate(false)}>Cancel</Button>
                      </Space.Compact>
                    ) : (
                      <>
                        <CalendarOutlined style={{ color: '#666' }} />
                        <span>{new Date(workData.scheduledDate).toLocaleDateString()}</span>
                        <Button
                          type="text"
                          size="small"
                          icon={<EditOutlined />}
                          onClick={() => setIsEditingScheduledDate(true)}
                        />
                      </>
                    )}
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div>
                  <Text strong>Location:</Text>
                  <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <EnvironmentOutlined style={{ color: '#666' }} />
                    <span>{workData.location}</span>
                    <Button
                      type="link"
                      size="small"
                      onClick={() => {
                        // Open map modal
                        message.info('Map functionality would be implemented here');
                      }}
                    >
                      View on Map
                    </Button>
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div>
                  <Text strong>Progress:</Text>
                  <div style={{ marginTop: 4 }}>
                    <Progress
                      percent={workData.progress}
                      status={workData.progress === 100 ? 'success' : 'active'}
                    />
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div>
                  <Text strong>Estimated Hours:</Text>
                  <div style={{ marginTop: 4 }}>
                    {workData.estimatedHours} hours
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div>
                  <Text strong>Actual Hours:</Text>
                  <div style={{ marginTop: 4 }}>
                    {workData.actualHours} hours
                  </div>
                </div>
              </Col>
            </Row>
          </Card>

          {/* Checklist Card */}
          <Card 
            title="Checklist" 
            extra={
              <Button
                type="primary"
                size="small"
                icon={<PlusOutlined />}
                onClick={handleAddChecklistItem}
              >
                Add Item
              </Button>
            }
            style={{ marginBottom: 24 }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {workData.checklist.map((item) => (
                <div key={item.id} style={{ 
                  padding: 16, 
                  border: '1px solid #f0f0f0', 
                  borderRadius: 8,
                  backgroundColor: '#fafafa'
                }}>
                  <Row gutter={[16, 16]} align="middle">
                    <Col flex="1">
                      <Input
                        placeholder="Enter description"
                        value={item.description}
                        onChange={(e) => handleChecklistUpdate(item.id, { description: e.target.value })}
                        style={{ marginBottom: 8 }}
                      />
                      <Select
                        value={item.dataType}
                        onChange={(value) => handleChecklistUpdate(item.id, { dataType: value })}
                        style={{ width: 150 }}
                        size="small"
                      >
                        <Option value="text">Text</Option>
                        <Option value="multiple-choice">Multiple Choice</Option>
                        <Option value="image">Image</Option>
                        <Option value="number">Number</Option>
                        <Option value="date">Date</Option>
                        <Option value="checkbox">Checkbox</Option>
                        <Option value="radio">Radio</Option>
                        <Option value="textarea">Long Text</Option>
                      </Select>
                    </Col>
                    <Col>
                      <Button
                        type="text"
                        icon={<DeleteOutlined />}
                        onClick={() => handleDeleteChecklistItem(item.id)}
                        style={{ color: '#ff4d4f' }}
                      />
                    </Col>
                  </Row>
                  
                  {/* Answer field based on data type */}
                  {item.dataType === 'multiple-choice' && item.options && (
                    <div style={{ marginTop: 8 }}>
                      <Select
                        placeholder="Select answer"
                        style={{ width: 200 }}
                        size="small"
                      >
                        {item.options.map((option, index) => (
                          <Option key={index} value={option}>{option}</Option>
                        ))}
                      </Select>
                    </div>
                  )}
                  
                  {item.dataType === 'checkbox' && (
                    <div style={{ marginTop: 8 }}>
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={(e) => handleChecklistUpdate(item.id, { completed: e.target.checked })}
                      />
                      <span style={{ marginLeft: 8 }}>Completed</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </Col>

        {/* Right Column - Attachments and Activity */}
        <Col xs={24} lg={8}>
          {/* Attachments Card */}
          <Card 
            title="Attachments" 
            extra={
              <Button
                type="link"
                size="small"
                onClick={() => setIsAttachmentModalOpen(true)}
              >
                Add
              </Button>
            }
            style={{ marginBottom: 24 }}
          >
            <List
              dataSource={workData.attachments}
              renderItem={(attachment) => (
                <List.Item
                  actions={[
                    <Button
                      type="text"
                      size="small"
                      icon={<EyeOutlined />}
                      onClick={() => message.info('View attachment')}
                    />,
                    <Button
                      type="text"
                      size="small"
                      icon={<DownloadOutlined />}
                      onClick={() => message.info('Download attachment')}
                    />,
                    <Button
                      type="text"
                      size="small"
                      icon={<DeleteOutlined />}
                      onClick={() => handleDeleteAttachment(attachment.id)}
                      style={{ color: '#ff4d4f' }}
                    />
                  ]}
                >
                  <List.Item.Meta
                    avatar={<PaperClipOutlined />}
                    title={attachment.name}
                    description={`${attachment.size} • ${attachment.uploadedBy} • ${new Date(attachment.uploadedAt).toLocaleDateString()}`}
                  />
                </List.Item>
              )}
            />
          </Card>

          {/* Activity Card */}
          <Card title="Activity" style={{ marginBottom: 24 }}>
            <Timeline
              items={workData.activities.map(activity => ({
                children: (
                  <div>
                    <div style={{ fontWeight: 500, marginBottom: 4 }}>
                      {activity.description}
                    </div>
                    <div style={{ fontSize: 12, color: '#666' }}>
                      {activity.user} • {new Date(activity.timestamp).toLocaleString()}
                    </div>
                  </div>
                )
              }))}
            />
            
            <Divider />
            
            <div style={{ display: 'flex', gap: 8 }}>
              <TextArea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                rows={2}
                style={{ flex: 1 }}
              />
              <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={handleAddComment}
                disabled={!newComment.trim()}
              />
            </div>
          </Card>
        </Col>
      </Row>

      {/* Swap Template Modal */}
      <Modal
        title="Swap Template"
        open={isSwapTemplateModalOpen}
        onCancel={() => {
          setIsSwapTemplateModalOpen(false);
          swapTemplateForm.resetFields();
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
            name="template"
            label="Select New Template"
            rules={[{ required: true, message: 'Please select a template' }]}
          >
            <Select placeholder="Select template">
              <Option value="Standard Service Template">Standard Service Template</Option>
              <Option value="Connector Service Template">Connector Service Template</Option>
              <Option value="Software Update Template">Software Update Template</Option>
              <Option value="Emergency Service Template">Emergency Service Template</Option>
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
              setIsSwapTemplateModalOpen(false);
              swapTemplateForm.resetFields();
            }}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit">
              Swap Template
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Attachment Modal */}
      <Modal
        title="Add Attachments"
        open={isAttachmentModalOpen}
        onCancel={() => setIsAttachmentModalOpen(false)}
        footer={null}
        width={600}
      >
        <Dragger
          multiple
          action="/api/upload"
          onChange={handleAttachmentUpload}
          style={{ marginTop: 16 }}
        >
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">Click or drag files to this area to upload</p>
          <p className="ant-upload-hint">
            Support for single or bulk upload. Strictly prohibited from uploading company data or other
            band files
          </p>
        </Dragger>
      </Modal>

      {/* Share Modal */}
      <Modal
        title="Share Work"
        open={isShareModalOpen}
        onCancel={() => setIsShareModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsShareModalOpen(false)}>
            Cancel
          </Button>,
          <Button key="share" type="primary" onClick={() => {
            setIsShareModalOpen(false);
            message.success('Work shared successfully');
          }}>
            Share
          </Button>
        ]}
      >
        <div style={{ padding: '16px 0' }}>
          <Text>Share this work with team members or external stakeholders.</Text>
          <div style={{ marginTop: 16 }}>
            <Input placeholder="Enter email addresses" />
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        title="Delete Work"
        open={isDeleteModalOpen}
        onCancel={() => setIsDeleteModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsDeleteModalOpen(false)}>
            Cancel
          </Button>,
          <Button key="delete" type="primary" danger onClick={handleDeleteWork}>
            Delete
          </Button>
        ]}
      >
        <div style={{ padding: '16px 0' }}>
          <Text>Are you sure you want to delete this work? This action cannot be undone.</Text>
        </div>
      </Modal>
    </div>
  );
};

export default WorkDetailsPage;
