import React, { useState, useRef, useEffect } from 'react';
import { Layout, Menu, Button } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { AiFillAlert } from 'react-icons/ai';
import {
    faGlobe,
    faBell,
    faWrench,
    faMapPin,
    faChargingStation,
    faBox,
    faDatabase,
    faBars,
    faXmark,
    faSignOutAlt,
    faClockRotateLeft,
    faUsers,
    faToolbox,
    faUserShield,
    faChartLine,
    faCog,
    faGears,
    faTruck,
    faChevronUp,
    faChevronDown,
} from '@fortawesome/free-solid-svg-icons';
import './Sidebar.css';
import { useLocation, useNavigate } from 'react-router-dom'
import { t } from '../../utils/i18n';

const { Sider } = Layout;
const AlertIcon = AiFillAlert as React.ComponentType<{ className?: string; size?: string | number }>;

const Sidebar: React.FC = () => {
    const [collapsed, setCollapsed] = useState(true);
    const location = useLocation()
    const navigate = useNavigate()
    
    const menuRef = useRef<HTMLDivElement>(null);
    const [canScrollUp, setCanScrollUp] = useState(false);
    const [canScrollDown, setCanScrollDown] = useState(false);

    const checkScroll = () => {
        if (menuRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = menuRef.current;
            setCanScrollUp(scrollTop > 0);
            // Allow 1px tolerance for rounding errors
            setCanScrollDown(Math.ceil(scrollTop + clientHeight) < scrollHeight);
        }
    };

    useEffect(() => {
        checkScroll();
        window.addEventListener('resize', checkScroll);
        return () => window.removeEventListener('resize', checkScroll);
    }, [collapsed]); // Re-check when collapsed state changes

    const scrollByAmount = (amount: number) => {
        if (menuRef.current) {
            menuRef.current.scrollBy({ top: amount, behavior: 'smooth' });
            // The onScroll event on the container will update the arrows
        }
    };

    const menuItems = [
        {
            key: '0',
            icon: <FontAwesomeIcon icon={faChartLine} />,
            label: t('dashboard') || 'Dashboard',
            path: '/dashboard',
        },
        {
            key: '1',
            icon: <FontAwesomeIcon icon={faGlobe} />,
            label: t('installation'),
            path: '/installation',
        },
        {
            key: '1.1',
            icon: <FontAwesomeIcon icon={faBell} />,
            label: t('notifications'),
            path: '/notifications',
        },
        {
            key: '2',
            icon: <AlertIcon />,
            label: t('alerts') || 'Alerts',
            path: '/alerts',
        },
        {
            key: '3',
            icon: <FontAwesomeIcon icon={faClockRotateLeft} />,
            label: t('charging_sessions') || 'Charging Sessions',
            path: '/charging-sessions',
        },
        {
            key: '4',
            icon: <FontAwesomeIcon icon={faWrench} />,
            label: t('reactive_maintenance') || 'Reactive Maintenance',
            path: '/reactive-maintenance',
        },
        {
            key: '4.1',
            icon: <FontAwesomeIcon icon={faToolbox} />,
            label: t('preventive_maintenance') || 'Preventive Maintenance',
            path: '/preventive-maintenance',
        },
        {
            key: '5',
            icon: <FontAwesomeIcon icon={faMapPin} />,
            label: t('charging_stations'),
            path: '/charging-stations',
        },
        {
            key: '6',
            icon: <FontAwesomeIcon icon={faChargingStation} />,
            label: t('charge_points') || 'Charge Points',
            path: '/charge-points',
        },
        {
            key: '7',
            icon: <FontAwesomeIcon icon={faUsers} />,
            label: t('clients') || 'Clients',
            path: '/clients',
        },
        {
            key: '8',
            icon: <FontAwesomeIcon icon={faBox} />,
            label: t('inventory') || 'Inventory',
            path: '/inventory',
        },
        {
            key: '8.1',
            icon: <FontAwesomeIcon icon={faGears} />,
            label: t('spare_management') || 'Spare Management',
            path: '/spare-management',
        },
        {
            key: '8.2',
            icon: <FontAwesomeIcon icon={faTruck} />,
            label: t('partners'),
            path: '/partners',
        },
        {
            key: '9',
            icon: <FontAwesomeIcon icon={faUserShield} />,
            label: t('role_management') || 'Role Management',
            path: '/role-management',
        },
        {
            key: '10',
            icon: <FontAwesomeIcon icon={faDatabase} />,
            label: t('master_data'),
            path: '/master-data',
        },
        {
            key: '11',
            icon: <FontAwesomeIcon icon={faCog} />,
            label: t('settings'),
            path: '/settings',
        },
    ];

    const handleLogout = () => {
        // Clear any stored authentication data
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('rememberMe');
        localStorage.removeItem('userEmail');

        // Navigate to login page
        navigate('/login');
    };

    return (
        <Sider
            collapsible
            collapsed={collapsed}
            onCollapse={setCollapsed}
            trigger={null}
            width={240}
            collapsedWidth={60}
            className="app-sidebar"
        >
            <div className="sidebar-toggle" onClick={() => setCollapsed(!collapsed)}>
                <FontAwesomeIcon icon={collapsed ? faBars : faXmark} />
            </div>
            <div className="sidebar-content">
                {canScrollUp && (
                    <div className="scroll-chevron up" onClick={() => scrollByAmount(-150)}>
                        <FontAwesomeIcon icon={faChevronUp} />
                    </div>
                )}
                
                <div 
                    className="sidebar-menu-container" 
                    ref={menuRef} 
                    onScroll={checkScroll}
                >
                    <Menu
                        mode="inline"
                        selectedKeys={[
                            location.pathname === '/dashboard' ? '0' :
                                location.pathname === '/installation' ? '1' :
                                    location.pathname === '/notifications' ? '1.1' :
                                        location.pathname === '/alerts' ? '2' :
                                            location.pathname === '/charging-sessions' ? '3' :
                                                location.pathname === '/reactive-maintenance' ? '4' :
                                                    location.pathname === '/preventive-maintenance' ? '4.1' :
                                                        location.pathname === '/charging-stations' ? '5' :
                                                            location.pathname === '/charge-points' ? '6' :
                                                                location.pathname === '/clients' ? '7' :
                                                                    location.pathname === '/inventory' ? '8' :
                                                                        location.pathname === '/spare-management' ? '8.1' :
                                                                            location.pathname === '/partners' ? '8.2' :
                                                                                location.pathname === '/role-management' ? '9' :
                                                                                    location.pathname === '/master-data' ? '10' :
                                                                                        location.pathname === '/settings' ? '11' : ''
                        ]}
                        items={menuItems}
                        className="sidebar-menu"
                        onClick={({ key }) => {
                            const item = menuItems.find(i => i.key === key)
                            if (item && item.path) navigate(item.path)
                        }}
                    />
                </div>

                {canScrollDown && (
                    <div className="scroll-chevron down" onClick={() => scrollByAmount(150)}>
                        <FontAwesomeIcon icon={faChevronDown} />
                    </div>
                )}
                <div className="sidebar-footer">
                    <Button
                        type="text"
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        <FontAwesomeIcon icon={faSignOutAlt} />
                        {!collapsed && <span>Logout</span>}
                    </Button>
                </div>
            </div>
        </Sider>
    );
};

export default Sidebar;
