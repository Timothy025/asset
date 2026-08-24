import { flattenWorkTasksForRuntime, migrateWorkTasks } from '../utils/workTemplateModel'
import { SOW_OM_TEMPLATE_META, SOW_OM_WORK_TASKS } from './sowOmWorkTemplate'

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
}

export const WORK_MOCK_TEMPLATES: MockTemplate[] = [
  {
    key: '9',
    templateId: 'TMP010',
    templateTitle: 'Preventive Maintenance for EV Infra',
    templateType: 'Work',
    noOfChecklistGroups: 15,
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
  SOW_OM_TEMPLATE_META,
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
      } else if (template.templateTitle === SOW_OM_TEMPLATE_META.templateTitle || template.templateId === SOW_OM_TEMPLATE_META.templateId) {
        defaultTasks = SOW_OM_WORK_TASKS as any[];
      } else if (template.templateTitle === 'Preventive Maintenance for EV Infra') {
        defaultTasks = [
          { id: 'task-1', description: 'Check cables in the cable alley for cuts or discoloration.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-2', description: 'If cuts or discoloration are found, replace the cable.', dataType: 'image', required: false },
          { id: 'task-3', description: 'Ensure all dummy holes in the cable alley are properly sealed.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-4', description: 'If any dummy hole is open, seal it with puff seal.', dataType: 'image', required: false },
          { id: 'task-5', description: 'Verify the functionality of the surge protection device (SPD) and check for warning indicators.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-6', description: 'If any warning indicator is present, inspect and resolve the SPD issue.', dataType: 'image', required: false },
          { id: 'task-7', description: 'Confirm the absence of loose or temporary connections.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-8', description: 'Check for signs of burns or overheating at connections.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-9', description: 'Ensure phase indication lamps are operational.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-10', description: 'Verify that the multifunctional meter displays accurate readings.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-11', description: 'If the readings are inaccurate, verify them using a multimeter.', dataType: 'image', required: false },
          { id: 'task-12', description: 'Confirm that insulating shrouds are correctly installed.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-13', description: 'If any insulating shroud is missing, install it.', dataType: 'image', required: false },
          { id: 'task-14', description: 'Check for signs of rodent presence near the panel.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-15', description: 'Ensure the internal area is free of dust and debris.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-16', description: 'If dust or debris is present, clean the area using a blower.', dataType: 'image', required: false },
          { id: 'task-17', description: 'Inspect the surroundings for signs of water accumulation.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-18', description: 'If water accumulation or water marks are found, take a picture and report the issue for resolution at the source.', dataType: 'image', required: false },
          { id: 'task-19', description: 'Verify IS 15652 compliance and ensure the insulation mat is undamaged.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-20', description: 'If the insulation mat is damaged or missing, replace it.', dataType: 'image', required: false },
          { id: 'task-21', description: 'Ensure cable glands are securely fitted, correctly sized, and free of gaps.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-22', description: 'If a cable gland is loose, tighten it; if damaged, replace it.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-23', description: 'Confirm that the single-line diagram (SLD) is displayed inside the panel door.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-24', description: 'If the SLD is not available, paste the diagram inside the panel door.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-25', description: 'Inspect terminal blocks and cable terminations for overheating or damage.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-26', description: 'Ensure the power distribution board (PDB) is clean internally and externally.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-27', description: 'If the PDB is dirty, clean it using a blower.', dataType: 'image', required: false },
          { id: 'task-28', description: 'Measure neutral-to-earth voltage and verify earth integrity.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-29', description: 'If required, check using a voltmeter or multimeter and record the reading.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-30', description: 'Record power factor, current, voltage, kW, kWh, and demand from the multifunction meter (MFM).', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-31', description: 'Record the readings obtained from the MFM.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-32', description: 'Verify that no MCCB is in bypass condition.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-33', description: 'Check the MCCB by switching it off and verifying its operation.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-34', description: 'Verify that the ELR is functioning properly.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-35', description: 'Test the ELR using the test button.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-36', description: 'Ensure the door is closed and locked.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-37', description: 'Check for gaps or damage and report any issues found.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-38', description: 'Verify that all lights are glowing and that no insects are trapped inside.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-39', description: 'Turn the lights on for verification and clean/remove any insects found.', dataType: 'image', required: false },
          { id: 'task-40', description: 'Ensure light fixtures are firmly fixed and not hanging.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-41', description: 'Ensure no light fixture is hanging or has a loose connection.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-42', description: 'Verify that earth pits are clearly marked and visible.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-43', description: 'If the marking is not visible, clean the pit cover and mark it using paint or a marker.', dataType: 'image', required: false },
          { id: 'task-44', description: 'Verify that all CCTV cameras are functional and that non-working cameras are recorded.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-45', description: "Check for any obstruction or dirt on the camera lens and verify the camera's indication light, where available.", dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-46', description: 'Check for any abnormal noise during operation.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-47', description: 'Ensure all lights in the charger vicinity are glowing.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-48', description: 'If required, clean the lights.', dataType: 'image', required: false },
          { id: 'task-49', description: 'Inspect supporting accessories such as charging guns and connectors for damage.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-50', description: 'If any damage is found, inform the Operations team.', dataType: 'image', required: false },
          { id: 'task-51', description: 'Ensure all doors are locked, functional, and free from damage.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-52', description: 'Check the error log for door-open errors and verify that the door-lock sensor has not been bypassed.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-53', description: 'Verify that the foundation bolts are tight.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-54', description: 'Ensure all bolts are tightened as per the charger diagram and tighten any loose bolts.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-55', description: 'Verify that the emergency push button is functioning properly.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-56', description: 'Test the emergency push button and release it after testing.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-57', description: 'Ensure the entire area is free of scrap, flammable, and unwanted materials.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-58', description: 'Remove any scrap, flammable, or unwanted materials found in the area.', dataType: 'image', required: false },
          { id: 'task-59', description: 'Check for paan stains, cigarette waste, and trash.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-60', description: 'Remove any paan stains, cigarette waste, or trash found in the area.', dataType: 'image', required: false },
          { id: 'task-61', description: 'Check for water leakage and stagnation in any area.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-62', description: 'Remove standing water and report any water leakage for corrective action.', dataType: 'image', required: false },
          { id: 'task-63', description: 'Ensure the entire area is neat and clean.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-64', description: 'Clean the charger, parking bay, canopy, pedestal, charging gun, cable, PDB, and lights using wet cleaning where applicable.', dataType: 'image', required: false },
          { id: 'task-65', description: 'Check for bird nests or traces of bird activity anywhere on the premises.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-66', description: 'Remove any bird nests found in the premises.', dataType: 'image', required: false },
          { id: 'task-67', description: 'Verify that all fire extinguishers are placed at their designated locations as per SOP.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-68', description: 'Clean the fire extinguisher pipe where required.', dataType: 'image', required: false },
          { id: 'task-69', description: 'Verify that all fire extinguishers are charged, ready for use, and have valid test/inspection certificates.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-70', description: 'Check that the validity date is clearly visible and rewrite it using paint or marker if it has faded.', dataType: 'image', required: false },
          { id: 'task-71', description: 'Ensure the parking slot is free from potholes and damage.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-72', description: 'If potholes or damage are found, inform the concerned team and take a picture.', dataType: 'image', required: false },
          { id: 'task-73', description: 'Verify that the canopy is firmly fixed to the column and that there are no loose bolts.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-74', description: 'Gently push the canopy structure to verify its stability.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-75', description: 'Verify that the bollard foundation is in good condition and firmly fixed.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-76', description: 'Check the bolting and tighten any loose bolts; replace the bollard or repaint it if required.', dataType: 'image', required: false },
          { id: 'task-77', description: 'Verify that the charger is firmly bolted and does not wobble.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-78', description: 'Gently push the charger to verify that it is stable and firmly fixed.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-79', description: 'Verify that the wheel stopper is firmly fixed and undamaged.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-80', description: 'Check the bolting and tighten any loose bolts; replace the wheel stopper if required.', dataType: 'image', required: false },
          { id: 'task-81', description: 'Verify that the canopy structure is free from rust.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-82', description: 'Inspect all canopy bolts and infrastructure for signs of rust.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-83', description: 'If rust is found, apply anti-rust spray.', dataType: 'image', required: false },
          { id: 'task-84', description: 'Verify that the PDB structure is free from rust.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-85', description: 'Inspect the PDB and its stand for signs of rust.', dataType: 'radio', options: ['Yes', 'No'], required: false },
          { id: 'task-86', description: 'If rust is found, apply anti-rust spray.', dataType: 'image', required: false },
          { id: 'task-87', description: 'Verify that all signages are intact, undamaged, and properly fixed.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-88', description: 'Clean the signages where required.', dataType: 'image', required: false },
          { id: 'task-89', description: 'Check that there is no fading of colour on the signages.', dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-90', description: 'Replace any faded signage.', dataType: 'image', required: false },
          { id: 'task-91', description: "Verify that charger usage instructions, DOs and DON'Ts, and the Customer Care number are available.", dataType: 'radio', options: ['Yes', 'No'], required: true },
          { id: 'task-92', description: 'Clean or replace the signage if required.', dataType: 'image', required: false }
        ];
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
