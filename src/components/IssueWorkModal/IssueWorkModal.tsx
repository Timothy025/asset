import React, { useEffect, useState } from 'react';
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
  Radio,
  Upload,
  Tag
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faTrash, faEdit, faPlus, faCheck, faTimes } from '@fortawesome/free-solid-svg-icons';
import { InboxOutlined } from '@ant-design/icons';
import {
  MockTemplate,
  WORK_MOCK_TEMPLATES,
  DEFAULT_WORK_TEMPLATE,
  getTemplateTasks
} from '../../data/mockTemplateData';
import { getDataTypeLabel, getDataTypeColor } from '../../utils/checklistDataTypes';
import '../../pages/TemplateBuilder/TemplateBuilderPage.css';
import './IssueWorkModal.css';

const { TextArea } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { Dragger } = Upload;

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

const IssueWorkModal: React.FC<IssueWorkModalProps> = ({
  visible,
  onClose,
  onOk,
  initialData
}) => {
  const [form] = Form.useForm();
  const [selectedTemplate, setSelectedTemplate] = useState<MockTemplate>(DEFAULT_WORK_TEMPLATE);
  const [localTasks, setLocalTasks] = useState<any[]>([]);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskType, setNewTaskType] = useState('string');

  useEffect(() => {
    if (visible) {
      setLocalTasks(getTemplateTasks(selectedTemplate));
      setEditingTaskId(null);
      setIsAddingTask(false);
    }
  }, [selectedTemplate, visible]);

  const handleOk = () => {
    form.validateFields().then(values => {
      const formData = {
        ...values,
        templateTitle: selectedTemplate.templateTitle,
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
      return;
    }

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
      serviceType: 'internal'
    });
  }, [visible, initialData, form]);

  return (
    <>
      <Modal
        title="Issue Preventive Maintenance Work"
        open={visible}
        onCancel={handleCancel}
        width={1350}
        className="issue-work-modal"
        centered
        styles={{ body: { padding: '24px' } }}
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
        >
          <Row gutter={24}>
            {/* Left Column - Form Fields */}
            <Col span={12} style={{ maxHeight: '65vh', overflowY: 'auto', paddingRight: '16px' }}>
              <Form.Item name="template" hidden>
                <Input />
              </Form.Item>

              <Form.Item
            label="Title"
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
                label="Charging Station"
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
                label="Charge Point"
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
                label="Priority"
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
                label="Date Range"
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
                rules={[{ required: true, message: 'Please select team lead' }]}
              >
                <Select placeholder="Choose lead">
                  <Option value="lead1">Lead 1</Option>
                  <Option value="lead2">Lead 2</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Team Members"
                name="teamMembers"
                rules={[{ required: true, message: 'Please select team members' }]}
              >
                <Select
                  mode="multiple"
                  placeholder="Choose team members"
                  maxTagCount="responsive"
                >
                  <Option value="member1">Member 1</Option>
                  <Option value="member2">Member 2</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Attachments" className="issue-work-attachments">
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
            </Col>

            {/* Right Column - Template Selection and Tasks */}
            <Col span={12} style={{ maxHeight: '65vh', overflowY: 'auto', paddingLeft: '8px', paddingRight: '8px' }}>
              <Form.Item
                name="template"
                label="Template"
                rules={[{ required: true, message: 'Please select a template' }]}
                className="issue-work-template-field"
                style={{ marginBottom: 16 }}
              >
                <Select
                  placeholder="Select template"
                  value={selectedTemplate.templateId}
                  onChange={handleTemplateSelect}
                  style={{ width: '100%' }}
                >
                  {WORK_MOCK_TEMPLATES.map((template) => (
                    <Option key={template.templateId} value={template.templateId}>
                      {template.templateTitle}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              <div style={{ marginTop: '16px', background: '#fafafa', padding: '16px', borderRadius: '8px', border: '1px solid #f0f0f0', minHeight: '300px' }}>
                <h4 style={{ marginTop: 0, marginBottom: '16px', color: '#262626' }}>Template Tasks</h4>
                
                <div className="issue-work-template-task-list">
                  {localTasks.length === 0 && !isAddingTask ? (
                    <div className="issue-work-template-empty">No tasks configured for this template.</div>
                  ) : (
                    <div className="template-builder-page">
                      {localTasks.map((task) => (
                        <div
                          key={task.id}
                          className="checklist-task-item"
                          style={{
                            position: 'relative',
                            marginBottom: 12,
                            padding: '12px 16px',
                            background: '#fff',
                            borderRadius: 4,
                            border: '1px solid #f0f0f0'
                          }}
                        >
                          <Row gutter={[6, 6]} align="middle">
                            <Col flex="1">
                              {editingTaskId === task.id ? (
                                <Input 
                                  value={editingText} 
                                  onChange={(e) => setEditingText(e.target.value)} 
                                  size="small" 
                                />
                              ) : (
                                <div style={{ fontSize: '13px', fontWeight: 600, color: '#333', padding: '4px 0' }}>
                                  {task.description || 'No description'}
                                  {task.required && (
                                    <span style={{ color: '#ff4d4f', marginLeft: 4 }}>*</span>
                                  )}
                                </div>
                              )}
                            </Col>
                            <Col style={{ width: '160px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px' }}>
                              {editingTaskId !== task.id && (
                                <Tag
                                  color={getDataTypeColor(task.dataType)}
                                  style={{
                                    fontSize: '11px',
                                    fontWeight: 500,
                                    padding: '2px 8px',
                                    borderRadius: '4px',
                                    border: 'none',
                                    margin: 0
                                  }}
                                >
                                  {getDataTypeLabel(task.dataType) || '-'}
                                </Tag>
                              )}
                              {editingTaskId === task.id ? (
                                <>
                                  <Button 
                                    type="text" 
                                    size="small" 
                                    icon={<FontAwesomeIcon icon={faCheck} style={{ color: '#52c41a' }} />} 
                                    onClick={() => {
                                      setLocalTasks(localTasks.map(t => t.id === task.id ? { ...t, description: editingText } : t));
                                      setEditingTaskId(null);
                                    }}
                                  />
                                  <Button 
                                    type="text" 
                                    size="small" 
                                    icon={<FontAwesomeIcon icon={faTimes} style={{ color: '#ff4d4f' }} />} 
                                    onClick={() => setEditingTaskId(null)}
                                  />
                                </>
                              ) : (
                                <>
                                  <Button 
                                    type="text" 
                                    size="small" 
                                    icon={<FontAwesomeIcon icon={faEdit} />} 
                                    onClick={() => {
                                      setEditingTaskId(task.id);
                                      setEditingText(task.description);
                                    }}
                                  />
                                  <Button 
                                    type="text" 
                                    size="small" 
                                    icon={<FontAwesomeIcon icon={faTrash} style={{ color: '#ff4d4f' }} />} 
                                    onClick={() => {
                                      setLocalTasks(localTasks.filter(t => t.id !== task.id));
                                    }}
                                  />
                                </>
                              )}
                            </Col>
                          </Row>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '16px' }}>
                  {isAddingTask ? (
                    <div
                      className="checklist-task-item"
                      style={{
                        position: 'relative',
                        background: '#fff',
                        borderRadius: 4,
                        border: '1px solid #1890ff',
                        padding: '12px 16px'
                      }}
                    >
                      <Row gutter={[6, 6]} align="middle">
                        <Col flex="1">
                          <Input 
                            placeholder="Task description"
                            value={newTaskText} 
                            onChange={(e) => setNewTaskText(e.target.value)} 
                            size="small" 
                            onPressEnter={() => {
                              if (newTaskText.trim()) {
                                setLocalTasks([...localTasks, { id: `task-${Date.now()}`, description: newTaskText, dataType: newTaskType, required: true }]);
                                setIsAddingTask(false);
                                setNewTaskText('');
                              }
                            }}
                          />
                        </Col>
                        <Col style={{ width: '160px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px' }}>
                          <Select 
                            value={newTaskType} 
                            onChange={(val) => setNewTaskType(val)}
                            size="small"
                            style={{ width: 90 }}
                          >
                            <Option value="string">Text</Option>
                            <Option value="boolean">Yes/No</Option>
                            <Option value="image">Image</Option>
                          </Select>
                          <Button 
                            type="text" 
                            size="small" 
                            icon={<FontAwesomeIcon icon={faCheck} style={{ color: '#52c41a' }} />} 
                            onClick={() => {
                              if (newTaskText.trim()) {
                                setLocalTasks([...localTasks, { id: `task-${Date.now()}`, description: newTaskText, dataType: newTaskType, required: true }]);
                                setIsAddingTask(false);
                                setNewTaskText('');
                              }
                            }}
                          />
                          <Button 
                            type="text" 
                            size="small" 
                            icon={<FontAwesomeIcon icon={faTimes} style={{ color: '#ff4d4f' }} />} 
                            onClick={() => {
                              setIsAddingTask(false);
                              setNewTaskText('');
                            }}
                          />
                        </Col>
                      </Row>
                    </div>
                  ) : (
                    <Button 
                      type="dashed" 
                      block 
                      icon={<FontAwesomeIcon icon={faPlus} />} 
                      onClick={() => setIsAddingTask(true)}
                    >
                      Add Task
                    </Button>
                  )}
                </div>
              </div>
            </Col>
          </Row>
        </Form>
      </Modal>
    </>
  );
};

export default IssueWorkModal;
