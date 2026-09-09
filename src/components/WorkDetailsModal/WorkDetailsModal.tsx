import React, { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import ChecklistModal from '../ChecklistModal';
import { Task } from '../../pages/ProjectDetail/ProjectDetail';
import { Checklist, ChecklistItem } from '../../pages/ProjectDetail/data/mockData';
import type { ServiceWork } from '../../pages/ReactiveMaintenance/ReactiveMaintenancePage';
import { DEFAULT_WORK_TEMPLATE, getTemplateTasks, WORK_MOCK_TEMPLATES, resolveWorkTemplateByRef } from '../../data/mockTemplateData';
import { exampleAttachmentValues, exampleAttachmentRemarks, isDocumentEvidenceItem } from '../../utils/mediaRemarks';

type WorkStage = 'unassigned' | 'assigned' | 'accepted' | 'working' | 'in-review' | 'completed';

interface WorkDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  work: ServiceWork | null;
  onStatusChange?: (workId: string, stage: WorkStage) => void;
  onDeleteWork?: (workId: string) => void;
  onEditWork?: (work: any) => void;
}

const STATUS_TO_STAGE: Record<string, WorkStage> = {
  Unassigned: 'unassigned',
  Assigned: 'assigned',
  Accepted: 'accepted',
  Working: 'working',
  'Under Review': 'in-review',
  Completed: 'completed'
};

const stageToStatusLabel = (stage: WorkStage): string => {
  switch (stage) {
    case 'unassigned':
      return 'Unassigned';
    case 'assigned':
      return 'Assigned';
    case 'working':
      return 'Working';
    case 'in-review':
      return 'Under Review';
    case 'completed':
      return 'Completed';
    default:
      return 'Assigned';
  }
};

const mapTemplateDataType = (dataType?: string): ChecklistItem['type'] => {
  switch ((dataType || '').toLowerCase()) {
    case 'number':
      return 'number';
    case 'textarea':
      return 'textarea';
    case 'image':
    case 'media':
      return 'image';
    case 'date':
      return 'date';
    case 'select':
    case 'dropdown':
    case 'radio':
      return 'select';
    case 'document':
      return 'document';
    case 'video':
      return 'video';
    case 'email':
      return 'email';
    case 'none':
      return 'none';
    default:
      return 'string';
  }
};

const serviceWorkToTask = (work: ServiceWork): Task => ({
  id: work.workId || work.id,
  title: work.title,
  description: work.description,
  stage: 'installation',
  completed: work.stage === 'completed' || work.completed,
  status: work.status,
  dueDate: work.dueDate || work.scheduledDate || '',
  startDate: work.scheduledDate || work.createdDate || '',
  dateRange: [
    work.scheduledDate || work.createdDate || '',
    work.dueDate || work.scheduledDate || ''
  ],
  assignee: work.assignee || work.members?.[0] || work.owner || '',
  priority: work.priority,
  estimatedHours: work.estimatedHours,
  actualHours: work.actualHours,
  createdAt: work.createdAt || work.createdDate,
  updatedAt: work.updatedAt || work.createdAt || work.createdDate,
  tags: work.tags,
  comments: [
    {
      id: '1',
      user: 'Tim Jerry',
      avatar: 'T',
      content: 'Charger software updating complete! @Tim go ahead with data validation',
      timestamp: new Date().toISOString()
    },
    {
      id: '2',
      user: 'Ryan Caldwell',
      avatar: 'R',
      content: 'Charger software updating complete!',
      timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    }
  ]
});

const resolveWorkTemplate = (work: ServiceWork) =>
  resolveWorkTemplateByRef(work.template);

const buildWorkChecklist = (work: ServiceWork, templateId?: string): Checklist => {
  const template = templateId
    ? WORK_MOCK_TEMPLATES.find((item) => item.templateId === templateId) || resolveWorkTemplate(work)
    : resolveWorkTemplate(work);
  const templateTasks = getTemplateTasks(template);

  return {
    taskId: work.workId || work.id,
    items: templateTasks.map((task) => ({
      id: task.id,
      type: isDocumentEvidenceItem(task) ? 'document' : mapTemplateDataType(task.dataType),
      label: task.description,
      required: task.required,
      options: exampleAttachmentRemarks(task) ?? task.options,
      placeholder: task.description,
      dataType: task.dataType,
      optionLinkedTaskIds: task.optionLinkedTaskIds,
      defaultValue: task.defaultValue,
      isReadOnly: task.isReadOnly,
      value: exampleAttachmentValues(task) ?? (task.isReadOnly ? task.defaultValue : undefined),
      choiceStyle: task.dataType === 'radio' ? 'radio' : undefined,
      itemKind: task.itemKind
    }))
  };
};

const WorkDetailsModal: React.FC<WorkDetailsModalProps> = ({
  isOpen,
  onClose,
  work,
  onStatusChange,
  onDeleteWork,
  onEditWork
}) => {
  const task = useMemo(() => (work ? serviceWorkToTask(work) : null), [work]);
  const [checklist, setChecklist] = useState<Checklist | null>(null);
  const [activeTemplateId, setActiveTemplateId] = useState<string>(DEFAULT_WORK_TEMPLATE.templateId);
  const [activeTemplateTitle, setActiveTemplateTitle] = useState<string>(DEFAULT_WORK_TEMPLATE.templateTitle);

  useEffect(() => {
    if (isOpen && work) {
      const template = resolveWorkTemplate(work);
      setActiveTemplateId(template.templateId);
      setActiveTemplateTitle(template.templateTitle);
      setChecklist(buildWorkChecklist(work, template.templateId));
    } else if (!isOpen) {
      setChecklist(null);
    }
  }, [isOpen, work?.id, work?.workId, work?.template]);

  const handleSave = (savedChecklist: Checklist) => {
    setChecklist(savedChecklist);
  };

  const handleTaskUpdate = (taskId: string, updates: Partial<Task>) => {
    console.log('Update work task:', taskId, updates);
    if (work && onEditWork) {
      onEditWork({ id: work.workId || work.id, ...updates });
    }
  };

  const handleWorkStatusChange = (statusLabel: string) => {
    if (!work) return;
    const stage = STATUS_TO_STAGE[statusLabel];
    if (!stage) return;
    onStatusChange?.(work.workId || work.id, stage);
  };

  const handleTemplateChange = (templateId: string, templateTitle: string) => {
    if (!work) return;
    setActiveTemplateId(templateId);
    setActiveTemplateTitle(templateTitle);
    setChecklist(buildWorkChecklist(work, templateId));
  };

  return (
    <ChecklistModal
      visible={isOpen && !!work}
      onClose={onClose}
      task={task}
      checklist={checklist}
      onSave={handleSave}
      onTaskUpdate={handleTaskUpdate}
      onWorkStatusChange={handleWorkStatusChange}
      onTemplateChange={handleTemplateChange}
      onDeleteWork={onDeleteWork}
      onEditWork={onEditWork}
      workMeta={
        work
          ? {
              workId: work.workId || work.id,
              createdBy: work.createdBy || 'Admin',
              requestedBy: work.createdBy || 'Admin',
              assignedBy: work.assignedBy || 'Admin',
              lead: work.lead || work.owner || '',
              status: stageToStatusLabel(work.stage),
              sla: 'NA',
              workAge: (() => {
                const days = Math.max(dayjs().diff(dayjs(work.createdDate || work.createdAt), 'day'), 0);
                if (days === 0) return 'Today';
                if (days === 1) return '1 day';
                return `${days} days`;
              })(),
              stationName: work.location?.split(' - ')[0] || work.location,
              chargePoint: work.location?.split(' - ')[1] || '-',
              stationContact: 'Not Available',
              scheduledDateDisplay: (() => {
                const start = work.scheduledDate ? dayjs(work.scheduledDate) : null;
                const end = work.dueDate
                  ? dayjs(work.dueDate)
                  : start
                    ? start.add(1, 'day')
                    : null;
                if (!start || !end) return '-';
                return `${start.format('DD MMM YYYY').toUpperCase()} - ${end.format('DD MMM YYYY').toUpperCase()}`;
              })(),
              slaDetails: 'N/A',
              location: work.location,
              templateId: activeTemplateId,
              templateTitle: activeTemplateTitle
            }
          : null
      }
      modalWidth={1400}
      reducedMargins
      hideSaveButton
      hideFC
      hideNotApplicable
      allowTemplateEdit={false}
    />
  );
};

export default WorkDetailsModal;
