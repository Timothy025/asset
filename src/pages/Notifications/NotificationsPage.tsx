import React, { useMemo, useState } from 'react';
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
  Typography
} from 'antd';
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
  faStar,
  faTrashCan
} from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import dayjs, { Dayjs } from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import PageHeader from '../../components/PageHeader';
import {
  getNotificationCatalogItem,
  notificationActions,
  type NotificationAction,
  type NotificationModule
} from '../../data/notificationCatalog';
import {
  formatNotificationTime,
  useNotificationInbox,
  type NotificationTone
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
    accent: colors.semantic.success.main,
    surface: colors.semantic.success.light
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
    toggleStar,
    deleteNotification
  } = useNotificationInbox();

  const [searchValue, setSearchValue] = useState('');
  const [selectedModule, setSelectedModule] = useState<'all' | NotificationModule>('all');
  const [selectedAction, setSelectedAction] = useState<'all' | NotificationAction>('all');
  const [selectedTone, setSelectedTone] = useState<'all' | NotificationTone>('all');
  const [selectedView, setSelectedView] = useState<InboxView>('all');
  const [dateRange, setDateRange] = useState<NotificationDateRange>(null);

  const filteredNotifications = useMemo(() => {
    const normalizedSearch = searchValue.trim().toLowerCase();

    return notifications
      .filter((notification) => {
        const notificationType = getNotificationCatalogItem(notification.event);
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

        const matchesModule =
          selectedModule === 'all' || notification.module === selectedModule;
        const matchesAction =
          selectedAction === 'all' || notification.event === selectedAction;
        const matchesTone =
          selectedTone === 'all' || notification.tone === selectedTone;
        const matchesView =
          selectedView === 'all' ||
          (selectedView === 'unread' && !notification.isRead) ||
          (selectedView === 'starred' && notification.isStarred);
        const matchesDate =
          dateRange?.[0] && dateRange?.[1]
            ? dayjs(notification.timestamp).isBetween(dateRange[0], dateRange[1], 'day', '[]')
            : true;

        return matchesSearch && matchesModule && matchesAction && matchesTone && matchesView && matchesDate;
      })
      .sort((left, right) => dayjs(right.timestamp).valueOf() - dayjs(left.timestamp).valueOf());
  }, [
    dateRange,
    notifications,
    searchValue,
    selectedAction,
    selectedModule,
    selectedTone,
    selectedView
  ]);

  const activeFilterCount = [
    searchValue.trim().length > 0,
    selectedModule !== 'all',
    selectedAction !== 'all',
    selectedTone !== 'all',
    selectedView !== 'all',
    Boolean(dateRange?.[0] && dateRange?.[1])
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSearchValue('');
    setSelectedModule('all');
    setSelectedAction('all');
    setSelectedTone('all');
    setSelectedView('all');
    setDateRange(null);
  };

  const handleDelete = (id: string) => {
    deleteNotification(id);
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
      >
        <Button
          type="default"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          Mark all as read
        </Button>
      </PageHeader>

      <Card bordered={false} className="notifications-toolbar-card">
        <div className="notifications-toolbar-top">
          <div className="notifications-inbox-tabs">
            <button
              type="button"
              className={`notifications-tab-button ${selectedView === 'all' ? 'is-active' : ''}`}
              onClick={() => setSelectedView('all')}
            >
              Inbox
              <span>{notifications.length}</span>
            </button>
            <button
              type="button"
              className={`notifications-tab-button ${selectedView === 'unread' ? 'is-active' : ''}`}
              onClick={() => setSelectedView('unread')}
            >
              Unread
              <span>{unreadCount}</span>
            </button>
            <button
              type="button"
              className={`notifications-tab-button ${selectedView === 'starred' ? 'is-active' : ''}`}
              onClick={() => setSelectedView('starred')}
            >
              Starred
              <span>{starredCount}</span>
            </button>
          </div>

          <Text type="secondary">
            {filteredNotifications.length} alert{filteredNotifications.length === 1 ? '' : 's'}
            {activeFilterCount > 0 ? ` with ${activeFilterCount} active filter${activeFilterCount === 1 ? '' : 's'}` : ''}
          </Text>
        </div>

        <div className="notifications-controls">
          <Input
            allowClear
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            prefix={<FontAwesomeIcon icon={faMagnifyingGlass} />}
            placeholder="Search alerts, references, types or areas"
            className="notifications-search"
          />

          <Select
            value={selectedModule}
            onChange={setSelectedModule}
            className="notifications-select"
            options={[
              { value: 'all', label: 'All modules' },
              ...Object.keys(MODULE_META).map((module) => ({
                value: module,
                label: module
              }))
            ]}
          />

          <Select
            showSearch
            optionFilterProp="label"
            value={selectedAction}
            onChange={setSelectedAction}
            className="notifications-type-select"
            options={[
              { value: 'all', label: 'All types' },
              ...notificationActions.map((action) => ({
                value: action,
                label: action
              }))
            ]}
          />

          <Select
            value={selectedTone}
            onChange={setSelectedTone}
            className="notifications-select"
            options={[
              { value: 'all', label: 'All priorities' },
              { value: 'critical', label: 'Critical' },
              { value: 'warning', label: 'Attention' },
              { value: 'info', label: 'Updates' },
              { value: 'success', label: 'Completed' }
            ]}
          />

          <RangePicker
            value={dateRange}
            onChange={setDateRange}
            className="notifications-range"
          />

          <Button type="text" onClick={clearFilters} className="notifications-clear-button">
            Clear filters
          </Button>
        </div>
      </Card>

      <Card bordered={false} className="notifications-list-card">
        <div className="notifications-list-header">
          <div>
            <Title level={5} className="notifications-list-title">
              Alert inbox
            </Title>
            <Text type="secondary">High-level mail style list with quick actions for each alert.</Text>
          </div>
        </div>

        <div className="notifications-list-body">
          {filteredNotifications.length === 0 ? (
            <div className="notifications-empty-state">
              <Empty description="No notifications match the selected filters." />
            </div>
          ) : (
            filteredNotifications.map((notification) => {
              const moduleMeta = MODULE_META[notification.module];
              const notificationType = getNotificationCatalogItem(notification.event);

              return (
                <article
                  key={notification.id}
                  className={`notifications-row ${notification.isRead ? 'is-read' : 'is-unread'}`}
                  onClick={() => handleOpenRecord(notification)}
                >
                  <button
                    type="button"
                    className={`notifications-row-star ${notification.isStarred ? 'is-active' : ''}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleStar(notification.id);
                    }}
                    aria-label={notification.isStarred ? 'Remove star' : 'Star notification'}
                  >
                    <FontAwesomeIcon icon={faStar} />
                  </button>

                  <div className="notifications-row-main">
                    <div className="notifications-row-topline">
                      <div className="notifications-row-title-wrap">
                        <span
                          className="notifications-row-module-icon"
                          style={{
                            backgroundColor: moduleMeta.surface,
                            color: moduleMeta.accent
                          }}
                        >
                          <FontAwesomeIcon icon={moduleMeta.icon} />
                        </span>
                        <div className="notifications-row-copy">
                          <Title level={5} className="notifications-row-title">
                            {notification.title}
                          </Title>
                          <Text className="notifications-row-snippet">
                            {notification.description}
                          </Text>
                        </div>
                      </div>

                      <Text className="notifications-row-time">
                        {formatNotificationTime(notification.timestamp)}
                      </Text>
                    </div>

                    <div className="notifications-row-meta">
                      <Tag
                        className="notifications-module-tag"
                        style={{
                          backgroundColor: moduleMeta.surface,
                          color: moduleMeta.accent,
                          borderColor: 'transparent'
                        }}
                      >
                        {notification.module}
                      </Tag>
                      <span>{notification.event}</span>
                      <span>{notification.reference}</span>
                      <span>{notification.area}</span>
                      {notificationType && <span>{notificationType.notes}</span>}
                      {!notification.isRead && <span className="notifications-row-dot" />}
                    </div>
                  </div>

                  <div className="notifications-row-actions">
                    <Tooltip title={notification.isRead ? 'Mark unread' : 'Mark read'}>
                      <Button
                        type="text"
                        icon={
                          <FontAwesomeIcon
                            icon={notification.isRead ? faEnvelope : faEnvelopeOpen}
                          />
                        }
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleRead(notification.id);
                        }}
                      />
                    </Tooltip>
                    <Tooltip title="Delete">
                      <Button
                        type="text"
                        icon={<FontAwesomeIcon icon={faTrashCan} />}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleDelete(notification.id);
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
