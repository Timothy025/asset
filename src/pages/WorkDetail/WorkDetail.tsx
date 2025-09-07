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
  List,
  Avatar,
  Divider,
  Upload,
  message,
  Breadcrumb,
  Descriptions,
  Badge
} from 'antd';
import {
  EditOutlined,
  UploadOutlined,
  PlusOutlined,
  DeleteOutlined,
  HomeOutlined,
  UserOutlined,
  CalendarOutlined,
  PhoneOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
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

const WorkDetail: React.FC = () => {
  const { workId } = useParams<{ workId: string }>();
  const navigate = useNavigate();
  const [newComment, setNewComment] = useState('');
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([
    { id: '1', description: 'Environment', checked: false },
    { id: '2', description: 'Painting', checked: false },
    { id: '3', description: 'Fixing nuts and bolts', checked: false },
    { id: '4', description: 'Filter cleaning', checked: false },
    { id: '5', description: 'Tightness of the input cable termination', checked: false },
    { id: '6', description: 'Emergency button functioning', checked: false },
    { id: '7', description: 'Gun cable termination inside the charger', checked: false },
    { id: '8', description: 'Gun holder damage', checked: false },
    { id: '9', description: 'Gun cable check', checked: false },
    { id: '10', description: 'Input voltages', checked: false },
    { id: '11', description: 'Input RCBO functioning', checked: false },
    { id: '12', description: 'Display visibility', checked: false },
    { id: '13', description: 'Stickers - QR code', checked: false },
    { id: '14', description: 'DB panel', checked: false },
    { id: '15', description: 'Met the electrical maintenance staff', checked: false },
    { id: '16', description: 'CCTV', checked: false },
    { id: '17', description: 'Canopy', checked: false }
  ]);

  // Mock data for work detail
  const workDetail: WorkDetailData = {
    id: workId || 'WID:1752',
    title: 'Preventive Maintenance',
    status: 'Completed',
    sla: 'N/A',
    workAge: '7 days ago',
    createdBy: 'Arvind',
    assignedBy: 'Arvind',
    owner: 'Rajesh P N',
    members: ['Sivaselvan R'],
    description: 'Preventive Maintenance for charger D92410529340019',
    stationName: 'Sree Saravana Bhavan | Sankagiri',
    chargePoint: '1133',
    stationContact: 'Not Available',
    scheduledDate: '3 SEPT 2025 - 3 SEPT 2025',
    slaDetails: 'N/A',
    checklist: checklistItems,
    linkedWorks: [],
    comments: [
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
      case 'completed': return '#52c41a';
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
    <div className="work-detail">
      <div className="work-detail-header">
        <Breadcrumb>
          <Breadcrumb.Item>
            <HomeOutlined />
            <span>Work-Management</span>
          </Breadcrumb.Item>
          <Breadcrumb.Item>{workDetail.id}</Breadcrumb.Item>
        </Breadcrumb>
        
        <div className="work-title-section">
          <div className="title-row">
            <Title level={2} className="work-title">
              {workDetail.title}
              <EditOutlined className="edit-icon" />
            </Title>
            <Button 
              type="primary" 
              className="status-button"
              style={{ backgroundColor: getStatusColor(workDetail.status) }}
            >
              {workDetail.status}
            </Button>
          </div>
          <Text className="work-id">{workDetail.id}</Text>
        </div>
      </div>

      <div className="work-detail-content">
        <Row gutter={[24, 24]}>
          {/* Left Column - Main Content */}
          <Col xs={24} lg={16}>
            {/* Work Details Card */}
            <Card className="work-details-card" title="Work Details">
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <div className="detail-item">
                    <Text strong>Status:</Text>
                    <Tag color={getStatusColor(workDetail.status)} className="status-tag">
                      {workDetail.status}
                    </Tag>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div className="detail-item">
                    <Text strong>SLA:</Text>
                    <Text>{workDetail.sla}</Text>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div className="detail-item">
                    <Text strong>Work age:</Text>
                    <Text>{workDetail.workAge}</Text>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div className="detail-item">
                    <Text strong>Created by:</Text>
                    <Text>{workDetail.createdBy}</Text>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div className="detail-item">
                    <Text strong>Assigned by:</Text>
                    <Text>{workDetail.assignedBy}</Text>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div className="detail-item">
                    <Text strong>Owner:</Text>
                    <Select 
                      defaultValue={workDetail.owner}
                      style={{ width: 200 }}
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
                    <Text strong>Members:</Text>
                    <Select 
                      mode="multiple"
                      defaultValue={workDetail.members}
                      style={{ width: 200 }}
                      size="small"
                    >
                      <Option value="Sivaselvan R">Sivaselvan R</Option>
                      <Option value="Rajesh P N">Rajesh P N</Option>
                      <Option value="Arvind">Arvind</Option>
                    </Select>
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Description Section */}
            <Card className="description-card" title="Description">
              <div className="description-content">
                <Paragraph>{workDetail.description}</Paragraph>
                
                <div className="station-details">
                  <div className="station-info">
                    <Text strong>Charge Station Name:</Text>
                    <Text>{workDetail.stationName}</Text>
                  </div>
                  
                  <div className="charge-point-info">
                    <Text strong>Charge Point:</Text>
                    <Text>{workDetail.chargePoint}</Text>
                    <Text className="station-contact-label">Station Contact</Text>
                    <Tag color="orange" className="contact-tag">
                      {workDetail.stationContact}
                    </Tag>
                  </div>
                  
                  <div className="scheduled-date">
                    <Text strong>Scheduled date:</Text>
                    <Text>{workDetail.scheduledDate}</Text>
                  </div>
                  
                  <div className="sla-details">
                    <Text strong>SLA details:</Text>
                    <Text>{workDetail.slaDetails}</Text>
                  </div>
                </div>
              </div>
            </Card>

            {/* Checklist Section */}
            <Card className="checklist-card" title="Checklist">
              <div className="checklist-header">
                <Text strong>Description</Text>
              </div>
              <div className="checklist-items">
                {checklistItems.map((item) => (
                  <div key={item.id} className="checklist-item">
                    <Checkbox
                      checked={item.checked}
                      onChange={(e) => handleChecklistChange(item.id, e.target.checked)}
                    />
                    <Text className="checklist-text">{item.description}</Text>
                    <Button
                      type="text"
                      size="small"
                      icon={<DeleteOutlined />}
                      onClick={() => handleDeleteChecklistItem(item.id)}
                      className="delete-button"
                    />
                  </div>
                ))}
              </div>
            </Card>

            {/* Linked Works & Comments Section */}
            <Row gutter={[24, 24]}>
              <Col xs={24} lg={12}>
                <Card 
                  className="linked-works-card" 
                  title="Linked works"
                  extra={<Button type="primary" size="small" icon={<PlusOutlined />}>Add Work</Button>}
                >
                  <div className="linked-works-table">
                    <div className="table-header">
                      <Text strong>Task name</Text>
                      <Text strong>Completion Percent</Text>
                      <Text strong>Team</Text>
                      <Text strong>Scheduled Date</Text>
                      <Text strong>Status</Text>
                      <Text strong>View</Text>
                    </div>
                    <div className="no-data">
                      <HomeOutlined />
                      <Text>No data</Text>
                    </div>
                  </div>
                </Card>
              </Col>
              
              <Col xs={24} lg={12}>
                <Card className="comments-card" title="Comments & Activities">
                  <div className="comment-input">
                    <TextArea
                      placeholder="Write a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      rows={3}
                    />
                    <div className="comment-actions">
                      <Button icon={<UploadOutlined />}>Attach</Button>
                      <Button type="primary" onClick={handleSubmitComment}>
                        Submit
                      </Button>
                    </div>
                  </div>
                  
                  <Divider />
                  
                  <div className="comments-list">
                    {workDetail.comments.map((comment) => (
                      <div key={comment.id} className="comment-item">
                        <Avatar className="comment-avatar">
                          {comment.authorInitial}
                        </Avatar>
                        <div className="comment-content">
                          <div className="comment-header">
                            <Text strong>{comment.author}</Text>
                            <Text type="secondary">{comment.timestamp}</Text>
                          </div>
                          <Text>{comment.content}</Text>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </Col>
            </Row>
          </Col>

          {/* Right Column - Attachments */}
          <Col xs={24} lg={8}>
            <Card className="attachments-card" title="Attachments">
              <Upload.Dragger
                name="file"
                multiple
                action="/api/upload"
                onChange={handleUpload}
                className="upload-area"
              >
                <p className="ant-upload-drag-icon">
                  <UploadOutlined />
                </p>
                <p className="ant-upload-text">Click on this area to upload</p>
              </Upload.Dragger>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default WorkDetail;
