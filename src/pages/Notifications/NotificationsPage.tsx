import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  DatePicker,
  Empty,
  Input,
  Select,
  Tag,
  Tooltip,
  Typography,
  TreeSelect
} from 'antd';
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUpRightFromSquare,
  faBolt,
  faCircleCheck,
  faEnvelope,
  faEnvelopeOpen,
  faGaugeHigh,
  faListCheck,
  faMagnifyingGlass,
  faShieldHalved,
  faStar
} from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import dayjs, { Dayjs } from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import PageHeader from '../../components/PageHeader';
import {
  getNotificationCatalogItem,
  notificationActions,
  notificationCatalog,
  type NotificationAction,
  type NotificationModule,
  type NotificationCatalogItem
} from '../../data/notificationCatalog';
import {
  formatNotificationTime,
  useNotificationInbox
} from '../../hooks/useNotificationInbox';
import { colors } from '../../styles/theme';
import './NotificationsPage.css';

dayjs.extend(isBetween);

const { RangePicker } = DatePicker;
const { Text, Title } = Typography;

type InboxView = 'all' | 'unread' | 'starred';
type NotificationDateRange = [Dayjs | null, Dayjs | null] | null;

interface ModuleMeta {
  icon: IconDefinition;
  accent: string;
  surface: string;
}

const MODULE_META: Record<NotificationModule, ModuleMeta> = {
  Projects: {
    icon: faBolt,
    accent: colors.primary.main,
    surface: colors.primary.light
  },
  Checklists: {
    icon: faListCheck,
    accent: colors.semantic.info.main,
    surface: colors.semantic.info.light
  },
  Milestones: {
    icon: faCircleCheck,
    accent: '#722ed1',
    surface: '#f9f0ff'
  },
  KPIs: {
    icon: faGaugeHigh,
    accent: colors.semantic.warning.dark,
    surface: colors.semantic.warning.light
  },
  'Other Alerts': {
    icon: faShieldHalved,
    accent: colors.semantic.error.main,
    surface: colors.semantic.error.light
  },
  'Preventive Maintenance': {
    icon: faListCheck,
    accent: colors.semantic.info.dark,
    surface: colors.semantic.info.light
  },
  'Work Management': {
    icon: faBolt,
    accent: colors.primary.main,
    surface: colors.primary.light
  }
};

const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    starredCount,
    markAllAsRead,
    markAsRead,
    toggleRead,
    toggleStar
  } = useNotificationInbox();

  const [searchValue, setSearchValue] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [selectedView, setSelectedView] = useState<InboxView>('all');
  const [dateRange, setDateRange] = useState<NotificationDateRange>(null);
  const [textCustomFields, setTextCustomFields] = useState<any[]>([]);
  const [customFieldFilters, setCustomFieldFilters] = useState<Record<string, string>>({});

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
    return Object.keys(MODULE_META).map((module) => {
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
        title: module,
        value: module,
        key: module,
        children: actions.length > 0 ? actions : undefined
      };
    });
  }, []);

  const filteredNotifications = useMemo(() => {
    const normalizedSearch = searchValue.trim().toLowerCase();

    return notifications
      .filter((notification) => {
        const notificationType = getNotificationCatalogItem(notification.event, notification.module);
        const matchesSearch =
          normalizedSearch.length === 0 ||
          [
            notification.title,
            notification.description,
            notification.reference,
            notification.area,
            notification.module,
            notification.event,
            notificationType?.notes ?? ''
          ]
            .join(' ')
            .toLowerCase()
            .includes(normalizedSearch);

        const matchesFilters =
          selectedFilters.length === 0 || selectedFilters.some(filter => {
            if (filter.includes(':')) {
              const [m, a] = filter.split(':');
              return notification.module === m && notification.event === a;
            }
            return notification.module === filter;
          });
        const matchesView =
          selectedView === 'all' ||
          (selectedView === 'unread' && !notification.isRead) ||
          (selectedView === 'starred' && notification.isStarred);
        const matchesDate =
          dateRange?.[0] && dateRange?.[1]
            ? dayjs(notification.timestamp).isBetween(dateRange[0], dateRange[1], 'day', '[]')
            : true;

        const matchesCustomFields = textCustomFields.every(field => {
          const filterValue = customFieldFilters[field.id]?.trim().toLowerCase();
          if (!filterValue) return true;
          // Dummy filter logic: check if the description contains the filter value
          return notification.description.toLowerCase().includes(filterValue);
        });

        return matchesSearch && matchesFilters && matchesView && matchesDate && matchesCustomFields;
      })
      .sort((left, right) => dayjs(right.timestamp).valueOf() - dayjs(left.timestamp).valueOf());
  }, [
    dateRange,
    notifications,
    searchValue,
    selectedFilters,
    selectedView
  ]);

  const activeFilterCount = [
    searchValue.trim().length > 0,
    selectedFilters.length > 0,
    selectedView !== 'all',
    Boolean(dateRange?.[0] && dateRange?.[1]),
    ...Object.values(customFieldFilters).map(val => val.trim().length > 0)
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSearchValue('');
    setSelectedFilters([]);
    setSelectedView('all');
    setDateRange(null);
    setCustomFieldFilters({});
  };

  const handleOpenRecord = (notification: (typeof notifications)[number]) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }

    navigate(notification.path);
  };

  return (
    <div className="notifications-page">
      <PageHeader
        title="Notifications"
        breadcrumbs={[{ title: 'Notifications' }]}
        centerContent={
          <CommonSearchInput
            value={searchValue}
            onChange={setSearchValue}
            placeholder="Search alerts, references, types or areas"
            maxWidth={400}
          />
        }
      >
        <Button
          type="default"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          Mark all as read
        </Button>
      </PageHeader>

      <div className="notifications-toolbar">
        {/* Left Side: Inbox Tabs (Chips) */}
        <div className="notifications-tabs-container">
          <button
            type="button"
            className={`notifications-tab-chip ${selectedView === 'all' ? 'is-active' : ''}`}
            onClick={() => setSelectedView('all')}
          >
            <span>Notification</span>
            <span className="notifications-tab-badge">{notifications.length}</span>
          </button>
          <button
            type="button"
            className={`notifications-tab-chip ${selectedView === 'unread' ? 'is-active' : ''}`}
            onClick={() => setSelectedView('unread')}
          >
            <span>Unread</span>
            <span className="notifications-tab-badge">{unreadCount}</span>
          </button>
          <button
            type="button"
            className={`notifications-tab-chip ${selectedView === 'starred' ? 'is-active' : ''}`}
            onClick={() => setSelectedView('starred')}
          >
            <span>Starred</span>
            <span className="notifications-tab-badge">{starredCount}</span>
          </button>
        </div>

        {/* Right Side: Filters and Count */}
        <div className="notifications-filters-right">
          <span className="notifications-results-text" style={{marginRight: '12px'}}>
            {filteredNotifications.length} alert{filteredNotifications.length === 1 ? '' : 's'}
            {activeFilterCount > 0 ? ` with ${activeFilterCount} active filter${activeFilterCount === 1 ? '' : 's'}` : ''}
          </span>

          <TreeSelect
            multiple
            treeData={treeData}
            value={selectedFilters}
            onChange={setSelectedFilters}
            className="notifications-tree-select"
            placeholder="All filters"
            maxTagCount="responsive"
            allowClear
            treeDefaultExpandAll={false}
            style={{ width: 220 }}
            dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
            showSearch
            treeNodeFilterProp="title"
          />

          <RangePicker
            value={dateRange}
            onChange={setDateRange}
            className="notifications-range"
          />

          {textCustomFields.map(field => (
            <Input
              key={field.id}
              placeholder={field.title}
              value={customFieldFilters[field.id] || ''}
              onChange={(e) => setCustomFieldFilters({ ...customFieldFilters, [field.id]: e.target.value })}
              style={{ width: 160 }}
              allowClear
            />
          ))}

          <Button type="text" onClick={clearFilters} className="notifications-clear-button">
            Clear filters
          </Button>
        </div>
      </div>

      <Card bordered={false} className="notifications-list-card">
        <div className="notifications-list-body">
          {filteredNotifications.length === 0 ? (
            <div className="notifications-empty-state">
              <Empty description="No notifications match the selected filters." />
            </div>
          ) : (
            filteredNotifications.map((notification) => {
              const moduleMeta = MODULE_META[notification.module];
              const notificationType = getNotificationCatalogItem(notification.event, notification.module);

              return (
                <article
                  key={notification.id}
                  className={`notifications-row ${notification.isRead ? 'is-read' : 'is-unread'}`}
                  onClick={() => handleOpenRecord(notification)}
                >
                  <div className="notifications-row-main">
                    <div className="notifications-row-copy">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        {!notification.isRead && <span className="notifications-row-dot" />}
                        <Title level={5} className="notifications-row-title">
                          {notification.title}
                        </Title>
                      </div>
                      <div
                        className="notifications-row-snippet"
                        dangerouslySetInnerHTML={{ __html: notification.description }}
                      />
                    </div>
                  </div>

                  <div className="notifications-row-module-col">
                    <Tag
                      className="notifications-module-tag"
                      style={{
                        backgroundColor: moduleMeta.surface,
                        color: moduleMeta.accent,
                        borderColor: 'transparent',
                        margin: 0
                      }}
                    >
                      {notification.module}
                    </Tag>
                  </div>

                  <div className="notifications-row-time-col">
                    <Text className="notifications-row-time">
                      {formatNotificationTime(notification.timestamp)}
                    </Text>
                  </div>

                  <div className="notifications-row-actions">
                    <Tooltip title={notification.isStarred ? 'Remove star' : 'Star notification'}>
                      <Button
                        type="text"
                        className={`notifications-row-star-inline ${notification.isStarred ? 'is-active' : ''}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleStar(notification.id);
                        }}
                        style={{
                          color: notification.isStarred ? '#faad14' : '#d9d9d9',
                        }}
                        icon={<FontAwesomeIcon icon={faStar} />}
                      />
                    </Tooltip>
                    
                    <Tooltip title={notification.isRead ? 'Mark as unread' : 'Mark as read'}>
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
                    <Tooltip title="Open record">
                      <Button
                        type="text"
                        icon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} />}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleOpenRecord(notification);
                        }}
                      />
                    </Tooltip>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
};

export default NotificationsPage;
