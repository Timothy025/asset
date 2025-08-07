import React, { useState } from 'react';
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
  Divider,
  message,
  Checkbox
} from 'antd';
import {
  UploadOutlined,
  FileTextOutlined,
  PictureOutlined,
  VideoCameraOutlined,
  FileOutlined
} from '@ant-design/icons';
import { Worklist, WorklistItem } from '../../pages/ProjectDetail/data/mockData';
import { Task } from '../../pages/ProjectDetail/ProjectDetail';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Text, Title } = Typography;
const { Option } = Select;

interface WorklistModalProps {
  visible: boolean;
  onClose: () => void;
  task: Task | null;
  worklist: Worklist | null;
  onSave: (worklist: Worklist) => void;
  onTaskUpdate?: (taskId: string, updates: Partial<Task>) => void;
}

const WorklistModal: React.FC<WorklistModalProps> = ({
  visible,
  onClose,
  task,
  worklist,
  onSave,
  onTaskUpdate
}) => {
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
      document.head.removeChild(style);
    };
  }, []);

  const [form] = Form.useForm();

  // Initialize form with worklist values when modal opens
  React.useEffect(() => {
    if (visible && worklist) {
      const initialValues: Record<string, any> = {};
      worklist.items.forEach(item => {
        if (item.value) {
          initialValues[item.id] = item.value;
        }
      });
      form.setFieldsValue(initialValues);
    }
  }, [visible, worklist, form]);
  const [loading, setLoading] = useState(false);
  const [isAddItemModalVisible, setIsAddItemModalVisible] = useState(false);
  const [addItemForm] = Form.useForm();
  const [newItem, setNewItem] = useState({
    label: '',
    type: 'string',
    required: false,
    placeholder: '',
    description: ''
  });

  const handleSave = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();
      
      if (worklist) {
        const updatedWorklist: Worklist = {
          ...worklist,
          items: worklist.items.map(item => ({
            ...item,
            value: values[item.id] || item.value
          }))
        };
        onSave(updatedWorklist);
        message.success('Worklist saved successfully!');
        onClose();
      }
    } catch (error) {
      message.error('Please fill in all required fields');
    } finally {
      setLoading(false);
    }
  };

  const handleMoveToReview = () => {
    if (task && onTaskUpdate) {
      // Mark task as completed and move to waiting-for-approval status
      onTaskUpdate(task.id, { completed: true });
      message.success('Task moved to review successfully!');
      onClose();
    }
  };

  // Check if all required fields are completed
  const isAllRequiredCompleted = () => {
    if (!worklist) return false;
    
    const formValues = form.getFieldsValue();
    const requiredItems = worklist.items.filter(item => item.required);
    
    return requiredItems.every(item => {
      const value = formValues[item.id] || item.value;
      return value && value !== '';
    });
  };

  const handleAddNewItem = () => {
    setIsAddItemModalVisible(true);
    setNewItem({
      label: '',
      type: 'string',
      required: false,
      placeholder: '',
      description: ''
    });
  };

  const handleSaveNewItem = async () => {
    try {
      const values = await addItemForm.validateFields();
      
      if (worklist) {
        const newWorklistItem: WorklistItem = {
          id: `item-${Date.now()}`,
          type: values.type,
          label: values.label,
          value: '',
          required: values.required,
          placeholder: values.placeholder || '',
          description: values.description || '',
          options: values.type === 'select' ? values.options?.split(',').map((opt: string) => opt.trim()) : undefined
        };

        const updatedWorklist: Worklist = {
          ...worklist,
          items: [...worklist.items, newWorklistItem]
        };

        onSave(updatedWorklist);
        message.success('New item added successfully!');
        setIsAddItemModalVisible(false);
        addItemForm.resetFields();
      }
    } catch (error) {
      message.error('Please fill in all required fields');
    }
  };

  const handleCancelAddItem = () => {
    setIsAddItemModalVisible(false);
    addItemForm.resetFields();
  };

  const renderChecklistItem = (item: WorklistItem) => {
    const { type, label, value, required, options, placeholder, description } = item;
    const isCompleted = Boolean(value && value !== '');

    return (
      <div
        key={item.id}
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          padding: '8px 12px',
          border: '1px solid #f0f0f0',
          borderRadius: '6px',
          marginBottom: '8px',
          backgroundColor: isCompleted ? '#f6ffed' : 'white',
          borderColor: isCompleted ? '#52c41a' : '#f0f0f0'
        }}
      >
        <Checkbox
          checked={isCompleted}
          onChange={(e) => {
            const newValue = e.target.checked ? (value || 'Completed') : '';
            form.setFieldsValue({ [item.id]: newValue });
          }}
          style={{ 
            marginRight: '8px', 
            marginTop: '1px',
            width: 20,
            height: 20,
            borderRadius: '50%',
            border: '1px solid #d9d9d9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
          }}
        />
        
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2px' }}>
            <Text strong style={{ fontSize: '13px', color: isCompleted ? '#52c41a' : '#262626' }}>
              {label}
            </Text>

            <Tag color="blue" style={{ marginLeft: '6px', fontSize: '9px' }}>
              {type.toUpperCase()}
            </Tag>
          </div>
          
          {description && (
            <Text type="secondary" style={{ fontSize: '11px', display: 'block', marginBottom: '6px' }}>
              {description}
            </Text>
          )}
          
          {!isCompleted && (
            <div style={{ marginTop: '6px' }}>
              {type === 'string' && (
                <Input 
                  placeholder={placeholder || `Enter ${label.toLowerCase()}`}
                  size="small"
                  onChange={(e) => form.setFieldsValue({ [item.id]: e.target.value })}
                />
              )}
              
              {type === 'number' && (
                <InputNumber
                  placeholder={placeholder || `Enter ${label.toLowerCase()}`}
                  size="small"
                  style={{ width: '100%' }}
                  onChange={(val) => form.setFieldsValue({ [item.id]: val })}
                />
              )}
              
              {type === 'textarea' && (
                <TextArea
                  placeholder={placeholder || `Enter ${label.toLowerCase()}`}
                  rows={2}
                  size="small"
                  onChange={(e) => form.setFieldsValue({ [item.id]: e.target.value })}
                />
              )}
              
              {type === 'select' && (
                <Select
                  placeholder={placeholder || `Select ${label.toLowerCase()}`}
                  size="small"
                  style={{ width: '100%' }}
                  onChange={(val) => form.setFieldsValue({ [item.id]: val })}
                >
                  {options?.map(option => (
                    <Option key={option} value={option}>{option}</Option>
                  ))}
                </Select>
              )}
              
              {type === 'date' && (
                <DatePicker
                  size="small"
                  style={{ width: '100%' }}
                  onChange={(date) => form.setFieldsValue({ [item.id]: date })}
                />
              )}
              
              {type === 'image' && (
                <Upload
                  listType="picture-card"
                  maxCount={1}
                  beforeUpload={() => false}
                  accept="image/*"
                  onChange={(info) => form.setFieldsValue({ [item.id]: info.file.name })}
                >
                  <div>
                    <PictureOutlined />
                    <div style={{ marginTop: 4, fontSize: '12px' }}>Upload</div>
                  </div>
                </Upload>
              )}
              
              {type === 'video' && (
                <Upload
                  maxCount={1}
                  beforeUpload={() => false}
                  accept="video/*"
                  onChange={(info) => form.setFieldsValue({ [item.id]: info.file.name })}
                >
                  <Button size="small" icon={<VideoCameraOutlined />}>
                    Upload Video
                  </Button>
                </Upload>
              )}
              
              {type === 'document' && (
                <Upload
                  maxCount={1}
                  beforeUpload={() => false}
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                  onChange={(info) => form.setFieldsValue({ [item.id]: info.file.name })}
                >
                  <Button size="small" icon={<FileOutlined />}>
                    Upload Document
                  </Button>
                </Upload>
              )}
            </div>
          )}
          
          {isCompleted && value && (
            <div style={{ marginTop: '6px' }}>
              <Text type="success" style={{ fontSize: '11px' }}>
                {typeof value === 'string' ? value : 'Completed'}
              </Text>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (!task || !worklist) return null;

  return (
    <>
      <Modal
        title={
          <div>
            <Title level={5} style={{ margin: 0 }}>Worklist: {task.title}</Title>
          </div>
        }
        open={visible}
        onCancel={onClose}
        width={600}
        className="worklist-modal"
        footer={[
          <Button key="cancel" onClick={onClose}>
            Cancel
          </Button>,
          <Button key="save" loading={loading} onClick={handleSave}>
            Save Worklist
          </Button>,
          onTaskUpdate && (
            <Button 
              key="moveToReview" 
              type="primary" 
              disabled={!isAllRequiredCompleted()}
              onClick={handleMoveToReview}
              style={{ color: 'white' }}
            >
              Move to Review
            </Button>
          )
        ]}
        destroyOnClose
      >
      <div style={{ marginBottom: '16px' }}>
        <Space size="large" wrap>
          <div>
            <Text strong>Assignee: </Text>
            <Text>{task.assignee || 'Unassigned'}</Text>
          </div>
          <div>
            <Text strong>Due Date: </Text>
            <Text>{new Date(task.dueDate).toLocaleDateString()}</Text>
          </div>
          <div>
            <Text strong>Priority: </Text>
            <Tag color={task.priority === 'urgent' ? 'red' : task.priority === 'high' ? 'orange' : 'blue'}>
              {task.priority.toUpperCase()}
            </Tag>
          </div>
        </Space>
      </div>

      <Divider style={{ margin: '12px 0' }} />

      <div style={{ maxHeight: '50vh', overflowY: 'auto' }}>
        {worklist.items.map(item => renderChecklistItem(item))}
      </div>


      </Modal>

      {/* Add New Item Modal */}
      <Modal
        title="Add New Worklist Item"
        open={isAddItemModalVisible}
        onCancel={handleCancelAddItem}
        footer={[
          <Button key="cancel" onClick={handleCancelAddItem}>
            Cancel
          </Button>,
          <Button key="save" type="primary" onClick={handleSaveNewItem}>
            Save Item
          </Button>
        ]}
        destroyOnClose
      >
        <Form
          form={addItemForm}
          layout="vertical"
        >
          <Form.Item
            name="label"
            label="Item Label"
            rules={[{ required: true, message: 'Please enter item label' }]}
          >
            <Input placeholder="Enter item label" />
          </Form.Item>

          <Form.Item
            name="type"
            label="Data Type"
            rules={[{ required: true, message: 'Please select data type' }]}
          >
            <Select placeholder="Select data type">
              <Option value="string">Text</Option>
              <Option value="number">Number</Option>
              <Option value="textarea">Long Text</Option>
              <Option value="date">Date</Option>
              <Option value="select">Dropdown</Option>
              <Option value="image">Image</Option>
              <Option value="video">Video</Option>
              <Option value="document">Document</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="required"
            label="Required Field"
            valuePropName="checked"
          >
            <Checkbox>This field is required</Checkbox>
          </Form.Item>

          <Form.Item
            name="placeholder"
            label="Placeholder Text"
          >
            <Input placeholder="Enter placeholder text (optional)" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
          >
            <TextArea 
              rows={3}
              placeholder="Enter description (optional)" 
            />
          </Form.Item>

          <Form.Item
            name="options"
            label="Dropdown Options"
            dependencies={['type']}
            style={{ display: addItemForm.getFieldValue('type') === 'select' ? 'block' : 'none' }}
          >
            <TextArea 
              rows={3}
              placeholder="Enter options separated by commas (e.g., Option 1, Option 2, Option 3)" 
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default WorklistModal; 