import React, { useState } from 'react'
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
  Badge,
  Tabs
} from 'antd'
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
import type { SortOrder, Key } from 'antd/es/table/interface'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faDownload, faGear, faTriangleExclamation, faPlus, faEye, faCircleInfo, faCircleCheck, faCircleXmark, faEllipsisVertical, faSearch, faTh, faList, faCalendar } from '@fortawesome/free-solid-svg-icons';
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
  possibleFailures?: string[]
}

function ChargePointsPage() {
  const navigate = useNavigate()
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [selectedDate, setSelectedDate] = useState(dayjs('2024-08-16'))
  const [searchValue, setSearchValue] = useState('')
  const [matrixFilter, setMatrixFilter] = useState<{ energyLevel: string, criticality: string }[]>([])
  const [showRiskMatrixPopover, setShowRiskMatrixPopover] = useState(false)
  const [, setHighlightedMatrixCell] = useState<{ energyLevel: string, criticality: string } | null>(null)
  const [tableFilters, setTableFilters] = useState<Record<string, Key[] | null>>({})
  const [activeTab, setActiveTab] = useState<'live' | 'unlinked'>('live')

  // Risk matrix data with charger counts (distributed across risk levels)
  const riskMatrixData = [
    {
      energyLevel: 'H',
      criticality: 'H',
      chargerCount: 15,
      chargers: [
        { stationName: 'Ornate Restaurant Station', cpid: 'CPID001', make: 'Tesla', model: 'Supercharger V3', activeAlerts: 7, chargerType: 'DC' },
        { stationName: 'Office Complex Station', cpid: 'CPID009', make: 'Delta', model: 'DC Fast Charger', activeAlerts: 8, chargerType: 'DC' },
        { stationName: 'Bank Station', cpid: 'CPID018', make: 'Chargepoint', model: 'Express 250', activeAlerts: 6, chargerType: 'DC' }
      ]
    },
    {
      energyLevel: 'H',
      criticality: 'M',
      chargerCount: 12,
      chargers: [
        { stationName: 'The Gateway Station', cpid: 'CPID002', make: 'Evgo', model: 'Fast Charger Pro', activeAlerts: 5, chargerType: 'DC' },
        { stationName: 'Park Station', cpid: 'CPID013', make: 'Tritium', model: 'RTM75', activeAlerts: 4, chargerType: 'DC' }
      ]
    },
    {
      energyLevel: 'H',
      criticality: 'L',
      chargerCount: 8,
      chargers: [
        { stationName: 'Gas Station', cpid: 'CPID020', make: 'Tesla', model: 'Supercharger V3', activeAlerts: 2, chargerType: 'DC' }
      ]
    },
    {
      energyLevel: 'M',
      criticality: 'H',
      chargerCount: 18,
      chargers: [
        { stationName: 'Airport Station', cpid: 'CPID005', make: 'Tesla', model: 'Supercharger V3', activeAlerts: 3, chargerType: 'DC' },
        { stationName: 'Hotel Station', cpid: 'CPID010', make: 'Evgo', model: 'Fast Charger Pro', activeAlerts: 4, chargerType: 'DC' }
      ]
    },
    {
      energyLevel: 'M',
      criticality: 'M',
      chargerCount: 25,
      chargers: [
        { stationName: 'Shopping Center Station', cpid: 'CPID007', make: 'Siemens', model: 'VersiCharge', activeAlerts: 2, chargerType: 'AC' },
        { stationName: 'Restaurant Station', cpid: 'CPID014', make: 'ABB', model: 'Terra AC', activeAlerts: 2, chargerType: 'AC' },
        { stationName: 'Gym Station', cpid: 'CPID016', make: 'Siemens', model: 'VersiCharge', activeAlerts: 3, chargerType: 'DC' }
      ]
    },
    {
      energyLevel: 'M',
      criticality: 'L',
      chargerCount: 14,
      chargers: [
        { stationName: 'Mall Station', cpid: 'CPID011', make: 'Chargepoint', model: 'Express 250', activeAlerts: 1, chargerType: 'AC' },
        { stationName: 'Cinema Station', cpid: 'CPID017', make: 'Delta', model: 'AC Wallbox', activeAlerts: 1, chargerType: 'AC' }
      ]
    },
    {
      energyLevel: 'L',
      criticality: 'H',
      chargerCount: 9,
      chargers: [
        { stationName: 'E Square Mall Station', cpid: 'CPID003', make: 'ABB', model: 'Terra 184', activeAlerts: 2, chargerType: 'DC' }
      ]
    },
    {
      energyLevel: 'L',
      criticality: 'M',
      chargerCount: 16,
      chargers: [
        { stationName: 'New Station', cpid: 'CPID004', make: 'Tritium', model: 'RTM50', activeAlerts: 1, chargerType: 'DC' },
        { stationName: 'University Station', cpid: 'CPID006', make: 'Chargepoint', model: 'Express 250', activeAlerts: 1, chargerType: 'DC' }
      ]
    },
    {
      energyLevel: 'L',
      criticality: 'L',
      chargerCount: 22,
      chargers: [
        { stationName: 'Hospital Station', cpid: 'CPID008', make: 'ABB', model: 'Terra AC', activeAlerts: 0, chargerType: 'AC' },
        { stationName: 'Library Station', cpid: 'CPID012', make: 'Tesla', model: 'Supercharger V3', activeAlerts: 0, chargerType: 'DC' },
        { stationName: 'Retail Store', cpid: 'CPID015', make: 'ABB', model: 'Terra 54', activeAlerts: 0, chargerType: 'AC' },
        { stationName: 'Pharmacy Station', cpid: 'CPID019', make: 'Evgo', model: 'AC Wallbox', activeAlerts: 0, chargerType: 'AC' }
      ]
    }
  ]



  // Mock data for charge points
  const baseChargePointsData: ChargePoint[] = [
    {
      key: '1',
      serialNumber: '2190192948213221',
      cpid: 'CPID001',
      chargeStation: 'Ornate Restaurant Station',
      oem: 'Tesla',
      type: 'DC',
      power: 250,
      failureProbability7Days: 'High',
      failureProbability21Days: 'High',
      connectorStatus: 'NA',
      energyDelivered: 33,
      sessions: 0,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Communication Error', 'Overheating', 'Power Supply Issue', 'Connector Malfunction']
    },
    {
      key: '2',
      serialNumber: '2190192948213222',
      cpid: 'CPID002',
      chargeStation: 'The Gateway Station',
      oem: 'Evgo',
      type: 'DC',
      power: 150,
      failureProbability7Days: 'Medium',
      failureProbability21Days: 'High',
      connectorStatus: 'NA',
      energyDelivered: 4,
      sessions: 0,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Ground Fault', 'Temperature Sensor Error', 'Communication Timeout']
    },
    {
      key: '3',
      serialNumber: '2190192948213223',
      cpid: 'CPID003',
      chargeStation: 'E Square Mall Station',
      oem: 'ABB',
      type: 'DC',
      power: 184,
      failureProbability7Days: 'Low',
      failureProbability21Days: 'High',
      connectorStatus: 'NA',
      energyDelivered: 619,
      sessions: 15,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Voltage Fluctuation', 'Current Limitation', 'Safety Shutdown']
    },
    {
      key: '4',
      serialNumber: '2190192948213224',
      cpid: 'CPID004',
      chargeStation: 'New Station',
      oem: 'Tritium',
      type: 'DC',
      power: 50,
      failureProbability7Days: 'Medium',
      failureProbability21Days: 'Medium',
      connectorStatus: 'NA',
      energyDelivered: 389,
      sessions: 0,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Cable Wear', 'Lock Mechanism Issue', 'Display Error']
    },
    {
      key: '5',
      serialNumber: '2190192948213225',
      cpid: 'CPID005',
      chargeStation: 'Airport Station',
      oem: 'Delta',
      type: 'DC',
      power: 60,
      failureProbability7Days: 'Low',
      failureProbability21Days: 'Medium',
      connectorStatus: 'NA',
      energyDelivered: 150,
      sessions: 0,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Insulation Breakdown', 'Current Leakage', 'Thermal Overload']
    },
    {
      key: '6',
      serialNumber: '2190192948213226',
      cpid: 'CPID006',
      chargeStation: 'University Station',
      oem: 'Chargepoint',
      type: 'DC',
      power: 54,
      failureProbability7Days: 'Low',
      failureProbability21Days: 'Low',
      connectorStatus: 'NA',
      energyDelivered: 89,
      sessions: 0,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Minor Software Glitch', 'Display Malfunction', 'Button Response Issue']
    },
    {
      key: '7',
      serialNumber: '2190192948213227',
      cpid: 'CPID007',
      chargeStation: 'Shopping Center Station',
      oem: 'Siemens',
      type: 'AC',
      power: 22,
      failureProbability7Days: 'Medium',
      failureProbability21Days: 'Medium',
      connectorStatus: 'Available',
      energyDelivered: 245,
      sessions: 12,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Cable Management Issue', 'Lock Pin Wear', 'Temperature Sensor Drift']
    },
    {
      key: '8',
      serialNumber: '2190192948213228',
      cpid: 'CPID008',
      chargeStation: 'Hospital Station',
      oem: 'ABB',
      type: 'AC',
      power: 11,
      failureProbability7Days: 'Low',
      failureProbability21Days: 'Low',
      connectorStatus: 'Occupied',
      energyDelivered: 156,
      sessions: 8,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Minor Display Flicker', 'Button Sensitivity Issue']
    },
    {
      key: '9',
      serialNumber: '2190192948213229',
      cpid: 'CPID009',
      chargeStation: 'Office Complex Station',
      oem: 'Delta',
      type: 'DC',
      power: 75,
      failureProbability7Days: 'High',
      failureProbability21Days: 'High',
      connectorStatus: 'Fault',
      energyDelivered: 12,
      sessions: 0,
      unlinkStatus: 'Unassigned',
      possibleFailures: ['Power Module Failure', 'Communication Board Error', 'Emergency Stop Triggered']
    },
    {
      key: '10',
      serialNumber: '2190192948213230',
      cpid: 'CPID010',
      chargeStation: 'Hotel Station',
      oem: 'Evgo',
      type: 'DC',
      power: 175,
      failureProbability7Days: 'Medium',
      failureProbability21Days: 'High',
      connectorStatus: 'Available',
      energyDelivered: 423,
      sessions: 18,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Ground Fault Detection', 'Insulation Resistance Low', 'Current Sensor Calibration']
    },
    {
      key: '11',
      serialNumber: '2190192948213231',
      cpid: 'CPID011',
      chargeStation: 'Mall Station',
      oem: 'Chargepoint',
      type: 'AC',
      power: 7.4,
      failureProbability7Days: 'Low',
      failureProbability21Days: 'Medium',
      connectorStatus: 'Available',
      energyDelivered: 78,
      sessions: 5,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Cable Wear', 'Connector Lock Issue']
    },
    {
      key: '12',
      serialNumber: '2190192948213232',
      cpid: 'CPID012',
      chargeStation: 'Library Station',
      oem: 'Tesla',
      type: 'DC',
      power: 120,
      failureProbability7Days: 'Low',
      failureProbability21Days: 'Low',
      connectorStatus: 'Available',
      energyDelivered: 567,
      sessions: 22,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Minor Software Update Required']
    },
    {
      key: '13',
      serialNumber: '2190192948213233',
      cpid: 'CPID013',
      chargeStation: 'Park Station',
      oem: 'Tritium',
      type: 'DC',
      power: 50,
      failureProbability7Days: 'High',
      failureProbability21Days: 'Medium',
      connectorStatus: 'Fault',
      energyDelivered: 8,
      sessions: 0,
      unlinkStatus: 'Unassigned',
      possibleFailures: ['Overcurrent Protection', 'Thermal Shutdown', 'DC Contactor Failure']
    },
    {
      key: '14',
      serialNumber: '2190192948213234',
      cpid: 'CPID014',
      chargeStation: 'Restaurant Station',
      oem: 'ABB',
      type: 'AC',
      power: 22,
      failureProbability7Days: 'Medium',
      failureProbability21Days: 'Low',
      connectorStatus: 'Occupied',
      energyDelivered: 189,
      sessions: 9,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Cable Management System', 'Lock Mechanism Wear']
    },
    {
      key: '15',
      serialNumber: '2190192948213235',
      cpid: 'CPID015',
      chargeStation: 'Retail Store',
      oem: 'ABB',
      type: 'AC',
      power: 11,
      failureProbability7Days: 'Low',
      failureProbability21Days: 'Low',
      connectorStatus: 'Available',
      energyDelivered: 234,
      sessions: 14,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Display Brightness Adjustment']
    },
    {
      key: '16',
      serialNumber: '2190192948213236',
      cpid: 'CPID016',
      chargeStation: 'Gym Station',
      oem: 'Siemens',
      type: 'DC',
      power: 100,
      failureProbability7Days: 'Medium',
      failureProbability21Days: 'High',
      connectorStatus: 'Available',
      energyDelivered: 312,
      sessions: 16,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Cooling Fan Maintenance', 'Power Factor Correction']
    },
    {
      key: '17',
      serialNumber: '2190192948213237',
      cpid: 'CPID017',
      chargeStation: 'Cinema Station',
      oem: 'Delta',
      type: 'AC',
      power: 7.4,
      failureProbability7Days: 'Low',
      failureProbability21Days: 'Medium',
      connectorStatus: 'Occupied',
      energyDelivered: 145,
      sessions: 7,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Cable Strain Relief', 'Connector Pin Wear']
    },
    {
      key: '18',
      serialNumber: '2190192948213238',
      cpid: 'CPID018',
      chargeStation: 'Bank Station',
      oem: 'Chargepoint',
      type: 'DC',
      power: 62.5,
      failureProbability7Days: 'High',
      failureProbability21Days: 'High',
      connectorStatus: 'Fault',
      energyDelivered: 3,
      sessions: 0,
      unlinkStatus: 'Unassigned',
      possibleFailures: ['DC-DC Converter Failure', 'Safety System Fault', 'Communication Loss']
    },
    {
      key: '19',
      serialNumber: '2190192948213239',
      cpid: 'CPID019',
      chargeStation: 'Pharmacy Station',
      oem: 'Evgo',
      type: 'AC',
      power: 22,
      failureProbability7Days: 'Low',
      failureProbability21Days: 'Low',
      connectorStatus: 'Available',
      energyDelivered: 198,
      sessions: 11,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Minor Display Calibration']
    },
    {
      key: '20',
      serialNumber: '2190192948213240',
      cpid: 'CPID020',
      chargeStation: 'Gas Station',
      oem: 'Tesla',
      type: 'DC',
      power: 150,
      failureProbability7Days: 'Medium',
      failureProbability21Days: 'Medium',
      connectorStatus: 'Available',
      energyDelivered: 445,
      sessions: 19,
      unlinkStatus: 'Assigned',
      possibleFailures: ['Cooling System Maintenance', 'Power Quality Monitoring']
    }
  ]

  const chargePointMatrixMinimums: Record<string, number> = {
    'H-H': 15,
    'H-M': 12,
    'H-L': 8,
    'M-H': 18,
    'M-M': 25,
    'M-L': 14,
    'L-H': 9,
    'L-M': 16,
    'L-L': 22
  }

  const chargePointMatrixTemplates: Record<string, {
    stationPrefix: string
    oem: string
    type: 'AC' | 'DC'
    power: number
    failureProbability7Days: 'High' | 'Medium' | 'Low'
    failureProbability21Days: 'High' | 'Medium' | 'Low'
    connectorStatus: string
    unlinkStatus: 'Assigned' | 'Unassigned'
    energyDeliveredBase: number
    sessionsBase: number
    possibleFailures: string[]
  }> = {
    'H-H': {
      stationPrefix: 'Critical Hub',
      oem: 'Tesla',
      type: 'DC',
      power: 180,
      failureProbability7Days: 'High',
      failureProbability21Days: 'High',
      connectorStatus: 'Fault',
      unlinkStatus: 'Unassigned',
      energyDeliveredBase: 20,
      sessionsBase: 0,
      possibleFailures: ['Power Module Failure', 'Cooling Loop Fault', 'Emergency Stop Triggered']
    },
    'H-M': {
      stationPrefix: 'High Risk Plaza',
      oem: 'Evgo',
      type: 'DC',
      power: 150,
      failureProbability7Days: 'Medium',
      failureProbability21Days: 'High',
      connectorStatus: 'Available',
      unlinkStatus: 'Assigned',
      energyDeliveredBase: 180,
      sessionsBase: 6,
      possibleFailures: ['Ground Fault Detection', 'Insulation Resistance Low', 'Communication Timeout']
    },
    'H-L': {
      stationPrefix: 'Preventive DC Yard',
      oem: 'ABB',
      type: 'DC',
      power: 120,
      failureProbability7Days: 'Low',
      failureProbability21Days: 'High',
      connectorStatus: 'Available',
      unlinkStatus: 'Assigned',
      energyDeliveredBase: 320,
      sessionsBase: 10,
      possibleFailures: ['Voltage Ripple', 'Thermal Sensor Drift', 'Connector Wear']
    },
    'M-H': {
      stationPrefix: 'Priority Service Point',
      oem: 'Tritium',
      type: 'DC',
      power: 75,
      failureProbability7Days: 'High',
      failureProbability21Days: 'Medium',
      connectorStatus: 'Fault',
      unlinkStatus: 'Unassigned',
      energyDeliveredBase: 45,
      sessionsBase: 1,
      possibleFailures: ['DC Contactor Failure', 'Overcurrent Protection', 'Control Board Error']
    },
    'M-M': {
      stationPrefix: 'Balanced Load Station',
      oem: 'Siemens',
      type: 'AC',
      power: 22,
      failureProbability7Days: 'Medium',
      failureProbability21Days: 'Medium',
      connectorStatus: 'Available',
      unlinkStatus: 'Assigned',
      energyDeliveredBase: 140,
      sessionsBase: 8,
      possibleFailures: ['Cable Wear', 'Connector Lock Issue', 'Temperature Sensor Drift']
    },
    'M-L': {
      stationPrefix: 'Monitor Lane',
      oem: 'Chargepoint',
      type: 'AC',
      power: 11,
      failureProbability7Days: 'Low',
      failureProbability21Days: 'Medium',
      connectorStatus: 'Occupied',
      unlinkStatus: 'Assigned',
      energyDeliveredBase: 210,
      sessionsBase: 9,
      possibleFailures: ['Display Flicker', 'Button Response Issue', 'Socket Wear']
    },
    'L-H': {
      stationPrefix: 'Emerging Fault Bay',
      oem: 'Delta',
      type: 'DC',
      power: 60,
      failureProbability7Days: 'High',
      failureProbability21Days: 'Low',
      connectorStatus: 'Fault',
      unlinkStatus: 'Unassigned',
      energyDeliveredBase: 35,
      sessionsBase: 0,
      possibleFailures: ['Insulation Breakdown', 'Current Leakage', 'Safety Relay Fault']
    },
    'L-M': {
      stationPrefix: 'Low Horizon Hub',
      oem: 'ABB',
      type: 'AC',
      power: 22,
      failureProbability7Days: 'Medium',
      failureProbability21Days: 'Low',
      connectorStatus: 'Available',
      unlinkStatus: 'Assigned',
      energyDeliveredBase: 175,
      sessionsBase: 7,
      possibleFailures: ['Cable Management Issue', 'Lock Pin Wear', 'Meter Drift']
    },
    'L-L': {
      stationPrefix: 'Stable Operations Point',
      oem: 'Evgo',
      type: 'AC',
      power: 7.4,
      failureProbability7Days: 'Low',
      failureProbability21Days: 'Low',
      connectorStatus: 'Available',
      unlinkStatus: 'Assigned',
      energyDeliveredBase: 260,
      sessionsBase: 12,
      possibleFailures: ['Minor Display Calibration', 'Routine Connector Service']
    }
  }

  const getMatrixKey = (record: Pick<ChargePoint, 'failureProbability21Days' | 'failureProbability7Days'>) =>
    `${record.failureProbability21Days.charAt(0)}-${record.failureProbability7Days.charAt(0)}`

  const chargePointMatrixCounts = baseChargePointsData.reduce<Record<string, number>>((acc, record) => {
    const matrixKey = getMatrixKey(record)
    acc[matrixKey] = (acc[matrixKey] || 0) + 1
    return acc
  }, {})

  let generatedChargePointIndex = 1
  const generatedChargePoints: ChargePoint[] = Object.entries(chargePointMatrixMinimums).flatMap(([matrixKey, minimum]) => {
    const template = chargePointMatrixTemplates[matrixKey]
    const existingCount = chargePointMatrixCounts[matrixKey] || 0
    const missingCount = Math.max(0, minimum - existingCount)

    return Array.from({ length: missingCount }, (_, index) => {
      const sequence = baseChargePointsData.length + generatedChargePointIndex
      const generatedRecord: ChargePoint = {
        key: `generated-${matrixKey}-${index + 1}`,
        serialNumber: `2190192949${String(100000 + sequence).padStart(6, '0')}`,
        cpid: `CPID${String(500 + sequence).padStart(3, '0')}`,
        chargeStation: `${template.stationPrefix} ${String(index + 1).padStart(2, '0')}`,
        oem: template.oem,
        type: template.type,
        power: template.power,
        failureProbability7Days: template.failureProbability7Days,
        failureProbability21Days: template.failureProbability21Days,
        connectorStatus: template.connectorStatus,
        energyDelivered: template.energyDeliveredBase + index * (template.type === 'DC' ? 28 : 16),
        sessions: template.sessionsBase + index,
        unlinkStatus: template.unlinkStatus,
        possibleFailures: template.possibleFailures
      }

      generatedChargePointIndex += 1
      return generatedRecord
    })
  })

  const chargePointsData: ChargePoint[] = [...baseChargePointsData, ...generatedChargePoints]
  
  const [localChargePointsData, setLocalChargePointsData] = useState<ChargePoint[]>(chargePointsData)

  const getMatrixLevel = (value: 'High' | 'Medium' | 'Low') => value.charAt(0).toUpperCase()

  const getChargePointMatrixCell = (record: ChargePoint) => ({
    energyLevel: getMatrixLevel(record.failureProbability21Days),
    criticality: getMatrixLevel(record.failureProbability7Days)
  })

  const matchesChargePointTableFilters = (record: ChargePoint) => {
    return Object.entries(tableFilters).every(([key, selectedValues]) => {
      if (!selectedValues || selectedValues.length === 0) {
        return true
      }

      return selectedValues.some((selectedValue) => {
        switch (key) {
          case 'station':
            return record.chargeStation === selectedValue
          case 'charger':
            return record.serialNumber === selectedValue
          case 'type':
            return record.type === selectedValue
          case 'oem':
            return record.oem === selectedValue
          case 'energyDelivered': {
            const energy = record.energyDelivered
            if (selectedValue === '0-100') return energy >= 0 && energy <= 100
            if (selectedValue === '100-500') return energy > 100 && energy <= 500
            if (selectedValue === '500-1000') return energy > 500 && energy <= 1000
            if (selectedValue === '1000+') return energy > 1000
            return true
          }
          case 'failureProbability7Days':
            return record.failureProbability7Days === selectedValue
          case 'failureProbability21Days':
            return record.failureProbability21Days === selectedValue
          case 'connectorStatus':
            return record.connectorStatus === selectedValue
          case 'sessions': {
            const sessions = record.sessions
            if (selectedValue === 0) return sessions === 0
            if (selectedValue === '1-10') return sessions >= 1 && sessions <= 10
            if (selectedValue === '11-50') return sessions >= 11 && sessions <= 50
            if (selectedValue === '50+') return sessions > 50
            return true
          }
          case 'unlinkStatus':
            return record.unlinkStatus === selectedValue
          default:
            return true
        }
      })
    })
  }

  const baseFilteredData = localChargePointsData.filter((item) => {
    const matchesSearch = !searchValue || (
      item.serialNumber.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.cpid.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.chargeStation.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.oem.toLowerCase().includes(searchValue.toLowerCase())
    )

    return matchesSearch && matchesChargePointTableFilters(item)
  })

  const filteredRiskMatrixData = riskMatrixData.map((cell) => {
    const filteredChargers = baseFilteredData
      .filter((record) => {
        const matrixCell = getChargePointMatrixCell(record)
        return matrixCell.energyLevel === cell.energyLevel && matrixCell.criticality === cell.criticality
      })
      .map((record) => ({
        stationName: record.chargeStation,
        cpid: record.cpid,
        make: record.oem,
        model: `${record.type} ${record.power}kW`,
        activeAlerts: record.possibleFailures?.length || 0,
        chargerType: record.type
      }))

    return {
      ...cell,
      chargerCount: filteredChargers.length,
      chargers: filteredChargers
    }
  })

  // Helper functions for Risk Matrix
  function getMatrixCellData(energyLevel: string, criticality: string) {
    return filteredRiskMatrixData.find(cell => cell.energyLevel === energyLevel && cell.criticality === criticality)
  }


  function handleMatrixCellClick(energyLevel: string, criticality: string) {
    const cellData = getMatrixCellData(energyLevel, criticality)
    if (cellData && cellData.chargerCount > 0) {
      setHighlightedMatrixCell({ energyLevel, criticality })
      const newFilter = { energyLevel, criticality }
      setMatrixFilter(prev => {
        const exists = prev.some(filter => 
          filter.energyLevel === energyLevel && filter.criticality === criticality
        )
        if (exists) {
          // Remove if already selected
          return []
        } else {
          // Add if not selected (single-select only)
          return [newFilter]
        }
      })
    }
  }

  function clearMatrixFilter() {
    setMatrixFilter([])
    setHighlightedMatrixCell(null)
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

  const filteredData = baseFilteredData.filter((item) => {
    if (matrixFilter.length === 0) {
      return true
    }

    const matrixCell = getChargePointMatrixCell(item)
    return matrixFilter.some((filter) =>
      filter.energyLevel === matrixCell.energyLevel && filter.criticality === matrixCell.criticality
    )
  })

  const tabFilteredData = filteredData.filter(item => {
    if (activeTab === 'live') return item.unlinkStatus === 'Assigned'
    if (activeTab === 'unlinked') return item.unlinkStatus === 'Unassigned'
    return true
  })

  const chargePointsTablePagination = matrixFilter.length > 0
    ? false
    : {
        total: tabFilteredData.length,
        pageSize: 15,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total: number, range: [number, number]) => `${range[0]}-${range[1]} of ${total}`,
        size: 'small' as const,
        showLessItems: true
      }


  const getFailureProbabilityIcon = (probability: 'High' | 'Medium' | 'Low') => {
    switch (probability) {
      case 'High':
        return <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#ff4d4f' }} />
      case 'Medium':
        return <FontAwesomeIcon icon={faCircleInfo} style={{ color: '#faad14' }} />
      case 'Low':
        return <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a' }} />
      default:
        return null
    }
  }

  // All possible failures
  const allPossibleFailures = [
    'Power Meter Failure',
    'Reader Failure',
    'Ground Failure',
    'Under Voltage',
    'Power Switch Failure',
    'Over Current Failure',
    'High Temperature',
    'Connector Lock Failure'
  ]

  // Function to get random failures (max 3)
  const getRandomFailures = (maxCount: number = 3): string[] => {
    const shuffled = [...allPossibleFailures].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, Math.min(maxCount, shuffled.length))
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


  const handleUnlink = (record: ChargePoint, e: React.MouseEvent) => {
    e.stopPropagation();
    Modal.confirm({
      title: 'Unlink Charger',
      content: `Are you sure you want to unlink charger ${record.serialNumber}?`,
      okText: 'Unlink',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => {
        setLocalChargePointsData(prev => prev.map(p => p.key === record.key ? { ...p, unlinkStatus: 'Unassigned' } : p));
        message.success(`Charger ${record.serialNumber} unlinked successfully`);
      }
    });
  }

  const columns = [
    {
      title: 'Charging Station',
      dataIndex: 'chargeStation',
      key: 'station',
      width: 120,
      ellipsis: true,
      sorter: (a: ChargePoint, b: ChargePoint) => a.chargeStation.localeCompare(b.chargeStation),
      filters: [
        { text: 'Ornate Restaurant Station', value: 'Ornate Restaurant Station' },
        { text: 'The Gateway Station', value: 'The Gateway Station' },
        { text: 'E Square Mall Station', value: 'E Square Mall Station' },
        { text: 'New Station', value: 'New Station' },
        { text: 'Airport Station', value: 'Airport Station' },
        { text: 'University Station', value: 'University Station' },
        { text: 'Shopping Center Station', value: 'Shopping Center Station' },
        { text: 'Hospital Station', value: 'Hospital Station' },
        { text: 'Office Complex Station', value: 'Office Complex Station' },
        { text: 'Hotel Station', value: 'Hotel Station' },
        { text: 'Mall Station', value: 'Mall Station' },
        { text: 'Library Station', value: 'Library Station' },
        { text: 'Park Station', value: 'Park Station' },
        { text: 'Restaurant Station', value: 'Restaurant Station' },
        { text: 'Retail Store', value: 'Retail Store' },
        { text: 'Gym Station', value: 'Gym Station' },
        { text: 'Cinema Station', value: 'Cinema Station' },
        { text: 'Bank Station', value: 'Bank Station' },
        { text: 'Pharmacy Station', value: 'Pharmacy Station' },
        { text: 'Gas Station', value: 'Gas Station' },
      ],
      onFilter: (value: boolean | Key, record: ChargePoint) => record.chargeStation === value,
      filterSearch: true,
      render: (text: string, record: ChargePoint) => (
        <div>
          <div>{text}</div>
          <div>
            <Typography.Link
              style={{ fontSize: '12px', padding: 0, height: 'auto', color: '#E23151' }}
              onClick={() => console.log('CPID clicked:', record.cpid)}
            >
              {record.cpid}_1
            </Typography.Link>
          </div>
        </div>
      ),
    },
    {
      title: 'Charger Details',
      dataIndex: 'serialNumber',
      key: 'charger',
      width: 140,
      ellipsis: true,
      sorter: (a: ChargePoint, b: ChargePoint) => a.serialNumber.localeCompare(b.serialNumber),
      filters: [
        { text: '2190192948213221', value: '2190192948213221' },
        { text: '2190192948213222', value: '2190192948213222' },
        { text: '2190192948213223', value: '2190192948213223' },
        { text: '2190192948213224', value: '2190192948213224' },
        { text: '2190192948213225', value: '2190192948213225' },
        { text: '2190192948213226', value: '2190192948213226' },
      ],
      onFilter: (value: boolean | Key, record: ChargePoint) => record.serialNumber === value,
      filterSearch: true,
      render: (text: string, record: ChargePoint) => (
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
            onClick={(e) => { e.stopPropagation(); navigate(`/serial-numbers/${text}`); }}
          >
            {text}
          </div>
          <div style={{ fontSize: '12px', color: '#9ca3af', fontWeight: 500 }}>
            {record.oem} {record.type === 'AC' ? 'AC Charger' : 'DC Charger'}
          </div>
        </div>
      ),
    },
    {
      title: 'CP Type',
      dataIndex: 'type',
      key: 'type',
      width: 70,
      ellipsis: true,
      sorter: (a: ChargePoint, b: ChargePoint) => a.type.localeCompare(b.type),
      filters: [
        { text: 'AC', value: 'AC' },
        { text: 'DC', value: 'DC' },
      ],
      onFilter: (value: boolean | Key, record: ChargePoint) => record.type === value,
      render: (type: string, record: ChargePoint) => (
        <div>
          <div>{type}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.power}kW</div>
        </div>
      ),
    },
    {
      title: 'OEM',
      dataIndex: 'oem',
      key: 'oem',
      width: 70,
      ellipsis: true,
      sorter: (a: ChargePoint, b: ChargePoint) => a.oem.localeCompare(b.oem),
      filters: [
        { text: 'ABB', value: 'ABB' },
        { text: 'Tesla', value: 'Tesla' },
        { text: 'Evgo', value: 'Evgo' },
        { text: 'Tritium', value: 'Tritium' },
        { text: 'Delta', value: 'Delta' },
        { text: 'Chargepoint', value: 'Chargepoint' },
        { text: 'Siemens', value: 'Siemens' },
      ],
      onFilter: (value: boolean | Key, record: ChargePoint) => record.oem === value,
    },
    {
      title: 'Energy Delivered',
      dataIndex: 'energyDelivered',
      key: 'energyDelivered',
      width: 120,
      ellipsis: true,
      sorter: (a: ChargePoint, b: ChargePoint) => a.energyDelivered - b.energyDelivered,
      filters: [
        { text: '0-100 kWh', value: '0-100' },
        { text: '100-500 kWh', value: '100-500' },
        { text: '500-1000 kWh', value: '500-1000' },
        { text: '1000+ kWh', value: '1000+' },
      ],
      onFilter: (value: boolean | Key, record: ChargePoint) => {
        const energy = record.energyDelivered
        switch (value) {
          case '0-100':
            return energy >= 0 && energy <= 100
          case '100-500':
            return energy > 100 && energy <= 500
          case '500-1000':
            return energy > 500 && energy <= 1000
          case '1000+':
            return energy > 1000
          default:
            return true
        }
      },
      render: (energy: number) => `${energy} kWh`,
    },
    {
      title: 'Failure Probability 7-days',
      dataIndex: 'failureProbability7Days',
      key: 'failureProbability7Days',
      width: 120,
      ellipsis: true,
      sorter: (a: ChargePoint, b: ChargePoint) => a.failureProbability7Days.localeCompare(b.failureProbability7Days),
      filters: [
        { text: 'High', value: 'High' },
        { text: 'Medium', value: 'Medium' },
        { text: 'Low', value: 'Low' },
      ],
      onFilter: (value: boolean | Key, record: ChargePoint) => record.failureProbability7Days === value,
      render: (probability: 'High' | 'Medium' | 'Low', record: ChargePoint) => {
        const isHigh = probability === 'High'
        const isMedium = probability === 'Medium'
        const isLow = probability === 'Low'

        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Tag
              className={isHigh ? 'priority-high-tag' : isMedium ? 'priority-medium-tag' : 'priority-low-tag'}
              style={{
                fontWeight: 400,
                fontSize: '12px',
                padding: '3px 10px',
                borderRadius: '4px',
                lineHeight: '18px',
                height: '24px',
                border: isHigh ? '1px solid #ff4d4f' : isMedium ? '1px solid #faad14' : '1px solid #52c41a',
                background: isHigh ? '#fff2f0' : isMedium ? '#fffbe6' : '#f6ffed',
                color: isHigh ? '#ff4d4f' : isMedium ? '#faad14' : '#52c41a'
              }}
            >
              {probability}
            </Tag>
            {(probability === 'High' || probability === 'Medium') && (
              <Tooltip
                title={
                  <div>
                    <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Possible Failures:</div>
                    {getRandomFailures(3).map((failure, index) => (
                      <div key={index} style={{ marginBottom: '4px' }}>• {failure}</div>
                    ))}
                  </div>
                }
                placement="top"
              >
                <div style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  backgroundColor: '#f0f0f0',
                  border: '1px solid #d9d9d9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  color: '#666',
                  fontWeight: 'normal',
                  cursor: 'pointer'
                }}>
                  i
                </div>
              </Tooltip>
            )}
          </div>
        )
      },
    },
    {
      title: 'Failure Probability 21-days',
      dataIndex: 'failureProbability21Days',
      key: 'failureProbability21Days',
      width: 120,
      ellipsis: true,
      sorter: (a: ChargePoint, b: ChargePoint) => a.failureProbability21Days.localeCompare(b.failureProbability21Days),
      filters: [
        { text: 'High', value: 'High' },
        { text: 'Medium', value: 'Medium' },
        { text: 'Low', value: 'Low' },
      ],
      onFilter: (value: boolean | Key, record: ChargePoint) => record.failureProbability21Days === value,
      render: (probability: 'High' | 'Medium' | 'Low', record: ChargePoint) => {
        const isHigh = probability === 'High'
        const isMedium = probability === 'Medium'
        const isLow = probability === 'Low'

        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Tag
              className={isHigh ? 'priority-high-tag' : isMedium ? 'priority-medium-tag' : 'priority-low-tag'}
              style={{
                fontWeight: 400,
                fontSize: '12px',
                padding: '3px 10px',
                borderRadius: '4px',
                lineHeight: '18px',
                height: '24px',
                border: isHigh ? '1px solid #ff4d4f' : isMedium ? '1px solid #faad14' : '1px solid #52c41a',
                background: isHigh ? '#fff2f0' : isMedium ? '#fffbe6' : '#f6ffed',
                color: isHigh ? '#ff4d4f' : isMedium ? '#faad14' : '#52c41a'
              }}
            >
              {probability}
            </Tag>
            {(probability === 'High' || probability === 'Medium') && (
              <Tooltip
                title={
                  <div>
                    <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Possible Failures:</div>
                    {getRandomFailures(3).map((failure, index) => (
                      <div key={index} style={{ marginBottom: '4px' }}>• {failure}</div>
                    ))}
                  </div>
                }
                placement="top"
              >
                <div style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  backgroundColor: '#f0f0f0',
                  border: '1px solid #d9d9d9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  color: '#666',
                  fontWeight: 'normal',
                  cursor: 'pointer'
                }}>
                  i
                </div>
              </Tooltip>
            )}
          </div>
        )
      },
    },
    {
      title: 'Connector Status',
      dataIndex: 'connectorStatus',
      key: 'connectorStatus',
      width: 120,
      ellipsis: true,
      filters: [
        { text: 'Available', value: 'Available' },
        { text: 'Occupied', value: 'Occupied' },
        { text: 'Offline', value: 'Offline' },
        { text: 'Maintenance', value: 'Maintenance' },
        { text: 'NA', value: 'NA' },
      ],
      onFilter: (value: boolean | Key, record: ChargePoint) => record.connectorStatus === value,
      render: (status: string) => {
        let color = 'default'
        switch (status) {
          case 'Available':
            color = 'green'
            break
          case 'Occupied':
            color = 'blue'
            break
          case 'Offline':
            color = 'red'
            break
          case 'Maintenance':
            color = 'orange'
            break
          case 'NA':
            color = 'default'
            break
        }
        return <Tag color={color}>{status}</Tag>
      },
    },
    {
      title: 'Sessions',
      dataIndex: 'sessions',
      key: 'sessions',
      width: 70,
      ellipsis: true,
      sorter: (a: ChargePoint, b: ChargePoint) => a.sessions - b.sessions,
      filters: [
        { text: '0', value: 0 },
        { text: '1-10', value: '1-10' },
        { text: '11-50', value: '11-50' },
        { text: '50+', value: '50+' },
      ],
      onFilter: (value: boolean | Key, record: ChargePoint) => {
        const sessions = record.sessions
        switch (value) {
          case 0:
            return sessions === 0
          case '1-10':
            return sessions >= 1 && sessions <= 10
          case '11-50':
            return sessions >= 11 && sessions <= 50
          case '50+':
            return sessions > 50
          default:
            return true
        }
      },
      render: (sessions: number) => sessions.toString(),
    },
    {
      title: 'Unlink',
      dataIndex: 'unlinkStatus',
      key: 'unlinkStatus',
      width: 120,
      ellipsis: true,
      sorter: (a: ChargePoint, b: ChargePoint) => a.unlinkStatus.localeCompare(b.unlinkStatus),
      filters: [
        { text: 'Assigned', value: 'Assigned' },
        { text: 'Unassigned', value: 'Unassigned' },
      ],
      onFilter: (value: boolean | Key, record: ChargePoint) => record.unlinkStatus === value,
      render: (status: 'Assigned' | 'Unassigned', record: ChargePoint) => (
        status === 'Assigned' ? (
          <Typography.Link 
            style={{ 
              color: '#E23151',
              textDecoration: 'underline'
            }}
            onClick={(e) => handleUnlink(record, e)}
          >
            Unlink
          </Typography.Link>
        ) : (
          <span style={{ color: '#888' }}>Unlinked</span>
        )
      ),
    },
  ]

  const renderRiskMatrixContent = () => (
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
                <p style={{ margin: 0, lineHeight: '15.71px', whiteSpace: 'pre' }}>21 days</p>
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
                const cellData = getMatrixCellData('H', 'L')
                const isHighlighted = matrixFilter.some(filter => 
                  filter.energyLevel === 'H' && filter.criticality === 'L'
                )
                return (
                  <Tooltip title={renderMatrixTooltip(cellData, 'H', 'L')}>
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
                      onClick={() => handleMatrixCellClick('H', 'L')}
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
                const cellData = getMatrixCellData('H', 'H')
                const isHighlighted = matrixFilter.some(filter => 
                  filter.energyLevel === 'H' && filter.criticality === 'H'
                )
                return (
                  <Tooltip title={renderMatrixTooltip(cellData, 'H', 'H')}>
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
                      onClick={() => handleMatrixCellClick('H', 'H')}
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
                const cellData = getMatrixCellData('M', 'L')
                const isHighlighted = matrixFilter.some(filter => 
                  filter.energyLevel === 'M' && filter.criticality === 'L'
                )
                return (
                  <Tooltip title={renderMatrixTooltip(cellData, 'M', 'L')}>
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
                      onClick={() => handleMatrixCellClick('M', 'L')}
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
                const cellData = getMatrixCellData('M', 'H')
                const isHighlighted = matrixFilter.some(filter => 
                  filter.energyLevel === 'M' && filter.criticality === 'H'
                )
                return (
                  <Tooltip title={renderMatrixTooltip(cellData, 'M', 'H')}>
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
                      onClick={() => handleMatrixCellClick('M', 'H')}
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
                const cellData = getMatrixCellData('L', 'L')
                const isHighlighted = matrixFilter.some(filter => 
                  filter.energyLevel === 'L' && filter.criticality === 'L'
                )
                return (
                  <Tooltip title={renderMatrixTooltip(cellData, 'L', 'L')}>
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
                      onClick={() => handleMatrixCellClick('L', 'L')}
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
                const cellData = getMatrixCellData('L', 'H')
                const isHighlighted = matrixFilter.some(filter => 
                  filter.energyLevel === 'L' && filter.criticality === 'H'
                )
                return (
                  <Tooltip title={renderMatrixTooltip(cellData, 'L', 'H')}>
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
                      onClick={() => handleMatrixCellClick('L', 'H')}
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
              <p style={{ margin: 0, lineHeight: '15.71px', whiteSpace: 'pre' }}>7 days</p>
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

  return (
    <div className="charge-points-page">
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
            { title: 'Charge Points' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h1>Charge Points ({tabFilteredData.length})</h1>
            <div style={{ position: 'relative' }}>
              <DatePicker
                value={selectedDate}
                onChange={(date) => setSelectedDate(date || dayjs())}
                format="D MMM YYYY"
                suffixIcon={<FontAwesomeIcon icon={faCalendar} />}
                style={{
                  width: 140,
                  height: 32,
                  border: '1px solid #d9d9d9',
                  borderRadius: 6
                }}
              />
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
            <CommonSearchInput
              placeholder="Search for stations, charge points, Serial..."
              value={searchValue}
              onChange={setSearchValue}
              maxWidth={400}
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
                Risk Matrix ({filteredData.length})
              </Button>
            </Popover>
            
            <div className="view-toggle">
              <Button
                type={viewMode === 'list' ? 'primary' : 'default'}
                icon={<FontAwesomeIcon icon={faList} />}
                onClick={() => setViewMode('list')}
                style={{ height: 32 }}
              />
              <Button
                type={viewMode === 'grid' ? 'primary' : 'default'}
                icon={<FontAwesomeIcon icon={faTh} />}
                onClick={() => setViewMode('grid')}
                style={{ height: 32 }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="page-content">
        <div style={{ padding: '0 24px' }}>
          <Tabs
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key as 'live' | 'unlinked')}
            items={[
              { key: 'live', label: 'Live Chargers' },
              { key: 'unlinked', label: 'Unlinked Chargers' }
            ]}
            style={{ marginBottom: '16px' }}
          />
        </div>
        <div className="table-section" style={{ padding: '0 24px' }}>
          <Table
            columns={activeTab === 'unlinked' ? columns.filter(c => c.key !== 'unlinkStatus') : columns}
            dataSource={tabFilteredData}
            onChange={(_, filters) => {
              setTableFilters(filters as Record<string, Key[] | null>)
            }}
            pagination={chargePointsTablePagination}
            scroll={{ x: 'max-content' }}
            size="small"
            bordered={false}
            showHeader={true}
            tableLayout="fixed"
            onRow={(record) => ({
              onClick: () => navigate(`/serial-numbers/${record.serialNumber}`),
              style: { cursor: 'pointer' }
            })}
          />
        </div>
      </div>
    </div>
  )
}

export default ChargePointsPage
