import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Card,
  Space,
  Typography,
  Button,
  message,
  Form,
  Modal,
  Input,
  Select,
  DatePicker,
  Radio,
  Divider,
  Row,
  Col,
  Dropdown,
  Checkbox,
  Collapse,
  Tooltip,
  Table,
  InputNumber,
  Tag,
  Popover
} from 'antd';
import DependencyPopoverContent from '../../../components/DependencyPopoverContent';
import DateChangeConfirmationModal from '../../../components/DateChangeConfirmationModal';
import {
  validateDateRange,
  analyzeDependencyImpact,
  analyzeProjectDateImpact,
  calculateStageDates,
  type ChecklistDates,
  type DependencyImpact,
  type ProjectDateImpact
} from '../../../utils/dependencyUtils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faBan, faCalendar, faChevronDown, faGripVertical, faFlag, faImage, faInbox, faCircleCheck } from '@fortawesome/free-solid-svg-icons';
import { CalendarOutlined } from '@ant-design/icons';
import { Task, ProjectStage } from '../ProjectDetail';
import { mockChecklists, Checklist } from '../data/mockData';
import dayjs from 'dayjs';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  useDroppable
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import DragPreview from '../../../components/DragPreview/DragPreview';
import { colors } from '../../../styles/theme';
import './DraftListView.css';

const { Text, Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const { Panel } = Collapse;

interface KPITargetItem {
  id: string;
  name: string;
  targetDays?: number;
}

interface MilestoneItem {
  id: string;
  name: string;
}

interface DraftListViewProps {
  tasks: Task[];
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  project?: {
    signatureDate?: string;
  };
  checklistsWithSignatureDate?: Array<{
    id: string;
    startDateType?: 'signature-date' | 'project-date';
  }>;
}

interface ChecklistData {
  id: string;
  title: string;
  tasks: Task[];
  dateRange: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null;
  assignees: string[];
  approvers: string[];
  isMilestoneChecklist?: boolean;
  isNew?: boolean;
  ruleType?: 'date' | 'dependency';
  dependencies?: { targetId: string; type: string; lag?: number }[];
  endDateDays?: number;
  notApplicable?: boolean;
}

const DraftListView: React.FC<DraftListViewProps> = ({
  tasks,
  stageLabels,
  getStageColor,
  getPriorityColor,
  onTaskUpdate,
  project,
  checklistsWithSignatureDate = []
}) => {
  const [isWorklistModalVisible, setIsWorklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null);
  const [showAddChecklist, setShowAddChecklist] = useState(false);
  const [checklistItems, setChecklistItems] = useState<Array<{
    id: string;
    assignee: string;
    dataType: string;
    taskName: string;
  }>>([]);
  const [newChecklistItem, setNewChecklistItem] = useState({
    assignee: '',
    dataType: 'string',
    taskName: ''
  });
  const [isAddItemModalVisible, setIsAddItemModalVisible] = useState(false);
  const [addItemForm] = Form.useForm();
  const [newChecklistItemForm, setNewChecklistItemForm] = useState({
    label: '',
    type: 'string',
    required: false,
    placeholder: '',
    description: '',
    options: ''
  });
  const [showAddTaskForm, setShowAddTaskForm] = useState<Record<ProjectStage, boolean>>({
    'technical-site-survey': false,
    'preliminary-quotation': false,
    'executive-design': false,
    'quotation': false,
    'permitting': false,
    'installation-planning': false,
    'installation': false,
    'grid-connection-waiting': false,
    'commissioning': false
  });
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignee: '',
    dataType: 'text'
  });

  // Checklist state - similar to Template Builder
  const [checklists, setChecklists] = useState<Record<ProjectStage, ChecklistData[]>>({
    'technical-site-survey': [],
    'preliminary-quotation': [],
    'executive-design': [],
    'quotation': [],
    'permitting': [],
    'installation-planning': [],
    'installation': [],
    'grid-connection-waiting': [],
    'commissioning': []
  });

  const [stageNotApplicable, setStageNotApplicable] = useState<Record<ProjectStage, boolean>>({
    'technical-site-survey': false,
    'preliminary-quotation': false,
    'executive-design': false,
    'quotation': false,
    'permitting': false,
    'installation-planning': false,
    'installation': false,
    'grid-connection-waiting': false,
    'commissioning': false
  });

  const handleToggleStageNotApplicable = (stage: ProjectStage) => {
    setStageNotApplicable(prev => ({
      ...prev,
      [stage]: !prev[stage]
    }));
  };
  const [expandedChecklists, setExpandedChecklists] = useState<string[]>([]);
  const [checklistTitles, setChecklistTitles] = useState<Record<string, string>>({});
  const [activeChecklistId, setActiveChecklistId] = useState<string | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  // Date change confirmation modal state
  const [dateChangeModalVisible, setDateChangeModalVisible] = useState(false);
  const [pendingDateChange, setPendingDateChange] = useState<{
    checklistId: string;
    newStartDate: string;
    newEndDate: string;
    dependencyImpacts: DependencyImpact[];
    projectDateImpact?: ProjectDateImpact;
  } | null>(null);

  // KPI Target and Milestone state
  const KPI_MASTER_DATA: Record<string, { startMilestoneName: string; endMilestoneName: string }> = {
    'kpi-1': {
      startMilestoneName: 'Project Start',
      endMilestoneName: 'Permits approved'
    },
    'kpi-2': {
      startMilestoneName: 'Installation completed',
      endMilestoneName: 'Go-live'
    },
    'kpi-3': {
      startMilestoneName: 'Project Start',
      endMilestoneName: 'Go-live'
    }
  };

  const [kpiTargets, setKpiTargets] = useState<KPITargetItem[]>([
    { id: 'kpi-1', name: 'Time to ground', targetDays: 30 },
    { id: 'kpi-2', name: 'Awaiting connection', targetDays: 45 },
    { id: 'kpi-3', name: 'Time to market', targetDays: 90 }
  ]);
  const [milestones, setMilestones] = useState<MilestoneItem[]>([]);
  const [milestoneChecklistMap, setMilestoneChecklistMap] = useState<Record<string, string>>({});

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleTaskToggle = (taskId: string, completed: boolean) => {
    onTaskUpdate(taskId, { completed });
  };

  const reorderChecklistsByApplicability = (stageChecklists: ChecklistData[]) => {
    const applicable = stageChecklists.filter(c => !c.notApplicable);
    const nonApplicable = stageChecklists.filter(c => c.notApplicable);
    return [...applicable, ...nonApplicable];
  };

  const reorderTasksByApplicability = (checklistTasks: Task[]) => {
    const applicable = checklistTasks.filter(task => !(task as any).notApplicable);
    const nonApplicable = checklistTasks.filter(task => Boolean((task as any).notApplicable));
    return [...applicable, ...nonApplicable];
  };

  const handleToggleChecklistNotApplicable = (stage: ProjectStage, checklistId: string) => {
    setChecklists(prev => {
      const updatedStageChecklists = prev[stage].map(checklist =>
        checklist.id === checklistId
          ? { ...checklist, notApplicable: !checklist.notApplicable }
          : checklist
      );

      return {
        ...prev,
        [stage]: reorderChecklistsByApplicability(updatedStageChecklists)
      };
    });
  };

  const handleToggleTaskNotApplicable = (stage: ProjectStage, checklistId: string, taskId: string) => {
    setChecklists(prev => {
      const updatedStageChecklists = prev[stage].map(checklist => {
        if (checklist.id !== checklistId) return checklist;

        const updatedTasks = checklist.tasks.map(task =>
          task.id === taskId
            ? { ...task, notApplicable: !(task as any).notApplicable } as Task
            : task
        );

        return {
          ...checklist,
          tasks: reorderTasksByApplicability(updatedTasks)
        };
      });

      return {
        ...prev,
        [stage]: updatedStageChecklists
      };
    });
  };

  const handleAddNewChecklistItem = () => {
    setIsAddItemModalVisible(true);
  };

  const handleAddChecklistItem = async () => {
    try {
      const values = await addItemForm.validateFields();

      const newItem = {
        id: `item-${Date.now()}`,
        label: values.label,
        type: values.type,
        required: values.required,
        placeholder: values.placeholder || '',
        description: values.description || '',
        options: values.type === 'select' ? values.options?.split(',').map((opt: string) => opt.trim()) : undefined
      };

      message.success('New checklist item added successfully!');
      setIsAddItemModalVisible(false);
      addItemForm.resetFields();
    } catch (error) {
      message.error('Please fill in all required fields');
    }
  };

  const handleCancelAddChecklistItem = () => {
    setIsAddItemModalVisible(false);
    addItemForm.resetFields();
  };

  const handleAddTask = (stage: ProjectStage) => {
    setShowAddTaskForm(prev => ({ ...prev, [stage]: true }));
    setNewTask({
      title: '',
      description: '',
      assignee: '',
      dataType: 'text'
    });
  };

  const handleAddTaskToChecklist = (stage: ProjectStage, checklistId: string) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: 'New Task',
      description: '',
      assignee: '',
      stage: stage,
      dueDate: new Date().toISOString(),
      completed: false,
      priority: 'medium' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setChecklists(prev => ({
      ...prev,
      [stage]: prev[stage].map(checklist =>
        checklist.id === checklistId
          ? { ...checklist, tasks: [...checklist.tasks, newTask] }
          : checklist
      )
    }));

    message.success('New task added successfully!');
  };

  const handleSaveNewTask = (stage: ProjectStage) => {
    if (!newTask.title.trim()) {
      message.error('Please enter a task title');
      return;
    }

    const newTaskItem = {
      id: `task-${Date.now()}`,
      title: newTask.title,
      description: newTask.description,
      assignee: newTask.assignee,
      dataType: newTask.dataType,
      stage: stage,
      dueDate: new Date().toISOString(),
      completed: false
    };

    message.success(`New task "${newTask.title}" added to ${stageLabels[stage]}!`);

    setShowAddTaskForm(prev => ({ ...prev, [stage]: false }));
    setNewTask({
      title: '',
      description: '',
      assignee: '',
      dataType: 'text'
    });
  };

  const handleCancelAddTask = (stage: ProjectStage) => {
    setShowAddTaskForm(prev => ({ ...prev, [stage]: false }));
    setNewTask({
      title: '',
      description: '',
      assignee: '',
      dataType: 'text'
    });
  };

  const formatDate = (dateString: string) => {
    return dayjs(dateString).format('D MMM YYYY');
  };

  // Group tasks by stage
  const tasksByStage = tasks.reduce((acc, task) => {
    if (!acc[task.stage]) {
      acc[task.stage] = [];
    }
    acc[task.stage].push(task);
    return acc;
  }, {} as Record<ProjectStage, Task[]>);

  // Initialize checklists from tasks if not already set
  useEffect(() => {
    setChecklists(prev => {
      const newChecklists: Record<ProjectStage, ChecklistData[]> = {
        'technical-site-survey': [],
        'preliminary-quotation': [],
        'executive-design': [],
        'quotation': [],
        'permitting': [],
        'installation-planning': [],
        'installation': [],
        'grid-connection-waiting': [],
        'commissioning': []
      };

      let hasChanges = false;
      Object.entries(tasksByStage).forEach(([stage, stageTasks]) => {
        const stageKey = stage as ProjectStage;
        if (stageTasks.length > 0 && prev[stageKey].length === 0) {
          // Create a default checklist for this stage
          const defaultChecklistId = `checklist-${stage}-default`;
          const [startDate, endDate] = getStageDateRange(stageKey);
          newChecklists[stageKey] = [{
            id: defaultChecklistId,
            title: 'Default Checklist',
            tasks: stageTasks,
            dateRange: [startDate, endDate],
            assignees: [],
            approvers: []
          }];
          setChecklistTitles(prevTitles => ({ ...prevTitles, [defaultChecklistId]: 'Default Checklist' }));
          setExpandedChecklists(prevExpanded => {
            if (!prevExpanded.includes(defaultChecklistId)) {
              return [...prevExpanded, defaultChecklistId];
            }
            return prevExpanded;
          });
          hasChanges = true;
        } else {
          // Ensure existing checklists have dateRange and assignees
          newChecklists[stageKey] = prev[stageKey].map(c => ({
            ...c,
            dateRange: c.dateRange ?? null,
            assignees: c.assignees ?? [],
            approvers: c.approvers ?? []
          }));
        }
      });

      return hasChanges ? newChecklists : prev;
    });
  }, [tasks.length]); // Only run when number of tasks changes

  // Handle adding a new checklist to a stage
  const handleAddChecklist = (stage: ProjectStage) => {
    const newChecklistId = `checklist-${stage}-${Date.now()}`;
    const [startDate, endDate] = getStageDateRange(stage);
    const newChecklist = {
      id: newChecklistId,
      title: 'New Checklist',
      tasks: [],
      dateRange: [startDate, endDate] as [dayjs.Dayjs, dayjs.Dayjs],
      assignees: [],
      approvers: [],
      isNew: true,
      ruleType: 'date' as const
    };
    setChecklists(prev => ({
      ...prev,
      [stage]: [...prev[stage], newChecklist]
    }));
    setChecklistTitles(prev => ({ ...prev, [newChecklistId]: 'New Checklist' }));
    setExpandedChecklists(prev => [...prev, newChecklistId]);
  };

  // Handle deleting a checklist
  const handleDeleteChecklist = (stage: ProjectStage, checklistId: string) => {
    setChecklists(prev => ({
      ...prev,
      [stage]: prev[stage].filter(c => c.id !== checklistId)
    }));
    setExpandedChecklists(prev => prev.filter(id => id !== checklistId));
  };

  // Handle updating checklist title
  const handleUpdateChecklistTitle = (checklistId: string, title: string) => {
    if (!title.trim()) return; // Don't update if empty

    setChecklistTitles(prev => ({ ...prev, [checklistId]: title }));
    // Also update in checklists state
    setChecklists(prev => {
      const updated: Record<ProjectStage, ChecklistData[]> = {
        'technical-site-survey': [],
        'preliminary-quotation': [],
        'executive-design': [],
        'quotation': [],
        'permitting': [],
        'installation-planning': [],
        'installation': [],
        'grid-connection-waiting': [],
        'commissioning': []
      };

      Object.keys(prev).forEach(stage => {
        updated[stage as ProjectStage] = prev[stage as ProjectStage].map(c =>
          c.id === checklistId ? { ...c, title } : c
        );
      });

      return updated;
    });
  };

  // Handle updating checklist date range with validation and dependency analysis
  const handleUpdateChecklistDateRange = useCallback((checklistId: string, dateRange: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null) => {
    if (!dateRange || !dateRange[0] || !dateRange[1]) {
      setChecklists(prev => {
        const updated: Record<ProjectStage, ChecklistData[]> = {
          'technical-site-survey': [],
          'preliminary-quotation': [],
          'executive-design': [],
          'quotation': [],
          'permitting': [],
          'installation-planning': [],
          'installation': [],
          'grid-connection-waiting': [],
          'commissioning': []
        };
        Object.keys(prev).forEach(stage => {
          updated[stage as ProjectStage] = prev[stage as ProjectStage].map(c =>
            c.id === checklistId ? { ...c, dateRange } : c
          );
        });
        return updated;
      });
      return;
    }

    const newStartDate = dateRange[0].format('YYYY-MM-DD');
    const newEndDate = dateRange[1].format('YYYY-MM-DD');

    if (!validateDateRange(newStartDate, newEndDate)) {
      message.error('Start date cannot be greater than end date');
      return;
    }

    const allChecklistsFlat: ChecklistDates[] = [];
    Object.entries(checklists).forEach(([stage, stageChecklists]) => {
      stageChecklists.forEach(checklist => {
        if (checklist.dateRange && checklist.dateRange[0] && checklist.dateRange[1]) {
          allChecklistsFlat.push({
            id: checklist.id,
            startDate: checklist.id === checklistId ? newStartDate : checklist.dateRange[0].format('YYYY-MM-DD'),
            endDate: checklist.id === checklistId ? newEndDate : checklist.dateRange[1].format('YYYY-MM-DD'),
            dependencies: checklist.dependencies as any
          });
        }
      });
    });

    const titleMap = new Map(Object.entries(checklistTitles));
    const dependencyImpacts = analyzeDependencyImpact(checklistId, newStartDate, newEndDate, allChecklistsFlat, titleMap);

    let projectImpact: ProjectDateImpact | undefined;
    if (project && (project as any).endDate) {
      projectImpact = analyzeProjectDateImpact((project as any).endDate, checklistId, newStartDate, newEndDate, allChecklistsFlat, titleMap);
    }

    if (dependencyImpacts.length > 0 || projectImpact?.isAffected) {
      setPendingDateChange({ checklistId, newStartDate, newEndDate, dependencyImpacts, projectDateImpact: projectImpact });
      setDateChangeModalVisible(true);
    } else {
      applyDateChanges(checklistId, [dateRange[0], dateRange[1]], dependencyImpacts);
    }
  }, [checklists, checklistTitles, project]);

  const applyDateChanges = useCallback((checklistId: string, dateRange: [dayjs.Dayjs, dayjs.Dayjs], dependencyImpacts: DependencyImpact[]) => {
    setChecklists(prev => {
      const updated: Record<ProjectStage, ChecklistData[]> = {
        'technical-site-survey': [],
        'preliminary-quotation': [],
        'executive-design': [],
        'quotation': [],
        'permitting': [],
        'installation-planning': [],
        'installation': [],
        'grid-connection-waiting': [],
        'commissioning': []
      };
      Object.keys(prev).forEach(stage => {
        updated[stage as ProjectStage] = prev[stage as ProjectStage].map(c => {
          if (c.id === checklistId) return { ...c, dateRange };
          const impact = dependencyImpacts.find(imp => imp.checklistId === c.id);
          if (impact) {
            return { ...c, dateRange: [dayjs(impact.revisedStartDate), dayjs(impact.revisedEndDate)] as [dayjs.Dayjs, dayjs.Dayjs] };
          }
          return c;
        });
      });
      return updated;
    });

    const checklistTitle = checklistTitles[checklistId] || checklistId;
    message.success(`Checklist "${checklistTitle}" dates updated successfully`);
    if (dependencyImpacts.length > 0) {
      message.info(`${dependencyImpacts.length} dependent checklist(s) automatically updated`);
    }
  }, [checklistTitles]);

  const handleDateChangeConfirm = useCallback(() => {
    if (!pendingDateChange) return;
    const { checklistId, newStartDate, newEndDate, dependencyImpacts } = pendingDateChange;
    applyDateChanges(checklistId, [dayjs(newStartDate), dayjs(newEndDate)], dependencyImpacts);
    setDateChangeModalVisible(false);
    setPendingDateChange(null);
  }, [pendingDateChange, applyDateChanges]);

  const handleDateChangeCancel = useCallback(() => {
    setDateChangeModalVisible(false);
    setPendingDateChange(null);
  }, []);

  // Handle updating checklist assignees
  const handleUpdateChecklistAssignees = useCallback((checklistId: string, assignees: string[]) => {
    setChecklists(prev => {
      const updated: Record<ProjectStage, ChecklistData[]> = {
        'technical-site-survey': [],
        'preliminary-quotation': [],
        'executive-design': [],
        'quotation': [],
        'permitting': [],
        'installation-planning': [],
        'installation': [],
        'grid-connection-waiting': [],
        'commissioning': []
      };

      Object.keys(prev).forEach(stage => {
        updated[stage as ProjectStage] = prev[stage as ProjectStage].map(c =>
          c.id === checklistId ? { ...c, assignees } : c
        );
      });

      return updated;
    });
  }, []);

  // Handle updating checklist approvers
  const handleUpdateChecklistApprovers = useCallback((checklistId: string, approvers: string[]) => {
    setChecklists(prev => {
      const updated: Record<ProjectStage, ChecklistData[]> = {
        'technical-site-survey': [],
        'preliminary-quotation': [],
        'executive-design': [],
        'quotation': [],
        'permitting': [],
        'installation-planning': [],
        'installation': [],
        'grid-connection-waiting': [],
        'commissioning': []
      };

      Object.keys(prev).forEach(stage => {
        updated[stage as ProjectStage] = prev[stage as ProjectStage].map(c =>
          c.id === checklistId ? { ...c, approvers } : c
        );
      });

      return updated;
    });
  }, []);

  // Handle updating checklist milestone flag
  const handleUpdateChecklistMilestone = useCallback((checklistId: string, isMilestoneChecklist: boolean) => {
    setChecklists(prev => {
      const updated: Record<ProjectStage, ChecklistData[]> = {
        'technical-site-survey': [],
        'preliminary-quotation': [],
        'executive-design': [],
        'quotation': [],
        'permitting': [],
        'installation-planning': [],
        'installation': [],
        'grid-connection-waiting': [],
        'commissioning': []
      };

      Object.keys(prev).forEach(stage => {
        updated[stage as ProjectStage] = prev[stage as ProjectStage].map(c =>
          c.id === checklistId ? { ...c, isMilestoneChecklist } : c
        );
      });

      return updated;
    });
    if (isMilestoneChecklist) {
      message.success('Milestone added for this checklist');
    }
  }, []);

  // Handle updating checklist rule type
  const handleUpdateChecklistRuleType = useCallback((checklistId: string, ruleType: 'date' | 'dependency') => {
    setChecklists(prev => {
      const updated: Record<ProjectStage, ChecklistData[]> = {
        'technical-site-survey': [],
        'preliminary-quotation': [],
        'executive-design': [],
        'quotation': [],
        'permitting': [],
        'installation-planning': [],
        'installation': [],
        'grid-connection-waiting': [],
        'commissioning': []
      };

      Object.keys(prev).forEach(stage => {
        updated[stage as ProjectStage] = prev[stage as ProjectStage].map(c =>
          c.id === checklistId ? { ...c, ruleType } : c
        );
      });

      return updated;
    });
  }, []);

  const handleUpdateChecklistSubStage = useCallback((stage: ProjectStage, checklistId: string, updates: any) => {
    setChecklists(prev => {
      const stageChecklists = prev[stage];
      if (!stageChecklists) return prev;

      const updated = stageChecklists.map(c =>
        c.id === checklistId ? { ...c, ...updates } : c
      );

      return {
        ...prev,
        [stage]: updated
      };
    });
  }, []);

  // Handle toggle expand
  const handleToggleExpand = useCallback((checklistId: string, expanded: boolean) => {
    if (expanded) {
      setExpandedChecklists(prev => [...prev.filter(id => id !== checklistId), checklistId]);
    } else {
      setExpandedChecklists(prev => prev.filter(id => id !== checklistId));
    }
  }, []);

  // Drag and drop handlers
  const handleChecklistDragStart = (event: DragStartEvent) => {
    setActiveChecklistId(event.active.id as string);
    // Auto-collapse all checklists when dragging starts
    setExpandedChecklists([]);
  };

  const handleChecklistDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const activeId = active.id as string;

    // Handle task/item drag
    if (activeId.includes('-item-')) {
      handleTaskDragEnd(event);
      return;
    }

    setActiveChecklistId(null);

    if (!over) return;

    const overId = over.id as string;

    // Parse checklist ID format: "stage-checklistId"
    const parseChecklistId = (id: string) => {
      const parts = (id || '').split('-checklist-');
      return { stage: parts[0] as ProjectStage, checklistId: parts[1] || id };
    };

    const activeParsed = parseChecklistId(activeId);
    const overParsed = parseChecklistId(overId);

    // Find the checklist being dragged
    const activeChecklist = checklists[activeParsed.stage]?.find(c => c.id === activeParsed.checklistId);
    if (!activeChecklist) return;

    // Moving within the same stage
    if (activeParsed.stage === overParsed.stage) {
      const stageChecklists = checklists[activeParsed.stage];
      const oldIndex = stageChecklists.findIndex(c => c.id === activeParsed.checklistId);
      const newIndex = stageChecklists.findIndex(c => c.id === overParsed.checklistId);

      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        setChecklists(prev => ({
          ...prev,
          [activeParsed.stage]: arrayMove(stageChecklists, oldIndex, newIndex)
        }));
      }
    } else {
      // Moving between different stages
      const targetChecklists = checklists[overParsed.stage] || [];
      const targetIndex = targetChecklists.findIndex(c => c.id === overParsed.checklistId);

      setChecklists(prev => {
        const newChecklists = { ...prev };

        // Remove from source stage
        newChecklists[activeParsed.stage] = prev[activeParsed.stage].filter(
          c => c.id !== activeParsed.checklistId
        );

        // Insert into target stage
        const newTargetChecklists = [...targetChecklists];
        const insertIndex = targetIndex >= 0 ? targetIndex : targetChecklists.length;
        newTargetChecklists.splice(insertIndex, 0, activeChecklist);
        newChecklists[overParsed.stage] = newTargetChecklists;

        return newChecklists;
      });
    }
  };

  // Handle task/item drag end
  const handleTaskDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTaskId(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Parse task ID format: "stage-checklistId-itemId"
    const parseTaskId = (id: string) => {
      if (id && id.includes('-item-')) {
        const parts = id.split('-item-');
        const stageChecklistParts = (parts[0] || '').split('-checklist-');
        return {
          stage: stageChecklistParts[0] as ProjectStage,
          checklistId: stageChecklistParts[1],
          itemId: parts[1]
        };
      }
      return null;
    };

    const activeParsed = parseTaskId(activeId);
    if (!activeParsed) return;

    // Find the task being dragged
    const sourceChecklist = checklists[activeParsed.stage]?.find(c => c.id === activeParsed.checklistId);
    const sourceTask = sourceChecklist?.tasks.find(t => t.id === activeParsed.itemId);

    if (!sourceTask || !sourceChecklist) return;

    // Check if dropping on a stage (create new checklist)
    const overStage = overId as ProjectStage;
    if (Object.keys(checklists).includes(overStage) && overStage !== activeParsed.stage) {
      // Create a new checklist in the target stage with this task
      const [startDate, endDate] = getStageDateRange(overStage);
      const newChecklist = {
        id: `checklist-${overStage}-${Date.now()}`,
        title: 'New Checklist',
        tasks: [sourceTask],
        dateRange: [startDate, endDate] as [dayjs.Dayjs, dayjs.Dayjs],
        assignees: [],
        approvers: []
      };

      setChecklists(prev => ({
        ...prev,
        [activeParsed.stage]: prev[activeParsed.stage].map(c =>
          c.id === activeParsed.checklistId
            ? { ...c, tasks: c.tasks.filter(t => t.id !== activeParsed.itemId) }
            : c
        ),
        [overStage]: [...prev[overStage], newChecklist]
      }));
      setChecklistTitles(prev => ({ ...prev, [newChecklist.id]: 'New Checklist' }));
      return;
    }

    // Check if dropping on a checklist
    const overParsed = parseTaskId(overId);
    if (overParsed) {
      // Moving to another checklist
      const targetChecklist = checklists[overParsed.stage]?.find(c => c.id === overParsed.checklistId);

      if (targetChecklist) {
        // Find target task index
        const targetTaskIndex = targetChecklist.tasks.findIndex(t => t.id === overParsed.itemId);

        setChecklists(prev => {
          const newChecklists = { ...prev };

          if (activeParsed.stage === overParsed.stage) {
            // Same stage - reorder within or between checklists
            newChecklists[activeParsed.stage] = prev[activeParsed.stage].map(c => {
              if (c.id === activeParsed.checklistId && c.id === overParsed.checklistId) {
                // Same checklist - reorder items
                const oldIndex = c.tasks.findIndex(t => t.id === activeParsed.itemId);
                const newIndex = targetTaskIndex >= 0 ? targetTaskIndex : c.tasks.length - 1;
                if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
                  return {
                    ...c,
                    tasks: arrayMove(c.tasks, oldIndex, newIndex)
                  };
                }
                return c;
              }
              if (c.id === activeParsed.checklistId) {
                // Remove from source checklist
                return {
                  ...c,
                  tasks: c.tasks.filter(t => t.id !== activeParsed.itemId)
                };
              }
              if (c.id === overParsed.checklistId) {
                // Add to target checklist
                const insertIndex = targetTaskIndex >= 0 ? targetTaskIndex : c.tasks.length;
                const newTasks = [...c.tasks];
                newTasks.splice(insertIndex, 0, sourceTask);
                return {
                  ...c,
                  tasks: newTasks
                };
              }
              return c;
            });
          } else {
            // Different stages
            // Remove from source
            newChecklists[activeParsed.stage] = prev[activeParsed.stage].map(c =>
              c.id === activeParsed.checklistId
                ? { ...c, tasks: c.tasks.filter(t => t.id !== activeParsed.itemId) }
                : c
            );

            // Add to target
            newChecklists[overParsed.stage] = prev[overParsed.stage].map(c => {
              if (c.id === overParsed.checklistId) {
                const insertIndex = targetTaskIndex >= 0 ? targetTaskIndex : c.tasks.length;
                const newTasks = [...c.tasks];
                newTasks.splice(insertIndex, 0, sourceTask);
                return {
                  ...c,
                  tasks: newTasks
                };
              }
              return c;
            });
          }

          return newChecklists;
        });
        return;
      }
    }

    // Check if dropping on a checklist (by checklist ID)
    const checklistParts = overId.split('-checklist-');
    if (checklistParts.length === 2) {
      const targetStage = checklistParts[0] as ProjectStage;
      const targetChecklistId = checklistParts[1];
      const targetChecklist = checklists[targetStage]?.find(c => c.id === targetChecklistId);

      if (targetChecklist) {
        setChecklists(prev => ({
          ...prev,
          [activeParsed.stage]: prev[activeParsed.stage].map(c =>
            c.id === activeParsed.checklistId
              ? { ...c, tasks: c.tasks.filter(t => t.id !== activeParsed.itemId) }
              : c
          ),
          [targetStage]: prev[targetStage].map(c =>
            c.id === targetChecklistId
              ? { ...c, tasks: [...c.tasks, sourceTask] }
              : c
          )
        }));
      }
    }
  };

  // Droppable Stage Content Component
  const DroppableStageContent: React.FC<{
    stage: ProjectStage;
    children: React.ReactNode;
  }> = ({ stage, children }) => {
    const { setNodeRef, isOver } = useDroppable({
      id: stage,
    });

    return (
      <div
        ref={setNodeRef}
        style={{
          minHeight: isOver ? '50px' : 'auto',
          backgroundColor: isOver ? 'rgba(226, 49, 81, 0.05)' : 'transparent',
          borderRadius: '6px',
          transition: 'background-color 0.2s'
        }}
      >
        {children}
      </div>
    );
  };

  // Sortable Checklist Item Component
  const SortableChecklistItem = React.memo(function SortableChecklistItem({
    stage,
    checklist,
    checklistTitle,
    isExpanded,
    onToggleExpand,
    onUpdateChecklistTitle,
    onUpdateChecklistDateRange,
    onUpdateChecklistAssignees,
    onUpdateChecklistApprovers,
    onUpdateChecklistMilestone,
    onAddTask,
    renderChecklistItem,
    onTitleChange,
    onUpdateRuleType,
    allTasks,
    onUpdateChecklistSubStage,
    onToggleNotApplicable
  }: {
    stage: ProjectStage;
    checklist: ChecklistData;
    checklistTitle: string;
    isExpanded: boolean;
    onToggleExpand: (checklistId: string, expanded: boolean) => void;
    onUpdateChecklistTitle: (checklistId: string, title: string) => void;
    onUpdateChecklistDateRange: (checklistId: string, dateRange: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null) => void;
    onUpdateChecklistAssignees: (checklistId: string, assignees: string[]) => void;
    onUpdateChecklistApprovers: (checklistId: string, approvers: string[]) => void;
    onUpdateChecklistMilestone: (checklistId: string, isMilestoneChecklist: boolean) => void;
    onAddTask: (stage: ProjectStage, checklistId: string) => void;
    renderChecklistItem: (task: Task, isMilestone?: boolean, stage?: ProjectStage, checklistId?: string) => React.ReactNode;
    onTitleChange: (checklistId: string, value: string) => void;
    onUpdateRuleType: (checklistId: string, ruleType: 'date' | 'dependency') => void;
    allTasks: Array<{ id: string; text: string; index: number }>;
    onUpdateChecklistSubStage: (stage: ProjectStage, checklistId: string, updates: any) => void;
    onToggleNotApplicable: (stage: ProjectStage, checklistId: string) => void;
  }) {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging
    } = useSortable({
      id: `${stage}-checklist-${checklist.id}`,
    });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    };

    const activeKey = useMemo(() => {
      return isExpanded ? [checklist.id] : [];
    }, [isExpanded, checklist.id]);

    const handleCollapseChange = useCallback((keys: string | string[]) => {
      if (Array.isArray(keys)) {
        onToggleExpand(checklist.id, keys.includes(checklist.id));
      }
    }, [checklist.id, onToggleExpand]);

    const [isPopoverOpen, setIsPopoverOpen] = useState(false);

    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        className={checklist.isMilestoneChecklist ? 'milestone-checklist-wrapper' : ''}
      >
        <Collapse
          ghost
          className="checklist-collapse"
          activeKey={activeKey}
          onChange={handleCollapseChange}
          expandIconPosition="end"
          expandIcon={({ isActive }) => (
            <FontAwesomeIcon
              icon={faChevronDown}
              style={{
                transform: isActive ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.3s',
                fontSize: '12px'
              }}
            />
          )}
        >
          <Panel
            key={checklist.id}
            className={`checklist-panel ${checklist.isMilestoneChecklist ? 'milestone-checklist' : ''}`}
            style={{
              backgroundColor: checklist.notApplicable ? '#f5f5f5' : '#ffffff',
              opacity: checklist.notApplicable ? 0.7 : 1,
              transition: 'all 0.3s ease'
            }}
            header={
              <div className="checklist-header-wrapper">
                <div
                  {...listeners}
                  style={{
                    cursor: 'grab',
                    display: 'inline-flex',
                    alignItems: 'center',
                    marginRight: '8px',
                    padding: '4px',
                    color: '#999',
                    flexShrink: 0
                  }}
                >
                  <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: '12px' }} />
                </div>
                <Tooltip title={checklist.isMilestoneChecklist ? "This checklist is marked as a milestone" : "Click to mark as milestone"}>
                  <Button
                    type="text"
                    size="small"
                    icon={<FontAwesomeIcon icon={faFlag} />}
                    onClick={(e) => {
                      e.stopPropagation()
                      const nextValue = !checklist.isMilestoneChecklist
                      onUpdateChecklistMilestone(checklist.id, nextValue)
                    }}
                    style={{
                      marginRight: '8px',
                      padding: '0 7px',
                      height: '24px',
                      color: checklist.isMilestoneChecklist ? '#722ed1' : '#595959',
                      background: checklist.isMilestoneChecklist ? 'rgba(114, 46, 209, 0.06)' : 'rgba(0, 0, 0, 0.06)',
                      border: 'none',
                      borderRadius: '4px',
                      transition: 'all 0.2s',
                      fontWeight: 500
                    }}
                    className="milestone-flag-button"
                  />
                </Tooltip>
                <Input
                  value={checklistTitle}
                  onChange={(e) => {
                    e.stopPropagation();
                    onTitleChange(checklist.id, e.target.value);
                  }}
                  onBlur={() => onUpdateChecklistTitle(checklist.id, checklistTitle)}
                  onPressEnter={() => onUpdateChecklistTitle(checklist.id, checklistTitle)}
                  placeholder="Checklist title"
                  className="checklist-title-input"
                  style={{
                    backgroundColor: 'transparent'
                  }}
                  onClick={(e) => e.stopPropagation()}
                  onFocus={(e) => e.stopPropagation()}
                  autoComplete="off"
                />
              </div>
            }
            extra={
              <Space size="small" onClick={(e) => e.stopPropagation()}>
                <div style={{ display: 'flex', alignItems: 'center', marginRight: '8px' }}>
                  <Popover
                    content={
                      <div
                        onClick={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                        onMouseUp={(e) => e.stopPropagation()}
                      >
                        <DependencyPopoverContent
                          stageId={stage}
                          subStage={checklist as any}
                          allTasks={allTasks}
                          onUpdateSubStage={(stageId, subStageId, updates) =>
                            onUpdateChecklistSubStage(stageId as ProjectStage, subStageId, updates)
                          }
                          showDuration={true}
                        />
                      </div>
                    }
                    title={checklist.dependencies && checklist.dependencies.length > 0 ? "Edit Dependency" : "Add Dependency"}
                    trigger="click"
                    open={isPopoverOpen}
                    onOpenChange={setIsPopoverOpen}
                    placement="bottomLeft"
                    overlayStyle={{ width: 450 }}
                  >
                    {checklist.dependencies && checklist.dependencies.length > 0 ? (
                      (() => {
                        const dep = checklist.dependencies![0];
                        const targetTask = allTasks.find(t => t.id === dep.targetId);
                        const taskIdx = targetTask ? targetTask.index : -1;
                        const label = taskIdx !== -1 ? `${taskIdx}${dep.type}` : `${dep.type}`;
                        return (
                          <Tag
                            color="blue"
                            closable
                            onClose={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              onUpdateChecklistSubStage(stage, checklist.id, { dependencies: [] });
                            }}
                            style={{ margin: 0, fontSize: '11px', cursor: 'pointer' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsPopoverOpen(true);
                            }}
                          >
                            {label}
                          </Tag>
                        );
                      })()
                    ) : (
                      <Button
                        type="link"
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsPopoverOpen(true);
                        }}
                        style={{ padding: 0, height: 'auto', fontSize: '11px', color: '#E23151' }}
                      >
                        Add Dependency
                      </Button>
                    )}
                  </Popover>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Text type="secondary" style={{ fontSize: '11px' }}>Date Range:</Text>
                  <DatePicker.RangePicker
                    size="small"
                    style={{
                      fontSize: '11px',
                      width: '180px',
                      height: '26px'
                    }}
                    format="D MMM"
                    value={checklist.dateRange}
                    onChange={(dates) => onUpdateChecklistDateRange(checklist.id, dates)}
                    suffixIcon={<FontAwesomeIcon icon={faCalendar} style={{ fontSize: '11px' }} />}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Text type="secondary" style={{ fontSize: '11px' }}>Assignee:</Text>
                    <Select
                      mode="multiple"
                      placeholder="Select assignees"
                      size="small"
                      style={{ width: '160px', fontSize: '11px' }}
                      value={checklist.assignees}
                      onChange={(values) => onUpdateChecklistAssignees(checklist.id, values)}
                      tagRender={(props) => {
                        const { label } = props;
                        return (
                          <span style={{
                            display: 'inline',
                            marginRight: '6px',
                            color: '#262626',
                            fontSize: '10px'
                          }}>
                            {label}
                          </span>
                        );
                      }}
                      options={[
                        { label: 'Sarah Johnson', value: 'Sarah Johnson' },
                        { label: 'Mike Chen', value: 'Mike Chen' },
                        { label: 'Alex Rodriguez', value: 'Alex Rodriguez' },
                        { label: 'Emily Davis', value: 'Emily Davis' },
                        { label: 'David Kim', value: 'David Kim' },
                        { label: 'Contractor Team A', value: 'Contractor Team A' },
                        { label: 'Contractor Team B', value: 'Contractor Team B' },
                        { label: 'Project Manager', value: 'Project Manager' },
                        { label: 'Site Engineer', value: 'Site Engineer' },
                        { label: 'Quality Inspector', value: 'Quality Inspector' }
                      ]}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Text type="secondary" style={{ fontSize: '11px' }}>Approver:</Text>
                    <Select
                      mode="multiple"
                      placeholder="Select approvers"
                      size="small"
                      style={{ width: '160px', fontSize: '11px' }}
                      value={checklist.approvers}
                      onChange={(values) => onUpdateChecklistApprovers(checklist.id, values)}
                      tagRender={(props) => {
                        const { label } = props;
                        return (
                          <span style={{
                            display: 'inline',
                            marginRight: '6px',
                            color: '#262626',
                            fontSize: '10px'
                          }}>
                            {label}
                          </span>
                        );
                      }}
                      options={[
                        { label: 'Sarah Johnson', value: 'Sarah Johnson' },
                        { label: 'Mike Chen', value: 'Mike Chen' },
                        { label: 'Alex Rodriguez', value: 'Alex Rodriguez' },
                        { label: 'Emily Davis', value: 'Emily Davis' },
                        { label: 'David Kim', value: 'David Kim' },
                        { label: 'Contractor Team A', value: 'Contractor Team A' },
                        { label: 'Contractor Team B', value: 'Contractor Team B' },
                        { label: 'Project Manager', value: 'Project Manager' },
                        { label: 'Site Engineer', value: 'Site Engineer' },
                        { label: 'Quality Inspector', value: 'Quality Inspector' }
                      ]}
                    />
                  </div>
                </div>
                <Tooltip title={checklist.isMilestoneChecklist ? "Milestone checklists cannot be set to not applicable" : (checklist.notApplicable ? "Mark as applicable" : "Mark as not applicable")}>
                  <Button
                    type="text"
                    icon={<FontAwesomeIcon icon={checklist.notApplicable ? faCircleCheck : faBan} />}
                    onClick={() => {
                      if (checklist.isMilestoneChecklist) return;
                      onToggleNotApplicable(stage, checklist.id);
                    }}
                    disabled={checklist.isMilestoneChecklist}
                    size="small"
                    style={{
                      color: checklist.isMilestoneChecklist ? '#bfbfbf' : (checklist.notApplicable ? '#1890ff' : '#E23151'),
                      cursor: checklist.isMilestoneChecklist ? 'not-allowed' : 'pointer'
                    }}
                    className="delete-checklist-button"
                  />
                </Tooltip>
              </Space>
            }
          >
            <Card
              className="checklist-card"
              bodyStyle={{ padding: '10px' }}
            >
              {/* Signature Date Warning */}
              {(() => {
                const checklistTemplate = checklistsWithSignatureDate.find(c => c.id === checklist.id);
                const usesSignatureDate = checklistTemplate?.startDateType === 'signature-date';
                const signatureDateMissing = !project?.signatureDate;

                if (usesSignatureDate && signatureDateMissing) {
                  return (
                    <div style={{
                      padding: '8px 12px',
                      marginBottom: '8px',
                      backgroundColor: '#fff2f0',
                      border: '1px solid #ffccc7',
                      borderRadius: '4px',
                      borderLeft: '3px solid #ff4d4f'
                    }}>
                      <Text style={{
                        fontSize: '11px',
                        color: '#ff4d4f',
                        fontWeight: 500,
                        display: 'block'
                      }}>
                        Signature date input required to calculate the date range
                      </Text>
                    </div>
                  );
                }
                return null;
              })()}
              <div className="checklist-tasks-container">
                <SortableContext
                  items={checklist.tasks.map(task => `${stage}-checklist-${checklist.id}-item-${task.id}`)}
                  strategy={verticalListSortingStrategy}
                >
                  {(() => {
                    const applicableTasks = checklist.tasks.filter(t => !(t as any).notApplicable);
                    const nonApplicableTasks = checklist.tasks.filter(t => (t as any).notApplicable);

                    return (
                      <>
                        {applicableTasks.map((task) => (
                          <SortableTaskItem
                            key={task.id}
                            stage={stage}
                            checklistId={checklist.id}
                            task={task}
                            renderChecklistItem={renderChecklistItem}
                            isChecklistMilestone={checklist.isMilestoneChecklist}
                          />
                        ))}

                        {applicableTasks.length > 0 && nonApplicableTasks.length > 0 && (
                          <Divider
                            orientation="left"
                            style={{
                              margin: '16px 0 8px',
                              borderTopColor: '#e8e8e8',
                              fontSize: '11px',
                              color: '#8c8c8c'
                            }}
                          >
                            Not Applicable Tasks
                          </Divider>
                        )}

                        {nonApplicableTasks.map((task) => (
                          <SortableTaskItem
                            key={task.id}
                            stage={stage}
                            checklistId={checklist.id}
                            task={task}
                            renderChecklistItem={renderChecklistItem}
                            isChecklistMilestone={checklist.isMilestoneChecklist}
                          />
                        ))}
                      </>
                    );
                  })()}
                </SortableContext>

                {checklist.tasks.length === 0 && (
                  <div className="empty-checklist-message">
                    No tasks yet. Click "+ Add Task" below to add a task to this checklist.
                  </div>
                )}

                <div style={{ marginTop: 8 }}>
                  <Button
                    type="text"
                    block
                    onClick={() => onAddTask(stage, checklist.id)}
                    className="add-task-button"
                  >
                    + Add Task
                  </Button>
                </div>
              </div>
            </Card>
          </Panel>
        </Collapse>
      </div>
    );
  }, (prevProps, nextProps) => {
    return (
      prevProps.stage === nextProps.stage &&
      prevProps.checklist.id === nextProps.checklist.id &&
      prevProps.checklist.title === nextProps.checklist.title &&
      prevProps.checklistTitle === nextProps.checklistTitle &&
      prevProps.isExpanded === nextProps.isExpanded &&
      prevProps.checklist.tasks.length === nextProps.checklist.tasks.length &&
      prevProps.checklist.isMilestoneChecklist === nextProps.checklist.isMilestoneChecklist
    );
  });

  // Handle title change for checklist
  const handleChecklistTitleChange = useCallback((checklistId: string, value: string) => {
    setChecklistTitles(prev => ({ ...prev, [checklistId]: value }));
  }, []);

  // Get stage date range (using the original logic)
  const getStageDateRange = (stage: ProjectStage) => {
    const ranges: Record<ProjectStage, [dayjs.Dayjs, dayjs.Dayjs]> = {
      'technical-site-survey': [dayjs('2024-01-15'), dayjs('2024-01-30')],
      'preliminary-quotation': [dayjs('2024-01-31'), dayjs('2024-02-10')],
      'executive-design': [dayjs('2024-02-11'), dayjs('2024-02-28')],
      'quotation': [dayjs('2024-02-28'), dayjs('2024-03-10')],
      'permitting': [dayjs('2024-03-01'), dayjs('2024-05-15')],
      'installation-planning': [dayjs('2024-05-16'), dayjs('2024-08-31')],
      'installation': [dayjs('2024-07-01'), dayjs('2024-11-30')],
      'grid-connection-waiting': [dayjs('2024-11-15'), dayjs('2024-11-30')],
      'commissioning': [dayjs('2024-12-01'), dayjs('2024-12-31')]
    };
    return ranges[stage] || [dayjs('2020-11-08'), dayjs('2020-12-23')];
  };

  // Sortable Task Item Component
  const SortableTaskItem = React.memo(function SortableTaskItem({
    stage,
    checklistId,
    task,
    renderChecklistItem,
    isChecklistMilestone
  }: {
    stage: ProjectStage;
    checklistId: string;
    task: Task;
    renderChecklistItem: (task: Task, isMilestone?: boolean, stage?: ProjectStage, checklistId?: string) => React.ReactNode;
    isChecklistMilestone?: boolean;
  }) {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging
    } = useSortable({
      id: `${stage}-checklist-${checklistId}-item-${task.id}`,
    });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    };

    return (
      <div ref={setNodeRef} style={style} {...attributes}>
        <div className="checklist-task-item" style={{ position: 'relative' }}>
          <div
            {...listeners}
            style={{
              cursor: 'grab',
              position: 'absolute',
              left: '4px',
              top: '50%',
              transform: 'translateY(-50%)',
              padding: '4px',
              color: '#999',
              zIndex: 1
            }}
          >
            <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: '12px' }} />
          </div>
          <div style={{ marginLeft: '24px' }}>
            {renderChecklistItem(task, isChecklistMilestone, stage, checklistId)}
          </div>
        </div>
      </div>
    );
  });

  const renderTaskInput = (task: Task) => {
    switch (task.dataType) {
      case 'textarea':
        return (
          <div className="task-options-container">
            <Input.TextArea
              placeholder="Enter details..."
              value={task.value}
              onChange={(e) => onTaskUpdate(task.id, { value: e.target.value })}
              style={{ fontSize: '13px', minHeight: '60px', marginTop: 8 }}
              bordered={false}
            />
          </div>
        );
      case 'number':
        return (
          <div className="task-options-container">
            {task.options && task.options.length > 1 ? (
              <Row gutter={12} style={{ marginTop: 8 }}>
                {task.options.map((option, idx) => (
                  <Col key={idx} flex={1}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 3 }}>
                        <InputNumber
                          style={{ width: '100%', background: '#f5f5f5', borderRadius: 4 }}
                          value={Array.isArray(task.value) ? task.value[idx] : (idx === 0 ? task.value : undefined)}
                          onChange={(val) => {
                            const newValue = Array.isArray(task.value) ? [...task.value] : new Array(task.options?.length || 0).fill(undefined);
                            newValue[idx] = val;
                            onTaskUpdate(task.id, { value: newValue });
                          }}
                          placeholder="Response"
                          bordered={false}
                          size="small"
                        />
                      </div>
                      <div style={{ flex: 1, fontSize: '11px', color: '#666', fontWeight: 500, textAlign: 'left' }}>
                        {option || `Remarks ${idx + 1}`}
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            ) : (
              <InputNumber
                style={{ width: '100%', marginTop: 8 }}
                value={task.value}
                onChange={(val) => onTaskUpdate(task.id, { value: val })}
                placeholder="Response"
                bordered={false}
              />
            )}
          </div>
        );
      case 'date':
        return (
          <div className="task-options-container">
            {task.options && task.options.length > 1 ? (
              <Row gutter={12} style={{ marginTop: 8 }}>
                {task.options.map((option, idx) => (
                  <Col key={idx} flex={1}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 3 }}>
                        <DatePicker
                          style={{ width: '100%', background: '#f5f5f5', borderRadius: 4 }}
                          value={Array.isArray(task.value) && task.value[idx] ? dayjs(task.value[idx]) : (!Array.isArray(task.value) && task.value ? dayjs(task.value) : null)}
                          onChange={(_, dateString) => {
                            const newValue = Array.isArray(task.value) ? [...task.value] : new Array(task.options?.length || 0).fill(undefined);
                            newValue[idx] = dateString;
                            onTaskUpdate(task.id, { value: newValue });
                          }}
                          bordered={false}
                          size="small"
                          placeholder="Response"
                        />
                      </div>
                      <div style={{ flex: 1, fontSize: '11px', color: '#666', fontWeight: 500, textAlign: 'left' }}>
                        {option || `Remarks ${idx + 1}`}
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            ) : (
              <DatePicker
                style={{ width: '100%', marginTop: 8 }}
                value={task.value ? dayjs(task.value) : null}
                onChange={(_, dateString) => onTaskUpdate(task.id, { value: dateString })}
                bordered={false}
                placeholder="Response"
              />
            )}
          </div>
        );
      case 'email':
        return (
          <div className="task-options-container task-options-container-email" style={{ marginTop: 8 }}>
            <Input
              type="email"
              placeholder="Recipient email"
              value={task.value}
              onChange={(e) => onTaskUpdate(task.id, { value: e.target.value })}
              style={{ fontSize: '13px' }}
              prefix={<span style={{ color: '#aaa', marginRight: 4, fontSize: '12px' }}>To:</span>}
              bordered={false}
            />
          </div>
        );
      case 'phone':
        return (
          <div className="task-options-container">
            <Input
              type="tel"
              placeholder="+1 234 567 8900"
              value={task.value}
              onChange={(e) => onTaskUpdate(task.id, { value: e.target.value })}
              style={{ marginTop: 8, fontSize: '13px' }}
              prefix={<span style={{ color: '#aaa', marginRight: 4 }}>#</span>}
              bordered={false}
            />
          </div>
        );
      case 'url':
        return (
          <div className="task-options-container">
            <Input
              placeholder="https://example.com"
              value={task.value}
              onChange={(e) => onTaskUpdate(task.id, { value: e.target.value })}
              style={{ marginTop: 8, fontSize: '13px' }}
              prefix={<span style={{ color: '#aaa', marginRight: 4 }}>🔗</span>}
              bordered={false}
            />
          </div>
        );
      case 'currency':
        return (
          <div className="task-options-container">
            <InputNumber
              style={{ width: '100%', marginTop: 8 }}
              formatter={value => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={value => value!.replace(/\$\s?|(,*)/g, '')}
              value={task.value}
              onChange={(val) => onTaskUpdate(task.id, { value: val })}
              bordered={false}
            />
          </div>
        );
      case 'percentage':
        return (
          <div className="task-options-container">
            <InputNumber
              style={{ width: '100%', marginTop: 8 }}
              formatter={value => `${value}%`}
              parser={value => value!.replace('%', '')}
              value={task.value}
              onChange={(val) => onTaskUpdate(task.id, { value: val })}
              bordered={false}
            />
          </div>
        );
      case 'multiple_choice':
        return (
          <div className="task-options-container" style={{ marginTop: 8 }}>
            {(task.options || []).length > 0 ? (
              <Checkbox.Group
                options={task.options}
                value={task.value}
                onChange={(vals) => onTaskUpdate(task.id, { value: vals })}
                style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
              />
            ) : (
              <div style={{ color: '#999', fontStyle: 'italic', fontSize: '12px', padding: '4px 0' }}>No options defined</div>
            )}
          </div>
        );
      case 'checkbox':
        return (
          <div className="task-options-container" style={{ marginTop: 8 }}>
            {(task.options || []).length > 0 ? (
              <Checkbox.Group
                options={task.options}
                value={task.value}
                onChange={(vals) => onTaskUpdate(task.id, { value: vals })}
                style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
              />
            ) : (
              <div style={{ padding: '4px 0' }}>
                <Checkbox
                  checked={!!task.value}
                  onChange={(e) => onTaskUpdate(task.id, { value: e.target.checked })}
                >
                  Mark as completed
                </Checkbox>
              </div>
            )}
          </div>
        );
      case 'radio':
        return (
          <div className="task-options-container" style={{ marginTop: 8 }}>
            {(task.options || []).length > 0 ? (
              <Radio.Group
                value={task.value}
                onChange={(e) => onTaskUpdate(task.id, { value: e.target.value })}
                style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
              >
                {task.options?.map((opt, idx) => (
                  <Radio key={idx} value={opt}>{opt}</Radio>
                ))}
              </Radio.Group>
            ) : (
              <div style={{ color: '#999', fontStyle: 'italic', fontSize: '12px', padding: '4px 0' }}>No options defined</div>
            )}
          </div>
        );
      case 'image':
        return (
          <div style={{ marginTop: 8, border: '1px dashed #d9d9d9', padding: 16, borderRadius: 8, textAlign: 'center', cursor: 'pointer', background: '#fafafa' }}>
            <FontAwesomeIcon icon={faImage} style={{ fontSize: 24, color: '#bfbfbf', marginBottom: 8 }} />
            <div style={{ color: '#888', fontSize: '12px' }}>Click to upload image</div>
          </div>
        );
      case 'text':
      default:
        // Default text input for value
        return (
          <div className="task-options-container">
            {task.options && task.options.length > 1 ? (
              <Row gutter={12} style={{ marginTop: 8 }}>
                {task.options.map((option, idx) => (
                  <Col key={idx} flex={1}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 3 }}>
                        <Input
                          value={Array.isArray(task.value) ? task.value[idx] : (idx === 0 ? task.value : '')}
                          onChange={(e) => {
                            const newValue = Array.isArray(task.value) ? [...task.value] : new Array(task.options?.length || 0).fill('');
                            newValue[idx] = e.target.value;
                            onTaskUpdate(task.id, { value: newValue });
                          }}
                          placeholder="Response"
                          style={{ background: '#f5f5f5', borderRadius: 4 }}
                          bordered={false}
                          size="small"
                        />
                      </div>
                      <div style={{ flex: 1, fontSize: '11px', color: '#666', fontWeight: 500, textAlign: 'left' }}>
                        {option || `Remarks ${idx + 1}`}
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            ) : (
              <Input
                placeholder="Response"
                value={task.value}
                onChange={(e) => onTaskUpdate(task.id, { value: e.target.value })}
                style={{ marginTop: 8, fontSize: '13px' }}
                bordered={false}
              />
            )}
          </div>
        );
    }
  };

  const renderChecklistItem = (task: Task, isMilestone: boolean = false, stage?: ProjectStage, checklistId?: string) => {
    return (
      <div
        key={task.id}
        style={{
          padding: '8px 12px',
          margin: '4px -12px',
          borderRadius: '4px',
          backgroundColor: (task as any).notApplicable ? '#f9f9f9' : 'transparent',
          opacity: (task as any).notApplicable ? 0.7 : 1,
          transition: 'all 0.3s ease'
        }}
      >
        <Row gutter={[6, 6]} align="middle">
          <Col flex="1">
            <Input
              placeholder="Enter task title"
              value={task.title || ''}
              onChange={(e) => onTaskUpdate(task.id, { title: e.target.value })}
              style={{
                fontSize: '13px',
                fontWeight: 500,
              }}
              bordered={false}
            />
          </Col>

          <Col style={{ width: '160px' }}>
            <Select
              placeholder="Data Type"
              style={{ width: '100%' }}
              size="small"
              value={task.dataType || 'text'}
              onChange={(value) => onTaskUpdate(task.id, { dataType: value })}
            >
              <Option value="text">Text</Option>
              <Option value="textarea">Long Text</Option>
              <Option value="number">Number</Option>
              <Option value="date">Date</Option>
              <Option value="email">Email</Option>
              <Option value="phone">Phone</Option>
              <Option value="url">URL</Option>
              <Option value="multiple_choice">Multiple Choice</Option>
              <Option value="checkbox">Checkbox</Option>
              <Option value="radio">Radio</Option>
              <Option value="image">Image</Option>
              <Option value="currency">Currency</Option>
              <Option value="percentage">Percentage</Option>
            </Select>
          </Col>

          <Col>
            <Tooltip title={isMilestone ? "Milestone tasks cannot be set to not applicable" : ((task as any).notApplicable ? "Mark as applicable" : "Mark as not applicable")}>
              <Button
                type="text"
                icon={<FontAwesomeIcon icon={(task as any).notApplicable ? faCircleCheck : faBan} />}
                onClick={() => {
                  if (isMilestone) return;
                  if (stage && checklistId) {
                    handleToggleTaskNotApplicable(stage, checklistId, task.id);
                  }
                }}
                disabled={isMilestone}
                size="small"
                style={{
                  color: isMilestone ? '#bfbfbf' : ((task as any).notApplicable ? '#1890ff' : '#E23151'),
                  border: 'none',
                  boxShadow: 'none',
                  cursor: isMilestone ? 'not-allowed' : 'pointer'
                }}
              />
            </Tooltip>
          </Col>
        </Row>

        <div style={{ paddingLeft: 12, paddingRight: 12, paddingBottom: 4 }}>
          {renderTaskInput(task)}
        </div>
      </div>
    );
  };

  // Collect all checklist IDs for the sortable context
  const allChecklistIds = useMemo(() => {
    return Object.entries(checklists).flatMap(([stage, stageChecklists]) =>
      stageChecklists.map(checklist => `${stage}-checklist-${checklist.id}`)
    );
  }, [checklists]);

  // Collect all task/item IDs for the sortable context
  const allTaskIds = useMemo(() => {
    return Object.entries(checklists).flatMap(([stage, stageChecklists]) =>
      stageChecklists.flatMap(checklist =>
        checklist.tasks.map(task => `${stage}-checklist-${checklist.id}-item-${task.id}`)
      )
    );
  }, [checklists]);

  // Calculate all tasks for dependencies popover
  const allTasks = useMemo(() => {
    const tasks: Array<{ id: string, text: string, index: number }> = [];
    let taskIdx = 2; // Start from 2 as Project is 1
    Object.entries(checklists).forEach(([stage, stageChecklists]) => {
      stageChecklists.forEach(checklist => {
        tasks.push({
          id: checklist.id,
          text: checklist.title || 'Untitled checklist',
          index: taskIdx++
        });
      });
    });
    return tasks;
  }, [checklists]);

  // Calculate stage date range from all checklists
  const getCalculatedStageDateRange = useCallback((stage: ProjectStage): string => {
    const stageChecklists = checklists[stage];
    if (!stageChecklists || stageChecklists.length === 0) {
      return 'No date range';
    }

    const validDateRanges = stageChecklists
      .map(c => c.dateRange)
      .filter((range): range is [dayjs.Dayjs, dayjs.Dayjs] =>
        range !== null && range[0] !== null && range[1] !== null
      );

    if (validDateRanges.length === 0) {
      return 'No date range';
    }

    const allStartDates = validDateRanges.map(r => r[0]);
    const allEndDates = validDateRanges.map(r => r[1]);

    const earliestStart = allStartDates.reduce((min, date) =>
      date.isBefore(min) ? date : min, allStartDates[0]
    );
    const latestEnd = allEndDates.reduce((max, date) =>
      date.isAfter(max) ? date : max, allEndDates[0]
    );

    if (!earliestStart || !latestEnd) {
      return 'No date range';
    }

    return `${earliestStart.format('D MMM YYYY')} - ${latestEnd.format('D MMM YYYY')}`;
  }, [checklists]);

  return (
    <>
      {/* KPI Target Definition and Milestone Definition Section - Accordion */}
      <Collapse
        ghost
        className="template-stages-collapse"
        expandIconPosition="end"
        expandIcon={({ isActive }) => (
          <FontAwesomeIcon
            icon={faChevronDown}
            style={{
              transform: isActive ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.3s'
            }}
          />
        )}
        style={{ marginBottom: 16 }}
      >
        <Panel
          key="kpi-milestone-definition"
          header={
            <Title level={4} className="stage-title" style={{ margin: 0, color: '#262626' }}>
              KPI Target Definition & Milestone Definition
            </Title>
          }
          className="template-stage-panel"
        >
          <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
            <div style={{ border: '1px solid rgba(0, 0, 0, 0.06)', borderRadius: '4px', overflow: 'hidden', width: '100%' }}>
              <Table
                dataSource={kpiTargets.map((kpi, index) => {
                  const masterKpi = KPI_MASTER_DATA[kpi.id];
                  return {
                    key: kpi.id,
                    id: kpi.id,
                    name: kpi.name,
                    type: 'kpi',
                    targetDays: kpi.targetDays,
                    index: index + 1,
                    children: [
                      {
                        key: `${kpi.id}-start`,
                        id: `${kpi.id}-start`,
                        name: masterKpi?.startMilestoneName || 'Start Milestone',
                        type: 'start',
                        parentId: kpi.id
                      },
                      {
                        key: `${kpi.id}-end`,
                        id: `${kpi.id}-end`,
                        name: masterKpi?.endMilestoneName || 'End Milestone',
                        type: 'end',
                        parentId: kpi.id
                      }
                    ]
                  };
                })}
                rowKey="key"
                pagination={false}
                size="small"
                bordered={false}
                defaultExpandAllRows={true}
                indentSize={24}
                expandable={{ expandIconColumnIndex: 0 }}
                columns={[
                  {
                    title: '#',
                    key: 'sno',
                    width: 50,
                    render: (_: any, record: any) => {
                      if (record.type === 'kpi') {
                        return <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>{record.index}</Text>;
                      }
                      return null;
                    }
                  },
                  {
                    title: 'KPI Name',
                    key: 'name',
                    dataIndex: 'name',
                    render: (text: string, record: any) => {
                      if (record.type === 'kpi') {
                        return <Text strong style={{ fontSize: '13px', color: '#262626' }}>{text}</Text>;
                      }
                      return null;
                    }
                  },
                  {
                    title: 'Milestones',
                    key: 'milestones',
                    render: (_: any, record: any) => {
                      if (record.type === 'start' || record.type === 'end') {
                        const prefix = record.type === 'start' ? 'Start - ' : 'End - ';
                        return <Text type="secondary" style={{ paddingLeft: 8, fontSize: '12px' }}>{prefix}{record.name}</Text>;
                      }
                      return null;
                    }
                  },
                  {
                    title: 'Checklist',
                    key: 'checklist',
                    render: (_: any, record: any) => {
                      if (record.type === 'kpi') return null;

                      // Get all checklists
                      const allChecklists = Object.entries(checklists).flatMap(([stage, stageChecklists]) =>
                        stageChecklists.map(checklist => ({
                          id: checklist.id,
                          title: checklist.title || 'Untitled checklist',
                          stageLabel: stageLabels[stage as ProjectStage]
                        }))
                      );

                      const selectedChecklistId = milestoneChecklistMap[record.id];
                      const selectedChecklist = allChecklists.find(c => c.id === selectedChecklistId);

                      return (
                        <Select
                          placeholder="Select checklist"
                          value={selectedChecklistId}
                          onChange={(val) => {
                            setMilestoneChecklistMap(prev => ({ ...prev, [record.id]: val }));
                          }}
                          style={{ width: '100%' }}
                          size="small"
                          allowClear
                          showSearch
                          bordered={false}
                          filterOption={(input, option) =>
                            String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                          }
                        >
                          {allChecklists.map((c: any) => (
                            <Select.Option key={c.id} value={c.id} label={`${c.stageLabel} - ${c.title}`}>
                              <span style={{ fontSize: '12px' }}>{c.stageLabel} - {c.title}</span>
                            </Select.Option>
                          ))}
                        </Select>
                      );
                    }
                  },
                  {
                    title: 'Target Days',
                    key: 'targetDays',
                    width: 120,
                    render: (_: any, record: any) => {
                      if (record.type === 'kpi') {
                        const isInProgress = (project as any)?.lifecycleStatus === 'in-progress';
                        return (
                          <Tooltip title={isInProgress ? "KPI targets cannot be modified for in-progress projects" : ""}>
                            <InputNumber
                              min={0}
                              value={record.targetDays}
                              onChange={(val) => {
                                setKpiTargets(prev =>
                                  prev.map(k => k.id === record.id ? { ...k, targetDays: typeof val === 'number' ? val : undefined } : k)
                                )
                              }}
                              size="small"
                              style={{ width: '100%', fontSize: '12px' }}
                              disabled={isInProgress}
                            />
                          </Tooltip>
                        );
                      }
                      return null;
                    }
                  },
                ]}
              />
            </div>
          </div>
        </Panel>
      </Collapse>

      {/* Stages Accordion */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleChecklistDragStart}
        onDragEnd={handleChecklistDragEnd}
      >
        <SortableContext
          items={[...allChecklistIds, ...allTaskIds]}
          strategy={verticalListSortingStrategy}
        >
          {(() => {
            const allStages = Object.entries(tasksByStage);
            const applicableStages = allStages.filter(([stage]) => !stageNotApplicable[stage as ProjectStage]);
            const nonApplicableStages = allStages.filter(([stage]) => stageNotApplicable[stage as ProjectStage]);

            const renderStage = ([stage, stageTasks]: [string, any]) => {
              const completedTasks = stageTasks.filter((task: any) => task.completed).length;
              const totalTasks = stageTasks.length;
              const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
              const stageColor = getStageColor(stage as ProjectStage);
              const calculatedDateRange = getCalculatedStageDateRange(stage as ProjectStage);

              return (
                <Panel
                  key={stage}
                  id={stage}
                  className={`template-stage-panel stage-${stage} ${stageNotApplicable[stage as ProjectStage] ? 'stage-not-applicable' : ''}`}
                  style={{
                    '--stage-color': stageNotApplicable[stage as ProjectStage] ? '#8c8c8c' : stageColor,
                    opacity: stageNotApplicable[stage as ProjectStage] ? 0.7 : 1,
                    transition: 'all 0.3s ease'
                  } as React.CSSProperties}
                  header={
                    <div className="stage-header">
                      <Title level={4} className="stage-title" style={{ color: stageNotApplicable[stage as ProjectStage] ? '#8c8c8c' : stageColor }}>
                        {stageLabels[stage as ProjectStage]}
                      </Title>
                      <Space size="small">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Text type="secondary" style={{ fontSize: '11px' }}>Date Range:</Text>
                          <Text style={{ fontSize: '11px', color: '#595959' }}>
                            {calculatedDateRange}
                          </Text>
                        </div>
                        <Tooltip title={stageNotApplicable[stage as ProjectStage] ? "Mark as applicable" : "Mark as not applicable"}>
                          <Button
                            type="text"
                            icon={<FontAwesomeIcon icon={stageNotApplicable[stage as ProjectStage] ? faCircleCheck : faBan} />}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleStageNotApplicable(stage as ProjectStage);
                            }}
                            size="small"
                            style={{
                              color: stageNotApplicable[stage as ProjectStage] ? '#1890ff' : '#E23151',
                              marginLeft: '8px'
                            }}
                          />
                        </Tooltip>
                      </Space>
                    </div>
                  }
                >
                  <DroppableStageContent stage={stage as ProjectStage}>
                    <div style={{ '--stage-color': stageColor } as React.CSSProperties}>
                      {/* Checklists within this stage */}
                      {checklists[stage as ProjectStage].length === 0 && (
                        <div className="empty-stage-message">
                          No checklists yet. Click "Add Checklist" below to create a new checklist.
                        </div>
                      )}

                      <SortableContext
                        items={checklists[stage as ProjectStage].map(c => `${stage}-checklist-${c.id}`)}
                        strategy={verticalListSortingStrategy}
                      >
                        {(() => {
                          const stageChecklists = checklists[stage as ProjectStage];
                          const applicable = stageChecklists.filter(c => !c.notApplicable);
                          const nonApplicable = stageChecklists.filter(c => c.notApplicable);

                          return (
                            <>
                              {applicable.map((checklist) => {
                                const isExpanded = expandedChecklists.includes(checklist.id);
                                const checklistTitle = checklistTitles[checklist.id] || checklist.title;
                                return (
                                  <SortableChecklistItem
                                    key={checklist.id}
                                    stage={stage as ProjectStage}
                                    checklist={checklist}
                                    checklistTitle={checklistTitle}
                                    isExpanded={isExpanded}
                                    onToggleExpand={handleToggleExpand}
                                    onUpdateChecklistTitle={handleUpdateChecklistTitle}
                                    onUpdateChecklistDateRange={handleUpdateChecklistDateRange}
                                    onUpdateChecklistAssignees={handleUpdateChecklistAssignees}
                                    onUpdateChecklistApprovers={handleUpdateChecklistApprovers}
                                    onUpdateChecklistMilestone={handleUpdateChecklistMilestone}
                                    onToggleNotApplicable={handleToggleChecklistNotApplicable}
                                    onAddTask={handleAddTaskToChecklist}
                                    renderChecklistItem={renderChecklistItem}
                                    onTitleChange={handleChecklistTitleChange}
                                    onUpdateRuleType={handleUpdateChecklistRuleType}
                                    allTasks={allTasks}
                                    onUpdateChecklistSubStage={handleUpdateChecklistSubStage}
                                  />
                                );
                              })}

                              {applicable.length > 0 && nonApplicable.length > 0 && (
                                <Divider
                                  orientation="left"
                                  style={{
                                    margin: '24px 0 16px',
                                    borderTopColor: '#d9d9d9',
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    color: '#595959'
                                  }}
                                >
                                  Not Applicable Checklists
                                </Divider>
                              )}

                              {nonApplicable.map((checklist) => {
                                const isExpanded = expandedChecklists.includes(checklist.id);
                                const checklistTitle = checklistTitles[checklist.id] || checklist.title;
                                return (
                                  <SortableChecklistItem
                                    key={checklist.id}
                                    stage={stage as ProjectStage}
                                    checklist={checklist}
                                    checklistTitle={checklistTitle}
                                    isExpanded={isExpanded}
                                    onToggleExpand={handleToggleExpand}
                                    onUpdateChecklistTitle={handleUpdateChecklistTitle}
                                    onUpdateChecklistDateRange={handleUpdateChecklistDateRange}
                                    onUpdateChecklistAssignees={handleUpdateChecklistAssignees}
                                    onUpdateChecklistApprovers={handleUpdateChecklistApprovers}
                                    onUpdateChecklistMilestone={handleUpdateChecklistMilestone}
                                    onToggleNotApplicable={handleToggleChecklistNotApplicable}
                                    onAddTask={handleAddTaskToChecklist}
                                    renderChecklistItem={renderChecklistItem}
                                    onTitleChange={handleChecklistTitleChange}
                                    onUpdateRuleType={handleUpdateChecklistRuleType}
                                    allTasks={allTasks}
                                    onUpdateChecklistSubStage={handleUpdateChecklistSubStage}
                                  />
                                );
                              })}
                            </>
                          );
                        })()}
                      </SortableContext>

                      <div style={{ marginTop: 8 }}>
                        <Button
                          type="text"
                          block
                          icon={<FontAwesomeIcon icon={faPlus} />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddChecklist(stage as ProjectStage);
                          }}
                          className="add-checklist-button"
                        >
                          Add Checklist
                        </Button>
                      </div>
                    </div>
                  </DroppableStageContent>
                </Panel>
              );
            };

            return (
              <>
                <Collapse
                  defaultActiveKey={Object.keys(tasksByStage)}
                  ghost
                  className="template-stages-collapse"
                  expandIconPosition="end"
                  expandIcon={({ isActive }) => (
                    <FontAwesomeIcon
                      icon={faChevronDown}
                      style={{
                        transform: isActive ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.3s'
                      }}
                    />
                  )}
                >
                  {applicableStages.map(renderStage)}
                </Collapse>

                {applicableStages.length > 0 && nonApplicableStages.length > 0 && (
                  <Divider
                    orientation="left"
                    style={{
                      margin: '24px 0 16px',
                      borderTopColor: '#d9d9d9',
                      fontSize: '13px',
                      fontWeight: 500,
                      color: '#595959'
                    }}
                  >
                    Not Applicable Stages
                  </Divider>
                )}

                {nonApplicableStages.length > 0 && (
                  <Collapse
                    defaultActiveKey={Object.keys(tasksByStage)}
                    ghost
                    className="template-stages-collapse"
                    expandIconPosition="end"
                    expandIcon={({ isActive }) => (
                      <FontAwesomeIcon
                        icon={faChevronDown}
                        style={{
                          transform: isActive ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.3s'
                        }}
                      />
                    )}
                  >
                    {nonApplicableStages.map(renderStage)}
                  </Collapse>
                )}
              </>
            );
          })()}
        </SortableContext>
        <DragOverlay>
          {activeChecklistId ? (() => {
            // Parse checklist ID to find the checklist
            const parts = activeChecklistId.split('-checklist-');
            if (parts.length === 2) {
              const stage = parts[0] as ProjectStage;
              const checklistId = parts[1];
              const checklist = checklists[stage]?.find(c => c.id === checklistId);
              const checklistName = checklist?.title || checklistTitles[checklistId] || 'Untitled checklist';

              return <DragPreview title={checklistName} />;
            }
            return null;
          })() : activeTaskId ? (() => {
            // Parse task ID to find the task
            const parts = activeTaskId.split('-item-');
            if (parts.length === 2) {
              const stageChecklistParts = parts[0].split('-checklist-');
              if (stageChecklistParts.length === 2) {
                const stage = stageChecklistParts[0] as ProjectStage;
                const checklistId = stageChecklistParts[1];
                const itemId = parts[1];
                const checklist = checklists[stage]?.find(c => c.id === checklistId);
                const task = checklist?.tasks.find(t => t.id === itemId);
                const taskName = task?.title || task?.description || 'Untitled task';

                return <DragPreview title={taskName} />;
              }
            }
            return null;
          })() : null}
        </DragOverlay>
      </DndContext>

      {/* Add Checklist Modal */}
      <Modal
        title="Add New Checklist"
        open={isAddItemModalVisible}
        onCancel={handleCancelAddChecklistItem}
        footer={null}
        width={400}
        centered={true}
        destroyOnClose={true}
      >
        <Form
          form={addItemForm}
          layout="vertical"
          onFinish={handleAddChecklistItem}
        >
          <Form.Item
            name="label"
            label="Checklist Title"
            rules={[{ required: true, message: 'Please enter the checklist title' }]}
          >
            <Input placeholder="Enter checklist title" />
          </Form.Item>

          <div style={{
            display: 'flex',
            gap: '8px',
            justifyContent: 'flex-end',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0',
            marginTop: '16px'
          }}>
            <Button onClick={handleCancelAddChecklistItem}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit">
              Add Checklist
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Date Change Confirmation Modal */}
      {pendingDateChange && (
        <DateChangeConfirmationModal
          visible={dateChangeModalVisible}
          onConfirm={handleDateChangeConfirm}
          onCancel={handleDateChangeCancel}
          checklistTitle={checklistTitles[pendingDateChange.checklistId] || pendingDateChange.checklistId}
          newStartDate={pendingDateChange.newStartDate}
          newEndDate={pendingDateChange.newEndDate}
          dependencyImpacts={pendingDateChange.dependencyImpacts}
          projectDateImpact={pendingDateChange.projectDateImpact}
        />
      )}
    </>
  );
};

export default DraftListView;
