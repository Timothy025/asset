import React, { useState } from 'react'
import { Button, Badge, Tooltip } from 'antd'
import { BellOutlined } from '@ant-design/icons'
import ActivityModal from '../ActivityModal/ActivityModal'

interface NotificationButtonProps {
  notificationCount?: number
  size?: 'small' | 'middle' | 'large'
  type?: 'text' | 'default' | 'primary'
  className?: string
  style?: React.CSSProperties
}

function NotificationButton({ 
  notificationCount = 0, 
  size = 'middle',
  type = 'text',
  className,
  style
}: NotificationButtonProps) {
  const [isModalVisible, setIsModalVisible] = useState(false)

  const handleOpenModal = () => {
    setIsModalVisible(true)
  }

  const handleCloseModal = () => {
    setIsModalVisible(false)
  }

  return (
    <>
      <Tooltip title="View Activity & Notifications">
        <Badge 
          count={notificationCount} 
          size="small" 
          offset={[8, -8]}
          style={{ 
            '--antd-wave-shadow-color': '#ff4d4f'
          } as React.CSSProperties}
        >
          <Button
            type={type}
            icon={<BellOutlined />}
            size={size}
            onClick={handleOpenModal}
            className={className}
            style={style}
          />
        </Badge>
      </Tooltip>

      <ActivityModal
        visible={isModalVisible}
        onClose={handleCloseModal}
        notificationCount={notificationCount}
      />
    </>
  )
}

export default NotificationButton 