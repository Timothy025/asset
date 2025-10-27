import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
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
  List,
  Upload
} from 'antd';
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
  SwapOutlined,
  ShareAltOutlined,
  MoreOutlined,
  DownloadOutlined,
  PaperClipOutlined,
  SendOutlined,
  UploadOutlined
} from '@ant-design/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBolt, faInfoCircle, faMapMarkerAlt, faBell, faFilter } from '@fortawesome/free-solid-svg-icons';
import { colors, spacing, typography } from '../../styles/theme';
import { WorkKanbanView } from './views';
import ActivityModal from '../../components/ActivityModal';
import FilterModal, { FilterState } from '../../components/FilterModal';
import AttachmentModal from '../../components/AttachmentModal';
import './WorkDetailsPage.css';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const { Dragger } = Upload;

// Work Details Interfaces
export type WorkStage = 'unassigned' | 'assigned' | 'working' | 'in-review' | 'completed';

export interface Task {
  key: string;
  id: string;
  title: string;
  description?: string;
  stage: WorkStage;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'not-started' | 'in-progress' | 'completed' | 'delayed';
  assignee?: string;
  dueDate?: string;
  estimatedHours?: number;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  actualHours?: number;
  progress: number;
  dependencies?: string[];
  tags?: string[];
  attachments?: Attachment[];
  checklist?: ChecklistItem[];
  activities?: Activity[];
}

export interface WorkDetailsData {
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
  isLive?: boolean;
  liveFromDate?: string;
  avgEnergySold?: number;
  fcVersion?: number;
  fcDate?: string;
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
  const calendarModalRef = useRef<HTMLDivElement>(null);

  // Parse URL parameters for expanded stage
  const urlParams = new URLSearchParams(location.search);
  const expandAll = urlParams.get('expandAll') === 'true';
  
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
  const [tempOwner, setTempOwner] = useState(workData.owner || '');
  const [tempMembers, setTempMembers] = useState(workData.members || []);
  const [tempScheduledDate, setTempScheduledDate] = useState(workData.scheduledDate || '');
  const [newComment, setNewComment] = useState('');
  const [swapTemplateForm] = Form.useForm();

  // Project Detail page state variables
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isInfoModalVisible, setIsInfoModalVisible] = useState(false);
  const [isMapModalVisible, setIsMapModalVisible] = useState(false);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false);
  const [isActivityModalVisible, setIsActivityModalVisible] = useState(false);
  const [isFCModalVisible, setIsFCModalVisible] = useState(false);
  const [isArchiveModalVisible, setIsArchiveModalVisible] = useState(false);
  const [selectedFCDate, setSelectedFCDate] = useState<string>('');
  const [archiveStatus, setArchiveStatus] = useState<'on-hold' | 'deactivate'>('on-hold');
  const [archiveReason, setArchiveReason] = useState<string>('');
  const [isTakeLiveModalVisible, setIsTakeLiveModalVisible] = useState(false);
  const [isLiveEditModalVisible, setIsLiveEditModalVisible] = useState(false);
  const [isRebaselineModalVisible, setIsRebaselineModalVisible] = useState(false);
  const [isAddChecklistModalVisible, setIsAddChecklistModalVisible] = useState(false);
  const [isCompleteProjectModalVisible, setIsCompleteProjectModalVisible] = useState(false);
  const [selectedLiveDate, setSelectedLiveDate] = useState<string>('');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [bulkTakeLiveDate, setBulkTakeLiveDate] = useState<string>('');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    keyword: '',
    stage: [],
    assignee: [],
    priority: [],
    status: []
  });
  const [expandedPrograms, setExpandedPrograms] = useState<string[]>([]);
  const [groupByProgram, setGroupByProgram] = useState(false);

  // Stage configuration
  const stageOrder: WorkStage[] = ['unassigned', 'assigned', 'working', 'in-review', 'completed'];
  const stageLabels: Record<WorkStage, string> = {
    unassigned: 'Unassigned',
    assigned: 'Assigned', 
    working: 'Working',
    'in-review': 'In Review',
    completed: 'Completed'
  };

  // Mock tasks data for work management
  const mockTasksData: Task[] = [
    {
      key: '1',
      id: 'T001',
      title: 'Initial Assessment',
      description: 'Assess the current state of the charger',
      stage: 'unassigned' as WorkStage,
      priority: 'high',
      status: 'not-started',
      assignee: 'John Smith',
      dueDate: '2024-01-25',
      estimatedHours: 2,
      actualHours: 0,
      progress: 0,
      completed: false,
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z'
    },
    {
      key: '2', 
      id: 'T002',
      title: 'Safety Check',
      description: 'Perform safety inspection of all components',
      stage: 'assigned' as WorkStage,
      priority: 'urgent',
      status: 'in-progress',
      assignee: 'Sarah Johnson',
      dueDate: '2024-01-26',
      estimatedHours: 3,
      actualHours: 1,
      progress: 33,
      completed: false,
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-16T14:30:00Z'
    },
    {
      key: '3',
      id: 'T003', 
      title: 'Component Testing',
      description: 'Test all electrical components',
      stage: 'working' as WorkStage,
      priority: 'medium',
      status: 'in-progress',
      assignee: 'Mike Wilson',
      dueDate: '2024-01-27',
      estimatedHours: 4,
      actualHours: 2,
      progress: 50,
      completed: false,
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-17T09:15:00Z'
    },
    {
      key: '4',
      id: 'T004',
      title: 'Final Documentation',
      description: 'Complete maintenance documentation',
      stage: 'completed' as WorkStage,
      priority: 'low',
      status: 'completed',
      assignee: 'John Smith',
      dueDate: '2024-01-28',
      estimatedHours: 1,
      actualHours: 1,
      progress: 100,
      completed: true,
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-18T16:45:00Z'
    }
  ];

  // Initialize tasks
  useEffect(() => {
    setTasks(mockTasksData);
  }, []);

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

  // Get stage color
  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'unassigned':
        return '#f0f0f0';
      case 'assigned':
        return '#e6f7ff';
      case 'working':
        return '#fff7e6';
      case 'completed':
        return '#f6ffed';
      default:
        return '#f0f0f0';
    }
  };

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesKeyword = !filters.keyword || 
        task.title.toLowerCase().includes(filters.keyword.toLowerCase()) ||
        task.description?.toLowerCase().includes(filters.keyword.toLowerCase());
      
      const matchesStage = filters.stage.length === 0 || filters.stage.includes(task.stage);
      const matchesAssignee = filters.assignee.length === 0 || 
        (task.assignee && filters.assignee.includes(task.assignee));
      const matchesPriority = filters.priority.length === 0 || filters.priority.includes(task.priority);
      const matchesStatus = filters.status.length === 0 || filters.status.includes(task.status);

      return matchesKeyword && matchesStage && matchesAssignee && matchesPriority && matchesStatus;
    });
  }, [tasks, filters]);

  // Tasks grouped by stage
  const filteredTasksByStage = useMemo(() => {
    const grouped: Record<string, Task[]> = {};
    stageOrder.forEach(stage => {
      grouped[stage] = filteredTasks.filter(task => task.stage === stage);
    });
    return grouped;
  }, [filteredTasks, stageOrder]);

  // Handle task updates
  const handleTaskUpdate = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, ...updates } : task
    ));
  };

  // Handle task moves
  const handleTaskMove = (taskId: string, newStage: WorkStage) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, stage: newStage } : task
    ));
  };

  // Handle action clicks
  const handleActionClick = (key: string) => {
    switch (key) {
      case 'take-live':
        setIsTakeLiveModalVisible(true);
        break;
      case 'complete':
        setIsCompleteProjectModalVisible(true);
        break;
      case 'rebaseline':
        setIsRebaselineModalVisible(true);
        break;
      case 'archive':
        setIsArchiveModalVisible(true);
        break;
    }
  };

  // Handle live chip click
  const handleLiveChipClick = () => {
    setIsLiveEditModalVisible(true);
  };

  // Handle FC click
  const handleFCClick = () => {
    setIsFCModalVisible(true);
  };

  // Handle status change
  const handleStatusChange = (newStatus: string) => {
    setWorkData(prev => ({
      ...prev,
      status: newStatus as any,
      activities: [
        ...(prev.activities || []),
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
        ...(prev.activities || []),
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
        ...(prev.activities || []),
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
        ...(prev.activities || []),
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
      checklist: (prev.checklist || []).map(item =>
        item.id === itemId ? { ...item, ...updates } : item
      ),
      activities: [
        ...(prev.activities || []),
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
          ...(prev.activities || []),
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
        attachments: [...(prev.attachments || []), newAttachment],
        activities: [
          ...(prev.activities || []),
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
      attachments: (prev.attachments || []).filter(att => att.id !== attachmentId)
    }));
    message.success('Attachment deleted successfully');
  };

  // Handle swap template
  const handleSwapTemplate = (values: any) => {
    setWorkData(prev => ({
      ...prev,
      template: values.template,
      activities: [
        ...(prev.activities || []),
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

  // Handle upload change
  const handleUploadChange = (info: any) => {
    if (info.file.status === 'done') {
      message.success(`${info.file.name} file uploaded successfully`);
    } else if (info.file.status === 'error') {
      message.error(`${info.file.name} file upload failed.`);
    }
  };

  // Handle share work
  const handleShareWork = () => {
    message.success('Work shared successfully');
    setIsShareModalOpen(false);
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
    <div className="project-detail">
      {/* Header */}
      <div className="project-header" style={{ marginBottom: '0px' }}>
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
            <Breadcrumb.Item>{workData.title}</Breadcrumb.Item>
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
              <Space size="middle">
                <Tooltip title="History">
                  <Button
                    type="text"
                    icon={<ClockCircleOutlined style={{ fontSize: '16px' }} />}
                    onClick={() => setIsActivityModalVisible(true)}
                    style={{
                      width: '40px',
                      height: '40px',
                      padding: '0',
                      border: '1px solid #d9d9d9',
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      color: '#666666',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.border = '1px solid #1890ff';
                      e.currentTarget.style.backgroundColor = '#f0f8ff';
                      e.currentTarget.style.color = '#1890ff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.border = '1px solid #d9d9d9';
                      e.currentTarget.style.backgroundColor = '#ffffff';
                      e.currentTarget.style.color = '#666666';
                    }}
                  />
                </Tooltip>
                <Tooltip title="Work Details">
                  <Button
                    type="text"
                    icon={<FontAwesomeIcon icon={faInfoCircle} style={{ fontSize: '16px' }} />}
                    onClick={() => setIsInfoModalVisible(true)}
                    style={{
                      width: '40px',
                      height: '40px',
                      padding: '0',
                      border: '1px solid #d9d9d9',
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      color: '#666666',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.border = '1px solid #1890ff';
                      e.currentTarget.style.backgroundColor = '#f0f8ff';
                      e.currentTarget.style.color = '#1890ff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.border = '1px solid #d9d9d9';
                      e.currentTarget.style.backgroundColor = '#ffffff';
                      e.currentTarget.style.color = '#666666';
                    }}
                  />
                </Tooltip>
                <Tooltip title="View Location">
                  <Button
                    type="text"
                    icon={<FontAwesomeIcon icon={faMapMarkerAlt} style={{ fontSize: '16px' }} />}
                    onClick={() => setIsMapModalVisible(true)}
                    style={{
                      width: '40px',
                      height: '40px',
                      padding: '0',
                      border: '1px solid #d9d9d9',
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      color: '#666666',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.border = '1px solid #52c41a';
                      e.currentTarget.style.backgroundColor = '#f6ffed';
                      e.currentTarget.style.color = '#52c41a';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.border = '1px solid #d9d9d9';
                      e.currentTarget.style.backgroundColor = '#ffffff';
                      e.currentTarget.style.color = '#666666';
                    }}
                  />
                </Tooltip>
                <Badge count={3} size="small" offset={[-4, 4]}>
                  <Button
                    icon={<FontAwesomeIcon icon={faBell} style={{ fontSize: '16px' }} />}
                    style={{
                      width: '40px',
                      height: '40px',
                      padding: '0',
                      border: '1px solid #d9d9d9',
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      color: '#666666',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.border = '1px solid #faad14';
                      e.currentTarget.style.backgroundColor = '#fffbe6';
                      e.currentTarget.style.color = '#faad14';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.border = '1px solid #d9d9d9';
                      e.currentTarget.style.backgroundColor = '#ffffff';
                      e.currentTarget.style.color = '#666666';
                    }}
                  />
                </Badge>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Button
                    onClick={() => setIsFilterModalVisible(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      paddingRight: '32px',
                      position: 'relative',
                      backgroundColor: '#f6f8fa',
                      border: '1px solid #e1e5e9',
                      color: '#172b4d'
                    }}
                  >
                    <FontAwesomeIcon icon={faFilter} style={{ fontSize: '14px' }} />
                    <span style={{ fontWeight: '600', color: '#172b4d' }}>Filter</span>
                  </Button>
                </div>
                <Dropdown
                  menu={{
                    items: [
                      {
                        key: 'take-live',
                        label: 'Take Live',
                        icon: <ArrowUpOutlined style={{ transform: 'rotate(45deg)' }} />
                      },
                      {
                        key: 'complete',
                        label: 'Complete',
                        icon: <CheckCircleOutlined />
                      },
                      {
                        key: 'rebaseline',
                        label: 'Rebaseline',
                        icon: <ReloadOutlined />
                      },
                      {
                        key: 'archive',
                        label: 'Archive',
                        icon: <InboxOutlined />
                      }
                    ],
                    onClick: ({ key }) => handleActionClick(key)
                  }}
                >
                  <Button icon={<DownOutlined />}>
                    Actions
                  </Button>
                </Dropdown>
              </Space>
            </Col>
          </Row>
        </Space>
      </div>

      {/* Filter Tags Display */}
      {(filters.keyword || filters.stage.length > 0 || filters.assignee.length > 0 || filters.priority.length > 0 || filters.status.length > 0) && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          flexWrap: 'wrap',
          marginTop: '12px',
          padding: '8px 12px',
          backgroundColor: '#fafafa',
          borderRadius: '6px',
          border: '1px solid #e8e8e8'
        }}>
          {filters.keyword && (
            <Tag
              closable
              onClose={() => setFilters(prev => ({ ...prev, keyword: '' }))}
              style={{
                background: 'rgba(0, 0, 0, 0.10)',
                color: '#000000',
                border: 'none',
                margin: 0,
                fontSize: '12px',
                padding: '1px 12px',
                borderRadius: '50px',
                fontWeight: 400,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span style={{ fontWeight: 600 }}>Search:</span> {filters.keyword}
            </Tag>
          )}
          {filters.stage.map((stage, index) => (
            <Tag
              key={`stage-${stage}`}
              closable
              onClose={() => setFilters(prev => ({ ...prev, stage: prev.stage.filter(s => s !== stage) }))}
              style={{
                background: 'rgba(0, 0, 0, 0.10)',
                color: '#000000',
                border: 'none',
                margin: 0,
                fontSize: '12px',
                padding: '1px 12px',
                borderRadius: '50px',
                fontWeight: 400,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span style={{ fontWeight: 600 }}>Stage:</span> {stageLabels[stage as WorkStage]}
            </Tag>
          ))}
          {filters.assignee.map((assignee, index) => (
            <Tag
              key={`assignee-${assignee}`}
              closable
              onClose={() => setFilters(prev => ({ ...prev, assignee: prev.assignee.filter(a => a !== assignee) }))}
              style={{
                background: 'rgba(0, 0, 0, 0.10)',
                color: '#000000',
                border: 'none',
                margin: 0,
                fontSize: '12px',
                padding: '1px 12px',
                borderRadius: '50px',
                fontWeight: 400,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span style={{ fontWeight: 600 }}>Assignee:</span> {assignee}
            </Tag>
          ))}
          {filters.priority.map((priority, index) => (
            <Tag
              key={`priority-${priority}`}
              closable
              onClose={() => setFilters(prev => ({ ...prev, priority: prev.priority.filter(p => p !== priority) }))}
              style={{
                background: 'rgba(0, 0, 0, 0.10)',
                color: '#000000',
                border: 'none',
                margin: 0,
                fontSize: '12px',
                padding: '1px 12px',
                borderRadius: '50px',
                fontWeight: 400,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span style={{ fontWeight: 600 }}>Priority:</span> {priority}
            </Tag>
          ))}
          {filters.status.map((status, index) => (
            <Tag
              key={`status-${status}`}
              closable
              onClose={() => setFilters(prev => ({ ...prev, status: prev.status.filter(s => s !== status) }))}
              style={{
                background: 'rgba(0, 0, 0, 0.10)',
                color: '#000000',
                border: 'none',
                margin: 0,
                fontSize: '12px',
                padding: '1px 12px',
                borderRadius: '50px',
                fontWeight: 400,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span style={{ fontWeight: 600 }}>Status:</span> {status}
            </Tag>
          ))}
        </div>
      )}

      {/* Kanban View */}
      <WorkKanbanView
        tasks={filteredTasks}
        tasksByStage={filteredTasksByStage}
        stageOrder={stageOrder}
        stageLabels={stageLabels}
        getStageColor={getStageColor}
        getPriorityColor={getPriorityColor}
        onTaskUpdate={handleTaskUpdate}
        onTaskMove={handleTaskMove}
        expandAll={true}
      />

      {/* Filter Modal */}
      <FilterModal
        visible={isFilterModalVisible}
        onClose={() => setIsFilterModalVisible(false)}
        filters={filters}
        onFiltersChange={setFilters}
        assignees={Array.from(new Set(tasks.map(task => task.assignee).filter((assignee): assignee is string => Boolean(assignee))))}
        stages={stageOrder}
        statuses={['not-started', 'in-progress', 'completed', 'delayed']}
      />

      {/* Info Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span>Work Details</span>
            <Space size="small">
              <Tooltip title="Work Details">
                <Button
                  type="text"
                  icon={<InfoCircleOutlined style={{ fontSize: '16px' }} />}
                  style={{
                    width: '32px',
                    height: '32px',
                    padding: '0',
                    border: '1px solid #d9d9d9',
                    borderRadius: '6px',
                    backgroundColor: '#ffffff',
                    color: '#666666',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.border = '1px solid #1890ff';
                    e.currentTarget.style.backgroundColor = '#f0f8ff';
                    e.currentTarget.style.color = '#1890ff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.border = '1px solid #d9d9d9';
                    e.currentTarget.style.backgroundColor = '#ffffff';
                    e.currentTarget.style.color = '#666666';
                  }}
                />
              </Tooltip>
              <Tooltip title="Attachments">
                <Button
                  type="text"
                  icon={<PaperClipOutlined style={{ fontSize: '16px' }} />}
                  onClick={() => {
                    // Open attachment modal or scroll to attachments
                    console.log('Open attachments');
                  }}
                  style={{
                    width: '32px',
                    height: '32px',
                    padding: '0',
                    border: '1px solid #d9d9d9',
                    borderRadius: '6px',
                    backgroundColor: '#ffffff',
                    color: '#666666',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.border = '1px solid #fa8c16';
                    e.currentTarget.style.backgroundColor = '#fff7e6';
                    e.currentTarget.style.color = '#fa8c16';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.border = '1px solid #d9d9d9';
                    e.currentTarget.style.backgroundColor = '#ffffff';
                    e.currentTarget.style.color = '#666666';
                  }}
                />
              </Tooltip>
            </Space>
          </div>
        }
        open={isInfoModalVisible}
        onCancel={() => setIsInfoModalVisible(false)}
        footer={null}
        width={800}
      >
        <Row gutter={[16, 16]}>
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
              <Text strong>Template:</Text>
              <div style={{ marginTop: 4 }}>
                <Tag color="blue">{workData.template}</Tag>
              </div>
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div>
              <Text strong>Status:</Text>
              <div style={{ marginTop: 4 }}>
                <Tag color={getStatusColor(workData.status)}>{workData.status}</Tag>
              </div>
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div>
              <Text strong>Priority:</Text>
              <div style={{ marginTop: 4 }}>
                <Tag color={getPriorityColor(workData.priority)}>{workData.priority}</Tag>
              </div>
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div>
              <Text strong>Owner:</Text>
              <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar size="small" icon={<UserOutlined />} />
                <span>{workData.owner || 'Unassigned'}</span>
              </div>
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div>
              <Text strong>Members:</Text>
              <div style={{ marginTop: 4, display: 'flex', gap: 4 }}>
                {(workData.members || []).map((member, index) => (
                  <Tag key={index}>{member}</Tag>
                ))}
              </div>
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div>
              <Text strong>Scheduled Date:</Text>
              <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CalendarOutlined />
                <span>{dayjs(workData.scheduledDate).format('DD MMM YYYY')}</span>
              </div>
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div>
              <Text strong>Location:</Text>
              <div style={{ marginTop: 4 }}>
                {workData.location}
              </div>
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div>
              <Text strong>Progress:</Text>
              <div style={{ marginTop: 4 }}>
                <Progress percent={workData.progress} size="small" />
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
          <Col xs={24}>
            <div>
              <Text strong>Description:</Text>
              <div style={{ marginTop: 4 }}>
                {workData.description}
              </div>
            </div>
          </Col>
        </Row>
      </Modal>

      {/* Map Modal */}
      <Modal
        title="Location"
        open={isMapModalVisible}
        onCancel={() => setIsMapModalVisible(false)}
        footer={null}
        width={800}
      >
        <div style={{ height: 400, backgroundColor: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <FontAwesomeIcon icon={faMapMarkerAlt} style={{ fontSize: 48, color: '#ccc' }} />
            <div style={{ marginTop: 16, color: '#666' }}>Map view for {workData.location}</div>
          </div>
        </div>
      </Modal>

      {/* Attachment Modal */}
      <Modal
        title="Attachments"
        open={isAttachmentModalVisible}
        onCancel={() => setIsAttachmentModalVisible(false)}
        footer={null}
        width={600}
      >
        <div style={{ marginBottom: 16 }}>
          <Upload
            name="file"
            multiple
            action="https://www.mocky.io/v2/5cc8019d300000980a055e76"
            onChange={handleUploadChange}
            beforeUpload={() => false}
          >
            <Button icon={<UploadOutlined />}>Upload Files</Button>
          </Upload>
        </div>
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
      </Modal>

      {/* Activity Modal */}
      <Modal
        title="Activity"
        open={isActivityModalVisible}
        onCancel={() => setIsActivityModalVisible(false)}
        footer={null}
        width={600}
      >
        <Timeline
          items={(workData.activities || []).map(activity => ({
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
        
        <div style={{ marginTop: 16, padding: 16, backgroundColor: '#fafafa', borderRadius: 8 }}>
          <TextArea
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            style={{ marginBottom: 8 }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleAddComment}
              disabled={!newComment.trim()}
            />
          </div>
        </div>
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
          <Button key="share" type="primary" onClick={handleShareWork}>
            Share
          </Button>
        ]}
      >
        <div style={{ padding: '16px 0' }}>
          <Text>Share this work with team members or external stakeholders.</Text>
        </div>
      </Modal>

      {/* Delete Modal */}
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
