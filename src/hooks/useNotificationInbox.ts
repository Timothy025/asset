import { useSyncExternalStore } from 'react';
import dayjs from 'dayjs';
import type { NotificationAction, NotificationModule } from '../data/notificationCatalog';

export type NotificationTone = 'critical' | 'warning' | 'info' | 'success';

export interface NotificationInboxItem {
  id: string;
  module: NotificationModule;
  event: NotificationAction;
  title: string;
  description: string;
  reference: string;
  area: string;
  timestamp: string;
  isRead: boolean;
  isStarred: boolean;
  tone: NotificationTone;
  path: string;
}

const STORAGE_KEY = 'r-one-notification-inbox';

const seedNotifications: NotificationInboxItem[] = [
  {
    id: '1',
    module: 'Projects',
    event: 'Create Project',
    title: 'North Loop Fast Charging Hub created',
    description: 'The delivery pod was assigned and kickoff dates were added for the installation workflow.',
    reference: 'PROJ-NLFH-045',
    area: 'Installation',
    timestamp: dayjs().subtract(35, 'minute').toISOString(),
    isRead: false,
    isStarred: true,
    tone: 'info',
    path: '/installation/project/45'
  },
  {
    id: '2',
    module: 'Checklists',
    event: 'Checklist Assigned',
    title: 'Pre-site readiness checklist assigned',
    description: 'Civil works checklist moved to working and was assigned to the field execution squad.',
    reference: 'CHK-SITE-112',
    area: 'Field Execution',
    timestamp: dayjs().subtract(2, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'info',
    path: '/work-management'
  },
  {
    id: '3',
    module: 'KPIs',
    event: 'KPI Delayed',
    title: 'Grid approval KPI is delayed',
    description: 'The DSO approval milestone missed its expected completion date and needs escalation.',
    reference: 'KPI-DSO-014',
    area: 'Permitting',
    timestamp: dayjs().subtract(4, 'hour').toISOString(),
    isRead: false,
    isStarred: true,
    tone: 'critical',
    path: '/alerts'
  },
  {
    id: '4',
    module: 'Other Alerts',
    event: 'DSO Days Left',
    title: 'Only 14 DSO days remain for Vienna West',
    description: 'Technical parameter approval is approaching the cut-off window and requires action this week.',
    reference: 'DSO-VIE-014',
    area: 'Engineering',
    timestamp: dayjs().subtract(1, 'day').add(1, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'warning',
    path: '/alerts'
  },
  {
    id: '5',
    module: 'Milestones',
    event: 'Milestone Moved to Under Review',
    title: 'Utility trenching milestone moved to under review',
    description: 'Supporting photos and civil completion notes were submitted for final review.',
    reference: 'MIL-CIV-203',
    area: 'Project Controls',
    timestamp: dayjs().subtract(1, 'day').subtract(3, 'hour').toISOString(),
    isRead: true,
    isStarred: false,
    tone: 'success',
    path: '/installation/project/102'
  },
  {
    id: '6',
    module: 'Projects',
    event: 'FC Added',
    title: 'Forecast version 3 uploaded for Downtown Vienna',
    description: 'Finance added a new forecast with updated energization and revenue assumptions.',
    reference: 'FC-VIE-003',
    area: 'Commercial Planning',
    timestamp: dayjs().subtract(2, 'day').toISOString(),
    isRead: true,
    isStarred: true,
    tone: 'info',
    path: '/installation/project/102'
  },
  {
    id: '7',
    module: 'Other Alerts',
    event: 'Charger Warranty Expiration',
    title: 'Warranty expires for charger CP-12345 in 10 days',
    description: 'Service review is due before the warranty period ends for the network-operated unit.',
    reference: 'WAR-CP-12345',
    area: 'Service Operations',
    timestamp: dayjs().subtract(3, 'day').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'critical',
    path: '/charging-stations/12345'
  },
  {
    id: '8',
    module: 'Checklists',
    event: 'Checklist Completed',
    title: 'Commissioning checklist completed for Site 18',
    description: 'All required handover documents were uploaded and the checklist closed successfully.',
    reference: 'CHK-COM-018',
    area: 'Commissioning',
    timestamp: dayjs().subtract(5, 'day').toISOString(),
    isRead: true,
    isStarred: false,
    tone: 'success',
    path: '/work-details/SW001'
  }
];

const defaultNotifications = seedNotifications.map((notification) => ({ ...notification }));

let notificationStore: NotificationInboxItem[] | null = null;
const listeners = new Set<() => void>();

const normalizeNotification = (value: any): NotificationInboxItem => ({
  id: String(value.id),
  module: value.module,
  event: value.event,
  title: value.title ?? '',
  description: value.description ?? '',
  reference: value.reference ?? '',
  area: value.area ?? 'Operations',
  timestamp: value.timestamp ?? dayjs().toISOString(),
  isRead: Boolean(value.isRead),
  isStarred: Boolean(value.isStarred),
  tone: value.tone ?? 'info',
  path: value.path ?? '/notifications'
});

const readNotifications = (): NotificationInboxItem[] => {
  if (typeof window === 'undefined') {
    return defaultNotifications;
  }

  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);

    if (!storedValue) {
      return defaultNotifications;
    }

    const parsedValue = JSON.parse(storedValue);
    if (!Array.isArray(parsedValue)) {
      return defaultNotifications;
    }

    return parsedValue.map(normalizeNotification);
  } catch (error) {
    console.warn(`Failed to read notification inbox:`, error);
    return defaultNotifications;
  }
};

const writeNotifications = (notifications: NotificationInboxItem[]) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
};

const getSnapshot = () => {
  if (notificationStore === null) {
    notificationStore = readNotifications();
  }

  return notificationStore;
};

const emitChange = () => {
  listeners.forEach((listener) => listener());
};

const updateNotifications = (
  updater: (notifications: NotificationInboxItem[]) => NotificationInboxItem[]
) => {
  const nextNotifications = updater(getSnapshot().map((notification) => ({ ...notification })));
  notificationStore = nextNotifications;
  writeNotifications(nextNotifications);
  emitChange();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  if (typeof window === 'undefined') {
    return () => listeners.delete(listener);
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) {
      return;
    }

    notificationStore = readNotifications();
    emitChange();
  };

  window.addEventListener('storage', handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
};

export const formatNotificationTime = (timestamp: string) => {
  const notificationDate = dayjs(timestamp);
  const now = dayjs();
  const minutesDiff = now.diff(notificationDate, 'minute');

  if (minutesDiff < 60) {
    return `${Math.max(minutesDiff, 1)} min ago`;
  }

  const hoursDiff = now.diff(notificationDate, 'hour');

  if (hoursDiff < 24) {
    return `${hoursDiff} hr ago`;
  }

  if (notificationDate.isSame(now.subtract(1, 'day'), 'day')) {
    return 'Yesterday';
  }

  if (notificationDate.isSame(now, 'year')) {
    return notificationDate.format('DD MMM');
  }

  return notificationDate.format('DD MMM YYYY');
};

export const useNotificationInbox = () => {
  const notifications = useSyncExternalStore(subscribe, getSnapshot, () => defaultNotifications);

  const unreadCount = notifications.filter((notification) => !notification.isRead).length;
  const starredCount = notifications.filter((notification) => notification.isStarred).length;

  return {
    notifications,
    unreadCount,
    starredCount,
    markAllAsRead: () => {
      updateNotifications((currentNotifications) =>
        currentNotifications.map((notification) => ({ ...notification, isRead: true }))
      );
    },
    markAsRead: (id: string) => {
      updateNotifications((currentNotifications) =>
        currentNotifications.map((notification) =>
          notification.id === id ? { ...notification, isRead: true } : notification
        )
      );
    },
    toggleRead: (id: string) => {
      updateNotifications((currentNotifications) =>
        currentNotifications.map((notification) =>
          notification.id === id ? { ...notification, isRead: !notification.isRead } : notification
        )
      );
    },
    toggleStar: (id: string) => {
      updateNotifications((currentNotifications) =>
        currentNotifications.map((notification) =>
          notification.id === id
            ? { ...notification, isStarred: !notification.isStarred }
            : notification
        )
      );
    },
    deleteNotification: (id: string) => {
      updateNotifications((currentNotifications) =>
        currentNotifications.filter((notification) => notification.id !== id)
      );
    }
  };
};
