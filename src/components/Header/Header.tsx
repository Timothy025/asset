import React, { useState, useRef, useEffect } from 'react';
import { Layout, Avatar, Space, Badge, Typography, Input } from 'antd';
import { faBell, faSearch, faTimes } from '@fortawesome/free-solid-svg-icons';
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

                    <Badge dot>
                        <FontAwesomeIcon
                            icon={faBell}
                            className="notification-icon"
                            style={{ fontSize: '18px' }}
                        />
                    </Badge>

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