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
import { Card, Tag, Space, Typography, Button, Input, Select, DatePicker, Checkbox, message, Progress, Row, Col, Modal } from 'antd';
import { FilterOutlined, PaperClipOutlined, CalendarOutlined, DownOutlined, CheckCircleTwoTone, CloseCircleTwoTone, PlusOutlined, UserOutlined } from '@ant-design/icons';
import { Task, WorkStage } from '../WorkDetailsPage';
import ChecklistModal from '../../../components/ChecklistModal';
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
          transition: 'all 0.2s ease'
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => onCardClick(task)}
        bodyStyle={{ padding: '12px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <Text strong style={{ fontSize: 13, lineHeight: '16px', display: 'block', marginBottom: 4 }}>
              {task.title}
            </Text>
            {task.description && (
              <Text style={{ fontSize: 11, color: '#666', lineHeight: '14px', display: 'block' }}>
                {task.description}
              </Text>
            )}
          </div>
          <Checkbox
            checked={isSelected}
            onChange={(e) => {
              e.stopPropagation();
              onTaskSelection(task.id, e.target.checked);
            }}
            style={{ marginLeft: 8, flexShrink: 0 }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <Tag color={getPriorityColor(task.priority)} style={{ fontSize: 10, padding: '2px 6px', margin: 0 }}>
            {task.priority.toUpperCase()}
          </Tag>
          <Tag color={getStatusColor(taskStatus)} style={{ fontSize: 10, padding: '2px 6px', margin: 0 }}>
            {taskStatus.replace('-', ' ').toUpperCase()}
          </Tag>
        </div>

        {task.assignee && (
          <div style={{ marginBottom: 8 }}>
            <Text style={{ fontSize: 11, color: '#666' }}>
              <UserOutlined style={{ marginRight: 4 }} />
              {task.assignee}
            </Text>
          </div>
        )}

        {task.dueDate && (
          <div style={{ marginBottom: 8 }}>
            <Text style={{ fontSize: 11, color: '#666' }}>
              <CalendarOutlined style={{ marginRight: 4 }} />
              {formatDateRange(task.dueDate)}
            </Text>
          </div>
        )}

        {task.progress !== undefined && (
          <div style={{ marginBottom: 8 }}>
            <Progress
              percent={task.progress}
              size="small"
              showInfo={false}
              strokeColor="#1890ff"
              trailColor="#f0f0f0"
              strokeWidth={4}
            />
            <Text style={{ fontSize: 10, color: '#666', marginLeft: 4 }}>
              {task.progress}%
            </Text>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {task.attachments && task.attachments.length > 0 && (
              <Button
                type="text"
                size="small"
                icon={<PaperClipOutlined />}
                style={{ padding: '2px 4px', height: 'auto', fontSize: 10 }}
                onClick={(e) => onAttachmentClick(task, e)}
              >
                {task.attachments.length}
              </Button>
            )}
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {task.completed ? (
              <CheckCircleTwoTone twoToneColor="#52c41a" style={{ fontSize: 14 }} />
            ) : (
              <CloseCircleTwoTone twoToneColor="#ff4d4f" style={{ fontSize: 14 }} />
            )}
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
  expandAll = false
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [isChecklistModalVisible, setIsChecklistModalVisible] = useState(false);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const getTaskStatus = (task: Task): TaskStatus => {
    if (task.completed) return 'completed';
    if (task.stage === 'unassigned') return 'unassigned';
    if (task.stage === 'assigned') return 'assigned';
    if (task.stage === 'working') return 'working';
    if (task.stage === 'completed') return 'completed';
    return 'unassigned';
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const activeTask = tasks.find(task => task.id === active.id);
      const overStage = over.id as WorkStage;
      
      if (activeTask && overStage && activeTask.stage !== overStage) {
        onTaskMove(activeTask.id, overStage);
      }
    }
    
    setActiveId(null);
  };

  const handleTaskSelection = (taskId: string, checked: boolean) => {
    setSelectedTasks(prev => {
      const newSet = new Set(prev);
      if (checked) {
        newSet.add(taskId);
      } else {
        newSet.delete(taskId);
      }
      return newSet;
    });
  };

  const handleCardClick = (task: Task) => {
    setSelectedTask(task);
    setIsChecklistModalVisible(true);
  };

  const handleAttachmentClick = (task: Task, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedTask(task);
    setIsAttachmentModalVisible(true);
  };

  const handleBulkAction = (action: string) => {
    if (selectedTasks.size === 0) {
      message.warning('Please select tasks first');
      return;
    }

    switch (action) {
      case 'complete':
        selectedTasks.forEach(taskId => {
          onTaskUpdate(taskId, { completed: true, stage: 'completed' as WorkStage });
        });
        message.success(`${selectedTasks.size} tasks marked as completed`);
        break;
      case 'delete':
        // Handle bulk delete if needed
        message.info('Bulk delete functionality not implemented yet');
        break;
    }
    
    setSelectedTasks(new Set());
  };

  return (
    <div style={{ padding: '16px 0' }}>
      {/* Bulk Actions */}
      {selectedTasks.size > 0 && (
        <div style={{ 
          marginBottom: 16, 
          padding: 12, 
          backgroundColor: '#f6ffed', 
          border: '1px solid #b7eb8f',
          borderRadius: 6,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <Text strong style={{ color: '#52c41a' }}>
            {selectedTasks.size} task{selectedTasks.size > 1 ? 's' : ''} selected
          </Text>
          <Space>
            <Button size="small" onClick={() => handleBulkAction('complete')}>
              Mark Complete
            </Button>
            <Button size="small" danger onClick={() => handleBulkAction('delete')}>
              Delete
            </Button>
            <Button size="small" onClick={() => setSelectedTasks(new Set())}>
              Clear Selection
            </Button>
          </Space>
        </div>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <Row gutter={[16, 16]}>
          {stageOrder.map(stage => {
            const stageTasks = tasksByStage[stage] || [];
            
            return (
              <Col key={stage} xs={24} sm={12} md={6}>
                <div style={{
                  backgroundColor: '#fafafa',
                  borderRadius: 8,
                  padding: 16,
                  height: '100%',
                  minHeight: 600
                }}>
                  {/* Stage Header */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 16,
                    padding: '8px 12px',
                    backgroundColor: getStageColor(stage),
                    borderRadius: 6,
                    color: 'white'
                  }}>
                    <div>
                      <Text strong style={{ color: 'white', fontSize: 14 }}>
                        {stageLabels[stage]}
                      </Text>
                      <div style={{ fontSize: 12, opacity: 0.9 }}>
                        {stageTasks.length} task{stageTasks.length !== 1 ? 's' : ''}
                      </div>
                    </div>
                    <Button
                      type="text"
                      size="small"
                      icon={<PlusOutlined />}
                      style={{ color: 'white' }}
                      onClick={() => {
                        // Handle add task to this stage
                        message.info('Add task functionality not implemented yet');
                      }}
                    />
                  </div>

                  {/* Tasks Container */}
                  <div style={{ minHeight: 500 }}>
                    <SortableContext
                      items={stageTasks.map(task => task.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      {stageTasks.map(task => (
                        <SortableTaskItem
                          key={task.id}
                          task={task}
                          taskStatus={getTaskStatus(task)}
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
                </div>
              </Col>
            );
          })}
        </Row>

        <DragOverlay>
          {activeId ? (
            <div style={{ opacity: 0.8 }}>
              {(() => {
                const activeTask = tasks.find(task => task.id === activeId);
                return activeTask ? (
                  <SortableTaskItem
                    task={activeTask}
                    taskStatus={getTaskStatus(activeTask)}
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
      <ChecklistModal
        visible={isChecklistModalVisible}
        onClose={() => setIsChecklistModalVisible(false)}
        task={selectedTask}
        checklist={null}
        onSave={(checklist) => {
          // Handle checklist save
          console.log('Save checklist:', checklist);
        }}
      />

      <AttachmentModal
        visible={isAttachmentModalVisible}
        onClose={() => setIsAttachmentModalVisible(false)}
        attachments={selectedTask?.attachments || []}
        taskName={selectedTask?.title}
      />
    </div>
  );
};

export default WorkKanbanView;
