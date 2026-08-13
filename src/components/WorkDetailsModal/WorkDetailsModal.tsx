import React, { useEffect, useState } from 'react';
import {
  Modal,
  Button,
  Tag,
  Avatar,
  Input,
  Select,
  Upload,
  Empty,
  Tooltip,
  message
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperclip, faUpload, faCircleInfo } from '@fortawesome/free-solid-svg-icons';
import { InboxOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import './WorkDetailsModal.css';
import '../../pages/TemplateBuilder/TemplateBuilderPage.css';
import type { ServiceWork } from '../../pages/WorkManagement/WorkManagementPage';
import { DEFAULT_WORK_TEMPLATE, getTemplateTasks } from '../../data/mockTemplateData';
import WorkChecklistTaskItem from '../WorkChecklistTaskItem/WorkChecklistTaskItem';
import { WorkChecklistItem } from '../../utils/templateChecklistGroups';

const { TextArea } = Input;
const { Dragger } = Upload;
const { Option } = Select;

interface WorkDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  work: ServiceWork | null;
}

interface CommentItem {
  id: number;
  author: string;
  initials: string;
  color: string;
  time: string;
  text: string;
}

const OWNER_OPTIONS = ['Andrew', 'Rajesh P N', 'Sivaselvan R', 'John Smith', 'Sarah Johnson'];
const MEMBER_OPTIONS = ['Ben', 'Andrew', 'Sarah', 'John', 'Mike Wilson', 'Emily Davis'];

const stageToDisplayStatus = (stage: ServiceWork['stage']): string => {
  switch (stage) {
    case 'unassigned':
      return 'Unassigned';
    case 'assigned':
      return 'Assigned';
    case 'working':
      return 'Working';
    case 'in-review':
      return 'Under Review';
    case 'completed':
      return 'Completed';
    default:
      return 'Assigned';
  }
};

const getStatusColors = (status: string) => {
  switch (status.toLowerCase()) {
    case 'unassigned':
      return { bg: '#f5f5f5', color: '#8c8c8c', border: '#d9d9d9' };
    case 'assigned':
      return { bg: '#fff1f0', color: '#e23151', border: '#ffa39e' };
    case 'working':
      return { bg: '#e6f7ff', color: '#1890ff', border: '#91d5ff' };
    case 'under review':
      return { bg: '#fff7e6', color: '#fa8c16', border: '#ffd591' };
    case 'completed':
      return { bg: '#f6ffed', color: '#52c41a', border: '#b7eb8f' };
    default:
      return { bg: '#fff1f0', color: '#e23151', border: '#ffa39e' };
  }
};

const calculateWorkAge = (createdDate?: string) => {
  if (!createdDate) return '1 day';
  const days = Math.max(dayjs().diff(dayjs(createdDate), 'day'), 0);
  if (days === 0) return 'Today';
  if (days === 1) return '1 day';
  return `${days} days`;
};

const toChecklistItems = (): WorkChecklistItem[] =>
  getTemplateTasks(DEFAULT_WORK_TEMPLATE).map((task) => ({
    id: task.id,
    description: task.description,
    dataType: task.dataType,
    required: task.required,
    options: task.options,
    checked: false,
    completed: false,
    value: undefined
  }));

const WorkDetailsModal: React.FC<WorkDetailsModalProps> = ({ isOpen, onClose, work }) => {
  const [activeTab, setActiveTab] = useState<'attachments' | 'comments'>('comments');
  const [commentText, setCommentText] = useState('');
  const [owner, setOwner] = useState('Andrew');
  const [members, setMembers] = useState<string[]>(['Ben']);
  const [tasks, setTasks] = useState<WorkChecklistItem[]>(toChecklistItems);
  const [comments, setComments] = useState<CommentItem[]>([
    {
      id: 1,
      author: 'TIM JERRY',
      initials: 'TJ',
      color: '#10b981',
      time: 'Just now',
      text: 'Charger software updating complete! @Tim go ahead with data validation'
    },
    {
      id: 2,
      author: 'RAHUL KANNAPAN',
      initials: 'RK',
      color: '#10b981',
      time: '7 days ago',
      text: 'Charger software updating complete!'
    }
  ]);

  useEffect(() => {
    if (isOpen && work) {
      setTasks(toChecklistItems());
      setCommentText('');
      setActiveTab('comments');
      setOwner(work.owner || work.assignee || work.lead || 'Andrew');
      setMembers(work.members?.length ? work.members : ['Ben']);
    }
  }, [isOpen, work]);

  if (!work) return null;

  const displayStatus = stageToDisplayStatus(work.stage);
  const statusColors = getStatusColors(displayStatus);
  const workAge = calculateWorkAge(work.createdDate || work.createdAt);
  const createdBy = work.createdBy || 'Rone_Zeon';
  const assignedBy = work.assignedBy || 'Rone_Zeon';

  const handleCheckedChange = (itemId: string, checked: boolean) => {
    setTasks((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, checked, completed: checked } : item))
    );
  };

  const handleValueChange = (itemId: string, value: unknown) => {
    setTasks((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, value } : item))
    );
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    setComments((prev) => [
      {
        id: Date.now(),
        author: 'TIM JERRY',
        initials: 'TJ',
        color: '#0052cc',
        time: 'Just now',
        text: commentText.trim()
      },
      ...prev
    ]);
    setCommentText('');
    message.success('Comment added');
  };

  const headerTitle = (
    <div className="work-details-header">
      <div className="work-details-title-area">
        <h2 className="work-details-title">{work.title}</h2>
        <Tooltip title="Attachments">
          <Button
            type="text"
            icon={<FontAwesomeIcon icon={faPaperclip} />}
            onClick={() => setActiveTab('attachments')}
            className="work-details-icon-btn"
          />
        </Tooltip>
        <Tag
          color={
            work.priority === 'urgent'
              ? 'red'
              : work.priority === 'high'
                ? 'orange'
                : work.priority === 'medium'
                  ? 'blue'
                  : 'green'
          }
        >
          {work.priority?.toUpperCase() || 'MEDIUM'}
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
      width={1100}
      destroyOnHidden
      className="work-details-modal"
      style={{ top: 24 }}
      styles={{ body: { padding: 0, maxHeight: '78vh', overflow: 'hidden' } }}
    >
      <div className="work-details-meta-bar">
        <div className="work-details-meta-item">
          <span className="work-details-meta-label">Status:</span>
          <Tag
            style={{
              backgroundColor: statusColors.bg,
              color: statusColors.color,
              border: `1px solid ${statusColors.border}`,
              borderRadius: 4,
              fontWeight: 500,
              fontSize: 12,
              margin: 0,
              padding: '0 8px',
              lineHeight: '22px'
            }}
          >
            {displayStatus}
          </Tag>
        </div>

        <div className="work-details-meta-item">
          <span className="work-details-meta-label">SLA:</span>
          <span className="work-details-meta-value">NA</span>
        </div>

        <div className="work-details-meta-item">
          <span className="work-details-meta-label">
            Work age:
            <Tooltip title="Time since work was created">
              <FontAwesomeIcon icon={faCircleInfo} className="work-details-meta-info" />
            </Tooltip>
          </span>
          <span className="work-details-meta-value">{workAge}</span>
        </div>

        <div className="work-details-meta-item">
          <span className="work-details-meta-label">Created by:</span>
          <span className="work-details-meta-value work-details-meta-link">{createdBy}</span>
        </div>

        <div className="work-details-meta-item">
          <span className="work-details-meta-label">Assigned by:</span>
          <span className="work-details-meta-value work-details-meta-link">{assignedBy}</span>
        </div>

        <div className="work-details-meta-item">
          <span className="work-details-meta-label">Owner:</span>
          <Select
            size="small"
            value={owner}
            onChange={setOwner}
            className="work-details-meta-select"
            style={{ minWidth: 120 }}
          >
            {OWNER_OPTIONS.map((name) => (
              <Option key={name} value={name}>
                {name}
              </Option>
            ))}
          </Select>
        </div>

        <div className="work-details-meta-item work-details-meta-item--members">
          <span className="work-details-meta-label">Members:</span>
          <Select
            mode="multiple"
            size="small"
            value={members}
            onChange={setMembers}
            className="work-details-meta-select work-details-meta-members"
            style={{ minWidth: 140 }}
            maxTagCount="responsive"
          >
            {MEMBER_OPTIONS.map((name) => (
              <Option key={name} value={name}>
                {name}
              </Option>
            ))}
          </Select>
        </div>
      </div>

      <div className="work-details-layout">
        <div className="work-details-left-pane">
          <div className="work-details-template-meta">
            <span className="work-details-template-label">Template</span>
            <span className="work-details-template-name">{DEFAULT_WORK_TEMPLATE.templateTitle}</span>
          </div>

          <div className="work-details-tasks-shell template-builder-page">
            {tasks.length === 0 ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No tasks configured for this template"
              />
            ) : (
              <div className="checklist-tasks-container">
                {tasks.map((item) => (
                  <div key={item.id} className="work-details-task-card">
                    <WorkChecklistTaskItem
                      item={item}
                      onCheckedChange={(checked) => handleCheckedChange(item.id, checked)}
                      onValueChange={(value) => handleValueChange(item.id, value)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="work-details-right-pane">
          <div className="right-pane-tabs">
            <button
              type="button"
              className={`right-pane-tab ${activeTab === 'attachments' ? 'active' : ''}`}
              onClick={() => setActiveTab('attachments')}
            >
              Attachments
            </button>
            <button
              type="button"
              className={`right-pane-tab ${activeTab === 'comments' ? 'active' : ''}`}
              onClick={() => setActiveTab('comments')}
            >
              Comments ({comments.length})
            </button>
          </div>

          <div className="right-pane-content">
            {activeTab === 'attachments' && (
              <div className="attachments-panel">
                <Dragger
                  name="file"
                  multiple
                  showUploadList
                  beforeUpload={() => false}
                  className="attachments-dragger"
                >
                  <p className="ant-upload-drag-icon">
                    <InboxOutlined />
                  </p>
                  <p className="ant-upload-text">Click or drag files to upload</p>
                  <p className="ant-upload-hint">Images, docs, pdf — max 10 files</p>
                </Dragger>
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No attachments yet"
                  style={{ marginTop: 24 }}
                />
              </div>
            )}

            {activeTab === 'comments' && (
              <div className="activity-feed">
                {comments.length === 0 ? (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="No comments yet"
                  />
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="activity-item">
                      <Avatar style={{ backgroundColor: comment.color, flexShrink: 0 }} size={32}>
                        {comment.initials}
                      </Avatar>
                      <div className="activity-item-content">
                        <div className="activity-item-header">
                          <div>
                            <span className="activity-item-name">{comment.author}</span>
                            <span className="activity-item-action">added a comment</span>
                          </div>
                          <span className="activity-item-time">{comment.time}</span>
                        </div>
                        <div className="activity-item-text">{comment.text}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {activeTab === 'comments' && (
            <div className="right-pane-footer">
              <Avatar size={32} style={{ backgroundColor: '#0052cc', flexShrink: 0 }}>
                TIM
              </Avatar>
              <div className="comment-input-wrap">
                <TextArea
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  autoSize={{ minRows: 2, maxRows: 3 }}
                />
                <div className="comment-input-actions">
                  <Button
                    type="text"
                    size="small"
                    icon={<FontAwesomeIcon icon={faUpload} />}
                  />
                  <Button
                    type="primary"
                    size="small"
                    disabled={!commentText.trim()}
                    onClick={handleAddComment}
                    className="comment-submit-btn"
                  >
                    Submit
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="work-details-footer">
        <Button onClick={onClose}>Cancel</Button>
        <Button type="primary" className="move-review-btn">
          Move to Review
        </Button>
      </div>
    </Modal>
  );
};

export default WorkDetailsModal;
