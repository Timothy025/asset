import React, { useState, useMemo } from 'react'
import { Card, Button, DatePicker, Select, Space, Typography } from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronDown } from '@fortawesome/free-solid-svg-icons'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { Bar } from '@ant-design/plots'

const { RangePicker } = DatePicker
const { Title, Text } = Typography

const timeScales = ['Daily', 'Weekly', 'Monthly', 'Yearly']
const perspectives = [
  { key: 'trend', label: 'Trend over time' },
  { key: 'hierarchy', label: 'Hierarchy' },
  { key: 'charger', label: 'Charger' },
  { key: 'evModel', label: 'Ev model' },
]
const viewModes = [
  { key: 'alert', label: 'Alert occurrence', color: '#3fd6ff' },
  { key: 'event', label: 'Event occurrence', color: '#3a466e' },
]
const breakTypes = [
  { key: 'none', label: 'None' },
  { key: 'chargerType', label: 'Charger type' },
]

const mockAlerts = [
  { date: '2024-01-24', alertCount: 42, eventCount: 16 },
  { date: '2024-02-24', alertCount: 12, eventCount: 18 },
  { date: '2024-03-24', alertCount: 18, eventCount: 8 },
  { date: '2024-04-24', alertCount: 36, eventCount: 32 },
  { date: '2024-05-24', alertCount: 8, eventCount: 40 },
]

const locations = ['Site A', 'Site B', 'Site C', 'Site D']
const chargers = ['CP001', 'CP002', 'CP003', 'CP004']
const evModels = ['Model S', 'Model 3', 'Model X', 'Model Y']

function AlertsDashboardGraph() {
  const [timeScale, setTimeScale] = useState('Monthly')
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null)
  const [perspective, setPerspective] = useState('trend')
  const [viewMode, setViewMode] = useState('alert')
  const [breakType, setBreakType] = useState('none')
  const [filters, setFilters] = useState({ location: null, charger: null, evModel: null })

  // Chart data for grouped bars
  const chartData = useMemo(() => {
    return mockAlerts.flatMap((d, i) => [
      { x: dayjs(d.date).format('MMM YY'), type: 'Alert occurrence', value: d.alertCount },
      { x: dayjs(d.date).format('MMM YY'), type: 'Event occurrence', value: d.eventCount },
    ])
  }, [])

  const barConfig = {
    data: chartData,
    isGroup: true,
    xField: 'x',
    yField: 'value',
    seriesField: 'type',
    color: ({ type }: any) => type === 'Alert occurrence' ? '#3fd6ff' : '#3a466e',
    columnStyle: { borderRadius: [4, 4, 0, 0] },
    xAxis: {
      label: { style: { fontSize: 15, fontWeight: 500, fill: '#222' } },
      line: null,
      tickLine: null,
      grid: null,
    },
    yAxis: {
      label: { style: { fontSize: 15, fontWeight: 500, fill: '#222' } },
      grid: { line: { style: { stroke: '#eee', lineDash: [4, 4] } } },
      title: { text: 'Alert occurrence count', style: { fontSize: 15, fontWeight: 600, fill: '#222' } },
    },
    legend: false,
    height: 320,
    padding: [24, 48, 24, 48],
    tooltip: { showMarkers: false },
  }

  return (
    <Card style={{ borderRadius: 16, boxShadow: '0 2px 8px #0001', background: '#fff', padding: 0 }} bodyStyle={{ padding: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', padding: '32px 32px 0 32px', gap: 24 }}>
        <Title level={2} style={{ color: '#E23151', fontWeight: 700, margin: 0, fontSize: 36, letterSpacing: 1 }}>Alerts</Title>
        <RangePicker
          value={dateRange}
          onChange={v => setDateRange(v)}
          style={{ borderRadius: 8, height: 44, fontSize: 16, marginLeft: 24 }}
          inputReadOnly
        />
        <Button.Group style={{ marginLeft: 24 }}>
          {timeScales.map(scale => (
            <Button
              key={scale}
              type={timeScale === scale ? 'primary' : 'default'}
              onClick={() => setTimeScale(scale)}
              style={{ borderRadius: 8, height: 44, minWidth: 90, fontWeight: 600, fontSize: 16 }}
            >
              {scale}
            </Button>
          ))}
        </Button.Group>
        <div style={{ flex: 1 }} />
        <Text strong style={{ fontSize: 18, color: '#444', marginRight: 8 }}>Filter based on</Text>
        <Select placeholder="Hierarchy" style={{ width: 130, borderRadius: 8, height: 44, fontSize: 16, marginRight: 8 }} allowClear value={filters.location} onChange={v => setFilters(f => ({ ...f, location: v }))} suffixIcon={<FontAwesomeIcon icon={faChevronDown} />} options={locations.map(l => ({ value: l, label: l }))} />
        <Select placeholder="Charger" style={{ width: 130, borderRadius: 8, height: 44, fontSize: 16, marginRight: 8 }} allowClear value={filters.charger} onChange={v => setFilters(f => ({ ...f, charger: v }))} suffixIcon={<FontAwesomeIcon icon={faChevronDown} />} options={chargers.map(c => ({ value: c, label: c }))} />
        <Select placeholder="Ev model" style={{ width: 130, borderRadius: 8, height: 44, fontSize: 16 }} allowClear value={filters.evModel} onChange={v => setFilters(f => ({ ...f, evModel: v }))} suffixIcon={<FontAwesomeIcon icon={faChevronDown} />} options={evModels.map(e => ({ value: e, label: e }))} />
      </div>
      <div style={{ padding: '0 32px 0 32px', marginTop: 8 }}>
        <Bar {...barConfig} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', padding: '0 32px 32px 32px', marginTop: 8, gap: 32 }}>
        {/* Legend */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontWeight: 600, fontSize: 16 }}>View</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 16, height: 16, borderRadius: 8, background: '#3fd6ff', display: 'inline-block' }} />
            <span style={{ fontSize: 15, color: '#222', fontWeight: 500 }}>Alert occurrence</span>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 16, height: 16, borderRadius: 8, background: '#3a466e', display: 'inline-block' }} />
            <span style={{ fontSize: 15, color: '#222', fontWeight: 500 }}>Event occurrence</span>
          </span>
        </div>
        {/* Perspective */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 600, fontSize: 16 }}>Perspective</span>
          <Button.Group>
            {perspectives.map(p => (
              <Button
                key={p.key}
                type={perspective === p.key ? 'primary' : 'default'}
                onClick={() => setPerspective(p.key)}
                style={{ borderRadius: 8, height: 40, minWidth: 120, fontWeight: 500, fontSize: 15 }}
              >
                {p.label}
              </Button>
            ))}
          </Button.Group>
        </div>
        {/* Break by */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 600, fontSize: 16 }}>Break by</span>
          <Button.Group>
            {breakTypes.map(bt => (
              <Button
                key={bt.key}
                type={breakType === bt.key ? 'primary' : 'default'}
                onClick={() => setBreakType(bt.key)}
                style={{ borderRadius: 8, height: 40, minWidth: 120, fontWeight: 500, fontSize: 15 }}
              >
                {bt.label}
              </Button>
            ))}
          </Button.Group>
        </div>
      </div>
    </Card>
  )
}

export default AlertsDashboardGraph 