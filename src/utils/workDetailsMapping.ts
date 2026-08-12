import dayjs from 'dayjs';
import { WorkDetailsData } from '../pages/WorkDetails/WorkDetailsPage';

type ServiceWorkStage = 'unassigned' | 'assigned' | 'working' | 'in-review' | 'completed';

interface ServiceWorkLike {
  workId: string;
  title: string;
  description: string;
  template: string;
  stage: ServiceWorkStage;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  owner: string;
  members: string[];
  scheduledDate: string;
  createdDate: string;
  location: string;
  progress: number;
  estimatedHours: number;
  actualHours: number;
  createdBy: string;
  assignedBy: string;
  assignee?: string;
  lead?: string;
  createdAt?: string;
  updatedAt?: string;
  attachments?: WorkDetailsData['attachments'];
  activities?: WorkDetailsData['activities'];
}

const stageToStatus: Record<ServiceWorkStage, WorkDetailsData['status']> = {
  unassigned: 'Unassigned',
  assigned: 'Assigned',
  working: 'Working',
  'in-review': 'Working',
  completed: 'Completed',
};

const priorityMap: Record<ServiceWorkLike['priority'], WorkDetailsData['priority']> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Critical',
};

function calculateWorkAge(createdDate: string): string {
  const days = dayjs().diff(dayjs(createdDate), 'day');
  if (days <= 0) return 'Today';
  if (days === 1) return '1 day';
  return `${days} days`;
}

function buildDefaultActivities(work: ServiceWorkLike): WorkDetailsData['activities'] {
  const createdTimestamp = work.createdAt || work.createdDate;
  const updatedTimestamp = work.updatedAt || work.createdAt || work.createdDate;
  const status = stageToStatus[work.stage] || 'Unassigned';

  const activities: WorkDetailsData['activities'] = [
    {
      id: `${work.workId}-created`,
      type: 'work_created',
      description: `Work created: ${work.title}`,
      user: work.createdBy || 'System',
      timestamp: createdTimestamp,
    },
  ];

  if (work.stage !== 'unassigned') {
    activities.push({
      id: `${work.workId}-assigned`,
      type: 'status_changed',
      description: `Changed to ${status} for team`,
      user: work.assignedBy || 'System',
      timestamp: updatedTimestamp,
    });
  }

  return activities;
}

export function serviceWorkToWorkDetailsData(work: ServiceWorkLike): WorkDetailsData {
  const locationParts = work.location.split(' - ');

  return {
    workId: work.workId,
    title: work.title,
    description: work.description,
    template: work.template,
    status: stageToStatus[work.stage] || 'Unassigned',
    priority: priorityMap[work.priority] || 'Medium',
    owner: work.owner || work.assignee || work.lead || '',
    members: work.members || [],
    scheduledDate: work.scheduledDate,
    createdDate: work.createdDate,
    location: work.location,
    progress: work.progress,
    estimatedHours: work.estimatedHours,
    actualHours: work.actualHours,
    attachments: work.attachments || [],
    checklist: [],
    activities: work.activities?.length ? work.activities : buildDefaultActivities(work),
    sla: 'NA',
    workAge: calculateWorkAge(work.createdDate),
    createdBy: work.createdBy,
    assignedBy: work.assignedBy,
    stationName: locationParts[0] || work.location,
    chargePoint: locationParts[1] || '-',
    stationContact: 'Not Available',
    slaDetails: 'N/A',
  };
}
