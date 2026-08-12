import React, { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { WorkChecklistGroup } from '../../utils/templateChecklistGroups';
import WorkDetailsContent from './WorkDetailsContent';
import './WorkDetailsPage.css';

// Work Details Interfaces
export type WorkStage = 'unassigned' | 'assigned' | 'working' | 'in-review' | 'completed';

export interface Task {
  key: string;
  id: string;
  title: string;
  description: string;
  stage: WorkStage;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'not-started' | 'in-progress' | 'completed' | 'delayed';
  assignee: string;
  dueDate: string;
  estimatedHours: number;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  actualHours?: number;
  progress: number;
  dependencies?: string[];
  tags?: string[];
  attachments?: Attachment[];
  checklist?: ChecklistItem[];
  activities?: Activity[];
}

export interface WorkDetailsData {
  workId: string;
  title: string;
  description: string;
  template: string;
  status: 'Unassigned' | 'Assigned' | 'Working' | 'Completed';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  owner: string;
  members: string[];
  scheduledDate: string;
  createdDate: string;
  location: string;
  progress: number;
  estimatedHours: number;
  actualHours: number;
  attachments: Attachment[];
  checklist: ChecklistItem[];
  checklistGroups?: WorkChecklistGroup[];
  activities: Activity[];
  isLive?: boolean;
  liveFromDate?: string;
  avgEnergySold?: number;
  fcVersion?: number;
  fcDate?: string;
  focDate?: string;
  codDate?: string;
  signatureDate?: string;
  sla?: string;
  workAge?: string;
  createdBy?: string;
  assignedBy?: string;
  stationName?: string;
  chargePoint?: string;
  stationContact?: string;
  slaDetails?: string;
}

interface Attachment {
  id: string;
  name: string;
  type: 'document' | 'image' | 'video';
  size: string;
  uploadedBy: string;
  uploadedAt: string;
  url: string;
}

interface ChecklistItem {
  id: string;
  description: string;
  dataType?: 'three_phase_voltage' | 'textarea' | 'text' | 'radio' | 'date' | 'image' | 'dropdown' | 'boolean' | 'multiple-choice' | 'number' | 'checkbox' | string;
  answer?: any;
  value?: any;
  options?: string[];
  required?: boolean;
  completed?: boolean;
  checked?: boolean;
}

interface Activity {
  id: string;
  type: 'work_created' | 'field_edit' | 'attachment_added' | 'checklist_updated' | 'comment_added' | 'status_changed';
  description: string;
  user: string;
  timestamp: string;
  details?: any;
}

const defaultWorkData = (workId?: string): WorkDetailsData => ({
  workId: workId || 'WID:11721',
  title: 'new_ChargerLoggedError',
  description: 'New alert received. Logged error code: Available_no_case_matched.',
  template: 'Standard Service Template',
  status: 'Assigned',
  priority: 'Medium',
  owner: 'Andrew',
  members: ['Ben'],
  scheduledDate: '2026-08-12',
  createdDate: '2026-08-11',
  location: 'Crimson Power Hub',
  progress: 0,
  estimatedHours: 4,
  actualHours: 0,
  sla: 'NA',
  workAge: '1 day',
  createdBy: 'Rone_Zeon',
  assignedBy: 'Rone_Zeon',
  stationName: 'Crimson Power Hub',
  chargePoint: '1120',
  stationContact: 'Not Available',
  slaDetails: 'N/A',
  attachments: [],
  checklist: [],
  activities: [
    {
      id: '1',
      type: 'work_created',
      description: 'Checklist group created with title "new_ChargerLoggedError"',
      user: 'Rone_Zeon',
      timestamp: new Date(Date.now() - 21 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '2',
      type: 'status_changed',
      description: 'Changed to Assigned for team',
      user: 'Rone_Zeon',
      timestamp: new Date(Date.now() - 21 * 60 * 60 * 1000).toISOString(),
    },
  ],
});

const WorkDetailsPage: React.FC = () => {
  const { workId } = useParams<{ workId: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const [workData] = useState<WorkDetailsData>(location.state?.workData || defaultWorkData(workId));

  return (
    <div className="wd-page">
      <WorkDetailsContent
        initialWorkData={workData}
        showBreadcrumb
        onBack={() => navigate('/work-management')}
      />
    </div>
  );
};

export default WorkDetailsPage;
