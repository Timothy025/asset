import React, { useState } from 'react'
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
  Radio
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

  const countries = [
    'United States',
    'United Kingdom',
    'Canada',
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
    'Denmark'
  ]



  const handleLogoSelect: UploadProps['beforeUpload'] = (file) => {
    const reader = new FileReader()
    reader.onload = (event) => {
      const result = event.target?.result
      if (typeof result === 'string') {
        setLogoPreview(result)
        setLogoFileName(file.name)
        message.success(`${file.name} selected`)
      }
    }
    reader.readAsDataURL(file)
    return false
  }

  const handleRemoveLogo = () => {
    setLogoPreview(null)
    setLogoFileName(null)
    message.success('Logo removed')
  }

  const handleCountryChange = (value?: string) => {
    if (!value) {
      setSelectedCountry(undefined)
      return
    }

    setSelectedCountry(value)
    message.success(`Country changed to ${value}`)
  }

  const handleSave = () => {
    message.success('Settings saved successfully')
  }

  const uploadProps: UploadProps = {
    beforeUpload: handleLogoSelect,
    accept: 'image/*',
    maxCount: 1,
    showUploadList: false
  }

  const [activeTab, setActiveTab] = useState('general')
  const [expandedModules, setExpandedModules] = useState<string[]>(notificationModules)

  const handleModulePanelChange = (keys: string | string[]) => {
    setExpandedModules(Array.isArray(keys) ? keys : [keys])
  }

  const areAllModulesExpanded = expandedModules.length === notificationModules.length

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
                          onChange={(e) => setPrimaryColor(e.target.value)}
                          className="theme-input"
                        />
                        <ColorPicker
                          value={primaryColor}
                          onChange={(_, hex) => setPrimaryColor(hex)}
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
                          onChange={(e) => setSecondaryTextColor(e.target.value)}
                          className="theme-input"
                        />
                        <ColorPicker
                          value={secondaryTextColor}
                          onChange={(_, hex) => setSecondaryTextColor(hex)}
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
                          onChange={(e) => setBodyTextColor(e.target.value)}
                          className="theme-input"
                        />
                        <ColorPicker
                          value={bodyTextColor}
                          onChange={(_, hex) => setBodyTextColor(hex)}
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
                    <Select
                      value={selectedCountry ?? undefined}
                      onChange={handleCountryChange}
                      placeholder="Select country"
                      style={{ width: '100%', maxWidth: '260px' }}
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
                </Space>
              </Card>

              {/* Save Button */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '12px',
                paddingTop: '16px',
                borderTop: '1px solid #f0f0f0'
              }}>
                <Button onClick={() => navigate(-1)}>
                  Cancel
                </Button>
              </div>
            </Space>
          </TabPane>
          <TabPane tab="Notifications" key="notifications">
            <div style={{ paddingBottom: '24px' }}>
              <div className="settings-notification-toolbar">
                <Button
                  type="link"
                  className="settings-notification-toolbar-link"
                  onClick={() => setExpandedModules(areAllModulesExpanded ? [] : notificationModules)}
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
                                    <Radio.Group defaultValue="after" size="small" className="timing-radio-group">
                                      <Radio.Button value="before">Before</Radio.Button>
                                      <Radio.Button value="after">After</Radio.Button>
                                    </Radio.Group>
                                    <div className="settings-notification-offset-days">
                                      <InputNumber min={1} defaultValue={1} size="small" style={{ width: '60px' }} />
                                      <Text style={{ fontSize: '13px' }}>Days</Text>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="settings-notification-offset-placeholder" />
                                )}
                                <div className="settings-notification-checkbox-cell">
                                  <Checkbox defaultChecked />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Panel>
                ))}
              </Collapse>

              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '12px',
                paddingTop: '32px',
                marginTop: '16px',
                borderTop: '1px solid #f0f0f0'
              }}>
                <Button onClick={() => navigate(-1)}>
                  Cancel
                </Button>
              </div>
            </div>
          </TabPane>
        </Tabs>
      </div>
    </div>
  )
}

export default SettingsPage
