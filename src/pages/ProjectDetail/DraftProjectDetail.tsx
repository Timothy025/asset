import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Typography,
  Button,
  Space,
  Tabs,
  Breadcrumb,
  Tag,
  Tooltip,
  message,
  Dropdown,
  Menu,
  Modal,
  Input,
  Row,
  Col,
  Badge
} from 'antd';
import {
  DownOutlined,
  SettingOutlined,
  CalendarOutlined,
  UserOutlined,
  TeamOutlined,
  DollarOutlined,
  BarChartOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  FileTextOutlined,
  EnvironmentOutlined,
  BellOutlined,
  FilterOutlined,
  PaperClipOutlined,
  EyeOutlined,
  DownloadOutlined,
  PlusOutlined,
  MenuOutlined,
  CloseOutlined,
  CheckOutlined,
  ArrowRightOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  StopOutlined,
  ReloadOutlined,
  HomeOutlined,
  InboxOutlined,
  DeleteOutlined,
  SwapOutlined
} from '@ant-design/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBolt, faInfoCircle, faMapMarkerAlt, faBell, faFilter, faImage, faRepeat } from '@fortawesome/free-solid-svg-icons';

import { colors, spacing, typography } from '../../styles/theme';
import DraftListView from './views/DraftListView';
import GanttView from './views/GanttView';
import FinanceView, { BudgetData } from './views/FinanceView';
import FilterModal, { FilterState } from '../../components/FilterModal';
import AttachmentModal from '../../components/AttachmentModal';
import { mockProjectData, mockTasksData } from './data/mockData';
import { ProjectDetailData, Task, ProjectStage } from './ProjectDetail';
import './ProjectDetail.css';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const DraftProjectDetail: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  // Parse URL parameters for view and expanded stage
  const urlParams = new URLSearchParams(location.search);
  const initialView = urlParams.get('view') || 'list';
  const expandAll = urlParams.get('expandAll') === 'true';

  console.log('URL params:', location.search);
  console.log('expandAll from URL:', expandAll);

  const [activeTab, setActiveTab] = useState(initialView);
  const [tasks, setTasks] = useState<Task[]>(mockTasksData);
  const [project] = useState<ProjectDetailData>({
    ...mockProjectData,
    status: 'active',
    isLive: false
  });
  const [isInfoModalVisible, setIsInfoModalVisible] = useState(false);
  const [isFCModalVisible, setIsFCModalVisible] = useState(false);
  const [isArchiveModalVisible, setIsArchiveModalVisible] = useState(false);
  const [selectedFCDate, setSelectedFCDate] = useState<string>('');
  const [archiveReason, setArchiveReason] = useState<string>('');
  const [isTakeLiveModalVisible, setIsTakeLiveModalVisible] = useState(false);
  const [isRebaselineModalVisible, setIsRebaselineModalVisible] = useState(false);
  const [isAddChecklistModalVisible, setIsAddChecklistModalVisible] = useState(false);
  const [selectedLiveDate, setSelectedLiveDate] = useState<string>('');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false);
  const [isMapModalVisible, setIsMapModalVisible] = useState(false);
  const [isCalendarModalVisible, setIsCalendarModalVisible] = useState(false);
  const [isFCConfirmModalVisible, setIsFCConfirmModalVisible] = useState(false);
  const [isDeleteDraftModalVisible, setIsDeleteDraftModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editableData, setEditableData] = useState({
    name: project.name,
    description: project.description,
    manager: project.manager,
    budget: project.budget
  });
  const [filters, setFilters] = useState<FilterState>({
    keyword: '',
    assignee: [],
    stage: [],
    status: [],
    priority: []
  });
  const [budgetData, setBudgetData] = useState<BudgetData>({
    capitalCosts: [],
    operatingCosts: []
  });

  // Stage configuration
  const stageOrder: ProjectStage[] = ['executive-project', 'permitting', 'installation-planning', 'in-installation', 'operational'];
  const stageLabels: Record<ProjectStage, string> = {
    'executive-project': 'Executive Project',
    'permitting': 'Permitting',
    'installation-planning': 'Installation Planning',
    'in-installation': 'In Installation',
    'operational': 'Operational'
  };

  const getStageColor = (stage: ProjectStage): string => {
    const colors = {
      'executive-project': '#1890ff',
      'permitting': '#52c41a',
      'installation-planning': '#faad14',
      'in-installation': '#722ed1',
      'operational': '#13c2c2'
    };
    return colors[stage];
  };

  const getPriorityColor = (priority: string): string => {
    const colors = {
      'low': '#52c41a',
      'medium': '#faad14',
      'high': '#ff4d4f',
      'urgent': '#f5222d'
    };
    return colors[priority as keyof typeof colors] || '#666666';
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

  const handleActionClick = (key: string) => {
    switch (key) {
      case 'baseline':
        setIsRebaselineModalVisible(true);
        break;
      case 'delete':
        setIsDeleteDraftModalVisible(true);
        break;
      default:
        message.info('Action executed successfully!');
    }
  };

  const handleConfirmDeleteDraft = () => {
    message.success('Draft project deleted successfully');
    setIsDeleteDraftModalVisible(false);
    navigate('/installation');
  };

  const handleCancelDeleteDraft = () => {
    setIsDeleteDraftModalVisible(false);
  };

  const handleEditDetails = () => {
    setIsEditing(true);
  };

  const handleSaveDetails = () => {
    setIsEditing(false);
    message.success('Project details updated successfully');
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    // Reset to original data if needed
  };

  const handleFieldChange = (field: string, value: string | string[]) => {
    setEditableData(prev => ({
      ...prev,
      [field]: value
    }));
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
  }, [tasks, stageOrder]);

  // Filter tasks based on current filters
  const filteredTasks = useMemo(() => {
    return tasks; // For draft projects, show all tasks
  }, [tasks]);

  // Update tasksByStage to use filtered tasks
  const filteredTasksByStage = useMemo(() => {
    return stageOrder.reduce((acc, stage) => {
      acc[stage] = filteredTasks.filter(task => task.stage === stage);
      return acc;
    }, {} as Record<ProjectStage, Task[]>);
  }, [filteredTasks, stageOrder]);

  if (!project) {
    return <div>Project not found</div>;
  }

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
                onClick={() => navigate('/installation')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              >
                Installation
              </Button>
            </Breadcrumb.Item>
            <Breadcrumb.Item>{project.name}</Breadcrumb.Item>
          </Breadcrumb>

          <Row justify="space-between" align="middle">
            <Col>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                <Title level={4} style={{ margin: 0, color: colors.text.primary }}>
                  {project.name}
                </Title>
                <Tag color="default" style={{ fontSize: '12px', padding: '2px 8px' }}>
                  Draft
                </Tag>
              </div>
            </Col>

            <Col>
              <Space size="middle">
                <Button
                  type="text"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '12px 20px',
                    color: '#E23151',
                    fontSize: '14px',
                    fontWeight: '500',
                    height: 'auto'
                  }}
                  onClick={() => {
                    message.info('Swap template functionality coming soon!');
                  }}
                >
                  <FontAwesomeIcon icon={faRepeat} style={{ fontSize: '16px' }} />
                  Swap template
                </Button>
                <Tooltip title="Project Details">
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

                <div style={{ position: 'relative', zIndex: 10000 }}>
                  <Button
                    type="primary"
                    icon={<FontAwesomeIcon icon={faFilter} style={{ fontSize: '16px' }} />}
                    onClick={() => setIsFilterModalVisible(!isFilterModalVisible)}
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
                      e.currentTarget.style.border = '1px solid #722ed1';
                      e.currentTarget.style.backgroundColor = '#f9f0ff';
                      e.currentTarget.style.color = '#722ed1';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.border = '1px solid #d9d9d9';
                      e.currentTarget.style.backgroundColor = '#ffffff';
                      e.currentTarget.style.color = '#666666';
                    }}
                  />
                </div>
                <Dropdown
                  menu={{
                    items: [
                      {
                        key: 'baseline',
                        label: 'Baseline',
                        icon: <ReloadOutlined />
                      },
                      {
                        key: 'delete',
                        label: 'Delete',
                        icon: <DeleteOutlined />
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

      {/* Tabs with Search */}
      <div style={{
        marginTop: '0px',
        marginBottom: activeTab === 'list' ? '0px' : '0px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          style={{
            margin: 0,
            flex: 1
          }}
          tabBarGutter={32}
          tabBarStyle={{
            marginBottom: '4px',
            padding: '0 0 0 0'
          }}
        >
          <TabPane tab="List" key="list">
            <DraftListView
              tasks={filteredTasks}
              stageLabels={stageLabels}
              getStageColor={getStageColor}
              getPriorityColor={getPriorityColor}
              onTaskUpdate={handleTaskUpdate}
            />
          </TabPane>
          <TabPane tab="Gantt" key="gantt">
            <GanttView
              tasks={filteredTasks}
              project={project}
              stageLabels={stageLabels}
              getStageColor={getStageColor}
            />
          </TabPane>
          <TabPane tab="Finance" key="finance">
            <FinanceView
              budgetData={budgetData}
              onBudgetUpdate={setBudgetData}
            />
          </TabPane>
        </Tabs>
      </div>

      {/* Delete Draft Confirmation Modal */}
      <Modal
        title={(
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: '#fff1f3',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <DeleteOutlined style={{ color: '#E23151' }} />
            </div>
            <Text style={{ fontSize: 16, fontWeight: 600, color: '#172b4d' }}>
              Delete Draft Project
            </Text>
          </div>
        )}
        open={isDeleteDraftModalVisible}
        onCancel={handleCancelDeleteDraft}
        footer={null}
        centered={false}
        style={{ top: 80 }}
      >
        <div style={{ paddingTop: 4 }}>
          <Text style={{ display: 'block', marginBottom: 16, fontSize: 13, color: '#595959' }}>
            Are you sure you want to delete this draft project?
          </Text>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button
              onClick={handleCancelDeleteDraft}
              style={{
                backgroundColor: '#f5f5f5',
                border: '1px solid #d9d9d9',
                borderRadius: 6,
                color: '#595959',
                fontSize: 12,
                padding: '4px 16px',
                height: 32,
              }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              onClick={handleConfirmDeleteDraft}
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                borderRadius: 6,
                color: '#ffffff',
                fontSize: 12,
                padding: '4px 16px',
                height: 32,
              }}
            >
              Confirm
            </Button>
          </div>
        </div>
      </Modal>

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
              onClose={() => setFilters(prev => ({
                ...prev,
                stage: prev.stage.filter((_, i) => i !== index)
              }))}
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
              <span style={{ fontWeight: 600 }}>Stage:</span> {stageLabels[stage as ProjectStage] || stage}
            </Tag>
          ))}
          {filters.assignee.map((assignee, index) => (
            <Tag
              key={`assignee-${assignee}`}
              closable
              onClose={() => setFilters(prev => ({
                ...prev,
                assignee: prev.assignee.filter((_, i) => i !== index)
              }))}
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
              onClose={() => setFilters(prev => ({
                ...prev,
                priority: prev.priority.filter((_, i) => i !== index)
              }))}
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
              <span style={{ fontWeight: 600 }}>Priority:</span> {priority.charAt(0).toUpperCase() + priority.slice(1)}
            </Tag>
          ))}
          {filters.status.map((status, index) => (
            <Tag
              key={`status-${status}`}
              closable
              onClose={() => setFilters(prev => ({
                ...prev,
                status: prev.status.filter((_, i) => i !== index)
              }))}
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
              <span style={{ fontWeight: 600 }}>Status:</span> {status === 'not-started' ? 'Not Started' :
                status === 'in-progress' ? 'In Progress' :
                  status.charAt(0).toUpperCase() + status.slice(1)}
            </Tag>
          ))}
        </div>
      )}

      {/* Rebaseline Modal with List View */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ReloadOutlined style={{ color: '#E23151' }} />
              <span>Rebaseline Project - {project.name}</span>
            </div>
            <Button
              type="text"
              icon={<PlusOutlined />}
              onClick={() => setIsAddChecklistModalVisible(true)}
              style={{
                color: '#E23151',
                fontSize: '12px',
                height: 'auto',
                padding: '4px 8px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                marginRight: '20px'
              }}
            >
              Add Checklist
            </Button>
          </div>
        }
        open={isRebaselineModalVisible}
        onCancel={() => setIsRebaselineModalVisible(false)}
        footer={null}
        width={1200}
        centered={true}
        destroyOnClose={true}
        style={{ top: 20 }}
        bodyStyle={{
          maxHeight: '70vh',
          overflowY: 'auto',
          padding: '16px 24px'
        }}
      >

        <DraftListView
          tasks={filteredTasks}
          stageLabels={stageLabels}
          getStageColor={getStageColor}
          getPriorityColor={getPriorityColor}
          onTaskUpdate={handleTaskUpdate}
        />

        <div style={{
          display: 'flex',
          gap: '8px',
          justifyContent: 'flex-end',
          paddingTop: '16px',
          borderTop: '1px solid #f0f0f0',
          marginTop: '16px'
        }}>
          <Button
            onClick={() => setIsRebaselineModalVisible(false)}
            style={{
              backgroundColor: '#f5f5f5',
              border: '1px solid #f0f0f0',
              borderRadius: '6px',
              color: '#666',
              fontSize: '12px',
              padding: '4px 12px',
              height: '32px'
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              message.success('Project rebaselined successfully!');
              setIsRebaselineModalVisible(false);
            }}
            style={{
              backgroundColor: '#E23151',
              borderColor: '#E23151',
              borderRadius: '6px',
              color: 'white',
              fontSize: '12px',
              padding: '4px 12px',
              height: '32px'
            }}
          >
            Apply Rebaseline
          </Button>
        </div>
      </Modal>

      {/* Add Checklist Modal */}
      <Modal
        title="Create New Checklist"
        open={isAddChecklistModalVisible}
        onCancel={() => setIsAddChecklistModalVisible(false)}
        footer={null}
        width={400}
        centered={true}
        destroyOnClose={true}
      >
        <div style={{ padding: '20px 0' }}>
          <div style={{ marginBottom: '20px' }}>
            <Text strong style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>
              Checklist
            </Text>
            <Input
              placeholder="Enter the title"
              style={{
                fontSize: '14px',
                borderRadius: '4px',
                border: '1px solid #d9d9d9'
              }}
            />
          </div>
        </div>

        <div style={{
          display: 'flex',
          gap: '8px',
          justifyContent: 'flex-end',
          paddingTop: '16px',
          borderTop: '1px solid #f0f0f0',
          marginTop: '16px'
        }}>
          <Button
            onClick={() => setIsAddChecklistModalVisible(false)}
            style={{
              backgroundColor: '#f5f5f5',
              border: '1px solid #f0f0f0',
              borderRadius: '6px',
              color: '#666',
              fontSize: '12px',
              padding: '4px 12px',
              height: '32px'
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              message.success('Checklist created successfully!');
              setIsAddChecklistModalVisible(false);
            }}
            style={{
              backgroundColor: '#E23151',
              borderColor: '#E23151',
              borderRadius: '6px',
              color: 'white',
              fontSize: '12px',
              padding: '4px 12px',
              height: '32px'
            }}
          >
            Create
          </Button>
        </div>
      </Modal>

      {/* Filter Modal */}
      <FilterModal
        visible={isFilterModalVisible}
        onClose={() => setIsFilterModalVisible(false)}
        filters={filters}
        onFiltersChange={(newFilters: FilterState) => setFilters(newFilters)}
        assignees={Array.from(new Set(tasks.map(task => task.assignee).filter((assignee): assignee is string => Boolean(assignee))))}
        stages={stageOrder}
        statuses={['not-started', 'in-progress', 'completed', 'delayed']}
      />



      {/* Attachment Modal */}
      <AttachmentModal
        visible={isAttachmentModalVisible}
        onClose={() => setIsAttachmentModalVisible(false)}
        attachments={[]}
      />

    </div>
  );
};

export default DraftProjectDetail;
