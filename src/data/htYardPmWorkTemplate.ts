import { WorkTemplateItem } from '../utils/workTemplateModel'

/** Work template — Half yearly PM for HT Yard. Hierarchy: Section > Checklist > Task */
export const HT_YARD_PM_TEMPLATE_META = {
  key: "11",
  templateId: "TMP012",
  templateTitle: "Half yearly PM for HT Yard",
  templateType: 'Work' as const,
  noOfChecklistGroups: 22,
  status: 'Active' as const,
  createdDate: "2026-08-26",
  lastModified: "2026-08-26",
  createdBy: "Sarah Johnson",
}

const visualCheckTask = (id: string): WorkTemplateItem => ({
  id,
  description: 'Visual Check',
  dataType: 'radio',
  options: ['Yes', 'No'],
  choiceStyle: 'radio',
  selectionType: 'single',
  required: true,
  itemKind: 'task'
})

const cleanInstructionText = (remarks: string): string => {
  return remarks.trim().replace(/^remarks:\s*/i, '').replace(/^instruction:\s*/i, '').trim();
};

const remarksTask = (id: string, remarks: string): WorkTemplateItem => ({
  id,
  description: cleanInstructionText(remarks),
  dataType: 'text',
  required: false,
  itemKind: 'task'
})

const inputRemarksTask = (id: string): WorkTemplateItem => ({
  id,
  description: 'Remarks',
  dataType: 'text',
  required: false,
  itemKind: 'task'
})


const inputNumberTask = (id: string, description: string, options?: string[]): WorkTemplateItem => ({
  id,
  description,
  dataType: 'number',
  required: false,
  itemKind: 'task',
  isMultiple: Boolean(options && options.length > 0),
  options
})

const uploadPhotosTask = (id: string): WorkTemplateItem => ({
  id,
  description: 'Upload 3 photos',
  dataType: 'media',
  required: true,
  itemKind: 'task',
  options: ['Photo 1', 'Photo 2', 'Photo 3'],
  isMultiple: true
})

const pmChecklist = (
  sno: string,
  title: string,
  remarks?: string | string[],
  photoRequired = true,
  numericFields?: string[]
): WorkTemplateItem => {
  const children: WorkTemplateItem[] = [visualCheckTask(`ht_yard_pm_t_${sno}_visual`)]
  
  if (remarks) {
    const remarksArray = Array.isArray(remarks) ? remarks : [remarks];
    remarksArray.forEach((rm, idx) => {
      const trimmed = rm.trim();
      if (trimmed) {
        children.push(remarksTask(`ht_yard_pm_t_${sno}_remarks_instruction_${idx}`, trimmed));
      }
    });
  }
  if (photoRequired !== false) {
    children.push(uploadPhotosTask(`ht_yard_pm_t_${sno}_media`))
  }
  if (numericFields && numericFields.length > 0) {
    children.push(inputNumberTask(`ht_yard_pm_t_${sno}_nums`, 'Record Values', numericFields));
  }
  return {
    id: `ht_yard_pm_cl_${sno}`,
    description: title,
    dataType: 'none',
    required: false,
    itemKind: 'checklist',
    children
  }
}

const pmSection = (key: string, title: string, checklists: WorkTemplateItem[]): WorkTemplateItem => ({
  id: `ht_yard_pm_sec_${key}`,
  description: title,
  dataType: 'none',
  required: false,
  itemKind: 'section',
  children: checklists
})

export const HT_YARD_PM_WORK_TASKS: WorkTemplateItem[] = [
  pmSection('1', 'HT / DP - INSTALLATION', [
    pmChecklist('1', 'Check that all equipments-Lighting arrestor (LA\'s) Gang operated switch are properly opeartional', ['LA and GOS is operational with AB Switch ,No burnt mark and disclaration at termination', 'All LA should be healthy without physical damage']),
    pmChecklist('2', 'Check that earthing resistance and termination are not corroded', 'ensure HT power supply is OFF before testing', true, ['EP-1 Value (Ohms)', 'EP-2 Value (Ohms)']),
  ]),
  pmSection('2', 'RING MAIN UNIT', [
    pmChecklist('3', 'RMU Panel and Switch gears are properly operational and double earthed.', 'Double and independent earthing for meter box'),
    pmChecklist('4', 'Check that earthing resistance and termination are not corroded of RMU / VCB / Panel', 'ensure HT power supply is OFF before testing'),
    pmChecklist('5', 'Check the tightness of all HT cable terminations at the Transformer, VCB/RMU ends.', 'Check for burn marks and tightness'),
    pmChecklist('6', 'Discoloration or burn marks observed at the termination end', 'Damage on CCTV/ view block'),
    pmChecklist('7', 'Incoming VCB is in working condition and handle is intact for both the Power Supplies if applicable', 'Operational checks'),
    pmChecklist('8', 'Inspect for Physical Damage of any Civil Foundation/Fencing/gate in HT yard', 'Visual check'),
    pmChecklist('9', 'Inspect security systems.', 'Damage on CCTV/ view block'),
    pmChecklist('10', 'Ensure yard is free from waterlogging, vegetation, or debris.', 'Visual check'),
  ]),
  pmSection('3', 'SEB METER BOX AND HT Panel', [
    pmChecklist('11', 'Lubrication to be applied in the parts of the VCB where it is engaged for establishing connection', 'Shutdown to be done before testing and to be restored after checking'),
    pmChecklist('12', 'All setting to be verified as per the load applied with SEB and to be recorded', 'Shutdown to be done before testing and to be restored after checking'),
    pmChecklist('13', 'Condition of SEB seal on meter box', 'Mention any damage'),
    pmChecklist('14', 'Capture the HT meter reading', 'Required Photograph', true),
  ]),
  pmSection('4', 'Transformer Oil Cooled / Air Cooled', [
    pmChecklist('15', 'Check and Record the Winding Temperature Indicator', 'Temp as per the Indicator'),
    pmChecklist('16', 'Check the Oil level in the conservator', 'Should be above the Half Level in the Sight glass and to be Topped up'),
    pmChecklist('17', 'Check for any oil leakage in the transformer unit', 'No oil leakage should be there'),
    pmChecklist('18', 'Check the breather for good silica gel condition', 'Colour should be blue or replace it'),
    pmChecklist('19', 'Check the transformer neutral is solidly earthed & earthing electrode for transformer neutral.', '2 nos electodes / Earth Pit and Interconnected, Not rusted and in good condition with marking', true, ['NEE-1 Value (Ohms)', 'NEE-2 Value (Ohms)']),
    pmChecklist('20', 'Check the statutory "Danger Notice"is Displayed', 'To be fixed on Fencing facing customer area near gate'),
    pmChecklist('21', 'Oil filtration', 'This would be on call basis and in coordination with DISCOM'),
    pmChecklist('22', 'BDV Test', 'This would be on call basis and in coordination with DISCOM'),
  ]),
]

export const HT_YARD_PM_CHECKLIST_COUNT = 22
export const HT_YARD_PM_TASK_COUNT = 69
