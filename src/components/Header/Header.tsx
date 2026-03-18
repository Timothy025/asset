import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Button,
  Empty,
  Input,
  Layout,
  Popover,
  Space,
  Tooltip,
  Typography
} from 'antd';
import {
  faArrowUpRightFromSquare,
  faBell,
  faEnvelope,
  faEnvelopeOpen,
  faSearch,
  faStar,
  faTimes
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import dayjs from 'dayjs';
import {
  formatNotificationTime,
  useNotificationInbox,
  type NotificationInboxItem
} from '../../hooks/useNotificationInbox';
import logo from '../../assets/logo.svg';
import './Header.css';

const { Header: AntHeader } = Layout;
const { Text } = Typography;

interface HeaderProps {
  userName?: string;
  userRole?: string;
}

interface NotificationGroup {
  key: string;
  module: NotificationInboxItem['module'];
  items: NotificationInboxItem[];
}

const formatPopoverTime = (timestamp: string): string => {
  const notificationDate = dayjs(timestamp);
  if (!notificationDate.isValid()) {
    return '--';
  }

  return notificationDate.format('D MMM YYYY, h:mm A');
};

const getColorFromName = (name: string): string => {
  const avatarColors = [
    '#f56a00',
    '#7265e6',
    '#ffbf00',
    '#00a2ae',
    '#E23151',
    '#1890ff',
    '#52c41a',
    '#faad14',
    '#722ed1',
    '#13c2c2',
    '#eb2f96',
    '#fa8c16'
  ];

  const hash = name.split('').reduce((accumulator, character) => {
    return character.charCodeAt(0) + ((accumulator << 5) - accumulator);
  }, 0);

  return avatarColors[Math.abs(hash) % avatarColors.length];
};

const getInitials = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

const Header: React.FC<HeaderProps> = ({
  userName = 'Andrea Meuschke',
  userRole = 'Asset Manager'
}) => {
  const navigate = useNavigate();
  const avatarColor = getColorFromName(userName);
  const initials = getInitials(userName);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [popoverOpen, setPopoverOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const {
    notifications,
    unreadCount,
    markAllAsRead,
    markAsRead,
    toggleRead,
    toggleStar,
  } = useNotificationInbox();

  useEffect(() => {
    if (!searchOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [searchOpen]);

  const visibleNotifications = useMemo(
    () =>
      [...notifications]
        .sort((left, right) => new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime())
        .slice(0, 6),
    [notifications]
  );

  const groupedNotifications = useMemo(() => {
    const groups = new Map<string, NotificationGroup>();

    visibleNotifications.forEach((notification) => {
      const groupKey = notification.module;
      const existingGroup = groups.get(groupKey);

      if (existingGroup) {
        existingGroup.items.push(notification);
      } else {
        groups.set(groupKey, {
          key: groupKey,
          module: notification.module,
          items: [notification]
        });
      }
    });

    return Array.from(groups.values());
  }, [visibleNotifications]);

  const handleSearch = (value: string) => {
    setSearchValue(value);
    setSearchOpen(false);
  };

  const handleNotificationOpen = (notification: NotificationInboxItem) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }

    navigate(notification.path);
    setPopoverOpen(false);
  };

  const notificationsContent = (
    <div className="header-notifications-popover-body">
      {visibleNotifications.length === 0 ? (
        <div className="header-notifications-empty">
          <Empty description="No notifications in the inbox." />
        </div>
      ) : (
        <div className="header-notifications-list">
          {groupedNotifications.map((group) => {
            return (
              <section key={group.key} className="header-notification-group">
                <div className="header-notification-group-header">
                  <Text className="header-notification-group-title">{group.module}</Text>
                </div>

                <div className="header-notification-group-list">
                  {group.items.map((notification) => (
                    <article
                      key={notification.id}
                      className={`header-notification-item ${notification.isRead ? 'is-read' : 'is-unread'}`}
                      onClick={() => handleNotificationOpen(notification)}
                    >
                      <div className="header-notification-main">
                        <Text className="header-notification-title">
                          {notification.title}
                        </Text>
                        <Text className="header-notification-time">
                          {formatPopoverTime(notification.timestamp)}
                        </Text>
                      </div>

                      <div className="header-notification-actions">
                        <Tooltip title={notification.isStarred ? 'Remove star' : 'Star notification'}>
                          <Button
                            type="text"
                            className={notification.isStarred ? 'is-active' : ''}
                            icon={<FontAwesomeIcon icon={faStar} />}
                            onClick={(event) => {
                              event.stopPropagation();
                              toggleStar(notification.id);
                            }}
                            style={{ 
                              color: notification.isStarred ? '#faad14' : '#d9d9d9',
                              marginRight: 4
                            }}
                          />
                        </Tooltip>
                        <Tooltip title={notification.isRead ? 'Mark unread' : 'Mark read'}>
                          <Button
                            type="text"
                            className={notification.isRead ? 'is-active' : ''}
                            icon={<FontAwesomeIcon icon={notification.isRead ? faEnvelopeOpen : faEnvelope} />}
                            onClick={(event) => {
                              event.stopPropagation();
                              toggleRead(notification.id);
                            }}
                            style={{
                              color: notification.isRead ? '#1890ff' : '#8c8c8c'
                            }}
                          />
                        </Tooltip>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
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
                  onChange={(event) => setSearchValue(event.target.value)}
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
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      setSearchOpen(false);
                      setSearchValue('');
                    }
                  }}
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
                onKeyDown={(event) => event.key === 'Enter' && setSearchOpen(true)}
                aria-label="Open global search"
              >
                <FontAwesomeIcon icon={faSearch} style={{ fontSize: '18px' }} />
              </span>
            )}
          </div>

          <Popover
            content={notificationsContent}
            title={
              <div className="header-notifications-popover-title">
                <div className="header-notifications-popover-title-main">
                  <Text strong>Notifications</Text>
                  <Tooltip title="Open notification inbox">
                    <Button
                      type="text"
                      size="small"
                      icon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: '12px' }} />}
                      onClick={() => {
                        navigate('/notifications');
                        setPopoverOpen(false);
                      }}
                      style={{ color: '#8c8c8c', marginLeft: 8 }}
                    />
                  </Tooltip>
                </div>
                <div className="header-notifications-popover-title-actions">
                  {unreadCount > 0 && (
                    <Button type="link" size="small" onClick={markAllAsRead}>
                      Mark all as read
                    </Button>
                  )}
                  <Badge count={unreadCount} style={{ backgroundColor: '#ff4d4f' }} />
                </div>
              </div>
            }
            trigger="click"
            placement="bottomRight"
            overlayClassName="header-notifications-popover"
            open={popoverOpen}
            onOpenChange={setPopoverOpen}
          >
            <span role="button" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
              <Badge count={unreadCount} size="small" offset={[2, -2]}>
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
