const fs = require('fs');
const path = require('path');

const masterDataPagePath = path.join(__dirname, 'src', 'pages', 'MasterData', 'MasterDataPage.tsx');

let content = fs.readFileSync(masterDataPagePath, 'utf8');

// 1. Add template to templatesData as the 2nd element
const newTemplateStr = `    {
      key: '10',
      templateId: 'TMP011',
      templateTitle: 'Preventive Maintenance for HT Yard– Station  Level – Frequency 6 Months',
      templateType: 'Preventive',
      noOfChecklistGroups: 1,
      status: 'Active',
      createdDate: '2024-03-01',
      lastModified: '2024-03-01',
      createdBy: 'Sarah Johnson'
    },
`;

// Insert after the first template object
const firstTemplateMatch = `    {
      key: '9',
      templateId: 'TMP010',
      templateTitle: 'Preventive Maintenance for EV Infra – Station Level – Frequency 1 Month',
      templateType: 'Preventive',
      noOfChecklistGroups: 1,
      status: 'Active',
      createdDate: '2024-03-01',
      lastModified: '2024-03-01',
      createdBy: 'Sarah Johnson'
    },
`;

content = content.replace(firstTemplateMatch, firstTemplateMatch + newTemplateStr);

// 2. Add tasks in getInitialTemplateData
const tasksMatch = `      if (template.templateTitle === 'Preventive Maintenance for EV Infra – Station Level – Frequency 1 Month') {`;
const newTasksStr = `      if (template.templateTitle === 'Preventive Maintenance for HT Yard– Station  Level – Frequency 6 Months') {
        defaultTasks = [
          { id: 'task-1', description: 'Check that all Lighting Arrestors (LAs) and Gang Operated Switches (GOS) are operational through the AB switch, with no burnt marks or discoloration at the terminations, and ensure all LAs are free from physical damage.', dataType: 'none', required: true },
          { id: 'task-2', description: 'Check the earthing resistance and terminations for corrosion after switching OFF the HT power supply. Record EP-1 and EP-2 earthing resistance value.', dataType: 'number', required: true },
          { id: 'task-3', description: 'Verify that the RMU panel and switchgear are operational and have double, independent earthing for the meter box.', dataType: 'none', required: true },
          { id: 'task-4', description: 'Check the earthing resistance and terminations of the RMU, VCB, and panel for corrosion after switching OFF the HT power supply. Record EP-1 and EP-2 earthing resistance value.', dataType: 'number', required: true },
          { id: 'task-5', description: 'Check the tightness of all HT cable terminations at the transformer and VCB/RMU ends, including any burn marks.', dataType: 'none', required: true },
          { id: 'task-6', description: 'Check the termination ends for discoloration or burn marks and record any damage observed.', dataType: 'textarea', required: true },
          { id: 'task-7', description: 'Verify that the incoming VCB is operational and that the handle is intact for both power supplies, where applicable.', dataType: 'none', required: true },
          { id: 'task-8', description: 'Inspect the HT yard for physical damage to the civil foundation, fencing, or gate.', dataType: 'none', required: true },
          { id: 'task-9', description: 'Inspect the security systems for CCTV damage or obstruction to the camera view.', dataType: 'none', required: true },
          { id: 'task-10', description: 'Ensure the HT yard is free from waterlogging, vegetation, and debris.', dataType: 'none', required: true },
          { id: 'task-11', description: 'Apply lubrication to the engaged parts of the VCB used for establishing the connection, after taking the required shutdown and restoring the system after testing.', dataType: 'none', required: true },
          { id: 'task-12', description: 'Verify and record all settings according to the load applied with SEB, after taking the required shutdown and restoring the system after testing.', dataType: 'textarea', required: true },
          { id: 'task-13', description: 'Check the condition of the SEB seal on the meter box and record any damage observed.', dataType: 'textarea', required: true },
          { id: 'task-14', description: 'Capture the HT meter reading.', dataType: 'image', required: true },
          { id: 'task-15', description: 'Record the transformer winding temperature from the Winding Temperature Indicator (WTI).', dataType: 'number', required: true },
          { id: 'task-16', description: 'Check the transformer conservator oil level through the sight glass and ensure it is above the half-level mark; top up if required.', dataType: 'textarea', required: true },
          { id: 'task-17', description: 'Check the transformer unit for any oil leakage and record any leakage observed.', dataType: 'textarea', required: true },
          { id: 'task-18', description: 'Check the transformer breather and ensure the silica gel is blue and in good condition; replace it if required.', dataType: 'none', required: true },
          { id: 'task-19', description: 'Verify that the transformer neutral is solidly earthed and that two interconnected earthing electrodes/earth pits are provided, free from rust, in good condition, and properly marked. Record NEE-1 and NEE-2 earthing resistance value.', dataType: 'number', required: true },
          { id: 'task-20', description: 'Verify that the statutory “Danger Notice” is displayed on the fencing facing the customer area near the gate.', dataType: 'none', required: true },
          { id: 'task-21', description: 'Perform oil filtration on a call basis in coordination with the DISCOM.', dataType: 'textarea', required: true },
          { id: 'task-22', description: 'Perform the BDV test on a call basis in coordination with the DISCOM.', dataType: 'textarea', required: true }
        ];
      } else if (template.templateTitle === 'Preventive Maintenance for EV Infra – Station Level – Frequency 1 Month') {`;

content = content.replace(tasksMatch, newTasksStr);

fs.writeFileSync(masterDataPagePath, content);
