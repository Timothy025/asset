import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Task } from '../WorkDetails/WorkDetailsPage';
import {
  Breadcrumb,
  Button,
  Typography,
  Space,
  Tag,
  Modal,
  Form,
  Select,
  Input,
  DatePicker,
  message,
  Tooltip,
  Dropdown,
  Avatar,
  Progress,
  Row,
  Col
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
} from '@ant-design/icons';
import { colors } from '../../styles/theme';
import { WorkKanbanView } from '../WorkDetails/views';
import dayjs from 'dayjs';
import './WorkManagementPage.css';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

// Work Management Interfaces
export type WorkStage = 'unassigned' | 'assigned' | 'working' | 'completed';

export interface ServiceWork {
  key: string;
  id: string;
  workId: string;
  title: string;
  description: string;
  template: string;
  stage: WorkStage;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'not-started' | 'in-progress' | 'completed' | 'delayed';
  owner: string;
  members: string[];
  scheduledDate: string;
  createdDate: string;
  location: string;
  progress: number;
  estimatedHours: number;
  actualHours: number;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  assignee?: string;
  dueDate?: string;
  dependencies?: string[];
  tags?: string[];
  attachments?: any[];
  activities?: any[];
}

const WorkManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState<string>('');
  const [isCreateWorkModalOpen, setIsCreateWorkModalOpen] = useState(false);
  const [createWorkForm] = Form.useForm();
  const [isWorkDetailModalOpen, setIsWorkDetailModalOpen] = useState(false);
  const [selectedWork, setSelectedWork] = useState<ServiceWork | null>(null);

  // Debug logging
  console.log('Modal state - isWorkDetailModalOpen:', isWorkDetailModalOpen, 'selectedWork:', selectedWork);

  // Mock data for service works
  const serviceWorksData: ServiceWork[] = [
    {
      key: '1',
      id: '1',
      workId: 'SW001',
      title: 'Charger Maintenance - Station A',
      description: 'Routine maintenance for DC fast charger at Station A',
      template: 'Standard Service Template',
      stage: 'assigned',
      priority: 'medium',
      status: 'in-progress',
      owner: 'John Smith',
      members: ['John Smith', 'Sarah Johnson'],
      scheduledDate: '2024-01-20',
      createdDate: '2024-01-15',
      location: 'Station A - Downtown',
      progress: 25,
      estimatedHours: 4,
      actualHours: 1,
      completed: false,
      createdAt: '2024-01-15 09:00:00',
      updatedAt: '2024-01-15 09:00:00',
      assignee: 'John Smith',
      dueDate: '2024-01-20'
    },
    {
      key: '2',
      id: '2',
      workId: 'SW002',
      title: 'Connector Replacement - Station B',
      description: 'Replace damaged Type 2 connector at Station B',
      template: 'Connector Service Template',
      stage: 'working',
      priority: 'high',
      status: 'in-progress',
      owner: 'Mike Wilson',
      members: ['Mike Wilson', 'Emily Davis'],
      scheduledDate: '2024-01-18',
      createdDate: '2024-01-16',
      location: 'Station B - Mall Area',
      progress: 60,
      estimatedHours: 2,
      actualHours: 1.2,
      completed: false,
      createdAt: '2024-01-16 10:30:00',
      updatedAt: '2024-01-16 10:30:00',
      assignee: 'Mike Wilson',
      dueDate: '2024-01-18'
    },
    {
      key: '3',
      id: '3',
      workId: 'SW003',
      title: 'Software Update - Station C',
      description: 'Update charging station software to latest version',
      template: 'Software Update Template',
      stage: 'unassigned',
      priority: 'low',
      status: 'not-started',
      owner: '',
      members: [],
      scheduledDate: '2024-01-25',
      createdDate: '2024-01-17',
      location: 'Station C - Airport',
      progress: 0,
      estimatedHours: 1,
      actualHours: 0,
      completed: false,
      createdAt: '2024-01-17 14:15:00',
      updatedAt: '2024-01-17 14:15:00',
      dueDate: '2024-01-25'
    },
    {
      key: '4',
      id: '4',
      workId: 'SW004',
      title: 'Emergency Repair - Station D',
      description: 'Emergency repair for power supply issue',
      template: 'Emergency Service Template',
      stage: 'completed',
      priority: 'urgent',
      status: 'completed',
      owner: 'David Brown',
      members: ['David Brown', 'Lisa Anderson'],
      scheduledDate: '2024-01-17',
      createdDate: '2024-01-17',
      location: 'Station D - Highway',
      progress: 100,
      estimatedHours: 6,
      actualHours: 5.5,
      completed: true,
      createdAt: '2024-01-17 08:00:00',
      updatedAt: '2024-01-17 16:30:00',
      assignee: 'David Brown',
      dueDate: '2024-01-17'
    },
    // Additional Unassigned Work Items
    {
      key: '5',
      id: '5',
      workId: 'SW005',
      title: 'Cable Inspection - Station E',
      description: 'Inspect and test charging cables for wear and tear',
      template: 'Inspection Template',
      stage: 'unassigned',
      priority: 'medium',
      status: 'not-started',
      owner: '',
      members: [],
      scheduledDate: '2024-01-22',
      createdDate: '2024-01-18',
      location: 'Station E - Shopping Center',
      progress: 0,
      estimatedHours: 3,
      actualHours: 0,
      completed: false,
      createdAt: '2024-01-18 11:00:00',
      updatedAt: '2024-01-18 11:00:00',
      dueDate: '2024-01-22'
    },
    {
      key: '6',
      id: '6',
      workId: 'SW006',
      title: 'Display Screen Calibration',
      description: 'Calibrate touch screen display for better user experience',
      template: 'Calibration Template',
      stage: 'unassigned',
      priority: 'low',
      status: 'not-started',
      owner: '',
      members: [],
      scheduledDate: '2024-01-24',
      createdDate: '2024-01-19',
      location: 'Station F - Office Complex',
      progress: 0,
      estimatedHours: 2,
      actualHours: 0,
      completed: false,
      createdAt: '2024-01-19 13:30:00',
      updatedAt: '2024-01-19 13:30:00',
      dueDate: '2024-01-24'
    },
    {
      key: '7',
      id: '7',
      workId: 'SW007',
      title: 'Network Connectivity Check',
      description: 'Verify network connectivity and data transmission',
      template: 'Network Template',
      stage: 'unassigned',
      priority: 'medium',
      status: 'not-started',
      owner: '',
      members: [],
      scheduledDate: '2024-01-26',
      createdDate: '2024-01-20',
      location: 'Station G - Residential Area',
      progress: 0,
      estimatedHours: 1.5,
      actualHours: 0,
      completed: false,
      createdAt: '2024-01-20 09:15:00',
      updatedAt: '2024-01-20 09:15:00',
      dueDate: '2024-01-26'
    },
    // Additional Assigned Work Items
    {
      key: '8',
      id: '8',
      workId: 'SW008',
      title: 'Ground Fault Testing - Station H',
      description: 'Test ground fault protection systems',
      template: 'Safety Testing Template',
      stage: 'assigned',
      priority: 'high',
      status: 'in-progress',
      owner: 'Sarah Johnson',
      members: ['Sarah Johnson', 'Tom Wilson'],
      scheduledDate: '2024-01-21',
      createdDate: '2024-01-19',
      location: 'Station H - Industrial Zone',
      progress: 15,
      estimatedHours: 4,
      actualHours: 0.6,
      completed: false,
      createdAt: '2024-01-19 14:20:00',
      updatedAt: '2024-01-19 14:20:00',
      assignee: 'Sarah Johnson',
      dueDate: '2024-01-21'
    },
    {
      key: '9',
      id: '9',
      workId: 'SW009',
      title: 'Payment System Update',
      description: 'Update payment processing system to latest version',
      template: 'Payment System Template',
      stage: 'assigned',
      priority: 'medium',
      status: 'in-progress',
      owner: 'Mike Wilson',
      members: ['Mike Wilson'],
      scheduledDate: '2024-01-23',
      createdDate: '2024-01-20',
      location: 'Station I - Business District',
      progress: 30,
      estimatedHours: 3,
      actualHours: 0.9,
      completed: false,
      createdAt: '2024-01-20 10:45:00',
      updatedAt: '2024-01-20 10:45:00',
      assignee: 'Mike Wilson',
      dueDate: '2024-01-23'
    },
    // Additional Working Work Items
    {
      key: '10',
      id: '10',
      workId: 'SW010',
      title: 'Cooling System Maintenance',
      description: 'Clean and service cooling fans and heat sinks',
      template: 'Cooling Maintenance Template',
      stage: 'working',
      priority: 'medium',
      status: 'in-progress',
      owner: 'Emily Davis',
      members: ['Emily Davis', 'Alex Chen'],
      scheduledDate: '2024-01-19',
      createdDate: '2024-01-18',
      location: 'Station J - University Campus',
      progress: 75,
      estimatedHours: 2.5,
      actualHours: 1.9,
      completed: false,
      createdAt: '2024-01-18 16:00:00',
      updatedAt: '2024-01-19 11:30:00',
      assignee: 'Emily Davis',
      dueDate: '2024-01-19'
    },
    {
      key: '11',
      id: '11',
      workId: 'SW011',
      title: 'Charging Port Cleaning',
      description: 'Deep clean and sanitize all charging ports',
      template: 'Cleaning Template',
      stage: 'working',
      priority: 'low',
      status: 'in-progress',
      owner: 'Lisa Anderson',
      members: ['Lisa Anderson'],
      scheduledDate: '2024-01-20',
      createdDate: '2024-01-19',
      location: 'Station K - Hospital',
      progress: 45,
      estimatedHours: 2,
      actualHours: 0.9,
      completed: false,
      createdAt: '2024-01-19 08:30:00',
      updatedAt: '2024-01-19 15:45:00',
      assignee: 'Lisa Anderson',
      dueDate: '2024-01-20'
    },
    {
      key: '12',
      id: '12',
      workId: 'SW012',
      title: 'Safety Inspection - Station L',
      description: 'Comprehensive safety inspection of all components',
      template: 'Safety Inspection Template',
      stage: 'working',
      priority: 'high',
      status: 'in-progress',
      owner: 'David Brown',
      members: ['David Brown', 'Sarah Johnson'],
      scheduledDate: '2024-01-18',
      createdDate: '2024-01-17',
      location: 'Station L - Sports Complex',
      progress: 85,
      estimatedHours: 5,
      actualHours: 4.2,
      completed: false,
      createdAt: '2024-01-17 12:00:00',
      updatedAt: '2024-01-18 14:20:00',
      assignee: 'David Brown',
      dueDate: '2024-01-18'
    },
    // Additional Completed Work Items
    {
      key: '13',
      id: '13',
      workId: 'SW013',
      title: 'Routine Maintenance - Station M',
      description: 'Scheduled routine maintenance completed successfully',
      template: 'Routine Maintenance Template',
      stage: 'completed',
      priority: 'medium',
      status: 'completed',
      owner: 'John Smith',
      members: ['John Smith'],
      scheduledDate: '2024-01-16',
      createdDate: '2024-01-15',
      location: 'Station M - Park Area',
      progress: 100,
      estimatedHours: 3,
      actualHours: 2.8,
      completed: true,
      createdAt: '2024-01-15 09:00:00',
      updatedAt: '2024-01-16 12:30:00',
      assignee: 'John Smith',
      dueDate: '2024-01-16'
    },
    {
      key: '14',
      id: '14',
      workId: 'SW014',
      title: 'Firmware Update - Station N',
      description: 'Successfully updated firmware to version 2.1.3',
      template: 'Firmware Update Template',
      stage: 'completed',
      priority: 'low',
      status: 'completed',
      owner: 'Mike Wilson',
      members: ['Mike Wilson'],
      scheduledDate: '2024-01-15',
      createdDate: '2024-01-14',
      location: 'Station N - Library',
      progress: 100,
      estimatedHours: 1,
      actualHours: 0.8,
      completed: true,
      createdAt: '2024-01-14 14:00:00',
      updatedAt: '2024-01-15 10:15:00',
      assignee: 'Mike Wilson',
      dueDate: '2024-01-15'
    },
    {
      key: '15',
      id: '15',
      workId: 'SW015',
      title: 'Cable Replacement - Station O',
      description: 'Replaced damaged charging cable with new one',
      template: 'Cable Replacement Template',
      stage: 'completed',
      priority: 'high',
      status: 'completed',
      owner: 'Emily Davis',
      members: ['Emily Davis', 'Alex Chen'],
      scheduledDate: '2024-01-14',
      createdDate: '2024-01-13',
      location: 'Station O - Train Station',
      progress: 100,
      estimatedHours: 2,
      actualHours: 1.5,
      completed: true,
      createdAt: '2024-01-13 11:30:00',
      updatedAt: '2024-01-14 13:45:00',
      assignee: 'Emily Davis',
      dueDate: '2024-01-14'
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

  // Stage configuration for Kanban view
  const stageOrder: WorkStage[] = ['unassigned', 'assigned', 'working', 'completed'];
  const stageLabels: Record<WorkStage, string> = {
    unassigned: 'Unassigned',
    assigned: 'Assigned',
    working: 'Working',
    completed: 'Completed'
  };

  // Group tasks by stage for Kanban view
  const tasksByStage = useMemo(() => {
    return filteredData.reduce((acc, work) => {
      if (!acc[work.stage]) {
        acc[work.stage] = [];
      }
      acc[work.stage].push(work);
      return acc;
    }, {} as Record<WorkStage, ServiceWork[]>);
  }, [filteredData]);

  // Helper functions
  const getStageColor = (stage: WorkStage) => {
    switch (stage) {
      case 'unassigned': return '#f0f0f0';
      case 'assigned': return '#e6f7ff';
      case 'working': return '#fff7e6';
      case 'completed': return '#f6ffed';
      default: return '#f0f0f0';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'blue';
      case 'medium': return 'green';
      case 'high': return 'orange';
      case 'urgent': return 'red';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'not-started': return 'default';
      case 'in-progress': return 'blue';
      case 'completed': return 'green';
      case 'delayed': return 'red';
      default: return 'default';
    }
  };

  // Task update handler
  const handleTaskUpdate = (taskId: string, updates: Partial<ServiceWork>) => {
    // In a real app, this would update the backend
    console.log('Update task:', taskId, updates);
    message.success('Task updated successfully');
  };

  // Task move handler
  const handleTaskMove = (taskId: string, newStage: WorkStage) => {
    // In a real app, this would update the backend
    console.log('Move task:', taskId, 'to stage:', newStage);
    message.success('Task moved successfully');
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

  const handleWorkCardClick = (work: ServiceWork) => {
    console.log('handleWorkCardClick called with work:', work);
    setSelectedWork(work);
    setIsWorkDetailModalOpen(true);
    console.log('Modal should be open now');
  };

  const handleTaskCardClick = (task: Task) => {
    console.log('handleTaskCardClick called with task:', task);
    // Convert Task to ServiceWork format
    const work: ServiceWork = {
      key: task.id,
      id: task.id,
      workId: task.id,
      title: task.title,
      description: task.description || '',
      template: 'Service Template', // Default template
      stage: task.stage as WorkStage,
      priority: task.priority,
      status: task.status,
      owner: task.assignee || '',
      members: task.assignee ? [task.assignee] : [],
      scheduledDate: task.dueDate || '',
      createdDate: task.createdAt || '',
      location: 'Service Location', // Default location
      progress: task.progress || 0,
      estimatedHours: task.estimatedHours || 0,
      actualHours: task.actualHours || 0,
      completed: task.completed || false,
      createdAt: task.createdAt || '',
      updatedAt: task.updatedAt || '',
      assignee: task.assignee || '',
      dueDate: task.dueDate || ''
    };
    console.log('Converted work object:', work);
    handleWorkCardClick(work);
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
          style={{ padding: 0, fontWeight: 500, color: '#E23151' }}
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
      width: 160,
      ellipsis: { showTitle: false },
      filters: [
        { text: 'John Smith', value: 'John Smith' },
        { text: 'Mike Wilson', value: 'Mike Wilson' },
        { text: 'David Brown', value: 'David Brown' },
        { text: 'Unassigned', value: '' },
      ],
      onFilter: (value: any, record: ServiceWork) => record.owner === value,
      render: (owner: string) => {
        if (!owner) {
          return <span>-</span>;
        }

        // Convert single owner to array format to match assignees styling
        const owners = [owner];
        const displayOwners = owners.slice(0, 3);
        const remainingCount = owners.length - 3;

        return (
          <span style={{ display: 'flex', flexWrap: 'nowrap', gap: '4px', alignItems: 'center', overflow: 'hidden' }}>
            {displayOwners.map((ownerName, index) => (
              <Tag
                key={index}
                style={{
                  margin: 0,
                  fontSize: '13px',
                  padding: '2px 6px',
                  height: '20px',
                  lineHeight: '16px',
                  backgroundColor: index === 0 ? '#1890ff' : '#e6f7ff',
                  color: index === 0 ? '#ffffff' : '#1890ff',
                  border: index === 0 ? '1px solid #1890ff' : '1px solid #91d5ff',
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: index === 0 ? '80px' : '60px'
                }}
              >
                {ownerName}
              </Tag>
            ))}
            {remainingCount > 0 && (
              <Tooltip
                title={
                  <div>
                    {owners.slice(3).map((ownerName, index) => (
                      <div key={index} style={{ fontSize: '12px', marginBottom: '2px' }}>
                        {ownerName}
                      </div>
                    ))}
                  </div>
                }
                placement="top"
              >
                <Tag
                  style={{
                    margin: 0,
                    fontSize: '13px',
                    padding: '2px 6px',
                    height: '20px',
                    lineHeight: '16px',
                    cursor: 'pointer',
                    backgroundColor: '#f0f0f0',
                    color: '#666666',
                    border: '1px solid #d9d9d9',
                    flexShrink: 0,
                    whiteSpace: 'nowrap'
                  }}
                >
                  +{remainingCount}
                </Tag>
              </Tooltip>
            )}
          </span>
        );
      },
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
        <span>{new Date(date).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        })}</span>
      ),
    },
    {
      title: 'Progress',
      dataIndex: 'progress',
      key: 'progress',
      width: 100,
      ellipsis: { showTitle: false },
      sorter: (a: any, b: any) => (a.progress || 0) - (b.progress || 0),
      sortDirections: ['ascend', 'descend'] as any[],
      render: (_: any, record: any) => {
        const progressPercent = record.progress || 0;
        return (
          <span>
            <Progress
              percent={progressPercent}
              size="small"
              showInfo={false}
              strokeColor="#1890ff"
              trailColor="#f0f0f0"
              strokeWidth={8}
              style={{ width: '70px', display: 'inline-block' }}
            />
            <span style={{ fontSize: '13px', marginLeft: '4px' }}>{progressPercent}%</span>
          </span>
        );
      },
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
        <span>{location}</span>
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


      {/* Main Content */}
      <div style={{ padding: '0' }}>
        <WorkKanbanView
          tasks={filteredData}
          tasksByStage={tasksByStage}
          stageOrder={stageOrder}
          stageLabels={stageLabels}
          getStageColor={getStageColor}
          getPriorityColor={getPriorityColor}
          onTaskUpdate={handleTaskUpdate}
          onTaskMove={handleTaskMove}
          onCardClick={handleTaskCardClick}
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

      {/* Work Detail Modal */}
      <Modal
        title="Work Details"
        open={isWorkDetailModalOpen}
        onCancel={() => {
          setIsWorkDetailModalOpen(false);
          setSelectedWork(null);
        }}
        footer={null}
        width={1200}
        style={{ top: 20 }}
      >
        {selectedWork && (
          <div style={{ padding: '20px 0' }}>
            {/* Work Header */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <Title level={4} style={{ margin: 0, color: '#262626' }}>
                  {selectedWork.title}
                </Title>
                <Tag color={getPriorityColor(selectedWork.priority)}>{selectedWork.priority}</Tag>
                <Tag color={getStageColor(selectedWork.stage)}>{selectedWork.stage}</Tag>
              </div>
              <Text type="secondary">{selectedWork.description}</Text>
            </div>

            {/* Work Information Grid */}
            <Row gutter={[24, 16]} style={{ marginBottom: '24px' }}>
              <Col xs={24} sm={12} md={8}>
                <div>
                  <Text strong>Work ID:</Text>
                  <div style={{ marginTop: 4, fontFamily: 'monospace', color: '#E23151' }}>
                    {selectedWork.workId}
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <div>
                  <Text strong>Template:</Text>
                  <div style={{ marginTop: 4 }}>
                    <Tag color="blue">{selectedWork.template}</Tag>
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <div>
                  <Text strong>Status:</Text>
                  <div style={{ marginTop: 4 }}>
                    <Tag color={getStageColor(selectedWork.stage)}>{selectedWork.stage}</Tag>
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <div>
                  <Text strong>Priority:</Text>
                  <div style={{ marginTop: 4 }}>
                    <Tag color={getPriorityColor(selectedWork.priority)}>{selectedWork.priority}</Tag>
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <div>
                  <Text strong>Owner:</Text>
                  <div style={{ marginTop: 4 }}>
                    {selectedWork.owner || 'Unassigned'}
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <div>
                  <Text strong>Location:</Text>
                  <div style={{ marginTop: 4 }}>
                    {selectedWork.location}
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <div>
                  <Text strong>Progress:</Text>
                  <div style={{ marginTop: 4 }}>
                    <Progress 
                      percent={selectedWork.progress} 
                      size="small" 
                      strokeColor="#1890ff"
                    />
                    <Text style={{ marginLeft: 8 }}>{selectedWork.progress}%</Text>
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <div>
                  <Text strong>Scheduled Date:</Text>
                  <div style={{ marginTop: 4 }}>
                    {selectedWork.scheduledDate ? new Date(selectedWork.scheduledDate).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    }) : 'Not scheduled'}
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <div>
                  <Text strong>Estimated Hours:</Text>
                  <div style={{ marginTop: 4 }}>
                    {selectedWork.estimatedHours} hours
                  </div>
                </div>
              </Col>
            </Row>

            {/* Work Members */}
            {selectedWork.members && selectedWork.members.length > 0 && (
              <div style={{ marginBottom: '24px' }}>
                <Text strong style={{ display: 'block', marginBottom: '8px' }}>Team Members:</Text>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {selectedWork.members.map((member, index) => (
                    <Tag key={index} color="blue">
                      <UserOutlined style={{ marginRight: '4px' }} />
                      {member}
                    </Tag>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'flex-end', 
              gap: '12px',
              paddingTop: '16px',
              borderTop: '1px solid #f0f0f0'
            }}>
              <Button onClick={() => setIsWorkDetailModalOpen(false)}>
                Close
              </Button>
              <Button type="primary" onClick={() => {
                setIsWorkDetailModalOpen(false);
                navigate('/work-details/' + selectedWork.workId, { 
                  state: { workData: selectedWork } 
                });
              }}>
                Open Full Details
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default WorkManagementPage;
