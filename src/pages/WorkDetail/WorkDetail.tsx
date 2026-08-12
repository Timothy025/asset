import React, { useState } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Button,
  Space,
  Tag,
  Select,
  Input,
  Checkbox,
  Avatar,
  Divider,
  Upload,
  message,
  Breadcrumb,
  Tooltip,
  Tabs
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faUpload, faPlus, faTrash, faHome, faCircleInfo, faPaperclip } from '@fortawesome/free-solid-svg-icons';
import { HomeOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import './WorkDetail.css';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

interface WorkDetailData {
  id: string;
  title: string;
  status: string;
  sla: string;
  workAge: string;
  createdBy: string;
  assignedBy: string;
  owner: string;
  members: string[];
  description: string;
  stationName: string;
  chargePoint: string;
  stationContact: string;
  scheduledDate: string;
  slaDetails: string;
  checklist: ChecklistItem[];
  linkedWorks: LinkedWork[];
  comments: Comment[];
}

interface ChecklistItem {
  id: string;
  description: string;
  checked: boolean;
}

interface LinkedWork {
  id: string;
  taskName: string;
  completionPercent: number;
  team: string;
  scheduledDate: string;
  status: string;
}

interface Comment {
  id: string;
  author: string;
  authorInitial: string;
  content: string;
  timestamp: string;
}

export interface WorkDetailProps {
  initialData?: any;
}

const WorkDetail: React.FC<WorkDetailProps> = ({ initialData }) => {
  const { workId } = useParams<{ workId: string }>();
  const [newComment, setNewComment] = useState('');
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([
    { id: '1', description: 'Environment', checked: true },
    { id: '2', description: 'Painting', checked: true },
    { id: '3', description: 'Fixing nuts and bolts', checked: true },
    { id: '4', description: 'Filter cleaning', checked: true },
    { id: '5', description: 'Tightness of the input cable termination', checked: true },
    { id: '6', description: 'Emergency button functioning', checked: true },
    { id: '7', description: 'Gun cable termination inside the charger', checked: true },
    { id: '8', description: 'Gun holder damage', checked: true },
    { id: '9', description: 'Gun cable check', checked: true },
    { id: '10', description: 'Input voltages', checked: true },
    { id: '11', description: 'Input RCBO functioning', checked: true },
    { id: '12', description: 'Display visibility', checked: true },
    { id: '13', description: 'Stickers - QR code', checked: true },
    { id: '14', description: 'DB panel', checked: true },
    { id: '15', description: 'Met the electrical maintenance staff', checked: true },
    { id: '16', description: 'CCTV', checked: true },
    { id: '17', description: 'Canopy', checked: true }
  ]);

  // Mock data for work detail
  const workDetail: WorkDetailData = {
    id: initialData?.workId || workId || 'WID:1752',
    title: initialData?.title || 'Preventive Maintenance',
    status: initialData?.status || 'Completed',
    sla: initialData?.sla || 'N/A',
    workAge: initialData?.workAge || '7 days ago',
    createdBy: initialData?.createdBy || 'Arvind',
    assignedBy: initialData?.assignedBy || 'Arvind',
    owner: initialData?.owner || 'Rajesh P N',
    members: initialData?.members?.length ? initialData.members : ['Sivaselvan R'],
    description: initialData?.description || 'Preventive Maintenance for charger D92410529340019',
    stationName: initialData?.stationName || 'Sree Saravana Bhavan | Sankagiri',
    chargePoint: initialData?.chargePoint || '1133',
    stationContact: initialData?.stationContact || 'Not Available',
    scheduledDate: initialData?.scheduledDate || '3 SEPT 2025 - 3 SEPT 2025',
    slaDetails: initialData?.slaDetails || 'N/A',
    checklist: initialData?.checklist?.length ? initialData.checklist : checklistItems,
    linkedWorks: [],
    comments: initialData?.activities?.map((a: any) => ({
      id: a.id,
      author: a.user,
      authorInitial: a.user.charAt(0),
      content: a.description,
      timestamp: typeof a.timestamp === 'string' ? a.timestamp : 'Recently'
    })) || [
      {
        id: '1',
        author: 'Rajesh P N',
        authorInitial: 'R',
        content: 'Changed to Completed with reason - Checked with CMS',
        timestamp: 'a month ago'
      },
      {
        id: '2',
        author: 'Sivaselvan R',
        authorInitial: 'S',
        content: 'Changed to CompletedReview with reason -',
        timestamp: '2 months ago'
      },
      {
        id: '3',
        author: 'Sivaselvan R',
        authorInitial: 'S',
        content: 'Initial work assignment and review completed',
        timestamp: '2 months ago'
      }
    ]
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed': return '#ff7875';
      case 'in progress': return '#1890ff';
      case 'assigned': return '#faad14';
      case 'unassigned': return '#ff4d4f';
      case 'overdue': return '#ff4d4f';
      default: return '#d9d9d9';
    }
  };

  const handleChecklistChange = (itemId: string, checked: boolean) => {
    setChecklistItems(prev => 
      prev.map(item => 
        item.id === itemId ? { ...item, checked } : item
      )
    );
  };

  const handleDeleteChecklistItem = (itemId: string) => {
    setChecklistItems(prev => prev.filter(item => item.id !== itemId));
  };

  const handleSubmitComment = () => {
    if (newComment.trim()) {
      message.success('Comment added successfully');
      setNewComment('');
    }
  };

  const handleUpload = (info: any) => {
    if (info.file.status === 'done') {
      message.success(`${info.file.name} file uploaded successfully`);
    } else if (info.file.status === 'error') {
      message.error(`${info.file.name} file upload failed.`);
    }
  };

  return (
    <div className="work-detail-page">
      {/* Header Section */}
      <div className="work-detail-header">
        <Breadcrumb>
          <Breadcrumb.Item>
            <HomeOutlined />
            <span>Work-Management</span>
          </Breadcrumb.Item>
          <Breadcrumb.Item>{workDetail.id}</Breadcrumb.Item>
        </Breadcrumb>
        
        {/* Icon Buttons Section */}
        <div style={{ marginBottom: '16px' }}>
          <Space size="middle">
            <Tooltip title="Work Details">
              <Button
                type="text"
                icon={<FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: '16px' }} />}
                onClick={() => {
                  // Scroll to work details card
                  const workDetailsCard = document.querySelector('.work-details-card');
                  if (workDetailsCard) {
                    workDetailsCard.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                style={{
                  width: '40px',
                  height: '40px',
                  padding: '0',
                  border: '1px solid #d9d9d9',
                  borderRadius: '8px',
                  backgroundColor: '#ffffff',
                  color: '#666666',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.border = '1px solid #1890ff';
                  e.currentTarget.style.backgroundColor = '#f0f8ff';
                  e.currentTarget.style.color = '#1890ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.border = '1px solid #d9d9d9';
                  e.currentTarget.style.backgroundColor = '#ffffff';
                  e.currentTarget.style.color = '#666666';
                }}
              />
            </Tooltip>
            <Tooltip title="Attachments">
              <Button
                type="text"
                icon={<FontAwesomeIcon icon={faPaperclip} style={{ fontSize: '16px' }} />}
                onClick={() => {
                  // Scroll to attachments card
                  const attachmentsCard = document.querySelector('.attachments-card');
                  if (attachmentsCard) {
                    attachmentsCard.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                style={{
                  width: '40px',
                  height: '40px',
                  padding: '0',
                  border: '1px solid #d9d9d9',
                  borderRadius: '8px',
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
          </Space>
        </div>
        
        <div className="work-title-section">
          <div className="title-row">
            <div className="title-content">
              <Title level={2} className="work-title">
                {workDetail.title}
                <FontAwesomeIcon icon={faEdit} className="edit-icon" />
              </Title>
              <Text className="work-id">{workDetail.id}</Text>
            </div>
            <Button 
              type="primary" 
              className="status-button"
              style={{ backgroundColor: getStatusColor(workDetail.status) }}
            >
              {workDetail.status}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="work-detail-content" style={{ display: 'flex', gap: '20px', padding: '16px', backgroundColor: '#f5f5f5', borderRadius: '8px', marginTop: '16px' }}>
        
        {/* Left Column - Main Content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
          <Card className="work-details-card" title="Work Details" size="small" style={{ borderRadius: '8px' }}>
            <Row gutter={[12, 12]}>
              <Col xs={24} sm={12}>
                <div className="detail-item">
                  <Text type="secondary" style={{ display: 'block', fontSize: '12px' }}>Status</Text>
                  <Tag color={getStatusColor(workDetail.status)} className="status-tag" style={{ marginTop: '4px' }}>
                    {workDetail.status}
                  </Tag>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className="detail-item">
                  <Text type="secondary" style={{ display: 'block', fontSize: '12px' }}>SLA</Text>
                  <Text strong>{workDetail.sla}</Text>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className="detail-item">
                  <Text type="secondary" style={{ display: 'block', fontSize: '12px' }}>Work age</Text>
                  <Text strong>{workDetail.workAge}</Text>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className="detail-item">
                  <Text type="secondary" style={{ display: 'block', fontSize: '12px' }}>Created by</Text>
                  <Text strong>{workDetail.createdBy}</Text>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className="detail-item">
                  <Text type="secondary" style={{ display: 'block', fontSize: '12px' }}>Assigned by</Text>
                  <Text strong>{workDetail.assignedBy}</Text>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className="detail-item">
                  <Text type="secondary" style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Owner</Text>
                  <Select 
                    defaultValue={workDetail.owner}
                    style={{ width: '100%' }}
                    size="small"
                  >
                    <Option value="Rajesh P N">Rajesh P N</Option>
                    <Option value="Sivaselvan R">Sivaselvan R</Option>
                    <Option value="Arvind">Arvind</Option>
                  </Select>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className="detail-item">
                  <Text type="secondary" style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Members</Text>
                  <Select 
                    mode="multiple"
                    defaultValue={workDetail.members}
                    style={{ width: '100%' }}
                    size="small"
                    maxTagCount="responsive"
                  >
                    <Option value="Sivaselvan R">Sivaselvan R</Option>
                    <Option value="Rajesh P N">Rajesh P N</Option>
                    <Option value="Arvind">Arvind</Option>
                  </Select>
                </div>
              </Col>
            </Row>
          </Card>

          <Card className="description-card" title="Description" size="small" style={{ borderRadius: '8px' }}>
            <div className="description-content">
              <Paragraph style={{ fontSize: '13px' }}>{workDetail.description}</Paragraph>
              
              <div className="station-details" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
                <div className="station-info" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text type="secondary" style={{ fontSize: '12px' }}>Charge Station Name:</Text>
                  <Text strong style={{ fontSize: '12px' }}>{workDetail.stationName}</Text>
                </div>
                
                <div className="charge-point-info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text type="secondary" style={{ fontSize: '12px' }}>Charge Point:</Text>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Text strong style={{ fontSize: '12px' }}>{workDetail.chargePoint}</Text>
                    <Tag color="orange" className="contact-tag" style={{ margin: 0, fontSize: '10px' }}>
                      {workDetail.stationContact}
                    </Tag>
                  </div>
                </div>
                
                <div className="scheduled-date" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text type="secondary" style={{ fontSize: '12px' }}>Scheduled date:</Text>
                  <Text strong style={{ fontSize: '12px' }}>{workDetail.scheduledDate}</Text>
                </div>
                
                <div className="sla-details" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text type="secondary" style={{ fontSize: '12px' }}>SLA details:</Text>
                  <Text strong style={{ fontSize: '12px' }}>{workDetail.slaDetails}</Text>
                </div>
              </div>
            </div>
          </Card>

          <Card 
            className="checklist-card" 
            title={`Checklist (${checklistItems.filter(i => i.checked).length}/${checklistItems.length})`}
            size="small" 
            style={{ borderRadius: '8px' }}
            extra={<Button type="text" size="small" icon={<FontAwesomeIcon icon={faPlus} />} style={{ color: '#1890ff', fontSize: '12px' }}>Add Item</Button>}
          >
            <div className="checklist-items">
              {checklistItems.map((item) => (
                <div key={item.id} className="checklist-item" style={{ 
                  display: 'flex', 
                  alignItems: 'flex-start',
                  padding: '8px',
                  border: '1px solid #f0f0f0',
                  borderRadius: '6px',
                  marginBottom: '8px',
                  backgroundColor: item.checked ? '#f6ffed' : 'white',
                  borderColor: item.checked ? '#52c41a' : '#f0f0f0'
                }}>
                  <Checkbox
                    checked={item.checked}
                    onChange={(e) => handleChecklistChange(item.id, e.target.checked)}
                    style={{ marginRight: '12px', marginTop: '2px' }}
                  />
                  <div style={{ flex: 1 }}>
                    <Text style={{ fontSize: '13px', color: item.checked ? '#52c41a' : '#262626' }}>
                      {item.description}
                    </Text>
                  </div>
                  <Button
                    type="text"
                    size="small"
                    icon={<FontAwesomeIcon icon={faTrash} />}
                    onClick={() => handleDeleteChecklistItem(item.id)}
                    style={{ color: '#ff4d4f' }}
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card className="attachments-card" title="Attachments" size="small" style={{ borderRadius: '8px' }}>
            <Upload.Dragger
              name="file"
              multiple
              action="/api/upload"
              onChange={handleUpload}
              className="upload-area"
              style={{ padding: '16px 0' }}
            >
              <p className="ant-upload-drag-icon" style={{ margin: 0, marginBottom: '8px' }}>
                <FontAwesomeIcon icon={faUpload} style={{ fontSize: '24px', color: '#1890ff' }} />
              </p>
              <p className="ant-upload-text" style={{ fontSize: '12px', margin: 0 }}>Click or drag to upload</p>
            </Upload.Dragger>
          </Card>
        </div>

        {/* Right Column - Activities & Links */}
        <div style={{ width: '380px', display: 'flex', flexDirection: 'column', gap: '16px', flexShrink: 0 }}>
          <Card 
            className="linked-works-card" 
            title="Linked works"
            size="small" 
            style={{ borderRadius: '8px' }}
            extra={<Button type="text" size="small" icon={<FontAwesomeIcon icon={faPlus} />} style={{ color: '#1890ff', fontSize: '12px' }}>Add Work</Button>}
          >
            <div className="linked-works-table" style={{ fontSize: '12px' }}>
              <div className="table-header" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', borderBottom: '1px solid #f0f0f0', paddingBottom: '8px', marginBottom: '8px' }}>
                <Text type="secondary" strong>Task name</Text>
                <Text type="secondary" strong>Team</Text>
                <Text type="secondary" strong>Status</Text>
              </div>
              <div className="no-data" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#8c8c8c', padding: '16px 0' }}>
                <FontAwesomeIcon icon={faHome} />
                <Text type="secondary" style={{ fontSize: '12px' }}>No linked works</Text>
              </div>
            </div>
          </Card>
          
          <Card 
            className="comments-card" 
            title="Comments & Activities" 
            size="small" 
            style={{ borderRadius: '8px', display: 'flex', flexDirection: 'column', flex: 1 }}
            bodyStyle={{ padding: '12px', display: 'flex', flexDirection: 'column', flex: 1, minHeight: '300px' }}
          >
            <div className="comments-list" style={{ flex: 1, overflowY: 'auto', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {workDetail.comments.map((comment) => (
                <div key={comment.id} className="comment-item" style={{ display: 'flex', gap: '12px' }}>
                  <Avatar className="comment-avatar" style={{ backgroundColor: '#1890ff', flexShrink: 0, width: 32, height: 32, lineHeight: '32px' }}>
                    {comment.authorInitial}
                  </Avatar>
                  <div className="comment-content" style={{ flex: 1, backgroundColor: '#f5f5f5', padding: '8px 12px', borderRadius: '8px' }}>
                    <div className="comment-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <Text strong style={{ fontSize: '12px' }}>{comment.author}</Text>
                      <Text type="secondary" style={{ fontSize: '11px' }}>{comment.timestamp}</Text>
                    </div>
                    <Text style={{ fontSize: '12px' }}>{comment.content}</Text>
                  </div>
                </div>
              ))}
            </div>

            <div className="comment-input-area" style={{ marginTop: 'auto', borderTop: '1px solid #f0f0f0', paddingTop: '12px' }}>
              <TextArea
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={2}
                style={{ borderRadius: '6px', fontSize: '13px' }}
              />
              <div className="comment-actions" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                <Button type="text" size="small" icon={<FontAwesomeIcon icon={faPaperclip} />} style={{ color: '#8c8c8c' }}>Attach</Button>
                <Button type="primary" size="small" onClick={handleSubmitComment}>
                  Post
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default WorkDetail;
