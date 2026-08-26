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
  Empty
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar } from '@fortawesome/free-solid-svg-icons';
import { InboxOutlined } from '@ant-design/icons';
import {
  MockTemplate,
  WORK_MOCK_TEMPLATES,
  DEFAULT_WORK_TEMPLATE,
  buildMockTemplateData,
  resolveWorkTemplateByRef
} from '../../data/mockTemplateData';
import {
  WorkTemplateItem,
  createFlatTaskFromPalette,
  migrateWorkTasks
} from '../../utils/workTemplateModel';
import WorkTemplateCanvas from '../../pages/TemplateBuilder/WorkTemplateCanvas';
import '../../pages/TemplateBuilder/TemplateBuilderPage.css';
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
}

const loadTemplateTasks = (template: MockTemplate): WorkTemplateItem[] => {
  const data = buildMockTemplateData(template) as { tasks?: WorkTemplateItem[] };
  return migrateWorkTasks(data.tasks || []);
};

const IssueWorkModal: React.FC<IssueWorkModalProps> = ({
  visible,
  onClose,
  onOk,
  initialData,
  bulkItems,
  mode = 'issue'
}) => {
  const [form] = Form.useForm();
  const [selectedTemplate, setSelectedTemplate] = useState<MockTemplate | null>(
    mode === 'create' ? null : DEFAULT_WORK_TEMPLATE
  );
  const [localTasks, setLocalTasks] = useState<WorkTemplateItem[]>([]);
  const taskListEndRef = useRef<HTMLDivElement>(null);

  const isBulk = Boolean(bulkItems && bulkItems.length > 1);
  const isCreate = mode === 'create' && !isBulk;

  const bulkSummary = useMemo(() => {
    const items = bulkItems || [];
    const stations = new Set(items.map((item) => item.stationName).filter(Boolean));
    const chargers = new Set(items.map((item) => item.charger || item.serialNumber || '').filter(Boolean));
    const cpIds = new Set(items.map((item) => item.cpId).filter(Boolean));

    type ChargerGroup = { charger: string; cpIds: string[] };
    type StationGroup = { stationName: string; chargers: ChargerGroup[] };
    const stationMap = new Map<string, Map<string, Set<string>>>();

    items.forEach((item) => {
      const station = item.stationName || 'Unknown station';
      const charger = item.charger || item.serialNumber || 'Charger';
      const cpId = item.cpId || '—';
      if (!stationMap.has(station)) stationMap.set(station, new Map());
      const chargerMap = stationMap.get(station)!;
      if (!chargerMap.has(charger)) chargerMap.set(charger, new Set());
      chargerMap.get(charger)!.add(cpId);
    });

    const groups: StationGroup[] = Array.from(stationMap.entries()).map(([stationName, chargerMap]) => ({
      stationName,
      chargers: Array.from(chargerMap.entries()).map(([charger, cps]) => ({
        charger,
        cpIds: Array.from(cps)
      }))
    }));

    return {
      workCount: items.length,
      stationCount: stations.size,
      chargerCount: chargers.size,
      cpCount: cpIds.size,
      groups
    };
  }, [bulkItems]);

  useEffect(() => {
    if (visible && !isBulk && selectedTemplate) {
      setLocalTasks(loadTemplateTasks(selectedTemplate));
    }
  }, [selectedTemplate, visible, isBulk]);

  const handleOk = () => {
    form.validateFields().then(values => {
      const formData = {
        ...values,
        template: isBulk ? undefined : selectedTemplate?.templateId,
        templateTitle: isBulk ? undefined : selectedTemplate?.templateTitle,
        tasks: isBulk ? undefined : localTasks,
        originalData: initialData,
        isBulk,
        isCreate,
        bulkItemIds: isBulk ? (bulkItems || []).map((item) => item.id) : undefined
      };
      onOk(formData);
      if (!isBulk) {
        message.success(isCreate ? 'Preventive work created successfully!' : 'Work issued successfully!');
      }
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

  useEffect(() => {
    if (!visible) {
      setSelectedTemplate(mode === 'create' ? null : DEFAULT_WORK_TEMPLATE);
      setLocalTasks([]);
      return;
    }

    if (isBulk) {
      form.setFieldsValue({
        priority: 'Medium',
        serviceType: 'internal',
        teamLead: 'lead1',
        teamMembers: ['member1'],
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
        serviceType: 'internal'
      });
      return;
    }

    const matchedTemplate = resolveWorkTemplateByRef(
      initialData?.templateId || initialData?.templateTitle || initialData?.workTitle
    );
    setSelectedTemplate(matchedTemplate);
    setLocalTasks(loadTemplateTasks(matchedTemplate));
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
      teamLead: 'lead1',
      teamMembers: ['member1'],
      secondaryApprover: 'Alex Turner',
      primaryApprover: 'Sarah Johnson'
    });
  }, [visible, initialData, form, isBulk, isCreate, mode]);

  const scrollToNewTask = () => {
    setTimeout(() => {
      taskListEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const handleAddTaskClick = () => {
    const created = createFlatTaskFromPalette('text');
    setLocalTasks((prev) => [...prev, { ...created, description: 'New Task', required: true }]);
    scrollToNewTask();
  };

  const handleTemplateSelect = (templateId: string | undefined) => {
    if (!templateId) {
      setSelectedTemplate(null);
      setLocalTasks([]);
      form.setFieldValue('template', undefined);
      return;
    }
    const template = WORK_MOCK_TEMPLATES.find((item) => item.templateId === templateId);
    if (!template) return;
    setSelectedTemplate(template);
    form.setFieldValue('template', templateId);
    setLocalTasks(loadTemplateTasks(template));
    if (isCreate) {
      const currentTitle = form.getFieldValue('title');
      if (!currentTitle) {
        form.setFieldValue('title', template.templateTitle);
      }
    }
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
          <Form.Item
            label="Team Lead"
            name="teamLead"
          >
            <Select placeholder="Choose lead" allowClear>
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
            label="Team Members"
            name="teamMembers"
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
          <Form.Item label="Secondary Approver" name="secondaryApprover">
            <Select placeholder="Choose secondary approver" allowClear>
              <Option value="Alex Turner">Alex Turner</Option>
              <Option value="Sarah Johnson">Sarah Johnson (Pre-assigned: OEM ABB)</Option>
              <Option value="Mike Wilson">Mike Wilson (Pre-assigned: Station)</Option>
              <Option value="Manager Craig">Manager Craig</Option>
              <Option value="David Lee">David Lee</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Primary Approver" name="primaryApprover">
            <Select placeholder="Choose primary approver" allowClear>
              <Option value="Alex Turner">Alex Turner</Option>
              <Option value="Sarah Johnson">Sarah Johnson (Pre-assigned: OEM ABB)</Option>
              <Option value="Mike Wilson">Mike Wilson (Pre-assigned: Station)</Option>
              <Option value="Manager Craig">Manager Craig</Option>
              <Option value="David Lee">David Lee</Option>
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
        width={640}
        className="issue-work-modal issue-work-modal--bulk"
        rootClassName="issue-work-modal-root--bulk"
        centered
        destroyOnHidden
        styles={{
          content: { padding: 24 },
          header: { padding: 0, marginBottom: 12, borderBottom: 'none' },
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
            style={{
              backgroundColor: '#E23151',
              borderColor: '#E23151'
            }}
          >
            Issue {bulkSummary.workCount} Works
          </Button>
        ]}
      >
        <Form form={form} layout="vertical" className="issue-work-form" requiredMark={false}>
          <div className="issue-bulk-summary">
            <p className="issue-bulk-summary-lead">
              Issuing{' '}
              <span className="issue-bulk-count">{bulkSummary.workCount}</span>
              {' '}{bulkSummary.workCount === 1 ? 'work' : 'works'} across{' '}
              <span className="issue-bulk-count">{bulkSummary.stationCount}</span>
              {' '}{bulkSummary.stationCount === 1 ? 'station' : 'stations'},{' '}
              <span className="issue-bulk-count">{bulkSummary.chargerCount}</span>
              {' '}{bulkSummary.chargerCount === 1 ? 'charger' : 'chargers'}, and{' '}
              <span className="issue-bulk-count">{bulkSummary.cpCount}</span>
              {' '}{bulkSummary.cpCount === 1 ? 'CP ID' : 'CP IDs'}.
            </p>
            <div className="issue-bulk-summary-tree">
              {bulkSummary.groups.map((station) => (
                <div key={station.stationName} className="issue-bulk-station">
                  <div className="issue-bulk-station-name">{station.stationName}</div>
                  <ul className="issue-bulk-charger-list">
                    {station.chargers.map((charger) => (
                      <li key={`${station.stationName}-${charger.charger}`} className="issue-bulk-charger">
                        <span className="issue-bulk-charger-name">{charger.charger}</span>
                        <span className="issue-bulk-cpids">
                          {charger.cpIds.map((cpId) => (
                            <span key={cpId} className="issue-bulk-cpid">{cpId}</span>
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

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

          <Form.Item name="serviceType" hidden>
            <Input />
          </Form.Item>

          <Form.Item name="priority" hidden>
            <Input />
          </Form.Item>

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
                  <Option value="lead1">Lead 1</Option>
                  <Option value="lead2">Lead 2</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Team Members"
                name="teamMembers"
              >
                <Select mode="multiple" placeholder="Choose members" maxTagCount="responsive">
                  <Option value="Mike Wilson">Mike Wilson</Option>
                  <Option value="Sarah Johnson">Sarah Johnson</Option>
                  <Option value="John Smith">John Smith</Option>
                  <Option value="Emily Davis">Emily Davis</Option>
                  <Option value="member1">Member 1</Option>
                  <Option value="member2">Member 2</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="secondaryApprover" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="primaryApprover" hidden>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    );
  }

  return (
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
                      <Option value="Pune Central Station">Pune Central Station</Option>
                      <Option value="Victory Tata Showroom">Victory Tata Showroom</Option>
                      <Option value="Nexus Mall Bangalore">Nexus Mall Bangalore</Option>
                      <Option value="Highway Stop Plaza">Highway Stop Plaza</Option>
                      <Option value="Shell Station Central">Shell Station Central</Option>
                      <Option value="BP Express Mall">BP Express Mall</Option>
                      <Option value="McDonald's Vienna">McDonald's Vienna</Option>
                      <Option value="McDonald's Salzburg">McDonald's Salzburg</Option>
                    </Select>
                  ) : (
                    <Input
                      placeholder="Select charging station"
                      readOnly
                    />
                  )}
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label={<span>Charge Point <span style={{ color: '#ff4d4f' }}>*</span></span>}
                  name="chargePoint"
                  rules={[{ required: true, message: 'Please enter charge point ID' }]}
                >
                  {isCreate ? (
                    <Select
                      showSearch
                      placeholder="Select charge point"
                      optionFilterProp="children"
                    >
                      <Option value="CPID-KN-01">CPID-KN-01</Option>
                      <Option value="1093">1093</Option>
                      <Option value="CP001">CP001</Option>
                      <Option value="CP002">CP002</Option>
                      <Option value="CP003">CP003</Option>
                      <Option value="CP004">CP004</Option>
                      <Option value="CP005">CP005</Option>
                    </Select>
                  ) : (
                    <Input
                      placeholder="Enter charge point ID"
                      readOnly
                    />
                  )}
                </Form.Item>
              </Col>
            </Row>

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

          <div className="issue-work-col-right">
            <div className="issue-work-tasks-panel">
              <div className="issue-work-tasks-panel-header">
                <div className="issue-work-tasks-panel-title">Tasks</div>
                <Select
                  showSearch
                  allowClear={isCreate}
                  placeholder="Select Template"
                  className="issue-work-template-select"
                  value={selectedTemplate?.templateId}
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
                    description={
                      isCreate && !selectedTemplate
                        ? 'Select a template to configure tasks'
                        : 'No tasks configured for this template'
                    }
                    style={{ marginTop: '40px', marginBottom: '24px' }}
                  />
                ) : (
                  <div
                    key={selectedTemplate?.templateId || 'tasks'}
                    className="template-builder-page issue-work-template-task-list"
                  >
                    <WorkTemplateCanvas
                      tasks={localTasks}
                      isEditMode
                      onChange={setLocalTasks}
                    />
                  </div>
                )}
                <div ref={taskListEndRef} />
                <button
                  type="button"
                  className="work-inline-add-btn"
                  onClick={handleAddTaskClick}
                >
                  + Add Checklist
                </button>
              </div>
            </div>
          </div>
        </div>
      </Form>
    </Modal>
  );
};

export default IssueWorkModal;
