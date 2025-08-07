import React, { useState } from 'react'
import { Modal, List, Avatar, Typography, Space, Tag, Button, Divider, Tabs } from 'antd'
import { 
  UserOutlined, 
  ClockCircleOutlined, 
  CheckCircleOutlined, 
  BellOutlined,
  MessageOutlined,
  HistoryOutlined,
  CheckSquareOutlined,
  CommentOutlined,
  EditOutlined,
  FileTextOutlined
} from '@ant-design/icons'

const { Text, Title } = Typography
const { TabPane } = Tabs

interface Activity {
  id: string
  type: 'task' | 'comment' | 'status' | 'assignment' | 'timeline' | 'approval' | 'baseline'
  title: string
  description: string
  user: string
  timestamp: string
  status?: string
  priority?: string
  taskName?: string
  stage?: string
  approvalType?: 'task' | 'work' | 'baseline'
}

interface ActivityModalProps {
  visible: boolean
  onClose: () => void
  activities?: Activity[]
  notificationCount?: number
}

const ActivityModal: React.FC<ActivityModalProps> = ({
  visible,
  onClose,
  activities = [],
  notificationCount
}) => {
  const [activeTab, setActiveTab] = useState('all')

  // Mock data for different activity types
  const mockActivities: Activity[] = [
    {
      id: '1',
      type: 'task',
      title: 'Task Completed',
      description: 'Completed the installation planning phase',
      user: 'John Smith',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      status: 'Completed',
      taskName: 'Installation Planning',
      stage: 'Installation Planning'
    },
    {
      id: '2',
      type: 'comment',
      title: 'Comment Added',
      description: 'Need to review the permit requirements before proceeding',
      user: 'Sarah Johnson',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      taskName: 'Permit Application',
      stage: 'Permitting'
    },
    {
      id: '3',
      type: 'timeline',
      title: 'Baseline Updated',
      description: 'Project timeline extended by 2 weeks due to weather delays',
      user: 'Mike Wilson',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      status: 'Updated',
      taskName: 'Project Timeline',
      stage: 'Executive Project'
    },
    {
      id: '4',
      type: 'approval',
      title: 'Work Approved',
      description: 'Installation plan approved by project manager',
      user: 'Lisa Brown',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      approvalType: 'work',
      taskName: 'Installation Plan',
      stage: 'Installation Planning'
    },
    {
      id: '5',
      type: 'status',
      title: 'Status Changed',
      description: 'Moved from "In Progress" to "Under Review"',
      user: 'David Lee',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      status: 'Under Review',
      taskName: 'Site Survey',
      stage: 'Permitting'
    },
    {
      id: '6',
      type: 'assignment',
      title: 'Task Assigned',
      description: 'Assigned electrical installation to Tom Anderson',
      user: 'Project Manager',
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      taskName: 'Electrical Installation',
      stage: 'In Installation'
    },
    {
      id: '7',
      type: 'comment',
      title: 'Comment Added',
      description: 'Equipment delivery confirmed for next week',
      user: 'Tom Anderson',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      taskName: 'Equipment Setup',
      stage: 'In Installation'
    },
    {
      id: '8',
      type: 'approval',
      title: 'Task Approved',
      description: 'Site preparation work approved',
      user: 'Lisa Brown',
      timestamp: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
      approvalType: 'task',
      taskName: 'Site Preparation',
      stage: 'Installation Planning'
    }
  ]

  const allActivities = activities.length > 0 ? activities : mockActivities

  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'task':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />
      case 'comment':
        return <CommentOutlined style={{ color: '#1890ff' }} />
      case 'status':
        return <ClockCircleOutlined style={{ color: '#faad14' }} />
      case 'assignment':
        return <UserOutlined style={{ color: '#722ed1' }} />
      case 'timeline':
        return <HistoryOutlined style={{ color: '#13c2c2' }} />
      case 'approval':
        return <CheckSquareOutlined style={{ color: '#52c41a' }} />
      case 'baseline':
        return <EditOutlined style={{ color: '#eb2f96' }} />
      default:
        return <UserOutlined />
    }
  }

  const getActivityColor = (type: Activity['type']) => {
    switch (type) {
      case 'task':
        return '#52c41a'
      case 'comment':
        return '#1890ff'
      case 'status':
        return '#faad14'
      case 'assignment':
        return '#722ed1'
      case 'timeline':
        return '#13c2c2'
      case 'approval':
        return '#52c41a'
      case 'baseline':
        return '#eb2f96'
      default:
        return '#666'
    }
  }

  const getActivityTypeLabel = (type: Activity['type']) => {
    switch (type) {
      case 'task':
        return 'Task'
      case 'comment':
        return 'Comment'
      case 'status':
        return 'Status'
      case 'assignment':
        return 'Assignment'
      case 'timeline':
        return 'Timeline'
      case 'approval':
        return 'Approval'
      case 'baseline':
        return 'Baseline'
      default:
        return 'Activity'
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const filterActivitiesByType = (type: string) => {
    if (type === 'all') return allActivities
    if (type === 'comments') return allActivities.filter(activity => activity.type === 'comment')
    if (type === 'timeline') return allActivities.filter(activity => ['timeline', 'baseline', 'status'].includes(activity.type))
    if (type === 'approvals') return allActivities.filter(activity => activity.type === 'approval')
    return allActivities
  }

  const renderActivityItem = (activity: Activity) => (
    <div
      key={activity.id}
      style={{
        padding: '12px',
        backgroundColor: '#fafafa',
        borderRadius: '6px',
        border: '1px solid #f0f0f0',
        position: 'relative'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          backgroundColor: getActivityColor(activity.type) + '20',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginTop: '2px'
        }}>
          {getActivityIcon(activity.type)}
        </div>
        
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Text strong style={{ fontSize: '13px', color: '#262626' }}>
              {activity.title}
            </Text>
            <Tag 
              color={getActivityColor(activity.type)}
              style={{ 
                fontSize: '10px', 
                padding: '0 6px', 
                height: '18px', 
                lineHeight: '16px',
                margin: 0
              }}
            >
              {getActivityTypeLabel(activity.type)}
            </Tag>
            {activity.status && (
              <Tag 
                color="blue" 
                style={{ 
                  fontSize: '10px', 
                  padding: '0 6px', 
                  height: '18px', 
                  lineHeight: '16px',
                  margin: 0
                }}
              >
                {activity.status}
              </Tag>
            )}
            {activity.priority && (
              <Tag 
                color="red" 
                style={{ 
                  fontSize: '10px', 
                  padding: '0 6px', 
                  height: '18px', 
                  lineHeight: '16px',
                  margin: 0
                }}
              >
                {activity.priority}
              </Tag>
            )}
          </div>
          
          <Text style={{ 
            fontSize: '12px', 
            color: '#595959', 
            lineHeight: '1.4',
            display: 'block',
            marginBottom: '6px'
          }}>
            {activity.description}
          </Text>

          {activity.taskName && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              marginBottom: '6px',
              padding: '4px 8px',
              backgroundColor: '#f0f0f0',
              borderRadius: '4px',
              width: 'fit-content'
            }}>
              <FileTextOutlined style={{ fontSize: '10px', color: '#8c8c8c' }} />
              <Text style={{ fontSize: '11px', color: '#595959' }}>
                {activity.taskName}
              </Text>
              {activity.stage && (
                <Text style={{ fontSize: '10px', color: '#8c8c8c' }}>
                  • {activity.stage}
                </Text>
              )}
            </div>
          )}
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Text style={{ 
              fontSize: '11px', 
              color: '#8c8c8c',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <UserOutlined style={{ fontSize: '10px' }} />
              {activity.user}
            </Text>
            <Text style={{ 
              fontSize: '11px', 
              color: '#bfbfbf',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <ClockCircleOutlined style={{ fontSize: '10px' }} />
              {formatTimestamp(activity.timestamp)}
            </Text>
          </div>
        </div>
      </div>
    </div>
  )

  const renderTimelineItem = (activity: Activity, index: number, activities: Activity[]) => (
    <div
      key={activity.id}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '16px',
        position: 'relative',
        paddingBottom: index < activities.length - 1 ? '20px' : '0'
      }}
    >
      {/* Timeline line */}
      <div style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '24px',
        flexShrink: 0
      }}>
        {/* Timeline dot */}
        <div style={{
          width: '12px',
          height: '12px',
          borderRadius: '50%',
          backgroundColor: getActivityColor(activity.type),
          border: '2px solid white',
          boxShadow: '0 0 0 2px #f0f0f0',
          zIndex: 2,
          position: 'relative'
        }} />
        
        {/* Timeline line */}
        {index < activities.length - 1 && (
          <div style={{
            width: '2px',
            height: '100%',
            backgroundColor: '#f0f0f0',
            position: 'absolute',
            top: '12px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1
          }} />
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '6px',
          border: '1px solid #f0f0f0',
          padding: '12px',
          marginBottom: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Text strong style={{ fontSize: '13px', color: '#262626' }}>
              {activity.title}
            </Text>
            <Tag 
              color={getActivityColor(activity.type)}
              style={{ 
                fontSize: '10px', 
                padding: '0 6px', 
                height: '18px', 
                lineHeight: '16px',
                margin: 0
              }}
            >
              {getActivityTypeLabel(activity.type)}
            </Tag>
            {activity.status && (
              <Tag 
                color="blue" 
                style={{ 
                  fontSize: '10px', 
                  padding: '0 6px', 
                  height: '18px', 
                  lineHeight: '16px',
                  margin: 0
                }}
              >
                {activity.status}
              </Tag>
            )}
          </div>
          
          <Text style={{ 
            fontSize: '12px', 
            color: '#595959', 
            lineHeight: '1.4',
            display: 'block',
            marginBottom: '8px'
          }}>
            {activity.description}
          </Text>

          {activity.taskName && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              marginBottom: '8px',
              padding: '4px 8px',
              backgroundColor: '#f8f9fa',
              borderRadius: '4px',
              width: 'fit-content'
            }}>
              <FileTextOutlined style={{ fontSize: '10px', color: '#8c8c8c' }} />
              <Text style={{ fontSize: '11px', color: '#595959' }}>
                {activity.taskName}
              </Text>
              {activity.stage && (
                <Text style={{ fontSize: '10px', color: '#8c8c8c' }}>
                  • {activity.stage}
                </Text>
              )}
            </div>
          )}
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Text style={{ 
              fontSize: '11px', 
              color: '#8c8c8c',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <UserOutlined style={{ fontSize: '10px' }} />
              {activity.user}
            </Text>
            <Text style={{ 
              fontSize: '11px', 
              color: '#bfbfbf',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <ClockCircleOutlined style={{ fontSize: '10px' }} />
              {formatTimestamp(activity.timestamp)}
            </Text>
          </div>
        </div>
      </div>
    </div>
  )

  const renderTabContent = (type: string) => {
    const filteredActivities = filterActivitiesByType(type)
    
    if (filteredActivities.length === 0) {
      return (
        <div style={{ 
          textAlign: 'center', 
          padding: '40px 20px', 
          color: '#8c8c8c',
          backgroundColor: '#fafafa',
          borderRadius: '6px',
          margin: '8px 0'
        }}>
          <BellOutlined style={{ fontSize: '24px', marginBottom: '8px', color: '#d9d9d9' }} />
          <div style={{ fontSize: '14px', color: '#8c8c8c' }}>
            No {type === 'all' ? 'activities' : type} found
          </div>
          <div style={{ fontSize: '12px', color: '#bfbfbf', marginTop: '4px' }}>
            {type === 'all' ? 'New activities will appear here' : 
             type === 'comments' ? 'Comments will appear here' :
             type === 'timeline' ? 'Timeline updates will appear here' :
             'Approvals will appear here'}
          </div>
        </div>
      )
    }

    // Use timeline layout for timeline tab, card layout for others
    if (type === 'timeline') {
      return (
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column',
          padding: '0 8px'
        }}>
          {filteredActivities.map((activity, index) => 
            renderTimelineItem(activity, index, filteredActivities)
          )}
        </div>
      )
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {filteredActivities.map(renderActivityItem)}
      </div>
    )
  }

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BellOutlined style={{ color: '#E23151' }} />
          <span>Activity Feed</span>
          {notificationCount && notificationCount > 0 && (
            <Tag color="#E23151" style={{ marginLeft: '8px', fontSize: '11px' }}>
              {notificationCount} new
            </Tag>
          )}
        </div>
      }
      open={visible}
      onCancel={onClose}
      footer={null}
      width={600}
      destroyOnClose
      style={{ top: 20 }}
    >
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        size="small"
        style={{ marginTop: '-8px' }}
        tabBarStyle={{ 
          marginBottom: '16px',
          borderBottom: '1px solid #f0f0f0'
        }}
      >
        <TabPane 
          tab={
            <span style={{ fontSize: '13px', fontWeight: 500 }}>
              All ({allActivities.length})
            </span>
          } 
          key="all"
        />
        <TabPane 
          tab={
            <span style={{ fontSize: '13px', fontWeight: 500 }}>
              Comments ({filterActivitiesByType('comments').length})
            </span>
          } 
          key="comments"
        />
        <TabPane 
          tab={
            <span style={{ fontSize: '13px', fontWeight: 500 }}>
              Timeline ({filterActivitiesByType('timeline').length})
            </span>
          } 
          key="timeline"
        />
        <TabPane 
          tab={
            <span style={{ fontSize: '13px', fontWeight: 500 }}>
              Approvals ({filterActivitiesByType('approvals').length})
            </span>
          } 
          key="approvals"
        />
      </Tabs>

      <div style={{ 
        maxHeight: '60vh', 
        overflowY: 'auto',
        padding: '0 4px'
      }}>
        {renderTabContent(activeTab)}
      </div>
    </Modal>
  )
}

export default ActivityModal 