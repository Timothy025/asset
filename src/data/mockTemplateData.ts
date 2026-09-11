import { flattenWorkTasksForRuntime, migrateWorkTasks, WorkTemplateItem } from '../utils/workTemplateModel'
import { SOW_OM_WORK_TASKS } from './sowOmWorkTemplate'
import { EV_CHARGER_PM_WORK_TASKS } from './evChargerPmWorkTemplate'
import { HT_YARD_PM_WORK_TASKS } from './htYardPmWorkTemplate'

export interface MockTemplate {
  key: string
  templateId: string
  templateTitle: string
  templateType: 'Installation' | 'Work'
  noOfChecklistGroups: number
  status: 'Active' | 'Inactive'
  createdDate: string
  lastModified: string
  createdBy: string
}

export interface TemplateTaskItem {
  id: string
  description: string
  dataType: string
  required: boolean
  options?: string[]
  optionLinkedTaskIds?: string[]
  defaultValue?: string
  isReadOnly?: boolean
  itemKind?: string
}

export const WORK_MOCK_TEMPLATES: MockTemplate[] = [
  {
    key: '9',
    templateId: 'TMP010',
    templateTitle: 'Monthly PM for EV Infra',
    templateType: 'Work',
    noOfChecklistGroups: 48,
    status: 'Active',
    createdDate: '2026-08-26',
    lastModified: '2026-08-26',
    createdBy: 'Sarah Johnson'
  },
  {
    key: '10',
    templateId: 'TMP011',
    templateTitle: 'Monthly PM for EV Charger',
    templateType: 'Work',
    noOfChecklistGroups: 14,
    status: 'Active',
    createdDate: '2026-08-26',
    lastModified: '2026-08-26',
    createdBy: 'Sarah Johnson'
  },
  {
    key: '11',
    templateId: 'TMP012',
    templateTitle: 'Half yearly PM for HT Yard',
    templateType: 'Work',
    noOfChecklistGroups: 22,
    status: 'Active',
    createdDate: '2026-08-26',
    lastModified: '2026-08-26',
    createdBy: 'Sarah Johnson'
  },
  {
    key: '2',
    templateId: 'TMP003',
    templateTitle: 'Old Station Single Station',
    templateType: 'Work',
    noOfChecklistGroups: 12,
    status: 'Active',
    createdDate: '2024-01-17',
    lastModified: '2024-01-19',
    createdBy: 'Mike Wilson'
  },
  {
    key: '3',
    templateId: 'TMP004',
    templateTitle: 'Old Station Multi Station',
    templateType: 'Work',
    noOfChecklistGroups: 14,
    status: 'Active',
    createdDate: '2024-01-18',
    lastModified: '2024-01-21',
    createdBy: 'Emily Davis'
  },
  {
    key: '4',
    templateId: 'TMP005',
    templateTitle: 'Routine Maintenance Check',
    templateType: 'Work',
    noOfChecklistGroups: 8,
    status: 'Active',
    createdDate: '2024-01-19',
    lastModified: '2024-01-22',
    createdBy: 'David Brown'
  },
  {
    key: '5',
    templateId: 'TMP006',
    templateTitle: 'Emergency Repair Protocol',
    templateType: 'Work',
    noOfChecklistGroups: 6,
    status: 'Active',
    createdDate: '2024-01-20',
    lastModified: '2024-01-23',
    createdBy: 'Lisa Anderson'
  },
  {
    key: '8',
    templateId: 'TMP009',
    templateTitle: 'Commissioning & Go-Live Readiness',
    templateType: 'Work',
    noOfChecklistGroups: 9,
    status: 'Active',
    createdDate: '2024-02-03',
    lastModified: '2024-02-03',
    createdBy: 'Mike Wilson'
  }
]

/** @deprecated Use WORK_MOCK_TEMPLATES */
export const SERVICE_MOCK_TEMPLATES = WORK_MOCK_TEMPLATES

export const DEFAULT_WORK_TEMPLATE = WORK_MOCK_TEMPLATES[0]

/** Resolve a Work template by id or title (including PM work title aliases). */
export const resolveWorkTemplateByRef = (ref?: string): MockTemplate => {
  const normalized = String(ref || '').trim()
  if (!normalized) return DEFAULT_WORK_TEMPLATE

  const aliasMap: Record<string, string> = {
    'Preventive Maintenance for EV Infra': 'Monthly PM for EV Infra',
    'Preventive Maintenance for EV Charger': 'Monthly PM for EV Charger',
    'Preventive Maintenance for HT Yard': 'Half yearly PM for HT Yard'
  }
  const aliased = aliasMap[normalized] || normalized

  return (
    WORK_MOCK_TEMPLATES.find(
      (item) =>
        item.templateId === normalized
        || item.templateTitle === normalized
        || item.templateTitle === aliased
        || item.templateTitle.toLowerCase() === aliased.toLowerCase()
    ) || DEFAULT_WORK_TEMPLATE
  )
}

const isTaskOnlyTemplateType = (
  templateType: MockTemplate['templateType'] | 'Service' | 'Preventive'
) => templateType === 'Work' || templateType === 'Service' || templateType === 'Preventive'

export const buildMockTemplateData = (template: MockTemplate) => {


    // Mock project template with all 5 stages used in Draft Project
    const baseStages = [
      // Executive Project
      {
        id: 'stage_executive-design',
        stageKey: 'executive-design',
        stageLabel: 'Executive Design',
        dateRange: null,
        subStages: [
          {
            id: 'substage_executive-charter',
            title: 'Project Charter Development',
            assignees: [],
            dateRange: null,
            items: [
              {
                id: 'item_ep_1',
                description: 'Create comprehensive project charter with scope, timeline, and budget',
                dataType: 'text',
                required: true
              },
              {
                id: 'item_ep_2',
                description: 'Identify and analyze all project stakeholders',
                dataType: 'text',
                required: true
              },
              {
                id: 'item_ep_3',
                description: 'Conduct comprehensive risk assessment and mitigation planning',
                dataType: 'text',
                required: false
              },
              {
                id: 'item_ep_4',
                description: 'Define project success criteria and acceptance metrics',
                dataType: 'text',
                required: false
              },
              {
                id: 'item_ep_5',
                description: 'Document key project assumptions and dependencies',
                dataType: 'textarea',
                required: false
              },
              {
                id: 'item_ep_6',
                description: 'Capture sign-off from executive sponsor',
                dataType: 'checkbox',
                required: true,
                options: ['Signed', 'Pending']
              }
            ]
          }
        ]
      },
      // Permitting
      {
        id: 'stage_permitting',
        stageKey: 'permitting',
        stageLabel: 'Permitting',
        dateRange: null,
        subStages: [
          {
            id: 'substage_permitting-main',
            title: 'Permits & Approvals',
            assignees: [],
            dateRange: null,
            items: [
              {
                id: 'item_perm_1',
                description: 'Submit permit applications to all required authorities',
                dataType: 'text',
                required: true
              },
              {
                id: 'item_perm_2',
                description: 'Track approval status for all open permits',
                dataType: 'checkbox',
                required: true,
                options: ['Received', 'Pending', 'Rejected']
              },
              {
                id: 'item_perm_3',
                description: 'Upload signed permit documents',
                dataType: 'image',
                required: false
              },
              {
                id: 'item_perm_4',
                description: 'Record planned permit signature date',
                dataType: 'date',
                required: false
              },
              {
                id: 'item_perm_5',
                description: 'Capture comments from permitting authorities',
                dataType: 'textarea',
                required: false
              }
            ]
          }
        ]
      },
      // Installation Planning
      {
        id: 'stage_installation-planning',
        stageKey: 'installation-planning',
        stageLabel: 'Installation Planning',
        dateRange: null,
        subStages: [
          {
            id: 'substage_planning-schedule',
            title: 'Installation Schedule & Resources',
            assignees: [],
            dateRange: null,
            items: [
              {
                id: 'item_pl_1',
                description: 'Define installation start and end dates',
                dataType: 'date',
                required: true
              },
              {
                id: 'item_pl_2',
                description: 'Assign installation team and site supervisor',
                dataType: 'text',
                required: true
              },
              {
                id: 'item_pl_3',
                description: 'Confirm material delivery dates and logistics',
                dataType: 'text',
                required: false
              },
              {
                id: 'item_pl_4',
                description: 'Estimate total on-site working hours',
                dataType: 'number',
                required: false
              },
              {
                id: 'item_pl_5',
                description: 'List required tools and special equipment',
                dataType: 'textarea',
                required: false
              }
            ]
          }
        ]
      },
      // In Installation
      {
        id: 'stage_installation',
        stageKey: 'installation',
        stageLabel: 'Installation',
        dateRange: null,
        subStages: [
          {
            id: 'substage_installation-field',
            title: 'Field Installation Checklist',
            assignees: [],
            dateRange: null,
            items: [
              {
                id: 'item_inst_1',
                description: 'Verify foundation and civil works completed as per drawing',
                dataType: 'checkbox',
                required: true,
                options: ['OK', 'Issue found']
              },
              {
                id: 'item_inst_2',
                description: 'Confirm electrical connections and earthing completed',
                dataType: 'checkbox',
                required: true,
                options: ['OK', 'Issue found']
              },
              {
                id: 'item_inst_3',
                description: 'Capture installation photographs',
                dataType: 'image',
                required: false
              },
              {
                id: 'item_inst_4',
                description: 'Record serial numbers of installed chargers',
                dataType: 'textarea',
                required: false
              },
              {
                id: 'item_inst_5',
                description: 'Check site safety signage and markings',
                dataType: 'checkbox',
                required: false,
                options: ['OK', 'Missing']
              }
            ]
          }
        ]
      },
      // Operational
      {
        id: 'stage_commissioning',
        stageKey: 'commissioning',
        stageLabel: 'Commissioning',
        dateRange: null,
        subStages: [
          {
            id: 'substage_operational-handover',
            title: 'Handover & Go-Live',
            assignees: [],
            dateRange: null,
            items: [
              {
                id: 'item_op_1',
                description: 'Perform final functional testing and validation',
                dataType: 'checkbox',
                required: true,
                options: ['Passed', 'Failed']
              },
              {
                id: 'item_op_2',
                description: 'Conduct client training session',
                dataType: 'text',
                required: false
              },
              {
                id: 'item_op_3',
                description: 'Confirm handover sign-off from client',
                dataType: 'checkbox',
                required: true,
                options: ['Signed', 'Pending']
              },
              {
                id: 'item_op_4',
                description: 'Capture Go-Live date',
                dataType: 'date',
                required: true
              }
            ]
          }
        ]
      }
    ]

    const baseMilestones = [
      {
        id: 'ms-1',
        name: 'Project Start',
        dateType: 'start-date',
        startDateSource: 'planned',
        offsetDirection: 'after',
        offsetDays: 0,
        linkedStageKeys: ['executive-design'],
        linkedChecklistItemIds: ['substage_executive-charter']
      },
      {
        id: 'ms-2',
        name: 'Permits approved',
        dateType: 'signature-date',
        offsetDirection: 'before',
        offsetDays: 5,
        linkedStageKeys: ['permitting'],
        linkedChecklistItemIds: ['substage_permitting-main']
      },
      {
        id: 'ms-3',
        name: 'Installation completed',
        dateType: 'checklist-start-date',
        linkedStageKeys: ['installation'],
        linkedChecklistItemIds: ['substage_installation-field']
      },
      {
        id: 'ms-4',
        name: 'Go-live',
        dateType: 'checklist-start-date',
        linkedStageKeys: ['commissioning'],
        linkedChecklistItemIds: ['substage_operational-handover']
      }
    ]

    if (isTaskOnlyTemplateType(template.templateType)) {
      let defaultTasks: any[] = [];
      if (
        template.templateTitle === 'Monthly PM for EV Charger'
        || template.templateId === 'TMP011'
      ) {
        defaultTasks = EV_CHARGER_PM_WORK_TASKS as any[];
      } else if (
        template.templateTitle === 'Half yearly PM for HT Yard'
        || template.templateTitle === 'Preventive Maintenance for HT Yard'
        || template.templateId === 'TMP012'
      ) {
        defaultTasks = HT_YARD_PM_WORK_TASKS as any[];
      } else if (
        template.templateTitle === 'Monthly PM for EV Infra'
        || template.templateTitle === 'Preventive Maintenance for EV Infra'
        || template.templateId === 'TMP010'
      ) {
        defaultTasks = SOW_OM_WORK_TASKS as any[];
      } else {
        defaultTasks = [
          { id: 'task-1', description: 'Inspect AC/DC input power cable and terminals', dataType: 'three_phase_voltage', required: true },
          { id: 'task-2', description: 'Charger cabinet visual damage report', dataType: 'textarea', required: false },
          { id: 'task-3', description: 'Firmware & software version check', dataType: 'text', required: true },
          {
            id: 'task-4',
            description: 'Emergency stop push-button test',
            dataType: 'radio',
            options: ['Pass', 'Fail'],
            required: true
          },
          { id: 'task-5', description: 'Servicing Completion Date', dataType: 'date', required: true },
          { id: 'task-6', description: 'Upload component photos / site proof', dataType: 'image', required: false },
          { id: 'task-7', description: 'Select Service Rating', dataType: 'dropdown', required: false, options: ['Excellent', 'Good', 'Average', 'Poor'] }
        ];
      }

      return {
        templateId: template.templateId,
        templateTitle: template.templateTitle,
        templateType: template.templateType,
        stages: [],
        milestones: [],
        kpiTargets: [],
        tasks: defaultTasks
      }
    }

    return {
      templateId: template.templateId,
      templateTitle: template.templateTitle,
      templateType: template.templateType,
      stages: baseStages,
      milestones: baseMilestones,
      kpiTargets: undefined
    }
  }

export const getTemplateTasks = (template: MockTemplate): TemplateTaskItem[] => {
  const data = buildMockTemplateData(template) as { tasks?: TemplateTaskItem[] }
  const source = data.tasks && data.tasks.length > 0
    ? data.tasks
    : (buildMockTemplateData(DEFAULT_WORK_TEMPLATE) as { tasks?: TemplateTaskItem[] }).tasks ?? []
  return flattenWorkTasksForRuntime(migrateWorkTasks(source as any)) as TemplateTaskItem[]
}

export const getWorkTemplateTree = (template?: MockTemplate | null): WorkTemplateItem[] => {
  if (!template) return []
  const resolved = template.templateId
    ? (WORK_MOCK_TEMPLATES.find((t) => t.templateId === template.templateId) || template)
    : template
  const data = buildMockTemplateData(resolved) as { tasks?: WorkTemplateItem[] }
  const source = data.tasks && data.tasks.length > 0
    ? data.tasks
    : (buildMockTemplateData(DEFAULT_WORK_TEMPLATE) as { tasks?: WorkTemplateItem[] }).tasks ?? []
  return migrateWorkTasks(source as any)
}

