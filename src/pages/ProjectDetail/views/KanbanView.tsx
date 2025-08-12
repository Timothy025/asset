import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import {
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, Tag, Space, Typography, Button, Input, Select, DatePicker, Checkbox, message, Progress, Row, Col } from 'antd';
import { FilterOutlined, PaperClipOutlined, CalendarOutlined, DownOutlined, CheckCircleTwoTone, CloseCircleTwoTone } from '@ant-design/icons';
import { Task, ProjectStage } from '../ProjectDetail';
import WorklistModal from '../../../components/WorklistModal';
import AttachmentModal from '../../../components/AttachmentModal';
import { mockWorklists, Worklist } from '../data/mockData';

const { Text } = Typography;

type TaskStatus = 'unassigned' | 'accepted' | 'working' | 'under-review' | 'completed';

interface KanbanViewProps {
  tasks: Task[];
  tasksByStage: Record<ProjectStage, Task[]>;
  stageOrder: ProjectStage[];
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  onTaskMove: (taskId: string, newStage: ProjectStage) => void;
  expandAll?: boolean;
}

interface SortableTaskItemProps {
  task: Task;
  taskStatus: TaskStatus;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  getStageColor: (stage: ProjectStage) => string;
  stageLabels: Record<ProjectStage, string>;
  onCardClick: (task: Task) => void;
  onAttachmentClick: (task: Task, e: React.MouseEvent) => void;
  onTaskSelection: (taskId: string, checked: boolean) => void;
  isSelected: boolean;
}

const SortableTaskItem: React.FC<SortableTaskItemProps> = ({ task, taskStatus, getPriorityColor, onTaskUpdate, getStageColor, stageLabels, onCardClick, onAttachmentClick, onTaskSelection, isSelected }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id });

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

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };



  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#666666';
      case 'accepted': return '#52c41a';
      case 'working': return '#1890ff';
      case 'under-review': return '#faad14';
      case 'completed': return '#722ed1';
      default: return '#666666';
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

  const isCompleted = task.completed;

  const handleApproval = (taskId: string, action: 'approve' | 'reject') => {
    if (action === 'approve') {
      // Move task to completed status
      onTaskUpdate(taskId, { completed: true });
    } else {
      // For reject, we could move it back to a different status or just log
      console.log(`Rejected task ${taskId}`);
    }
  };

  // Check if task has attachments in worklist
  const hasAttachments = (taskId: string): boolean => {
    const worklist = mockWorklists.find(wl => wl.taskId === taskId);
    if (!worklist) return false;
    
    return worklist.items.some(item => 
      item.type === 'image' || item.type === 'video' || item.type === 'document'
    );
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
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
      onClick={(e) => {
        e.stopPropagation();
        onCardClick(task);
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...attributes}
      {...listeners}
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
              onTaskSelection(task.id, !isSelected);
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
            onClick={(e) => onAttachmentClick(task, e)}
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
    </div>
  );
};

const KanbanView: React.FC<KanbanViewProps> = ({
  tasks,
  tasksByStage,
  stageOrder,
  stageLabels,
  getStageColor,
  getPriorityColor,
  onTaskUpdate,
  onTaskMove,
  expandAll
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [localTasksByStage, setLocalTasksByStage] = useState(tasksByStage);

  const [isWorklistModalVisible, setIsWorklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedWorklist, setSelectedWorklist] = useState<Worklist | null>(null);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false);
  const [selectedTaskForAttachments, setSelectedTaskForAttachments] = useState<Task | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Define status columns for the Kanban board
  const statusOrder = ['unassigned', 'accepted', 'working', 'under-review', 'completed'];
  const statusLabels: Record<string, string> = {
    'unassigned': 'Unassigned',
    'accepted': 'Accepted',
    'working': 'Working',
    'under-review': 'Under Review',
    'completed': 'Completed'
  };
  
  const statusColors: Record<string, string> = {
    'unassigned': '#666666',
    'accepted': '#52c41a',
    'working': '#1890ff',
    'under-review': '#faad14',
    'completed': '#722ed1'
  };

  // Function to determine task status
  const getTaskStatus = (task: Task): string => {
    if (task.completed) return 'completed';
    
    const taskId = parseInt(task.id.split('-')[1]);
    
    // Distribute tasks across different statuses based on ID
    if (taskId % 5 === 0) return 'unassigned';
    if (taskId % 5 === 1) return 'accepted';
    if (taskId % 5 === 2) return 'working';
    if (taskId % 5 === 3) return 'under-review';
    return 'completed';
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#666666';
      case 'accepted': return '#52c41a';
      case 'working': return '#1890ff';
      case 'under-review': return '#faad14';
      case 'completed': return '#722ed1';
      default: return '#666666';
    }
  };



  // Group tasks by status
  const tasksByStatus = statusOrder.reduce((acc, status) => {
    acc[status] = tasks.filter(task => getTaskStatus(task) === status);
    return acc;
  }, {} as Record<string, Task[]>);

  // Use the filtered tasks by stage passed from parent
  const tasksByStageGrouped = tasksByStage;

  // State for expanded stages - initialize with all stages if expandAll is true
  const [expandedStages, setExpandedStages] = useState<Set<string>>(
    expandAll ? new Set(stageOrder) : new Set()
  );

  // Effect to handle expandAll prop changes
  React.useEffect(() => {
    console.log('expandAll prop:', expandAll);
    console.log('stageOrder:', stageOrder);
    if (expandAll) {
      const allStages = new Set(stageOrder);
      console.log('Setting expanded stages to:', allStages);
      setExpandedStages(allStages);
    }
  }, [expandAll, stageOrder]);

  const toggleStage = (stage: string) => {
    const newExpanded = new Set(expandedStages);
    if (newExpanded.has(stage)) {
      newExpanded.delete(stage);
    } else {
      newExpanded.add(stage);
    }
    setExpandedStages(newExpanded);
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      const activeTask = tasks.find(task => task.id === active.id);
      const overStatus = over.id as TaskStatus;
      
      if (activeTask) {
        // Update task status based on the new status column
        const newStage = getStageFromStatus(overStatus);
        if (activeTask.stage !== newStage) {
          onTaskMove(activeTask.id, newStage);
        }
      }
    }
  };

  const getStageFromStatus = (status: TaskStatus): ProjectStage => {
    switch (status) {
      case 'unassigned': return 'executive-project';
      case 'accepted': return 'permitting';
      case 'working': return 'installation-planning';
      case 'under-review': return 'in-installation';
      case 'completed': return 'operational';
      default: return 'executive-project';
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

  const handleApproval = (taskId: string, action: 'approve' | 'reject') => {
    if (action === 'approve') {
      // Move task to completed status
      onTaskUpdate(taskId, { completed: true });
    } else {
      // For reject, we could move it back to a different status or just log
      console.log(`Rejected task ${taskId}`);
    }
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

  // Handle expand all/collapse all functionality
  const handleExpandAll = () => {
    if (expandedStages.size === stageOrder.length) {
      // All are expanded, so collapse all
      setExpandedStages(new Set());
    } else {
      // Some or none are expanded, so expand all
      setExpandedStages(new Set(stageOrder));
    }
  };

  // Get unique assignees for filter
  const assignees = Array.from(new Set(tasks.map(task => task.assignee).filter(Boolean)));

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

  const activeTask = activeId ? tasks.find(task => task.id === activeId) : null;

  return (
    <>

      {/* Expand All Button */}
      <div style={{ 
        marginBottom: '0px', 
        marginTop: '-8px',
        display: 'flex', 
        justifyContent: 'flex-end'
      }}>
        <div
          onClick={handleExpandAll}
          style={{
            color: '#E23151',
            fontSize: '12px',
            padding: '0px',
            cursor: 'pointer',
            textDecoration: 'underline',
            fontWeight: '500'
          }}
        >
          {expandedStages.size === stageOrder.length ? 'Collapse All' : 'Expand All'}
        </div>
      </div>

      {/* Bulk Action Buttons */}
      {selectedTasks.size > 0 && (
        <div style={{ 
          marginBottom: '16px', 
          padding: '12px',
          backgroundColor: '#f5f5f5',
          borderRadius: '6px',
          border: '1px solid #e8e8e8'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            marginBottom: '8px'
          }}>
            <Text strong style={{ fontSize: '14px', color: '#262626' }}>
              {selectedTasks.size} task(s) selected
            </Text>
            <Button 
              onClick={clearSelection}
              style={{ 
                fontSize: '11px',
                padding: '2px 6px',
                height: '20px'
              }}
            >
              Clear
            </Button>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button
              onClick={() => handleBulkStatusChange('unassigned')}
              style={{
                backgroundColor: 'white',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#000000',
                fontSize: '12px',
                padding: '4px 8px',
                height: '32px'
              }}
            >
              Move to Unassigned
            </Button>
            <Button
              onClick={() => handleBulkStatusChange('accepted')}
              style={{
                backgroundColor: 'white',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#000000',
                fontSize: '12px',
                padding: '4px 8px',
                height: '32px'
              }}
            >
              Move to Accepted
            </Button>
            <Button
              onClick={() => handleBulkStatusChange('working')}
              style={{
                backgroundColor: 'white',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#000000',
                fontSize: '12px',
                padding: '4px 8px',
                height: '32px'
              }}
            >
              Move to Working
            </Button>
            <Button
              onClick={() => handleBulkStatusChange('under-review')}
              style={{
                backgroundColor: 'white',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#000000',
                fontSize: '12px',
                padding: '4px 8px',
                height: '32px'
              }}
            >
              Move to Under Review
            </Button>
            <Button
              onClick={() => handleBulkStatusChange('completed')}
              style={{
                backgroundColor: 'white',
                border: '1px solid #f0f0f0',
                borderRadius: '6px',
                color: '#000000',
                fontSize: '12px',
                padding: '4px 8px',
                height: '32px'
              }}
            >
              Move to Completed
            </Button>
          </div>
        </div>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {/* Status Headers - Always Visible */}
        <div style={{ 
          display: 'grid',
          gridTemplateColumns: `repeat(${statusOrder.length}, minmax(0, 1fr))`,
          gap: '8px',
          marginBottom: '4px',
          marginTop: '0px'
        }}>
          {statusOrder.map((status) => (
            <div
              key={status}
              style={{
                backgroundColor: 'white',
                borderRadius: '6px',
                padding: '2px 12px',
                textAlign: 'center',
                height: '38px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Text strong style={{ 
                fontSize: '14px', 
                color: statusColors[status],
                textTransform: 'uppercase'
              }}>
                {statusLabels[status]} {tasksByStatus[status]?.length || 0}
              </Text>
            </div>
          ))}
        </div>

          {/* Stages Container */}
        <div style={{ 
          display: 'flex',
          flexDirection: 'column',
          gap: '0px'
        }}>
          {stageOrder.map((stage) => {
            const stageTasks = tasksByStageGrouped[stage];
            const isExpanded = expandedStages.has(stage);

            return (
              <div key={stage} style={{ width: '100%' }}>
                {/* Stage Header */}
                <div
                  style={{
                    padding: '2px 6px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                  onClick={() => toggleStage(stage)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <DownOutlined 
                      style={{ 
                        fontSize: '12px', 
                        color: '#666',
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s'
                      }} 
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flex: 1 }}>
                      <Text strong style={{ fontSize: '14px' }}>
                      {stageLabels[stage]}
                      </Text>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        ({stageTasks.length} work items)
                      </Text>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '2px',
                        marginLeft: '4px',
                        padding: '1px 4px',
                        backgroundColor: '#f5f5f5',
                        borderRadius: '3px'
                      }}>
                        <CalendarOutlined style={{ fontSize: '12px', color: '#8c8c8c' }} />
                        <Text style={{ fontSize: '12px', color: '#666', fontWeight: '500' }}>
                          {stage === 'executive-project' && 'Jan 15 - Feb 28'}
                          {stage === 'permitting' && 'Mar 1 - May 15'}
                          {stage === 'installation-planning' && 'May 16 - Aug 31'}
                          {stage === 'in-installation' && 'Jul 1 - Nov 30'}
                          {stage === 'operational' && 'Dec 1 - Dec 31'}
                        </Text>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', minWidth: '80px' }}>
                      <div style={{ 
                        width: '60px', 
                        height: '6px', 
                        backgroundColor: '#f0f0f0', 
                        borderRadius: '3px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${stageTasks.length > 0 ? Math.round((stageTasks.filter(task => task.completed).length / stageTasks.length) * 100) : 0}%`,
                          height: '100%',
                          backgroundColor: getStageColor(stage),
                          borderRadius: '3px',
                          transition: 'width 0.3s ease'
                        }} />
                      </div>
                      <Text style={{ 
                        fontSize: '12px', 
                        fontWeight: '600',
                        color: getStageColor(stage),
                        minWidth: '35px'
                      }}>
                        {stageTasks.length > 0 ? Math.round((stageTasks.filter(task => task.completed).length / stageTasks.length) * 100) : 0}%
                      </Text>
                    </div>
                  </div>
                </div>

                {/* Expanded Work Items */}
                {isExpanded && (
                  <div style={{ 
                    marginTop: '2px',
                    padding: '2px'
                  }}>
                    <div style={{ 
                      display: 'grid',
                      gridTemplateColumns: `repeat(${statusOrder.length}, minmax(0, 1fr))`,
                      gap: '8px',
                      minHeight: '160px'
                    }}>
                      {statusOrder.map((status) => {
                        const statusTasks = stageTasks.filter((task) => getTaskStatus(task) === status);
                        
                        return (
                          <div
                            key={status}
                            style={{
                              backgroundColor: 'white',
                              borderRadius: '3px',
                              padding: '4px',
                              minHeight: '140px',
                              display: 'flex',
                              flexDirection: 'column',
                              width: '100%',
                              minWidth: '0',
                              border: '1px solid #f0f0f0'
                            }}
                          >


                            <SortableContext items={statusTasks.map((task: Task) => task.id)} strategy={verticalListSortingStrategy}>
                              <div style={{ flex: 1, overflowY: 'auto', maxHeight: '200px' }}>
                                {statusTasks.length === 0 ? (
                                  <div style={{
                                    textAlign: 'center',
                                    padding: '6px 4px',
                                    color: '#8c8c8c',
                                    fontSize: '11px',
                                    border: '1px dashed #f0f0f0',
                                    borderRadius: '3px',
                                    height: '24px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}>
                                    No tasks
                                  </div>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {statusTasks.map((task: Task) => (
                                      <SortableTaskItem
                                        key={task.id}
                                        task={task}
                                        taskStatus={getTaskStatus(task) as TaskStatus}
                                        getPriorityColor={getPriorityColor}
                                        onTaskUpdate={onTaskUpdate}
                                        getStageColor={getStageColor}
                                        stageLabels={stageLabels}
                                        onCardClick={handleCardClick}
                                        onAttachmentClick={handleAttachmentClick}
                                        onTaskSelection={handleTaskSelection}
                                        isSelected={selectedTasks.has(task.id)}
                                      />
                                    ))}
                                  </div>
                                )}
                              </div>
                            </SortableContext>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <DragOverlay>
          {activeTask ? (
            <Card
              style={{
                marginBottom: '12px',
                borderRadius: '8px',
                backgroundColor: '#F6F6F6',
                border: 'none',
              padding: '12px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              transform: 'rotate(5deg)',
              opacity: 0.8
              }}
            >
              <div style={{ marginBottom: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <Text strong style={{ 
                    fontSize: '12px', 
                    color: '#262626'
                  }}>
                    {activeTask.title.toUpperCase()}
                  </Text>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <Text style={{ 
                    fontSize: '12px', 
                    fontWeight: 500,
                    color: '#595959'
                  }}>
                    {activeTask.assignee || 'Unassigned'}
                    </Text>
                </div>
              </div>
            </Card>
          ) : null}
        </DragOverlay>
      </DndContext>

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

export default KanbanView; 