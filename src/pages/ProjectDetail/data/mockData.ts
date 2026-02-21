import { ProjectDetailData, Task } from '../ProjectDetail';

export interface ChecklistItem {
  id: string;
  type: 'string' | 'number' | 'image' | 'video' | 'document' | 'date' | 'select' | 'textarea' | 'email';
  label: string;
  value?: string | number | Date | any;
  required?: boolean;
  options?: string[];
  placeholder?: string;
  description?: string;
  assignee?: string;
  /** Email data type: which email (template key or label) */
  emailChoice?: string;
  /** Email data type: when to send – project end, checklist end, stage end, or custom date/time */
  emailScheduleType?: 'project-end' | 'checklist-end' | 'stage-end' | 'custom-date-time';
  /** When true, item is shown in the "Not applicable" section at the bottom */
  notApplicable?: boolean;
}

export interface Checklist {
  taskId: string;
  items: ChecklistItem[];
}

// Alias for backward compatibility
export type Worklist = Checklist;

export const mockProjectData: ProjectDetailData = {
  id: 'proj-001',
  name: 'Downtown EV Charging Station Installation',
  description: '',
  status: 'active',
  startDate: '2024-01-15',
  endDate: '2024-12-31',
  progress: 65,
  manager: 'Sarah Johnson',
  team: ['Mike Chen', 'Alex Rodriguez', 'Emily Davis', 'David Kim'],
  budget: 2500000,
  actualCost: 1650000,
  isLive: true,
  liveFromDate: '2024-01-15',
  avgEnergySold: 245.6,
  fcVersion: 2,
  fcDate: '2024-12-31',
  fcHistory: [
    {
      version: 0,
      date: '2024-01-15',
      changedAt: '2024-01-15',
      changedBy: 'Sarah Johnson'
    },
    {
      version: 1,
      date: '2024-10-31',
      changedAt: '2024-06-15',
      changedBy: 'Mike Chen'
    },
    {
      version: 2,
      date: '2024-12-31',
      changedAt: '2024-09-20',
      changedBy: 'Alex Rodriguez'
    }
  ],
  milestoneHistory: [
    {
      id: 'milestone-1',
      name: 'Milestone 1',
      condition: 'All stakeholders approved',
      date: '2024-01-15',
      changedAt: '2024-01-15',
      changedBy: 'Sarah Johnson',
      duration: 30,
      endDate: '2024-02-14',
      status: 'completed',
      linkedStageKeys: ['executive-design'] // Linked to Executive Design stage
    },
    {
      id: 'milestone-2',
      name: 'Milestone 2',
      condition: 'All permits obtained',
      date: '2024-05-15',
      changedAt: '2024-05-10',
      changedBy: 'Mike Chen',
      duration: 60,
      endDate: '2024-07-14',
      status: 'completed',
      linkedStageKeys: ['permitting'] // Linked to Permitting stage
    },
    {
      id: 'milestone-3',
      name: 'Milestone 3',
      condition: 'All chargers installed and tested',
      date: '2024-11-30',
      changedAt: '2024-09-20',
      changedBy: 'Alex Rodriguez',
      duration: 90,
      endDate: '2025-02-28',
      status: 'delayed',
      linkedStageKeys: ['installation'] // Linked to Installation stage
    },
    {
      id: 'milestone-4',
      name: 'Milestone 4',
      condition: 'Site preparation completed',
      date: '2024-08-01',
      changedAt: '2024-07-25',
      changedBy: 'Emily Davis',
      duration: 45,
      endDate: '2024-09-15',
      status: 'delayed',
      linkedSubStageIds: ['task-001', 'task-002'] // Linked to specific tasks
    },
    {
      id: 'milestone-5',
      name: 'Milestone 5',
      condition: 'Equipment delivery completed',
      date: '2024-09-15',
      changedAt: '2024-09-10',
      changedBy: 'David Kim',
      duration: 20,
      endDate: '2024-10-05',
      status: 'delayed',
      linkedSubStageIds: ['task-010', 'task-011'] // Linked to specific tasks
    },
    {
      id: 'milestone-6',
      name: 'Milestone 6',
      condition: 'Project Charter signed',
      date: '2024-01-05',
      changedAt: '2024-01-05',
      changedBy: 'Sarah Johnson',
      duration: 10,
      endDate: '2024-01-15',
      status: 'completed',
      linkedSubStageIds: ['task-001'] // Linked to Project Charter Development task
    },
    {
      id: 'milestone-7',
      name: 'Milestone 7',
      condition: 'Building permits approved',
      date: '2024-02-20',
      changedAt: '2024-02-18',
      changedBy: 'Mike Chen',
      duration: 15,
      endDate: '2024-03-07',
      status: 'completed',
      linkedSubStageIds: ['task-010'] // Linked to Building Permits Application task
    }
  ],
  stages: {
    'technical-site-survey': {
      status: 'completed',
      progress: 100,
      startDate: '2024-01-15',
      endDate: '2024-01-30'
    },
    'preliminary-quotation': {
      status: 'completed',
      progress: 100,
      startDate: '2024-01-31',
      endDate: '2024-02-10'
    },
    'executive-design': {
      status: 'completed',
      progress: 100,
      startDate: '2024-02-11',
      endDate: '2024-02-28'
    },
    'quotation': {
      status: 'completed',
      progress: 100,
      startDate: '2024-02-28',
      endDate: '2024-03-10'
    },
    'permitting': {
      status: 'completed',
      progress: 100,
      startDate: '2024-03-01',
      endDate: '2024-05-15'
    },
    'installation-planning': {
      status: 'in-progress',
      progress: 75,
      startDate: '2024-05-16',
      endDate: '2024-08-31'
    },
    'installation': {
      status: 'in-progress',
      progress: 45,
      startDate: '2024-07-01',
      endDate: '2024-11-30'
    },
    'grid-connection-waiting': {
      status: 'not-started',
      progress: 0,
      startDate: '2024-11-15',
      endDate: '2024-11-30'
    },
    'commissioning': {
      status: 'not-started',
      progress: 0,
      startDate: '2024-12-01',
      endDate: '2024-12-31'
    }
  }
};

export const mockTasksData: Task[] = [
  // Executive Project Stage
  {
    id: 'task-001',
    title: 'Project Charter Development',
    description: 'Create comprehensive project charter with scope, timeline, and budget',
    stage: 'executive-design',
    completed: true,
    dueDate: '2024-02-15',
    startDate: '2024-01-15',
    assignee: 'Sarah Johnson',
    priority: 'high',
    tags: ['planning', 'documentation'],
    estimatedHours: 40,
    actualHours: 38,
    workgroup: 'Project Management',
    createdAt: '2024-01-15',
    updatedAt: '2024-02-15',
    baselineStartDate: '2024-01-15',
    baselineEndDate: '2024-02-15',
    dataType: 'textarea'
  },
  {
    id: 'task-002',
    title: 'Stakeholder Analysis',
    description: 'Identify and analyze all project stakeholders',
    stage: 'executive-design',
    completed: true,
    dueDate: '2024-02-20',
    startDate: '2024-02-16',
    assignee: 'Mike Chen',
    priority: 'medium',
    tags: ['analysis', 'stakeholders'],
    estimatedHours: 24,
    actualHours: 22,
    workgroup: 'Business Analysis',
    createdAt: '2024-01-20',
    updatedAt: '2024-02-20',
    baselineStartDate: '2024-02-16',
    baselineEndDate: '2024-02-20',
    dependencies: [
      {
        taskId: 'task-001',
        type: 'FS' // Finish-to-Start: Starts after task-001 finishes
      }
    ],
    dataType: 'multiple_choice',
    options: ['High Interest/High Power', 'High Interest/Low Power', 'Low Interest/High Power', 'Low Interest/Low Power']
  },
  {
    id: 'task-003',
    title: 'Risk Assessment',
    description: 'Conduct comprehensive risk assessment and mitigation planning',
    stage: 'executive-design',
    completed: true,
    dueDate: '2024-02-25',
    startDate: '2024-02-16',
    assignee: 'Alex Rodriguez',
    priority: 'high',
    tags: ['risk', 'planning'],
    estimatedHours: 32,
    actualHours: 35,
    workgroup: 'Risk Management',
    createdAt: '2024-01-25',
    updatedAt: '2024-02-25',
    baselineStartDate: '2024-02-16',
    baselineEndDate: '2024-02-25',
    dependencies: [
      {
        taskId: 'task-001',
        type: 'SS', // Start-to-Start: Starts when task-001 starts
        leadTime: 1,
        leadLagUnit: 'days'
      }
    ],
    dataType: 'date'
  },

  // Permitting Stage
  {
    id: 'task-004',
    title: 'Building Permits Application',
    description: 'Submit building permits for all 50 charging station locations',
    stage: 'permitting',
    completed: true,
    dueDate: '2024-04-15',
    startDate: '2024-03-01',
    assignee: 'Emily Davis',
    priority: 'urgent',
    tags: ['permits', 'legal'],
    estimatedHours: 60,
    actualHours: 65,
    workgroup: 'Legal & Permits',
    createdAt: '2024-03-01',
    updatedAt: '2024-04-15',
    baselineStartDate: '2024-03-01',
    baselineEndDate: '2024-04-15',
    dependencies: [
      {
        taskId: 'task-003',
        type: 'FS' // Finish-to-Start: Starts after risk assessment finishes
      }
    ],
    dataType: 'url'
  },
  {
    id: 'task-005',
    title: 'Environmental Impact Assessment',
    description: 'Complete environmental impact assessment for installation sites',
    stage: 'permitting',
    completed: true,
    dueDate: '2024-04-30',
    assignee: 'David Kim',
    priority: 'high',
    tags: ['environmental', 'assessment'],
    estimatedHours: 48,
    actualHours: 52,
    workgroup: 'Environmental',
    createdAt: '2024-03-15',
    updatedAt: '2024-04-30'
  },
  {
    id: 'task-006',
    title: 'Utility Connection Permits',
    description: 'Obtain utility connection permits for electrical grid integration',
    stage: 'permitting',
    completed: true,
    dueDate: '2024-05-10',
    assignee: 'Mike Chen',
    priority: 'high',
    tags: ['utilities', 'electrical'],
    estimatedHours: 36,
    actualHours: 40,
    workgroup: 'Utilities',
    createdAt: '2024-04-01',
    updatedAt: '2024-05-10'
  },

  // Installation Planning Stage
  {
    id: 'task-007',
    title: 'Site Survey and Analysis',
    description: 'Conduct detailed site surveys for all 50 locations',
    stage: 'installation-planning',
    completed: true,
    dueDate: '2024-06-15',
    assignee: 'Alex Rodriguez',
    priority: 'high',
    tags: ['survey', 'analysis'],
    estimatedHours: 80,
    actualHours: 85,
    createdAt: '2024-05-16',
    updatedAt: '2024-06-15',
    dataType: 'percentage'
  },
  {
    id: 'task-008',
    title: 'Equipment Procurement',
    description: 'Procure all charging equipment and materials',
    stage: 'installation-planning',
    completed: true,
    dueDate: '2024-07-15',
    assignee: 'Emily Davis, David Kim',
    priority: 'urgent',
    tags: ['procurement', 'equipment'],
    estimatedHours: 64,
    actualHours: 70,
    createdAt: '2024-06-01',
    updatedAt: '2024-07-15',
    dataType: 'number'
  },
  {
    id: 'task-009',
    title: 'Installation Schedule Development',
    description: 'Create detailed installation schedule for all sites',
    stage: 'installation-planning',
    completed: false,
    dueDate: '2024-08-15',
    assignee: 'Sarah Johnson',
    priority: 'medium',
    tags: ['scheduling', 'planning'],
    estimatedHours: 32,
    actualHours: 20,
    createdAt: '2024-07-01',
    updatedAt: '2024-07-20',
    rebaselinedStartDate: '2024-08-20',
    rebaselinedEndDate: '2024-09-05'
  },
  {
    id: 'task-010',
    title: 'Contractor Selection',
    description: 'Select and contract installation contractors',
    stage: 'installation-planning',
    completed: false,
    dueDate: '2024-08-30',
    assignee: 'David Kim',
    priority: 'high',
    tags: ['contractors', 'selection'],
    estimatedHours: 48,
    actualHours: 30,
    createdAt: '2024-07-15',
    updatedAt: '2024-07-25',
    rebaselinedStartDate: '2024-09-10',
    rebaselinedEndDate: '2024-09-25',
    dataType: 'radio',
    options: ['Contractor A', 'Contractor B', 'Contractor C']
  },

  // In Installation Stage
  {
    id: 'task-011',
    title: 'Site 1-10 Installation',
    description: 'Install charging stations at sites 1-10',
    stage: 'installation',
    completed: true,
    dueDate: '2024-08-31',
    startDate: '2024-07-01',
    assignee: 'Contractor Team A, Contractor Team B',
    priority: 'high',
    tags: ['installation', 'sites-1-10'],
    estimatedHours: 200,
    actualHours: 210,
    createdAt: '2024-07-01',
    updatedAt: '2024-08-31',
    baselineStartDate: '2024-07-01',
    baselineEndDate: '2024-08-31',
    dependencies: [
      {
        taskId: 'task-008',
        type: 'FS' // Finish-to-Start: Starts after equipment procurement
      }
    ],
    dataType: 'checkbox'
  },
  {
    id: 'task-012',
    title: 'Site 11-20 Installation',
    description: 'Install charging stations at sites 11-20',
    stage: 'installation',
    completed: true,
    dueDate: '2024-09-30',
    startDate: '2024-09-01',
    assignee: 'Contractor Team B',
    priority: 'high',
    tags: ['installation', 'sites-11-20'],
    estimatedHours: 200,
    actualHours: 195,
    createdAt: '2024-08-01',
    updatedAt: '2024-09-30',
    baselineStartDate: '2024-09-01',
    baselineEndDate: '2024-09-30',
    dependencies: [
      {
        taskId: 'task-011',
        type: 'FS', // Finish-to-Start: Starts after sites 1-10 complete
        lagTime: 1,
        leadLagUnit: 'days'
      }
    ],
    dataType: 'checkbox'
  },
  {
    id: 'task-013',
    title: 'Site 21-30 Installation',
    description: 'Install charging stations at sites 21-30',
    stage: 'installation',
    completed: false,
    dueDate: '2024-10-31',
    startDate: '2024-10-01',
    assignee: 'Contractor Team A, Contractor Team B, Alex Rodriguez',
    priority: 'high',
    tags: ['installation', 'sites-21-30'],
    estimatedHours: 200,
    actualHours: 120,
    createdAt: '2024-09-01',
    updatedAt: '2024-09-15',
    rebaselinedStartDate: '2024-11-15',
    rebaselinedEndDate: '2024-12-10',
    baselineStartDate: '2024-10-01',
    baselineEndDate: '2024-10-31',
    dependencies: [
      {
        taskId: 'task-012',
        type: 'FS' // Finish-to-Start: Starts after sites 11-20 complete
      }
    ],
    dataType: 'percentage'
  },
  {
    id: 'task-014',
    title: 'Site 31-40 Installation',
    description: 'Install charging stations at sites 31-40',
    stage: 'installation',
    completed: false,
    dueDate: '2024-11-30',
    assignee: 'Contractor Team B',
    priority: 'high',
    tags: ['installation', 'sites-31-40'],
    estimatedHours: 200,
    actualHours: 80,
    createdAt: '2024-10-01',
    updatedAt: '2024-10-10',
    rebaselinedStartDate: '2024-12-01',
    rebaselinedEndDate: '2024-12-20',
    dataType: 'percentage'
  },
  {
    id: 'task-015',
    title: 'Site 41-50 Installation',
    description: 'Install charging stations at sites 41-50',
    stage: 'installation',
    completed: false,
    dueDate: '2024-12-15',
    assignee: 'Contractor Team A, Contractor Team B, Sarah Johnson',
    priority: 'high',
    tags: ['installation', 'sites-41-50'],
    estimatedHours: 200,
    actualHours: 0,
    createdAt: '2024-11-01',
    updatedAt: '2024-11-01',
    dataType: 'checkbox'
  },

  // Operational Stage
  {
    id: 'task-016',
    title: 'System Testing and Commissioning',
    description: 'Test all charging stations and commission the system',
    stage: 'commissioning',
    completed: false,
    dueDate: '2024-12-20',
    startDate: '2024-12-01',
    assignee: 'Alex Rodriguez',
    priority: 'urgent',
    tags: ['testing', 'commissioning'],
    estimatedHours: 120,
    actualHours: 0,
    createdAt: '2024-12-01',
    updatedAt: '2024-12-01',
    rebaselinedStartDate: '2024-12-25',
    rebaselinedEndDate: '2025-01-10',
    baselineStartDate: '2024-12-01',
    baselineEndDate: '2024-12-20',
    dependencies: [
      {
        taskId: 'task-015',
        type: 'FF', // Finish-to-Finish: Finishes when site 41-50 installation finishes
        lagTime: 5,
        leadLagUnit: 'days'
      }
    ],
    dataType: 'multiple_choice',
    options: ['Pass', 'Fail', 'Conditional Pass']
  },
  {
    id: 'task-017',
    title: 'Send Training Invitations',
    description: 'Send calendar invitations for staff training session',
    stage: 'commissioning',
    completed: false,
    dueDate: '2024-12-25',
    assignee: 'Emily Davis',
    priority: 'medium',
    tags: ['training', 'staff'],
    estimatedHours: 48,
    actualHours: 0,
    createdAt: '2024-12-01',
    updatedAt: '2024-12-01',
    dataType: 'email'
  },
  {
    id: 'task-018',
    title: 'Go-Live Preparation',
    description: 'Final preparations for system go-live',
    stage: 'commissioning',
    completed: false,
    dueDate: '2024-12-30',
    assignee: 'Sarah Johnson',
    priority: 'high',
    tags: ['go-live', 'preparation'],
    estimatedHours: 32,
    actualHours: 0,
    createdAt: '2024-12-01',
    updatedAt: '2024-12-01'
  },

  // Additional Executive Project Stage Tasks
  {
    id: 'task-019',
    title: 'Budget Approval Process',
    description: 'Secure budget approval from stakeholders and finance team',
    stage: 'executive-design',
    completed: true,
    dueDate: '2024-02-10',
    assignee: 'Sarah Johnson, Mike Chen',
    priority: 'urgent',
    tags: ['budget', 'approval'],
    estimatedHours: 16,
    actualHours: 18,
    workgroup: 'Finance',
    createdAt: '2024-01-10',
    updatedAt: '2024-02-10',
    dataType: 'currency'
  },
  {
    id: 'task-020',
    title: 'Legal Framework Review',
    description: 'Review legal requirements and compliance framework',
    stage: 'executive-design',
    completed: true,
    dueDate: '2024-02-28',
    assignee: 'Alex Rodriguez',
    priority: 'high',
    tags: ['legal', 'compliance'],
    estimatedHours: 24,
    actualHours: 26,
    workgroup: 'Legal',
    createdAt: '2024-01-18',
    updatedAt: '2024-02-28'
  },
  {
    id: 'task-043',
    title: 'Executive Dashboard Setup',
    description: 'Set up executive dashboard for project monitoring',
    stage: 'executive-design',
    completed: false,
    dueDate: '2024-03-15',
    assignee: undefined, // Unassigned status
    priority: 'medium',
    tags: ['dashboard', 'monitoring'],
    estimatedHours: 16,
    actualHours: 0,
    workgroup: 'IT',
    createdAt: '2024-02-01',
    updatedAt: '2024-02-01',
    dataType: 'email'
  },
  {
    id: 'task-044',
    title: 'Communication Plan Development',
    description: 'Develop comprehensive communication plan for stakeholders',
    stage: 'executive-design',
    completed: false,
    dueDate: '2024-03-20',
    assignee: 'Sarah Johnson', // Accepted status (assigned but not started)
    priority: 'high',
    tags: ['communication', 'stakeholders'],
    estimatedHours: 20,
    actualHours: 0,
    workgroup: 'Project Management',
    createdAt: '2024-02-05',
    updatedAt: '2024-02-05'
  },
  {
    id: 'task-045',
    title: 'Resource Allocation Planning',
    description: 'Plan resource allocation across all project phases',
    stage: 'executive-design',
    completed: false,
    dueDate: '2024-03-25',
    assignee: 'Mike Chen', // Working status (in progress)
    priority: 'high',
    tags: ['resources', 'planning'],
    estimatedHours: 28,
    actualHours: 12,
    workgroup: 'Resource Management',
    createdAt: '2024-02-10',
    updatedAt: '2024-02-20'
  },
  {
    id: 'task-046',
    title: 'Quality Standards Definition',
    description: 'Define quality standards and acceptance criteria',
    stage: 'executive-design',
    completed: false,
    dueDate: '2024-03-30',
    assignee: 'Alex Rodriguez', // Under review status
    priority: 'medium',
    tags: ['quality', 'standards'],
    estimatedHours: 24,
    actualHours: 24,
    workgroup: 'Quality Management',
    createdAt: '2024-02-15',
    updatedAt: '2024-03-01'
  },

  // Additional Permitting Stage Tasks
  {
    id: 'task-021',
    title: 'Zoning Compliance Check',
    description: 'Verify zoning compliance for all installation sites',
    stage: 'permitting',
    completed: true,
    dueDate: '2024-04-05',
    assignee: 'Emily Davis',
    priority: 'high',
    tags: ['zoning', 'compliance'],
    estimatedHours: 20,
    actualHours: 22,
    workgroup: 'Legal & Permits',
    createdAt: '2024-03-05',
    updatedAt: '2024-04-05'
  },
  {
    id: 'task-022',
    title: 'Traffic Impact Study',
    description: 'Conduct traffic impact study for high-traffic locations',
    stage: 'permitting',
    completed: true,
    dueDate: '2024-04-20',
    assignee: 'David Kim',
    priority: 'medium',
    tags: ['traffic', 'study'],
    estimatedHours: 32,
    actualHours: 35,
    workgroup: 'Traffic Engineering',
    createdAt: '2024-03-10',
    updatedAt: '2024-04-20'
  },
  {
    id: 'task-023',
    title: 'Fire Safety Permits',
    description: 'Obtain fire safety permits for electrical installations',
    stage: 'permitting',
    completed: true,
    dueDate: '2024-05-05',
    assignee: 'Mike Chen',
    priority: 'high',
    tags: ['fire-safety', 'electrical'],
    estimatedHours: 16,
    actualHours: 18,
    workgroup: 'Safety',
    createdAt: '2024-04-01',
    updatedAt: '2024-05-05'
  },
  {
    id: 'task-047',
    title: 'ADA Compliance Review',
    description: 'Review ADA compliance requirements for charging stations',
    stage: 'permitting',
    completed: false,
    dueDate: '2024-05-20',
    assignee: undefined, // Unassigned status
    priority: 'medium',
    tags: ['ada', 'compliance'],
    estimatedHours: 12,
    actualHours: 0,
    workgroup: 'Compliance',
    createdAt: '2024-04-10',
    updatedAt: '2024-04-10',
    dataType: 'checkbox'
  },
  {
    id: 'task-048',
    title: 'Noise Impact Assessment',
    description: 'Conduct noise impact assessment for residential areas',
    stage: 'permitting',
    completed: false,
    dueDate: '2024-05-25',
    assignee: 'David Kim', // Accepted status (assigned but not started)
    priority: 'low',
    tags: ['noise', 'assessment'],
    estimatedHours: 20,
    actualHours: 0,
    workgroup: 'Environmental',
    createdAt: '2024-04-15',
    updatedAt: '2024-04-15'
  },
  {
    id: 'task-049',
    title: 'Historic Preservation Review',
    description: 'Review historic preservation requirements for downtown sites',
    stage: 'permitting',
    completed: false,
    dueDate: '2024-05-30',
    assignee: 'Emily Davis', // Working status (in progress)
    priority: 'medium',
    tags: ['historic', 'preservation'],
    estimatedHours: 16,
    actualHours: 8,
    workgroup: 'Cultural Resources',
    createdAt: '2024-04-20',
    updatedAt: '2024-05-01',
    dataType: 'image'
  },
  {
    id: 'task-050',
    title: 'Public Utility Coordination',
    description: 'Coordinate with public utilities for infrastructure access',
    stage: 'permitting',
    completed: false,
    dueDate: '2024-06-05',
    assignee: 'Mike Chen', // Under review status
    priority: 'high',
    tags: ['utilities', 'coordination'],
    estimatedHours: 24,
    actualHours: 24,
    workgroup: 'Utilities',
    createdAt: '2024-04-25',
    updatedAt: '2024-05-10'
  },
  {
    id: 'task-051',
    title: 'Emergency Response Planning',
    description: 'Develop emergency response plans for charging stations',
    stage: 'permitting',
    completed: false,
    dueDate: '2024-06-10',
    assignee: 'Alex Rodriguez', // Under review status
    priority: 'high',
    tags: ['emergency', 'response'],
    estimatedHours: 18,
    actualHours: 18,
    workgroup: 'Emergency Services',
    createdAt: '2024-05-01',
    updatedAt: '2024-05-15'
  },

  // Additional Installation Planning Stage Tasks
  {
    id: 'task-024',
    title: 'Electrical Load Analysis',
    description: 'Analyze electrical load requirements for all sites',
    stage: 'installation-planning',
    completed: true,
    dueDate: '2024-06-30',
    assignee: 'Alex Rodriguez, David Kim',
    priority: 'high',
    tags: ['electrical', 'load-analysis'],
    estimatedHours: 40,
    actualHours: 42,
    workgroup: 'Electrical Engineering',
    createdAt: '2024-05-20',
    updatedAt: '2024-06-30'
  },
  {
    id: 'task-025',
    title: 'Network Infrastructure Planning',
    description: 'Plan network infrastructure for charging station connectivity',
    stage: 'installation-planning',
    completed: false,
    dueDate: '2024-08-20',
    assignee: 'Emily Davis',
    priority: 'medium',
    tags: ['network', 'infrastructure'],
    estimatedHours: 48,
    actualHours: 25,
    workgroup: 'IT Infrastructure',
    createdAt: '2024-07-01',
    updatedAt: '2024-07-25'
  },
  {
    id: 'task-026',
    title: 'Safety Protocol Development',
    description: 'Develop safety protocols for installation and operation',
    stage: 'installation-planning',
    completed: false,
    dueDate: '2024-08-25',
    assignee: 'Mike Chen',
    priority: 'high',
    tags: ['safety', 'protocols'],
    estimatedHours: 32,
    actualHours: 15,
    workgroup: 'Safety',
    createdAt: '2024-07-05',
    updatedAt: '2024-07-20'
  },
  {
    id: 'task-027',
    title: 'Quality Assurance Framework',
    description: 'Establish quality assurance framework for installations',
    stage: 'installation-planning',
    completed: false,
    dueDate: '2024-08-30',
    assignee: 'Sarah Johnson',
    priority: 'medium',
    tags: ['quality', 'assurance'],
    estimatedHours: 24,
    actualHours: 8,
    workgroup: 'Quality Management',
    createdAt: '2024-07-10',
    updatedAt: '2024-07-15'
  },

  // Additional In Installation Stage Tasks
  {
    id: 'task-028',
    title: 'Electrical Infrastructure Setup',
    description: 'Set up electrical infrastructure for sites 1-10',
    stage: 'installation',
    completed: true,
    dueDate: '2024-08-15',
    assignee: 'Contractor Team A',
    priority: 'high',
    tags: ['electrical', 'infrastructure'],
    estimatedHours: 120,
    actualHours: 125,
    workgroup: 'Electrical',
    createdAt: '2024-07-01',
    updatedAt: '2024-08-15'
  },
  {
    id: 'task-029',
    title: 'Network Connectivity Installation',
    description: 'Install network connectivity for sites 11-20',
    stage: 'installation',
    completed: true,
    dueDate: '2024-09-15',
    assignee: 'Contractor Team B',
    priority: 'medium',
    tags: ['network', 'connectivity'],
    estimatedHours: 80,
    actualHours: 85,
    workgroup: 'IT',
    createdAt: '2024-08-01',
    updatedAt: '2024-09-15'
  },
  {
    id: 'task-030',
    title: 'Safety System Installation',
    description: 'Install safety systems for sites 21-30',
    stage: 'installation',
    completed: false,
    dueDate: '2024-10-15',
    assignee: 'Contractor Team A, Alex Rodriguez',
    priority: 'high',
    tags: ['safety', 'systems'],
    estimatedHours: 100,
    actualHours: 60,
    workgroup: 'Safety',
    createdAt: '2024-09-01',
    updatedAt: '2024-09-20'
  },
  {
    id: 'task-031',
    title: 'Charging Station Testing',
    description: 'Test charging stations at sites 31-40',
    stage: 'installation',
    completed: false,
    dueDate: '2024-11-15',
    assignee: 'Contractor Team B, David Kim',
    priority: 'high',
    tags: ['testing', 'charging-stations'],
    estimatedHours: 80,
    actualHours: 30,
    workgroup: 'Testing',
    createdAt: '2024-10-01',
    updatedAt: '2024-10-15'
  },
  {
    id: 'task-032',
    title: 'Documentation and Reporting',
    description: 'Complete installation documentation and reporting',
    stage: 'installation',
    completed: false,
    dueDate: '2024-12-10',
    assignee: 'Emily Davis',
    priority: 'medium',
    tags: ['documentation', 'reporting'],
    estimatedHours: 40,
    actualHours: 10,
    workgroup: 'Documentation',
    createdAt: '2024-11-01',
    updatedAt: '2024-11-10'
  },

  // Additional Operational Stage Tasks
  {
    id: 'task-033',
    title: 'Performance Monitoring Setup',
    description: 'Set up performance monitoring systems',
    stage: 'commissioning',
    completed: false,
    dueDate: '2024-12-15',
    assignee: 'Alex Rodriguez',
    priority: 'high',
    tags: ['monitoring', 'performance'],
    estimatedHours: 32,
    actualHours: 0,
    workgroup: 'Operations',
    createdAt: '2024-12-01',
    updatedAt: '2024-12-01'
  },
  {
    id: 'task-034',
    title: 'Customer Support Training',
    description: 'Train customer support team for charging station operations',
    stage: 'commissioning',
    completed: false,
    dueDate: '2024-12-22',
    assignee: 'Emily Davis',
    priority: 'medium',
    tags: ['training', 'customer-support'],
    estimatedHours: 24,
    actualHours: 0,
    workgroup: 'Customer Support',
    createdAt: '2024-12-01',
    updatedAt: '2024-12-01'
  },
  {
    id: 'task-035',
    title: 'Maintenance Schedule Creation',
    description: 'Create comprehensive maintenance schedule',
    stage: 'commissioning',
    completed: false,
    dueDate: '2024-12-28',
    assignee: 'David Kim',
    priority: 'medium',
    tags: ['maintenance', 'scheduling'],
    estimatedHours: 16,
    actualHours: 0,
    workgroup: 'Maintenance',
    createdAt: '2024-12-01',
    updatedAt: '2024-12-01'
  },
  {
    id: 'task-036',
    title: 'Launch Event Planning',
    description: 'Plan and coordinate launch event for the charging network',
    stage: 'commissioning',
    completed: false,
    dueDate: '2024-12-31',
    assignee: 'Sarah Johnson',
    priority: 'low',
    tags: ['launch', 'event'],
    estimatedHours: 20,
    actualHours: 0,
    workgroup: 'Marketing',
    createdAt: '2024-12-01',
    updatedAt: '2024-12-01'
  },

  // Additional tasks to fill empty spaces
  {
    id: 'task-037',
    title: 'Quality Assurance Review',
    description: 'Conduct quality assurance review of all installations',
    stage: 'installation',
    completed: false,
    dueDate: '2024-11-15',
    assignee: 'Emily Davis',
    priority: 'high',
    tags: ['quality', 'review'],
    estimatedHours: 40,
    actualHours: 0,
    createdAt: '2024-10-01',
    updatedAt: '2024-10-01'
  },
  {
    id: 'task-038',
    title: 'Safety Compliance Check',
    description: 'Verify all safety compliance requirements are met',
    stage: 'installation',
    completed: false,
    dueDate: '2024-11-20',
    assignee: 'David Kim',
    priority: 'urgent',
    tags: ['safety', 'compliance'],
    estimatedHours: 24,
    actualHours: 0,
    createdAt: '2024-10-05',
    updatedAt: '2024-10-05'
  },
  {
    id: 'task-039',
    title: 'Documentation Review',
    description: 'Review and finalize all project documentation',
    stage: 'commissioning',
    completed: false,
    dueDate: '2024-12-28',
    assignee: 'Mike Chen',
    priority: 'medium',
    tags: ['documentation', 'review'],
    estimatedHours: 16,
    actualHours: 0,
    createdAt: '2024-12-01',
    updatedAt: '2024-12-01'
  },
  {
    id: 'task-040',
    title: 'Performance Testing',
    description: 'Conduct performance testing of charging stations',
    stage: 'commissioning',
    completed: false,
    dueDate: '2024-12-22',
    assignee: 'Alex Rodriguez',
    priority: 'high',
    tags: ['testing', 'performance'],
    estimatedHours: 48,
    actualHours: 0,
    createdAt: '2024-12-01',
    updatedAt: '2024-12-01'
  },
  {
    id: 'task-041',
    title: 'Customer Support Setup',
    description: 'Set up customer support system for charging stations',
    stage: 'commissioning',
    completed: false,
    dueDate: '2024-12-26',
    assignee: 'Emily Davis',
    priority: 'medium',
    tags: ['support', 'customer'],
    estimatedHours: 32,
    actualHours: 0,
    createdAt: '2024-12-01',
    updatedAt: '2024-12-01'
  },
  {
    id: 'task-042',
    title: 'Final System Integration',
    description: 'Complete final system integration and testing',
    stage: 'commissioning',
    completed: false,
    dueDate: '2024-12-29',
    assignee: 'Alex Rodriguez, David Kim',
    priority: 'high',
    tags: ['integration', 'testing'],
    estimatedHours: 40,
    actualHours: 0,
    createdAt: '2024-12-01',
    updatedAt: '2024-12-01'
  }
];

// Mock worklist data for each task
export const mockChecklists: Checklist[] = [
  {
    taskId: 'task-001',
    items: [
      {
        id: 'wl-001-1',
        type: 'string',
        label: 'Project Name',
        value: 'Downtown EV Charging Station Installation',
        required: true,
        placeholder: 'Enter project name'
      },
      {
        id: 'wl-001-2',
        type: 'textarea',
        label: 'Project Scope',
        value: 'Install 50 EV charging stations across downtown area with smart grid integration',
        required: true,
        placeholder: 'Describe project scope'
      },
      {
        id: 'wl-001-3',
        type: 'number',
        label: 'Budget (USD)',
        value: 2500000,
        required: true,
        placeholder: 'Enter budget amount'
      },
      {
        id: 'wl-001-4',
        type: 'date',
        label: 'Project Start Date',
        value: new Date('2024-01-15'),
        required: true
      },
      {
        id: 'wl-001-5',
        type: 'select',
        label: 'Project Priority',
        value: 'High',
        required: true,
        options: ['Low', 'Medium', 'High', 'Critical']
      },
      {
        id: 'wl-001-6',
        type: 'document',
        label: 'Project Charter Document',
        required: true,
        description: 'Upload the signed project charter document'
      },
      {
        id: 'wl-001-7',
        type: 'email',
        label: 'Send Project Kick-off Email',
        required: true,
        emailChoice: 'notification',
        emailScheduleType: 'project-end'
      }
    ]
  },
  {
    taskId: 'task-004',
    items: [
      {
        id: 'wl-004-1',
        type: 'string',
        label: 'Building Permit Number',
        value: 'BP-2024-001',
        required: true,
        placeholder: 'Enter permit number'
      },
      {
        id: 'wl-004-2',
        type: 'select',
        label: 'Permit Status',
        value: 'Approved',
        required: true,
        options: ['Pending', 'Under Review', 'Approved', 'Rejected']
      },
      {
        id: 'wl-004-3',
        type: 'number',
        label: 'Number of Locations',
        value: 50,
        required: true,
        placeholder: 'Enter number of locations'
      },
      {
        id: 'wl-004-4',
        type: 'date',
        label: 'Application Date',
        value: new Date('2024-03-01'),
        required: true
      },
      {
        id: 'wl-004-5',
        type: 'document',
        label: 'Building Permit Application',
        required: true,
        description: 'Upload the complete building permit application'
      },
      {
        id: 'wl-004-6',
        type: 'image',
        label: 'Site Layout Plans',
        required: true,
        description: 'Upload site layout plans for each location'
      }
    ]
  },
  {
    taskId: 'task-007',
    items: [
      {
        id: 'wl-007-1',
        type: 'string',
        label: 'Surveyor Name',
        value: 'Alex Rodriguez',
        required: true,
        placeholder: 'Enter surveyor name'
      },
      {
        id: 'wl-007-2',
        type: 'number',
        label: 'Sites Surveyed',
        value: 45,
        required: true,
        placeholder: 'Enter number of sites surveyed'
      },
      {
        id: 'wl-007-3',
        type: 'select',
        label: 'Survey Status',
        value: 'In Progress',
        required: true,
        options: ['Not Started', 'In Progress', 'Completed', 'On Hold']
      },
      {
        id: 'wl-007-4',
        type: 'image',
        label: 'Site Photos',
        required: true,
        description: 'Upload photos of each site location'
      },
      {
        id: 'wl-007-5',
        type: 'video',
        label: 'Site Walkthrough',
        required: false,
        description: 'Upload video walkthrough of complex sites'
      },
      {
        id: 'wl-007-6',
        type: 'document',
        label: 'Survey Report',
        required: true,
        description: 'Upload detailed survey report'
      }
    ]
  },
  {
    taskId: 'task-011',
    items: [
      {
        id: 'wl-011-1',
        type: 'string',
        label: 'Contractor Name',
        value: 'Contractor Team A',
        required: true,
        placeholder: 'Enter contractor name'
      },
      {
        id: 'wl-011-2',
        type: 'number',
        label: 'Sites Completed',
        value: 10,
        required: true,
        placeholder: 'Enter number of sites completed'
      },
      {
        id: 'wl-011-3',
        type: 'select',
        label: 'Installation Status',
        value: 'Completed',
        required: true,
        options: ['Not Started', 'In Progress', 'Completed', 'On Hold']
      },
      {
        id: 'wl-011-4',
        type: 'date',
        label: 'Completion Date',
        value: new Date('2024-08-31'),
        required: true
      },
      {
        id: 'wl-011-5',
        type: 'image',
        label: 'Installation Photos',
        required: true,
        description: 'Upload photos of completed installations'
      },
      {
        id: 'wl-011-6',
        type: 'document',
        label: 'Installation Certificate',
        required: true,
        description: 'Upload installation completion certificate'
      }
    ]
  },
  {
    taskId: 'task-016',
    items: [
      {
        id: 'wl-016-1',
        type: 'string',
        label: 'Test Engineer',
        value: 'Alex Rodriguez',
        required: true,
        placeholder: 'Enter test engineer name'
      },
      {
        id: 'wl-016-2',
        type: 'number',
        label: 'Stations Tested',
        value: 0,
        required: true,
        placeholder: 'Enter number of stations tested'
      },
      {
        id: 'wl-016-3',
        type: 'select',
        label: 'Testing Status',
        value: 'Not Started',
        required: true,
        options: ['Not Started', 'In Progress', 'Completed', 'Failed']
      },
      {
        id: 'wl-016-4',
        type: 'document',
        label: 'Test Procedures',
        required: true,
        description: 'Upload test procedures document'
      },
      {
        id: 'wl-016-5',
        type: 'video',
        label: 'Testing Process',
        required: false,
        description: 'Upload video of testing process'
      },
      {
        id: 'wl-016-6',
        type: 'textarea',
        label: 'Test Results',
        value: '',
        required: true,
        placeholder: 'Enter detailed test results'
      }
    ]
  }
];

// Alias for backward compatibility
export const mockWorklists = mockChecklists; 