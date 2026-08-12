import React, { useEffect, useState } from 'react';
import {
  Row,
  Col,
  Typography,
  Button,
  Breadcrumb,
  Tag,
  Avatar,
  Tooltip,
  Dropdown,
  message,
  Input,
  Upload,
  Select,
  Collapse,
  Empty,
  Card,
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUpload, faCircleInfo, faCaretDown } from '@fortawesome/free-solid-svg-icons';
import { EditOutlined, InfoCircleOutlined, UploadOutlined, CaretDownFilled } from '@ant-design/icons';
import { colors } from '../../styles/theme';
import {
  getChecklistGroupsForWorkTemplate,
  WorkChecklistGroup,
  WorkChecklistItem,
} from '../../utils/templateChecklistGroups';
import WorkChecklistTaskItem from '../../components/WorkChecklistTaskItem/WorkChecklistTaskItem';
import { WorkDetailsData } from './WorkDetailsPage';
import '../TemplateBuilder/TemplateBuilderPage.css';
import './WorkDetailsPage.css';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const { Panel } = Collapse;

export interface WorkDetailsContentProps {
  initialWorkData: WorkDetailsData;
  showBreadcrumb?: boolean;
  onBack?: () => void;
}

const WorkDetailsContent: React.FC<WorkDetailsContentProps> = ({
  initialWorkData,
  showBreadcrumb = false,
  onBack,
}) => {
  const [workData, setWorkData] = useState<WorkDetailsData>(initialWorkData);
  const [newComment, setNewComment] = useState('');
  const [checklistGroups, setChecklistGroups] = useState<WorkChecklistGroup[]>(() =>
    getChecklistGroupsForWorkTemplate(
      initialWorkData.template,
      initialWorkData.checklist,
      initialWorkData.checklistGroups
    )
  );
  const [expandedGroupKeys, setExpandedGroupKeys] = useState<string[]>(() =>
    getChecklistGroupsForWorkTemplate(
      initialWorkData.template,
      initialWorkData.checklist,
      initialWorkData.checklistGroups
    ).map((group) => group.id)
  );

  useEffect(() => {
    setWorkData(initialWorkData);
    setNewComment('');
    const groups = getChecklistGroupsForWorkTemplate(
      initialWorkData.template,
      initialWorkData.checklist,
      initialWorkData.checklistGroups
    );
    setChecklistGroups(groups);
    setExpandedGroupKeys(groups.map((group) => group.id));
  }, [initialWorkData]);

  const updateChecklistItem = (
    groupId: string,
    itemId: string,
    updates: Partial<WorkChecklistItem>
  ) => {
    setChecklistGroups((prev) =>
      prev.map((group) =>
        group.id === groupId
          ? {
              ...group,
              items: group.items.map((item) =>
                item.id === itemId ? { ...item, ...updates } : item
              ),
            }
          : group
      )
    );
  };

  const handleChecklistChange = (groupId: string, itemId: string, checked: boolean) => {
    updateChecklistItem(groupId, itemId, { checked });
  };

  const handleChecklistValueChange = (groupId: string, itemId: string, value: unknown) => {
    updateChecklistItem(groupId, itemId, { value });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'unassigned':
        return '#d9d9d9';
      case 'assigned':
        return '#faad14';
      case 'working':
        return '#1890ff';
      case 'completed':
        return '#52c41a';
      case 'approved':
        return '#52c41a';
      default:
        return '#d9d9d9';
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'unassigned':
        return '#f5f5f5';
      case 'assigned':
        return '#fff7e6';
      case 'working':
        return '#e6f7ff';
      case 'completed':
        return '#f6ffed';
      case 'approved':
        return '#f6ffed';
      default:
        return '#f5f5f5';
    }
  };

  const handleAddComment = () => {
    if (newComment.trim()) {
      setWorkData((prev) => ({
        ...prev,
        activities: [
          ...(prev.activities || []),
          {
            id: Date.now().toString(),
            type: 'comment_added',
            description: newComment,
            user: 'Current User',
            timestamp: new Date().toISOString(),
          },
        ],
      }));
      setNewComment('');
      message.success('Comment added');
    }
  };

  const handleUpload = (info: { file: { status?: string; name: string } }) => {
    if (info.file.status === 'done') {
      message.success(`${info.file.name} file uploaded successfully`);
    } else if (info.file.status === 'error') {
      message.error(`${info.file.name} file upload failed.`);
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const then = new Date(timestamp);
    const diffMs = now.getTime() - then.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays > 0) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    if (diffHours > 0) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  const baseMenuItems = [
    { key: 'Assigned', label: 'Assigned' },
    {
      key: 'Working',
      label: (
        <Tooltip title="You are not at or near the location coordinates of this work." placement="left">
          <div style={{ color: '#bfbfbf', cursor: 'not-allowed' }}>Working</div>
        </Tooltip>
      ),
    },
    { key: 'Completed', label: 'Completed' },
  ];

  const statusMenuItems =
    workData.status === 'Unassigned'
      ? [{ key: 'Unassigned', label: 'Unassigned' }, ...baseMenuItems]
      : baseMenuItems;

  const scheduledDateDisplay = workData.scheduledDate
    ? `${dayjs(workData.scheduledDate).format('DD MMM YYYY').toUpperCase()} - ${dayjs(workData.scheduledDate).add(1, 'day').format('DD MMM YYYY').toUpperCase()}`
    : '-';

  return (
    <>
      <div className="wd-header">
        {showBreadcrumb && onBack && (
          <Breadcrumb
            items={[
              {
                title: (
                  <Button
                    type="text"
                    onClick={onBack}
                    style={{ padding: 0, height: 'auto', color: '#666666' }}
                  >
                    Work-Management
                  </Button>
                ),
              },
              { title: workData.workId },
            ]}
            style={{ marginBottom: 12, color: '#666666' }}
          />
        )}

        <div className="wd-title-section">
          <div className="wd-title-left">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Title level={3} style={{ margin: 0, fontWeight: 600, color: '#262626' }}>
                {workData.title}
              </Title>
              <EditOutlined style={{ fontSize: 16, color: '#8c8c8c', cursor: 'pointer' }} />
            </div>
            <Text style={{ fontSize: 12, color: '#8c8c8c', fontWeight: 500 }}>{workData.workId}</Text>
          </div>
          <div className="wd-title-right">
            <Tooltip title="Work Details">
              <Button
                type="text"
                icon={<FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 16 }} />}
                className="wd-icon-btn"
              />
            </Tooltip>
            <Dropdown
              menu={{
                items: statusMenuItems,
                onClick: ({ key }) => {
                  if (key === 'Working') {
                    return;
                  }
                  setWorkData((prev) => ({ ...prev, status: key as WorkDetailsData['status'] }));
                  message.success(`Status changed to ${key}`);
                },
              }}
            >
              <Button
                style={{
                  backgroundColor: colors.primary.main,
                  color: '#fff',
                  border: 'none',
                  fontWeight: 500,
                  height: 36,
                  borderRadius: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                Change Status <CaretDownFilled style={{ fontSize: 12, marginLeft: 2 }} />
              </Button>
            </Dropdown>
          </div>
        </div>

        <div className="wd-meta-bar">
          <div className="wd-meta-item">
            <Text className="wd-meta-label">Status:</Text>
            <Tag
              style={{
                backgroundColor: getStatusBgColor(workData.status),
                color: getStatusColor(workData.status),
                border: `1px solid ${getStatusColor(workData.status)}`,
                borderRadius: 4,
                fontWeight: 500,
                fontSize: 11,
                padding: '0 6px',
              }}
            >
              {workData.status}
            </Tag>
          </div>
          <div className="wd-meta-item">
            <Text className="wd-meta-label">SLA:</Text>
            <Text className="wd-meta-value">{workData.sla || 'NA'}</Text>
          </div>
          <div className="wd-meta-item">
            <Text className="wd-meta-label">Work age:</Text>
            <Text className="wd-meta-value">{workData.workAge || '1 day'}</Text>
            <Tooltip title="Time since work was created">
              <InfoCircleOutlined style={{ fontSize: 12, color: '#8c8c8c', cursor: 'pointer' }} />
            </Tooltip>
          </div>
          <div className="wd-meta-item">
            <Text className="wd-meta-label">Created by:</Text>
            <Text className="wd-meta-value" style={{ color: colors.primary.main }}>
              {workData.createdBy || 'Admin'}
            </Text>
          </div>
          <div className="wd-meta-item">
            <Text className="wd-meta-label">Assigned by:</Text>
            <Text className="wd-meta-value" style={{ color: colors.primary.main }}>
              {workData.assignedBy || 'Admin'}
            </Text>
          </div>
          <div className="wd-meta-item">
            <Text className="wd-meta-label">Owner:</Text>
            <Select
              defaultValue={workData.owner || 'Andrew'}
              size="small"
              style={{ minWidth: 120 }}
              variant="borderless"
            >
              <Option value="Andrew">Andrew</Option>
              <Option value="Rajesh P N">Rajesh P N</Option>
              <Option value="Sivaselvan R">Sivaselvan R</Option>
            </Select>
          </div>
          <div className="wd-meta-item">
            <Text className="wd-meta-label">Members:</Text>
            <Select
              mode="multiple"
              defaultValue={workData.members || ['Ben']}
              size="small"
              style={{ minWidth: 140 }}
              variant="borderless"
            >
              <Option value="Ben">Ben</Option>
              <Option value="Andrew">Andrew</Option>
              <Option value="Sarah">Sarah</Option>
              <Option value="John">John</Option>
            </Select>
          </div>
        </div>
      </div>

      <div className="wd-content">
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={16}>
            <div className="wd-card">
              <div className="wd-card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <Text className="wd-field-label">Description</Text>
                    <div style={{ marginTop: 4 }}>
                      <Text style={{ fontSize: 13 }}>{workData.description}</Text>
                    </div>
                  </div>
                  <Button
                    type="text"
                    icon={<EditOutlined style={{ fontSize: 14, color: '#8c8c8c' }} />}
                    style={{ padding: 4, height: 'auto' }}
                  />
                </div>

                <div className="wd-station-details">
                  <div className="wd-station-row">
                    <Text className="wd-field-label">Charge Station Name</Text>
                    <Text style={{ fontSize: 13, fontWeight: 500 }}>
                      {workData.stationName || workData.location}
                    </Text>
                  </div>

                  <div className="wd-station-row">
                    <Text className="wd-field-label">Charge Point</Text>
                    <Text style={{ fontSize: 13, fontWeight: 500 }}>{workData.chargePoint || '-'}</Text>
                  </div>

                  <div className="wd-station-row">
                    <Text className="wd-field-label">Station Contact</Text>
                    <div style={{ marginTop: 2 }}>
                      <Tag color="orange" style={{ borderRadius: 3, fontSize: 11, padding: '0 6px' }}>
                        {workData.stationContact || 'Not Available'}
                      </Tag>
                    </div>
                  </div>

                  <div className="wd-station-row">
                    <Text className="wd-field-label">Scheduled date</Text>
                    <Text style={{ fontSize: 13, fontWeight: 500 }}>{scheduledDateDisplay}</Text>
                  </div>

                  <div className="wd-station-row">
                    <Text className="wd-field-label">SLA details</Text>
                    <Text style={{ fontSize: 13, fontWeight: 500 }}>{workData.slaDetails || 'N/A'}</Text>
                  </div>
                </div>
              </div>
            </div>
          </Col>

          <Col xs={24} lg={8}>
            <div className="wd-card">
              <div className="wd-card-header">
                <Text style={{ fontSize: 14, fontWeight: 600 }}>Attachments</Text>
              </div>
              <div className="wd-card-body">
                <Upload.Dragger
                  name="file"
                  multiple
                  action="https://run.mocky.io/v3/435e224c-44fb-4773-9faf-380c5e6a2188"
                  onChange={handleUpload}
                  style={{ background: '#fafafa', borderColor: '#d9d9d9' }}
                >
                  <p className="ant-upload-drag-icon">
                    <UploadOutlined style={{ color: '#52c41a' }} />
                  </p>
                  <p className="ant-upload-text" style={{ fontSize: 13, color: '#8c8c8c' }}>
                    Click on this area to upload
                  </p>
                </Upload.Dragger>
              </div>
            </div>
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col span={24}>
            <div className="wd-card">
              <div className="wd-card-header">
                <Text style={{ fontSize: 15, fontWeight: 600, color: '#262626' }}>Tasks</Text>
              </div>
              <div className="wd-card-body wd-tasks-template-shell">
                {checklistGroups.length > 0 ? (
                  <div className="template-builder-page">
                    <div className="checklist-groups">
                      {checklistGroups.map((group) => (
                        <Collapse
                          key={group.id}
                          ghost
                          className="checklist-collapse"
                          activeKey={expandedGroupKeys.includes(group.id) ? [group.id] : []}
                          onChange={(keys) => {
                            const nextKeys = Array.isArray(keys) ? keys : [keys];
                            setExpandedGroupKeys((prev) => {
                              const withoutCurrent = prev.filter((key) => key !== group.id);
                              return nextKeys.includes(group.id)
                                ? [...withoutCurrent, group.id]
                                : withoutCurrent;
                            });
                          }}
                          expandIconPosition="end"
                          expandIcon={({ isActive }) => (
                            <FontAwesomeIcon
                              icon={faCaretDown}
                              style={{
                                transform: isActive ? 'rotate(180deg)' : 'rotate(0deg)',
                                transition: 'transform 0.3s',
                                fontSize: '12px',
                              }}
                            />
                          )}
                        >
                          <Panel
                            key={group.id}
                            className="checklist-panel"
                            header={
                              <div className="checklist-header-wrapper" style={{ width: '100%' }}>
                                <div>
                                  <div style={{ fontSize: '14px', fontWeight: 500, padding: '4px 0' }}>
                                    {group.title}
                                  </div>
                                  {group.stageLabel && (
                                    <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                                      {group.stageLabel}
                                    </Text>
                                  )}
                                </div>
                              </div>
                            }
                          >
                            <Card className="checklist-card" bodyStyle={{ padding: '10px' }}>
                              <div className="checklist-tasks-container">
                                {group.items.map((item) => (
                                  <WorkChecklistTaskItem
                                    key={item.id}
                                    item={item}
                                    onCheckedChange={(checked) =>
                                      handleChecklistChange(group.id, item.id, checked)
                                    }
                                    onValueChange={(value) =>
                                      handleChecklistValueChange(group.id, item.id, value)
                                    }
                                  />
                                ))}
                              </div>
                            </Card>
                          </Panel>
                        </Collapse>
                      ))}
                    </div>
                  </div>
                ) : (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="No data"
                    style={{ padding: '32px 0' }}
                  />
                )}
              </div>
            </div>
          </Col>
        </Row>

        <div className="wd-card" style={{ marginTop: 16 }}>
          <Collapse
            defaultActiveKey={['comments']}
            ghost
            expandIconPosition="start"
            style={{ background: 'transparent' }}
          >
            <Panel
              header={
                <Text style={{ fontSize: 14, fontWeight: 600, color: '#262626' }}>
                  Comments & Activities
                </Text>
              }
              key="comments"
              style={{ border: 'none' }}
            >
              <div style={{ marginBottom: 12 }}>
                <TextArea
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={3}
                  style={{ borderRadius: 6, border: '1px solid #e8e8e8', resize: 'vertical' }}
                />
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    marginTop: 8,
                    gap: 8,
                  }}
                >
                  <Button
                    icon={<FontAwesomeIcon icon={faUpload} style={{ fontSize: 12 }} />}
                    style={{ borderRadius: 4 }}
                  >
                    Attach
                  </Button>
                  <Button
                    type="primary"
                    onClick={handleAddComment}
                    disabled={!newComment.trim()}
                    style={{
                      backgroundColor: colors.primary.main,
                      border: 'none',
                      borderRadius: 4,
                      fontWeight: 500,
                    }}
                  >
                    Submit
                  </Button>
                </div>
                <Text
                  type="secondary"
                  style={{ fontSize: 11, display: 'block', textAlign: 'right', marginTop: 4 }}
                >
                  Max 10 files · Total size limit: 250MB
                </Text>
              </div>

              <div className="wd-activity-feed">
                {(workData.activities || []).map((activity) => (
                  <div key={activity.id} className="wd-activity-item">
                    <Avatar
                      size={32}
                      style={{
                        backgroundColor: '#f0f0f0',
                        color: '#8c8c8c',
                        fontSize: 12,
                        fontWeight: 600,
                        flexShrink: 0,
                      }}
                    >
                      {activity.user.charAt(0).toUpperCase()}
                    </Avatar>
                    <div style={{ flex: 1 }}>
                      <Text style={{ fontWeight: 600, fontSize: 13 }}>{activity.user}</Text>
                      <div>
                        <Text style={{ fontSize: 13 }}>{activity.description}</Text>
                      </div>
                      <Text type="secondary" style={{ fontSize: 11 }}>
                        {formatTimeAgo(activity.timestamp)}
                      </Text>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          </Collapse>
        </div>
      </div>
    </>
  );
};

export default WorkDetailsContent;
