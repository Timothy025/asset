import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Button,
  Dropdown,
  Empty,
  Input,
  Layout,
  Menu,
  Popover,
  Select,
  Space,
  Tooltip,
  Typography,
  TreeSelect
} from 'antd';
import {
  faArrowUpRightFromSquare,
  faBell,
  faEnvelope,
  faEnvelopeOpen,
  faGlobe,
  faSearch,
  faStar,
  faTimes
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import dayjs from 'dayjs';
import {
  useNotificationInbox,
  type NotificationInboxItem
} from '../../hooks/useNotificationInbox';
import {
  notificationModules,
  notificationCatalog,
  type NotificationCatalogItem
} from '../../data/notificationCatalog';
import logo from '../../assets/logo.svg';
import { t } from '../../utils/i18n';
import './Header.css';

const { Header: AntHeader } = Layout;
const { Text } = Typography;

interface HeaderProps {
  userName?: string;
  userRole?: string;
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
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const {
    notifications,
    unreadCount,
    markAllAsRead,
    markAsRead,
    toggleRead,
    toggleStar,
  } = useNotificationInbox();

  const [textCustomFields, setTextCustomFields] = useState<any[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('masterDataCustomFields');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setTextCustomFields(parsed.filter(f => f.datatype === 'text'));
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const treeData = useMemo(() => {
    const baseTreeData = notificationModules.map((module) => {
      const isTreeModule = module === 'Checklists' || module === 'Milestones';
      
      const actions = isTreeModule 
        ? notificationCatalog
            .filter((item: NotificationCatalogItem) => {
              if (module === 'Checklists') return item.action === 'Checklist deadline approaching';
              if (module === 'Milestones') return item.action === 'Milestone deadline approaching';
              return false;
            })
            .map((item: NotificationCatalogItem) => ({
              title: item.action,
              value: `${module}:${item.action}`,
              key: `${module}:${item.action}`
            }))
        : [];

      return {
        title: module === 'Projects' ? t('projects') : (module === 'Other Alerts' ? (t('other_alerts') || 'Other Alerts') : module),
        value: module,
        key: module,
        children: actions.length > 0 ? actions : undefined
      };
    });
    
    const hasCustomFields = textCustomFields.length > 0 || notificationCatalog.some(item => item.module === 'Custom Fields');
    if (hasCustomFields) {
      baseTreeData.push({
        title: 'Custom fields',
        value: 'Custom fields',
        key: 'Custom fields'
      } as any);
    }

    return baseTreeData;
  }, [textCustomFields]);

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

  const filteredNotifications = useMemo(() => {
    let list = [...notifications];
    if (selectedModules.length > 0) {
      list = list.filter(n => selectedModules.some(filter => {
        if (filter.startsWith('custom_field:') || filter.toLowerCase() === 'custom fields') return n.module === 'Custom Fields';
        if (filter.includes(':')) {
          const [m, a] = filter.split(':');
          return n.module === m && n.event === a;
        }
        return n.module === filter;
      }));
    }
    return list.sort((left, right) => new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime());
  }, [notifications, selectedModules]);

  const visibleNotifications = useMemo(
    () => filteredNotifications.slice(0, 6),
    [filteredNotifications]
  );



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
          {visibleNotifications.map((notification) => (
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
                    className={notification.isStarred ? 'is-starred' : ''}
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
      )}
      {filteredNotifications.length > 0 && (
        <div className="header-notifications-see-more">
          <Button
            type="link"
            block
            onClick={() => {
              navigate('/notifications');
              setPopoverOpen(false);
            }}
          >
            See more
          </Button>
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
                  placeholder={t('search')}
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

          <Dropdown
            menu={{
              items: [
                {
                  key: 'en',
                  label: 'English',
                  onClick: () => {
                    localStorage.setItem('appLanguage', 'en');
                    window.location.reload();
                  },
                  disabled: (localStorage.getItem('appLanguage') || 'en') === 'en'
                },
                {
                  key: 'it',
                  label: 'Italiano',
                  onClick: () => {
                    localStorage.setItem('appLanguage', 'it');
                    window.location.reload();
                  },
                  disabled: localStorage.getItem('appLanguage') === 'it'
                }
              ]
            }}
            trigger={['click']}
            placement="bottomRight"
          >
            <span 
              role="button" 
              style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FontAwesomeIcon icon={faGlobe} style={{ fontSize: '18px', color: '#666' }} />
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#666' }}>
                  {(localStorage.getItem('appLanguage') || 'en').toUpperCase()}
                </span>
              </div>
            </span>
          </Dropdown>

          <Popover
            content={notificationsContent}
            title={
              <div className="header-notifications-popover-title">
                <div className="header-notifications-popover-title-main">
                  <Text strong>{t('notifications')}</Text>
                </div>
                <div className="header-notifications-popover-title-actions">
                  <TreeSelect
                    multiple
                    size="small"
                    placeholder={t('filter')}
                    value={selectedModules}
                    onChange={setSelectedModules}
                    treeData={treeData}
                    allowClear
                    maxTagCount={0}
                    style={{ width: 180, marginRight: 4 }}
                    dropdownStyle={{ minWidth: 180, maxHeight: 400, overflow: 'auto' }}
                    treeNodeFilterProp="title"
                    showSearch
                  />
                  {unreadCount > 0 && (
                    <Button type="link" size="small" onClick={markAllAsRead} style={{ marginRight: 8 }}>
                      {t('mark_all_as_read') || (localStorage.getItem('appLanguage') === 'it' ? 'Segna tutti come letti' : 'Mark all as read')}
                    </Button>
                  )}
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
