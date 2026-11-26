import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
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
  Checkbox,
  Collapse,
  InputNumber,
  Radio,
  Modal
} from 'antd'

import { HomeOutlined } from '@ant-design/icons'
import type { UploadProps } from 'antd'
import { colors } from '../../styles/theme'
import { notificationCatalog, notificationModules } from '../../data/notificationCatalog'
import './SettingsPage.css'

const { Panel } = Collapse
const { TabPane } = Tabs
const { Text } = Typography
const { Option } = Select

const SettingsPage: React.FC = () => {
  const navigate = useNavigate()
  const [primaryColor, setPrimaryColor] = useState<string>('#E23151')
  const [secondaryTextColor, setSecondaryTextColor] = useState<string>('#4A1F27')
  const [bodyTextColor, setBodyTextColor] = useState<string>('#000000')
  const [logoFileName, setLogoFileName] = useState<string | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [selectedCountry, setSelectedCountry] = useState<string | undefined>(undefined)
  const [selectedTimezone, setSelectedTimezone] = useState<string | undefined>(undefined)
  const [isDirty, setIsDirty] = useState(false)
  const [showExitModal, setShowExitModal] = useState(false)
  const [pendingPath, setPendingPath] = useState<string | null>(null)

  const markDirty = () => {
    if (!isDirty) setIsDirty(true)
  }

  React.useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  const countries = [
    'United States',
    'United Kingdom',
    'Canada',
    'Russia',
    'Australia',
    'Germany',
    'France',
    'Italy',
    'Spain',
    'Netherlands',
    'Austria',
    'Switzerland',
    'Belgium',
    'Sweden',
    'Norway',
    'Denmark',
    'India'
  ]

  const countryTimezones: Record<string, string[]> = {
    'United States': [
      '(GMT -05:00) EST',
      '(GMT -06:00) CST',
      '(GMT -07:00) MST',
      '(GMT -08:00) PST',
      '(GMT -09:00) AKST',
      '(GMT -10:00) HST'
    ],
    'Canada': [
      '(GMT -03:30) NST',
      '(GMT -04:00) AST',
      '(GMT -05:00) EST',
      '(GMT -06:00) CST',
      '(GMT -07:00) MST',
      '(GMT -08:00) PST'
    ],
    'Russia': [
      '(GMT +02:00) EET',
      '(GMT +03:00) MSK',
      '(GMT +04:00) SAMT',
      '(GMT +05:00) YEKT',
      '(GMT +06:00) OMST',
      '(GMT +07:00) KRAT',
      '(GMT +08:00) IRKT',
      '(GMT +09:00) YAKT',
      '(GMT +10:00) VLAT',
      '(GMT +11:00) MAGT',
      '(GMT +12:00) PETT'
    ],
    'Australia': [
      '(GMT +10:00) AEST',
      '(GMT +09:30) ACST',
      '(GMT +08:00) AWST'
    ],
    'United Kingdom': ['(GMT +00:00) GMT'],
    'Germany': ['(GMT +01:00) CET'],
    'France': ['(GMT +01:00) CET'],
    'Italy': ['(GMT +01:00) CET'],
    'Spain': ['(GMT +01:00) CET'],
    'Netherlands': ['(GMT +01:00) CET'],
    'Austria': ['(GMT +01:00) CET'],
    'Switzerland': ['(GMT +01:00) CET'],
    'Belgium': ['(GMT +01:00) CET'],
    'Sweden': ['(GMT +01:00) CET'],
    'Norway': ['(GMT +01:00) CET'],
    'Denmark': ['(GMT +01:00) CET'],
    'India': ['(GMT +05:30) IST']
  }



  const handleLogoSelect: UploadProps['beforeUpload'] = (file) => {
    const reader = new FileReader()
    reader.onload = (event) => {
      const result = event.target?.result
      if (typeof result === 'string') {
        setLogoPreview(result)
        setLogoFileName(file.name)
        markDirty()
        message.success(`${file.name} selected`)
      }
    }
    reader.readAsDataURL(file)
    return false
  }

  const handleRemoveLogo = () => {
    setLogoPreview(null)
    setLogoFileName(null)
    markDirty()
    message.success('Logo removed')
  }

  const handleCountryChange = (value?: string) => {
    if (!value) {
      setSelectedCountry(undefined)
      setSelectedTimezone(undefined)
      return
    }

    setSelectedCountry(value)
    setSelectedTimezone(undefined)
    markDirty()
    message.success(`Country changed to ${value}`)
  }

  const handleSave = () => {
    setIsDirty(false)
    message.success('Settings saved successfully')
  }

  const handleCancel = () => {
    if (isDirty) {
      setPendingPath('-1')
      setShowExitModal(true)
    } else {
      navigate(-1)
    }
  }

  const handleHomeClick = () => {
    if (isDirty) {
      setPendingPath('/')
      setShowExitModal(true)
    } else {
      navigate('/')
    }
  }

  const confirmExit = () => {
    setShowExitModal(false)
    setIsDirty(false)
    if (pendingPath === '-1') {
      navigate(-1)
    } else if (pendingPath) {
      navigate(pendingPath)
    }
  }

  const uploadProps: UploadProps = {
    beforeUpload: handleLogoSelect,
    accept: 'image/*',
    maxCount: 1,
    showUploadList: false
  }

  const [activeTab, setActiveTab] = useState('general')

  const [customFields, setCustomFields] = useState<any[]>([]);
  useEffect(() => {
    const stored = localStorage.getItem('masterDataCustomFields');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setCustomFields(parsed.filter((f: any) => f.datatype === 'date'));
      } catch (e) {}
    }
  }, []);

  // Both Offset and On-update are independently selectable; On-update is selected by default, Offset is off by default
  const [customFieldOnUpdate, setCustomFieldOnUpdate] = useState<Record<string, boolean>>({});
  const isCustomFieldOnUpdate = (fieldId: string) => customFieldOnUpdate[fieldId] ?? true;
  const [customFieldOffsetEnabled, setCustomFieldOffsetEnabled] = useState<Record<string, boolean>>({});
  const isCustomFieldOffsetEnabled = (fieldId: string) => customFieldOffsetEnabled[fieldId] ?? false;

  const allNotificationModules = [...notificationModules, 'Custom Fields'];
  const [expandedModules, setExpandedModules] = useState<string[]>(allNotificationModules)

  const handleModulePanelChange = (keys: string | string[]) => {
    setExpandedModules(Array.isArray(keys) ? keys : [keys])
  }

  const areAllModulesExpanded = expandedModules.length === allNotificationModules.length

  return (
    <div className="settings-page">
      {/* Page Header */}
      <div className="page-header">
        <Breadcrumb
          items={[
            {
              title: <Button
                type="text"
                icon={<HomeOutlined style={{ color: '#666666' }} />}
                onClick={handleHomeClick}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              />
            },
            { title: 'Settings' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h1>Settings</h1>
          </div>
          <Space>
            <Button onClick={handleCancel}>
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
          </Space>
        </div>
      </div>

      {/* Page Content */}
      <div className="page-content">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          tabBarStyle={{ marginBottom: 24 }}
        >
          <TabPane tab="General Settings" key="general">
            <Space direction="vertical" size="middle" style={{ width: '100%', paddingBottom: '24px' }}>
              {/* Theme Section */}
              <Card
                className="settings-card"
              >
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <Text strong style={{ fontSize: 16 }}>
                    Theme
                  </Text>
                  <div className="theme-grid">
                    <div className="theme-row">
                      <span className="theme-label">Primary</span>
                      <div className="theme-input-wrapper">
                        <Input
                          value={primaryColor}
                          onChange={(e) => {
                            setPrimaryColor(e.target.value)
                            markDirty()
                          }}
                          className="theme-input"
                        />
                        <ColorPicker
                          value={primaryColor}
                          onChange={(_, hex) => {
                            setPrimaryColor(hex)
                            markDirty()
                          }}
                          format="hex"
                        >
                          <div
                            className="theme-color-preview"
                            style={{ backgroundColor: primaryColor }}
                          />
                        </ColorPicker>
                      </div>
                    </div>

                    <div className="theme-row">
                      <span className="theme-label">Secondary text</span>
                      <div className="theme-input-wrapper">
                        <Input
                          value={secondaryTextColor}
                          onChange={(e) => {
                            setSecondaryTextColor(e.target.value)
                            markDirty()
                          }}
                          className="theme-input"
                        />
                        <ColorPicker
                          value={secondaryTextColor}
                          onChange={(_, hex) => {
                            setSecondaryTextColor(hex)
                            markDirty()
                          }}
                          format="hex"
                        >
                          <div
                            className="theme-color-preview"
                            style={{ backgroundColor: secondaryTextColor }}
                          />
                        </ColorPicker>
                      </div>
                    </div>

                    <div className="theme-row">
                      <span className="theme-label">Body text</span>
                      <div className="theme-input-wrapper">
                        <Input
                          value={bodyTextColor}
                          onChange={(e) => {
                            setBodyTextColor(e.target.value)
                            markDirty()
                          }}
                          className="theme-input"
                        />
                        <ColorPicker
                          value={bodyTextColor}
                          onChange={(_, hex) => {
                            setBodyTextColor(hex)
                            markDirty()
                          }}
                          format="hex"
                        >
                          <div
                            className="theme-color-preview"
                            style={{ backgroundColor: bodyTextColor }}
                          />
                        </ColorPicker>
                      </div>
                    </div>

                  </div>
                </Space>
              </Card>

              {/* Logo Section */}
              <Card
                className="settings-card"
              >
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <Text strong style={{ fontSize: 16 }}>
                    Logo
                  </Text>
                  <div className="logo-grid">
                    <div className="logo-row">
                      <span className="logo-label">Upload Logo</span>
                      <Space size="middle">
                        <Upload {...uploadProps}>
                          <Button
                            type="primary"
                            size="large"
                            style={{
                              backgroundColor: colors.primary.main,
                              borderColor: colors.primary.main
                            }}
                          >
                            Choose Image
                          </Button>
                        </Upload>
                        <Button
                          size="large"
                          danger
                          ghost
                          onClick={handleRemoveLogo}
                          disabled={!logoPreview}
                        >
                          Remove
                        </Button>
                      </Space>
                    </div>

                    <div className="logo-row">
                      <span className="logo-label">Preview</span>
                      {logoPreview ? (
                        <div className="logo-preview-card">
                          <img
                            src={logoPreview}
                            alt={logoFileName || 'Logo preview'}
                            className="logo-preview-image"
                          />
                        </div>
                      ) : (
                        <Text type="secondary" style={{ fontSize: 13 }}>
                          No logo selected
                        </Text>
                      )}
                    </div>
                  </div>
                </Space>
              </Card>

              {/* Country Section */}
              <Card
                className="settings-card"
              >
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <Text strong style={{ fontSize: 16 }}>
                    Select Country
                  </Text>
                  <div className="country-row">
                    <div className="settings-field">
                      <Text type="secondary" style={{ fontSize: 13 }}>Country</Text>
                      <Select
                        value={selectedCountry ?? undefined}
                        onChange={handleCountryChange}
                        placeholder="Select country"
                        style={{ width: '100%' }}
                        size="large"
                        allowClear
                      >
                        {countries.map(country => (
                          <Option key={country} value={country}>
                            {country}
                          </Option>
                        ))}
                      </Select>
                    </div>

                    {selectedCountry && countryTimezones[selectedCountry] && (
                      <div className="settings-field">
                        <Text type="secondary" style={{ fontSize: 13 }}>Timezone</Text>
                        {countryTimezones[selectedCountry].length > 1 ? (
                          <Select
                            value={selectedTimezone}
                            onChange={(val) => {
                              setSelectedTimezone(val)
                              markDirty()
                            }}
                            placeholder="Select timezone"
                            style={{ width: '100%' }}
                            size="large"
                          >
                            {countryTimezones[selectedCountry].map(tz => (
                              <Option key={tz} value={tz}>
                                {tz}
                              </Option>
                            ))}
                          </Select>
                        ) : (
                          <div className="static-timezone-display">
                            <Text style={{ fontSize: '15px', color: '#1f1f1f', fontWeight: 500 }}>
                              {countryTimezones[selectedCountry][0]}
                            </Text>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Space>
              </Card>


            </Space>
          </TabPane>
          <TabPane tab="Notifications" key="notifications">
            <div style={{ paddingBottom: '24px' }}>
              <div className="settings-notification-toolbar">
                <Button
                  type="link"
                  className="settings-notification-toolbar-link"
                  onClick={() => setExpandedModules(areAllModulesExpanded ? [] : allNotificationModules)}
                  style={{ color: colors.primary.main }}
                >
                  {areAllModulesExpanded ? 'Collapse all' : 'Expand all'}
                </Button>
              </div>
              <Collapse
                activeKey={expandedModules}
                onChange={handleModulePanelChange}
                expandIconPosition="start"
                ghost
                className="settings-notification-accordion"
              >
                {notificationModules.map(moduleName => (
                  <Panel
                    key={moduleName}
                    header={
                      <div className="settings-notification-module-header">
                        <Text strong className="settings-notification-module-title">{moduleName}</Text>
                        <div className="settings-notification-module-columns">
                          <Text className="settings-notification-column-label settings-notification-column-label-offset">Offset</Text>
                          <Text className="settings-notification-column-label">In product</Text>
                        </div>
                      </div>
                    }
                    className="settings-notification-module-panel"
                  >
                    <div style={{ padding: '0 20px' }}>
                      {notificationCatalog.filter(d => d.module === moduleName).map((item, idx, arr) => {
                        const hasOffset = item.daysParameter?.toLowerCase() === 'yes';

                        return (
                          <div key={item.key} style={{ borderBottom: idx === arr.length - 1 ? 'none' : '1px solid #f5f5f5' }}>
                            <div className="settings-notification-row">
                              <div className="settings-notification-row-title">
                                <Text style={{ fontSize: '14px', color: '#262626' }}>{item.action}</Text>
                              </div>
                              <div className="settings-notification-row-actions">
                                {hasOffset ? (
                                  <div className="settings-notification-offset-controls">
                                    <Radio.Group defaultValue="after" size="small" className="timing-radio-group" onChange={markDirty}>
                                      <Radio.Button value="before">Before</Radio.Button>
                                      <Radio.Button value="after">After</Radio.Button>
                                    </Radio.Group>
                                    <div className="settings-notification-offset-days">
                                      <InputNumber min={1} defaultValue={1} size="small" style={{ width: '60px' }} onChange={markDirty} />
                                      <Text style={{ fontSize: '13px' }}>Days</Text>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="settings-notification-offset-placeholder" />
                                )}
                                <div className="settings-notification-checkbox-cell">
                                  <Checkbox defaultChecked onChange={markDirty} />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Panel>
                ))}
                  <Panel
                    key="Custom Fields"
                    header={
                      <div className="settings-notification-module-header">
                        <Text strong className="settings-notification-module-title">Custom Fields</Text>
                        <div className="settings-notification-module-columns">
                          <Text className="settings-notification-column-label settings-notification-column-label-offset">Offset</Text>
                          <Text className="settings-notification-column-label">On-update</Text>
                          <Text className="settings-notification-column-label">In product</Text>
                        </div>
                      </div>
                    }
                    className="settings-notification-module-panel"
                  >
                    <div style={{ padding: '0 20px' }}>
                      {/* Render hardcoded catalog custom fields */}
                      {notificationCatalog.filter(d => d.module === 'Custom Fields').map((item, idx, arr) => (
                        <div key={item.key} style={{ borderBottom: (idx === arr.length - 1 && customFields.length === 0) ? 'none' : '1px solid #f5f5f5' }}>
                          <div className="settings-notification-row">
                            <div className="settings-notification-row-title">
                              <Text style={{ fontSize: '14px', color: '#262626' }}>{item.action}</Text>
                            </div>
                            <div className="settings-notification-row-actions">
                              <div className="settings-notification-offset-controls">
                                <Checkbox
                                  checked={isCustomFieldOffsetEnabled(item.key)}
                                  onChange={(e) => {
                                    setCustomFieldOffsetEnabled((prev) => ({ ...prev, [item.key]: e.target.checked }));
                                    markDirty();
                                  }}
                                />
                                <Radio.Group
                                  defaultValue="after"
                                  size="small"
                                  className="timing-radio-group"
                                  disabled={!isCustomFieldOffsetEnabled(item.key)}
                                  onChange={markDirty}
                                >
                                  <Radio.Button value="before">Before</Radio.Button>
                                  <Radio.Button value="after">After</Radio.Button>
                                </Radio.Group>
                                <div className="settings-notification-offset-days">
                                  <InputNumber
                                    min={1}
                                    defaultValue={1}
                                    size="small"
                                    style={{ width: '56px' }}
                                    disabled={!isCustomFieldOffsetEnabled(item.key)}
                                    onChange={markDirty}
                                  />
                                  <Text style={{ fontSize: '13px', color: !isCustomFieldOffsetEnabled(item.key) ? '#bfbfbf' : undefined }}>Days</Text>
                                </div>
                              </div>
                              <div className="settings-notification-checkbox-cell">
                                <Checkbox
                                  checked={isCustomFieldOnUpdate(item.key)}
                                  onChange={(e) => {
                                    setCustomFieldOnUpdate((prev) => ({ ...prev, [item.key]: e.target.checked }));
                                    markDirty();
                                  }}
                                />
                              </div>
                              <div className="settings-notification-checkbox-cell">
                                <Checkbox defaultChecked={item.action === 'Estimated Time of Arrival' || item.action === 'Installation Date'} onChange={markDirty} />
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      {/* Render dynamic local storage custom fields */}
                      {customFields.map((field, idx, arr) => (
                        <div key={field.id} style={{ borderBottom: idx === arr.length - 1 ? 'none' : '1px solid #f5f5f5' }}>
                          <div className="settings-notification-row">
                            <div className="settings-notification-row-title">
                              <Text style={{ fontSize: '14px', color: '#262626' }}>{field.title}</Text>
                            </div>
                            <div className="settings-notification-row-actions">
                              <div className="settings-notification-offset-controls">
                                <Checkbox
                                  checked={isCustomFieldOffsetEnabled(field.id)}
                                  onChange={(e) => {
                                    setCustomFieldOffsetEnabled((prev) => ({ ...prev, [field.id]: e.target.checked }));
                                    markDirty();
                                  }}
                                />
                                <Radio.Group
                                  defaultValue="after"
                                  size="small"
                                  className="timing-radio-group"
                                  disabled={!isCustomFieldOffsetEnabled(field.id)}
                                  onChange={markDirty}
                                >
                                  <Radio.Button value="before">Before</Radio.Button>
                                  <Radio.Button value="after">After</Radio.Button>
                                </Radio.Group>
                                <div className="settings-notification-offset-days">
                                  <InputNumber
                                    min={1}
                                    defaultValue={1}
                                    size="small"
                                    style={{ width: '56px' }}
                                    disabled={!isCustomFieldOffsetEnabled(field.id)}
                                    onChange={markDirty}
                                  />
                                  <Text style={{ fontSize: '13px', color: !isCustomFieldOffsetEnabled(field.id) ? '#bfbfbf' : undefined }}>Days</Text>
                                </div>
                              </div>
                              <div className="settings-notification-checkbox-cell">
                                <Checkbox
                                  checked={isCustomFieldOnUpdate(field.id)}
                                  onChange={(e) => {
                                    setCustomFieldOnUpdate((prev) => ({ ...prev, [field.id]: e.target.checked }));
                                    markDirty();
                                  }}
                                />
                              </div>
                              <div className="settings-notification-checkbox-cell">
                                <Checkbox defaultChecked onChange={markDirty} />
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Panel>
              </Collapse>

            </div>
          </TabPane>
        </Tabs>
      </div>
      <Modal
        title="Unsaved Changes"
        open={showExitModal}
        onOk={confirmExit}
        onCancel={() => setShowExitModal(false)}
        okText="Leave"
        cancelText="Stay"
        okButtonProps={{ danger: true }}
      >
        <p>You have unsaved changes. Are you sure you want to leave this page? Your changes will be lost.</p>
      </Modal>
    </div>
  )
}

export default SettingsPage
