import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Avatar, Space, Badge, Typography, Input, Popover, List, Button, Tooltip } from 'antd';
import { faBell, faSearch, faTimes, faBolt, faFileContract, faCalendarAlt, faKey, faCheck, faBullhorn, faBug, faInfoCircle, faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import dayjs from 'dayjs';
import logo from '../../assets/logo.svg';
import './Header.css';

const { Header: AntHeader } = Layout;
const { Text } = Typography;

interface HeaderProps {
    userName?: string;
    userRole?: string;
}

// Function to generate a color based on the name
const getColorFromName = (name: string): string => {
    const colors = [
        '#f56a00', '#7265e6', '#ffbf00', '#00a2ae', // Ant Design's default avatar colors
        '#E23151', '#1890ff', '#52c41a', '#faad14', // Additional colors including our primary
        '#722ed1', '#13c2c2', '#eb2f96', '#fa8c16'
    ];

    // Create a simple hash from the name
    const hash = name.split('').reduce((acc, char) => {
        return char.charCodeAt(0) + ((acc << 5) - acc);
    }, 0);

    // Use the hash to select a color
    return colors[Math.abs(hash) % colors.length];
};

// Function to get initials from name
const getInitials = (name: string): string => {
    return name
        .split(' ')
        .map(part => part[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
};

const Header: React.FC<HeaderProps> = ({
    userName = "Andrea Meuschke",
    userRole = "Asset Manager"
}) => {
    const avatarColor = getColorFromName(userName);
    const initials = getInitials(userName);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchValue, setSearchValue] = useState('');
    const searchRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!searchOpen) return;
        function handleClickOutside(event: MouseEvent) {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setSearchOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [searchOpen]);

    function handleSearch(value: string) {
        setSearchValue(value);
        setSearchOpen(false);
    }

    const navigate = useNavigate();
    const [popoverOpen, setPopoverOpen] = useState(false);

    const initialAlertsData = [
        {
            category: "Projects",
            icon: faBolt,
            color: "#faad14", 
            items: [
                { id: 1, text: "New Project: Site 45 created by Admin", timestamp: dayjs().subtract(2, 'hour').toISOString(), path: "/installation/project/45", isRead: false },
                { id: 2, text: "Project Baselined: Downtown Project ready for review", timestamp: dayjs().subtract(5, 'hour').toISOString(), path: "/installation/project/102", isRead: false }
            ]
        },
        {
            category: "Technical",
            icon: faBullhorn,
            color: "#0052CC",
            items: [
                { id: 3, text: "DSO Alert: 15 days remaining for Site 12", timestamp: dayjs().subtract(1, 'day').toISOString(), path: "/installation/project/12", isRead: false },
                { id: 4, text: "Warranty Alert: Charger #12345 expiring soon", timestamp: dayjs().subtract(2, 'day').toISOString(), path: "/charging-stations/12345", isRead: false }
            ]
        }
    ];

    const [alertsData, setAlertsData] = useState(initialAlertsData);

    const markAllAsRead = () => {
        const markedData = alertsData.map(cat => ({
            ...cat,
            items: cat.items.map(item => ({ ...item, isRead: true }))
        }));
        setAlertsData(markedData);
    };

    const markAsRead = (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        const markedData = alertsData.map(cat => ({
            ...cat,
            items: cat.items.map(item => item.id === id ? { ...item, isRead: true } : item)
        }));
        setAlertsData(markedData);
    };

    const totalAlerts = alertsData.reduce((acc, cat) => acc + cat.items.filter(item => !item.isRead).length, 0);

    const handleItemClick = (path: string) => {
        navigate(path);
        setPopoverOpen(false);
    };

    const alertsContent = (
        <div style={{ width: 350, maxHeight: 400, overflowY: 'auto' }}>
            {alertsData.map((section, idx) => (
                <div key={idx} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 4, background: '#f5f5f5', padding: '6px 12px', borderRadius: 4 }}>
                        <FontAwesomeIcon icon={section.icon} style={{ color: section.color, marginRight: 8, fontSize: '14px' }} />
                        <Text strong style={{ fontSize: 13 }}>{section.category}</Text>
                    </div>
                    <List
                        size="small"
                        dataSource={section.items}
                        renderItem={item => (
                            <List.Item
                                style={{
                                    padding: '8px 12px',
                                    borderBottom: '1px solid #f0f0f0',
                                    cursor: 'pointer',
                                    backgroundColor: item.isRead ? 'transparent' : '#f0f7ff',
                                }}
                                onClick={() => handleItemClick(item.path)}
                                className="alert-item"
                            >
                                <div style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <Text style={{ fontSize: 13, lineHeight: 1.4, marginBottom: 2, fontWeight: item.isRead ? 'normal' : 500 }}>{item.text}</Text>
                                        {!item.isRead && (
                                            <div
                                                onClick={(e) => markAsRead(e, item.id)}
                                                style={{ marginLeft: 8, padding: '2px 4px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                                                title="Mark as read"
                                            >
                                                <FontAwesomeIcon icon={faCheck} style={{ fontSize: '12px', color: '#1890ff' }} />
                                            </div>
                                        )}
                                    </div>
                                    <Text type="secondary" style={{ fontSize: 11 }}>{dayjs(item.timestamp).format('MMM D, YYYY h:mm A')}</Text>
                                </div>
                            </List.Item>
                        )}
                    />
                </div>
            ))}
            <div style={{ padding: '8px 12px', textAlign: 'center', borderTop: '1px solid #f0f0f0' }}>
                <Button 
                    type="link" 
                    onClick={() => {
                        navigate('/notifications');
                        setPopoverOpen(false);
                    }}
                    style={{ fontSize: '13px', fontWeight: 500 }}
                >
                    See all notifications
                </Button>
            </div>
        </div>
    );

    return (
        <AntHeader className="app-header">
            <div className="logo">
                <img src={logo} alt="r-one logo" className="logo-image" />
            </div>

            <div className="header-right">
                <Space size={24}>
                    <div ref={searchRef} className="header-global-search-wrap">
                        {searchOpen ? (
                            <div className="header-global-search-inner">
                                <Input
                                    variant="filled"
                                    placeholder="Search..."
                                    allowClear
                                    value={searchValue}
                                    onChange={(e) => setSearchValue(e.target.value)}
                                    onPressEnter={() => handleSearch(searchValue)}
                                    className="header-global-search-input"
                                    autoFocus
                                />
                                <span
                                    role="button"
                                    tabIndex={0}
                                    className="header-search-close"
                                    onClick={() => {
                                        setSearchOpen(false);
                                        setSearchValue('');
                                    }}
                                    onKeyDown={(e) => e.key === 'Enter' && (setSearchOpen(false), setSearchValue(''))}
                                    aria-label="Close search"
                                >
                                    <FontAwesomeIcon icon={faTimes} style={{ fontSize: '14px' }} />
                                </span>
                            </div>
                        ) : (
                            <span
                                role="button"
                                tabIndex={0}
                                className="header-search-trigger"
                                onClick={() => setSearchOpen(true)}
                                onKeyDown={(e) => e.key === 'Enter' && setSearchOpen(true)}
                                aria-label="Open global search"
                            >
                                <FontAwesomeIcon icon={faSearch} style={{ fontSize: '18px' }} />
                            </span>
                        )}
                    </div>

                    <Popover
                        content={alertsContent}
                        title={
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 4 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <Text strong style={{ fontSize: '15px' }}>Notifications</Text>
                                    <Tooltip title="Go to Notifications Module">
                                        <FontAwesomeIcon 
                                            icon={faArrowUpRightFromSquare} 
                                            style={{ fontSize: 12, color: '#8c8c8c', cursor: 'pointer' }}
                                            onClick={() => {
                                                navigate('/notifications');
                                                setPopoverOpen(false);
                                            }}
                                        />
                                    </Tooltip>
                                </div>
                                <Space size={12}>
                                    {totalAlerts > 0 && (
                                        <Button type="link" size="small" onClick={markAllAsRead} style={{ fontSize: '12px', padding: 0 }}>
                                            Mark all as read
                                        </Button>
                                    )}
                                    <Badge count={totalAlerts} style={{ backgroundColor: '#ff4d4f' }} />
                                </Space>
                            </div>
                        }
                        trigger="click"
                        placement="bottomRight"
                        overlayClassName="header-alerts-popover"
                        open={popoverOpen}
                        onOpenChange={setPopoverOpen}
                    >
                        <span role="button" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                            <Badge count={totalAlerts} size="small" offset={[2, -2]}>
                                <FontAwesomeIcon
                                    icon={faBell}
                                    className="notification-icon"
                                    style={{ fontSize: '18px' }}
                                />
                            </Badge>
                        </span>
                    </Popover>

                    <Space size={12}>
                        <Avatar
                            size={40}
                            style={{
                                backgroundColor: avatarColor,
                                color: '#fff',
                                fontSize: '16px',
                                fontWeight: 500
                            }}
                        >
                            {initials}
                        </Avatar>
                        <div className="user-info">
                            <Text strong>{userName}</Text>
                            <Text type="secondary" className="user-role">{userRole}</Text>
                        </div>
                    </Space>
                </Space>
            </div>
        </AntHeader>
    );
};

export default Header;