import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Breadcrumb, 
  Button, 
  Input, 
  Table, 
  Tag, 
  message, 
  Select, 
  Modal, 
  Tooltip, 
  DatePicker, 
  Typography, 
  Popover,
  Space,
  Badge
} from 'antd'
import type { SortOrder, Key } from 'antd/es/table/interface'
import { 
  HomeOutlined, 
  DownloadOutlined, 
  SettingOutlined, 
  WarningOutlined, 
  PlusOutlined, 
  EyeOutlined, 
  InfoCircleOutlined, 
  CheckCircleOutlined, 
  CloseCircleOutlined, 
  MoreOutlined, 
  SearchOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
  CalendarOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import './ChargePointsPage.css'

import { primaryButtonStyle } from '../../styles/theme'

const { Title, Text } = Typography
const { RangePicker } = DatePicker

interface ChargePoint {
  key: string
  serialNumber: string
  cpid: string
  chargeStation: string
  oem: string
  type: 'AC' | 'DC'
  power: number
  failureProbability7Days: 'High' | 'Medium' | 'Low'
  failureProbability21Days: 'High' | 'Medium' | 'Low'
  connectorStatus: string
  energyDelivered: number
  sessions: number
  unlinkStatus: 'Assigned' | 'Unassigned'
}

function ChargePointsPage() {
  const navigate = useNavigate()
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [selectedDate, setSelectedDate] = useState(dayjs('2024-08-16'))
  const [searchValue, setSearchValue] = useState('')
  const [oemFilter, setOemFilter] = useState<string | null>(null)
  const [matrixFilter, setMatrixFilter] = useState<{ energyLevel: string, criticality: string }[]>([])
  const [tableFilters, setTableFilters] = useState<{
    oem?: string | string[]
    type?: string | string[]
    failureProbability7Days?: string | string[]
    failureProbability21Days?: string | string[]
  }>({})

  // Risk matrix data with charger counts
  const riskMatrixData = [
    {
      energyLevel: 'H',
      criticality: 'H',
      count: 12,
      chargers: ['65923', '68894', '27282', '500039', '500099', '5139', '500001', '500002', '500003', '500004', '500005', '500006']
    },
    {
      energyLevel: 'H',
      criticality: 'M',
      count: 8,
      chargers: ['500007', '500008', '500009', '500010', '500011', '500012', '500013', '500014']
    },
    {
      energyLevel: 'H',
      criticality: 'L',
      count: 5,
      chargers: ['500015', '500016', '500017', '500018', '500019']
    },
    {
      energyLevel: 'M',
      criticality: 'H',
      count: 6,
      chargers: ['500020', '500021', '500022', '500023', '500024', '500025']
    },
    {
      energyLevel: 'M',
      criticality: 'M',
      count: 15,
      chargers: ['500026', '500027', '500028', '500029', '500030', '500031', '500032', '500033', '500034', '500035', '500036', '500037', '500038', '500040', '500041']
    },
    {
      energyLevel: 'M',
      criticality: 'L',
      count: 10,
      chargers: ['500042', '500043', '500044', '500045', '500046', '500047', '500048', '500049', '500050', '500051']
    },
    {
      energyLevel: 'L',
      criticality: 'H',
      count: 3,
      chargers: ['500052', '500053', '500054']
    },
    {
      energyLevel: 'L',
      criticality: 'M',
      count: 7,
      chargers: ['500055', '500056', '500057', '500058', '500059', '500060', '500061']
    },
    {
      energyLevel: 'L',
      criticality: 'L',
      count: 20,
      chargers: ['500062', '500063', '500064', '500065', '500066', '500067', '500068', '500069', '500070', '500071', '500072', '500073', '500074', '500075', '500076', '500077', '500078', '500079', '500080', '500081']
    }
  ]

  // Mock data for charge points
  const chargePointsData: ChargePoint[] = [
    {
      key: '1',
      serialNumber: 'TACW2242822G4189',
      cpid: '500099',
      chargeStation: 'Club Mahindra Resort | Kumbhalgarh',
      oem: 'ABB',
      type: 'AC',
      power: 22,
      failureProbability7Days: 'High',
      failureProbability21Days: 'High',
      connectorStatus: 'NA',
      energyDelivered: 33,
      sessions: 0,
      unlinkStatus: 'Unassigned'
    },
    {
      key: '2',
      serialNumber: 'D22410504660031',
      cpid: '5139',
      chargeStation: 'Hilife Pearl shell | Bangalore [ Restricted Access - Apartment use only ]',
      oem: 'Exicom',
      type: 'AC',
      power: 7.4,
      failureProbability7Days: 'Medium',
      failureProbability21Days: 'Medium',
      connectorStatus: 'NA',
      energyDelivered: 4,
      sessions: 0,
      unlinkStatus: 'Assigned'
    },
    {
      key: '3',
      serialNumber: '500039',
      cpid: '500039',
      chargeStation: 'Noel Ecoden | Ernakulam',
      oem: 'ABB',
      type: 'AC',
      power: 22,
      failureProbability7Days: 'High',
      failureProbability21Days: 'High',
      connectorStatus: 'NA',
      energyDelivered: 619,
      sessions: 15,
      unlinkStatus: 'Unassigned'
    },
    {
      key: '4',
      serialNumber: '65923',
      cpid: '65923',
      chargeStation: 'Kolhapur Railway Station',
      oem: 'Delta',
      type: 'DC',
      power: 120,
      failureProbability7Days: 'High',
      failureProbability21Days: 'High',
      connectorStatus: 'NA',
      energyDelivered: 389,
      sessions: 0,
      unlinkStatus: 'Assigned'
    },
    {
      key: '5',
      serialNumber: '68894',
      cpid: '68894',
      chargeStation: 'Welcome Heritage Resort | Udaipur',
      oem: 'ABB',
      type: 'DC',
      power: 30,
      failureProbability7Days: 'High',
      failureProbability21Days: 'High',
      connectorStatus: 'NA',
      energyDelivered: 150,
      sessions: 0,
      unlinkStatus: 'Assigned'
    },
    {
      key: '6',
      serialNumber: '27282',
      cpid: '27282',
      chargeStation: 'Adyar Ananda Bhavan | Chennai',
      oem: 'Exicom',
      type: 'DC',
      power: 24,
      failureProbability7Days: 'High',
      failureProbability21Days: 'High',
      connectorStatus: 'NA',
      energyDelivered: 89,
      sessions: 0,
      unlinkStatus: 'Assigned'
    }
  ]

  // Filter data based on search and filters
  const filteredData = useMemo(() => {
    let filtered = chargePointsData

    // Search filter
    if (searchValue) {
      filtered = filtered.filter(item =>
        item.serialNumber.toLowerCase().includes(searchValue.toLowerCase()) ||
        item.cpid.toLowerCase().includes(searchValue.toLowerCase()) ||
        item.chargeStation.toLowerCase().includes(searchValue.toLowerCase()) ||
        item.oem.toLowerCase().includes(searchValue.toLowerCase())
      )
    }

    // OEM filter
    if (oemFilter) {
      filtered = filtered.filter(item => item.oem === oemFilter)
    }

    // Matrix filter
    if (matrixFilter.length > 0) {
      const filteredCpids = matrixFilter.flatMap(cell => {
        const matrixCell = riskMatrixData.find(m => 
          m.energyLevel === cell.energyLevel && m.criticality === cell.criticality
        )
        return matrixCell ? matrixCell.chargers : []
      })
      filtered = filtered.filter(item => filteredCpids.includes(item.cpid))
    }

    return filtered
  }, [chargePointsData, searchValue, oemFilter, matrixFilter])

  const handleMatrixCellClick = (energyLevel: string, criticality: string) => {
    const existingFilter = matrixFilter.find(f => 
      f.energyLevel === energyLevel && f.criticality === criticality
    )
    
    if (existingFilter) {
      setMatrixFilter(matrixFilter.filter(f => 
        !(f.energyLevel === energyLevel && f.criticality === criticality)
      ))
    } else {
      setMatrixFilter([...matrixFilter, { energyLevel, criticality }])
    }
  }

  const getFailureProbabilityIcon = (probability: 'High' | 'Medium' | 'Low') => {
    switch (probability) {
      case 'High':
        return <WarningOutlined style={{ color: '#ff4d4f' }} />
      case 'Medium':
        return <InfoCircleOutlined style={{ color: '#faad14' }} />
      case 'Low':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />
      default:
        return null
    }
  }

  const getFailureProbabilityColor = (probability: 'High' | 'Medium' | 'Low') => {
    switch (probability) {
      case 'High':
        return '#ff4d4f'
      case 'Medium':
        return '#faad14'
      case 'Low':
        return '#52c41a'
      default:
        return '#d9d9d9'
    }
  }

  const columns = [
    {
      title: 'Serial Number',
      dataIndex: 'serialNumber',
      key: 'serialNumber',
      sorter: (a: ChargePoint, b: ChargePoint) => a.serialNumber.localeCompare(b.serialNumber),
      render: (text: string, record: ChargePoint) => (
        <div>
          <div style={{ color: '#E23151', textDecoration: 'underline', cursor: 'pointer' }}>
            {text}
          </div>
          {record.unlinkStatus === 'Unassigned' && (
            <Text type="secondary" style={{ fontSize: '12px' }}>(Unassigned)</Text>
          )}
        </div>
      ),
    },
    {
      title: 'CPID',
      dataIndex: 'cpid',
      key: 'cpid',
      sorter: (a: ChargePoint, b: ChargePoint) => a.cpid.localeCompare(b.cpid),
      render: (text: string) => (
        <div style={{ color: '#E23151', textDecoration: 'underline', cursor: 'pointer' }}>
          {text}
        </div>
      ),
    },
    {
      title: 'Charge Station',
      dataIndex: 'chargeStation',
      key: 'chargeStation',
      sorter: (a: ChargePoint, b: ChargePoint) => a.chargeStation.localeCompare(b.chargeStation),
    },
    {
      title: 'OEM',
      dataIndex: 'oem',
      key: 'oem',
      sorter: (a: ChargePoint, b: ChargePoint) => a.oem.localeCompare(b.oem),
      filters: [
        { text: 'ABB', value: 'ABB' },
        { text: 'Exicom', value: 'Exicom' },
        { text: 'Delta', value: 'Delta' },
        { text: 'Ador', value: 'Ador' },
      ],
      onFilter: (value: boolean | Key, record: ChargePoint) => record.oem === value,
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      sorter: (a: ChargePoint, b: ChargePoint) => a.type.localeCompare(b.type),
      filters: [
        { text: 'AC', value: 'AC' },
        { text: 'DC', value: 'DC' },
      ],
      onFilter: (value: boolean | Key, record: ChargePoint) => record.type === value,
    },
    {
      title: 'Power',
      dataIndex: 'power',
      key: 'power',
      sorter: (a: ChargePoint, b: ChargePoint) => a.power - b.power,
      render: (power: number) => `${power} kW`,
    },
    {
      title: 'Failure Probability 7-Days',
      dataIndex: 'failureProbability7Days',
      key: 'failureProbability7Days',
      sorter: (a: ChargePoint, b: ChargePoint) => a.failureProbability7Days.localeCompare(b.failureProbability7Days),
      render: (probability: 'High' | 'Medium' | 'Low') => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {getFailureProbabilityIcon(probability)}
          <span style={{ color: getFailureProbabilityColor(probability) }}>
            {probability}
          </span>
        </div>
      ),
    },
    {
      title: 'Failure Probability 21-days',
      dataIndex: 'failureProbability21Days',
      key: 'failureProbability21Days',
      sorter: (a: ChargePoint, b: ChargePoint) => a.failureProbability21Days.localeCompare(b.failureProbability21Days),
      render: (probability: 'High' | 'Medium' | 'Low') => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {getFailureProbabilityIcon(probability)}
          <span style={{ color: getFailureProbabilityColor(probability) }}>
            {probability}
          </span>
        </div>
      ),
    },
  ]

  const RiskMatrixContent = () => (
    <div style={{ padding: '16px', minWidth: '300px' }}>
      <div style={{ marginBottom: '16px' }}>
        <Title level={5} style={{ margin: 0 }}>Risk Matrix</Title>
        <Text type="secondary">Click on cells to filter charge points</Text>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '16px' }}>
        <div></div>
        <div style={{ textAlign: 'center', fontWeight: 'bold' }}>H</div>
        <div style={{ textAlign: 'center', fontWeight: 'bold' }}>M</div>
        <div style={{ textAlign: 'center', fontWeight: 'bold' }}>L</div>
        
        <div style={{ textAlign: 'center', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>H</div>
        {riskMatrixData.filter(m => m.energyLevel === 'H').map((cell, index) => (
          <div
            key={`H-${cell.criticality}`}
            style={{
              backgroundColor: cell.criticality === 'H' ? '#ff4d4f' : cell.criticality === 'M' ? '#faad14' : '#52c41a',
              color: 'white',
              padding: '12px',
              borderRadius: '4px',
              textAlign: 'center',
              cursor: 'pointer',
              border: matrixFilter.some(f => f.energyLevel === cell.energyLevel && f.criticality === cell.criticality) ? '2px solid #E23151' : 'none',
              fontWeight: 'bold'
            }}
            onClick={() => handleMatrixCellClick(cell.energyLevel, cell.criticality)}
          >
            {cell.count}
          </div>
        ))}
        
        <div style={{ textAlign: 'center', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>M</div>
        {riskMatrixData.filter(m => m.energyLevel === 'M').map((cell, index) => (
          <div
            key={`M-${cell.criticality}`}
            style={{
              backgroundColor: cell.criticality === 'H' ? '#ff4d4f' : cell.criticality === 'M' ? '#faad14' : '#52c41a',
              color: 'white',
              padding: '12px',
              borderRadius: '4px',
              textAlign: 'center',
              cursor: 'pointer',
              border: matrixFilter.some(f => f.energyLevel === cell.energyLevel && f.criticality === cell.criticality) ? '2px solid #E23151' : 'none',
              fontWeight: 'bold'
            }}
            onClick={() => handleMatrixCellClick(cell.energyLevel, cell.criticality)}
          >
            {cell.count}
          </div>
        ))}
        
        <div style={{ textAlign: 'center', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>L</div>
        {riskMatrixData.filter(m => m.energyLevel === 'L').map((cell, index) => (
          <div
            key={`L-${cell.criticality}`}
            style={{
              backgroundColor: cell.criticality === 'H' ? '#ff4d4f' : cell.criticality === 'M' ? '#faad14' : '#52c41a',
              color: 'white',
              padding: '12px',
              borderRadius: '4px',
              textAlign: 'center',
              cursor: 'pointer',
              border: matrixFilter.some(f => f.energyLevel === cell.energyLevel && f.criticality === cell.criticality) ? '2px solid #E23151' : 'none',
              fontWeight: 'bold'
            }}
            onClick={() => handleMatrixCellClick(cell.energyLevel, cell.criticality)}
          >
            {cell.count}
          </div>
        ))}
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Text strong>Energy Level</Text>
          <div style={{ fontSize: '12px', color: '#666' }}>H: High, M: Medium, L: Low</div>
        </div>
        <div>
          <Text strong>Criticality</Text>
          <div style={{ fontSize: '12px', color: '#666' }}>H: High, M: Medium, L: Low</div>
        </div>
      </div>
      
      {matrixFilter.length > 0 && (
        <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
          <Text strong>Active Filters:</Text>
          <div style={{ marginTop: '8px' }}>
            {matrixFilter.map((filter, index) => (
              <Tag
                key={index}
                closable
                onClose={() => handleMatrixCellClick(filter.energyLevel, filter.criticality)}
                style={{ margin: '2px' }}
              >
                {filter.energyLevel}-{filter.criticality}
              </Tag>
            ))}
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className="charge-points-page">
      <div className="page-header">
        <Breadcrumb>
          <Breadcrumb.Item>
            <HomeOutlined />
          </Breadcrumb.Item>
          <Breadcrumb.Item>Charge Points</Breadcrumb.Item>
        </Breadcrumb>
      </div>

      <div className="page-content">
        <div className="content-header">
          <div className="header-left">
            <Title level={2} style={{ margin: 0 }}>Charge Points</Title>
          </div>
          
          <div className="header-right">
            <Space>
              <DatePicker
                value={selectedDate}
                onChange={(date) => setSelectedDate(date || dayjs())}
                format="DD MMM YYYY"
                suffixIcon={<CalendarOutlined />}
              />
              
              <div className="view-toggle">
                <Button
                  type={viewMode === 'list' ? 'primary' : 'default'}
                  icon={<UnorderedListOutlined />}
                  onClick={() => setViewMode('list')}
                />
                <Button
                  type={viewMode === 'grid' ? 'primary' : 'default'}
                  icon={<AppstoreOutlined />}
                  onClick={() => setViewMode('grid')}
                />
              </div>
              
              <Popover
                content={<RiskMatrixContent />}
                title="Risk Matrix"
                trigger="click"
                placement="bottomRight"
              >
                <Button
                  icon={
                    <div style={{ display: 'flex', gap: '2px' }}>
                      <div style={{ width: '8px', height: '8px', backgroundColor: '#ff4d4f', borderRadius: '2px' }}></div>
                      <div style={{ width: '8px', height: '8px', backgroundColor: '#faad14', borderRadius: '2px' }}></div>
                      <div style={{ width: '8px', height: '8px', backgroundColor: '#52c41a', borderRadius: '2px' }}></div>
                    </div>
                  }
                >
                  Risk Matrix
                </Button>
              </Popover>
              
              <Input
                placeholder="Search for stations, charge points, Serial..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                prefix={<SearchOutlined />}
                style={{ width: 300 }}
              />
            </Space>
          </div>
        </div>

        <div className="filters-section">
          <Space>
            <Select
              placeholder="OEM"
              style={{ width: 120 }}
              allowClear
              value={oemFilter}
              onChange={setOemFilter}
            >
              <Select.Option value="ABB">ABB</Select.Option>
              <Select.Option value="Exicom">Exicom</Select.Option>
              <Select.Option value="Delta">Delta</Select.Option>
              <Select.Option value="Ador">Ador</Select.Option>
            </Select>
          </Space>
        </div>

        <div className="table-section">
          <Table
            columns={columns}
            dataSource={filteredData}
            pagination={{
              total: filteredData.length,
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `Total ${total} items`,
            }}
            scroll={{ x: 'max-content' }}
            size="small"
          />
        </div>
      </div>
    </div>
  )
}

export default ChargePointsPage
