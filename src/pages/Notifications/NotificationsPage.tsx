import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Avatar,
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Input,
  Row,
  Select,
  Space,
  Switch,
  Tag,
  Typography
} from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUpRightFromSquare,
  faBolt,
  faCircleCheck,
  faGaugeHigh,
  faListCheck,
  faShieldHalved
} from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import dayjs, { Dayjs } from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import PageHeader from '../../components/PageHeader';
import { colors } from '../../styles/theme';
import './NotificationsPage.css';

dayjs.extend(isBetween);

const { RangePicker } = DatePicker;
const { Text, Title } = Typography;

type NotificationModule = 'Projects' | 'Checklists' | 'Milestones' | 'KPIs' | 'Other Alerts';
type NotificationTone = 'critical' | 'warning' | 'info' | 'success';
type NotificationDateRange = [Dayjs | null, Dayjs | null] | null;

interface NotificationItem {
  id: string;
  module: NotificationModule;
  event: string;
  title: string;
  description: string;
  reference: string;
  actor: string;
  owner: string;
  timestamp: string;
  timeLabel: string;
  isRead: boolean;
  tone: NotificationTone;
  path: string;
  automated: boolean;
}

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

const TONE_LABELS: Record<NotificationTone, string> = {
  critical: 'Critical',
  warning: 'Attention',
  info: 'Update',
  success: 'Completed'
};

const initialNotifications: NotificationItem[] = [
  {
    id: '1',
    module: 'Projects',
    event: 'Create Project',
    title: 'North Loop Fast Charging Hub created',
    description: 'The delivery pod was assigned and kickoff dates were added for the installation workflow.',
    reference: 'PROJ-NLFH-045',
    actor: 'Andrea Meuschke',
    owner: 'Installation Team',
    timestamp: dayjs().subtract(35, 'minute').toISOString(),
    timeLabel: '35 min ago',
    isRead: false,
    tone: 'info',
    path: '/installation/project/45',
    automated: false
  },
  {
    id: '2',
    module: 'Checklists',
    event: 'Checklist Assigned',
    title: 'Pre-site readiness checklist assigned',
    description: 'Civil works checklist moved to working and was assigned to the field execution squad.',
    reference: 'CHK-SITE-112',
    actor: 'System Bot',
    owner: 'Field Execution',
    timestamp: dayjs().subtract(2, 'hour').toISOString(),
    timeLabel: '2 hr ago',
    isRead: false,
    tone: 'info',
    path: '/work-management',
    automated: true
  },
  {
    id: '3',
    module: 'KPIs',
    event: 'KPI Delayed',
    title: 'Grid approval KPI is delayed',
    description: 'The DSO approval milestone missed its expected completion date and needs escalation.',
    reference: 'KPI-DSO-014',
    actor: 'System Bot',
    owner: 'Permitting Team',
    timestamp: dayjs().subtract(4, 'hour').toISOString(),
    timeLabel: '4 hr ago',
    isRead: false,
    tone: 'critical',
    path: '/alerts',
    automated: true
  },
  {
    id: '4',
    module: 'Other Alerts',
    event: 'DSO Days Left',
    title: 'Only 14 DSO days remain for Vienna West',
    description: 'Technical parameter approval is approaching the cut-off window and requires action this week.',
    reference: 'DSO-VIE-014',
    actor: 'System Bot',
    owner: 'Engineering',
    timestamp: dayjs().subtract(1, 'day').add(1, 'hour').toISOString(),
    timeLabel: 'Yesterday',
    isRead: false,
    tone: 'warning',
    path: '/alerts',
    automated: true
  },
  {
    id: '5',
    module: 'Milestones',
    event: 'Milestone Moved to Under Review',
    title: 'Utility trenching milestone moved to under review',
    description: 'Supporting photos and civil completion notes were submitted for final review.',
    reference: 'MIL-CIV-203',
    actor: 'John Doe',
    owner: 'Project Controls',
    timestamp: dayjs().subtract(1, 'day').subtract(3, 'hour').toISOString(),
    timeLabel: 'Yesterday',
    isRead: true,
    tone: 'success',
    path: '/installation/project/102',
    automated: false
  },
  {
    id: '6',
    module: 'Projects',
    event: 'FC Added',
    title: 'Forecast version 3 uploaded for Downtown Vienna',
    description: 'Finance added a new forecast with updated energization and revenue assumptions.',
    reference: 'FC-VIE-003',
    actor: 'Finance Ops',
    owner: 'Commercial Team',
    timestamp: dayjs().subtract(2, 'day').toISOString(),
    timeLabel: '2 days ago',
    isRead: true,
    tone: 'info',
    path: '/installation/project/102',
    automated: false
  },
  {
    id: '7',
    module: 'Other Alerts',
    event: 'Charger Warranty Expiration',
    title: 'Warranty expires for charger CP-12345 in 10 days',
    description: 'Service review is due before the warranty period ends for the network-operated unit.',
    reference: 'WAR-CP-12345',
    actor: 'Safety Monitor',
    owner: 'Service Team',
    timestamp: dayjs().subtract(3, 'day').toISOString(),
    timeLabel: '3 days ago',
    isRead: false,
    tone: 'critical',
    path: '/charging-stations/12345',
    automated: true
  },
  {
    id: '8',
    module: 'Checklists',
    event: 'Checklist Completed',
    title: 'Commissioning checklist completed for Site 18',
    description: 'All required handover documents were uploaded and the checklist closed successfully.',
    reference: 'CHK-COM-018',
    actor: 'Sarah Johnson',
    owner: 'Commissioning',
    timestamp: dayjs().subtract(5, 'day').toISOString(),
    timeLabel: '5 days ago',
    isRead: true,
    tone: 'success',
    path: '/work-details/SW001',
    automated: false
  }
];

const getInitials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [searchValue, setSearchValue] = useState('');
  const [selectedModule, setSelectedModule] = useState<'all' | NotificationModule>('all');
  const [selectedTone, setSelectedTone] = useState<'all' | NotificationTone>('all');
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [dateRange, setDateRange] = useState<NotificationDateRange>(null);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.isRead).length,
    [notifications]
  );

  const summaryCards = useMemo(
    () => [
      {
        key: 'total',
        label: 'Total notifications',
        value: notifications.length,
        hint: 'Across projects, work, milestones and alerts',
        accent: colors.primary.main
      },
      {
        key: 'unread',
        label: 'Unread',
        value: unreadCount,
        hint: 'Pending review in the notification inbox',
        accent: colors.semantic.info.main
      },
      {
        key: 'critical',
        label: 'Critical attention',
        value: notifications.filter((notification) => notification.tone === 'critical').length,
        hint: 'Escalations and expiring operational risks',
        accent: colors.semantic.error.main
      },
      {
        key: 'automated',
        label: 'Automated triggers',
        value: notifications.filter((notification) => notification.automated).length,
        hint: 'Generated from rules, KPIs and monitoring',
        accent: colors.semantic.success.main
      }
    ],
    [notifications, unreadCount]
  );

  const filteredNotifications = useMemo(() => {
    const normalizedSearch = searchValue.trim().toLowerCase();

    return notifications
      .filter((notification) => {
        const matchesSearch =
          normalizedSearch.length === 0 ||
          [
            notification.title,
            notification.description,
            notification.reference,
            notification.actor,
            notification.owner,
            notification.module,
            notification.event
          ]
            .join(' ')
            .toLowerCase()
            .includes(normalizedSearch);

        const matchesModule =
          selectedModule === 'all' || notification.module === selectedModule;
        const matchesTone = selectedTone === 'all' || notification.tone === selectedTone;
        const matchesUnread = onlyUnread ? !notification.isRead : true;

        const matchesDate =
          dateRange?.[0] && dateRange?.[1]
            ? dayjs(notification.timestamp).isBetween(dateRange[0], dateRange[1], 'day', '[]')
            : true;

        return matchesSearch && matchesModule && matchesTone && matchesUnread && matchesDate;
      })
      .sort((left, right) => dayjs(right.timestamp).valueOf() - dayjs(left.timestamp).valueOf());
  }, [dateRange, notifications, onlyUnread, searchValue, selectedModule, selectedTone]);

  const groupedNotifications = useMemo(() => {
    const groups: Record<string, NotificationItem[]> = {
      Today: [],
      Yesterday: [],
      'Earlier this week': [],
      Older: []
    };

    filteredNotifications.forEach((notification) => {
      const notificationDate = dayjs(notification.timestamp);

      if (notificationDate.isSame(dayjs(), 'day')) {
        groups.Today.push(notification);
      } else if (notificationDate.isSame(dayjs().subtract(1, 'day'), 'day')) {
        groups.Yesterday.push(notification);
      } else if (notificationDate.isAfter(dayjs().startOf('week'))) {
        groups['Earlier this week'].push(notification);
      } else {
        groups.Older.push(notification);
      }
    });

    return Object.entries(groups).filter(([, items]) => items.length > 0);
  }, [filteredNotifications]);

  const markAllAsRead = () => {
    setNotifications((currentNotifications) =>
      currentNotifications.map((notification) => ({ ...notification, isRead: true }))
    );
  };

  const updateReadState = (id: string, isRead: boolean) => {
    setNotifications((currentNotifications) =>
      currentNotifications.map((notification) =>
        notification.id === id ? { ...notification, isRead } : notification
      )
    );
  };

  const handleNotificationOpen = (notification: NotificationItem) => {
    if (!notification.isRead) {
      updateReadState(notification.id, true);
    }

    navigate(notification.path);
  };

  const clearFilters = () => {
    setSearchValue('');
    setSelectedModule('all');
    setSelectedTone('all');
    setOnlyUnread(false);
    setDateRange(null);
  };

  const activeFilterCount = [
    searchValue.trim().length > 0,
    selectedModule !== 'all',
    selectedTone !== 'all',
    onlyUnread,
    Boolean(dateRange?.[0] && dateRange?.[1])
  ].filter(Boolean).length;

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

      <Row gutter={[16, 16]} className="notifications-summary-row">
        {summaryCards.map((card) => (
          <Col xs={24} sm={12} xl={6} key={card.key}>
            <Card bordered={false} className="notifications-summary-card">
              <div
                className="notifications-summary-accent"
                style={{ backgroundColor: card.accent }}
              />
              <Text className="notifications-summary-label">{card.label}</Text>
              <Title level={3} className="notifications-summary-value">
                {card.value}
              </Title>
              <Text className="notifications-summary-hint">{card.hint}</Text>
            </Card>
          </Col>
        ))}
      </Row>

      <Card bordered={false} className="notifications-controls-card">
        <div className="notifications-controls">
          <Input
            allowClear
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            prefix={<SearchOutlined />}
            placeholder="Search notifications, references, actors or owners"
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

          <div className="notifications-unread-toggle">
            <Text className="notifications-unread-label">Unread only</Text>
            <Switch checked={onlyUnread} onChange={setOnlyUnread} />
          </div>

          <Button type="text" onClick={clearFilters} className="notifications-clear-button">
            Clear filters
          </Button>
        </div>

        <div className="notifications-controls-footer">
          <Text type="secondary">
            {filteredNotifications.length} notification{filteredNotifications.length === 1 ? '' : 's'}
            {activeFilterCount > 0 ? ` matched with ${activeFilterCount} active filter${activeFilterCount === 1 ? '' : 's'}` : ' in the inbox'}
          </Text>
        </div>
      </Card>

      <Card bordered={false} className="notifications-feed-card">
        <div className="notifications-feed-header">
          <div>
            <Title level={5} className="notifications-feed-title">
              Application notification activity
            </Title>
            <Text type="secondary">
              Project, checklist, milestone, KPI and alert updates aligned with the rest of the platform.
            </Text>
          </div>
          <Text className="notifications-feed-unread">
            {filteredNotifications.filter((notification) => !notification.isRead).length} unread in view
          </Text>
        </div>

        {groupedNotifications.length === 0 ? (
          <div className="notifications-empty-state">
            <Empty description="No notifications match the selected filters." />
          </div>
        ) : (
          groupedNotifications.map(([groupLabel, items]) => (
            <section key={groupLabel} className="notifications-group">
              <div className="notifications-group-label">{groupLabel}</div>

              <div className="notifications-group-list">
                {items.map((notification) => {
                  const moduleMeta = MODULE_META[notification.module];

                  return (
                    <article
                      key={notification.id}
                      className={`notifications-item ${notification.isRead ? 'is-read' : 'is-unread'}`}
                    >
                      <div className="notifications-item-leading">
                        <div className="notifications-item-avatar-wrap">
                          <Avatar
                            size={46}
                            style={{
                              backgroundColor: moduleMeta.surface,
                              color: moduleMeta.accent,
                              fontWeight: 600
                            }}
                          >
                            {getInitials(notification.actor)}
                          </Avatar>
                          <span
                            className="notifications-item-module-icon"
                            style={{
                              backgroundColor: moduleMeta.accent,
                              color: '#ffffff'
                            }}
                          >
                            <FontAwesomeIcon icon={moduleMeta.icon} />
                          </span>
                        </div>
                      </div>

                      <div className="notifications-item-body">
                        <div className="notifications-item-header">
                          <Space size={[8, 8]} wrap>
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
                            <Tag className={`notifications-tone-tag tone-${notification.tone}`}>
                              {TONE_LABELS[notification.tone]}
                            </Tag>
                            {!notification.isRead && (
                              <span className="notifications-new-pill">New</span>
                            )}
                          </Space>
                          <Text type="secondary" className="notifications-item-time">
                            {notification.timeLabel}
                          </Text>
                        </div>

                        <Title level={5} className="notifications-item-title">
                          {notification.title}
                        </Title>

                        <Text className="notifications-item-description">
                          {notification.description}
                        </Text>

                        <div className="notifications-item-meta">
                          <span>
                            <strong>Action:</strong> {notification.event}
                          </span>
                          <span>
                            <strong>Reference:</strong> {notification.reference}
                          </span>
                          <span>
                            <strong>Owner:</strong> {notification.owner}
                          </span>
                          <span>
                            <strong>Source:</strong>{' '}
                            {notification.automated ? 'Automated rule' : notification.actor}
                          </span>
                        </div>
                      </div>

                      <div className="notifications-item-actions">
                        <Button
                          type="link"
                          onClick={() => handleNotificationOpen(notification)}
                          className="notifications-link-button"
                        >
                          View details <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                        </Button>
                        <Button
                          type="text"
                          onClick={() => updateReadState(notification.id, !notification.isRead)}
                          className="notifications-mark-button"
                        >
                          {notification.isRead ? 'Mark unread' : 'Mark read'}
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </Card>
    </div>
  );
};

export default NotificationsPage;
