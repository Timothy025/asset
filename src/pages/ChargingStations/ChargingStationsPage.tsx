import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Breadcrumb, Button, Input, Tabs, Table, Tag, message, Select, Tooltip } from 'antd'
import type { SortOrder } from 'antd/es/table/interface'
import { HomeOutlined, PlusOutlined, SearchOutlined, UnorderedListOutlined, AppstoreOutlined } from '@ant-design/icons'
import './ChargingStationsPage.css'

import { primaryButtonStyle } from '../../styles/theme'

function ChargingStationsPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('active')
  const [searchValue, setSearchValue] = useState('')

  // Mock data for charging stations
  const chargingStationsData = [
    {
      key: '1',
      sNo: 1,
      stationName: 'Station with attachments',
      address: '123 Main Street, Downtown Area',
      status: 'active'
    },
    {
      key: '2',
      sNo: 2,
      stationName: 'Goa | Azora by Ayatana',
      address: 'Azora by Ayatana, Goa, India',
      status: 'active'
    },
    {
      key: '3',
      sNo: 3,
      stationName: 'Test 28-07',
      address: 'Test Location, Test City',
      status: 'active'
    },
    {
      key: '4',
      sNo: 4,
      stationName: 'Ayyappaa Weigh Bridge | Pollachi',
      address: 'Ayyappaa Weigh Bridge, Pollachi, Tamil Nadu',
      status: 'active'
    },
    {
      key: '5',
      sNo: 5,
      stationName: 'Arunachalam Mahal | pollachi',
      address: 'Arunachalam Mahal, Pollachi, Tamil Nadu',
      status: 'active'
    },
    {
      key: '6',
      sNo: 6,
      stationName: 'Pantaloons | Tirupur',
      address: 'Pantaloons Store, Tirupur, Tamil Nadu',
      status: 'active'
    },
    {
      key: '7',
      sNo: 7,
      stationName: 'Kollam | Pooyappally Service Co-Operative Bank Ltd',
      address: 'Pooyappally Service Co-Operative Bank, Kollam, Kerala',
      status: 'active'
    },
    {
      key: '8',
      sNo: 8,
      stationName: 'Koyambadu | SAF Games Village Apartment',
      address: 'SAF Games Village Apartment, Koyambadu, Chennai',
      status: 'active'
    },
    {
      key: '9',
      sNo: 9,
      stationName: 'Vikravandi | Arutperun Jothi EV charging',
      address: 'Arutperun Jothi EV Station, Vikravandi, Tamil Nadu',
      status: 'active'
    },
    {
      key: '10',
      sNo: 10,
      stationName: 'Coimbatore | Radisson Blu Hotel',
      address: 'Radisson Blu Hotel, Coimbatore, Tamil Nadu',
      status: 'active'
    },
    // New stations data
    {
      key: '11',
      sNo: 1,
      stationName: 'Hotel Malar | Kanadukathan | Karaikudi',
      address: 'Hotel Malar, Kanadukathan, Karaikudi',
      agreementType: 'Company Owned',
      proposedCharger: 'Exicom | Gen 1.5 60 U',
      contactPerson: 'zeon charging',
      contact: 'zeoncharging@gmail.com, 9789616161',
      projectStatus: 'New',
      status: 'new'
    },
    {
      key: '12',
      sNo: 2,
      stationName: 'Hilite Business Park | Calicut',
      address: 'Hilite Business Park, Calicut',
      agreementType: 'Company Owned',
      proposedCharger: 'Exicom | Gen 1.5 60 U',
      contactPerson: 'zeon charging',
      contact: 'zeoncharging@gmail.com, 9789616161',
      projectStatus: 'Project in progress',
      status: 'new'
    },
    {
      key: '13',
      sNo: 3,
      stationName: 'Issacs Hotel Regency | Sultanbathery',
      address: 'Issacs Hotel Regency, Sultanbathery',
      agreementType: 'Company Owned',
      proposedCharger: 'ABB | Terra54HV',
      contactPerson: 'zeon charging',
      contact: 'zeoncharging@gmail.com, 9789616161',
      projectStatus: 'New',
      status: 'new'
    },
    {
      key: '14',
      sNo: 4,
      stationName: 'ISSAC Mall | Sultanbathery',
      address: 'ISSAC Mall, Sultanbathery',
      agreementType: 'Company Owned',
      proposedCharger: 'Exicom | Gen 1.5 60 U',
      contactPerson: 'zeon charging',
      contact: 'zeoncharging@gmail.com, 9789616161',
      projectStatus: 'Project in progress',
      status: 'new'
    },
    {
      key: '15',
      sNo: 5,
      stationName: 'SHREE ANNAPOORNESHWARI E V CHARGING STATION / MSR INTERNATIONAL HOTEL MYSORE',
      address: 'MSR International Hotel, Mysore',
      agreementType: 'Franchise',
      proposedCharger: 'Exicom | 120 Gen 1.5',
      contactPerson: 'A',
      contact: 'revannamspwd@gmail.com, 9900159021',
      projectStatus: 'New',
      status: 'new'
    },
    {
      key: '16',
      sNo: 6,
      stationName: 'SHREE ANNAPOORNESHWARI E V CHARGING STATION / MSR INTERNATIONAL HOTEL MYSORE',
      address: 'MSR International Hotel, Mysore',
      agreementType: 'Franchise',
      proposedCharger: 'Exicom | 120 Gen 1.5',
      contactPerson: 'A',
      contact: 'revannamspwd@gmail.com, 9900159021',
      projectStatus: 'Project in progress',
      status: 'new'
    },
    {
      key: '17',
      sNo: 7,
      stationName: 'Parivar Residency | Mangalore',
      address: 'Parivar Residency, Mangalore',
      agreementType: 'Franchise',
      proposedCharger: 'Exicom | 120 Gen 1.5',
      contactPerson: 'zeon charging',
      contact: 'charge@zeoncharging.com, 9789616161',
      projectStatus: 'New',
      status: 'new'
    },
    {
      key: '18',
      sNo: 8,
      stationName: 'Carnival city | Thirunelveli',
      address: 'Carnival city, Thirunelveli',
      agreementType: 'Company Owned',
      proposedCharger: 'Exicom | 120 Gen 1.5',
      contactPerson: 'zeon charging',
      contact: 'charge@zeoncharging.com, 9789616161',
      projectStatus: 'Project in progress',
      status: 'new'
    }
  ]

  // Filter data based on active tab and search
  const filteredData = useMemo(() => {
    let filtered = chargingStationsData

    // Filter by tab
    if (activeTab === 'active') {
      filtered = filtered.filter(station => station.status === 'active')
    } else if (activeTab === 'new') {
      filtered = filtered.filter(station => station.status === 'new')
    }

    // Filter by search
    if (searchValue) {
      const searchLower = searchValue.toLowerCase()
      filtered = filtered.filter(station =>
        station.stationName.toLowerCase().includes(searchLower) ||
        station.address.toLowerCase().includes(searchLower) ||
        (station.proposedCharger && station.proposedCharger.toLowerCase().includes(searchLower)) ||
        (station.contactPerson && station.contactPerson.toLowerCase().includes(searchLower)) ||
        (station.contact && station.contact.toLowerCase().includes(searchLower)) ||
        (station.projectStatus && station.projectStatus.toLowerCase().includes(searchLower))
      )
    }

    return filtered
  }, [activeTab, searchValue])

  // Handle search
  const handleSearch = (value: string) => {
    setSearchValue(value)
  }

  // Handle add station navigation
  const handleAddStation = () => {
    navigate('/charging-stations/add')
  }

  // Table columns for Active Stations
  const activeColumns = [
    {
      title: 'S.No',
      dataIndex: 'sNo',
      key: 'sNo',
      width: 80,
      sorter: (a: any, b: any) => a.sNo - b.sNo,
    },
    {
      title: 'Charging station',
      dataIndex: 'stationName',
      key: 'stationName',
      sorter: (a: any, b: any) => a.stationName.localeCompare(b.stationName),
      render: (text: string, record: any) => (
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault()
            navigate(`/charging-stations/${record.key}`)
          }}
          style={{
            color: '#E23151',
            textDecoration: 'none',
            fontWeight: 500
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.textDecoration = 'underline'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.textDecoration = 'none'
          }}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
      sorter: (a: any, b: any) => a.address.localeCompare(b.address),
    },
  ]

  // Table columns for New Stations
  const newColumns = [
    {
      title: 'S.No',
      dataIndex: 'sNo',
      key: 'sNo',
      width: 80,
      sorter: (a: any, b: any) => a.sNo - b.sNo,
    },
    {
      title: 'Charging station',
      dataIndex: 'stationName',
      key: 'stationName',
      sorter: (a: any, b: any) => a.stationName.localeCompare(b.stationName),
      render: (text: string, record: any) => (
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault()
            navigate(`/charging-stations/${record.key}`)
          }}
          style={{
            color: '#E23151',
            textDecoration: 'none',
            fontWeight: 500
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.textDecoration = 'underline'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.textDecoration = 'none'
          }}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'Proposed Charger',
      dataIndex: 'proposedCharger',
      key: 'proposedCharger',
      sorter: (a: any, b: any) => a.proposedCharger.localeCompare(b.proposedCharger),
    },
    {
      title: 'Status',
      dataIndex: 'projectStatus',
      key: 'projectStatus',
      sorter: (a: any, b: any) => a.projectStatus.localeCompare(b.projectStatus),
      render: (text: string) => (
        <span
          style={{
            color: text === 'New' ? '#52c41a' : '#faad14',
            fontWeight: 500,
            padding: '2px 8px',
            borderRadius: '4px',
            backgroundColor: text === 'New' ? '#f6ffed' : '#fffbe6',
            border: text === 'New' ? '1px solid #b7eb8f' : '1px solid #ffe58f'
          }}
        >
          {text}
        </span>
      ),
    },
    {
      title: 'Contact Person',
      dataIndex: 'contactPerson',
      key: 'contactPerson',
      sorter: (a: any, b: any) => a.contactPerson.localeCompare(b.contactPerson),
    },
    {
      title: 'Contact',
      dataIndex: 'contact',
      key: 'contact',
      sorter: (a: any, b: any) => a.contact.localeCompare(b.contact),
    },
    {
      title: 'Action',
      key: 'action',
      render: (text: any, record: any) => (
        <Button
          type="primary"
          size="small"
          style={{
            background: '#E23151',
            borderColor: '#E23151',
            color: '#fff',
            height: 28,
            fontSize: 12,
            padding: '0 12px'
          }}
          onClick={() => message.info(`Create project for ${record.stationName}`)}
        >
          Create Project
        </Button>
      ),
    },
  ]

  // Get columns based on active tab
  const columns = activeTab === 'new' ? newColumns : activeColumns

  // Tab items
  const tabItems = [
    {
      key: 'active',
      label: 'Active Stations',
    },
    {
      key: 'new',
      label: 'New Stations',
    },
  ]

  return (
    <div className="charging-stations-page">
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
            { title: 'Charging stations' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h1>Charging stations</h1>
          </div>
          
          {/* Search Bar - Center aligned */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            flex: 1,
            margin: '0 24px'
          }}>
            <Input
              placeholder="Search for stations"
              value={searchValue}
              onChange={(e) => handleSearch(e.target.value)}
              style={{
                width: 400
              }}
              size="middle"
              allowClear
            />
          </div>
          
          <div style={{ display: 'flex', gap: 12 }}>
            <Button 
              type="primary" 
              size="large" 
              style={primaryButtonStyle} 
              icon={<PlusOutlined />}
              onClick={handleAddStation}
            >
              Add charging station
            </Button>
          </div>
        </div>
      </div>

      <div className="page-content">
        <div style={{ marginTop: 8 }}>
          <Tabs
            defaultActiveKey={activeTab}
            activeKey={activeTab}
            onChange={setActiveTab}
            style={{ marginLeft: 8, marginRight: 8 }}
            items={tabItems}
          />
        </div>
        
        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="key"
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showQuickJumper: true,
            style: { padding: '16px 24px 16px 0' },
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
          }}
          scroll={{ x: 'max-content' }}
          style={{ borderRadius: 4, overflow: 'hidden' }}
          locale={{
            emptyText: (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                No matching records found
              </div>
            )
          }}
        />
      </div>
    </div>
  )
}

export default ChargingStationsPage
