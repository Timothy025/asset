import React, { useState } from 'react'
import { Card, Breadcrumb, Button, Table, Select, message, Typography } from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronDown, faHome, faArrowLeft } from '@fortawesome/free-solid-svg-icons'
import type { SortOrder } from 'antd/es/table/interface'
import { useNavigate } from 'react-router-dom'

function OcppAlertsPage() {
  const navigate = useNavigate();
  
  // Store rawAlerts in state so we can update criticality
  const [rawAlerts, setRawAlerts] = useState([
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
      tids: ['TID123', 'TID456'],
      session: { start: '2024-07-10T14:00:00', end: '2024-07-10T15:00:00', tid: 'TID123' },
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
      tids: [],
      session: null,
      hasWork: true,
    },
    {
      key: '3',
      station: {
        name: 'Metro Station',
        oem: 'ABB',
        model: 'Terra 54',
        cpid: 'CPID123',
        connectorId: 1,
      },
      alertId: '0x0040',
      receivedOn: '2024-07-10T14:28:00',
      alertTitle: 'High Temperature',
      tids: ['TID123'],
      session: { start: '2024-07-10T14:00:00', end: '2024-07-10T15:00:00', tid: 'TID123' },
      hasWork: false,
    },
    {
      key: '4',
      station: {
        name: 'Metro Station',
        oem: 'ABB',
        model: 'Terra 54',
        cpid: 'CPID123',
        connectorId: 1,
      },
      alertId: '0x0040',
      receivedOn: '2024-07-10T16:00:00',
      alertTitle: 'High Temperature',
      tids: [],
      session: null,
      hasWork: false,
    },
  ])

  // Recurrence threshold: 2 in 10 minutes
  const RECURRENCE_THRESHOLD = 2
  const RECURRENCE_INTERVAL_MINUTES = 10

  // Helper to process alerts and assign fault type
  function processAlerts(alerts: typeof rawAlerts) {
    // Sort by receivedOn ascending for recurrence logic
    const sorted = [...alerts].sort((a, b) => new Date(a.receivedOn).getTime() - new Date(b.receivedOn).getTime())
    const result: any[] = []
    for (let i = 0; i < sorted.length; i++) {
      const alert = sorted[i]
      let type = 'OCPP Error'
      // Rule-based: if alertId is '0x0040', mark as Rule-Based Derived Fault
      if (alert.alertId === '0x0040') type = 'Rule-Based Derived Fault'
      // Recurrence-based: check for same error code within interval
      const windowStart = new Date(new Date(alert.receivedOn).getTime() - RECURRENCE_INTERVAL_MINUTES * 60 * 1000)
      const recurrences = sorted.filter(a =>
        a.alertId === alert.alertId &&
        a.key !== alert.key &&
        new Date(a.receivedOn) >= windowStart &&
        new Date(a.receivedOn) <= new Date(alert.receivedOn) &&
        (
          (alert.session && a.session && a.session.tid === alert.session.tid) ||
          (!alert.session && !a.session)
        )
      )
      // Use alert.criticality if present, else default to Medium
      const criticality = (alert as any).criticality || 'Medium'
      if (recurrences.length + 1 >= RECURRENCE_THRESHOLD) {
        if (alert.session) type = 'Derived Fault (Session Linked)'
        else type = 'Derived Fault (Unlinked)'
      } else if (recurrences.length === 0) {
        type = 'Logged fault'
      }
      result.push({ ...alert, criticality, type })
    }
    // Sort by receivedOn descending for display
    return result.sort((a, b) => new Date(b.receivedOn).getTime() - new Date(a.receivedOn).getTime())
  }

  const ocppAlerts = processAlerts(rawAlerts)

  function handleCriticalityChange(key: string, value: string) {
    setRawAlerts(prev => prev.map(alert => alert.key === key ? { ...alert, criticality: value } : alert))
    message.success('Alert criticality updated successfully.')
  }

  function handleConnectorClick(cpid: string, connectorId: number) {
    // Navigate to connector details or open a modal
    message.info(`Opening connector details for ${cpid}_${connectorId}`)
    // You can implement navigation to a connector details page here
    // navigate(`/connector/${cpid}_${connectorId}`)
  }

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
          suffixIcon={<FontAwesomeIcon icon={faChevronDown} />}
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

  return (
    <div className="alerts-page">
      <div className="page-header">
        <Breadcrumb 
          items={[
            { title: <Button 
                type="text" 
                icon={<FontAwesomeIcon icon={faArrowLeft} />} 
                onClick={() => navigate(-1)}
                style={{ padding: 0, height: 'auto' }}
              /> },
            { title: <FontAwesomeIcon icon={faHome} /> },
            { title: 'Alerts', href: '/alerts' },
            { title: 'OCPP Alerts' }
          ]}
          style={{ color: '#666666' }}
        />
        <h1>OCPP Alerts</h1>
      </div>
      <div className="page-content">
        <Card className="alerts-table-card">
          <div style={{ overflowX: 'auto' }}>
            <Table 
          columns={ocppColumns} 
          dataSource={ocppAlerts} 
          pagination={{ 
            pageSize: 10, 
            showSizeChanger: true, 
            showQuickJumper: true,
            style: { padding: '16px 24px 16px 0' }
          }} 
          scroll={{ x: 'max-content' }} 
        />
          </div>
        </Card>
      </div>
    </div>
  )
}

export default OcppAlertsPage 