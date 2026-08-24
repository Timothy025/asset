import { WorkTemplateItem } from '../utils/workTemplateModel'

/** Work template from SOW O&M v5 — Monthly PM for EV Infra. */
export const SOW_OM_TEMPLATE_META = {
  key: '9',
  templateId: 'TMP010',
  templateTitle: 'Preventive Maintenance for EV Infra',
  templateType: 'Work' as const,
  noOfChecklistGroups: 10,
  status: 'Active' as const,
  createdDate: '2026-08-24',
  lastModified: '2026-08-24',
  createdBy: 'Sarah Johnson'
}

const yesNoRadio = (id: string, description: string, remarksId?: string): WorkTemplateItem => ({
  id,
  description,
  dataType: 'radio',
  options: ['Yes', 'No'],
  choiceStyle: 'radio',
  selectionType: 'single',
  required: true,
  itemKind: 'task',
  ...(remarksId ? { optionLinkedTaskIds: [remarksId, ''] } : {})
})

const remarksForYes = (id: string, content: string, photoRequired = false): WorkTemplateItem =>
  photoRequired
    ? {
        id,
        description: content,
        dataType: 'media',
        required: true,
        itemKind: 'task'
      }
    : {
        id,
        description: 'Remarks',
        dataType: 'textarea',
        required: false,
        itemKind: 'task',
        defaultValue: content,
        isReadOnly: true
      }

export const SOW_OM_WORK_TASKS: WorkTemplateItem[] = [
  {
    id: "sow_om_sec_1",
    description: "Electrical: LT/Main DB Panel (Public Charging)",
    dataType: 'none',
    required: false,
    itemKind: 'section',
    children: [
      yesNoRadio("sow_om_t_1_vc", "Check cables in the cable alley for cuts or discoloration.", "sow_om_t_1_remarks"),
      remarksForYes("sow_om_t_1_remarks", "If cuts or discoloration is found, replace it.", true),
      yesNoRadio("sow_om_t_2_vc", "Ensure all dummy holes in the cable alley are properly sealed.", "sow_om_t_2_remarks"),
      remarksForYes("sow_om_t_2_remarks", "seal if open", true),
      yesNoRadio("sow_om_t_3_vc", "Verify surge protection device functionality and look for warning indicators.", "sow_om_t_3_remarks"),
      remarksForYes("sow_om_t_3_remarks", "check with warning indicators", true),
      yesNoRadio("sow_om_t_4_vc", "Confirm the absence of loose or temporary connections.", "sow_om_t_4_remarks"),
      remarksForYes("sow_om_t_4_remarks", "check for burns"),
      yesNoRadio("sow_om_t_5_vc", "Ensure phase indication lamps are operational."),
      yesNoRadio("sow_om_t_6_vc", "Verify the multi-functional meter displays accurate readings.", "sow_om_t_6_remarks"),
      remarksForYes("sow_om_t_6_remarks", "verify with multimeter"),
      yesNoRadio("sow_om_t_7_vc", "Confirm correct installation of insulating shrouds.", "sow_om_t_7_remarks"),
      remarksForYes("sow_om_t_7_remarks", "install if missing"),
      yesNoRadio("sow_om_t_8_vc", "Check for signs of rodent presence near the panel."),
      yesNoRadio("sow_om_t_9_vc", "Ensure the internal area is free of dust and debris.", "sow_om_t_9_remarks"),
      remarksForYes("sow_om_t_9_remarks", "To be cleaned using blower when required", true),
      yesNoRadio("sow_om_t_10_vc", "Inspect surroundings for signs of water accumulation.", "sow_om_t_10_remarks"),
      remarksForYes("sow_om_t_10_remarks", "check for water marks, click picture; issue to be resolved from source", true),
      yesNoRadio("sow_om_t_11_vc", "Verify IS15652 compliance and ensure the insulation mat is undamaged.", "sow_om_t_11_remarks"),
      remarksForYes("sow_om_t_11_remarks", "Replace if damaged or stolen", true),
      yesNoRadio("sow_om_t_13_vc", "Ensure cable glands are securely fitted, correctly sized, and free of gaps.", "sow_om_t_13_remarks"),
      remarksForYes("sow_om_t_13_remarks", "tighten if loose; replace if damaged"),
      yesNoRadio("sow_om_t_14_vc", "Confirm the single line diagram (SLD) is displayed inside the panel door. (Single line diagram)", "sow_om_t_14_remarks"),
      remarksForYes("sow_om_t_14_remarks", "if no, paste the diagram"),
      yesNoRadio("sow_om_t_15_vc", "Inspect terminal blocks and cable terminations for overheating or damage."),
      yesNoRadio("sow_om_t_16_vc", "Ensure the power distribution board (PDB) is clean internally and externally. (Power distribution board)", "sow_om_t_16_remarks"),
      remarksForYes("sow_om_t_16_remarks", "Clean using blower", true),
      yesNoRadio("sow_om_t_17_vc", "Measure neutral-to-earth voltage and verify earth integrity.", "sow_om_t_17_remarks"),
      remarksForYes("sow_om_t_17_remarks", "Check using voltmeter or multimeter, write reading"),
      yesNoRadio("sow_om_t_18_vc", "Record power factor, current, voltage, KW, KWH, and demand from the MFM (Multifunction meter)", "sow_om_t_18_remarks"),
      remarksForYes("sow_om_t_18_remarks", "Record reading"),
      yesNoRadio("sow_om_t_19_vc", "No MCCB is in bypassed condition", "sow_om_t_19_remarks"),
      remarksForYes("sow_om_t_19_remarks", "Check with switching off MCCB"),
      yesNoRadio("sow_om_t_20_vc", "ELR is functioning proper way ( Yes/No)", "sow_om_t_20_remarks"),
      remarksForYes("sow_om_t_20_remarks", "Check with test button"),
      yesNoRadio("sow_om_t_21_vc", "Door is in closed condition and locked", "sow_om_t_21_remarks"),
      remarksForYes("sow_om_t_21_remarks", "no gaps, damage to be checked; report if found."),
    ]
  },
  {
    id: "sow_om_sec_2",
    description: "Electrical: Illumination Lights in Charger Locations",
    dataType: 'none',
    required: false,
    itemKind: 'section',
    children: [
      yesNoRadio("sow_om_t_22_vc", "All Lights are glowing (no insects trapped inside)", "sow_om_t_22_remarks"),
      remarksForYes("sow_om_t_22_remarks", "Check by turning lights on; clean and remove insects", true),
      yesNoRadio("sow_om_t_23_vc", "Light fixtures are firmly fixed & not hanging", "sow_om_t_23_remarks"),
      remarksForYes("sow_om_t_23_remarks", "No light should be hanging or have loose fixture", true),
    ]
  },
  {
    id: "sow_om_sec_3",
    description: "Electrical: Earth Pits & Earth Grid",
    dataType: 'none',
    required: false,
    itemKind: 'section',
    children: [
      yesNoRadio("sow_om_t_24_vc", "Earth pits are marked & are visible", "sow_om_t_24_remarks"),
      remarksForYes("sow_om_t_24_remarks", "Clean the pit cover if marking is not visible; mark using paint/marker if required", true),
    ]
  },
  {
    id: "sow_om_sec_4",
    description: "Electrical: CCTV Camera",
    dataType: 'none',
    required: false,
    itemKind: 'section',
    children: [
      yesNoRadio("sow_om_t_25_vc", "All CCTV cameras are functional as per the monitor and record non working cameras", "sow_om_t_25_remarks"),
      remarksForYes("sow_om_t_25_remarks", "Check for any obstruction of view, dirt on lens etc (check for on light if available)"),
    ]
  },
  {
    id: "sow_om_sec_5",
    description: "Charger Cabinet: EV Chargers (AC & DC) (Only Look, Listen & Feel Checks)-  Record charger id wherever required",
    dataType: 'none',
    required: false,
    itemKind: 'section',
    children: [
      yesNoRadio("sow_om_t_26_vc", "Abnormal noise during operation noticed."),
      yesNoRadio("sow_om_t_27_vc", "All lights in the charger vicinity are glowing", "sow_om_t_27_remarks"),
      remarksForYes("sow_om_t_27_remarks", "clean if required", true),
      yesNoRadio("sow_om_t_28_vc", "Damage observed on Supporting accessories (Guns, connector etc)", "sow_om_t_28_remarks"),
      remarksForYes("sow_om_t_28_remarks", "if yes; inform Ops team", true),
      yesNoRadio("sow_om_t_29_vc", "Doors are locked & working and no damage observed", "sow_om_t_29_remarks"),
      remarksForYes("sow_om_t_29_remarks", "Also check error log for door open. Door locked sensor should not be bypassed"),
      yesNoRadio("sow_om_t_30_vc", "Foundation bolts are tight", "sow_om_t_30_remarks"),
      remarksForYes("sow_om_t_30_remarks", "All bolts as per charger diagram should be tight; tighten if loose"),
      yesNoRadio("sow_om_t_31_vc", "Emergency Push Button is working", "sow_om_t_31_remarks"),
      remarksForYes("sow_om_t_31_remarks", "Check and then release the button"),
    ]
  },
  {
    id: "sow_om_sec_6",
    description: "Housekeeping at  Charger Surrounding, Parking",
    dataType: 'none',
    required: false,
    itemKind: 'section',
    children: [
      yesNoRadio("sow_om_t_32_vc", "All area is free of scrap/Flammable/unwanted materials"),
      yesNoRadio("sow_om_t_33_vc", "Signs of Paan Stains/ Cigarette / trash"),
      yesNoRadio("sow_om_t_34_vc", "Water leakage and Stagnation observed in any area"),
      yesNoRadio("sow_om_t_35_vc", "Entire area is neat & clean", "sow_om_t_35_remarks"),
      remarksForYes("sow_om_t_35_remarks", "Charger, wet cleaning of parking bay, canopy, pedestal, gun, cable, pdb, lights", true),
      yesNoRadio("sow_om_t_36_vc", "Bird nest visible anywhere in the premises and traces of bird stay", "sow_om_t_36_remarks"),
      remarksForYes("sow_om_t_36_remarks", "Remove if found", true),
    ]
  },
  {
    id: "sow_om_sec_7",
    description: "Health Safety & Environment-General Issues - Safety Equipments/ Environments",
    dataType: 'none',
    required: false,
    itemKind: 'section',
    children: [
      yesNoRadio("sow_om_t_37_vc", "All fire extinguishers are at the designated place as per SOP", "sow_om_t_37_remarks"),
      remarksForYes("sow_om_t_37_remarks", "Clean the pipe", true),
      yesNoRadio("sow_om_t_38_vc", "Fire extinguisher are in charged condition and ready for use with Validity /Test certificates", "sow_om_t_38_remarks"),
      remarksForYes("sow_om_t_38_remarks", "check validy date is visible; re-write if fading", true),
    ]
  },
  {
    id: "sow_om_sec_8",
    description: "Civil Structures & Facilities - Charger Location",
    dataType: 'none',
    required: false,
    itemKind: 'section',
    children: [
      yesNoRadio("sow_om_t_39_vc", "Parking Slot free from pothole and damage", "sow_om_t_39_remarks"),
      remarksForYes("sow_om_t_39_remarks", "if found, inform and take picture", true),
      yesNoRadio("sow_om_t_40_vc", "Canopy Provided is firmly fixed on the column, no loose bolts", "sow_om_t_40_remarks"),
      remarksForYes("sow_om_t_40_remarks", "Gentle push on the Canopy structure"),
      yesNoRadio("sow_om_t_41_vc", "Bollard foundation is in good condition and is firmly fixed", "sow_om_t_41_remarks"),
      remarksForYes("sow_om_t_41_remarks", "check bolting and tighten if loose", true),
      yesNoRadio("sow_om_t_42_vc", "Charger is firmly bolted and does not wobble", "sow_om_t_42_remarks"),
      remarksForYes("sow_om_t_42_remarks", "Gentle push on the charger"),
      yesNoRadio("sow_om_t_43_vc", "Wheel Stopper is firmly fixed and not damaged", "sow_om_t_43_remarks"),
      remarksForYes("sow_om_t_43_remarks", "check bolting and tighten if loose", true),
    ]
  },
  {
    id: "sow_om_sec_9",
    description: "Mechanical (Structures/Facilities) - Charger Location & Panel Area",
    dataType: 'none',
    required: false,
    itemKind: 'section',
    children: [
      yesNoRadio("sow_om_t_44_vc", "Canopy Structure is rust free", "sow_om_t_44_remarks"),
      remarksForYes("sow_om_t_44_remarks", "Check all bolts and infra", true),
      yesNoRadio("sow_om_t_45_vc", "PDB Structure is rust free", "sow_om_t_45_remarks"),
      remarksForYes("sow_om_t_45_remarks", "Check PDB and stand", true),
    ]
  },
  {
    id: "sow_om_sec_10",
    description: "Signage",
    dataType: 'none',
    required: false,
    itemKind: 'section',
    children: [
      yesNoRadio("sow_om_t_46_vc", "Signages are intact,not damaged & fixed properly"),
      yesNoRadio("sow_om_t_47_vc", "No Fading of colour on Signages observed"),
      yesNoRadio("sow_om_t_48_vc", "Charger Usage , DOs & DONTs, Customer Care number is available"),
    ]
  }
]

export const SOW_OM_CHECKLIST_COUNT = 10
export const SOW_OM_ROW_COUNT = 47
export const SOW_OM_TASK_COUNT = 84
