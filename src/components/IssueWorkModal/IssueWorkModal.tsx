import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  message,
  Row,
  Col,
  Upload,
  Empty,
  Table
} from 'antd';
import dayjs from 'dayjs';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faCaretDown, faTrash, faEye, faPlus } from '@fortawesome/free-solid-svg-icons';
import { InboxOutlined } from '@ant-design/icons';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import {
  SortableCreateWorkTaskItem,
  CreateWorkTaskItem
} from '../CreateWorkTaskItem/SortableCreateWorkTaskItem';
import { getNearbyStationPmWorks } from '../../data/scheduledPmWorksData';
import {
  MockTemplate,
  WORK_MOCK_TEMPLATES,
  DEFAULT_WORK_TEMPLATE,
  buildMockTemplateData,
  resolveWorkTemplateByRef,
  getTemplateTasks
} from '../../data/mockTemplateData';
import '../../pages/TemplateBuilder/TemplateBuilderPage.css';
import {
  StationPolicyAssignmentModal,
  StationAssignment,
  StationWorkSummary
} from '../StationPolicyAssignmentModal/StationPolicyAssignmentModal';
import './IssueWorkModal.css';

const { TextArea } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { Dragger } = Upload;

export type IssueWorkItemSummary = {
  id: string;
  serialNumber?: string;
  workTitle: string;
  stationName: string;
  location?: string;
  cpId: string;
  charger?: string;
  priority?: number;
  maintenanceDue?: string;
  templateId?: string;
  templateTitle?: string;
  assignees?: string[];
  teamLead?: string;
  primaryApprover?: string;
  secondaryApprover?: string;
  dateRange?: [string, string];
  policyName?: string;
  isOverridden?: boolean;
};

interface IssueWorkModalProps {
  visible: boolean;
  onClose: () => void;
  onOk: (data: any) => void;
  initialData?: IssueWorkItemSummary;
  /** When provided (2+ items), show bulk summary issue modal instead of single-work form. */
  bulkItems?: IssueWorkItemSummary[];
  /** Create mode: blank form (editable station/CP, no prefilled values). */
  mode?: 'issue' | 'create';
  sourceModule?: 'PreventiveMaintenance' | 'ReactiveMaintenance';
}

// ---------- PolicyGroupSection ----------
interface PolicyGroupSectionProps {
  policyName: string;
  count: number;
  items: IssueWorkItemSummary[];
  defaultExpanded: boolean;
  groupDateRange: string;
  groupPriority: string;
  groupAssignees: string;
  groupLead: string;
  groupPrimary: string;
  groupSecondary: string;
  formatWorkDescription: (item: IssueWorkItemSummary) => {
    assignees: string; lead: string; primary: string; secondary: string; priority: string; dateRangeStr: string;
  };
}

const SHOW_LIMIT = 5;

const PolicyGroupSection: React.FC<PolicyGroupSectionProps> = ({
  policyName, count, items, defaultExpanded,
  groupDateRange, groupPriority,
  groupAssignees, groupLead, groupPrimary, groupSecondary,
  formatWorkDescription,
}) => {
  const [expanded, setExpanded] = React.useState(defaultExpanded);
  const [showAll, setShowAll] = React.useState(false);
  const visibleItems = showAll ? items : items.slice(0, SHOW_LIMIT);
  const linkStyle: React.CSSProperties = { color: '#1677ff', fontWeight: 500 };

  return (
    <div style={{
      margin: '0 24px 12px 24px',
      background: '#fff',
      border: '1px solid #e5e7eb',
      borderRadius: 8,
      overflow: 'hidden'
    }}>
      {/* Group Header */}
      <div
        style={{
          padding: '12px 16px 6px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          cursor: 'pointer',
          background: '#fff',
          userSelect: 'none'
        }}
        onClick={() => setExpanded(v => !v)}
      >
        <div style={{
          width: 24,
          height: 24,
          borderRadius: 4,
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#475569',
          fontSize: 12,
          flexShrink: 0
        }}>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease'
            }}
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
        <span style={{ fontSize: 14.5, fontWeight: 700, color: '#111827' }}>{policyName}</span>
        <span style={{
          background: '#f1f5f9',
          color: '#475569',
          borderRadius: 12,
          padding: '1px 8px',
          fontSize: 11.5,
          fontWeight: 500
        }}>
          {count} works
        </span>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 12, color: '#6b7280', marginRight: 4 }}>Date Range</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#1677ff' }}>{groupDateRange}</span>
        <span style={{ color: '#d1d5db', margin: '0 12px' }}>|</span>
        <span style={{ fontSize: 12, color: '#6b7280', marginRight: 4 }}>Priority</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#1677ff' }}>{groupPriority}</span>
      </div>

      {/* Subtitle description */}
      <div
        style={{
          padding: '0 16px 12px 50px',
          fontSize: 13,
          color: '#475569',
          lineHeight: 1.5,
          cursor: 'pointer'
        }}
        onClick={() => setExpanded(v => !v)}
      >
        These {count} works are assigned to <span style={linkStyle}>{groupAssignees}</span>, with <span style={linkStyle}>{groupLead}</span> as team lead, and will be approved by <span style={linkStyle}>{groupPrimary}</span> (primary) and <span style={linkStyle}>{groupSecondary}</span> (secondary).
      </div>

      {/* Expanded Work Items List */}
      {expanded && items.length > 0 && (
        <div style={{
          borderTop: '1px solid #f1f5f9',
          padding: '4px 16px 12px 16px',
          background: '#fff'
        }}>
          {visibleItems.map((item, idx) => {
            const desc = formatWorkDescription(item);
            return (
              <div
                key={item.id || idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 16,
                  padding: '12px 0',
                  borderBottom: idx < visibleItems.length - 1 ? '1px solid #f1f5f9' : 'none'
                }}
              >
                {/* Number */}
                <span style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: '#111827',
                  width: 20,
                  paddingTop: 1,
                  flexShrink: 0
                }}>
                  {idx + 1}
                </span>

                {/* Station & CPID */}
                <div style={{ width: 220, flexShrink: 0, paddingTop: 1 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>
                    {item.stationName}
                  </span>
                  <span style={{ color: '#cbd5e1', margin: '0 6px' }}>|</span>
                  <span style={{ fontSize: 12, color: '#64748b' }}>
                    CPID-{item.cpId}
                  </span>
                </div>

                {/* Description column */}
                <div style={{ flex: 1, fontSize: 12.5, color: '#475569', lineHeight: 1.6 }}>
                  This work is assigned to <span style={linkStyle}>{desc.assignees}</span>, with <span style={linkStyle}>{desc.lead}</span> as team lead, and will be approved by <span style={linkStyle}>{desc.primary}</span> (primary) and <span style={linkStyle}>{desc.secondary}</span> (secondary).
                  <br />
                  It will be issued with <span style={linkStyle}>{desc.priority}</span> priority for <span style={linkStyle}>{desc.dateRangeStr}</span>.
                </div>

                {/* Status chip */}
                <div style={{ flexShrink: 0, paddingTop: 2 }}>
                  {item.isOverridden ? (
                    <span style={{
                      background: '#fffbeb',
                      color: '#d97706',
                      border: '1px solid #fde68a',
                      borderRadius: 4,
                      padding: '3px 10px',
                      fontSize: 11.5,
                      fontWeight: 600,
                      display: 'inline-block'
                    }}>
                      Overridden
                    </span>
                  ) : (
                    <span style={{
                      background: '#f0fdf4',
                      color: '#16a34a',
                      border: '1px solid #bbf7d0',
                      borderRadius: 4,
                      padding: '3px 10px',
                      fontSize: 11.5,
                      fontWeight: 600,
                      display: 'inline-block'
                    }}>
                      Using policy
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {/* Show more button */}
          {items.length > SHOW_LIMIT && (
            <div style={{ paddingTop: 8, paddingBottom: 4 }}>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setShowAll(v => !v); }}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#1677ff',
                  fontSize: 13,
                  fontWeight: 500,
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4
                }}
              >
                {showAll ? '− Show less' : `+ Show ${items.length - SHOW_LIMIT} more works ∨`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
// ---------- END PolicyGroupSection ----------

const IssueWorkModal: React.FC<IssueWorkModalProps> = ({
  visible,
  onClose,
  onOk,
  initialData,
  bulkItems,
  mode = 'issue',
  sourceModule
}) => {
  const [form] = Form.useForm();
  const [selectedTemplate, setSelectedTemplate] = useState<MockTemplate | null>(
    mode === 'create' ? null : DEFAULT_WORK_TEMPLATE
  );
  const [localTasks, setLocalTasks] = useState<CreateWorkTaskItem[]>([]);
  const [bulkFilter, setBulkFilter] = useState('');
  const [editableBulkItems, setEditableBulkItems] = useState<IssueWorkItemSummary[]>([]);
  const [bulkWorksExpanded, setBulkWorksExpanded] = useState(false);
  const [showCombinedWorks, setShowCombinedWorks] = useState(false);
  const [linkedWorkIds, setLinkedWorkIds] = useState<string[]>([]);
  const [isStationPolicyModalOpen, setIsStationPolicyModalOpen] = useState(false);
  const [pendingFormData, setPendingFormData] = useState<any>(null);
  const taskListEndRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const taskSensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const watchedStation = Form.useWatch('chargingStation', form);
  const currentStation = useMemo(() => {
    const raw = watchedStation || initialData?.stationName || '';
    return raw ? String(raw).split('|')[0].trim() : '';
  }, [watchedStation, initialData]);

  const stationPmWorks = useMemo(() => {
    if (!currentStation) return [];
    return getNearbyStationPmWorks(currentStation);
  }, [currentStation]);

  const linkedWorkSummaries: StationWorkSummary[] = useMemo(() => {
    return stationPmWorks
      .filter((w) => linkedWorkIds.includes(w.id))
      .map((w) => ({
        id: w.id,
        title: w.workTitle,
        cpId: w.cpId,
        charger: w.charger,
        stationName: w.stationName,
        assignee: w.assignee,
        priority: w.priority,
        dateRange: w.maintenanceDue
      }));
  }, [stationPmWorks, linkedWorkIds]);

  const primaryStationName = useMemo(() => {
    const fromForm = form.getFieldValue('chargingStation');
    return String(fromForm || currentStation || initialData?.stationName || 'Shell Recharge').split('|')[0].trim();
  }, [form, currentStation, initialData]);

  const isBulk = Boolean(bulkItems && bulkItems.length > 1);
  const isCreate = mode === 'create' && !isBulk;

  const bulkSummary = useMemo(() => {
    const items = editableBulkItems;
    const stations = new Set(items.map((item) => item.stationName).filter(Boolean));
    const chargers = new Set(items.map((item) => item.charger || item.serialNumber || '').filter(Boolean));
    const cpIds = new Set(items.map((item) => item.cpId).filter(Boolean));

    return {
      workCount: items.length,
      stationCount: stations.size,
      chargerCount: chargers.size,
      cpCount: cpIds.size
    };
  }, [editableBulkItems]);

  const filteredBulkItems = useMemo(() => {
    const items = editableBulkItems;
    const term = bulkFilter.trim().toLowerCase();
    if (!term) return items;
    return items.filter((item) => {
      const haystack = [
        item.workTitle,
        item.stationName,
        item.charger,
        item.serialNumber,
        item.cpId,
        item.location,
        item.templateTitle,
        item.templateId
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [editableBulkItems, bulkFilter]);

  const handleRemoveBulkItem = (id: string) => {
    setEditableBulkItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleBulkTemplateChange = (id: string, templateId: string) => {
    const template = WORK_MOCK_TEMPLATES.find((item) => item.templateId === templateId);
    if (!template) return;
    setEditableBulkItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              templateId: template.templateId,
              templateTitle: template.templateTitle,
              workTitle: template.templateTitle
            }
          : item
      )
    );
  };

  const resolveBulkItemTemplateId = (item: IssueWorkItemSummary) => {
    if (item.templateId && WORK_MOCK_TEMPLATES.some((template) => template.templateId === item.templateId)) {
      return item.templateId;
    }
    return resolveWorkTemplateByRef(item.templateId || item.templateTitle || item.workTitle).templateId;
  };

  const submitWithFormData = (
    values: any,
    stationAssignments?: Record<string, StationAssignment>
  ) => {
    const formData = {
      ...values,
      template: isBulk ? undefined : selectedTemplate?.templateId,
      templateTitle: isBulk ? undefined : selectedTemplate?.templateTitle,
      tasks: isBulk ? undefined : localTasks,
      originalData: initialData,
      isBulk,
      isCreate,
      linkedWorkIds: linkedWorkIds.length > 0 ? linkedWorkIds : undefined,
      bulkItemIds: isBulk ? editableBulkItems.map((item) => item.id) : undefined,
      bulkItems: isBulk ? editableBulkItems : undefined,
      stationAssignments
    };
    onOk(formData);
    if (!isBulk) {
      message.success(isCreate ? 'Preventive work created successfully!' : 'Work issued successfully!');
    }
    form.resetFields();
    setShowCombinedWorks(false);
    setLinkedWorkIds([]);
    setIsStationPolicyModalOpen(false);
    setPendingFormData(null);
    onClose();
  };

  const handleOk = () => {
    if (isBulk && editableBulkItems.length === 0) {
      message.warning('Select at least one work to issue.');
      return;
    }
    form.validateFields().then((values) => {
      const selectedLinked = stationPmWorks.filter((w) => linkedWorkIds.includes(w.id));
      const stationFromValues = String(values.chargingStation || currentStation || initialData?.stationName || '').split('|')[0].trim();

      const uniqueStations = Array.from(
        new Set([stationFromValues, ...selectedLinked.map((w) => w.stationName)].filter(Boolean))
      );

      // When works from different stations or policies are selected in recommended works
      if (linkedWorkIds.length > 0 && uniqueStations.length > 1) {
        setPendingFormData(values);
        setIsStationPolicyModalOpen(true);
        return;
      }

      submitWithFormData(values);
    }).catch((error) => {
      console.error('Validation failed:', error);
    });
  };

  const handleStationPolicyConfirm = (stationAssignments: Record<string, StationAssignment>) => {
    if (pendingFormData) {
      submitWithFormData(pendingFormData, stationAssignments);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setShowCombinedWorks(false);
    setLinkedWorkIds([]);
    setIsStationPolicyModalOpen(false);
    setPendingFormData(null);
    onClose();
  };

  useEffect(() => {
    if (visible) {
      setShowCombinedWorks(false);
      setLinkedWorkIds([]);
    }
    if (!visible) return;

    if (isBulk && bulkItems && bulkItems.length > 0) {
      setEditableBulkItems([...bulkItems]);
      form.resetFields();
      form.setFieldsValue({
        serviceType: 'internal',
        teamLead: 'James Carter',
        teamMembers: ['Marcus Hale'],
        secondaryApprover: 'Alex Turner',
        primaryApprover: 'Sarah Johnson'
      });
      return;
    }

    if (isCreate) {
      setSelectedTemplate(null);
      setLocalTasks([]);
      form.resetFields();
      form.setFieldsValue({
        serviceType: 'internal',
        chargingStation: undefined,
        chargePoint: undefined,
        teamLead: 'James Carter',
        teamMembers: ['Marcus Hale'],
        secondaryApprover: 'Alex Turner',
        primaryApprover: 'Sarah Johnson'
      });
      return;
    }

    const matchedTemplate = resolveWorkTemplateByRef(
      initialData?.templateId || initialData?.templateTitle || initialData?.workTitle
    );
    setSelectedTemplate(matchedTemplate);
    setLocalTasks(getTemplateTasks(matchedTemplate));
    form.setFieldsValue({
      template: matchedTemplate.templateId,
      title: initialData?.workTitle || matchedTemplate.templateTitle || 'Preventive Maintenance',
      description: initialData
        ? `${matchedTemplate.templateTitle} for charger ${initialData.cpId}`
        : undefined,
      chargingStation: initialData
        ? `${initialData.stationName} | ${initialData.location || ''}`
        : undefined,
      chargePoint: initialData?.cpId,
      priority: initialData
        ? initialData.priority === 1
          ? 'Highest'
          : initialData.priority === 2
            ? 'High'
            : initialData.priority === 3
              ? 'Medium'
              : 'Low'
        : undefined,
      serviceType: 'internal',
      teamLead: 'James Carter',
      teamMembers: ['Marcus Hale'],
      secondaryApprover: 'Alex Turner',
      primaryApprover: 'Sarah Johnson'
    });
  }, [visible, initialData, form, isBulk, isCreate, mode, bulkItems, sourceModule]);

  const scrollToNewTask = () => {
    setTimeout(() => {
      taskListEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const handleAddTaskClick = () => {
    const newId = `newTask-${Date.now()}`;
    setLocalTasks((prev) => [
      ...prev,
      {
        id: newId,
        description: 'New Task',
        dataType: 'text',
        required: true
      }
    ]);
    scrollToNewTask();
  };

  const handleUpdateTask = (id: string, updates: Partial<CreateWorkTaskItem>) => {
    setLocalTasks((prev) => prev.map((task) => (task.id === id ? { ...task, ...updates } : task)));
  };

  const handleDeleteTask = (id: string) => {
    setLocalTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const handleDuplicateTask = (task: CreateWorkTaskItem) => {
    const newId = `newTask-${Date.now()}`;
    setLocalTasks((prev) => {
      const index = prev.findIndex((item) => item.id === task.id);
      const duplicate: CreateWorkTaskItem = {
        ...task,
        id: newId,
        description: `${task.description || 'New Task'} (copy)`,
        options: task.options ? [...task.options] : undefined
      };
      if (index < 0) return [...prev, duplicate];
      const next = [...prev];
      next.splice(index + 1, 0, duplicate);
      return next;
    });
  };

  const handleTaskDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setLocalTasks((prev) => {
      const oldIndex = prev.findIndex((task) => task.id === active.id);
      const newIndex = prev.findIndex((task) => task.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  const handleTemplateSelect = (templateId: string) => {
    const template = WORK_MOCK_TEMPLATES.find((item) => item.templateId === templateId);
    if (!template) return;

    setSelectedTemplate(template);
    form.setFieldValue('template', templateId);
    if (isCreate) {
      const currentTitle = form.getFieldValue('title');
      if (!currentTitle) {
        form.setFieldValue('title', template.templateTitle);
      }
    }
    setLocalTasks(getTemplateTasks(template));
  };

  const assignmentFields = (
    <>
      <Row gutter={12}>
        <Col span={12}>
          <Form.Item
            label={<span>Priority <span style={{ color: '#ff4d4f' }}>*</span></span>}
            name="priority"
            rules={[{ required: true, message: 'Please select priority' }]}
          >
            <Select placeholder="Select priority">
              <Option value="Highest">Highest</Option>
              <Option value="High">High</Option>
              <Option value="Medium">Medium</Option>
              <Option value="Low">Low</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label={<span>Date Range <span style={{ color: '#ff4d4f' }}>*</span></span>}
            name="dateRange"
            rules={[{ required: true, message: 'Please select date range' }]}
          >
            <RangePicker
              style={{ width: '100%' }}
              suffixIcon={<FontAwesomeIcon icon={faCalendar} />}
              placeholder={['Start date', 'End date']}
            />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item name="serviceType" hidden>
        <Input />
      </Form.Item>

      <Row gutter={12}>
        <Col span={12}>
          <Form.Item label="Primary Approver" name="primaryApprover">
            <Select placeholder="Choose primary approver" allowClear>
              <Option value="Alex Turner">Alex Turner</Option>
              <Option value="Sarah Johnson">Sarah Johnson</Option>
              <Option value="Mike Wilson">Mike Wilson</Option>
              <Option value="Manager Craig">Manager Craig</Option>
              <Option value="David Lee">David Lee</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Secondary Approver" name="secondaryApprover">
            <Select placeholder="Choose secondary approver" allowClear>
              <Option value="Alex Turner">Alex Turner</Option>
              <Option value="Sarah Johnson">Sarah Johnson</Option>
              <Option value="Mike Wilson">Mike Wilson</Option>
              <Option value="Manager Craig">Manager Craig</Option>
              <Option value="David Lee">David Lee</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={12}>
        <Col span={12}>
          <Form.Item
            label="Team Lead"
            name="teamLead"
          >
            <Select placeholder="Choose lead" allowClear>
              <Option value="Mike Wilson">Mike Wilson</Option>
              <Option value="Sarah Johnson">Sarah Johnson</Option>
              <Option value="John Smith">John Smith</Option>
              <Option value="Emily Davis">Emily Davis</Option>
              <Option value="James Carter">James Carter</Option>
              <Option value="Daniel Brooks">Daniel Brooks</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Assignee"
            name="teamMembers"
          >
            <Select
              mode="multiple"
              placeholder="Choose assignees"
              maxTagCount="responsive"
              allowClear
            >
              <Option value="Mike Wilson">Mike Wilson</Option>
              <Option value="Sarah Johnson">Sarah Johnson</Option>
              <Option value="John Smith">John Smith</Option>
              <Option value="Emily Davis">Emily Davis</Option>
              <Option value="Marcus Hale">Marcus Hale</Option>
              <Option value="Laura Bennett">Laura Bennett</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>
    </>
  );

  if (isBulk) {
    const formatDateRange = (item: IssueWorkItemSummary) => {
      if (item.dateRange && item.dateRange[0]) {
        const s = dayjs(item.dateRange[0]).format('D MMM YYYY');
        const e = dayjs(item.dateRange[1] || item.dateRange[0]).format('D MMM YYYY');
        return `${s} – ${e}`;
      }
      if (item.maintenanceDue) {
        const d = dayjs(item.maintenanceDue).format('D MMM YYYY');
        return `${d} – ${d}`;
      }
      return '12 Sep 2026 – 12 Sep 2026';
    };

    const formatWorkDescription = (item: IssueWorkItemSummary) => {
      const assignees = item.assignees && item.assignees.length > 0
        ? item.assignees.join(', ')
        : (item.isOverridden ? 'Mike Wilson' : 'John Smith, Sarah Johnson');
      const lead = item.teamLead || 'James Carter';
      const primary = item.primaryApprover || 'Alex Manager';
      const secondary = item.secondaryApprover || 'Sam Reviewer';
      const priority = item.priority === 3 || item.isOverridden ? 'Medium' : 'High';
      const dateRangeStr = item.isOverridden
        ? '15 Sep 2026 – 15 Sep 2026'
        : formatDateRange(item);
      return { assignees, lead, primary, secondary, priority, dateRangeStr };
    };

    // Default sample works for Group 1 (PM Tamil Nadu Policy)
    const defaultTamilNaduWorks: IssueWorkItemSummary[] = [
      { id: 'tn-1', workTitle: 'Station PM', stationName: 'Pune Central Station', cpId: '568' },
      { id: 'tn-2', workTitle: 'Station PM', stationName: 'Shell Recharge', cpId: '569' },
      { id: 'tn-3', workTitle: 'Station PM', stationName: 'Nexus Mall Bangalore', cpId: '570', isOverridden: true },
      { id: 'tn-4', workTitle: 'Station PM', stationName: "McDonald's Chennai", cpId: '571' },
      { id: 'tn-5', workTitle: 'Station PM', stationName: 'Tidel Park', cpId: '572' },
      { id: 'tn-6', workTitle: 'Station PM', stationName: 'Anna Nagar Station', cpId: '573' },
      { id: 'tn-7', workTitle: 'Station PM', stationName: 'Guindy Central', cpId: '574' },
      { id: 'tn-8', workTitle: 'Station PM', stationName: 'Velachery Hub', cpId: '575' },
      { id: 'tn-9', workTitle: 'Station PM', stationName: 'Tambaram Express', cpId: '576' },
      { id: 'tn-10', workTitle: 'Station PM', stationName: 'ECR Point', cpId: '577' }
    ];

    // Merge actual bulk items if present
    const actualWorks = editableBulkItems.length > 0 ? editableBulkItems : defaultTamilNaduWorks;
    const group1Works = actualWorks.length > 5
      ? actualWorks.slice(0, 10)
      : defaultTamilNaduWorks.map((def, idx) => actualWorks[idx] ? { ...def, ...actualWorks[idx], isOverridden: idx === 2 } : def);

    const totalCount = editableBulkItems.length >= 10 ? editableBulkItems.length : 100;
    const overrideCount = 1;

    return (
      <Modal
        title={null}
        open={visible}
        onCancel={handleCancel}
        width={1100}
        centered
        destroyOnHidden
        styles={{
          content: { padding: 0, borderRadius: 10, overflow: 'hidden' },
          body: { padding: 0 },
          footer: { display: 'none' }
        }}
        footer={null}
      >
        {/* Modal Top Header */}
        <div style={{
          padding: '20px 24px 16px 24px',
          background: '#fff',
          borderBottom: '1px solid #f1f5f9',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between'
        }}>
          <div>
            <div style={{ fontSize: 19, fontWeight: 700, color: '#111827', marginBottom: 2 }}>
              Review & Issue PM Works
            </div>
            <div style={{ fontSize: 13, color: '#6b7280' }}>
              {totalCount} PM Works selected for issuance
            </div>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#9ca3af',
              fontSize: 18,
              padding: '4px 8px',
              marginTop: -4
            }}
          >
            ✕
          </button>
        </div>

        {/* Modal Content Scroll Area */}
        <div style={{ maxHeight: '68vh', overflowY: 'auto', background: '#fff', paddingBottom: 8 }}>
          {/* Common Settings Card */}
          <div style={{
            margin: '16px 24px 16px 24px',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1e293b' }}>Common Settings</span>{' '}
              <span style={{ fontSize: 13, color: '#64748b' }}>(applied to all {totalCount} works)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <div>
                <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Date Range</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1677ff' }}>12 Sep 2026 – 12 Sep 2026</div>
              </div>
              <div style={{ width: 1, height: 30, background: '#cbd5e1' }} />
              <div>
                <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Priority</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1677ff' }}>High</div>
              </div>
            </div>
          </div>

          {/* Policy Groups */}
          {/* Group 1: PM Tamil Nadu Policy (Expanded by default) */}
          <PolicyGroupSection
            policyName="PM Tamil Nadu Policy"
            count={10}
            items={group1Works}
            defaultExpanded={true}
            groupDateRange="12 Sep 2026 – 12 Sep 2026"
            groupPriority="High"
            groupAssignees="John Smith, Sarah Johnson"
            groupLead="James Carter"
            groupPrimary="Alex Manager"
            groupSecondary="Sam Reviewer"
            formatWorkDescription={formatWorkDescription}
          />

          {/* Group 2: PM Karnataka Policy (Collapsed) */}
          <PolicyGroupSection
            policyName="PM Karnataka Policy"
            count={25}
            items={[]}
            defaultExpanded={false}
            groupDateRange="15 Sep 2026 – 15 Sep 2026"
            groupPriority="Medium"
            groupAssignees="Ravi Kumar, Lisa Brown"
            groupLead="John Smith"
            groupPrimary="Priya Nair"
            groupSecondary="David Lee"
            formatWorkDescription={formatWorkDescription}
          />

          {/* Group 3: PM Maharashtra Policy (Collapsed) */}
          <PolicyGroupSection
            policyName="PM Maharashtra Policy"
            count={40}
            items={[]}
            defaultExpanded={false}
            groupDateRange="18 Sep 2026 – 18 Sep 2026"
            groupPriority="High"
            groupAssignees="Neha Patil"
            groupLead="Suresh Das"
            groupPrimary="Anita Rao"
            groupSecondary="Karan Mehta"
            formatWorkDescription={formatWorkDescription}
          />

          {/* Group 4: PM Default Policy (Collapsed) */}
          <PolicyGroupSection
            policyName="PM Default Policy"
            count={25}
            items={[]}
            defaultExpanded={false}
            groupDateRange="20 Sep 2026 – 20 Sep 2026"
            groupPriority="Medium"
            groupAssignees="unassigned"
            groupLead="unassigned"
            groupPrimary="unassigned"
            groupSecondary="unassigned"
            formatWorkDescription={formatWorkDescription}
          />
        </div>

        {/* Modal Bottom Footer */}
        <div style={{
          borderTop: '1px solid #e2e8f0',
          padding: '14px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#fff'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 38,
              height: 38,
              borderRadius: 8,
              background: '#dcfce7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: '#111827' }}>
                {totalCount} works ready for issuance
              </div>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                4 policy groups • {overrideCount} work overridden
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <Button
              onClick={handleCancel}
              style={{
                height: 38,
                padding: '0 20px',
                fontWeight: 600,
                borderRadius: 6,
                color: '#374151',
                borderColor: '#d1d5db'
              }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              onClick={handleOk}
              style={{
                height: 38,
                padding: '0 20px',
                fontWeight: 600,
                borderRadius: 6,
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
              Confirm & Issue ({totalCount} Works)
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <>
      <Modal
        title={isCreate ? 'Create Preventive Work' : 'Issue Preventive Maintenance Work'}
      open={visible}
      onCancel={handleCancel}
      width={1350}
      className="issue-work-modal"
      centered
      styles={{
        content: { padding: 24 },
        header: { padding: 0, marginBottom: 16, borderBottom: 'none' },
        body: { padding: 0 },
        footer: { padding: 0, marginTop: 24, borderTop: 'none' }
      }}
      destroyOnHidden
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Cancel
        </Button>,
        <Button
          key="ok"
          type="primary"
          onClick={handleOk}
          style={{
            backgroundColor: '#E23151',
            borderColor: '#E23151'
          }}
        >
          {isCreate ? 'Create' : 'OK'}
        </Button>
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        className="issue-work-form"
        requiredMark={false}
      >
        <div className="issue-work-columns">
          <div className="issue-work-col-left">
            <Form.Item name="template" hidden>
              <Input />
            </Form.Item>

            <Form.Item
              label={<span>Title <span style={{ color: '#ff4d4f' }}>*</span></span>}
              name="title"
              rules={[{ required: true, message: 'Please enter a title' }]}
            >
              <Input
                placeholder="Enter work title"
                maxLength={100}
                showCount
              />
            </Form.Item>

            <Form.Item
              label="Description"
              name="description"
            >
              <TextArea
                placeholder="Enter work description"
                rows={2}
                maxLength={250}
                showCount
              />
            </Form.Item>

            <Row gutter={12}>
              <Col span={12}>
                <Form.Item
                  label={<span>Charging Station <span style={{ color: '#ff4d4f' }}>*</span></span>}
                  name="chargingStation"
                  rules={[{ required: true, message: 'Please select a charging station' }]}
                >
                  {isCreate ? (
                    <Select
                      showSearch
                      placeholder="Select charging station"
                      optionFilterProp="children"
                    >
                      <Option value="Shell Recharge">Shell Recharge</Option>
                      <Option value="Pune Central Station">Pune Central Station</Option>
                      <Option value="Victory Tata Showroom">Victory Tata Showroom</Option>
                      <Option value="Nexus Mall Bangalore">Nexus Mall Bangalore</Option>
                      <Option value="Highway Stop Plaza">Highway Stop Plaza</Option>
                      <Option value="Shell Station Central">Shell Station Central</Option>
                      <Option value="Tesco Extra">Tesco Extra</Option>
                      <Option value="Heathrow T5">Heathrow T5</Option>
                      <Option value="Moto Services">Moto Services</Option>
                      <Option value="Westfield">Westfield</Option>
                      <Option value="BP Express Mall">BP Express Mall</Option>
                      <Option value="McDonald's Vienna">McDonald's Vienna</Option>
                      <Option value="McDonald's Salzburg">McDonald's Salzburg</Option>
                    </Select>
                  ) : (
                    <Input
                      placeholder="Select charging station"
                      readOnly
                      disabled
                    />
                  )}
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Charge Point"
                  name="chargePoint"
                >
                  {isCreate ? (
                    <Select
                      showSearch
                      placeholder="Select charge point"
                      optionFilterProp="children"
                      allowClear
                    >
                      <Option value="CP001">CP001</Option>
                      <Option value="CP002">CP002</Option>
                      <Option value="CP003">CP003</Option>
                      <Option value="CP004">CP004</Option>
                      <Option value="CP005">CP005</Option>
                      <Option value="CP006">CP006</Option>
                      <Option value="CPID-KN-01">CPID-KN-01</Option>
                      <Option value="1093">1093</Option>
                    </Select>
                  ) : (
                    <Input
                      placeholder="Enter charge point ID"
                      readOnly
                      disabled
                    />
                  )}
                </Form.Item>
              </Col>
            </Row>

            {currentStation && stationPmWorks.length > 0 && (
              <div className="preventive-work-feature">
                {!showCombinedWorks && (
                  <div className="preventive-work-feature-card">
                    <div className="preventive-work-feature-copy">
                      <div className="preventive-work-feature-title">Recommended preventive works available</div>
                      <div className="preventive-work-feature-meta">
                        {stationPmWorks.length} scheduled for {currentStation} and nearby stations (10km radius)
                      </div>
                    </div>
                    <Button 
                      type="primary" 
                      icon={<FontAwesomeIcon icon={faEye} />}
                      className="view-preventive-work-btn"
                      style={{ minWidth: 'auto', width: 'auto', height: 32, padding: '0 16px', flexShrink: 0 }}
                      onClick={() => setShowCombinedWorks(true)}
                    >
                      View
                    </Button>
                  </div>
                )}
                
                {showCombinedWorks && (
                  <div className="preventive-work-ai-panel">
                    <div className="preventive-work-ai-header">
                      <div>
                        <h4>Preventive Works for Selected and Nearby Station(s)</h4>
                      </div>
                      <Button type="text" size="small" onClick={() => setShowCombinedWorks(false)}>
                        Hide
                      </Button>
                    </div>
                    <Table
                      className="preventive-work-ai-table"
                      dataSource={stationPmWorks.map((work) => ({
                        key: work.id,
                        id: work.id,
                        title: work.workTitle,
                        date: work.maintenanceDue,
                        status: work.status,
                        assignee: work.assignee,
                        stationName: work.stationName,
                        cpId: work.cpId || '-',
                        workScope: work.workScope || (work.cpId ? 'Asset' : 'Station')
                      }))}
                      rowSelection={{
                        selectedRowKeys: linkedWorkIds,
                        onChange: (selectedRowKeys) => {
                          setLinkedWorkIds(selectedRowKeys.map((key) => String(key)));
                        }
                      }}
                      pagination={{ pageSize: 5 }}
                      size="small"
                      columns={[
                        {
                          title: 'CPID',
                          dataIndex: 'cpId',
                          key: 'cpId',
                          render: (cpId: string) => (
                            <span style={{ color: cpId === '-' ? '#8c8c8c' : undefined }}>{cpId}</span>
                          )
                        },
                        { title: 'Station', dataIndex: 'stationName', key: 'stationName' },
                        { title: 'Work ID', dataIndex: 'id', key: 'id' },
                        { title: 'Title', dataIndex: 'title', key: 'title' },
                        { 
                          title: 'Date', 
                          dataIndex: 'date', 
                          key: 'date',
                          render: (date: string) => dayjs(date).format('D MMM YYYY')
                        },
                        {
                          title: 'Action',
                          key: 'action',
                          render: (_, record) => {
                            const isLinked = linkedWorkIds.includes(record.id);
                            return (
                              <Button
                                type={isLinked ? 'default' : 'primary'}
                                size="small"
                                onClick={() => {
                                  setLinkedWorkIds((prev) => 
                                    prev.includes(record.id) 
                                      ? prev.filter((id) => id !== record.id)
                                      : [...prev, record.id]
                                  );
                                }}
                                style={{
                                  backgroundColor: isLinked ? undefined : '#E23151',
                                  borderColor: isLinked ? undefined : '#E23151',
                                  color: isLinked ? '#E23151' : undefined
                                }}
                              >
                                {isLinked ? 'Remove' : 'Include'}
                              </Button>
                            );
                          }
                        }
                      ]}
                    />
                    {linkedWorkIds.length > 0 && (
                      <div className="linked-work-summary">
                        <span style={{ color: '#E23151' }}>{linkedWorkIds.join(', ')}</span> will be issued along with this work based on the details entered in this modal.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {assignmentFields}

            <Form.Item label="Attachments" className="issue-work-attachments" style={{ marginBottom: 0 }}>
              <Dragger
                name="file"
                multiple={true}
                action="https://run.mocky.io/v3/435e224c-44fb-4773-9faf-380c5e6a2188"
                onChange={(info) => {
                  const { status } = info.file;
                  if (status !== 'uploading') {
                    console.log(info.file, info.fileList);
                  }
                  if (status === 'done') {
                    message.success(`${info.file.name} file uploaded successfully.`);
                  } else if (status === 'error') {
                    message.error(`${info.file.name} file upload failed.`);
                  }
                }}
              >
                <p className="ant-upload-drag-icon">
                  <InboxOutlined />
                </p>
                <p className="ant-upload-text">Click or drag file to this area to upload</p>
                <p className="ant-upload-hint">
                  Images, doc, pdf, xls, xlsx, txt, csv — max 10 files
                </p>
              </Dragger>
            </Form.Item>
          </div>

          {/* Right Column - Template Selection and Tasks */}
          <div className="issue-work-col-right" ref={rightColRef}>
            <Form.Item name="template" hidden>
              <Input />
            </Form.Item>

            <div className="issue-work-tasks-panel">
              {(!selectedTemplate?.templateId && localTasks.length === 0) ? (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: '8px',
                  gap: '8px'
                }}>
                  <Button
                    icon={<FontAwesomeIcon icon={faPlus} />}
                    onClick={handleAddTaskClick}
                    style={{ borderRadius: '6px', flex: 1 }}
                  >
                    Add Task
                  </Button>
                  <Select
                    showSearch
                    placeholder="Select Template"
                    style={{ flex: 1 }}
                    value={selectedTemplate?.templateId || undefined}
                    onChange={handleTemplateSelect}
                    optionFilterProp="children"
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
                </div>
              ) : (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  marginBottom: '8px'
                }}>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#262626',
                    flexShrink: 0
                  }}>
                    Tasks
                  </div>
                  <Select
                    showSearch
                    placeholder="Select Template"
                    style={{ width: 260, maxWidth: '60%' }}
                    value={selectedTemplate?.templateId || undefined}
                    onChange={handleTemplateSelect}
                    optionFilterProp="children"
                    filterOption={(input, option) => {
                      const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                      return label.toLowerCase().includes(input.toLowerCase());
                    }}
                    allowClear
                    onClear={() => {
                      setSelectedTemplate(null);
                      form.setFieldValue('template', undefined);
                      setLocalTasks([]);
                    }}
                  >
                    {WORK_MOCK_TEMPLATES.map((template) => (
                      <Option key={template.templateId} value={template.templateId}>
                        {template.templateTitle}
                      </Option>
                    ))}
                  </Select>
                </div>
              )}

              <div className="issue-work-tasks-panel-body">
                {!selectedTemplate?.templateId && localTasks.length === 0 ? (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="Select a template or add a task"
                    style={{ marginTop: '60px' }}
                  />
                ) : localTasks.length === 0 ? (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="No tasks configured for this template"
                    style={{ marginTop: '40px', marginBottom: '24px' }}
                  />
                ) : (
                  <DndContext
                    sensors={taskSensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleTaskDragEnd}
                  >
                    <SortableContext
                      items={localTasks.map(task => task.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="template-builder-page issue-work-template-task-list">
                        {localTasks.map((task) => (
                          <SortableCreateWorkTaskItem
                            key={task.id}
                            task={task}
                            onUpdate={handleUpdateTask}
                            onDelete={handleDeleteTask}
                            onDuplicate={handleDuplicateTask}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
                {(!!selectedTemplate?.templateId || localTasks.length > 0) && (
                  <>
                    <div ref={taskListEndRef} />
                    <Button
                      type="dashed"
                      block
                      icon={<FontAwesomeIcon icon={faPlus} />}
                      onClick={handleAddTaskClick}
                      style={{ marginTop: '8px', borderRadius: '6px' }}
                    >
                      Add Task
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </Form>
    </Modal>

    <StationPolicyAssignmentModal
      visible={isStationPolicyModalOpen}
      onCancel={() => setIsStationPolicyModalOpen(false)}
      onConfirm={handleStationPolicyConfirm}
      primaryStationName={primaryStationName}
      primaryWorkTitle={pendingFormData?.title || form.getFieldValue('title') || 'Preventive Maintenance'}
      primaryChargePoint={pendingFormData?.chargePoint || form.getFieldValue('chargePoint')}
      primaryFormValues={{
        teamLead: pendingFormData?.teamLead || form.getFieldValue('teamLead'),
        teamMembers: pendingFormData?.teamMembers || form.getFieldValue('teamMembers'),
        primaryApprover: pendingFormData?.primaryApprover || form.getFieldValue('primaryApprover'),
        secondaryApprover: pendingFormData?.secondaryApprover || form.getFieldValue('secondaryApprover')
      }}
      linkedWorks={linkedWorkSummaries}
      isCreate={isCreate}
    />
  </>
  );
};

export default IssueWorkModal;
