import { ProjectDetailData, Task } from '../ProjectDetail';

export interface ChecklistItem {
  id: string;
  type: 'string' | 'number' | 'image' | 'video' | 'document' | 'date' | 'select' | 'textarea';
  label: string;
  value?: string | number | Date;
  required?: boolean;
  options?: string[];
  placeholder?: string;
  description?: string;
  assignee?: string;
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
  lbeVersion: 2,
  lbeDate: '2024-12-31',
  lbeHistory: [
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
  stages: {
    'executive-project': {
      status: 'completed',
      progress: 100,
      startDate: '2024-01-15',
      endDate: '2024-02-28'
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
    'in-installation': {
      status: 'in-progress',
      progress: 45,
      startDate: '2024-07-01',
      endDate: '2024-11-30'
    },
    'operational': {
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
    stage: 'executive-project',
    completed: true,
    dueDate: '2024-02-15',
    assignee: 'Sarah Johnson',
    priority: 'high',
    tags: ['planning', 'documentation'],
    estimatedHours: 40,
    actualHours: 38,
    workgroup: 'Project Management',
    createdAt: '2024-01-15',
    updatedAt: '2024-02-15'
  },
  {
    id: 'task-002',
    title: 'Stakeholder Analysis',
    description: 'Identify and analyze all project stakeholders',
    stage: 'executive-project',
    completed: true,
    dueDate: '2024-02-20',
    assignee: 'Mike Chen',
    priority: 'medium',
    tags: ['analysis', 'stakeholders'],
    estimatedHours: 24,
    actualHours: 22,
    workgroup: 'Business Analysis',
    createdAt: '2024-01-20',
    updatedAt: '2024-02-20'
  },
  {
    id: 'task-003',
    title: 'Risk Assessment',
    description: 'Conduct comprehensive risk assessment and mitigation planning',
    stage: 'executive-project',
    completed: true,
    dueDate: '2024-02-25',
    assignee: 'Alex Rodriguez',
    priority: 'high',
    tags: ['risk', 'planning'],
    estimatedHours: 32,
    actualHours: 35,
    workgroup: 'Risk Management',
    createdAt: '2024-01-25',
    updatedAt: '2024-02-25'
  },

  // Permitting Stage
  {
    id: 'task-004',
    title: 'Building Permits Application',
    description: 'Submit building permits for all 50 charging station locations',
    stage: 'permitting',
    completed: true,
    dueDate: '2024-04-15',
    assignee: 'Emily Davis',
    priority: 'urgent',
    tags: ['permits', 'legal'],
    estimatedHours: 60,
    actualHours: 65,
    workgroup: 'Legal & Permits',
    createdAt: '2024-03-01',
    updatedAt: '2024-04-15'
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
    updatedAt: '2024-06-15'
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
    updatedAt: '2024-07-15'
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
    rebaselinedEndDate: '2024-09-25'
  },

  // In Installation Stage
  {
    id: 'task-011',
    title: 'Site 1-10 Installation',
    description: 'Install charging stations at sites 1-10',
    stage: 'in-installation',
    completed: true,
    dueDate: '2024-08-31',
    assignee: 'Contractor Team A, Contractor Team B',
    priority: 'high',
    tags: ['installation', 'sites-1-10'],
    estimatedHours: 200,
    actualHours: 210,
    createdAt: '2024-07-01',
    updatedAt: '2024-08-31'
  },
  {
    id: 'task-012',
    title: 'Site 11-20 Installation',
    description: 'Install charging stations at sites 11-20',
    stage: 'in-installation',
    completed: true,
    dueDate: '2024-09-30',
    assignee: 'Contractor Team B',
    priority: 'high',
    tags: ['installation', 'sites-11-20'],
    estimatedHours: 200,
    actualHours: 195,
    createdAt: '2024-08-01',
    updatedAt: '2024-09-30'
  },
  {
    id: 'task-013',
    title: 'Site 21-30 Installation',
    description: 'Install charging stations at sites 21-30',
    stage: 'in-installation',
    completed: false,
    dueDate: '2024-10-31',
    assignee: 'Contractor Team A, Contractor Team B, Alex Rodriguez',
    priority: 'high',
    tags: ['installation', 'sites-21-30'],
    estimatedHours: 200,
    actualHours: 120,
    createdAt: '2024-09-01',
    updatedAt: '2024-09-15',
    rebaselinedStartDate: '2024-11-15',
    rebaselinedEndDate: '2024-12-10'
  },
  {
    id: 'task-014',
    title: 'Site 31-40 Installation',
    description: 'Install charging stations at sites 31-40',
    stage: 'in-installation',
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
    rebaselinedEndDate: '2024-12-20'
  },
  {
    id: 'task-015',
    title: 'Site 41-50 Installation',
    description: 'Install charging stations at sites 41-50',
    stage: 'in-installation',
    completed: false,
    dueDate: '2024-12-15',
    assignee: 'Contractor Team A, Contractor Team B, Sarah Johnson',
    priority: 'high',
    tags: ['installation', 'sites-41-50'],
    estimatedHours: 200,
    actualHours: 0,
    createdAt: '2024-11-01',
    updatedAt: '2024-11-01'
  },

  // Operational Stage
  {
    id: 'task-016',
    title: 'System Testing and Commissioning',
    description: 'Test all charging stations and commission the system',
    stage: 'operational',
    completed: false,
    dueDate: '2024-12-20',
    assignee: 'Alex Rodriguez',
    priority: 'urgent',
    tags: ['testing', 'commissioning'],
    estimatedHours: 120,
    actualHours: 0,
    createdAt: '2024-12-01',
    updatedAt: '2024-12-01',
    rebaselinedStartDate: '2024-12-25',
    rebaselinedEndDate: '2025-01-10'
  },
  {
    id: 'task-017',
    title: 'Staff Training',
    description: 'Train maintenance and operations staff',
    stage: 'operational',
    completed: false,
    dueDate: '2024-12-25',
    assignee: 'Emily Davis',
    priority: 'medium',
    tags: ['training', 'staff'],
    estimatedHours: 48,
    actualHours: 0,
    createdAt: '2024-12-01',
    updatedAt: '2024-12-01'
  },
  {
    id: 'task-018',
    title: 'Go-Live Preparation',
    description: 'Final preparations for system go-live',
    stage: 'operational',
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

  // Additional tasks to fill empty spaces
  {
    id: 'task-019',
    title: 'Quality Assurance Review',
    description: 'Conduct quality assurance review of all installations',
    stage: 'in-installation',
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
    id: 'task-020',
    title: 'Safety Compliance Check',
    description: 'Verify all safety compliance requirements are met',
    stage: 'in-installation',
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
    id: 'task-021',
    title: 'Documentation Review',
    description: 'Review and finalize all project documentation',
    stage: 'operational',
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
    id: 'task-022',
    title: 'Performance Testing',
    description: 'Conduct performance testing of charging stations',
    stage: 'operational',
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
    id: 'task-023',
    title: 'Customer Support Setup',
    description: 'Set up customer support system for charging stations',
    stage: 'operational',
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
    id: 'task-024',
    title: 'Maintenance Schedule Creation',
    description: 'Create maintenance schedule for all charging stations',
    stage: 'operational',
    completed: false,
    dueDate: '2024-12-29',
    assignee: 'David Kim',
    priority: 'medium',
    tags: ['maintenance', 'schedule'],
    estimatedHours: 24,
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