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

const notificationTitleAliases: Record<string, NotificationAction> = {
  'Create Project': 'Project has been created',
  'Project Baselined': 'Project has been baselined',
  'Project Scheduled Dates Edited': 'Project schedule has been updated',
  'Project Signature Date Added': 'Project signature date has been added',
  'Project Signature Date Edited': 'Project signature date has been updated',
  'Project Taken Live': 'Charger has been taken live',
  'Project Completed': 'Project has been completed',
  'FC Added': 'Project forecast deadline reached',
  'FC Edited': 'Project forecast deadline reached',
  'FC Reached Alert': 'Project forecast deadline reached',
  'FC Reached': 'Project forecast deadline reached',
  'Checklist Created': 'Checklist has been created',
  'Checklist Assigned': 'Checklist has been assigned',
  'Checklist Moved to Working': 'Checklist moved to working',
  'Checklist Moved to Under Review': 'Checklist moved to under review',
  'Checklist Completed': 'Checklist has been completed',
  'Comment Added': 'Comment has been added',
  'Milestone Assigned': 'Milestone has been assigned',
  'Milestone Moved to Working': 'Milestone moved to working',
  'Milestone Moved to Under Review': 'Milestone moved to under review',
  'Milestone Completed': 'Milestone has been completed',
  'KPI Not Started': 'KPI target reached but not started',
  'KPI Delayed': 'KPI target days exceeded',
  'KPI Completion': 'KPI has been completed',
  'DSO Days Left': 'DSO deadline reached',
  'Charger Warranty Expiration': 'Charger warranty expired'
};

const mapNotificationTitle = (value: unknown) => {
  if (typeof value !== 'string') {
    return '';
  }

  return notificationTitleAliases[value] ?? value;
};

const seedNotifications: NotificationInboxItem[] = [
  {
    id: 'cf-100',
    module: 'Custom Fields',
    event: 'Estimated Time of Arrival',
    title: '"Estimated Time of Arrival" Date Updated',
    description: 'Project "gavirate parcheggio lido" charger field "Estimated Time of Arrival" has been updated by "System Administrator" from "26 Sep 2026" to "28 Sep 2026".',
    reference: 'CHG-1234',
    area: 'Installation',
    timestamp: dayjs().subtract(10, 'minute').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'info',
    path: '/installation'
  },
  {
    id: 'cf-101',
    module: 'Custom Fields',
    event: 'Installation Date',
    title: '"Installation Date" Date Updated',
    description: 'Project "gavirate parcheggio lido" charger field "Installation Date" has been updated by "System Administrator" from "30 Sep 2026" to "29 Sep 2026".',
    reference: 'PROJ-DVR-102',
    area: 'Project Controls',
    timestamp: dayjs().subtract(2, 'hour').toISOString(),
    isRead: true,
    isStarred: true,
    tone: 'success',
    path: '/installation/project/102'
  },
  {
    id: '1',
    module: 'Projects',
    event: 'Project has been created',
    title: 'Project has been created',
    description: 'New project "North Loop Fast Charging Hub" has been created.',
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
    module: 'Projects',
    event: 'Project has been baselined',
    title: 'Project has been baselined',
    description: 'Project "Downtown Vienna Rollout" has been baselined.',
    reference: 'PROJ-DVR-102',
    area: 'Project Controls',
    timestamp: dayjs().subtract(55, 'minute').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'success',
    path: '/installation/project/102'
  },
  {
    id: '3',
    module: 'Projects',
    event: 'Project schedule has been updated',
    title: 'Project schedule has been updated',
    description: 'Project schedule updated from "12 Mar 2026 - 28 May 2026" to "15 Mar 2026 - 31 May 2026" for project "Vienna West Hub".',
    reference: 'PROJ-VWH-078',
    area: 'Planning',
    timestamp: dayjs().subtract(1, 'hour').toISOString(),
    isRead: false,
    isStarred: true,
    tone: 'warning',
    path: '/installation/project/78'
  },
  {
    id: '4',
    module: 'Projects',
    event: 'Project signature date has been added',
    title: 'Project signature date has been added',
    description: 'Signature date "22 Mar 2026" has been added for project "Downtown Vienna Rollout".',
    reference: 'PROJ-DVR-102',
    area: 'Commercial Planning',
    timestamp: dayjs().subtract(2, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'info',
    path: '/installation/project/102'
  },
  {
    id: '5',
    module: 'Projects',
    event: 'Project signature date has been updated',
    title: 'Project signature date has been updated',
    description: 'Project signature date updated from "20 Mar 2026" to "24 Mar 2026" for project "North Loop Fast Charging Hub".',
    reference: 'PROJ-NLFH-045',
    area: 'Commercial Planning',
    timestamp: dayjs().subtract(3, 'hour').toISOString(),
    isRead: true,
    isStarred: false,
    tone: 'info',
    path: '/installation/project/45'
  },
  {
    id: '6',
    module: 'Projects',
    event: 'Charger has been taken live',
    title: 'Charger has been taken live',
    description: 'Charger "CP-4412 - SN-90018" in project "Vienna West Hub" has been taken live.',
    reference: 'CP-4412',
    area: 'Commissioning',
    timestamp: dayjs().subtract(4, 'hour').toISOString(),
    isRead: false,
    isStarred: true,
    tone: 'success',
    path: '/charging-stations/4412'
  },
  {
    id: '7',
    module: 'Projects',
    event: 'Project has been completed',
    title: 'Project has been completed',
    description: 'Project "Project Atlas North" has been completed.',
    reference: 'PROJ-ATN-014',
    area: 'Installation',
    timestamp: dayjs().subtract(6, 'hour').toISOString(),
    isRead: true,
    isStarred: false,
    tone: 'success',
    path: '/installation/project/14'
  },
  {
    id: '8',
    module: 'Projects',
    event: 'Project forecast deadline reached',
    title: 'Project forecast deadline reached',
    description: 'Project "Downtown Vienna Rollout" has reached its forecast for "Grid Energization".',
    reference: 'FC-VIE-003',
    area: 'Commercial Planning',
    timestamp: dayjs().subtract(8, 'hour').toISOString(),
    isRead: true,
    isStarred: true,
    tone: 'warning',
    path: '/installation/project/102'
  },
  {
    id: '9',
    module: 'Projects',
    event: 'Project end date approaching',
    title: 'Project end date approaching',
    description: 'Project "Vienna West Hub" scheduled end date is approaching.',
    reference: 'PROJ-VWH-078',
    area: 'Planning',
    timestamp: dayjs().subtract(10, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'warning',
    path: '/installation/project/78'
  },
  {
    id: '10',
    module: 'Checklists',
    event: 'Checklist has been created',
    title: 'Checklist has been created',
    description: 'Checklist "Site survey readiness" has been created in project "Vienna West Hub".',
    reference: 'CHK-SITE-101',
    area: 'Field Execution',
    timestamp: dayjs().subtract(12, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'info',
    path: '/reactive-maintenance'
  },
  {
    id: '11',
    module: 'Checklists',
    event: 'Checklist has been assigned',
    title: 'Checklist has been assigned',
    description: 'Checklist "Pre-site readiness" has been assigned to "Andrea Meuschke" in project "Vienna West Hub".',
    reference: 'CHK-SITE-112',
    area: 'Field Execution',
    timestamp: dayjs().subtract(14, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'info',
    path: '/reactive-maintenance'
  },
  {
    id: '12',
    module: 'Checklists',
    event: 'Checklist moved to working',
    title: 'Checklist moved to working',
    description: 'Checklist "Cable trench inspection" status changed from "Assigned" to "Working" in project "North Loop Fast Charging Hub".',
    reference: 'CHK-CIV-145',
    area: 'Civil Works',
    timestamp: dayjs().subtract(16, 'hour').toISOString(),
    isRead: false,
    isStarred: true,
    tone: 'info',
    path: '/reactive-maintenance'
  },
  {
    id: '13',
    module: 'Checklists',
    event: 'Checklist moved to under review',
    title: 'Checklist moved to under review',
    description: 'Checklist "Commissioning handover" moved to Under Review in project "Site 18 Hub".',
    reference: 'CHK-COM-204',
    area: 'Commissioning',
    timestamp: dayjs().subtract(18, 'hour').toISOString(),
    isRead: true,
    isStarred: false,
    tone: 'info',
    path: '/work-details/SW001'
  },
  {
    id: '14',
    module: 'Checklists',
    event: 'Checklist has been completed',
    title: 'Checklist has been completed',
    description: 'Checklist "Commissioning Site 18" has been completed in project "Site 18 Hub".',
    reference: 'CHK-COM-018',
    area: 'Commissioning',
    timestamp: dayjs().subtract(1, 'day').toISOString(),
    isRead: true,
    isStarred: false,
    tone: 'success',
    path: '/work-details/SW001'
  },
  {
    id: '15',
    module: 'Checklists',
    event: 'Checklist deadline approaching',
    title: 'Checklist deadline approaching',
    description: 'Checklist "Transformer verification" scheduled end date is approaching in project "Project Atlas North".',
    reference: 'CHK-TRF-021',
    area: 'Electrical',
    timestamp: dayjs().subtract(1, 'day').add(2, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'warning',
    path: '/reactive-maintenance'
  },
  {
    id: '16',
    module: 'Checklists',
    event: 'Checklist not started near schedule start',
    title: 'Checklist not started near schedule start',
    description: 'Checklist "Permit package review" has not moved to Working though its scheduled start date is near in project "Downtown Vienna Rollout".',
    reference: 'CHK-PER-066',
    area: 'Permitting',
    timestamp: dayjs().subtract(1, 'day').add(4, 'hour').toISOString(),
    isRead: false,
    isStarred: true,
    tone: 'warning',
    path: '/reactive-maintenance'
  },
  {
    id: '17',
    module: 'Milestones',
    event: 'Milestone has been assigned',
    title: 'Milestone has been assigned',
    description: 'Milestone "Civil handover" has been assigned to "Lukas Weber" in project "Vienna West Hub".',
    reference: 'MIL-CIV-110',
    area: 'Project Controls',
    timestamp: dayjs().subtract(1, 'day').add(6, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'info',
    path: '/installation/project/78'
  },
  {
    id: '18',
    module: 'Milestones',
    event: 'Milestone moved to working',
    title: 'Milestone moved to working',
    description: 'Milestone "Utility trenching" status changed from "Assigned" to "Working" in project "Project Vienna 102".',
    reference: 'MIL-CIV-203',
    area: 'Project Controls',
    timestamp: dayjs().subtract(1, 'day').add(8, 'hour').toISOString(),
    isRead: true,
    isStarred: false,
    tone: 'info',
    path: '/installation/project/102'
  },
  {
    id: '19',
    module: 'Milestones',
    event: 'Milestone moved to under review',
    title: 'Milestone moved to under review',
    description: 'Milestone "Grid energization" moved to Under Review in project "Project Vienna 102".',
    reference: 'MIL-GRD-304',
    area: 'Project Controls',
    timestamp: dayjs().subtract(1, 'day').add(10, 'hour').toISOString(),
    isRead: true,
    isStarred: false,
    tone: 'info',
    path: '/installation/project/102'
  },
  {
    id: '20',
    module: 'Milestones',
    event: 'Milestone has been completed',
    title: 'Milestone has been completed',
    description: 'Milestone "Foundation pour" has been completed in project "North Loop Fast Charging Hub".',
    reference: 'MIL-FDN-033',
    area: 'Civil Works',
    timestamp: dayjs().subtract(2, 'day').add(1, 'hour').toISOString(),
    isRead: true,
    isStarred: true,
    tone: 'success',
    path: '/installation/project/45'
  },
  {
    id: '21',
    module: 'Milestones',
    event: 'Milestone deadline approaching',
    title: 'Milestone deadline approaching',
    description: 'Milestone "DSO acceptance" scheduled end date is approaching in project "Downtown Vienna Rollout".',
    reference: 'MIL-DSO-402',
    area: 'Permitting',
    timestamp: dayjs().subtract(2, 'day').add(3, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'warning',
    path: '/installation/project/102'
  },
  {
    id: '22',
    module: 'Milestones',
    event: 'Milestone not started near schedule start',
    title: 'Milestone not started near schedule start',
    description: 'Milestone "Cable laying" has not moved to Working though its scheduled start date is near in project "Project Atlas North".',
    reference: 'MIL-CBL-122',
    area: 'Construction',
    timestamp: dayjs().subtract(2, 'day').add(5, 'hour').toISOString(),
    isRead: false,
    isStarred: true,
    tone: 'warning',
    path: '/installation/project/14'
  },
  {
    id: '23',
    module: 'KPIs',
    event: 'KPI target reached but not started',
    title: 'KPI target reached but not started',
    description: 'KPI "Permit Approval" in project "Project Atlas North" target days has been reached but status is still Not Started.',
    reference: 'KPI-PER-019',
    area: 'Permitting',
    timestamp: dayjs().subtract(2, 'day').add(7, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'warning',
    path: '/alerts'
  },
  {
    id: '24',
    module: 'KPIs',
    event: 'KPI target days exceeded',
    title: 'KPI target days exceeded',
    description: 'KPI "Grid Approval" in project "Downtown Vienna Rollout" target days has been exceeded.',
    reference: 'KPI-DSO-014',
    area: 'Permitting',
    timestamp: dayjs().subtract(3, 'day').toISOString(),
    isRead: false,
    isStarred: true,
    tone: 'critical',
    path: '/alerts'
  },
  {
    id: '25',
    module: 'KPIs',
    event: 'KPI has been completed',
    title: 'KPI has been completed',
    description: 'KPI "Utility Approval" has been completed in project "Vienna West Hub".',
    reference: 'KPI-UTL-088',
    area: 'Utility Coordination',
    timestamp: dayjs().subtract(3, 'day').add(4, 'hour').toISOString(),
    isRead: true,
    isStarred: false,
    tone: 'success',
    path: '/alerts'
  },
  {
    id: '26',
    module: 'Other Alerts',
    event: 'DSO deadline reached',
    title: 'DSO deadline reached',
    description: 'DSO deadline for status "DSO Approval" reached for project "Vienna West Hub".',
    reference: 'DSO-VIE-014',
    area: 'Engineering',
    timestamp: dayjs().subtract(4, 'day').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'warning',
    path: '/alerts'
  },
  {
    id: '27',
    module: 'Other Alerts',
    event: 'Charger warranty expired',
    title: 'Charger warranty expired',
    description: 'Charger "CP-12345 - SN-90021" warranty has expired.',
    reference: 'WAR-CP-12345',
    area: 'Service Operations',
    timestamp: dayjs().subtract(5, 'day').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'critical',
    path: '/charging-stations/12345'
  },
  {
    id: '28',
    module: 'Checklists',
    event: 'Comment has been added',
    title: 'Comment has been added',
    description: 'New comment has been added to "Site survey readiness" in project "Vienna West Hub".',
    reference: 'CHK-CMT-101',
    area: 'Field Execution',
    timestamp: dayjs().subtract(11, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'info',
    path: '/reactive-maintenance'
  },
  {
    id: '29',
    module: 'Milestones',
    event: 'Comment has been added',
    title: 'Comment has been added',
    description: 'New comment has been added to "Grid energization" in project "Project Vienna 102".',
    reference: 'MIL-CMT-304',
    area: 'Project Controls',
    timestamp: dayjs().subtract(1, 'day').add(9, 'hour').toISOString(),
    isRead: false,
    isStarred: true,
    tone: 'info',
    path: '/installation/project/102'
  },
  {
    id: '100',
    module: 'Checklists',
    event: 'Checklist moved to accepted status',
    title: 'Checklist moved to accepted status',
    description: 'Checklist "Annual Maintenance Check" has been accepted.',
    reference: 'CHK-ACC-001',
    area: 'Quality Assurance',
    timestamp: dayjs().subtract(1, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'success',
    path: '/reactive-maintenance'
  },
  {
    id: '101',
    module: 'Milestones',
    event: 'Milestone moved to accepted status',
    title: 'Milestone moved to accepted status',
    description: 'Milestone "Site Energization" has been formally accepted by the grid operator.',
    reference: 'MIL-ACC-002',
    area: 'Project Controls',
    timestamp: dayjs().subtract(2, 'hour').toISOString(),
    isRead: false,
    isStarred: true,
    tone: 'success',
    path: '/installation/project/102'
  },
  {
    id: '102',
    module: 'Preventive Maintenance',
    event: 'Preventive Maintenance has been accepted',
    title: 'Preventive Maintenance has been accepted',
    description: 'Preventive Maintenance work for "Shell Recharge" has been accepted.',
    reference: 'PM-ACC-003',
    area: 'Service Operations',
    timestamp: dayjs().subtract(3, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'success',
    path: '/preventive-maintenance'
  },
  {
    id: '103',
    module: 'Reactive Maintenance',
    event: 'Work has been accepted',
    title: 'Work has been accepted',
    description: 'Reactive Maintenance work order "Fix Connector" has been accepted by the assigned technician.',
    reference: 'RM-ACC-004',
    area: 'Field Execution',
    timestamp: dayjs().subtract(4, 'hour').toISOString(),
    isRead: true,
    isStarred: false,
    tone: 'success',
    path: '/reactive-maintenance'
  },
  {
    id: '104',
    module: 'Preventive Maintenance',
    event: 'Preventive Maintenance has been rejected',
    title: 'Preventive Maintenance has been rejected',
    description: 'PM work for "Delta Fast Charger - Station 4" has been rejected by technician.',
    reference: 'PM-REJ-005',
    area: 'Service Operations',
    timestamp: dayjs().subtract(5, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'critical',
    path: '/preventive-maintenance'
  },
  {
    id: '105',
    module: 'Reactive Maintenance',
    event: 'Work has been rejected',
    title: 'Work has been rejected',
    description: 'Reactive work "Fix Cable Holster" has been rejected by technician.',
    reference: 'RM-REJ-006',
    area: 'Field Execution',
    timestamp: dayjs().subtract(6, 'hour').toISOString(),
    isRead: false,
    isStarred: false,
    tone: 'critical',
    path: '/reactive-maintenance'
  }
];

const defaultNotifications = seedNotifications.map((notification) => ({ ...notification }));
const defaultNotificationMap = new Map(
  defaultNotifications.map((notification) => [notification.id, notification])
);

let notificationStore: NotificationInboxItem[] | null = null;
const listeners = new Set<() => void>();

const normalizeNotification = (value: any): NotificationInboxItem => {
  const id = String(value.id);
  const defaultNotification = defaultNotificationMap.get(id);
  const event = (
    defaultNotification?.event ??
    mapNotificationTitle(value.event ?? value.title)
  ) as NotificationAction;
  const title =
    defaultNotification?.title ??
    mapNotificationTitle(value.title ?? value.event) ??
    event;

  return {
    id,
    module: defaultNotification?.module ?? value.module,
    event,
    title,
    description: defaultNotification?.description ?? value.description ?? '',
    reference: defaultNotification?.reference ?? value.reference ?? '',
    area: defaultNotification?.area ?? value.area ?? 'Operations',
    timestamp: value.timestamp ?? defaultNotification?.timestamp ?? dayjs().toISOString(),
    isRead: Boolean(value.isRead),
    isStarred: Boolean(value.isStarred),
    tone: value.tone ?? defaultNotification?.tone ?? 'info',
    path: defaultNotification?.path ?? value.path ?? '/notifications'
  };
};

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

    let hasFixedCustomFields = false;
    const sanitizedParsedValue = parsedValue.map((item: any, index: number) => {
      // Check if this item is the custom field ETA notification
      const isCustomFieldEta =
        item.id === 'cf-100' ||
        (item.module === 'Custom Fields' && item.event === 'Estimated Time of Arrival') ||
        item.title?.toLowerCase().includes('estimated time of arrival') ||
        item.description?.toLowerCase().includes('estimated time of arrival');

      // Check if this item is the custom field Installation Date notification
      const isCustomFieldInstall =
        item.id === 'cf-101' ||
        (item.module === 'Custom Fields' && item.event === 'Installation Date') ||
        item.title?.toLowerCase().includes('installation date') ||
        item.description?.toLowerCase().includes('installation date');

      // Detect if index 0 or index 1 was corrupted from Custom Fields into duplicate Checklist/Milestone accepted
      const isCorruptedIndex0 =
        index === 0 &&
        (item.id === '100' || item.event === 'Checklist moved to accepted status') &&
        parsedValue.some((other: any, i: number) => i > 0 && (other.id === '100' || other.event === 'Checklist moved to accepted status'));

      const isCorruptedIndex1 =
        index === 1 &&
        (item.id === '101' || item.event === 'Milestone moved to accepted status') &&
        parsedValue.some((other: any, i: number) => i > 1 && (other.id === '101' || other.event === 'Milestone moved to accepted status'));

      if (isCustomFieldEta || isCorruptedIndex0) {
        hasFixedCustomFields = true;
        const defaultCf = defaultNotificationMap.get('cf-100');
        return {
          ...(defaultCf ?? {}),
          ...item,
          id: 'cf-100',
          module: 'Custom Fields',
          event: 'Estimated Time of Arrival',
          title: defaultCf?.title ?? '"Estimated Time of Arrival" Date Updated',
          description: defaultCf?.description ?? item.description
        };
      }

      if (isCustomFieldInstall || isCorruptedIndex1) {
        hasFixedCustomFields = true;
        const defaultCf = defaultNotificationMap.get('cf-101');
        return {
          ...(defaultCf ?? {}),
          ...item,
          id: 'cf-101',
          module: 'Custom Fields',
          event: 'Installation Date',
          title: defaultCf?.title ?? '"Installation Date" Date Updated',
          description: defaultCf?.description ?? item.description
        };
      }

      return item;
    });

    const normalizedStoredNotifications = sanitizedParsedValue.map(normalizeNotification);
    const storedNotificationIds = new Set(
      normalizedStoredNotifications.map((notification) => notification.id)
    );
    const missingDefaultNotifications = defaultNotifications.filter(
      (notification) => !storedNotificationIds.has(notification.id)
    );

    const mergedNotifications = [...normalizedStoredNotifications, ...missingDefaultNotifications];

    if (hasFixedCustomFields || missingDefaultNotifications.length > 0) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedNotifications));
    }

    return mergedNotifications;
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
  if (!notificationDate.isValid()) {
    return '--';
  }
  return notificationDate.format('DD MMM YYYY, hh:mm A');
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
