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
  Checkbox,
  Avatar,
  Card
} from 'antd';
import {
  UploadOutlined,
  FileTextOutlined,
  PictureOutlined,
  VideoCameraOutlined,
  FileOutlined,
  PaperClipOutlined,
  SendOutlined,
  DownOutlined,
  PlusOutlined
} from '@ant-design/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperPlane } from '@fortawesome/free-solid-svg-icons';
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
  reducedMargins?: boolean;
  hideSaveButton?: boolean;
  readOnly?: boolean;
}

const WorklistModal: React.FC<WorklistModalProps> = ({
  visible,
  onClose,
  task,
  worklist,
  onSave,
  onTaskUpdate,
  reducedMargins = false,
  hideSaveButton = false,
  readOnly = false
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
  }, [visible, worklist, form]);
  const [loading, setLoading] = useState(false);
  const [isAddItemModalVisible, setIsAddItemModalVisible] = useState(false);
  const [addItemForm] = Form.useForm();
  const [newItem, setNewItem] = useState({
    label: '',
    assignee: '',
    type: 'string'
  });
  const [commentText, setCommentText] = useState('');

  // Mock comments data
  const allComments = [
    {
      id: '1',
      user: 'John Smith',
      content: 'Site survey completed. All measurements are within specifications.',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      avatar: 'JS'
    },
    {
      id: '2',
      user: 'Sarah Johnson',
      content: 'Equipment delivery confirmed for tomorrow morning. Will update once installed.',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
      avatar: 'SJ'
    },
    {
      id: '3',
      user: 'Mike Wilson',
      content: 'Electrical connections tested and verified. Ready for final inspection.',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
      avatar: 'MW'
    },
    {
      id: '4',
      user: 'Lisa Chen',
      content: 'Documentation uploaded to the system. All permits are in order.',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // 8 hours ago
      avatar: 'LC'
    },
    {
      id: '5',
      user: 'David Brown',
      content: 'Initial site assessment looks promising. No major obstacles identified.',
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
      avatar: 'DB'
    }
  ];

  const mockComments = allComments;

  const quickActions = [
    { emoji: '🎉', text: 'Looks good!' },
    { emoji: '👋', text: 'Need help?' },
    { emoji: '⛔', text: 'This is blocked...' },
    { emoji: '🔍', text: 'Can you clarify...?' }
  ];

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

  const handleQuickAction = (text: string) => {
    setCommentText(text);
  };

  const handleSendComment = () => {
    if (commentText.trim()) {
      // Here you would typically send the comment to your backend
      console.log('Sending comment:', commentText);
      setCommentText('');
    }
  };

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
      assignee: '',
      type: 'string'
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
          assignee: Array.isArray(values.assignee) ? values.assignee.join(', ') : values.assignee || '',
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
          padding: '4px 8px',
          border: '1px solid #f0f0f0',
          borderRadius: '6px',
          marginBottom: '4px',
          backgroundColor: isCompleted ? '#f6ffed' : 'white',
          borderColor: isCompleted ? '#52c41a' : '#f0f0f0'
        }}
      >
        <Checkbox
          checked={isCompleted}
          onChange={(e) => {
            if (!readOnly) {
              const newValue = e.target.checked ? (value || 'Completed') : '';
              form.setFieldsValue({ [item.id]: newValue });
            }
          }}
          disabled={readOnly}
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
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1px' }}>
            <Text strong style={{ fontSize: '13px', color: isCompleted ? '#52c41a' : '#262626' }}>
              {label}
            </Text>

            <Tag color="blue" style={{ marginLeft: '6px', fontSize: '9px' }}>
              {type.toUpperCase()}
            </Tag>
          </div>
          
          {description && (
            <Text type="secondary" style={{ fontSize: '11px', display: 'block', marginBottom: '4px' }}>
              {description}
            </Text>
          )}
          
          {!isCompleted && (
            <div style={{ marginTop: '4px' }}>
              {type === 'string' && (
                <Input 
                  placeholder={placeholder || `Enter ${label.toLowerCase()}`}
                  size="small"
                  value={form.getFieldValue(item.id)}
                  onChange={(e) => form.setFieldsValue({ [item.id]: e.target.value })}
                />
              )}
              
              {type === 'number' && (
                <InputNumber
                  placeholder={placeholder || `Enter ${label.toLowerCase()}`}
                  size="small"
                  style={{ width: '100%' }}
                  value={form.getFieldValue(item.id)}
                  onChange={(val) => form.setFieldsValue({ [item.id]: val })}
                />
              )}
              
              {type === 'textarea' && (
                <TextArea
                  placeholder={placeholder || `Enter ${label.toLowerCase()}`}
                  rows={2}
                  size="small"
                  value={form.getFieldValue(item.id)}
                  onChange={(e) => form.setFieldsValue({ [item.id]: e.target.value })}
                />
              )}
              
              {type === 'select' && (
                <Select
                  placeholder={placeholder || `Select ${label.toLowerCase()}`}
                  size="small"
                  style={{ width: '100%' }}
                  value={form.getFieldValue(item.id)}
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
                  value={form.getFieldValue(item.id) ? dayjs(form.getFieldValue(item.id)) : null}
                  onChange={(date) => form.setFieldsValue({ [item.id]: date })}
                  format="DD/MM/YYYY"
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
            <div style={{ marginTop: '4px' }}>
              <Text type="success" style={{ fontSize: '11px' }}>
                {type === 'date' && value ? dayjs(value).format('DD/MM/YYYY') :
                 type === 'number' && value ? value.toString() :
                 typeof value === 'string' ? value : 'Completed'}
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
        width={900}
        className="worklist-modal"
        style={{ top: 0 }}
        bodyStyle={{ maxHeight: '90vh', overflow: 'visible', padding: 0 }}
        footer={[
          <Button key="cancel" onClick={onClose} style={{ marginTop: '16px' }}>
            Cancel
          </Button>,
          onTaskUpdate && (
            <Button 
              key="moveToReview" 
              type="primary" 
              disabled={!isAllRequiredCompleted()}
              onClick={handleMoveToReview}
              style={{ color: '#666666' }}
            >
              Move to Review
            </Button>
          )
        ].filter(Boolean)}
        destroyOnClose
      >
        {/* Main Content */}
        <div style={{ 
          display: 'flex', 
          padding: reducedMargins ? '20px 8px' : '20px', 
          gap: '20px' 
        }}>
          {/* Left Panel - Worklist */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {/* Task Info */}
            <div style={{ marginBottom: '16px', flexShrink: 0 }}>
              <Space size="middle" wrap>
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

            {/* Worklist Section */}
            <div style={{ flexShrink: 0 }}>
              <div style={{ height: 'auto' }}>
                {worklist.items.map(item => renderChecklistItem(item))}
              </div>
              
              {/* Add Worklist Item Button */}
              <div style={{ marginTop: '12px' }}>
                <Button
                  type="text"
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={handleAddNewItem}
                  style={{
                    color: '#666666',
                    fontSize: '12px',
                    height: '32px',
                    padding: '0 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    border: '1px dashed #666666',
                    borderRadius: '6px',
                    backgroundColor: 'transparent',
                    width: '100%',
                    justifyContent: 'center'
                  }}
                >
                  Add Worklist Item
                </Button>
              </div>
            </div>
          </div>

          {/* Right Panel - Comments Card */}
          <div style={{ width: '350px', display: 'flex', flexDirection: 'column' }}>
            <Card 
              size="small" 
              title={
                <Text strong style={{ fontSize: '14px', color: '#172b4d' }}>
                  Comments ({mockComments.length})
                </Text>
              }
              style={{ 
                borderRadius: '8px',
                border: '1px solid #e1e5e9',
                backgroundColor: '#f5f5f5',
                display: 'flex',
                flexDirection: 'column',
                flex: 1
              }}
              bodyStyle={{ 
                padding: 0,
                backgroundColor: '#f5f5f5',
                display: 'flex',
                flexDirection: 'column',
                flex: 1
              }}
            >
              {/* Comments List */}
              <div style={{ 
                padding: '8px 12px',
                backgroundColor: '#f5f5f5',
                flex: 1,
                overflowY: 'auto'
              }}>
                {mockComments.length === 0 ? (
                  <div style={{ 
                    textAlign: 'center', 
                    padding: '16px 12px', 
                    color: '#6b778c',
                    backgroundColor: '#ffffff',
                    borderRadius: '6px',
                    margin: '4px 0'
                  }}>
                    <Text style={{ fontSize: '20px', marginBottom: '4px', color: '#c1c7d0' }}>💬</Text>
                    <div style={{ fontSize: '13px', color: '#6b778c', fontWeight: 500 }}>
                      No comments yet
                    </div>
                    <div style={{ fontSize: '11px', color: '#97a0af', marginTop: '1px' }}>
                      Be the first to comment
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {mockComments.slice().reverse().map((comment) => (
                      <div
                        key={comment.id}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '6px',
                          padding: '6px 8px',
                          backgroundColor: '#ffffff',
                          borderRadius: '6px',
                          color: '#172b4d'
                        }}
                      >
                        <Avatar 
                          size={24}
                          style={{ 
                            backgroundColor: '#27ae60',
                            color: '#ffffff',
                            flexShrink: 0,
                            fontWeight: 600,
                            fontSize: '10px'
                          }}
                        >
                          {comment.avatar}
                        </Avatar>
                        
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                            <Text strong style={{ 
                              fontSize: '12px', 
                              color: '#172b4d'
                            }}>
                              {comment.user}
                            </Text>
                            <Text style={{ 
                              fontSize: '10px', 
                              color: '#97a0af'
                            }}>
                              {formatTimestamp(comment.timestamp)}
                            </Text>
                          </div>

                          <Text style={{ 
                            fontSize: '12px', 
                            color: '#172b4d',
                            lineHeight: '1.3'
                          }}>
                            {comment.content}
                          </Text>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Sticky Comment Input Section */}
              <div style={{ 
                padding: '8px 12px',
                borderTop: '1px solid #e1e5e9',
                backgroundColor: '#f5f5f5',
                flexShrink: 0,
                borderBottomLeftRadius: '8px',
                borderBottomRightRadius: '8px'
              }}>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-end' }}>
                  <Avatar 
                    size={24}
                    style={{ backgroundColor: '#0052cc', flexShrink: 0, fontSize: '10px' }}
                  >
                    TIM
                  </Avatar>
                  
                  <div style={{ flex: 1, position: 'relative' }}>
                    <TextArea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add a comment..."
                      autoSize={{ minRows: 1, maxRows: 3 }}
                      style={{
                        border: '1px solid #e1e5e9',
                        borderRadius: '6px',
                        fontSize: '12px',
                        resize: 'none',
                        backgroundColor: '#ffffff',
                        color: '#172b4d',
                        paddingRight: '32px',
                        paddingBottom: '20px'
                      }}
                    />
                    
                    <div style={{
                      position: 'absolute',
                      top: '6px',
                      right: '6px',
                      display: 'flex',
                      gap: '4px'
                    }}>
                      <Button
                        type="text"
                        size="small"
                        icon={<PaperClipOutlined style={{ fontSize: '11px' }} />}
                        style={{
                          width: '20px',
                          height: '20px',
                          padding: '0',
                          border: 'none',
                          backgroundColor: 'transparent',
                          color: '#6b778c',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                        onClick={() => {
                          console.log('Attachment button clicked')
                        }}
                      />
                    </div>
                    
                    <Button
                      type="text"
                      size="small"
                      icon={<FontAwesomeIcon icon={faPaperPlane} style={{ fontSize: '10px' }} />}
                      style={{
                        position: 'absolute',
                        bottom: '6px',
                        right: '6px',
                        width: '20px',
                        height: '20px',
                        padding: '0',
                        border: 'none',
                        backgroundColor: commentText.trim() ? '#E23151' : 'transparent',
                        color: commentText.trim() ? '#ffffff' : '#6b778c',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: commentText.trim() ? 'pointer' : 'not-allowed',
                        opacity: commentText.trim() ? 1 : 0.5,
                        borderRadius: '4px'
                      }}
                      onClick={() => {
                        if (commentText.trim()) {
                          handleSendComment();
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            </Card>
          </div>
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
          <Button key="save" type="primary" onClick={handleSaveNewItem} style={{ color: 'white' }}>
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
            label="Worklist Item Title"
            rules={[{ required: true, message: 'Please enter worklist item title' }]}
          >
            <Input placeholder="Enter worklist item title" />
          </Form.Item>

          <Form.Item
            name="assignee"
            label="Assignee"
            rules={[{ required: true, message: 'Please select assignee(s)' }]}
          >
            <Select
              mode="multiple"
              placeholder="Select assignee(s)"
              style={{ width: '100%' }}
              options={[
                { label: 'Sarah Johnson', value: 'Sarah Johnson' },
                { label: 'Mike Chen', value: 'Mike Chen' },
                { label: 'Alex Rodriguez', value: 'Alex Rodriguez' },
                { label: 'Emily Davis', value: 'Emily Davis' },
                { label: 'David Kim', value: 'David Kim' },
                { label: 'Contractor Team A', value: 'Contractor Team A' },
                { label: 'Contractor Team B', value: 'Contractor Team B' },
                { label: 'Project Manager', value: 'Project Manager' },
                { label: 'Site Engineer', value: 'Site Engineer' },
                { label: 'Quality Inspector', value: 'Quality Inspector' }
              ]}
            />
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