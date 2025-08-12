import React, { useState, useMemo } from 'react';
import { Row, Col, Card, Checkbox, Tag, Space, Typography, Avatar, Tooltip, Button, Badge, message, Progress } from 'antd';
import { UserOutlined, CalendarOutlined, CheckCircleOutlined, CameraOutlined, PaperClipOutlined, CheckCircleTwoTone, CloseCircleTwoTone } from '@ant-design/icons';
import { Task, ProjectStage } from '../ProjectDetail';
import { colors, spacing } from '../../../styles/theme';
import WorklistModal from '../../../components/WorklistModal';
import AttachmentModal from '../../../components/AttachmentModal';
import { mockWorklists, Worklist } from '../data/mockData';

const { Text } = Typography;

interface BoardViewProps {
  tasks: Task[];
  tasksByStage: Record<ProjectStage, Task[]>;
  stageOrder: ProjectStage[];
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  onTaskMove: (taskId: string, newStage: ProjectStage) => void;
}

type TaskStatus = 'unassigned' | 'accepted' | 'working' | 'under-review' | 'completed';

const BoardView: React.FC<BoardViewProps> = ({
  tasks,
  tasksByStage,
  stageOrder,
  stageLabels,
  getStageColor,
  getPriorityColor,
  onTaskUpdate,
  onTaskMove
}) => {

  const [isWorklistModalVisible, setIsWorklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedWorklist, setSelectedWorklist] = useState<Worklist | null>(null);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false);
  const [selectedTaskForAttachments, setSelectedTaskForAttachments] = useState<Task | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [hoveredTaskId, setHoveredTaskId] = useState<string | null>(null);

  // Use the filtered tasks by stage passed from parent
  const filteredTasksByStage = tasksByStage;

  const getTaskStatus = (task: Task): TaskStatus => {
    if (task.completed) return 'completed';
    if (task.stage === 'executive-project') return 'unassigned';
    if (task.stage === 'permitting') return 'accepted';
    if (task.stage === 'installation-planning') return 'working';
    if (task.stage === 'in-installation') return 'under-review';
    if (task.stage === 'operational') return 'completed';
    return 'unassigned';
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#C2C2C2';
      case 'accepted': return '#DAF1D5';
      case 'working': return '#D0E4FF';
      case 'under-review': return '#FAF1CE';
      case 'completed': return '#D0E4FF';
      default: return '#C2C2C2';
    }
  };

  const getStatusTextColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#000000';
      case 'accepted': return '#177A00';
      case 'working': return '#0054C9';
      case 'under-review': return '#866B00';
      case 'completed': return '#0054C9';
      default: return '#000000';
    }
  };

  const handleTaskToggle = (taskId: string, checked: boolean) => {
    onTaskUpdate(taskId, { completed: checked });
  };

  const formatDateRange = (startDate: string, endDate?: string) => {
    const start = new Date(startDate);
    const startDay = start.getDate();
    const startMonth = start.toLocaleDateString('en-US', { month: 'short' });
    const startYear = start.getFullYear().toString().slice(-2);
    
    if (!endDate) {
      return `${startDay} ${startMonth} '${startYear}`;
    }
    
    const end = new Date(endDate);
    const endDay = end.getDate();
    const endMonth = end.toLocaleDateString('en-US', { month: 'short' });
    const endYear = end.getFullYear().toString().slice(-2);
    
    return `${startDay} ${startMonth} '${startYear} - ${endDay} ${endMonth} '${endYear}`;
  };

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date() && !tasks.find(t => t.id === dueDate)?.completed;
  };

  const handleApproval = (taskId: string, action: 'approve' | 'reject') => {
    if (action === 'approve') {
      onTaskUpdate(taskId, { completed: true });
      message.success('Task approved successfully!');
    } else {
      message.success('Task rejected!');
    }
  };

  const handleCardClick = (task: Task) => {
    const worklist = mockWorklists.find(wl => wl.taskId === task.id);
    setSelectedTask(task);
    setSelectedWorklist(worklist || null);
    setIsWorklistModalVisible(true);
  };

  const handleWorklistSave = (worklist: Worklist) => {
    // Here you would typically save the worklist to your backend
    console.log('Saving worklist:', worklist);
    message.success('Worklist saved successfully!');
  };

  const handleAttachmentClick = (task: Task, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedTaskForAttachments(task);
    setIsAttachmentModalVisible(true);
  };

  const handleTaskSelection = (taskId: string, checked: boolean) => {
    const newSelectedTasks = new Set(selectedTasks);
    if (checked) {
      newSelectedTasks.add(taskId);
    } else {
      newSelectedTasks.delete(taskId);
    }
    setSelectedTasks(newSelectedTasks);
  };

  const handleBulkStatusChange = (newStatus: TaskStatus) => {
    const selectedTaskList = Array.from(selectedTasks);
    selectedTaskList.forEach(taskId => {
      const task = tasks.find(t => t.id === taskId);
      if (task) {
        // Map status to stage
        let newStage: ProjectStage;
        switch (newStatus) {
          case 'unassigned':
            newStage = 'executive-project';
            break;
          case 'accepted':
            newStage = 'permitting';
            break;
          case 'working':
            newStage = 'installation-planning';
            break;
          case 'under-review':
            newStage = 'in-installation';
            break;
          case 'completed':
            newStage = 'operational';
            break;
          default:
            newStage = 'executive-project';
        }
        onTaskMove(taskId, newStage);
      }
    });
    setSelectedTasks(new Set());
    message.success(`${selectedTaskList.length} task(s) moved to ${newStatus.replace('-', ' ')}`);
  };

  const clearSelection = () => {
    setSelectedTasks(new Set());
  };





  // Mock attachment data
  const mockAttachments = [
    {
      id: '1',
      name: 'site-survey-photo-1.jpg',
      type: 'image' as const,
      url: '/attachments/site-survey-photo-1.jpg',
      size: '2.4 MB',
      uploadedBy: 'John Smith',
      uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                thumbnail: '/images/image_1.jpg'
    },
    {
      id: '2',
      name: 'installation-plan.pdf',
      type: 'document' as const,
      url: '/attachments/installation-plan.pdf',
      size: '1.8 MB',
      uploadedBy: 'Sarah Johnson',
      uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: '3',
      name: 'equipment-video.mp4',
      type: 'video' as const,
      url: '/attachments/equipment-video.mp4',
      size: '15.2 MB',
      uploadedBy: 'Mike Wilson',
      uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: '4',
      name: 'progress-photo-2.jpg',
      type: 'image' as const,
      url: '/attachments/progress-photo-2.jpg',
      size: '3.1 MB',
      uploadedBy: 'David Lee',
      uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                thumbnail: '/images/image_2.jpg'
    }
  ];

  // Check if task has attachments in worklist
  const hasAttachments = (taskId: string): boolean => {
    const worklist = mockWorklists.find(wl => wl.taskId === taskId);
    if (!worklist) return false;
    
    return worklist.items.some(item => 
      item.type === 'image' || item.type === 'video' || item.type === 'document'
    );
  };

  const renderTaskCard = (task: Task) => {
    const taskStatus = getTaskStatus(task);
    const isHovered = hoveredTaskId === task.id;
    const isSelected = selectedTasks.has(task.id);
    
    return (
      <div
        key={task.id}
        style={{
          width: '100%',
          minHeight: '64px',
          padding: '8px',
          background: '#F6F6F6',
          borderRadius: '8px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          alignItems: 'flex-start',
          gap: '4px',
          cursor: 'pointer',
          position: 'relative',
          boxSizing: 'border-box'
        }}
        onClick={() => handleCardClick(task)}
        onMouseEnter={() => setHoveredTaskId(task.id)}
        onMouseLeave={() => setHoveredTaskId(null)}
      >
        {/* Hover Actions: Approve / Reject */}
        {taskStatus === 'under-review' && isHovered && (
          <div style={{
            position: 'absolute',
            top: '-8px',
            right: '8px',
            zIndex: 10,
            display: 'flex',
            gap: '4px',
            backgroundColor: 'white',
            borderRadius: '6px',
            padding: '4px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
          }}>
            <Button
              type="link"
              icon={<CheckCircleTwoTone twoToneColor="#48B72F" />}
              size="small"
              style={{ padding: '2px 6px', height: '24px' }}
              onClick={(e) => {
                e.stopPropagation();
                handleApproval(task.id, 'approve');
              }}
            >
              <Text style={{ fontSize: 10, color: '#48B72F' }}>Approve</Text>
            </Button>
            <Button
              type="link"
              icon={<CloseCircleTwoTone twoToneColor="#EB2139" />}
              size="small"
              style={{ padding: '2px 6px', height: '24px' }}
              onClick={(e) => {
                e.stopPropagation();
                handleApproval(task.id, 'reject');
              }}
            >
              <Text style={{ fontSize: 10, color: '#EB2139' }}>Reject</Text>
            </Button>
          </div>
        )}

        {/* Top Row: Checkbox, Title, Attachment Icon */}
        <div style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
          <div 
            style={{
              width: 16,
              height: 16,
              background: isSelected ? '#ff4d4f' : 'white',
              borderRadius: 2,
              border: `1px solid ${isSelected ? '#ff4d4f' : '#D9D9D9'}`,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative'
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleTaskSelection(task.id, !isSelected);
            }}
          >
            {isSelected && (
              <div style={{
                width: 8,
                height: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '8px',
                fontWeight: 'bold'
              }}>
                ✓
              </div>
            )}
          </div>
          <div style={{
            flex: '1 1 0',
            color: 'black',
            fontSize: '12px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
            fontWeight: '700',
            lineHeight: '14.4px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            {task.title}
          </div>
          {hasAttachments(task.id) && (
            <div
              style={{
                width: 16,
                height: 16,
                position: 'relative',
                background: 'rgba(25, 144, 255, 0.10)',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
              onClick={(e) => handleAttachmentClick(task, e)}
            >
              <PaperClipOutlined
                style={{
                  fontSize: 10,
                  color: '#1990FF'
                }}
              />
            </div>
          )}
        </div>

        {/* Bottom Row: Assignee, Date Range and Progress */}
        <div style={{
          width: '100%',
          display: 'flex',
          alignItems: 'flex-end',
          gap: '24px'
        }}>
          <div style={{
            flex: '1 1 0',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px'
          }}>
            <div style={{
              color: 'black',
              fontSize: '11px',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
              fontWeight: '400',
              lineHeight: '13px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              {task.assignee ? 
                (task.assignee.includes(',') ? 
                  (() => {
                    const assignees = task.assignee!.split(',').map((a: string) => a.trim());
                    if (assignees.length > 1) {
                      return `${assignees[0]} +${assignees.length - 1}`;
                    }
                    return assignees[0];
                  })() : 
                  task.assignee
                ) : 
                'Unassigned'
              }
            </div>
            <div style={{
              color: 'black',
              fontSize: '10px',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
              fontWeight: '400',
              lineHeight: '12px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              {task.dueDate ? (() => {
                // Create a date range by adding 14 days to the due date
                const startDate = new Date(task.dueDate);
                const endDate = new Date(startDate);
                endDate.setDate(startDate.getDate() + 14);
                return formatDateRange(task.dueDate, endDate.toISOString().split('T')[0]);
              })() : 'Unassigned'}
            </div>
          </div>
          <div style={{
            flex: '1 1 0',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            {(() => {
              // Generate deterministic progress for each task based on task ID
              const taskIdNum = parseInt(task.id.split('-')[1] || '1');
              const maxItems = (taskIdNum % 8) + 3; // Deterministic max between 3-10
              const completedItems = taskIdNum % (maxItems + 1); // Deterministic completed 0 to max
              const progressPercent = maxItems > 0 ? (completedItems / maxItems) * 100 : 0;
              
              return (
                <>
                  <div style={{
                    flex: '1 1 0',
                    height: '8px',
                    position: 'relative',
                    background: '#DEDEDE',
                    overflow: 'hidden',
                    borderRadius: '10px'
                  }}>
                    <div style={{
                      width: `${progressPercent}%`,
                      height: '8px',
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      background: '#1990FF',
                      borderRadius: '10px'
                    }} />
                  </div>
                  <div style={{
                    color: '#1990FF',
                    fontSize: '10px',
                    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
                    fontWeight: '400',
                    lineHeight: '12px'
                  }}>
                    {completedItems}/{maxItems}
                  </div>
                </>
              );
            })()}
          </div>
        </div>

        {/* Status Tag */}
        <div style={{ marginTop: '4px' }}>
          <div style={{ 
            fontSize: '10px',
            backgroundColor: getStatusColor(taskStatus),
            color: getStatusTextColor(taskStatus),
            border: 'none',
            fontWeight: 500,
            padding: '2px 6px',
            borderRadius: '4px',
            display: 'inline-block'
          }}>
            {taskStatus.toUpperCase().replace('-', ' ')}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>


      {/* Bulk Action Buttons */}
      {selectedTasks.size > 0 && (
        <div style={{ 
          marginBottom: '8px', 
          marginTop: '-14px',
          padding: '4px 0'
        }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <Tag
                onClick={() => handleBulkStatusChange('unassigned')}
                style={{
                  background: 'rgba(0, 0, 0, 0.10)',
                  color: '#000000',
                  border: 'none',
                  margin: 0,
                  fontSize: '12px',
                  padding: '1px 12px',
                  borderRadius: '50px',
                  fontWeight: 400,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer'
                }}
              >
                Move to Unassigned
              </Tag>
              <Tag
                onClick={() => handleBulkStatusChange('accepted')}
                style={{
                  background: 'rgba(0, 0, 0, 0.10)',
                  color: '#000000',
                  border: 'none',
                  margin: 0,
                  fontSize: '12px',
                  padding: '1px 12px',
                  borderRadius: '50px',
                  fontWeight: 400,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer'
                }}
              >
                Move to Accepted
              </Tag>
              <Tag
                onClick={() => handleBulkStatusChange('working')}
                style={{
                  background: 'rgba(0, 0, 0, 0.10)',
                  color: '#000000',
                  border: 'none',
                  margin: 0,
                  fontSize: '12px',
                  padding: '1px 12px',
                  borderRadius: '50px',
                  fontWeight: 400,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer'
                }}
              >
                Move to Working
              </Tag>
              <Tag
                onClick={() => handleBulkStatusChange('under-review')}
                style={{
                  background: 'rgba(0, 0, 0, 0.10)',
                  color: '#000000',
                  border: 'none',
                  margin: 0,
                  fontSize: '12px',
                  padding: '1px 12px',
                  borderRadius: '50px',
                  fontWeight: 400,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer'
                }}
              >
                Move to Under Review
              </Tag>
              <Tag
                onClick={() => handleBulkStatusChange('completed')}
                style={{
                  background: 'rgba(0, 0, 0, 0.10)',
                  color: '#000000',
                  border: 'none',
                  margin: 0,
                  fontSize: '12px',
                  padding: '1px 12px',
                  borderRadius: '50px',
                  fontWeight: 400,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer'
                }}
              >
                Move to Completed
              </Tag>
              <Tag
                onClick={clearSelection}
                style={{
                  color: '#E23151',
                  borderColor: '#E23151',
                  backgroundColor: 'rgba(226, 49, 81, 0.15)',
                  margin: 0,
                  fontSize: '12px',
                  padding: '1px 12px',
                  borderRadius: '50px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer'
                }}
              >
                <span style={{ fontWeight: 600, color: '#E23151' }}>Clear</span>
              </Tag>
            </div>
        </div>
      )}

      {/* Board Columns */}
      <div 
        className="board-columns-container"
        style={{ 
          height: 'fit-content',
          minHeight: 'auto',
          maxHeight: 'none',
          marginTop: '0px',
          paddingTop: '0px'
        }}
      >
        {stageOrder.map((stage) => {
          const stageTasks = filteredTasksByStage[stage];
          const completedTasks = stageTasks.filter(task => task.completed).length;
          const totalTasks = stageTasks.length;
          const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

          return (
            <div
              key={stage}
              className="board-stage-card"
              style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                border: '1px solid #f0f0f0',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                minWidth: '0',
                minHeight: 'calc(100vh - 400px + 120px)',
                maxHeight: 'calc(100vh - 300px + 120px)'
              }}
            >
              {/* Stage Header */}
              <div style={{ 
                marginBottom: '12px',
                paddingBottom: '8px',
                borderBottom: `3px solid ${getStageColor(stage)}`,
                flexShrink: 0
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <Text strong style={{ 
                    fontSize: '14px', 
                    color: getStageColor(stage),
                    textTransform: 'uppercase'
                  }}>
                    {stageLabels[stage]}
                  </Text>
                  <div style={{ 
                    padding: '3px 6px', 
                    backgroundColor: getStageColor(stage), 
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '11px',
                    fontWeight: 600
                  }}>
                    {completedTasks}/{totalTasks}
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '4px',
                    padding: '3px 6px',
                    backgroundColor: '#f5f5f5',
                    borderRadius: '4px'
                  }}>
                    <CalendarOutlined style={{ fontSize: '10px', color: '#8c8c8c' }} />
                    <Text style={{ fontSize: '10px', color: '#666', fontWeight: '500' }}>
                      {stage === 'executive-project' && 'Jan 15 - Feb 28'}
                      {stage === 'permitting' && 'Mar 1 - May 15'}
                      {stage === 'installation-planning' && 'May 16 - Aug 31'}
                      {stage === 'in-installation' && 'Jul 1 - Nov 30'}
                      {stage === 'operational' && 'Dec 1 - Dec 31'}
                    </Text>
                  </div>
                  <Text strong style={{ fontSize: '12px', color: getStageColor(stage) }}>
                    {progress}%
                  </Text>
                </div>
              </div>

              {/* Task Cards Container */}
              <div style={{ 
                flex: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                minHeight: 0,
                maxHeight: 'calc(100vh - 500px + 120px)'
              }}>
                {stageTasks.length === 0 ? (
                  <div style={{
                    textAlign: 'center',
                    padding: '40px 20px',
                    color: '#8c8c8c',
                    fontSize: '14px',
                    border: '2px dashed #f0f0f0',
                    borderRadius: '8px'
                  }}>
                    No tasks in this stage
                  </div>
                ) : (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}>
                    {stageTasks.map((task: Task) => renderTaskCard(task))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <WorklistModal
        visible={isWorklistModalVisible}
        onClose={() => setIsWorklistModalVisible(false)}
        task={selectedTask}
        worklist={selectedWorklist}
        onSave={handleWorklistSave}
        onTaskUpdate={onTaskUpdate}
      />

      <AttachmentModal
        visible={isAttachmentModalVisible}
        onClose={() => setIsAttachmentModalVisible(false)}
        attachments={mockAttachments}
        taskName={selectedTaskForAttachments?.title}
      />


    </>
  );
};

export default BoardView; 