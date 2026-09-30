import { WorkTemplateItem } from '../utils/workTemplateModel'

/** Work template — Monthly PM for EV Infra. Hierarchy: Section > Checklist > Task */
export const SOW_OM_TEMPLATE_META = {
  key: "9",
  templateId: "TMP010",
  templateTitle: "Monthly PM for EV Infra",
  templateType: 'Work' as const,
  noOfChecklistGroups: 48,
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

const uploadPhotosTask = (id: string): WorkTemplateItem => ({
  id,
  description: 'Upload 3 photos',
  dataType: 'media',
  required: true,
  itemKind: 'task',
  options: ['Photo 1', 'Photo 2', 'Photo 3'],
  isMultiple: true
})

/** Existing checklist content (Visual Check / Remarks / Media) — unchanged. */
const pmChecklist = (
  sno: string,
  title: string,
  remarks?: string,
  photoRequired = true
): WorkTemplateItem => {
  const children: WorkTemplateItem[] = [visualCheckTask(`sow_om_t_${sno}_visual`)]
  const trimmedRemarks = (remarks || '').trim()
  if (trimmedRemarks) {
    children.push(remarksTask(`sow_om_t_${sno}_remarks_instruction`, trimmedRemarks))
  }
  if (photoRequired !== false) {
    children.push(uploadPhotosTask(`sow_om_t_${sno}_media`))
  }
  return {
    id: `sow_om_cl_${sno}`,
    description: title,
    dataType: 'none',
    required: false,
    itemKind: 'checklist',
    children
  }
}

const pmSection = (key: string, title: string, checklists: WorkTemplateItem[]): WorkTemplateItem => ({
  id: `sow_om_sec_${key}`,
  description: title,
  dataType: 'none',
  required: false,
  itemKind: 'section',
  children: checklists
})

export const SOW_OM_WORK_TASKS: WorkTemplateItem[] = [
  pmSection('lt_main_db', 'Electrical: LT/Main DB Panel (Public Charging)', [
    pmChecklist('1', 'Check cables in the cable alley for cuts or discoloration.', 'If cuts or discoloration is found, replace it.', true),
    pmChecklist('2', 'Ensure all dummy holes in the cable alley are properly sealed.', 'seal if open', true),
    pmChecklist('3', 'Verify surge protection device functionality and look for warning indicators.', 'check with warning indicators', true),
    pmChecklist('4', 'Confirm the absence of loose or temporary connections.', 'check for burns'),
    pmChecklist('5', 'Ensure phase indication lamps are operational.'),
    pmChecklist('6', 'Verify the multi-functional meter displays accurate readings.', 'verify with multimeter'),
    pmChecklist('7', 'Confirm correct installation of insulating shrouds.', 'install if missing'),
    pmChecklist('8', 'Check for signs of rodent presence near the panel.'),
    pmChecklist('9', 'Ensure the internal area is free of dust and debris.', 'To be cleaned using blower when required', true),
    pmChecklist('10', 'Inspect surroundings for signs of water accumulation.', 'check for water marks, click picture; issue to be resolved from source', true),
    pmChecklist('11', 'Verify IS15652 compliance and ensure the insulation mat is undamaged.', 'Replace if damaged or stolen', true),
    pmChecklist('13', 'Ensure cable glands are securely fitted, correctly sized, and free of gaps.', 'tighten if loose; replace if damaged'),
    pmChecklist('14', 'Confirm the single line diagram (SLD) is displayed inside the panel door. (Single line diagram)', 'if no, paste the diagram'),
    pmChecklist('15', 'Inspect terminal blocks and cable terminations for overheating or damage.'),
    pmChecklist('16', 'Ensure the power distribution board (PDB) is clean internally and externally. (Power distribution board)', 'Clean using blower', true),
    pmChecklist('17', 'Measure neutral-to-earth voltage and verify earth integrity.', 'Check using voltmeter or multimeter, write reading'),
    pmChecklist('18', 'Record power factor, current, voltage, KW, KWH, and demand from the MFM (Multifunction meter)', 'Record reading'),
    pmChecklist('19', 'No MCCB is in bypassed condition', 'Check with switching off MCCB'),
    pmChecklist('20', 'ELR is functioning proper way ( Yes/No)', 'Check with test button'),
    pmChecklist('21', 'Door is in closed condition and locked', 'no gaps, damage to be checked; report if found.'),
  ]),
  pmSection('illumination', 'Electrical: Illumination Lights in Charger Locations', [
    pmChecklist('22', 'All Lights are glowing (no insects trapped inside)', 'Check by turning lights on; clean and remove insects', true),
    pmChecklist('23', 'Light fixtures are firmly fixed & not hanging', 'No light should be hanging or have loose fixture', true),
  ]),
  pmSection('earth_pits', 'Electrical: Earth Pits & Earth Grid', [
    pmChecklist('24', 'Earth pits are marked & are visible', 'Clean the pit cover if marking is not visible; mark using paint/marker if required', true),
  ]),
  pmSection('cctv', 'Electrical: CCTV Camera', [
    pmChecklist('25', 'All CCTV cameras are functional as per the monitor and record non working cameras', 'Check for any obstruction of view, dirt on lens etc (check for on light if available)'),
  ]),
  pmSection(
    'charger_cabinet',
    'Charger Cabinet: EV Chargers (AC & DC) (Only Look, Listen & Feel Checks)-  Record charger id wherever required',
    [
      pmChecklist('26', 'Abnormal noise during operation noticed.'),
      pmChecklist('27', 'All lights in the charger vicinity are glowing', 'clean if required', true),
      pmChecklist('28', 'Damage observed on Supporting accessories (Guns, connector etc)', 'if yes; inform Ops team', true),
      pmChecklist('29', 'Doors are locked & working and no damage observed', 'Also check error log for door open. Door locked sensor should not be bypassed'),
      pmChecklist('30', 'Foundation bolts are tight', 'All bolts as per charger diagram should be tight; tighten if loose'),
      pmChecklist('31', 'Emergency Push Button is working', 'Check and then release the button'),
    ]
  ),
  pmSection('housekeeping', 'Housekeeping at  Charger Surrounding, Parking', [
    pmChecklist('32', 'All area is free of scrap/Flammable/unwanted materials', undefined, true),
    pmChecklist('33', 'Signs of Paan Stains/ Cigarette / trash', undefined, true),
    pmChecklist('34', 'Water leakage and Stagnation observed in any area', undefined, true),
    pmChecklist('35', 'Entire area is neat & clean', 'Charger, wet cleaning of parking bay, canopy, pedestal, gun, cable, pdb, lights', true),
    pmChecklist('36', 'Bird nest visible anywhere in the premises and traces of bird stay', 'Remove if found', true),
  ]),
  pmSection('hse', 'Health Safety & Environment-General Issues - Safety Equipments/ Environments', [
    pmChecklist('37', 'All fire extinguishers are at the designated place as per SOP', 'Clean the pipe', true),
    pmChecklist('38', 'Fire extinguisher are in charged condition and ready for use with Validity /Test certificates', 'check validy date is visible; re-write if fading', true),
  ]),
  pmSection('civil', 'Civil Structures & Facilities - Charger Location', [
    pmChecklist('39', 'Parking Slot free from pothole and damage', 'if found, inform and take picture', true),
    pmChecklist('40', 'Canopy Provided is firmly fixed on the column, no loose bolts', 'Gentle push on the Canopy structure'),
    pmChecklist('41', 'Bollard foundation is in good condition and is firmly fixed', 'check bolting and tighten if loose', true),
    pmChecklist('42', 'Charger is firmly bolted and does not wobble', 'Gentle push on the charger'),
    pmChecklist('43', 'Wheel Stopper is firmly fixed and not damaged', 'check bolting and tighten if loose', true),
  ]),
  pmSection('mechanical', 'Mechanical (Structures/Facilities) - Charger Location & Panel Area', [
    pmChecklist('44', 'Canopy Structure is rust free', 'Check all bolts and infra', true),
    pmChecklist('45', 'PDB Structure is rust free', 'Check PDB and stand', true),
  ]),
  pmSection('signage', 'Signage', [
    pmChecklist('46', 'Signages are intact,not damaged & fixed properly', undefined, true),
    pmChecklist('47', 'No Fading of colour on Signages observed', undefined, true),
    pmChecklist('48', 'Charger Usage , DOs & DONTs, Customer Care number is available', undefined, true),
  ]),
]

export const SOW_OM_CHECKLIST_COUNT = 48
export const SOW_OM_TASK_COUNT = 138
