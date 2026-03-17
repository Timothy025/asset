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

import { HomeOutlined, RightOutlined } from '@ant-design/icons'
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
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({})

  const toggleRow = (key: string) => {
    setExpandedRows(prev => ({ ...prev, [key]: !prev[key] }))
  }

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
            </Space>
          </TabPane>
          <TabPane tab="Notifications" key="notifications">
            <div style={{ paddingBottom: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {notificationModules.map(moduleName => (
                  <div key={moduleName} style={{ border: '1px solid #f0f0f0', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#fff' }}>
                    <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                      <Text strong style={{ fontSize: '15px' }}>{moduleName}</Text>
                      <div style={{ display: 'flex', gap: '40px', paddingRight: '10px' }}>
                        <Text style={{ color: '#8c8c8c', fontSize: '13px', width: '80px', textAlign: 'center' }}>In product</Text>
                      </div>
                    </div>
                    <div style={{ padding: '0 20px' }}>
                      {notificationCatalog.filter(d => d.module === moduleName).map((item, idx, arr) => {
                        const isExpandable = item.daysParameter?.toLowerCase() === 'yes';
                        const isExpanded = expandedRows[item.key];

                        return (
                          <div key={item.key} style={{ borderBottom: idx === arr.length - 1 ? 'none' : '1px solid #f5f5f5' }}>
                            <div
                              style={{
                                padding: '16px 0',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                                {isExpandable ? (
                                  <div
                                    onClick={() => toggleRow(item.key)}
                                    style={{ width: '16px', display: 'flex', justifyContent: 'center', cursor: 'pointer' }}
                                  >
                                    <RightOutlined
                                      rotate={isExpanded ? 90 : 0}
                                      style={{ fontSize: '10px', color: '#8c8c8c', transition: 'transform 0.3s' }}
                                    />
                                  </div>
                                ) : (
                                  <div style={{ width: '16px' }} />
                                )}
                                <div
                                  style={{ display: 'flex', flexDirection: 'column', gap: '2px', cursor: isExpandable ? 'pointer' : 'default' }}
                                  onClick={() => isExpandable && toggleRow(item.key)}
                                >
                                  <Text style={{ fontSize: '14px', color: '#262626' }}>{item.action}</Text>
                                  <Text type="secondary" style={{ fontSize: '12px' }}>{item.notes}</Text>
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '40px', paddingRight: '10px' }}>
                                <div style={{ width: '80px', display: 'flex', justifyContent: 'center' }}>
                                  <Checkbox defaultChecked />
                                </div>
                              </div>
                            </div>

                            {isExpandable && isExpanded && (
                              <div style={{ padding: '0 0 16px 28px' }}>
                                <div style={{
                                  backgroundColor: '#fafafa',
                                  borderRadius: '6px',
                                  padding: '12px 16px',
                                  border: '1px solid #f0f0f0'
                                }}>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <Text type="secondary" style={{ fontSize: '12px', fontWeight: 500, marginBottom: '4px' }}>Set timing parameters</Text>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                      <Radio.Group defaultValue="after" size="small" className="timing-radio-group">
                                        <Radio.Button value="before">Before</Radio.Button>
                                        <Radio.Button value="after">After</Radio.Button>
                                      </Radio.Group>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <InputNumber min={1} defaultValue={1} size="small" style={{ width: '60px' }} />
                                        <Text style={{ fontSize: '13px' }}>Days</Text>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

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
          </TabPane>
        </Tabs>
      </div>
    </div>
  )
}

export default SettingsPage
