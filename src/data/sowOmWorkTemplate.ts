import { WorkTemplateItem } from '../utils/workTemplateModel'
import { THREE_PHOTO_REMARKS } from '../utils/mediaRemarks'

/** Work template from Monthly PM Checklists — Preventive Maintenance for EV Infra. */
export const SOW_OM_TEMPLATE_META = {
  key: '9',
  templateId: 'TMP010',
  templateTitle: 'Preventive Maintenance for EV Infra',
  templateType: 'Work' as const,
  noOfChecklistGroups: 47,
  status: 'Active' as const,
  createdDate: '2026-08-24',
  lastModified: '2026-08-25',
  createdBy: 'Sarah Johnson'
}

const instructionLabel = (content: string) => {
  const trimmed = content.trim()
  return /^instruction:/i.test(trimmed) ? trimmed : `Instruction: ${trimmed}`
}

const instructionTask = (id: string, content: string): WorkTemplateItem => ({
  id,
  description: instructionLabel(content),
  dataType: 'none',
  required: false,
  itemKind: 'task'
})

const yesNoRadio = (id: string, description: string, linkedId?: string): WorkTemplateItem => ({
  id,
  description,
  dataType: 'radio',
  options: ['Yes', 'No'],
  choiceStyle: 'radio',
  selectionType: 'single',
  required: true,
  itemKind: 'task',
  ...(linkedId ? { optionLinkedTaskIds: [linkedId, ''] } : {})
})

const evidenceTask = (
  id: string,
  description: string,
  kind: 'photos' | 'documents' = 'photos'
): WorkTemplateItem => {
  if (kind === 'documents') {
    const documentRemarks = /SLD|diagram/i.test(description)
      ? ['SLD document', 'As-installed copy']
      : ['Test certificate', 'Validity marking']
    return {
      id,
      description,
      dataType: 'media',
      required: true,
      itemKind: 'task',
      options: documentRemarks,
      isMultiple: true
    }
  }
  const threePhotos = /3 photos/i.test(description)
  return {
    id,
    description,
    dataType: 'media',
    required: true,
    itemKind: 'task',
    options: threePhotos ? [...THREE_PHOTO_REMARKS] : [''],
    isMultiple: threePhotos
  }
}

const pmChecklist = (
  sno: string,
  title: string,
  instruction: string,
  observation: string,
  action?: string,
  evidence?: string,
  evidenceKind: 'photos' | 'documents' = 'photos'
): WorkTemplateItem => {
  const instructionId = `sow_om_t_${sno}_instruction`
  const observationId = `sow_om_t_${sno}_obs`
  const actionId = `sow_om_t_${sno}_action`
  const evidenceId = `sow_om_t_${sno}_evidence`
  const children: WorkTemplateItem[] = [instructionTask(instructionId, instruction)]
  const hasAction = Boolean(action)
  const hasEvidence = Boolean(evidence)
  if (hasAction) {
    children.push(yesNoRadio(observationId, observation, actionId))
    children.push(yesNoRadio(actionId, action as string, hasEvidence ? evidenceId : undefined))
  } else {
    children.push(yesNoRadio(observationId, observation, hasEvidence ? evidenceId : undefined))
  }
  if (hasEvidence) {
    children.push(evidenceTask(evidenceId, evidence as string, evidenceKind))
  }
  return {
    id: `sow_om_sec_${sno}`,
    description: title,
    dataType: 'none',
    required: false,
    itemKind: 'section',
    children
  }
}

export const SOW_OM_WORK_TASKS: WorkTemplateItem[] = [
  pmChecklist("1", "Cable Inspection", "Inspect the cables in the cable alley for cuts or discoloration.", "Was the visual check completed?", "Were cuts or discoloration found?", "Upload 3 photos of the cables after replacement."),
  pmChecklist("2", "Dummy Hole Sealing", "Ensure that all dummy holes in the cable alley are properly sealed.", "Was the visual check completed?", "Were any dummy holes found open?", "Upload 3 photos of the dummy holes after sealing."),
  pmChecklist("3", "SPD Functionality Verification", "Verify the surge protection device functionality and check for warning indicators.", "Was the visual check completed?", "Were any warning indicators observed?", "Upload 3 photos of the SPD and its warning indicator status."),
  pmChecklist("4", "Connection Inspection", "Confirm that there are no loose or temporary connections.", "Was the visual check completed?", "Were any burns found?"),
  pmChecklist("5", "Phase Lamp Verification", "Ensure that the phase indication lamps are operational.", "Was the visual check completed?"),
  pmChecklist("6", "MFM Reading Verification", "Verify that the multi-functional meter displays accurate readings.", "Was the visual check completed?", "Were the readings verified with a multimeter?"),
  pmChecklist("7", "Insulating Shroud Inspection", "Confirm that the insulating shrouds are correctly installed.", "Was the visual check completed?", "Were any insulating shrouds found missing?"),
  pmChecklist("8", "Rodent Inspection", "Check for signs of rodent presence near the panel.", "Was the visual check completed?"),
  pmChecklist("9", "Panel Cleaning", "Ensure that the internal area is free of dust and debris.", "Was the visual check completed?", "Was cleaning required using a blower?", "Upload 3 photos of the panel after cleaning."),
  pmChecklist("10", "Water Accumulation Inspection", "Inspect the surroundings for signs of water accumulation.", "Was the visual check completed?", "Were any water marks found?", "Upload 3 photos of the water accumulation or water marks found."),
  pmChecklist("11", "Insulation Mat Inspection", "Verify IS15652 compliance and ensure that the insulation mat is undamaged.", "Was the visual check completed?", "Was the insulation mat found damaged or missing?", "Upload 3 photos of the insulation mat after replacement."),
  pmChecklist("13", "Cable Gland Inspection", "Ensure that the cable glands are securely fitted, correctly sized, and free of gaps.", "Was the visual check completed?", "Were any cable glands found loose or damaged?"),
  pmChecklist("14", "SLD Display Verification", "Confirm that the single line diagram (SLD) is displayed inside the panel door.", "Was the visual check completed?", "Was the single line diagram missing?", "Attach the single line diagram (SLD) document.", "documents"),
  pmChecklist("15", "Cable Termination Inspection", "Inspect the terminal blocks and cable terminations for overheating or damage.", "Was the visual check completed?"),
  pmChecklist("16", "PDB Cleaning", "Ensure that the power distribution board (PDB) is clean internally and externally.", "Was the visual check completed?", "Was cleaning required using a blower?", "Upload 3 photos of the PDB after cleaning."),
  pmChecklist("17", "Neutral-Earth Voltage Measurement", "Measure the neutral-to-earth voltage and verify earth integrity.", "Was the visual check completed?", "Was the neutral-to-earth voltage checked using a voltmeter or multimeter, and was the reading recorded?"),
  pmChecklist("18", "MFM Parameter Recording", "Record the power factor, current, voltage, KW, KWH, and demand from the MFM.", "Was the visual check completed?", "Was the MFM reading recorded?"),
  pmChecklist("19", "MCCB Bypass Verification", "Ensure that no MCCB is in a bypassed condition.", "Was the visual check completed?", "Was the MCCB checked by switching it off?"),
  pmChecklist("20", "ELR Function Test", "Verify that the ELR is functioning properly.", "Was the visual check completed?", "Was the ELR checked using the test button?"),
  pmChecklist("21", "Panel Door Inspection", "Ensure that the door is closed and locked.", "Was the visual check completed?", "Were any gaps or damage found?"),
  pmChecklist("22", "Light Function Verification", "Verify that all lights are glowing and that no insects are trapped inside.", "Was the visual check completed?", "Were the lights checked by turning them on, and were any insects found?", "Upload 3 photos of the lights after cleaning and removal of insects."),
  pmChecklist("23", "Light Fixture Inspection", "Ensure that the light fixtures are firmly fixed and not hanging.", "Was the visual check completed?", "Was any light fixture found loose or hanging?", "Upload 3 photos of the light fixtures after fixing."),
  pmChecklist("24", "Earth Pit Marking Inspection", "Ensure that the earth pits are marked and visible.", "Was the visual check completed?", "Was the earth-pit marking not visible?", "Upload 3 photos of the earth pit markings after cleaning or marking."),
  pmChecklist("25", "CCTV Inspection", "Verify that all CCTV cameras are functional as per the monitor and record any non-working cameras.", "Was the visual check completed?", "Was any obstruction, dirt, or other issue found?"),
  pmChecklist("26", "Abnormal Noise Inspection", "Check for any abnormal noise during operation.", "Was the visual check completed?"),
  pmChecklist("27", "Charger-Vicinity Light Inspection", "Verify that all lights in the charger vicinity are glowing.", "Was the visual check completed?", "Was cleaning required?", "Upload 3 photos of the charger-vicinity lights after cleaning."),
  pmChecklist("28", "Charging Accessory Inspection", "Check the supporting accessories, including guns and connectors, for damage.", "Was the visual check completed?", "Was any damage found on the supporting accessories?", "Upload 3 photos of the damaged supporting accessories."),
  pmChecklist("29", "Door Function Verification", "Ensure that the doors are locked and working and that no damage is observed.", "Was the visual check completed?", "Was any door-open issue found in the error log, or was the door-lock sensor bypassed?"),
  pmChecklist("30", "Foundation Bolt Inspection", "Ensure that the foundation bolts are tight.", "Was the visual check completed?", "Were any foundation bolts found loose?"),
  pmChecklist("31", "Emergency Push Button Test", "Verify that the emergency push button is working.", "Was the visual check completed?", "Was the emergency push button checked and released?"),
  pmChecklist("32", "Area Housekeeping", "Ensure that the area is free of scrap, flammable, and unwanted materials.", "Was the visual check completed?", undefined, "Upload 3 photos of the area after housekeeping."),
  pmChecklist("33", "Paan, Cigarette and Trash Removal", "Check for signs of paan stains, cigarette waste, and trash.", "Was the visual check completed?", undefined, "Upload 3 photos of the area after removal of paan stains, cigarette waste, and trash."),
  pmChecklist("34", "Water Leakage Inspection", "Check for water leakage and stagnation in any area.", "Was the visual check completed?", undefined, "Upload 3 photos of the water leakage or stagnation found."),
  pmChecklist("35", "Overall Area Cleaning", "Ensure that the entire area is neat and clean.", "Was the visual check completed?", "Was cleaning required for the charger, parking bay, canopy, pedestal, gun, cable, PDB, or lights?", "Upload 3 photos of the area after cleaning."),
  pmChecklist("36", "Bird Nest Removal", "Check for bird nests or traces of bird activity anywhere in the premises.", "Was the visual check completed?", "Was any bird nest found?", "Upload 3 photos of the bird nest or affected area after removal."),
  pmChecklist("37", "Fire Extinguisher Location Verification", "Ensure that all fire extinguishers are at the designated place as per the SOP.", "Was the visual check completed?", "Was the fire-extinguisher pipe found to require cleaning?", "Upload 3 photos of the fire extinguisher at its designated location."),
  pmChecklist("38", "Fire Extinguisher Validity Verification", "Verify that the fire extinguishers are charged, ready for use, and have valid test certificates.", "Was the visual check completed?", "Was the validity date found unclear or faded?", "Attach the fire extinguisher test certificate and validity marking.", "documents"),
  pmChecklist("39", "Parking Slot Inspection", "Ensure that the parking slot is free from potholes and damage.", "Was the visual check completed?", "Was any pothole or damage found?", "Upload 3 photos of the damaged parking slot."),
  pmChecklist("40", "Canopy Fixing Inspection", "Ensure that the canopy is firmly fixed to the column and that there are no loose bolts.", "Was the visual check completed?", "Was any movement found when the canopy structure was gently pushed?"),
  pmChecklist("41", "Bollard Foundation Inspection", "Ensure that the bollard foundation is in good condition and firmly fixed.", "Was the visual check completed?", "Were any bolts found loose?", "Upload 3 photos of the bollard after tightening or repair."),
  pmChecklist("42", "Charger Fixing Inspection", "Ensure that the charger is firmly bolted and does not wobble.", "Was the visual check completed?", "Was any movement found when the charger was gently pushed?"),
  pmChecklist("43", "Wheel Stopper Inspection", "Ensure that the wheel stopper is firmly fixed and not damaged.", "Was the visual check completed?", "Were any wheel-stopper bolts found loose?", "Upload 3 photos of the wheel stopper after tightening or replacement."),
  pmChecklist("44", "Canopy Rust Inspection", "Ensure that the canopy structure is rust free.", "Was the visual check completed?", "Were any issues found with the canopy structure or bolts?", "Upload 3 photos of the canopy after rust treatment."),
  pmChecklist("45", "PDB Rust Inspection", "Ensure that the PDB structure is rust free.", "Was the visual check completed?", "Were any issues found with the PDB or stand?", "Upload 3 photos of the PDB after rust treatment."),
  pmChecklist("46", "Signage Inspection", "Ensure that the signages are intact, not damaged, and properly fixed.", "Was the visual check completed?", undefined, "Upload 3 photos of the signages after cleaning."),
  pmChecklist("47", "Signage Fading Inspection", "Check that there is no fading of colour on the signages.", "Was the visual check completed?", undefined, "Upload 3 photos of the signages after replacement."),
  pmChecklist("48", "Charger Information Signage Verification", "Ensure that the charger usage instructions, DOs and DON'Ts, and customer care number are available.", "Was the visual check completed?", "Was cleaning or replacement required?", "Upload 3 photos of the charger information signage after cleaning or replacement."),
]

export const SOW_OM_CHECKLIST_COUNT = 47
export const SOW_OM_ROW_COUNT = 47
export const SOW_OM_TASK_COUNT = 160

