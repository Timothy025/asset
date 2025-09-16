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
  Card,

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
  PlusOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperPlane, faCheckCircle, faTimesCircle } from '@fortawesome/free-solid-svg-icons';
import { Checklist, ChecklistItem } from '../../pages/ProjectDetail/data/mockData';
import { Task } from '../../pages/ProjectDetail/ProjectDetail';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Text, Title } = Typography;
const { Option } = Select;


interface ChecklistModalProps {
  visible: boolean;
  onClose: () => void;
  task: Task | null;
  checklist: Checklist | null;
  onSave: (checklist: Checklist) => void;
  onTaskUpdate?: (taskId: string, updates: Partial<Task>) => void;
  reducedMargins?: boolean;
  hideSaveButton?: boolean;
  readOnly?: boolean;
  isCompletedState?: boolean;
  onApprove?: (taskId: string) => void;
  onReject?: (taskId: string) => void;
}

const ChecklistModal: React.FC<ChecklistModalProps> = ({
  visible,
  onClose,
  task,
  checklist,
  onSave,
  onTaskUpdate,
  reducedMargins = false,
  hideSaveButton = false,
  readOnly = false,
  isCompletedState = false,
  onApprove,
  onReject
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

  // Initialize form with checklist values when modal opens
  React.useEffect(() => {
    if (visible && checklist) {
      const initialValues: Record<string, any> = {};
      checklist.items.forEach(item => {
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
  }, [visible, checklist]);
  const [loading, setLoading] = useState(false);
  const [isAddItemModalVisible, setIsAddItemModalVisible] = useState(false);
  const [addItemForm] = Form.useForm();
  const [newItem, setNewItem] = useState({
    label: '',
    assignee: '',
    type: 'string'
  });
  const [commentText, setCommentText] = useState('');
  const [assignees, setAssignees] = useState<string[]>(task?.assignee ? [task.assignee] : []);
  const [hoveredAssignee, setHoveredAssignee] = useState<string | null>(null);
  const [isAssigneeDropdownVisible, setIsAssigneeDropdownVisible] = useState(false);


  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.assignee-dropdown-container')) {
        setIsAssigneeDropdownVisible(false);
      }
    };

    if (isAssigneeDropdownVisible) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isAssigneeDropdownVisible]);

  // Available assignees list from mock data
  const availableAssignees = [
    'Sarah Johnson',
    'Mike Chen', 
    'Alex Rodriguez',
    'Emily Davis',
    'David Kim',
    'Contractor Team A',
    'Contractor Team B'
  ];

    // Mock comments data
  const mockComments = [
    {
      id: '1',
      user: 'John Smith',
      content: 'Site survey completed. All measurements are within specifications.',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      avatar: 'JS'
    },
    {
      id: '2',
      user: 'Sarah Johnson',
      content: 'Equipment delivery confirmed for tomorrow morning. Will update once installed.',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      avatar: 'SJ'
    },
    {
      id: '3',
      user: 'Mike Wilson',
      content: 'Electrical connections tested and verified. Ready for final inspection.',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      avatar: 'MW'
    },
    {
      id: '4',
      user: 'Lisa Chen',
      content: 'Documentation uploaded to the system. All permits are in order.',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      avatar: 'LC'
    },
    {
      id: '5',
      user: 'David Brown',
      content: 'Initial site assessment looks promising. No major obstacles identified.',
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      avatar: 'DB'
    }
  ];

  const sortedComments = mockComments.sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  // Since we only have comments, always return all comments
  const currentComments = sortedComments;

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
      
      if (checklist) {
        const updatedChecklist: Checklist = {
          ...checklist,
          items: checklist.items.map(item => ({
            ...item,
            value: values[item.id] || item.value
          }))
        };
        onSave(updatedChecklist);
        message.success('Checklist saved successfully!');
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
    if (!checklist) return false;
    
    const formValues = form.getFieldsValue();
    const requiredItems = checklist.items.filter(item => item.required);
    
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
      
      if (checklist) {
        const newChecklistItem: ChecklistItem = {
          id: `item-${Date.now()}`,
          type: values.type,
          label: values.label,
          value: '',
          assignee: Array.isArray(values.assignee) ? values.assignee.join(', ') : values.assignee || '',
          options: values.type === 'select' ? values.options?.split(',').map((opt: string) => opt.trim()) : undefined
        };

        const updatedChecklist: Checklist = {
          ...checklist,
          items: [...checklist.items, newChecklistItem]
        };

        onSave(updatedChecklist);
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

  // Create completed checklist items when in completed state
  const getCompletedChecklist = () => {
    if (!checklist || !isCompletedState) return checklist;
    
    return {
      ...checklist,
      items: checklist.items.map(item => ({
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
        return 'site-photo-completed.jpg';
      case 'video':
        return 'installation-video.mp4';
      case 'document':
        return 'compliance-report.pdf';
      case 'textarea':
        return 'All requirements have been met and verified according to project specifications.';
      case 'number':
        return '100';
      default:
        return 'Completed';
    }
  };

  const renderChecklistItem = (item: ChecklistItem) => {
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
            if (!readOnly && !isCompletedState) {
              const newValue = e.target.checked ? (value || 'Completed') : '';
              form.setFieldsValue({ [item.id]: newValue });
            }
          }}
          disabled={readOnly || isCompletedState}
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
          
          {!isCompleted && !isCompletedState && (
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

  if (!task || !checklist) return null;

  return (
    <>
      <Modal
        title={
          <div>
            <Title level={5} style={{ margin: 0 }}>
              {isCompletedState ? 'Completed Checklist: ' : 'Checklist: '}{task.title}
            </Title>
          </div>
        }
        open={visible}
        onCancel={onClose}
        maskClosable={true}
        width={900}
        className="worklist-modal"
        style={{ top: 0 }}
        bodyStyle={{ maxHeight: '90vh', overflow: 'visible', padding: 0 }}
        footer={isCompletedState ? [
          <Button key="cancel" onClick={onClose} style={{ margin: '2px 0' }}>
            Cancel
          </Button>,
          <Button 
            key="reject" 
            size="large"
            icon={<FontAwesomeIcon icon={faTimesCircle} style={{ fontSize: '14px' }} />}
            onClick={() => {
              if (task && onReject) {
                onReject(task.id);
                onClose();
              }
            }}
            style={{
              backgroundColor: '#FEF2F2',
              borderColor: '#F87171',
              color: '#DC2626',
              fontSize: '14px',
              fontWeight: 600,
              height: '36px',
              padding: '0 20px',
              borderRadius: '6px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              border: '1px solid #F87171',
              margin: '2px 4px',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#FEE2E2';
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#FEF2F2';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
            }}
          >
            Reject
          </Button>,
          <Button 
            key="approve" 
            type="primary"
            size="large"
            icon={<FontAwesomeIcon icon={faCheckCircle} style={{ fontSize: '14px', color: 'white' }} />}
            onClick={() => {
              if (task && onApprove) {
                onApprove(task.id);
                onClose();
              }
            }}
            style={{
              backgroundColor: '#52c41a',
              borderColor: '#52c41a',
              color: 'white',
              fontSize: '14px',
              fontWeight: 600,
              height: '36px',
              padding: '0 20px',
              borderRadius: '6px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              border: 'none',
              margin: '2px 4px',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#389e0d';
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#52c41a';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
            }}
          >
            Approve
          </Button>
        ] : [
          <Button key="cancel" onClick={onClose} style={{ margin: '2px 0' }}>
            Cancel
          </Button>,
          onTaskUpdate && (
            <Button 
              key="moveToReview" 
              type="primary" 
              disabled={!isAllRequiredCompleted()}
              onClick={handleMoveToReview}
              style={{ color: '#666666', margin: '2px 0' }}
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
          padding: reducedMargins ? '12px 8px' : '12px', 
          gap: '20px' 
        }}>
          {/* Left Panel - Checklist */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {/* Task Info */}
            <div style={{ marginBottom: '16px', flexShrink: 0 }}>
              <Space size="middle" wrap>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <Text strong>Assignee: </Text>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    {assignees.length > 0 ? (
                      <>
                        {assignees.map((assignee, index) => (
                                                     <div
                             key={assignee}
                             style={{
                               display: 'flex',
                               alignItems: 'center',
                               padding: '4px 8px',
                               borderRadius: '16px',
                               backgroundColor: index === 0 ? '#1890ff' : '#f0f8ff',
                               color: index === 0 ? '#ffffff' : '#1890ff',
                               fontSize: '10px',
                               fontWeight: '500',
                               cursor: 'pointer',
                               position: 'relative',
                               transition: 'all 0.2s ease',
                               border: '1px solid transparent'
                             }}
                            onMouseEnter={() => setHoveredAssignee(assignee)}
                            onMouseLeave={() => setHoveredAssignee(null)}
                          >
                            <span>{assignee}</span>
                            {hoveredAssignee === assignee && (
                                                             <CloseOutlined
                                 style={{
                                   marginLeft: '4px',
                                   fontSize: '8px',
                                   color: index === 0 ? '#ffffff' : '#1890ff'
                                 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setAssignees(assignees.filter(a => a !== assignee));
                                }}
                              />
                            )}
                          </div>
                        ))}
                        <div style={{ position: 'relative' }} className="assignee-dropdown-container">
                          <Button
                            type="text"
                            icon={<PlusOutlined />}
                            size="small"
                            style={{
                              color: '#1890ff',
                              padding: '3px 6px',
                              height: '24px',
                              fontSize: '10px',
                              border: '1px dashed #1890ff',
                              borderRadius: '12px',
                              backgroundColor: 'transparent',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '3px'
                            }}
                            onClick={() => setIsAssigneeDropdownVisible(!isAssigneeDropdownVisible)}
                          >
                            Add
                          </Button>
                          
                          {isAssigneeDropdownVisible && (
                            <div style={{
                              position: 'absolute',
                              top: '100%',
                              left: 0,
                              zIndex: 1000,
                              backgroundColor: '#ffffff',
                              border: '1px solid #d9d9d9',
                              borderRadius: '6px',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                              padding: '4px 0',
                              marginTop: '4px',
                              minWidth: '200px',
                              maxHeight: '200px',
                              overflowY: 'auto'
                            }}>
                              {availableAssignees
                                .filter(assignee => !assignees.includes(assignee))
                                .map(assignee => (
                                  <div
                                    key={assignee}
                                    style={{
                                      padding: '8px 12px',
                                      cursor: 'pointer',
                                      fontSize: '12px',
                                      color: '#262626',
                                      transition: 'background-color 0.2s ease'
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.backgroundColor = '#f5f5f5';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.backgroundColor = 'transparent';
                                    }}
                                    onClick={() => {
                                      setAssignees([...assignees, assignee]);
                                      setIsAssigneeDropdownVisible(false);
                                    }}
                                  >
                                    {assignee}
                                  </div>
                                ))}
                              {availableAssignees.filter(assignee => !assignees.includes(assignee)).length === 0 && (
                                <div style={{
                                  padding: '8px 12px',
                                  fontSize: '12px',
                                  color: '#8c8c8c',
                                  textAlign: 'center'
                                }}>
                                  All assignees added
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Text type="secondary">Unassigned</Text>
                        <div style={{ position: 'relative' }} className="assignee-dropdown-container">
                          <Button
                            type="text"
                            icon={<PlusOutlined />}
                            size="small"
                            style={{
                              color: '#1890ff',
                              padding: '3px 6px',
                              height: '24px',
                              fontSize: '10px',
                              border: '1px dashed #1890ff',
                              borderRadius: '12px',
                              backgroundColor: 'transparent',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '3px'
                            }}
                            onClick={() => setIsAssigneeDropdownVisible(!isAssigneeDropdownVisible)}
                          >
                            Add
                          </Button>
                          
                          {isAssigneeDropdownVisible && (
                            <div style={{
                              position: 'absolute',
                              top: '100%',
                              left: 0,
                              zIndex: 1000,
                              backgroundColor: '#ffffff',
                              border: '1px solid #d9d9d9',
                              borderRadius: '6px',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                              padding: '4px 0',
                              marginTop: '4px',
                              minWidth: '200px',
                              maxHeight: '200px',
                              overflowY: 'auto'
                            }}>
                              {availableAssignees.map(assignee => (
                                <div
                                  key={assignee}
                                  style={{
                                    padding: '8px 12px',
                                    cursor: 'pointer',
                                    fontSize: '12px',
                                    color: '#262626',
                                    transition: 'background-color 0.2s ease'
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = '#f5f5f5';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                  }}
                                  onClick={() => {
                                    setAssignees([assignee]);
                                    setIsAssigneeDropdownVisible(false);
                                  }}
                                >
                                  {assignee}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <Text strong>Due Date: </Text>
                  <Text>{dayjs(task.dueDate).format('DD MMM YYYY')}</Text>
                </div>
              </Space>
            </div>

            {/* Checklist Section */}
            <div style={{ flexShrink: 0 }}>
              <div style={{ height: 'auto' }}>
                {(getCompletedChecklist()?.items || []).map(item => renderChecklistItem(item))}
              </div>
              
              {/* Add Checklist Item Button */}
              {!isCompletedState && (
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
                    Add Checklist Item
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Comments Card */}
          <div style={{ width: '350px', display: 'flex', flexDirection: 'column' }}>
                        <Card 
              size="small" 
              title={
                <Text strong style={{ fontSize: '14px', color: '#172b4d' }}>
                  Comments ({sortedComments.length})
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
                minHeight: '200px',
                marginBottom: '1px',
                display: 'flex',
                flexDirection: 'column'
              }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
                  {currentComments.length === 0 ? (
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
                      {currentComments.map((comment: any) => (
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
              </div>

              {/* Sticky Comment Input Section */}
              <div style={{ 
                padding: '4px 12px',
                borderTop: '1px solid #e1e5e9',
                backgroundColor: '#f5f5f5',
                flexShrink: 0,
                borderBottomLeftRadius: '8px',
                borderBottomRightRadius: '8px',
                marginTop: '1px',
                marginBottom: '0px'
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
        title="Add New Checklist Item"
        open={isAddItemModalVisible}
        onCancel={handleCancelAddItem}
        maskClosable={true}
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
            label="Checklist Item Title"
            rules={[{ required: true, message: 'Please enter checklist item title' }]}
          >
                          <Input placeholder="Enter checklist item title" />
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
              tagRender={(props) => {
                const { label } = props;
                return (
                  <span style={{ 
                    display: 'inline',
                    marginRight: '8px',
                    color: '#262626'
                  }}>
                    {label}
                  </span>
                );
              }}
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

export default ChecklistModal; 