import React, { useState } from 'react'
import { Card, Select, List, Pagination } from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCaretDown } from '@fortawesome/free-solid-svg-icons'

interface Charger {
  id: string
  name: string
  count: number
}

const mockChargers: Charger[] = [
  { id: 'CP001', name: 'Ornate Restaurant Station', count: 15 },
  { id: 'CP002', name: 'E Square Mall Station', count: 12 },
  { id: 'CP003', name: 'M.M Cooks Restaurant', count: 11 },
  { id: 'CP004', name: 'The Gateway Station', count: 10 },
  { id: 'CP005', name: 'City Center Station', count: 8 },
  { id: 'CP006', name: 'Metro Plaza Station', count: 7 },
  { id: 'CP007', name: 'Airport Station', count: 6 },
  { id: 'CP008', name: 'Mall Plaza', count: 5 },
  { id: 'CP009', name: 'Tech Park', count: 4 },
  { id: 'CP010', name: 'Suburb Station', count: 3 },
  { id: 'CP011', name: 'Harbor Station', count: 2 },
  { id: 'CP012', name: 'Old Town Station', count: 1 },
]

const pageSize = 6

function TopFailingChargers() {
  const [page, setPage] = useState(1)
  const [filter, setFilter] = useState('All')
  const pagedData = mockChargers.slice((page - 1) * pageSize, page * pageSize)

  return (
    <Card
      title={<span style={{ color: '#f5222d', fontWeight: 700, fontSize: 24 }}>Top Failing Chargers</span>}
      style={{ height: 420, borderRadius: 4, background: '#fff', boxShadow: '0 2px 8px #0001', padding: 0 }}
      styles={{ body: { padding: 24, height: 376, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' } }}
      extra={
        <Select value={filter} style={{ width: 80, borderRadius: 4 }} onChange={setFilter} suffixIcon={<FontAwesomeIcon icon={faCaretDown} />} options={[{ value: 'All', label: 'All' }]} />
      }
    >
      <div style={{ color: '#888', marginBottom: 16, fontSize: 16 }}>Chargers with the highest number of alerts</div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <List
          dataSource={pagedData}
          renderItem={(item, idx) => (
            <List.Item style={{ padding: '8px 0', border: 'none', display: 'flex', alignItems: 'center' }}>
              <span style={{ fontWeight: 500, marginRight: 16, minWidth: 24, textAlign: 'right' }}>{(page - 1) * pageSize + idx + 1}.</span>
              <span style={{ flex: 1 }}>{item.id} - {item.name}</span>
              <span style={{ fontWeight: 700, fontSize: 22, minWidth: 24, textAlign: 'right' }}>{item.count}</span>
            </List.Item>
          )}
          style={{ minHeight: 220 }}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
        <span style={{ color: '#888', fontSize: 15 }}>Showing {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, mockChargers.length)} of {mockChargers.length}</span>
        <Pagination
          size="small"
          current={page}
          pageSize={pageSize}
          total={mockChargers.length}
          onChange={setPage}
          showSizeChanger={false}
        />
      </div>
    </Card>
  )
}

export { TopFailingChargers } 