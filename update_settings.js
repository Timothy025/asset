const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/pages/Settings/SettingsPage.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Update imports
const importAntd = `import { 
  Breadcrumb, 
  Button, 
  Input, 
  Select, 
  Upload,
  message, 
  Card,
  Space,
  Typography,
  ColorPicker,
  Tabs,
  Switch,
  Avatar
} from 'antd'`;
content = content.replace(/import {([^}]+)} from 'antd'/, importAntd);

const importIcons = `import { 
  HomeOutlined,
  SafetyCertificateOutlined,
  CloudSyncOutlined,
  AlertOutlined,
  ProjectOutlined,
  CheckSquareOutlined,
  MessageOutlined
} from '@ant-design/icons'`;
content = content.replace(/import { HomeOutlined } from '@ant-design\/icons'/, importIcons);

// Insert NotificationSettingItem before SettingsPage component
const componentAddition = `
const NotificationSettingItem = ({ 
  icon, 
  title, 
  description, 
  rightAction,
  isLast = false
}: { 
  icon: React.ReactNode, 
  title: string, 
  description: string, 
  rightAction: React.ReactNode,
  isLast?: boolean
}) => (
  <div style={{ 
    display: 'flex', 
    alignItems: 'center', 
    padding: '16px 0', 
    borderBottom: isLast ? 'none' : '1px solid #f0f0f0' 
  }}>
    <div style={{ marginRight: '16px' }}>
      <Avatar size={40} icon={icon} style={{ backgroundColor: '#f1f1f1', color: colors.primary.main }} />
    </div>
    <div style={{ flex: 1 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '4px' }}>
        <Text strong style={{ fontSize: '15px', color: '#333' }}>{title}</Text>
      </div>
      <div>
        <Text type="secondary" style={{ fontSize: '13px' }}>{description}</Text>
      </div>
    </div>
    <div>
      {rightAction}
    </div>
  </div>
);

const SettingsPage: React.FC = () => {`;
content = content.replace(/const SettingsPage: React\.FC = \(\) => {/, componentAddition);

// Update return statement
const oldReturn = content.substring(content.indexOf('return ('), content.length);
const newReturn = `return (
    <div className="settings-page">
      {/* Page Header */}
      <div className="page-header">
        <Breadcrumb 
          items={[
            { 
              title: <Button 
                type="text" 
                icon={<HomeOutlined style={{ color: '#666666' }} />} 
                onClick={() => navigate('/')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              />
            },
            { title: 'Settings' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1>Settings</h1>
        </div>
      </div>

      {/* Page Content */}
      <div className="page-content">
        <Tabs 
          defaultActiveKey="general"
          items={[
            {
              key: 'general',
              label: 'General',
              children: (
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  {/* Theme Section */}
                  <Card className="settings-card">
                    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                      <Text strong style={{ fontSize: 16 }}>Theme</Text>
                      <div className="theme-grid">
                        <div className="theme-row">
                          <span className="theme-label">Primary</span>
                          <div className="theme-input-wrapper">
                            <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="theme-input" />
                            <ColorPicker value={primaryColor} onChange={(_, hex) => setPrimaryColor(hex)} format="hex">
                              <div className="theme-color-preview" style={{ backgroundColor: primaryColor }} />
                            </ColorPicker>
                          </div>
                        </div>
                        <div className="theme-row">
                          <span className="theme-label">Secondary text</span>
                          <div className="theme-input-wrapper">
                            <Input value={secondaryTextColor} onChange={(e) => setSecondaryTextColor(e.target.value)} className="theme-input" />
                            <ColorPicker value={secondaryTextColor} onChange={(_, hex) => setSecondaryTextColor(hex)} format="hex">
                              <div className="theme-color-preview" style={{ backgroundColor: secondaryTextColor }} />
                            </ColorPicker>
                          </div>
                        </div>
                        <div className="theme-row">
                          <span className="theme-label">Body text</span>
                          <div className="theme-input-wrapper">
                            <Input value={bodyTextColor} onChange={(e) => setBodyTextColor(e.target.value)} className="theme-input" />
                            <ColorPicker value={bodyTextColor} onChange={(_, hex) => setBodyTextColor(hex)} format="hex">
                              <div className="theme-color-preview" style={{ backgroundColor: bodyTextColor }} />
                            </ColorPicker>
                          </div>
                        </div>
                      </div>
                    </Space>
                  </Card>

                  {/* Logo Section */}
                  <Card className="settings-card">
                    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                      <Text strong style={{ fontSize: 16 }}>Logo</Text>
                      <div className="logo-grid">
                        <div className="logo-row">
                          <span className="logo-label">Upload Logo</span>
                          <Space size="middle">
                            <Upload {...uploadProps}>
                              <Button type="primary" size="large" style={{ backgroundColor: colors.primary.main, borderColor: colors.primary.main }}>Choose Image</Button>
                            </Upload>
                            <Button size="large" danger ghost onClick={handleRemoveLogo} disabled={!logoPreview}>Remove</Button>
                          </Space>
                        </div>
                        <div className="logo-row">
                          <span className="logo-label">Preview</span>
                          {logoPreview ? (
                            <div className="logo-preview-card">
                              <img src={logoPreview} alt={logoFileName || 'Logo preview'} className="logo-preview-image" />
                            </div>
                          ) : (
                            <Text type="secondary" style={{ fontSize: 13 }}>No logo selected</Text>
                          )}
                        </div>
                      </div>
                    </Space>
                  </Card>

                  {/* Country Section */}
                  <Card className="settings-card">
                    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                      <Text strong style={{ fontSize: 16 }}>Select Country</Text>
                      <div className="country-row">
                        <Select value={selectedCountry ?? undefined} onChange={handleCountryChange} placeholder="Select country" style={{ width: '100%', maxWidth: '260px' }} size="large" allowClear>
                          {countries.map(country => (
                            <Option key={country} value={country}>{country}</Option>
                          ))}
                        </Select>
                      </div>
                    </Space>
                  </Card>
                </Space>
              )
            },
            {
              key: 'notifications',
              label: 'Alerts & Notifications',
              children: (
                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                     <div>
                       <h2 style={{ margin: 0, marginBottom: '4px', fontSize: '20px' }}>Notifications</h2>
                       <Text type="secondary">Manage your notification preferences across the platform.</Text>
                     </div>
                     <Button type="text" style={{ color: colors.primary.main, fontWeight: 500 }}>
                       Enable all
                     </Button>
                  </div>

                  <div>
                    <Text type="secondary" style={{ display: 'block', marginBottom: '12px', fontWeight: 500 }}>System level alerts</Text>
                    <Card className="settings-card" styles={{ body: { padding: '0 24px' } }}>
                      <NotificationSettingItem 
                        icon={<SafetyCertificateOutlined />} 
                        title="Security Alerts" 
                        description="Get notified about login activities and password changes"
                        rightAction={<Switch defaultChecked />}
                      />
                      <NotificationSettingItem 
                        icon={<CloudSyncOutlined />} 
                        title="System Updates" 
                        description="Receive updates regarding new features and maintenance"
                        rightAction={<Switch defaultChecked />}
                      />
                      <NotificationSettingItem 
                        icon={<AlertOutlined />} 
                        title="Critical Errors" 
                        description="Immediate alerts for system failures or downtime"
                        rightAction={<Switch defaultChecked />}
                        isLast
                      />
                    </Card>
                  </div>

                  <div>
                    <Text type="secondary" style={{ display: 'block', marginBottom: '12px', fontWeight: 500 }}>Project and Reactive Maintenance level</Text>
                    <Card className="settings-card" styles={{ body: { padding: '0 24px' } }}>
                      <NotificationSettingItem 
                        icon={<ProjectOutlined />} 
                        title="New Project Assignment" 
                        description="Notifications when you are added to a new project"
                        rightAction={<Switch defaultChecked />}
                      />
                      <NotificationSettingItem 
                        icon={<CheckSquareOutlined />} 
                        title="Task Updates" 
                        description="Get notified when task status changes or is updated"
                        rightAction={<Switch defaultChecked />}
                      />
                      <NotificationSettingItem 
                        icon={<MessageOutlined />} 
                        title="Mentions & Comments" 
                        description="Receive alerts when someone mentions you or comments on your task"
                        rightAction={<Switch defaultChecked />}
                        isLast
                      />
                    </Card>
                  </div>
                </Space>
              )
            }
          ]}
        />

        {/* Save Button */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          gap: '12px',
          paddingTop: '16px',
          marginTop: '16px'
        }}>
          <Button onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button 
            type="primary" 
            onClick={handleSave}
            style={{ 
              backgroundColor: colors.primary.main, 
              borderColor: colors.primary.main 
            }}
          >
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
`;
content = content.replace(oldReturn, newReturn);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Update complete');
