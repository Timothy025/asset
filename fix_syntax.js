const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'src/components/ActivityModal/ActivityModal.tsx');
let content = fs.readFileSync(file, 'utf8');

// The extra brace after handleSendComment
content = content.replace(/setCommentText\(''\)\n    }\n  }\n  \}/, "setCommentText('')\n    }\n  }");

fs.writeFileSync(file, content);
