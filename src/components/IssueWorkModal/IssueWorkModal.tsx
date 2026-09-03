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
        assignee: w.assignee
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
    return (
      <Modal
        title="Issue Selected Works"
        open={visible}
        onCancel={handleCancel}
        width={1120}
        className="issue-work-modal issue-work-modal--bulk"
        rootClassName="issue-work-modal-root--bulk"
        centered
        destroyOnHidden
        styles={{
          content: { padding: 24 },
          header: { padding: 0, marginBottom: 16, borderBottom: 'none' },
          body: { padding: 0 },
          footer: { padding: 0, marginTop: 16, borderTop: 'none' }
        }}
        footer={[
          <Button key="cancel" onClick={handleCancel}>
            Cancel
          </Button>,
          <Button
            key="ok"
            type="primary"
            onClick={handleOk}
            disabled={bulkSummary.workCount === 0}
            style={{
              backgroundColor: '#E23151',
              borderColor: '#E23151'
            }}
          >
            Issue {bulkSummary.workCount} {bulkSummary.workCount === 1 ? 'Work' : 'Works'}
          </Button>
        ]}
      >
        <Form form={form} layout="vertical" className="issue-work-form issue-bulk-form" requiredMark={false}>
          <div className="issue-bulk-layout">
            <div className="issue-bulk-stats" aria-label="Selection summary">
              <div className="issue-bulk-stat">
                <span className="issue-bulk-stat-value">{bulkSummary.workCount}</span>
                <span className="issue-bulk-stat-label">{bulkSummary.workCount === 1 ? 'Work' : 'Works'}</span>
              </div>
              <div className="issue-bulk-stat">
                <span className="issue-bulk-stat-value">{bulkSummary.stationCount}</span>
                <span className="issue-bulk-stat-label">{bulkSummary.stationCount === 1 ? 'Station' : 'Stations'}</span>
              </div>
              <div className="issue-bulk-stat">
                <span className="issue-bulk-stat-value">{bulkSummary.chargerCount}</span>
                <span className="issue-bulk-stat-label">{bulkSummary.chargerCount === 1 ? 'Charger' : 'Chargers'}</span>
              </div>
              <div className="issue-bulk-stat">
                <span className="issue-bulk-stat-value">{bulkSummary.cpCount}</span>
                <span className="issue-bulk-stat-label">{bulkSummary.cpCount === 1 ? 'CP ID' : 'CP IDs'}</span>
              </div>
            </div>

            <div className={`issue-bulk-assets${bulkWorksExpanded ? ' is-expanded' : ' is-collapsed'}`}>
              <div className="issue-bulk-assets-toolbar">
                <div className="issue-bulk-assets-heading">
                  <span className="issue-bulk-assets-title">Selected works</span>
                  <span className="issue-bulk-assets-count">{bulkSummary.workCount}</span>
                </div>
                {bulkWorksExpanded ? (
                  <Input
                    allowClear
                    size="small"
                    className="issue-bulk-assets-filter"
                    placeholder="Filter by work, station, charger, or CP…"
                    value={bulkFilter}
                    onChange={(e) => setBulkFilter(e.target.value)}
                  />
                ) : (
                  <span className="issue-bulk-assets-toolbar-spacer" />
                )}
                <button
                  type="button"
                  className="issue-bulk-assets-toggle"
                  aria-expanded={bulkWorksExpanded}
                  aria-label={bulkWorksExpanded ? 'Collapse selected works' : 'Expand selected works'}
                  onClick={() => setBulkWorksExpanded((prev) => !prev)}
                >
                  <FontAwesomeIcon
                    icon={faCaretDown}
                    className={`issue-bulk-assets-caret${bulkWorksExpanded ? ' is-expanded' : ''}`}
                  />
                </button>
              </div>

              {bulkWorksExpanded ? (
                <>
                  <div className="issue-bulk-assets-table" role="table" aria-label="Selected works">
                    <div className="issue-bulk-assets-head" role="row">
                      <span role="columnheader">Work</span>
                      <span role="columnheader">Station</span>
                      <span role="columnheader">Charger</span>
                      <span role="columnheader">CP ID</span>
                      <span role="columnheader">Template</span>
                      <span role="columnheader" className="issue-bulk-col-action" aria-label="Remove" />
                    </div>
                    <div className="issue-bulk-assets-body">
                      {editableBulkItems.length === 0 ? (
                        <div className="issue-bulk-assets-empty">All selected works were removed.</div>
                      ) : filteredBulkItems.length === 0 ? (
                        <div className="issue-bulk-assets-empty">No works match this filter.</div>
                      ) : (
                        filteredBulkItems.map((item) => (
                          <div key={item.id} className="issue-bulk-assets-row" role="row">
                            <span className="issue-bulk-cell issue-bulk-cell--work" role="cell" title={item.workTitle}>
                              {item.workTitle}
                            </span>
                            <span className="issue-bulk-cell" role="cell" title={item.stationName}>
                              {item.stationName}
                            </span>
                            <span className="issue-bulk-cell" role="cell" title={item.charger || item.serialNumber || '—'}>
                              {item.charger || item.serialNumber || '—'}
                            </span>
                            <span className="issue-bulk-cell issue-bulk-cell--cp" role="cell" title={item.cpId}>
                              {item.cpId || '—'}
                            </span>
                            <span className="issue-bulk-cell issue-bulk-cell--template" role="cell">
                              <Select
                                size="small"
                                className="issue-bulk-template-select"
                                value={resolveBulkItemTemplateId(item)}
                                onChange={(templateId) => handleBulkTemplateChange(item.id, templateId)}
                                optionFilterProp="children"
                                showSearch
                                popupMatchSelectWidth={280}
                              >
                                {WORK_MOCK_TEMPLATES.map((template) => (
                                  <Option key={template.templateId} value={template.templateId}>
                                    {template.templateTitle}
                                  </Option>
                                ))}
                              </Select>
                            </span>
                            <span className="issue-bulk-cell issue-bulk-cell--action" role="cell">
                              <Button
                                type="text"
                                size="small"
                                className="issue-bulk-remove-btn"
                                icon={<FontAwesomeIcon icon={faTrash} />}
                                aria-label={`Remove ${item.workTitle}`}
                                onClick={() => handleRemoveBulkItem(item.id)}
                              />
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {bulkFilter.trim() ? (
                    <div className="issue-bulk-assets-footer">
                      Showing {filteredBulkItems.length} of {bulkSummary.workCount}
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>

            <div className="issue-bulk-assign">
              <div className="issue-bulk-assign-title">Assignment</div>

              <Row gutter={12}>
                <Col span={12}>
                  <Form.Item
                    label={<span>Priority <span style={{ color: '#E23151' }}>*</span></span>}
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
                    label={<span>Date Range <span style={{ color: '#E23151' }}>*</span></span>}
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
                  <Form.Item label="Team Lead" name="teamLead">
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
                  <Form.Item label="Assignee" name="teamMembers">
                    <Select mode="multiple" placeholder="Choose assignees" maxTagCount="responsive" allowClear>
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
            </div>
          </div>
        </Form>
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
              label={<span>Description <span style={{ color: '#ff4d4f' }}>*</span></span>}
              name="description"
              rules={[{ required: true, message: 'Please enter a description' }]}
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

            {currentStation && stationPmWorks.length > 0 && sourceModule !== 'PreventiveMaintenance' && (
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
