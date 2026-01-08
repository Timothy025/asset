import React, { useState, useRef, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  useDroppable
} from '@dnd-kit/core';
import dayjs from 'dayjs';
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
import { Card, Tag, Space, Typography, Button, Input, Select, DatePicker, Checkbox, message, Progress, Row, Col, Modal, Tooltip } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperclip, faCalendar, faChevronDown, faCircleCheck, faCircleXmark, faPlus, faFlag } from '@fortawesome/free-solid-svg-icons';
import { PlusOutlined } from '@ant-design/icons';
import { Task, ProjectStage, ProjectDetailData } from '../ProjectDetail';
import { colors } from '../../../styles/theme';
import ChecklistModal from '../../../components/ChecklistModal';
import AttachmentModal from '../../../components/AttachmentModal';
import { mockChecklists, Checklist } from '../data/mockData';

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
  project?: ProjectDetailData;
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
  project?: ProjectDetailData;
}

const SortableTaskItem: React.FC<SortableTaskItemProps> = ({ task, taskStatus, getPriorityColor, onTaskUpdate, getStageColor, stageLabels, onCardClick, onAttachmentClick, onTaskSelection, isSelected, project }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [mouseDownPos, setMouseDownPos] = useState<{ x: number; y: number } | null>(null);
  const dragStartedRef = useRef(false);
  const clickTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id });
  
  // Reset drag flag when dragging ends
  useEffect(() => {
    if (!isDragging) {
      // Use a timeout to allow click event to fire before resetting
      const timer = setTimeout(() => {
        dragStartedRef.current = false;
      }, 150);
      return () => clearTimeout(timer);
    } else {
      dragStartedRef.current = true;
    }
  }, [isDragging]);
  
  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (clickTimeoutRef.current) {
        clearTimeout(clickTimeoutRef.current);
      }
    };
  }, []);

  const formatDateRange = (startDate: string, endDate?: string) => {
    const start = dayjs(startDate);
    const startFormatted = start.format('DD MMM YYYY');
    
    if (!endDate) {
      return startFormatted;
    }
    
    const end = dayjs(endDate);
    const endFormatted = end.format('DD MMM YYYY');
    
    return `${startFormatted} - ${endFormatted}`;
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1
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

  // Check if task is delayed (limit to 4-5 specific tasks)
  const isDelayed = (() => {
    if (task.completed) return false;
    
    // Only mark specific task IDs as delayed (5 tasks)
    const delayedTaskIds = ['task-001', 'task-003', 'task-007', 'task-012', 'task-015', 'task-019', 'task-020'];
    return delayedTaskIds.includes(task.id);
  })();

  const handleApproval = (taskId: string, action: 'approve' | 'reject') => {
    if (action === 'approve') {
      // Move task to completed status
      onTaskUpdate(taskId, { completed: true });
    } else {
      // For reject, we could move it back to a different status or just log
      console.log(`Rejected task ${taskId}`);
    }
  };

  // Check if task has attachments in checklist
  const hasAttachments = (taskId: string): boolean => {
    const checklist = mockChecklists.find((cl: Checklist) => cl.taskId === taskId);
    if (!checklist) return false;
    
    return checklist.items.some((item: any) => 
      item.type === 'image' || item.type === 'video' || item.type === 'document'
    );
  };

  // Get the milestone linked to this task/checklist
  const getLinkedMilestone = (taskId: string, taskStage: ProjectStage): { id: string; name: string; index: number } | null => {
    if (!project?.milestoneHistory) return null;
    
    for (let index = 0; index < project.milestoneHistory.length; index++) {
      const milestone = project.milestoneHistory[index];
      // Check if milestone is linked to this task via linkedSubStageIds
      if (milestone.linkedSubStageIds && milestone.linkedSubStageIds.includes(taskId)) {
        return {
          id: milestone.id,
          name: milestone.name || milestone.condition,
          index: index + 1
        };
      }
      // Check if milestone is linked to this task's stage via linkedStageKeys
      if (milestone.linkedStageKeys && milestone.linkedStageKeys.includes(taskStage)) {
        return {
          id: milestone.id,
          name: milestone.name || milestone.condition,
          index: index + 1
        };
      }
    }
    
    return null;
  };

  // Check if this checklist has a linked milestone
  const linkedMilestone = getLinkedMilestone(task.id, task.stage);
  const hasMilestone = linkedMilestone !== null;

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        width: '100%',
        minHeight: '48px',
        padding: '6px',
        background: isDelayed ? '#ffebee' : '#F6F6F6',
        borderRadius: '8px',
        borderLeft: hasMilestone ? '3px solid #722ed1' : 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        gap: '3px',
        cursor: 'pointer',
        position: 'relative',
        boxSizing: 'border-box'
      }}
      onMouseDown={(e) => {
        setMouseDownPos({ x: e.clientX, y: e.clientY });
        dragStartedRef.current = false;
      }}
      onMouseMove={(e) => {
        // Track if mouse moved significantly (indicating a drag)
        if (mouseDownPos) {
          const deltaX = Math.abs(e.clientX - mouseDownPos.x);
          const deltaY = Math.abs(e.clientY - mouseDownPos.y);
          if (deltaX > 10 || deltaY > 10) {
            dragStartedRef.current = true;
          }
        }
      }}
      onMouseUp={(e) => {
        // Handle click on mouse up if no drag occurred
        if (mouseDownPos && !dragStartedRef.current && !isDragging) {
          const deltaX = Math.abs(e.clientX - mouseDownPos.x);
          const deltaY = Math.abs(e.clientY - mouseDownPos.y);
          if (deltaX < 10 && deltaY < 10) {
            // Use a small delay to ensure drag handlers have processed
            clickTimeoutRef.current = setTimeout(() => {
              if (!dragStartedRef.current && !isDragging) {
                onCardClick(task);
              }
            }, 100);
          }
        }
        setMouseDownPos(null);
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
            icon={<FontAwesomeIcon icon={faCircleCheck} style={{ color: '#48B72F' }} />}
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
            icon={<FontAwesomeIcon icon={faCircleXmark} style={{ color: '#EB2139' }} />}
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

      {/* Top Row: Checkbox, Title, Assignee, Attachment Icon */}
      <div style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: '3px'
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
        {/* Milestone Flag Icon - Only show for milestone checklists, before the title */}
        {linkedMilestone && (
          <Tooltip
            title={`Milestone ${linkedMilestone.index}: ${linkedMilestone.name}`}
            placement="top"
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
                marginRight: '6px',
                color: '#722ed1',
                padding: '2px',
                minWidth: '16px'
              }}
            >
              <FontAwesomeIcon 
                icon={faFlag} 
                style={{ 
                  fontSize: '13px',
                  fontWeight: 'bold',
                  color: '#722ed1'
                }} 
              />
            </div>
          </Tooltip>
        )}
        <div style={{
          flex: '1 1 0',
          color: linkedMilestone ? '#722ed1' : 'black',
          fontSize: '12px',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          fontWeight: '700',
          lineHeight: '14.4px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          minWidth: 0
        }}>
          {task.title}
        </div>
        <div style={{
          color: 'black',
          fontSize: '11px',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          fontWeight: '400',
          lineHeight: '13px',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: '80px',
          marginLeft: '6px'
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
              cursor: 'pointer',
              flexShrink: 0
            }}
            onClick={(e) => onAttachmentClick(task, e)}
          >
            <FontAwesomeIcon icon={faPaperclip}
              style={{
                fontSize: 10,
                color: '#1990FF'
              }}
            />
          </div>
        )}
      </div>

      {/* Bottom Row: Date Range and Progress */}
      <div style={{
        width: '100%',
        display: 'flex',
        alignItems: 'flex-end',
        gap: '16px'
      }}>
        <div style={{
          flex: '1 1 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px'
        }}>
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

// Droppable Status Column Component
const DroppableStatusColumn: React.FC<{
  id: string;
  status: TaskStatus;
  stage: ProjectStage;
  children: React.ReactNode;
}> = ({ id, status, stage, children }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        borderRadius: '3px',
        padding: '4px',
        minHeight: '280px',
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        minWidth: '0',
        border: '1px solid #f0f0f0',
        backgroundColor: 'white'
      }}
    >
      {children}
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
  expandAll,
  project
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [localTasksByStage, setLocalTasksByStage] = useState(tasksByStage);

  const [isChecklistModalVisible, setIsChecklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false);
  const [selectedTaskForAttachments, setSelectedTaskForAttachments] = useState<Task | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  
  // New modal state for Add Checklist
  const [isAddChecklistModalVisible, setIsAddChecklistModalVisible] = useState(false);
  const [checklistTitle, setChecklistTitle] = useState('');
  const [selectedStageForChecklist, setSelectedStageForChecklist] = useState<ProjectStage | null>(null);
  
  // Worklist modal state
  const [isAddWorklistModalVisible, setIsAddWorklistModalVisible] = useState(false);
  const [worklistTitle, setWorklistTitle] = useState('');
  const [selectedStageForWorklist, setSelectedStageForWorklist] = useState<ProjectStage | null>(null);
  const [selectedWorklist, setSelectedWorklist] = useState<any>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 10, // Require 10px of movement before drag starts
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Define status columns for the Kanban board
  const statusOrder = ['unassigned', 'accepted', 'working', 'under-review', 'completed'];
  const statusLabels: Record<string, string> = {
    'unassigned': 'Unassigned',
    'accepted': 'Assigned',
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

    if (over && active.id !== over.id) {
      const activeTask = tasks.find(task => task.id === active.id);
      
      if (activeTask && over.id) {
        // Check if over.id is a droppable column (format: "stage::status")
        const overId = over.id as string;
        if (overId.includes('::')) {
          // Parse the droppable ID: "stage::status"
          const [targetStage] = overId.split('::');
          // Update task to the new stage
          if (activeTask.stage !== targetStage) {
            onTaskMove(activeTask.id, targetStage as ProjectStage);
          }
        } else {
          // Fallback: treat as status only (for backward compatibility)
          const overStatus = over.id as TaskStatus;
          const newStage = getStageFromStatus(overStatus);
          if (activeTask.stage !== newStage) {
            onTaskMove(activeTask.id, newStage);
          }
        }
      }
    }
    
    // Reset activeId at the end
    setActiveId(null);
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
    const checklist = mockChecklists.find((cl: Checklist) => cl.taskId === task.id);
    setSelectedTask(task);
    setSelectedChecklist(checklist || null);
    setIsChecklistModalVisible(true);
  };

  const handleAddChecklistClick = (stage: ProjectStage) => {
    setSelectedStageForChecklist(stage);
    setChecklistTitle('');
    setIsAddChecklistModalVisible(true);
  };

  const handleAddWorklistClick = (stage: ProjectStage) => {
    setSelectedStageForWorklist(stage);
    setWorklistTitle('');
    setIsAddWorklistModalVisible(true);
  };

  const handleAddWorklistSubmit = () => {
    if (!worklistTitle.trim()) {
      message.error('Please enter a worklist title');
      return;
    }
    
    message.success(`Worklist "${worklistTitle}" created successfully!`);
    setIsAddWorklistModalVisible(false);
    setWorklistTitle('');
    setSelectedStageForWorklist(null);
  };

  const handleAddWorklistCancel = () => {
    setIsAddWorklistModalVisible(false);
    setWorklistTitle('');
    setSelectedStageForWorklist(null);
  };

  const handleWorklistSave = (worklist: Checklist) => {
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
        marginTop: '4px',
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

      {/* Bulk Action Links */}
      {selectedTasks.size > 0 && (
        <div style={{ 
          marginBottom: '8px', 
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '4px 0'
        }}>
          <Text strong style={{ fontSize: '14px', color: '#262626' }}>
            {selectedTasks.size} task(s) selected
          </Text>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <Text
              onClick={() => handleBulkStatusChange('unassigned')}
              style={{
                color: '#E23151',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Move to Unassigned
            </Text>
            <Text
              onClick={() => handleBulkStatusChange('accepted')}
              style={{
                color: '#E23151',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Move to Assigned
            </Text>
            <Text
              onClick={() => handleBulkStatusChange('working')}
              style={{
                color: '#E23151',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Move to Working
            </Text>
            <Text
              onClick={() => handleBulkStatusChange('under-review')}
              style={{
                color: '#E23151',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Move to Under Review
            </Text>
            <Text
              onClick={() => handleBulkStatusChange('completed')}
              style={{
                color: '#E23151',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Move to Completed
            </Text>
            <Text
              onClick={clearSelection}
              style={{
                color: '#E23151',
                fontSize: '12px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Clear
            </Text>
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
                textAlign: 'center',
                height: '38px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderBottom: `3px solid ${statusColors[status]}`,
                paddingBottom: '8px'
              }}
            >
              <Text strong style={{ 
                fontSize: '14px', 
                color: '#666666',
                textTransform: 'uppercase'
              }}>
                {statusLabels[status]} <span style={{ color: statusColors[status], fontWeight: 'bold', marginLeft: '8px' }}>{tasksByStatus[status]?.length || 0}</span>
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
                    <FontAwesomeIcon icon={faChevronDown} 
                      style={{ 
                        fontSize: '12px', 
                        color: '#666',
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s'
                      }} 
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                      <Text strong style={{ fontSize: '14px' }}>
                      {stageLabels[stage]}
                      </Text>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        ({stageTasks.length} work items)
                      </Text>
                      {(() => {
                        const completionPercentage = stageTasks.length > 0 ? Math.round((stageTasks.filter(task => task.completed).length / stageTasks.length) * 100) : 0;
                        
                        // Determine stage status and color - distribute across different statuses
                        let stageStatus: 'in-progress' | 'completed' | 'delayed' = 'in-progress';
                        let statusColor = '#52c41a'; // Green for in-progress
                        let statusLabel = 'In Progress';
                        let statusBgColor = '#f6ffed'; // Light green background
                        let statusTextColor = '#52c41a'; // Dark green text
                        let statusBorderColor = '#52c41a'; // Green border
                        
                        // Make operational stage always completed, or if completion is 100%
                        if (completionPercentage === 100 || stage === 'operational') {
                          stageStatus = 'completed';
                          statusColor = '#1890ff'; // Blue for completed
                          statusLabel = 'Completed';
                          statusBgColor = '#e6f7ff'; // Light blue background
                          statusTextColor = '#1890ff'; // Dark blue text
                          statusBorderColor = '#1890ff'; // Blue border
                        } else {
                          // Check if stage is delayed based on current date and stage timeline
                          // Distribute statuses: some delayed, some in progress
                          const currentDate = new Date();
                          let isDelayed = false;
                          
                          switch (stage) {
                            case 'executive-project':
                              // Completed or delayed based on date
                              isDelayed = currentDate > new Date('2024-02-28');
                              break;
                            case 'permitting':
                              // In progress (not delayed)
                              isDelayed = false;
                              break;
                            case 'installation-planning':
                              // Delayed if past end date
                              isDelayed = currentDate > new Date('2024-08-31');
                              break;
                            case 'in-installation':
                              // In progress (not delayed)
                              isDelayed = false;
                              break;
                            // 'operational' is handled above as completed, so it won't reach here
                            default:
                              isDelayed = false;
                              break;
                          }
                          
                          if (isDelayed) {
                            stageStatus = 'delayed';
                            statusColor = '#ff4d4f'; // Red for delayed
                            statusLabel = 'Delayed';
                            statusBgColor = '#fff1f0'; // Light red background
                            statusTextColor = '#ff4d4f'; // Dark red text
                            statusBorderColor = '#ff4d4f'; // Red border
                          } else {
                            // In progress - keep green colors
                            statusBgColor = '#f6ffed'; // Light green background
                            statusTextColor = '#52c41a'; // Dark green text
                            statusBorderColor = '#52c41a'; // Green border
                          }
                        }
                        
                        return (
                          <>
                            <div style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '8px',
                              marginLeft: '4px',
                              padding: '1px 4px',
                              backgroundColor: '#f5f5f5',
                              borderRadius: '3px'
                            }}>
                              <FontAwesomeIcon icon={faCalendar} style={{ fontSize: '12px', color: '#8c8c8c' }} />
                              <Text style={{ fontSize: '12px', color: '#666', fontWeight: '500' }}>
                                {stage === 'executive-project' && 'Jan 15 - Feb 28'}
                                {stage === 'permitting' && 'Mar 1 - May 15'}
                                {stage === 'installation-planning' && 'May 16 - Aug 31'}
                                {stage === 'in-installation' && 'Jul 1 - Nov 30'}
                                {stage === 'operational' && 'Dec 1 - Dec 31'}
                              </Text>
                              {/* Progress bar with status color */}
                              <div style={{ 
                                width: '60px', 
                                height: '6px', 
                                backgroundColor: '#f0f0f0', 
                                borderRadius: '3px',
                                overflow: 'hidden'
                              }}>
                                <div style={{
                                  width: `${completionPercentage}%`,
                                  height: '100%',
                                  backgroundColor: statusColor,
                                  borderRadius: '3px',
                                  transition: 'width 0.3s ease'
                                }} />
                              </div>
                              <Text style={{ 
                                fontSize: '12px', 
                                fontWeight: '600',
                                color: statusColor,
                                minWidth: '35px'
                              }}>
                                {completionPercentage}%
                              </Text>
                            </div>
                            {/* Status Chip - moved after progress bar */}
                            <Tag 
                              style={{ 
                                margin: 0,
                                fontSize: '11px',
                                fontWeight: '500',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                backgroundColor: statusBgColor,
                                color: statusTextColor,
                                border: `1px solid ${statusBorderColor}`
                              }}
                            >
                              {statusLabel}
                            </Tag>
                          </>
                        );
                      })()}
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
                      minHeight: '300px'
                    }}>
                      {statusOrder.map((status) => {
                        const statusTasks = stageTasks.filter((task) => getTaskStatus(task) === status);
                        
                        // Create a unique droppable ID that includes both stage and status
                        // Use :: as separator since stage names contain hyphens
                        const droppableId = `${stage}::${status}`;
                        
                        return (
                          <DroppableStatusColumn
                            key={status}
                            id={droppableId}
                            status={status as TaskStatus}
                            stage={stage}
                          >


                            <SortableContext 
                              items={statusTasks.map((task: Task) => task.id)} 
                              strategy={verticalListSortingStrategy}
                            >
                              <div style={{ flex: 1, overflowY: 'auto', maxHeight: '400px' }}>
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
                                        project={project}
                                      />
                                    ))}
                                  </div>
                                )}
                              </div>
                            </SortableContext>
                            
                            {/* Add Checklist Button - Only in unassigned status column */}
                            {status === 'unassigned' && (
                              <div style={{ marginTop: '8px' }}>
                                <Button
                                  type="text"
                                  size="small"
                                  icon={<PlusOutlined />}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddWorklistClick(stage as ProjectStage);
                                  }}
                                  style={{
                                    color: '#E23151',
                                    fontSize: '11px',
                                    height: '24px',
                                    padding: '0 8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    border: 'none',
                                    borderRadius: '4px',
                                    backgroundColor: 'rgba(226, 49, 81, 0.06)',
                                    width: '100%',
                                    justifyContent: 'center',
                                    boxShadow: 'none',
                                    fontWeight: 500,
                                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'rgba(226, 49, 81, 0.12)';
                                    e.currentTarget.style.transform = 'translateY(-1px)';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'rgba(226, 49, 81, 0.06)';
                                    e.currentTarget.style.transform = 'translateY(0)';
                                  }}
                                >
                                  Add Checklist
                                </Button>
                              </div>
                            )}
                          </DroppableStatusColumn>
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
            <div
              style={{
                width: '100%',
                minHeight: '48px',
                padding: '6px',
                background: '#F6F6F6',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                gap: '3px',
                cursor: 'grabbing',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                opacity: 0.95,
                transform: 'rotate(2deg)'
              }}
            >
              <div style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '3px'
              }}>
                <div style={{
                  flex: '1 1 0',
                  color: 'black',
                  fontSize: '12px',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
                  fontWeight: '700',
                  lineHeight: '14.4px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  minWidth: 0
                }}>
                  {activeTask.title}
                </div>
                <div style={{
                  color: 'black',
                  fontSize: '11px',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
                  fontWeight: '400',
                  lineHeight: '13px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '80px',
                  marginLeft: '6px'
                }}>
                  {activeTask.assignee || 'Unassigned'}
                </div>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <ChecklistModal
        visible={isChecklistModalVisible}
        onClose={() => setIsChecklistModalVisible(false)}
        task={selectedTask}
        checklist={selectedWorklist}
        onSave={handleWorklistSave}
        onTaskUpdate={onTaskUpdate}
        reducedMargins={true}
        hideSaveButton={true}
        project={project}
      />

      <AttachmentModal
        visible={isAttachmentModalVisible}
        onClose={() => setIsAttachmentModalVisible(false)}
        attachments={mockAttachments}
        taskName={selectedTaskForAttachments?.title}
      />

              {/* Add Checklist Modal */}
      <Modal
                  title="Add New Checklist"
        open={isAddWorklistModalVisible}
        onCancel={handleAddWorklistCancel}
        footer={[
          <Button key="cancel" onClick={handleAddWorklistCancel}>
            Cancel
          </Button>,
          <Button 
            key="submit" 
            type="primary" 
            onClick={handleAddWorklistSubmit} 
            style={{ 
              backgroundColor: colors.primary.main, 
              borderColor: colors.primary.main,
              color: 'white' 
            }}
          >
            Create Checklist
          </Button>
        ]}
        width={400}
        centered={true}
        destroyOnClose={true}
      >
        <div style={{ padding: '16px 0' }}>
          <div style={{ marginBottom: '16px' }}>
            <Text strong style={{ display: 'block', marginBottom: '8px' }}>
              Checklist Title *
            </Text>
            <Input
                              placeholder="Enter checklist title"
              value={worklistTitle}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWorklistTitle(e.target.value)}
              onPressEnter={handleAddWorklistSubmit}
            />
          </div>
          {selectedStageForWorklist && (
            <div style={{ marginBottom: '16px' }}>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                Creating checklist for stage: <Text strong>{stageLabels[selectedStageForWorklist]}</Text>
              </Text>
            </div>
          )}
        </div>
      </Modal>

    </>
  );
};

export default KanbanView; 