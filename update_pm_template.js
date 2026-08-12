const fs = require('fs');
const path = require('path');

const masterDataPagePath = path.join(__dirname, 'src', 'pages', 'MasterData', 'MasterDataPage.tsx');

let content = fs.readFileSync(masterDataPagePath, 'utf8');

// 1. Add template to templatesData
const newTemplateStr = `,
    {
      key: '9',
      templateId: 'TMP010',
      templateTitle: 'Preventive Maintenance for EV Infra – Station Level – Frequency 1 Month',
      templateType: 'Preventive',
      noOfChecklistGroups: 1,
      status: 'Active',
      createdDate: '2024-03-01',
      lastModified: '2024-03-01',
      createdBy: 'Sarah Johnson'
    }
  ])`;

content = content.replace(/createdBy: 'Mike Wilson'\n\s*\}\n\s*\]\)/, `createdBy: 'Mike Wilson'\n    }${newTemplateStr}`);


// 2. Modify getInitialTemplateData
const newTasksStr = `
      let defaultTasks = [];

      if (template.templateId === 'TMP010') {
        defaultTasks = [
          { id: 'task-1', description: 'Check cables in the cable alley for cuts or discoloration.', dataType: 'none', required: true },
          { id: 'task-2', description: 'If cuts or discoloration are found, replace the cable.', dataType: 'image', required: false },
          { id: 'task-3', description: 'Ensure all dummy holes in the cable alley are properly sealed.', dataType: 'none', required: true },
          { id: 'task-4', description: 'If any dummy hole is open, seal it with puff seal.', dataType: 'image', required: false },
          { id: 'task-5', description: 'Verify the functionality of the surge protection device (SPD) and check for warning indicators.', dataType: 'none', required: true },
          { id: 'task-6', description: 'If any warning indicator is present, inspect and resolve the SPD issue.', dataType: 'image', required: false },
          { id: 'task-7', description: 'Confirm the absence of loose or temporary connections.', dataType: 'none', required: true },
          { id: 'task-8', description: 'Check for signs of burns or overheating at connections.', dataType: 'none', required: true },
          { id: 'task-9', description: 'Ensure phase indication lamps are operational.', dataType: 'none', required: true },
          { id: 'task-10', description: 'Verify that the multifunctional meter displays accurate readings.', dataType: 'none', required: true },
          { id: 'task-11', description: 'If the readings are inaccurate, verify them using a multimeter.', dataType: 'image', required: false },
          { id: 'task-12', description: 'Confirm that insulating shrouds are correctly installed.', dataType: 'none', required: true },
          { id: 'task-13', description: 'If any insulating shroud is missing, install it.', dataType: 'image', required: false },
          { id: 'task-14', description: 'Check for signs of rodent presence near the panel.', dataType: 'none', required: true },
          { id: 'task-15', description: 'Ensure the internal area is free of dust and debris.', dataType: 'none', required: true },
          { id: 'task-16', description: 'If dust or debris is present, clean the area using a blower.', dataType: 'image', required: false },
          { id: 'task-17', description: 'Inspect the surroundings for signs of water accumulation.', dataType: 'none', required: true },
          { id: 'task-18', description: 'If water accumulation or water marks are found, take a picture and report the issue for resolution at the source.', dataType: 'image', required: false },
          { id: 'task-19', description: 'Verify IS 15652 compliance and ensure the insulation mat is undamaged.', dataType: 'none', required: true },
          { id: 'task-20', description: 'If the insulation mat is damaged or missing, replace it.', dataType: 'image', required: false },
          { id: 'task-21', description: 'Ensure cable glands are securely fitted, correctly sized, and free of gaps.', dataType: 'none', required: true },
          { id: 'task-22', description: 'If a cable gland is loose, tighten it; if damaged, replace it.', dataType: 'none', required: false },
          { id: 'task-23', description: 'Confirm that the single-line diagram (SLD) is displayed inside the panel door.', dataType: 'none', required: true },
          { id: 'task-24', description: 'If the SLD is not available, paste the diagram inside the panel door.', dataType: 'none', required: false },
          { id: 'task-25', description: 'Inspect terminal blocks and cable terminations for overheating or damage.', dataType: 'none', required: true },
          { id: 'task-26', description: 'Ensure the power distribution board (PDB) is clean internally and externally.', dataType: 'none', required: true },
          { id: 'task-27', description: 'If the PDB is dirty, clean it using a blower.', dataType: 'image', required: false },
          { id: 'task-28', description: 'Measure neutral-to-earth voltage and verify earth integrity.', dataType: 'none', required: true },
          { id: 'task-29', description: 'If required, check using a voltmeter or multimeter and record the reading.', dataType: 'none', required: false },
          { id: 'task-30', description: 'Record power factor, current, voltage, kW, kWh, and demand from the multifunction meter (MFM).', dataType: 'none', required: true },
          { id: 'task-31', description: 'Record the readings obtained from the MFM.', dataType: 'none', required: false },
          { id: 'task-32', description: 'Verify that no MCCB is in bypass condition.', dataType: 'none', required: true },
          { id: 'task-33', description: 'Check the MCCB by switching it off and verifying its operation.', dataType: 'none', required: false },
          { id: 'task-34', description: 'Verify that the ELR is functioning properly.', dataType: 'none', required: true },
          { id: 'task-35', description: 'Test the ELR using the test button.', dataType: 'none', required: false },
          { id: 'task-36', description: 'Ensure the door is closed and locked.', dataType: 'none', required: true },
          { id: 'task-37', description: 'Check for gaps or damage and report any issues found.', dataType: 'none', required: false },
          { id: 'task-38', description: 'Verify that all lights are glowing and that no insects are trapped inside.', dataType: 'none', required: true },
          { id: 'task-39', description: 'Turn the lights on for verification and clean/remove any insects found.', dataType: 'image', required: false },
          { id: 'task-40', description: 'Ensure light fixtures are firmly fixed and not hanging.', dataType: 'none', required: true },
          { id: 'task-41', description: 'Ensure no light fixture is hanging or has a loose connection.', dataType: 'none', required: false },
          { id: 'task-42', description: 'Verify that earth pits are clearly marked and visible.', dataType: 'none', required: true },
          { id: 'task-43', description: 'If the marking is not visible, clean the pit cover and mark it using paint or a marker.', dataType: 'image', required: false },
          { id: 'task-44', description: 'Verify that all CCTV cameras are functional and that non-working cameras are recorded.', dataType: 'none', required: true },
          { id: 'task-45', description: 'Check for any obstruction or dirt on the camera lens and verify the camera\\'s indication light, where available.', dataType: 'none', required: false },
          { id: 'task-46', description: 'Check for any abnormal noise during operation.', dataType: 'none', required: true },
          { id: 'task-47', description: 'Ensure all lights in the charger vicinity are glowing.', dataType: 'none', required: true },
          { id: 'task-48', description: 'If required, clean the lights.', dataType: 'image', required: false },
          { id: 'task-49', description: 'Inspect supporting accessories such as charging guns and connectors for damage.', dataType: 'none', required: true },
          { id: 'task-50', description: 'If any damage is found, inform the Operations team.', dataType: 'image', required: false },
          { id: 'task-51', description: 'Ensure all doors are locked, functional, and free from damage.', dataType: 'none', required: true },
          { id: 'task-52', description: 'Check the error log for door-open errors and verify that the door-lock sensor has not been bypassed.', dataType: 'none', required: false },
          { id: 'task-53', description: 'Verify that the foundation bolts are tight.', dataType: 'none', required: true },
          { id: 'task-54', description: 'Ensure all bolts are tightened as per the charger diagram and tighten any loose bolts.', dataType: 'none', required: false },
          { id: 'task-55', description: 'Verify that the emergency push button is functioning properly.', dataType: 'none', required: true },
          { id: 'task-56', description: 'Test the emergency push button and release it after testing.', dataType: 'none', required: false },
          { id: 'task-57', description: 'Ensure the entire area is free of scrap, flammable, and unwanted materials.', dataType: 'none', required: true },
          { id: 'task-58', description: 'Remove any scrap, flammable, or unwanted materials found in the area.', dataType: 'image', required: false },
          { id: 'task-59', description: 'Check for paan stains, cigarette waste, and trash.', dataType: 'none', required: true },
          { id: 'task-60', description: 'Remove any paan stains, cigarette waste, or trash found in the area.', dataType: 'image', required: false },
          { id: 'task-61', description: 'Check for water leakage and stagnation in any area.', dataType: 'none', required: true },
          { id: 'task-62', description: 'Remove standing water and report any water leakage for corrective action.', dataType: 'image', required: false },
          { id: 'task-63', description: 'Ensure the entire area is neat and clean.', dataType: 'none', required: true },
          { id: 'task-64', description: 'Clean the charger, parking bay, canopy, pedestal, charging gun, cable, PDB, and lights using wet cleaning where applicable.', dataType: 'image', required: false },
          { id: 'task-65', description: 'Check for bird nests or traces of bird activity anywhere on the premises.', dataType: 'none', required: true },
          { id: 'task-66', description: 'Remove any bird nests found in the premises.', dataType: 'image', required: false },
          { id: 'task-67', description: 'Verify that all fire extinguishers are placed at their designated locations as per SOP.', dataType: 'none', required: true },
          { id: 'task-68', description: 'Clean the fire extinguisher pipe where required.', dataType: 'image', required: false },
          { id: 'task-69', description: 'Verify that all fire extinguishers are charged, ready for use, and have valid test/inspection certificates.', dataType: 'none', required: true },
          { id: 'task-70', description: 'Check that the validity date is clearly visible and rewrite it using paint or marker if it has faded.', dataType: 'image', required: false },
          { id: 'task-71', description: 'Ensure the parking slot is free from potholes and damage.', dataType: 'none', required: true },
          { id: 'task-72', description: 'If potholes or damage are found, inform the concerned team and take a picture.', dataType: 'image', required: false },
          { id: 'task-73', description: 'Verify that the canopy is firmly fixed to the column and that there are no loose bolts.', dataType: 'none', required: true },
          { id: 'task-74', description: 'Gently push the canopy structure to verify its stability.', dataType: 'none', required: false },
          { id: 'task-75', description: 'Verify that the bollard foundation is in good condition and firmly fixed.', dataType: 'none', required: true },
          { id: 'task-76', description: 'Check the bolting and tighten any loose bolts; replace the bollard or repaint it if required.', dataType: 'image', required: false },
          { id: 'task-77', description: 'Verify that the charger is firmly bolted and does not wobble.', dataType: 'none', required: true },
          { id: 'task-78', description: 'Gently push the charger to verify that it is stable and firmly fixed.', dataType: 'none', required: false },
          { id: 'task-79', description: 'Verify that the wheel stopper is firmly fixed and undamaged.', dataType: 'none', required: true },
          { id: 'task-80', description: 'Check the bolting and tighten any loose bolts; replace the wheel stopper if required.', dataType: 'image', required: false },
          { id: 'task-81', description: 'Verify that the canopy structure is free from rust.', dataType: 'none', required: true },
          { id: 'task-82', description: 'Inspect all canopy bolts and infrastructure for signs of rust.', dataType: 'none', required: false },
          { id: 'task-83', description: 'If rust is found, apply anti-rust spray.', dataType: 'image', required: false },
          { id: 'task-84', description: 'Verify that the PDB structure is free from rust.', dataType: 'none', required: true },
          { id: 'task-85', description: 'Inspect the PDB and its stand for signs of rust.', dataType: 'none', required: false },
          { id: 'task-86', description: 'If rust is found, apply anti-rust spray.', dataType: 'image', required: false },
          { id: 'task-87', description: 'Verify that all signages are intact, undamaged, and properly fixed.', dataType: 'none', required: true },
          { id: 'task-88', description: 'Clean the signages where required.', dataType: 'image', required: false },
          { id: 'task-89', description: 'Check that there is no fading of colour on the signages.', dataType: 'none', required: true },
          { id: 'task-90', description: 'Replace any faded signage.', dataType: 'image', required: false },
          { id: 'task-91', description: 'Verify that charger usage instructions, DOs and DON\\'Ts, and the Customer Care number are available.', dataType: 'none', required: true },
          { id: 'task-92', description: 'Clean or replace the signage if required.', dataType: 'image', required: false }
        ];
      } else {
        defaultTasks = template.templateType === 'Service' ? [`;

content = content.replace(
  `    if (template.templateType === 'Service' || template.templateType === 'Preventive') {
      const defaultTasks = template.templateType === 'Service' ? [`,
  newTasksStr
);

const closeStr = `        ]
      }`;

content = content.replace(
  `        { id: 'task-6', description: 'Overall PM Status', dataType: 'multiple_choice', required: true, options: ['Safety Checked', 'Cleaned', 'Calibrated'] }
      ]`,
  `        { id: 'task-6', description: 'Overall PM Status', dataType: 'multiple_choice', required: true, options: ['Safety Checked', 'Cleaned', 'Calibrated'] }
      ]
      }`
);

fs.writeFileSync(masterDataPagePath, content);
