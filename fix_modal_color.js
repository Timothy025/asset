const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/components/ExportReportModal/index.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// The ConfigProvider is currently around Segmented. Let's move it to wrap the entire Modal children.

content = content.replace(
  /<div style=\{\{ display: 'flex', flexDirection: 'column', gap: '8px' \}\}>\s*<ConfigProvider\s*theme=\{\{\s*token: \{\s*colorPrimary: '#E23151',\s*borderRadius: 6,\s*\},\s*components: \{\s*Segmented: \{\s*itemSelectedColor: '#E23151',\s*itemHoverColor: '#E23151',\s*itemColor: 'rgba\(0, 0, 0, 0\.45\)',\s*itemActiveBg: '#fff1f0',\s*itemSelectedBg: '#fff1f0',\s*trackBg: '#f5f5f5',\s*\},\s*\},\s*\}\}\s*>/,
  `<ConfigProvider
                    theme={{
                        token: {
                            colorPrimary: '#E23151',
                            borderRadius: 6,
                        },
                        components: {
                            Segmented: {
                                itemSelectedColor: '#E23151',
                                itemHoverColor: '#E23151',
                                itemColor: 'rgba(0, 0, 0, 0.45)',
                                itemActiveBg: '#fff1f0',
                                itemSelectedBg: '#fff1f0',
                                trackBg: '#f5f5f5',
                            },
                        },
                    }}
                >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>`
);

content = content.replace(
  /<\/ConfigProvider>\s*\{items\.find\(item => item\.key === activeTab\)\?\.children\}\s*<\/div>/,
  `
                {items.find(item => item.key === activeTab)?.children}
            </div>
            </ConfigProvider>`
);

fs.writeFileSync(filePath, content, 'utf8');
