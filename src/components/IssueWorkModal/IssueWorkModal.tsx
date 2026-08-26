import React, { useEffect, useRef, useState } from 'react';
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
  Space,
  Tooltip,
  Empty
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalendar,
  faTrash,
  faPlus,
  faGripVertical,
  faClone
} from '@fortawesome/free-solid-svg-icons';
import { InboxOutlined } from '@ant-design/icons';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  MockTemplate,
  WORK_MOCK_TEMPLATES,
  DEFAULT_WORK_TEMPLATE,
  getTemplateTasks,
  TemplateTaskItem
} from '../../data/mockTemplateData';
import { getDataTypeOptions, CHOICE_DATA_TYPES, MULTI_INPUT_DATA_TYPES, usesTaskOptions, maxMultiInputSlots, showsPerSlotRemarks } from '../../utils/checklistDataTypes';
import '../../pages/TemplateBuilder/TemplateBuilderPage.css';
import './IssueWorkModal.css';

const { TextArea } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { Dragger } = Upload;

interface IssueWorkTaskItem {
  id: string;
  description?: string;
  dataType?: string;
  required?: boolean;
  options?: string[];
}

interface IssueWorkModalProps {
  visible: boolean;
  onClose: () => void;
  onOk: (data: any) => void;
  initialData?: {
    id: string;
    serialNumber: string;
    workTitle: string;
    stationName: string;
    location: string;
    cpId: string;
    priority: number;
    maintenanceDue?: string;
  };
}

const SortableIssueWorkTaskItem: React.FC<{
  task: IssueWorkTaskItem;
  onUpdate: (id: string, updates: Partial<IssueWorkTaskItem>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (task: IssueWorkTaskItem) => void;
}> = ({ task, onUpdate, onDelete, onDuplicate }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };

  const handleDataTypeChange = (value: string) => {
    const updates: Partial<IssueWorkTaskItem> = { dataType: value };
    if (usesTaskOptions(value) && (!task.options || task.options.length === 0)) {
      updates.options = [''];
    }
    if (!usesTaskOptions(value) && task.options) {
      updates.options = undefined;
    }
    onUpdate(task.id, updates);
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} id={`issue-task-${task.id}`}>
      <div
        className="checklist-task-item"
        style={{
          position: 'relative',
          marginBottom: 8,
          padding: '8px 12px',
          background: '#fff',
          borderRadius: 6,
          border: '1px solid #f0f0f0'
        }}
      >
        <div
          {...listeners}
          style={{
            cursor: 'grab',
            position: 'absolute',
            left: '8px',
            top: '12px',
            padding: '4px',
            color: '#999',
            zIndex: 1
          }}
        >
          <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: '13px' }} />
        </div>
        <div style={{ marginLeft: '24px' }}>
          <div style={{ marginBottom: 0 }}>
            <Row gutter={[6, 6]} align="middle">
              <Col flex="1">
                <Input
                  placeholder="Enter task description"
                  defaultValue={task.description || ''}
                  onBlur={(e) => {
                    const newValue = e.target.value;
                    if (newValue !== task.description) {
                      onUpdate(task.id, { description: newValue });
                    }
                  }}
                  onPressEnter={(e) => {
                    const newValue = e.currentTarget.value;
                    if (newValue !== task.description) {
                      onUpdate(task.id, { description: newValue });
                    }
                  }}
                  style={{ fontSize: '13px', fontWeight: 500, padding: '2px 0' }}
                  bordered={false}
                />
              </Col>
              <Col style={{ width: '160px' }}>
                <Select
                  placeholder="Data Type"
                  style={{ width: '100%' }}
                  value={task.dataType || 'text'}
                  onChange={handleDataTypeChange}
                  size="small"
                >
                  {getDataTypeOptions().map(opt => (
                    <Option key={opt.value} value={opt.value}>{opt.label}</Option>
                  ))}
                </Select>
              </Col>
              <Col>
                <Space size="small">
                  <Tooltip title="Duplicate">
                    <Button
                      type="text"
                      icon={<FontAwesomeIcon icon={faClone} />}
                      onClick={() => onDuplicate(task)}
                      size="small"
                      style={{
                        color: '#000000',
                        border: 'none',
                        boxShadow: 'none'
                      }}
                    />
                  </Tooltip>
                  <Button
                    type="text"
                    icon={<FontAwesomeIcon icon={faTrash} />}
                    onClick={() => onDelete(task.id)}
                    size="small"
                    style={{
                      color: '#E23151',
                      border: 'none',
                      boxShadow: 'none'
                    }}
                  />
                </Space>
              </Col>
            </Row>

            {(CHOICE_DATA_TYPES as readonly string[]).includes(task.dataType || '') && (
              <div className="task-options-container" style={{ marginTop: 6 }}>
                <Space direction="vertical" style={{ width: '100%' }} size={2}>
                  {(task.options || ['']).map((option, optionIndex) => (
                    <div key={optionIndex} className="task-option-item">
                      <input
                        type={task.dataType === 'checkbox' || task.dataType === 'multiple_choice' ? 'checkbox' : 'radio'}
                        disabled
                        className="task-option-indicator"
                      />
                      <Input
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...(task.options || [''])];
                          newOptions[optionIndex] = e.target.value;
                          onUpdate(task.id, { options: newOptions });
                        }}
                        placeholder="Option text"
                        size="small"
                        bordered={false}
                        style={{ flex: 1, fontSize: '12px' }}
                      />
                      {(task.options || []).length > 1 && (
                        <Button
                          type="text"
                          danger
                          size="small"
                          icon={<FontAwesomeIcon icon={faTrash} />}
                          onClick={() => {
                            const newOptions = (task.options || []).filter((_, i) => i !== optionIndex);
                            onUpdate(task.id, { options: newOptions.length > 0 ? newOptions : [''] });
                          }}
                        />
                      )}
                    </div>
                  ))}
                  <Button
                    type="text"
                    onClick={() => {
                      const newOptions = [...(task.options || ['']), ''];
                      onUpdate(task.id, { options: newOptions });
                    }}
                    className="add-option-button"
                  >
                    + Add Option
                  </Button>
                </Space>
              </div>
            )}

            {(MULTI_INPUT_DATA_TYPES as readonly string[]).includes(task.dataType || '') && (
              <div className="task-options-container" style={{ marginTop: 6 }}>
                <Space direction="vertical" style={{ width: '100%' }} size={4}>
                  {(task.options || ['']).map((option, optionIndex) => (
                    <div key={optionIndex} className="task-option-item" style={{ display: 'flex', gap: '8px' }}>
                      <div style={{ flex: 3 }}>
                        {task.dataType === 'text' && (
                          <Input placeholder="Response" size="small" disabled style={{ fontSize: '11px' }} />
                        )}
                        {task.dataType === 'number' && (
                          <Input type="number" placeholder="Response" size="small" disabled style={{ fontSize: '11px' }} />
                        )}
                        {task.dataType === 'date' && (
                          <DatePicker placeholder="Response" size="small" disabled style={{ width: '100%', fontSize: '11px' }} />
                        )}
                        {(task.dataType === 'media' || task.dataType === 'image') && (
                          <Button type="dashed" size="small" disabled>
                            + Upload {task.dataType === 'media' ? 'Media' : 'Image'}
                          </Button>
                        )}
                      </div>
                      {showsPerSlotRemarks(task.dataType, (task.options || ['']).length) && (
                        <Input
                          value={option}
                          onChange={(e) => {
                            const newOptions = [...(task.options || [''])];
                            newOptions[optionIndex] = e.target.value;
                            onUpdate(task.id, { options: newOptions });
                          }}
                          placeholder={(task.options || ['']).length === 1 && (task.dataType === 'media' || task.dataType === 'image') ? 'Remarks' : `Remarks ${optionIndex + 1}`}
                          size="small"
                          bordered={false}
                          style={{ flex: 1, fontSize: '12px', fontWeight: 500, textAlign: 'left' }}
                        />
                      )}
                      {(task.options || []).length > 1 && (
                        <Button
                          type="text"
                          danger
                          size="small"
                          icon={<FontAwesomeIcon icon={faTrash} />}
                          onClick={() => {
                            const newOptions = (task.options || []).filter((_, i) => i !== optionIndex);
                            onUpdate(task.id, { options: newOptions.length > 0 ? newOptions : [''] });
                          }}
                        />
                      )}
                    </div>
                  ))}
                  {(task.options || []).length < maxMultiInputSlots(task.dataType) && (
                    <div style={{ marginTop: 4 }}>
                      <Button
                        type="text"
                        block
                        onClick={() => {
                          const newOptions = [...(task.options || ['']), ''];
                          onUpdate(task.id, { options: newOptions });
                        }}
                        className="add-task-button"
                      >
                        + Add Another
                      </Button>
                    </div>
                  )}
                </Space>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const toIssueWorkTasks = (tasks: TemplateTaskItem[]): IssueWorkTaskItem[] =>
  tasks.map((task) => ({
    id: task.id,
    description: task.description,
    dataType: task.dataType,
    required: task.required,
    options: task.options ? [...task.options] : undefined
  }));

const IssueWorkModal: React.FC<IssueWorkModalProps> = ({
  visible,
  onClose,
  onOk,
  initialData
}) => {
  const [form] = Form.useForm();
  const [selectedTemplate, setSelectedTemplate] = useState<MockTemplate>(DEFAULT_WORK_TEMPLATE);
  const [localTasks, setLocalTasks] = useState<IssueWorkTaskItem[]>([]);
  const taskListEndRef = useRef<HTMLDivElement>(null);
  const taskSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (visible) {
      setLocalTasks(toIssueWorkTasks(getTemplateTasks(selectedTemplate)));
    }
  }, [selectedTemplate, visible]);

  const handleOk = () => {
    form.validateFields().then(values => {
      const formData = {
        ...values,
        template: selectedTemplate.templateId,
        templateTitle: selectedTemplate.templateTitle,
        tasks: localTasks,
        originalData: initialData
      };
      onOk(formData);
      message.success('Work issued successfully!');
      form.resetFields();
      onClose();
    }).catch(error => {
      console.error('Validation failed:', error);
    });
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  const handleTemplateSelect = (templateId: string) => {
    const template = WORK_MOCK_TEMPLATES.find((item) => item.templateId === templateId);
    if (!template) return;

    setSelectedTemplate(template);
    form.setFieldValue('template', templateId);
  };

  useEffect(() => {
    if (!visible) {
      setSelectedTemplate(DEFAULT_WORK_TEMPLATE);
      setLocalTasks([]);
      return;
    }

    setSelectedTemplate(DEFAULT_WORK_TEMPLATE);
    form.setFieldsValue({
      template: DEFAULT_WORK_TEMPLATE.templateId,
      title: initialData?.workTitle || 'Preventive Maintenance',
      description: initialData
        ? `Preventive Maintenance for charger ${initialData.cpId}`
        : undefined,
      chargingStation: initialData
        ? `${initialData.stationName} | ${initialData.location}`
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
      teamLead: 'lead1',
      teamMembers: ['member1'],
      secondaryApprover: 'Alex Turner',
      primaryApprover: 'Sarah Johnson'
    });
  }, [visible, initialData, form]);

  const scrollToNewTask = () => {
    setTimeout(() => {
      taskListEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const handleAddTaskClick = () => {
    const newId = `newTask-${Date.now()}`;
    setLocalTasks(prev => [...prev, {
      id: newId,
      description: 'New Task',
      dataType: 'text',
      required: true
    }]);
    scrollToNewTask();
  };

  const handleUpdateTask = (id: string, updates: Partial<IssueWorkTaskItem>) => {
    setLocalTasks(prev => prev.map(task => (task.id === id ? { ...task, ...updates } : task)));
  };

  const handleDeleteTask = (id: string) => {
    setLocalTasks(prev => prev.filter(task => task.id !== id));
  };

  const handleDuplicateTask = (task: IssueWorkTaskItem) => {
    const newId = `newTask-${Date.now()}`;
    setLocalTasks(prev => {
      const index = prev.findIndex(item => item.id === task.id);
      const duplicate: IssueWorkTaskItem = {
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
    setLocalTasks(prev => {
      const oldIndex = prev.findIndex(task => task.id === active.id);
      const newIndex = prev.findIndex(task => task.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  return (
    <Modal
      title="Issue Preventive Maintenance Work"
      open={visible}
      onCancel={handleCancel}
      width={1350}
      className="issue-work-modal"
      centered
      styles={{ body: { padding: '16px' } }}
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
          OK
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
          {/* Left Column - Form Fields */}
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
                  <Input
                    placeholder="Select charging station"
                    readOnly
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label={<span>Charge Point <span style={{ color: '#ff4d4f' }}>*</span></span>}
                  name="chargePoint"
                  rules={[{ required: true, message: 'Please enter charge point ID' }]}
                >
                  <Input
                    placeholder="Enter charge point ID"
                    readOnly
                  />
                </Form.Item>
              </Col>
            </Row>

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
                <Form.Item
                  label={<span>Team Lead <span style={{ color: '#ff4d4f' }}>*</span></span>}
                  name="teamLead"
                  rules={[{ required: true, message: 'Please select team lead' }]}
                >
                  <Select placeholder="Choose lead">
                    <Option value="Mike Wilson">Mike Wilson (Pre-assigned: Station)</Option>
                    <Option value="Sarah Johnson">Sarah Johnson (Pre-assigned: OEM ABB)</Option>
                    <Option value="John Smith">John Smith (Pre-assigned: Region South)</Option>
                    <Option value="Emily Davis">Emily Davis (Pre-assigned: OEM Delta)</Option>
                    <Option value="lead1">Lead 1</Option>
                    <Option value="lead2">Lead 2</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label={<span>Team Members <span style={{ color: '#ff4d4f' }}>*</span></span>}
                  name="teamMembers"
                  rules={[{ required: true, message: 'Please select team members' }]}
                >
                  <Select
                    mode="multiple"
                    placeholder="Choose team members"
                    maxTagCount="responsive"
                  >
                    <Option value="Mike Wilson">Mike Wilson (Pre-assigned: Station)</Option>
                    <Option value="Sarah Johnson">Sarah Johnson (Pre-assigned: OEM ABB)</Option>
                    <Option value="John Smith">John Smith (Pre-assigned: Region South)</Option>
                    <Option value="Emily Davis">Emily Davis (Pre-assigned: OEM Delta)</Option>
                    <Option value="member1">Member 1</Option>
                    <Option value="member2">Member 2</Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={12}>
              <Col span={12}>
                <Form.Item
                  label="Secondary Approver"
                  name="secondaryApprover"
                >
                  <Select placeholder="Choose secondary approver" allowClear>
                    <Option value="Alex Turner">Alex Turner</Option>
                    <Option value="Sarah Johnson">Sarah Johnson (Pre-assigned: OEM ABB)</Option>
                    <Option value="Mike Wilson">Mike Wilson (Pre-assigned: Station)</Option>
                    <Option value="Manager Ravi">Manager Ravi</Option>
                    <Option value="David Lee">David Lee</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Primary Approver"
                  name="primaryApprover"
                >
                  <Select placeholder="Choose primary approver" allowClear>
                    <Option value="Alex Turner">Alex Turner</Option>
                    <Option value="Sarah Johnson">Sarah Johnson (Pre-assigned: OEM ABB)</Option>
                    <Option value="Mike Wilson">Mike Wilson (Pre-assigned: Station)</Option>
                    <Option value="Manager Ravi">Manager Ravi</Option>
                    <Option value="David Lee">David Lee</Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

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

          {/* Right Column - Template + Tasks (same as Create Service Work) */}
          <div className="issue-work-col-right">
            <div className="issue-work-tasks-panel">
              <div className="issue-work-tasks-panel-header">
                <div className="issue-work-tasks-panel-title">Tasks</div>
                <Select
                  showSearch
                  placeholder="Select Template"
                  className="issue-work-template-select"
                  value={selectedTemplate.templateId}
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

              <div className="issue-work-tasks-panel-body">
                {localTasks.length === 0 ? (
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
                      <div
                        key={selectedTemplate.templateId}
                        className="template-builder-page issue-work-template-task-list"
                      >
                        {localTasks.map((task) => (
                          <SortableIssueWorkTaskItem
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
              </div>
            </div>
          </div>
        </div>
      </Form>
    </Modal>
  );
};

export default IssueWorkModal;
