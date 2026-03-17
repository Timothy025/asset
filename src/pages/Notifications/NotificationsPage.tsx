import React, { useState } from 'react';
import { Typography, Space, Switch, Avatar, List, Badge, Button, Divider, Tooltip, DatePicker } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faCheck, 
    faBug, 
    faFileLines, 
    faCircleCheck, 
    faClock, 
    faArrowUpRightFromSquare,
    faBullhorn,
    faBolt,
    faChartLine,
    faShieldHalved,
    faInfoCircle
} from '@fortawesome/free-solid-svg-icons';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import { colors } from '../../styles/theme';
import './NotificationsPage.css';

dayjs.extend(isBetween);
const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

interface NotificationItem {
    id: string;
    userName: string;
    action: string;
    date: string; // ISO string for filtering
    timeLabel: string; // e.g., "1 hour ago"
    description: string;
    issueId: string;
    category: string;
    updatesSummary: string;
    isRead: boolean;
    type: 'project' | 'technical' | 'safety' | 'analytics';
    path: string;
}

const initialNotifications: NotificationItem[] = [
    {
        id: '1',
        userName: 'Admin User',
        action: 'created a new project',
        date: dayjs().toISOString(),
        timeLabel: '1 hour ago',
        description: 'Site 45 Installation Project has been successfully created and assigned to Team Alpha',
        issueId: 'PROJ-Site45',
        category: 'Installation',
        updatesSummary: '+5 updates from Planning Team',
        isRead: false,
        type: 'project',
        path: '/installation/project/45'
    },
    {
        id: '2',
        userName: 'System Bot',
        action: 'triggered a DSO alert',
        date: dayjs().subtract(2, 'hour').toISOString(),
        timeLabel: '2 hours ago',
        description: 'Critical DSO Deadline: Only 15 days remaining for technical parameter approval on Site 12',
        issueId: 'DSO-Site12',
        category: 'Technical',
        updatesSummary: 'Automatic system escalation triggered',
        isRead: false,
        type: 'technical',
        path: '/installation/project/12'
    },
    {
        id: '3',
        userName: 'John Doe',
        action: 'baselined the project',
        date: dayjs().subtract(1, 'day').toISOString(),
        timeLabel: 'Yesterday',
        description: 'Downtown Vienna Project has been baselined. Ready for procurement and site preparation.',
        issueId: 'PROJ-Vienna-01',
        category: 'Baselined',
        updatesSummary: '+12 updates from Engineering and Finance',
        isRead: true,
        type: 'project',
        path: '/installation/project/102'
    },
    {
        id: '4',
        userName: 'Safety Monitor',
        action: 'detected a warranty risk',
        date: dayjs().subtract(2, 'day').toISOString(),
        timeLabel: '2 days ago',
        description: 'Charger #12345 warranty is expiring in 10 days. Renewal or maintenance check recommended.',
        issueId: 'CHG-12345',
        category: 'Maintenance',
        updatesSummary: 'Maintenance ticket created automatically',
        isRead: false,
        type: 'safety',
        path: '/charging-stations/12345'
    }
];

const NotificationsPage: React.FC = () => {
    const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
    const [onlyUnread, setOnlyUnread] = useState(false);
    const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);

    const markAllAsRead = () => {
        setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    };

    const toggleRead = (id: string) => {
        setNotifications(notifications.map(n => 
            n.id === id ? { ...n, isRead: !n.isRead } : n
        ));
    };

    const filteredNotifications = notifications.filter(n => {
        const matchesUnread = onlyUnread ? !n.isRead : true;
        const matchesDate = dateRange 
            ? dayjs(n.date).isBetween(dateRange[0], dateRange[1], 'day', '[]')
            : true;
        return matchesUnread && matchesDate;
    });

    const getIconForType = (type: string) => {
        switch(type) {
            case 'project': return { icon: faBolt, color: '#faad14' };
            case 'technical': return { icon: faBullhorn, color: '#0052CC' };
            case 'safety': return { icon: faShieldHalved, color: '#ff4d4f' };
            case 'analytics': return { icon: faChartLine, color: '#52c41a' };
            default: return { icon: faInfoCircle, color: '#8c8c8c' };
        }
    };

    const renderNotificationItem = (item: NotificationItem) => {
        const initials = item.userName.split(' ').map(n => n[0]).join('');
        const { icon, color } = getIconForType(item.type);
        
        return (
            <div 
                key={item.id} 
                className={`notification-card ${item.isRead ? 'read' : 'unread'}`}
                onClick={() => toggleRead(item.id)}
            >
                <div className="notification-avatar-col">
                    <Avatar 
                        size={40} 
                        style={{ backgroundColor: colors.primary.main, color: '#fff', fontSize: '14px', fontWeight: 600 }}
                    >
                        {initials}
                    </Avatar>
                </div>
                
                <div className="notification-content-col">
                    <div className="notification-header">
                        <Text strong className="user-name">{item.userName}</Text>
                        <Text className="action-text"> {item.action}</Text>
                        <Text type="secondary" className="time-text"> {item.timeLabel}</Text>
                    </div>
                    
                    <div className="notification-description">
                        <FontAwesomeIcon icon={icon} style={{ color, marginRight: 8, marginTop: 4 }} />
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
                            <Avatar size={20} style={{ backgroundColor: colors.primary.main, fontSize: '10px' }}>{initials}</Avatar>
                            <Avatar size={20} icon={<FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: '12px' }} />} />
                        </Space>
                        <Text className="updates-text" style={{ color: '#0052CC', marginLeft: 12, cursor: 'pointer', fontSize: '12px' }}>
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <Title level={4} style={{ margin: 0 }}>System Notifications</Title>
                    <RangePicker 
                        onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs])}
                        placeholder={['From Date', 'To Date']}
                        style={{ borderRadius: '4px' }}
                    />
                </div>
                <div className="header-actions">
                    <Button type="link" onClick={markAllAsRead} style={{ color: '#666', fontSize: '13px' }}>
                        Mark all as read
                    </Button>
                    <Space size={8}>
                        <Text style={{ fontSize: '13px' }}>Only show unread</Text>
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
                <div className="date-group-label">Recent Updates</div>
                {filteredNotifications.length > 0 ? (
                    filteredNotifications.map(renderNotificationItem)
                ) : (
                    <div className="empty-notifications">
                        <Text type="secondary">No notifications found for the selected criteria</Text>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationsPage;
