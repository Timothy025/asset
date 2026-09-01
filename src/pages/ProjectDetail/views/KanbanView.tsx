import React, { useState, useMemo, useRef } from 'react';
import dayjs from 'dayjs';
import {
  Typography,
  Button,
  Input,
  message,
  Select,
  DatePicker,
  Modal,
  Tooltip,
  Popconfirm,
  Tag,
  Avatar,
  List,
  Divider,
  Card
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperclip, faCalendar, faCaretDown, faCircleCheck, faCircleXmark, faFlag, faGripVertical, faBan } from '@fortawesome/free-solid-svg-icons';
import { ExclamationCircleOutlined, PlusOutlined, FilterFilled } from '@ant-design/icons';
import { DndContext, closestCenter, DragEndEvent, KeyboardSensor, PointerSensor, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task, ProjectStage, ProjectDetailData } from '../ProjectDetail';
import { colors } from '../../../styles/theme';
import ChecklistModal from '../../../components/ChecklistModal';
import AttachmentModal from '../../../components/AttachmentModal';
import { mockChecklists, Checklist, ChecklistItem } from '../data/mockData';
import { analyzeDependencyImpact, analyzeProjectDateImpact, ProjectDateImpact, DependencyImpact } from '../../../utils/dependencyUtils';
import DateChangeConfirmationModal from '../../../components/DateChangeConfirmationModal/DateChangeConfirmationModal';

const { Text } = Typography;
const { TextArea } = Input;

// Sample checklist items (mixed types) used so modals are not empty
const DEFAULT_KANBAN_CHECKLIST_ITEMS: Omit<ChecklistItem, 'id'>[] = [
  { type: 'string', label: 'Title / Name', value: '', required: true, placeholder: 'Enter name' },
  { type: 'textarea', label: 'Description', value: '', required: false, placeholder: 'Add description' },
  { type: 'number', label: 'Quantity / Count', value: undefined, required: false, placeholder: 'Enter number' },
  { type: 'date', label: 'Target Date', value: undefined, required: false },
  { type: 'select', label: 'Status', value: 'Not started', required: true, options: ['Not started', 'In progress', 'Done', 'Blocked'] },
  { type: 'select', label: 'Priority', value: 'Medium', required: false, options: ['Low', 'Medium', 'High', 'Urgent'] },
  { type: 'string', label: 'Assignee', value: '', required: false, placeholder: 'Assign to' },
  { type: 'document', label: 'Attachment', required: false, description: 'Upload supporting document' },
];

function getChecklistItemsForTask(taskId: string): ChecklistItem[] {
  return DEFAULT_KANBAN_CHECKLIST_ITEMS.map((item, index) => ({
    ...item,
    id: `${taskId}-item-${index + 1}`,
  }));
}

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
  },
  {
    id: 'task-kanban-044',
    title: 'Site Safety Inspection',
    description: 'Perform safety inspection at site',
    stage: 'technical-site-survey',
    completed: true,
    dueDate: '2024-02-15',
    assignee: 'Safety Team',
    priority: 'high',
    tags: ['safety'],
    estimatedHours: 10,
    workgroup: 'Safety',
    createdAt: '2024-01-15',
    updatedAt: '2024-02-15'
  },
  {
    id: 'task-kanban-045',
    title: 'Draft Quotation Details',
    description: 'Draft the initial quotation details',
    stage: 'preliminary-quotation',
    completed: false,
    dueDate: '2024-03-20',
    priority: 'medium',
    tags: ['draft'],
    estimatedHours: 12,
    workgroup: 'Sales Team',
    createdAt: '2024-03-10',
    updatedAt: '2024-03-10'
  },
  {
    id: 'task-kanban-046',
    title: 'Design Blueprint Review',
    description: 'Review the design blueprints',
    stage: 'executive-design',
    completed: false,
    dueDate: '2024-04-10',
    assignee: 'Alice Walker',
    priority: 'high',
    tags: ['blueprint'],
    estimatedHours: 20,
    workgroup: 'Design Team',
    createdAt: '2024-04-01',
    updatedAt: '2024-04-05'
  },
  {
    id: 'task-kanban-047',
    title: 'Quotation Adjustments',
    description: 'Adjust quotation based on feedback',
    stage: 'quotation',
    completed: false,
    dueDate: '2024-05-10',
    assignee: 'Mike Chen',
    priority: 'medium',
    tags: ['adjustments'],
    estimatedHours: 8,
    workgroup: 'Sales Team',
    createdAt: '2024-05-02',
    updatedAt: '2024-05-05'
  },
  {
    id: 'task-kanban-048',
    title: 'Local Authority Follow-up',
    description: 'Follow up with local authorities on permits',
    stage: 'permitting',
    completed: false,
    dueDate: '2024-06-15',
    assignee: 'Emily Davis',
    priority: 'urgent',
    tags: ['local', 'follow-up'],
    estimatedHours: 15,
    workgroup: 'Legal',
    createdAt: '2024-06-01',
    updatedAt: '2024-06-10'
  },
  {
    id: 'task-kanban-049',
    title: 'Finalize Installation Dates',
    description: 'Finalize dates with contractors',
    stage: 'installation-planning',
    completed: true,
    dueDate: '2024-08-10',
    assignee: 'David Kim',
    priority: 'high',
    tags: ['scheduling'],
    estimatedHours: 24,
    workgroup: 'Project Management',
    createdAt: '2024-07-20',
    updatedAt: '2024-08-01'
  },
  {
    id: 'task-kanban-050',
    title: 'Prepare Site for Installation',
    description: 'Site prep work before actual installation',
    stage: 'installation',
    completed: false,
    dueDate: '2024-09-10',
    priority: 'medium',
    tags: ['prep'],
    estimatedHours: 40,
    workgroup: 'Installation Team',
    createdAt: '2024-09-01',
    updatedAt: '2024-09-01'
  },
  {
    id: 'task-kanban-051',
    title: 'Grid Provider Communication',
    description: 'Communicate with grid provider for connection details',
    stage: 'grid-connection-waiting',
    completed: false,
    dueDate: '2024-11-05',
    assignee: 'Alex Rodriguez',
    priority: 'high',
    tags: ['grid', 'communication'],
    estimatedHours: 12,
    workgroup: 'Utilities',
    createdAt: '2024-11-01',
    updatedAt: '2024-11-02'
  },
  {
    id: 'task-kanban-052',
    title: 'Initial Commissioning Steps',
    description: 'Perform initial commissioning steps',
    stage: 'commissioning',
    completed: false,
    dueDate: '2024-12-05',
    assignee: 'Sarah Johnson',
    priority: 'medium',
    tags: ['commissioning'],
    estimatedHours: 24,
    workgroup: 'Technical Team',
    createdAt: '2024-12-01',
    updatedAt: '2024-12-03'
  },
  {
    id: 'task-kanban-053',
    title: 'Review Survey Results',
    description: 'Review the technical site survey results',
    stage: 'technical-site-survey',
    completed: false,
    dueDate: '2024-02-28',
    assignee: 'Mike Chen',
    priority: 'high',
    tags: ['review'],
    estimatedHours: 16,
    workgroup: 'Technical Team',
    createdAt: '2024-02-20',
    updatedAt: '2024-02-25'
  },
  {
    id: 'task-kanban-054',
    title: 'Finalize Preliminary Quote',
    description: 'Finalize the preliminary quotation',
    stage: 'preliminary-quotation',
    completed: true,
    dueDate: '2024-03-31',
    assignee: 'Emily Davis',
    priority: 'high',
    tags: ['finalize'],
    estimatedHours: 20,
    workgroup: 'Finance',
    createdAt: '2024-03-25',
    updatedAt: '2024-03-30'
  },
  {
    id: 'task-kanban-055',
    title: 'Executive Design Sign-off',
    description: 'Get sign-off on executive design',
    stage: 'executive-design',
    completed: false,
    dueDate: '2024-04-30',
    priority: 'urgent',
    tags: ['sign-off'],
    estimatedHours: 8,
    workgroup: 'Management',
    createdAt: '2024-04-20',
    updatedAt: '2024-04-20'
  },
  {
    id: 'task-kanban-056',
    title: 'Approve Final Quotation',
    description: 'Approve the final quotation for the project',
    stage: 'quotation',
    completed: false,
    dueDate: '2024-05-15',
    assignee: 'John Smith',
    priority: 'high',
    tags: ['approval'],
    estimatedHours: 10,
    workgroup: 'Sales Team',
    createdAt: '2024-05-10',
    updatedAt: '2024-05-12'
  },
  {
    id: 'task-kanban-057',
    title: 'Permit Payment Processing',
    description: 'Process payments for all permits',
    stage: 'permitting',
    completed: false,
    dueDate: '2024-06-30',
    assignee: 'Finance Team',
    priority: 'medium',
    tags: ['payment'],
    estimatedHours: 12,
    workgroup: 'Finance',
    createdAt: '2024-06-20',
    updatedAt: '2024-06-25'
  },
  {
    id: 'task-kanban-058',
    title: 'Installation Planning Review',
    description: 'Review the overall installation plan',
    stage: 'installation-planning',
    completed: false,
    dueDate: '2024-08-31',
    assignee: 'Sarah Johnson',
    priority: 'high',
    tags: ['review'],
    estimatedHours: 16,
    workgroup: 'Project Management',
    createdAt: '2024-08-15',
    updatedAt: '2024-08-20'
  },
  {
    id: 'task-kanban-059',
    title: 'Site Cleanup',
    description: 'Clean up the site after installation',
    stage: 'installation',
    completed: true,
    dueDate: '2024-10-31',
    assignee: 'Contractor Team B',
    priority: 'low',
    tags: ['cleanup'],
    estimatedHours: 24,
    workgroup: 'Installation Team',
    createdAt: '2024-10-25',
    updatedAt: '2024-10-31'
  },
  {
    id: 'task-kanban-060',
    title: 'Grid Connection Scheduling',
    description: 'Schedule the final grid connection',
    stage: 'grid-connection-waiting',
    completed: false,
    dueDate: '2024-11-30',
    priority: 'urgent',
    tags: ['scheduling'],
    estimatedHours: 15,
    workgroup: 'Utilities',
    createdAt: '2024-11-20',
    updatedAt: '2024-11-20'
  }
];

// Mock checklist data for all stages (with sample items so modals are not empty)
const KANBAN_TASK_IDS = [
  'task-kanban-001', 'task-kanban-002', 'task-kanban-003',
  'task-kanban-004', 'task-kanban-005', 'task-kanban-006', 'task-kanban-007',
  'task-kanban-008', 'task-kanban-009', 'task-kanban-010', 'task-kanban-011',
  'task-kanban-012', 'task-kanban-013', 'task-kanban-014', 'task-kanban-015',
  'task-kanban-016', 'task-kanban-017', 'task-kanban-018', 'task-kanban-019',
  'task-kanban-020', 'task-kanban-021', 'task-kanban-022', 'task-kanban-023',
  'task-kanban-025', 'task-kanban-026', 'task-kanban-027', 'task-kanban-028',
  'task-kanban-030', 'task-kanban-031', 'task-kanban-032', 'task-kanban-033',
  'task-kanban-036', 'task-kanban-037', 'task-kanban-038', 'task-kanban-043',
  'task-kanban-044', 'task-kanban-045', 'task-kanban-046', 'task-kanban-047',
  'task-kanban-048', 'task-kanban-049', 'task-kanban-050', 'task-kanban-051',
  'task-kanban-052', 'task-kanban-053', 'task-kanban-054', 'task-kanban-055',
  'task-kanban-056', 'task-kanban-057', 'task-kanban-058', 'task-kanban-059',
  'task-kanban-060',
];

export const mockKanbanChecklists: Checklist[] = KANBAN_TASK_IDS.map((taskId) => ({
  taskId,
  items: getChecklistItemsForTask(taskId),
}));

type TaskStatus = 'unassigned' | 'assigned' | 'accepted' | 'working' | 'under-review' | 'completed';

export const isTaskDelayed = (task: Task) => {
  if (task.completed) return false;
  // Match either task-001 or task-kanban-001
  const isDelayed = ['001', '003', '007', '012', '015', '019', '020'].some(
    id => task.id.endsWith(`-${id}`)
  );
  return isDelayed;
};



const KANBAN_STATUS_COLUMN_PREFIX = 'kanban-status-column';

const getStatusColumnId = (stage: ProjectStage, status: TaskStatus) => {
  return `${KANBAN_STATUS_COLUMN_PREFIX}:${stage}:${status}`;
};

const parseStatusColumnId = (value: string): { stage: ProjectStage; status: TaskStatus } | null => {
  if (!value.startsWith(`${KANBAN_STATUS_COLUMN_PREFIX}:`)) {
    return null;
  }

  const [, stage, status] = value.split(':');
  if (!stage || !status) {
    return null;
  }

  return {
    stage: stage as ProjectStage,
    status: status as TaskStatus
  };
};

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
  onProjectUpdate?: (updates: Partial<ProjectDetailData>) => void;
  onTaskAdd?: (stage: ProjectStage, task: Partial<Task>) => void;
  openFCModalForMilestone?: (milestoneId: string) => void;
  searchKeyword?: string;
}

interface KanbanTaskCardProps {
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
  isChecklistNotApplicable?: boolean;
  handleApproval: (taskId: string, action: 'approve' | 'reject', comment?: string) => void;
  isFiltered?: boolean;
}

interface KanbanDropLaneProps {
  columnId: string;
  children: React.ReactNode;
}

const KanbanDropLane: React.FC<KanbanDropLaneProps> = ({ columnId, children }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: columnId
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
        border: `1px solid ${isOver ? '#91caff' : '#f0f0f0'}`,
        backgroundColor: isOver ? '#f0f7ff' : 'white',
        boxShadow: isOver ? '0 0 0 1px rgba(24, 144, 255, 0.08)' : 'none',
        transition: 'background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease'
      }}
    >
      {children}
    </div>
  );
};

const KanbanTaskCard: React.FC<KanbanTaskCardProps> = ({ task, taskStatus, getPriorityColor, onTaskUpdate, getStageColor, stageLabels, onCardClick, onAttachmentClick, onTaskSelection, isSelected, project, isChecklistNotApplicable = false, handleApproval, isFiltered = false }) => {
  const [isHovered, setIsHovered] = useState(false);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: task.id
  });

  const formatDateRange = (startDate: string, endDate?: string) => {
    const start = dayjs(startDate);
    const startFormatted = start.format('D MMM YYYY');

    if (!endDate) {
      return startFormatted;
    }

    const end = dayjs(endDate);
    const endFormatted = end.format('D MMM YYYY');

    return `${startFormatted} - ${endFormatted}`;
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#666666';
      case 'assigned': return '#13c2c2';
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
      case 'assigned': return '#006d75';
      case 'accepted': return '#177A00';
      case 'working': return '#0054C9';
      case 'under-review': return '#866B00';
      case 'completed': return '#0054C9';
      default: return '#000000';
    }
  };

  const isCompleted = task.completed;

  // Check if task is delayed
  const isDelayed = isTaskDelayed(task);

  // Helper to get delay info (delay % and specific checklist causing delay)
  const getDelayInfo = (taskId: string, title: string) => {
    const match = taskId.match(/\d+/);
    const num = match ? parseInt(match[0], 10) : 1;
    
    const delayChecklistMap: Record<string, { percent: number; checklistName: string }> = {
      'task-001': { percent: 18, checklistName: 'Site Survey & Structural Inspection Checklist' },
      'task-003': { percent: 24, checklistName: 'Transformer & HT Panel Inspection Checklist' },
      'task-007': { percent: 15, checklistName: 'DSO Metering & Protection Relay Test Checklist' },
      'task-012': { percent: 30, checklistName: 'Earthing & Lightning Protection Audit Checklist' },
      'task-015': { percent: 22, checklistName: 'Grid Interconnect & Safety Test Checklist' },
      'task-019': { percent: 28, checklistName: 'CEIG Statutory Clearance Checklist' },
      'task-020': { percent: 14, checklistName: 'Final Load Balancing Audit Checklist' },
    };

    if (delayChecklistMap[taskId]) {
      return delayChecklistMap[taskId];
    }

    const percent = ((num * 7) % 25) + 12;
    return {
      percent,
      checklistName: `${title} Checklist`
    };
  };

  const delayInfo = isDelayed ? getDelayInfo(task.id, task.title) : null;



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

  const openChecklist = (e: React.MouseEvent | React.KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('[data-card-no-open]')) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    onCardClick(task);
  };

  return (
    <div
      ref={setNodeRef}
      role="button"
      tabIndex={0}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        width: '100%',
        minHeight: '48px',
        padding: '6px',
        background: isChecklistNotApplicable ? '#e8e8e8' : (isDelayed ? '#ffebee' : '#F6F6F6'),
        borderRadius: '8px',
        borderLeft: hasMilestone ? `3px solid ${isChecklistNotApplicable ? '#bfbfbf' : '#722ed1'}` : 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        gap: '3px',
        cursor: isDragging ? 'grabbing' : 'pointer',
        position: 'relative',
        boxSizing: 'border-box',
        pointerEvents: 'auto',
        opacity: isDragging ? 0.72 : 1,
        boxShadow: isDragging ? '0 10px 22px rgba(0, 0, 0, 0.18)' : 'none',
        zIndex: isDragging ? 3 : 1
      }}
      onClick={openChecklist}
      onMouseDown={openChecklist}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          openChecklist(e);
        }
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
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
          data-card-no-open
          style={{
            width: 16,
            height: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 4,
            flexShrink: 0,
            color: isChecklistNotApplicable ? '#bfbfbf' : '#8c8c8c',
            opacity: isHovered || isDragging ? 1 : 0,
            pointerEvents: isHovered || isDragging ? 'auto' : 'none',
            cursor: isDragging ? 'grabbing' : 'grab',
            backgroundColor: isHovered || isDragging ? 'rgba(0, 0, 0, 0.04)' : 'transparent',
            transition: 'opacity 0.2s ease, background-color 0.2s ease',
            touchAction: 'none'
          }}
          onClick={(e) => e.stopPropagation()}
          {...attributes}
          {...listeners}
        >
          <FontAwesomeIcon
            icon={faGripVertical}
            style={{
              fontSize: '11px'
            }}
          />
        </div>
        <div
          data-card-no-open
          style={{
            width: 16,
            height: 16,
            background: isSelected ? '#ff4d4f' : (isChecklistNotApplicable ? '#f5f5f5' : 'white'),
            borderRadius: 2,
            border: `1px solid ${isSelected ? '#ff4d4f' : (isChecklistNotApplicable ? '#cfcfcf' : '#D9D9D9')}`,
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
                color: isChecklistNotApplicable ? '#bfbfbf' : '#722ed1',
                padding: '2px',
                minWidth: '16px'
              }}
            >
              <FontAwesomeIcon
                icon={faFlag}
                style={{
                  fontSize: '13px',
                  fontWeight: 'bold',
                  color: isChecklistNotApplicable ? '#bfbfbf' : '#722ed1'
                }}
              />
            </div>
          </Tooltip>
        )}
        <div style={{
          flex: '1 1 0',
          color: isChecklistNotApplicable ? '#8c8c8c' : (linkedMilestone ? '#722ed1' : 'black'),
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
          color: isChecklistNotApplicable ? '#8c8c8c' : 'black',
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
                const assignees = (task.assignee || '').split(',').map((a: string) => a.trim());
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
            data-card-no-open
            style={{
              width: 16,
              height: 16,
              position: 'relative',
              background: isChecklistNotApplicable ? '#d9d9d9' : 'rgba(25, 144, 255, 0.10)',
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0
            }}
            onClick={(e) => { e.stopPropagation(); onAttachmentClick(task, e); }}
          >
            <FontAwesomeIcon icon={faPaperclip}
              style={{
                fontSize: 10,
                color: isChecklistNotApplicable ? '#8c8c8c' : '#1990FF'
              }}
            />
          </div>
        )}
      </div>

      {/* Delay Information Banner if task is delayed */}
      {isDelayed && delayInfo && !isFiltered && (
        <div style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
          backgroundColor: '#fff1f0',
          border: '1px solid #ffa39e',
          borderRadius: '4px',
          padding: '4px 6px',
          boxSizing: 'border-box',
          margin: '2px 0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <Tag color="red" style={{ fontSize: '10px', fontWeight: 700, margin: 0, padding: '0 4px', lineHeight: '16px' }}>
              +{delayInfo.percent}% Delay
            </Tag>
            <Text style={{ fontSize: '10px', color: '#ff4d4f', fontWeight: 600 }}>
              Overdue
            </Text>
          </div>
          <Text style={{ fontSize: '10px', color: '#cf1322', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            <span style={{ fontWeight: 600 }}>Delaying Checklist:</span> {delayInfo.checklistName}
          </Text>
        </div>
      )}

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
            color: isChecklistNotApplicable ? '#8c8c8c' : 'black',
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
              return formatDateRange(task.dueDate, endDate.toISOString()?.split('T')?.[0] || '');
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
            const match = task?.id?.match(/\d+/);
            const taskIdNum = match ? parseInt(match[0], 10) : 1;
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
                    background: isChecklistNotApplicable ? '#bfbfbf' : '#1990FF',
                    borderRadius: '10px'
                  }} />
                </div>
                <div style={{
                  color: isChecklistNotApplicable ? '#8c8c8c' : '#1990FF',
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

const KanbanView: React.FC<KanbanViewProps> = ({
  tasks,
  tasksByStage,
  stageOrder,
  stageLabels,
  getStageColor,
  getPriorityColor,
  onTaskUpdate,
  onProjectUpdate,
  onTaskMove,
  expandAll,
  project,
  onTaskAdd,
  openFCModalForMilestone,
  searchKeyword
}) => {
  const [kanbanChecklists, setKanbanChecklists] = useState<Checklist[]>(() => mockKanbanChecklists);
  const [isChecklistModalVisible, setIsChecklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false);
  const [selectedTaskForAttachments, setSelectedTaskForAttachments] = useState<Task | null>(null);
  const confirmModalRef = useRef<any>(null);
  const movingTaskRef = useRef<Task | null>(null);
  const movingDestinationRef = useRef<{ stage: ProjectStage; status: TaskStatus } | null>(null);
  
  // Approval Modal State
  const [approvalModalVisible, setApprovalModalVisible] = useState(false);
  const [approvalComment, setApprovalComment] = useState('');
  const [pendingApprovalAction, setPendingApprovalAction] = useState<{ taskId: string, action: 'approve' | 'reject' } | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [notApplicableTaskIds, setNotApplicableTaskIds] = useState<Set<string>>(new Set());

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
    const isNowNotApplicable = !stageNotApplicable[stage];

    setStageNotApplicable(prev => ({
      ...prev,
      [stage]: isNowNotApplicable
    }));

    if (isNowNotApplicable) {
      setExpandedStages(e => {
        const newSet = new Set(e);
        newSet.delete(stage);
        return newSet;
      });
    } else {
      setExpandedStages(e => new Set([...e, stage]));
    }
  };

  // New modal state for Add Checklist
  const [isAddChecklistModalVisible, setIsAddChecklistModalVisible] = useState(false);
  const [checklistTitle, setChecklistTitle] = useState('');
  const [selectedStageForChecklist, setSelectedStageForChecklist] = useState<ProjectStage | null>(null);

  // Worklist modal state
  const [isAddWorklistModalVisible, setIsAddWorklistModalVisible] = useState(false);
  const [worklistTitle, setWorklistTitle] = useState('');
  const [selectedStageForWorklist, setSelectedStageForWorklist] = useState<ProjectStage | null>(null);
  const [selectedWorklist, setSelectedWorklist] = useState<any>(null);
  const [worklistDateRange, setWorklistDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [worklistDependency, setWorklistDependency] = useState<{
    targetId: string | null;
    type: 'FS' | 'SS' | 'FF' | 'SF';
    delayType: 'lag' | 'lead';
    lagDays: number;
    duration: number;
  }>({
    targetId: null,
    type: 'FS',
    delayType: 'lag',
    lagDays: 0,
    duration: 0
  });

  const [addConfirmVisible, setAddConfirmVisible] = useState(false);
  const [pendingAddImpacts, setPendingAddImpacts] = useState<{
    dependencyImpacts: DependencyImpact[];
    projectDateImpact: ProjectDateImpact;
    newTask: Task;
  } | null>(null);

  // Define status columns for the Kanban board
  const statusOrder = ['unassigned', 'accepted', 'assigned', 'working', 'under-review', 'completed'];
  const statusLabels: Record<string, string> = {
    'unassigned': 'Unassigned',
    'assigned': 'Assigned',
    'accepted': 'Accepted',
    'working': 'Working',
    'under-review': 'Under Review',
    'completed': 'Completed'
  };

  const statusColors: Record<string, string> = {
    'unassigned': '#666666',
    'assigned': '#13c2c2',
    'accepted': '#52c41a',
    'working': '#1890ff',
    'under-review': '#faad14',
    'completed': '#722ed1'
  };

  // Function to determine task status
  const getTaskStatus = (task: Task): string => {
    if (notApplicableTaskIds.has(task.id)) return 'unassigned';

    if (task.completed || task.status === 'completed') return 'completed';

    // If task has a specific status assigned, use it
    if (task.status) return task.status;

    // Extract numeric part from task ID (e.g., 'task-kanban-001' -> 1, 'task-001' -> 1)
    const numericMatch = (task.id || '').match(/\d+/);
    const taskId = numericMatch ? parseInt(numericMatch[0], 10) : 0;
    if (isNaN(taskId)) return 'unassigned';
    if (taskId % 6 === 0) return 'unassigned';
    if (taskId % 6 === 1) return 'accepted';
    if (taskId % 6 === 2) return 'assigned';
    if (taskId % 6 === 3) return 'working';
    if (taskId % 6 === 4) return 'under-review';
    return 'completed';
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#666666';
      case 'assigned': return '#13c2c2';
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

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 4
      }
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  );

  const resolveDropDestination = (overId: string | null | undefined) => {
    if (!overId) {
      return null;
    }

    const parsedColumn = parseStatusColumnId(overId);
    if (parsedColumn) {
      return parsedColumn;
    }

    const overTask = tasks.find((task) => task.id === overId);
    if (!overTask) {
      return null;
    }

    return {
      stage: overTask.stage,
      status: getTaskStatus(overTask) as TaskStatus
    };
  };

  const getChecklistForTask = (taskId: string): Checklist => (
    kanbanChecklists.find((cl: Checklist) => cl.taskId === taskId)
    || mockChecklists.find((cl: Checklist) => cl.taskId === taskId)
    || { taskId, items: getChecklistItemsForTask(taskId) }
  );

  const hasChecklistValue = (value: unknown): boolean => {
    if (value === undefined || value === null) return false;
    if (typeof value === 'string') return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    return true;
  };

  const getIncompleteRequiredChecklistItems = (task: Task): ChecklistItem[] => {
    const checklist = getChecklistForTask(task.id);
    const taskValues = task as unknown as Record<string, unknown>;

    return checklist.items.filter((item) => {
      if (!item.required || item.notApplicable) {
        return false;
      }

      return !hasChecklistValue(taskValues[item.id]) && !hasChecklistValue(item.value);
    });
  };

  const moveTaskToDestination = (activeTask: Task, destination: { stage: ProjectStage; status: TaskStatus }) => {
    if (notApplicableTaskIds.has(activeTask.id) && destination.status !== 'unassigned') {
      setNotApplicableTaskIds((prev) => {
        const next = new Set(prev);
        next.delete(activeTask.id);
        return next;
      });
    }

    onTaskMove(activeTask.id, destination.stage, destination.status);
    onTaskUpdate(activeTask.id, { completed: destination.status === 'completed' });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const activeTaskId = String(event.active.id);
    const activeTask = tasks.find((task) => task.id === activeTaskId);
    const destination = resolveDropDestination(event.over ? String(event.over.id) : null);

    if (!activeTask || !destination) {
      return;
    }

    const currentStatus = getTaskStatus(activeTask) as TaskStatus;
    const hasStageChanged = activeTask.stage !== destination.stage;
    const hasStatusChanged = currentStatus !== destination.status;

    if (!hasStageChanged && !hasStatusChanged) {
      return;
    }

    const incompleteRequiredItems = getIncompleteRequiredChecklistItems(activeTask);
    const isMovingIncompleteChecklistToReview =
      currentStatus === 'working'
      && destination.status === 'under-review'
      && incompleteRequiredItems.length > 0;

    if (isMovingIncompleteChecklistToReview) {
      movingTaskRef.current = activeTask;
      movingDestinationRef.current = destination;
      confirmModalRef.current = Modal.confirm({
        title: 'Confirm Move',
        icon: <ExclamationCircleOutlined style={{ color: '#faad14' }} />,
        content: (
          <div style={{ color: '#595959' }}>
            Are you sure you want to move the checklists with applicable incomplete tasks to review?
            <div style={{ marginTop: '8px' }}>
              <a 
                onClick={(e) => {
                  e.preventDefault();
                  // DO NOT call Modal.destroyAll() here, keep it in background
                  setTimeout(() => {
                    handleCardClick(activeTask);
                  }, 100);
                }}
                style={{ color: colors.primary.main, textDecoration: 'underline', fontWeight: 500, cursor: 'pointer' }}
              >
                {activeTask.title}
              </a>
            </div>
          </div>
        ),
        okText: 'Move to Review',
        cancelText: 'Cancel',
        okButtonProps: {
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        },
        centered: true,
        onOk: () => {
          moveTaskToDestination(activeTask, destination);
          confirmModalRef.current = null;
          movingTaskRef.current = null;
          movingDestinationRef.current = null;
        },
        onCancel: () => {
          confirmModalRef.current = null;
          movingTaskRef.current = null;
          movingDestinationRef.current = null;
        }
      });
      return;
    }

    moveTaskToDestination(activeTask, destination);
  };

  // Use the filtered tasks by stage passed from parent
  const tasksByStageGrouped = tasksByStage;

  // State for expanded stages - initialize with all stages if expandAll is true
  const [stageFilters, setStageFilters] = useState<Record<string, 'delayed' | null>>({});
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

  // Effect to handle search auto-expansion
  React.useEffect(() => {
    if (searchKeyword && searchKeyword.trim() !== '') {
      const stagesToExpand = new Set<string>();
      stageOrder.forEach(stage => {
        if (tasksByStageGrouped[stage] && tasksByStageGrouped[stage].length > 0) {
          stagesToExpand.add(stage);
        }
      });
      setExpandedStages(stagesToExpand);
    }
  }, [searchKeyword, tasksByStageGrouped, stageOrder]);

  const toggleStage = (stage: string) => {
    const newExpanded = new Set(expandedStages);
    if (newExpanded.has(stage)) {
      newExpanded.delete(stage);
    } else {
      newExpanded.add(stage);
    }
    setExpandedStages(newExpanded);
  };

  const handleCardClick = (task: Task) => {
    // Prefer in-memory checklists (so "Not applicable" etc. persist while session lasts), then fallback to mock lists
    const checklist = kanbanChecklists.find((cl: Checklist) => cl.taskId === task.id)
      || mockChecklists.find((cl: Checklist) => cl.taskId === task.id)
      || { taskId: task.id, items: getChecklistItemsForTask(task.id) };

    // Enrich task with dateRange from checklist or task itself
    const enrichedTask = {
      ...task,
      dateRange: (checklist as any).dateRange || task.dateRange || [
        task.startDate ? dayjs(task.startDate) : null,
        task.dueDate ? dayjs(task.dueDate) : null
      ]
    };

    setSelectedTask(enrichedTask);
    setSelectedChecklist(checklist);
    setIsChecklistModalVisible(true);
  };

  const handleMarkChecklistNotApplicable = (task: Task) => {
    onTaskMove(task.id, task.stage, 'unassigned');
    setNotApplicableTaskIds((prev) => new Set(prev).add(task.id));
    onTaskUpdate(task.id, { completed: false });
    message.success('Checklist marked as Not Applicable and moved to Unassigned');
  };

  const handleMarkChecklistApplicable = (task: Task) => {
    setNotApplicableTaskIds((prev) => {
      const next = new Set(prev);
      next.delete(task.id);
      return next;
    });
    message.success('Checklist marked as applicable');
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
      message.error('Please enter a checklist title');
      return;
    }

    if (!worklistDateRange || !worklistDateRange[0] || !worklistDateRange[1]) {
      message.error('Please select start and end dates');
      return;
    }

    if (onTaskAdd && selectedStageForWorklist) {
      const dependencies = worklistDependency.targetId ? [{
        targetId: worklistDependency.targetId,
        type: worklistDependency.type,
        lag: worklistDependency.delayType === 'lag' ? worklistDependency.lagDays : -worklistDependency.lagDays
      }] : [];

      const newTask: Task = {
        id: `task-new-${Date.now()}`,
        title: worklistTitle,
        description: '',
        completed: false,
        status: 'unassigned',
        dateRange: worklistDateRange,
        startDate: worklistDateRange[0].format('YYYY-MM-DD'),
        dueDate: worklistDateRange[1].format('YYYY-MM-DD'),
        dependencies
      } as any;

      // Analyze impacts
      const checklistDates = (tasks || []).map(t => {
        const start = t.dateRange?.[0] || t.startDate;
        const end = t.dateRange?.[1] || t.dueDate;
        return {
          id: t.id,
          startDate: dayjs(start).format('YYYY-MM-DD'),
          endDate: dayjs(end).format('YYYY-MM-DD'),
          dependencies: t.dependencies || []
        };
      });

      // Temporary titles map for analysis
      const checklistTitles = new Map((tasks || []).map(t => [t.id, t.title]));
      checklistTitles.set(newTask.id, newTask.title);

      // Add the new task to the collection for analysis
      checklistDates.push({
        id: newTask.id,
        startDate: newTask.startDate!,
        endDate: newTask.dueDate!,
        dependencies: newTask.dependencies as any[]
      });

      const dependencyImpacts = analyzeDependencyImpact(
        newTask.id,
        newTask.startDate!,
        newTask.dueDate!,
        checklistDates,
        checklistTitles
      ).filter(impact =>
        !dayjs(impact.currentStartDate).isSame(dayjs(impact.revisedStartDate), 'day') ||
        !dayjs(impact.currentEndDate).isSame(dayjs(impact.revisedEndDate), 'day')
      );

      let projectDateImpact: ProjectDateImpact | undefined;
      if (project?.endDate) {
        projectDateImpact = analyzeProjectDateImpact(
          project.endDate,
          newTask.id,
          newTask.startDate!,
          newTask.dueDate!,
          checklistDates,
          checklistTitles
        );
      }

      const hasImpacts = dependencyImpacts.length > 0 || (projectDateImpact?.isAffected === true);

      if (hasImpacts) {
        setPendingAddImpacts({
          dependencyImpacts,
          projectDateImpact: projectDateImpact!,
          newTask
        });
        setAddConfirmVisible(true);
      } else {
        performAddWorklist(newTask, projectDateImpact);
      }
    } else {
      console.log('onTaskAdd not provided or no stage selected');
    }
  };

  const performAddWorklist = (newTask: Task, projectDateImpact?: ProjectDateImpact) => {
    if (onTaskAdd && selectedStageForWorklist) {
      onTaskAdd(selectedStageForWorklist, newTask);

      if (projectDateImpact?.isAffected && onProjectUpdate) {
        onProjectUpdate({ endDate: projectDateImpact.revisedEndDate });
      }

      message.success(`Checklist "${newTask.title}" created successfully!`);

      setIsAddWorklistModalVisible(false);
      setWorklistTitle('');
      setWorklistDateRange(null);
      setWorklistDependency({
        targetId: null,
        type: 'FS',
        delayType: 'lag',
        lagDays: 0,
        duration: 0
      });
      setSelectedStageForWorklist(null);
    }
  };

  const handleAddConfirm = () => {
    if (pendingAddImpacts) {
      performAddWorklist(pendingAddImpacts.newTask, pendingAddImpacts.projectDateImpact);
      setAddConfirmVisible(false);
      setPendingAddImpacts(null);
    }
  };

  const handleAddCancel = () => {
    setAddConfirmVisible(false);
    setPendingAddImpacts(null);
  };

  const handleAddWorklistCancel = () => {
    setIsAddWorklistModalVisible(false);
    setWorklistTitle('');
    setWorklistDateRange(null);
    setWorklistDependency({
      targetId: null,
      type: 'FS',
      delayType: 'lag',
      lagDays: 0,
      duration: 0
    });
    setSelectedStageForWorklist(null);
  };

  const handleWorklistSave = (worklist: Checklist) => {
    setKanbanChecklists((prev) => {
      const idx = prev.findIndex((cl) => cl.taskId === worklist.taskId);
      const next = idx >= 0 ? [...prev.slice(0, idx), worklist, ...prev.slice(idx + 1)] : [...prev, worklist];
      return next;
    });
    setSelectedChecklist(worklist);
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

  const handleApproval = (taskId: string, action: 'approve' | 'reject', comment?: string) => {
    if (comment) {
      // Direct approval/rejection with comment (e.g. from ChecklistModal)
      performApprovalUpdate(taskId, action, comment);
    } else {
      setPendingApprovalAction({ taskId, action });
      setApprovalComment('');
      setApprovalModalVisible(true);
    }
  };

  const performApprovalUpdate = (taskId: string, action: 'approve' | 'reject', comment?: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      let updatedComments = [...(task.comments || [])];
      if (comment?.trim()) {
        const newComment = {
          id: `new-${Date.now()}`,
          user: 'TIM JERRY',
          avatar: 'T',
          content: comment.trim(),
          timestamp: new Date().toISOString()
        };
        updatedComments = [newComment, ...updatedComments];
      }

      if (action === 'approve') {
        onTaskUpdate(taskId, { 
          completed: true, 
          status: 'completed',
          comments: updatedComments
        });
        message.success('Task approved and completed');
      } else {
        onTaskUpdate(taskId, { 
          completed: false, 
          status: 'working',
          comments: updatedComments
        });
        message.error('Task rejected and moved back to working');
      }
    }
  };

  const handleConfirmApproval = () => {
    if (!pendingApprovalAction) return;
    performApprovalUpdate(pendingApprovalAction.taskId, pendingApprovalAction.action, approvalComment);
    setApprovalModalVisible(false);
    setPendingApprovalAction(null);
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
              Move to Accepted
            </Text>
            <Text
              onClick={() => handleBulkStatusChange('assigned')}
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
          {(() => {
            const renderStage = (stage: ProjectStage) => {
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
                    boxSizing: 'border-box',
                    backgroundColor: stageNotApplicable[stage as ProjectStage] ? '#f5f5f5' : 'transparent',
                    opacity: stageNotApplicable[stage as ProjectStage] ? 0.7 : 1,
                    transition: 'all 0.3s ease'
                  }}
                  onClick={() => toggleStage(stage)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <FontAwesomeIcon icon={faCaretDown}
                      style={{
                        fontSize: '12px',
                        color: '#666',
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s'
                      }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                      <Text strong style={{ fontSize: '14px', color: stageNotApplicable[stage as ProjectStage] ? '#8c8c8c' : undefined }}>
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
                            <Tooltip title={stageStatus === 'delayed' ? "Click to filter delayed checklists" : ""}>
                              <Tag
                                style={{
                                  margin: 0,
                                  fontSize: '11px',
                                  fontWeight: '500',
                                  padding: '2px 8px',
                                  borderRadius: '4px',
                                  backgroundColor: stageFilters[stage] === 'delayed' ? statusBorderColor : statusBgColor,
                                  color: stageFilters[stage] === 'delayed' ? '#fff' : statusTextColor,
                                  border: `1px solid ${statusBorderColor}`,
                                  cursor: stageStatus === 'delayed' ? 'pointer' : 'default',
                                  boxShadow: stageStatus === 'delayed' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                                  transition: 'all 0.2s',
                                  opacity: stageStatus === 'delayed' ? 0.9 : 1
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (stageStatus === 'delayed') {
                                    setStageFilters(prev => ({
                                      ...prev,
                                      [stage]: prev[stage] === 'delayed' ? null : 'delayed'
                                    }));
                                  }
                                }}
                                onMouseEnter={(e) => {
                                  if (stageStatus === 'delayed') {
                                    (e.currentTarget as HTMLElement).style.opacity = '1';
                                    (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (stageStatus === 'delayed') {
                                    (e.currentTarget as HTMLElement).style.opacity = '0.9';
                                    (e.currentTarget as HTMLElement).style.transform = 'none';
                                  }
                                }}
                              >
                                {stageStatus === 'delayed' && <FilterFilled style={{ marginRight: '4px' }} />}
                                {statusLabel} {stageFilters[stage] === 'delayed' && '(Filtered)'}
                              </Tag>
                            </Tooltip>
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
                    padding: '2px',
                    opacity: stageNotApplicable[stage as ProjectStage] ? 0.7 : 1,
                    backgroundColor: stageNotApplicable[stage as ProjectStage] ? '#f5f5f5' : 'transparent',
                    transition: 'all 0.3s ease'
                  }}>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${statusOrder.length}, minmax(0, 1fr))`,
                      gap: '8px',
                      minHeight: '300px'
                    }}>
                      {statusOrder.map((status) => {
                        let statusTasks = stageTasks.filter((task) => getTaskStatus(task) === status);
                        if (stageFilters[stage] === 'delayed') {
                          statusTasks = statusTasks.filter((task) => isTaskDelayed(task));
                        }
                        const columnId = getStatusColumnId(stage as ProjectStage, status as TaskStatus);

                        return (
                          <KanbanDropLane
                            key={status}
                            columnId={columnId}
                          >
                            <div style={{ flex: 1, overflowY: 'auto', maxHeight: '400px' }}>
                              <SortableContext
                                items={statusTasks.map((task) => task.id)}
                                strategy={verticalListSortingStrategy}
                              >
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
                                  }} />
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {statusTasks.map((task: Task) => (
                                      <KanbanTaskCard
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
                                        isChecklistNotApplicable={notApplicableTaskIds.has(task.id)}
                                        handleApproval={handleApproval}
                                        isFiltered={stageFilters[stage] === 'delayed'}
                                      />
                                    ))}
                                  </div>
                                )}
                              </SortableContext>
                            </div>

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
                          </KanbanDropLane>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
            };

            return (
              <>
                {stageOrder.map(renderStage)}
              </>
            );
          })()}
        </div>
      </DndContext>

      <ChecklistModal
        visible={isChecklistModalVisible}
        onClose={() => {
          setIsChecklistModalVisible(false);
          // Check if we have an active confirmation modal and if the task is now complete
          if (confirmModalRef.current && movingTaskRef.current) {
            const incomplete = getIncompleteRequiredChecklistItems(movingTaskRef.current);
            if (incomplete.length === 0) {
              confirmModalRef.current.destroy();
              confirmModalRef.current = null;
              
              // Optionally: Automatically move the task if it's now complete?
              // The user didn't explicitly ask for auto-move, just for modal to disappear.
              // moveTaskToDestination(movingTaskRef.current, movingDestinationRef.current!);
              
              movingTaskRef.current = null;
              movingDestinationRef.current = null;
            }
          }
        }}
        task={selectedTask}
        checklist={selectedChecklist}
        onSave={handleWorklistSave}
        onTaskUpdate={onTaskUpdate}
        onMarkNotApplicable={handleMarkChecklistNotApplicable}
        onMarkApplicable={handleMarkChecklistApplicable}
        onApprove={(taskId) => handleApproval(taskId, 'approve')}
        onReject={(taskId) => handleApproval(taskId, 'reject')}
        isChecklistNotApplicable={selectedTask ? notApplicableTaskIds.has(selectedTask.id) : false}
        reducedMargins={true}
        readOnly={false}
        isCompletedState={selectedTask ? getTaskStatus(selectedTask) === 'under-review' : false}
        project={project}
        allTasks={tasks}
        onProjectUpdate={onProjectUpdate}
        openFCModalForMilestone={openFCModalForMilestone}
      />

      <AttachmentModal
        visible={isAttachmentModalVisible}
        onClose={() => setIsAttachmentModalVisible(false)}
        attachments={mockAttachments}
        taskName={selectedTaskForAttachments?.title}
      />

      {pendingAddImpacts && (
        <DateChangeConfirmationModal
          visible={addConfirmVisible}
          onConfirm={handleAddConfirm}
          onCancel={handleAddCancel}
          checklistTitle={pendingAddImpacts.newTask.title}
          newStartDate={pendingAddImpacts.newTask.startDate!}
          newEndDate={pendingAddImpacts.newTask.dueDate!}
          dependencyImpacts={pendingAddImpacts.dependencyImpacts}
          projectDateImpact={pendingAddImpacts.projectDateImpact}
        />
      )}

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
        width={500}
        centered={true}
        destroyOnHidden={true}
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

          <div style={{ marginBottom: '16px' }}>
            <Text strong style={{ display: 'block', marginBottom: '8px' }}>
              Date Range *
            </Text>
            <DatePicker.RangePicker
              style={{ width: '100%' }}
              format="D MMM YYYY"
              placeholder={['Start Date', 'End Date']}
              value={worklistDateRange}
              onChange={(dates) => setWorklistDateRange(dates)}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <Text strong style={{ display: 'block', marginBottom: '12px' }}>
              Add Dependency
            </Text>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <Select
                style={{ flex: 1 }}
                placeholder="Select checklist"
                options={tasks.map(t => ({ label: t.title, value: t.id }))}
                value={worklistDependency.targetId}
                onChange={(value) => setWorklistDependency({ ...worklistDependency, targetId: value })}
              />
              <Select
                style={{ width: '80px' }}
                value={worklistDependency.type}
                onChange={(value) => setWorklistDependency({ ...worklistDependency, type: value })}
                options={[
                  { label: 'FS', value: 'FS' },
                  { label: 'SS', value: 'SS' },
                  { label: 'FF', value: 'FF' },
                  { label: 'SF', value: 'SF' }
                ]}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <div style={{ flex: 1 }}>
                <Text style={{ fontSize: '12px', color: '#666', display: 'block', marginBottom: '4px' }}>
                  Delay type
                </Text>
                <Select
                  style={{ width: '100%' }}
                  value={worklistDependency.delayType}
                  onChange={(value) => setWorklistDependency({ ...worklistDependency, delayType: value })}
                  options={[
                    { label: 'Lag by', value: 'lag' },
                    { label: 'Lead by', value: 'lead' }
                  ]}
                />
              </div>
              <div style={{ width: '120px' }}>
                <Text style={{ fontSize: '12px', color: '#666', display: 'block', marginBottom: '4px' }}>
                  Days
                </Text>
                <Input
                  type="number"
                  value={worklistDependency.lagDays}
                  onChange={(e) => setWorklistDependency({ ...worklistDependency, lagDays: parseInt(e.target.value) || 0 })}
                  min={0}
                />
              </div>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <Text style={{ fontSize: '12px', color: '#666', display: 'block', marginBottom: '4px' }}>
                Duration
              </Text>
              <Input
                type="number"
                value={worklistDependency.duration}
                onChange={(e) => setWorklistDependency({ ...worklistDependency, duration: parseInt(e.target.value) || 0 })}
                min={0}
              />
            </div>

            <div style={{
              backgroundColor: '#f5f5f5',
              padding: '12px',
              borderRadius: '4px',
              fontSize: '12px',
              color: '#666'
            }}>
              <div style={{ marginBottom: '8px' }}>
                <strong>FS:</strong> Finish to Start &nbsp;&nbsp;&nbsp;&nbsp; <strong>SS:</strong> Start to Start
              </div>
              <div>
                <strong>FF:</strong> Finish to Finish &nbsp;&nbsp;&nbsp;&nbsp; <strong>SF:</strong> Start to Finish
              </div>
            </div>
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

      {/* Approval/Rejection Comment Modal */}
      <Modal
        title={pendingApprovalAction?.action === 'approve' ? 'Approve Task' : 'Reject Task'}
        open={approvalModalVisible}
        onOk={handleConfirmApproval}
        onCancel={() => setApprovalModalVisible(false)}
        okText="Submit"
        okButtonProps={{
          style: {
            backgroundColor: pendingApprovalAction?.action === 'approve' ? '#52c41a' : '#ff4d4f',
            borderColor: pendingApprovalAction?.action === 'approve' ? '#52c41a' : '#ff4d4f'
          }
        }}
        destroyOnHidden
      >
        <div style={{ padding: '10px 0' }}>
          <Text strong style={{ display: 'block', marginBottom: '8px' }}>
            {pendingApprovalAction?.action === 'approve' ? 'Add approval comments:' : 'Add rejection reasons:'}
          </Text>
          <TextArea
            rows={4}
            value={approvalComment}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setApprovalComment(e.target.value)}
            placeholder="Enter your comments here..."
          />
        </div>
      </Modal>
    </>
  );
};

export default KanbanView; 
