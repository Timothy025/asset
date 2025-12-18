import React, { useState } from 'react'
import { Button, Badge, Space, Divider, Typography } from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBell } from '@fortawesome/free-solid-svg-icons'
import ActivityModal from './ActivityModal'
import NotificationButton from '../NotificationButton/NotificationButton'

const { Title, Text } = Typography

function ActivityModalDemo() {
  const [isModalVisible, setIsModalVisible] = useState(false)
  const notificationCount = 3 // This would come from your data source

  const handleOpenModal = () => {
    setIsModalVisible(true)
  }

  const handleCloseModal = () => {
    setIsModalVisible(false)
  }

  return (
    <div style={{ padding: '20px' }}>
      <Title level={2}>Enhanced Activity Modal</Title>
      <Text type="secondary">
        This demo shows the ActivityModal with proper tab filtering, notification badges, and improved approval icons.
      </Text>
      <ul style={{ marginTop: '8px', color: '#666' }}>
        <li><strong>All Tab:</strong> Shows all activities (comments, timeline, approvals)</li>
        <li><strong>Comments Tab:</strong> Shows only comment activities with comment input</li>
        <li><strong>Timeline Tab:</strong> Shows project timeline milestones</li>
        <li><strong>Approvals Tab:</strong> Shows approval/rejection items with large FontAwesome icons</li>
      </ul>
      
      <Divider />
      
      <Title level={4}>Notification Button Examples:</Title>
      <Space size="large" style={{ marginBottom: '24px' }}>
        <div>
          <Text strong>Text Button:</Text>
          <NotificationButton 
            notificationCount={3} 
            type="text" 
            size="large"
          />
        </div>
        
        <div>
          <Text strong>Primary Button:</Text>
          <NotificationButton 
            notificationCount={5} 
            type="primary" 
            size="large"
          />
        </div>
        
        <div>
          <Text strong>Small Button:</Text>
          <NotificationButton 
            notificationCount={1} 
            type="text" 
            size="small"
          />
        </div>
      </Space>

      <Divider />
      
      <Title level={4}>Direct Modal Access:</Title>
      <p>Click the button below to open the ActivityModal directly:</p>
      
      <Badge count={notificationCount} size="default" offset={[8, -8]}>
        <Button 
          type="primary" 
          icon={<FontAwesomeIcon icon={faBell} />}
          size="large"
          onClick={handleOpenModal}
          style={{ 
            backgroundColor: '#ff4d4f',
            borderColor: '#ff4d4f',
            height: '48px',
            padding: '0 24px',
            fontSize: '16px',
            borderRadius: '8px'
          }}
        >
          Open Activity Modal
        </Button>
      </Badge>

      <ActivityModal
        visible={isModalVisible}
        onClose={handleCloseModal}
        notificationCount={notificationCount}
      />
    </div>
  )
}

export default ActivityModalDemo 