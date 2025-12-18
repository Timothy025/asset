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
import { Card, Typography, Button, message, Modal, Select } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperclip, faPlus, faRightLeft } from '@fortawesome/free-solid-svg-icons';
import { Task, WorkStage } from '../WorkDetailsPage';
import AttachmentModal from '../../../components/AttachmentModal';

const { Text } = Typography;

type TaskStatus = 'unassigned' | 'assigned' | 'working' | 'in-review' | 'completed';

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
    >
      <Card
        size="small"
        style={{
          marginBottom: 8,
          cursor: 'pointer',
          border: isSelected ? '2px solid #E23151' : '1px solid #f0f0f0',
          backgroundColor: isSelected ? '#fff2f0' : '#ffffff',
          boxShadow: isHovered ? '0 2px 8px rgba(0,0,0,0.15)' : '0 1px 2px rgba(0,0,0,0.1)',
          transition: 'all 0.2s ease',
          borderRadius: '8px'
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          console.log('Card clicked in SortableTaskItem:', task);
          onCardClick(task);
        }}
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
              background: isSelected ? '#E23151' : 'white',
              borderRadius: 4,
              border: `1px solid ${isSelected ? '#E23151' : '#D9D9D9'}`,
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
          
          {/* Work ID */}
          <div style={{
            color: '#E23151',
            fontSize: '11px',
            fontFamily: 'monospace',
            fontWeight: 'bold',
            lineHeight: '14px',
            whiteSpace: 'nowrap',
            flexShrink: 0,
            marginLeft: '4px'
          }}>
            {(task as any).workId || (task.id.startsWith('T') ? `WID${task.id.substring(1)}` : task.id)}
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
                backgroundColor: '#E23151',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0
              }}
              onClick={(e) => onAttachmentClick(task, e)}
            >
              <FontAwesomeIcon icon={faPaperclip} style={{ fontSize: '10px', color: 'white' }} />
            </div>
          )}
          
          {/* Drag Handle */}
          <div
            style={{
              width: 16,
              height: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'grab',
              flexShrink: 0,
              color: '#999'
            }}
            {...listeners}
          >
            <span style={{ fontSize: '12px' }}>⋮⋮</span>
          </div>
        </div>
        
        {/* Station and CPID row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginTop: 4,
          marginBottom: 8,
          color: '#595959'
        }}>
          <div style={{
            fontSize: '12px',
            lineHeight: '14px',
            maxWidth: '60%',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}>
            {`Station: ${((task as any).stationName || (task as any).station || (task as any).siteName || 'Station A - Downtown')}`}
          </div>
          <div style={{
            fontSize: '12px',
            lineHeight: '14px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            color: '#8c8c8c'
          }}>
            {`CPID: ${((task as any).cpId || (task as any).cpID || (task as any).chargePointId || (task as any).cpSerial || (task as any).serialNumber || 'CP-001')}`}
          </div>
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
            color: '#E23151',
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
  const [isTemplateModalVisible, setIsTemplateModalVisible] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Define status columns for the Kanban board
  const statusOrder = ['unassigned', 'assigned', 'working', 'in-review', 'completed'];
  const statusLabels: Record<string, string> = {
    'unassigned': 'Unassigned',
    'assigned': 'Assigned',
    'working': 'Working',
    'in-review': 'Under Review',
    'completed': 'Completed'
  };
  
  const statusColors: Record<string, string> = {
    'unassigned': '#666666',
    'assigned': '#52c41a',
    'working': '#1890ff',
    'in-review': '#faad14',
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
                        onCardClick={onCardClick || handleCardClick}
                        onAttachmentClick={handleAttachmentClick}
                        onTaskSelection={handleTaskSelection}
                        isSelected={selectedTasks.has(task.id)}
                      />
                    ))}
                  </SortableContext>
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
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Task Details</span>
            {selectedTask && (selectedTask.stage === 'unassigned' || selectedTask.stage === 'assigned' || selectedTask.stage === 'working') && (
              <Button 
                type="primary" 
                size="small"
                icon={<FontAwesomeIcon icon={faRightLeft} />}
                onClick={() => setIsTemplateModalVisible(true)}
                style={{
                  backgroundColor: '#E23151',
                  borderColor: '#E23151',
                  color: '#fff',
                }}
              >
                Swap Template
              </Button>
            )}
          </div>
        }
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

      {/* Template Selection Modal */}
      <Modal
        title="Choose Template"
        open={isTemplateModalVisible}
        onCancel={() => {
          setIsTemplateModalVisible(false);
          setSelectedTemplate('');
        }}
        footer={[
          <Button key="cancel" onClick={() => {
            setIsTemplateModalVisible(false);
            setSelectedTemplate('');
          }}>
            Cancel
          </Button>,
          <Button 
            key="apply" 
            type="primary" 
            disabled={!selectedTemplate}
            onClick={() => {
              message.success(`Template "${selectedTemplate}" applied successfully!`);
              setIsTemplateModalVisible(false);
              setSelectedTemplate('');
            }}
            style={{
              backgroundColor: '#E23151',
              borderColor: '#E23151',
              color: '#fff',
            }}
          >
            Apply Template
          </Button>
        ]}
        width={500}
      >
        <div style={{ marginTop: 16 }}>
          <div style={{ marginBottom: 16 }}>
            <Text>Select a template to apply to this task:</Text>
          </div>
          <Select
            placeholder="Choose a template"
            value={selectedTemplate}
            onChange={setSelectedTemplate}
            style={{ width: '100%' }}
            size="large"
          >
            <Select.Option value="Standard Service Template">Standard Service Template</Select.Option>
            <Select.Option value="Connector Service Template">Connector Service Template</Select.Option>
            <Select.Option value="Software Update Template">Software Update Template</Select.Option>
            <Select.Option value="Emergency Service Template">Emergency Service Template</Select.Option>
            <Select.Option value="Preventive Maintenance Template">Preventive Maintenance Template</Select.Option>
          </Select>
        </div>
      </Modal>

    </>
  );
};

export default WorkKanbanView;