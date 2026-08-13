import React, { useState, useMemo, useEffect } from 'react';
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
  Badge,
  Table,
  Radio,
  Select,
  InputNumber,
  Checkbox,
  Dropdown,
  Menu,
  Modal,
  Input,
  Row,
  Col,
  DatePicker
} from 'antd';
import { t } from '../../utils/i18n';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import FilterModal from '../../components/FilterModal/FilterModal';
import { faCaretDown, faGear, faCalendar, faUser, faUsers, faDollarSign, faChartBar, faCircleCheck, faClock, faCircleExclamation, faCircleInfo, faFileLines, faMapMarkerAlt, faBell, faPaperclip, faEye, faDownload, faPlus, faBars, faXmark, faCheck, faArrowRight, faCirclePlay, faCirclePause, faStop, faRotateRight, faHome, faInbox, faTrash, faRightLeft, faBolt, faInfoCircle, faImage, faRepeat, faFlag, faEdit, faChargingStation, faSearch } from '@fortawesome/free-solid-svg-icons';
import { HomeOutlined, ReloadOutlined, DeleteOutlined, DownOutlined, PlusOutlined, FlagFilled } from '@ant-design/icons';

import { colors } from '../../styles/theme';
import DraftListView from './views/DraftListView';
import GanttView from './views/GanttView';
import KanbanView from './views/KanbanView';
import FinanceView, { BudgetData } from './views/FinanceView';
import { FilterState } from '../../components/FilterModal';
import AttachmentModal from '../../components/AttachmentModal';
import { mockProjectData, mockTasksData } from './data/mockData';
import { ProjectDetailData, Task, ProjectStage } from './ProjectDetail';
import './ProjectDetail.css';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const dsoContacts = [
  { id: '1', name: 'Christian Wagner', phone: '+43 664 1234567', email: 'c.wagner@wienernetze.at' },
  { id: '2', name: 'Thomas Müller', phone: '+43 676 9876543', email: 't.mueller@evn.at' },
  { id: '3', name: 'Stefan Leitner', phone: '+43 650 5551111', email: 's.leitner@netznoe.at' }
];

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
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [selectedFCDate, setSelectedFCDate] = useState<string>('');
  const [isTakeLiveModalVisible, setIsTakeLiveModalVisible] = useState(false);
  const [isRebaselineModalVisible, setIsRebaselineModalVisible] = useState(false);
  const [isAddChecklistModalVisible, setIsAddChecklistModalVisible] = useState(false);
  const [selectedLiveDate, setSelectedLiveDate] = useState<string>('');
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false);
  const [isMapModalVisible, setIsMapModalVisible] = useState(false);
  const [isCalendarModalVisible, setIsCalendarModalVisible] = useState(false);
  const [isFCConfirmModalVisible, setIsFCConfirmModalVisible] = useState(false);
  const [isDeleteDraftModalVisible, setIsDeleteDraftModalVisible] = useState(false);
  const [isMilestoneModalVisible, setIsMilestoneModalVisible] = useState(false);
  const [isAddMilestoneModalVisible, setIsAddMilestoneModalVisible] = useState(false);
  const [isEditMilestoneModalVisible, setIsEditMilestoneModalVisible] = useState(false);
  const [milestoneData, setMilestoneData] = useState<any[]>([]);

  // Baseline modal state
  const [baselineSignatureDate, setBaselineSignatureDate] = useState<string>('');
  const [baselinePlannedStartDate, setBaselinePlannedStartDate] = useState<string>(mockProjectData.startDate || '');
  const [baselinePlannedEndDate, setBaselinePlannedEndDate] = useState<string>(mockProjectData.endDate || '');
  const [tempBaselinePlannedStartDate, setTempBaselinePlannedStartDate] = useState<string>(mockProjectData.startDate || '');
  const [editingMilestone, setEditingMilestone] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Declarative milestone interface state
  const [milestoneNameInput, setMilestoneNameInput] = useState('');
  const [milestoneOffsetDirection, setMilestoneOffsetDirection] = useState<'after' | 'before' | null>(null);
  const [milestoneOffsetDays, setMilestoneOffsetDays] = useState<number | null>(null);
  const [milestoneReferenceDateType, setMilestoneReferenceDateType] = useState<'signature' | 'start-date'>('signature');
  const [milestoneReferenceDateSource, setMilestoneReferenceDateSource] = useState<'actual' | 'planned' | null>(null);
  const [milestoneEndRuleDirection, setMilestoneEndRuleDirection] = useState<'after' | 'before' | null>('after');
  const [milestoneEndRuleDays, setMilestoneEndRuleDays] = useState<number | null>(150);
  const [milestoneEndRuleUnit, setMilestoneEndRuleUnit] = useState<'days' | 'weeks' | 'months'>('days');

  // Calculate project duration and check if end date has been manually changed
  const originalDurationDays = useMemo(() => {
    const originalStart = dayjs(mockProjectData.startDate || project.startDate);
    const originalEnd = dayjs(mockProjectData.endDate || project.endDate);
    return originalEnd.diff(originalStart, 'day');
  }, [project.startDate, project.endDate]);

  const isEndDateChanged = useMemo(() => {
    if (!baselinePlannedStartDate || !baselinePlannedEndDate) return false;
    const autoCalculatedEndDate = dayjs(baselinePlannedStartDate).add(originalDurationDays, 'day').format('YYYY-MM-DD');
    return baselinePlannedEndDate !== autoCalculatedEndDate;
  }, [baselinePlannedStartDate, baselinePlannedEndDate, originalDurationDays]);
  const [milestoneEndDateMode, setMilestoneEndDateMode] = useState<'duration' | 'date-reference'>('duration');
  const [milestoneLinkedStageKeys, setMilestoneLinkedStageKeys] = useState<ProjectStage[]>([]);
  const [milestoneLinkedChecklistIds, setMilestoneLinkedChecklistIds] = useState<string[]>([]);
  const [completionTargetType, setCompletionTargetType] = useState<'checklist' | 'stage' | 'project'>('stage');

  // Modal visibility states
  const [isMilestoneNameModalOpen, setIsMilestoneNameModalOpen] = useState(false);
  const [isStartRuleModalOpen, setIsStartRuleModalOpen] = useState(false);
  const [isStartReferenceModalOpen, setIsStartReferenceModalOpen] = useState(false);
  const [isEndDateModalOpen, setIsEndDateModalOpen] = useState(false);
  const [isCompletionTargetModalOpen, setIsCompletionTargetModalOpen] = useState(false);
  const [editableData, setEditableData] = useState({
    name: project.name,
    description: project.description,
    manager: project.manager,
    budget: project.budget,
    dsoName: 'Wiener Netze',
    dsoApplicationNumber: 'DSO-2024-001',
    dsoContactName: dsoContacts[0].name,
    dsoContactPhone: dsoContacts[0].phone,
    dsoContactEmail: dsoContacts[0].email,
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
  const stageOrder: ProjectStage[] = ['technical-site-survey', 'preliminary-quotation', 'executive-design', 'quotation', 'permitting', 'installation-planning', 'installation', 'grid-connection-waiting', 'commissioning'];
  const stageLabels: Record<ProjectStage, string> = {
    'technical-site-survey': 'Tech Survey',
    'preliminary-quotation': 'Prelim Quote',
    'executive-design': 'Exec Design',
    'quotation': 'Quotation',
    'permitting': 'Permitting',
    'installation-planning': 'Install Plan',
    'installation': 'Installation',
    'grid-connection-waiting': 'Grid Wait',
    'commissioning': 'Commissioning'
  };

  const getStageColor = (stage: ProjectStage): string => {
    const colors: Record<ProjectStage, string> = {
      'technical-site-survey': '#1890ff',
      'preliminary-quotation': '#52c41a',
      'executive-design': '#faad14',
      'quotation': '#722ed1',
      'permitting': '#13c2c2',
      'installation-planning': '#eb2f96',
      'installation': '#f5222d',
      'grid-connection-waiting': '#fa8c16',
      'commissioning': '#2f54eb'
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

  const currentUserName = 'Sarah Johnson';

  // Calculate milestone status based on date (only completed or delayed)
  const calculateMilestoneStatus = (milestone: any): 'completed' | 'delayed' => {
    if (!milestone.date) return 'delayed';

    const milestoneDate = dayjs(milestone.date);
    const today = dayjs();

    if (milestoneDate.isBefore(today, 'day') || milestoneDate.isSame(today, 'day')) {
      return 'completed';
    } else {
      return 'delayed';
    }
  };

  const handleMilestoneDelete = (id: string) => {
    setMilestoneData(prev => {
      const updated = prev.filter(milestone => milestone.id !== id);
      return updated;
    });
    message.success('Milestone deleted successfully');
  };

  const handleAddMilestoneClick = () => {
    setMilestoneNameInput('');
    setMilestoneOffsetDirection(null);
    setMilestoneOffsetDays(null);
    setMilestoneReferenceDateType('signature');
    setMilestoneReferenceDateSource(null);
    setMilestoneEndRuleDirection('after');
    setMilestoneEndRuleDays(150);
    setMilestoneEndRuleUnit('days');
    setMilestoneEndDateMode('duration');
    setMilestoneLinkedStageKeys([]);
    setMilestoneLinkedChecklistIds([]);
    setCompletionTargetType('stage');
    setIsAddMilestoneModalVisible(true);
  };

  const handleAddMilestoneSave = () => {
    const name = milestoneNameInput.trim();
    if (!name) {
      message.warning('Please enter a milestone name');
      return;
    }

    // Calculate start date from rules
    let calculatedStartDate: string | null = null;

    if (milestoneReferenceDateType === 'signature') {
      calculatedStartDate = project.startDate;
      if (milestoneOffsetDirection && milestoneOffsetDays != null) {
        const baseDate = dayjs(calculatedStartDate);
        calculatedStartDate = milestoneOffsetDirection === 'after'
          ? baseDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
          : baseDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
      }
    } else if (milestoneReferenceDateType === 'start-date') {
      const refDate = milestoneReferenceDateSource === 'planned'
        ? dayjs(project.startDate)
        : dayjs(project.startDate);
      if (milestoneOffsetDirection && milestoneOffsetDays != null) {
        calculatedStartDate = milestoneOffsetDirection === 'after'
          ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
          : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
      } else {
        calculatedStartDate = refDate.format('YYYY-MM-DD');
      }
    }

    if (!calculatedStartDate) {
      calculatedStartDate = project.startDate;
    }

    // Calculate end date from duration
    let endDate: string | undefined;
    if (milestoneEndDateMode === 'duration' && milestoneEndRuleDays != null && milestoneEndRuleDirection) {
      const startDate = dayjs(calculatedStartDate);
      const days = milestoneEndRuleUnit === 'days'
        ? milestoneEndRuleDays
        : milestoneEndRuleUnit === 'weeks'
          ? milestoneEndRuleDays * 7
          : milestoneEndRuleDays * 30;
      endDate = milestoneEndRuleDirection === 'after'
        ? startDate.add(days, 'day').format('YYYY-MM-DD')
        : startDate.subtract(days, 'day').format('YYYY-MM-DD');
    }

    // Build milestone rules object
    const rules: any = {
      dateType: milestoneReferenceDateType === 'signature' ? 'signature-date' : 'start-date',
      startDateSource: milestoneReferenceDateSource || 'actual',
      offsetDirection: milestoneOffsetDirection || undefined,
      offsetDays: milestoneOffsetDays || undefined,
      linkedStageKeys: milestoneLinkedStageKeys.length > 0 ? milestoneLinkedStageKeys : undefined,
      linkedSubStageIds: milestoneLinkedChecklistIds.length > 0 ? milestoneLinkedChecklistIds : undefined,
      duration: milestoneEndDateMode === 'duration' && milestoneEndRuleDays != null
        ? (milestoneEndRuleUnit === 'days'
          ? milestoneEndRuleDays
          : milestoneEndRuleUnit === 'weeks'
            ? milestoneEndRuleDays * 7
            : milestoneEndRuleDays * 30)
        : undefined,
    };

    // Add new milestone
    const newMilestone = {
      id: `milestone-${Date.now()}`,
      name: name,
      condition: name,
      date: calculatedStartDate,
      changedAt: dayjs().format('YYYY-MM-DD'),
      changedBy: currentUserName,
      status: calculateMilestoneStatus({ date: calculatedStartDate }),
      ...rules,
      calculatedDate: calculatedStartDate,
      endDate: endDate,
      duration: rules.duration || 30,
    };

    // Update milestone data state
    setMilestoneData(prev => [...prev, newMilestone].sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0;
      const dateB = b.date ? new Date(b.date).getTime() : 0;
      return dateB - dateA;
    }));

    message.success('Milestone added successfully');
    setIsAddMilestoneModalVisible(false);
    setMilestoneNameInput('');
    setMilestoneOffsetDirection(null);
    setMilestoneOffsetDays(null);
    setMilestoneReferenceDateType('signature');
    setMilestoneEndRuleDirection('after');
    setMilestoneEndRuleDays(150);
    setMilestoneEndRuleUnit('days');
    setMilestoneEndDateMode('duration');
    setMilestoneLinkedStageKeys([]);
    setMilestoneLinkedChecklistIds([]);
    setCompletionTargetType('stage');
  };

  const handleEditMilestoneSave = () => {
    if (!editingMilestone) return;

    const name = milestoneNameInput.trim();
    if (!name) {
      message.warning('Please enter a milestone name');
      return;
    }

    // Calculate start date from rules
    let calculatedStartDate: string | null = null;

    if (milestoneReferenceDateType === 'signature') {
      calculatedStartDate = project.startDate;
      if (milestoneOffsetDirection && milestoneOffsetDays != null) {
        const baseDate = dayjs(calculatedStartDate);
        calculatedStartDate = milestoneOffsetDirection === 'after'
          ? baseDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
          : baseDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
      }
    } else if (milestoneReferenceDateType === 'start-date') {
      const refDate = milestoneReferenceDateSource === 'planned'
        ? dayjs(project.startDate)
        : dayjs(project.startDate);
      if (milestoneOffsetDirection && milestoneOffsetDays != null) {
        calculatedStartDate = milestoneOffsetDirection === 'after'
          ? refDate.add(milestoneOffsetDays, 'day').format('YYYY-MM-DD')
          : refDate.subtract(milestoneOffsetDays, 'day').format('YYYY-MM-DD');
      } else {
        calculatedStartDate = refDate.format('YYYY-MM-DD');
      }
    }

    if (!calculatedStartDate) {
      calculatedStartDate = editingMilestone.date || project.startDate;
    }

    // Calculate end date from duration
    let endDate: string | undefined;
    if (milestoneEndDateMode === 'duration' && milestoneEndRuleDays != null && milestoneEndRuleDirection) {
      const startDate = dayjs(calculatedStartDate);
      const days = milestoneEndRuleUnit === 'days'
        ? milestoneEndRuleDays
        : milestoneEndRuleUnit === 'weeks'
          ? milestoneEndRuleDays * 7
          : milestoneEndRuleDays * 30;
      endDate = milestoneEndRuleDirection === 'after'
        ? startDate.add(days, 'day').format('YYYY-MM-DD')
        : startDate.subtract(days, 'day').format('YYYY-MM-DD');
    }

    // Build milestone rules object
    const rules: any = {
      dateType: milestoneReferenceDateType === 'signature' ? 'signature-date' : 'start-date',
      startDateSource: milestoneReferenceDateSource || 'actual',
      offsetDirection: milestoneOffsetDirection || undefined,
      offsetDays: milestoneOffsetDays || undefined,
      linkedStageKeys: milestoneLinkedStageKeys.length > 0 ? milestoneLinkedStageKeys : undefined,
      linkedSubStageIds: milestoneLinkedChecklistIds.length > 0 ? milestoneLinkedChecklistIds : undefined,
      duration: milestoneEndDateMode === 'duration' && milestoneEndRuleDays != null
        ? (milestoneEndRuleUnit === 'days'
          ? milestoneEndRuleDays
          : milestoneEndRuleUnit === 'weeks'
            ? milestoneEndRuleDays * 7
            : milestoneEndRuleDays * 30)
        : undefined,
    };

    // Update milestone
    setMilestoneData(prev => {
      const updated = prev.map(m => {
        if (m.id === editingMilestone.id) {
          return {
            ...m,
            name: name,
            condition: name,
            date: calculatedStartDate,
            changedAt: dayjs().format('YYYY-MM-DD'),
            changedBy: currentUserName,
            status: calculateMilestoneStatus({ date: calculatedStartDate }),
            ...rules,
            calculatedDate: calculatedStartDate,
            endDate: endDate,
          };
        }
        return m;
      });
      return updated;
    });

    message.success('Milestone updated successfully');
    setIsEditMilestoneModalVisible(false);
    setEditingMilestone(null);
    setMilestoneNameInput('');
    setMilestoneOffsetDirection(null);
    setMilestoneOffsetDays(null);
    setMilestoneReferenceDateType('signature');
    setMilestoneEndRuleDirection('after');
    setMilestoneEndRuleDays(150);
    setMilestoneEndRuleUnit('days');
    setMilestoneEndDateMode('duration');
    setMilestoneLinkedStageKeys([]);
    setMilestoneLinkedChecklistIds([]);
    setCompletionTargetType('stage');
  };

  // Initialize milestone data when modal opens
  useEffect(() => {
    if (isMilestoneModalVisible && project.milestoneHistory) {
      const dataWithStatus = project.milestoneHistory.map((m: any) => ({
        ...m,
        status: m.status || calculateMilestoneStatus(m),
        duration: m.duration || 30
      }));
      setMilestoneData([...dataWithStatus].sort((a, b) => {
        const dateA = a.date ? new Date(a.date).getTime() : 0;
        const dateB = b.date ? new Date(b.date).getTime() : 0;
        return dateB - dateA;
      }));
    }
  }, [isMilestoneModalVisible, project.milestoneHistory]);

  const handleTaskUpdate = (taskId: string | any, updates: Partial<Task>) => {
    // Check if it's an iris-gantt update object (might need transformation)
    const updatedTask = typeof taskId === 'object' ? taskId : { id: taskId, ...updates };
    const id = updatedTask.id;

    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        const newStart = updatedTask.start ? dayjs(updatedTask.start).format('YYYY-MM-DD') : task.startDate;
        const newEnd = updatedTask.end ? dayjs(updatedTask.end).format('YYYY-MM-DD') : task.dueDate;
        return {
          ...task,
          startDate: newStart,
          dueDate: newEnd,
          ...updates
        };
      }
      return task;
    }));
  };

  const handleTaskMove = (taskId: string, newStage: ProjectStage, newStatus?: string) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId ? { ...task, stage: newStage, status: newStatus || (task as any).status } : task
    ));
  };

  const handleKanbanTaskAdd = (stage: ProjectStage, task: Partial<Task>) => {
    const now = dayjs().format('YYYY-MM-DD');
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: task.title || '',
      description: task.description || '',
      assignee: task.assignee || '',
      stage: stage,
      priority: task.priority || 'medium',
      completed: false,
      dueDate: task.dueDate || now,
      createdAt: now,
      updatedAt: now
    };
    setTasks(prev => [...prev, newTask]);
  };

  const allAssignees = useMemo(() => {
    const unique = new Set<string>();
    tasks.forEach(t => {
      if (t.assignee) unique.add(t.assignee);
    });
    return Array.from(unique).sort();
  }, [tasks]);

  const allStatuses = useMemo(() => {
    const unique = new Set<string>();
    tasks.forEach(t => {
      const status = t.completed ? 'completed' : 'working'; // Simplified for draft
      unique.add(status);
    });
    return Array.from(unique);
  }, [tasks]);

  const allStages = useMemo(() => {
    return stageOrder;
  }, [stageOrder]);

  const handleLinkCreate = (link: any) => {
    const sourceTaskId = link.source;
    const targetTaskId = link.target;
    const typeMap: Record<string, string> = { '0': 'FS', '1': 'SS', '2': 'FF', '3': 'SF' };
    const type = (typeMap[link.type] || 'FS') as "FS" | "SS" | "FF" | "SF";

    setTasks(prev => prev.map(task => {
      if (task.id === sourceTaskId) {
        // Prevent duplicates
        const exists = task.dependencies?.some(d => d.taskId === targetTaskId);
        if (exists) return task;

        const newDeps = [...(task.dependencies || []), { taskId: targetTaskId, type }];
        return { ...task, dependencies: newDeps };
      }
      return task;
    }));
  };

  const handleLinkDelete = (linkId: string) => {
    const parts = linkId.split('-dep-');
    if (parts.length < 2) return;
    const taskId = parts[0];
    const depIndex = parseInt(parts[1], 10);

    setTasks(prev => prev.map(task => {
      if (task.id === taskId && task.dependencies) {
        const newDeps = [...task.dependencies];
        if (newDeps[depIndex]) {
          newDeps.splice(depIndex, 1);
          return { ...task, dependencies: newDeps };
        }
      }
      return task;
    }));
  };

  const handleActionClick = (key: string) => {
    switch (key) {
      case 'baseline':
        // Initialize temp start date with current confirmed start date when opening modal
        setTempBaselinePlannedStartDate(baselinePlannedStartDate);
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
    if (field === 'dsoContactName') {
      const contact = dsoContacts.find(c => c.name === value);
      if (contact) {
        setEditableData(prev => ({
          ...prev,
          dsoContactName: contact.name,
          dsoContactPhone: contact.phone,
          dsoContactEmail: contact.email
        }));
        return;
      }
    } else if (field === 'dsoContactPhone') {
      const contact = dsoContacts.find(c => c.phone === value);
      if (contact) {
        setEditableData(prev => ({
          ...prev,
          dsoContactName: contact.name,
          dsoContactPhone: contact.phone,
          dsoContactEmail: contact.email
        }));
        return;
      }
    } else if (field === 'dsoContactEmail') {
      const contact = dsoContacts.find(c => c.email === value);
      if (contact) {
        setEditableData(prev => ({
          ...prev,
          dsoContactName: contact.name,
          dsoContactPhone: contact.phone,
          dsoContactEmail: contact.email
        }));
        return;
      }
    }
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
    return tasks.filter(task => {
      // Keyword search
      if (filters.keyword) {
        const searchLower = filters.keyword.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(searchLower);
        const matchesDescription = task.description?.toLowerCase().includes(searchLower);
        const matchesAssignee = task.assignee?.toLowerCase().includes(searchLower);
        
        if (!matchesTitle && !matchesDescription && !matchesAssignee) {
          return false;
        }
      }

      // Stage filter
      if (filters.stage.length > 0 && !filters.stage.includes(task.stage)) {
        return false;
      }

      // Priority filter
      if (filters.priority.length > 0 && !filters.priority.includes(task.priority)) {
        return false;
      }

      // Status filter
      if (filters.status.length > 0) {
        const taskStatus = task.completed ? 'completed' : 'working';
        if (!filters.status.includes(taskStatus)) {
          return false;
        }
      }

      // Assignee filter
      if (filters.assignee.length > 0 && (!task.assignee || !filters.assignee.includes(task.assignee))) {
        return false;
      }

      return true;
    });
  }, [tasks, filters]);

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
          <Breadcrumb 
            style={{ color: '#666666' }} 
            items={[
              {
                title: (
                  <Button
                    type="text"
                    icon={<HomeOutlined style={{ color: '#666666' }} />}
                    onClick={() => navigate('/')}
                    style={{ padding: 0, height: 'auto', color: '#666666' }}
                  />
                )
              },
              {
                title: (
                  <Button
                    type="text"
                    onClick={() => navigate('/installation')}
                    style={{ padding: 0, height: 'auto', color: '#666666' }}
                  >
                    Installation
                  </Button>
                )
              },
              { title: project.name }
            ]} 
          />

          <Row justify="space-between" align="middle">
            <Col>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                <Title level={4} style={{ margin: 0, color: colors.text.primary }}>
                  {project.name}
                </Title>
                <Tag color="default" style={{ fontSize: '12px', padding: '2px 8px' }}>
                  Draft
                </Tag>
                {/* Search Bar - Integrated in header */}
                <div style={{ marginLeft: '24px', flex: 1, maxWidth: '300px' }}>
                  <Input
                    placeholder={t('Search for checklists')}
                    value={filters.keyword}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilters(prev => ({ ...prev, keyword: e.target.value }))}
                    style={{ width: '100%', maxWidth: 450, minWidth: 200 }}
                    size="middle"
                    allowClear
                    prefix={<FontAwesomeIcon icon={faSearch} style={{ color: '#8c8c8c', marginRight: '8px' }} />}
                  />
                </div>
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
                    icon={<FontAwesomeIcon icon={faChargingStation} style={{ fontSize: '16px' }} />}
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
                    onClick: ({ key }: { key: string }) => handleActionClick(key)
                  }}
                >
                  <Button icon={<FontAwesomeIcon icon={faCaretDown} />}>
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
              project={project as any}
              checklistsWithSignatureDate={[]}
            />
          </TabPane>
          <TabPane tab="Kanban" key="kanban">
            <KanbanView
              tasks={filteredTasks}
              tasksByStage={filteredTasksByStage}
              stageOrder={stageOrder}
              stageLabels={stageLabels}
              getStageColor={getStageColor}
              getPriorityColor={getPriorityColor}
              onTaskUpdate={handleTaskUpdate}
              onTaskMove={handleTaskMove}
              expandAll={expandAll}
              project={project}
              onTaskAdd={handleKanbanTaskAdd}
              searchKeyword={filters.keyword}
            />
          </TabPane>
          <TabPane tab="Timeline" key="gantt">
            <GanttView
              tasks={filteredTasks}
              project={project}
              stageLabels={stageLabels}
              getStageColor={getStageColor}
              isEditable={true}
              onTaskUpdate={handleTaskUpdate}
              onLinkCreate={handleLinkCreate}
              onLinkDelete={handleLinkDelete}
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

      {/* Filter Tags Display */}
      {(filters.stage.length > 0 || filters.assignee.length > 0 || filters.priority.length > 0 || filters.status.length > 0) && (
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
              <span style={{ fontWeight: 600 }}>Priority:</span> {priority}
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
              <span style={{ fontWeight: 600 }}>Status:</span> {status === 'completed' ? 'Completed' : 'Working'}
            </Tag>
          ))}
        </div>
      )}

      {/* Filter Modal */}
      <FilterModal
        visible={isFilterModalVisible}
        onClose={() => setIsFilterModalVisible(false)}
        filters={filters}
        onFiltersChange={setFilters}
        assignees={allAssignees}
        stages={allStages}
        statuses={allStatuses}
      />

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

      {/* Baseline Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ReloadOutlined style={{ color: '#E23151' }} />
            <span>Baseline Project - {project.name}</span>
          </div>
        }
        open={isRebaselineModalVisible}
        onCancel={() => {
          setIsRebaselineModalVisible(false);
          // Reset temp start date to confirmed start date when modal closes
          setTempBaselinePlannedStartDate(baselinePlannedStartDate);
        }}
        footer={null}
        width={700}
        centered={true}
        destroyOnHidden={true}
        styles={{ body: {
          padding: '16px 24px'
        } }}
      >
        {/* Counts Row */}
        <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap', marginBottom: '20px' }}>
          <Text style={{ fontSize: '13px', color: '#262626' }}>
            No. of Checklists: <span style={{ fontWeight: 600 }}>{filteredTasks.length}</span>
          </Text>
          <Text style={{ fontSize: '13px', color: '#262626' }}>
            No. of Milestones: <span style={{ fontWeight: 600 }}>{project.milestoneHistory?.length || 0}</span>
          </Text>
          <Text style={{ fontSize: '13px', color: '#262626', display: 'flex', alignItems: 'center', gap: '6px' }}>
            No. of Assignees: <span style={{ fontWeight: 600 }}>{project.team?.length || 0}</span>
            <Tooltip
              title={
                <div style={{ padding: '4px 0' }}>
                  <div style={{ fontWeight: 600, marginBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '4px' }}>Assignees</div>
                  {project.team?.map((member, idx) => (
                    <div key={idx} style={{ padding: '2px 0' }}>{member}</div>
                  )) || <div>No assignees</div>}
                </div>
              }
              placement="bottom"
            >
              <FontAwesomeIcon icon={faInfoCircle} style={{ color: '#666666', cursor: 'pointer', fontSize: '16px' }} />
            </Tooltip>
          </Text>
          <Text style={{ fontSize: '13px', color: '#262626', display: 'flex', alignItems: 'center', gap: '6px' }}>
            No. of Chargers: <span style={{ fontWeight: 600 }}>5</span>
            <Tooltip
              title={
                <div style={{ padding: '4px 0' }}>
                  <div style={{ fontWeight: 600, marginBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '4px' }}>Chargers</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: '4px 12px' }}>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>CPID:</span><span>CP-001</span>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>Serial:</span><span>SN-2024-001</span>
                  </div>
                  <div style={{ height: '8px' }} />
                  <div style={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: '4px 12px' }}>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>CPID:</span><span>CP-002</span>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>Serial:</span><span>SN-2024-002</span>
                  </div>
                  <div style={{ height: '8px' }} />
                  <div style={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: '4px 12px' }}>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>CPID:</span><span>CP-003</span>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>Serial:</span><span>SN-2024-003</span>
                  </div>
                  <div style={{ height: '8px' }} />
                  <div style={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: '4px 12px' }}>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>CPID:</span><span>CP-004</span>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>Serial:</span><span>SN-2024-004</span>
                  </div>
                  <div style={{ height: '8px' }} />
                  <div style={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: '4px 12px' }}>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>CPID:</span><span>CP-005</span>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>Serial:</span><span>SN-2024-005</span>
                  </div>
                </div>
              }
              placement="bottom"
            >
              <FontAwesomeIcon icon={faInfoCircle} style={{ color: '#666666', cursor: 'pointer', fontSize: '16px' }} />
            </Tooltip>
          </Text>
        </div>

        {/* Date Fields Row */}
        <div style={{ display: 'flex', gap: '16px' }}>
          {/* Planned Start Date */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
            <Text style={{ fontSize: '12px', color: '#666' }}>Planned Start Date <span style={{ color: '#ff4d4f' }}>*</span></Text>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <DatePicker
                value={tempBaselinePlannedStartDate ? dayjs(tempBaselinePlannedStartDate) : null}
                onChange={(date: any) => setTempBaselinePlannedStartDate(date ? date.format('YYYY-MM-DD') : '')}
                placeholder="Select date"
                style={{ flex: 1 }}
                format="D MMM YYYY"
              />
              <Button
                type="primary"
                icon={<FontAwesomeIcon icon={faCheck} style={{ fontSize: '12px' }} />}
                onClick={() => {
                  if (!tempBaselinePlannedStartDate) {
                    message.warning('Please select a start date first');
                    return;
                  }

                  // Confirm the start date
                  setBaselinePlannedStartDate(tempBaselinePlannedStartDate);

                  // Calculate end date based on original project duration
                  const originalStart = dayjs(mockProjectData.startDate || project.startDate);
                  const originalEnd = dayjs(mockProjectData.endDate || project.endDate);
                  const durationDays = originalEnd.diff(originalStart, 'day');

                  // Calculate new end date based on new start date and original duration
                  const newStartDate = dayjs(tempBaselinePlannedStartDate);
                  const newEndDate = newStartDate.add(durationDays, 'day');

                  setBaselinePlannedEndDate(newEndDate.format('YYYY-MM-DD'));
                  message.success('Start date confirmed. End date updated automatically.');
                }}
                disabled={!tempBaselinePlannedStartDate || tempBaselinePlannedStartDate === baselinePlannedStartDate}
                style={{
                  backgroundColor: tempBaselinePlannedStartDate && tempBaselinePlannedStartDate !== baselinePlannedStartDate ? '#52c41a' : '#d9d9d9',
                  borderColor: tempBaselinePlannedStartDate && tempBaselinePlannedStartDate !== baselinePlannedStartDate ? '#52c41a' : '#d9d9d9',
                  color: 'white',
                  minWidth: '32px',
                  width: '32px',
                  height: '32px',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              />
            </div>
          </div>

          {/* Planned End Date */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
            <Text style={{ fontSize: '12px', color: '#666' }}>Planned End Date <span style={{ color: '#ff4d4f' }}>*</span></Text>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <DatePicker
                value={baselinePlannedEndDate ? dayjs(baselinePlannedEndDate) : null}
                onChange={(date: any) => setBaselinePlannedEndDate(date ? date.format('YYYY-MM-DD') : '')}
                placeholder="Select date"
                style={{ flex: 1 }}
                format="D MMM YYYY"
              />
              {isEndDateChanged && (
                <Tooltip title="Reset to auto-calculated end date">
                  <Button
                    type="text"
                    icon={<ReloadOutlined style={{ fontSize: '12px', color: '#666' }} />}
                    onClick={() => {
                      if (!baselinePlannedStartDate) {
                        message.warning('Please confirm the start date first');
                        return;
                      }

                      // Calculate and set reset end date
                      const resetEndDate = dayjs(baselinePlannedStartDate).add(originalDurationDays, 'day');
                      setBaselinePlannedEndDate(resetEndDate.format('YYYY-MM-DD'));
                      message.success('End date reset to auto-calculated value');
                    }}
                    style={{
                      width: '32px',
                      height: '32px',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#f5f5f5',
                      borderRadius: '4px'
                    }}
                  />
                </Tooltip>
              )}
            </div>
          </div>
        </div>

        <div style={{
          display: 'flex',
          gap: '8px',
          justifyContent: 'flex-end',
          paddingTop: '16px',
          marginTop: '16px'
        }}>
          <Button
            onClick={() => {
              setIsRebaselineModalVisible(false);
              // Reset temp start date to confirmed start date when canceling
              setTempBaselinePlannedStartDate(baselinePlannedStartDate);
            }}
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
              if (!baselinePlannedStartDate) {
                message.error('Please select a planned start date');
                return;
              }
              if (!baselinePlannedEndDate) {
                message.error('Please select a planned end date');
                return;
              }
              message.success('Project baselined successfully!');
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
            Baseline Project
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
        destroyOnHidden={true}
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


      {/* Attachment Modal */}
      <AttachmentModal
        visible={isAttachmentModalVisible}
        onClose={() => setIsAttachmentModalVisible(false)}
        attachments={[]}
      />

      {/* Milestone Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FlagFilled style={{ color: '#1890ff' }} />
            <span>Milestone</span>
          </div>
        }
        open={isMilestoneModalVisible}
        onCancel={() => {
          setIsMilestoneModalVisible(false);
        }}
        footer={null}
        width={1000}
      >
        <div style={{ padding: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddMilestoneClick}
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                fontSize: '12px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              Add Milestone
            </Button>
          </div>
          <Table
            dataSource={milestoneData}
            columns={[
              {
                title: '#',
                key: 'sno',
                width: 60,
                render: (_: any, __: any, index: number) => (
                  <Text style={{ fontSize: '12px', color: '#262626' }}>
                    {index + 1}
                  </Text>
                )
              },
              {
                title: 'Milestone',
                dataIndex: 'condition',
                key: 'condition',
                render: (text: string) => (
                  <Text style={{ fontSize: '12px', color: '#262626' }}>
                    {text}
                  </Text>
                )
              },
              {
                title: 'Status',
                key: 'status',
                width: 100,
                render: (_: any, record: any) => {
                  const status = record.status || calculateMilestoneStatus(record);
                  const statusConfig: Record<string, { backgroundColor: string; color: string; borderColor: string; text: string }> = {
                    'completed': {
                      backgroundColor: '#f6ffed',
                      color: '#52c41a',
                      borderColor: '#52c41a',
                      text: 'Completed'
                    },
                    'delayed': {
                      backgroundColor: '#fff2f0',
                      color: '#ff4d4f',
                      borderColor: '#ff4d4f',
                      text: 'Delayed'
                    }
                  };
                  const config = statusConfig[status] || statusConfig.delayed;
                  return (
                    <Tag
                      style={{
                        backgroundColor: config.backgroundColor,
                        color: config.color,
                        borderColor: config.borderColor,
                        border: `1px solid ${config.borderColor}`,
                        fontSize: '12px',
                        fontWeight: 400,
                        padding: '3px 10px',
                        borderRadius: '4px',
                        lineHeight: '18px',
                        height: '24px',
                        margin: 0
                      }}
                    >
                      {config.text}
                    </Tag>
                  );
                }
              },
              {
                title: 'Completion Date',
                dataIndex: 'date',
                key: 'date',
                width: 150,
                render: (_: string, record: any) => (
                  <Text style={{ fontSize: '12px', color: '#262626' }}>
                    {record.date ? dayjs(record.date).format('D MMM YYYY') : '-'}
                  </Text>
                )
              },
              {
                title: 'Duration',
                key: 'duration',
                width: 120,
                render: (_: any, record: any) => {
                  let totalDays = record.duration || 30;
                  if (!record.duration && record.endDate && record.date) {
                    const startDate = dayjs(record.date);
                    const endDate = dayjs(record.endDate);
                    totalDays = endDate.diff(startDate, 'day');
                  }
                  let currentDays = 0;
                  if (record.date) {
                    const startDate = dayjs(record.date);
                    const today = dayjs();
                    const elapsedDays = today.diff(startDate, 'day');
                    currentDays = Math.min(Math.max(0, elapsedDays), totalDays);
                  }
                  return (
                    <Text style={{ fontSize: '12px', color: '#262626' }}>
                      {currentDays}/{totalDays} days
                    </Text>
                  );
                }
              },
              {
                title: 'Updated By',
                dataIndex: 'changedBy',
                key: 'changedBy',
                width: 120,
                render: (_: string, record: any) => (
                  record.date ? (
                    <Text style={{ fontSize: '12px', color: '#262626' }}>
                      {record.changedBy}
                    </Text>
                  ) : null
                )
              },
              {
                title: 'Actions',
                key: 'actions',
                width: 120,
                render: (_: any, record: any) => (
                  <Space size="small">
                    <Button
                      type="text"
                      size="small"
                      icon={<FontAwesomeIcon icon={faEdit} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        const milestone = milestoneData.find(m => m.id === record.id);
                        if (milestone) {
                          setEditingMilestone(milestone);
                          setMilestoneNameInput(milestone.condition || milestone.name || '');
                          if (milestone.dateType === 'signature-date') {
                            setMilestoneReferenceDateType('signature');
                            setMilestoneReferenceDateSource(null);
                          } else if (milestone.dateType === 'start-date') {
                            setMilestoneReferenceDateType('start-date');
                            setMilestoneReferenceDateSource(milestone.startDateSource || 'actual');
                          } else {
                            setMilestoneReferenceDateType('signature');
                            setMilestoneReferenceDateSource(null);
                          }
                          setMilestoneOffsetDirection(milestone.offsetDirection || null);
                          setMilestoneOffsetDays(milestone.offsetDays || null);
                          if (milestone.duration) {
                            setMilestoneEndDateMode('duration');
                            setMilestoneEndRuleDays(milestone.duration);
                            setMilestoneEndRuleUnit('days');
                            setMilestoneEndRuleDirection('after');
                          } else {
                            setMilestoneEndDateMode('duration');
                            setMilestoneEndRuleDays(150);
                            setMilestoneEndRuleUnit('days');
                            setMilestoneEndRuleDirection('after');
                          }
                          setMilestoneLinkedStageKeys(milestone.linkedStageKeys || []);
                          setMilestoneLinkedChecklistIds(milestone.linkedSubStageIds || []);
                          setCompletionTargetType(
                            milestone.linkedSubStageIds?.length ? 'checklist' :
                              milestone.linkedStageKeys?.length ? 'stage' : 'stage'
                          );
                          setIsEditMilestoneModalVisible(true);
                        }
                      }}
                      title="Edit milestone"
                    />
                    <Button
                      type="text"
                      danger
                      size="small"
                      icon={<FontAwesomeIcon icon={faTrash} />}
                      onClick={() => handleMilestoneDelete(record.id)}
                      title="Delete"
                    />
                  </Space>
                )
              }
            ]}
            pagination={false}
            size="small"
            rowKey="id"
            style={{ marginTop: '8px' }}
          />
        </div>
      </Modal>

      {/* Add Milestone Modal - Declarative Sentence Style */}
      <Modal
        title="Add Milestone"
        open={isAddMilestoneModalVisible}
        onCancel={() => {
          setIsAddMilestoneModalVisible(false);
          setMilestoneNameInput('');
          setMilestoneOffsetDirection(null);
          setMilestoneOffsetDays(null);
          setMilestoneReferenceDateType('signature');
          setMilestoneEndRuleDirection('after');
          setMilestoneEndRuleDays(150);
          setMilestoneEndRuleUnit('days');
          setMilestoneEndDateMode('duration');
          setMilestoneLinkedStageKeys([]);
          setMilestoneLinkedChecklistIds([]);
          setCompletionTargetType('stage');
        }}
        onOk={handleAddMilestoneSave}
        okText="Save"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        width={820}
        centered
        destroyOnHidden
      >
        <div style={{ marginTop: 8 }}>
          <Typography.Paragraph style={{ fontSize: 16, lineHeight: 1.9, marginBottom: 0 }}>
            <Button
              type="link"
              size="small"
              onClick={() => setIsMilestoneNameModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {milestoneNameInput || 'Milestone name'}
            </Button>
            {' milestone starts '}
            <Button
              type="link"
              size="small"
              onClick={() => setIsStartRuleModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (!milestoneOffsetDirection || milestoneOffsetDays == null) return 'exactly'
                const days = milestoneOffsetDays
                const directionLabel =
                  milestoneOffsetDirection === 'after' ? 'after' : 'before'
                return `${directionLabel} ${days} day${days === 1 ? '' : 's'}`
              })()}
            </Button>
            {' '}
            <Button
              type="link"
              size="small"
              onClick={() => setIsStartReferenceModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (milestoneReferenceDateType === 'signature') {
                  return 'on project signature date'
                }
                const sourceLabel = milestoneReferenceDateSource === 'planned' ? 'planned' : 'actual'
                if (milestoneReferenceDateType === 'start-date') {
                  return `on project ${sourceLabel} start date`
                }
                return 'on project signature date'
              })()}
            </Button>
            {' and ends '}
            <Button
              type="link"
              size="small"
              onClick={() => setIsEndDateModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (milestoneEndDateMode === 'duration') {
                  if (!milestoneEndRuleDirection || milestoneEndRuleDays == null) return 'exactly from start'
                  const value = milestoneEndRuleDays
                  const directionLabel =
                    milestoneEndRuleDirection === 'after' ? 'after' : 'before'
                  const unitLabel = milestoneEndRuleUnit === 'days'
                    ? `day${value === 1 ? '' : 's'}`
                    : milestoneEndRuleUnit === 'weeks'
                      ? `week${value === 1 ? '' : 's'}`
                      : `month${value === 1 ? '' : 's'}`
                  return `${directionLabel} ${value} ${unitLabel} from start`
                }
                return 'exactly from start'
              })()}
            </Button>
            {'.'}
            <div style={{ marginTop: 12 }}>
              {'The milestone is considered to be completed when '}
              <Button
                type="link"
                size="small"
                onClick={() => setIsCompletionTargetModalOpen(true)}
                style={{
                  padding: '0 6px',
                  height: 'auto',
                  fontSize: 16,
                  color: colors.primary.main,
                  fontWeight: 500,
                  backgroundColor: '#f5f5f5',
                  borderRadius: 4
                }}
              >
                {(() => {
                  if (completionTargetType === 'project') {
                    return 'project (project)'
                  }
                  if (milestoneLinkedChecklistIds.length > 0) {
                    return 'checklist (checklist)'
                  }
                  if (milestoneLinkedStageKeys.length > 0) {
                    const stage = stageOrder.find(key => milestoneLinkedStageKeys.includes(key))
                    return `${stage ? stageLabels[stage] : 'stage'} (stage)`
                  }
                  return 'site survey (stage/checklist)'
                })()}
              </Button>
              {' is completed.'}
            </div>
          </Typography.Paragraph>
        </div>
      </Modal>

      {/* Milestone Name Modal */}
      <Modal
        title="Milestone Name"
        open={isMilestoneNameModalOpen}
        onCancel={() => setIsMilestoneNameModalOpen(false)}
        onOk={() => {
          setIsMilestoneNameModalOpen(false);
        }}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={400}
        destroyOnHidden
      >
        <div style={{ marginTop: 8 }}>
          <Input
            value={milestoneNameInput}
            placeholder="Enter milestone name"
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMilestoneNameInput(e.target.value)}
            onPressEnter={() => {
              setIsMilestoneNameModalOpen(false);
            }}
            autoFocus
          />
        </div>
      </Modal>

      {/* Start Rule Modal */}
      <Modal
        title="Start Rule"
        open={isStartRuleModalOpen}
        onCancel={() => setIsStartRuleModalOpen(false)}
        onOk={() => setIsStartRuleModalOpen(false)}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={400}
        destroyOnHidden
      >
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              When should the milestone start?
            </Text>
            <Radio.Group
              value={
                !milestoneOffsetDirection || milestoneOffsetDays == null
                  ? 'exactly'
                  : milestoneOffsetDirection
              }
              onChange={(e) => {
                const nextRule = e.target.value as 'exactly' | 'before' | 'after'
                if (nextRule === 'exactly') {
                  setMilestoneOffsetDirection(null)
                  setMilestoneOffsetDays(null)
                } else {
                  setMilestoneOffsetDirection(nextRule)
                  if (milestoneOffsetDays == null) setMilestoneOffsetDays(150)
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <Radio value="exactly" style={{ fontSize: 14 }}>
                Exactly
              </Radio>
              <Radio value="before" style={{ fontSize: 14 }}>
                Before
              </Radio>
              <Radio value="after" style={{ fontSize: 14 }}>
                After
              </Radio>
            </Radio.Group>
            {milestoneOffsetDirection && (
              <div style={{ marginTop: 16 }}>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  How many days?
                </Text>
                <InputNumber
                  min={0}
                  placeholder="Days"
                  value={milestoneOffsetDays ?? undefined}
                  onChange={(value) =>
                    setMilestoneOffsetDays(typeof value === 'number' ? value : null)
                  }
                  style={{ width: '100%' }}
                />
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Start Reference Date Modal */}
      <Modal
        title="Start Reference Date"
        open={isStartReferenceModalOpen}
        onCancel={() => setIsStartReferenceModalOpen(false)}
        onOk={() => setIsStartReferenceModalOpen(false)}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={500}
        destroyOnHidden
      >
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              Which date should this be based on?
            </Text>
            <Select
              showSearch
              placeholder="Select date type"
              value={
                milestoneReferenceDateType === 'signature'
                  ? 'signature'
                  : milestoneReferenceDateType === 'start-date'
                    ? `start-date-${milestoneReferenceDateSource || 'actual'}`
                    : undefined
              }
              onChange={(value) => {
                if (value === 'signature') {
                  setMilestoneReferenceDateType('signature')
                  setMilestoneReferenceDateSource(null)
                } else {
                  const parts = value.split('-')
                  const source = parts[parts.length - 1]
                  const dateSource = source === 'planned' ? 'planned' : 'actual'
                  const typePart = parts.slice(0, -1).join('-')

                  if (typePart === 'start-date') {
                    setMilestoneReferenceDateType('start-date')
                    setMilestoneReferenceDateSource(dateSource)
                  }
                }
              }}
              style={{ width: '100%' }}
              optionFilterProp="label"
            >
              <Select.Option value="signature" label="Project signature date">
                Project signature date
              </Select.Option>
              <Select.OptGroup label="Project start date">
                <Select.Option value="start-date-planned" label="Project start date - Planned">
                  Project start date - Planned
                </Select.Option>
                <Select.Option value="start-date-actual" label="Project start date - Actual">
                  Project start date - Actual
                </Select.Option>
              </Select.OptGroup>
            </Select>
          </div>
        </div>
      </Modal>

      {/* End Date Configuration Modal */}
      <Modal
        title="Configure End Date"
        open={isEndDateModalOpen}
        onCancel={() => setIsEndDateModalOpen(false)}
        onOk={() => setIsEndDateModalOpen(false)}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={600}
        destroyOnHidden
      >
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              How should the end date be determined?
            </Text>
            <Radio.Group
              value={milestoneEndDateMode}
              onChange={(e) => {
                const mode = e.target.value as 'duration' | 'date-reference'
                setMilestoneEndDateMode(mode)
                if (mode === 'duration') {
                  if (!milestoneEndRuleDirection) {
                    setMilestoneEndRuleDirection('after')
                    setMilestoneEndRuleDays(150)
                  }
                  setMilestoneEndRuleUnit('days')
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <Radio value="duration" style={{ fontSize: 14 }}>
                Duration from start date
              </Radio>
              <Radio value="date-reference" style={{ fontSize: 14 }}>
                Based on project/checklist/stage date
              </Radio>
            </Radio.Group>
          </div>

          {milestoneEndDateMode === 'duration' && (
            <>
              <div>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  How many?
                </Text>
                <InputNumber
                  min={0}
                  placeholder="Number"
                  value={milestoneEndRuleDays ?? undefined}
                  onChange={(value) => {
                    setMilestoneEndRuleDays(typeof value === 'number' ? value : null)
                    if (typeof value === 'number' && !milestoneEndRuleDirection) {
                      setMilestoneEndRuleDirection('after')
                    }
                  }}
                  style={{ width: '100%', marginBottom: 16 }}
                />
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  Unit
                </Text>
                <Radio.Group
                  value={milestoneEndRuleUnit}
                  onChange={(e) => setMilestoneEndRuleUnit(e.target.value)}
                  style={{ display: 'flex', gap: 16 }}
                >
                  <Radio value="days" style={{ fontSize: 14 }}>
                    Days
                  </Radio>
                  <Radio value="weeks" style={{ fontSize: 14 }}>
                    Weeks
                  </Radio>
                  <Radio value="months" style={{ fontSize: 14 }}>
                    Months
                  </Radio>
                </Radio.Group>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Completion Target Modal */}
      <Modal
        title="Completion Target"
        open={isCompletionTargetModalOpen}
        onCancel={() => setIsCompletionTargetModalOpen(false)}
        onOk={() => setIsCompletionTargetModalOpen(false)}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={500}
        destroyOnHidden
      >
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              What should trigger milestone completion?
            </Text>
            <Radio.Group
              value={completionTargetType}
              onChange={(e) => {
                const type = e.target.value as 'checklist' | 'stage' | 'project'
                setCompletionTargetType(type)
                if (type === 'project') {
                  setMilestoneLinkedStageKeys([])
                  setMilestoneLinkedChecklistIds([])
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <Radio value="project" style={{ fontSize: 14 }}>
                Project completion
              </Radio>
              <Radio value="stage" style={{ fontSize: 14 }}>
                Stage completion
              </Radio>
              <Radio value="checklist" style={{ fontSize: 14 }}>
                Checklist completion
              </Radio>
            </Radio.Group>
          </div>

          {completionTargetType === 'stage' && (
            <div>
              <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                Select stages
              </Text>
              {stageOrder.map(stageKey => (
                <div key={stageKey} style={{ marginBottom: 4 }}>
                  <Checkbox
                    checked={milestoneLinkedStageKeys.includes(stageKey)}
                    onChange={() => {
                      const exists = milestoneLinkedStageKeys.includes(stageKey)
                      if (exists) {
                        setMilestoneLinkedStageKeys(prev => prev.filter(key => key !== stageKey))
                      } else {
                        setMilestoneLinkedStageKeys(prev => [...prev, stageKey])
                      }
                    }}
                    style={{ fontSize: 14 }}
                  >
                    {stageLabels[stageKey]}
                  </Checkbox>
                </div>
              ))}
            </div>
          )}

          {completionTargetType === 'checklist' && (
            <div>
              <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                Select checklists
              </Text>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Checklist selection will be available when project has checklists configured.
              </Text>
            </div>
          )}
        </div>
      </Modal>

      {/* Edit Milestone Modal - Declarative Sentence Style */}
      <Modal
        title="Edit Milestone"
        open={isEditMilestoneModalVisible}
        onCancel={() => {
          setIsEditMilestoneModalVisible(false);
          setEditingMilestone(null);
          setMilestoneNameInput('');
          setMilestoneOffsetDirection(null);
          setMilestoneOffsetDays(null);
          setMilestoneReferenceDateType('signature');
          setMilestoneEndRuleDirection('after');
          setMilestoneEndRuleDays(150);
          setMilestoneEndRuleUnit('days');
          setMilestoneEndDateMode('duration');
          setMilestoneLinkedStageKeys([]);
          setMilestoneLinkedChecklistIds([]);
          setCompletionTargetType('stage');
        }}
        onOk={handleEditMilestoneSave}
        okText="Save"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        width={820}
        centered
        destroyOnHidden
      >
        <div style={{ marginTop: 8 }}>
          <Typography.Paragraph style={{ fontSize: 16, lineHeight: 1.9, marginBottom: 0 }}>
            <Button
              type="link"
              size="small"
              onClick={() => setIsMilestoneNameModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {milestoneNameInput || 'Milestone name'}
            </Button>
            {' milestone starts '}
            <Button
              type="link"
              size="small"
              onClick={() => setIsStartRuleModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (!milestoneOffsetDirection || milestoneOffsetDays == null) return 'exactly'
                const days = milestoneOffsetDays
                const directionLabel =
                  milestoneOffsetDirection === 'after' ? 'after' : 'before'
                return `${directionLabel} ${days} day${days === 1 ? '' : 's'}`
              })()}
            </Button>
            {' '}
            <Button
              type="link"
              size="small"
              onClick={() => setIsStartReferenceModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (milestoneReferenceDateType === 'signature') {
                  return 'on project signature date'
                }
                const sourceLabel = milestoneReferenceDateSource === 'planned' ? 'planned' : 'actual'
                if (milestoneReferenceDateType === 'start-date') {
                  return `on project ${sourceLabel} start date`
                }
                return 'on project signature date'
              })()}
            </Button>
            {' and ends '}
            <Button
              type="link"
              size="small"
              onClick={() => setIsEndDateModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (milestoneEndDateMode === 'duration') {
                  if (!milestoneEndRuleDirection || milestoneEndRuleDays == null) return 'exactly from start'
                  const value = milestoneEndRuleDays
                  const directionLabel =
                    milestoneEndRuleDirection === 'after' ? 'after' : 'before'
                  const unitLabel = milestoneEndRuleUnit === 'days'
                    ? `day${value === 1 ? '' : 's'}`
                    : milestoneEndRuleUnit === 'weeks'
                      ? `week${value === 1 ? '' : 's'}`
                      : `month${value === 1 ? '' : 's'}`
                  return `${directionLabel} ${value} ${unitLabel} from start`
                }
                return 'exactly from start'
              })()}
            </Button>
            {'.'}
            <div style={{ marginTop: 12 }}>
              {'The milestone is considered to be completed when '}
              <Button
                type="link"
                size="small"
                onClick={() => setIsCompletionTargetModalOpen(true)}
                style={{
                  padding: '0 6px',
                  height: 'auto',
                  fontSize: 16,
                  color: colors.primary.main,
                  fontWeight: 500,
                  backgroundColor: '#f5f5f5',
                  borderRadius: 4
                }}
              >
                {(() => {
                  if (completionTargetType === 'project') {
                    return 'project (project)'
                  }
                  if (milestoneLinkedChecklistIds.length > 0) {
                    return 'checklist (checklist)'
                  }
                  if (milestoneLinkedStageKeys.length > 0) {
                    const stage = stageOrder.find(key => milestoneLinkedStageKeys.includes(key))
                    return `${stage ? stageLabels[stage] : 'stage'} (stage)`
                  }
                  return 'site survey (stage/checklist)'
                })()}
              </Button>
              {' is completed.'}
            </div>
          </Typography.Paragraph>
        </div>
      </Modal>

    </div>
  );
};

export default DraftProjectDetail;
