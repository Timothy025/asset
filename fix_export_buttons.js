const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/components/ExportReportModal/index.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Replace the first button
content = content.replace(
  /<Button \s*type="primary" \s*onClick=\{\(\) => handleExport\('Resource-wise Progress'\)\}\s*disabled=\{!dateRange\}\s*>/,
  `<Button 
                            type="primary" 
                            onClick={() => handleExport('Resource-wise Progress')}
                            disabled={!dateRange}
                            style={{ backgroundColor: dateRange ? '#E23151' : undefined, borderColor: dateRange ? '#E23151' : undefined }}
                        >`
);

// Replace the second button
content = content.replace(
  /<Button \s*type="primary" \s*onClick=\{\(\) => handleExport\('Project Summary'\)\}\s*>/,
  `<Button 
                            type="primary" 
                            onClick={() => handleExport('Project Summary')}
                            style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
                        >`
);

fs.writeFileSync(filePath, content, 'utf8');
