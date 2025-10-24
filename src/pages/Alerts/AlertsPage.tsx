import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Breadcrumb, Button, Input, Tabs, Table, Tag, message, Select, Modal, Tooltip, DatePicker, Select as AntdSelect, Typography, TreeSelect, Popover } from 'antd'
import type { SortOrder } from 'antd/es/table/interface'
import { HomeOutlined, DownloadOutlined, SettingOutlined, WarningOutlined, PlusOutlined, EyeOutlined, InfoCircleOutlined, CheckCircleOutlined, CloseCircleOutlined, MoreOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import { DownOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import './AlertsPage.css'

import { primaryButtonStyle } from '../../styles/theme'

const { RangePicker } = DatePicker

function AlertsPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('active')
  const [priorityFilter, setPriorityFilter] = useState<'high' | 'medium' | 'low' | null>(null)
  const [statusFilter, setStatusFilter] = useState<'active' | 'promoted' | null>(null)
  const [chartFilter, setChartFilter] = useState<'active' | 'promoted' | null>(null)

  const [matrixFilter, setMatrixFilter] = useState<{ energyLevel: string, criticality: string }[]>([])
  const [chargerTypeFilter, setChargerTypeFilter] = useState<'AC' | 'DC' | null>('AC')
  const [tableFilters, setTableFilters] = useState<{
    charger?: string | string[]
    chargerDetails?: string | string[]
    chargerType?: string | string[]
    alert?: string
    type?: string
    priority?: string
    status?: string
    linked?: string
    transaction?: string
    alertScope?: string
    stopReason?: string
  }>({})

  // Key to force table re-render when clearing filters
  const [tableKey, setTableKey] = useState(0)

  // Search state
  const [searchValue, setSearchValue] = useState('')
  
  // Highlighted cell state for risk matrix
  const [, setHighlightedMatrixCell] = useState<{ energyLevel: string, criticality: string } | null>(null)

  // Acknowledge functionality state
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [acknowledgeModalVisible, setAcknowledgeModalVisible] = useState(false)
  const [alertsToAcknowledge, setAlertsToAcknowledge] = useState<any[]>([])

  // Risk matrix data with charger counts - using actual CPIDs from alerts data
  const riskMatrixData = [
    {
      energyLevel: 'H',
      criticality: 'H',
      chargerCount: 15,
      chargers: [
        { stationName: 'Ornate Restaurant Station', cpid: 'CPID001', make: 'Tesla', model: 'Supercharger V3', activeAlerts: 7, chargerType: 'DC' },
        { stationName: 'The Gateway Station', cpid: 'CPID002', make: 'Evgo', model: 'Fast Charger Pro', activeAlerts: 5, chargerType: 'DC' },
        { stationName: 'E Square Mall Station', cpid: 'CPID003', make: 'ABB', model: 'Terra 184', activeAlerts: 6, chargerType: 'DC' }
      ]
    },
    {
      energyLevel: 'H',
      criticality: 'M',
      chargerCount: 14,
      chargers: [
        { stationName: 'M.M Cooks Restaurant', cpid: 'CPID004', make: 'Chargepoint', model: 'Express 250', activeAlerts: 3, chargerType: 'DC' },
        { stationName: 'Metro Station', cpid: 'CPID123', make: 'ABB', model: 'Terra 54', activeAlerts: 2, chargerType: 'AC' },
        { stationName: 'Central Park Station', cpid: 'CPID024', make: 'Tesla', model: 'Supercharger V3', activeAlerts: 1, chargerType: 'DC' }
      ]
    },
    {
      energyLevel: 'H',
      criticality: 'L',
      chargerCount: 9,
      chargers: [
        { stationName: 'City Mall', cpid: 'CPID456', make: 'Delta', model: 'DC Wallbox', activeAlerts: 1, chargerType: 'DC' },
        { stationName: 'Hospital Station', cpid: 'CPID101', make: 'Siemens', model: 'VersiCharge', activeAlerts: 1, chargerType: 'AC' }
      ]
    },
    {
      energyLevel: 'M',
      criticality: 'H',
      chargerCount: 22,
      chargers: [
        { stationName: 'Airport Station', cpid: 'CPID005', make: 'Tesla', model: 'Supercharger V3', activeAlerts: 3, chargerType: 'DC' },
        { stationName: 'Hotel Station', cpid: 'CPID006', make: 'Evgo', model: 'Fast Charger Pro', activeAlerts: 2, chargerType: 'DC' }
      ]
    },
    {
      energyLevel: 'M',
      criticality: 'M',
      chargerCount: 20,
      chargers: [
        { stationName: 'Shopping Center', cpid: 'CPID007', make: 'ABB', model: 'Terra 184', activeAlerts: 3, chargerType: 'DC' },
        { stationName: 'University Station', cpid: 'CPID008', make: 'Delta', model: 'DC Wallbox', activeAlerts: 2, chargerType: 'DC' },
        { stationName: 'University Campus', cpid: 'CPID789', make: 'Chargepoint', model: 'Express 250', activeAlerts: 1, chargerType: 'DC' }
      ]
    },
    {
      energyLevel: 'M',
      criticality: 'L',
      chargerCount: 14,
      chargers: [
        { stationName: 'Park Station', cpid: 'CPID009', make: 'Tritium', model: 'Veefil-PK', activeAlerts: 1, chargerType: 'AC' }
      ]
    },
    {
      energyLevel: 'L',
      criticality: 'H',
      chargerCount: 6,
      chargers: [
        { stationName: 'Downtown Station', cpid: 'CPID010', make: 'ABB', model: 'Terra 54', activeAlerts: 2, chargerType: 'AC' }
      ]
    },
    {
      energyLevel: 'L',
      criticality: 'M',
      chargerCount: 9,
      chargers: [
        { stationName: 'Mall Station', cpid: 'CPID011', make: 'Delta', model: 'DC Wallbox', activeAlerts: 1, chargerType: 'DC' }
      ]
    },
    {
      energyLevel: 'L',
      criticality: 'L',
      chargerCount: 4,
      chargers: [
        { stationName: 'Library Station', cpid: 'CPID012', make: 'Chargepoint', model: 'Express 250', activeAlerts: 0, chargerType: 'DC' }
      ]
    }
  ]

  // Filter risk matrix data based on charger type
  const filteredRiskMatrixData = riskMatrixData.map(cell => {
    if (chargerTypeFilter === null) {
      return cell // Show all chargers when no filter is selected
    }
    
    const filteredChargers = cell.chargers.filter(charger => charger.chargerType === chargerTypeFilter)
    return {
      ...cell,
      chargerCount: filteredChargers.length,
      chargers: filteredChargers
    }
  })

  function getMatrixCellData(energyLevel: string, criticality: string) {
    return filteredRiskMatrixData.find(cell => cell.energyLevel === energyLevel && cell.criticality === criticality)
  }

  // Handle charger type filter toggle
  function handleChargerTypeFilterClick(type: 'AC' | 'DC') {
    if (chargerTypeFilter === type) {
      setChargerTypeFilter(null) // Deselect if already selected
    } else {
      setChargerTypeFilter(type) // Select if not selected
    }
  }

  function handleMatrixCellClick(energyLevel: string, criticality: string) {
    const cellData = getMatrixCellData(energyLevel, criticality)
    if (cellData && cellData.chargerCount > 0) {
      // Set highlighted cell
      setHighlightedMatrixCell({ energyLevel, criticality })
      
      const newFilter = { energyLevel, criticality }
      setMatrixFilter(prev => {
        const exists = prev.some(filter => 
          filter.energyLevel === energyLevel && filter.criticality === criticality
        )
        if (exists) {
          // Remove if already selected (deselect)
          return []
        } else {
          // Replace with single selection (only one cell can be selected)
          return [newFilter]
        }
      })
    }
  }

  function clearMatrixFilter() {
    setMatrixFilter([])
    setHighlightedMatrixCell(null)
  }



  function removeMatrixFilter(index: number) {
    setMatrixFilter(prev => {
      const newFilters = prev.filter((_, i) => i !== index)
      // Clear highlighted cell if no filters remain
      if (newFilters.length === 0) {
        setHighlightedMatrixCell(null)
      }
      return newFilters
    })
  }

  function getGlowColor(energyLevel: string, criticality: string) {
    // Map each cell to its corresponding glow color based on background
    const glowColors: { [key: string]: string } = {
      'H-H': '#ff7875', // Red for H-H (#ffa39e background)
      'H-M': '#ff4d4f', // Darker red for H-M (#ff7875 background)
      'H-L': '#cf1322', // Darkest red for H-L (#ff4d4f background)
      'M-H': '#faad14', // Orange for M-H (#ffd666 background)
      'M-M': '#d48806', // Darker orange for M-M (#faad14 background)
      'M-L': '#ff7875', // Red for M-L (#ff7875 background)
      'L-H': '#52c41a', // Green for L-H (#a7e489 background)
      'L-M': '#faad14', // Orange for L-M (#ffd666 background)
      'L-L': '#ff7875', // Red for L-L (#ffa39e background)
    }
    return glowColors[`${energyLevel}-${criticality}`] || '#ff7875'
  }

  function renderMatrixTooltip(cellData: any, energyLevel: string, criticality: string) {
    if (!cellData) {
      return <div style={{ padding: '8px 0' }}>No chargers in this category</div>
    }

    const energyLabels = { H: 'High', M: 'Medium', L: 'Low' }
    const criticalityLabels = { H: 'High', M: 'Medium', L: 'Low' }

    return (
      <div style={{
        padding: '6px 8px',
        maxWidth: '180px',
        fontFamily: 'IBM Plex Sans, sans-serif'
      }}>
        <div style={{
          fontSize: '13px',
          fontWeight: 600,
          color: '#fff',
          marginBottom: '2px'
        }}>
          {cellData.chargerCount} chargers
        </div>
        <div style={{
          fontSize: '13px',
          color: 'rgba(255,255,255,0.8)'
        }}>
          {energyLabels[energyLevel as keyof typeof energyLabels]} Energy - {criticalityLabels[criticality as keyof typeof criticalityLabels]} Criticality
        </div>
      </div>
    )
  }


  // Configuration form state
  const [configForm, setConfigForm] = useState<{
    alertName: string
    description: string
    criticality: string
    frequency: string
    interval: string
    upgrade: boolean
    mapping: string
    threshold: string
    errors: Record<string, string>
  }>({
    alertName: '',
    description: '',
    criticality: '',
    frequency: '',
    interval: '',
    upgrade: false,
    mapping: '',
    threshold: '',
    errors: {},
  })





  // Core alert state management
  const [alerts, setAlerts] = useState([
    {
      key: '1',
      alertId: '1001',
      charger: {
        station: 'Ornate Restaurant Station',
        make: 'Tesla',
        model: 'Supercharger V3',
        cpid: 'CPID001',
        connectorId: 1,
        serialId: 'TSLA001234567',
        type: 'DC',
        capacity: '250kW',
      },
      received: '2024-06-15T03:09:36',
      alert: 'Charging completed successfully with minor wear',
      type: 'Derived Fault',
      occurrences: 23,
      priority: 'High',
      status: 'Faulted',
      linked: '#136',
      transaction: ['CUST123456789', 'CUST987654321', 'CUST555666777'],
      state: 'active',
      messageStatus: 'Sent',
      workStatus: 'Not Started',
      serialId: '2190192948213221',
      errorCode: 'OCPP_ERR_101',
      configuration: {
        alertName: 'Contactor Wear Alert',
        description: 'Alert for contactor wear detection',
        criticality: 'High',
        frequency: '3',
        interval: '1 hour',
        upgrade: false
      }
    },
    {
      key: '2',
      alertId: '1002',
      charger: {
        station: 'The Gateway Station',
        make: 'Evgo',
        model: 'Fast Charger Pro',
        cpid: 'CPID002',
        connectorId: 2,
        serialId: 'EVGO002345678',
        type: 'DC',
        capacity: '150kW',
      },
      received: '2024-06-27T04:03:18',
      alert: 'Communication timeout and hardware failure',
      type: 'Logged Fault',
      occurrences: 7,
      priority: 'High',
      status: 'Available',
      linked: '#143',
      transaction: ['CUST345678901', 'CUST111222333'],
      state: 'active',
      messageStatus: 'Sent',
      workStatus: 'Not Started',
      serialId: '2190192948213222',
      errorCode: 'OCPP_ERR_202',
      configuration: {
        alertName: 'Charger Offline Alert',
        description: 'Alert when charger goes offline',
        criticality: 'High',
        frequency: '1',
        interval: '30 minutes',
        upgrade: true
      }
    },
    {
      key: '3',
      alertId: '1003',
      charger: {
        station: 'E Square Mall Station',
        make: 'ABB',
        model: 'Terra 184',
        cpid: 'CPID003',
        connectorId: 1,
        serialId: 'ABB003456789',
        type: 'DC',
        capacity: '184kW',
      },
      received: '2024-06-07T06:41:09',
      alert: 'Charging session finished normally',
      type: 'Logged Fault',
      occurrences: 15,
      priority: 'High',
      status: 'Charging',
      linked: '#136',
      transaction: ['CUST567890123', 'CUST444555666', 'CUST777888999', 'CUST000111222'],
      state: 'active',
      messageStatus: 'Sent',
      workStatus: 'Not Started',
      serialId: '2190192948213223',
      errorCode: 'HighTemperature',
      description: 'Charger overheat',
    },
    {
      key: '4',
      alertId: '1004',
      charger: {
        station: 'M.M Cooks Restaurant',
        make: 'Chargepoint',
        model: 'Express 250',
        cpid: 'CPID004',
        connectorId: 1,
        type: 'DC',
        capacity: '250kW',
      },
      received: '2024-06-30T14:15:45',
      alert: 'User stopped charging session',
      type: 'Logged Fault',
      occurrences: 28,
      priority: 'Medium',
      status: 'Unavailable',
      linked: 'None',
      transaction: ['CUST678901234', 'CUST333444555', 'CUST666777888', 'CUST999000111', 'CUST222333444'],
      state: 'promoted',
      messageStatus: 'Delivered',
      workStatus: 'In Progress',
    },
    {
      key: '5',
      alertId: '1005',
      charger: {
        station: 'New Station',
        make: 'Tritium',
        model: 'Veefil-PK',
        cpid: 'CPID005',
        connectorId: 1,
        type: 'DC',
        capacity: '50kW',
      },
      received: '2024-06-30T18:12:45',
      alert: 'Ground fault detected',
      type: 'Logged Fault',
      occurrences: 4,
      priority: 'High',
      status: 'Faulted',
      linked: 'None',
      transaction: ['CUST890123456'],
      state: 'active',
      errorCode: 'PowerSwitchFailure',
      description: 'Contactor or relay fault',
    },
    {
      key: '6',
      alertId: '1006',
      charger: {
        station: 'Downtown Station',
        make: 'Siemens',
        model: 'VersiCharge',
        cpid: 'CPID006',
        connectorId: 1,
        type: 'AC',
        capacity: '22kW',
      },
      received: '2024-06-29T12:30:00',
      alert: 'System maintenance completed',
      type: 'Logged Fault',
      occurrences: 19,
      priority: 'Medium',
      status: 'Available',
      linked: 'None',
      transaction: ['CUST901234567', 'CUST123123123', 'CUST456456456'],
      state: 'active',
      errorCode: 'EVCommunicationError',
      description: 'Communication issue with EV',
    },
    {
      key: '7',
      alertId: '1007',
      charger: {
        station: 'Airport Station',
        make: 'ABB',
        model: 'Terra 184',
        cpid: 'CPID007',
        connectorId: 2,
        type: 'DC',
        capacity: '184kW',
      },
      received: '2024-06-28T09:15:00',
      alert: 'Remote stop command executed',
      type: 'Logged Fault',
      occurrences: 11,
      priority: 'Low',
      status: 'Charging',
      linked: 'None',
      transaction: ['CUST012345678', 'CUST789789789'],
      state: 'active',
      errorCode: 'OverVoltage',
      description: 'Input voltage too high',
    },
    {
      key: '8',
      alertId: '1008',
      charger: {
        station: 'Airport Station',
        make: 'ABB',
        model: 'Terra 184',
        cpid: 'CPID007',
        connectorId: 2,
        type: 'DC',
        capacity: '184kW',
      },
      received: '2024-06-28T10:30:00',
      alert: 'Hardware failure detected',
      type: 'Logged Fault',
      occurrences: 26,
      priority: 'Medium',
      status: 'Unavailable',
      linked: 'None',
      transaction: ['CUST123456789'],
      state: 'active',
    },
    {
      key: '9',
      alertId: '1009',
      charger: {
        station: 'Airport Station',
        make: 'ABB',
        model: 'Terra 184',
        cpid: 'CPID007',
        connectorId: 2,
        type: 'DC',
        capacity: '184kW',
      },
      received: '2024-06-28T11:45:00',
      alert: 'Charger available and ready',
      type: 'Derived Fault',
      occurrences: 17,
      priority: 'High',
      status: 'Available',
      linked: 'None',
      transaction: ['CUST234567890', 'CUST321321321', 'CUST654654654'],
      state: 'active',
      errorCode: 'OverCurrentFailure',
      description: 'Overcurrent detected',
    },
    {
      key: '10',
      alertId: '1010',
      charger: {
        station: 'Shopping Center',
        make: 'Delta',
        model: 'DC Wallbox',
        cpid: 'CPID008',
        connectorId: 1,
        type: 'DC',
        capacity: '60kW',
      },
      received: '2024-06-30T08:22:15',
      alert: 'Unnamed',
      type: 'Logged Fault',
      occurrences: 12,
      priority: 'High',
      status: 'Faulted',
      linked: 'None',
      transaction: ['CUST555666777', 'CUST888999000'],
      state: 'active',
      errorCode: 'GroundFailure',
      description: 'Ground fault detected',
    },
    {
      key: '11',
      alertId: '1011',
      charger: {
        station: 'University Station',
        make: 'Tritium',
        model: 'Veefil-PK',
        cpid: 'CPID009',
        connectorId: 2,
        type: 'DC',
        capacity: '50kW',
      },
      received: '2024-06-29T16:45:30',
      alert: 'OCPP Connection Lost',
      type: 'Logged Fault',
      occurrences: 8,
      priority: 'High',
      status: 'Offline',
      linked: 'None',
      transaction: ['CUST111222333', 'CUST444555666'],
      state: 'active',
      errorCode: 'InternalError',
      description: 'Internal system fault',
    },
    {
      key: '12',
      alertId: '1012',
      charger: {
        station: 'Park Station',
        make: 'ABB',
        model: 'Terra 54',
        cpid: 'CPID010',
        connectorId: 1,
        type: 'DC',
        capacity: '54kW',
      },
      received: '2024-06-30T12:18:45',
      alert: 'Unnamed',
      type: 'Logged Fault',
      occurrences: 5,
      priority: 'Medium',
      status: 'Available',
      linked: 'None',
      transaction: ['CUST777888999'],
      state: 'active',
      errorCode: 'ConnectorLockFailure',
      description: 'Locking mechanism failed',
    },
    {
      key: '13',
      alertId: '1013',
      charger: {
        station: 'Hotel Station',
        make: 'Tesla',
        model: 'Supercharger V3',
        cpid: 'CPID011',
        connectorId: 1,
        type: 'DC',
        capacity: '250kW',
      },
      received: '2024-06-28T14:33:20',
      alert: 'OCPP Heartbeat Timeout',
      type: 'Derived Fault',
      occurrences: 22,
      priority: 'High',
      status: 'Faulted',
      linked: 'None',
      transaction: ['CUST000111222', 'CUST333444555', 'CUST666777888'],
      state: 'active',
    },
    {
      key: '14',
      alertId: '1014',
      charger: {
        station: 'Mall Station',
        make: 'Evgo',
        model: 'Fast Charger Pro',
        cpid: 'CPID012',
        connectorId: 2,
        type: 'DC',
        capacity: '150kW',
      },
      received: '2024-06-30T09:55:10',
      alert: 'Unnamed',
      type: 'Logged Fault',
      occurrences: 3,
      priority: 'Low',
      status: 'Available',
      linked: 'None',
      transaction: ['CUST999000111'],
      state: 'active',
      errorCode: '100843',
    },
    {
      key: '15',
      alertId: '1015',
      charger: {
        station: 'Office Complex',
        make: 'Chargepoint',
        model: 'Express 250',
        cpid: 'CPID013',
        connectorId: 1,
        type: 'DC',
        capacity: '250kW',
      },
      received: '2024-06-29T11:27:35',
      alert: 'OCPP Message Queue Full',
      type: 'Logged Fault',
      occurrences: 15,
      priority: 'Medium',
      status: 'Charging',
      linked: 'None',
      transaction: ['CUST222333444', 'CUST555666777', 'CUST888999000'],
      state: 'active',
      errorCode: '100844',
    },
    {
      key: '16',
      alertId: '1016',
      charger: {
        station: 'Residential Complex',
        make: 'Delta',
        model: 'DC Wallbox',
        cpid: 'CPID014',
        connectorId: 1,
        type: 'DC',
        capacity: '60kW',
      },
      received: '2024-06-30T07:14:22',
      alert: 'OCPP Authentication Failed',
      type: 'Derived Fault',
      occurrences: 9,
      priority: 'High',
      status: 'Faulted',
      linked: 'None',
      transaction: ['CUST111222333'],
      state: 'active',
    },
    {
      key: '17',
      alertId: '1017',
      charger: {
        station: 'Gas Station',
        make: 'Siemens',
        model: 'VersiCharge',
        cpid: 'CPID015',
        connectorId: 2,
        type: 'AC',
        capacity: '22kW',
      },
      received: '2024-06-28T13:42:18',
      alert: 'Unnamed',
      type: 'Logged Fault',
      occurrences: 7,
      priority: 'Medium',
      status: 'Available',
      linked: 'None',
      transaction: ['CUST444555666', 'CUST777888999'],
      state: 'active',
      errorCode: '100845',
    },
    {
      key: '18',
      alertId: '1018',
      charger: {
        station: 'Restaurant Station',
        make: 'ABB',
        model: 'Terra 184',
        cpid: 'CPID016',
        connectorId: 1,
        type: 'DC',
        capacity: '184kW',
      },
      received: '2024-06-30T15:08:45',
      alert: 'OCPP Firmware Update Failed',
      type: 'Logged Fault',
      occurrences: 11,
      priority: 'Medium',
      status: 'Unavailable',
      linked: 'None',
      transaction: ['CUST000111222'],
      state: 'active',
      errorCode: '100846',
    },
    {
      key: '19',
      alertId: '1019',
      charger: {
        station: 'Cinema Station',
        make: 'Tritium',
        model: 'Veefil-PK',
        cpid: 'CPID017',
        connectorId: 1,
        type: 'DC',
        capacity: '50kW',
      },
      received: '2024-06-29T19:33:12',
      alert: 'OCPP Transaction Start Failed',
      type: 'Derived Fault',
      occurrences: 18,
      priority: 'High',
      status: 'Available',
      linked: 'None',
      transaction: ['CUST333444555', 'CUST666777888', 'CUST999000111'],
      state: 'active',
    },
    {
      key: '20',
      alertId: '1020',
      charger: {
        station: 'Library Station',
        make: 'Tesla',
        model: 'Supercharger V3',
        cpid: 'CPID018',
        connectorId: 2,
        type: 'DC',
        capacity: '250kW',
      },
      received: '2024-06-30T10:25:30',
      alert: 'Unnamed',
      type: 'Logged Fault',
      occurrences: 6,
      priority: 'Low',
      status: 'Available',
      linked: 'None',
      transaction: ['CUST222333444'],
      state: 'active',
      errorCode: '100847',
    },
    {
      key: '21',
      alertId: '1021',
      charger: {
        station: 'Suburban Station',
        make: 'ABB',
        model: 'Terra 54',
        cpid: 'CPID019',
        connectorId: 1,
        type: 'DC',
        capacity: '54kW',
      },
      received: '2024-06-30T08:15:45',
      alert: 'Communication timeout',
      type: 'Logged Fault',
      occurrences: 12,
      priority: 'Medium',
      status: 'Available',
      linked: 'None',
      transaction: [],
      state: 'active',
      errorCode: '100848',
    },
    {
      key: '22',
      alertId: '1022',
      charger: {
        station: 'Highway Rest Stop',
        make: 'Delta',
        model: 'DC Wallbox',
        cpid: 'CPID020',
        connectorId: 2,
        type: 'DC',
        capacity: '60kW',
      },
      received: '2024-06-29T22:30:15',
      alert: 'Power supply fluctuation',
      type: 'Derived Fault',
      occurrences: 8,
      priority: 'High',
      status: 'Faulted',
      linked: 'None',
      transaction: ['-'],
      state: 'active',
    },
    {
      key: '23',
      alertId: '1023',
      charger: {
        station: 'Community Center',
        make: 'Chargepoint',
        model: 'Express 250',
        cpid: 'CPID021',
        connectorId: 1,
        type: 'DC',
        capacity: '250kW',
      },
      received: '2024-06-30T11:45:20',
      alert: 'Temperature sensor failure',
      type: 'Logged Fault',
      occurrences: 15,
      priority: 'Medium',
      status: 'Unavailable',
      linked: 'None',
      transaction: null,
      state: 'active',
      errorCode: '100849',
    },
    {
      key: '24',
      alertId: '1024',
      charger: {
        station: 'Industrial Park',
        make: 'Siemens',
        model: 'VersiCharge',
        cpid: 'CPID022',
        connectorId: 1,
        type: 'AC',
        capacity: '22kW',
      },
      received: '2024-06-28T16:20:30',
      alert: 'OCPP connection lost',
      type: 'Derived Fault',
      occurrences: 21,
      priority: 'High',
      status: 'Offline',
      linked: 'None',
      transaction: undefined,
      state: 'promoted',
    },
    {
      key: '25',
      alertId: '1025',
      charger: {
        station: 'Shopping Complex',
        make: 'Tritium',
        model: 'Veefil-PK',
        cpid: 'CPID023',
        connectorId: 2,
        type: 'DC',
        capacity: '50kW',
      },
      received: '2024-06-30T09:10:45',
      alert: 'Ground fault detection',
      type: 'Logged Fault',
      occurrences: 5,
      priority: 'Low',
      status: 'Available',
      linked: 'None',
      transaction: [],
      state: 'active',
      errorCode: '100850',
    },
    {
      key: '26',
      alertId: '1026',
      charger: {
        station: 'Central Park Station',
        make: 'Tesla',
        model: 'Supercharger V3',
        cpid: 'CPID024',
        connectorId: 1,
        serialId: 'TSLA002345678',
        type: 'DC',
        capacity: '250kW',
      },
      received: '2024-06-30T14:22:30',
      alert: 'Failed charging attempt (No error)',
      type: 'Logged Fault',
      occurrences: 8,
      priority: 'Medium',
      status: 'Available',
      linked: 'None',
      transaction: ['CUST111222333', 'CUST444555666'],
      state: 'active',
      errorCode: 'CHARGING_FAILED_NO_ERROR',
    },
    {
      key: '27',
      alertId: '1027',
      charger: {
        station: 'Metro Station',
        make: 'ABB',
        model: 'Terra 54',
        cpid: 'CPID123',
        connectorId: 2,
        serialId: 'ABB004567890',
        type: 'DC',
        capacity: '54kW',
      },
      received: '2024-06-30T16:45:15',
      alert: 'Failed charging attempt (No error)',
      type: 'Logged Fault',
      occurrences: 12,
      priority: 'High',
      status: 'Faulted',
      linked: 'None',
      transaction: ['CUST777888999', 'CUST000111222', 'CUST333444555'],
      state: 'active',
      errorCode: 'CHARGING_FAILED_NO_ERROR',
    },
    {
      key: '28',
      alertId: '1028',
      charger: {
        station: 'City Mall',
        make: 'Delta',
        model: 'DC Wallbox',
        cpid: 'CPID456',
        connectorId: 1,
        serialId: 'DELTA005678901',
        type: 'DC',
        capacity: '60kW',
      },
      received: '2024-06-30T11:30:45',
      alert: 'Failed charging attempt (No error)',
      type: 'Derived Fault',
      occurrences: 6,
      priority: 'Medium',
      status: 'Available',
      linked: 'None',
      transaction: ['CUST666777888'],
      state: 'active',
      errorCode: 'CHARGING_FAILED_NO_ERROR',
    },
    {
      key: '29',
      alertId: '1029',
      charger: {
        station: 'University Campus',
        make: 'Chargepoint',
        model: 'Express 250',
        cpid: 'CPID789',
        connectorId: 1,
        serialId: 'CHRG006789012',
        type: 'DC',
        capacity: '250kW',
      },
      received: '2024-06-30T13:15:20',
      alert: 'Failed charging attempt (No error)',
      type: 'Logged Fault',
      occurrences: 15,
      priority: 'High',
      status: 'Unavailable',
      linked: 'None',
      transaction: ['CUST999000111', 'CUST222333444', 'CUST555666777', 'CUST888999000'],
      state: 'active',
      errorCode: 'CHARGING_FAILED_NO_ERROR',
    },
    {
      key: '30',
      alertId: '1030',
      charger: {
        station: 'Hospital Station',
        make: 'Siemens',
        model: 'VersiCharge',
        cpid: 'CPID101',
        connectorId: 2,
        serialId: 'SIEM007890123',
        type: 'AC',
        capacity: '22kW',
      },
      received: '2024-06-30T10:05:55',
      alert: 'Failed charging attempt (No error)',
      type: 'Logged Fault',
      occurrences: 9,
      priority: 'Medium',
      status: 'Available',
      linked: 'None',
      transaction: ['CUST111222333', 'CUST444555666'],
      state: 'active',
      errorCode: 'CHARGING_FAILED_NO_ERROR',
    },
    {
      key: '31',
      alertId: '1031',
      charger: {
        station: 'Downtown Station',
        make: 'ABB',
        model: 'Terra 54',
        cpid: 'CPID010',
        connectorId: 1,
        serialId: 'ABB010123456',
        type: 'DC',
        capacity: '54kW',
      },
      received: '2024-06-30T14:30:15',
      alert: 'Charging session completed successfully',
      type: 'Logged Fault',
      occurrences: 3,
      priority: 'Low',
      status: 'Available',
      linked: 'None',
      transaction: ['CUST123456789', 'CUST987654321'],
      state: 'active',
      errorCode: 'CHARGING_COMPLETED',
    },
    {
      key: '32',
      alertId: '1032',
      charger: {
        station: 'Airport Station',
        make: 'Tesla',
        model: 'Supercharger V3',
        cpid: 'CPID005',
        connectorId: 2,
        serialId: 'TSLA005234567',
        type: 'DC',
        capacity: '250kW',
      },
      received: '2024-06-30T15:45:30',
      alert: 'User stopped charging session',
      type: 'Derived Fault',
      occurrences: 1,
      priority: 'Low',
      status: 'Available',
      linked: 'None',
      transaction: ['CUST555666777'],
      state: 'active',
      errorCode: 'USER_STOPPED',
    },
    {
      key: '33',
      alertId: '1033',
      charger: {
        station: 'Shopping Center',
        make: 'ABB',
        model: 'Terra 184',
        cpid: 'CPID007',
        connectorId: 1,
        serialId: 'ABB007345678',
        type: 'DC',
        capacity: '184kW',
      },
      received: '2024-06-30T16:20:45',
      alert: 'Remote stop command executed',
      type: 'Logged Fault',
      occurrences: 2,
      priority: 'Low',
      status: 'Available',
      linked: 'None',
      transaction: ['CUST888999000'],
      state: 'active',
      errorCode: 'REMOTE_STOP',
    },
    {
      key: '34',
      alertId: '1034',
      charger: {
        station: 'University Station',
        make: 'Delta',
        model: 'DC Wallbox',
        cpid: 'CPID008',
        connectorId: 2,
        serialId: 'DELTA008456789',
        type: 'DC',
        capacity: '60kW',
      },
      received: '2024-06-30T17:10:20',
      alert: 'Charging session finished normally',
      type: 'Derived Fault',
      occurrences: 5,
      priority: 'Low',
      status: 'Available',
      linked: 'None',
      transaction: ['CUST111222333', 'CUST444555666'],
      state: 'active',
      errorCode: 'NORMAL_FINISH',
    },
    {
      key: '35',
      alertId: '1035',
      charger: {
        station: 'Hotel Station',
        make: 'Evgo',
        model: 'Fast Charger Pro',
        cpid: 'CPID006',
        connectorId: 1,
        serialId: 'EVGO006567890',
        type: 'DC',
        capacity: '150kW',
      },
      received: '2024-06-30T18:05:10',
      alert: 'Charger available and ready',
      type: 'Logged Fault',
      occurrences: 8,
      priority: 'Low',
      status: 'Available',
      linked: 'None',
      transaction: [],
      state: 'active',
      errorCode: 'AVAILABLE_READY',
    },
    // Sample acknowledged alerts
    {
      key: '36',
      alertId: '1036',
      charger: {
        station: 'Metro Station',
        make: 'ABB',
        model: 'Terra 54',
        cpid: 'CPID123',
        connectorId: 1,
        serialId: 'ABB123456789',
        type: 'AC',
        capacity: '22kW',
      },
      received: '2024-06-25T10:30:00',
      alert: 'Temperature sensor failure',
      type: 'Logged Fault',
      occurrences: 5,
      priority: 'High',
      status: 'Faulted',
      linked: 'None',
      transaction: ['CUST111222333'],
      state: 'acknowledged',
      errorCode: 'TEMP_SENSOR_FAIL',
    },
    {
      key: '37',
      alertId: '1037',
      charger: {
        station: 'City Mall',
        make: 'Delta',
        model: 'DC Wallbox',
        cpid: 'CPID456',
        connectorId: 2,
        serialId: 'DELTA456789012',
        type: 'DC',
        capacity: '60kW',
      },
      received: '2024-06-26T14:15:30',
      alert: 'Communication timeout',
      type: 'Derived Fault',
      occurrences: 3,
      priority: 'Medium',
      status: 'Unavailable',
      linked: 'None',
      transaction: ['CUST444555666'],
      state: 'acknowledged',
      errorCode: 'COMM_TIMEOUT',
    },
    {
      key: '38',
      alertId: '1038',
      charger: {
        station: 'Airport Station',
        make: 'Tesla',
        model: 'Supercharger V3',
        cpid: 'CPID005',
        connectorId: 1,
        serialId: 'TESLA005123456',
        type: 'DC',
        capacity: '250kW',
      },
      received: '2024-06-27T09:45:15',
      alert: 'Ground fault detected',
      type: 'Logged Fault',
      occurrences: 2,
      priority: 'High',
      status: 'Faulted',
      linked: 'None',
      transaction: ['CUST777888999'],
      state: 'acknowledged',
      errorCode: 'GROUND_FAULT',
    },
    {
      key: '39',
      alertId: '1039',
      charger: {
        station: 'Shopping Center',
        make: 'ABB',
        model: 'Terra 54',
        cpid: 'CPID789',
        connectorId: 2,
        serialId: 'ABB789654321',
        type: 'AC',
        capacity: '50kW',
      },
      received: '2024-06-26T14:20:30',
      alert: 'Communication timeout',
      type: 'Derived Fault',
      occurrences: 4,
      priority: 'Medium',
      status: 'Unavailable',
      linked: 'None',
      transaction: ['CUST123456789'],
      state: 'acknowledged',
      errorCode: 'COMM_TIMEOUT',
    },
    {
      key: '40',
      alertId: '1040',
      charger: {
        station: 'Office Complex',
        make: 'ChargePoint',
        model: 'Express 250',
        cpid: 'CPID321',
        connectorId: 1,
        serialId: 'CP321987654',
        type: 'DC',
        capacity: '62.5kW',
      },
      received: '2024-06-26T09:15:45',
      alert: 'Power delivery fluctuation',
      type: 'Logged Fault',
      occurrences: 1,
      priority: 'Low',
      status: 'Warning',
      linked: 'None',
      transaction: ['CUST987654321'],
      state: 'acknowledged',
      errorCode: 'POWER_FLUCTUATION',
    },
    {
      key: '41',
      alertId: '1041',
      charger: {
        station: 'Hospital Station',
        make: 'Tritium',
        model: 'Veefil-PK',
        cpid: 'CPID654',
        connectorId: 1,
        serialId: 'TRIT654123789',
        type: 'DC',
        capacity: '50kW',
      },
      received: '2024-06-25T16:45:20',
      alert: 'High temperature warning',
      type: 'Derived Fault',
      occurrences: 3,
      priority: 'High',
      status: 'Warning',
      linked: 'None',
      transaction: ['CUST456789123'],
      state: 'acknowledged',
      errorCode: 'HIGH_TEMP',
    },
    {
      key: '42',
      alertId: '1042',
      charger: {
        station: 'University Campus',
        make: 'Delta',
        model: 'DC Wallbox',
        cpid: 'CPID987',
        connectorId: 2,
        serialId: 'DELTA987456123',
        type: 'DC',
        capacity: '25kW',
      },
      received: '2024-06-25T11:30:10',
      alert: 'Contactor wear detected',
      type: 'Logged Fault',
      occurrences: 6,
      priority: 'Medium',
      status: 'Faulted',
      linked: 'None',
      transaction: ['CUST789123456'],
      state: 'acknowledged',
      errorCode: 'CONTACTOR_WEAR',
    },
    {
      key: '43',
      alertId: '1043',
      charger: {
        station: 'Residential Complex',
        make: 'Schneider Electric',
        model: 'EVLink',
        cpid: 'CPID147',
        connectorId: 1,
        serialId: 'SCH147258369',
        type: 'AC',
        capacity: '22kW',
      },
      received: '2024-06-24T08:20:35',
      alert: 'Charger offline',
      type: 'Derived Fault',
      occurrences: 2,
      priority: 'High',
      status: 'Offline',
      linked: 'None',
      transaction: ['CUST321654987'],
      state: 'acknowledged',
      errorCode: 'CHARGER_OFFLINE',
    },
    {
      key: '44',
      alertId: '1044',
      charger: {
        station: 'Gas Station',
        make: 'EVBox',
        model: 'Elvi',
        cpid: 'CPID258',
        connectorId: 1,
        serialId: 'EVB258369147',
        type: 'DC',
        capacity: '50kW',
      },
      received: '2024-06-24T15:10:25',
      alert: 'Payment system error',
      type: 'Logged Fault',
      occurrences: 1,
      priority: 'Low',
      status: 'Warning',
      linked: 'None',
      transaction: ['CUST654987321'],
      state: 'acknowledged',
      errorCode: 'PAYMENT_ERROR',
    },
    {
      key: '45',
      alertId: '1045',
      charger: {
        station: 'Restaurant Plaza',
        make: 'Alfen',
        model: 'Eve Single Pro-line',
        cpid: 'CPID369',
        connectorId: 1,
        serialId: 'ALF369147258',
        type: 'AC',
        capacity: '22kW',
      },
      received: '2024-06-23T12:45:40',
      alert: 'Cable management fault',
      type: 'Derived Fault',
      occurrences: 4,
      priority: 'Medium',
      status: 'Faulted',
      linked: 'None',
      transaction: ['CUST987321654'],
      state: 'acknowledged',
      errorCode: 'CABLE_FAULT',
    },
    {
      key: '46',
      alertId: '1046',
      charger: {
        station: 'Parking Garage',
        make: 'Kempower',
        model: 'S-Series',
        cpid: 'CPID741',
        connectorId: 1,
        serialId: 'KEMP741852963',
        type: 'DC',
        capacity: '75kW',
      },
      received: '2024-06-23T07:30:15',
      alert: 'Insulation resistance low',
      type: 'Logged Fault',
      occurrences: 2,
      priority: 'High',
      status: 'Faulted',
      linked: 'None',
      transaction: ['CUST147258369'],
      state: 'acknowledged',
      errorCode: 'INSULATION_FAULT',
    },
    {
      key: '47',
      alertId: '1047',
      charger: {
        station: 'Hotel Complex',
        make: 'Wallbox',
        model: 'Pulsar Plus',
        cpid: 'CPID852',
        connectorId: 1,
        serialId: 'WALL852963741',
        type: 'AC',
        capacity: '11kW',
      },
      received: '2024-06-22T18:20:50',
      alert: 'RFID reader malfunction',
      type: 'Derived Fault',
      occurrences: 3,
      priority: 'Low',
      status: 'Warning',
      linked: 'None',
      transaction: ['CUST258369147'],
      state: 'acknowledged',
      errorCode: 'RFID_ERROR',
    },
    {
      key: '48',
      alertId: '1048',
      charger: {
        station: 'Sports Complex',
        make: 'Pod Point',
        model: 'Solo 3',
        cpid: 'CPID963',
        connectorId: 1,
        serialId: 'POD963741852',
        type: 'AC',
        capacity: '7.4kW',
      },
      received: '2024-06-22T13:15:30',
      alert: 'Emergency stop activated',
      type: 'Logged Fault',
      occurrences: 1,
      priority: 'High',
      status: 'Faulted',
      linked: 'None',
      transaction: ['CUST369147258'],
      state: 'acknowledged',
      errorCode: 'EMERGENCY_STOP',
    },
    {
      key: '49',
      alertId: '1049',
      charger: {
        station: 'Community Center',
        make: 'Zaptec',
        model: 'Go',
        cpid: 'CPID159',
        connectorId: 1,
        serialId: 'ZAP159753486',
        type: 'AC',
        capacity: '22kW',
      },
      received: '2024-06-21T10:45:25',
      alert: 'DC isolation fault',
      type: 'Derived Fault',
      occurrences: 5,
      priority: 'High',
      status: 'Faulted',
      linked: 'None',
      transaction: ['CUST741852963'],
      state: 'acknowledged',
      errorCode: 'DC_ISOLATION_FAULT',
    },
    {
      key: '50',
      alertId: '1050',
      charger: {
        station: 'Business District',
        make: 'Garage',
        model: 'G-Station',
        cpid: 'CPID357',
        connectorId: 1,
        serialId: 'GAR357159486',
        type: 'DC',
        capacity: '50kW',
      },
      received: '2024-06-21T16:30:40',
      alert: 'Network connectivity issue',
      type: 'Logged Fault',
      occurrences: 2,
      priority: 'Medium',
      status: 'Warning',
      linked: 'None',
      transaction: ['CUST852963741'],
      state: 'acknowledged',
      errorCode: 'NETWORK_ERROR',
    },
  ])




  // Build tree data for charging station filter
  const chargingStationTreeData = useMemo(() => {
    const stationMap = new Map()

    alerts.forEach(alert => {
      const station = alert.charger.station
      const cpid = alert.charger.cpid
      const connectorId = alert.charger.connectorId
      const connectorKey = `${cpid}_${connectorId}`

      if (!stationMap.has(station)) {
        stationMap.set(station, {
          text: station,
          value: station,
          children: new Map()
        })
      }

      const stationNode = stationMap.get(station)

      if (!stationNode.children.has(cpid)) {
        stationNode.children.set(cpid, {
          text: cpid,
          value: `${station}-${cpid}`,
          children: []
        })
      }

      const cpidNode = stationNode.children.get(cpid)
      const existingConnector = cpidNode.children.find((child: any) => child.value === connectorKey)

      if (!existingConnector) {
        cpidNode.children.push({
          text: connectorId.toString(),
          value: connectorKey
        })
      }
    })

    // Convert Map to array format and ensure tree is collapsed by default
    const result = Array.from(stationMap.values()).map(station => ({
      ...station,
      children: Array.from(station.children.values()).map((cpidNode: any) => ({
        ...cpidNode,
        children: cpidNode.children || []
      }))
    }))

    return result
  }, [alerts])

  // Build tree data for charger details filter
  const chargerDetailsTreeData = useMemo(() => {
    const makeMap = new Map()

    alerts.forEach(alert => {
      const make = alert.charger.make
      const model = alert.charger.model
      const makeModelKey = `${make}_${model}`

      if (!makeMap.has(make)) {
        makeMap.set(make, {
          text: make,
          value: make,
          children: new Map()
        })
      }

      const makeNode = makeMap.get(make)

      if (!makeNode.children.has(model)) {
        makeNode.children.set(model, {
          text: model,
          value: makeModelKey
        })
      }
    })

    // Convert Map to array format
    const result = Array.from(makeMap.values()).map(make => ({
      ...make,
      children: Array.from(make.children.values())
    }))

    return result
  }, [alerts])

  // Build tree data for charger type filter
  const chargerTypeTreeData = useMemo(() => {
    const typeMap = new Map()

    alerts.forEach(alert => {
      const type = alert.charger.type
      const capacity = alert.charger.capacity
      const typeCapacityKey = `${type}_${capacity}`

      if (!typeMap.has(type)) {
        typeMap.set(type, {
          text: type,
          value: type,
          children: new Map()
        })
      }

      const typeNode = typeMap.get(type)

      if (!typeNode.children.has(capacity)) {
        typeNode.children.set(capacity, {
          text: capacity,
          value: typeCapacityKey
        })
      }
    })

    // Convert Map to array format
    const result = Array.from(typeMap.values()).map(type => ({
      ...type,
      children: Array.from(type.children.values())
    }))

    return result
  }, [alerts])

  // Clear filters
  function clearFilters() {
    setPriorityFilter(null)
    setStatusFilter(null)
    setChartFilter(null)
    setHeaderDateFilter('today')
    setTableFilters({})
    setMatrixFilter([])
    setSearchValue('')

    // Force table re-render to clear internal filters
    setTableKey(prev => prev + 1)
  }

  // Search function
  function handleSearch(value: string) {
    setSearchValue(value)
  }

  // Acknowledge functionality
  const handleAcknowledge = (alertKeys: React.Key[]) => {
    const alertsToAck = alerts.filter(alert => alertKeys.includes(alert.key))
    setAlertsToAcknowledge(alertsToAck)
    setAcknowledgeModalVisible(true)
  }

  // Create Work functionality
  const handleCreateWork = (alertKeys: React.Key[]) => {
    // Create work for multiple alerts and move them to acknowledged state
    setAlerts(prev => 
      prev.map(alert => 
        alertKeys.includes(alert.key)
          ? { ...alert, state: 'acknowledged' }
          : alert
      )
    )
    
    // Clear selections
    setSelectedRowKeys([])
    
    // Show success message
    const count = alertKeys.length
    message.success(`Work created successfully for ${count} alert${count > 1 ? 's' : ''}.`)
  }

  const confirmAcknowledge = () => {
    // Update alert states from active to acknowledged
    setAlerts(prevAlerts => 
      prevAlerts.map(alert => 
        alertsToAcknowledge.some(ackAlert => ackAlert.key === alert.key)
          ? { ...alert, state: 'acknowledged' }
          : alert
      )
    )
    
    // Clear selections
    setSelectedRowKeys([])
    setAcknowledgeModalVisible(false)
    setAlertsToAcknowledge([])
    
    // Show success message
    const count = alertsToAcknowledge.length
    message.success(`Selected alert${count > 1 ? 's' : ''} acknowledged successfully.`)
  }

  const handlePromote = (alertKeys: React.Key[]) => {
    // Update alert states from acknowledged to active
    setAlerts(prevAlerts => 
      prevAlerts.map(alert => 
        alertKeys.includes(alert.key) && alert.state === 'acknowledged'
          ? { ...alert, state: 'active' }
          : alert
      )
    )
    
    // Clear selections
    setSelectedRowKeys([])
    
    // Show success message
    const count = alertKeys.length
    message.success(`Selected alert${count > 1 ? 's' : ''} promoted successfully.`)
  }

  // Handle table filter changes
  function handleTableFilterChange(filters: any) {
    const newTableFilters: any = {}

    // Convert Ant Design filter format to our format
    Object.keys(filters).forEach(key => {
      if (filters[key] && filters[key].length > 0) {
        if (key === 'transaction') {
          // Handle transaction filter specially
          newTableFilters[key] = filters[key][0]
        } else if (key === 'station') {
          // Handle tree filter - preserve array format for multiple selections
          newTableFilters.charger = filters[key]
        } else if (key === 'charger') {
          // Handle charger details tree filter - preserve array format for multiple selections
          newTableFilters.chargerDetails = filters[key]
        } else if (key === 'chargerType') {
          // Handle charger type tree filter - preserve array format for multiple selections
          newTableFilters.chargerType = filters[key]
        } else {
          newTableFilters[key] = filters[key][0]
        }
      }
    })

    setTableFilters(newTableFilters)
  }





  // Tab filtering with additional filters
  const filteredAlerts = alerts.filter((a: any) => {
    // First, ensure the alert object is valid and complete
    if (!a || !a.key || !a.alertId || !a.charger || !a.charger.station) {
      return false
    }

    // Exclude unnamed alerts
    const alertText = a.alert || a.alertId
    if (alertText && alertText.toLowerCase().includes('unnamed')) {
      return false
    }

    const matchesTab = a.state === activeTab
    const matchesPriority = !priorityFilter || a.priority.toLowerCase() === priorityFilter
    const matchesStatus = !statusFilter || a.state === statusFilter
    const matchesChartFilter = !chartFilter || a.state === chartFilter

    // Matrix filtering - check if alert's charger is in any of the selected matrix cells
    const matchesMatrixFilter = matrixFilter.length === 0 || (() => {
      return matrixFilter.some(filter => {
        const cellData = getMatrixCellData(filter.energyLevel, filter.criticality)
        if (!cellData) return false
        return cellData.chargers.some(charger => charger.cpid === a.charger.cpid)
      })
    })()

    // Table column filters
    const matchesChargerFilter = !tableFilters.charger || (() => {
      const selectedValues = Array.isArray(tableFilters.charger) ? tableFilters.charger : [tableFilters.charger]

      return selectedValues.some(selectedValue => {
        // Handle different levels of the tree filter
        if (selectedValue === a.charger.station) {
          // Station level - match any charger in this station
          return true
        } else if (selectedValue.includes('-') && selectedValue.startsWith(a.charger.station)) {
          // Charger ID level - match specific charger ID in this station
          const cpid = selectedValue.split('-')[1]
          return a.charger.cpid === cpid
        } else if (selectedValue.includes('_')) {
          // Connector level - match specific connector
          const [cpid, connectorId] = selectedValue.split('_')
          return a.charger.cpid === cpid && a.charger.connectorId.toString() === connectorId
        }
        return false
      })
    })()

    // Charger Details filter
    const matchesChargerDetailsFilter = !tableFilters.chargerDetails || (() => {
      const selectedValues = Array.isArray(tableFilters.chargerDetails) ? tableFilters.chargerDetails : [tableFilters.chargerDetails]

      return selectedValues.some(selectedValue => {
        if (selectedValue === a.charger.make) {
          // Make level - match any model from this make
          return true
        } else if (selectedValue.includes('_')) {
          // Model level - match specific make and model
          const [make, model] = selectedValue.split('_')
          return a.charger.make === make && a.charger.model === model
        }
        return false
      })
    })()

    // Charger Type filter
    const matchesChargerTypeFilter = !tableFilters.chargerType || (() => {
      const selectedValues = Array.isArray(tableFilters.chargerType) ? tableFilters.chargerType : [tableFilters.chargerType]

      return selectedValues.some(selectedValue => {
        if (selectedValue === a.charger.type) {
          // Type level - match any capacity from this type
          return true
        } else if (selectedValue.includes('_')) {
          // Capacity level - match specific type and capacity
          const [type, capacity] = selectedValue.split('_')
          return a.charger.type === type && a.charger.capacity === capacity
        }
        return false
      })
    })()

    const matchesAlertFilter = !tableFilters.alert || (a.alert || a.alertId) === tableFilters.alert
    const matchesTypeFilter = !tableFilters.type || a.type === tableFilters.type
    const matchesPriorityFilter = !tableFilters.priority || getPriority(a) === tableFilters.priority
    // Status filter removed since there's no Status column in the table
    const matchesLinkedFilter = !tableFilters.linked || getLinkedAlert(a) === tableFilters.linked

    // Transaction filter
    const matchesTransactionFilter = !tableFilters.transaction || (() => {
      const transactions = Array.isArray(a.transaction) ? a.transaction : [a.transaction]
      const transactionCount = transactions.length > 0 && transactions[0] !== '-' ? transactions.length : 0

      if (tableFilters.transaction === '0') {
        return transactionCount === 0
      } else if (tableFilters.transaction === '1') {
        return transactionCount === 1
      } else if (tableFilters.transaction === '2') {
        return transactionCount === 2
      } else if (tableFilters.transaction === '3') {
        return transactionCount === 3
      } else if (tableFilters.transaction === '4') {
        return transactionCount === 4
      } else if (tableFilters.transaction === '5') {
        return transactionCount === 5
      } else if (tableFilters.transaction === '6+') {
        return transactionCount >= 6
      }
      return true
    })()

    // Alert Scope filter
    const matchesAlertScopeFilter = !tableFilters.alertScope || (() => {
      const transactions = Array.isArray(a.transaction) ? a.transaction : [a.transaction]
      const hasValidTransactions = transactions.length > 0 && transactions[0] !== '-' && transactions[0] !== null && transactions[0] !== undefined

      const scope = hasValidTransactions ? 'session' : 'non-session'
      return scope === tableFilters.alertScope
    })()

    // Stop Reason filter
    const matchesStopReasonFilter = !tableFilters.stopReason || (() => {
      const alertText = a.alert || '';

      const isPositive = alertText && (
        alertText.toLowerCase().includes('completed') ||
        alertText.toLowerCase().includes('success') ||
        alertText.toLowerCase().includes('finished') ||
        alertText.toLowerCase().includes('normal') ||
        alertText.toLowerCase().includes('available') ||
        alertText.toLowerCase().includes('ready') ||
        alertText.toLowerCase().includes('user') ||
        alertText.toLowerCase().includes('remote')
      );

      const isNegative = alertText && (
        alertText.toLowerCase().includes('failed') ||
        alertText.toLowerCase().includes('error') ||
        alertText.toLowerCase().includes('fault') ||
        alertText.toLowerCase().includes('offline') ||
        alertText.toLowerCase().includes('timeout') ||
        alertText.toLowerCase().includes('lost') ||
        alertText.toLowerCase().includes('wear') ||
        alertText.toLowerCase().includes('fluctuation') ||
        alertText.toLowerCase().includes('overheat') ||
        alertText.toLowerCase().includes('overcurrent') ||
        alertText.toLowerCase().includes('ground') ||
        alertText.toLowerCase().includes('voltage') ||
        alertText.toLowerCase().includes('temperature') ||
        alertText.toLowerCase().includes('communication') ||
        alertText.toLowerCase().includes('emergency') ||
        alertText.toLowerCase().includes('power') ||
        alertText.toLowerCase().includes('hardware')
      );

      let reason = 'none';
      if (isPositive && isNegative) {
        reason = 'mixed';
      } else if (isPositive) {
        reason = 'positive';
      } else if (isNegative) {
        reason = 'negative';
      }

      return reason === tableFilters.stopReason;
    })()

    // Search filter
    const matchesSearch = !searchValue || (() => {
      const searchLower = searchValue.toLowerCase()
      return (
        a.charger.station.toLowerCase().includes(searchLower) ||
        a.charger.cpid.toLowerCase().includes(searchLower) ||
        a.charger.make.toLowerCase().includes(searchLower) ||
        a.charger.model.toLowerCase().includes(searchLower) ||
        (a.alert || a.alertId).toLowerCase().includes(searchLower) ||
        (a.errorCode || '').toLowerCase().includes(searchLower) ||
        (Array.isArray(a.transaction) ? a.transaction.join(' ') : a.transaction || '').toLowerCase().includes(searchLower)
      )
    })()

    return matchesTab && matchesPriority && matchesStatus && matchesChartFilter && matchesMatrixFilter &&
      matchesChargerFilter && matchesChargerDetailsFilter && matchesChargerTypeFilter && matchesAlertFilter && matchesTypeFilter && matchesPriorityFilter &&
      matchesLinkedFilter && matchesTransactionFilter && matchesAlertScopeFilter && matchesStopReasonFilter && matchesSearch
  })



  // Add state for config modal
  const [configModal, setConfigModal] = useState<{ open: boolean, alert: any | null, isEdit?: boolean }>({ open: false, alert: null, isEdit: false })
  // Add openDetailsModal function and state
  const [detailsModal, setDetailsModal] = useState<{ open: boolean, alert: any | null }>({ open: false, alert: null })
  // 1. Add state for OCPP logs modal
  const [ocppLogsModal, setOcppLogsModal] = useState<{ open: boolean, logs: any[] }>({ open: false, logs: [] })
  // Add state for download report modal
  const [downloadModal, setDownloadModal] = useState<{ open: boolean, dateRange: [any, any] | null }>({ open: false, dateRange: null })
  const [blinkState, setBlinkState] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [expandedAccordionKey, setExpandedAccordionKey] = useState<string | null>(null)
  const [headerDateFilter, setHeaderDateFilter] = useState<string>('today')
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false)
  const [highlightedRow, setHighlightedRow] = useState<number | null>(null)
  const [showRiskMatrixPopover, setShowRiskMatrixPopover] = useState(false)


  // Blinking effect for warning icon
  useEffect(() => {
    const interval = setInterval(() => {
      setBlinkState(prev => !prev)
    }, 1000) // Blink every 1 second

    return () => clearInterval(interval)
  }, [])






  useEffect(() => {
    if (configModal.open && configModal.alert) {
      // Check if this is an unnamed alert
      const isUnnamedAlert = !configModal.alert.alert || configModal.alert.alert.toLowerCase().includes('unnamed')

      // Get default mapping based on alert's make and model
      const defaultMapping = configModal.alert.charger ? `${configModal.alert.charger.make}_${configModal.alert.charger.model}` : ''

      // Check if configuration already exists for this alert
      const hasExistingConfig = configModal.alert.configuration && (
        configModal.alert.configuration.alertName ||
        configModal.alert.configuration.criticality ||
        configModal.alert.configuration.frequency ||
        configModal.alert.configuration.interval ||
        configModal.alert.configuration.mapping ||
        configModal.alert.configuration.threshold
      )

      if (isUnnamedAlert) {
        // For unnamed alerts, always start with empty form but include default mapping
        setConfigForm({
          alertName: '',
          description: '',
          criticality: '',
          frequency: '',
          interval: '',
          upgrade: false,
          mapping: defaultMapping,
          threshold: '',
          errors: {},
        })
      } else if (hasExistingConfig) {
        // Pre-populate form if configuration exists for named alerts
        setConfigForm({
          alertName: configModal.alert.configuration.alertName || '',
          description: configModal.alert.configuration.description || '',
          criticality: configModal.alert.configuration.criticality || '',
          frequency: configModal.alert.configuration.frequency || '',
          interval: configModal.alert.configuration.interval || '',
          upgrade: configModal.alert.configuration.upgrade || false,
          mapping: configModal.alert.configuration.mapping ? (Array.isArray(configModal.alert.configuration.mapping) ? configModal.alert.configuration.mapping : [configModal.alert.configuration.mapping]) : [],
          threshold: configModal.alert.configuration.threshold || '',
          errors: {},
        })
      } else {
        // Reset form for new configuration with default mapping
        setConfigForm({
          alertName: '',
          description: '',
          criticality: '',
          frequency: '',
          interval: '',
          upgrade: false,
          mapping: defaultMapping,
          threshold: '',
          errors: {},
        })
      }
    }
  }, [configModal])

  function handleConfigChange(field: string, value: any) {
    setConfigForm(prev => ({ ...prev, [field]: value, errors: { ...prev.errors, [field]: '' } }))
  }

  function validateConfigForm() {
    const errors: Record<string, string> = {}
    if (!configForm.criticality) errors.criticality = 'Error Code Criticality is required.'
    if (!configForm.alertName.trim()) errors.alertName = 'Alert Name is required.'
    if (configForm.alertName.length > 100) errors.alertName = 'Max 100 characters.'
    if (!configForm.threshold || isNaN(Number(configForm.threshold)) || Number(configForm.threshold) <= 0) errors.threshold = 'Threshold must be > 0.'
    if (!configForm.mapping.trim()) errors.mapping = 'Alert Mapping is required.'
    return errors
  }

  function handleConfigSave() {
    const errors = validateConfigForm()
    if (Object.keys(errors).length) {
      setConfigForm(prev => ({ ...prev, errors }))
      return
    }

    // Update the alert with the new configuration
    if (configModal.alert) {
      setAlerts(prev => prev.map(alert =>
        alert.key === configModal.alert.key
          ? {
            ...alert,
            configuration: {
              alertName: configForm.alertName,
              description: configForm.description,
              criticality: configForm.criticality,
              frequency: configForm.frequency,
              interval: configForm.interval,
              upgrade: configForm.upgrade,
              mapping: configForm.mapping,
              threshold: configForm.threshold
            }
          } as any
          : alert
      ))
    }

    // Simulate backend update and apply to all chargers with same make & model
    setTimeout(() => {
      const action = configModal.isEdit ? 'updated' : 'saved'
      message.success(`Alert configuration ${action} successfully.`)
      closeConfigModal()
      setConfigForm({ alertName: '', description: '', criticality: '', frequency: '', interval: '', upgrade: false, mapping: '', threshold: '', errors: {} })
    }, 600)
  }

  function handleConfigCancel() {
    closeConfigModal()
    setConfigForm({ alertName: '', description: '', criticality: '', frequency: '', interval: '', upgrade: false, mapping: '', threshold: '', errors: {} })
  }

  // Snooze removed
  function promoteAlert(key: string) {
    setAlerts(prev => prev.map(a => a.key === key ? { ...a, state: 'promoted' } : a))
    message.success('Work created successfully.')
  }



  // removed snoozedCreateWork: snooze feature deprecated




  function closeConfigModal() {
    setConfigModal({ open: false, alert: null, isEdit: false })
  }
  function openDetailsModal(alert: any) {
    setDetailsModal({ open: true, alert })
  }
  function closeDetailsModal() {
    setDetailsModal({ open: false, alert: null })
    setHighlightedRow(null) // Clear highlighted row when modal is closed
  }

  // 2. Handler to open OCPP logs modal
  function handleViewLogs(occurrenceRecord: any) {
    // Generate a specific log for this occurrence
    const occurrenceLog = generateOccurrenceLog(occurrenceRecord)
    setOcppLogsModal({ open: true, logs: [occurrenceLog] })
  }

  // Generate a specific log for an occurrence
  function generateOccurrenceLog(occurrenceRecord: any) {
    if (!occurrenceRecord) return []

    // Get the alert data from the details modal
    const alert = detailsModal.alert
    
    // Create a log entry that corresponds to this specific occurrence
    return [
      2, // Message type (2 for request)
      occurrenceRecord.serialNumber ? `occurrence-${occurrenceRecord.serialNumber}` : "occurrence-1",
      alert?.alert || "AlertNotification",
      {
        "alertId": alert?.alertId || "UNKNOWN",
        "occurrenceNumber": occurrenceRecord.serialNumber || 1,
        "timestamp": occurrenceRecord.receivedOn?.toISOString() || new Date().toISOString(),
        "transactionId": occurrenceRecord.transactionId || "—",
        "customerId": occurrenceRecord.customerId || "—",
        "vehicle": occurrenceRecord.vehicle || "Unknown",
        "errorCode": occurrenceRecord.errorCode || "Unknown Error",
        "connectorId": alert?.charger?.connectorId || 1,
        "chargePointVendor": alert?.charger?.make || "Unknown",
        "chargePointModel": alert?.charger?.model || "Unknown",
        "firmwareVersion": "1.2.3",
        "iccid": "89445001021234567890",
        "imsi": "310150123456789",
        "meterSerialNumber": alert?.serialId || "SN1234567890",
        "meterType": "AC Smart Meter",
        "status": alert?.status || "Available",
        "priority": alert?.priority || "Medium",
        "type": alert?.type || "Logged Fault",
        "description": alert?.description || "Alert notification",
        "occurrences": alert?.occurrences || 1,
        "received": alert?.received || new Date().toISOString(),
        "transactions": Array.isArray(alert?.transaction) ? alert.transaction : [alert?.transaction]
      }
    ]
  }

  // Download report modal handlers
  function openDownloadModal() {
    setDownloadModal({ open: true, dateRange: null })
  }

  function closeDownloadModal() {
    setDownloadModal({ open: false, dateRange: null })
  }

  function handleDownloadReport() {
    if (downloadModal.dateRange) {
      message.success('Alert report downloaded successfully!')
      closeDownloadModal()
    } else {
      message.error('Please select a date range')
    }
  }

  // Advanced logic helpers
  function getPriority(alert: any) {
    if (alert.type === 'Logged Fault') return alert.criticality || alert.priority || 'Medium'
    if (alert.type === 'Derived Fault') return 'High'
    return alert.priority || 'Medium'
  }

  function getLinkedAlert(alert: any) {
    // Mock: if linked exists, show it; else show '-'
    return alert.linked || '-'
  }



  function getOccurrences(alert: any) {
    // Return the occurrences value from the alert data
    return alert.occurrences || 1
  }

  function handleConnectorClick(cpid: string, connectorId: number) {
    // Navigate to connector details or open a modal
    message.info(`Opening connector details for ${cpid}_${connectorId}`)
    // You can implement navigation to a connector details page here
    // navigate(`/connector/${cpid}_${connectorId}`)
  }

  function handleSerialNumberClick(serialId: string) {
    navigate(`/serial-numbers/${serialId}`)
  }

  function renderRiskMatrixContent() {
    return (
      <div style={{ padding: '16px', minWidth: '320px' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: 12 
        }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#333' }}>
            Risk Matrix Filter
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {(['AC', 'DC'] as const).map(type => (
              <button
                key={type}
                onClick={() => handleChargerTypeFilterClick(type)}
                style={{
                  padding: '4px 8px',
                  border: chargerTypeFilter === type ? '1px solid #1890ff' : '1px solid #d9d9d9',
                  backgroundColor: chargerTypeFilter === type ? '#e6f7ff' : '#ffffff',
                  color: chargerTypeFilter === type ? '#1890ff' : '#666',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  minWidth: '32px',
                  textAlign: 'center'
                }}
                onMouseEnter={(e) => {
                  if (chargerTypeFilter !== type) {
                    e.currentTarget.style.borderColor = '#40a9ff'
                    e.currentTarget.style.color = '#40a9ff'
                  }
                }}
                onMouseLeave={(e) => {
                  if (chargerTypeFilter !== type) {
                    e.currentTarget.style.borderColor = '#d9d9d9'
                    e.currentTarget.style.color = '#666'
                  }
                }}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Y-axis label with proper rotation */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            alignItems: 'center',
            justifyContent: 'center',
            paddingBottom: 36,
            paddingTop: 0,
            paddingLeft: 0,
            paddingRight: 0,
            width: 16,
            height: 80
          }}>
            <div style={{
              height: 54.297,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 15.703
            }}>
              <div style={{ flex: 'none', transform: 'rotate(270deg)' }}>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  fontSize: 10,
                  fontWeight: 600,
                  color: '#666666',
                  textAlign: 'center',
                  whiteSpace: 'pre',
                  lineHeight: '15.71px'
                }}>
                  <p style={{ margin: 0, lineHeight: '15.71px', whiteSpace: 'pre' }}>Avg. Energy</p>
                </div>
              </div>
            </div>
          </div>
          <div style={{ flex: 1, width: 264.99 }}>
            {/* Matrix grid with Y-axis labels */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Row 1: High */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: '#666', width: 12, textAlign: 'center' }}>H</div>
                {(() => {
                  const cellData = getMatrixCellData('H', 'H')
                  const isHighlighted = matrixFilter.some(filter => 
                    filter.energyLevel === 'H' && filter.criticality === 'H'
                  )
                  return (
                    <Tooltip title={renderMatrixTooltip(cellData, 'H', 'H')}>
                      <div style={{
                        flex: 1,
                        height: 20,
                        background: '#ffa39e',
                        borderRadius: 4,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 8,
                        fontWeight: 600,
                        color: '#fff',
                        border: isHighlighted
                          ? '2px solid #1890ff'
                          : '1px solid rgba(0,0,0,0.1)'
                      }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)'
                        }}
                        onClick={() => handleMatrixCellClick('H', 'H')}
                      >
                        {cellData?.chargerCount || 0}
                      </div>
                    </Tooltip>
                  )
                })()}
                {(() => {
                  const cellData = getMatrixCellData('H', 'M')
                  const isHighlighted = matrixFilter.some(filter => 
                    filter.energyLevel === 'H' && filter.criticality === 'M'
                  )
                  return (
                    <Tooltip title={renderMatrixTooltip(cellData, 'H', 'M')}>
                      <div style={{
                        flex: 1,
                        height: 20,
                        background: '#ff7875',
                        borderRadius: 4,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 8,
                        fontWeight: 600,
                        color: '#fff',
                        border: isHighlighted
                          ? '2px solid #1890ff'
                          : '1px solid rgba(0,0,0,0.1)'
                      }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)'
                        }}
                        onClick={() => handleMatrixCellClick('H', 'M')}
                      >
                        {cellData?.chargerCount || 0}
                      </div>
                    </Tooltip>
                  )
                })()}
                {(() => {
                  const cellData = getMatrixCellData('H', 'L')
                  const isHighlighted = matrixFilter.some(filter => 
                    filter.energyLevel === 'H' && filter.criticality === 'L'
                  )
                  return (
                    <Tooltip title={renderMatrixTooltip(cellData, 'H', 'L')}>
                      <div style={{
                        flex: 1,
                        height: 20,
                        background: '#ff4d4f',
                        borderRadius: 4,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 8,
                        fontWeight: 600,
                        color: '#fff',
                        border: isHighlighted
                          ? '2px solid #1890ff'
                          : '1px solid rgba(0,0,0,0.1)'
                      }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)'
                        }}
                        onClick={() => handleMatrixCellClick('H', 'L')}
                      >
                        {cellData?.chargerCount || 0}
                      </div>
                    </Tooltip>
                  )
                })()}
              </div>
              {/* Row 2: Medium */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: '#666', width: 12, textAlign: 'center' }}>M</div>
                {(() => {
                  const cellData = getMatrixCellData('M', 'H')
                  const isHighlighted = matrixFilter.some(filter => 
                    filter.energyLevel === 'M' && filter.criticality === 'H'
                  )
                  return (
                    <Tooltip title={renderMatrixTooltip(cellData, 'M', 'H')}>
                      <div style={{
                        flex: 1,
                        height: 20,
                        background: '#ffd666',
                        borderRadius: 4,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 8,
                        fontWeight: 600,
                        color: '#fff',
                        border: isHighlighted
                          ? '2px solid #1890ff'
                          : '1px solid rgba(0,0,0,0.1)'
                      }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)'
                        }}
                        onClick={() => handleMatrixCellClick('M', 'H')}
                      >
                        {cellData?.chargerCount || 0}
                      </div>
                    </Tooltip>
                  )
                })()}
                {(() => {
                  const cellData = getMatrixCellData('M', 'M')
                  const isHighlighted = matrixFilter.some(filter => 
                    filter.energyLevel === 'M' && filter.criticality === 'M'
                  )
                  return (
                    <Tooltip title={renderMatrixTooltip(cellData, 'M', 'M')}>
                      <div style={{
                        flex: 1,
                        height: 20,
                        background: '#faad14',
                        borderRadius: 4,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 8,
                        fontWeight: 600,
                        color: '#fff',
                        border: isHighlighted
                          ? '2px solid #1890ff'
                          : '1px solid rgba(0,0,0,0.1)'
                      }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)'
                        }}
                        onClick={() => handleMatrixCellClick('M', 'M')}
                      >
                        {cellData?.chargerCount || 0}
                      </div>
                    </Tooltip>
                  )
                })()}
                {(() => {
                  const cellData = getMatrixCellData('M', 'L')
                  const isHighlighted = matrixFilter.some(filter => 
                    filter.energyLevel === 'M' && filter.criticality === 'L'
                  )
                  return (
                    <Tooltip title={renderMatrixTooltip(cellData, 'M', 'L')}>
                      <div style={{
                        flex: 1,
                        height: 20,
                        background: '#ff7875',
                        borderRadius: 4,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 8,
                        fontWeight: 600,
                        color: '#fff',
                        border: isHighlighted
                          ? '2px solid #1890ff'
                          : '1px solid rgba(0,0,0,0.1)'
                      }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)'
                        }}
                        onClick={() => handleMatrixCellClick('M', 'L')}
                      >
                        {cellData?.chargerCount || 0}
                      </div>
                    </Tooltip>
                  )
                })()}
              </div>
              {/* Row 3: Low */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: '#666', width: 12, textAlign: 'center' }}>L</div>
                {(() => {
                  const cellData = getMatrixCellData('L', 'H')
                  const isHighlighted = matrixFilter.some(filter => 
                    filter.energyLevel === 'L' && filter.criticality === 'H'
                  )
                  return (
                    <Tooltip title={renderMatrixTooltip(cellData, 'L', 'H')}>
                      <div style={{
                        flex: 1,
                        height: 20,
                        background: '#a7e489',
                        borderRadius: 4,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 8,
                        fontWeight: 600,
                        color: '#fff',
                        border: isHighlighted
                          ? '2px solid #1890ff'
                          : '1px solid rgba(0,0,0,0.1)'
                      }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)'
                        }}
                        onClick={() => handleMatrixCellClick('L', 'H')}
                      >
                        {cellData?.chargerCount || 0}
                      </div>
                    </Tooltip>
                  )
                })()}
                {(() => {
                  const cellData = getMatrixCellData('L', 'M')
                  const isHighlighted = matrixFilter.some(filter => 
                    filter.energyLevel === 'L' && filter.criticality === 'M'
                  )
                  return (
                    <Tooltip title={renderMatrixTooltip(cellData, 'L', 'M')}>
                      <div style={{
                        flex: 1,
                        height: 20,
                        background: '#ffd666',
                        borderRadius: 4,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 8,
                        fontWeight: 600,
                        color: '#fff',
                        border: isHighlighted
                          ? '2px solid #1890ff'
                          : '1px solid rgba(0,0,0,0.1)'
                      }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)'
                        }}
                        onClick={() => handleMatrixCellClick('L', 'M')}
                      >
                        {cellData?.chargerCount || 0}
                      </div>
                    </Tooltip>
                  )
                })()}
                {(() => {
                  const cellData = getMatrixCellData('L', 'L')
                  const isHighlighted = matrixFilter.some(filter => 
                    filter.energyLevel === 'L' && filter.criticality === 'L'
                  )
                  return (
                    <Tooltip title={renderMatrixTooltip(cellData, 'L', 'L')}>
                      <div style={{
                        flex: 1,
                        height: 20,
                        background: '#ffa39e',
                        borderRadius: 4,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 8,
                        fontWeight: 600,
                        color: '#fff',
                        border: isHighlighted
                          ? '2px solid #1890ff'
                          : '1px solid rgba(0,0,0,0.1)'
                      }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)'
                        }}
                        onClick={() => handleMatrixCellClick('L', 'L')}
                      >
                        {cellData?.chargerCount || 0}
                      </div>
                    </Tooltip>
                  )
                })()}
              </div>
            </div>
            {/* X-axis labels and title */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, marginTop: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-around', width: '100%', paddingLeft: 14 }}>
                <span style={{ fontSize: 10, fontWeight: 600, color: '#666' }}>L</span>
                        <span style={{ fontSize: 10, fontWeight: 600, color: '#666' }}>M</span>
                        <span style={{ fontSize: 10, fontWeight: 600, color: '#666' }}>H</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: 10,
                fontWeight: 600,
                color: '#666',
                textAlign: 'center',
                whiteSpace: 'pre',
                lineHeight: '15.71px',
                marginTop: 2
              }}>
                <p style={{ margin: 0, lineHeight: '15.71px', whiteSpace: 'pre' }}>Alert Criticality</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Clear Filter Button - only show when filters are applied */}
        {matrixFilter.length > 0 && (
          <div style={{ 
            marginTop: 16, 
            paddingTop: 12, 
            borderTop: '1px solid #f0f0f0',
            display: 'flex',
            justifyContent: 'center'
          }}>
            <Button
              size="small"
              onClick={clearMatrixFilter}
              style={{
                fontSize: 12,
                height: 28,
                padding: '0 16px',
                borderRadius: 6,
                backgroundColor: '#f5f5f5',
                border: '1px solid #d9d9d9',
                color: '#666'
              }}
            >
              Clear Matrix Filters
            </Button>
          </div>
        )}

      </div>
    )
  }

  function createWorkForAlert(alert: any) {
    // Create work for a single alert
    setAlerts(prev => prev.map(a =>
      a.key === alert.key ? { ...a, state: 'promoted' } : a
    ))
    message.success(`Work created successfully for alert: ${alert.alertId}`)
    closeDetailsModal()
  }

  function viewWork(alertKey: string) {
    // View work for a promoted alert
    const alert = alerts.find(a => a.key === alertKey)
    if (alert) {
      message.info(`Opening work details for alert: ${alert.alertId}`)
      // You can implement navigation to a work details page here
      // navigate(`/work/${alertKey}`)
      // Or open a work details modal
    }
  }

  function handleGraphAlertClick(occurrenceIndex: number) {
    setHighlightedRow(occurrenceIndex + 1) // +1 because serial numbers start from 1
    setExpandedAccordionKey(occurrenceIndex.toString())
    message.info(`Highlighting occurrence ${occurrenceIndex + 1} in table`)
  }



  // Helper function to get filter tag styling - no longer needed as CSS handles it
  // function getFilterTagStyle() {
  //   return {
  //     margin: 0,
  //     fontSize: 12,
  //     padding: '4px 12px',
  //     borderRadius: 50,
  //     background: 'rgba(226, 49, 81, 0.25)',
  //     color: '#E23151',
  //     border: 'none',
  //     fontWeight: 400,
  //     display: 'flex',
  //     alignItems: 'center',
  //     gap: 4
  //   }
  // }

  // Create columns - selection is handled by rowSelection prop
  const getColumns = () => {
    return [
    {
      title: 'Alert ID',
      dataIndex: 'alertId',
      key: 'alertId',
      width: '8%',
      ellipsis: true,
      sorter: (a: any, b: any) => a.alertId.localeCompare(b.alertId),
      sortDirections: ['ascend', 'descend'] as SortOrder[]
    },
    {
      title: 'Received On',
      dataIndex: 'received',
      key: 'received',
      width: '12%',
      ellipsis: true,
      sorter: (a: any, b: any) => new Date(a.received).getTime() - new Date(b.received).getTime(),
      render: (val: string) => {
        const date = new Date(val)
        const dateStr = dayjs(val).format('DD MMM YYYY')
        const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
        return (
          <div>
            <div>{dateStr}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{timeStr}</div>
          </div>
        )
      }
    },
    {
      title: 'Charging Station',
      dataIndex: 'charger',
      key: 'station',
      width: '15%',
      ellipsis: true,
      filters: chargingStationTreeData,
      filterMode: 'tree' as const,
      filterSearch: true,
      filterMultiple: true,
      treeDefaultExpandAll: false,
      onFilter: (value: boolean | React.Key, record: any) => {
        // This function is called for tree filters
        const selectedValues = Array.isArray(value) ? value : [value]
        return selectedValues.some(selectedValue => {
          if (selectedValue === record.charger.station) {
            return true
          } else if (selectedValue.includes('-') && selectedValue.startsWith(record.charger.station)) {
            const cpid = selectedValue.split('-')[1]
            return record.charger.cpid === cpid
          } else if (selectedValue.includes('_')) {
            const [cpid, connectorId] = selectedValue.split('_')
            return record.charger.cpid === cpid && record.charger.connectorId.toString() === connectorId
          }
          return false
        })
      },
      render: (charger: any) => (
          <div>
            <div>{charger.station}</div>
            <div>
              <Typography.Link
                style={{ fontSize: '12px', padding: 0, height: 'auto', color: '#E23151' }}
                onClick={() => handleConnectorClick(charger.cpid, charger.connectorId)}
              >
                {charger.cpid}_{charger.connectorId}
              </Typography.Link>
            </div>
          </div>
      ),
    },
    {
      title: 'Charger Details',
      dataIndex: 'charger',
      key: 'charger',
      width: '18%',
      ellipsis: true,
      filters: chargerDetailsTreeData,
      filterMode: 'tree' as const,
      filterSearch: true,
      filterMultiple: true,
      treeDefaultExpandAll: false,
      onFilter: (value: boolean | React.Key, record: any) => {
        // This function is called for tree filters
        const selectedValues = Array.isArray(value) ? value : [value]
        return selectedValues.some(selectedValue => {
          if (selectedValue === record.charger.make) {
            // Make level - match any model from this make
            return true
          } else if (selectedValue.includes('_')) {
            // Model level - match specific make and model
            const [make, model] = selectedValue.split('_')
            return record.charger.make === make && record.charger.model === model
          }
          return false
        })
      },
      render: (charger: any, record: any) => {
        const serialId = record.serialId || '2190192948213221'
        return (
            <div>
              <div 
                style={{ 
                  fontSize: '13px', 
                  color: '#E23151', 
                  fontWeight: 400,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  marginBottom: '4px'
                }}
                onClick={() => handleSerialNumberClick(serialId)}
              >
                {serialId}
              </div>
              <div style={{ fontSize: '12px', color: '#9ca3af', fontWeight: 500 }}>
                {charger.make} {charger.model}
              </div>
            </div>
        )
      },
    },
    {
      title: 'CP Type',
      dataIndex: 'charger',
      key: 'chargerType',
      width: '10%',
      ellipsis: true,
      filters: chargerTypeTreeData,
      filterMode: 'tree' as const,
      filterSearch: true,
      filterMultiple: true,
      treeDefaultExpandAll: false,
      onFilter: (value: boolean | React.Key, record: any) => {
        // This function is called for tree filters
        const selectedValues = Array.isArray(value) ? value : [value]
        return selectedValues.some(selectedValue => {
          if (selectedValue === record.charger.type) {
            // Type level - match any capacity from this type
            return true
          } else if (selectedValue.includes('_')) {
            // Capacity level - match specific type and capacity
            const [type, capacity] = selectedValue.split('_')
            return record.charger.type === type && record.charger.capacity === capacity
          }
          return false
        })
      },
      render: (charger: any) => (
        <div>
          <div style={{ fontSize: '13px', fontWeight: 500, color: '#333' }}>
            {charger.type}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {charger.capacity}
          </div>
        </div>
      ),
    },
    {
      title: 'Alert',
      dataIndex: 'alert',
      key: 'alert',
      width: '15%',
      ellipsis: true,
      filters: [
        { text: 'Contactor wear', value: 'Contactor wear' },
        { text: 'Charger offline', value: 'Charger offline' },
        { text: 'High temperature warning', value: 'High temperature warning' },
        { text: 'Power delivery fluctuation', value: 'Power delivery fluctuation' },
        { text: 'Communication error', value: 'Communication error' },
        { text: 'Voltage fluctuation', value: 'Voltage fluctuation' },
        { text: 'Temperature warning', value: 'Temperature warning' },
        { text: 'Power delivery issue', value: 'Power delivery issue' },
        { text: 'OCPP Connection Lost', value: 'OCPP Connection Lost' },
        { text: 'OCPP Heartbeat Timeout', value: 'OCPP Heartbeat Timeout' },
        { text: 'OCPP Message Queue Full', value: 'OCPP Message Queue Full' },
        { text: 'OCPP Authentication Failed', value: 'OCPP Authentication Failed' },
        { text: 'OCPP Firmware Update Failed', value: 'OCPP Firmware Update Failed' },
        { text: 'OCPP Transaction Start Failed', value: 'OCPP Transaction Start Failed' },
        { text: 'Communication timeout', value: 'Communication timeout' },
        { text: 'Power supply fluctuation', value: 'Power supply fluctuation' },
        { text: 'Temperature sensor failure', value: 'Temperature sensor failure' },
        { text: 'OCPP connection lost', value: 'OCPP connection lost' },
        { text: 'Ground fault detection', value: 'Ground fault detection' },
        { text: 'Failed charging attempt (No error)', value: 'Failed charging attempt (No error)' }
        // { text: 'Unnamed', value: 'Unnamed' } // Removed since unnamed alerts are filtered out
      ],
      filterSearch: true,
      render: (text: string, record: any) => {
        const alertText = text || record.alertId
        const isUnnamed = alertText.toLowerCase().includes('unnamed')
        const hasDescription = record.description && record.description.trim() !== ''

        if (isUnnamed) {
          const errorCode = record.errorCode || 'N/A'
          
          const content = (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{
              fontStyle: 'italic',
              color: '#999999'
            }}>
              {alertText} - Error code: {errorCode}
            </span>
            </div>
          )

          return content
        }

        const content = (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span>{alertText}</span>
            </div>
            {hasDescription && (
                <div style={{ 
                  fontSize: '11px', 
                  color: '#666', 
                  lineHeight: '1.3',
                  fontStyle: 'italic',
                  maxWidth: '100%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {record.description.length > 40 
                    ? `${record.description.substring(0, 40)}...` 
                    : record.description}
                </div>
            )}
          </div>
        )
        
        return content
      },
    },
    // {
    //   title: 'Type',
    //   dataIndex: 'type',
    //   key: 'type',
    //   width: 120,
    //   ellipsis: true,
    //   filters: [
    //     { text: 'Logged Fault', value: 'Logged Fault' },
    //     { text: 'Derived Fault', value: 'Derived Fault' }
    //   ],
    //   render: (type: string) => {
    //     const isLoggedFault = type === 'Logged Fault'
    //     return (
    //                                 <Tag
    //                         key={`type-${type}`}
    //         className={isLoggedFault ? 'logged-fault-tag' : 'derived-fault-tag'}
    //         style={{
    //           fontWeight: 400,
    //           fontSize: '12px',
    //           padding: '2px 8px',
    //           borderRadius: '4px',
    //           border: isLoggedFault ? '1px solid #1890ff' : '1px solid #ff4d4f',
    //           background: isLoggedFault ? '#e6f7ff' : '#fff2f0',
    //           color: isLoggedFault ? '#1890ff' : '#ff4d4f'
    //         }}
    //       >
    //         {isLoggedFault ? 'Logged Fault' : 'Derived Fault'}
    //       </Tag>
    //     )
    //   },
    // },
    {
      title: 'Occurrences',
      dataIndex: 'occurrences',
      key: 'occurrences',
      width: '8%',
      ellipsis: true,
      render: (_: any, record: any) => <span>{getOccurrences(record)}x</span>,
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: '8%',
      ellipsis: true,
      sorter: (a: any, b: any) => {
        const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 }
        const orderA = priorityOrder[getPriority(a) as keyof typeof priorityOrder] || 0
        const orderB = priorityOrder[getPriority(b) as keyof typeof priorityOrder] || 0
        return orderA - orderB
      },
      defaultSortOrder: 'descend' as SortOrder,
      sortDirections: ['descend', 'ascend'] as SortOrder[],
      filters: [
        { text: 'High', value: 'High' },
        { text: 'Medium', value: 'Medium' },
        { text: 'Low', value: 'Low' }
      ],
      render: (_: any, record: any) => {
        const priority = getPriority(record)
        const isHigh = priority === 'High'
        const isMedium = priority === 'Medium'
        const isLow = priority === 'Low'

        let className = ''
        if (isHigh) className = 'priority-high-tag'
        else if (isMedium) className = 'priority-medium-tag'
        else if (isLow) className = 'priority-low-tag'

        return (
                                    <Tag
                            key={`priority-${priority}`}
            className={className}
            style={{
              fontWeight: 400,
              fontSize: '12px',
              padding: '2px 8px',
              borderRadius: '4px',
              border: isHigh ? '1px solid #ff4d4f' : isMedium ? '1px solid #faad14' : '1px solid #52c41a',
              background: isHigh ? '#fff2f0' : isMedium ? '#fffbe6' : '#f6ffed',
              color: isHigh ? '#ff4d4f' : isMedium ? '#faad14' : '#52c41a'
            }}
          >
            {priority}
          </Tag>
        )
      },
    },
    

    {
      title: '# Transactions',
      dataIndex: 'transaction',
      key: 'transaction',
      width: '10%',
      ellipsis: true,
      filters: [
        { text: '0', value: '0' },
        { text: '1', value: '1' },
        { text: '2', value: '2' },
        { text: '3', value: '3' },
        { text: '4', value: '4' },
        { text: '5', value: '5' },
        { text: '6+', value: '6+' }
      ],
      render: (_: any, record: any) => {
        const transactions = Array.isArray(record.transaction) ? record.transaction : [record.transaction]
        const transactionCount = transactions.length > 0 && transactions[0] !== '-' ? transactions.length : 0

        return (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
            <span style={{
              fontSize: '13px',
              fontWeight: 500,
              color: transactionCount > 0 ? '#1890ff' : '#999',
              background: transactionCount > 0 ? '#f0f8ff' : '#f5f5f5',
              padding: '2px 8px',
                borderRadius: '12px',
              border: transactionCount > 0 ? '1px solid #91d5ff' : '1px solid #d9d9d9'
            }}>
              {transactionCount}
            </span>
          </div>
        )
      },
    },
    {
      title: 'Stop Reason',
      dataIndex: 'stopReason',
      key: 'stopReason',
      width: '10%',
      ellipsis: true,
      filters: [
        { text: 'Positive', value: 'positive' },
        { text: 'Negative', value: 'negative' },
        { text: 'Mixed', value: 'mixed' },
        { text: 'None', value: 'none' }
      ],
      render: (_: any, record: any) => {
        // Determine stop reason based on alert characteristics
        const alertText = record.alert || '';

        // Check if alert has stop reason characteristics
        const isPositive = alertText && (
          alertText.toLowerCase().includes('completed') ||
          alertText.toLowerCase().includes('success') ||
          alertText.toLowerCase().includes('finished') ||
          alertText.toLowerCase().includes('normal') ||
          alertText.toLowerCase().includes('available') ||
          alertText.toLowerCase().includes('ready') ||
          alertText.toLowerCase().includes('user') ||
          alertText.toLowerCase().includes('remote')
        );

        const isNegative = alertText && (
          alertText.toLowerCase().includes('failed') ||
          alertText.toLowerCase().includes('error') ||
          alertText.toLowerCase().includes('fault') ||
          alertText.toLowerCase().includes('offline') ||
          alertText.toLowerCase().includes('timeout') ||
          alertText.toLowerCase().includes('lost') ||
          alertText.toLowerCase().includes('wear') ||
          alertText.toLowerCase().includes('fluctuation') ||
          alertText.toLowerCase().includes('overheat') ||
          alertText.toLowerCase().includes('overcurrent') ||
          alertText.toLowerCase().includes('ground') ||
          alertText.toLowerCase().includes('voltage') ||
          alertText.toLowerCase().includes('temperature') ||
          alertText.toLowerCase().includes('communication') ||
          alertText.toLowerCase().includes('emergency') ||
          alertText.toLowerCase().includes('power') ||
          alertText.toLowerCase().includes('hardware')
        );

        let reason = 'None';
        let icon = <InfoCircleOutlined />;
        let color = '#1890ff';
        let backgroundColor = '#f0f8ff';
        let borderColor = '#91d5ff';

        if (isPositive && isNegative) {
          reason = 'Mixed';
          icon = <InfoCircleOutlined />;
          color = '#faad14';
          backgroundColor = '#fffbe6';
          borderColor = '#ffe58f';
        } else if (isPositive) {
          reason = 'Positive';
          icon = <CheckCircleOutlined />;
          color = '#52c41a';
          backgroundColor = '#f6ffed';
          borderColor = '#b7eb8f';
        } else if (isNegative) {
          reason = 'Negative';
          icon = <CloseCircleOutlined />;
          color = '#ff4d4f';
          backgroundColor = '#fff2f0';
          borderColor = '#ffccc7';
        }

        return (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 8px',
            borderRadius: '6px',
            backgroundColor: backgroundColor,
            border: `1px solid ${borderColor}`,
            fontSize: 12
          }}>
            <span style={{ color: color }}>{icon}</span>
            <span style={{
              color: '#262626',
              fontSize: 12,
              fontWeight: 500
            }}>
              {reason}
            </span>
          </div>
        );
      },
    },
    {
      title: <MoreOutlined />,
      key: 'actions',
      width: 50,
      fixed: 'right' as const,
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {(activeTab === 'active' || activeTab === 'acknowledged') && (
            <Tooltip title="Create Work">
              <Button
                type="default"
                icon={<PlusOutlined />}
                style={{
                  color: '#E23151',
                  borderColor: '#E23151',
                  padding: '4px 8px',
                  minWidth: 'auto',
                  height: 'auto'
                }}
                onClick={e => { e.stopPropagation(); promoteAlert(record.key) }}
              />
            </Tooltip>
          )}
          {/* {(record.type === 'Logged Fault' || record.type === 'Derived Fault') && (
            <Tooltip title="Alert Configuration">
              <Button
                type="default"
                icon={<SettingOutlined />}
                style={{
                  color: '#E23151',
                  borderColor: '#E23151',
                  padding: '4px 8px',
                  minWidth: 'auto',
                  height: 'auto'
                }}
                onClick={e => { e.stopPropagation(); openConfigModal(record) }}
              />
            </Tooltip>
          )} */}
          {activeTab === 'promoted' && (
            <Tooltip title="View Work">
              <Button
                type="default"
                icon={<EyeOutlined />}
                style={{
                  color: '#E23151',
                  borderColor: '#E23151',
                  padding: '4px 8px',
                  minWidth: 'auto',
                  height: 'auto'
                }}
                onClick={e => { e.stopPropagation(); viewWork(record.key) }}
              />
            </Tooltip>
          )}
        </div>
      ),
    },
  ]
  }

  const columns = getColumns() // Default columns



  // Row selection removed - no longer needed
  // const rowSelection = activeTab === 'active' ? {
  //   selectedRowKeys,
  //   onChange: (keys: React.Key[]) => setSelectedRowKeys(keys as string[]),
  // } : undefined

  // Dashboard content - Commented for next sprint
  // function DashboardContent() {
  //   return (
  //     <div style={{ marginTop: 24 }}>
  //       <Row gutter={32} style={{ minHeight: 420 }}>
  //         <Col xs={24} lg={16} style={{ height: 420 }} flex="1 1 0%">
  //           <ChargerRiskHeatmap onNavigateToAlerts={handleHeatmapNavigation} />
  //         </Col>
  //         <Col xs={24} lg={8} style={{ height: 420 }} flex="0 0 420px">
  //           <TopFailingChargers />
  //         </Col>
  //       </Row>
  //       <AlertsDashboardGraph />
  //     </div>
  //   )
  // }

  const AVAILABILITY_COLORS: Record<string, string> = {
    Available: '#22c55e',
    Preparing: '#facc15',
    Charging: '#f87171',
    Finishing: '#60a5fa',
    Faulted: '#b91c1c',
    Offline: '#888',
    SuspEV: '#a855f7',
    SuspEVSE: '#f59e42',
  }

  // Mock status intervals for 24h (start, end in minutes, status)
  const mockStatusIntervals = [
    { start: 0, end: 120, status: 'Available' },      // 00:00-02:00
    { start: 120, end: 180, status: 'Faulted' },      // 02:00-03:00
    { start: 180, end: 240, status: 'Available' },    // 03:00-04:00
    { start: 240, end: 270, status: 'Charging' },     // 04:00-04:30
    { start: 270, end: 480, status: 'Available' },    // 04:30-08:00
    { start: 480, end: 510, status: 'Charging' },     // 08:00-08:30
    { start: 510, end: 540, status: 'Faulted' },      // 08:30-09:00
    { start: 540, end: 780, status: 'Available' },    // 09:00-13:00
    { start: 780, end: 840, status: 'Offline' },      // 13:00-14:00
    { start: 840, end: 1440, status: 'Available' },   // 14:00-24:00
  ]

  // Static alert occurrences for the graph with counts
  function generateAlertOccurrences() {
    const baseTime = new Date(detailsModal.alert?.received || new Date())

    // Static alert times throughout the day with alert counts
    const staticOccurrences = [
      { hour: 2, minute: 15, severity: 'High', count: 3 },     // 02:15 - 3 alerts
      { hour: 4, minute: 30, severity: 'Medium', count: 1 },   // 04:30 - 1 alert
      { hour: 8, minute: 45, severity: 'High', count: 5 },     // 08:45 - 5 alerts
      { hour: 11, minute: 20, severity: 'Medium', count: 2 },  // 11:20 - 2 alerts
      { hour: 14, minute: 10, severity: 'High', count: 4 },    // 14:10 - 4 alerts
      { hour: 16, minute: 55, severity: 'Medium', count: 1 },  // 16:55 - 1 alert
      { hour: 19, minute: 30, severity: 'High', count: 6 },    // 19:30 - 6 alerts
      { hour: 22, minute: 5, severity: 'Medium', count: 2 }    // 22:05 - 2 alerts
    ]

    return staticOccurrences.map((occurrence, index) => {
      const occurrenceTime = new Date(baseTime)
      occurrenceTime.setHours(occurrence.hour, occurrence.minute, 0, 0)

      const minutesFromStart = occurrence.hour * 60 + occurrence.minute

      return {
        time: occurrenceTime,
        minutesFromStart,
        alertId: detailsModal.alert?.alertId || 'ERR_101',
        severity: occurrence.severity,
        count: occurrence.count
      }
    }).sort((a, b) => a.minutesFromStart - b.minutesFromStart)
  }

  // 3. OCPP logs table columns - Removed as we now display JSON format

  // 4. Occurrences table columns with filters
  const occurrencesColumns = [
    { 
      title: 'S.No', 
      dataIndex: 'serialNumber', 
      key: 'serialNumber', 
      width: 32,
      render: (val: number) => (
        <span style={{ 
          fontSize: 13,
          color: '#666',
          fontWeight: 500
        }}>
          {val}
        </span>
      )
    },
    { 
      title: 'Received on', 
      dataIndex: 'receivedOn', 
      key: 'receivedOn', 
      width: 120,
      render: (val: Date) => {
        const formattedDate = val.toLocaleString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        });
        return (
          <Tooltip title={formattedDate}>
            <span style={{ 
              fontSize: 13,
              overflow: 'hidden', 
              textOverflow: 'ellipsis', 
              whiteSpace: 'nowrap',
              display: 'block'
            }}>
              {formattedDate}
            </span>
          </Tooltip>
        );
      },
      filters: [
        { text: 'Today', value: 'today' },
        { text: 'Yesterday', value: 'yesterday' },
        { text: 'This Week', value: 'this_week' }
      ],
      onFilter: (value: boolean | React.Key, record: any) => {
        const today = new Date().toDateString();
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        const recordDate = new Date(record.receivedOn).toDateString();
        const filterValue = String(value);
        
        if (filterValue === 'today') return recordDate === today;
        if (filterValue === 'yesterday') return recordDate === yesterday;
        if (filterValue === 'this_week') {
          const weekAgo = new Date(Date.now() - 7 * 86400000);
          return new Date(record.receivedOn) >= weekAgo;
        }
        return true;
      }
    },
    { 
      title: 'Transaction Id', 
      dataIndex: 'transactionId', 
      key: 'transactionId', 
      width: 120,
      render: (val: string) => (
        <Tooltip title={val}>
          <span style={{ 
            fontSize: 13,
            overflow: 'hidden', 
            textOverflow: 'ellipsis', 
            whiteSpace: 'nowrap',
            display: 'block'
          }}>
            {val}
          </span>
        </Tooltip>
      ),
      filters: [
        { text: 'With Transaction ID', value: 'with' },
        { text: 'Without Transaction ID', value: 'without' }
      ],
      onFilter: (value: boolean | React.Key, record: any) => {
        const filterValue = String(value);
        const hasTransactionId = record.transactionId && record.transactionId.trim() !== '' && record.transactionId !== '—';
        
        if (filterValue === 'with') return hasTransactionId;
        if (filterValue === 'without') return !hasTransactionId;
        return true;
      }
    },
    {
      title: 'Stop Reason',
      dataIndex: 'stopReason',
      key: 'stopReason',
      width: 100,
      render: (val: string, record: any) => {
        // Only show stop reason if there's a transaction ID
        if (!record.transactionId || record.transactionId === '—' || record.transactionId.trim() === '') {
          return <span style={{ color: '#999', fontSize: 13 }}>—</span>;
        }

        // Determine if it's a positive or negative reason
        const isPositive = val && (
          val.toLowerCase().includes('completed') ||
          val.toLowerCase().includes('success') ||
          val.toLowerCase().includes('finished') ||
          val.toLowerCase().includes('normal') ||
          val.toLowerCase().includes('available') ||
          val.toLowerCase().includes('ready') ||
          val.toLowerCase().includes('user') ||
          val.toLowerCase().includes('remote')
        );

        const isNegative = val && (
          val.toLowerCase().includes('failed') ||
          val.toLowerCase().includes('error') ||
          val.toLowerCase().includes('fault') ||
          val.toLowerCase().includes('offline') ||
          val.toLowerCase().includes('timeout') ||
          val.toLowerCase().includes('lost') ||
          val.toLowerCase().includes('wear') ||
          val.toLowerCase().includes('fluctuation') ||
          val.toLowerCase().includes('overheat') ||
          val.toLowerCase().includes('overcurrent') ||
          val.toLowerCase().includes('ground') ||
          val.toLowerCase().includes('voltage') ||
          val.toLowerCase().includes('temperature') ||
          val.toLowerCase().includes('communication') ||
          val.toLowerCase().includes('emergency') ||
          val.toLowerCase().includes('power') ||
          val.toLowerCase().includes('hardware')
        );

        const icon = isPositive ? <CheckCircleOutlined /> : isNegative ? <CloseCircleOutlined /> : <InfoCircleOutlined />;
        const color = isPositive ? '#52c41a' : isNegative ? '#ff4d4f' : '#1890ff';
        const backgroundColor = isPositive ? '#f6ffed' : isNegative ? '#fff2f0' : '#f0f8ff';
        const borderColor = isPositive ? '#b7eb8f' : isNegative ? '#ffccc7' : '#91d5ff';

        return (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 8px',
            borderRadius: '6px',
            backgroundColor: backgroundColor,
            border: `1px solid ${borderColor}`,
            fontSize: 12
          }}>
            <span style={{ color: color }}>{icon}</span>
            <span style={{
              color: '#262626',
              fontSize: 12,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {val || 'Unknown'}
            </span>
          </div>
        );
      },
      filters: [
        { text: 'Positive', value: 'positive' },
        { text: 'Negative', value: 'negative' },
        { text: 'Mixed', value: 'mixed' },
        { text: 'None', value: 'none' }
      ],
      onFilter: (value: boolean | React.Key, record: any) => {
        const filterValue = String(value);
        const stopReason = record.stopReason || '';

        if (filterValue === 'positive') {
          return stopReason.toLowerCase().includes('completed') ||
            stopReason.toLowerCase().includes('success') ||
            stopReason.toLowerCase().includes('finished') ||
            stopReason.toLowerCase().includes('normal') ||
            stopReason.toLowerCase().includes('available') ||
            stopReason.toLowerCase().includes('ready') ||
            stopReason.toLowerCase().includes('user') ||
            stopReason.toLowerCase().includes('remote');
        }
        if (filterValue === 'negative') {
          return stopReason.toLowerCase().includes('failed') ||
            stopReason.toLowerCase().includes('error') ||
            stopReason.toLowerCase().includes('fault') ||
            stopReason.toLowerCase().includes('offline') ||
            stopReason.toLowerCase().includes('timeout') ||
            stopReason.toLowerCase().includes('lost') ||
            stopReason.toLowerCase().includes('wear') ||
            stopReason.toLowerCase().includes('fluctuation') ||
            stopReason.toLowerCase().includes('overheat') ||
            stopReason.toLowerCase().includes('overcurrent') ||
            stopReason.toLowerCase().includes('ground') ||
            stopReason.toLowerCase().includes('voltage') ||
            stopReason.toLowerCase().includes('temperature') ||
            stopReason.toLowerCase().includes('communication') ||
            stopReason.toLowerCase().includes('emergency') ||
            stopReason.toLowerCase().includes('power') ||
            stopReason.toLowerCase().includes('hardware');
        }
        if (filterValue === 'mixed') {
          const hasPositive = stopReason.toLowerCase().includes('completed') ||
            stopReason.toLowerCase().includes('success') ||
            stopReason.toLowerCase().includes('finished') ||
            stopReason.toLowerCase().includes('normal') ||
            stopReason.toLowerCase().includes('available') ||
            stopReason.toLowerCase().includes('ready') ||
            stopReason.toLowerCase().includes('user') ||
            stopReason.toLowerCase().includes('remote');
          const hasNegative = stopReason.toLowerCase().includes('failed') ||
            stopReason.toLowerCase().includes('error') ||
            stopReason.toLowerCase().includes('fault') ||
            stopReason.toLowerCase().includes('offline') ||
            stopReason.toLowerCase().includes('timeout') ||
            stopReason.toLowerCase().includes('lost') ||
            stopReason.toLowerCase().includes('wear') ||
            stopReason.toLowerCase().includes('fluctuation') ||
            stopReason.toLowerCase().includes('overheat') ||
            stopReason.toLowerCase().includes('overcurrent') ||
            stopReason.toLowerCase().includes('ground') ||
            stopReason.toLowerCase().includes('voltage') ||
            stopReason.toLowerCase().includes('temperature') ||
            stopReason.toLowerCase().includes('communication') ||
            stopReason.toLowerCase().includes('emergency') ||
            stopReason.toLowerCase().includes('power') ||
            stopReason.toLowerCase().includes('hardware');
          return hasPositive && hasNegative;
        }
        if (filterValue === 'none') {
          return !stopReason.toLowerCase().includes('completed') &&
            !stopReason.toLowerCase().includes('success') &&
            !stopReason.toLowerCase().includes('finished') &&
            !stopReason.toLowerCase().includes('normal') &&
            !stopReason.toLowerCase().includes('available') &&
            !stopReason.toLowerCase().includes('ready') &&
            !stopReason.toLowerCase().includes('user') &&
            !stopReason.toLowerCase().includes('remote') &&
            !stopReason.toLowerCase().includes('failed') &&
            !stopReason.toLowerCase().includes('error') &&
            !stopReason.toLowerCase().includes('fault') &&
            !stopReason.toLowerCase().includes('offline') &&
            !stopReason.toLowerCase().includes('timeout') &&
            !stopReason.toLowerCase().includes('lost') &&
            !stopReason.toLowerCase().includes('wear') &&
            !stopReason.toLowerCase().includes('fluctuation') &&
            !stopReason.toLowerCase().includes('overheat') &&
            !stopReason.toLowerCase().includes('overcurrent') &&
            !stopReason.toLowerCase().includes('ground') &&
            !stopReason.toLowerCase().includes('voltage') &&
            !stopReason.toLowerCase().includes('temperature') &&
            !stopReason.toLowerCase().includes('communication') &&
            !stopReason.toLowerCase().includes('emergency') &&
            !stopReason.toLowerCase().includes('power') &&
            !stopReason.toLowerCase().includes('hardware');
        }
        return true;
      }
    },
    { 
      title: 'Cust ID', 
      dataIndex: 'customerId', 
      key: 'customerId', 
      width: 100,
      render: (val: string) => (
        <Tooltip title={val}>
          <span style={{ 
            fontSize: 13,
            overflow: 'hidden', 
            textOverflow: 'ellipsis', 
            whiteSpace: 'nowrap',
            display: 'block'
          }}>
            {val}
          </span>
        </Tooltip>
      ),
      filters: [
        { text: 'With Customer ID', value: 'with' },
        { text: 'Without Customer ID', value: 'without' }
      ],
      onFilter: (value: boolean | React.Key, record: any) => {
        const filterValue = String(value);
        const hasCustomerId = record.customerId && record.customerId.trim() !== '' && record.customerId !== '—';
        
        if (filterValue === 'with') return hasCustomerId;
        if (filterValue === 'without') return !hasCustomerId;
        return true;
      }
    },
    { 
      title: 'Vehicle', 
      dataIndex: 'vehicle', 
      key: 'vehicle', 
      width: 80,
      render: (val: string) => (
        <Tooltip title={val}>
          <span style={{ 
            fontSize: 13,
            overflow: 'hidden', 
            textOverflow: 'ellipsis', 
            whiteSpace: 'nowrap',
            display: 'block'
          }}>
            {val}
          </span>
        </Tooltip>
      ),
      filters: [
        { text: 'Tata Nexon', value: 'Tata Nexon' },
        { text: 'MG ZS EV', value: 'MG ZS EV' },
        { text: 'Hyundai Kona', value: 'Hyundai Kona' },
        { text: 'Nissan Leaf', value: 'Nissan Leaf' }
      ],
      onFilter: (value: boolean | React.Key, record: any) => record.vehicle === String(value),
      filterSearch: true
    },
    { 
      title: 'View OCPP log', 
      dataIndex: 'errorCode', 
      key: 'errorCode', 
      width: 120,
      render: (val: string, record: any) => (
        <span
          style={{ 
            color: '#d72660', 
            textDecoration: 'underline', 
            cursor: 'pointer', 
            fontSize: 13
          }}
          onClick={() => handleViewLogs(record)}
        >
          View Logs
        </span>
      ),
      filterSearch: true,
      onFilter: (value: boolean | React.Key, record: any) => record.errorCode.toLowerCase().includes(String(value).toLowerCase())
    },
  ]

  // 5. Generate occurrences table data
  function generateOccurrencesTableData() {
    const data: any[] = [];
    let serialNumber = 1;
    
    // Sample data for more realistic occurrences
    const sampleData = [
      {
        transactionId: 'TRX-2024-001',
        customerId: 'CUST-8248829188',
        vehicle: 'Tata Nexon',
        errorCode: 'Connection Lost: WebSocket timeout after 30s',
        stopReason: 'User stopped charging session'
      },
      {
        transactionId: 'TRX-2024-002',
        customerId: 'CUST-8248829189',
        vehicle: 'MG ZS EV',
        errorCode: 'Authentication Failed: Invalid credentials',
        stopReason: 'Authentication error occurred'
      },
      {
        transactionId: '',
        customerId: 'CUST-8248829190',
        vehicle: 'Hyundai Kona',
        errorCode: 'Charging Error: Overcurrent protection triggered',
        stopReason: ''
      },
      {
        transactionId: 'TRX-2024-004',
        customerId: '',
        vehicle: 'Nissan Leaf',
        errorCode: 'Communication Error: OCPP message format invalid',
        stopReason: 'Communication failure'
      },
      {
        transactionId: 'TRX-2024-005',
        customerId: 'CUST-8248829191',
        vehicle: 'Tata Nexon',
        errorCode: 'Hardware Fault: Connector temperature exceeded limit',
        stopReason: 'Hardware fault detected'
      },
      {
        transactionId: '',
        customerId: '',
        vehicle: 'MG ZS EV',
        errorCode: 'Network Error: DNS resolution failed',
        stopReason: ''
      },
      {
        transactionId: 'TRX-2024-007',
        customerId: 'CUST-8248829192',
        vehicle: 'Hyundai Kona',
        errorCode: 'Session Error: Transaction already in progress',
        stopReason: 'Session completed successfully'
      },
      {
        transactionId: 'TRX-2024-008',
        customerId: 'CUST-8248829193',
        vehicle: 'Nissan Leaf',
        errorCode: 'System Error: Internal server error 500',
        stopReason: 'System error occurred'
      }
    ];

    generateAlertOccurrences().forEach((occurrence, index) => {
      Array.from({ length: occurrence.count }, (_, i) => {
        const sampleIndex = (index + i) % sampleData.length;
        const sample = sampleData[sampleIndex];
        
        data.push({
          key: `${index}-${i}`,
          serialNumber: serialNumber++,
          receivedOn: new Date(occurrence.time.getTime() + i * 60000),
          transactionId: sample.transactionId || '—',
          customerId: sample.customerId || '—',
          vehicle: sample.vehicle,
          errorCode: sample.errorCode,
          stopReason: sample.stopReason || ''
        });
        return null; // Add return statement to fix eslint warning
      });
    });
    return data;
  }



  return (
    <div className="alerts-page">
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
            { title: 'Alerts' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h1>Alerts</h1>
            <div style={{ position: 'relative' }}>
              <Select
                placeholder="Select date range"
                size="middle"
                style={{
                  height: 32,
                  borderRadius: 4,
                  borderColor: '#d9d9d9',
                  fontWeight: 500,
                  width: 180
                }}
                value={headerDateFilter}
                onChange={(value) => {
                  if (value === 'custom') {
                    setShowCustomDatePicker(true)
                  } else {
                    setHeaderDateFilter(value)
                    setShowCustomDatePicker(false)
                  }
                  console.log('Selected date range:', value)
                }}
                options={[
                  { value: 'today', label: 'Today' },
                  { value: 'last7days', label: 'Last 7 days' },
                  { value: 'last15days', label: 'Last 15 days' },
                  { value: 'last30days', label: 'Last 30 days' },
                  { value: 'custom', label: 'Custom' }
                ]}
              />
              {showCustomDatePicker && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  zIndex: 1000,
                  background: '#fff',
                  border: '1px solid #d9d9d9',
                  borderRadius: 4,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                  padding: 8,
                  marginTop: 4
                }}>
                  <DatePicker
                    placeholder="Select custom date"
                    format="YYYY-MM-DD"
                    open={true}
                    onChange={(date, dateString) => {
                      setHeaderDateFilter(`custom:${dateString}`)
                      setShowCustomDatePicker(false)
                    }}
                    onOpenChange={(open) => {
                      if (!open) {
                        setShowCustomDatePicker(false)
                      }
                    }}
                  />
                </div>
              )}
            </div>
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
              placeholder="Search for alerts, chargers, transactions etc."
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
            <Popover
              content={renderRiskMatrixContent()}
              title={null}
              trigger="click"
              open={showRiskMatrixPopover}
              onOpenChange={setShowRiskMatrixPopover}
              placement="bottomRight"
              overlayStyle={{ 
                maxWidth: 'none',
                width: 'auto'
              }}
            >
              <Button
                size="large"
                style={{
                  background: '#f5f5f5',
                  border: '1px solid #d9d9d9',
                  color: '#333',
                  height: 40,
                  borderRadius: 6,
                  fontWeight: 600,
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '0 16px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}
                onClick={() => setShowRiskMatrixPopover(!showRiskMatrixPopover)}
              >
                {/* 3x3 Grid Icon with Risk Matrix Colors */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gridTemplateRows: 'repeat(3, 1fr)',
                  gap: 1,
                  width: 20,
                  height: 20
                }}>
                  {/* Top row - High Energy */}
                  <div style={{ background: '#ffa39e', borderRadius: 2 }}></div>
                  <div style={{ background: '#ff7875', borderRadius: 2 }}></div>
                  <div style={{ background: '#ff4d4f', borderRadius: 2 }}></div>
                  {/* Middle row - Medium Energy */}
                  <div style={{ background: '#ffd666', borderRadius: 2 }}></div>
                  <div style={{ background: '#faad14', borderRadius: 2 }}></div>
                  <div style={{ background: '#ff7875', borderRadius: 2 }}></div>
                  {/* Bottom row - Low Energy */}
                  <div style={{ background: '#a7e489', borderRadius: 2 }}></div>
                  <div style={{ background: '#ffd666', borderRadius: 2 }}></div>
                  <div style={{ background: '#ffa39e', borderRadius: 2 }}></div>
                </div>
                <span style={{ fontWeight: 600, color: '#333' }}>Risk Matrix</span>
              </Button>
            </Popover>
            <Button
              size="large"
              icon={<EyeOutlined />}
              style={{
                borderColor: '#E23151',
                color: '#E23151',
                height: 40,
                borderRadius: 4,
                fontWeight: 600,
                borderWidth: '1.5px',
                fontSize: 14
              }}
              onClick={() => {
                // navigate('/alerts/ocpp')
                message.info('OCPP Logs page navigation commented out')
              }}
            >
              View OCPP Logs
            </Button>
            <Button type="primary" size="large" style={primaryButtonStyle} icon={<DownloadOutlined />} onClick={openDownloadModal}>
              Download Alert report
            </Button>
          </div>
        </div>
      </div>

      <div className="page-content">
        {/* Priority Cards - Always Visible */}
        {/* <Row gutter={[24, 24]} style={{ marginTop: 16 }}>
          {priorityStats.map(stat => (
            <Col xs={24} md={6} key={stat.title}>
              <Card className="priority-card" style={{ borderRadius: 4 }} bodyStyle={{ padding: '12px !important' }}>
                <div style={{ fontSize: 12, color: '#666666', marginBottom: 8, fontFamily: 'IBM Plex Sans, sans-serif' }}>
                  {stat.title}
                </div>

                <div style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: stat.color === 'red' ? '#ff4d4f' : stat.color === 'orange' ? '#faad14' : '#52c41a',
                  marginBottom: 12,
                  fontFamily: 'IBM Plex Sans, sans-serif',
                  lineHeight: '22px'
                }}>
                  {stat.total}
                </div>

                <div style={{
                  display: 'flex',
                  gap: 8,
                  marginBottom: 12,
                  fontSize: 12,
                  color: '#666666',
                  fontFamily: 'IBM Plex Sans, sans-serif'
                }}>
                  <span>Active: {stat.active}</span>
                  <span>Promoted: {stat.promoted}</span>
                </div>

                <div style={{
                  background: '#f0f0f0',
                  height: 12,
                  borderRadius: 12,
                  display: 'flex',
                  overflow: 'hidden',
                  marginBottom: 8
                }}>
                  {stat.active > 0 && (
                    <div style={{
                      background: '#52c41a',
                      width: `${(stat.active / stat.total) * 100}%`,
                      height: '100%'
                    }} />
                  )}

                  {stat.promoted > 0 && (
                    <div style={{
                      background: '#faad14',
                      width: `${(stat.promoted / stat.total) * 100}%`,
                      height: '100%'
                    }} />
                  )}
                </div>

                <div style={{
                  display: 'flex',
                  gap: 8,
                  fontSize: 10,
                  color: 'rgba(0,0,0,0.88)',
                  fontFamily: 'IBM Plex Sans, sans-serif'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#52c41a' }} />
                    <span>Active</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#faad14' }} />
                    <span>Promoted</span>
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row> */}
        {/* Risk Matrix moved to popover - original card hidden */}



        {/* Dashboard or Alerts Content */}
        {/* Dashboard content commented for next sprint */}
        {/* {viewMode === 'dashboard' ? (
          <div style={{ borderRadius: 4, overflow: 'hidden' }}>
            <DashboardContent />
          </div>
        ) : ( */}

        <div style={{ marginTop: 8 }}>
          <Tabs
            defaultActiveKey={activeTab}
            activeKey={activeTab}
            onChange={setActiveTab}
            style={{ marginLeft: 8, marginRight: 8 }}
            items={[{
              key: 'active',
              label: 'Active',
              children: (
                <div style={{ overflowX: 'auto' }}>
                  {/* Results counter and filter info */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ fontSize: 14, color: '#666' }}>
                        {(() => {
                          const totalAlerts = alerts.filter(a => a.state === activeTab).length
                          const filteredCount = filteredAlerts.length
                          const hasFilter = matrixFilter || priorityFilter || statusFilter || chartFilter

                          if (hasFilter && filteredCount !== totalAlerts) {
                            return `${filteredCount} out of ${totalAlerts} result${totalAlerts !== 1 ? 's' : ''}`
                          } else {
                            return `${filteredCount} result${filteredCount !== 1 ? 's' : ''}`
                          }
                        })()}
                      </div>

                      {/* Filter Tags */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        {matrixFilter.map((filter, index) => (
                          <Tag
                            key={`${filter.energyLevel}-${filter.criticality}`}
                            closable
                            onClose={() => removeMatrixFilter(index)}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Matrix:</span> {filter.energyLevel === 'H' ? 'High' : filter.energyLevel === 'M' ? 'Medium' : 'Low'} Energy - {filter.criticality === 'H' ? 'High' : filter.criticality === 'M' ? 'Medium' : 'Low'} Criticality
                          </Tag>
                        ))}
                        {priorityFilter && (
                                                    <Tag
                            key={`priority-filter-${priorityFilter}`}
                            closable
                            onClose={() => setPriorityFilter(null)}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Priority:</span> {priorityFilter.charAt(0).toUpperCase() + priorityFilter.slice(1)}
                          </Tag>
                        )}
                        {statusFilter && (
                                                    <Tag
                            key={`status-filter-${statusFilter}`}
                            closable
                            onClose={() => setStatusFilter(null)}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Status:</span> {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
                          </Tag>
                        )}
                        {chartFilter && (
                                                    <Tag
                            key={`chart-filter-${chartFilter}`}
                            closable
                            onClose={() => setChartFilter(null)}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Chart:</span> {chartFilter.charAt(0).toUpperCase() + chartFilter.slice(1)}
                          </Tag>
                        )}
                        {/* Table Column Filters */}
                        {tableFilters.charger && (
                          <>
                            {Array.isArray(tableFilters.charger) ? tableFilters.charger.map((value: string, index: number) => (
                              <Tag
                                key={`charger-filter-${value}-${index}`}
                                closable
                                onClose={() => {
                                  if (Array.isArray(tableFilters.charger)) {
                                    const newValues = tableFilters.charger.filter((v: string, i: number) => i !== index)
                                    setTableFilters(prev => ({
                                      ...prev,
                                      charger: newValues.length > 0 ? newValues : undefined
                                    }))
                                  }
                                }}
                                className="filter-tag"
                              >
                                <span style={{ fontWeight: 600 }}>Charger:</span> {value}
                              </Tag>
                            )) : (
                                                    <Tag
                            key={`charger-filter-${tableFilters.charger}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, charger: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Charger:</span> {tableFilters.charger}
                          </Tag>
                            )}
                          </>
                        )}
                        {tableFilters.alert && (
                                                    <Tag
                            key={`alert-filter-${tableFilters.alert}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, alert: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Alert:</span> {tableFilters.alert}
                          </Tag>
                        )}
                        {tableFilters.type && (
                                                    <Tag
                            key={`type-filter-${tableFilters.type}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, type: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Type:</span> {tableFilters.type}
                          </Tag>
                        )}
                        {tableFilters.priority && (
                                                    <Tag
                            key={`table-priority-filter-${tableFilters.priority}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, priority: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Priority:</span> {tableFilters.priority}
                          </Tag>
                        )}
                        {tableFilters.status && (
                                                    <Tag
                            key={`table-status-filter-${tableFilters.status}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, status: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Status:</span> {tableFilters.status}
                          </Tag>
                        )}
                        {tableFilters.linked && (
                                                    <Tag
                            key={`linked-filter-${tableFilters.linked}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, linked: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Linked:</span> {tableFilters.linked}
                          </Tag>
                        )}
                        {tableFilters.transaction && (
                                                    <Tag
                            key={`transaction-filter-${tableFilters.transaction}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, transaction: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Transaction:</span> {tableFilters.transaction === 'with' ? 'With transaction' : 'Without transaction'}
                          </Tag>
                        )}
                        {searchValue && (
                                                    <Tag
                            key={`search-filter-${searchValue}`}
                            closable
                            onClose={() => handleSearch('')}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Search:</span> {searchValue}
                          </Tag>
                        )}
                        {(matrixFilter.length > 0 || priorityFilter || statusFilter || chartFilter || Object.keys(tableFilters).some(key => tableFilters[key as keyof typeof tableFilters]) || searchValue) && (
                                                    <Tag
                            key="clear-all-filters"
                            closable
                            onClose={clearFilters}
                            className="filter-tag"
                            style={{
                              color: '#E23151',
                              borderColor: '#E23151',
                              backgroundColor: 'rgba(226, 49, 81, 0.15)'
                            }}
                          >
                            <span style={{ fontWeight: 600, color: '#E23151' }}>Clear All Filters</span>
                          </Tag>
                        )}
                        {tableFilters.chargerDetails && (
                          <>
                            {Array.isArray(tableFilters.chargerDetails) ? tableFilters.chargerDetails.map((value: string, index: number) => (
                              <Tag
                                key={`charger-details-filter-${value}-${index}`}
                                closable
                                onClose={() => {
                                  if (Array.isArray(tableFilters.chargerDetails)) {
                                    const newValues = tableFilters.chargerDetails.filter((v: string, i: number) => i !== index)
                                    setTableFilters(prev => ({
                                      ...prev,
                                      chargerDetails: newValues.length > 0 ? newValues : undefined
                                    }))
                                  }
                                }}
                                className="filter-tag"
                              >
                                <span style={{ fontWeight: 600 }}>Charger Details:</span> {value}
                              </Tag>
                            )) : (
                              <Tag
                                key={`charger-details-filter-${tableFilters.chargerDetails}`}
                                closable
                                onClose={() => setTableFilters(prev => ({ ...prev, chargerDetails: undefined }))}
                                className="filter-tag"
                              >
                                <span style={{ fontWeight: 600 }}>Charger Details:</span> {tableFilters.chargerDetails}
                              </Tag>
                            )}
                          </>
                        )}
                        {tableFilters.chargerType && (
                          <>
                            {Array.isArray(tableFilters.chargerType) ? tableFilters.chargerType.map((value: string, index: number) => (
                              <Tag
                                key={`charger-type-filter-${value}-${index}`}
                                closable
                                onClose={() => {
                                  if (Array.isArray(tableFilters.chargerType)) {
                                    const newValues = tableFilters.chargerType.filter((v: string, i: number) => i !== index)
                                    setTableFilters(prev => ({
                                      ...prev,
                                      chargerType: newValues.length > 0 ? newValues : undefined
                                    }))
                                  }
                                }}
                                className="filter-tag"
                              >
                                <span style={{ fontWeight: 600 }}>Charger Type:</span> {value}
                              </Tag>
                            )) : (
                              <Tag
                                key={`charger-type-filter-${tableFilters.chargerType}`}
                                closable
                                onClose={() => setTableFilters(prev => ({ ...prev, chargerType: undefined }))}
                                className="filter-tag"
                              >
                                <span style={{ fontWeight: 600 }}>Charger Type:</span> {tableFilters.chargerType}
                              </Tag>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* Action buttons for active alerts */}
                    {selectedRowKeys.length > 0 && (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <Button
                          type="primary"
                          onClick={() => handleAcknowledge(selectedRowKeys)}
                          style={{
                            backgroundColor: '#1890ff',
                            borderColor: '#1890ff',
                          }}
                        >
                          Acknowledge ({selectedRowKeys.length})
                        </Button>
                        <Button
                          type="primary"
                          onClick={() => handleCreateWork(selectedRowKeys)}
                          style={{
                            backgroundColor: '#E23151',
                            borderColor: '#E23151',
                          }}
                        >
                          Create Work ({selectedRowKeys.length})
                        </Button>
                      </div>
                    )}
                  </div>

                  <Table
                    key={tableKey}
                    columns={columns}
                    dataSource={(() => {
                      const data = filteredAlerts.filter(alert => alert && alert.key && alert.alertId);
                      console.log('Table data source:', data.length, 'items');
                      console.log('First item keys:', data[0] ? Object.keys(data[0]) : 'No data');
                      console.log('Selected row keys:', selectedRowKeys);
                      return data;
                    })()}
                    size="middle"
                    rowKey="key"
                    rowSelection={{
                      type: 'checkbox',
                      selectedRowKeys,
                      onChange: (keys: React.Key[]) => {
                        console.log('Row selection changed:', keys);
                        setSelectedRowKeys(keys);
                      },
                      preserveSelectedRowKeys: true,
                      onSelectAll: (selected: boolean, selectedRows: any[], changeRows: any[]) => {
                        if (selected) {
                          // Select all visible rows
                          const allKeys = filteredAlerts
                            .filter(alert => alert && alert.key && alert.alertId)
                            .map(alert => alert.key);
                          setSelectedRowKeys(allKeys);
                        } else {
                          // Deselect all
                          setSelectedRowKeys([]);
                        }
                      },
                      onSelect: (record: any, selected: boolean, selectedRows: any[], nativeEvent: Event) => {
                        if (selected) {
                          setSelectedRowKeys(prev => [...prev, record.key]);
                        } else {
                          setSelectedRowKeys(prev => prev.filter(key => key !== record.key));
                        }
                      },
                      getCheckboxProps: (record: any) => ({
                        name: record.alertId,
                      }),
                    }}
                    pagination={{
                      pageSize: 20,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      style: { padding: '16px 24px 16px 0' },
                      showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
                    }}
                    scroll={{ x: 'max-content' }}
                    showHeader={true}
                    style={{ 
                      borderRadius: 4, 
                      overflow: 'hidden',
                      width: '100%',
                      tableLayout: 'fixed'
                    }}
                    onChange={(pagination, filters, sorter) => {
                      handleTableFilterChange(filters)
                    }}
                    onRow={record => ({
                      onClick: () => {
                        if (record.type === 'Logged Fault' || record.type === 'Derived Fault') openDetailsModal(record)
                      },
                      style: (record.type === 'Logged Fault' || record.type === 'Derived Fault') ? { cursor: 'pointer' } : {},
                    })}
                    locale={{
                      emptyText: (
                        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                          No matching records found
                        </div>
                      )
                    }}
                  />
                </div>
              ),
            }, {
              key: 'promoted',
              label: 'Promoted',
              children: (
                <div style={{ overflowX: 'auto' }}>
                  {/* Results counter and filter info */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ fontSize: 14, color: '#666' }}>
                        {(() => {
                          const totalAlerts = alerts.filter(a => a.state === activeTab).length
                          const filteredCount = filteredAlerts.length
                          const hasFilter = matrixFilter || priorityFilter || statusFilter || chartFilter

                          if (hasFilter && filteredCount !== totalAlerts) {
                            return `${filteredCount} out of ${totalAlerts} result${totalAlerts !== 1 ? 's' : ''}`
                          } else {
                            return `${filteredCount} result${filteredCount !== 1 ? 's' : ''}`
                          }
                        })()}
                      </div>

                      {/* Filter Tags */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        {matrixFilter.map((filter, index) => (
                          <Tag
                            key={`${filter.energyLevel}-${filter.criticality}`}
                            closable
                            onClose={() => removeMatrixFilter(index)}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Matrix:</span> {filter.energyLevel === 'H' ? 'High' : filter.energyLevel === 'M' ? 'Medium' : 'Low'} Energy - {filter.criticality === 'H' ? 'High' : filter.criticality === 'M' ? 'Medium' : 'Low'} Criticality
                          </Tag>
                        ))}
                        {priorityFilter && (
                          <Tag
                            key={`priority-filter-${priorityFilter}`}
                            closable
                            onClose={() => setPriorityFilter(null)}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Priority:</span> {priorityFilter.charAt(0).toUpperCase() + priorityFilter.slice(1)}
                          </Tag>
                        )}
                        {statusFilter && (
                          <Tag
                            key={`status-filter-${statusFilter}`}
                            closable
                            onClose={() => setStatusFilter(null)}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Status:</span> {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
                          </Tag>
                        )}
                        {chartFilter && (
                          <Tag
                            key={`chart-filter-${chartFilter}`}
                            closable
                            onClose={() => setChartFilter(null)}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Chart:</span> {chartFilter.charAt(0).toUpperCase() + chartFilter.slice(1)}
                          </Tag>
                        )}
                        {/* Table Column Filters */}
                        {tableFilters.charger && (
                          <>
                            {Array.isArray(tableFilters.charger) ? tableFilters.charger.map((value: string, index: number) => (
                              <Tag
                                key={`charger-filter-${value}-${index}`}
                                closable
                                onClose={() => {
                                  if (Array.isArray(tableFilters.charger)) {
                                    const newValues = tableFilters.charger.filter((v: string, i: number) => i !== index)
                                    setTableFilters(prev => ({
                                      ...prev,
                                      charger: newValues.length > 0 ? newValues : undefined
                                    }))
                                  }
                                }}
                                className="filter-tag"
                              >
                                <span style={{ fontWeight: 600 }}>Charger:</span> {value}
                              </Tag>
                            )) : (
                          <Tag
                            key={`charger-filter-${tableFilters.charger}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, charger: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Charger:</span> {tableFilters.charger}
                          </Tag>
                            )}
                          </>
                        )}
                        {tableFilters.alert && (
                          <Tag
                            key={`alert-filter-${tableFilters.alert}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, alert: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Alert:</span> {tableFilters.alert}
                          </Tag>
                        )}
                        {tableFilters.type && (
                          <Tag
                            key={`type-filter-${tableFilters.type}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, type: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Type:</span> {tableFilters.type}
                          </Tag>
                        )}
                        {tableFilters.priority && (
                          <Tag
                            key={`table-priority-filter-${tableFilters.priority}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, priority: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Priority:</span> {tableFilters.priority}
                          </Tag>
                        )}
                        {tableFilters.status && (
                          <Tag
                            key={`table-status-filter-${tableFilters.status}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, status: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Status:</span> {tableFilters.status}
                          </Tag>
                        )}
                        {tableFilters.linked && (
                          <Tag
                            key={`linked-filter-${tableFilters.linked}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, linked: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Linked:</span> {tableFilters.linked}
                          </Tag>
                        )}
                        {tableFilters.transaction && (
                          <Tag
                            key={`transaction-filter-${tableFilters.transaction}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, transaction: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Transaction:</span> {tableFilters.transaction === 'with' ? 'With transaction' : 'Without transaction'}
                          </Tag>
                        )}
                        {searchValue && (
                          <Tag
                            key={`search-filter-${searchValue}`}
                            closable
                            onClose={() => handleSearch('')}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Search:</span> {searchValue}
                          </Tag>
                        )}
                        {(matrixFilter.length > 0 || priorityFilter || statusFilter || chartFilter || Object.keys(tableFilters).some(key => tableFilters[key as keyof typeof tableFilters]) || searchValue) && (
                          <Tag
                            key="clear-all-filters"
                            closable
                            onClose={clearFilters}
                            className="filter-tag"
                            style={{
                              color: '#E23151',
                              borderColor: '#E23151',
                              backgroundColor: 'rgba(226, 49, 81, 0.15)'
                            }}
                          >
                            <span style={{ fontWeight: 600, color: '#E23151' }}>Clear All Filters</span>
                          </Tag>
                        )}
                      </div>
                    </div>
                  </div>
                  <Table
                    key={tableKey}
                    columns={columns}
                    dataSource={(() => {
                      const data = filteredAlerts.filter(alert => alert && alert.key && alert.alertId);
                      console.log('Table data source:', data.length, 'items');
                      console.log('First item keys:', data[0] ? Object.keys(data[0]) : 'No data');
                      console.log('Selected row keys:', selectedRowKeys);
                      return data;
                    })()}
                    size="middle"
                    rowKey="key"
                    rowSelection={{
                      type: 'checkbox',
                      selectedRowKeys,
                      onChange: (keys: React.Key[]) => {
                        console.log('Row selection changed:', keys);
                        setSelectedRowKeys(keys);
                      },
                      preserveSelectedRowKeys: true,
                      onSelectAll: (selected: boolean, selectedRows: any[], changeRows: any[]) => {
                        if (selected) {
                          // Select all visible rows
                          const allKeys = filteredAlerts
                            .filter(alert => alert && alert.key && alert.alertId)
                            .map(alert => alert.key);
                          setSelectedRowKeys(allKeys);
                        } else {
                          // Deselect all
                          setSelectedRowKeys([]);
                        }
                      },
                      onSelect: (record: any, selected: boolean, selectedRows: any[], nativeEvent: Event) => {
                        if (selected) {
                          setSelectedRowKeys(prev => [...prev, record.key]);
                        } else {
                          setSelectedRowKeys(prev => prev.filter(key => key !== record.key));
                        }
                      },
                      getCheckboxProps: (record: any) => ({
                        name: record.alertId,
                      }),
                    }}
                    pagination={{
                      pageSize: 20,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      style: { padding: '16px 24px 16px 0' },
                      showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
                    }}
                    scroll={{ x: 'max-content' }}
                    showHeader={true}
                    style={{ 
                      borderRadius: 4, 
                      overflow: 'hidden',
                      width: '100%',
                      tableLayout: 'fixed'
                    }}
                    onChange={(pagination, filters, sorter) => {
                      handleTableFilterChange(filters)
                    }}
                    onRow={record => ({
                      onClick: () => {
                        if (record.type === 'Logged Fault' || record.type === 'Derived Fault') openDetailsModal(record)
                      },
                      style: (record.type === 'Logged Fault' || record.type === 'Derived Fault') ? { cursor: 'pointer' } : {},
                    })}
                    locale={{
                      emptyText: (
                        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                          No matching records found
                        </div>
                      )
                    }}
                  />
                </div>
              ),
            }, {
              key: 'acknowledged',
              label: 'Acknowledged',
              children: (
                <div style={{ overflowX: 'auto' }}>
                  {/* Results counter and filter info */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ fontSize: 14, color: '#666' }}>
                        {(() => {
                          const totalAlerts = alerts.filter(a => a.state === 'acknowledged').length
                          const filteredCount = filteredAlerts.length
                          const hasFilter = matrixFilter || priorityFilter || statusFilter || chartFilter

                          if (hasFilter && filteredCount !== totalAlerts) {
                            return `${filteredCount} out of ${totalAlerts} result${totalAlerts !== 1 ? 's' : ''}`
                          } else {
                            return `${filteredCount} result${filteredCount !== 1 ? 's' : ''}`
                          }
                        })()}
                      </div>

                      {/* Filter Tags */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        {matrixFilter.map((filter, index) => (
                          <Tag
                            key={`${filter.energyLevel}-${filter.criticality}`}
                            closable
                            onClose={() => removeMatrixFilter(index)}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Matrix:</span> {filter.energyLevel === 'H' ? 'High' : filter.energyLevel === 'M' ? 'Medium' : 'Low'} Energy - {filter.criticality === 'H' ? 'High' : filter.criticality === 'M' ? 'Medium' : 'Low'} Criticality
                          </Tag>
                        ))}
                        {priorityFilter && (
                          <Tag
                            key={`priority-filter-${priorityFilter}`}
                            closable
                            onClose={() => setPriorityFilter(null)}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Priority:</span> {priorityFilter.charAt(0).toUpperCase() + priorityFilter.slice(1)}
                          </Tag>
                        )}
                        {statusFilter && (
                          <Tag
                            key={`status-filter-${statusFilter}`}
                            closable
                            onClose={() => setStatusFilter(null)}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Status:</span> {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
                          </Tag>
                        )}
                        {chartFilter && (
                          <Tag
                            key={`chart-filter-${chartFilter}`}
                            closable
                            onClose={() => setChartFilter(null)}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Chart:</span> {chartFilter.charAt(0).toUpperCase() + chartFilter.slice(1)}
                          </Tag>
                        )}
                        {/* Table Column Filters */}
                        {tableFilters.charger && (
                          <>
                            {Array.isArray(tableFilters.charger) ? tableFilters.charger.map((value: string, index: number) => (
                              <Tag
                                key={`charger-filter-${value}-${index}`}
                                closable
                                onClose={() => {
                                  if (Array.isArray(tableFilters.charger)) {
                                    const newValues = tableFilters.charger.filter((v: string, i: number) => i !== index)
                                    setTableFilters(prev => ({
                                      ...prev,
                                      charger: newValues.length > 0 ? newValues : undefined
                                    }))
                                  }
                                }}
                                className="filter-tag"
                              >
                                <span style={{ fontWeight: 600 }}>Charger:</span> {value}
                              </Tag>
                            )) : (
                              <Tag
                                key={`charger-filter-${tableFilters.charger}`}
                                closable
                                onClose={() => setTableFilters(prev => ({ ...prev, charger: undefined }))}
                                className="filter-tag"
                              >
                                <span style={{ fontWeight: 600 }}>Charger:</span> {tableFilters.charger}
                              </Tag>
                            )}
                          </>
                        )}
                        {tableFilters.alert && (
                          <Tag
                            key={`alert-filter-${tableFilters.alert}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, alert: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Alert:</span> {tableFilters.alert}
                          </Tag>
                        )}
                        {tableFilters.type && (
                          <Tag
                            key={`type-filter-${tableFilters.type}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, type: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Type:</span> {tableFilters.type}
                          </Tag>
                        )}
                        {tableFilters.priority && (
                          <Tag
                            key={`table-priority-filter-${tableFilters.priority}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, priority: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Priority:</span> {tableFilters.priority}
                          </Tag>
                        )}
                        {tableFilters.status && (
                          <Tag
                            key={`table-status-filter-${tableFilters.status}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, status: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Status:</span> {tableFilters.status}
                          </Tag>
                        )}
                        {tableFilters.linked && (
                          <Tag
                            key={`linked-filter-${tableFilters.linked}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, linked: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Linked:</span> {tableFilters.linked}
                          </Tag>
                        )}
                        {tableFilters.transaction && (
                          <Tag
                            key={`transaction-filter-${tableFilters.transaction}`}
                            closable
                            onClose={() => setTableFilters(prev => ({ ...prev, transaction: undefined }))}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Transaction:</span> {tableFilters.transaction === 'with' ? 'With transaction' : 'Without transaction'}
                          </Tag>
                        )}
                        {searchValue && (
                          <Tag
                            key={`search-filter-${searchValue}`}
                            closable
                            onClose={() => handleSearch('')}
                            className="filter-tag"
                          >
                            <span style={{ fontWeight: 600 }}>Search:</span> {searchValue}
                          </Tag>
                        )}
                        {(matrixFilter.length > 0 || priorityFilter || statusFilter || chartFilter || Object.keys(tableFilters).some(key => tableFilters[key as keyof typeof tableFilters]) || searchValue) && (
                          <Tag
                            key="clear-all-filters"
                            closable
                            onClose={clearFilters}
                            className="filter-tag"
                            style={{
                              color: '#E23151',
                              borderColor: '#E23151',
                              backgroundColor: 'rgba(226, 49, 81, 0.15)'
                            }}
                          >
                            <span style={{ fontWeight: 600, color: '#E23151' }}>Clear All Filters</span>
                          </Tag>
                        )}
                        {tableFilters.chargerDetails && (
                          <>
                            {Array.isArray(tableFilters.chargerDetails) ? tableFilters.chargerDetails.map((value: string, index: number) => (
                              <Tag
                                key={`charger-details-filter-${value}-${index}`}
                                closable
                                onClose={() => {
                                  if (Array.isArray(tableFilters.chargerDetails)) {
                                    const newValues = tableFilters.chargerDetails.filter((v: string, i: number) => i !== index)
                                    setTableFilters(prev => ({
                                      ...prev,
                                      chargerDetails: newValues.length > 0 ? newValues : undefined
                                    }))
                                  }
                                }}
                                className="filter-tag"
                              >
                                <span style={{ fontWeight: 600 }}>Charger Details:</span> {value}
                              </Tag>
                            )) : (
                              <Tag
                                key={`charger-details-filter-${tableFilters.chargerDetails}`}
                                closable
                                onClose={() => setTableFilters(prev => ({ ...prev, chargerDetails: undefined }))}
                                className="filter-tag"
                              >
                                <span style={{ fontWeight: 600 }}>Charger Details:</span> {tableFilters.chargerDetails}
                              </Tag>
                            )}
                          </>
                        )}
                        {tableFilters.chargerType && (
                          <>
                            {Array.isArray(tableFilters.chargerType) ? tableFilters.chargerType.map((value: string, index: number) => (
                              <Tag
                                key={`charger-type-filter-${value}-${index}`}
                                closable
                                onClose={() => {
                                  if (Array.isArray(tableFilters.chargerType)) {
                                    const newValues = tableFilters.chargerType.filter((v: string, i: number) => i !== index)
                                    setTableFilters(prev => ({
                                      ...prev,
                                      chargerType: newValues.length > 0 ? newValues : undefined
                                    }))
                                  }
                                }}
                                className="filter-tag"
                              >
                                <span style={{ fontWeight: 600 }}>Charger Type:</span> {value}
                              </Tag>
                            )) : (
                              <Tag
                                key={`charger-type-filter-${tableFilters.chargerType}`}
                                closable
                                onClose={() => setTableFilters(prev => ({ ...prev, chargerType: undefined }))}
                                className="filter-tag"
                              >
                                <span style={{ fontWeight: 600 }}>Charger Type:</span> {tableFilters.chargerType}
                              </Tag>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* Action buttons for acknowledged alerts */}
                    {selectedRowKeys.length > 0 && (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <Button
                          type="primary"
                          onClick={() => handlePromote(selectedRowKeys)}
                          style={{
                            backgroundColor: '#52c41a',
                            borderColor: '#52c41a',
                          }}
                        >
                          Promote ({selectedRowKeys.length})
                        </Button>
                      </div>
                    )}
                  </div>

                  <Table
                    key={tableKey}
                    columns={columns}
                    dataSource={(() => {
                      const data = filteredAlerts.filter(alert => alert && alert.key && alert.alertId);
                      console.log('Table data source:', data.length, 'items');
                      console.log('First item keys:', data[0] ? Object.keys(data[0]) : 'No data');
                      console.log('Selected row keys:', selectedRowKeys);
                      return data;
                    })()}
                    size="middle"
                    rowKey="key"
                    rowSelection={{
                      type: 'checkbox',
                      selectedRowKeys,
                      onChange: (keys: React.Key[]) => {
                        console.log('Row selection changed:', keys);
                        setSelectedRowKeys(keys);
                      },
                      preserveSelectedRowKeys: true,
                      onSelectAll: (selected: boolean, selectedRows: any[], changeRows: any[]) => {
                        if (selected) {
                          // Select all visible rows
                          const allKeys = filteredAlerts
                            .filter(alert => alert && alert.key && alert.alertId)
                            .map(alert => alert.key);
                          setSelectedRowKeys(allKeys);
                        } else {
                          // Deselect all
                          setSelectedRowKeys([]);
                        }
                      },
                      onSelect: (record: any, selected: boolean, selectedRows: any[], nativeEvent: Event) => {
                        if (selected) {
                          setSelectedRowKeys(prev => [...prev, record.key]);
                        } else {
                          setSelectedRowKeys(prev => prev.filter(key => key !== record.key));
                        }
                      },
                      getCheckboxProps: (record: any) => ({
                        name: record.alertId,
                      }),
                    }}
                    pagination={{
                      pageSize: 20,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      style: { padding: '16px 24px 16px 0' },
                      showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
                    }}
                    scroll={{ x: 'max-content' }}
                    showHeader={true}
                    style={{ 
                      borderRadius: 4, 
                      overflow: 'hidden',
                      width: '100%',
                      tableLayout: 'fixed'
                    }}
                    onChange={(pagination, filters, sorter) => {
                      handleTableFilterChange(filters)
                    }}
                    onRow={record => ({
                      onClick: () => {
                        if (record.type === 'Logged Fault' || record.type === 'Derived Fault') openDetailsModal(record)
                      },
                      style: (record.type === 'Logged Fault' || record.type === 'Derived Fault') ? { cursor: 'pointer' } : {},
                    })}
                    locale={{
                      emptyText: (
                        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                          No matching records found
                        </div>
                      )
                    }}
                  />
                </div>
              ),
            },
          ]}
        />
        </div>

        <Modal
          open={configModal.open}
          title={null}
          onCancel={handleConfigCancel}
          footer={null}
          width={480}
          zIndex={1005}
          maskStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
          destroyOnClose={false}
          centered={true}
        >
          {configModal.alert && (
            <div style={{ position: 'relative' }}>

              {/* Title */}
              <div style={{
                fontSize: 20,
                fontWeight: 700,
                color: 'rgba(0,0,0,0.88)',
                marginBottom: 20,
                fontFamily: 'IBM Plex Sans, sans-serif',
                lineHeight: '30px'
              }}>
                Alert Configuration
              </div>

              {/* Information Section */}
              <div style={{
                background: '#f8f9fa',
                border: '1px solid #e9ecef',
                borderRadius: 8,
                padding: 17,
                marginBottom: 20,
                position: 'relative'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 8
                }}>
                  <SettingOutlined style={{ color: '#333333', fontSize: 16 }} />
                  <span style={{
                    fontWeight: 600,
                    color: '#333333',
                    fontSize: 14,
                    fontFamily: 'IBM Plex Sans, sans-serif'
                  }}>
                    How Alert Configuration Works
                  </span>
                </div>
                <div style={{
                  color: '#666666',
                  fontSize: 13,
                  lineHeight: '19.5px',
                  fontFamily: 'IBM Plex Sans, sans-serif'
                }}>
                  <div style={{ marginBottom: 8 }}>
                    Set the threshold for how often an event must occur in a day before
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    R-One triggers an alert.
                  </div>
                  <div style={{ marginBottom: 8, fontWeight: 600 }}>
                    1. Choose to apply this threshold by Make or by Make & Model
                  </div>
                  <div style={{ marginBottom: 8, fontWeight: 600 }}>
                    2. R-One will monitor daily event counts and raise an alert when the threshold is crossed
                  </div>
                  <div>
                    This helps tailor alerts to the specific behaviour of each charger
                  </div>
                  <div>
                    type.
                  </div>
                </div>
              </div>

              {/* Form Fields */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Alert Name */}
                <div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    marginBottom: 8
                  }}>
                    <span style={{ color: '#ff4d4f', fontSize: 14, marginRight: 4 }}>*</span>
                    <span style={{
                      fontSize: 14,
                      color: 'rgba(0,0,0,0.88)',
                      fontFamily: 'IBM Plex Sans, sans-serif',
                      lineHeight: '22px'
                    }}>
                      Alert Name
                    </span>
                  </div>
                  <Input
                    value={configForm.alertName}
                    maxLength={100}
                    onChange={e => handleConfigChange('alertName', e.target.value)}
                    placeholder="e.g Contactor Wear"
                    style={{
                      height: 32,
                      borderRadius: 8,
                      border: '1px solid #d9d9d9',
                      background: '#ffffff',
                      color: 'rgba(0,0,0,0.88)',
                      fontFamily: 'IBM Plex Sans, sans-serif',
                      fontSize: 14
                    }}
                  />
                  {configForm.errors.alertName && (
                    <div style={{ color: '#ff4d4f', fontSize: 12, marginTop: 4 }}>
                      {configForm.errors.alertName}
                    </div>
                  )}
                </div>

                {/* Error Code Criticality and Threshold Row */}
                <div style={{ display: 'flex', gap: 20 }}>
                  {/* Error Code Criticality */}
                  <div style={{ flex: 1 }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      marginBottom: 8
                    }}>
                      <span style={{ color: '#ff4d4f', fontSize: 14, marginRight: 4 }}>*</span>
                      <span style={{
                        fontSize: 14,
                        color: 'rgba(0,0,0,0.88)',
                        fontFamily: 'IBM Plex Sans, sans-serif',
                        lineHeight: '22px'
                      }}>
                        Error Code Criticality
                      </span>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <AntdSelect
                        value={configForm.criticality}
                        onChange={v => handleConfigChange('criticality', v)}
                        style={{
                          width: '100%',
                          height: 32,
                          borderRadius: 8,
                          background: '#ffffff'
                        }}
                        options={[
                          { value: 'High', label: 'High' },
                          { value: 'Medium', label: 'Medium' },
                          { value: 'Low', label: 'Low' }
                        ]}
                        placeholder="Select criticality"
                      />
                      <div style={{
                        position: 'absolute',
                        right: 12,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        pointerEvents: 'none'
                      }}>
                        <DownOutlined style={{ fontSize: 12, color: '#666' }} />
                      </div>
                    </div>
                    {configForm.errors.criticality && (
                      <div style={{ color: '#ff4d4f', fontSize: 12, marginTop: 4 }}>
                        {configForm.errors.criticality}
                      </div>
                    )}
                  </div>

                  {/* Threshold */}
                  <div style={{ flex: 1 }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      marginBottom: 8
                    }}>
                      <span style={{ color: '#ff4d4f', fontSize: 14, marginRight: 4 }}>*</span>
                      <span style={{
                        fontSize: 14,
                        color: 'rgba(0,0,0,0.88)',
                        fontFamily: 'IBM Plex Sans, sans-serif',
                        lineHeight: '22px'
                      }}>
                        Threshold
                      </span>
                    </div>
                    <Input
                      type="number"
                      min={1}
                      value={configForm.threshold}
                      onChange={e => handleConfigChange('threshold', e.target.value)}
                      placeholder="e.g. 5"
                      suffix="times per day"
                      style={{
                        height: 32,
                        borderRadius: 8,
                        border: '1px solid #d9d9d9',
                        background: '#ffffff',
                        color: 'rgba(0,0,0,0.88)',
                        fontFamily: 'IBM Plex Sans, sans-serif',
                        fontSize: 14
                      }}
                    />
                    {configForm.errors.threshold && (
                      <div style={{ color: '#ff4d4f', fontSize: 12, marginTop: 4 }}>
                        {configForm.errors.threshold}
                      </div>
                    )}
                  </div>
                </div>

                {/* Alert Mapping */}
                <div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    marginBottom: 8
                  }}>
                    <span style={{ color: '#ff4d4f', fontSize: 14, marginRight: 4 }}>*</span>
                    <span style={{
                      fontSize: 14,
                      color: 'rgba(0,0,0,0.88)',
                      fontFamily: 'IBM Plex Sans, sans-serif',
                      lineHeight: '22px'
                    }}>
                      Alert Mapping
                    </span>
                  </div>
                  <TreeSelect
                    value={configForm.mapping}
                    onChange={v => handleConfigChange('mapping', v)}
                    style={{
                      width: '100%',
                      height: 32,
                      borderRadius: 8,
                      background: '#ffffff'
                    }}
                    treeData={[
                      {
                        title: 'Exicom',
                        value: 'Exicom',
                        selectable: false,
                        children: [
                          { title: 'Exicom Model A', value: 'Exicom_Model A' },
                          { title: 'Exicom Model B', value: 'Exicom_Model B' },
                          { title: 'Exicom Model C', value: 'Exicom_Model C' }
                        ]
                      },
                      {
                        title: 'ABB',
                        value: 'ABB',
                        selectable: false,
                        children: [
                          { title: 'Terra 184', value: 'ABB_Terra 184' },
                          { title: 'Terra 54', value: 'ABB_Terra 54' },
                          { title: 'Terra 184 DC', value: 'ABB_Terra 184 DC' }
                        ]
                      },
                      {
                        title: 'Delta',
                        value: 'Delta',
                        selectable: false,
                        children: [
                          { title: 'DC Wallbox', value: 'Delta_DC Wallbox' },
                          { title: 'AC Wallbox', value: 'Delta_AC Wallbox' }
                        ]
                      },
                      {
                        title: 'Tesla',
                        value: 'Tesla',
                        selectable: false,
                        children: [
                          { title: 'Supercharger V3', value: 'Tesla_Supercharger V3' },
                          { title: 'Supercharger V2', value: 'Tesla_Supercharger V2' }
                        ]
                      },
                      {
                        title: 'Chargepoint',
                        value: 'Chargepoint',
                        selectable: false,
                        children: [
                          { title: 'Express 250', value: 'Chargepoint_Express 250' },
                          { title: 'Express 500', value: 'Chargepoint_Express 500' }
                        ]
                      },
                      {
                        title: 'Tritium',
                        value: 'Tritium',
                        selectable: false,
                        children: [
                          { title: 'Veefil-PK', value: 'Tritium_Veefil-PK' },
                          { title: 'Veefil-RT', value: 'Tritium_Veefil-RT' }
                        ]
                      },
                      {
                        title: 'Siemens',
                        value: 'Siemens',
                        selectable: false,
                        children: [
                          { title: 'VersiCharge', value: 'Siemens_VersiCharge' },
                          { title: 'Sicharge', value: 'Siemens_Sicharge' }
                        ]
                      },
                      {
                        title: 'Evgo',
                        value: 'Evgo',
                        selectable: false,
                        children: [
                          { title: 'Fast Charger Pro', value: 'Evgo_Fast Charger Pro' },
                          { title: 'Fast Charger Lite', value: 'Evgo_Fast Charger Lite' }
                        ]
                      }
                    ]}
                    placeholder="Select mapping"
                  />
                  {configForm.errors.mapping && (
                    <div style={{ color: '#ff4d4f', fontSize: 12, marginTop: 4 }}>
                      {configForm.errors.mapping}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 12,
                marginTop: 20
              }}>
                <Button
                  onClick={handleConfigCancel}
                  style={{
                    height: 32,
                    padding: '0 16px',
                    background: '#ffffff',
                    border: '1px solid #d9d9d9',
                    color: 'rgba(0,0,0,0.88)',
                    borderRadius: 6,
                    fontFamily: 'IBM Plex Sans, sans-serif',
                    fontSize: 14,
                    fontWeight: 400,
                    boxShadow: '0px_2px_0px_0px_rgba(0,0,0,0.02)'
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="primary"
                  onClick={handleConfigSave}
                  style={{
                    height: 32,
                    padding: '0 16px',
                    background: '#e23151',
                    border: '1px solid #e23151',
                    color: '#ffffff',
                    borderRadius: 6,
                    fontFamily: 'IBM Plex Sans, sans-serif',
                    fontSize: 14,
                    fontWeight: 500,
                    boxShadow: '0px_2px_0px_0px_rgba(255,5,5,0.06)'
                  }}
                >
                  Update Configuration
                </Button>
              </div>
            </div>
          )}
        </Modal>
        <Modal
          open={detailsModal.open}
          title={null}
          onCancel={closeDetailsModal}
          footer={null}
          width={1200}
          zIndex={1000}
          maskStyle={{ backgroundColor: (configModal.open || ocppLogsModal.open) ? 'rgba(0, 0, 0, 0.05)' : 'rgba(0, 0, 0, 0.45)' }}
          destroyOnClose={false}
          centered={true}
          closeIcon={null}
        >
          {detailsModal.alert && (
            <div style={{ background: '#fff', borderRadius: 8, padding: '0', width: '100%', boxSizing: 'border-box' }}>
              {/* Compact Header */}
              <div style={{ padding: '12px 0 12px 0', borderBottom: '1px solid #f0f0f0', width: '100%', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ fontSize: 18, fontWeight: 600, color: '#262626' }}>
                  {detailsModal.alert.alert || 'Alert'}
                </div>
                      <span style={{ 
                        background: '#E23151', 
                        color: '#fff', 
                        borderRadius: 4, 
                        padding: '2px 8px', 
                        fontWeight: 500, 
                        fontSize: 11 
                      }}>
                        ID: {detailsModal.alert.alertId}
                      </span>
                </div>

                </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                {/* <Button
                  type="default"
                  icon={<SettingOutlined />}
                      size="small"
                  style={{
                        color: '#E23151',
                        borderColor: '#E23151',
                        padding: '4px 8px',
                        minWidth: 'auto',
                        height: 'auto',
                        fontSize: '11px'
                      }}
                      onClick={() => openConfigModal(detailsModal.alert)}
                >
                  Alert Configuration
                </Button> */}
                    <Button
                      type="text"
                      size="small"
                      icon={<span style={{ color: '#666', fontSize: 16, fontWeight: 700 }}>&times;</span>}
                      style={{ 
                        height: 'auto',
                        padding: '4px',
                        minWidth: 'auto',
                        border: 'none'
                      }}
                      onClick={closeDetailsModal}
                    />
              </div>
              </div>
                <div style={{ color: '#666', fontSize: 13, lineHeight: '1.4' }}>
                  {detailsModal.alert.description || ''}
                </div>
              </div>

              {/* Compact Summary Grid */}
              <div style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0', width: '100%' }}>
                <div style={{ display: 'flex', flexDirection: 'row', gap: 12, fontSize: 12, justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: 600, color: '#888', marginBottom: 2 }}>Error Code</div>
                    <div style={{ color: '#262626', fontSize: 11 }}>
                      {detailsModal.alert.errorCode || 'OCPP_ERR_001'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: '#888', marginBottom: 2 }}>Charger</div>
                    <div style={{ color: '#262626', fontSize: 11 }}>
                      <div style={{ marginBottom: 1 }}>CPID: {detailsModal.alert.charger?.cpid || '—'}</div>
                      <div>Serial: {detailsModal.alert.serialId || '2190192948213221'}</div>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: '#888', marginBottom: 2 }}>Station</div>
                    <div style={{ color: '#262626' }}>{detailsModal.alert.charger?.station || '—'}</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: '#888', marginBottom: 2 }}>Priority</div>
                    <div>
                      <span style={{ background: '#ff4d4f', color: '#fff', borderRadius: 3, padding: '1px 6px', fontWeight: 600, fontSize: 11 }}>
                        {detailsModal.alert.priority || '—'}
                        </span>
                      </div>
                        </div>
                  <div>
                    <div style={{ fontWeight: 600, color: '#888', marginBottom: 2 }}>Type</div>
                    <div style={{ color: '#262626' }}>{detailsModal.alert.type || '—'}</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: '#888', marginBottom: 2 }}>Received</div>
                    <div style={{ color: '#262626', fontSize: 11 }}>
                      {detailsModal.alert.received ? new Date(detailsModal.alert.received).toLocaleString('en-GB', { 
                                day: '2-digit',
                        month: 'short', 
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false
                      }) : '—'}
                            </div>
                            </div>
                  <div>
                    <div style={{ fontWeight: 600, color: '#888', marginBottom: 2 }}>Occurrences</div>
                    <div>
                      <span style={{ background: '#ff4d4f', color: '#fff', borderRadius: 3, padding: '1px 6px', fontWeight: 600, fontSize: 11 }}>
                        {generateAlertOccurrences().length}
                              </span>
                            </div>
                          </div>
                      </div>
              </div>

              {/* Compact Availability Chart */}
              <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: '#262626' }}>Availability Timeline</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <WarningOutlined style={{ fontSize: 14, color: blinkState ? '#ff4d4f' : '#faad14' }} />
                    <span style={{ fontSize: 12, color: '#666' }}>{generateAlertOccurrences().length} alerts</span>
                  </div>
                </div>
                
                {/* Compact Legend */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                  {Object.entries(AVAILABILITY_COLORS).map(([label, color]) => (
                    <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: '#666' }}>
                      <span style={{ width: 10, height: 6, borderRadius: 1, background: color, display: 'inline-block' }} /> {label}
                    </span>
                  ))}
                </div>

                {/* Compact Chart */}
                <div style={{ position: 'relative', background: '#eee', borderRadius: 4, height: 24, marginBottom: 3, width: '100%', overflow: 'hidden', display: 'flex' }}>
                  {mockStatusIntervals.map((seg, i) => {
                    const widthPct = ((seg.end - seg.start) / 1440) * 100
                    return (
                      <div key={i} style={{
                        width: `${widthPct}%`,
                        height: '100%',
                        background: AVAILABILITY_COLORS[seg.status],
                        borderTopLeftRadius: i === 0 ? 4 : 0,
                        borderBottomLeftRadius: i === 0 ? 4 : 0,
                        borderTopRightRadius: i === mockStatusIntervals.length - 1 ? 4 : 0,
                        borderBottomRightRadius: i === mockStatusIntervals.length - 1 ? 4 : 0,
                      }} />
                    )
                  })}

                  {/* Compact Alert Occurrence Lines */}
                  {detailsModal.alert && generateAlertOccurrences().map((occurrence, index) => {
                    const leftPct = (occurrence.minutesFromStart / 1440) * 100
                    return (
                      <div key={index} style={{
                        position: 'absolute',
                        left: `calc(${leftPct}% - 1px)`,
                        top: 0,
                        width: 2,
                        height: '100%',
                        background: '#ff4d4f',
                        zIndex: 3,
                        cursor: 'pointer',
                        boxShadow: '0 0 4px #ff4d4f',
                        borderRadius: '1px'
                      }}
                        onClick={() => handleGraphAlertClick(index)}
                      >
                        <div style={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          width: '16px',
                          height: '16px',
                          background: '#ff4d4f',
                          borderRadius: '50%',
                          border: '1px solid #fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '9px',
                          fontWeight: 'bold',
                          color: '#fff',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                          zIndex: 4
                        }}>
                          {index + 1}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Compact Time Labels */}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#888' }}>
                  <span>00:00</span>
                  <span>06:00</span>
                  <span>12:00</span>
                  <span>18:00</span>
                  <span>23:59</span>
                </div>
              </div>

              {/* Compact Occurrences Table */}
              <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0', width: '100%' }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8, color: '#262626' }}>Event Occurrences</div>
                <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                  <Table
                    columns={occurrencesColumns}
                    dataSource={generateOccurrencesTableData()}
                    pagination={false}
                    size="small"
                    style={{ fontSize: 13 }}
                    scroll={{ y: 300 }}
                    className="compact-table"
                    rowClassName={(record) => record.serialNumber === highlightedRow ? 'highlighted-row' : ''}
                    components={{
                      header: {
                        cell: (props: any) => (
                          <th {...props} style={{ ...props.style, fontSize: 13, fontWeight: 600 }} />
                        )
                      }
                    }}
                  />
                </div>
              </div>

              {/* Compact Action Buttons */}
              <div style={{ padding: '16px 0', width: '100%', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <Button
                  size="small"
                  style={{ height: 32, fontSize: '12px' }}
                  onClick={closeDetailsModal}
                >
                  Close
                </Button>
                <Button
                  type="primary"
                  size="small"
                  style={{ 
                    background: '#E23151', 
                    borderColor: '#E23151',
                    color: '#ffffff',
                    height: 32, 
                    fontSize: '12px',
                    padding: '0 16px'
                  }}
                  onClick={() => createWorkForAlert(detailsModal.alert)}
                >
                  Create Work
                </Button>
              </div>
            </div>
          )}
        </Modal>

        {/* Compact OCPP logs modal */}
        <Modal
          open={ocppLogsModal.open}
          title={null}
          onCancel={() => setOcppLogsModal({ open: false, logs: [] })}
          footer={null}
          width={600}
          style={{ maxWidth: 600 }}
          zIndex={1005}
          maskStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }}
          destroyOnClose={false}
          centered={true}
          closeIcon={null}
        >
          <div style={{ background: '#fff', borderRadius: 8, padding: '0', width: '100%' }}>
            {/* Compact Header */}
            <div style={{ padding: '8px 0px', marginBottom: '12px', borderBottom: '1px solid #f0f0f0', width: '100%', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 2, color: '#262626' }}>
                    OCPP Log (JSON Format)
                  </div>
                  <div style={{ fontSize: 12, color: '#666' }}>
                    Log entry for occurrence #{ocppLogsModal.logs[0]?.[3]?.occurrenceNumber || 1}
                  </div>
                </div>
                <Button
                  type="text"
                  size="small"
                  icon={<span style={{ color: '#666', fontSize: 16, fontWeight: 700 }}>&times;</span>}
                  style={{ 
                    height: 'auto',
                    padding: '4px',
                    minWidth: 'auto',
                    border: 'none'
                  }}
                  onClick={() => setOcppLogsModal({ open: false, logs: [] })}
                />
              </div>
            </div>

            {/* OCPP Log Display */}
            <div style={{ width: '100%', maxHeight: '50vh', overflow: 'auto' }}>
              {ocppLogsModal.logs.map((log, index) => {
                const [, messageId, callAction, payload] = log
                
                return (
                  <div key={index} style={{ marginBottom: '16px' }}>
                    {/* Header Row - Message ID, Timestamp, Call Action */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      padding: '8px 12px',
                      background: '#f8f9fa',
                      borderRadius: '4px',
                      marginBottom: '2px',
                      border: '1px solid #e9ecef'
                    }}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '12px', color: '#666', fontWeight: 600 }}>Message ID</span>
                        <span style={{ fontSize: '12px', color: '#333', fontFamily: 'monospace', marginTop: '2px' }}>
                          {messageId}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '12px', color: '#666', fontWeight: 600 }}>Timestamp</span>
                        <span style={{ fontSize: '12px', color: '#333', marginTop: '2px' }}>
                          {payload?.timestamp ? new Date(payload.timestamp).toLocaleString() : 'N/A'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '12px', color: '#666', fontWeight: 600 }}>Call Action</span>
                        <span style={{ fontSize: '12px', color: '#333', marginTop: '2px', fontWeight: 500 }}>
                          {callAction}
                        </span>
                      </div>
                    </div>

                    {/* Details Table */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 2fr',
                      gap: '2px',
                      fontSize: '12px'
                    }}>
                      {payload && Object.entries(payload).map(([key, value]) => (
                        <React.Fragment key={key}>
                          <div style={{
                            padding: '2px 4px',
                            background: '#f8f9fa',
                            borderRadius: '3px',
                            fontWeight: 600,
                            color: '#666',
                            border: '1px solid #e9ecef',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-start',
                            height: 'fit-content'
                          }}>
                            {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
                          </div>
                          <div style={{
                            padding: '2px 4px',
                            background: '#ffffff',
                            borderRadius: '3px',
                            color: '#333',
                            border: '1px solid #e9ecef',
                            wordBreak: 'break-word'
                          }}>
                            {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                          </div>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>

                        {/* Compact Action Buttons */}
            <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <Button
                size="small"
                style={{ height: 32, fontSize: '12px' }}
                onClick={() => setOcppLogsModal({ open: false, logs: [] })}
              >
                Close
              </Button>
              <Button
                type="primary"
                size="small"
                style={{ 
                  height: 32, 
                  fontSize: '12px',
                  background: '#E23151',
                  borderColor: '#E23151',
                  color: '#fff'
                }}
                onClick={() => {
                  // TODO: Implement view all logs functionality
                  console.log('View all logs clicked')
                }}
              >
                View All Logs
              </Button>
            </div>
          </div>
        </Modal>

        {/* Download Alert Report Modal */}
        <Modal
          open={downloadModal.open}
          title={<span style={{ fontWeight: 700, fontSize: 20 }}>Download Alert report</span>}
          onCancel={closeDownloadModal}
          footer={null}
          width={480}
          zIndex={1005}
          maskStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
          destroyOnClose={false}
          centered={true}
        >
          <div style={{ padding: '0' }}>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8, color: '#222' }}>Start date & end date</div>
            <RangePicker
              style={{
                width: '100%',
                height: 40,
                border: '1.5px solid #d72660',
                borderRadius: 8,
                background: '#fff',
                color: '#222',
                padding: '4px 12px',
                fontWeight: 600
              }}
              placeholder={['Start date', 'End date'] as any}
              onChange={(dates: any) => setDownloadModal(prev => ({ ...prev, dateRange: dates }))}
              format="YYYY-MM-DD"
              size="large"
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
              <Button size="large" style={{ height: 40, width: 120 }} onClick={closeDownloadModal}>Cancel</Button>
              <Button type="primary" size="large" style={{ ...primaryButtonStyle, height: 40, width: 120 }} onClick={handleDownloadReport}>
                Download
              </Button>
            </div>
          </div>
        </Modal>

        {/* Acknowledge Confirmation Modal */}
        <Modal
          open={acknowledgeModalVisible}
          title="Confirm Acknowledge"
          onCancel={() => setAcknowledgeModalVisible(false)}
          footer={[
            <Button key="cancel" onClick={() => setAcknowledgeModalVisible(false)}>
              Cancel
            </Button>,
            <Button key="confirm" type="primary" onClick={confirmAcknowledge}>
              Confirm
            </Button>,
          ]}
          width={400}
          centered
        >
          <div style={{ padding: '16px 0' }}>
            <p style={{ margin: 0, fontSize: 14, color: '#666' }}>
              Are you sure you want to acknowledge the selected alert{alertsToAcknowledge.length > 1 ? 's' : ''}?
            </p>
            {alertsToAcknowledge.length > 0 && (
              <div style={{ marginTop: 12, padding: 8, background: '#f5f5f5', borderRadius: 4 }}>
                <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>Selected alerts:</div>
                {alertsToAcknowledge.map(alert => (
                  <div key={alert.key} style={{ fontSize: 12, color: '#666' }}>
                    • {alert.alertId}: {alert.alert}
                  </div>
                ))}
              </div>
            )}
          </div>
        </Modal>
      </div>
    </div>
  )
}

export default AlertsPage 