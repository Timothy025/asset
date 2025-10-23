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
import { Card, Typography, Button, message, Modal } from 'antd';
import { PaperClipOutlined, PlusOutlined } from '@ant-design/icons';
import { Task, WorkStage } from '../WorkDetailsPage';
import AttachmentModal from '../../../components/AttachmentModal';

const { Text } = Typography;

type TaskStatus = 'unassigned' | 'assigned' | 'working' | 'completed';

interface WorkKanbanViewProps {
  tasks: Task[];
  tasksByStage: Record<WorkStage, Task[]>;
  stageOrder: WorkStage[];
  stageLabels: Record<WorkStage, string>;
  getStageColor: (stage: WorkStage) => string;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  onTaskMove: (taskId: string, newStage: WorkStage) => void;
  onCardClick?: (task: Task) => void;
  expandAll?: boolean;
}

interface SortableTaskItemProps {
  task: Task;
  taskStatus: TaskStatus;
  getPriorityColor: (priority: string) => string;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  getStageColor: (stage: WorkStage) => string;
  stageLabels: Record<WorkStage, string>;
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

  const formatDateRange = (dueDate: string) => {
    const end = dayjs(dueDate);
    const start = end.subtract(14, 'days'); // 14 days before due date
    const startFormatted = start.format('DD MMM YYYY');
    const endFormatted = end.format('DD MMM YYYY');
    
    return `${startFormatted} - ${endFormatted}`;
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#666666';
      case 'assigned': return '#52c41a';
      case 'working': return '#1890ff';
      case 'completed': return '#722ed1';
      default: return '#666666';
    }
  };

  // Mock attachment check
  const hasAttachments = (taskId: string) => {
    return task.attachments && task.attachments.length > 0;
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    >
      <Card
        size="small"
        style={{
          marginBottom: 8,
          cursor: 'grab',
          border: isSelected ? '2px solid #1890ff' : '1px solid #f0f0f0',
          backgroundColor: isSelected ? '#f6ffed' : '#ffffff',
          boxShadow: isHovered ? '0 2px 8px rgba(0,0,0,0.15)' : '0 1px 2px rgba(0,0,0,0.1)',
          transition: 'all 0.2s ease',
          borderRadius: '8px'
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => onCardClick(task)}
        bodyStyle={{ padding: '12px' }}
      >
        {/* Top Row: Checkbox, Title, Assignee, Attachment Icon */}
        <div style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '8px'
        }}>
          {/* Checkbox */}
          <div 
            style={{
              width: 16,
              height: 16,
              background: isSelected ? '#1890ff' : 'white',
              borderRadius: 4,
              border: `1px solid ${isSelected ? '#1890ff' : '#D9D9D9'}`,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              flexShrink: 0
            }}
            onClick={(e) => {
              e.stopPropagation();
              onTaskSelection(task.id, !isSelected);
            }}
          >
            {isSelected && (
              <div style={{
                color: 'white',
                fontSize: '10px',
                fontWeight: 'bold'
              }}>
                ✓
              </div>
            )}
          </div>
          
          {/* Title */}
          <div style={{
            flex: 1,
            color: 'black',
            fontSize: '13px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
            fontWeight: '700',
            lineHeight: '16px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            minWidth: 0
          }}>
            {task.title}
          </div>
          
          {/* Assignee */}
          <div style={{
            color: 'black',
            fontSize: '12px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
            fontWeight: '400',
            lineHeight: '14px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '100px',
            flexShrink: 0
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
          
          {/* Attachment Icon */}
          {hasAttachments(task.id) && (
            <div
              style={{
                width: 20,
                height: 20,
                backgroundColor: '#1890ff',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0
              }}
              onClick={(e) => onAttachmentClick(task, e)}
            >
              <PaperClipOutlined style={{ fontSize: '10px', color: 'white' }} />
            </div>
          )}
        </div>

        {/* Bottom Row: Date Range, Progress Bar, Progress Fraction */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          {/* Date Range */}
          <div style={{
            color: 'black',
            fontSize: '12px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
            fontWeight: '400',
            lineHeight: '14px',
            flexShrink: 0
          }}>
            {task.dueDate ? formatDateRange(task.dueDate) : 'No due date'}
          </div>
          
          {/* Progress Bar */}
          <div style={{
            flex: 1,
            height: '6px',
            backgroundColor: '#f0f0f0',
            borderRadius: '3px',
            overflow: 'hidden',
            margin: '0 8px'
          }}>
            <div style={{
              width: `${task.progress || 0}%`,
              height: '100%',
              backgroundColor: '#1890ff',
              borderRadius: '3px',
              transition: 'width 0.3s ease'
            }} />
          </div>
          
          {/* Progress Fraction */}
          <div style={{
            color: '#1890ff',
            fontSize: '12px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
            fontWeight: '400',
            lineHeight: '14px',
            flexShrink: 0
          }}>
            {Math.round((task.progress || 0) / 25)}/4
          </div>
        </div>
      </Card>
    </div>
  );
};

const WorkKanbanView: React.FC<WorkKanbanViewProps> = ({
  tasks,
  tasksByStage,
  stageOrder,
  stageLabels,
  getStageColor,
  getPriorityColor,
  onTaskUpdate,
  onTaskMove,
  onCardClick,
  expandAll = false
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [localTasksByStage, setLocalTasksByStage] = useState(tasksByStage);

  const [isChecklistModalVisible, setIsChecklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false);
  const [selectedTaskForAttachments, setSelectedTaskForAttachments] = useState<Task | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  
  // New modal state for Add Checklist
  const [isAddChecklistModalVisible, setIsAddChecklistModalVisible] = useState(false);
  const [checklistTitle, setChecklistTitle] = useState('');
  const [selectedStageForChecklist, setSelectedStageForChecklist] = useState<WorkStage | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Define status columns for the Kanban board
  const statusOrder = ['unassigned', 'assigned', 'working', 'completed'];
  const statusLabels: Record<string, string> = {
    'unassigned': 'Unassigned',
    'assigned': 'Assigned',
    'working': 'Working',
    'completed': 'Completed'
  };
  
  const statusColors: Record<string, string> = {
    'unassigned': '#666666',
    'assigned': '#52c41a',
    'working': '#1890ff',
    'completed': '#722ed1'
  };

  // Function to determine task status
  const getTaskStatus = (task: Task): string => {
    if (task.completed) return 'completed';
    return task.stage;
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'unassigned': return '#666666';
      case 'assigned': return '#52c41a';
      case 'working': return '#1890ff';
      case 'completed': return '#722ed1';
      default: return '#666666';
    }
  };

  // Group tasks by status
  const tasksByStatus = statusOrder.reduce((acc, status) => {
    acc[status] = tasks.filter(task => getTaskStatus(task) === status);
    return acc;
  }, {} as Record<string, Task[]>);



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

  const getStageFromStatus = (status: TaskStatus): WorkStage => {
    switch (status) {
      case 'unassigned': return 'unassigned';
      case 'assigned': return 'assigned';
      case 'working': return 'working';
      case 'completed': return 'completed';
      default: return 'unassigned';
    }
  };

  const handleCardClick = (task: Task) => {
    console.log('Card clicked in WorkKanbanView:', task);
    console.log('onCardClick prop exists:', !!onCardClick);
    if (onCardClick) {
      console.log('Calling onCardClick');
      onCardClick(task);
    } else {
      console.log('No onCardClick prop, opening checklist modal');
      setSelectedTask(task);
      setIsChecklistModalVisible(true);
    }
  };

  const handleAddChecklistClick = (stage: WorkStage) => {
    setSelectedStageForChecklist(stage);
    setChecklistTitle('');
    setIsAddChecklistModalVisible(true);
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
        let newStage: WorkStage;
        switch (newStatus) {
          case 'unassigned':
            newStage = 'unassigned';
            break;
          case 'assigned':
            newStage = 'assigned';
            break;
          case 'working':
            newStage = 'working';
            break;
          case 'completed':
            newStage = 'completed';
            break;
          default:
            newStage = 'unassigned';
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



  const activeTask = activeId ? tasks.find(task => task.id === activeId) : null;

  return (
    <>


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
              onClick={() => handleBulkStatusChange('assigned')}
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

        {/* Tasks Container - Direct Display */}
        <div style={{ 
          display: 'grid',
          gridTemplateColumns: `repeat(${statusOrder.length}, minmax(0, 1fr))`,
          gap: '8px',
          height: 'calc(100vh - 200px)',
          minHeight: '400px'
        }}>
          {statusOrder.map((status) => {
            const statusTasks = tasksByStatus[status] || [];
            
            return (
              <div key={status} style={{ 
                backgroundColor: '#fafafa',
                borderRadius: '4px',
                padding: '8px',
                height: '100%',
                minHeight: '380px',
                display: 'flex',
                flexDirection: 'column'
              }}>
                <div style={{ flex: 1, overflowY: 'auto' }}>
                  <SortableContext
                    items={statusTasks.map(task => task.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {statusTasks.map(task => (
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
                  </SortableContext>
                </div>
                
                {/* Add Checklist Button */}
                <div style={{ marginTop: '8px', flexShrink: 0 }}>
                  <Button
                    type="dashed"
                    size="small"
                    icon={<PlusOutlined />}
                    onClick={() => handleAddChecklistClick(status as WorkStage)}
                    style={{ 
                      width: '100%',
                      fontSize: '11px',
                      height: '28px'
                    }}
                  >
                    + Add Checklist
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <DragOverlay>
          {activeId ? (
            <div style={{ opacity: 0.8 }}>
              {(() => {
                const activeTask = tasks.find(task => task.id === activeId);
                return activeTask ? (
                  <SortableTaskItem
                    task={activeTask}
                    taskStatus={getTaskStatus(activeTask) as TaskStatus}
                    getPriorityColor={getPriorityColor}
                    onTaskUpdate={onTaskUpdate}
                    getStageColor={getStageColor}
                    stageLabels={stageLabels}
                    onCardClick={() => {}}
                    onAttachmentClick={() => {}}
                    onTaskSelection={() => {}}
                    isSelected={false}
                  />
                ) : null;
              })()}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Modals */}
      <Modal
        title="Task Details"
        open={isChecklistModalVisible}
        onCancel={() => setIsChecklistModalVisible(false)}
        footer={null}
        width={600}
      >
        {selectedTask && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Task: {selectedTask.title}</Text>
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text>Description: {selectedTask.description || 'No description'}</Text>
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text>Status: {selectedTask.status}</Text>
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text>Priority: {selectedTask.priority}</Text>
            </div>
            {selectedTask.assignee && (
              <div style={{ marginBottom: 16 }}>
                <Text>Assignee: {selectedTask.assignee}</Text>
              </div>
            )}
            {selectedTask.dueDate && (
              <div style={{ marginBottom: 16 }}>
                <Text>Due Date: {selectedTask.dueDate}</Text>
              </div>
            )}
            <div style={{ marginBottom: 16 }}>
              <Text>Progress: {selectedTask.progress}%</Text>
            </div>
          </div>
        )}
      </Modal>

      <AttachmentModal
        visible={isAttachmentModalVisible}
        onClose={() => setIsAttachmentModalVisible(false)}
        attachments={selectedTaskForAttachments?.attachments || []}
        taskName={selectedTaskForAttachments?.title}
      />
    </>
  );
};

export default WorkKanbanView;