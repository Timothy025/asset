import React, { useState, useEffect, useMemo, useRef } from 'react';
import {  
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Upload,
  Button,
  Typography,
  Space,
  Tag,
  message,
  Checkbox,
  Radio,
  Avatar,
  Dropdown,
  Tooltip,
  Popover,
  Row,
  Col,
  Divider,
  Timeline,
  Image
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {   faImage, faVideo, faFile, faPaperclip, faPaperPlane, faCaretDown, faPlus, faXmark, faTrash, faComment, faHistory, faCheckCircle, faTimesCircle, faCircleInfo, faInfoCircle, faFlag, faUser, faEnvelope, faClock, faBan , faEllipsisVertical, faEdit , faCircleXmark, faShareNodes, faCheck, faSearch, faLocationDot } from '@fortawesome/free-solid-svg-icons';
import { Checklist, ChecklistItem } from '../../pages/ProjectDetail/data/mockData';
import { Task, ProjectDetailData } from '../../pages/ProjectDetail/ProjectDetail';
import AttachmentModal from '../AttachmentModal';
import AttachmentGallery, { Attachment as AttachmentGalleryAttachment } from '../AttachmentGallery';
import DateChangeConfirmationModal from '../DateChangeConfirmationModal';
import PriorityDisplay from '../PriorityDisplay';
import { validateDateRange, analyzeDependencyImpact, analyzeProjectDateImpact } from '../../utils/dependencyUtils';
import type { DependencyImpact, ProjectDateImpact } from '../../utils/dependencyUtils';
import {
  WORK_MOCK_TEMPLATES,
  DEFAULT_WORK_TEMPLATE,
  getTemplateTasks
} from '../../data/mockTemplateData';
import { getOptionRevealState, buildTaskNumbers } from '../../utils/workTemplateModel';
import { exampleAttachmentValues, exampleAttachmentRemarks, isDocumentEvidenceItem, PM_DEMO_PHOTOS } from '../../utils/mediaRemarks';
import { isMediaAttachmentType, isMediaUploadRestricted, maxMultiInputSlots, mediaUploadSlotLimit, showsPerSlotRemarks } from '../../utils/checklistDataTypes';
import dayjs from 'dayjs';
import './ChecklistModal.css';

const { TextArea } = Input;
const { Text, Title } = Typography;
const { Option } = Select;

type MediaRemarksInlineEditProps = {
  value: string;
  placeholder: string;
  onCommit: (value: string) => void;
};

const MediaRemarksInlineEdit: React.FC<MediaRemarksInlineEditProps> = ({
  value,
  placeholder,
  onCommit
}) => {
  const editorRef = useRef<HTMLSpanElement>(null);
  const focusedRef = useRef(false);
  const valueRef = useRef(value);
  valueRef.current = value;

  useEffect(() => {
    if (focusedRef.current || !editorRef.current) return;
    if (editorRef.current.innerText !== (value || '')) {
      editorRef.current.textContent = value || '';
    }
  }, [value]);

  return (
    <span
      ref={editorRef}
      className={`checklist-media-remarks checklist-media-remarks--inline${!value ? ' is-empty' : ''}`}
      role="textbox"
      aria-multiline="true"
      aria-label={placeholder}
      data-placeholder={placeholder}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      onFocus={() => {
        focusedRef.current = true;
        editorRef.current?.classList.remove('is-empty');
      }}
      onBlur={(e) => {
        focusedRef.current = false;
        const next = (e.currentTarget.innerText || '').replace(/\s+$/g, '');
        if (!next) {
          e.currentTarget.classList.add('is-empty');
          e.currentTarget.textContent = '';
        }
        if (next !== valueRef.current) {
          onCommit(next);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          e.currentTarget.blur();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          if (editorRef.current) {
            editorRef.current.textContent = valueRef.current || '';
          }
          e.currentTarget.blur();
        }
      }}
    />
  );
};

type ChecklistSectionGroup = {
  section?: ChecklistItem;
  items: ChecklistItem[];
};

type NestedChecklistGroup = {
  checklist?: ChecklistItem;
  items: ChecklistItem[];
};

const groupChecklistItemsBySection = (items: ChecklistItem[]): ChecklistSectionGroup[] => {
  const groups: ChecklistSectionGroup[] = [];
  let current: ChecklistSectionGroup = { items: [] };

  items.forEach((item) => {
    if (item.itemKind === 'section') {
      if (current.section || current.items.length > 0) {
        groups.push(current);
      }
      current = { section: item, items: [] };
      return;
    }
    current.items.push(item);
  });

  if (current.section || current.items.length > 0) {
    groups.push(current);
  }

  return groups;
};

/** Within a section, nest tasks under checklist headers (template-builder shape). */
const groupItemsByChecklist = (items: ChecklistItem[]): NestedChecklistGroup[] => {
  const groups: NestedChecklistGroup[] = [];
  let current: NestedChecklistGroup = { items: [] };

  items.forEach((item) => {
    if (item.itemKind === 'checklist') {
      if (current.checklist || current.items.length > 0) {
        groups.push(current);
      }
      current = { checklist: item, items: [] };
      return;
    }
    current.items.push(item);
  });

  if (current.checklist || current.items.length > 0) {
    groups.push(current);
  }

  return groups;
};

const checklistItemHasAnswer = (item: ChecklistItem) =>
  item.value !== undefined && item.value !== null && item.value !== '';

const isNoneTask = (item: ChecklistItem) =>
  item.type === 'none' || (item.dataType || '').toLowerCase() === 'none';

const isReadOnlyParagraphItem = (item: ChecklistItem) =>
  Boolean(
    item.isReadOnly &&
    (
      item.type === 'string' ||
      item.type === 'textarea' ||
      item.dataType === 'text' ||
      item.dataType === 'textarea'
    )
  );


interface ChecklistModalProps {
  visible: boolean;
  onClose: () => void;
  task: Task | null;
  checklist: Checklist | null;
  onSave: (checklist: Checklist) => void;
  onTaskUpdate?: (taskId: string, updates: Partial<Task>) => void;
  onMarkNotApplicable?: (task: Task) => void;
  onMarkApplicable?: (task: Task) => void;
  isChecklistNotApplicable?: boolean;
  reducedMargins?: boolean;
  hideSaveButton?: boolean;
  hideFC?: boolean;
  hidePriority?: boolean;
  allowTemplateEdit?: boolean;
  hideNotApplicable?: boolean;
  workMeta?: {
    workId?: string;
    createdBy?: string;
    requestedBy?: string;
    assignedBy?: string;
    lead?: string;
    secondaryApprover?: string;
    primaryApprover?: string;
    secondaryApprovers?: string[];
    primaryApprovers?: string[];
    status?: string;
    sla?: string;
    workAge?: string;
    stationName?: string;
    chargePoint?: string;
    stationContact?: string;
    scheduledDateDisplay?: string;
    slaDetails?: string;
    location?: string;
    templateId?: string;
    templateTitle?: string;
  } | null;
  geoFence?: {
    enabled?: boolean;
    allowedRadius?: string;
  };
  modalWidth?: number | string;
  readOnly?: boolean;
  isCompletedState?: boolean;
  /** The checklist is completed (approved); used to show its approval comment */
  isTaskCompleted?: boolean;
  onApprove?: (taskId: string, comment?: string) => void;
  onReject?: (taskId: string, comment?: string) => void;
  onWorkStatusChange?: (status: string) => void;
  onTemplateChange?: (templateId: string, templateTitle: string) => void;
  project?: ProjectDetailData;
  allTasks?: Task[];
  onProjectUpdate?: (updates: Partial<ProjectDetailData>) => void;
  openFCModalForMilestone?: (milestoneId: string) => void;
  onDeleteWork?: (workId: string) => void;
  onEditWork?: (workUpdates: any) => void;
}

const WORK_STATUS_OPTIONS = [
  'Assigned',
  'Accepted',
  'Working',
  'Under Review',
  'Completed'
] as const;

const WORK_STATUS_SEQUENCE = [
  'Requested',
  'Unassigned',
  'Assigned',
  'Accepted',
  'Working',
  'Under Review',
  'Completed'
] as const;

type WorkActivityType = 'created' | 'requested' | 'assigned' | 'status' | 'comment';

type WorkActivityItem = {
  id: string;
  type: WorkActivityType;
  user: string;
  avatar?: string;
  action: string;
  description?: string;
  timestamp: string;
  status?: string;
  commentText?: string;
};

const initialsFor = (name?: string) => (name || '?').trim().charAt(0).toUpperCase() || '?';

const hasReachedStatus = (current: string | undefined, target: string) => {
  const currentIndex = WORK_STATUS_SEQUENCE.indexOf((current || '') as (typeof WORK_STATUS_SEQUENCE)[number]);
  const targetIndex = WORK_STATUS_SEQUENCE.indexOf(target as (typeof WORK_STATUS_SEQUENCE)[number]);
  if (currentIndex === -1 || targetIndex === -1) return false;
  return currentIndex >= targetIndex;
};

const buildSeededWorkActivities = ({
  taskId,
  title,
  createdAt,
  createdBy,
  requestedBy,
  assignedBy,
  assigneeName,
  status
}: {
  taskId: string;
  title?: string;
  createdAt?: string;
  createdBy?: string;
  requestedBy?: string;
  assignedBy?: string;
  assigneeName?: string;
  status?: string;
}): WorkActivityItem[] => {
  const start = dayjs(createdAt);
  const created = start.isValid() ? start : dayjs().subtract(7, 'day');
  const now = dayjs();
  const spanHours = Math.max(now.diff(created, 'hour'), 8);
  const atFraction = (fraction: number) => created.add(spanHours * fraction, 'hour').toISOString();
  const actor = createdBy || 'Admin';
  const currentStatus = status || 'Assigned';
  const assignee = assigneeName && assigneeName !== 'Unassigned' ? assigneeName : '';
  const events: WorkActivityItem[] = [
    {
      id: `created-${taskId}`,
      type: 'created',
      user: actor,
      avatar: initialsFor(actor),
      action: 'created this work',
      description: title,
      timestamp: created.toISOString()
    }
  ];

  if (requestedBy && (currentStatus === 'Requested' || hasReachedStatus(currentStatus, 'Unassigned'))) {
    events.push({
      id: `requested-${taskId}`,
      type: 'requested',
      user: requestedBy,
      avatar: initialsFor(requestedBy),
      action: 'requested this work',
      timestamp: atFraction(0.04)
    });
  }

  if (hasReachedStatus(currentStatus, 'Assigned')) {
    const assigner = assignedBy || actor;
    events.push({
      id: `assigned-${taskId}`,
      type: 'assigned',
      user: assigner,
      avatar: initialsFor(assigner),
      action: assignee ? `assigned this work to ${assignee}` : 'assigned this work',
      timestamp: atFraction(0.12)
    });
  }

  if (hasReachedStatus(currentStatus, 'Working')) {
    const worker = assignee || assignedBy || actor;
    events.push({
      id: `status-Working-${taskId}`,
      type: 'status',
      user: worker,
      avatar: initialsFor(worker),
      action: 'started working on this work',
      timestamp: atFraction(0.38),
      status: 'Working'
    });
  }

  if (hasReachedStatus(currentStatus, 'Under Review')) {
    const reviewer = assignee || assignedBy || actor;
    events.push({
      id: `status-Under Review-${taskId}`,
      type: 'status',
      user: reviewer,
      avatar: initialsFor(reviewer),
      action: 'moved this work to Under Review',
      timestamp: atFraction(0.68),
      status: 'Under Review'
    });
  }

  if (hasReachedStatus(currentStatus, 'Completed')) {
    const completer = assignedBy || actor;
    events.push({
      id: `status-Completed-${taskId}`,
      type: 'status',
      user: completer,
      avatar: initialsFor(completer),
      action: 'completed this work',
      timestamp: atFraction(0.92),
      status: 'Completed'
    });
  }

  return events;
};

const PeopleOverflowChips: React.FC<{
  people: string[];
  readOnly?: boolean;
  visibleCount?: number;
  onRemove: (index: number) => void;
}> = ({ people, readOnly = false, visibleCount = 1, onRemove }) => {
  const visiblePeople = people.slice(0, visibleCount);
  const overflowPeople = people.slice(visibleCount);

  const overflowContent = (
    <div className="checklist-work-meta-overflow-list">
      {overflowPeople.map((person, overflowIndex) => {
        const absoluteIndex = visibleCount + overflowIndex;
        return (
          <div key={`${person}-${absoluteIndex}`} className="checklist-work-meta-overflow-item">
            <span className="checklist-work-meta-overflow-name">{person}</span>
            {!readOnly && (
              <Button
                type="text"
                size="small"
                icon={<FontAwesomeIcon icon={faXmark} />}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(absoluteIndex);
                }}
                className="checklist-work-meta-chip-remove"
              />
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      {visiblePeople.map((person, index) => (
        <div key={`${person}-${index}`} className="checklist-work-meta-chip">
          <span>{person}</span>
          {!readOnly && (
            <Button
              type="text"
              size="small"
              icon={<FontAwesomeIcon icon={faXmark} />}
              onClick={() => onRemove(index)}
              className="checklist-work-meta-chip-remove"
            />
          )}
        </div>
      ))}
      {overflowPeople.length > 0 && (
        <Popover
          content={overflowContent}
          trigger="hover"
          placement="bottomLeft"
          mouseEnterDelay={0.1}
          mouseLeaveDelay={0.2}
          overlayClassName="checklist-work-meta-overflow-popover"
        >
          <button type="button" className="checklist-work-meta-overflow-count">
            +{overflowPeople.length}
          </button>
        </Popover>
      )}
    </>
  );
};

const ChecklistModal: React.FC<ChecklistModalProps> = ({
  visible,
  onClose,
  task,
  checklist,
  onSave,
  onTaskUpdate,
  onMarkNotApplicable,
  onMarkApplicable,
  isChecklistNotApplicable = false,
  reducedMargins = false,
  hideSaveButton = false,
  hideFC = false,
  hidePriority = false,
  allowTemplateEdit = true,
  hideNotApplicable = false,
  workMeta = null,
  geoFence,
  modalWidth,
  readOnly = false,
  isCompletedState = false,
  isTaskCompleted: isTaskCompletedProp = false,
  onApprove,
  onReject,
  onWorkStatusChange,
  onTemplateChange,
  project,
  allTasks = [],
  onProjectUpdate,
  openFCModalForMilestone,
  onDeleteWork,
  onEditWork
}) => {
  const buildTaskDateRange = (taskData: Task | null): [dayjs.Dayjs | null, dayjs.Dayjs | null] => {
    if (!taskData) {
      return [null, null];
    }

    const startValue = (taskData as any).dateRange?.[0] || taskData.startDate || null;
    const endValue = (taskData as any).dateRange?.[1] || taskData.dueDate || null;
    const startDate = startValue ? dayjs(startValue) : null;
    const endDate = endValue ? dayjs(endValue) : null;

    return [
      startDate && startDate.isValid() ? startDate : null,
      endDate && endDate.isValid() ? endDate : null
    ];
  };

  const [localChecklist, setLocalChecklist] = useState<Checklist | null>(null);
  const [editingLabelId, setEditingLabelId] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) {
      setLocalChecklist(null);
      setEditingLabelId(null);
      return;
    }
    if (checklist) {
      setLocalChecklist(checklist);
    } else if (task) {
      setLocalChecklist({ taskId: task.id, items: [] });
    } else {
      setLocalChecklist(null);
    }
    // Sync when modal opens/switches task, or when checklist first becomes available
  }, [visible, task?.id, checklist ? checklist.taskId : 'pending']);

  const effectiveChecklist = localChecklist;

  const updateChecklist = (updatedChecklist: Checklist) => {
    setLocalChecklist(updatedChecklist);
    onSave(updatedChecklist);
  };

  const optionReveal = useMemo(() => {
    const items = effectiveChecklist?.items || [];
    return getOptionRevealState(
      items,
      (id) => items.find((item) => item.id === id)?.value
    );
  }, [effectiveChecklist?.items]);

  const taskNumbers = useMemo(
    () => buildTaskNumbers(effectiveChecklist?.items || []),
    [effectiveChecklist?.items]
  );

  const handleChecklistItemValueChange = (itemId: string, value: unknown) => {
    if (!effectiveChecklist) return;
    const updatedItems = effectiveChecklist.items.map((item) =>
      item.id === itemId ? { ...item, value } : item
    );
    updateChecklist({ ...effectiveChecklist, items: updatedItems });
    if (onTaskUpdate && task) {
      onTaskUpdate(task.id, { [itemId]: value } as Partial<Task>);
    }
  };

  // Add CSS for rounded checkboxes with green color (only for WorklistModal)
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .worklist-modal .ant-checkbox-inner {
        border-radius: 50% !important;
        width: 20px !important;
        height: 20px !important;
      }
      .worklist-modal .ant-checkbox-checked .ant-checkbox-inner {
        border-radius: 50% !important;
        background-color: #52c41a !important;
        border-color: #52c41a !important;
        width: 20px !important;
        height: 20px !important;
      }
      .worklist-modal .ant-checkbox-checked .ant-checkbox-inner::after {
        border-color: white !important;
      }
    `;
    document.head.appendChild(style);
    return () => {
      if (style && style.parentNode) {
        try {
          style.parentNode.removeChild(style);
        } catch (error) {
          console.warn('Error removing style element:', error);
        }
      }
    };
  }, []);

  const [form] = Form.useForm();

  // Initialize form with  // Initialize form when modal opens
  React.useEffect(() => {
    if (visible && effectiveChecklist) {
      console.log('ChecklistModal opened with task:', {
        taskId: task?.id,
        taskTitle: task?.title,
        dateRange: (task as any)?.dateRange,
        startDate: task?.startDate,
        dueDate: task?.dueDate
      });

      const initialValues: Record<string, any> = {};
      effectiveChecklist.items.forEach(item => {
        if (item.value) {
          // Handle different data types properly
          if (item.type === 'date' && item.value) {
            initialValues[item.id] = dayjs(item.value);
          } else {
            initialValues[item.id] = item.value;
          }
        }
      });
      form.setFieldsValue(initialValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, effectiveChecklist]);

  const linkedMilestone = React.useMemo(() => {
    if (!task || !project?.milestoneHistory) return null;
    return project.milestoneHistory.find(m =>
      m.linkedSubStageIds && m.linkedSubStageIds.includes(task.id)
    ) || null;
  }, [task, project?.milestoneHistory]);

  const checklistFCHistory = React.useMemo(() => {
    if (!linkedMilestone) return [];

    if (linkedMilestone.fcHistory && linkedMilestone.fcHistory.length > 0) {
      return [...linkedMilestone.fcHistory].sort((a, b) => b.version - a.version);
    }

    if (linkedMilestone.date) {
      return [{
        version: 1,
        date: linkedMilestone.date,
        changedAt: linkedMilestone.changedAt || '',
        changedBy: linkedMilestone.changedBy || ''
      }];
    }

    return [];
  }, [linkedMilestone]);

  interface InlineEditDraft {
    id: string;
    label: string;
    description: string;
    type: ChecklistItem['type'] | 'radio';
    choiceStyle?: 'radio' | 'dropdown';
    options: string[];
    assignee?: string;
    itemKind?: string;
  }
  const [inlineEditingItemId, setInlineEditingItemId] = useState<string | null>(null);
  const [inlineEditDraft, setInlineEditDraft] = useState<InlineEditDraft | null>(null);
  const [isInlineEditingWorkTitle, setIsInlineEditingWorkTitle] = useState(false);
  const [inlineWorkTitle, setInlineWorkTitle] = useState('');
  const [commentText, setCommentText] = useState('');
  
  const currentUserName = project?.manager || 'Sarah Johnson';
  const isMyApprovalTask = useMemo(() => {
    if (!task || !task.assignee) return false;
    const assignees = task.assignee.split(',').map(a => a.trim().toLowerCase());
    return assignees.includes(currentUserName.toLowerCase());
  }, [task, currentUserName]);
  const [assignees, setAssignees] = useState<string[]>(task?.assignee ? [task.assignee] : []);
  const [isAssigneeDropdownVisible, setIsAssigneeDropdownVisible] = useState(false);
  const [approvers, setApprovers] = useState<string[]>([]);
  const [isApproverDropdownVisible, setIsApproverDropdownVisible] = useState(false);
  const [leads, setLeads] = useState<string[]>([]);
  const [isLeadDropdownVisible, setIsLeadDropdownVisible] = useState(false);
  const [leadSearchText, setLeadSearchText] = useState('');
  const [secondaryApprovers, setSecondaryApprovers] = useState<string[]>([]);
  const [primaryApprovers, setPrimaryApprovers] = useState<string[]>([]);
  const [assigneeSearchText, setAssigneeSearchText] = useState('');
  const [workStatus, setWorkStatus] = useState<string>(workMeta?.status || 'Assigned');
  const [activeTemplateId, setActiveTemplateId] = useState<string>(
    workMeta?.templateId || DEFAULT_WORK_TEMPLATE.templateId
  );
  const [activeTemplateTitle, setActiveTemplateTitle] = useState<string>(
    workMeta?.templateTitle || DEFAULT_WORK_TEMPLATE.templateTitle
  );
  const [isEditingTemplate, setIsEditingTemplate] = useState(false);
  const [collapsedSectionIds, setCollapsedSectionIds] = useState<Set<string>>(() => new Set());
  const [pendingTemplateId, setPendingTemplateId] = useState<string>(
    workMeta?.templateId || DEFAULT_WORK_TEMPLATE.templateId
  );
  const [activeTab, setActiveTab] = useState('details');
  const [activitySort, setActivitySort] = useState<'newest' | 'oldest'>('newest');
  const [sessionActivities, setSessionActivities] = useState<WorkActivityItem[]>([]);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false);
  const [isWorkDetailsModalVisible, setIsWorkDetailsModalVisible] = useState(false);
  const [isEditWorkModalVisible, setIsEditWorkModalVisible] = useState(false);
  const [editWorkForm] = Form.useForm();

  const checklistAttachments = useMemo(() => {
    const list: any[] = [];
    let counter = 1;
    if (effectiveChecklist?.items) {
      effectiveChecklist.items.forEach((item) => {
        if (item.type === 'image' || isMediaAttachmentType(item.dataType)) {
          const vals = Array.isArray(item.value) ? item.value : (item.value ? [item.value] : []);
          const opts = Array.isArray(item.options) ? item.options : [];
          vals.forEach((v, idx) => {
            if (typeof v === 'string' && v.trim()) {
              list.push({
                id: `att-${counter++}`,
                name: opts[idx] || `${item.label || 'Inspection Photo'} ${idx + 1}`,
                type: 'image' as const,
                url: v,
                size: `${(1.2 + ((counter % 5) * 0.3)).toFixed(1)} MB`,
                uploadedBy: task?.assignee || 'Field Technician',
                uploadedAt: task?.startDate || '2024-09-01',
                thumbnail: v
              });
            }
          });
        }
      });
    }

    if (list.length === 0) {
      PM_DEMO_PHOTOS.forEach((photo, idx) => {
        list.push({
          id: `att-${counter++}`,
          name: photo.remark,
          type: 'image' as const,
          url: photo.src,
          size: `${(1.2 + ((idx % 4) * 0.4)).toFixed(1)} MB`,
          uploadedBy: task?.assignee || 'Field Technician',
          uploadedAt: task?.startDate || '2024-09-01',
          thumbnail: photo.src
        });
      });
    }

    return list;
  }, [effectiveChecklist, task]);

  const convertedChecklistAttachments: AttachmentGalleryAttachment[] = useMemo(
    () =>
      checklistAttachments.map((att) => ({
        id: att.id,
        url: att.thumbnail || att.url,
        fileName: att.name,
        name: att.name,
        fileType: att.type,
        fileSize: parseFloat(att.size) * 1024 * 1024,
        createdAt: att.uploadedAt,
        updatedBy: att.uploadedBy,
      })),
    [checklistAttachments]
  );
  const [editingDateField, setEditingDateField] = useState<'start' | 'end' | 'range' | null>(null);
  const [pendingDateChange, setPendingDateChange] = useState<{
    field: 'start' | 'end';
    newDate: dayjs.Dayjs;
    dependencyImpacts: DependencyImpact[];
    projectDateImpact?: ProjectDateImpact;
    newRange?: [dayjs.Dayjs, dayjs.Dayjs];
  } | null>(null);
  const [dateChangeModalVisible, setDateChangeModalVisible] = useState(false);
  const [localDateRange, setLocalDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null]>([null, null]);
  const [isFCHistoryModalVisible, setIsFCHistoryModalVisible] = useState(false);
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);
  const [tempFCDate, setTempFCDate] = useState('');
  const [isGeoFenceWarningVisible, setIsGeoFenceWarningVisible] = useState(false);

  useEffect(() => {
    if (!visible) {
      setIsEditingTemplate(false);
      setIsGeoFenceWarningVisible(false);
      return;
    }
    setActiveTab('details');
    setLocalDateRange(buildTaskDateRange(task));
    
    // Auto-populate approver if in review and empty
    if (task && (task as any).status === 'under-review' && approvers.length === 0) {
      setApprovers([project?.manager || 'Sarah Johnson']);
    }

    if (workMeta?.lead) {
      setLeads([workMeta.lead]);
    } else if (workMeta) {
      setLeads([]);
    }

    if (workMeta?.secondaryApprover) {
      setSecondaryApprovers([workMeta.secondaryApprover]);
    } else if (workMeta?.secondaryApprovers) {
      setSecondaryApprovers(workMeta.secondaryApprovers);
    } else if (workMeta && secondaryApprovers.length === 0) {
      setSecondaryApprovers(['Alex Turner']);
    }

    if (workMeta?.primaryApprover) {
      setPrimaryApprovers([workMeta.primaryApprover]);
    } else if (workMeta?.primaryApprovers) {
      setPrimaryApprovers(workMeta.primaryApprovers);
    } else if (workMeta && primaryApprovers.length === 0) {
      setPrimaryApprovers(['Sarah Johnson']);
    }

    if (workMeta?.status) {
      setWorkStatus(workMeta.status);
    }
  }, [visible, task, project, approvers.length, workMeta?.lead, workMeta?.secondaryApprover, workMeta?.primaryApprover, workMeta?.status]);

  useEffect(() => {
    if (!visible) {
      return;
    }

    const nextTemplateId = workMeta?.templateId || DEFAULT_WORK_TEMPLATE.templateId;
    const nextTemplateTitle = workMeta?.templateTitle
      || WORK_MOCK_TEMPLATES.find((item) => item.templateId === nextTemplateId)?.templateTitle
      || DEFAULT_WORK_TEMPLATE.templateTitle;

    setActiveTemplateId((prev) => {
      if (prev !== nextTemplateId) {
        setIsEditingTemplate(false);
        setPendingTemplateId(nextTemplateId);
      }
      return nextTemplateId;
    });
    setActiveTemplateTitle(nextTemplateTitle);
  }, [visible, workMeta?.templateId, workMeta?.templateTitle]);

  useEffect(() => {
    // Sections start expanded in every work-template view. Reset when the modal
    // opens or the work changes — not when answers change.
    setCollapsedSectionIds(new Set());
  }, [visible, task?.id, allowTemplateEdit]);

  useEffect(() => {
    if (!visible) return;
    setSessionActivities([]);
    setActivitySort('newest');
  }, [visible, task?.id]);

  const toggleChecklistSection = (sectionId: string) => {
    setCollapsedSectionIds((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  const toggleAllChecklistSections = (sectionIds: string[], expand: boolean) => {
    setCollapsedSectionIds(expand ? new Set() : new Set(sectionIds));
  };

  // Log task changes for debugging
  useEffect(() => {
    if (task) {
      console.log('Task prop updated:', {
        taskId: task.id,
        dateRange: (task as any).dateRange,
        timestamp: new Date().toISOString()
      });
    }
  }, [task]);


  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.assignee-dropdown-container')) {
        setIsAssigneeDropdownVisible(false);
      }
      if (!target.closest('.approver-dropdown-container')) {
        setIsApproverDropdownVisible(false);
      }
      if (!target.closest('.lead-dropdown-container')) {
        setIsLeadDropdownVisible(false);
      }
    };

    if (isAssigneeDropdownVisible || isApproverDropdownVisible || isLeadDropdownVisible) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isAssigneeDropdownVisible, isApproverDropdownVisible, isLeadDropdownVisible]);

  // Available assignees list from mock data
  const availableAssignees = [
    'Andrea Meuschke',
    'Sarah Johnson',
    'Mike Chen',
    'Alex Rodriguez',
    'Emily Davis',
    'David Kim',
    'James Carter',
    'Marcus Hale'
  ];

  // Initial default comments for empty tasks
  const defaultComments = useMemo(() => [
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
  ], []);

  // Sync local comments state with task.comments or default
  const [comments, setComments] = useState<any[]>([]);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState<string>('');

  useEffect(() => {
    if (task) {
      const baseComments = task.comments && task.comments.length > 0 ? task.comments : defaultComments;
      // Every checklist of a completed or archived project has been signed off
      const isProjectClosed = project?.status === 'completed' || project?.lifecycleStatus === 'completed' || project?.lifecycleStatus === 'archived';
      const isTaskCompleted = Boolean(isTaskCompletedProp || isProjectClosed || task.completed || task.status === 'completed');
      const hasApprovalComment = baseComments.some((comment: any) => comment.approvalAction);
      // Completed checklists were approved before this modal existed, so show that approval as a comment
      // ...after an earlier rejection that asked for a fresh photo (shown just below the approval)
      const approver = project?.manager || 'Sarah Johnson';
      const seededAt = Date.now();
      const approvalComment = isTaskCompleted && !hasApprovalComment
        ? [
            {
              id: `approval-seed-${task.id}`,
              user: approver,
              avatar: initialsFor(approver),
              content: 'All checklist items verified. Approved.',
              approvalAction: 'approved' as const,
              timestamp: new Date(seededAt + 2000).toISOString()
            },
            {
              id: `rejection-seed-${task.id}`,
              user: approver,
              avatar: initialsFor(approver),
              content: 'Cable termination photo is unclear and the earthing reading is missing. Please re-upload and resubmit.',
              approvalAction: 'rejected' as const,
              attachments: [{ name: 'cable-termination.jpg', url: '/images/pm/pm-5.jpg' }],
              timestamp: new Date(seededAt + 1000).toISOString()
            }
          ]
        : [];
      setComments([...approvalComment, ...baseComments]);
    }
  }, [task, defaultComments, project?.manager, project?.status, project?.lifecycleStatus, isTaskCompletedProp]);

  const sortedComments = useMemo(() =>
    [...comments].sort((a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ), [comments]
  );

  // Since we only have comments, always return all comments
  const currentComments = sortedComments;

  const seededActivities = useMemo(() => {
    if (!task) return [];
    const assigneeName = leads[0] || assignees[0] || task.assignee;
    return buildSeededWorkActivities({
      taskId: task.id,
      title: task.title,
      createdAt: task.createdAt || task.startDate,
      createdBy: workMeta?.createdBy,
      requestedBy: workMeta?.requestedBy,
      assignedBy: workMeta?.assignedBy,
      assigneeName,
      status: workMeta?.status
    });
  }, [task, workMeta, leads, assignees]);

  const sortActivityItems = (items: WorkActivityItem[]) => {
    const sorted = [...items].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    return activitySort === 'oldest' ? sorted.reverse() : sorted;
  };

  const workActivities = useMemo(
    () => sortActivityItems([...seededActivities, ...sessionActivities]),
    [seededActivities, sessionActivities, activitySort]
  );

  const allActivities = useMemo(() => {
    const commentItems: WorkActivityItem[] = comments.map((comment) => ({
      id: `comment-${comment.id}`,
      type: 'comment' as const,
      user: comment.user,
      avatar: comment.avatar || initialsFor(comment.user),
      action: 'commented',
      timestamp: comment.timestamp,
      status: comment.approvalAction === 'approved' ? 'Approval comment' : comment.approvalAction === 'rejected' ? 'Rejection comment' : undefined,
      commentText: comment.content || comment.text
    }));
    return sortActivityItems([...seededActivities, ...sessionActivities, ...commentItems]);
  }, [comments, seededActivities, sessionActivities, activitySort]);

  const handlePostComment = () => {
    const content = commentText.trim();
    if (!content || !task) return;

    const newComment = {
      id: `new-${Date.now()}`,
      user: 'TIM JERRY',
      avatar: 'T',
      content,
      timestamp: new Date().toISOString()
    };
    const updatedComments = [newComment, ...comments];
    setComments(updatedComments);
    onTaskUpdate?.(task.id, { comments: updatedComments });
    setCommentText('');
    message.success('Comment added');
  };

  const handleEditComment = (commentId: string, text: string) => {
    setEditingCommentId(commentId);
    setEditingCommentText(text);
  };

  const handleSaveEdit = (commentId: string) => {
    if (editingCommentText.trim()) {
      const updatedComments = comments.map(c => 
        c.id === commentId ? { ...c, text: editingCommentText } : c
      );
      setComments(updatedComments);
      if (task) {
        onTaskUpdate?.(task.id, { comments: updatedComments });
      }
      setEditingCommentId(null);
      setEditingCommentText('');
    }
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditingCommentText('');
  };

  const handleDeleteComment = (commentId: string) => {
    const updatedComments = comments.filter(c => c.id !== commentId);
    setComments(updatedComments);
    if (task) {
      onTaskUpdate?.(task.id, { comments: updatedComments });
    }
  };


  const formatTimestamp = (timestamp: string) => {
    const now = new Date();
    const commentTime = new Date(timestamp);
    const diffInHours = Math.floor((now.getTime() - commentTime.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours === 1) {
      return '1 hour ago';
    } else if (diffInHours < 24) {
      return `${diffInHours} hours ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    }
  };


  // Unused function - kept for potential future use
  // const handleSendComment = () => {
  //   if (commentText.trim()) {
  //     // Here you would typically send the comment to your backend
  //     console.log('Sending comment:', commentText);
  //     setCommentText('');
  //     message.success('Comment added successfully');
  //   }
  // };

  const handleMoveToReview = () => {
    if (onTaskUpdate && task) {
      onTaskUpdate(task.id, { 
        status: 'under-review', 
        movedBy: currentUserName 
      } as any);
      message.success(`Task moved to review by ${currentUserName}`);
      onClose();
    }
  };

  const handleWorkStatusChange = (status: string) => {
    if (geoFence?.enabled && (status === 'Working' || status === 'Under Review')) {
      setIsGeoFenceWarningVisible(true);
      return;
    }

    const previousStatus = workStatus;
    setWorkStatus(status);
    onWorkStatusChange?.(status);
    setSessionActivities((prev) => [
      {
        id: `session-status-${Date.now()}`,
        type: 'status',
        user: currentUserName,
        avatar: initialsFor(currentUserName),
        action: `changed status to ${status}`,
        description: previousStatus && previousStatus !== status
          ? `Moved from ${previousStatus} to ${status}`
          : undefined,
        timestamp: new Date().toISOString(),
        status
      },
      ...prev
    ]);
    message.success(`Status updated to ${status}`);
  };

  const isWorkUnderReview = workMeta && workStatus === 'Under Review' && !readOnly;
  const isWorkCompleted = workMeta && workStatus === 'Completed';

  const handleMoveWorkToWorking = () => {
    Modal.confirm({
      title: 'Move to Working?',
      content: 'Are you sure you want to move this work back to Working?',
      okText: 'Move to Working',
      cancelText: 'Cancel',
      centered: true,
      className: 'move-to-working-confirm-modal',
      okButtonProps: {
        className: 'move-to-working-confirm-btn',
        style: { backgroundColor: '#E23151', borderColor: '#E23151' }
      },
      onOk: () => handleWorkStatusChange('Working')
    });
  };

  const handleDateChange = (field: 'start' | 'end' | 'range', date: dayjs.Dayjs | null, range?: [dayjs.Dayjs | null, dayjs.Dayjs | null]) => {
    console.log('handleDateChange called:', {
      field,
      date: date?.format('YYYY-MM-DD'),
      range: range?.map(d => d?.format('YYYY-MM-DD')),
      taskId: task?.id
    });

    if (!task || !onTaskUpdate) return;

    let newStartDate: dayjs.Dayjs | null = localDateRange[0];
    let newEndDate: dayjs.Dayjs | null = localDateRange[1];

    if (field === 'range' && range) {
      newStartDate = range[0];
      newEndDate = range[1];
    } else if (date) {
      if (field === 'start') newStartDate = date;
      if (field === 'end') newEndDate = date;
    }

    if (!newStartDate || !newEndDate) return;

    if (!validateDateRange(newStartDate.format('YYYY-MM-DD'), newEndDate.format('YYYY-MM-DD'))) {
      message.error('Start date cannot be greater than end date');
      setEditingDateField(null);
      return;
    }

    const isUnchanged = (field === 'range')
      ? (!!localDateRange[0]?.isSame(newStartDate, 'day') && !!localDateRange[1]?.isSame(newEndDate, 'day'))
      : (field === 'start' ? !!localDateRange[0]?.isSame(newStartDate, 'day') : !!localDateRange[1]?.isSame(newEndDate, 'day'));

    if (isUnchanged) {
      setEditingDateField(null);
      return;
    }

    const normalizeDependencies = (
      dependencies: any[] = []
    ): Array<{ targetId: string; type: 'FS' | 'SS' | 'FF' | 'SF'; lag: number }> => {
      return dependencies
        .map((dep: any) => {
          const targetId = dep?.targetId || dep?.taskId;
          const depType = dep?.type as 'FS' | 'SS' | 'FF' | 'SF' | undefined;

          if (!targetId || !depType || !['FS', 'SS', 'FF', 'SF'].includes(depType)) {
            return null;
          }

          if (typeof dep?.lag === 'number') {
            return { targetId, type: depType, lag: dep.lag };
          }

          const leadLagUnit = dep?.leadLagUnit || 'days';
          const unitMultiplier = leadLagUnit === 'weeks'
            ? 7
            : leadLagUnit === 'months'
              ? 30
              : leadLagUnit === 'hours'
                ? 1 / 24
                : 1;
          const lagTime = typeof dep?.lagTime === 'number' ? dep.lagTime : 0;
          const leadTime = typeof dep?.leadTime === 'number' ? dep.leadTime : 0;

          return {
            targetId,
            type: depType,
            lag: Math.round((lagTime - leadTime) * unitMultiplier)
          };
        })
        .filter((dep): dep is { targetId: string; type: 'FS' | 'SS' | 'FF' | 'SF'; lag: number } => dep !== null);
    };

    // Convert tasks to ChecklistDates format for analysis
    const checklistDates = (allTasks || [])
      .map(t => {
        const taskStartDateValue = (t as any).dateRange?.[0] || t.startDate || null;
        const taskEndDateValue = (t as any).dateRange?.[1] || t.dueDate || null;
        const taskStartDate = taskStartDateValue ? dayjs(taskStartDateValue) : null;
        const taskEndDate = taskEndDateValue ? dayjs(taskEndDateValue) : null;

        if (!taskStartDate || !taskEndDate || !taskStartDate.isValid() || !taskEndDate.isValid()) {
          return null;
        }

        return {
          id: t.id,
          startDate: taskStartDate.format('YYYY-MM-DD'),
          endDate: taskEndDate.format('YYYY-MM-DD'),
          dependencies: normalizeDependencies((t as any).dependencies || [])
        };
      })
      .filter((checklistDate): checklistDate is {
        id: string;
        startDate: string;
        endDate: string;
        dependencies: Array<{ targetId: string; type: 'FS' | 'SS' | 'FF' | 'SF'; lag: number }>;
      } => checklistDate !== null);

    if (!checklistDates.some(c => c.id === task.id)) {
      checklistDates.push({
        id: task.id,
        startDate: newStartDate.format('YYYY-MM-DD'),
        endDate: newEndDate.format('YYYY-MM-DD'),
        dependencies: normalizeDependencies((task as any).dependencies || [])
      });
    }

    // Create checklist titles map
    const checklistTitles = new Map((allTasks || []).map(t => [t.id, t.title]));
    if (!checklistTitles.has(task.id)) {
      checklistTitles.set(task.id, task.title);
    }

    // Analyze dependency impacts
    const dependencyImpacts = analyzeDependencyImpact(
      task.id,
      newStartDate.format('YYYY-MM-DD'),
      newEndDate.format('YYYY-MM-DD'),
      checklistDates,
      checklistTitles
    ).filter(impact =>
      !dayjs(impact.currentStartDate).isSame(dayjs(impact.revisedStartDate), 'day') ||
      !dayjs(impact.currentEndDate).isSame(dayjs(impact.revisedEndDate), 'day')
    );

    // Analyze project date impact
    let projectDateImpact: ProjectDateImpact | undefined;
    if (project?.endDate) {
      projectDateImpact = analyzeProjectDateImpact(
        project.endDate,
        task.id,
        newStartDate.format('YYYY-MM-DD'),
        newEndDate.format('YYYY-MM-DD'),
        checklistDates,
        checklistTitles
      );
    }

    // Determine if we need to show confirmation
    const hasImpacts = dependencyImpacts.length > 0 || (projectDateImpact?.isAffected === true);

    if (hasImpacts) {
      // Show confirmation modal with impacts
      setPendingDateChange({
        field: field === 'range' ? 'end' : field,
        newDate: field === 'range' ? newEndDate : date!, // We checked date || range above
        dependencyImpacts,
        projectDateImpact,
        newRange: field === 'range' ? [newStartDate, newEndDate] : undefined
      });
      setDateChangeModalVisible(true);
    } else {
      // Apply changes directly
      applyDateChange(
        field,
        field === 'range' ? null : (field === 'start' ? newStartDate : newEndDate),
        dependencyImpacts,
        projectDateImpact,
        field === 'range' ? [newStartDate, newEndDate] : undefined
      );
    }

    setEditingDateField(null);
  };

  const applyDateChange = (
    field: 'start' | 'end' | 'range',
    date: dayjs.Dayjs | null,
    dependencyImpacts: DependencyImpact[] = [],
    projectDateImpact?: ProjectDateImpact,
    range?: [dayjs.Dayjs, dayjs.Dayjs]
  ) => {
    if (!task || !onTaskUpdate) {
      console.log('applyDateChange: Missing task or onTaskUpdate', { task, onTaskUpdate });
      return;
    }

    const currentStartDate = localDateRange[0];
    const currentEndDate = localDateRange[1];

    let newDateRange: [dayjs.Dayjs, dayjs.Dayjs];

    if (field === 'range' && range) {
      newDateRange = range;
    } else if (date) {
      if (field === 'start') {
        const endDate = currentEndDate && currentEndDate.isValid() ? currentEndDate : date;
        newDateRange = [date, endDate];
      } else {
        const startDate = currentStartDate && currentStartDate.isValid() ? currentStartDate : date;
        newDateRange = [startDate, date];
      }
    } else {
      return;
    }

    console.log('Applying date change:', {
      taskId: task.id,
      field,
      newDateRange: newDateRange.map(d => d.format('YYYY-MM-DD')),
      currentDateRange: [currentStartDate, currentEndDate]
    });

    onTaskUpdate(task.id, {
      dateRange: newDateRange,
      startDate: newDateRange[0].format('YYYY-MM-DD'),
      dueDate: newDateRange[1].format('YYYY-MM-DD')
    } as any);
    setLocalDateRange(newDateRange);

    const impactedChecklists = dependencyImpacts.filter(impact => impact.checklistId !== task.id);
    impactedChecklists.forEach(impact => {
      onTaskUpdate(impact.checklistId, {
        dateRange: [dayjs(impact.revisedStartDate), dayjs(impact.revisedEndDate)],
        startDate: impact.revisedStartDate,
        dueDate: impact.revisedEndDate
      } as any);
    });

    if (projectDateImpact?.isAffected && onProjectUpdate) {
      onProjectUpdate({ endDate: projectDateImpact.revisedEndDate });
      message.info(`Project end date updated to ${dayjs(projectDateImpact.revisedEndDate).format('D MMM YYYY')}`);
    }

    message.success('Checklist dates updated successfully');
    if (impactedChecklists.length > 0) {
      message.info(`${impactedChecklists.length} dependent checklist${impactedChecklists.length > 1 ? 's were' : ' was'} updated`);
    }
  };

  const handleDateChangeConfirm = () => {
    if (!pendingDateChange) return;

    applyDateChange(
      pendingDateChange.field,
      pendingDateChange.newDate,
      pendingDateChange.dependencyImpacts,
      pendingDateChange.projectDateImpact,
      pendingDateChange.newRange
    );
    setDateChangeModalVisible(false);
    setPendingDateChange(null);
  };

  const handleMilestoneDateChange = (newDate: dayjs.Dayjs | null) => {
    if (!newDate || !project || !onProjectUpdate) return;

    const dateStr = newDate.format('YYYY-MM-DD');
    const changedAt = dayjs().format('YYYY-MM-DD');
    const storedEmail = localStorage.getItem('userEmail');
    const currentUserName = storedEmail === 'prototype@steam-a.com' ? 'Andrea Meuschke' : 'Sarah Johnson';

    let updatedMilestoneHistory = [...(project.milestoneHistory || [])];

    if (linkedMilestone) {
      updatedMilestoneHistory = updatedMilestoneHistory.map(m => {
        if (m.id !== linkedMilestone.id) return m;

        const updatedMilestone = {
          ...m,
          date: dateStr,
          endDate: dateStr,
          changedAt,
          changedBy: currentUserName,
          isPromotedToFC: true // Force promote to FC
        };

        const existingFCHistory = m.fcHistory || [];
        const latestEntry = existingFCHistory[existingFCHistory.length - 1];

        if (!latestEntry || latestEntry.date !== dateStr) {
          updatedMilestone.fcHistory = [
            ...existingFCHistory,
            {
              version: (latestEntry?.version || 0) + 1,
              date: dateStr,
              changedAt,
              changedBy: currentUserName
            }
          ];
        }

        return updatedMilestone;
      });
    } else if (task) {
      // Create a new milestone for this task if it doesn't already have one
      const newMilestone = {
        id: `milestone-${Date.now()}`,
        name: task.title,
        condition: task.title,
        date: dateStr,
        endDate: dateStr,
        changedAt,
        changedBy: currentUserName,
        isPromotedToFC: true,
        linkedSubStageIds: [task.id],
        fcHistory: [
          {
            version: 1,
            date: dateStr,
            changedAt,
            changedBy: currentUserName
          }
        ]
      };
      updatedMilestoneHistory.push(newMilestone as any);
    }

    onProjectUpdate({ milestoneHistory: updatedMilestoneHistory });

    // Also update the task's due date to match the FC date
    if (task && onTaskUpdate) {
      const currentStartDate = localDateRange[0];
      const newEndDate = newDate;
      const newRange: [dayjs.Dayjs, dayjs.Dayjs] = [
        currentStartDate && currentStartDate.isValid() ? currentStartDate : newEndDate,
        newEndDate
      ];

      onTaskUpdate(task.id, {
        dateRange: newRange,
        startDate: newRange[0].format('YYYY-MM-DD'),
        dueDate: newRange[1].format('YYYY-MM-DD')
      } as any);
      setLocalDateRange(newRange);
    }

    message.success('FC date updated successfully');
  };

  const renderFCUpdateControl = () => (
    <div style={{ position: 'relative' }}>
      <Button
        type="text"
        icon={<FontAwesomeIcon icon={faPlus} />}
        onClick={() => setIsCalendarVisible(!isCalendarVisible)}
        style={{
          width: '24px',
          height: '24px',
          padding: '0',
          border: '1px solid #E23151',
          borderRadius: '6px',
          backgroundColor: '#fff2f0',
          color: '#E23151',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#ffe7e6';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#fff2f0';
        }}
      />
      {isCalendarVisible && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            zIndex: 1300,
            marginTop: '4px',
            padding: '0',
            minWidth: '280px',
            backgroundColor: 'white',
            borderRadius: '8px',
            border: '1px solid #e8e8e8',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            overflow: 'hidden'
          }}
          onClick={(e) => e.stopPropagation()}
          onMouseLeave={() => setIsCalendarVisible(false)}
        >
          <div style={{ padding: '0' }}>
            <DatePicker
              open={true}
              showTime={false}
              format="YYYY-MM-DD"
              inputReadOnly={false}
              allowClear={false}
              suffixIcon={null}
              showToday={true}
              style={{
                border: 'none',
                backgroundColor: 'transparent',
                width: '100%'
              }}
              popupStyle={{
                border: 'none',
                boxShadow: 'none',
                backgroundColor: 'transparent',
                zIndex: 1301,
                padding: '0'
              }}
              panelRender={(panelNode) => (
                <div style={{
                  backgroundColor: 'white',
                  borderRadius: '8px',
                  border: '1px solid #e8e8e8',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                  overflow: 'hidden'
                }}>
                  {panelNode}
                  <div style={{
                    display: 'flex',
                    gap: '8px',
                    justifyContent: 'flex-end',
                    padding: '12px',
                    borderTop: '1px solid #f0f0f0',
                    backgroundColor: '#fafafa'
                  }}>
                    <Button
                      size="small"
                      type="primary"
                      disabled={!tempFCDate}
                      onClick={() => {
                        if (tempFCDate) {
                          handleMilestoneDateChange(dayjs(tempFCDate));
                          setIsCalendarVisible(false);
                          setTempFCDate('');
                        }
                      }}
                      style={{
                        fontSize: '12px',
                        padding: '4px 12px',
                        height: '28px',
                        borderRadius: '4px',
                        backgroundColor: '#E23151',
                        borderColor: '#E23151',
                        color: 'white'
                      }}
                    >
                      OK
                    </Button>
                  </div>
                </div>
              )}
              onChange={(date) => {
                if (date) {
                  setTempFCDate(date.format('YYYY-MM-DD'));
                }
              }}
            />
          </div>
        </div>
      )}
    </div>
  );

  const handleDateChangeCancel = () => {
    setDateChangeModalVisible(false);
    setPendingDateChange(null);
  };

  // Check if all required fields are completed
  const isAllRequiredCompleted = () => {
    if (!effectiveChecklist) return false;

    const formValues = form.getFieldsValue();
    const requiredItems = effectiveChecklist.items.filter(item => item.required && !item.notApplicable);

    return requiredItems.every(item => {
      const value = formValues[item.id] || item.value;
      return value && value !== '';
    });
  };

  const handleStartInlineEdit = (item: ChecklistItem) => {
    setInlineEditingItemId(item.id);
    const isRadio = item.choiceStyle === 'radio';
    const draftType: ChecklistItem['type'] | 'radio' = isRadio ? 'radio' : item.type;
    const isChoice = draftType === 'select' || draftType === 'radio';
    const isMulti = isMultiEntryType(item.type);
    const initialOptions = item.options && item.options.length > 0
      ? [...item.options]
      : isChoice
        ? (draftType === 'radio' ? ['Yes', 'No'] : ['Option 1', 'Option 2'])
        : isMulti
          ? ['']
          : [];

    setInlineEditDraft({
      id: item.id,
      label: item.label || '',
      description: item.description || '',
      type: draftType,
      choiceStyle: item.choiceStyle,
      options: initialOptions,
      assignee: item.assignee || '',
      itemKind: item.itemKind
    });
  };

  const handleCancelInlineEdit = () => {
    setInlineEditingItemId(null);
    setInlineEditDraft(null);
  };

  const handleSaveInlineEdit = () => {
    if (!effectiveChecklist || !inlineEditDraft) return;
    const trimmedLabel = inlineEditDraft.label.trim();
    if (!trimmedLabel) {
      message.warning('Please enter a title');
      return;
    }
    const isRadio = inlineEditDraft.type === 'radio';
    const finalType: ChecklistItem['type'] = isRadio ? 'select' : (inlineEditDraft.type as ChecklistItem['type']);
    const cleanOptions = (inlineEditDraft.options || []).map(o => o.trim()).filter(Boolean);
    const isMulti = isMultiEntryType(finalType);

    const updatedItems = effectiveChecklist.items.map((it) => {
      if (it.id !== inlineEditDraft.id) return it;
      return {
        ...it,
        label: trimmedLabel,
        description: inlineEditDraft.description.trim() || undefined,
        type: finalType,
        choiceStyle: isRadio ? ('radio' as const) : undefined,
        options: (finalType === 'select' || isRadio)
          ? (cleanOptions.length > 0 ? cleanOptions : ['Yes', 'No'])
          : isMulti
            ? (inlineEditDraft.options?.length ? inlineEditDraft.options : [''])
            : undefined,
        assignee: inlineEditDraft.assignee || undefined
      };
    });

    updateChecklist({ ...effectiveChecklist, items: updatedItems });
    message.success(
      inlineEditDraft.itemKind === 'section'
        ? 'Section updated successfully'
        : inlineEditDraft.itemKind === 'checklist'
          ? 'Checklist updated successfully'
          : 'Task updated successfully'
    );
    setInlineEditingItemId(null);
    setInlineEditDraft(null);
  };

  const handleAddNewItem = () => {
    if (!effectiveChecklist || !task) {
      return;
    }

    const newItem: ChecklistItem = {
      id: `item-${Date.now()}`,
      label: 'New Task',
      type: 'string',
      required: true,
      value: '',
      options: [''],
      assignee: task.assignee || assignees[0] || ''
    };

    updateChecklist({
      ...effectiveChecklist,
      items: [...effectiveChecklist.items, newItem]
    });
    handleStartInlineEdit(newItem);

    // Scroll new task into view after render
    requestAnimationFrame(() => {
      const el = document.getElementById(`checklist-item-${newItem.id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const handleConfirmDeleteItem = (item: ChecklistItem) => {
    Modal.confirm({
      title: 'Delete Task',
      content: `Are you sure you want to delete "${item.label || 'this task'}"?`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => {
        if (!effectiveChecklist) return;
        const updatedItems = effectiveChecklist.items.filter((it) => it.id !== item.id);
        updateChecklist({ ...effectiveChecklist, items: updatedItems });
        message.success('Task deleted successfully');
      }
    });
  };

  const handleConfirmDeleteSection = (section: ChecklistItem) => {
    Modal.confirm({
      title: 'Delete Section',
      content: `Are you sure you want to delete section "${section.label || 'this section'}"?`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => {
        if (!effectiveChecklist) return;
        const sectionGroups = groupChecklistItemsBySection(effectiveChecklist.items);
        const targetGroup = sectionGroups.find((g) => g.section?.id === section.id);
        const itemIdsToRemove = new Set<string>();
        itemIdsToRemove.add(section.id);
        if (targetGroup) {
          targetGroup.items.forEach((it) => itemIdsToRemove.add(it.id));
        }
        const updatedItems = effectiveChecklist.items.filter((it) => !itemIdsToRemove.has(it.id));
        updateChecklist({ ...effectiveChecklist, items: updatedItems });
        message.success('Section deleted successfully');
      }
    });
  };

  const handleConfirmDeleteNest = (nestChecklist: ChecklistItem) => {
    Modal.confirm({
      title: 'Delete Checklist',
      content: `Are you sure you want to delete checklist "${nestChecklist.label || 'this checklist'}"?`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => {
        if (!effectiveChecklist) return;
        const updatedItems = effectiveChecklist.items.filter((it) => it.id !== nestChecklist.id);
        updateChecklist({ ...effectiveChecklist, items: updatedItems });
        message.success('Checklist deleted successfully');
      }
    });
  };

  const handleStartInlineEditWorkTitle = () => {
    setInlineWorkTitle(task?.title || workMeta?.templateTitle || '');
    setIsInlineEditingWorkTitle(true);
  };

  const handleSaveInlineWorkTitle = () => {
    const trimmed = inlineWorkTitle.trim();
    if (!trimmed) {
      message.warning('Please enter a work title');
      return;
    }
    if (task) {
      task.title = trimmed;
    }
    if (workMeta) {
      workMeta.templateTitle = trimmed;
    }
    if (onEditWork) {
      onEditWork({
        id: workMeta?.workId || task?.id || '',
        title: trimmed,
        stationName: workMeta?.stationName || workMeta?.location || '',
        lead: leads[0] || workMeta?.lead,
        assignee: assignees[0] || (typeof task?.assignee === 'string' ? task.assignee : '')
      });
    }
    setIsInlineEditingWorkTitle(false);
    message.success('Work title updated successfully');
  };

  const handleOpenEditWorkModal = () => {
    const startVal = localDateRange[0];
    const endVal = localDateRange[1];
    editWorkForm.setFieldsValue({
      title: task?.title || workMeta?.templateTitle || '',
      description: task?.description || '',
      priority: task?.priority || 'medium',
      dateRange: startVal && endVal ? [startVal, endVal] : undefined,
      stationName: workMeta?.stationName || workMeta?.location || '',
      teamLead: leads[0] || workMeta?.lead || '',
      assignee: assignees[0] || (typeof task?.assignee === 'string' ? task.assignee : '') || '',
      primaryApprover: primaryApprovers[0] || workMeta?.primaryApprover || '',
      secondaryApprover: secondaryApprovers[0] || workMeta?.secondaryApprover || ''
    });
    setIsEditWorkModalVisible(true);
  };

  const handleSaveEditWork = async () => {
    try {
      const values = await editWorkForm.validateFields();
      const updates: any = {
        title: values.title,
        description: values.description,
        priority: values.priority
      };
      if (values.dateRange && values.dateRange.length === 2) {
        updates.startDate = values.dateRange[0].format('YYYY-MM-DD');
        updates.dueDate = values.dateRange[1].format('YYYY-MM-DD');
        updates.dateRange = [updates.startDate, updates.dueDate];
        setLocalDateRange([values.dateRange[0], values.dateRange[1]]);
      }
      if (task) {
        task.title = values.title;
        task.description = values.description;
        task.priority = values.priority;
        if (updates.dateRange) {
          (task as any).dateRange = updates.dateRange;
          task.dueDate = updates.dueDate;
          task.startDate = updates.startDate;
        }
        if (values.assignee) {
          task.assignee = values.assignee;
        }
        if (onTaskUpdate) {
          onTaskUpdate(task.id, updates);
        }
      }
      if (workMeta) {
        if (values.stationName) workMeta.stationName = values.stationName;
        if (values.teamLead) workMeta.lead = values.teamLead;
        if (values.primaryApprover) workMeta.primaryApprover = values.primaryApprover;
        if (values.secondaryApprover) workMeta.secondaryApprover = values.secondaryApprover;
        if (values.dateRange && values.dateRange.length === 2) {
          workMeta.scheduledDateDisplay = `${values.dateRange[0].format('DD MMM YYYY').toUpperCase()} - ${values.dateRange[1].format('DD MMM YYYY').toUpperCase()}`;
        }
      }
      if (values.teamLead) {
        setLeads([values.teamLead]);
      }
      if (values.assignee) {
        setAssignees([values.assignee]);
      }
      if (values.primaryApprover) {
        setPrimaryApprovers([values.primaryApprover]);
      }
      if (values.secondaryApprover) {
        setSecondaryApprovers([values.secondaryApprover]);
      }
      if (onEditWork) {
        onEditWork({
          id: workMeta?.workId || task?.id || '',
          ...updates,
          stationName: values.stationName,
          lead: values.teamLead,
          assignee: values.assignee
        });
      }
      setIsEditWorkModalVisible(false);
      message.success('Work details updated successfully');
    } catch (err) {
      console.error('Validation failed:', err);
    }
  };

  const handleConfirmDeleteWork = () => {
    const workTitle = task?.title || workMeta?.templateTitle || 'this work';
    Modal.confirm({
      title: 'Delete Work',
      icon: <FontAwesomeIcon icon={faTrash} style={{ color: '#ff4d4f', marginRight: 8 }} />,
      content: `Are you sure you want to delete "${workTitle}"? This action cannot be undone.`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      zIndex: 2200,
      onOk: () => {
        message.success(`Work "${workTitle}" deleted successfully`);
        const workId = workMeta?.workId || task?.id || '';
        if (onDeleteWork && workId) {
          onDeleteWork(workId);
        }
        onClose();
      }
    });
  };

  const isMultiEntryType = (type: ChecklistItem['type']) => (
    type === 'string' || type === 'number' || type === 'date' || type === 'image' || type === 'document'
  );

  const getMultiEntryOptions = (item: ChecklistItem): string[] => {
    if (!isMultiEntryType(item.type)) {
      return [];
    }
    const matchCount = (() => {
      const m = (item.label || item.description || '').match(/upload\s+(\d+)\s+(photo|image|file|media)/i);
      return m ? parseInt(m[1], 10) : 0;
    })();
    const rawEntries = item.options?.length && (item.options.length > 1 || item.options[0])
      ? item.options
      : matchCount > 1
        ? Array.from({ length: matchCount }, (_, i) => `Photo ${i + 1}`)
        : (item.options?.length ? item.options : ['']);
    return rawEntries;
  };

  const handleChecklistItemTypeChange = (itemId: string, newType: ChecklistItem['type'] | 'radio') => {
    if (!effectiveChecklist) return;
    const updatedItems = effectiveChecklist.items.map(item => {
      if (item.id !== itemId) return item;
      const nextType: ChecklistItem['type'] = newType === 'radio' ? 'select' : newType;
      const updated: ChecklistItem = {
        ...item,
        type: nextType,
        choiceStyle: newType === 'radio' ? 'radio' : undefined
      };
      const wasMultiEntryType = isMultiEntryType(item.type);
      if (nextType === 'select' && !updated.options?.length) {
        updated.options = newType === 'radio' ? ['Yes', 'No'] : ['Option 1', 'Option 2', 'Option 3'];
      } else if (isMultiEntryType(nextType) && (!wasMultiEntryType || !updated.options?.length)) {
        updated.options = [''];
      }
      return updated;
    });
    updateChecklist({ ...effectiveChecklist, items: updatedItems });
  };

  const handleChecklistItemLabelChange = (itemId: string, newLabel: string) => {
    if (!effectiveChecklist) return;
    const updatedItems = effectiveChecklist.items.map(item =>
      item.id === itemId ? { ...item, label: newLabel } : item
    );
    updateChecklist({ ...effectiveChecklist, items: updatedItems });
  };

  const handleChecklistItemNotApplicable = (itemId: string, notApplicable: boolean) => {
    if (!effectiveChecklist) return;
    const updatedItems = effectiveChecklist.items.map(item =>
      item.id === itemId ? { ...item, notApplicable } : item
    );
    updateChecklist({ ...effectiveChecklist, items: updatedItems });
  };

  const handleChecklistItemOptionChange = (itemId: string, optionIndex: number, value: string) => {
    if (!effectiveChecklist) return;
    const updatedItems = effectiveChecklist.items.map(item => {
      if (item.id !== itemId) return item;
      const nextOptions = getMultiEntryOptions(item);
      nextOptions[optionIndex] = value;
      return { ...item, options: nextOptions };
    });
    updateChecklist({ ...effectiveChecklist, items: updatedItems });
  };

  const handleChecklistItemAddAnother = (itemId: string) => {
    if (!effectiveChecklist) return;
    const updatedItems = effectiveChecklist.items.map(item => {
      if (item.id !== itemId || !isMultiEntryType(item.type)) return item;
      const nextOptions = getMultiEntryOptions(item);
      const slotLimit = isMediaAttachmentType(item.dataType) || item.type === 'image' || item.type === 'document'
        ? mediaUploadSlotLimit(item.dataType || item.type, nextOptions)
        : maxMultiInputSlots(item.dataType || item.type);
      if (isMediaUploadRestricted(item.dataType || item.type, nextOptions)) return item;
      if (nextOptions.length >= slotLimit) return item;
      const slotValues = Array.isArray(item.value)
        ? [...item.value]
        : item.value != null && item.value !== ''
          ? [item.value]
          : nextOptions.map(() => '');
      while (slotValues.length < nextOptions.length) slotValues.push('');
      return {
        ...item,
        options: [...nextOptions, ''],
        value: [...slotValues, '']
      };
    });
    updateChecklist({ ...effectiveChecklist, items: updatedItems });
  };

  const handleChecklistItemSlotMedia = (itemId: string, optionIndex: number, src: string) => {
    if (!effectiveChecklist) return;
    const updatedItems = effectiveChecklist.items.map((item) => {
      if (item.id !== itemId) return item;
      const options = getMultiEntryOptions(item);
      const slotValues = Array.isArray(item.value)
        ? [...item.value]
        : item.value != null && item.value !== ''
          ? [String(item.value)]
          : options.map(() => '');
      while (slotValues.length < options.length) slotValues.push('');
      slotValues[optionIndex] = src;
      return { ...item, value: slotValues };
    });
    updateChecklist({ ...effectiveChecklist, items: updatedItems });
    if (onTaskUpdate && task) {
      const next = updatedItems.find((item) => item.id === itemId);
      onTaskUpdate(task.id, { [itemId]: next?.value } as Partial<Task>);
    }
  };

  const handleChecklistItemRemoveOption = (itemId: string, optionIndex: number) => {
    if (!effectiveChecklist) return;
    const updatedItems = effectiveChecklist.items.map(item => {
      if (item.id !== itemId || !isMultiEntryType(item.type)) return item;
      const nextOptions = getMultiEntryOptions(item).filter((_, index) => index !== optionIndex);
      const slotValues = Array.isArray(item.value)
        ? [...item.value]
        : item.value != null && item.value !== ''
          ? [String(item.value)]
          : [];
      const nextValues = slotValues.filter((_, index) => index !== optionIndex);
      return {
        ...item,
        options: nextOptions.length > 0 ? nextOptions : [''],
        value: nextValues.length > 0 ? nextValues : undefined
      };
    });
    updateChecklist({ ...effectiveChecklist, items: updatedItems });
  };

  const mapTemplateDataTypeToChecklist = (dataType?: string): ChecklistItem['type'] => {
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

  const applyTemplateChange = (templateId: string) => {
    const template = WORK_MOCK_TEMPLATES.find((item) => item.templateId === templateId) || DEFAULT_WORK_TEMPLATE;
    const templateTasks = getTemplateTasks(template);
    const taskId = task?.id || effectiveChecklist?.taskId || 'work-task';

    setActiveTemplateId(template.templateId);
    setActiveTemplateTitle(template.templateTitle);
    setPendingTemplateId(template.templateId);
    setIsEditingTemplate(false);

    updateChecklist({
      taskId,
      items: templateTasks.map((templateTask) => ({
        id: templateTask.id,
        type: isDocumentEvidenceItem(templateTask)
          ? 'document'
          : mapTemplateDataTypeToChecklist(templateTask.dataType),
        label: templateTask.description,
        required: templateTask.required,
        options: exampleAttachmentRemarks(templateTask) ?? templateTask.options,
        placeholder: templateTask.description,
        dataType: templateTask.dataType,
        optionLinkedTaskIds: templateTask.optionLinkedTaskIds,
        defaultValue: templateTask.defaultValue,
        isReadOnly: templateTask.isReadOnly,
        value: exampleAttachmentValues(templateTask) ?? (templateTask.isReadOnly ? templateTask.defaultValue : undefined),
        choiceStyle: templateTask.dataType === 'radio' ? 'radio' : undefined,
        itemKind: templateTask.itemKind
      }))
    });

    onTemplateChange?.(template.templateId, template.templateTitle);
    message.success(`Template changed to "${template.templateTitle}"`);
  };

  const handleConfirmTemplateChange = () => {
    if (pendingTemplateId === activeTemplateId) {
      setIsEditingTemplate(false);
      return;
    }

    const nextTemplate = WORK_MOCK_TEMPLATES.find((item) => item.templateId === pendingTemplateId);
    Modal.confirm({
      title: 'Change template?',
      content: `Changing the template to "${nextTemplate?.templateTitle || 'the selected template'}" will replace the current task list. Any progress on existing tasks may be lost. Do you want to continue?`,
      okText: 'Change template',
      okType: 'danger',
      cancelText: 'Cancel',
      centered: true,
      zIndex: 11000,
      onOk: () => applyTemplateChange(pendingTemplateId),
      onCancel: () => {
        setPendingTemplateId(activeTemplateId);
      }
    });
  };

  const handleCancelTemplateEdit = () => {
    setPendingTemplateId(activeTemplateId);
    setIsEditingTemplate(false);
  };

  // Create completed checklist items when in completed state
  const getCompletedChecklist = () => {
    if (!effectiveChecklist || !isCompletedState) return effectiveChecklist;

    return {
      ...effectiveChecklist,
      items: effectiveChecklist.items.map(item => ({
        ...item,
        value: item.value || getCompletedValue(item)
      }))
    };
  };

  const getCompletedValue = (item: ChecklistItem) => {
    switch (item.type) {
      case 'string':
        return 'Completed successfully';
      case 'select':
        return item.options?.[0] || 'All Present';
      case 'date':
        return new Date().toISOString();
      case 'image':
        return item.options && item.options.length > 1
          ? item.options.map((_, index) => `site-photo-${index + 1}.jpg`)
          : 'site-photo-completed.jpg';
      case 'document':
        return item.options && item.options.length > 1
          ? item.options.map((option) => `${(option || 'attachment').toLowerCase().replace(/\s+/g, '-')}.pdf`)
          : 'compliance-report.pdf';
      case 'video':
        return 'installation-video.mp4';
      case 'textarea':
        return 'All requirements have been met and verified according to project specifications.';
      case 'number':
        return '100';
      case 'email':
        return 'user@example.com';
      case 'none':
        return '';
      default:
        return 'Completed';
    }
  };

  const renderChecklistItem = (item: ChecklistItem, displayNumber?: string) => {
    const { type, label, value, options, placeholder, description, notApplicable } = item;
    const isCompactFill = !allowTemplateEdit;
    if (item.itemKind === 'section') {
      return (
        <div
          key={item.id}
          id={`checklist-item-${item.id}`}
          className={`checklist-work-task checklist-work-task--section${allowTemplateEdit ? '' : ' checklist-work-task--no-check'}`}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            {inlineEditingItemId === item.id && inlineEditDraft ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, marginRight: 8 }} onClick={(e) => e.stopPropagation()}>
                <Input
                  size="small"
                  value={inlineEditDraft.label}
                  autoFocus
                  onChange={(e) => setInlineEditDraft(prev => prev ? { ...prev, label: e.target.value } : null)}
                  onPressEnter={handleSaveInlineEdit}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') handleCancelInlineEdit();
                  }}
                  style={{ maxWidth: 360, fontWeight: 600, fontSize: 14 }}
                  placeholder="Section title"
                />
                <Button
                  size="small"
                  type="primary"
                  className="checklist-work-inline-save-btn"
                  style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
                  icon={<FontAwesomeIcon icon={faCheck} />}
                  onClick={handleSaveInlineEdit}
                />
                <Button size="small" icon={<FontAwesomeIcon icon={faXmark} />} onClick={handleCancelInlineEdit} />
              </div>
            ) : (
              <Text
                strong
                style={{ fontSize: 14, color: '#1e293b' }}
              >
                {label}
              </Text>
            )}
            {!readOnly && (
              <Dropdown
                menu={{
                  items: [
                    {
                      key: 'edit',
                      label: 'Edit',
                      icon: <FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />,
                      onClick: () => handleStartInlineEdit(item)
                    },
                    {
                      key: 'delete',
                      label: 'Delete',
                      icon: <FontAwesomeIcon icon={faTrash} style={{ color: '#ff4d4f' }} />,
                      danger: true,
                      onClick: () => handleConfirmDeleteItem(item)
                    }
                  ]
                }}
                trigger={['click']}
                placement="bottomRight"
              >
                <Button
                  type="text"
                  size="small"
                  className="checklist-work-task-more-btn"
                  icon={<FontAwesomeIcon icon={faEllipsisVertical} />}
                  aria-label="Section options"
                  onClick={(e) => e.stopPropagation()}
                />
              </Dropdown>
            )}
          </div>
        </div>
      );
    }
    if (item.itemKind === 'checklist') {
      return (
        <div
          key={item.id}
          id={`checklist-item-${item.id}`}
          className={`checklist-work-task checklist-work-task--checklist${allowTemplateEdit ? '' : ' checklist-work-task--no-check'}`}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1, minWidth: 0, marginRight: 8 }}>
              {allowTemplateEdit && (displayNumber || taskNumbers.get(item.id)) ? (
                <span className="checklist-work-task-number">{displayNumber || taskNumbers.get(item.id)}.</span>
              ) : null}
              {inlineEditingItemId === item.id && inlineEditDraft ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }} onClick={(e) => e.stopPropagation()}>
                  <Input
                    size="small"
                    value={inlineEditDraft.label}
                    autoFocus
                    onChange={(e) => setInlineEditDraft(prev => prev ? { ...prev, label: e.target.value } : null)}
                    onPressEnter={handleSaveInlineEdit}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') handleCancelInlineEdit();
                    }}
                    style={{ maxWidth: 360, fontWeight: 600, fontSize: 13 }}
                    placeholder="Checklist title"
                  />
                  <Button
                    size="small"
                    type="primary"
                    className="checklist-work-inline-save-btn"
                    style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
                    icon={<FontAwesomeIcon icon={faCheck} />}
                    onClick={handleSaveInlineEdit}
                  />
                  <Button size="small" icon={<FontAwesomeIcon icon={faXmark} />} onClick={handleCancelInlineEdit} />
                </div>
              ) : (
                <Text
                  strong
                  style={{ fontSize: 13, color: '#334155' }}
                >
                  {label}
                </Text>
              )}
            </div>
            {!readOnly && (
              <Dropdown
                menu={{
                  items: [
                    {
                      key: 'edit',
                      label: 'Edit',
                      icon: <FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />,
                      onClick: () => handleStartInlineEdit(item)
                    },
                    {
                      key: 'delete',
                      label: 'Delete',
                      icon: <FontAwesomeIcon icon={faTrash} style={{ color: '#ff4d4f' }} />,
                      danger: true,
                      onClick: () => handleConfirmDeleteItem(item)
                    }
                  ]
                }}
                trigger={['click']}
                placement="bottomRight"
              >
                <Button
                  type="text"
                  size="small"
                  className="checklist-work-task-more-btn"
                  icon={<FontAwesomeIcon icon={faEllipsisVertical} />}
                  aria-label="Checklist options"
                  onClick={(e) => e.stopPropagation()}
                />
              </Dropdown>
            )}
          </div>
        </div>
      );
    }
    const instructionNone = isNoneTask(item);
    const isCompleted = !instructionNone && !item.isReadOnly && item.choiceStyle !== 'radio' && Boolean(value && value !== '');
    const isNACard = Boolean(notApplicable);
    const multiEntryOptions = getMultiEntryOptions(item);
    const showTaskCheckbox = allowTemplateEdit && !isNACard && !item.isReadOnly && !instructionNone;
    const keepTaskBodyOpen = !allowTemplateEdit;
    const taskNumber = allowTemplateEdit ? (displayNumber || taskNumbers.get(item.id)) : undefined;
    const isYesNoRadio = type === 'select' && item.choiceStyle === 'radio';
    const yesNoControl = isYesNoRadio ? (
      <Radio.Group
        className="checklist-work-task-yesno"
        value={item.value}
        disabled={readOnly}
        onChange={(e) => handleChecklistItemValueChange(item.id, e.target.value)}
      >
        <Space size={isCompactFill ? 12 : 16} wrap={false}>
          {options?.map((option) => (
            <Radio key={option} value={option}>{option}</Radio>
          ))}
        </Space>
      </Radio.Group>
    ) : null;

    if (inlineEditingItemId === item.id && inlineEditDraft) {
      return (
        <div
          key={item.id}
          id={`checklist-item-${item.id}`}
          className="checklist-work-task checklist-work-task--inline-editing"
          style={{
            border: '1.5px solid #E23151',
            borderRadius: 8,
            padding: '12px 14px',
            background: '#ffffff',
            boxShadow: '0 2px 8px rgba(226, 49, 81, 0.12)',
            marginBottom: 10
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Row 1: Task Number + Title + Data Type + Assignee */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            {taskNumber && (
              <span className="checklist-work-task-number" style={{ fontWeight: 700, fontSize: 13, color: '#E23151' }}>
                {taskNumber}.
              </span>
            )}
            <Input
              size="small"
              value={inlineEditDraft.label}
              onChange={(e) => setInlineEditDraft(prev => prev ? { ...prev, label: e.target.value } : null)}
              placeholder="Task title *"
              style={{ flex: '1 1 200px', fontWeight: 600, fontSize: 13 }}
              autoFocus
              onPressEnter={handleSaveInlineEdit}
              onKeyDown={(e) => {
                if (e.key === 'Escape') handleCancelInlineEdit();
              }}
            />
            <Select
              size="small"
              value={inlineEditDraft.type}
              onChange={(val) => {
                setInlineEditDraft(prev => {
                  if (!prev) return null;
                  const isRadio = val === 'radio';
                  const isChoice = val === 'select' || isRadio;
                  const isMulti = isMultiEntryType(val as ChecklistItem['type']);
                  const prevIsChoice = prev.type === 'select' || prev.type === 'radio';
                  const prevIsMulti = isMultiEntryType(prev.type as ChecklistItem['type']);

                  let nextOptions = prev.options;
                  if (isChoice && (!prevIsChoice || !prev.options || prev.options.length === 0)) {
                    nextOptions = isRadio ? ['Yes', 'No'] : ['Option 1', 'Option 2'];
                  } else if (isMulti && (!prevIsMulti || !prev.options || prev.options.length === 0)) {
                    nextOptions = [''];
                  } else if (!isChoice && !isMulti) {
                    nextOptions = [];
                  }
                  return {
                    ...prev,
                    type: val as ChecklistItem['type'] | 'radio',
                    choiceStyle: isRadio ? 'radio' : undefined,
                    options: nextOptions
                  };
                });
              }}
              style={{ width: 120 }}
              options={[
                { value: 'string', label: 'Text' },
                { value: 'number', label: 'Number' },
                { value: 'textarea', label: 'Long Text' },
                { value: 'date', label: 'Date' },
                { value: 'select', label: 'Dropdown' },
                { value: 'radio', label: 'Radio' },
                { value: 'image', label: 'Image' },
                { value: 'video', label: 'Video' },
                { value: 'document', label: 'Document' },
                { value: 'email', label: 'Email' },
                { value: 'none', label: 'None' }
              ]}
            />
            <Select
              size="small"
              value={inlineEditDraft.assignee || undefined}
              placeholder="Select assignee"
              allowClear
              onChange={(val) => setInlineEditDraft(prev => prev ? { ...prev, assignee: val } : null)}
              style={{ width: 140 }}
              options={[
                { value: 'Sarah Johnson', label: 'Sarah Johnson' },
                { value: 'Mike Chen', label: 'Mike Chen' },
                { value: 'Alex Rodriguez', label: 'Alex Rodriguez' },
                { value: 'Emily Davis', label: 'Emily Davis' },
                { value: 'David Kim', label: 'David Kim' },
                { value: 'James Carter', label: 'James Carter' },
                { value: 'Marcus Hale', label: 'Marcus Hale' },
                { value: 'Andrea Meuschke', label: 'Andrea Meuschke' }
              ]}
            />
          </div>

          {/* Row 2: Description */}
          <div style={{ marginBottom: 8 }}>
            <Input.TextArea
              size="small"
              rows={2}
              value={inlineEditDraft.description}
              onChange={(e) => setInlineEditDraft(prev => prev ? { ...prev, description: e.target.value } : null)}
              placeholder="Enter task description or instructions (optional)"
              style={{ fontSize: 12 }}
            />
          </div>

          {/* Dropdown / Radio Choices Editor */}
          {(inlineEditDraft.type === 'select' || inlineEditDraft.type === 'radio') && (
            <div style={{ background: '#f8fafc', padding: '8px 10px', borderRadius: 6, marginBottom: 10, border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {inlineEditDraft.type === 'radio' ? 'Radio Choices' : 'Dropdown Choices'}
              </div>
              <Space direction="vertical" style={{ width: '100%' }} size={6}>
                {(inlineEditDraft.options || []).map((opt, optIdx) => (
                  <div key={optIdx} className="work-choice-option-row" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input
                      type="radio"
                      disabled
                      className="work-choice-option-indicator"
                      style={{ margin: 0, opacity: 0.5 }}
                    />
                    <Input
                      size="small"
                      value={opt}
                      placeholder={`Option ${optIdx + 1}`}
                      onChange={(e) => {
                        const next = [...(inlineEditDraft.options || [])];
                        next[optIdx] = e.target.value;
                        setInlineEditDraft(prev => prev ? { ...prev, options: next } : null);
                      }}
                      style={{ flex: 1, fontSize: 12 }}
                    />
                    {(inlineEditDraft.options || []).length > 1 && (
                      <Button
                        type="text"
                        size="small"
                        danger
                        icon={<FontAwesomeIcon icon={faTrash} style={{ fontSize: 11 }} />}
                        onClick={() => {
                          const next = (inlineEditDraft.options || []).filter((_, idx) => idx !== optIdx);
                          setInlineEditDraft(prev => prev ? { ...prev, options: next } : null);
                        }}
                      />
                    )}
                  </div>
                ))}
                <Button
                  type="dashed"
                  size="small"
                  icon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
                  onClick={() => {
                    const next = [...(inlineEditDraft.options || []), `Option ${(inlineEditDraft.options || []).length + 1}`];
                    setInlineEditDraft(prev => prev ? { ...prev, options: next } : null);
                  }}
                  style={{ width: '100%', fontSize: 12, marginTop: 2 }}
                >
                  Add Option
                </Button>
              </Space>
            </div>
          )}

          {/* Multi-Response Slots & Remarks Editor (matching WorkTemplateCanvas) */}
          {isMultiEntryType(inlineEditDraft.type as ChecklistItem['type']) && (() => {
            const currentOptions = inlineEditDraft.options && inlineEditDraft.options.length > 0 ? inlineEditDraft.options : [''];
            const showRemarks = showsPerSlotRemarks(inlineEditDraft.type, currentOptions.length);
            const isMedia = inlineEditDraft.type === 'image' || inlineEditDraft.type === 'document' || inlineEditDraft.type === 'video';
            const maxSlots = isMedia ? 20 : 4;
            const uploadLabel = inlineEditDraft.type === 'image' ? 'image' : inlineEditDraft.type === 'document' ? 'document' : 'media';

            return (
              <div style={{ background: '#f8fafc', padding: '8px 10px', borderRadius: 6, marginBottom: 10, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {isMedia ? 'Upload Slots & Remarks' : 'Response & Remarks'}
                </div>
                <Space direction="vertical" style={{ width: '100%' }} size={6}>
                  {currentOptions.map((opt, optIdx) => (
                    <div key={optIdx} className="work-choice-option-row" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 3 }}>
                        {inlineEditDraft.type === 'string' && (
                          <Input placeholder="Response" size="small" disabled style={{ fontSize: 12 }} />
                        )}
                        {inlineEditDraft.type === 'number' && (
                          <Input placeholder="Response" size="small" disabled type="number" style={{ fontSize: 12 }} />
                        )}
                        {inlineEditDraft.type === 'date' && (
                          <DatePicker placeholder="Response" size="small" disabled style={{ width: '100%', fontSize: 12 }} />
                        )}
                        {isMedia && (
                          <Button type="dashed" size="small" disabled style={{ fontSize: 12 }}>
                            + Upload {uploadLabel}
                          </Button>
                        )}
                      </div>
                      {showRemarks && (
                        <Input
                          size="small"
                          value={opt}
                          placeholder={currentOptions.length === 1 && isMedia ? 'Remarks' : `Remarks ${optIdx + 1}`}
                          onChange={(e) => {
                            const next = [...currentOptions];
                            next[optIdx] = e.target.value;
                            setInlineEditDraft(prev => prev ? { ...prev, options: next } : null);
                          }}
                          style={{ flex: 1, fontSize: 12 }}
                        />
                      )}
                      {currentOptions.length > 1 && (
                        <Button
                          type="text"
                          size="small"
                          danger
                          icon={<FontAwesomeIcon icon={faTrash} style={{ fontSize: 11 }} />}
                          onClick={() => {
                            const next = currentOptions.filter((_, idx) => idx !== optIdx);
                            setInlineEditDraft(prev => prev ? { ...prev, options: next.length > 0 ? next : [''] } : null);
                          }}
                        />
                      )}
                    </div>
                  ))}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                    {currentOptions.length < maxSlots && (
                      <Button
                        type="text"
                        size="small"
                        className="add-option-button"
                        style={{ color: '#E23151', fontSize: 12, padding: 0 }}
                        icon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
                        onClick={() => {
                          const next = [...currentOptions, ''];
                          setInlineEditDraft(prev => prev ? { ...prev, options: next } : null);
                        }}
                      >
                        + Add Another
                      </Button>
                    )}
                  </div>
                </Space>
              </div>
            );
          })()}

          {/* Footer buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, paddingTop: 6, borderTop: '1px solid #f1f5f9' }}>
            <Button size="small" onClick={handleCancelInlineEdit}>
              Cancel
            </Button>
            <Button
              size="small"
              type="primary"
              className="checklist-work-inline-save-btn"
              style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
              onClick={handleSaveInlineEdit}
            >
              Save
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div
        key={item.id}
        id={`checklist-item-${item.id}`}
        className={`checklist-work-task${isNACard ? ' checklist-work-task--na' : ''}${isCompleted && !keepTaskBodyOpen ? ' checklist-work-task--done' : ''}${showTaskCheckbox ? '' : ' checklist-work-task--no-check'}${isCompactFill && isYesNoRadio ? ' checklist-work-task--row' : ''}${isCompactFill && instructionNone ? ' checklist-work-task--instruction' : ''}${isCompactFill && checklistItemHasAnswer(item) && isYesNoRadio ? ' checklist-work-task--answered' : ''}`}
      >
        {showTaskCheckbox && (
          <div className="checklist-work-task-check">
            <Checkbox
              checked={isCompleted}
              disabled={readOnly}
              onChange={(e) => {
                handleChecklistItemValueChange(item.id, e.target.checked ? 'Completed' : '');
              }}
            />
          </div>
        )}

        <div className="checklist-work-task-main">
          <div className="checklist-work-task-header">
            <div className="checklist-work-task-title">
              {taskNumber ? (
                <span className="checklist-work-task-number">{taskNumber}.</span>
              ) : null}
              <span
                className="checklist-work-task-heading"
                style={{
                  color: isNACard ? '#8c8c8c' : '#262626',
                  cursor: 'default'
                }}
              >
                {label || 'Untitled task'}
              </span>
            </div>

            <div className="checklist-work-task-header-actions">
              {isCompactFill && yesNoControl}
              {allowTemplateEdit && !readOnly && (
                <Select
                  value={item.choiceStyle === 'radio' ? 'radio' : type}
                  size="small"
                  onChange={(value) => handleChecklistItemTypeChange(item.id, value as ChecklistItem['type'] | 'radio')}
                  style={{ minWidth: 110, fontSize: '12px' }}
                  getPopupContainer={(node) => node.parentElement ?? document.body}
                  dropdownStyle={{ zIndex: 10002 }}
                  options={[
                    { value: 'none', label: 'None' },
                    { value: 'string', label: 'Text' },
                    { value: 'number', label: 'Number' },
                    { value: 'textarea', label: 'Long Text' },
                    { value: 'date', label: 'Date' },
                    { value: 'select', label: 'Dropdown' },
                    { value: 'radio', label: 'Radio' },
                    { value: 'image', label: 'Image' },
                    { value: 'video', label: 'Video' },
                    { value: 'document', label: 'Document' },
                    { value: 'email', label: 'Email' }
                  ]}
                />
              )}

              {!readOnly && !hideNotApplicable && (
                isNACard ? (
                  <Button
                    type="link"
                    size="small"
                    onClick={() => handleChecklistItemNotApplicable(item.id, false)}
                    style={{ fontSize: '11px', padding: '0 4px', color: '#E23151' }}
                  >
                    Mark as applicable
                  </Button>
                ) : (
                  <Tooltip title="Mark as Not Applicable">
                    <Button
                      type="text"
                      size="small"
                      icon={<FontAwesomeIcon icon={faBan} />}
                      onClick={() => handleChecklistItemNotApplicable(item.id, true)}
                      style={{
                        color: '#ff4d4f',
                        fontSize: '11px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '0 4px'
                      }}
                    >
                      Not Applicable
                    </Button>
                  </Tooltip>
                )
              )}

              {!readOnly && (
                <Dropdown
                  menu={{
                    items: [
                      {
                        key: 'edit',
                        label: 'Edit',
                        icon: <FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />,
                        onClick: () => handleStartInlineEdit(item)
                      },
                      {
                        key: 'delete',
                        label: 'Delete',
                        icon: <FontAwesomeIcon icon={faTrash} style={{ color: '#ff4d4f' }} />,
                        danger: true,
                        onClick: () => handleConfirmDeleteItem(item)
                      }
                    ]
                  }}
                  trigger={['click']}
                  placement="bottomRight"
                >
                  <Button
                    type="text"
                    size="small"
                    className="checklist-work-task-more-btn"
                    icon={<FontAwesomeIcon icon={faEllipsisVertical} />}
                    aria-label="More actions"
                    onClick={(e) => e.stopPropagation()}
                  />
                </Dropdown>
              )}
            </div>
          </div>

          {!isNACard && description && (
            <Text type="secondary" className="checklist-work-task-description">
              {description}
            </Text>
          )}

          {!instructionNone && !isNACard && (!isCompleted || keepTaskBodyOpen) && !readOnly && !(isCompactFill && isYesNoRadio) && (
            <div className="checklist-work-task-body">
                {isReadOnlyParagraphItem(item) ? (
                  String(item.value ?? item.defaultValue ?? '').trim() ? (
                    <p className="work-readonly-paragraph">
                      {String(item.value ?? item.defaultValue ?? '')}
                    </p>
                  ) : null
                ) : (
                <>
                {isMultiEntryType(type) && (() => {
                  const isPhotoGallery =
                    type === 'image' || isMediaAttachmentType(item.dataType)
                  const slotNodes = multiEntryOptions.map((option, optionIndex) => {
                      const isMediaSlot =
                        type === 'image' ||
                        type === 'document' ||
                        isMediaAttachmentType(item.dataType)
                      const remarksEditable =
                        !readOnly && (!isCompactFill || isMediaSlot)
                      return (
                      <div
                        key={`${item.id}-option-${optionIndex}`}
                        className={isPhotoGallery ? 'checklist-media-tile' : isMediaSlot ? 'checklist-media-row' : undefined}
                        style={
                          isMediaSlot
                            ? undefined
                            : {
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                              }
                        }
                      >
                        <div style={isMediaSlot ? undefined : { flex: 3 }}>
                          {type === 'string' && (
                            <Input
                              placeholder={option || placeholder || 'Response'}
                              size="small"
                              style={{ fontSize: '12px' }}
                              onChange={(e) => {
                                if (onTaskUpdate && task) {
                                  const key = optionIndex === 0 ? item.id : `${item.id}_${optionIndex}`;
                                  onTaskUpdate(task.id, { [key]: e.target.value });
                                }
                              }}
                            />
                          )}

                          {type === 'number' && (
                            <InputNumber
                              placeholder={option || placeholder || 'Response'}
                              size="small"
                              style={{ fontSize: '12px', width: '100%' }}
                              onChange={(inputValue) => {
                                if (onTaskUpdate && task) {
                                  const key = optionIndex === 0 ? item.id : `${item.id}_${optionIndex}`;
                                  onTaskUpdate(task.id, { [key]: inputValue });
                                }
                              }}
                            />
                          )}

                          {type === 'image' && (() => {
                            const slotValues = Array.isArray(item.value) ? item.value : (item.value != null && item.value !== '' ? [item.value] : [])
                            const slotValue = slotValues[optionIndex]
                            const src = typeof slotValue === 'string' ? slotValue : ''
                            const isThumb = src.startsWith('data:image') || /\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(src) || src.startsWith('/images/')
                            const fileLabel = src.startsWith('data:')
                              ? (option || `Attachment ${optionIndex + 1}`)
                              : src.split(/[/\\]/).pop() || src
                            const storeUpload = (file: File) => {
                              if (file.type.startsWith('image/')) {
                                const reader = new FileReader()
                                reader.onload = () => handleChecklistItemSlotMedia(item.id, optionIndex, String(reader.result || ''))
                                reader.readAsDataURL(file)
                              } else {
                                handleChecklistItemSlotMedia(item.id, optionIndex, file.name)
                              }
                            }
                            return (
                              <div className="checklist-media-preview">
                                <Upload
                                  accept="image/*,video/*,.pdf,.doc,.docx"
                                  showUploadList={false}
                                  disabled={readOnly}
                                  beforeUpload={(file) => {
                                    storeUpload(file)
                                    return false
                                  }}
                                >
                                  {src && isThumb ? (
                                    <img
                                      src={src}
                                      alt={option || `Photo ${optionIndex + 1}`}
                                      className="checklist-attachment-thumb"
                                    />
                                  ) : src ? (
                                    <span className="checklist-attachment-file">
                                      <FontAwesomeIcon icon={faFile} />
                                      <span className="checklist-attachment-file-name">{fileLabel}</span>
                                    </span>
                                  ) : (
                                    <button type="button" className="checklist-media-upload-btn" disabled={readOnly}>
                                      <FontAwesomeIcon icon={faImage} />
                                      <span>Upload</span>
                                    </button>
                                  )}
                                </Upload>
                              </div>
                            )
                          })()}

                          {type === 'document' && (() => {
                            const slotValues = Array.isArray(item.value) ? item.value : (item.value != null && item.value !== '' ? [item.value] : [])
                            const slotValue = slotValues[optionIndex]
                            const src = typeof slotValue === 'string' ? slotValue : ''
                            const fileLabel = src.split(/[/\\]/).pop() || src
                            if (src) {
                              return (
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                  <span className="checklist-attachment-file">
                                    <FontAwesomeIcon icon={faFile} />
                                    <span className="checklist-attachment-file-name">{fileLabel}</span>
                                  </span>
                                  {!readOnly && (
                                    <Dropdown
                                      menu={{
                                        items: [
                                          {
                                            key: 'replace',
                                            label: 'Replace Document',
                                            icon: <FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />,
                                            onClick: () => {
                                              const input = document.createElement('input');
                                              input.type = 'file';
                                              input.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
                                              input.onchange = (e: any) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                  handleChecklistItemSlotMedia(item.id, optionIndex, file.name);
                                                  message.success('Document updated');
                                                }
                                              };
                                              input.click();
                                            }
                                          },
                                          {
                                            key: 'delete',
                                            label: 'Delete Document',
                                            icon: <FontAwesomeIcon icon={faTrash} style={{ color: '#ff4d4f' }} />,
                                            danger: true,
                                            onClick: () => {
                                              handleChecklistItemSlotMedia(item.id, optionIndex, '');
                                              message.success('Document deleted');
                                            }
                                          }
                                        ]
                                      }}
                                      trigger={['click']}
                                      placement="bottomRight"
                                    >
                                      <Button
                                        type="text"
                                        size="small"
                                        className="checklist-work-task-more-btn"
                                        icon={<FontAwesomeIcon icon={faEllipsisVertical} />}
                                        aria-label="Document options"
                                        onClick={(e) => e.stopPropagation()}
                                      />
                                    </Dropdown>
                                  )}
                                </div>
                              );
                            }
                            return (
                              <Upload
                                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                showUploadList={false}
                                disabled={readOnly}
                                beforeUpload={(file) => {
                                  handleChecklistItemSlotMedia(item.id, optionIndex, file.name)
                                  return false
                                }}
                              >
                                <button type="button" className="checklist-media-upload-btn" disabled={readOnly}>
                                  <FontAwesomeIcon icon={faFile} />
                                  <span>Upload</span>
                                </button>
                              </Upload>
                            )
                          })()}

                          {type === 'date' && (
                            <DatePicker
                              placeholder={placeholder || 'Response'}
                              size="small"
                              style={{ fontSize: '12px', width: '100%' }}
                              onChange={(date) => {
                                if (onTaskUpdate && task) {
                                  const key = optionIndex === 0 ? item.id : `${item.id}_${optionIndex}`;
                                  onTaskUpdate(task.id, { [key]: date?.toISOString() });
                                }
                              }}
                            />
                          )}
                        </div>

                        {showsPerSlotRemarks(item.dataType || type, multiEntryOptions.length) && (
                          remarksEditable ? (
                            isPhotoGallery ? (
                              <MediaRemarksInlineEdit
                                value={option}
                                placeholder={multiEntryOptions.length === 1 ? 'Remarks' : `Remarks ${optionIndex + 1}`}
                                onCommit={(next) => handleChecklistItemOptionChange(item.id, optionIndex, next)}
                              />
                            ) : (
                              <Input
                                value={option}
                                onChange={(e) => handleChecklistItemOptionChange(item.id, optionIndex, e.target.value)}
                                placeholder={multiEntryOptions.length === 1 ? 'Remarks' : `Remarks ${optionIndex + 1}`}
                                size="small"
                                className={isMediaSlot ? 'checklist-media-remarks' : undefined}
                                style={{ flex: 1, fontSize: '12px', textAlign: 'left' }}
                              />
                            )
                          ) : (
                            <Text type="secondary" className={isPhotoGallery ? 'checklist-media-remarks-text' : undefined} style={{ flex: 1, fontSize: 12 }}>
                              {option || (multiEntryOptions.length === 1 ? 'Remarks' : `Remarks ${optionIndex + 1}`)}
                            </Text>
                          )
                        )}

                        {(!isCompactFill || isMediaSlot) && multiEntryOptions.length > 1 && !readOnly && !isPhotoGallery && (
                          <Button
                            type="text"
                            danger
                            size="small"
                            icon={<FontAwesomeIcon icon={faTrash} />}
                            onClick={() => handleChecklistItemRemoveOption(item.id, optionIndex)}
                          />
                        )}
                      </div>
                      )
                    })

                  return isPhotoGallery ? (
                    <div className="checklist-media-gallery">{slotNodes}</div>
                  ) : (
                    <Space direction="vertical" style={{ width: '100%' }} size={6}>
                      {slotNodes}
                    </Space>
                  )
                })()}

                {isMultiEntryType(type) && (
                  <>
                    {(!isCompactFill ||
                      type === 'image' ||
                      type === 'document' ||
                      isMediaAttachmentType(item.dataType)) && (() => {
                      const isMedia =
                        type === 'image' ||
                        type === 'document' ||
                        isMediaAttachmentType(item.dataType)
                      const mediaRestricted = isMediaUploadRestricted(
                        item.dataType || type,
                        multiEntryOptions
                      )
                      const slotValues = Array.isArray(item.value)
                        ? item.value
                        : item.value != null && item.value !== ''
                          ? [item.value]
                          : []
                      const lastHasUpload = Boolean(
                        String(slotValues[multiEntryOptions.length - 1] ?? '').trim()
                      )
                      const slotLimit = isMedia
                        ? mediaUploadSlotLimit(item.dataType || type, multiEntryOptions)
                        : maxMultiInputSlots(item.dataType || type)
                      const canAdd =
                        !readOnly &&
                        !mediaRestricted &&
                        multiEntryOptions.length < slotLimit &&
                        (!isMedia || lastHasUpload)
                      if (!canAdd) return null
                      return (
                      <Button
                        type="text"
                        size="small"
                        className="add-option-button"
                        onClick={() => handleChecklistItemAddAnother(item.id)}
                      >
                        {isMedia ? '+ Add image' : '+ Add Another'}
                      </Button>
                      )
                    })()}
                  </>
                )}

                {type === 'textarea' && (
                    <TextArea
                      placeholder={placeholder || 'Enter text'}
                      rows={2}
                      size="small"
                      style={{ fontSize: '12px' }}
                      onChange={(e) => handleChecklistItemValueChange(item.id, e.target.value)}
                    />
                )}

                {type === 'select' && item.choiceStyle === 'radio' && !isCompactFill && yesNoControl}

                {type === 'select' && item.choiceStyle !== 'radio' && (
                  <Select
                    placeholder={placeholder || 'Select option'}
                    size="small"
                    style={{ fontSize: '12px', width: '100%' }}
                    value={item.value}
                    onChange={(selectValue) => handleChecklistItemValueChange(item.id, selectValue)}
                  >
                    {options?.map(option => (
                      <Option key={option} value={option}>{option}</Option>
                    ))}
                  </Select>
                )}

                {type === 'video' && (
                  <Upload
                    accept="video/*"
                    showUploadList={false}
                    beforeUpload={() => false}
                  >
                    <Button size="small" icon={<FontAwesomeIcon icon={faVideo} />} style={{ fontSize: '12px' }}>
                      Upload
                    </Button>
                  </Upload>
                )}

                {type === 'email' && (
                  <Row gutter={24} align="top" style={{ marginTop: '12px' }}>
                    <Col span={9}>
                      <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '16px',
                        padding: '16px',
                        backgroundColor: '#f8f9fa',
                        borderRadius: '8px',
                        border: '1px solid #e9ecef'
                      }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                            <FontAwesomeIcon icon={faUser} style={{ fontSize: '11px', color: '#1890ff' }} />
                            <Text strong style={{ fontSize: '11px', color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Recipients</Text>
                          </div>
                          <Select
                            mode="tags"
                            placeholder="Select or enter emails"
                            size="small"
                            style={{ width: '100%', fontSize: '12px' }}
                            value={((task as any)[item.id] || item.value || '').split(',').filter(Boolean)}
                            tokenSeparators={[',', ' ']}
                            getPopupContainer={(triggerNode) => triggerNode.parentElement}
                            dropdownStyle={{ zIndex: 10001 }}
                            onChange={(values) => {
                              if (onTaskUpdate && task) {
                                onTaskUpdate(task.id, { [item.id]: values.join(',') });
                              }
                            }}
                          >
                            <Option key="sarah.johnson@irissuite.com" value="sarah.johnson@irissuite.com">Sarah Johnson</Option>
                            <Option key="mike.chen@irissuite.com" value="mike.chen@irissuite.com">Mike Chen</Option>
                            <Option key="alex.rodriguez@irissuite.com" value="alex.rodriguez@irissuite.com">Alex Rodriguez</Option>
                            <Option key="emily.davis@irissuite.com" value="emily.davis@irissuite.com">Emily Davis</Option>
                          </Select>
                        </div>

                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                            <FontAwesomeIcon icon={faEnvelope} style={{ fontSize: '11px', color: '#1890ff' }} />
                            <Text strong style={{ fontSize: '11px', color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Template</Text>
                          </div>
                          <Select
                            placeholder="Choose template"
                            size="small"
                            style={{ width: '100%', fontSize: '11px' }}
                            value={(task as any)[`${item.id}_emailChoice`] || item.emailChoice}
                            onChange={(val) => {
                              if (onTaskUpdate && task) {
                                onTaskUpdate(task.id, { [`${item.id}_emailChoice`]: val });
                              }
                            }}
                          >
                            <Option value="notification">General Notification</Option>
                            <Option value="reminder">Task Reminder</Option>
                            <Option value="follow-up">Follow-up Email</Option>
                          </Select>
                        </div>

                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                            <FontAwesomeIcon icon={faClock} style={{ fontSize: '11px', color: '#1890ff' }} />
                            <Text strong style={{ fontSize: '11px', color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Schedule</Text>
                          </div>
                          <Select
                            placeholder="Select schedule"
                            size="small"
                            style={{ width: '100%', fontSize: '11px' }}
                            value={(task as any)[`${item.id}_emailScheduleType`] || item.emailScheduleType}
                            onChange={(val) => {
                              if (onTaskUpdate && task) {
                                onTaskUpdate(task.id, { [`${item.id}_emailScheduleType`]: val });
                              }
                            }}
                          >
                            <Option value="project-end">At Project end</Option>
                            <Option value="checklist-end">At Checklist end</Option>
                            <Option value="stage-end">At Stage end</Option>
                            <Option value="custom-date-time">Custom date and time</Option>
                          </Select>
                        </div>
                      </div>
                    </Col>
                    <Col span={15}>
                      {/* Enlarged Email Preview */}
                      <div style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e1e5e9',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        height: '100%',
                        minHeight: '260px',
                        display: 'flex',
                        flexDirection: 'column',
                        borderLeft: '4px solid #1890ff'
                      }}>
                        <div style={{
                          padding: '16px',
                          borderBottom: '1px solid #f0f0f0',
                          backgroundColor: '#fafbfc'
                        }}>
                          <div style={{ marginBottom: '8px' }}>
                            <Tag color="blue" style={{ fontSize: '10px', borderRadius: '4px', textTransform: 'uppercase', fontWeight: 600 }}>Preview</Tag>
                          </div>
                          <Row gutter={8} style={{ marginBottom: '6px' }}>
                            <Col span={3}><Text style={{ fontSize: '11px', color: '#8c8c8c' }}>From:</Text></Col>
                            <Col span={21}><Text style={{ fontSize: '12px', fontWeight: 500 }}>Iris Suite <span style={{ color: '#8c8c8c', fontWeight: 400 }}>&lt;notifications@irissuite.com&gt;</span></Text></Col>
                          </Row>
                          <Row gutter={8} style={{ marginBottom: '6px' }}>
                            <Col span={3}><Text style={{ fontSize: '11px', color: '#8c8c8c' }}>To:</Text></Col>
                            <Col span={21}><Text style={{ fontSize: '12px' }}>{((task as any)[item.id] || item.value || 'recipient@example.com')}</Text></Col>
                          </Row>
                          <Row gutter={8}>
                            <Col span={3}><Text style={{ fontSize: '11px', color: '#8c8c8c' }}>Subject:</Text></Col>
                            <Col span={21}>
                              <Text strong style={{ fontSize: '13px', color: '#1a202c' }}>
                                {((task as any)[`${item.id}_emailChoice`] || item.emailChoice) === 'reminder' ? 'Reminder: Task Overdue' :
                                  ((task as any)[`${item.id}_emailChoice`] || item.emailChoice) === 'follow-up' ? 'Follow-up regarding Project' :
                                    'Project Update: Downtown EV Charging Station'}
                              </Text>
                            </Col>
                          </Row>
                        </div>
                        <div style={{
                          padding: '20px',
                          fontSize: '13px',
                          color: '#2d3748',
                          lineHeight: '1.7',
                          whiteSpace: 'pre-line',
                          flex: 1,
                          overflowY: 'auto'
                        }}>
                          {((task as any)[`${item.id}_emailChoice`] || item.emailChoice) === 'reminder' ?
                            'Hi,\n\nThis is a friendly reminder that your task is currently overdue. Please update the status in the portal at your earliest convenience.\n\nYou can access your dashboard here: irissuite.com/dashboard\n\nBest regards,\nIris Suite Team' :
                            ((task as any)[`${item.id}_emailChoice`] || item.emailChoice) === 'follow-up' ?
                              'Greetings,\n\nWe are following up on the progress of your assigned tasks for the installation project. Please let us know if you require any assistance or more time.\n\nBest regards,\nIris Suite Team' :
                              'Hello,\n\nThe project "Downtown EV Charging Station Installation" has reached a new milestone. You can view the full progress report and next steps in the project dashboard.\n\nWe appreciate your continued contribution.\n\nBest regards,\nIris Suite Team'}
                        </div>
                      </div>
                    </Col>
                  </Row>
                )}
                </>
                )}
            </div>
          )}

          {!isNACard && isCompleted && !keepTaskBodyOpen && (value || item.emailChoice || item.emailScheduleType) && (
            <div className="checklist-work-task-body">
              <div style={{ fontSize: '13px', color: '#52c41a', lineHeight: 1.5 }}>
                {type === 'date' && value ? dayjs(value).format('D MMM YYYY') :
                  type === 'number' && value ? value.toString() :
                    typeof value === 'string' && value ? value : 'Completed'}
              </div>
              {(item.emailChoice || item.emailScheduleType) && (
                <div style={{ fontSize: '11px', color: 'rgba(0,0,0,0.45)', marginTop: 2 }}>
                  {item.emailChoice && <span>Email: {item.emailChoice}</span>}
                  {item.emailChoice && item.emailScheduleType && ' · '}
                  {item.emailScheduleType && (
                    <span>
                      Schedule: {item.emailScheduleType === 'project-end' ? 'Project end' : item.emailScheduleType === 'checklist-end' ? 'Checklist end' : item.emailScheduleType === 'stage-end' ? 'Stage end' : 'Custom date/time'}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const timelineDotModifier = (item: WorkActivityItem) => {
    if (item.status) return item.status.toLowerCase().replace(/\s+/g, '-');
    return item.type;
  };

  const renderWorkTimeline = (items: WorkActivityItem[]) => {
    if (items.length === 0) {
      return (
        <div className="checklist-work-activity-empty">
          <span className="checklist-work-activity-empty-icon">
            <FontAwesomeIcon icon={faHistory} />
          </span>
          <Text className="checklist-work-activity-empty-title">No activity yet</Text>
          <Text className="checklist-work-activity-empty-description">
            Work updates will appear here as a timeline
          </Text>
        </div>
      );
    }

    return (
      <ol className="checklist-work-timeline">
        {items.map((item) => (
          <li key={item.id} className="checklist-work-timeline-item">
            <div className="checklist-work-timeline-rail" aria-hidden="true">
              <span className={`checklist-work-timeline-dot checklist-work-timeline-dot--${timelineDotModifier(item)}`} />
            </div>
            <article className="checklist-work-timeline-card">
              <div className="checklist-work-timeline-header">
                <Avatar size={28} className="checklist-work-comment-avatar">
                  {item.avatar || initialsFor(item.user)}
                </Avatar>
                <div className="checklist-work-timeline-heading">
                  <div className="checklist-work-timeline-title">
                    <Text className="checklist-work-comment-name">{item.user}</Text>
                    <span className="checklist-work-comment-action">{item.action}</span>
                  </div>
                  <Text className="checklist-work-comment-time">
                    {formatTimestamp(item.timestamp)}
                    <span className="checklist-work-timeline-date">
                      {` · ${dayjs(item.timestamp).format('D MMM YYYY')}`}
                    </span>
                  </Text>
                </div>
                {item.status && (
                  <Tag className={`checklist-work-timeline-status checklist-work-timeline-status--${item.status.toLowerCase().replace(/\s+/g, '-')}`}>
                    {item.status}
                  </Tag>
                )}
              </div>
              {(item.commentText || item.description) && (
                <p className="checklist-work-timeline-description">
                  {item.commentText || item.description}
                </p>
              )}
            </article>
          </li>
        ))}
      </ol>
    );
  };

  if (!task) return null;

  return (
    <>
      <Modal
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {/* Milestone icon in front of checklist name */}
              {(() => {
                if (!linkedMilestone) return null;

                const milestoneName = linkedMilestone.name || (linkedMilestone as any).condition || '';
                const nameWithoutNumber = milestoneName.replace(/^\d+[.\s]*\s*/, '').trim();

                return (
                  <Tooltip title={nameWithoutNumber}>
                    <FontAwesomeIcon
                      icon={faFlag}
                      style={{
                        fontSize: '14px',
                        color: '#722ed1',
                        flexShrink: 0
                      }}
                    />
                  </Tooltip>
                );
              })()}
              {isInlineEditingWorkTitle ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Input
                    size="small"
                    value={inlineWorkTitle}
                    onChange={(e) => setInlineWorkTitle(e.target.value)}
                    style={{ fontWeight: 600, fontSize: 14, minWidth: 200, maxWidth: 360 }}
                    autoFocus
                    placeholder="Work title"
                    onPressEnter={handleSaveInlineWorkTitle}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setIsInlineEditingWorkTitle(false);
                    }}
                  />
                  <Button
                    size="small"
                    type="primary"
                    className="checklist-work-inline-save-btn"
                    style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
                    icon={<FontAwesomeIcon icon={faCheck} />}
                    onClick={handleSaveInlineWorkTitle}
                  />
                  <Button
                    size="small"
                    icon={<FontAwesomeIcon icon={faXmark} />}
                    onClick={() => setIsInlineEditingWorkTitle(false)}
                  />
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                  <Title level={5} style={{ margin: 0 }}>
                    {task?.title || 'Checklist'}
                  </Title>
                  {project?.name && (
                    <span style={{
                      background: '#E23151',
                      color: '#fff',
                      borderRadius: 4,
                      padding: '2px 8px',
                      fontWeight: 500,
                      fontSize: 11,
                      whiteSpace: 'nowrap',
                      flexShrink: 0
                    }}>
                      {project.name}
                    </span>
                  )}
                </div>
              )}
              <Space size="small">

                <Tooltip title="Attachments">
                  <Button
                    type="text"
                    icon={<FontAwesomeIcon icon={faPaperclip} style={{ fontSize: '16px' }} />}
                    onClick={() => {
                      setIsAttachmentModalVisible(true);
                    }}
                    style={{
                      width: '32px',
                      height: '32px',
                      padding: '0',
                      border: '1px solid #d9d9d9',
                      borderRadius: '6px',
                      backgroundColor: '#ffffff',
                      color: '#666666',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.border = '1px solid #fa8c16';
                      e.currentTarget.style.backgroundColor = '#fff7e6';
                      e.currentTarget.style.color = '#fa8c16';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.border = '1px solid #d9d9d9';
                      e.currentTarget.style.backgroundColor = '#ffffff';
                      e.currentTarget.style.color = '#666666';
                    }}
                  />
                </Tooltip>
                {!hidePriority && (
                  <div style={{ marginLeft: '8px' }}>
                    <PriorityDisplay priority={task?.priority || 'medium'} />
                  </div>
                )}
              </Space>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '16px' }}>
              {workMeta && (
                <>
                  <Tooltip title="Copy shareable link">
                    <Button
                      type="text"
                      icon={<FontAwesomeIcon icon={faShareNodes} style={{ fontSize: '16px' }} />}
                      onClick={() => {
                        const workId = workMeta.workId || task?.id || '';
                        const shareUrl = `${window.location.origin}${window.location.pathname}?workId=${encodeURIComponent(workId)}`;
                        navigator.clipboard.writeText(shareUrl).then(() => {
                          message.success('Shareable link copied to clipboard');
                        }).catch(() => {
                          message.error('Failed to copy link');
                        });
                      }}
                      style={{
                        width: '32px',
                        height: '32px',
                        padding: '0',
                        border: 'none',
                        background: 'transparent',
                        color: '#E23151',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: 'none'
                      }}
                    />
                  </Tooltip>
                  <Select
                    className="work-status-select"
                    value={workStatus}
                    onChange={handleWorkStatusChange}
                    placeholder="Select status"
                    disabled={readOnly}
                    style={{ width: 130 }}
                    getPopupContainer={(node) => node.parentElement ?? document.body}
                  >
                    {WORK_STATUS_OPTIONS.map((status) => (
                      <Option key={status} value={status}>
                        {status}
                      </Option>
                    ))}
                  </Select>
                </>
              )}
              <Dropdown
                menu={{
                  items: [
                    {
                      key: 'edit',
                      label: 'Edit',
                      icon: <FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />,
                      onClick: handleStartInlineEditWorkTitle
                    },
                    {
                      key: 'delete',
                      label: 'Delete',
                      icon: <FontAwesomeIcon icon={faTrash} style={{ color: '#ff4d4f' }} />,
                      danger: true,
                      onClick: handleConfirmDeleteWork
                    }
                  ]
                }}
                trigger={['click']}
                placement="bottomRight"
              >
                <Button
                  type="text"
                  className="work-header-actions-btn"
                  icon={<FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: '16px' }} />}
                  aria-label="Work actions"
                  style={{
                    width: '32px',
                    height: '32px',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '6px',
                    color: '#64748b',
                    backgroundColor: '#ffffff',
                    border: '1px solid #d9d9d9',
                    cursor: 'pointer'
                  }}
                />
              </Dropdown>
              {!hideFC && !readOnly && !isCompletedState && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginRight: '8px'
                }}>
                  <Button
                    size="small"
                    onClick={() => setIsFCHistoryModalVisible(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#f6f8fa',
                      border: '1px solid #d9d9d9',
                      color: '#172b4d',
                      borderRadius: '4px',
                      height: '24px',
                      padding: '0 8px',
                      boxShadow: 'none'
                    }}
                  >
                    <span style={{ fontWeight: '600', fontSize: '11px', color: '#172b4d' }}>FC</span>
                    <FontAwesomeIcon
                      icon={faCircleInfo}
                      style={{
                        fontSize: '11px',
                        color: '#6b778c',
                        cursor: 'help'
                      }}
                    />
                  </Button>
                  {linkedMilestone && linkedMilestone.date && (
                    <Text style={{ fontSize: '12px', color: '#1890ff', fontWeight: '500' }}>
                      {dayjs(linkedMilestone.date).format('D MMM YYYY')}
                    </Text>
                  )}
                </div>
              )}
              {!hideNotApplicable && !readOnly && !isCompletedState && (
                <Space size="small">
                  {task && (onMarkNotApplicable || onMarkApplicable) && (
                    <Button
                      type="text"
                      size="small"
                      icon={<FontAwesomeIcon icon={isChecklistNotApplicable ? faCheckCircle : faBan} />}
                      onClick={() => {
                        if (task && isChecklistNotApplicable && onMarkApplicable) {
                          onMarkApplicable(task);
                        } else if (task && onMarkNotApplicable) {
                          onMarkNotApplicable(task);
                        }
                      }}
                      style={{
                        color: isChecklistNotApplicable ? '#1677ff' : '#E23151',
                        fontSize: '13px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      {isChecklistNotApplicable ? 'Mark as applicable' : 'Not Applicable'}
                    </Button>
                  )}
                </Space>
              )}
            </div>
          </div>
        }
        open={visible}
        onCancel={onClose}
        maskClosable={true}
        width={modalWidth ?? '92vw'}
        className={`worklist-modal${reducedMargins ? ' worklist-modal--compact' : ''}`}
        centered
        styles={{
          header: {
            padding: reducedMargins ? '12px 16px' : '12px 24px',
            marginBottom: 0
          },
          body: { maxHeight: '90vh', overflow: 'visible', padding: 0 },
          footer: {
            padding: reducedMargins ? '12px 16px' : '12px 24px',
            marginTop: 0
          }
        }}
        footer={isCompletedState ? [
          <Button key="cancel" onClick={onClose} style={{ margin: '2px 0' }}>
            Cancel
          </Button>,
          <Tooltip title={!isMyApprovalTask ? "Only the assigned reviewer can reject this task" : ""}>
            <Button
              key="reject"
              size="large"
              disabled={!isMyApprovalTask}
              icon={<FontAwesomeIcon icon={faTimesCircle} style={{ fontSize: '14px' }} />}
              onClick={() => {
                if (!commentText.trim()) {
                  message.warning('Please enter a justification comment for rejection.');
                  return;
                }
                if (task && onReject) {
                  onReject(task.id, commentText.trim());
                  onClose();
                }
              }}
              style={{
                backgroundColor: isMyApprovalTask ? '#FEF2F2' : '#f5f5f5',
                borderColor: isMyApprovalTask ? '#F87171' : '#d9d9d9',
                color: isMyApprovalTask ? '#DC2626' : 'rgba(0, 0, 0, 0.25)',
                fontSize: '14px',
                fontWeight: 600,
                height: '36px',
                padding: '0 20px',
                borderRadius: '6px',
                boxShadow: isMyApprovalTask ? '0 1px 3px rgba(0, 0, 0, 0.1)' : 'none',
                border: isMyApprovalTask ? '1px solid #F87171' : '1px solid #d9d9d9',
                margin: '2px 4px',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                if (isMyApprovalTask) {
                  e.currentTarget.style.backgroundColor = '#FEE2E2';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.15)';
                }
              }}
              onMouseLeave={(e) => {
                if (isMyApprovalTask) {
                  e.currentTarget.style.backgroundColor = '#FEF2F2';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
                }
              }}
            >
              Reject
            </Button>
          </Tooltip>,
          <Tooltip title={!isMyApprovalTask ? "Only the assigned reviewer can approve this task" : ""}>
            <Button
              key="approve"
              type="primary"
              size="large"
              disabled={!isMyApprovalTask}
              icon={<FontAwesomeIcon icon={faCheckCircle} style={{ fontSize: '14px' }} />}
              onClick={() => {
                if (!commentText.trim()) {
                  message.warning('Please enter an approval comment.');
                  return;
                }
                if (task && onApprove) {
                  onApprove(task.id, commentText.trim());
                  onClose();
                }
              }}
              style={{
                backgroundColor: isMyApprovalTask ? '#52c41a' : '#f5f5f5',
                borderColor: isMyApprovalTask ? '#52c41a' : '#d9d9d9',
                fontSize: '14px',
                fontWeight: 600,
                height: '36px',
                padding: '0 20px',
                borderRadius: '6px',
                boxShadow: isMyApprovalTask ? '0 1px 3px rgba(0, 0, 0, 0.1)' : 'none',
                border: isMyApprovalTask ? 'none' : '1px solid #d9d9d9',
                margin: '2px 4px',
                transition: 'all 0.2s ease',
                color: isMyApprovalTask ? 'white' : 'rgba(0, 0, 0, 0.25)'
              }}
              onMouseEnter={(e) => {
                if (isMyApprovalTask) {
                  e.currentTarget.style.backgroundColor = '#389e0d';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.15)';
                }
              }}
              onMouseLeave={(e) => {
                if (isMyApprovalTask) {
                  e.currentTarget.style.backgroundColor = '#52c41a';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
                }
              }}
            >
              Approve
            </Button>
          </Tooltip>
        ] : isWorkUnderReview ? [
          <Button
            key="cancel"
            className="under-review-cancel-btn"
            onClick={onClose}
            style={{ margin: '0 8px 0 0' }}
          >
            Cancel
          </Button>,
          <Button
            key="moveToWorking"
            onClick={handleMoveWorkToWorking}
          >
            Move to Working
          </Button>,
          <Button
            key="markCompleted"
            type="primary"
            onClick={() => handleWorkStatusChange('Completed')}
            style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
          >
            Mark Completed
          </Button>
        ] : isWorkCompleted ? [
          <Button key="close" onClick={onClose}>
            Close
          </Button>
        ] : [
          <Button key="cancel" onClick={onClose} style={{ margin: '0 8px 0 0' }}>
            Cancel
          </Button>,
          onTaskUpdate && (
            <Button
              key="moveToReview"
              type="primary"
              disabled={!isAllRequiredCompleted()}
              onClick={handleMoveToReview}
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                color: '#fff',
                margin: '0'
              }}
            >
              Move to Review
            </Button>
          )
        ].filter(Boolean)}
        destroyOnClose
      >
        {/* Main Content */}
        <div
          className="worklist-modal-content"
          style={{
            display: 'flex',
            flexDirection: 'column',
            padding: reducedMargins ? '12px 16px' : '12px 24px',
            gap: '16px',
            height: '80vh'
          }}
        >

          <div className="worklist-modal-body">
            {/* Left Panel - Checklist */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
              {/* Checklist Section */}
              <div style={{
                flex: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                paddingRight: '4px',
                marginRight: '-4px' // Compensation for padding to keep alignment
              }}>
                <div style={{ height: 'auto', paddingTop: '4px' }}>
                  {(() => {
                    const allItems = (getCompletedChecklist()?.items || []).filter((item) =>
                      !(optionReveal.targetIds.has(item.id) && !optionReveal.revealedIds.has(item.id))
                    );
                    const applicableItems = allItems.filter(item => !item.notApplicable);
                    const nonApplicableItems = hideNotApplicable
                      ? []
                      : allItems.filter(item => item.notApplicable);
                    const hasChecklistHeaders = applicableItems.some((item) => item.itemKind === 'checklist');
                    const isNumberedTask = (item: ChecklistItem) => {
                      if (item.itemKind === 'section') return false;
                      if (hasChecklistHeaders) return item.itemKind === 'checklist';
                      return true;
                    };

                    if (allowTemplateEdit) {
                      let nextTaskNumber = 0;
                      const numberFor = (item: ChecklistItem) => {
                        if (!isNumberedTask(item)) return undefined;
                        nextTaskNumber += 1;
                        return String(nextTaskNumber);
                      };
                      return (
                        <div>
                          {applicableItems.map((item) => renderChecklistItem(item, numberFor(item)))}
                          {nonApplicableItems.length > 0 && applicableItems.length > 0 && (
                            <Divider
                              orientation="left"
                              style={{
                                margin: '24px 0 12px 0',
                                borderTopColor: '#e8e8e8',
                                fontSize: '12px',
                                color: '#8c8c8c',
                                fontWeight: 400,
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em'
                              }}
                            >
                              Not Applicable Tasks
                            </Divider>
                          )}
                          {nonApplicableItems.map((item) => renderChecklistItem(item, numberFor(item)))}
                        </div>
                      );
                    }

                    const sectionGroups = groupChecklistItemsBySection(applicableItems);
                    const naSectionId = '__na__';
                    const collapsibleIds = [
                      ...sectionGroups.map((group) => group.section?.id).filter((id): id is string => Boolean(id)),
                      ...(nonApplicableItems.length > 0 ? [naSectionId] : [])
                    ];
                    const allSectionsExpanded =
                      collapsibleIds.length > 0 && collapsibleIds.every((id) => !collapsedSectionIds.has(id));

                    return (
                      <div className={`checklist-work-sections${!allowTemplateEdit ? ' checklist-work-sections--document' : ''}`}>
                        {collapsibleIds.length > 0 && (
                          <div className="checklist-work-expand-bar">
                            <button
                              type="button"
                              className="checklist-work-expand-all"
                              onClick={() => toggleAllChecklistSections(collapsibleIds, !allSectionsExpanded)}
                            >
                              {allSectionsExpanded ? 'Collapse All' : 'Expand All'}
                            </button>
                          </div>
                        )}
                        {sectionGroups.map((group, groupIndex) => {
                          const numberedItems = group.items.filter(isNumberedTask);
                          const sectionId = group.section?.id;
                          const isExpanded = !sectionId || !collapsedSectionIds.has(sectionId);
                          let sectionTaskNumber = 0;
                          const taskCount = numberedItems.length;
                          const countNoun = hasChecklistHeaders
                            ? (taskCount === 1 ? 'checklist' : 'checklists')
                            : (taskCount === 1 ? 'task' : 'tasks');
                          const isDocument = !allowTemplateEdit;
                          return (
                            <section
                              key={sectionId || `checklist-group-${groupIndex}`}
                              className={`checklist-work-section${isExpanded ? '' : ' is-collapsed'}${isDocument ? ' checklist-work-section--document' : ''}`}
                            >
                              {group.section && (
                                <div
                                  className="checklist-work-section-header"
                                  onClick={() => toggleChecklistSection(group.section!.id)}
                                  role="button"
                                  tabIndex={0}
                                  aria-expanded={isExpanded}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      toggleChecklistSection(group.section!.id);
                                    }
                                  }}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    width: '100%',
                                    cursor: 'pointer'
                                  }}
                                >
                                  {inlineEditingItemId === group.section.id && inlineEditDraft ? (
                                    <div
                                      style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, marginRight: 8 }}
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <Input
                                        size="small"
                                        value={inlineEditDraft.label}
                                        autoFocus
                                        onChange={(e) => setInlineEditDraft(prev => prev ? { ...prev, label: e.target.value } : null)}
                                        onPressEnter={handleSaveInlineEdit}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Escape') handleCancelInlineEdit();
                                        }}
                                        style={{ maxWidth: 360, fontWeight: 600, fontSize: 14 }}
                                        placeholder="Section name"
                                      />
                                      <Button
                                        size="small"
                                        type="primary"
                                        className="checklist-work-inline-save-btn"
                                        style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
                                        icon={<FontAwesomeIcon icon={faCheck} />}
                                        onClick={handleSaveInlineEdit}
                                      />
                                      <Button size="small" icon={<FontAwesomeIcon icon={faXmark} />} onClick={handleCancelInlineEdit} />
                                    </div>
                                  ) : (
                                    <span className="checklist-work-section-title" style={{ flex: 1 }}>
                                      {group.section.label}
                                    </span>
                                  )}
                                  {!isDocument && (
                                    <span className="checklist-work-section-count" style={{ marginRight: 8 }}>
                                      ({taskCount} {countNoun})
                                    </span>
                                  )}
                                  {!readOnly && (
                                    <div style={{ marginRight: 8, display: 'inline-flex', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
                                      <Dropdown
                                        menu={{
                                          items: [
                                            {
                                              key: 'edit',
                                              label: 'Edit',
                                              icon: <FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />,
                                              onClick: () => handleStartInlineEdit(group.section!)
                                            },
                                            {
                                              key: 'delete',
                                              label: 'Delete',
                                              icon: <FontAwesomeIcon icon={faTrash} style={{ color: '#ff4d4f' }} />,
                                              danger: true,
                                              onClick: () => handleConfirmDeleteSection(group.section!)
                                            }
                                          ]
                                        }}
                                        trigger={['click']}
                                        placement="bottomRight"
                                      >
                                        <Button
                                          type="text"
                                          size="small"
                                          className="checklist-work-task-more-btn"
                                          icon={<FontAwesomeIcon icon={faEllipsisVertical} />}
                                          aria-label="Section options"
                                        />
                                      </Dropdown>
                                    </div>
                                  )}
                                  <FontAwesomeIcon
                                    icon={faCaretDown}
                                    className={`checklist-work-section-caret${isExpanded ? ' is-expanded' : ''}`}
                                  />
                                </div>
                              )}
                              {isExpanded && (
                                <div className="checklist-work-section-body">
                                  {hasChecklistHeaders
                                    ? groupItemsByChecklist(group.items).map((nest, nestIndex) => {
                                        if (!nest.checklist) {
                                          return nest.items.map((item) => renderChecklistItem(item));
                                        }
                                        sectionTaskNumber += 1;
                                        const checklistNumber = String(sectionTaskNumber);
                                        const nestTaskCount = nest.items.length;
                                        return (
                                          <div
                                            key={nest.checklist.id || `nest-${nestIndex}`}
                                            className={`checklist-work-nest${isDocument ? ' checklist-work-nest--document' : ''}`}
                                          >
                                            <div className="checklist-work-nest-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1, minWidth: 0, paddingRight: 8 }}>
                                                <span className="checklist-work-task-number">{checklistNumber}.</span>
                                                {inlineEditingItemId === nest.checklist.id && inlineEditDraft ? (
                                                  <div
                                                    style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}
                                                    onClick={(e) => e.stopPropagation()}
                                                  >
                                                    <Input
                                                      size="small"
                                                      value={inlineEditDraft.label}
                                                      autoFocus
                                                      onChange={(e) => setInlineEditDraft(prev => prev ? { ...prev, label: e.target.value } : null)}
                                                      onPressEnter={handleSaveInlineEdit}
                                                      onKeyDown={(e) => {
                                                        if (e.key === 'Escape') handleCancelInlineEdit();
                                                      }}
                                                      style={{ maxWidth: 360, fontWeight: 600, fontSize: 13 }}
                                                      placeholder="Checklist name"
                                                    />
                                                    <Button
                                        size="small"
                                        type="primary"
                                        className="checklist-work-inline-save-btn"
                                        style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
                                        icon={<FontAwesomeIcon icon={faCheck} />}
                                        onClick={handleSaveInlineEdit}
                                      />
                                                    <Button size="small" icon={<FontAwesomeIcon icon={faXmark} />} onClick={handleCancelInlineEdit} />
                                                  </div>
                                                ) : (
                                                  <span className="checklist-work-nest-title">{nest.checklist.label}</span>
                                                )}
                                                {!isDocument && (
                                                  <span className="checklist-work-section-count">
                                                    ({nestTaskCount} {nestTaskCount === 1 ? 'task' : 'tasks'})
                                                  </span>
                                                )}
                                              </div>
                                              {!readOnly && (
                                                <div style={{ flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
                                                  <Dropdown
                                                    menu={{
                                                      items: [
                                                        {
                                                          key: 'edit',
                                                          label: 'Edit',
                                                          icon: <FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />,
                                                          onClick: () => handleStartInlineEdit(nest.checklist!)
                                                        },
                                                        {
                                                          key: 'delete',
                                                          label: 'Delete',
                                                          icon: <FontAwesomeIcon icon={faTrash} style={{ color: '#ff4d4f' }} />,
                                                          danger: true,
                                                          onClick: () => handleConfirmDeleteNest(nest.checklist!)
                                                        }
                                                      ]
                                                    }}
                                                    trigger={['click']}
                                                    placement="bottomRight"
                                                  >
                                                    <Button
                                                      type="text"
                                                      size="small"
                                                      className="checklist-work-task-more-btn"
                                                      icon={<FontAwesomeIcon icon={faEllipsisVertical} />}
                                                      aria-label="Checklist options"
                                                    />
                                                  </Dropdown>
                                                </div>
                                              )}
                                            </div>
                                            <div className="checklist-work-nest-body">
                                              {nest.items.map((item) => renderChecklistItem(item))}
                                            </div>
                                          </div>
                                        );
                                      })
                                    : group.items.map((item) => {
                                        let displayNumber: string | undefined;
                                        if (isNumberedTask(item)) {
                                          sectionTaskNumber += 1;
                                          displayNumber = String(sectionTaskNumber);
                                        }
                                        return renderChecklistItem(item, displayNumber);
                                      })}
                                </div>
                              )}
                            </section>
                          );
                        })}
                        {nonApplicableItems.length > 0 && (
                          <section
                            className={`checklist-work-section checklist-work-section--na${!collapsedSectionIds.has(naSectionId) ? '' : ' is-collapsed'}${!allowTemplateEdit ? ' checklist-work-section--document' : ''}`}
                          >
                            <button
                              type="button"
                              className="checklist-work-section-header"
                              onClick={() => toggleChecklistSection(naSectionId)}
                              aria-expanded={!collapsedSectionIds.has(naSectionId)}
                            >
                              <span className="checklist-work-section-title">Not Applicable Tasks</span>
                              {allowTemplateEdit && (
                                <span className="checklist-work-section-count">
                                  ({nonApplicableItems.length} {nonApplicableItems.length === 1 ? 'task' : 'tasks'})
                                </span>
                              )}
                              <FontAwesomeIcon
                                icon={faCaretDown}
                                className={`checklist-work-section-caret${!collapsedSectionIds.has(naSectionId) ? ' is-expanded' : ''}`}
                              />
                            </button>
                            {!collapsedSectionIds.has(naSectionId) && (
                              <div className="checklist-work-section-body">
                                {nonApplicableItems.map((item) => renderChecklistItem(item))}
                              </div>
                            )}
                          </section>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Add Task Button Container - Fixed at bottom of items */}
              {!isCompletedState && allowTemplateEdit && (
                <div style={{ marginTop: '16px', flexShrink: 0, borderTop: '1px solid #e8e8e8', paddingTop: '16px' }}>
                  <Button
                    type="dashed"
                    onClick={handleAddNewItem}
                    icon={<FontAwesomeIcon icon={faPlus} />}
                    style={{ width: '100%', fontSize: '13px', padding: '10px 16px', borderStyle: 'dashed', borderColor: '#d9d9d9' }}
                  >
                    Add Task
                  </Button>
                </div>
              )}
            </div>

            <aside className="checklist-work-activity-panel">
              <div className="checklist-work-activity-header">
                <div className="checklist-work-activity-title">
                  <span>{activeTab === 'details' ? 'Details' : activeTab === 'attachments' ? 'Attachments' : 'Activity'}</span>
                </div>
                {activeTab !== 'details' && activeTab !== 'attachments' && (
                  <Dropdown
                    menu={{
                      items: [
                        { key: 'newest', label: 'Newest first' },
                        { key: 'oldest', label: 'Oldest first' }
                      ],
                      selectedKeys: [activitySort],
                      onClick: ({ key }) => setActivitySort(key as 'newest' | 'oldest')
                    }}
                    trigger={['click']}
                  >
                    <Button
                      type="text"
                      size="small"
                      icon={<FontAwesomeIcon icon={faCaretDown} />}
                      className="checklist-work-activity-sort"
                    >
                      {activitySort === 'oldest' ? 'Oldest first' : 'Newest first'}
                    </Button>
                  </Dropdown>
                )}
              </div>

              <div className="checklist-work-activity-tabs" role="tablist" aria-label="Work details and activity">
                {[
                  { key: 'details', label: 'Details', count: undefined as number | undefined },
                  { key: 'all', label: 'All', count: allActivities.length },
                  { key: 'comments', label: 'Comments', count: currentComments.length },
                  { key: 'timeline', label: 'Activity', count: workActivities.length },
                  { key: 'attachments', label: 'Attachments', count: checklistAttachments.length }
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.key}
                    className={`checklist-work-activity-tab${activeTab === tab.key ? ' is-active' : ''}`}
                    onClick={() => setActiveTab(tab.key)}
                  >
                    {tab.label}
                    {tab.count !== undefined && (
                      <span className="checklist-work-activity-tab-count">{tab.count}</span>
                    )}
                  </button>
                ))}
              </div>

              <div className={`checklist-work-activity-content${activeTab === 'details' ? ' checklist-work-activity-content--details' : ''}`}>
                {activeTab === 'details' ? (
                  <div className={`checklist-work-meta checklist-work-meta--panel${workMeta ? '' : ' checklist-work-meta--simple'}`}>
                {workMeta ? (
                  <>
                    <div className="checklist-work-meta-item checklist-work-meta-item--full">
                      <span className="checklist-work-meta-label">Description</span>
                      <span className="checklist-work-meta-value checklist-work-meta-value--wrap">
                        {task.description || 'No description available'}
                      </span>
                    </div>
                    <div className="checklist-work-meta-item">
                      <span className="checklist-work-meta-label">Charge Station Name</span>
                      <span className="checklist-work-meta-value checklist-work-meta-value--wrap">
                        {workMeta.stationName || workMeta.location || '—'}
                      </span>
                    </div>
                    <div className="checklist-work-meta-item">
                      <span className="checklist-work-meta-label">Charge Point</span>
                      <span className="checklist-work-meta-value">
                        {workMeta.chargePoint || '—'}
                      </span>
                    </div>
                    <div className="checklist-work-meta-item">
                      <span className="checklist-work-meta-label">Station Contact</span>
                      <span className={`checklist-work-meta-value${workMeta.stationContact ? '' : ' checklist-work-meta-value--muted'}`}>
                        {workMeta.stationContact || 'Not Available'}
                      </span>
                    </div>

                    <div className="checklist-work-meta-item">
                      <span className="checklist-work-meta-label">Created by</span>
                      <span className="checklist-work-meta-value checklist-work-meta-value--link">
                        {workMeta.createdBy || 'Admin'}
                      </span>
                    </div>
                    <div className="checklist-work-meta-item">
                      <span className="checklist-work-meta-label">Requested by</span>
                      <span className="checklist-work-meta-value checklist-work-meta-value--link">
                        {workMeta.requestedBy || workMeta.createdBy || 'Admin'}
                      </span>
                    </div>
                    <div className="checklist-work-meta-item">
                      <span className="checklist-work-meta-label">Assigned by</span>
                      <span className="checklist-work-meta-value checklist-work-meta-value--link">
                        {workMeta.assignedBy || 'Admin'}
                      </span>
                    </div>
                    <div className="checklist-work-meta-item">
                      <span className="checklist-work-meta-label">Date range</span>
                      {editingDateField === 'range' && !readOnly && !isCompletedState ? (
                        <DatePicker.RangePicker
                          value={localDateRange}
                          onChange={(dates) => {
                            console.log('Range selection:', dates?.map(d => d?.format('YYYY-MM-DD')));
                            handleDateChange('range', null, dates as any);
                          }}
                          onOpenChange={(open) => {
                            if (!open) setEditingDateField(null);
                          }}
                          format="D MMM YYYY"
                          size="small"
                          autoFocus
                        />
                      ) : (
                        <span
                          className={`checklist-work-meta-value${!readOnly && !isCompletedState ? ' checklist-work-meta-value--editable' : ''}`}
                          onClick={() => {
                            if (!readOnly && !isCompletedState) {
                              setEditingDateField('range');
                            }
                          }}
                        >
                          {localDateRange[0] && localDateRange[1]
                            ? `${localDateRange[0].format('D MMM YYYY')} – ${localDateRange[1].format('D MMM YYYY')}`
                            : 'Not set'}
                        </span>
                      )}
                    </div>

                    <div className="checklist-work-meta-item">
                      <span className="checklist-work-meta-label">Primary Approver</span>
                      <span className={`checklist-work-meta-value${primaryApprovers.length ? ' checklist-work-meta-value--link' : ' checklist-work-meta-value--muted'}`}>
                        {primaryApprovers.length ? primaryApprovers.join(', ') : '—'}
                      </span>
                    </div>

                    <div className="checklist-work-meta-item">
                      <span className="checklist-work-meta-label">Secondary Approver</span>
                      <span className={`checklist-work-meta-value${secondaryApprovers.length ? ' checklist-work-meta-value--link' : ' checklist-work-meta-value--muted'}`}>
                        {secondaryApprovers.length ? secondaryApprovers.join(', ') : '—'}
                      </span>
                    </div>

                    <div className="checklist-work-meta-item checklist-work-meta-item--people">
                      <span className="checklist-work-meta-label">Team Lead</span>
                      <div className="checklist-work-meta-people">
                        <PeopleOverflowChips
                          people={leads}
                          readOnly={readOnly}
                          onRemove={(index) => {
                            setLeads((prev) => prev.filter((_, i) => i !== index));
                          }}
                        />
                        {!readOnly && leads.length === 0 && (
                          <div style={{ position: 'relative' }} className="lead-dropdown-container">
                            <Button
                              type="dashed"
                              size="small"
                              icon={<FontAwesomeIcon icon={faPlus} />}
                              onClick={() => {
                                setIsLeadDropdownVisible((prev) => !prev);
                                setLeadSearchText('');
                                setIsAssigneeDropdownVisible(false);
                                setIsApproverDropdownVisible(false);
                              }}
                              className="checklist-work-meta-add"
                            >
                              Add
                            </Button>
                            {isLeadDropdownVisible && (
                              <div className="checklist-work-meta-dropdown">
                                <div style={{ padding: '6px 8px', borderBottom: '1px solid #f0f0f0' }}>
                                  <Input
                                    placeholder="Search lead..."
                                    size="small"
                                    prefix={<FontAwesomeIcon icon={faSearch} style={{ color: '#bfbfbf', fontSize: '11px' }} />}
                                    value={leadSearchText}
                                    onChange={(e) => setLeadSearchText(e.target.value)}
                                    autoFocus
                                    onClick={(e) => e.stopPropagation()}
                                  />
                                </div>
                                <div style={{ maxHeight: '180px', overflowY: 'auto' }}>
                                  {availableAssignees
                                    .filter((person) => !leads.includes(person) && person.toLowerCase().includes(leadSearchText.toLowerCase()))
                                    .map((person) => (
                                      <div
                                        key={person}
                                        className="checklist-work-meta-dropdown-item"
                                        onClick={() => {
                                          setLeads([person]);
                                          setIsLeadDropdownVisible(false);
                                          setLeadSearchText('');
                                        }}
                                      >
                                        {person}
                                      </div>
                                    ))}
                                  {availableAssignees.filter((person) => !leads.includes(person) && person.toLowerCase().includes(leadSearchText.toLowerCase())).length === 0 && (
                                    <div className="checklist-work-meta-dropdown-empty">No matching leads</div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="checklist-work-meta-item checklist-work-meta-item--people">
                      <span className="checklist-work-meta-label">Assignee</span>
                      <div className="checklist-work-meta-people">
                        <PeopleOverflowChips
                          people={assignees}
                          readOnly={readOnly}
                          onRemove={(index) => {
                            setAssignees((prev) => prev.filter((_, i) => i !== index));
                          }}
                        />
                        {!readOnly && (
                          <div style={{ position: 'relative' }} className="assignee-dropdown-container">
                            <Button
                              type="dashed"
                              size="small"
                              icon={<FontAwesomeIcon icon={faPlus} />}
                              onClick={() => {
                                setIsAssigneeDropdownVisible(!isAssigneeDropdownVisible);
                                setAssigneeSearchText('');
                                setIsLeadDropdownVisible(false);
                                setIsApproverDropdownVisible(false);
                              }}
                              className="checklist-work-meta-add"
                            >
                              Add
                            </Button>
                            {isAssigneeDropdownVisible && (
                              <div className="checklist-work-meta-dropdown">
                                <div style={{ padding: '6px 8px', borderBottom: '1px solid #f0f0f0' }}>
                                  <Input
                                    placeholder="Search assignee..."
                                    size="small"
                                    prefix={<FontAwesomeIcon icon={faSearch} style={{ color: '#bfbfbf', fontSize: '11px' }} />}
                                    value={assigneeSearchText}
                                    onChange={(e) => setAssigneeSearchText(e.target.value)}
                                    autoFocus
                                    onClick={(e) => e.stopPropagation()}
                                  />
                                </div>
                                <div style={{ maxHeight: '180px', overflowY: 'auto' }}>
                                  {availableAssignees
                                    .filter(assignee => !assignees.includes(assignee) && assignee.toLowerCase().includes(assigneeSearchText.toLowerCase()))
                                    .map(assignee => (
                                      <div
                                        key={assignee}
                                        className="checklist-work-meta-dropdown-item"
                                        onClick={() => {
                                          setAssignees(prev => [...prev, assignee]);
                                          setIsAssigneeDropdownVisible(false);
                                          setAssigneeSearchText('');
                                        }}
                                      >
                                        {assignee}
                                      </div>
                                    ))}
                                  {availableAssignees.filter(assignee => !assignees.includes(assignee) && assignee.toLowerCase().includes(assigneeSearchText.toLowerCase())).length === 0 && (
                                    <div className="checklist-work-meta-dropdown-empty">No matching assignees</div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                        {readOnly && assignees.length === 0 && (
                          <span className="checklist-work-meta-value checklist-work-meta-value--muted">—</span>
                        )}
                      </div>
                    </div>

                    <div className="checklist-work-meta-item">
                      <span className="checklist-work-meta-label">Work age</span>
                      <span className="checklist-work-meta-value">
                        {dayjs().diff(dayjs(task.createdAt), 'day')} days
                      </span>
                    </div>

                    <div className="checklist-work-meta-item checklist-work-meta-item--template checklist-work-meta-item--full">
                      <span className="checklist-work-meta-label">Template</span>
                      {isEditingTemplate && !readOnly && !isCompletedState ? (
                        <div className="checklist-work-meta-template-edit">
                          <Select
                            showSearch
                            size="small"
                            value={pendingTemplateId}
                            onChange={(value) => setPendingTemplateId(value)}
                            optionFilterProp="children"
                            className="checklist-work-meta-template-select"
                            getPopupContainer={() => document.body}
                            popupMatchSelectWidth={false}
                            dropdownStyle={{ zIndex: 11000 }}
                            autoFocus
                            filterOption={(input, option) => {
                              const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                              return label.toLowerCase().includes(input.toLowerCase());
                            }}
                          >
                            {WORK_MOCK_TEMPLATES.map((template) => (
                              <Option key={template.templateId} value={template.templateId}>
                                {template.templateTitle}
                              </Option>
                            ))}
                          </Select>
                          <Tooltip title="Save">
                            <Button
                              type="text"
                              size="small"
                              icon={<FontAwesomeIcon icon={faCheck} />}
                              onClick={handleConfirmTemplateChange}
                              className="checklist-work-meta-template-action checklist-work-meta-template-action--save"
                            />
                          </Tooltip>
                          <Tooltip title="Cancel">
                            <Button
                              type="text"
                              size="small"
                              icon={<FontAwesomeIcon icon={faXmark} />}
                              onClick={handleCancelTemplateEdit}
                              className="checklist-work-meta-template-action"
                            />
                          </Tooltip>
                        </div>
                      ) : (
                        <div className="checklist-work-meta-template-view">
                          <span className={`checklist-work-meta-value${allowTemplateEdit ? ' checklist-work-meta-value--link' : ''}`}>
                            {activeTemplateTitle}
                          </span>
                          {!readOnly && !isCompletedState && allowTemplateEdit && (
                            <Tooltip title="Change template">
                              <Button
                                type="text"
                                size="small"
                                icon={<FontAwesomeIcon icon={faEdit} />}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setPendingTemplateId(activeTemplateId);
                                  setIsEditingTemplate(true);
                                }}
                                className="checklist-work-meta-template-action"
                              />
                            </Tooltip>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="checklist-work-meta-item checklist-work-meta-item--people">
                      <span className="checklist-work-meta-label">Approver</span>
                      <div className="checklist-work-meta-people">
                        {approvers.map((approver, index) => (
                          <div
                            key={`${approver}-${index}`}
                            className="checklist-work-meta-chip"
                            style={{ backgroundColor: '#e6f7ff', borderColor: '#91d5ff', color: '#0050b3' }}
                          >
                            <span>{approver}</span>
                            {!readOnly && (
                              <Button
                                type="text"
                                size="small"
                                icon={<FontAwesomeIcon icon={faXmark} />}
                                onClick={() => {
                                  setApprovers(prev => prev.filter((_, i) => i !== index));
                                }}
                                className="checklist-work-meta-chip-remove"
                              />
                            )}
                          </div>
                        ))}
                        {!readOnly && (
                          <div style={{ position: 'relative' }} className="approver-dropdown-container">
                            <Button
                              type="dashed"
                              size="small"
                              icon={<FontAwesomeIcon icon={faPlus} />}
                              onClick={() => {
                                setIsApproverDropdownVisible(!isApproverDropdownVisible);
                                setIsAssigneeDropdownVisible(false);
                                setIsLeadDropdownVisible(false);
                              }}
                              className="checklist-work-meta-add"
                            >
                              Add
                            </Button>
                            {isApproverDropdownVisible && (
                              <div className="checklist-work-meta-dropdown">
                                {availableAssignees.filter(approver => !approvers.includes(approver)).map(approver => (
                                  <div
                                    key={approver}
                                    className="checklist-work-meta-dropdown-item"
                                    onClick={() => {
                                      setApprovers(prev => [...prev, approver]);
                                      setIsApproverDropdownVisible(false);
                                    }}
                                  >
                                    {approver}
                                  </div>
                                ))}
                                {availableAssignees.filter(approver => !approvers.includes(approver)).length === 0 && (
                                  <div className="checklist-work-meta-dropdown-empty">All approvers added</div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="checklist-work-meta-item checklist-work-meta-item--people">
                      <span className="checklist-work-meta-label">Assignee</span>
                      <div className="checklist-work-meta-people">
                        <PeopleOverflowChips
                          people={assignees}
                          readOnly={readOnly}
                          onRemove={(index) => {
                            setAssignees((prev) => prev.filter((_, i) => i !== index));
                          }}
                        />
                        {!readOnly && (
                          <div style={{ position: 'relative' }} className="assignee-dropdown-container">
                            <Button
                              type="dashed"
                              size="small"
                              icon={<FontAwesomeIcon icon={faPlus} />}
                              onClick={() => {
                                setIsAssigneeDropdownVisible(!isAssigneeDropdownVisible);
                                setIsLeadDropdownVisible(false);
                                setIsApproverDropdownVisible(false);
                              }}
                              className="checklist-work-meta-add"
                            >
                              Add
                            </Button>
                            {isAssigneeDropdownVisible && (
                              <div className="checklist-work-meta-dropdown">
                                {availableAssignees.filter(assignee => !assignees.includes(assignee)).map(assignee => (
                                  <div
                                    key={assignee}
                                    className="checklist-work-meta-dropdown-item"
                                    onClick={() => {
                                      setAssignees(prev => [...prev, assignee]);
                                      setIsAssigneeDropdownVisible(false);
                                    }}
                                  >
                                    {assignee}
                                  </div>
                                ))}
                                {availableAssignees.filter(assignee => !assignees.includes(assignee)).length === 0 && (
                                  <div className="checklist-work-meta-dropdown-empty">All assignees added</div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                        {readOnly && assignees.length === 0 && (
                          <span className="checklist-work-meta-value checklist-work-meta-value--muted">—</span>
                        )}
                      </div>
                    </div>

                    <div className="checklist-work-meta-item">
                      <span className="checklist-work-meta-label">Date range</span>
                      {editingDateField === 'range' && !readOnly && !isCompletedState ? (
                        <DatePicker.RangePicker
                          value={localDateRange}
                          onChange={(dates) => {
                            handleDateChange('range', null, dates as any);
                          }}
                          onOpenChange={(open) => {
                            if (!open) setEditingDateField(null);
                          }}
                          format="D MMM YYYY"
                          size="small"
                          autoFocus
                        />
                      ) : (
                        <span
                          className={`checklist-work-meta-value${!readOnly && !isCompletedState ? ' checklist-work-meta-value--editable' : ''}`}
                          onClick={() => {
                            if (!readOnly && !isCompletedState) {
                              setEditingDateField('range');
                            }
                          }}
                        >
                          {localDateRange[0] && localDateRange[1]
                            ? `${localDateRange[0].format('D MMM YYYY')} – ${localDateRange[1].format('D MMM YYYY')}`
                            : 'Not set'}
                        </span>
                      )}
                    </div>

                    <div className="checklist-work-meta-item">
                      <span className="checklist-work-meta-label">Work age</span>
                      <span className="checklist-work-meta-value">
                        {dayjs().diff(dayjs(task.createdAt), 'day')} days
                      </span>
                    </div>
                  </>
                )}
              </div>
                ) : activeTab === 'timeline' ? (
                  renderWorkTimeline(workActivities)
                ) : activeTab === 'all' ? (
                  renderWorkTimeline(allActivities)
                ) : activeTab === 'attachments' ? (
                  <AttachmentGallery
                    attachments={convertedChecklistAttachments}
                    title=""
                    emptyMessage="No attachments found"
                    simpleMode={false}
                    showDetails={true}
                    wrap={true}
                  />
                ) : currentComments.length === 0 ? (
                  <div className="checklist-work-activity-empty">
                    <span className="checklist-work-activity-empty-icon">
                      <FontAwesomeIcon icon={faComment} />
                    </span>
                    <Text className="checklist-work-activity-empty-title">No comments yet</Text>
                    <Text className="checklist-work-activity-empty-description">
                      Be the first to add an update
                    </Text>
                  </div>
                ) : (
                  <div className="checklist-work-comments-list">
                    {currentComments.map((comment: any) => (
                      <article className="checklist-work-comment" key={comment.id}>
                        <Avatar className="checklist-work-comment-avatar" size={32}>
                          {comment.avatar || comment.user?.slice(0, 1)}
                        </Avatar>
                        <div className="checklist-work-comment-body">
                          <div className="checklist-work-comment-header">
                            <div className="checklist-work-comment-author">
                              <Text className="checklist-work-comment-name">{comment.user}</Text>
                              {comment.approvalAction ? (
                                <Tag
                                  className={`checklist-work-comment-approval checklist-work-comment-approval--${comment.approvalAction}`}
                                  icon={<FontAwesomeIcon icon={comment.approvalAction === 'approved' ? faCheckCircle : faTimesCircle} style={{ marginRight: 4 }} />}
                                >
                                  {comment.approvalAction === 'approved' ? 'Approval comment' : 'Rejection comment'}
                                </Tag>
                              ) : (
                                <span className="checklist-work-comment-action">commented</span>
                              )}
                            </div>
                            <Text className="checklist-work-comment-time">
                              {formatTimestamp(comment.timestamp)}
                            </Text>
                          </div>
                          <p className="checklist-work-comment-text">
                            {comment.content || comment.text}
                          </p>
                          {Array.isArray(comment.attachments) && comment.attachments.length > 0 && (
                            <div className="checklist-work-comment-attachments">
                              <Image.PreviewGroup>
                                {comment.attachments.map((attachment: { name: string; url: string }) => (
                                  <Image
                                    key={attachment.url}
                                    src={attachment.url}
                                    alt={attachment.name}
                                    width={72}
                                    height={72}
                                    className="checklist-work-comment-attachment-image"
                                  />
                                ))}
                              </Image.PreviewGroup>
                            </div>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              {activeTab !== 'details' && activeTab !== 'timeline' && activeTab !== 'attachments' && (
              <form
                className="checklist-work-comment-composer"
                onSubmit={(event) => {
                  event.preventDefault();
                  handlePostComment();
                }}
              >
                <Avatar className="checklist-work-comment-composer-avatar" size={32}>TJ</Avatar>
                <div className="checklist-work-comment-composer-main">
                  <div className="checklist-work-comment-input-wrap">
                    <TextArea
                      value={commentText}
                      onChange={(event) => setCommentText(event.target.value)}
                      placeholder="Add a comment..."
                      autoSize={{ minRows: 2, maxRows: 4 }}
                      className="checklist-work-comment-input"
                    />
                    <div className="checklist-work-comment-inline-actions">
                      <Button
                        type="text"
                        size="small"
                        icon={<FontAwesomeIcon icon={faPaperclip} />}
                        className="checklist-work-comment-attachment"
                        aria-label="Attach a file"
                        onClick={() => console.log('Attachment button clicked')}
                      />
                      <Button
                        type="primary"
                        size="small"
                        htmlType="submit"
                        disabled={!commentText.trim()}
                        className="checklist-work-comment-submit"
                        icon={<FontAwesomeIcon icon={faPaperPlane} />}
                        aria-label="Send comment"
                      >
                      </Button>
                    </div>
                  </div>
                </div>
              </form>
              )}
            </aside>
          </div>
        </div>
      </Modal >

      {/* Attachment Modal */}
      < AttachmentModal
        visible={isAttachmentModalVisible}
        onClose={() => setIsAttachmentModalVisible(false)}
        attachments={checklistAttachments}
        taskName={task?.title || ''}
      />

      {/* Date Change Confirmation Modal */}
      {
        pendingDateChange && task && (
          <DateChangeConfirmationModal
            visible={dateChangeModalVisible}
            onConfirm={handleDateChangeConfirm}
            onCancel={handleDateChangeCancel}
            checklistTitle={task.title}
            newStartDate={pendingDateChange.field === 'start'
              ? pendingDateChange.newDate.format('YYYY-MM-DD')
              : (localDateRange[0] ? localDateRange[0].format('YYYY-MM-DD') : '')}
            newEndDate={pendingDateChange.field === 'end'
              ? pendingDateChange.newDate.format('YYYY-MM-DD')
              : (localDateRange[1] ? localDateRange[1].format('YYYY-MM-DD') : '')}
            dependencyImpacts={pendingDateChange.dependencyImpacts}
            projectDateImpact={pendingDateChange.projectDateImpact}
          />
        )
      }

      {/* Work Details Info Modal */}
      <Modal
        open={isWorkDetailsModalVisible}
        onCancel={() => setIsWorkDetailsModalVisible(false)}
        footer={null}
        width={560}
        zIndex={2000}
        maskStyle={{ zIndex: 2000 }}
        className="work-info-details-modal"
        title="Work Details"
      >
        {(() => {
          const scheduledDisplay =
            workMeta?.scheduledDateDisplay ||
            (localDateRange[0] && localDateRange[1]
              ? `${localDateRange[0].format('DD MMM YYYY').toUpperCase()} - ${localDateRange[1].format('DD MMM YYYY').toUpperCase()}`
              : task?.dueDate
                ? dayjs(task.dueDate).format('DD MMM YYYY').toUpperCase()
                : '-');

          const InfoField = ({
            label,
            children
          }: {
            label: string;
            children: React.ReactNode;
          }) => (
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 12,
                  color: '#8c8c8c',
                  fontWeight: 400,
                  marginBottom: 4
                }}
              >
                {label}
              </div>
              <div style={{ fontSize: 13, color: '#262626', fontWeight: 500, lineHeight: 1.45 }}>
                {children}
              </div>
            </div>
          );

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <InfoField label="Description">
                {task?.description || 'No description available'}
              </InfoField>

              <InfoField label="Charge Station Name">
                {workMeta?.stationName || workMeta?.location || '-'}
              </InfoField>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 16
                }}
              >
                <InfoField label="Charge Point">
                  {workMeta?.chargePoint || '-'}
                </InfoField>
                <InfoField label="Station Contact">
                  <Tag color="orange" style={{ margin: 0, borderRadius: 3, fontSize: 11, padding: '0 6px' }}>
                    {workMeta?.stationContact || 'Not Available'}
                  </Tag>
                </InfoField>
              </div>

            </div>
          );
        })()}
      </Modal>

      {/* Geo-fence warning shown before moving field work into an active status */}
      <Modal
        open={isGeoFenceWarningVisible}
        onCancel={() => {
          setIsGeoFenceWarningVisible(false);
        }}
        title={null}
        footer={[
          <Button
            key="cancel"
            onClick={() => {
              setIsGeoFenceWarningVisible(false);
            }}
          >
            Cancel
          </Button>,
          <Button
            key="retry"
            type="primary"
            style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
            onClick={() => {
              setIsGeoFenceWarningVisible(false);
              message.info('Location verification will be checked again when you retry the status change.');
            }}
          >
            Try again
          </Button>
        ]}
        width={520}
        centered
        zIndex={2200}
        maskClosable={false}
        className="geo-fence-warning-modal"
      >
        <div className="geo-fence-warning">
          <div className="geo-fence-warning-header">
            <div className="geo-fence-warning-icon" aria-hidden="true">
              <FontAwesomeIcon icon={faLocationDot} />
            </div>
            <div>
              <Title level={5} className="geo-fence-warning-title">
                Location verification required
              </Title>
              <Text className="geo-fence-warning-message">
                You are not at or near the location coordinates of this work.
              </Text>
            </div>
          </div>

          <div className="geo-fence-help">
            <FontAwesomeIcon icon={faCircleInfo} />
            <Text>
              Move within {geoFence?.allowedRadius || '100 m'} of the work location and try again.
              The status has not been changed.
            </Text>
          </div>
        </div>
      </Modal>

      {/* Checklist FC Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FontAwesomeIcon icon={faClock} style={{ color: '#1890ff' }} />
            <span>Forecast (FC)</span>
          </div>
        }
        open={isFCHistoryModalVisible}
        onCancel={() => {
          setIsFCHistoryModalVisible(false);
          setIsCalendarVisible(false);
          setTempFCDate('');
        }}
        footer={null}
        width={520}
        style={{ top: 20 }}
        zIndex={1200}
      >
        <div style={{ padding: '8px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              marginBottom: '12px',
              marginTop: '8px'
            }}
          >
            <Text strong style={{ fontSize: '12px', color: '#172b4d' }}>
              {task?.title || 'Checklist FC'}
            </Text>
          </div>

          <div style={{ maxHeight: '240px', overflowY: 'auto', marginTop: '4px' }}>
            {checklistFCHistory.length > 0 ? (
              <Timeline
                style={{ margin: 0 }}
                items={checklistFCHistory.map((history, index) => ({
                  color: index === 0 ? '#1890ff' : '#d9d9d9',
                  children: (
                    <div style={{ padding: '4px 0px', marginTop: index === 0 ? '12px' : '0px' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <Text strong style={{ fontSize: '12px', color: '#172b4d' }}>
                            FC {history.version}
                          </Text>
                          {index === 0 && (
                            <Tag
                              style={{
                                fontSize: '10px',
                                padding: '2px 8px',
                                height: '20px',
                                lineHeight: '16px',
                                backgroundColor: '#E23151',
                                color: 'white',
                                border: 'none',
                                borderRadius: '12px',
                                fontWeight: '600'
                              }}
                            >
                              CURRENT
                            </Tag>
                          )}
                          <Text style={{ fontSize: '11px', color: '#1890ff', fontWeight: '500' }}>
                            {history.date ? dayjs(history.date).format('D MMM YYYY') : 'No FC date added'}
                          </Text>
                        </div>
                        {index === 0 && renderFCUpdateControl()}
                      </div>
                      <Text type="secondary" style={{ fontSize: '10px', color: '#6b778c' }}>
                        {history.changedAt
                          ? `Changed by ${history.changedBy || 'Andrea Meuschke'} on ${dayjs(history.changedAt).format('D MMM YYYY')}`
                          : 'No FC updates yet'}
                      </Text>
                    </div>
                  )
                }))}
              />
            ) : (
              <div style={{ padding: '24px 0' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                  <div>
                    <Text strong style={{ fontSize: '12px', color: '#172b4d', display: 'block' }}>
                      No FC timeline available for this checklist.
                    </Text>
                    <Text type="secondary" style={{ fontSize: '10px', color: '#6b778c' }}>
                      Add an FC date to start tracking changes here.
                    </Text>
                  </div>
                  {renderFCUpdateControl()}
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Edit Work Modal */}
      <Modal
        title="Edit Work"
        open={isEditWorkModalVisible}
        onOk={handleSaveEditWork}
        onCancel={() => {
          setIsEditWorkModalVisible(false);
          editWorkForm.resetFields();
        }}
        okText="Save Changes"
        cancelText="Cancel"
        width={600}
        zIndex={2100}
        maskStyle={{ zIndex: 2100 }}
        destroyOnClose
      >
        <Form
          form={editWorkForm}
          layout="vertical"
          onFinish={handleSaveEditWork}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="title"
            label="Work Title"
            rules={[{ required: true, message: 'Please enter work title' }]}
          >
            <Input placeholder="Enter work title" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} placeholder="Enter description" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="priority" label="Priority">
                <Select>
                  <Option value="low">Low</Option>
                  <Option value="medium">Medium</Option>
                  <Option value="high">High</Option>
                  <Option value="urgent">Urgent</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="dateRange" label="Date Range">
                <DatePicker.RangePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="stationName" label="Charge Station Name">
                <Input placeholder="Station name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="teamLead" label="Team Lead">
                <Select allowClear placeholder="Select team lead">
                  <Option value="John Smith">John Smith</Option>
                  <Option value="James Carter">James Carter</Option>
                  <Option value="Andrea Meuschke">Andrea Meuschke</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="assignee" label="Assignee">
                <Select allowClear placeholder="Select assignee">
                  <Option value="Sarah Johnson">Sarah Johnson</Option>
                  <Option value="Alex Turner">Alex Turner</Option>
                  <Option value="Tim Jerry">Tim Jerry</Option>
                  <Option value="Ryan Caldwell">Ryan Caldwell</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="primaryApprover" label="Primary Approver">
                <Input placeholder="Primary approver" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="secondaryApprover" label="Secondary Approver">
                <Input placeholder="Secondary approver" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </>
  );
};

export default ChecklistModal;
