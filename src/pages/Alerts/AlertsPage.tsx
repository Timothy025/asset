import React, { useState, useMemo, useEffect } from 'react'
import { Card, Row, Col, Breadcrumb, Button, Input, Tabs, Table, Tag, Space, Progress, message, Select, Modal, Tooltip, Radio, DatePicker, Form, Input as AntdInput, Checkbox, Select as AntdSelect, Tooltip as AntdTooltip, Tree, Layout, Typography, Collapse } from 'antd'
import type { SortOrder } from 'antd/es/table/interface'
import { HomeOutlined, DownloadOutlined, SearchOutlined, BarChartOutlined, BellOutlined, SettingOutlined, WarningOutlined } from '@ant-design/icons'
import { DownOutlined } from '@ant-design/icons';
import './AlertsPage.css'
import SegmentedBar from './SegmentedBar'
import { useNavigate } from 'react-router-dom'
import { ChargerRiskHeatmap } from './ChargerRiskHeatmap'
import { TopFailingChargers } from './TopFailingChargers'
// import AlertsDashboardGraph from './AlertsDashboardGraph'
import { primaryButtonStyle, secondaryButtonStyle } from '../../styles/theme'

function AlertsPage() {
  const navigate = useNavigate()
  const [viewMode, setViewMode] = useState<'dashboard' | 'alerts'>('alerts')
  const [activeTab, setActiveTab] = useState('active')
  const [priorityFilter, setPriorityFilter] = useState<'high' | 'medium' | 'low' | null>(null)
  const [statusFilter, setStatusFilter] = useState<'active' | 'snoozed' | 'promoted' | null>(null)
  const [ocppTabActive, setOcppTabActive] = useState(false)
  const [heatmapFilters, setHeatmapFilters] = useState<{
    cpids: string[]
    priority: 'high' | 'medium' | 'low'
    hierarchy?: string
  } | null>(null)
  const [ocppAlerts, setOcppAlerts] = useState([
    {
      key: '1',
      station: {
        name: 'Metro Station',
        oem: 'ABB',
        model: 'Terra 54',
        cpid: 'CPID123',
        connectorId: 1,
      },
      alertId: '0x0040',
      receivedOn: '2024-07-10T14:23:00',
      alertTitle: 'High Temperature',
      criticality: 'High',
      tids: ['TID123', 'TID456'],
      hasWork: false,
    },
    {
      key: '2',
      station: {
        name: 'City Mall',
        oem: 'Delta',
        model: 'DC Wallbox',
        cpid: 'CPID456',
        connectorId: 2,
      },
      alertId: '0x0050',
      receivedOn: '2024-07-09T10:15:00',
      alertTitle: 'Connector Error',
      criticality: 'Medium',
      tids: [],
      hasWork: true,
    },
  ])

  // Configuration form state
  const [configForm, setConfigForm] = useState<{
    alertName: string
    description: string
    criticality: string
    frequency: string
    interval: string
    upgrade: boolean
    errors: Record<string, string>
  }>({
    alertName: '',
    description: '',
    criticality: '',
    frequency: '',
    interval: '',
    upgrade: false,
    errors: {},
  })

  function handleCriticalityChange(key: string, value: string) {
    setOcppAlerts(prev => prev.map(alert => alert.key === key ? { ...alert, criticality: value } : alert))
    message.success('Alert criticality updated successfully.')
  }

  function handleHeatmapNavigation(filters: {
    cpids: string[]
    priority: 'high' | 'medium' | 'low'
    hierarchy?: string
  }) {
    setHeatmapFilters(filters)
    setViewMode('alerts')
    setPriorityFilter(filters.priority)
    // Apply CPID filter to alerts table
    // This would be implemented based on your alert data structure
    message.success(`Navigated to alerts with ${filters.cpids.length} charger(s) and ${filters.priority} priority`)
  }

  // Core alert state management
  const [alerts, setAlerts] = useState([
    {
      key: '1',
      alertId: 'ERR_101',
      charger: {
        station: 'Ornate Restaurant Station',
        make: 'Tesla',
        model: 'Supercharger V3',
        cpid: 'CPID001',
        connectorId: 1,
      },
      received: '2024-06-15T03:09:36',
      alert: 'Contactor wear',
      type: 'Derived Fault',
      occurrences: 5,
      priority: 'High',
      status: 'Faulted',
      linked: '#136',
      transaction: '123456789',
      state: 'active',
    },
    {
      key: '2',
      alertId: 'OCPP_OFFLINE',
      charger: {
        station: 'The Gateway Station',
        make: 'Evgo',
        model: 'Fast Charger Pro',
        cpid: 'CPID002',
        connectorId: 2,
      },
      received: '2024-06-27T04:03:18',
      alert: 'Charger offline',
      type: 'Logged Fault',
      occurrences: 12,
      priority: 'High',
      status: 'New',
      linked: '#143',
      transaction: '345678901',
      state: 'active',
    },
    {
      key: '3',
      alertId: 'OCPP_TEMP_HIGH',
      charger: {
        station: 'E Square Mall Station',
        make: 'ABB',
        model: 'Terra 184',
        cpid: 'CPID003',
        connectorId: 1,
      },
      received: '2024-06-07T06:41:09',
      alert: 'High temperature warning',
      type: 'Logged Fault',
      occurrences: 8,
      priority: 'High',
      status: 'New',
      linked: '#136',
      transaction: '567890123',
      state: 'snoozed',
    },
    {
      key: '4',
      alertId: 'OCPP_POWER_FLUCTUATION',
      charger: {
        station: 'M.M Cooks Restaurant',
        make: 'Chargepoint',
        model: 'Express 250',
        cpid: 'CPID004',
        connectorId: 1,
      },
      received: '2024-06-30T14:15:45',
      alert: 'Power delivery fluctuation',
      type: 'Logged Fault',
      occurrences: 3,
      priority: 'Medium',
      status: 'New',
      linked: 'None',
      transaction: '678901234',
      state: 'promoted',
    },
    {
      key: '5',
      alertId: 'ERR_106',
      charger: {
        station: 'New Station',
        make: 'Tritium',
        model: 'Veefil-PK',
        cpid: 'CPID005',
        connectorId: 1,
      },
      received: '2024-06-30T18:12:45',
      alert: 'Unnamed',
      type: 'Derived Fault',
      occurrences: 1,
      priority: 'High',
      status: 'New',
      linked: 'None',
      transaction: '890123456',
      state: 'active',
    },
    {
      key: '6',
      alertId: 'ERR_107',
      charger: {
        station: 'Downtown Station',
        make: 'Siemens',
        model: 'VersiCharge',
        cpid: 'CPID006',
        connectorId: 1,
      },
      received: '2024-06-29T12:30:00',
      alert: 'Communication error',
      type: 'Logged Fault',
      occurrences: 2,
      priority: 'Medium',
      status: 'New',
      linked: 'None',
      transaction: '901234567',
      state: 'active',
    },
    {
      key: '7',
      alertId: 'ERR_108',
      charger: {
        station: 'Airport Station',
        make: 'ABB',
        model: 'Terra 184',
        cpid: 'CPID007',
        connectorId: 2,
      },
      received: '2024-06-28T09:15:00',
      alert: 'Voltage fluctuation',
      type: 'Logged Fault',
      occurrences: 4,
      priority: 'Low',
      status: 'New',
      linked: 'None',
      transaction: '012345678',
      state: 'snoozed',
    },
    {
      key: '8',
      alertId: 'ERR_109',
      charger: {
        station: 'Airport Station',
        make: 'ABB',
        model: 'Terra 184',
        cpid: 'CPID007',
        connectorId: 2,
      },
      received: '2024-06-28T10:30:00',
      alert: 'Temperature warning',
      type: 'Logged Fault',
      occurrences: 2,
      priority: 'Medium',
      status: 'New',
      linked: 'None',
      transaction: '123456789',
      state: 'active',
    },
    {
      key: '9',
      alertId: 'ERR_110',
      charger: {
        station: 'Airport Station',
        make: 'ABB',
        model: 'Terra 184',
        cpid: 'CPID007',
        connectorId: 2,
      },
      received: '2024-06-28T11:45:00',
      alert: 'Power delivery issue',
      type: 'Derived Fault',
      occurrences: 1,
      priority: 'High',
      status: 'New',
      linked: 'None',
      transaction: '234567890',
      state: 'active',
    },
  ])

  // Calculate priority statistics from real data
  const priorityStats = useMemo(() => {
    const stats = {
      high: { active: 0, snoozed: 0, promoted: 0, total: 0 },
      medium: { active: 0, snoozed: 0, promoted: 0, total: 0 },
      low: { active: 0, snoozed: 0, promoted: 0, total: 0 },
    }

    alerts.forEach(alert => {
      const priority = alert.priority.toLowerCase() as 'high' | 'medium' | 'low'
      const state = alert.state as 'active' | 'snoozed' | 'promoted'
      
      stats[priority][state]++
      stats[priority].total++
    })

    return [
      { 
        title: 'High Priority Alerts', 
        priority: 'high',
        active: stats.high.active, 
        snoozed: stats.high.snoozed, 
        promoted: stats.high.promoted, 
        total: stats.high.total, 
        color: 'red' 
      },
      { 
        title: 'Medium Priority Alerts', 
        priority: 'medium',
        active: stats.medium.active, 
        snoozed: stats.medium.snoozed, 
        promoted: stats.medium.promoted, 
        total: stats.medium.total, 
        color: 'orange' 
      },
      { 
        title: 'Low Priority Alerts', 
        priority: 'low',
        active: stats.low.active, 
        snoozed: stats.low.snoozed, 
        promoted: stats.low.promoted, 
        total: stats.low.total, 
        color: 'blue' 
      },
    ]
  }, [alerts])

  // Handle priority card segment clicks
  function handleSegmentClick(priority: 'high' | 'medium' | 'low', status: 'active' | 'snoozed' | 'promoted') {
    setPriorityFilter(priority)
    setStatusFilter(status)
    setActiveTab(status)
    setViewMode('alerts') // Auto-switch to alerts view for drill-down
  }

  // Clear filters
  function clearFilters() {
    setPriorityFilter(null)
    setStatusFilter(null)
    setHierarchyFilter([])
    setTypeFilter(null)
    setDateFilterDropdown('Today')
  }



  // Tab filtering with additional filters
  const filteredAlerts = alerts.filter(a => {
    const matchesTab = a.state === activeTab
    const matchesPriority = !priorityFilter || a.priority.toLowerCase() === priorityFilter
    const matchesStatus = !statusFilter || a.state === statusFilter
    
    return matchesTab && matchesPriority && matchesStatus
  })

  // State update functions
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([])
  const [snoozeModal, setSnoozeModal] = useState<{ open: boolean, key: string | null }>({ open: false, key: null })
  const [bulkSnoozeModal, setBulkSnoozeModal] = useState(false)
  const [makeActiveModal, setMakeActiveModal] = useState<{ open: boolean, key: string | null }>({ open: false, key: null })
  const [dateFilter, setDateFilter] = useState('Today')
  // Add state for config modal
  const [configModal, setConfigModal] = useState<{ open: boolean, alert: any | null }>({ open: false, alert: null })
  // Add openDetailsModal function and state
  const [detailsModal, setDetailsModal] = useState<{ open: boolean, alert: any | null }>({ open: false, alert: null })
  // 1. Add state for OCPP logs modal
  const [ocppLogsModal, setOcppLogsModal] = useState<{ open: boolean, logs: any[] }>({ open: false, logs: [] })
  const [blinkState, setBlinkState] = useState(false)
  const [expandedAccordionKey, setExpandedAccordionKey] = useState<string | null>(null)

  // Blinking effect for warning icon
  useEffect(() => {
    const interval = setInterval(() => {
      setBlinkState(prev => !prev)
    }, 1000) // Blink every 1 second

    return () => clearInterval(interval)
  }, [])

  // Filter states
  const [hierarchyFilter, setHierarchyFilter] = useState<string[]>([])
  const [typeFilter, setTypeFilter] = useState<string | null>(null)
  const [dateFilterDropdown, setDateFilterDropdown] = useState<string>('Today')


  // Hierarchy tree data
  const hierarchyTreeData = [
    {
      title: 'India',
      key: 'india',
      children: [
        {
          title: 'North',
          key: 'north',
          children: [
            {
              title: 'Delhi',
              key: 'delhi',
              children: [
                { title: 'CPID001', key: 'cpid001' },
                { title: 'CPID002', key: 'cpid002' },
              ]
            },
            {
              title: 'Mumbai',
              key: 'mumbai',
              children: [
                { title: 'CPID003', key: 'cpid003' },
                { title: 'CPID004', key: 'cpid004' },
              ]
            }
          ]
        },
        {
          title: 'South',
          key: 'south',
          children: [
            {
              title: 'Tamil Nadu',
              key: 'tamil-nadu',
              children: [
                {
                  title: 'Chennai',
                  key: 'chennai',
                  children: [
                    { title: 'CPID005', key: 'cpid005' },
                    { title: 'CPID006', key: 'cpid006' },
                  ]
                },
                {
                  title: 'Coimbatore',
                  key: 'coimbatore',
                  children: [
                    { title: 'CPID007', key: 'cpid007' },
                    { title: 'CPID008', key: 'cpid008' },
                  ]
                },
                {
                  title: 'Madurai',
                  key: 'madurai',
                  children: [
                    { title: 'CPID009', key: 'cpid009' },
                    { title: 'CPID010', key: 'cpid010' },
                  ]
                }
              ]
            },
            {
              title: 'Karnataka',
              key: 'karnataka',
              children: [
                {
                  title: 'Bangalore',
                  key: 'bangalore',
                  children: [
                    { title: 'CPID011', key: 'cpid011' },
                    { title: 'CPID012', key: 'cpid012' },
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ]

  useEffect(() => {
    if (configModal.open && configModal.alert) {
      setConfigForm({
        alertName: configModal.alert.alert || '',
        description: configModal.alert.description || '',
        criticality: configModal.alert.criticality || configModal.alert.priority || '',
        frequency: configModal.alert.frequency ? String(configModal.alert.frequency) : '',
        interval: configModal.alert.interval ? String(configModal.alert.interval) : '',
        upgrade: configModal.alert.type === 'Derived Fault',
        errors: {},
      })
    }
  }, [configModal])

  function handleConfigChange(field: string, value: any) {
    setConfigForm(prev => ({ ...prev, [field]: value, errors: { ...prev.errors, [field]: '' } }))
  }

  function validateConfigForm() {
    const errors: Record<string, string> = {}
    if (!configForm.alertName.trim()) errors.alertName = 'Alert Name is required.'
    if (configForm.alertName.length > 100) errors.alertName = 'Max 100 characters.'
    if (configForm.description && configForm.description.length > 500) errors.description = 'Max 500 characters.'
    if (configModal.alert?.type === 'Logged Fault') {
      if (!configForm.criticality) errors.criticality = 'Criticality required.'
      if (configForm.upgrade) {
        if (!configForm.frequency || isNaN(Number(configForm.frequency)) || Number(configForm.frequency) <= 0) errors.frequency = 'Must be > 0.'
        if (!configForm.interval || isNaN(Number(configForm.interval)) || Number(configForm.interval) <= 0) errors.interval = 'Must be > 0.'
      }
    }
    if (configModal.alert?.type === 'Derived Fault') {
      if (!configForm.frequency || isNaN(Number(configForm.frequency)) || Number(configForm.frequency) <= 0) errors.frequency = 'Must be > 0.'
      if (!configForm.interval || isNaN(Number(configForm.interval)) || Number(configForm.interval) <= 0) errors.interval = 'Must be > 0.'
    }
    return errors
  }

  function handleConfigSave() {
    const errors = validateConfigForm()
    if (Object.keys(errors).length) {
      setConfigForm(prev => ({ ...prev, errors }))
      return
    }
    // Simulate backend update and apply to all chargers with same make & model
    setTimeout(() => {
      message.success('Alert configuration updated successfully.')
      closeConfigModal()
      setConfigForm({ alertName: '', description: '', criticality: '', frequency: '', interval: '', upgrade: false, errors: {} })
    }, 600)
  }

  function handleConfigCancel() {
    closeConfigModal()
    setConfigForm({ alertName: '', description: '', criticality: '', frequency: '', interval: '', upgrade: false, errors: {} })
  }

  function snoozeAlert(key: string) {
    setSnoozeModal({ open: true, key })
  }
  function confirmSnooze(option: 'day' | 'instance') {
    if (snoozeModal.key) {
      setAlerts(prev => prev.map(a => a.key === snoozeModal.key ? { ...a, state: 'snoozed' } : a))
      setSnoozeModal({ open: false, key: null })
      message.success(option === 'day' ? 'Alert snoozed for one day.' : 'Alert snoozed for current instance. It will reappear on next event.')
    }
  }
  function bulkSnooze(option: 'day' | 'instance') {
    setAlerts(prev => prev.map(a => selectedRowKeys.includes(a.key) ? { ...a, state: 'snoozed' } : a))
    setBulkSnoozeModal(false)
    setSelectedRowKeys([])
    message.success(option === 'day' ? 'Selected alerts snoozed for one day.' : 'Selected alerts snoozed for current instance. They will reappear on next event.')
  }
  function promoteAlert(key: string) {
    setAlerts(prev => prev.map(a => a.key === key ? { ...a, state: 'promoted' } : a))
    message.success('Work created successfully.')
  }
  function bulkPromote() {
    setAlerts(prev => prev.map(a => selectedRowKeys.includes(a.key) ? { ...a, state: 'promoted' } : a))
    setSelectedRowKeys([])
    message.success('Work created successfully for selected alerts.')
  }
  function makeActiveAlert(key: string) {
    setAlerts(prev => prev.map(a => a.key === key ? { ...a, state: 'active' } : a))
    message.success('Alert activated successfully')
  }
  function handleMakeActive(key: string) {
    setMakeActiveModal({ open: true, key })
  }
  function confirmMakeActive() {
    if (makeActiveModal.key) {
      setAlerts(prev => prev.map(a => a.key === makeActiveModal.key ? { ...a, state: 'active' } : a))
      setMakeActiveModal({ open: false, key: null })
      message.success('Alert activated successfully')
    }
  }
  function snoozedCreateWork(key: string) {
    setAlerts(prev => prev.map(a => a.key === key ? { ...a, state: 'promoted' } : a))
    message.success('Work created successfully')
  }

  function bulkCreateWork() {
    if (selectedRowKeys.length === 0) return
    
    // Get the selected alerts
    const selectedAlerts = alerts.filter(alert => selectedRowKeys.includes(alert.key))
    
    // Check if all selected alerts have the same CPID
    const cpids = Array.from(new Set(selectedAlerts.map(alert => alert.charger.cpid)))
    
    if (cpids.length === 1) {
      // All alerts have the same CPID, create work for all
      setAlerts(prev => prev.map(alert => 
        selectedRowKeys.includes(alert.key) ? { ...alert, state: 'promoted' } : alert
      ))
      message.success(`Work created successfully for ${selectedRowKeys.length} alerts from CPID: ${cpids[0]}`)
    } else {
      message.error('Selected alerts must be from the same CPID to create work')
    }
  }

  function canCreateBulkWork() {
    if (selectedRowKeys.length < 2) return false
    
    const selectedAlerts = alerts.filter(alert => selectedRowKeys.includes(alert.key))
    const cpids = Array.from(new Set(selectedAlerts.map(alert => alert.charger.cpid)))
    
    return cpids.length === 1
  }
  function simulateRecurrence(key: string) {
    setAlerts(prev => prev.map(a => a.key === key ? { ...a, state: 'active', occurrences: a.occurrences + 1 } : a))
    message.success('Alert reactivated due to recurrence')
  }
  function openConfigModal(alert: any) {
    setConfigModal({ open: true, alert })
  }
  function closeConfigModal() {
    setConfigModal({ open: false, alert: null })
  }
  function openDetailsModal(alert: any) {
    setDetailsModal({ open: true, alert })
  }
  function closeDetailsModal() {
    setDetailsModal({ open: false, alert: null })
  }

  // 2. Handler to open OCPP logs modal
  function handleViewLogs(logs: any[]) {
    setOcppLogsModal({ open: true, logs })
  }

  // Advanced logic helpers
  function getPriority(alert: any) {
    if (alert.type === 'Logged Fault') return alert.criticality || alert.priority || 'Medium'
    if (alert.type === 'Derived Fault') return 'High'
    return alert.priority || 'Medium'
  }
  function getStatus(alert: any) {
    if (alert.state === 'promoted') return alert.hasWorkDone ? 'Closed' : 'Open'
    return alert.status
  }
  function getLinkedAlert(alert: any) {
    // Mock: if linked exists, show it; else show '-'
    return alert.linked || '-'
  }
  function getTransactionId(alert: any) {
    // Mock: if transaction exists, show it; else show '-'
    return alert.transaction || '-'
  }
  function getOccurrences(alert: any) {
    // Count how many times the same alertId occurred in last 24h
    const now = new Date(alert.received)
    return alerts.filter(a => a.alertId === alert.alertId && Math.abs(new Date(a.received).getTime() - now.getTime()) < 24*60*60*1000).length
  }

  function handleConnectorClick(cpid: string, connectorId: number) {
    // Navigate to connector details or open a modal
    message.info(`Opening connector details for ${cpid}_${connectorId}`)
    // You can implement navigation to a connector details page here
    // navigate(`/connector/${cpid}_${connectorId}`)
  }

  function createWorkForAlert(alert: any) {
    // Create work for a single alert
    setAlerts(prev => prev.map(a => 
      a.key === alert.key ? { ...a, state: 'promoted' } : a
    ))
    message.success(`Work created successfully for alert: ${alert.alertId}`)
    closeDetailsModal()
  }

  function handleGraphAlertClick(occurrenceIndex: number) {
    setExpandedAccordionKey(occurrenceIndex.toString())
    message.info(`Opening occurrence ${occurrenceIndex + 1} details`)
  }

  const columns = [
    {
      title: 'Charger Details',
      dataIndex: 'charger',
      key: 'charger',
      width: 240,
      ellipsis: true,
      render: (charger: any) => (
        <Tooltip title={`${charger.station} | ${charger.make} ${charger.model} | CPID: ${charger.cpid}_${charger.connectorId}`}>
          <div>
            <div>{charger.station}</div>
            <div style={{ fontSize: '12px', color: '#9ca3af', fontWeight: 600 }}>{charger.make} {charger.model}</div>
            <div className="text-xs text-gray-400">
              <Typography.Link 
                style={{ fontSize: 'inherit', padding: 0, height: 'auto' }}
                onClick={() => handleConnectorClick(charger.cpid, charger.connectorId)}
              >
                CPID: {charger.cpid}_{charger.connectorId}
              </Typography.Link>
            </div>
          </div>
        </Tooltip>
      ),
    },
    { title: 'Alert ID', dataIndex: 'alertId', key: 'alertId', width: 100, ellipsis: true },
    {
      title: 'Received On',
      dataIndex: 'received',
      key: 'received',
      width: 180,
      ellipsis: true,
      render: (val: string) => new Date(val).toLocaleString('en-US', { month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
    },
    {
      title: 'Alert',
      dataIndex: 'alert',
      key: 'alert',
      width: 180,
      ellipsis: true,
      render: (text: string, record: any) => (
        <Tooltip title={record.alertId}>
          <span>{text || record.alertId}</span>
        </Tooltip>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      ellipsis: true,
      render: (type: string) => <Tag color={type === 'Logged Fault' ? 'blue' : 'red'}>{type === 'Logged Fault' ? 'Logged Fault' : 'Derived Fault'}</Tag>,
    },
    {
      title: 'Occurrences',
      dataIndex: 'occurrences',
      key: 'occurrences',
      width: 80,
      ellipsis: true,
      render: (_: any, record: any) => <span>{getOccurrences(record)}x</span>,
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 90,
      ellipsis: true,
      render: (_: any, record: any) => {
        const priority = getPriority(record)
        const color = priority === 'High' ? 'red' : priority === 'Medium' ? 'orange' : 'blue'
        return <Tag color={color} style={{ fontWeight: 600 }}>{priority}</Tag>
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      ellipsis: true,
      render: (_: any, record: any) => {
        const status = getStatus(record)
        return <>
          <Tag color={status === 'New' ? 'green' : status === 'Faulted' ? 'red' : status === 'Open' ? 'orange' : status === 'Closed' ? 'blue' : 'default'}>{status}</Tag>
          {status === 'New' && record.state === 'active' && <Tag color="green">New</Tag>}
        </>
      },
    },
    {
      title: 'Linked Alerts',
      dataIndex: 'linked',
      key: 'linked',
      width: 120,
      ellipsis: true,
      render: (_: any, record: any) => (
        <Tooltip title={getLinkedAlert(record)}><span>{getLinkedAlert(record)}</span></Tooltip>
      ),
    },
    {
      title: 'Transaction ID',
      dataIndex: 'transaction',
      key: 'transaction',
      width: 120,
      ellipsis: true,
      render: (_: any, record: any) => <Tooltip title={getTransactionId(record)}><span>{getTransactionId(record)}</span></Tooltip>,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 180,
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8, minWidth: 140 }}>
          {activeTab === 'active' && <>
                                    <Button style={{ ...secondaryButtonStyle, width: 120 }} onClick={e => { e.stopPropagation(); promoteAlert(record.key) }}>Create Work</Button>
            <Button type="link" style={{ color: '#1677ff', padding: 0, width: 120, textAlign: 'left', fontWeight: 500 }} onClick={e => { e.stopPropagation(); snoozeAlert(record.key) }}>Snooze</Button>
            {(record.type === 'Logged Fault' || record.type === 'Derived Fault') && (
              <Button type="link" style={{ color: '#1677ff', padding: 0, width: 120, textAlign: 'left', fontWeight: 500 }} onClick={e => { e.stopPropagation(); openConfigModal(record) }}>
                Set Configuration
              </Button>
            )}
          </>}
          {activeTab === 'snoozed' && <>
            <Button type="link" style={{ color: '#1677ff', padding: 0, width: 120, textAlign: 'left', fontWeight: 500 }} onClick={e => { e.stopPropagation(); handleMakeActive(record.key) }}>Make Active</Button>
                                    <Button style={{ ...secondaryButtonStyle, width: 120 }} onClick={e => { e.stopPropagation(); snoozedCreateWork(record.key) }}>Create Work</Button>
            <Button type="link" style={{ color: '#1677ff', padding: 0, width: 120, textAlign: 'left', fontWeight: 500 }} onClick={e => { e.stopPropagation(); simulateRecurrence(record.key) }}>Simulate Recurrence</Button>
          </>}
          {activeTab === 'promoted' && <>
            <Button type="link" style={{ color: '#1677ff', padding: 0, width: 120, textAlign: 'left', fontWeight: 500 }}>Edit Configuration</Button>
          </>}
        </div>
      ),
    },
  ]

  const ocppColumns = [
    {
      title: 'Station',
      dataIndex: 'station',
      key: 'station',
      render: (station: any) => (
        <div>
          <div>{station.name}</div>
          <div style={{ fontSize: 13, color: '#888', fontWeight: 600 }}>{station.oem} {station.model}</div>
          <div style={{ fontSize: 13, color: '#888' }}>
            <Typography.Link 
              style={{ fontSize: 'inherit', padding: 0, height: 'auto' }}
              onClick={() => handleConnectorClick(station.cpid, station.connectorId)}
            >
              CPID: {station.cpid}_{station.connectorId}
            </Typography.Link>
          </div>
        </div>
      ),
      width: 200,
      ellipsis: true,
    },
    { title: 'Alert ID', dataIndex: 'alertId', key: 'alertId', width: 100, ellipsis: true },
    {
      title: 'Received On',
      dataIndex: 'receivedOn',
      key: 'receivedOn',
      width: 180,
      ellipsis: true,
      sorter: (a: any, b: any) => new Date(b.receivedOn).getTime() - new Date(a.receivedOn).getTime(),
      defaultSortOrder: 'descend' as SortOrder,
      render: (val: string) => {
        const d = new Date(val)
        return d.toLocaleString('en-US', { month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
      },
    },
    { title: 'Alert Title', dataIndex: 'alertTitle', key: 'alertTitle', width: 160, ellipsis: true },
    {
      title: 'Criticality',
      dataIndex: 'criticality',
      key: 'criticality',
      width: 120,
      render: (val: string, record: any) => (
        <Select
          value={val}
          style={{ width: 100 }}
          onChange={v => handleCriticalityChange(record.key, v)}
          options={['High', 'Medium', 'Low'].map(l => ({ value: l, label: l }))}
        />
      ),
    },
    {
      title: 'Transaction ID',
      dataIndex: 'tids',
      key: 'tids',
      width: 160,
      ellipsis: true,
      render: (tids: string[]) => tids && tids.length ? tids.join(', ') : <span>-</span>,
    },
    {
      title: 'Action',
      key: 'action',
      width: 120,
      render: (_: any, record: any) => record.hasWork
        ? <Button type="link" style={{ color: '#1677ff', padding: 0 }}>View Work</Button>
        : <Button style={{ width: 100 }}>Create Work</Button>,
    },
  ]

  const rowSelection = activeTab === 'active' ? {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => setSelectedRowKeys(keys as string[]),
  } : undefined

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

  // 3. OCPP logs table columns
  const ocppLogsColumns = [
    { title: 'CPID', dataIndex: 'cpid', key: 'cpid', width: 120 },
    { title: 'Received time', dataIndex: 'received', key: 'received', width: 180 },
    { title: 'ID', dataIndex: 'id', key: 'id', width: 320 },
    { title: 'Command', dataIndex: 'command', key: 'command', width: 220 },
    { title: 'Message Flow', dataIndex: 'flow', key: 'flow', width: 160 },
    { title: 'Payload', dataIndex: 'payload', key: 'payload', render: (val: string) => <span style={{ color: '#d72660', fontWeight: 600 }}>{val}</span> },
  ]

  // 4. Example/mock logs data (replace with real data as needed)
  const mockOcppLogs = [
    {
      cpid: '1028878',
      received: '15 June 2024 03:09:35 AM',
      id: '110065b9-b5d4-4b46-9a1f-0027a6654d8f',
      command: 'BootNotificationRequest',
      flow: 'CP -> CMS',
      payload: '[2,"1","BootNotificationRequest",...]',
    },
    {
      cpid: '1028878',
      received: '15 June 2024 03:09:35 AM',
      id: 'b2c1e2d3-4f5a-6b7c-8d9e-0f1a2b3c4d5e',
      command: 'ChargePointConnectedRequest',
      flow: 'CMS -> CP',
      payload: '[2,"2","ChargePointConnectedRequest",...]',
    },
  ]

  return (
    <div className="alerts-page">
      <div className="page-header">
        <Breadcrumb items={[
          { title: <HomeOutlined /> },
          { title: 'Alerts' }
        ]} />
        <h1>Alerts</h1>
        <div style={{ display: 'flex', justifyContent: 'end', alignItems: 'center', marginTop: 16 }}>
          <Space size="middle">
            <Select
              value={dateFilter}
              onChange={setDateFilter}
              style={{ width: 140, borderRadius: 4, height: 36, fontSize: 14 }}
              suffixIcon={<DownOutlined />}
              options={[
                { value: 'Today', label: 'Today' },
                { value: 'This Week', label: 'This Week' },
                { value: 'This Month', label: 'This Month' },
                { value: 'Last 30 days', label: 'Last 30 days' },
              ]}
            />
            <Button type="primary" size="large" style={primaryButtonStyle} icon={<DownloadOutlined />}>Download Alert report</Button>
          </Space>
        </div>
      </div>
      <div className="page-content">
        {/* Priority Cards - Always Visible */}
        <Row gutter={[24, 24]}>
          {priorityStats.map(stat => (
            <Col xs={24} md={8} key={stat.title}>
              <Card className="priority-card" style={{ borderRadius: 4 }} bodyStyle={{ padding: '16px !important' }}>
                <div className="priority-title" style={{ fontSize: 14 }}>{stat.title}</div>
                <div className="priority-total" style={{ color: stat.color, fontWeight: 700, fontSize: 24 }}>{stat.total}</div>
                <div className="priority-details" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 12 }}>
                  <span>Active: {stat.active}</span>
                  <span>Snoozed: {stat.snoozed}</span>
                  <span>Promoted: {stat.promoted}</span>
                </div>
                <SegmentedBar active={stat.active} ackd={stat.snoozed} promoted={stat.promoted} height={12} />
                <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 12, alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} /> Active</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#2563eb', display: 'inline-block' }} /> Snoozed</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#faad14', display: 'inline-block' }} /> Promoted</span>
                </div>
              </Card>
            </Col>
          ))}
        </Row>



        {/* Dashboard or Alerts Content */}
        {/* Dashboard content commented for next sprint */}
        {/* {viewMode === 'dashboard' ? (
          <div style={{ borderRadius: 4, overflow: 'hidden' }}>
            <DashboardContent />
          </div>
        ) : ( */}
          <Card className="alerts-table-card" style={{ marginTop: 24, borderRadius: 4, overflow: 'hidden' }} bodyStyle={{ borderRadius: 4, padding: 0 }}>
            <div className="alerts-table-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, padding: '16px 24px' }}>
              <Space size="middle">
                <Select
                  placeholder="Hierarchy"
                  style={{ width: 200 }}
                  value={hierarchyFilter}
                  onChange={(values) => setHierarchyFilter(values || [])}
                  allowClear
                  mode="multiple"
                  maxTagCount="responsive"
                  suffixIcon={<DownOutlined />}
                  dropdownRender={(menu) => (
                    <div style={{ padding: '8px' }}>
                      <Tree
                        treeData={hierarchyTreeData}
                        checkable
                        checkedKeys={hierarchyFilter}
                        onCheck={(checkedKeys) => setHierarchyFilter(checkedKeys as string[])}
                        defaultExpandAll={false}
                        style={{ 
                          maxHeight: 300,
                          overflow: 'auto',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                  )}
                  dropdownStyle={{ 
                    maxHeight: 350,
                    overflow: 'hidden'
                  }}
                />
                <Select
                  placeholder="Priority"
                  style={{ width: 120 }}
                  value={priorityFilter}
                  onChange={setPriorityFilter}
                  allowClear
                  suffixIcon={<DownOutlined />}
                  options={[
                    { value: 'high', label: 'High' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'low', label: 'Low' },
                  ]}
                />
                <Select
                  placeholder="Type"
                  style={{ width: 140 }}
                  value={typeFilter}
                  onChange={setTypeFilter}
                  allowClear
                  suffixIcon={<DownOutlined />}
                  options={[
                    { value: 'Logged Fault', label: 'Logged Fault' },
                    { value: 'Derived Fault', label: 'Derived Fault' },
                    { value: 'Rule-Based Derived Fault', label: 'Rule-Based Derived Fault' },
                  ]}
                />
                <Select
                  placeholder="Date"
                  style={{ width: 140 }}
                  value={dateFilterDropdown}
                  onChange={setDateFilterDropdown}
                  suffixIcon={<DownOutlined />}
                  options={[
                    { value: 'Today', label: 'Today' },
                    { value: 'This Week', label: 'This Week' },
                    { value: 'This Month', label: 'This Month' },
                    { value: 'Last 30 days', label: 'Last 30 days' },
                    { value: 'Last 90 days', label: 'Last 90 days' },
                    { value: 'Custom Range', label: 'Custom Range' },
                  ]}
                />
              </Space>
              <Space>
                <Button onClick={() => navigate('/alerts/ocpp')}>View OCPP Alerts</Button>
                <Input prefix={<SearchOutlined />} placeholder="Search alerts" style={{ width: 200 }} />
              </Space>
            </div>
            <Tabs
              defaultActiveKey={activeTab}
              activeKey={activeTab}
              onChange={setActiveTab}
              style={{ marginLeft: 16 }}
              items={[{
                key: 'active',
                label: 'Active',
                children: (
                  <div style={{ overflowX: 'auto' }}>
                    <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                      <Button disabled={!selectedRowKeys.length} onClick={bulkPromote}>Promote Selected</Button>
                      <Button disabled={!selectedRowKeys.length} onClick={() => setBulkSnoozeModal(true)}>Snooze Selected</Button>
                      <Button disabled={!canCreateBulkWork()} onClick={bulkCreateWork}>Create Work</Button>
                    </div>
                    {filteredAlerts.length > 0 ? (
                      <Table
                        columns={columns}
                        dataSource={filteredAlerts}
                        pagination={{ 
                          pageSize: 10, 
                          showSizeChanger: true, 
                          showQuickJumper: true,
                          style: { padding: '16px 24px 16px 0' }
                        }}
                        rowSelection={rowSelection}
                        scroll={{ x: 'max-content' }}
                        style={{ borderRadius: 4, overflow: 'hidden' }}
                        onRow={record => ({
                          onClick: () => {
                            if (record.type === 'Logged Fault' || record.type === 'Derived Fault') openDetailsModal(record)
                          },
                          style: (record.type === 'Logged Fault' || record.type === 'Derived Fault') ? { cursor: 'pointer' } : {},
                        })}
                      />
                    ) : (
                      <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                        No matching records found
                      </div>
                    )}
                  </div>
                ),
              }, {
                key: 'snoozed',
                label: 'Snoozed',
                children: (
                  <div style={{ overflowX: 'auto' }}>
                    <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                      <Button disabled={!canCreateBulkWork()} onClick={bulkCreateWork}>Create Work</Button>
                    </div>
                    {filteredAlerts.length > 0 ? (
                      <Table 
                        columns={columns} 
                        dataSource={filteredAlerts} 
                        pagination={{ 
                          pageSize: 10, 
                          showSizeChanger: true, 
                          showQuickJumper: true,
                          style: { padding: '16px 24px 16px 0' }
                        }} 
                        rowSelection={rowSelection} 
                        scroll={{ x: 'max-content' }} 
                        style={{ borderRadius: 4, overflow: 'hidden' }} 
                      />
                    ) : (
                      <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                        No matching records found
                      </div>
                    )}
                  </div>
                ),
              }, {
                key: 'promoted',
                label: 'Promoted',
                children: (
                  <div style={{ overflowX: 'auto' }}>
                    {filteredAlerts.length > 0 ? (
                      <Table 
                        columns={columns} 
                        dataSource={filteredAlerts} 
                        pagination={{ 
                          pageSize: 10, 
                          showSizeChanger: true, 
                          showQuickJumper: true,
                          style: { padding: '16px 24px 16px 0' }
                        }} 
                        rowSelection={rowSelection} 
                        scroll={{ x: 'max-content' }} 
                        style={{ borderRadius: 4, overflow: 'hidden' }} 
                      />
                    ) : (
                      <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                        No matching records found
                      </div>
                    )}
                  </div>
                ),
              }]}
            />
            <Modal
              open={snoozeModal.open}
              title="Snooze Alert"
              onCancel={() => setSnoozeModal({ open: false, key: null })}
              footer={null}
            >
              <p>How would you like to snooze this alert?</p>
              <Button style={{ marginRight: 8 }} onClick={() => confirmSnooze('day')}>Snooze for a Day</Button>
              <Button onClick={() => confirmSnooze('instance')}>Snooze for Current Instance</Button>
            </Modal>
            <Modal
              open={bulkSnoozeModal}
              title="Snooze Selected Alerts"
              onCancel={() => setBulkSnoozeModal(false)}
              footer={null}
            >
              <p>How would you like to snooze the selected alerts?</p>
              <Button style={{ marginRight: 8 }} onClick={() => bulkSnooze('day')}>Snooze for a Day</Button>
              <Button onClick={() => bulkSnooze('instance')}>Snooze for Current Instance</Button>
            </Modal>
            <Modal
              open={makeActiveModal.open}
              title="Activate Alert"
              onCancel={() => setMakeActiveModal({ open: false, key: null })}
              footer={null}
            >
              <p>Are you sure you want to activate this alert?</p>
                              <Button type="primary" size="large" style={primaryButtonStyle} onClick={confirmMakeActive}>Yes, Activate</Button>
            </Modal>
            <Modal
              open={configModal.open}
              title={<span style={{ fontWeight: 700, fontSize: 20 }}>Set Configuration</span>}
              onCancel={handleConfigCancel}
              footer={null}
              width={480}
              style={{ top: 32, zIndex: 1001 }}
              maskStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
            >
              {configModal.alert && (
                <Form layout="vertical">
                  <Form.Item label="Alert Name" required validateStatus={configForm.errors.alertName ? 'error' : ''} help={configForm.errors.alertName}>
                    <Input
                      value={configForm.alertName}
                      maxLength={100}
                      onChange={e => handleConfigChange('alertName', e.target.value)}
                      placeholder="Enter alert name"
                    />
                  </Form.Item>
                  <Form.Item label="Charger Make & Model">
                    <Input value={`${configModal.alert.charger.make} ${configModal.alert.charger.model}`} disabled />
                  </Form.Item>
                  <Form.Item label="Alert Description" validateStatus={configForm.errors.description ? 'error' : ''} help={configForm.errors.description}>
                    <Input.TextArea
                      value={configForm.description}
                      maxLength={500}
                      onChange={e => handleConfigChange('description', e.target.value)}
                      placeholder="Enter alert description (optional)"
                      autoSize={{ minRows: 2, maxRows: 4 }}
                    />
                  </Form.Item>
                  {configModal.alert.type === 'Logged Fault' && (
                    <Form.Item label="Alert Criticality" required validateStatus={configForm.errors.criticality ? 'error' : ''} help={configForm.errors.criticality}>
                      <AntdSelect
                        showSearch
                        value={configForm.criticality}
                        onChange={v => handleConfigChange('criticality', v)}
                        style={{ width: 180, border: '1.5px solid #d72660', color: '#d72660', fontWeight: 600, borderRadius: 8, background: '#fff' }}
                        options={['High', 'Medium', 'Low'].map(l => ({ value: l, label: l }))}
                        placeholder="Select criticality"
                        filterOption={(input, option) => option ? option.label.toLowerCase().includes(input.toLowerCase()) : false}
                      />
                    </Form.Item>
                  )}
                  {configModal.alert.type === 'Logged Fault' && (
                    <Form.Item>
                      <Checkbox checked={configForm.upgrade} onChange={e => handleConfigChange('upgrade', e.target.checked)}>
                        Upgrade to Derived Fault
                      </Checkbox>
                    </Form.Item>
                  )}
                  {(configModal.alert.type === 'Derived Fault' || (configModal.alert.type === 'Logged Fault' && configForm.upgrade)) && (
                    <div style={{ display: 'flex', gap: 16 }}>
                      <Form.Item label={<span>Frequency <AntdTooltip title="Number of times the event must occur within the interval to trigger an alert"><span style={{ color: '#888', cursor: 'pointer' }}>?</span></AntdTooltip></span>} required validateStatus={configForm.errors.frequency ? 'error' : ''} help={configForm.errors.frequency} style={{ flex: 1 }}>
                        <Input
                          type="number"
                          min={1}
                          value={configForm.frequency}
                          onChange={e => handleConfigChange('frequency', e.target.value)}
                          placeholder="e.g. 5"
                          style={{ border: '1.5px solid #d72660', borderRadius: 8, background: '#fff', color: '#222', padding: '4px 12px', fontWeight: 600 }}
                        />
                      </Form.Item>
                      <Form.Item label={<span>Time Interval (min) <AntdTooltip title="The time window within which the frequency should be reached for the alert to be triggered"><span style={{ color: '#888', cursor: 'pointer' }}>?</span></AntdTooltip></span>} required validateStatus={configForm.errors.interval ? 'error' : ''} help={configForm.errors.interval} style={{ flex: 1 }}>
                        <Input
                          type="number"
                          min={1}
                          value={configForm.interval}
                          onChange={e => handleConfigChange('interval', e.target.value)}
                          placeholder="e.g. 10"
                          style={{ border: '1.5px solid #d72660', borderRadius: 8, background: '#fff', color: '#222', padding: '4px 12px', fontWeight: 600 }}
                        />
                      </Form.Item>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
                    <Button onClick={handleConfigCancel}>Cancel</Button>
                    <Button type="primary" size="large" style={primaryButtonStyle} onClick={handleConfigSave}>Save</Button>
                  </div>
                </Form>
              )}
            </Modal>
            <Modal
              open={detailsModal.open}
              title={null}
              onCancel={closeDetailsModal}
              footer={null}
              width={960}
              style={{ top: 32, zIndex: 1000 }}
              maskStyle={{ backgroundColor: configModal.open ? 'rgba(0, 0, 0, 0.1)' : 'rgba(0, 0, 0, 0.45)' }}
            >
              {detailsModal.alert && (
                <div style={{ background: '#fff', borderRadius: 8, padding: '0 24px', width: '100%', boxSizing: 'border-box' }}>
                  {/* Header */}
                  <div style={{ padding: '24px 0 8px 0', borderBottom: '1px solid #f0f0f0', width: '100%', position: 'relative' }}>
                    <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>
                      {detailsModal.alert.alert || 'Alert'}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 4 }}>
                      <span style={{ color: '#b71c1c', fontWeight: 600, fontSize: 16 }}>Serial Number {detailsModal.alert.serialId || '2190192948213221'}</span>
                      <span style={{ color: '#d72660', fontWeight: 600, fontSize: 16 }}>Alert ID {detailsModal.alert.alertId}</span>
                    </div>
                    <div style={{ color: '#666', fontSize: 15, marginBottom: 8 }}>
                      {detailsModal.alert.description || 'The web socket connection to the charge point has been lost and the system could not communicate to the charger to collect data'}
                    </div>
                                        {/* Set Configuration Button */}
                    <Button
                      type="default"
                      icon={<SettingOutlined />}
                      style={{
                        position: 'absolute',
                        top: 24,
                        right: 0,
                        ...secondaryButtonStyle
                      }}
                      onClick={() => {
                        openConfigModal(detailsModal.alert)
                      }}
                    >
                      Set Configuration
                    </Button>
                  </div>
                  {/* Summary Row */}
                  <div style={{ padding: '16px 0', borderBottom: '1px solid #f0f0f0', display: 'flex', gap: 24, fontSize: 15, width: '100%' }}>
                    <div><b>CP ID</b><br />{detailsModal.alert.charger?.cpid || '—'}</div>
                    <div><b>Station</b><br />{detailsModal.alert.charger?.station || '—'}</div>
                    <div><b>Received on</b><br />{detailsModal.alert.received ? new Date(detailsModal.alert.received).toLocaleString('en-GB', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) : '—'}</div>
                    <div><b>Priority</b><br /><span style={{ background: '#ff4d4f', color: '#fff', borderRadius: 4, padding: '2px 10px', fontWeight: 600 }}>{detailsModal.alert.priority || '—'}</span></div>
                    <div><b>Alert type</b><br />{detailsModal.alert.type || '—'}</div>
                    <div><b>WID details</b><br />{detailsModal.alert.wid || detailsModal.alert.linked || '—'}</div>
                    <div><b>WP Assignee</b><br />{detailsModal.alert.assignee || 'Pratheep'}</div>
                    {/* <div><b>WP Status</b><br /><span style={{ background: '#fffbe6', color: '#faad14', borderRadius: 4, padding: '2px 10px', fontWeight: 600, border: '1px solid #faad14' }}>{detailsModal.alert.status || 'Open'}</span></div> */}
                  </div>
                  {/* Occurrences Accordion */}
                  <div style={{ padding: '16px 0', borderBottom: '1px solid #f0f0f0', width: '100%' }}>
                    <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>Alert Occurrences <span style={{ background: '#ff4d4f', color: '#fff', borderRadius: 12, padding: '2px 10px', fontWeight: 600, fontSize: 14, marginLeft: 8 }}>{generateAlertOccurrences().length}</span></div>
                    
                    <Collapse 
                      ghost
                      style={{ background: 'transparent' }}
                      activeKey={expandedAccordionKey ? [expandedAccordionKey] : []}
                      onChange={(keys) => setExpandedAccordionKey(keys.length > 0 ? keys[0] as string : null)}
                      items={generateAlertOccurrences().map((occurrence, index) => ({
                        key: index,
                        label: (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span style={{ fontWeight: 600, color: '#ff4d4f' }}>
                              {occurrence.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <span style={{ color: '#666' }}>{occurrence.alertId}</span>
                            <span style={{ 
                              background: '#ff4d4f', 
                              color: '#fff', 
                              borderRadius: 4, 
                              padding: '2px 8px', 
                              fontSize: 12, 
                              fontWeight: 600 
                            }}>
                              {occurrence.count} event{occurrence.count > 1 ? 's' : ''}
                            </span>
                          </div>
                        ),
                        children: (
                          <div style={{ 
                            background: '#fff', 
                            borderRadius: 6, 
                            border: '1px solid #eee', 
                            padding: 0,
                            marginTop: 8
                          }}>
                            {/* Table header */}
                            <div style={{ display: 'flex', fontWeight: 600, color: '#888', fontSize: 14, borderBottom: '1px solid #eee' }}>
                              <div style={{ flex: 2, padding: 8 }}>Received on</div>
                              <div style={{ flex: 2, padding: 8 }}>Transaction Id</div>
                              <div style={{ flex: 2, padding: 8 }}>Cust ID</div>
                              <div style={{ flex: 2, padding: 8 }}>Vehicle D...</div>
                              <div style={{ flex: 2, padding: 8 }}>Error code</div>
                            </div>
                            {/* Table rows for this occurrence */}
                            {Array.from({ length: occurrence.count }, (_, i) => (
                              <div key={i} style={{ display: 'flex', fontSize: 15, borderBottom: i < occurrence.count - 1 ? '1px solid #f5f5f5' : 'none' }}>
                                <div style={{ flex: 2, padding: 8 }}>
                                  {new Date(occurrence.time.getTime() + i * 60000).toLocaleString('en-GB', { 
                                    day: '2-digit', 
                                    month: 'long', 
                                    year: 'numeric', 
                                    hour: '2-digit', 
                                    minute: '2-digit', 
                                    second: '2-digit', 
                                    hour12: false 
                                  })}
                                </div>
                                <div style={{ flex: 2, padding: 8 }}>{detailsModal.alert.transaction || '19283'}</div>
                                <div style={{ flex: 2, padding: 8, color: '#d72660', textDecoration: 'underline', cursor: 'pointer' }}>
                                  {detailsModal.alert.customerId || '8248829188'}
                                </div>
                                <div style={{ flex: 2, padding: 8 }}>{detailsModal.alert.vehicle || 'Tata Nexon'}</div>
                                <div style={{ flex: 2, padding: 8 }}>
                                  {detailsModal.alert.errorCode || 'Preparing: 172628829'}
                                  <span
                                    style={{ color: '#d72660', textDecoration: 'underline', cursor: 'pointer', marginLeft: 8 }}
                                    onClick={() => handleViewLogs(mockOcppLogs)}
                                  >
                                    View Logs
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )
                      }))}
                    />
                  </div>
                  {/* Availability Bar with Alert Occurrences */}
                  <div style={{ padding: '16px 0', borderBottom: '1px solid #f0f0f0', width: '100%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div style={{ fontWeight: 600, fontSize: 16 }}>Availability</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <WarningOutlined 
                          style={{ 
                            fontSize: 18, 
                            color: blinkState ? '#ff4d4f' : '#faad14',
                            transition: 'color 0.5s ease'
                          }} 
                        />
                        <span style={{ fontSize: 14, color: '#666' }}>
                          {generateAlertOccurrences().length} Alert Occurrences
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
                      {Object.entries(AVAILABILITY_COLORS).map(([label, color]) => (
                        <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
                          <span style={{ width: 14, height: 8, borderRadius: 2, background: color, display: 'inline-block' }} /> {label}
                        </span>
                      ))}
                    </div>
                    <div style={{ position: 'relative', background: '#eee', borderRadius: 8, height: 36, marginBottom: 4, width: '100%', overflow: 'hidden', display: 'flex' }}>
                      {/* Segments */}
                      {mockStatusIntervals.map((seg, i) => {
                        const widthPct = ((seg.end - seg.start) / 1440) * 100
                        return (
                          <div key={i} style={{
                            width: `${widthPct}%`,
                            height: '100%',
                            background: AVAILABILITY_COLORS[seg.status],
                            borderTopLeftRadius: i === 0 ? 8 : 0,
                            borderBottomLeftRadius: i === 0 ? 8 : 0,
                            borderTopRightRadius: i === mockStatusIntervals.length - 1 ? 8 : 0,
                            borderBottomRightRadius: i === mockStatusIntervals.length - 1 ? 8 : 0,
                          }} />
                        )
                      })}
                      
                      {/* Alert Occurrence Lines */}
                      {detailsModal.alert && generateAlertOccurrences().map((occurrence, index) => {
                        const leftPct = (occurrence.minutesFromStart / 1440) * 100
                        return (
                          <div key={index} style={{
                            position: 'absolute',
                            left: `calc(${leftPct}% - 2px)`,
                            top: 0,
                            width: 4,
                            height: '100%',
                            background: '#ff4d4f',
                            zIndex: 3,
                            cursor: 'pointer',
                            boxShadow: '0 0 8px #ff4d4f',
                            borderRadius: '2px'
                          }}
                          onClick={() => handleGraphAlertClick(index)}
                          >
                            {/* Numeric indicator on the graph */}
                            <div style={{
                              position: 'absolute',
                              top: '50%',
                              left: '50%',
                              transform: 'translate(-50%, -50%)',
                              width: '20px',
                              height: '20px',
                              background: '#ff4d4f',
                              borderRadius: '50%',
                              border: '2px solid #fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '10px',
                              fontWeight: 'bold',
                              color: '#fff',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                              zIndex: 4
                            }}>
                              {occurrence.count}
                            </div>
                            
                            <Tooltip title={`${occurrence.count} alerts at ${occurrence.time.toLocaleTimeString()} - ${occurrence.severity} severity`}>
                              <div style={{
                                position: 'absolute',
                                top: '100%',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                fontSize: '11px',
                                color: '#ff4d4f',
                                fontWeight: 'bold',
                                whiteSpace: 'nowrap',
                                marginTop: '4px',
                                textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                                backgroundColor: 'rgba(255,255,255,0.9)',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                border: '1px solid #ff4d4f'
                              }}>
                                {occurrence.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({occurrence.count})
                              </div>
                            </Tooltip>
                          </div>
                        )
                      })}
                      

                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#888', marginTop: 2 }}>
                      <span>00:00</span>
                      <span>2:00</span>
                      <span>4:00</span>
                      <span>6:00</span>
                      <span>8:00</span>
                      <span>10:00</span>
                      <span>12:00</span>
                      <span>14:00</span>
                      <span>16:00</span>
                      <span>18:00</span>
                      <span>20:00</span>
                      <span>22:00</span>
                      <span>23:59</span>
                    </div>
                  </div>
                  {/* Suggested Action */}
                  <div style={{ padding: '16px 0', borderBottom: '1px solid #f0f0f0', width: '100%' }}>
                    <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 4 }}>Suggested Action</div>
                    <div style={{ color: '#666', fontSize: 15 }}>
                      {detailsModal.alert.suggestedAction || 'Check network connectivity & web-socket connection from the charger. Possibly an issue on the GSM/Ethernet/WiFi module in the charger if its not a network issue.'}
                    </div>
                  </div>
                  {/* Create Work Button */}
                  <div style={{ padding: '24px 0', width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
                    <Button 
                      type="primary" 
                      size="large" 
                      style={primaryButtonStyle}
                      onClick={() => createWorkForAlert(detailsModal.alert)}
                    >
                      Create Work
                    </Button>
                  </div>

                </div>
              )}
            </Modal>
          </Card>
        {/* )} */}
      </div>

      {/* OCPP logs modal */}
      <Modal
        open={ocppLogsModal.open}
        title={<span style={{ color: '#d72660', fontWeight: 700, fontSize: 24 }}>OCPP Alert Logs</span>}
        onCancel={() => setOcppLogsModal({ open: false, logs: [] })}
        footer={null}
        width={1100}
        closeIcon={<span style={{ color: '#d72660', fontSize: 28, fontWeight: 700 }}>&times;</span>}
      >
        <Table
          columns={ocppLogsColumns}
          dataSource={ocppLogsModal.logs}
          pagination={{ 
            pageSize: 10, 
            showSizeChanger: true, 
            showQuickJumper: true,
            style: { padding: '16px 24px 16px 0' }
          }}
          rowKey="id"
          style={{ marginTop: 16 }}
          scroll={{ x: 'max-content' }}
        />
      </Modal>
    </div>
  )
}

export default AlertsPage 