import React, { useState } from 'react'
import { Card, Tooltip, Modal, Table, Button, Space, Select } from 'antd'
import { useNavigate } from 'react-router-dom'
import { primaryButtonStyle } from '../../styles/theme'

interface ChargerData {
  stationName: string
  cpid: string
  make: string
  model: string
  activeAlerts: number
  chargerType: 'AC' | 'DC'
}

interface HeatmapCell {
  alertImpact: 'Low' | 'Medium' | 'High'
  businessImpact: 'Low' | 'Medium' | 'High'
  chargerCount: number
  chargers: ChargerData[]
}

interface HeatmapProps {
  onNavigateToAlerts?: (filters: {
    cpids: string[]
    priority: 'high' | 'medium' | 'low'
    hierarchy?: string
  }) => void
  onClearFilters?: () => void
}

const alertImpacts: HeatmapCell['alertImpact'][] = ['Low', 'Medium', 'High']
const businessImpacts: HeatmapCell['businessImpact'][] = ['Low', 'Medium', 'High']

// Mock data for the heatmap
const mockHeatmapData: HeatmapCell[] = [
  {
    alertImpact: 'Low',
    businessImpact: 'Low',
    chargerCount: 22,
    chargers: [
      { stationName: 'Downtown Station', cpid: 'CPID001', make: 'ABB', model: 'Terra 54', activeAlerts: 2, chargerType: 'AC' },
      { stationName: 'Mall Station', cpid: 'CPID002', make: 'Delta', model: 'DC Wallbox', activeAlerts: 1, chargerType: 'DC' },
    ]
  },
  {
    alertImpact: 'Medium',
    businessImpact: 'Low',
    chargerCount: 38,
    chargers: [
      { stationName: 'Airport Station', cpid: 'CPID003', make: 'Siemens', model: 'VersiCharge', activeAlerts: 3, chargerType: 'AC' },
      { stationName: 'Hotel Station', cpid: 'CPID004', make: 'Chargepoint', model: 'Express 250', activeAlerts: 2, chargerType: 'DC' },
    ]
  },
  {
    alertImpact: 'High',
    businessImpact: 'Low',
    chargerCount: 45,
    chargers: [
      { stationName: 'Restaurant Station', cpid: 'CPID005', make: 'Tesla', model: 'Supercharger V3', activeAlerts: 5, chargerType: 'DC' },
      { stationName: 'Office Station', cpid: 'CPID006', make: 'Evgo', model: 'Fast Charger Pro', activeAlerts: 4, chargerType: 'DC' },
    ]
  },
  {
    alertImpact: 'Low',
    businessImpact: 'Medium',
    chargerCount: 15,
    chargers: [
      { stationName: 'Park Station', cpid: 'CPID007', make: 'Tritium', model: 'Veefil-PK', activeAlerts: 1, chargerType: 'AC' },
    ]
  },
  {
    alertImpact: 'Medium',
    businessImpact: 'Medium',
    chargerCount: 25,
    chargers: [
      { stationName: 'Shopping Center', cpid: 'CPID008', make: 'ABB', model: 'Terra 184', activeAlerts: 3, chargerType: 'DC' },
      { stationName: 'University Station', cpid: 'CPID009', make: 'Delta', model: 'DC Wallbox', activeAlerts: 2, chargerType: 'DC' },
    ]
  },
  {
    alertImpact: 'High',
    businessImpact: 'Medium',
    chargerCount: 32,
    chargers: [
      { stationName: 'Hospital Station', cpid: 'CPID010', make: 'Siemens', model: 'VersiCharge', activeAlerts: 6, chargerType: 'AC' },
      { stationName: 'Library Station', cpid: 'CPID011', make: 'Chargepoint', model: 'Express 250', activeAlerts: 4, chargerType: 'DC' },
    ]
  },
  {
    alertImpact: 'Low',
    businessImpact: 'High',
    chargerCount: 8,
    chargers: [
      { stationName: 'Highway Station', cpid: 'CPID012', make: 'Tesla', model: 'Supercharger V3', activeAlerts: 1, chargerType: 'DC' },
    ]
  },
  {
    alertImpact: 'Medium',
    businessImpact: 'High',
    chargerCount: 12,
    chargers: [
      { stationName: 'Metro Station', cpid: 'CPID013', make: 'Evgo', model: 'Fast Charger Pro', activeAlerts: 3, chargerType: 'DC' },
      { stationName: 'City Center', cpid: 'CPID014', make: 'ABB', model: 'Terra 54', activeAlerts: 2, chargerType: 'AC' },
    ]
  },
  {
    alertImpact: 'High',
    businessImpact: 'High',
    chargerCount: 18,
    chargers: [
      { stationName: 'Main Square', cpid: 'CPID015', make: 'Siemens', model: 'VersiCharge', activeAlerts: 7, chargerType: 'AC' },
      { stationName: 'Business District', cpid: 'CPID016', make: 'Chargepoint', model: 'Express 250', activeAlerts: 5, chargerType: 'DC' },
    ]
  },
]

// Matrix to Priority Mapping
const matrixToPriorityMap: Record<string, 'high' | 'medium' | 'low'> = {
  'Low-High': 'medium',    // Cell 1: (Low Impact, High Business)
  'Medium-High': 'high',   // Cell 2: (Medium Impact, High Business)
  'High-High': 'high',     // Cell 3: (High Impact, High Business)
  'Low-Medium': 'low',     // Cell 4: (Low Impact, Medium Business)
  'Medium-Medium': 'medium', // Cell 5: (Medium Impact, Medium Business)
  'High-Medium': 'high',   // Cell 6: (High Impact, Medium Business)
  'Low-Low': 'low',        // Cell 7: (Low Impact, Low Business)
  'Medium-Low': 'low',     // Cell 8: (Medium Impact, Low Business)
  'High-Low': 'medium',    // Cell 9: (High Impact, Low Business)
}

function getColor(value: number) {
  if (value >= 32) return '#ff4d4f' // High intensity
  if (value >= 18) return '#faad14' // Medium intensity
  if (value >= 8) return '#ffe58f'  // Low intensity
  return '#f5f5f5' // Very low intensity
}

function ChargerRiskHeatmap({ onNavigateToAlerts, onClearFilters }: HeatmapProps) {
  const navigate = useNavigate()
  const [modalVisible, setModalVisible] = useState(false)
  const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null)
  const [highlightedCell, setHighlightedCell] = useState<HeatmapCell | null>(null)


  function handleCellClick(cell: HeatmapCell) {
    if (cell.chargerCount > 0) {
      setSelectedCell(cell)
      setHighlightedCell(cell)
      setModalVisible(true)
      // Clear any existing filters when a cell is selected
      if (onClearFilters) {
        onClearFilters()
      }
    }
  }

  function handleViewAlerts(cpid: string) {
    const priority = matrixToPriorityMap[`${selectedCell?.alertImpact}-${selectedCell?.businessImpact}`] || 'medium'
    
    if (onNavigateToAlerts) {
      onNavigateToAlerts({
        cpids: [cpid],
        priority
      })
    } else {
      // Fallback navigation
      navigate('/alerts', { 
        state: { 
          viewMode: 'alerts',
          filters: {
            cpids: [cpid],
            priority
          }
        }
      })
    }
  }

  function handleViewAllAlerts() {
    if (!selectedCell) return
    
    const priority = matrixToPriorityMap[`${selectedCell.alertImpact}-${selectedCell.businessImpact}`] || 'medium'
    const cpids = selectedCell.chargers.map(c => c.cpid)
    
    if (onNavigateToAlerts) {
      onNavigateToAlerts({
        cpids,
        priority
      })
    } else {
      // Fallback navigation
      navigate('/alerts', { 
        state: { 
          viewMode: 'alerts',
          filters: {
            cpids,
            priority
          }
        }
      })
    }
  }

  const chargerColumns = [
    {
      title: 'Station Name',
      dataIndex: 'stationName',
      key: 'stationName',
    },
    {
      title: 'CPID',
      dataIndex: 'cpid',
      key: 'cpid',
    },
    {
      title: 'Type',
      dataIndex: 'chargerType',
      key: 'chargerType',
      render: (chargerType: 'AC' | 'DC') => (
        <span style={{
          padding: '2px 8px',
          borderRadius: '4px',
          fontSize: '11px',
          fontWeight: 600,
          backgroundColor: chargerType === 'DC' ? '#e6f7ff' : '#f6ffed',
          color: chargerType === 'DC' ? '#1890ff' : '#52c41a',
          border: `1px solid ${chargerType === 'DC' ? '#91d5ff' : '#b7eb8f'}`
        }}>
          {chargerType}
        </span>
      ),
    },
    {
      title: 'Make & Model',
      key: 'makeModel',
      render: (record: ChargerData) => `${record.make} ${record.model}`,
    },
    {
      title: 'No. of active alerts',
      dataIndex: 'activeAlerts',
      key: 'activeAlerts',
    },
    {
      title: 'Action',
      key: 'action',
      render: (record: ChargerData) => (
        <Button 
          type="primary" 
          size="small"
          style={primaryButtonStyle}
          onClick={() => handleViewAlerts(record.cpid)}
        >
          View Alerts
        </Button>
      ),
    },
  ]

  return (
    <>
      <Card
        title={<span style={{ fontSize: 20, fontWeight: 700 }}>Charger Risk Heatmap</span>}
        style={{ height: 420, borderRadius: 4, background: '#fff', boxShadow: '0 2px 8px #0001', padding: 0 }}
        styles={{ body: { padding: 24, height: 376, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' } }}
      >
        <div style={{ color: '#666', marginBottom: 16, fontSize: 14 }}>
          Heat intensity represents charger density across priority and impact levels
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', height: 280, width: '100%' }}>
          {/* Y Axis - Business Impact */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end', height: 240, marginRight: 16 }}>
            <span style={{ fontSize: 14, fontWeight: 500, marginBottom: 48 }}>High</span>
            <span style={{ fontSize: 14, fontWeight: 500, marginBottom: 48 }}>Medium</span>
            <span style={{ fontSize: 14, fontWeight: 500 }}>Low</span>
          </div>
          
          {/* Heatmap Grid */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 100px)', 
            gridTemplateRows: 'repeat(3, 80px)', 
            gap: 0, 
            border: '1px solid #eee', 
            borderRadius: 4, 
            background: '#fff' 
          }}>
            {businessImpacts.slice().reverse().map(businessImpact =>
              alertImpacts.map(alertImpact => {
                const cell = mockHeatmapData.find(c => c.alertImpact === alertImpact && c.businessImpact === businessImpact)
                const isClickable = cell && cell.chargerCount > 0
                
                const isHighlighted = highlightedCell && 
                  highlightedCell.alertImpact === alertImpact && 
                  highlightedCell.businessImpact === businessImpact

                return (
                  <Tooltip 
                    key={alertImpact + businessImpact} 
                    title={
                      isClickable 
                        ? `${alertImpact} Alert Impact\n${businessImpact} Business Impact\n${cell.chargerCount} chargers`
                        : 'No chargers in this category'
                    }
                  >
                    <div 
                      style={{
                        background: isClickable ? getColor(cell.chargerCount) : '#f5f5f5',
                        color: isClickable ? '#fff' : '#ccc',
                        fontWeight: 700,
                        fontSize: 18,
                        border: '1px solid #fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: 80,
                        width: 100,
                        cursor: isClickable ? 'pointer' : 'default',
                        transition: 'all 0.2s ease',
                        boxShadow: isHighlighted 
                          ? '0 0 20px rgba(226, 49, 81, 0.8), 0 0 40px rgba(226, 49, 81, 0.4), 0 0 60px rgba(226, 49, 81, 0.2)' 
                          : 'none',
                      }}
                      onClick={() => isClickable && handleCellClick(cell)}
                      onMouseEnter={(e) => {
                        if (isClickable) {
                          e.currentTarget.style.transform = 'scale(1.02)'
                          if (isHighlighted) {
                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15), 0 0 20px rgba(226, 49, 81, 0.8), 0 0 40px rgba(226, 49, 81, 0.4), 0 0 60px rgba(226, 49, 81, 0.2)'
                          } else {
                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)'
                          }
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (isClickable) {
                          e.currentTarget.style.transform = 'scale(1)'
                          if (isHighlighted) {
                            e.currentTarget.style.boxShadow = '0 0 20px rgba(226, 49, 81, 0.8), 0 0 40px rgba(226, 49, 81, 0.4), 0 0 60px rgba(226, 49, 81, 0.2)'
                          } else {
                            e.currentTarget.style.boxShadow = 'none'
                          }
                        }
                      }}
                    >
                      {cell?.chargerCount ?? 0}
                    </div>
                  </Tooltip>
                )
              })
            )}
          </div>
        </div>
        
        {/* X Axis - Alert Impact */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: 12, gap: 100 }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>Low</span>
          <span style={{ fontSize: 14, fontWeight: 500 }}>Medium</span>
          <span style={{ fontSize: 14, fontWeight: 500 }}>High</span>
        </div>
        
        {/* Y Axis Label */}
        <div style={{ position: 'absolute', left: 32, top: 180, transform: 'rotate(-90deg)', fontSize: 14, fontWeight: 500, color: '#222' }}>
          Business Impact
        </div>
        
        {/* X Axis Label */}
        <div style={{ textAlign: 'center', fontSize: 14, color: '#222', marginTop: 8 }}>
          Alert Impact
        </div>
      </Card>

      {/* Modal for displaying chargers in selected cell */}
      <Modal
        title={`Chargers in ${selectedCell?.alertImpact} Alert Impact, ${selectedCell?.businessImpact} Business Impact`}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false)
          setHighlightedCell(null)
        }}
        footer={[
          <Button key="cancel" onClick={() => {
            setModalVisible(false)
            setHighlightedCell(null)
          }}>
            Close
          </Button>,
          <Button 
            key="viewAll" 
            type="primary" 
            size="large"
            style={primaryButtonStyle}
            onClick={handleViewAllAlerts}
            disabled={!selectedCell || selectedCell.chargerCount === 0}
          >
            View All Alerts
          </Button>,
        ]}
        width={800}
      >
        {selectedCell && (
          <div>
            <p style={{ marginBottom: 16, color: '#666' }}>
              Total chargers in this category: <strong>{selectedCell.chargerCount}</strong>
            </p>
            <Table
              dataSource={selectedCell.chargers}
              columns={chargerColumns}
              pagination={{ 
              pageSize: 5, 
              showSizeChanger: true, 
              showQuickJumper: true,
              style: { padding: '16px 24px 16px 0' }
            }}
              size="small"
              rowKey="cpid"
            />
          </div>
        )}
      </Modal>
    </>
  )
}

export { ChargerRiskHeatmap } 