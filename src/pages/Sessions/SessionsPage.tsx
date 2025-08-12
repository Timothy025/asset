import React, { useState } from 'react'
import { Breadcrumb, Button, Input, message, Modal, DatePicker } from 'antd'
import { HomeOutlined, DownloadOutlined } from '@ant-design/icons'
import './SessionsPage.css'

import { primaryButtonStyle } from '../../styles/theme'

const { RangePicker } = DatePicker

function SessionsPage() {
  // Search state
  const [searchValue, setSearchValue] = useState('')
  
  // Download report modal state
  const [downloadModal, setDownloadModal] = useState<{ open: boolean, dateRange: [any, any] | null }>({ open: false, dateRange: null })

  // Search function
  function handleSearch(value: string) {
    setSearchValue(value)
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
      message.success('Charging sessions report downloaded successfully!')
      closeDownloadModal()
    } else {
      message.error('Please select a date range')
    }
  }

  return (
    <div className="sessions-page">
      <div className="page-header">
        <Breadcrumb items={[
          { title: <HomeOutlined /> },
          { title: 'Charging Sessions' }
        ]} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h1>Charging Sessions</h1>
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
              placeholder="Search for sessions, chargers, customers etc."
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
            <Button type="primary" size="large" style={primaryButtonStyle} icon={<DownloadOutlined />} onClick={openDownloadModal}>
              Download Report
            </Button>
          </div>
        </div>
      </div>

      <div className="page-content">
        {/* Content will be added here in future iterations */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '400px',
          fontSize: '18px',
          color: '#666'
        }}>
          Charging Sessions content will be implemented here
        </div>
      </div>

      {/* Download Sessions Report Modal */}
      <Modal
        open={downloadModal.open}
        title={<span style={{ fontWeight: 700, fontSize: 20 }}>Download Sessions Report</span>}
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
    </div>
  )
}

export default SessionsPage
