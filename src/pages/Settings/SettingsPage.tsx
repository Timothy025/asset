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
  ColorPicker
} from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faHome, faUpload, faImage } from '@fortawesome/free-solid-svg-icons'
import { HomeOutlined } from '@ant-design/icons'
import type { UploadProps } from 'antd'
import { colors } from '../../styles/theme'
import './SettingsPage.css'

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
  const [selectedCurrency, setSelectedCurrency] = useState<string | undefined>(undefined)
  const [countryCode, setCountryCode] = useState<string | undefined>(undefined)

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

  const countryCurrencyMap: Record<string, string> = {
    'United States': 'USD',
    'United Kingdom': 'GBP',
    'Canada': 'CAD',
    'Australia': 'AUD',
    'Germany': 'EUR',
    'France': 'EUR',
    'Italy': 'EUR',
    'Spain': 'EUR',
    'Netherlands': 'EUR',
    'Austria': 'EUR',
    'Switzerland': 'CHF',
    'Belgium': 'EUR',
    'Sweden': 'SEK',
    'Norway': 'NOK',
    'Denmark': 'DKK'
  }

  const currencyOptions = Array.from(
    new Set(Object.values(countryCurrencyMap))
  )

  const countryCodeMap: Record<string, string> = {
    'United States': '+1',
    'United Kingdom': '+44',
    'Canada': '+1',
    'Australia': '+61',
    'Germany': '+49',
    'France': '+33',
    'Italy': '+39',
    'Spain': '+34',
    'Netherlands': '+31',
    'Austria': '+43',
    'Switzerland': '+41',
    'Belgium': '+32',
    'Sweden': '+46',
    'Norway': '+47',
    'Denmark': '+45'
  }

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
      setSelectedCurrency(undefined)
      setCountryCode(undefined)
      return
    }

    setSelectedCountry(value)
    const mappedCurrency = countryCurrencyMap[value]
    const mappedCode = countryCodeMap[value]

    setSelectedCurrency(mappedCurrency || undefined)
    setCountryCode(mappedCode || undefined)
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
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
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
                Select Country and Currency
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

                <Select
                  value={selectedCurrency ?? undefined}
                  onChange={value => setSelectedCurrency(value || undefined)}
                  placeholder="Currency"
                  style={{ width: '100%', maxWidth: '160px' }}
                  size="large"
                  allowClear
                >
                  {currencyOptions.map(currency => (
                    <Option key={currency} value={currency}>
                      {currency}
                    </Option>
                  ))}
                </Select>

                <Input
                  value={countryCode ?? ''}
                  onChange={(e) => setCountryCode(e.target.value)}
                  placeholder="Code"
                  style={{ width: '100%', maxWidth: '120px' }}
                  size="large"
                />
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
      </div>
    </div>
  )
}

export default SettingsPage

