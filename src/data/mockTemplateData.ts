import { flattenWorkTasksForRuntime, migrateWorkTasks } from '../utils/workTemplateModel'
import { SOW_OM_WORK_TASKS } from './sowOmWorkTemplate'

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
    templateTitle: 'Preventive Maintenance for EV Infra',
    templateType: 'Work',
    noOfChecklistGroups: 10,
    status: 'Active',
    createdDate: '2024-03-01',
    lastModified: '2024-03-01',
    createdBy: 'Sarah Johnson'
  },
  {
    key: '10',
    templateId: 'TMP011',
    templateTitle: 'Preventive Maintenance for HT Yard',
    templateType: 'Work',
    noOfChecklistGroups: 1,
    status: 'Active',
    createdDate: '2024-03-01',
    lastModified: '2024-03-01',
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
      if (template.templateTitle === 'Preventive Maintenance for HT Yard') {
        defaultTasks = [
          { id: 'task-1', description: 'Check that all Lighting Arrestors (LAs) and Gang Operated Switches (GOS) are operational through the AB switch, with no burnt marks or discoloration at the terminations, and ensure all LAs are free from physical damage.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-2', description: 'Check the earthing resistance and terminations for corrosion after switching OFF the HT power supply. Record EP-1 and EP-2 earthing resistance value.', dataType: 'number', required: true },
          { id: 'task-3', description: 'Verify that the RMU panel and switchgear are operational and have double, independent earthing for the meter box.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-4', description: 'Check the earthing resistance and terminations of the RMU, VCB, and panel for corrosion after switching OFF the HT power supply. Record EP-1 and EP-2 earthing resistance value.', dataType: 'number', required: true },
          { id: 'task-5', description: 'Check the tightness of all HT cable terminations at the transformer and VCB/RMU ends, including any burn marks.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-6', description: 'Check the termination ends for discoloration or burn marks and record any damage observed.', dataType: 'textarea', required: true },
          { id: 'task-7', description: 'Verify that the incoming VCB is operational and that the handle is intact for both power supplies, where applicable.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-8', description: 'Inspect the HT yard for physical damage to the civil foundation, fencing, or gate.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-9', description: 'Inspect the security systems for CCTV damage or obstruction to the camera view.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-10', description: 'Ensure the HT yard is free from waterlogging, vegetation, and debris.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-11', description: 'Apply lubrication to the engaged parts of the VCB used for establishing the connection, after taking the required shutdown and restoring the system after testing.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-12', description: 'Verify and record all settings according to the load applied with SEB, after taking the required shutdown and restoring the system after testing.', dataType: 'textarea', required: true },
          { id: 'task-13', description: 'Check the condition of the SEB seal on the meter box and record any damage observed.', dataType: 'textarea', required: true },
          { id: 'task-14', description: 'Capture the HT meter reading.', dataType: 'image', required: true },
          { id: 'task-15', description: 'Record the transformer winding temperature from the Winding Temperature Indicator (WTI).', dataType: 'number', required: true },
          { id: 'task-16', description: 'Check the transformer conservator oil level through the sight glass and ensure it is above the half-level mark; top up if required.', dataType: 'textarea', required: true },
          { id: 'task-17', description: 'Check the transformer unit for any oil leakage and record any leakage observed.', dataType: 'textarea', required: true },
          { id: 'task-18', description: 'Check the transformer breather and ensure the silica gel is blue and in good condition; replace it if required.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-19', description: 'Verify that the transformer neutral is solidly earthed and that two interconnected earthing electrodes/earth pits are provided, free from rust, in good condition, and properly marked. Record NEE-1 and NEE-2 earthing resistance value.', dataType: 'number', required: true },
          { id: 'task-20', description: 'Verify that the statutory “Danger Notice” is displayed on the fencing facing the customer area near the gate.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-21', description: 'Perform oil filtration on a call basis in coordination with the DISCOM.', dataType: 'textarea', required: true },
          { id: 'task-22', description: 'Perform the BDV test on a call basis in coordination with the DISCOM.', dataType: 'textarea', required: true }
        ];
      } else if (template.templateTitle === 'Preventive Maintenance for EV Infra' || template.templateId === 'TMP010') {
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
