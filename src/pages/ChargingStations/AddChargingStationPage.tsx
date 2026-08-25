import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import dayjs from 'dayjs'
import { Breadcrumb, Button, Input, Form, DatePicker, Row, Col, Select, message, Tabs, AutoComplete, InputNumber, Typography } from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faHome, faPlus, faTrash } from '@fortawesome/free-solid-svg-icons'
import { HomeOutlined } from '@ant-design/icons'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './AddChargingStationPage.css'

import { primaryButtonStyle, colors } from '../../styles/theme'
import { t } from '../../utils/i18n';
import HierarchyLevelsField from '../../components/HierarchyLevelsField/HierarchyLevelsField'
import { normalizeHierarchyCascaderValue } from '../../utils/policyManagement'

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

const { Text } = Typography

function AddChargingStationPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const editData = location.state as any

  const preventiveTemplates = useMemo(() => {
    return [
      { templateId: 'TMP005', templateTitle: 'Routine Maintenance Check' },
      { templateId: 'TMP006', templateTitle: 'Annual Safety Inspection' },
      { templateId: 'TMP007', templateTitle: 'Quarterly Hardware Audit' }
    ]
  }, [])
  
  // Helper function to safely convert date to dayjs
  const convertToDayjs = (value: any): any => {
    if (!value) return undefined
    if (dayjs.isDayjs(value)) return value
    if (typeof value === 'string') {
      const date = dayjs(value)
      return date.isValid() ? date : undefined
    }
    if (value instanceof Date) {
      const date = dayjs(value)
      return date.isValid() ? date : undefined
    }
  return undefined
}

const countryData: Record<string, { code: string, states: string[] }> = {
  'India': { code: '+91', states: ['Maharashtra', 'Karnataka', 'Tamil Nadu', 'Delhi', 'Gujarat', 'Uttar Pradesh', 'West Bengal', 'Rajasthan'] },
  'Austria': { code: '+43', states: ['Vienna', 'Salzburg', 'Tyrol', 'Styria', 'Upper Austria', 'Lower Austria', 'Carinthia'] },
  'Italy': { code: '+39', states: ['Lazio', 'Lombardy', 'Tuscany', 'Veneto', 'Campania', 'Piedmont', 'Sicily'] },
  'Germany': { code: '+49', states: ['Berlin', 'Bavaria', 'Hamburg', 'Hesse', 'Saxony', 'North Rhine-Westphalia'] },
  'USA': { code: '+1', states: ['California', 'New York', 'Texas', 'Florida', 'Illinois', 'Washington'] },
  'United Kingdom': { code: '+44', states: ['England', 'Scotland', 'Wales', 'Northern Ireland'] },
  'France': { code: '+33', states: ['Île-de-France', 'Provence-Alpes-Côte d\'Azur', 'Auvergne-Rhône-Alpes', 'Occitanie'] },
}

const mapCountryName = (country: string): string => {
  if (!country) return '';
  const c = country.toLowerCase().trim();
  if (c === 'united states' || c === 'united states of america' || c === 'us' || c === 'usa') {
    return 'USA';
  }
  if (c === 'united kingdom' || c === 'uk' || c === 'gb' || c === 'great britain') {
    return 'United Kingdom';
  }
  // Try to find case-insensitive match in countryData
  const matchedKey = Object.keys(countryData).find(key => key.toLowerCase() === c);
  if (matchedKey) return matchedKey;
  
  return country; // Fallback
};
  
  // Process form data before creating form to ensure dates are valid
  const processedFormData = editData?.editMode && editData?.formData ? (() => {
    const formData: any = { ...editData.formData }
    // Convert date string to dayjs object
    if (formData.commissionedDate) {
      formData.commissionedDate = convertToDayjs(formData.commissionedDate)
    } else {
      formData.commissionedDate = undefined
    }
    formData.hierarchyLevels = normalizeHierarchyCascaderValue(formData.hierarchyLevels)
    return formData
  })() : undefined
  
  const [form] = Form.useForm()
  const initialMarkerPosition = editData?.markerPosition || [12.9716, 77.5946]
  const [markerPosition, setMarkerPosition] = useState<[number, number]>(initialMarkerPosition)
  const [isLoadingAddress, setIsLoadingAddress] = useState(false)
  const [isMapLoaded, setIsMapLoaded] = useState(true)
  const [selectedCountry, setSelectedCountry] = useState<string>('India')
  const [countriesList, setCountriesList] = useState<string[]>(Object.keys(countryData))
  const [customStatesByCountry, setCustomStatesByCountry] = useState<Record<string, string[]>>({})
  const [cityOptions, setCityOptions] = useState<{ value: string; label: string; city: string; state: string; country: string }[]>([])
  const [isSearchingCity, setIsSearchingCity] = useState(false)
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const currentStates = useMemo(() => {
    const defaultStates = countryData[selectedCountry]?.states || []
    const customStates = customStatesByCountry[selectedCountry] || []
    return Array.from(new Set([...defaultStates, ...customStates]))
  }, [selectedCountry, customStatesByCountry])

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [])

  const handleCitySearch = (value: string) => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    if (!value || value.trim().length < 2) {
      setCityOptions([])
      return
    }

    searchTimeoutRef.current = setTimeout(async () => {
      setIsSearchingCity(true)
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}&featuretype=settlement&addressdetails=1&limit=8`
        )
        const data = await response.json()
        if (Array.isArray(data)) {
          const options = data.map((item: any) => {
            const city = item.address.city || item.address.town || item.address.village || item.address.municipality || ''
            const state = item.address.state || item.address.region || ''
            const country = item.address.country || ''
            const label = [city, state, country].filter(Boolean).join(', ')
            return {
              value: city,
              label: label,
              city,
              state,
              country
            }
          }).filter(opt => opt.city)
          setCityOptions(options)
        }
      } catch (error) {
        console.error('Error fetching cities:', error)
      } finally {
        setIsSearchingCity(false)
      }
    }, 250) // Reduced debounce for instant response
  }

  const handleCitySelect = (value: string, option: any) => {
    const mappedCountry = mapCountryName(option.country)
    
    if (mappedCountry && !countriesList.includes(mappedCountry)) {
      setCountriesList(prev => [...prev, mappedCountry])
    }
    
    if (option.state) {
      setCustomStatesByCountry(prev => ({
        ...prev,
        [mappedCountry]: Array.from(new Set([...(prev[mappedCountry] || []), option.state]))
      }))
    }

    setSelectedCountry(mappedCountry)
    
    form.setFieldsValue({
      city: option.city,
      state: option.state,
      country: mappedCountry
    })
  }
  

  
  // Watch for country changes to update phone code and reset state
  const handleCountryChange = (country: string) => {
    if (country && !countriesList.includes(country)) {
      setCountriesList(prev => [...prev, country])
    }
    setSelectedCountry(country)
    form.setFieldsValue({ state: undefined })
  }

  // Pre-fill form when editing
  useEffect(() => {
    if (processedFormData) {
      const safeFormData: any = { ...processedFormData }
      
      if (safeFormData.country) {
        const mappedCountry = mapCountryName(safeFormData.country)
        if (mappedCountry) {
          if (!countriesList.includes(mappedCountry)) {
            setCountriesList(prev => [...prev, mappedCountry])
          }
          if (safeFormData.state) {
            setCustomStatesByCountry(prev => ({
              ...prev,
              [mappedCountry]: Array.from(new Set([...(prev[mappedCountry] || []), safeFormData.state]))
            }))
          }
          setSelectedCountry(mappedCountry)
        }
      }
      
      if (safeFormData.commissionedDate) {
        if (!dayjs.isDayjs(safeFormData.commissionedDate) || !safeFormData.commissionedDate.isValid()) {
          delete safeFormData.commissionedDate
        }
      }
      
      form.setFieldsValue(safeFormData)
      if (editData?.markerPosition) {
        setMarkerPosition(editData.markerPosition)
      }
    }
  }, [processedFormData, form, editData, countriesList])

  // Handle form submission
  const handleFormSubmit = (values: any) => {
    // Parse coordinates from the single field
    if (values.coordinates) {
      const coordParts = values.coordinates.split(',').map((part: string) => part.trim())
      if (coordParts.length === 2) {
        values.latitude = parseFloat(coordParts[0])
        values.longitude = parseFloat(coordParts[1])
      }
    }
    
    console.log('Form values:', values)
    if (editData?.editMode) {
      message.success('Charging station updated successfully!')
    } else {
      message.success('Charging station added successfully!')
    }
    navigate('/charging-stations')
  }

  // Reverse geocoding function using OpenStreetMap Nominatim
  const reverseGeocode = useCallback(async (lat: number, lng: number) => {
    setIsLoadingAddress(true)
    
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
      )
      const data = await response.json()
      
      if (data && data.address) {
        const address = data.address
        const formattedAddress = data.display_name || ''
        
        // Extract address components
        const area = address.suburb || address.neighbourhood || address.village || ''
        const city = address.city || address.town || address.municipality || ''
        const state = address.state || address.region || ''
        const country = address.country || ''
        const pincode = address.postcode || ''

        // Update form fields
        form.setFieldsValue({
          mainAddress: formattedAddress,
          area: area,
          city: city,
          state: state,
          country: country,
          pincode: pincode
        })

        const mappedCountry = mapCountryName(country)
        if (mappedCountry) {
          if (!countriesList.includes(mappedCountry)) {
            setCountriesList(prev => [...prev, mappedCountry])
          }
          if (state) {
            setCustomStatesByCountry(prev => ({
              ...prev,
              [mappedCountry]: Array.from(new Set([...(prev[mappedCountry] || []), state]))
            }))
          }
          setSelectedCountry(mappedCountry)
        }
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error)
    } finally {
      setIsLoadingAddress(false)
    }
  }, [form, countriesList])

  // Map click handler component
  const MapClickHandler = () => {
    useMapEvents({
      click: (e) => {
        const { lat, lng } = e.latlng
        setMarkerPosition([lat, lng])
        form.setFieldsValue({
          coordinates: `${lat.toFixed(6)}, ${lng.toFixed(6)}`
        })
        reverseGeocode(lat, lng)
      }
    })
    return null
  }

  // Marker drag handler component
  const DraggableMarker = () => {
    const [position, setPosition] = useState(markerPosition)
    
    useEffect(() => {
      setPosition(markerPosition)
    }, [markerPosition])

    const eventHandlers = {
      dragend: (e: any) => {
        const { lat, lng } = e.target.getLatLng()
        setMarkerPosition([lat, lng])
        form.setFieldsValue({
          coordinates: `${lat.toFixed(6)}, ${lng.toFixed(6)}`
        })
        reverseGeocode(lat, lng)
      }
    }

    return (
      <Marker
        position={position}
        draggable={true}
        eventHandlers={eventHandlers}
      />
    )
  }

  // Debug component to check if map is rendering
  const MapDebug = () => {
    useEffect(() => {
      console.log('MapDebug: Component mounted')
      console.log('Leaflet available:', typeof L !== 'undefined')
      console.log('MapContainer available:', typeof MapContainer !== 'undefined')
      return () => console.log('MapDebug: Component unmounted')
    }, [])
    
    return (
      <div style={{ 
        position: 'absolute', 
        top: 10, 
        left: 10, 
        background: 'rgba(255,255,255,0.8)', 
        padding: '5px', 
        fontSize: '12px',
        zIndex: 1000,
        borderRadius: '3px'
      }}>
        Map Debug: {markerPosition[0].toFixed(4)}, {markerPosition[1].toFixed(4)}
        <br />
        Leaflet: {typeof L !== 'undefined' ? 'OK' : 'Missing'}
      </div>
    )
  }

  // Handle coordinate input changes
  const handleCoordinateChange = () => {
    const coordinates = form.getFieldValue('coordinates')
    
    if (coordinates) {
      // Parse coordinates from "lat, lng" format
      const coordParts = coordinates.split(',').map((part: string) => part.trim())
      
      if (coordParts.length === 2) {
        const latitude = coordParts[0]
        const longitude = coordParts[1]
        
        if (!isNaN(parseFloat(latitude)) && !isNaN(parseFloat(longitude))) {
          const lat = parseFloat(latitude)
          const lng = parseFloat(longitude)
          
          setMarkerPosition([lat, lng])
          reverseGeocode(lat, lng)
        }
      }
    }
  }


  return (
    <div className="add-charging-station-page">
      <div className="page-header">
        <Breadcrumb 
          items={[
            { 
              title: <Button 
                type="text" 
                icon={<FontAwesomeIcon icon={faHome} style={{ color: '#666666' }} />} 
                onClick={() => navigate('/')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              />
            },
            { 
              title: <Button 
                type="text" 
                onClick={() => navigate('/charging-stations')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              >
                Charging stations
              </Button>
            },
            { title: editData?.editMode ? 'Edit Charging Station' : 'Add Charging Station' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <h1>{editData?.editMode ? 'Edit Charging Station' : 'Add Charging Station'}</h1>
        </div>
      </div>

      <div className="page-content">
        <div className="content-layout">
          <div className="form-container">
            <Form
              form={form}
              layout="vertical"
              onFinish={handleFormSubmit}
            >
              <Tabs
                defaultActiveKey="general"
                items={[
                  {
                    key: 'general',
                    label: 'General',
                    children: (
                      <div>
            <Form.Item
              label="Charging Station Name"
              name="stationName"
              rules={[{ required: true, message: 'Please enter charging station name' }]}
            >
              <Input placeholder="Charging station name" />
            </Form.Item>

            <Form.Item
              label="Business Unit"
              name="businessUnit"
            >
              <Select placeholder="Select Business Unit (Optional)" allowClear>
                <Select.Option value="unit1">Business Unit 1</Select.Option>
                <Select.Option value="unit2">Business Unit 2</Select.Option>
                <Select.Option value="unit3">Business Unit 3</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item
              label="Hierarchy Levels"
              name="hierarchyLevels"
              rules={[{ required: true, type: 'array', min: 1, message: 'Please select assigned group' }]}
              getValueProps={(value) => ({
                value: normalizeHierarchyCascaderValue(value)
              })}
            >
              <HierarchyLevelsField />
            </Form.Item>

            {/* Coordinates Section */}
            <Form.Item
              label="Coordinates (Latitude, Longitude)"
              name="coordinates"
              rules={[
                { required: true, message: 'Please enter coordinates' },
                { 
                  pattern: /^-?\d+\.?\d*,\s*-?\d+\.?\d*$/, 
                  message: 'Please enter coordinates in format: latitude, longitude (e.g., 12.9716, 77.5946)' 
                }
              ]}
            >
              <Input 
                placeholder="Enter coordinates (e.g., 12.9716, 77.5946)" 
                onBlur={handleCoordinateChange}
                onPressEnter={handleCoordinateChange}
              />
            </Form.Item>

            {/* Address Section */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                <h4 style={{ margin: 0, fontWeight: 600 }}>Address</h4>
              
              </div>
              
              <Form.Item
                name="mainAddress"
                rules={[{ required: true, message: 'Please enter Address Line 1' }]}
              >
                <Input placeholder="Address Line 1" />
              </Form.Item>
              
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="area"
                    rules={[{ required: true, message: 'Please enter Address Line 2' }]}
                  >
                    <Input placeholder="Address Line 2" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="city"
                    rules={[{ required: true, message: 'Please enter city' }]}
                  >
                    <AutoComplete
                      style={{ width: '100%' }}
                      placeholder="City"
                      options={cityOptions}
                      onSearch={handleCitySearch}
                      onSelect={handleCitySelect}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="state"
                    rules={[{ required: true, message: 'Please enter state' }]}
                  >
                    <Select placeholder="State/Province" showSearch>
                      {currentStates.map(state => (
                        <Select.Option key={state} value={state}>{state}</Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="country"
                    rules={[{ required: true, message: 'Please enter country' }]}
                  >
                    <Select 
                      placeholder="Country" 
                      showSearch
                      onChange={handleCountryChange}
                    >
                      {countriesList.map(country => (
                        <Select.Option key={country} value={country}>{country}</Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item
                name="pincode"
                rules={[{ required: true, message: 'Please enter Pin Code' }]}
              >
                <Input placeholder="Pin Code" />
              </Form.Item>
            </div>

            <Form.Item
              label="Landmark"
              name="landmark"
              rules={[{message: 'Please enter landmark' }]}
            >
              <Input placeholder="Enter Landmark" />
            </Form.Item>

            <Form.Item
              label="Contact Person Name"
              name="contactPersonName"
              rules={[{ required: true, message: 'Please enter contact person name' }]}
            >
              <Input placeholder="Contact Person Name" />
            </Form.Item>

            <Form.Item
              label="Contact Person Number"
              name="contactPersonNumber"
              rules={[{ required: true, message: 'Please enter contact person number' }]}
            >
              <Input 
                addonBefore="+91" 
                placeholder="Contact Person Number"
              />
            </Form.Item>

            <Form.Item
              label="Site Capacity"
              name="siteCapacity"
              rules={[{ required: true, message: 'Please enter site capacity' }]}
            >
              <Input 
                addonAfter="kWh" 
                placeholder="Site Capacity"
              />
            </Form.Item>
                      </div>
                    )
                  },
                  {
                    key: 'otherDetails',
                    label: 'Other Details',
                    children: (
                      <div>
                        {/* Station Maintenance Plan Section */}
                        <Form.List name="assetCarePlan">
                          {(fields, { add, remove }) => (
                            <div style={{ marginBottom: 24 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <Text style={{ fontWeight: 600, fontSize: 14 }}>Station Maintenance Plan</Text>
                                <Button
                                  type="text"
                                  size="small"
                                  icon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
                                  onClick={() => add({ work: '', frequencyMonths: undefined, templateId: undefined })}
                                  style={{ color: colors.primary.main }}
                                >
                                  Add Work
                                </Button>
                              </div>

                              <div style={{ background: '#fff', border: '1px solid #e8e8e8', borderRadius: 8, overflow: 'hidden' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(120px, 1fr) minmax(200px, 1.5fr) 40px', background: '#fafafa', borderBottom: '1px solid #e8e8e8', padding: '8px 12px', fontWeight: 600, fontSize: 12, textTransform: 'uppercase', color: '#434343' }}>
                                  <div>Work</div>
                                  <div>Frequency</div>
                                  <div>Template</div>
                                  <div></div>
                                </div>

                                {fields.length === 0 && (
                                  <div style={{ padding: '20px 12px', textAlign: 'center', color: '#999' }}>
                                    <Text type="secondary" style={{ fontSize: 13 }}>No items yet. Click "Add Work" to add one.</Text>
                                  </div>
                                )}

                                {fields.map((field) => (
                                  <div key={field.key} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(120px, 1fr) minmax(200px, 1.5fr) 40px', padding: '8px 12px', gap: 12, alignItems: 'center', borderBottom: '1px solid #f0f0f0' }}>
                                    <div>
                                      <Form.Item
                                        name={[field.name, 'work']}
                                        style={{ marginBottom: 0 }}
                                      >
                                        <Input placeholder="Enter work descriptions" />
                                      </Form.Item>
                                    </div>
                                    <div>
                                      <Form.Item
                                        name={[field.name, 'frequencyMonths']}
                                        style={{ marginBottom: 0 }}
                                      >
                                        <InputNumber min={0} controls={false} placeholder="Frequency in months" style={{ width: '100%' }} />
                                      </Form.Item>
                                    </div>
                                    <div>
                                      <Form.Item
                                        name={[field.name, 'templateId']}
                                        style={{ marginBottom: 0 }}
                                      >
                                        <Select
                                          showSearch
                                          placeholder="Select Preventive Template"
                                          optionFilterProp="children"
                                          filterOption={(input, option) =>
                                            (option?.children as unknown as string)
                                              ?.toLowerCase()
                                              .includes(input.toLowerCase())
                                          }
                                          allowClear
                                        >
                                          {preventiveTemplates.map(tpl => (
                                            <Select.Option key={tpl.templateId} value={tpl.templateId}>
                                              {tpl.templateTitle} ({tpl.templateId})
                                            </Select.Option>
                                          ))}
                                        </Select>
                                      </Form.Item>
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                      <Button
                                        type="text"
                                        danger
                                        size="small"
                                        icon={<FontAwesomeIcon icon={faTrash} style={{ fontSize: 12 }} />}
                                        onClick={() => remove(field.name)}
                                        style={{ width: 32, height: 32, borderRadius: 6 }}
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </Form.List>

                        <Form.Item
                          label="Codice Operation"
                          name="codiceOperation"
                        >
                          <Input placeholder="Enter Codice Operation" />
                        </Form.Item>

                        <Form.Item
                          label="Landlord Type"
                          name="landlordType"
                        >
                          <Select placeholder="Select Landlord Type">
                            <Select.Option value="individual">Individual</Select.Option>
                            <Select.Option value="company">Company</Select.Option>
                            <Select.Option value="government">Government</Select.Option>
                            <Select.Option value="other">Other</Select.Option>
                          </Select>
                        </Form.Item>

                        <Form.Item
                          label="PNRR"
                          name="pnrr"
                        >
                          <Input placeholder="Enter PNRR" />
                        </Form.Item>

                        <Form.Item
                          label="LANDLORD"
                          name="landlord"
                        >
                          <Input placeholder="Enter Landlord" />
                        </Form.Item>

                        <Form.Item
                          label="CONTATTO LANDLORD"
                          name="contattoLandlord"
                        >
                          <Input placeholder="Enter Contatto Landlord" />
                        </Form.Item>

                        <Form.Item
                          label="MAIL LANDLORD"
                          name="mailLandlord"
                          rules={[
                            { type: 'email', message: 'Please enter a valid email address' }
                          ]}
                        >
                          <Input placeholder="Enter Mail Landlord" />
                        </Form.Item>
                      </div>
                    )
                  }
                ]}
              />
            </Form>
          </div>
          
          <div className="map-container">
            <div className="map-header">
              <h4 style={{ margin: 0, fontWeight: 600 }}>Location Map</h4>
              {isLoadingAddress && <span style={{ color: '#666', fontSize: '12px' }}>Loading address...</span>}
            </div>
            <div className="map" style={{ position: 'relative', backgroundColor: '#f0f0f0' }}>
              {/* Fallback content to show if map doesn't load */}
              <div className="map-loading" style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                color: '#666',
                fontSize: '14px',
                zIndex: 0
              }}>
                Loading map...
              </div>
              
              <MapContainer
                center={markerPosition}
                zoom={13}
                style={{ 
                  height: '100%', 
                  width: '100%', 
                  zIndex: 1,
                  minHeight: '400px'
                }}
                scrollWheelZoom={true}
                whenReady={() => {
                  console.log('Map is ready')
                  // Hide the loading message
                  const loadingDiv = document.querySelector('.map-loading') as HTMLElement
                  if (loadingDiv) {
                    loadingDiv.style.display = 'none'
                  }
                }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapClickHandler />
                <DraggableMarker />
              </MapContainer>
              <MapDebug />
            </div>
            <div className="map-instructions">
              <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>
                Click on the map or drag the marker to set location. Coordinates will be automatically updated.
              </p>
            </div>
          </div>
        </div>
        
        {/* Action buttons outside map frame, aligned to right panel */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          gap: 12, 
          marginTop: 24,
          paddingTop: 16,
          borderTop: '1px solid #f0f0f0',
          maxWidth: '1400px',
          margin: '24px auto 0 auto',
          padding: '16px 24px 0 24px'
        }}>
          <Button 
            onClick={() => navigate('/charging-stations')}
            style={{ 
              height: 32, 
              borderRadius: 4, 
              borderColor: '#d9d9d9',
              color: '#666666',
              fontWeight: 500
            }}
          >
            {t('cancel')}
          </Button>
          <Button 
            type="primary" 
            size="middle" 
            style={primaryButtonStyle}
            onClick={() => form.submit()}
          >
            {t('save')}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default AddChargingStationPage
