import React, { useState } from 'react';
import { Modal, Button, Tag, Avatar, Tabs, Input, Select, DatePicker, Row, Col, Space } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperclip, faCheck, faInfoCircle } from '@fortawesome/free-solid-svg-icons';
import dayjs from 'dayjs';
import './WorkDetailsModal.css';
import type { ServiceWork } from '../../pages/WorkManagement/WorkManagementPage';

const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;

interface WorkDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  work: ServiceWork | null;
}

const WorkDetailsModal: React.FC<WorkDetailsModalProps> = ({ isOpen, onClose, work }) => {
  const [activeTab, setActiveTab] = useState('comments');
  const [commentText, setCommentText] = useState('');

  if (!work) return null;

  const mockComments = [
    {
      id: 1,
      author: 'TIM JERRY',
      initials: 'TJ',
      color: '#10b981', // green
      time: 'Just now',
      action: 'added a comment',
      text: 'Charger software updating complete! @Tim go ahead with data validation'
    },
    {
      id: 2,
      author: 'RAHUL KANNAPAN',
      initials: 'RK',
      color: '#10b981',
      time: '7 days ago',
      action: 'added a comment',
      text: 'Charger software updating complete!'
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'high': return 'red';
      case 'medium': return 'orange';
      case 'low': return 'green';
      default: return 'blue';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'success';
      case 'in-progress': return 'processing';
      case 'not-started': return 'default';
      case 'delayed': return 'error';
      default: return 'default';
    }
  };

  const headerTitle = (
    <div className="work-details-header">
      <div className="work-details-title-area">
        <h2 className="work-details-title">{work.title}</h2>
        <Button type="text" icon={<FontAwesomeIcon icon={faPaperclip} />} />
        <Tag color="blue" style={{ textTransform: 'uppercase' }}>
          {work.priority}
        </Tag>
      </div>
      <div className="work-details-actions">
        <Tag color="default" style={{ borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '4px' }}>
          FC <FontAwesomeIcon icon={faInfoCircle} style={{ fontSize: '10px' }} />
        </Tag>
      </div>
    </div>
  );

  return (
    <Modal
      title={headerTitle}
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={1300}
      destroyOnHidden
      className="work-details-modal"
      closeIcon={null} // we'll use default or custom positioning if needed, relying on Ant's default for now
    >
      <div className="work-details-layout">
        {/* Left Pane - Forms/Checklists */}
        <div className="work-details-left-pane">
          {/* Title / Name */}
          <div className="checklist-field-box">
            <div className="checklist-field-header">
              <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '1px solid #d9d9d9' }} />
              <div className="checklist-field-label">
                Title / Name <span style={{ color: '#ff4d4f' }}>*</span>
              </div>
              <Select defaultValue="Text" size="small" style={{ width: 100, marginLeft: '8px' }}>
                <Option value="Text">Text</Option>
              </Select>
            </div>
            <div className="checklist-field-content">
              <Input defaultValue={work.title} placeholder="Enter name" />
              <Button type="link" style={{ padding: 0, marginTop: '8px', color: '#e23151' }}>+ Add Another</Button>
            </div>
          </div>

          {/* Description */}
          <div className="checklist-field-box">
            <div className="checklist-field-header">
              <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '1px solid #d9d9d9' }} />
              <div className="checklist-field-label">Description</div>
              <Select defaultValue="Long Text" size="small" style={{ width: 120, marginLeft: '8px' }}>
                <Option value="Long Text">Long Text</Option>
              </Select>
            </div>
            <div className="checklist-field-content">
              <TextArea defaultValue={work.description} rows={3} placeholder="Add description" />
            </div>
          </div>

          {/* Quantity / Count (Mock) */}
          <div className="checklist-field-box">
            <div className="checklist-field-header">
              <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '1px solid #d9d9d9' }} />
              <div className="checklist-field-label">Quantity / Count</div>
              <Select defaultValue="Number" size="small" style={{ width: 100, marginLeft: '8px' }}>
                <Option value="Number">Number</Option>
              </Select>
            </div>
            <div className="checklist-field-content">
              <Input type="number" defaultValue={1} placeholder="Enter number" />
              <Button type="link" style={{ padding: 0, marginTop: '8px', color: '#e23151' }}>+ Add Another</Button>
            </div>
          </div>

          {/* Target Date */}
          <div className="checklist-field-box">
            <div className="checklist-field-header">
              <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '1px solid #d9d9d9' }} />
              <div className="checklist-field-label">Target Date</div>
              <Select defaultValue="Date" size="small" style={{ width: 100, marginLeft: '8px' }}>
                <Option value="Date">Date</Option>
              </Select>
            </div>
            <div className="checklist-field-content">
              <DatePicker style={{ width: '100%' }} defaultValue={dayjs(work.scheduledDate, 'DD MMM YYYY')} />
              <Button type="link" style={{ padding: 0, marginTop: '8px', color: '#e23151' }}>+ Add Another</Button>
            </div>
          </div>

          {/* Status */}
          <div className="checklist-field-box" style={{ backgroundColor: '#f6ffed', borderColor: '#b7eb8f' }}>
            <div className="checklist-field-header">
              <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#52c41a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faCheck} style={{ color: 'white', fontSize: '10px' }} />
              </div>
              <div className="checklist-field-label">
                Status <span style={{ color: '#ff4d4f' }}>*</span>
              </div>
              <Select defaultValue="Dropdown" size="small" style={{ width: 100, marginLeft: '8px' }}>
                <Option value="Dropdown">Dropdown</Option>
              </Select>
            </div>
            <div className="checklist-field-content">
              <span style={{ color: '#52c41a', fontWeight: 500, textTransform: 'capitalize' }}>
                {work.status.replace('-', ' ')}
              </span>
            </div>
          </div>

          {/* Priority */}
          <div className="checklist-field-box" style={{ backgroundColor: '#f6ffed', borderColor: '#b7eb8f' }}>
            <div className="checklist-field-header">
              <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#52c41a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faCheck} style={{ color: 'white', fontSize: '10px' }} />
              </div>
              <div className="checklist-field-label">Priority</div>
              <Select defaultValue="Dropdown" size="small" style={{ width: 100, marginLeft: '8px' }}>
                <Option value="Dropdown">Dropdown</Option>
              </Select>
            </div>
            <div className="checklist-field-content">
              <span style={{ color: '#52c41a', fontWeight: 500, textTransform: 'capitalize' }}>
                {work.priority}
              </span>
            </div>
          </div>

          {/* Add Checklist Item */}
          <Button type="dashed" block style={{ marginTop: '16px' }}>
            + Add Checklist Item
          </Button>
        </div>

        {/* Right Pane - Activity & Details */}
        <div className="work-details-right-pane">
          <div className="right-pane-tabs">
            <Tabs activeKey={activeTab} onChange={setActiveTab}>
              <TabPane tab="All (2)" key="all" />
              <TabPane tab="Comments (2)" key="comments" />
              <TabPane tab="Details" key="details" />
            </Tabs>
          </div>
          
          <div className="right-pane-content">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
              <Select defaultValue="sort" size="small" style={{ width: 80 }} bordered={false}>
                <Option value="sort">Sort</Option>
              </Select>
            </div>
            
            <div className="activity-feed">
              {mockComments.map(comment => (
                <div key={comment.id} className="activity-item">
                  <Avatar style={{ backgroundColor: comment.color, flexShrink: 0 }}>
                    {comment.initials}
                  </Avatar>
                  <div className="activity-item-content">
                    <div className="activity-item-header">
                      <div>
                        <span className="activity-item-name">{comment.author}</span>
                        <span style={{ color: '#6b7280', fontSize: '13px', marginLeft: '6px' }}>{comment.action}</span>
                      </div>
                      <span className="activity-item-time">{comment.time}</span>
                    </div>
                    <div className="activity-item-text">
                      {comment.text}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="right-pane-footer">
            <div className="comment-input-area">
              <Avatar style={{ backgroundColor: '#1890ff', position: 'absolute', left: 0, top: 0, zIndex: 1, width: 32, height: 32 }}>
                TIM
              </Avatar>
              <Input 
                placeholder="Add a comment..." 
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                style={{ paddingLeft: '44px' }}
                suffix={<FontAwesomeIcon icon={faPaperclip} style={{ color: '#bfbfbf', cursor: 'pointer' }} />}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="work-details-footer">
        <Button onClick={onClose}>Cancel</Button>
        <Button type="primary" style={{ backgroundColor: '#e23151', borderColor: '#e23151' }}>
          Move to Review
        </Button>
      </div>
    </Modal>
  );
};

export default WorkDetailsModal;
