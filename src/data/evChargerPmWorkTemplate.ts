import { WorkTemplateItem } from '../utils/workTemplateModel'

/** Work template — Monthly PM for EV Charger. Hierarchy: Section > Checklist > Task */
export const EV_CHARGER_PM_TEMPLATE_META = {
  key: "10",
  templateId: "TMP011",
  templateTitle: "Monthly PM for EV Charger",
  templateType: 'Work' as const,
  noOfChecklistGroups: 14,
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

const remarksTask = (id: string, remarks: string): WorkTemplateItem => ({
  id,
  description: remarks.trim().toLowerCase().startsWith('remarks:')
    ? remarks.trim()
    : `Remarks: ${remarks.trim()}`,
  dataType: 'none',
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
  photoRequired = false,
  numericFields?: string[]
): WorkTemplateItem => {
  const children: WorkTemplateItem[] = [visualCheckTask(`ev_charger_pm_t_${sno}_visual`)]
  if (remarks) {
    const remarksArray = Array.isArray(remarks) ? remarks : [remarks];
    remarksArray.forEach((rm, idx) => {
      const trimmed = rm.trim();
      if (trimmed) {
        children.push(remarksTask(`ev_charger_pm_t_${sno}_remarks_instruction_${idx}`, trimmed));
      }
    });
  }
  if (photoRequired) {
    children.push(uploadPhotosTask(`ev_charger_pm_t_${sno}_media`))
  }
  if (numericFields && numericFields.length > 0) {
    children.push(inputNumberTask(`ev_charger_pm_t_${sno}_nums`, 'Record Values', numericFields));
  }
  children.push(inputRemarksTask(`ev_charger_pm_t_${sno}_remarks_input`))
  return {
    id: `ev_charger_pm_cl_${sno}`,
    description: title,
    dataType: 'none',
    required: false,
    itemKind: 'checklist',
    children
  }
}

const pmSection = (key: string, title: string, checklists: WorkTemplateItem[]): WorkTemplateItem => ({
  id: `ev_charger_pm_sec_${key}`,
  description: title,
  dataType: 'none',
  required: false,
  itemKind: 'section',
  children: checklists
})

export const EV_CHARGER_PM_WORK_TASKS: WorkTemplateItem[] = [
  pmSection('1', 'EV Charger', [
    pmChecklist('1', 'Check cables for cuts or discoloration'),
    pmChecklist('2', 'MCB/MCCB is not burnt and working', 'switch off and turn back on'),
    pmChecklist('3', 'Air Filter Cleaning', 'Clean the air filters periodically to avoid dust accumulation and maintain proper airflow.', true),
    pmChecklist('4', 'Exhaust is working and clean(if visible)', 'clean with blower/cloth', true),
    pmChecklist('5', 'No signs of rodents', 'Remove if found any'),
    pmChecklist('6', 'Charger is clean from inside', 'clean with blower', true),
    pmChecklist('7', 'Charger is clean from outside', 'clean with wet cloth wherever possible (only panels and connector cable)', true),
    pmChecklist('8', 'HMI screen is clan with no dust', 'Clean with dry cloth'),
    pmChecklist('9', 'Emergency button is working and clean', 'check by pushing and releasing, clean with dry cloth'),
    pmChecklist('10', 'Input and Earthing Voltage Validation', 'Verify input voltage levels and ensure N-E voltage should be maintained < 03 Volts. Check earthing voltage', true),
    pmChecklist('11', 'Earthing Resistance Check', 'Measure and maintain earthing resistance < 05 Ω(ohms) regularly to ensure effective grounding.', true, ['EP-1 Value (Ohms)', 'EP-2 Value (Ohms)']),
    pmChecklist('12', 'Gun & Vehicle Inlet Cleaning', 'Clean the charging gun and vehicle inlet terminals regularly to avoid contamination and ensure a secure connection.', true),
    pmChecklist('13', 'Physical Verification of Gun and Contact Points', 'Inspect the charging gun and contact points for physical damage or wear'),
    pmChecklist('14', 'Verification and Monitoring of Critical Alarms', 'Regularly verify and monitor critical alarms related to EPO pressed, earthing faults, or any input-related faults.', true),
  ]),
]

export const EV_CHARGER_PM_CHECKLIST_COUNT = 14
export const EV_CHARGER_PM_TASK_COUNT = 50
