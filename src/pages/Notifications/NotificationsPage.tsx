import React, { useState } from 'react';
import { Typography, Space, Switch, Avatar, List, Badge, Button, Divider, Tooltip } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faCheck, 
    faBug, 
    faFileLines, 
    faCircleCheck, 
    faClock, 
    faArrowUpRightFromSquare 
} from '@fortawesome/free-solid-svg-icons';
import { colors } from '../../styles/theme';
import './NotificationsPage.css';

const { Title, Text } = Typography;

interface NotificationItem {
    id: string;
    userName: string;
    action: string;
    time: string;
    description: string;
    issueId: string;
    category: string;
    updatesSummary: string;
    isRead: boolean;
    type: 'bug' | 'feature' | 'task';
    path: string;
}

const initialNotifications: NotificationItem[] = [
    {
        id: '1',
        userName: 'RAJA SHREE',
        action: 'updated a bug',
        time: '1 hour ago',
        description: 'Timeline UI for edit comment activity log is not as per design',
        issueId: 'IRIS25-3276',
        category: 'Not a Bug',
        updatesSummary: '+12 updates from RAJA SHREE and others',
        isRead: false,
        type: 'bug',
        path: '/installation/project/IRIS25-3276'
    },
    {
        id: '2',
        userName: 'RAJA SHREE',
        action: 'updated a bug',
        time: '1 hour ago',
        description: 'Approval/rejection of review work comments should be displayed to the user in the checklist details page',
        issueId: 'IRIS25-3278',
        category: 'Not a Bug',
        updatesSummary: '+12 updates from RAJA SHREE and others',
        isRead: true,
        type: 'bug',
        path: '/installation/project/IRIS25-3278'
    },
    {
        id: '3',
        userName: 'RAJA SHREE',
        action: 'updated a bug',
        time: '1 hour ago',
        description: 'Checklist card should match the UI',
        issueId: 'IRIS25-3279',
        category: 'Not a Bug',
        updatesSummary: '+12 updates from RAJA SHREE and others',
        isRead: false,
        type: 'bug',
        path: '/installation/project/IRIS25-3279'
    },
    {
        id: '4',
        userName: 'RAJA SHREE',
        action: 'updated a bug',
        time: '1 hour ago',
        description: 'RONE-WEB-STAGE-SPRINT19- Custom module-Unable to add multiple media files in the media custom fields',
        issueId: 'IRIS25-4382',
        category: 'To Do',
        updatesSummary: '+3 updates from RAJA SHREE and others',
        isRead: false,
        type: 'bug',
        path: '/installation/project/IRIS25-4382'
    }
];

const NotificationsPage: React.FC = () => {
    const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
    const [onlyUnread, setOnlyUnread] = useState(false);

    const markAllAsRead = () => {
        setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    };

    const toggleRead = (id: string) => {
        setNotifications(notifications.map(n => 
            n.id === id ? { ...n, isRead: !n.isRead } : n
        ));
    };

    const filteredNotifications = onlyUnread 
        ? notifications.filter(n => !n.isRead) 
        : notifications;

    const renderNotificationItem = (item: NotificationItem) => {
        const initials = item.userName.split(' ').map(n => n[0]).join('');
        
        return (
            <div 
                key={item.id} 
                className={`notification-card ${item.isRead ? 'read' : 'unread'}`}
                onClick={() => toggleRead(item.id)}
            >
                <div className="notification-avatar-col">
                    <Avatar 
                        size={40} 
                        style={{ backgroundColor: '#00875A', color: '#fff', fontSize: '14px', fontWeight: 600 }}
                    >
                        {initials}
                    </Avatar>
                </div>
                
                <div className="notification-content-col">
                    <div className="notification-header">
                        <Text strong className="user-name">{item.userName}</Text>
                        <Text className="action-text"> {item.action}</Text>
                        <Text type="secondary" className="time-text"> {item.time}</Text>
                    </div>
                    
                    <div className="notification-description">
                        <FontAwesomeIcon icon={faBug} className="bug-icon" style={{ color: '#E23151', marginRight: 8 }} />
                        <a href={item.path} onClick={(e) => e.stopPropagation()} className="description-link">
                            {item.description}
                        </a>
                    </div>
                    
                    <div className="notification-meta">
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                            {item.issueId} • {item.category}
                        </Text>
                    </div>
                    
                    <div className="notification-updates">
                        <Space size={-8}>
                            <Avatar size={20} style={{ backgroundColor: '#00875A', fontSize: '10px' }}>{initials}</Avatar>
                            <Avatar size={20} icon={<FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: '12px' }} />} />
                        </Space>
                        <Text className="updates-text" style={{ color: '#0052CC', marginLeft: 12, cursor: 'pointer' }}>
                            {item.updatesSummary}
                        </Text>
                    </div>
                </div>

                <div className="notification-status-col">
                    {!item.isRead && <div className="unread-dot" />}
                </div>
            </div>
        );
    };

    return (
        <div className="notifications-page-container">
            <div className="notifications-header-bar">
                <Title level={4} style={{ margin: 0 }}>Today</Title>
                <div className="header-actions">
                    <Button type="link" onClick={markAllAsRead} style={{ color: '#444' }}>
                        Mark all as read
                    </Button>
                    <Space size={8}>
                        <Text style={{ fontSize: '14px' }}>Only show unread</Text>
                        <Switch 
                            checked={onlyUnread} 
                            onChange={setOnlyUnread} 
                            size="small"
                        />
                    </Space>
                </div>
            </div>

            <Divider style={{ margin: '12px 0 0 0' }} />

            <div className="notifications-list">
                <div className="date-group-label">Today</div>
                {filteredNotifications.length > 0 ? (
                    filteredNotifications.map(renderNotificationItem)
                ) : (
                    <div className="empty-notifications">
                        <Text type="secondary">No notifications to show</Text>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationsPage;
