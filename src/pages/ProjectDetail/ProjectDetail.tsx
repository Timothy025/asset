import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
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
  Select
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
  HomeOutlined
} from '@ant-design/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBolt } from '@fortawesome/free-solid-svg-icons';
import { colors, spacing, typography } from '../../styles/theme';
import BoardView from './views/BoardView';
import KanbanView from './views/KanbanView';
import ListView from './views/ListView';
import GanttView from './views/GanttView';
import CalendarView from './views/CalendarView';
import ActivityModal from '../../components/ActivityModal';
import { mockProjectData, mockTasksData } from './data/mockData';
import './ProjectDetail.css';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { TabPane } = Tabs;

export interface Task {
  id: string;
  title: string;
  description?: string;
  stage: ProjectStage;
  completed: boolean;
  dueDate: string;
  assignee?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  tags?: string[];
  estimatedHours?: number;
  actualHours?: number;
  workgroup?: string;
  createdAt: string;
  updatedAt: string;
  rebaselinedStartDate?: string;
  rebaselinedEndDate?: string;
}

export type ProjectStage = 'executive-project' | 'permitting' | 'installation-planning' | 'in-installation' | 'operational';

export interface ProjectDetailData {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'on-hold' | 'cancelled';
  startDate: string;
  endDate: string;
  progress: number;
  manager: string;
  team: string[];
  budget: number;
  actualCost: number;
  isLive: boolean;
  liveFromDate?: string;
  avgEnergySold?: number;
  lbeVersion: number;
  lbeDate: string;
  lbeHistory: Array<{
    version: number;
    date: string;
    changedAt: string;
    changedBy: string;
  }>;
  stages: {
    [key in ProjectStage]: {
      status: 'not-started' | 'in-progress' | 'completed' | 'delayed';
      progress: number;
      startDate?: string;
      endDate?: string;
    };
  };
}

const ProjectDetail: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Parse URL parameters for view and expanded stage
  const urlParams = new URLSearchParams(location.search);
  const initialView = urlParams.get('view') || 'board';
  const expandAll = urlParams.get('expandAll') === 'true';
  
  console.log('URL params:', location.search);
  console.log('expandAll from URL:', expandAll);
  
  const [activeTab, setActiveTab] = useState(initialView);
  const [tasks, setTasks] = useState<Task[]>(mockTasksData);
  const [project] = useState<ProjectDetailData>({
    ...mockProjectData,
    isLive: true,
    liveFromDate: '2024-01-15',
    avgEnergySold: 245.6
  });
  const [isInfoModalVisible, setIsInfoModalVisible] = useState(false);
  const [isLBEModalVisible, setIsLBEModalVisible] = useState(false);
  const [isActivityModalVisible, setIsActivityModalVisible] = useState(false);
  const [isArchiveModalVisible, setIsArchiveModalVisible] = useState(false);
  const [selectedLBEDate, setSelectedLBEDate] = useState<string>('');
  const [archiveStatus, setArchiveStatus] = useState<'on-hold' | 'deactivate'>('on-hold');
  const [archiveReason, setArchiveReason] = useState<string>('');
  const [isTakeLiveModalVisible, setIsTakeLiveModalVisible] = useState(false);
  const [selectedLiveDate, setSelectedLiveDate] = useState<string>('');

  const stageLabels: Record<ProjectStage, string> = {
    'executive-project': 'Executive Project',
    'permitting': 'Permitting',
    'installation-planning': 'Installation Planning',
    'in-installation': 'In Installation',
    'operational': 'Operational'
  };

  const stageOrder: ProjectStage[] = [
    'executive-project',
    'permitting', 
    'installation-planning',
    'in-installation',
    'operational'
  ];

  const getStageColor = (stage: ProjectStage) => {
    const colors = {
      'executive-project': '#1890ff',
      'permitting': '#52c41a',
      'installation-planning': '#faad14',
      'in-installation': '#722ed1',
      'operational': '#13c2c2'
    };
    return colors[stage];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return colors.semantic.success.main;
      case 'in-progress': return colors.semantic.info.main;
      case 'delayed': return colors.semantic.error.main;
      default: return colors.neutral[400];
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return colors.semantic.error.main;
      case 'high': return colors.semantic.warning.main;
      case 'medium': return colors.semantic.info.main;
      case 'low': return colors.semantic.success.main;
      default: return colors.neutral[400];
    }
  };

  const handleTaskUpdate = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, ...updates } : task
    ));
  };

  const handleTaskMove = (taskId: string, newStage: ProjectStage) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, stage: newStage } : task
    ));
  };

  const handleLiveChipClick = () => {
    message.info('Navigating to Station CPID screen...');
  };

  const handleLBEClick = () => {
    setSelectedLBEDate(project.lbeDate);
    setIsLBEModalVisible(true);
  };

  const handleLBEChange = (date: any) => {
    if (date) {
      const newDate = date.format('YYYY-MM-DD');
      setSelectedLBEDate(newDate);
    }
  };

  const handleLBESave = () => {
    if (selectedLBEDate && selectedLBEDate !== project.lbeDate) {
      message.success(`LBE updated to ${selectedLBEDate}`);
      setIsLBEModalVisible(false);
    } else {
      message.warning('Please select a different date');
    }
  };

  const handleNotificationClick = () => {
    setIsActivityModalVisible(true);
  };

  const handleArchiveConfirm = () => {
    if (archiveStatus) {
      message.success(`Project archived with status: ${archiveStatus}`);
      setIsArchiveModalVisible(false);
      setArchiveStatus('on-hold');
      setArchiveReason('');
      // Here you would typically navigate to archived projects or update project status
      navigate('/installation');
    } else {
      message.error('Please select a status');
    }
  };

  const handleArchiveCancel = () => {
    setIsArchiveModalVisible(false);
    setArchiveStatus('on-hold');
    setArchiveReason('');
  };

  const handleLiveDateChange = (date: any) => {
    if (date) {
      const newDate = date.format('YYYY-MM-DD');
      setSelectedLiveDate(newDate);
    }
  };

  const handleTakeLiveConfirm = () => {
    if (selectedLiveDate) {
      message.success(`Station will go live on ${selectedLiveDate}`);
      setIsTakeLiveModalVisible(false);
      setSelectedLiveDate('');
    } else {
      message.warning('Please select a live date');
    }
  };

  const handleTakeLiveCancel = () => {
    setIsTakeLiveModalVisible(false);
    setSelectedLiveDate('');
  };

  const handleActionClick = (key: string) => {
    switch (key) {
      case 'take-live':
        setIsTakeLiveModalVisible(true);
        break;
      case 'complete':
        message.success('Project marked as completed!');
        break;
      case 'rebaseline':
        message.success('Project rebaselined successfully!');
        break;
      case 'archive':
        setIsArchiveModalVisible(true);
        break;
      default:
        message.info('Action executed successfully!');
    }
  };

  const projectProgress = useMemo(() => {
    const completedTasks = tasks.filter(task => task.completed).length;
    return Math.round((completedTasks / tasks.length) * 100);
  }, [tasks]);

  const tasksByStage = useMemo(() => {
    return stageOrder.reduce((acc, stage) => {
      acc[stage] = tasks.filter(task => task.stage === stage);
      return acc;
    }, {} as Record<ProjectStage, Task[]>);
  }, [tasks]);

  if (!project) {
    return <div>Project not found</div>;
  }

  return (
    <div className="project-detail">
      {/* Header */}
      <div className="project-header">
        <Space direction="vertical" size="small" style={{ width: '100%' }}>
          <Breadcrumb>
            <Breadcrumb.Item>
              <Button 
                type="text" 
                icon={<ArrowLeftOutlined />} 
                onClick={() => navigate(-1)}
                style={{ padding: 0, height: 'auto' }}
              />
            </Breadcrumb.Item>
            <Breadcrumb.Item>
              <Button 
                type="text" 
                icon={<HomeOutlined />} 
                onClick={() => navigate('/')}
                style={{ padding: 0, height: 'auto' }}
              />
            </Breadcrumb.Item>
            <Breadcrumb.Item>
              <Button 
                type="text" 
                onClick={() => navigate('/installation')}
                style={{ padding: 0, height: 'auto' }}
              >
                Installation
              </Button>
            </Breadcrumb.Item>
            <Breadcrumb.Item>{project.name}</Breadcrumb.Item>
          </Breadcrumb>
          
          <Row justify="space-between" align="middle">
            <Col>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                <Title level={2} style={{ margin: 0, color: colors.text.primary }}>
                  {project.name}
                </Title>
                <Space size="small">
                  <Tooltip title="Project Details">
                    <Button
                      type="text"
                      icon={<InfoCircleOutlined />}
                      onClick={() => setIsInfoModalVisible(true)}
                      style={{ padding: '4px 8px', height: 'auto' }}
                    />
                  </Tooltip>
                  <Tooltip title="View Location">
                    <Button
                      type="text"
                      icon={<EnvironmentOutlined />}
                      onClick={() => window.open('https://maps.google.com', '_blank')}
                      style={{ padding: '4px 8px', height: 'auto' }}
                    />
                  </Tooltip>
                  {project.isLive && (
                    <Tooltip 
                      title={
                        <div>
                          <div>Live from: {project.liveFromDate}</div>
                          <div>Avg Energy Sold per Day: {project.avgEnergySold} kWh</div>
                        </div>
                      }
                    >
                      <Tag
                        icon={<FontAwesomeIcon icon={faBolt} style={{ fontSize: '16px' }} />}
                        color="success"
                        style={{ 
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '8px 12px',
                          fontSize: '14px',
                          fontWeight: '500'
                        }}
                        onClick={handleLiveChipClick}
                      >
                        Live
                      </Tag>
                    </Tooltip>
                  )}
                </Space>
              </div>
              

              

            </Col>
            
            <Col>
              <Space size="middle">
                <Button 
                  onClick={handleLBEClick}
                >
                  LBE ({project.lbeVersion}) {project.lbeDate}
                </Button>
                <Dropdown
                  menu={{
                    items: [
                      {
                        key: 'take-live',
                        label: 'Take Live',
                        icon: <PlayCircleOutlined />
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
                <Badge count={3} size="small" offset={[8, -8]}>
                  <Button 
                    icon={<BellOutlined />} 
                    style={{ 
                      backgroundColor: '#ff4d4f', 
                      borderColor: '#ff4d4f',
                      color: 'white'
                    }}
                    onClick={handleNotificationClick}
                  />
                </Badge>
              </Space>
            </Col>
          </Row>
        </Space>
      </div>

      {/* Tabs */}
      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab}
        style={{ 
          marginTop: spacing.md
        }}
        tabBarGutter={32}
      >
        <TabPane tab="Board" key="board">
          <BoardView 
            tasks={tasks}
            tasksByStage={tasksByStage}
            stageOrder={stageOrder}
            stageLabels={stageLabels}
            getStageColor={getStageColor}
            getPriorityColor={getPriorityColor}
            onTaskUpdate={handleTaskUpdate}
            onTaskMove={handleTaskMove}
          />
        </TabPane>
        <TabPane tab="Kanban" key="kanban">
          <KanbanView 
            tasks={tasks}
            tasksByStage={tasksByStage}
            stageOrder={stageOrder}
            stageLabels={stageLabels}
            getStageColor={getStageColor}
            getPriorityColor={getPriorityColor}
            onTaskUpdate={handleTaskUpdate}
            onTaskMove={handleTaskMove}
            expandAll={expandAll}
          />
        </TabPane>
        <TabPane tab="List" key="list">
          <ListView 
            tasks={tasks}
            stageLabels={stageLabels}
            getStageColor={getStageColor}
            getPriorityColor={getPriorityColor}
            onTaskUpdate={handleTaskUpdate}
          />
        </TabPane>
        <TabPane tab="Gantt" key="gantt">
          <GanttView 
            tasks={tasks}
            project={project}
            stageLabels={stageLabels}
            getStageColor={getStageColor}
          />
        </TabPane>
        <TabPane tab="Calendar" key="calendar">
          <CalendarView 
            tasks={tasks}
            stageLabels={stageLabels}
            getStageColor={getStageColor}
            getPriorityColor={getPriorityColor}
            onTaskUpdate={handleTaskUpdate}
          />
        </TabPane>
      </Tabs>

      {/* Project Details Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <InfoCircleOutlined style={{ color: '#E23151' }} />
            <span>Project Details</span>
          </div>
        }
        open={isInfoModalVisible}
        onCancel={() => setIsInfoModalVisible(false)}
        footer={null}
        width={600}
        destroyOnClose
        style={{ top: 20 }}
      >
        <div style={{ 
          maxHeight: '70vh', 
          overflowY: 'auto',
          padding: '0 4px'
        }}>
          {/* Station Details */}
          <div style={{ marginBottom: '20px' }}>
            <Text strong style={{ fontSize: '15px', color: '#262626', marginBottom: '12px', display: 'block' }}>
              Station Details
            </Text>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>Charge Station name:</Text>
                <Text style={{ fontSize: '13px', color: '#262626' }}>Sri Saravana Bhavan</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>Charge Point:</Text>
                <Text style={{ fontSize: '13px', color: '#262626' }}>100039</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>Serial number:</Text>
                <Text style={{ fontSize: '13px', color: '#262626' }}>Abb-10199</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>Charger Type:</Text>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Text style={{ fontSize: '13px', color: '#262626' }}>AC | DC</Text>
                  <InfoCircleOutlined style={{ fontSize: '12px', color: '#ff4d4f' }} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>Scheduled date:</Text>
                <Text style={{ fontSize: '13px', color: '#262626' }}>2 Oct 2024 - 3 Oct 2024</Text>
              </div>
            </div>
          </div>

          {/* DSO Details */}
          <div style={{ marginBottom: '20px' }}>
            <Text strong style={{ fontSize: '15px', color: '#262626', marginBottom: '12px', display: 'block' }}>
              DSO Details
            </Text>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>DSO Application number:</Text>
                <Text style={{ fontSize: '13px', color: '#262626' }}>A10283999</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>DSO name:</Text>
                <Text style={{ fontSize: '13px', color: '#262626' }}>Wiener Netze</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>Country:</Text>
                <Text style={{ fontSize: '13px', color: '#262626' }}>Austria</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>Process start date:</Text>
                <Text style={{ fontSize: '13px', color: '#262626' }}>14/04/2023</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>Days left:</Text>
                <Text style={{ fontSize: '13px', color: '#52c41a' }}>180/200</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>Contact person name:</Text>
                <Text style={{ fontSize: '13px', color: '#262626' }}>Oliver Thompson</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>Contact number:</Text>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Text style={{ fontSize: '13px', color: '#262626' }}>+43 27299282777</Text>
                  <EditOutlined style={{ fontSize: '12px', color: '#ff4d4f' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Team Details */}
          <div style={{ marginBottom: '20px' }}>
            <Text strong style={{ fontSize: '15px', color: '#262626', marginBottom: '12px', display: 'block' }}>
              Team Details
            </Text>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>Created by:</Text>
                <Text style={{ fontSize: '13px', color: '#262626' }}>Rohit on 12 Oct 2024</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>Assigned by:</Text>
                <Text style={{ fontSize: '13px', color: '#262626' }}>Tamizh vanan on 14 Oct 2024</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: '13px', color: '#8c8c8c' }}>Assigned to:</Text>
                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                  <Tag style={{ 
                    fontSize: '12px', 
                    padding: '3px 8px', 
                    backgroundColor: '#1890ff', 
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px'
                  }}>
                    Liam
                  </Tag>
                  <Tag style={{ 
                    fontSize: '12px', 
                    padding: '3px 8px', 
                    backgroundColor: '#f5f5f5', 
                    color: '#666',
                    border: '1px solid #f0f0f0',
                    borderRadius: '4px'
                  }}>
                    Sofia
                  </Tag>
                  <Tag style={{ 
                    fontSize: '12px', 
                    padding: '3px 8px', 
                    backgroundColor: '#f5f5f5', 
                    color: '#666',
                    border: '1px solid #f0f0f0',
                    borderRadius: '4px'
                  }}>
                    Zara
                  </Tag>
                  <Tag style={{ 
                    fontSize: '12px', 
                    padding: '3px 8px', 
                    backgroundColor: '#f5f5f5', 
                    color: '#666',
                    border: '1px solid #f0f0f0',
                    borderRadius: '4px'
                  }}>
                    Ethan
                </Tag>
                </div>
              </div>
            </div>
          </div>

          {/* Attachments */}
          <div>
            <Text strong style={{ fontSize: '15px', color: '#262626', marginBottom: '12px', display: 'block' }}>
              Attachments
            </Text>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {/* Image thumbnails */}
              <div style={{ 
                width: '100%', 
                height: '60px', 
                backgroundColor: '#f0f0f0', 
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative'
              }}>
                <Text style={{ fontSize: '10px', color: '#666', textAlign: 'center' }}>98723...98348.jpg</Text>
              </div>
              <div style={{ 
                width: '100%', 
                height: '60px', 
                backgroundColor: '#f0f0f0', 
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative'
              }}>
                <Text style={{ fontSize: '10px', color: '#666', textAlign: 'center' }}>98723...98348.jpg</Text>
              </div>
              
              {/* Document icons */}
              <div style={{ 
                width: '100%', 
                height: '60px', 
                backgroundColor: '#ff4d4f', 
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Text style={{ fontSize: '10px', color: 'white', textAlign: 'center' }}>98723...98348.pdf</Text>
              </div>
              <div style={{ 
                width: '100%', 
                height: '60px', 
                backgroundColor: '#52c41a', 
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Text style={{ fontSize: '10px', color: 'white', textAlign: 'center' }}>98723...98348.xlsx</Text>
              </div>
              <div style={{ 
                width: '100%', 
                height: '60px', 
                backgroundColor: '#1890ff', 
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Text style={{ fontSize: '10px', color: 'white', textAlign: 'center' }}>9872...98348.docx</Text>
              </div>
              
              {/* +3 more indicator */}
              <div style={{ 
                width: '100%', 
                height: '60px', 
                backgroundColor: '#fce4ec', 
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Text style={{ fontSize: '12px', color: '#262626', fontWeight: 'bold' }}>+3</Text>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Compact LBE Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ClockCircleOutlined style={{ color: '#1890ff' }} />
            <span>Last Best Estimate (LBE)</span>
          </div>
        }
        open={isLBEModalVisible}
        onCancel={() => setIsLBEModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsLBEModalVisible(false)}>
            Cancel
          </Button>,
          <Button 
            key="save" 
            type="primary" 
            onClick={handleLBESave}
            style={{ 
              backgroundColor: '#E23151', 
              borderColor: '#E23151',
              color: 'white'
            }}
          >
            Update LBE
          </Button>
        ]}
        width={500}
      >
        <div style={{ padding: '8px' }}>
          {/* Current LBE */}
          <div style={{ 
            padding: '8px',
            backgroundColor: '#f6ffed',
            border: '1px solid #b7eb8f',
            borderRadius: '6px',
            marginBottom: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Text strong style={{ fontSize: '14px' }}>
                LBE {project.lbeVersion}
              </Text>
              <Text type="secondary" style={{ fontSize: '11px' }}>
                {project.lbeDate}
              </Text>
              <Text type="secondary" style={{ fontSize: '11px' }}>
                Updated by {project.lbeHistory[project.lbeHistory.length - 1]?.changedBy} on {project.lbeHistory[project.lbeHistory.length - 1]?.changedAt}
              </Text>
            </div>
          </div>

          {/* LBE History */}
          <div style={{ marginBottom: '12px' }}>
            <Text strong style={{ fontSize: '13px', marginBottom: '6px', display: 'block' }}>
              LBE History
            </Text>
            <div style={{ maxHeight: '100px', overflowY: 'auto' }}>
              {project.lbeHistory.slice(0, -1).map((history, index) => (
                <div key={index} style={{ 
                  padding: '4px 0',
                  marginBottom: '2px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Text strong style={{ fontSize: '12px' }}>
                      LBE {history.version}
                    </Text>
                    <Text style={{ fontSize: '11px', color: '#666' }}>
                      {history.date}
                    </Text>
                    <Text type="secondary" style={{ fontSize: '10px' }}>
                      Changed by {history.changedBy} on {history.changedAt}
                    </Text>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Update LBE */}
          <div>
            <Text strong style={{ fontSize: '13px', marginBottom: '6px', display: 'block' }}>
              Update LBE Date
            </Text>
                <DatePicker
                  value={selectedLBEDate ? dayjs(selectedLBEDate) : null}
                  onChange={handleLBEChange}
              style={{ width: '100%', marginBottom: '4px' }}
                  format="YYYY-MM-DD"
                  placeholder="Select new LBE date"
                />
              <Text type="secondary" style={{ fontSize: '11px' }}>
                <InfoCircleOutlined style={{ marginRight: '4px' }} />
                Updating the LBE will create a new version (LBE {project.lbeVersion + 1})
              </Text>
            </div>
        </div>
      </Modal>

      {/* Archive Confirmation Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <InboxOutlined style={{ color: '#E23151' }} />
            <span>Archive Project</span>
          </div>
        }
        open={isArchiveModalVisible}
        onCancel={handleArchiveCancel}
        footer={null}
        width={400}
        destroyOnClose
        style={{ top: 20 }}
      >
        <div style={{ 
          maxHeight: '60vh', 
          overflowY: 'auto',
          padding: '0 4px'
        }}>
          <div style={{ 
            textAlign: 'left', 
            margin: '8px 0 16px 0'
          }}>
            <div style={{ fontSize: '13px', color: '#262626', marginBottom: '4px', fontWeight: 'bold' }}>Are you sure you want to archive this project?</div>
            <div style={{ fontSize: '11px', color: '#595959' }}>
              This action will move the project to archived status
            </div>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              <Text strong style={{ fontSize: '12px', color: '#262626' }}>
                Status
              </Text>
              <span style={{ color: '#ff4d4f', fontSize: '12px' }}>*</span>
            </div>
            <Select
              value={archiveStatus}
              onChange={setArchiveStatus}
              style={{ 
                width: '100%',
                backgroundColor: 'white',
                borderRadius: '6px',
                border: '1px solid #f0f0f0'
              }}
              placeholder="Select status"
              bordered={false}
            >
              <Select.Option value="on-hold">On-hold</Select.Option>
              <Select.Option value="deactivate">Deactivate</Select.Option>
            </Select>
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              <Text strong style={{ fontSize: '12px', color: '#262626' }}>
                Reason
              </Text>
              <span style={{ color: '#bfbfbf', fontSize: '10px' }}>(Optional)</span>
            </div>
            <TextArea
              value={archiveReason}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setArchiveReason(e.target.value)}
              placeholder="Enter reason for archiving..."
              rows={2}
              style={{ 
                resize: 'vertical',
                backgroundColor: 'white',
                borderRadius: '6px',
                border: '1px solid #f0f0f0',
                fontSize: '12px'
              }}
              bordered={false}
            />
          </div>

          <div style={{ 
            display: 'flex', 
            gap: '8px', 
            justifyContent: 'flex-end',
            paddingTop: '8px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button
              onClick={handleArchiveCancel}
              style={{
                backgroundColor: '#f5f5f5',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#666',
                fontSize: '12px',
                padding: '4px 12px',
                height: '28px'
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleArchiveConfirm}
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                borderRadius: '6px',
                color: 'white',
                fontSize: '12px',
                padding: '4px 12px',
                height: '28px'
              }}
            >
              Archive Project
            </Button>
          </div>
        </div>
      </Modal>

      {/* Take Live Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PlayCircleOutlined style={{ color: '#E23151' }} />
            <span>Take Station Live</span>
          </div>
        }
        open={isTakeLiveModalVisible}
        onCancel={handleTakeLiveCancel}
        footer={null}
        width={400}
        destroyOnClose
        style={{ top: 20 }}
      >
        <div style={{ 
          maxHeight: '60vh', 
          overflowY: 'auto',
          padding: '0 4px'
        }}>
          <div style={{ 
            textAlign: 'left', 
            margin: '8px 0 16px 0'
          }}>
            <div style={{ fontSize: '13px', color: '#262626', marginBottom: '4px', fontWeight: 'bold' }}>Select the date when the station will go live</div>
            <div style={{ fontSize: '11px', color: '#595959' }}>
              This action will activate the station for public use
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              <Text strong style={{ fontSize: '12px', color: '#262626' }}>
                Live Date
              </Text>
              <span style={{ color: '#ff4d4f', fontSize: '12px' }}>*</span>
            </div>
            <DatePicker
              value={selectedLiveDate ? dayjs(selectedLiveDate) : null}
              onChange={handleLiveDateChange}
              style={{ 
                width: '100%',
                backgroundColor: 'white',
                borderRadius: '6px',
                border: '1px solid #f0f0f0'
              }}
              format="YYYY-MM-DD"
              placeholder="Select live date"
              bordered={false}
            />
          </div>

          <div style={{ 
            display: 'flex', 
            gap: '8px', 
            justifyContent: 'flex-end',
            paddingTop: '8px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button
              onClick={handleTakeLiveCancel}
              style={{
                backgroundColor: '#f5f5f5',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#666',
                fontSize: '12px',
                padding: '4px 12px',
                height: '28px'
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleTakeLiveConfirm}
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                borderRadius: '6px',
                color: 'white',
                fontSize: '12px',
                padding: '4px 12px',
                height: '28px'
              }}
            >
              Take Live
            </Button>
          </div>
        </div>
      </Modal>

      {/* Enhanced Activity Modal */}
      <ActivityModal
        visible={isActivityModalVisible}
        onClose={() => setIsActivityModalVisible(false)}
        notificationCount={3}
      />
    </div>
  );
};

export default ProjectDetail; 