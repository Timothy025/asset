const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'src/components/ActivityModal/ActivityModal.tsx');
let content = fs.readFileSync(file, 'utf8');
content = content.replace(/<\/Modal>\n\s*<\/>\n\}/, '</Modal>\n  </>\n  )\n}');
fs.writeFileSync(file, content);
