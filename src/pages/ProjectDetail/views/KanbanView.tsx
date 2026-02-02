import React, { useState, useRef, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  useDroppable
} from '@dnd-kit/core';
import dayjs from 'dayjs';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import {
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, Tag, Space, Typography, Button, Input, Select, DatePicker, Checkbox, message, Progress, Row, Col, Modal, Tooltip } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperclip, faCalendar, faChevronDown, faCircleCheck, faCircleXmark, faFlag } from '@fortawesome/free-solid-svg-icons';
import { PlusOutlined } from '@ant-design/icons';
import { Task, ProjectStage, ProjectDetailData } from '../ProjectDetail';
import { colors } from '../../../styles/theme';
import ChecklistModal from '../../../components/ChecklistModal';
import AttachmentModal from '../../../components/AttachmentModal';
import { mockChecklists, Checklist } from '../data/mockData';

const { Text } = Typography;

// Mock tasks data for all 9 stages
export const mockKanbanTasks: Task[] = [
  // Technical Site Survey Stage
  {
    id: 'task-kanban-001',
    title: 'Site Survey - Location Assessment',
    description: 'Conduct comprehensive site survey for all 50 charging station locations',
    stage: 'technical-site-survey',
    completed: true,
    dueDate: '2024-02-15',
    assignee: 'Sarah Johnson',
    priority: 'high',
    tags: ['survey', 'assessment'],
    estimatedHours: 40,
    actualHours: 38,
    workgroup: 'Site Survey Team',
    createdAt: '2024-01-15',
    updatedAt: '2024-02-15'
  },
  {
    id: 'task-kanban-002',
    title: 'Electrical Infrastructure Review',
    description: 'Review existing electrical infrastructure at each site',
    stage: 'technical-site-survey',
    completed: true,
    dueDate: '2024-02-20',
    assignee: 'Mike Chen',
    priority: 'urgent',
    tags: ['electrical', 'infrastructure'],
    estimatedHours: 32,
    actualHours: 35,
    workgroup: 'Technical Team',
    createdAt: '2024-01-20',
    updatedAt: '2024-02-20'
  },
  {
    id: 'task-kanban-003',
    title: 'Site Accessibility Analysis',
    description: 'Analyze accessibility and parking layout for each location',
    stage: 'technical-site-survey',
    completed: false,
    dueDate: '2024-02-28',
    assignee: 'Alex Rodriguez',
    priority: 'medium',
    tags: ['accessibility', 'layout'],
    estimatedHours: 24,
    actualHours: 15,
    workgroup: 'Planning Team',
    createdAt: '2024-01-25',
    updatedAt: '2024-02-10'
  },

  // Preliminary Quotation Stage
  {
    id: 'task-kanban-004',
    title: 'Initial Cost Estimation',
    description: 'Prepare preliminary cost estimates for all sites',
    stage: 'preliminary-quotation',
    completed: true,
    dueDate: '2024-03-15',
    assignee: 'Emily Davis',
    priority: 'high',
    tags: ['cost', 'estimation'],
    estimatedHours: 48,
    actualHours: 45,
    workgroup: 'Finance Team',
    createdAt: '2024-03-01',
    updatedAt: '2024-03-15'
  },
  {
    id: 'task-kanban-005',
    title: 'Equipment Specification Review',
    description: 'Review and finalize equipment specifications for quotation',
    stage: 'preliminary-quotation',
    completed: false,
    dueDate: '2024-03-31',
    assignee: 'David Kim',
    priority: 'medium',
    tags: ['equipment', 'specifications'],
    estimatedHours: 32,
    actualHours: 20,
    workgroup: 'Technical Team',
    createdAt: '2024-03-10',
    updatedAt: '2024-03-20'
  },

  // Executive Design Stage
  {
    id: 'task-kanban-006',
    title: 'System Architecture Design',
    description: 'Design overall system architecture for charging network',
    stage: 'executive-design',
    completed: true,
    dueDate: '2024-04-15',
    assignee: 'Lisa Chen',
    priority: 'urgent',
    tags: ['architecture', 'design'],
    estimatedHours: 60,
    actualHours: 65,
    workgroup: 'Design Team',
    createdAt: '2024-04-01',
    updatedAt: '2024-04-15'
  },
  {
    id: 'task-kanban-007',
    title: 'Network Integration Planning',
    description: 'Plan network integration and connectivity requirements',
    stage: 'executive-design',
    completed: false,
    dueDate: '2024-04-30',
    assignee: 'John Smith',
    priority: 'high',
    tags: ['network', 'integration'],
    estimatedHours: 40,
    actualHours: 25,
    workgroup: 'IT Team',
    createdAt: '2024-04-10',
    updatedAt: '2024-04-20'
  },

  // Quotation Stage
  {
    id: 'task-kanban-008',
    title: 'Final Quotation Preparation',
    description: 'Prepare final detailed quotation for client approval',
    stage: 'quotation',
    completed: true,
    dueDate: '2024-05-10',
    assignee: 'Sarah Johnson',
    priority: 'urgent',
    tags: ['quotation', 'client'],
    estimatedHours: 32,
    actualHours: 30,
    workgroup: 'Sales Team',
    createdAt: '2024-05-01',
    updatedAt: '2024-05-10'
  },
  {
    id: 'task-kanban-009',
    title: 'Client Presentation Materials',
    description: 'Prepare presentation materials for client review',
    stage: 'quotation',
    completed: false,
    dueDate: '2024-05-15',
    assignee: 'Mike Chen',
    priority: 'medium',
    tags: ['presentation', 'client'],
    estimatedHours: 24,
    actualHours: 12,
    workgroup: 'Sales Team',
    createdAt: '2024-05-05',
    updatedAt: '2024-05-12'
  },

  // Permitting Stage
  {
    id: 'task-kanban-010',
    title: 'Building Permits Application',
    description: 'Submit building permits for all 50 charging station locations',
    stage: 'permitting',
    completed: true,
    dueDate: '2024-06-15',
    assignee: 'Emily Davis',
    priority: 'urgent',
    tags: ['permits', 'legal'],
    estimatedHours: 60,
    actualHours: 65,
    workgroup: 'Legal & Permits',
    createdAt: '2024-05-16',
    updatedAt: '2024-06-15'
  },
  {
    id: 'task-kanban-011',
    title: 'Environmental Impact Assessment',
    description: 'Complete environmental impact assessment for all sites',
    stage: 'permitting',
    completed: false,
    dueDate: '2024-06-30',
    assignee: 'Alex Rodriguez',
    priority: 'high',
    tags: ['environmental', 'assessment'],
    estimatedHours: 48,
    actualHours: 30,
    workgroup: 'Environmental Team',
    createdAt: '2024-05-20',
    updatedAt: '2024-06-10'
  },

  // Installation Planning Stage
  {
    id: 'task-kanban-012',
    title: 'Installation Schedule Development',
    description: 'Create detailed installation schedule for all sites',
    stage: 'installation-planning',
    completed: true,
    dueDate: '2024-08-15',
    assignee: 'David Kim',
    priority: 'high',
    tags: ['scheduling', 'planning'],
    estimatedHours: 40,
    actualHours: 38,
    workgroup: 'Project Management',
    createdAt: '2024-07-01',
    updatedAt: '2024-08-15'
  },
  {
    id: 'task-kanban-013',
    title: 'Contractor Selection',
    description: 'Select and contract installation contractors',
    stage: 'installation-planning',
    completed: false,
    dueDate: '2024-08-31',
    assignee: 'Sarah Johnson',
    priority: 'urgent',
    tags: ['contractors', 'selection'],
    estimatedHours: 48,
    actualHours: 25,
    workgroup: 'Procurement Team',
    createdAt: '2024-07-15',
    updatedAt: '2024-08-10'
  },

  // Installation Stage
  {
    id: 'task-kanban-014',
    title: 'Site 1-10 Installation',
    description: 'Install charging stations at sites 1-10',
    stage: 'installation',
    completed: true,
    dueDate: '2024-09-30',
    assignee: 'Contractor Team A, Contractor Team B',
    priority: 'high',
    tags: ['installation', 'sites-1-10'],
    estimatedHours: 200,
    actualHours: 210,
    workgroup: 'Installation Team',
    createdAt: '2024-09-01',
    updatedAt: '2024-09-30'
  },
  {
    id: 'task-kanban-015',
    title: 'Site 11-20 Installation',
    description: 'Install charging stations at sites 11-20',
    stage: 'installation',
    completed: false,
    dueDate: '2024-10-31',
    assignee: 'Contractor Team B',
    priority: 'high',
    tags: ['installation', 'sites-11-20'],
    estimatedHours: 200,
    actualHours: 120,
    workgroup: 'Installation Team',
    createdAt: '2024-09-15',
    updatedAt: '2024-10-10'
  },

  // Grid Connection Waiting Stage
  {
    id: 'task-kanban-016',
    title: 'Grid Connection Application',
    description: 'Submit grid connection applications for all sites',
    stage: 'grid-connection-waiting',
    completed: true,
    dueDate: '2024-11-15',
    assignee: 'Emily Davis',
    priority: 'urgent',
    tags: ['grid', 'connection'],
    estimatedHours: 40,
    actualHours: 42,
    workgroup: 'Utilities Team',
    createdAt: '2024-11-01',
    updatedAt: '2024-11-15'
  },
  {
    id: 'task-kanban-017',
    title: 'Grid Connection Approval Follow-up',
    description: 'Follow up on grid connection approvals',
    stage: 'grid-connection-waiting',
    completed: false,
    dueDate: '2024-11-30',
    assignee: 'Alex Rodriguez',
    priority: 'high',
    tags: ['grid', 'approval'],
    estimatedHours: 24,
    actualHours: 10,
    workgroup: 'Utilities Team',
    createdAt: '2024-11-10',
    updatedAt: '2024-11-20'
  },

  // Commissioning Stage
  {
    id: 'task-kanban-018',
    title: 'System Testing & Commissioning',
    description: 'Test and commission all charging stations',
    stage: 'commissioning',
    completed: true,
    dueDate: '2024-12-15',
    assignee: 'David Kim',
    priority: 'urgent',
    tags: ['testing', 'commissioning'],
    estimatedHours: 80,
    actualHours: 85,
    workgroup: 'Technical Team',
    createdAt: '2024-12-01',
    updatedAt: '2024-12-15'
  },
  {
    id: 'task-kanban-019',
    title: 'Final Inspection & Handover',
    description: 'Conduct final inspection and handover to client',
    stage: 'commissioning',
    completed: false,
    dueDate: '2024-12-31',
    assignee: 'Sarah Johnson',
    priority: 'high',
    tags: ['inspection', 'handover'],
    estimatedHours: 48,
    actualHours: 20,
    workgroup: 'Project Management',
    createdAt: '2024-12-10',
    updatedAt: '2024-12-20'
  },

  // Additional tasks for Unassigned status (IDs ending in 0, 5, 10, 15, 20, etc.)
  {
    id: 'task-kanban-020',
    title: 'Site Documentation Review',
    description: 'Review and organize all site documentation',
    stage: 'technical-site-survey',
    completed: false,
    dueDate: '2024-02-25',
    priority: 'medium',
    tags: ['documentation', 'review'],
    estimatedHours: 16,
    workgroup: 'Documentation Team',
    createdAt: '2024-02-01',
    updatedAt: '2024-02-10'
  },
  {
    id: 'task-kanban-025',
    title: 'Vendor Qualification Process',
    description: 'Qualify vendors for equipment supply',
    stage: 'preliminary-quotation',
    completed: false,
    dueDate: '2024-03-25',
    priority: 'high',
    tags: ['vendor', 'qualification'],
    estimatedHours: 24,
    workgroup: 'Procurement Team',
    createdAt: '2024-03-05',
    updatedAt: '2024-03-15'
  },
  {
    id: 'task-kanban-030',
    title: 'Safety Protocol Development',
    description: 'Develop safety protocols for installation',
    stage: 'installation-planning',
    completed: false,
    dueDate: '2024-08-20',
    priority: 'urgent',
    tags: ['safety', 'protocols'],
    estimatedHours: 32,
    workgroup: 'Safety Team',
    createdAt: '2024-07-20',
    updatedAt: '2024-08-05'
  },

  // Additional tasks for Assigned status (IDs ending in 1, 6, 11, 16, 21, etc.)
  {
    id: 'task-kanban-021',
    title: 'Site Visit Coordination',
    description: 'Coordinate site visits for all locations',
    stage: 'technical-site-survey',
    completed: false,
    dueDate: '2024-02-18',
    assignee: 'Mike Chen',
    priority: 'high',
    tags: ['coordination', 'site-visit'],
    estimatedHours: 20,
    workgroup: 'Coordination Team',
    createdAt: '2024-02-05',
    updatedAt: '2024-02-12'
  },
  {
    id: 'task-kanban-026',
    title: 'Cost Breakdown Analysis',
    description: 'Prepare detailed cost breakdown for quotation',
    stage: 'preliminary-quotation',
    completed: false,
    dueDate: '2024-03-28',
    assignee: 'Emily Davis',
    priority: 'medium',
    tags: ['cost', 'analysis'],
    estimatedHours: 28,
    workgroup: 'Finance Team',
    createdAt: '2024-03-08',
    updatedAt: '2024-03-18'
  },
  {
    id: 'task-kanban-031',
    title: 'Material Procurement Planning',
    description: 'Plan material procurement for installation',
    stage: 'installation-planning',
    completed: false,
    dueDate: '2024-08-25',
    assignee: 'David Kim',
    priority: 'high',
    tags: ['procurement', 'materials'],
    estimatedHours: 36,
    workgroup: 'Procurement Team',
    createdAt: '2024-07-25',
    updatedAt: '2024-08-10'
  },
  {
    id: 'task-kanban-036',
    title: 'Quality Assurance Setup',
    description: 'Setup quality assurance processes',
    stage: 'installation',
    completed: false,
    dueDate: '2024-10-15',
    assignee: 'Lisa Chen',
    priority: 'urgent',
    tags: ['quality', 'assurance'],
    estimatedHours: 40,
    workgroup: 'QA Team',
    createdAt: '2024-09-20',
    updatedAt: '2024-10-05'
  },

  // Additional tasks for Working status (IDs ending in 2, 7, 12, 17, 22, etc.)
  {
    id: 'task-kanban-022',
    title: 'Technical Specifications Draft',
    description: 'Draft technical specifications document',
    stage: 'executive-design',
    completed: false,
    dueDate: '2024-04-20',
    assignee: 'John Smith',
    priority: 'high',
    tags: ['specifications', 'technical'],
    estimatedHours: 32,
    actualHours: 18,
    workgroup: 'Technical Team',
    createdAt: '2024-04-05',
    updatedAt: '2024-04-15'
  },
  {
    id: 'task-kanban-027',
    title: 'Client Requirements Gathering',
    description: 'Gather and document client requirements',
    stage: 'quotation',
    completed: false,
    dueDate: '2024-05-12',
    assignee: 'Sarah Johnson',
    priority: 'medium',
    tags: ['requirements', 'client'],
    estimatedHours: 24,
    actualHours: 12,
    workgroup: 'Business Analysis',
    createdAt: '2024-05-02',
    updatedAt: '2024-05-08'
  },
  {
    id: 'task-kanban-032',
    title: 'Permit Status Tracking',
    description: 'Track status of all permit applications',
    stage: 'permitting',
    completed: false,
    dueDate: '2024-06-25',
    assignee: 'Emily Davis',
    priority: 'high',
    tags: ['permits', 'tracking'],
    estimatedHours: 20,
    actualHours: 10,
    workgroup: 'Legal & Permits',
    createdAt: '2024-06-05',
    updatedAt: '2024-06-15'
  },
  {
    id: 'task-kanban-037',
    title: 'Installation Progress Monitoring',
    description: 'Monitor installation progress across all sites',
    stage: 'installation',
    completed: false,
    dueDate: '2024-10-20',
    assignee: 'David Kim',
    priority: 'high',
    tags: ['monitoring', 'progress'],
    estimatedHours: 48,
    actualHours: 25,
    workgroup: 'Project Management',
    createdAt: '2024-09-25',
    updatedAt: '2024-10-10'
  },

  // Additional tasks for Under Review status (IDs ending in 3, 8, 13, 18, 23, etc.)
  {
    id: 'task-kanban-023',
    title: 'Design Review & Approval',
    description: 'Review and approve system design documents',
    stage: 'executive-design',
    completed: false,
    dueDate: '2024-04-25',
    assignee: 'Lisa Chen',
    priority: 'urgent',
    tags: ['review', 'approval'],
    estimatedHours: 16,
    workgroup: 'Design Team',
    createdAt: '2024-04-10',
    updatedAt: '2024-04-20'
  },
  {
    id: 'task-kanban-028',
    title: 'Quotation Review Meeting',
    description: 'Conduct review meeting for quotation details',
    stage: 'quotation',
    completed: false,
    dueDate: '2024-05-14',
    assignee: 'Mike Chen',
    priority: 'high',
    tags: ['review', 'meeting'],
    estimatedHours: 8,
    workgroup: 'Sales Team',
    createdAt: '2024-05-06',
    updatedAt: '2024-05-11'
  },
  {
    id: 'task-kanban-033',
    title: 'Environmental Compliance Review',
    description: 'Review environmental compliance documentation',
    stage: 'permitting',
    completed: false,
    dueDate: '2024-06-28',
    assignee: 'Alex Rodriguez',
    priority: 'medium',
    tags: ['environmental', 'compliance'],
    estimatedHours: 24,
    workgroup: 'Environmental Team',
    createdAt: '2024-06-10',
    updatedAt: '2024-06-20'
  },
  {
    id: 'task-kanban-038',
    title: 'Installation Quality Review',
    description: 'Review installation quality at completed sites',
    stage: 'installation',
    completed: false,
    dueDate: '2024-10-25',
    assignee: 'Sarah Johnson',
    priority: 'high',
    tags: ['quality', 'review'],
    estimatedHours: 32,
    workgroup: 'QA Team',
    createdAt: '2024-10-01',
    updatedAt: '2024-10-15'
  },
  {
    id: 'task-kanban-043',
    title: 'Grid Connection Documentation Review',
    description: 'Review grid connection documentation',
    stage: 'grid-connection-waiting',
    completed: false,
    dueDate: '2024-11-25',
    assignee: 'Emily Davis',
    priority: 'medium',
    tags: ['documentation', 'review'],
    estimatedHours: 16,
    workgroup: 'Utilities Team',
    createdAt: '2024-11-15',
    updatedAt: '2024-11-22'
  }
];

// Mock checklist data for all stages (empty items - just titles)
export const mockKanbanChecklists: Checklist[] = [
  // Technical Site Survey Stage
  {
    taskId: 'task-kanban-001',
    items: []
  },
  {
    taskId: 'task-kanban-002',
    items: []
  },
  {
    taskId: 'task-kanban-003',
    items: []
  },

  // Preliminary Quotation Stage
  {
    taskId: 'task-kanban-004',
    items: []
  },
  {
    taskId: 'task-kanban-005',
    items: []
  },

  // Executive Design Stage
  {
    taskId: 'task-kanban-006',
    items: []
  },
  {
    taskId: 'task-kanban-007',
    items: []
  },

  // Quotation Stage
  {
    taskId: 'task-kanban-008',
    items: []
  },
  {
    taskId: 'task-kanban-009',
    items: []
  },

  // Permitting Stage
  {
    taskId: 'task-kanban-010',
    items: []
  },
  {
    taskId: 'task-kanban-011',
    items: []
  },

  // Installation Planning Stage
  {
    taskId: 'task-kanban-012',
    items: []
  },
  {
    taskId: 'task-kanban-013',
    items: []
  },

  // Installation Stage
  {
    taskId: 'task-kanban-014',
    items: []
  },
  {
    taskId: 'task-kanban-015',
    items: []
  },

  // Grid Connection Waiting Stage
  {
    taskId: 'task-kanban-016',
    items: []
  },
  {
    taskId: 'task-kanban-017',
    items: []
  },

  // Commissioning Stage
  {
    taskId: 'task-kanban-018',
    items: []
  },
  {
    taskId: 'task-kanban-019',
    items: []
  },

  // Additional checklists for new tasks
  {
    taskId: 'task-kanban-020',
    items: []
  },
  {
    taskId: 'task-kanban-021',
    items: []
  },
  {
    taskId: 'task-kanban-022',
    items: []
  },
  {
    taskId: 'task-kanban-023',
    items: []
  },
  {
    taskId: 'task-kanban-025',
    items: []
  },
  {
    taskId: 'task-kanban-026',
    items: []
  },
  {
    taskId: 'task-kanban-027',
    items: []
  },
  {
    taskId: 'task-kanban-028',
    items: []
  },
  {
    taskId: 'task-kanban-030',
    items: []
  },
  {
    taskId: 'task-kanban-031',
    items: []
  },
  {
    taskId: 'task-kanban-032',
    items: []
  },
  {
    taskId: 'task-kanban-033',
    items: []
  },
  {
    taskId: 'task-kanban-036',
    items: []
  },
  {
    taskId: 'task-kanban-037',
    items: []
  },
  {
    taskId: 'task-kanban-038',
    items: []
  },
  {
    taskId: 'task-kanban-043',
    items: []
  }
];

type TaskStatus = 'unassigned' | 'accepted' | 'working' | 'under-review' | 'completed';

interface KanbanViewProps {
  tasks: Task[];
  tasksByStage: Record<ProjectStage, Task[]>;
  stageOrder: ProjectStage[];
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  onTaskMove: (taskId: string, newStage: ProjectStage, newStatus?: string) => void;
  expandAll?: boolean;
  project?: ProjectDetailData;
  onTaskAdd?: (stage: ProjectStage, task: Partial<Task>) => void;
}

interface SortableTaskItemProps {
  task: Task;
  taskStatus: TaskStatus;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  getStageColor: (stage: ProjectStage) => string;
  stageLabels: Record<ProjectStage, string>;
  onCardClick: (task: Task) => void;
  onAttachmentClick: (task: Task, e: React.MouseEvent) => void;
  onTaskSelection: (taskId: string, checked: boolean) => void;
  isSelected: boolean;
  project?: ProjectDetailData;
}

const SortableTaskItem: React.FC<SortableTaskItemProps> = ({ task, taskStatus, getPriorityColor, onTaskUpdate, getStageColor, stageLabels, onCardClick, onAttachmentClick, onTaskSelection, isSelected, project }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [mouseDownPos, setMouseDownPos] = useState<{ x: number; y: number } | null>(null);
  const dragStartedRef = useRef(false);
  const clickTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id });

  // Reset drag flag when dragging ends
  useEffect(() => {
    if (!isDragging) {
      // Use a timeout to allow click event to fire before resetting
      const timer = setTimeout(() => {
        dragStartedRef.current = false;
      }, 150);
      return () => clearTimeout(timer);
    } else {
      dragStartedRef.current = true;
    }
  }, [isDragging]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (clickTimeoutRef.current) {
        clearTimeout(clickTimeoutRef.current);
      }
    };
  }, []);

  const formatDateRange = (startDate: string, endDate?: string) => {
    const start = dayjs(startDate);
    const startFormatted = start.format('DD MMM YYYY');

    if (!endDate) {
      return startFormatted;
    }

    const end = dayjs(endDate);
    const endFormatted = end.format('DD MMM YYYY');

    return `${startFormatted} - ${endFormatted}`;
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1
  };



  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#666666';
      case 'accepted': return '#52c41a';
      case 'working': return '#1890ff';
      case 'under-review': return '#faad14';
      case 'completed': return '#722ed1';
      default: return '#666666';
    }
  };

  const getStatusTextColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#000000';
      case 'accepted': return '#177A00';
      case 'working': return '#0054C9';
      case 'under-review': return '#866B00';
      case 'completed': return '#0054C9';
      default: return '#000000';
    }
  };

  const isCompleted = task.completed;

  // Check if task is delayed (limit to 4-5 specific tasks)
  const isDelayed = (() => {
    if (task.completed) return false;

    // Only mark specific task IDs as delayed (5 tasks)
    const delayedTaskIds = ['task-001', 'task-003', 'task-007', 'task-012', 'task-015', 'task-019', 'task-020'];
    return delayedTaskIds.includes(task.id);
  })();

  const handleApproval = (taskId: string, action: 'approve' | 'reject') => {
    if (action === 'approve') {
      // Move task to completed status
      onTaskUpdate(taskId, { completed: true });
    } else {
      // For reject, we could move it back to a different status or just log
      console.log(`Rejected task ${taskId}`);
    }
  };

  // Check if task has attachments in checklist
  const hasAttachments = (taskId: string): boolean => {
    const checklist = mockKanbanChecklists.find((cl: Checklist) => cl.taskId === taskId)
      || mockChecklists.find((cl: Checklist) => cl.taskId === taskId);
    if (!checklist) return false;

    return checklist.items.some((item: any) =>
      item.type === 'image' || item.type === 'video' || item.type === 'document'
    );
  };

  // Get the milestone linked to this task/checklist
  const getLinkedMilestone = (taskId: string, taskStage: ProjectStage): { id: string; name: string; index: number } | null => {
    if (!project?.milestoneHistory) return null;

    for (let index = 0; index < project.milestoneHistory.length; index++) {
      const milestone = project.milestoneHistory[index];
      // Check if milestone is linked to this task via linkedSubStageIds
      if (milestone.linkedSubStageIds && milestone.linkedSubStageIds.includes(taskId)) {
        return {
          id: milestone.id,
          name: milestone.name || milestone.condition,
          index: index + 1
        };
      }
      // Check if milestone is linked to this task's stage via linkedStageKeys
      if (milestone.linkedStageKeys && milestone.linkedStageKeys.includes(taskStage)) {
        return {
          id: milestone.id,
          name: milestone.name || milestone.condition,
          index: index + 1
        };
      }
    }

    return null;
  };

  // Check if this checklist has a linked milestone
  const linkedMilestone = getLinkedMilestone(task.id, task.stage);
  const hasMilestone = linkedMilestone !== null;

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        width: '100%',
        minHeight: '48px',
        padding: '6px',
        background: isDelayed ? '#ffebee' : '#F6F6F6',
        borderRadius: '8px',
        borderLeft: hasMilestone ? '3px solid #722ed1' : 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        gap: '3px',
        cursor: 'pointer',
        position: 'relative',
        boxSizing: 'border-box'
      }}
      onMouseDown={(e) => {
        setMouseDownPos({ x: e.clientX, y: e.clientY });
        dragStartedRef.current = false;
      }}
      onMouseMove={(e) => {
        // Track if mouse moved significantly (indicating a drag)
        if (mouseDownPos) {
          const deltaX = Math.abs(e.clientX - mouseDownPos.x);
          const deltaY = Math.abs(e.clientY - mouseDownPos.y);
          if (deltaX > 10 || deltaY > 10) {
            dragStartedRef.current = true;
          }
        }
      }}
      onMouseUp={(e) => {
        // Handle click on mouse up if no drag occurred
        if (mouseDownPos && !dragStartedRef.current && !isDragging) {
          const deltaX = Math.abs(e.clientX - mouseDownPos.x);
          const deltaY = Math.abs(e.clientY - mouseDownPos.y);
          if (deltaX < 10 && deltaY < 10) {
            // Use a small delay to ensure drag handlers have processed
            clickTimeoutRef.current = setTimeout(() => {
              if (!dragStartedRef.current && !isDragging) {
                onCardClick(task);
              }
            }, 100);
          }
        }
        setMouseDownPos(null);
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...attributes}
      {...listeners}
    >
      {/* Hover Actions: Approve / Reject */}
      {taskStatus === 'under-review' && isHovered && (
        <div style={{
          position: 'absolute',
          top: '-8px',
          right: '8px',
          zIndex: 10,
          display: 'flex',
          gap: '4px',
          backgroundColor: 'white',
          borderRadius: '6px',
          padding: '4px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
        }}>
          <Button
            type="link"
            icon={<FontAwesomeIcon icon={faCircleCheck} style={{ color: '#48B72F' }} />}
            size="small"
            style={{ padding: '2px 6px', height: '24px' }}
            onClick={(e) => {
              e.stopPropagation();
              handleApproval(task.id, 'approve');
            }}
          >
            <Text style={{ fontSize: 10, color: '#48B72F' }}>Approve</Text>
          </Button>
          <Button
            type="link"
            icon={<FontAwesomeIcon icon={faCircleXmark} style={{ color: '#EB2139' }} />}
            size="small"
            style={{ padding: '2px 6px', height: '24px' }}
            onClick={(e) => {
              e.stopPropagation();
              handleApproval(task.id, 'reject');
            }}
          >
            <Text style={{ fontSize: 10, color: '#EB2139' }}>Reject</Text>
          </Button>
        </div>
      )}

      {/* Top Row: Checkbox, Title, Assignee, Attachment Icon */}
      <div style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: '3px'
      }}>
        <div
          style={{
            width: 16,
            height: 16,
            background: isSelected ? '#ff4d4f' : 'white',
            borderRadius: 2,
            border: `1px solid ${isSelected ? '#ff4d4f' : '#D9D9D9'}`,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative'
          }}
          onClick={(e) => {
            e.stopPropagation();
            onTaskSelection(task.id, !isSelected);
          }}
        >
          {isSelected && (
            <div style={{
              width: 8,
              height: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '8px',
              fontWeight: 'bold'
            }}>
              ✓
            </div>
          )}
        </div>
        {/* Milestone Flag Icon - Only show for milestone checklists, before the title */}
        {linkedMilestone && (
          <Tooltip
            title={`Milestone ${linkedMilestone.index}: ${linkedMilestone.name}`}
            placement="top"
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
                marginRight: '6px',
                color: '#722ed1',
                padding: '2px',
                minWidth: '16px'
              }}
            >
              <FontAwesomeIcon
                icon={faFlag}
                style={{
                  fontSize: '13px',
                  fontWeight: 'bold',
                  color: '#722ed1'
                }}
              />
            </div>
          </Tooltip>
        )}
        <div style={{
          flex: '1 1 0',
          color: linkedMilestone ? '#722ed1' : 'black',
          fontSize: '12px',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          fontWeight: '700',
          lineHeight: '14.4px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          minWidth: 0
        }}>
          {task.title}
        </div>
        <div style={{
          color: 'black',
          fontSize: '11px',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          fontWeight: '400',
          lineHeight: '13px',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: '80px',
          marginLeft: '6px'
        }}>
          {task.assignee ?
            (task.assignee.includes(',') ?
              (() => {
                const assignees = task.assignee!.split(',').map((a: string) => a.trim());
                if (assignees.length > 1) {
                  return `${assignees[0]} +${assignees.length - 1}`;
                }
                return assignees[0];
              })() :
              task.assignee
            ) :
            'Unassigned'
          }
        </div>
        {hasAttachments(task.id) && (
          <div
            style={{
              width: 16,
              height: 16,
              position: 'relative',
              background: 'rgba(25, 144, 255, 0.10)',
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0
            }}
            onClick={(e) => onAttachmentClick(task, e)}
          >
            <FontAwesomeIcon icon={faPaperclip}
              style={{
                fontSize: 10,
                color: '#1990FF'
              }}
            />
          </div>
        )}
      </div>

      {/* Bottom Row: Date Range and Progress */}
      <div style={{
        width: '100%',
        display: 'flex',
        alignItems: 'flex-end',
        gap: '16px'
      }}>
        <div style={{
          flex: '1 1 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px'
        }}>
          <div style={{
            color: 'black',
            fontSize: '10px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
            fontWeight: '400',
            lineHeight: '12px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}>
            {task.dueDate ? (() => {
              // Create a date range by adding 14 days to the due date
              const startDate = new Date(task.dueDate);
              const endDate = new Date(startDate);
              endDate.setDate(startDate.getDate() + 14);
              return formatDateRange(task.dueDate, endDate.toISOString().split('T')[0]);
            })() : 'Unassigned'}
          </div>
        </div>
        <div style={{
          flex: '1 1 0',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
          {(() => {
            // Generate deterministic progress for each task based on task ID
            const taskIdNum = parseInt(task.id.split('-')[1] || '1');
            const maxItems = (taskIdNum % 8) + 3; // Deterministic max between 3-10
            const completedItems = taskIdNum % (maxItems + 1); // Deterministic completed 0 to max
            const progressPercent = maxItems > 0 ? (completedItems / maxItems) * 100 : 0;

            return (
              <>
                <div style={{
                  flex: '1 1 0',
                  height: '8px',
                  position: 'relative',
                  background: '#DEDEDE',
                  overflow: 'hidden',
                  borderRadius: '10px'
                }}>
                  <div style={{
                    width: `${progressPercent}%`,
                    height: '8px',
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    background: '#1990FF',
                    borderRadius: '10px'
                  }} />
                </div>
                <div style={{
                  color: '#1990FF',
                  fontSize: '10px',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
                  fontWeight: '400',
                  lineHeight: '12px'
                }}>
                  {completedItems}/{maxItems}
                </div>
              </>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

// Droppable Status Column Component
const DroppableStatusColumn: React.FC<{
  id: string;
  status: TaskStatus;
  stage: ProjectStage;
  children: React.ReactNode;
}> = ({ id, status, stage, children }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        borderRadius: '3px',
        padding: '4px',
        minHeight: '280px',
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        minWidth: '0',
        border: '1px solid #f0f0f0',
        backgroundColor: 'white'
      }}
    >
      {children}
    </div>
  );
};

const KanbanView: React.FC<KanbanViewProps> = ({
  tasks,
  tasksByStage,
  stageOrder,
  stageLabels,
  getStageColor,
  getPriorityColor,
  onTaskUpdate,
  onTaskMove,
  expandAll,
  project,
  onTaskAdd
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  const [isChecklistModalVisible, setIsChecklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false);
  const [selectedTaskForAttachments, setSelectedTaskForAttachments] = useState<Task | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());

  // New modal state for Add Checklist
  const [isAddChecklistModalVisible, setIsAddChecklistModalVisible] = useState(false);
  const [checklistTitle, setChecklistTitle] = useState('');
  const [selectedStageForChecklist, setSelectedStageForChecklist] = useState<ProjectStage | null>(null);

  // Worklist modal state
  const [isAddWorklistModalVisible, setIsAddWorklistModalVisible] = useState(false);
  const [worklistTitle, setWorklistTitle] = useState('');
  const [selectedStageForWorklist, setSelectedStageForWorklist] = useState<ProjectStage | null>(null);
  const [selectedWorklist, setSelectedWorklist] = useState<any>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 10, // Require 10px of movement before drag starts
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Define status columns for the Kanban board
  const statusOrder = ['unassigned', 'accepted', 'working', 'under-review', 'completed'];
  const statusLabels: Record<string, string> = {
    'unassigned': 'Unassigned',
    'accepted': 'Assigned',
    'working': 'Working',
    'under-review': 'Under Review',
    'completed': 'Completed'
  };

  const statusColors: Record<string, string> = {
    'unassigned': '#666666',
    'accepted': '#52c41a',
    'working': '#1890ff',
    'under-review': '#faad14',
    'completed': '#722ed1'
  };

  // Function to determine task status
  const getTaskStatus = (task: Task): string => {
    // If task has a specific status assigned, use it
    if ((task as any).status) return (task as any).status;

    if (task.completed) return 'completed';
    const parts = task.id.split('-');
    const taskIdString = parts[parts.length - 1];
    const taskId = parseInt(taskIdString);
    if (isNaN(taskId)) return 'unassigned';

    // Distribute older mock tasks across different statuses based on ID
    if (taskId % 5 === 0) return 'unassigned';
    if (taskId % 5 === 1) return 'accepted';
    if (taskId % 5 === 2) return 'working';
    if (taskId % 5 === 3) return 'under-review';
    return 'completed';
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#666666';
      case 'accepted': return '#52c41a';
      case 'working': return '#1890ff';
      case 'under-review': return '#faad14';
      case 'completed': return '#722ed1';
      default: return '#666666';
    }
  };



  // Group tasks by status
  const tasksByStatus = statusOrder.reduce((acc, status) => {
    acc[status] = tasks.filter(task => getTaskStatus(task) === status);
    return acc;
  }, {} as Record<string, Task[]>);

  // Use the filtered tasks by stage passed from parent
  const tasksByStageGrouped = tasksByStage;

  // State for expanded stages - initialize with all stages if expandAll is true
  const [expandedStages, setExpandedStages] = useState<Set<string>>(
    expandAll ? new Set(stageOrder) : new Set()
  );

  // Effect to handle expandAll prop changes
  React.useEffect(() => {
    console.log('expandAll prop:', expandAll);
    console.log('stageOrder:', stageOrder);
    if (expandAll) {
      const allStages = new Set(stageOrder);
      console.log('Setting expanded stages to:', allStages);
      setExpandedStages(allStages);
    }
  }, [expandAll, stageOrder]);

  const toggleStage = (stage: string) => {
    const newExpanded = new Set(expandedStages);
    if (newExpanded.has(stage)) {
      newExpanded.delete(stage);
    } else {
      newExpanded.add(stage);
    }
    setExpandedStages(newExpanded);
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const activeTask = tasks.find(task => task.id === active.id);

      if (activeTask && over.id) {
        // Check if over.id is a droppable column (format: "stage::status")
        const overId = over.id as string;
        if (overId.includes('::')) {
          // Parse the droppable ID: "stage::status"
          const [targetStage, targetStatus] = overId.split('::');
          // Update task to the new stage and status
          if (activeTask.stage !== targetStage || (activeTask as any).status !== targetStatus) {
            onTaskMove(activeTask.id, targetStage as ProjectStage, targetStatus);
          }
        } else {
          // Fallback: treat as status only (for backward compatibility)
          const overStatus = over.id as any; // Cast as any for flexibility
          const newStage = getStageFromStatus(overStatus);
          if (activeTask.stage !== newStage || (activeTask as any).status !== overStatus) {
            onTaskMove(activeTask.id, newStage, overStatus);
          }
        }
      }
    }

    // Reset activeId at the end
    setActiveId(null);
  };

  const getStageFromStatus = (status: TaskStatus): ProjectStage => {
    switch (status) {
      case 'unassigned': return 'technical-site-survey';
      case 'accepted': return 'preliminary-quotation';
      case 'working': return 'executive-design';
      case 'under-review': return 'quotation';
      case 'completed': return 'commissioning';
      default: return 'technical-site-survey';
    }
  };

  const handleCardClick = (task: Task) => {
    // First check mockKanbanChecklists, then fallback to mockChecklists
    const checklist = mockKanbanChecklists.find((cl: Checklist) => cl.taskId === task.id)
      || mockChecklists.find((cl: Checklist) => cl.taskId === task.id);
    setSelectedTask(task);
    setSelectedChecklist(checklist || null);
    setIsChecklistModalVisible(true);
  };

  const handleAddChecklistClick = (stage: ProjectStage) => {
    setSelectedStageForChecklist(stage);
    setChecklistTitle('');
    setIsAddChecklistModalVisible(true);
  };

  const handleAddWorklistClick = (stage: ProjectStage) => {
    setSelectedStageForWorklist(stage);
    setWorklistTitle('');
    setIsAddWorklistModalVisible(true);
  };

  const handleAddWorklistSubmit = () => {
    if (!worklistTitle.trim()) {
      message.error('Please enter a worklist title');
      return;
    }

    if (onTaskAdd && selectedStageForWorklist) {
      onTaskAdd(selectedStageForWorklist, {
        title: worklistTitle,
        description: '',
        completed: false,
        status: 'unassigned' // Explicitly set status so getTaskStatus respects it
      } as any);
      message.success(`Checklist "${worklistTitle}" created successfully!`);
    } else {
      console.log('onTaskAdd not provided or no stage selected');
    }

    setIsAddWorklistModalVisible(false);
    setWorklistTitle('');
    setSelectedStageForWorklist(null);
  };

  const handleAddWorklistCancel = () => {
    setIsAddWorklistModalVisible(false);
    setWorklistTitle('');
    setSelectedStageForWorklist(null);
  };

  const handleWorklistSave = (worklist: Checklist) => {
    // Here you would typically save the worklist to your backend
    console.log('Saving worklist:', worklist);
  };

  const handleAttachmentClick = (task: Task, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedTaskForAttachments(task);
    setIsAttachmentModalVisible(true);
  };

  const handleTaskSelection = (taskId: string, checked: boolean) => {
    const newSelectedTasks = new Set(selectedTasks);
    if (checked) {
      newSelectedTasks.add(taskId);
    } else {
      newSelectedTasks.delete(taskId);
    }
    setSelectedTasks(newSelectedTasks);
  };

  const handleApproval = (taskId: string, action: 'approve' | 'reject') => {
    if (action === 'approve') {
      // Move task to completed status
      onTaskUpdate(taskId, { completed: true });
    } else {
      // For reject, we could move it back to a different status or just log
      console.log(`Rejected task ${taskId}`);
    }
  };

  const handleBulkStatusChange = (newStatus: TaskStatus) => {
    const selectedTaskList = Array.from(selectedTasks);
    selectedTaskList.forEach(taskId => {
      const task = tasks.find(t => t.id === taskId);
      if (task) {
        // Map status to stage
        let newStage: ProjectStage;
        switch (newStatus) {
          case 'unassigned':
            newStage = 'technical-site-survey';
            break;
          case 'accepted':
            newStage = 'preliminary-quotation';
            break;
          case 'working':
            newStage = 'executive-design';
            break;
          case 'under-review':
            newStage = 'quotation';
            break;
          case 'completed':
            newStage = 'commissioning';
            break;
          default:
            newStage = 'technical-site-survey';
        }
        onTaskMove(taskId, newStage);
      }
    });
    setSelectedTasks(new Set());
    message.success(`${selectedTaskList.length} task(s) moved to ${newStatus.replace('-', ' ')}`);
  };

  const clearSelection = () => {
    setSelectedTasks(new Set());
  };

  // Handle expand all/collapse all functionality
  const handleExpandAll = () => {
    if (expandedStages.size === stageOrder.length) {
      // All are expanded, so collapse all
      setExpandedStages(new Set());
    } else {
      // Some or none are expanded, so expand all
      setExpandedStages(new Set(stageOrder));
    }
  };

  // Get unique assignees for filter
  const assignees = Array.from(new Set(tasks.map(task => task.assignee).filter(Boolean)));

  // Mock attachment data
  const mockAttachments = [
    {
      id: '1',
      name: 'site-survey-photo-1.jpg',
      type: 'image' as const,
      url: '/attachments/site-survey-photo-1.jpg',
      size: '2.4 MB',
      uploadedBy: 'John Smith',
      uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      thumbnail: '/images/image_1.jpg'
    },
    {
      id: '2',
      name: 'installation-plan.pdf',
      type: 'document' as const,
      url: '/attachments/installation-plan.pdf',
      size: '1.8 MB',
      uploadedBy: 'Sarah Johnson',
      uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: '3',
      name: 'equipment-video.mp4',
      type: 'video' as const,
      url: '/attachments/equipment-video.mp4',
      size: '15.2 MB',
      uploadedBy: 'Mike Wilson',
      uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: '4',
      name: 'progress-photo-2.jpg',
      type: 'image' as const,
      url: '/attachments/progress-photo-2.jpg',
      size: '3.1 MB',
      uploadedBy: 'David Lee',
      uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      thumbnail: '/images/image_2.jpg'
    }
  ];

  const activeTask = activeId ? tasks.find(task => task.id === activeId) : null;

  return (
    <>

      {/* Expand All Button */}
      <div style={{
        marginBottom: '0px',
        marginTop: '4px',
        display: 'flex',
        justifyContent: 'flex-end'
      }}>
        <div
          onClick={handleExpandAll}
          style={{
            color: '#E23151',
            fontSize: '12px',
            padding: '0px',
            cursor: 'pointer',
            textDecoration: 'underline',
            fontWeight: '500'
          }}
        >
          {expandedStages.size === stageOrder.length ? 'Collapse All' : 'Expand All'}
        </div>
      </div>

      {/* Bulk Action Links */}
      {selectedTasks.size > 0 && (
        <div style={{
          marginBottom: '8px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '4px 0'
        }}>
          <Text strong style={{ fontSize: '14px', color: '#262626' }}>
            {selectedTasks.size} task(s) selected
          </Text>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <Text
              onClick={() => handleBulkStatusChange('unassigned')}
              style={{
                color: '#E23151',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Move to Unassigned
            </Text>
            <Text
              onClick={() => handleBulkStatusChange('accepted')}
              style={{
                color: '#E23151',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Move to Assigned
            </Text>
            <Text
              onClick={() => handleBulkStatusChange('working')}
              style={{
                color: '#E23151',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Move to Working
            </Text>
            <Text
              onClick={() => handleBulkStatusChange('under-review')}
              style={{
                color: '#E23151',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Move to Under Review
            </Text>
            <Text
              onClick={() => handleBulkStatusChange('completed')}
              style={{
                color: '#E23151',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Move to Completed
            </Text>
            <Text
              onClick={clearSelection}
              style={{
                color: '#E23151',
                fontSize: '12px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Clear
            </Text>
          </div>
        </div>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {/* Status Headers - Always Visible */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${statusOrder.length}, minmax(0, 1fr))`,
          gap: '8px',
          marginBottom: '4px',
          marginTop: '0px'
        }}>
          {statusOrder.map((status) => (
            <div
              key={status}
              style={{
                textAlign: 'center',
                height: '38px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderBottom: `3px solid ${statusColors[status]}`,
                paddingBottom: '8px'
              }}
            >
              <Text strong style={{
                fontSize: '14px',
                color: '#666666',
                textTransform: 'uppercase'
              }}>
                {statusLabels[status]} <span style={{ color: statusColors[status], fontWeight: 'bold', marginLeft: '8px' }}>{tasksByStatus[status]?.length || 0}</span>
              </Text>
            </div>
          ))}
        </div>

        {/* Stages Container */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0px'
        }}>
          {stageOrder.map((stage) => {
            const stageTasks = tasksByStageGrouped[stage];
            const isExpanded = expandedStages.has(stage);

            return (
              <div key={stage} style={{ width: '100%' }}>
                {/* Stage Header */}
                <div
                  style={{
                    padding: '2px 6px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                  onClick={() => toggleStage(stage)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <FontAwesomeIcon icon={faChevronDown}
                      style={{
                        fontSize: '12px',
                        color: '#666',
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s'
                      }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                      <Text strong style={{ fontSize: '14px' }}>
                        {stageLabels[stage]}
                      </Text>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        ({stageTasks.length} work items)
                      </Text>
                      {(() => {
                        const completionPercentage = stageTasks.length > 0 ? Math.round((stageTasks.filter(task => task.completed).length / stageTasks.length) * 100) : 0;

                        // Determine stage status and color - distribute across different statuses
                        let stageStatus: 'in-progress' | 'completed' | 'delayed' = 'in-progress';
                        let statusColor = '#52c41a'; // Green for in-progress
                        let statusLabel = 'In Progress';
                        let statusBgColor = '#f6ffed'; // Light green background
                        let statusTextColor = '#52c41a'; // Dark green text
                        let statusBorderColor = '#52c41a'; // Green border

                        // Make commissioning stage always completed, or if completion is 100%
                        if (completionPercentage === 100 || stage === 'commissioning') {
                          stageStatus = 'completed';
                          statusColor = '#1890ff'; // Blue for completed
                          statusLabel = 'Completed';
                          statusBgColor = '#e6f7ff'; // Light blue background
                          statusTextColor = '#1890ff'; // Dark blue text
                          statusBorderColor = '#1890ff'; // Blue border
                        } else {
                          // Check if stage is delayed based on current date and stage timeline
                          // Distribute statuses: some delayed, some in progress
                          const currentDate = new Date();
                          let isDelayed = false;

                          switch (stage) {
                            case 'technical-site-survey':
                              // Completed or delayed based on date
                              isDelayed = currentDate > new Date('2024-02-28');
                              break;
                            case 'preliminary-quotation':
                              // In progress (not delayed)
                              isDelayed = false;
                              break;
                            case 'executive-design':
                              // Delayed if past end date
                              isDelayed = currentDate > new Date('2024-04-30');
                              break;
                            case 'quotation':
                              // In progress (not delayed)
                              isDelayed = false;
                              break;
                            case 'permitting':
                              // Delayed if past end date
                              isDelayed = currentDate > new Date('2024-06-30');
                              break;
                            case 'installation-planning':
                              // Delayed if past end date
                              isDelayed = currentDate > new Date('2024-08-31');
                              break;
                            case 'installation':
                              // Delayed if past end date
                              isDelayed = currentDate > new Date('2024-10-31');
                              break;
                            case 'grid-connection-waiting':
                              // Delayed if past end date
                              isDelayed = currentDate > new Date('2024-11-30');
                              break;
                            // 'commissioning' is handled above as completed, so it won't reach here
                            default:
                              isDelayed = false;
                              break;
                          }

                          if (isDelayed) {
                            stageStatus = 'delayed';
                            statusColor = '#ff4d4f'; // Red for delayed
                            statusLabel = 'Delayed';
                            statusBgColor = '#fff1f0'; // Light red background
                            statusTextColor = '#ff4d4f'; // Dark red text
                            statusBorderColor = '#ff4d4f'; // Red border
                          } else {
                            // In progress - keep green colors
                            statusBgColor = '#f6ffed'; // Light green background
                            statusTextColor = '#52c41a'; // Dark green text
                            statusBorderColor = '#52c41a'; // Green border
                          }
                        }

                        return (
                          <>
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              marginLeft: '4px',
                              padding: '1px 4px',
                              backgroundColor: '#f5f5f5',
                              borderRadius: '3px'
                            }}>
                              <FontAwesomeIcon icon={faCalendar} style={{ fontSize: '12px', color: '#8c8c8c' }} />
                              <Text style={{ fontSize: '12px', color: '#666', fontWeight: '500' }}>
                                {stage === 'technical-site-survey' && 'Jan 15 - Feb 28'}
                                {stage === 'preliminary-quotation' && 'Mar 1 - Mar 31'}
                                {stage === 'executive-design' && 'Apr 1 - Apr 30'}
                                {stage === 'quotation' && 'May 1 - May 15'}
                                {stage === 'permitting' && 'May 16 - Jun 30'}
                                {stage === 'installation-planning' && 'Jul 1 - Aug 31'}
                                {stage === 'installation' && 'Sep 1 - Oct 31'}
                                {stage === 'grid-connection-waiting' && 'Nov 1 - Nov 30'}
                                {stage === 'commissioning' && 'Dec 1 - Dec 31'}
                              </Text>
                              {/* Progress bar with status color */}
                              <div style={{
                                width: '60px',
                                height: '6px',
                                backgroundColor: '#f0f0f0',
                                borderRadius: '3px',
                                overflow: 'hidden'
                              }}>
                                <div style={{
                                  width: `${completionPercentage}%`,
                                  height: '100%',
                                  backgroundColor: statusColor,
                                  borderRadius: '3px',
                                  transition: 'width 0.3s ease'
                                }} />
                              </div>
                              <Text style={{
                                fontSize: '12px',
                                fontWeight: '600',
                                color: statusColor,
                                minWidth: '35px'
                              }}>
                                {completionPercentage}%
                              </Text>
                            </div>
                            {/* Status Chip - moved after progress bar */}
                            <Tag
                              style={{
                                margin: 0,
                                fontSize: '11px',
                                fontWeight: '500',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                backgroundColor: statusBgColor,
                                color: statusTextColor,
                                border: `1px solid ${statusBorderColor}`
                              }}
                            >
                              {statusLabel}
                            </Tag>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>

                {/* Expanded Work Items */}
                {isExpanded && (
                  <div style={{
                    marginTop: '2px',
                    padding: '2px'
                  }}>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${statusOrder.length}, minmax(0, 1fr))`,
                      gap: '8px',
                      minHeight: '300px'
                    }}>
                      {statusOrder.map((status) => {
                        const statusTasks = stageTasks.filter((task) => getTaskStatus(task) === status);

                        // Create a unique droppable ID that includes both stage and status
                        // Use :: as separator since stage names contain hyphens
                        const droppableId = `${stage}::${status}`;

                        return (
                          <DroppableStatusColumn
                            key={status}
                            id={droppableId}
                            status={status as TaskStatus}
                            stage={stage}
                          >


                            <SortableContext
                              items={statusTasks.map((task: Task) => task.id)}
                              strategy={verticalListSortingStrategy}
                            >
                              <div style={{ flex: 1, overflowY: 'auto', maxHeight: '400px' }}>
                                {statusTasks.length === 0 ? (
                                  <div style={{
                                    textAlign: 'center',
                                    padding: '6px 4px',
                                    color: '#8c8c8c',
                                    fontSize: '11px',
                                    border: '1px dashed #f0f0f0',
                                    borderRadius: '3px',
                                    height: '24px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}>
                                    No tasks
                                  </div>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {statusTasks.map((task: Task) => (
                                      <SortableTaskItem
                                        key={task.id}
                                        task={task}
                                        taskStatus={getTaskStatus(task) as TaskStatus}
                                        getPriorityColor={getPriorityColor}
                                        onTaskUpdate={onTaskUpdate}
                                        getStageColor={getStageColor}
                                        stageLabels={stageLabels}
                                        onCardClick={handleCardClick}
                                        onAttachmentClick={handleAttachmentClick}
                                        onTaskSelection={handleTaskSelection}
                                        isSelected={selectedTasks.has(task.id)}
                                        project={project}
                                      />
                                    ))}
                                  </div>
                                )}
                              </div>
                            </SortableContext>

                            {/* Add Checklist Button - Only in unassigned status column */}
                            {status === 'unassigned' && (
                              <div style={{ marginTop: '8px' }}>
                                <Button
                                  type="text"
                                  size="small"
                                  icon={<PlusOutlined />}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddWorklistClick(stage as ProjectStage);
                                  }}
                                  style={{
                                    color: '#E23151',
                                    fontSize: '11px',
                                    height: '24px',
                                    padding: '0 8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    border: 'none',
                                    borderRadius: '4px',
                                    backgroundColor: 'rgba(226, 49, 81, 0.06)',
                                    width: '100%',
                                    justifyContent: 'center',
                                    boxShadow: 'none',
                                    fontWeight: 500,
                                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'rgba(226, 49, 81, 0.12)';
                                    e.currentTarget.style.transform = 'translateY(-1px)';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'rgba(226, 49, 81, 0.06)';
                                    e.currentTarget.style.transform = 'translateY(0)';
                                  }}
                                >
                                  Add Checklist
                                </Button>
                              </div>
                            )}
                          </DroppableStatusColumn>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div >

        <DragOverlay>
          {activeTask ? (
            <div
              style={{
                width: '100%',
                minHeight: '48px',
                padding: '6px',
                background: '#F6F6F6',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                gap: '3px',
                cursor: 'grabbing',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                opacity: 0.95,
                transform: 'rotate(2deg)'
              }}
            >
              <div style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '3px'
              }}>
                <div style={{
                  flex: '1 1 0',
                  color: 'black',
                  fontSize: '12px',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
                  fontWeight: '700',
                  lineHeight: '14.4px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  minWidth: 0
                }}>
                  {activeTask.title}
                </div>
                <div style={{
                  color: 'black',
                  fontSize: '11px',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
                  fontWeight: '400',
                  lineHeight: '13px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '80px',
                  marginLeft: '6px'
                }}>
                  {activeTask.assignee || 'Unassigned'}
                </div>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext >

      <ChecklistModal
        visible={isChecklistModalVisible}
        onClose={() => setIsChecklistModalVisible(false)}
        task={selectedTask}
        checklist={selectedChecklist}
        onSave={handleWorklistSave}
        onTaskUpdate={onTaskUpdate}
        reducedMargins={true}
        hideSaveButton={true}
        project={project}
        allTasks={tasks.map(t => ({ id: t.id, text: t.title }))}
      />

      <AttachmentModal
        visible={isAttachmentModalVisible}
        onClose={() => setIsAttachmentModalVisible(false)}
        attachments={mockAttachments}
        taskName={selectedTaskForAttachments?.title}
      />

      {/* Add Checklist Modal */}
      <Modal
        title="Add New Checklist"
        open={isAddWorklistModalVisible}
        onCancel={handleAddWorklistCancel}
        footer={[
          <Button key="cancel" onClick={handleAddWorklistCancel}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            onClick={handleAddWorklistSubmit}
            style={{
              backgroundColor: colors.primary.main,
              borderColor: colors.primary.main,
              color: 'white'
            }}
          >
            Create Checklist
          </Button>
        ]}
        width={400}
        centered={true}
        destroyOnClose={true}
      >
        <div style={{ padding: '16px 0' }}>
          <div style={{ marginBottom: '16px' }}>
            <Text strong style={{ display: 'block', marginBottom: '8px' }}>
              Checklist Title *
            </Text>
            <Input
              placeholder="Enter checklist title"
              value={worklistTitle}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWorklistTitle(e.target.value)}
              onPressEnter={handleAddWorklistSubmit}
            />
          </div>
          {selectedStageForWorklist && (
            <div style={{ marginBottom: '16px' }}>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                Creating checklist for stage: <Text strong>{stageLabels[selectedStageForWorklist]}</Text>
              </Text>
            </div>
          )}
        </div>
      </Modal>

    </>
  );
};

export default KanbanView; 