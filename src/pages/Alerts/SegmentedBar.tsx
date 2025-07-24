import React from 'react'

interface SegmentedBarProps {
  active: number
  ackd: number
  promoted: number
  height?: number
  onSegmentClick?: (segment: 'active' | 'snoozed' | 'promoted') => void
}

function SegmentedBar({ active, ackd, promoted, height = 10, onSegmentClick }: SegmentedBarProps) {
  const total = active + ackd + promoted
  const activePercent = total ? (active / total) * 100 : 0
  const ackdPercent = total ? (ackd / total) * 100 : 0
  const promotedPercent = total ? (promoted / total) * 100 : 0

  return (
    <div style={{
      display: 'flex',
      width: '100%',
      height,
      borderRadius: height,
      overflow: 'hidden',
      background: '#f0f0f0',
    }}>
      <div 
        style={{
          width: `${activePercent}%`,
          background: '#22c55e', // Tailwind green-500
          height: '100%',
          borderTopLeftRadius: height,
          borderBottomLeftRadius: height,
          cursor: onSegmentClick ? 'pointer' : 'default',
        }}
        onClick={() => onSegmentClick && onSegmentClick('active')}
        title={`Active: ${active} alerts`}
      />
      <div 
        style={{
          width: `${ackdPercent}%`,
          background: '#2563eb', // Tailwind blue-600
          height: '100%',
          cursor: onSegmentClick ? 'pointer' : 'default',
        }}
        onClick={() => onSegmentClick && onSegmentClick('snoozed')}
        title={`Snoozed: ${ackd} alerts`}
      />
      <div 
        style={{
          width: `${promotedPercent}%`,
          background: '#faad14', // Ant Design gold-6 (amber)
          height: '100%',
          borderTopRightRadius: height,
          borderBottomRightRadius: height,
          cursor: onSegmentClick ? 'pointer' : 'default',
        }}
        onClick={() => onSegmentClick && onSegmentClick('promoted')}
        title={`Promoted: ${promoted} alerts`}
      />
    </div>
  )
}

export default SegmentedBar 