const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/pages/ProjectDetail/ProjectDetail.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Add state variable
content = content.replace(
  "  const [bulkTakeLiveDate, setBulkTakeLiveDate] = useState<string>('');",
  "  const [bulkTakeLiveDate, setBulkTakeLiveDate] = useState<string>('');\n  const [includePreventiveMaintenance, setIncludePreventiveMaintenance] = useState(false);"
);

// 2. Add checkbox in modal
const modalTarget = `          {/* Charger Details Section */}`;
const modalInjection = `          {/* Include Preventive Maintenance */}
          <div style={{ marginBottom: '16px', padding: '0' }}>
            <Checkbox
              checked={includePreventiveMaintenance}
              onChange={(e) => setIncludePreventiveMaintenance(e.target.checked)}
            >
              Include Preventive Maintenance
            </Checkbox>
          </div>

          {/* Charger Details Section */}`;
          
content = content.replace(modalTarget, modalInjection);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Checkbox added successfully.");
