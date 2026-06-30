const fs = require('fs');
const path = require('path');

const tsxPath = path.join(__dirname, 'src/pages/Notifications/NotificationsPage.tsx');
let tsxContent = fs.readFileSync(tsxPath, 'utf8');

// 1. Add new imports from antd
tsxContent = tsxContent.replace(
  /TreeSelect\n} from 'antd';/,
  "TreeSelect,\n  Switch,\n  Divider,\n  Form,\n  Tabs\n} from 'antd';"
);

// 2. Add state for tabs and settings
const stateInjectRegex = /const \[dateRange, setDateRange\] = useState<NotificationDateRange>\(null\);/;
const statesToAdd = `
  const [activeTab, setActiveTab] = useState<'inbox' | 'settings'>('inbox');
  
  // Settings state
  const [serviceSettings, setServiceSettings] = useState({
    assigned: true,
    statusUpdate: true,
    slaBreach: true,
  });
  
  const [pmSettings, setPmSettings] = useState({
    upcoming: true,
    assigned: true,
    completed: false,
  });
  
  const [fieldWorkerSettings, setFieldWorkerSettings] = useState({
    push: true,
    sms: false,
    emailSummary: true,
  });
`;
tsxContent = tsxContent.replace(stateInjectRegex, `const [dateRange, setDateRange] = useState<NotificationDateRange>(null);\n${statesToAdd}`);


// 3. Extract inbox UI into a variable or conditionally render it
// The easiest way is to wrap the return statement's main content in the Tabs component.

const returnStartRegex = /return \(\n\s*<div className="notifications-page">/;

// I will just replace the return block wrapper, but there's PageHeader etc.
// The user wants Settings in the Notifications Page.
// Let's replace the whole PageHeader structure to inject Tabs.

const originalReturnPrefix = `  return (
    <div className="notifications-page">
      <PageHeader
        title="Notifications"
        breadcrumbs={[{ title: 'Notifications' }]}
        centerContent={
          <CommonSearchInput
            value={searchValue}
            onChange={setSearchValue}
            placeholder="Search alerts, references, types or areas"
            maxWidth={400}
          />
        }
      >
        <Button
          type="default"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          Mark all as read
        </Button>
      </PageHeader>`;

const newReturnPrefix = `  return (
    <div className="notifications-page">
      <PageHeader
        title="Notifications"
        breadcrumbs={[{ title: 'Notifications' }]}
        centerContent={
          activeTab === 'inbox' && (
            <CommonSearchInput
              value={searchValue}
              onChange={setSearchValue}
              placeholder="Search alerts, references, types or areas"
              maxWidth={400}
            />
          )
        }
      >
        {activeTab === 'inbox' && (
          <Button
            type="default"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            Mark all as read
          </Button>
        )}
      </PageHeader>
      
      <Tabs 
        activeKey={activeTab} 
        onChange={(key) => setActiveTab(key as 'inbox' | 'settings')}
        className="notifications-main-tabs"
        items={[
          {
            key: 'inbox',
            label: 'Inbox',
            children: (
              <>`;

tsxContent = tsxContent.replace(originalReturnPrefix, newReturnPrefix);

// Now we need to close the `</>` and add the settings tab at the end of the file.
// The end of the file is:
/*
      </Card>
    </div>
  );
};
*/

const fileEndRegex = /      <\/Card>\n    <\/div>\n  \);\n};\n\nexport default NotificationsPage;/;

const newFileEnd = `      </Card>
              </>
            )
          },
          {
            key: 'settings',
            label: 'Configuration',
            children: (
              <div className="notifications-settings-container">
                <Card bordered={false} className="settings-card">
                  <Title level={4} style={{ marginBottom: 24, marginTop: 0 }}>Notification Preferences</Title>
                  
                  <div className="settings-section">
                    <Title level={5} className="settings-section-title">Service Works</Title>
                    <Text type="secondary" className="settings-section-desc">Manage alerts related to corrective maintenance and service requests.</Text>
                    
                    <div className="settings-row">
                      <div className="settings-label">
                        <Text strong>New Assignments</Text>
                        <Text type="secondary" style={{ display: 'block', fontSize: '13px' }}>Notify me when a new service work is assigned to me</Text>
                      </div>
                      <Switch checked={serviceSettings.assigned} onChange={(v) => setServiceSettings(prev => ({...prev, assigned: v}))} />
                    </div>
                    
                    <div className="settings-row">
                      <div className="settings-label">
                        <Text strong>Status Updates</Text>
                        <Text type="secondary" style={{ display: 'block', fontSize: '13px' }}>Notify me when service work statuses change (e.g., In-Review, Completed)</Text>
                      </div>
                      <Switch checked={serviceSettings.statusUpdate} onChange={(v) => setServiceSettings(prev => ({...prev, statusUpdate: v}))} />
                    </div>
                    
                    <div className="settings-row">
                      <div className="settings-label">
                        <Text strong>SLA Breaches</Text>
                        <Text type="secondary" style={{ display: 'block', fontSize: '13px' }}>Notify me if a service work becomes overdue or breaches SLA</Text>
                      </div>
                      <Switch checked={serviceSettings.slaBreach} onChange={(v) => setServiceSettings(prev => ({...prev, slaBreach: v}))} />
                    </div>
                  </div>
                  
                  <Divider />
                  
                  <div className="settings-section">
                    <Title level={5} className="settings-section-title">Preventive Maintenance (PM)</Title>
                    <Text type="secondary" className="settings-section-desc">Manage alerts for scheduled and periodic maintenance activities.</Text>
                    
                    <div className="settings-row">
                      <div className="settings-label">
                        <Text strong>Upcoming PM Schedules</Text>
                        <Text type="secondary" style={{ display: 'block', fontSize: '13px' }}>Notify me 7 days prior to a scheduled PM</Text>
                      </div>
                      <Switch checked={pmSettings.upcoming} onChange={(v) => setPmSettings(prev => ({...prev, upcoming: v}))} />
                    </div>
                    
                    <div className="settings-row">
                      <div className="settings-label">
                        <Text strong>PM Task Assignments</Text>
                        <Text type="secondary" style={{ display: 'block', fontSize: '13px' }}>Notify me when a PM task is assigned to me</Text>
                      </div>
                      <Switch checked={pmSettings.assigned} onChange={(v) => setPmSettings(prev => ({...prev, assigned: v}))} />
                    </div>
                    
                    <div className="settings-row">
                      <div className="settings-label">
                        <Text strong>PM Task Completions</Text>
                        <Text type="secondary" style={{ display: 'block', fontSize: '13px' }}>Notify me when my assigned PM task is successfully completed</Text>
                      </div>
                      <Switch checked={pmSettings.completed} onChange={(v) => setPmSettings(prev => ({...prev, completed: v}))} />
                    </div>
                  </div>
                  
                  <Divider />
                  
                  <div className="settings-section">
                    <Title level={5} className="settings-section-title">Field Worker Simplified Settings</Title>
                    <Text type="secondary" className="settings-section-desc">Manage delivery channels to reduce noise for field operations.</Text>
                    
                    <div className="settings-row">
                      <div className="settings-label">
                        <Text strong>Mobile Push Notifications</Text>
                        <Text type="secondary" style={{ display: 'block', fontSize: '13px' }}>Receive instant push alerts on the mobile app for urgent assignments</Text>
                      </div>
                      <Switch checked={fieldWorkerSettings.push} onChange={(v) => setFieldWorkerSettings(prev => ({...prev, push: v}))} />
                    </div>
                    
                    <div className="settings-row">
                      <div className="settings-label">
                        <Text strong>SMS Alerts</Text>
                        <Text type="secondary" style={{ display: 'block', fontSize: '13px' }}>Receive SMS text messages for high-priority dispatch notifications</Text>
                      </div>
                      <Switch checked={fieldWorkerSettings.sms} onChange={(v) => setFieldWorkerSettings(prev => ({...prev, sms: v}))} />
                    </div>
                    
                    <div className="settings-row">
                      <div className="settings-label">
                        <Text strong>Daily Email Summaries</Text>
                        <Text type="secondary" style={{ display: 'block', fontSize: '13px' }}>Receive a single digest email at the end of the day instead of individual emails</Text>
                      </div>
                      <Switch checked={fieldWorkerSettings.emailSummary} onChange={(v) => setFieldWorkerSettings(prev => ({...prev, emailSummary: v}))} />
                    </div>
                  </div>
                  
                </Card>
              </div>
            )
          }
        ]}
      />
    </div>
  );
};

export default NotificationsPage;
`;

tsxContent = tsxContent.replace(fileEndRegex, newFileEnd);

fs.writeFileSync(tsxPath, tsxContent, 'utf8');

// --- Modify CSS ---
const cssPath = path.join(__dirname, 'src/pages/Notifications/NotificationsPage.css');
let cssContent = fs.readFileSync(cssPath, 'utf8');

cssContent += `
/* Notifications Settings Styles */
.notifications-main-tabs {
  padding: 0 24px;
}

.notifications-main-tabs .ant-tabs-nav {
  margin-bottom: 24px;
}

.notifications-settings-container {
  max-width: 800px;
  margin: 0 auto 40px auto;
}

.settings-card {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.settings-section {
  margin-bottom: 24px;
}

.settings-section-title {
  margin-bottom: 4px !important;
  color: #172b4d;
}

.settings-section-desc {
  display: block;
  margin-bottom: 20px;
  font-size: 14px;
}

.settings-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: #fafafa;
  border-radius: 6px;
  margin-bottom: 12px;
  border: 1px solid #f0f0f0;
  transition: all 0.2s ease;
}

.settings-row:hover {
  background-color: #f5f5f5;
  border-color: #d9d9d9;
}

.settings-label {
  flex: 1;
  padding-right: 24px;
}
`;

fs.writeFileSync(cssPath, cssContent, 'utf8');
console.log("Done.");
