import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Avatar, Space, Badge, Typography, Input, Popover, List, Button } from 'antd';
import { faBell, faSearch, faTimes, faBolt, faFileContract, faCalendarAlt, faKey, faCheck } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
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
            color: "#faad14", // warning/orange
            items: [
                { id: 1, text: "High demand: Site 45 Project Created", time: "2h ago", path: "/installation", isRead: false },
                { id: 2, text: "Baseline generated: Downtown Project Baselined", time: "5h ago", path: "/installation", isRead: false }
            ]
        },
        {
            category: "Other Alerts",
            icon: faFileContract,
            color: "#ff4d4f", // error/red
            items: [
                { id: 3, text: "Charger #12345: Warranty Expiration Alert", time: "1d ago", path: "/charging-stations/12345", isRead: false }
            ]
        },
        {
            category: "Other Alerts",
            icon: faCalendarAlt,
            color: "#1890ff", // info/blue
            items: [
                { id: 4, text: "Project Alpha: DSO Days Left Alert (15 days)", time: "2d ago", path: "/installation", isRead: false }
            ]
        },
        {
            category: "Milestones",
            icon: faKey,
            color: "#52c41a", // success/green
            items: [
                { id: 5, text: "Site 45: Milestone Assigned - Key Installation", time: "3d ago", path: "/installation", isRead: false },
                { id: 6, text: "Master key renewal: Milestone Completed", time: "4d ago", path: "/installation", isRead: false }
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
                                                <div style={{ minWidth: 8, height: 8, borderRadius: '50%', backgroundColor: '#1890ff', marginRight: 8 }} />
                                                <FontAwesomeIcon icon={faCheck} style={{ fontSize: '12px', color: '#1890ff' }} />
                                            </div>
                                        )}
                                    </div>
                                    <Text type="secondary" style={{ fontSize: 11 }}>{item.time}</Text>
                                </div>
                            </List.Item>
                        )}
                    />
                </div>
            ))}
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
                                <Text strong style={{ fontSize: '15px' }}>Notifications</Text>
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