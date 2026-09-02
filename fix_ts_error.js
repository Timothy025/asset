const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/pages/Notifications/NotificationsPage.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// The new modules: 'Preventive Maintenance', 'Reactive Maintenance', 'Field Worker Settings'
const newMeta = `,
  'Preventive Maintenance': {
    icon: faListCheck,
    accent: colors.semantic.info.dark,
    surface: colors.semantic.info.light
  },
  'Reactive Maintenance': {
    icon: faBolt,
    accent: colors.primary.main,
    surface: colors.primary.light
  },
  'Field Worker Settings': {
    icon: faEnvelope,
    accent: '#1890ff',
    surface: '#e6f7ff'
  }
};`;

content = content.replace(/  'Other Alerts': \{\s*icon: faShieldHalved,\s*accent: colors\.semantic\.error\.main,\s*surface: colors\.semantic\.error\.light\s*\}\s*\};/,
`  'Other Alerts': {
    icon: faShieldHalved,
    accent: colors.semantic.error.main,
    surface: colors.semantic.error.light
  }${newMeta}`);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Fixed NotificationsPage.tsx");
