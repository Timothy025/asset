const fs = require('fs');
const file = 'src/pages/Inventory/Inventory.tsx';
let content = fs.readFileSync(file, 'utf8');

const fieldsToAdd = `      eta: '2026-10-01',
      destinationWarehouse: 'South Storage Facility',
      accessories: 'RFID Cards, Cable Holder',
      installationDate: '2025-03-10',
      codiceComessa: 'OP-55212-X'`;

// Replace `status: 'Operational'` with `status: 'Operational', \n fields`
content = content.replace(/status:\s*'[^']+'\s*\n\s*}/g, match => {
  return match.replace('\n    }', ',\n' + fieldsToAdd + '\n    }');
});
content = content.replace(/status:\s*'[^']+'\s*,\n\s*amcDate:\s*'[^']+'\s*\n\s*}/g, match => {
  return match.replace('\n    }', ',\n' + fieldsToAdd + '\n    }');
});

fs.writeFileSync(file, content, 'utf8');
console.log('Done');
