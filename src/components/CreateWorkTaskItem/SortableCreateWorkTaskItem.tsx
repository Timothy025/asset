import React from 'react';
import { Row, Col, Input, Select, Space, Button, Tooltip, DatePicker } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGripVertical, faClone, faTrash, faInfoCircle } from '@fortawesome/free-solid-svg-icons';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  getDataTypeOptions,
  CHOICE_DATA_TYPES,
  MULTI_INPUT_DATA_TYPES,
  usesTaskOptions,
  maxMultiInputSlots,
  showsPerSlotRemarks,
  isMediaAttachmentType,
  isMediaUploadRestricted,
  MEDIA_SLOT_LIMIT_INFO
} from '../../utils/checklistDataTypes';

const { Option } = Select;

export interface CreateWorkTaskItem {
  id: string;
  description?: string;
  dataType?: string;
  required?: boolean;
  options?: string[];
}

export const SortableCreateWorkTaskItem: React.FC<{
  task: CreateWorkTaskItem;
  onUpdate: (id: string, updates: Partial<CreateWorkTaskItem>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (task: CreateWorkTaskItem) => void;
}> = ({ task, onUpdate, onDelete, onDuplicate }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };

  const handleDataTypeChange = (value: string) => {
    const updates: Partial<CreateWorkTaskItem> = { dataType: value };
    if (usesTaskOptions(value) && (!task.options || task.options.length === 0)) {
      updates.options = [''];
    }
    if (!usesTaskOptions(value) && task.options) {
      updates.options = undefined;
    }
    onUpdate(task.id, updates);
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} id={`task-only-${task.id}`}>
      <div
        className="checklist-task-item"
        style={{
          position: 'relative',
          marginBottom: 8,
          padding: '8px 12px',
          background: '#fff',
          borderRadius: 6,
          border: '1px solid #f0f0f0'
        }}
      >
        <div
          {...listeners}
          style={{
            cursor: 'grab',
            position: 'absolute',
            left: '8px',
            top: '12px',
            padding: '4px',
            color: '#999',
            zIndex: 1
          }}
        >
          <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: '13px' }} />
        </div>
        <div style={{ marginLeft: '24px' }}>
          <div style={{ marginBottom: 0 }}>
            <Row gutter={[6, 6]} align="middle">
              <Col flex="1">
                <Input
                  placeholder="Enter task description"
                  defaultValue={task.description || ''}
                  onBlur={(e) => {
                    const newValue = e.target.value;
                    if (newValue !== task.description) {
                      onUpdate(task.id, { description: newValue });
                    }
                  }}
                  onPressEnter={(e) => {
                    const newValue = e.currentTarget.value;
                    if (newValue !== task.description) {
                      onUpdate(task.id, { description: newValue });
                    }
                  }}
                  style={{ fontSize: '13px', fontWeight: 500, padding: '2px 0' }}
                  bordered={false}
                />
              </Col>
              <Col style={{ width: '160px' }}>
                <Select
                  placeholder="Data Type"
                  style={{ width: '100%' }}
                  value={task.dataType || 'text'}
                  onChange={handleDataTypeChange}
                  size="small"
                >
                  {getDataTypeOptions().map(opt => (
                    <Option key={opt.value} value={opt.value}>{opt.label}</Option>
                  ))}
                </Select>
              </Col>
              <Col>
                <Space size="small">
                  <Tooltip title="Duplicate">
                    <Button
                      type="text"
                      icon={<FontAwesomeIcon icon={faClone} />}
                      onClick={() => onDuplicate(task)}
                      size="small"
                      style={{
                        color: '#000000',
                        border: 'none',
                        boxShadow: 'none'
                      }}
                    />
                  </Tooltip>
                  <Button
                    type="text"
                    icon={<FontAwesomeIcon icon={faTrash} />}
                    onClick={() => onDelete(task.id)}
                    size="small"
                    style={{
                      color: '#E23151',
                      border: 'none',
                      boxShadow: 'none'
                    }}
                  />
                </Space>
              </Col>
            </Row>

            {(CHOICE_DATA_TYPES as readonly string[]).includes(task.dataType || '') && (
              <div className="task-options-container" style={{ marginTop: 6 }}>
                <Space direction="vertical" style={{ width: '100%' }} size={2}>
                  {(task.options || ['']).map((option, optionIndex) => (
                    <div key={optionIndex} className="task-option-item">
                      <input
                        type={task.dataType === 'checkbox' || task.dataType === 'multiple_choice' ? 'checkbox' : 'radio'}
                        disabled
                        className="task-option-indicator"
                      />
                      <Input
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...(task.options || [''])];
                          newOptions[optionIndex] = e.target.value;
                          onUpdate(task.id, { options: newOptions });
                        }}
                        placeholder="Option text"
                        size="small"
                        bordered={false}
                        style={{ flex: 1, fontSize: '12px' }}
                      />
                      {(task.options || []).length > 1 && (
                        <Button
                          type="text"
                          danger
                          size="small"
                          icon={<FontAwesomeIcon icon={faTrash} />}
                          onClick={() => {
                            const newOptions = (task.options || []).filter((_, i) => i !== optionIndex);
                            onUpdate(task.id, { options: newOptions.length > 0 ? newOptions : [''] });
                          }}
                        />
                      )}
                    </div>
                  ))}
                  <Button
                    type="text"
                    onClick={() => {
                      const newOptions = [...(task.options || ['']), ''];
                      onUpdate(task.id, { options: newOptions });
                    }}
                    className="add-option-button"
                  >
                    + Add Item
                  </Button>
                </Space>
              </div>
            )}

            {(MULTI_INPUT_DATA_TYPES as readonly string[]).includes(task.dataType || '') && (
              <div className="task-options-container" style={{ marginTop: 6 }}>
                <Space direction="vertical" style={{ width: '100%' }} size={4}>
                  {(task.options || ['']).map((option, optionIndex) => (
                    <div key={optionIndex} className="task-option-item" style={{ display: 'flex', gap: '8px' }}>
                      <div style={{ flex: 3 }}>
                        {task.dataType === 'text' && (
                          <Input placeholder="Response" size="small" disabled style={{ fontSize: '11px' }} />
                        )}
                        {task.dataType === 'number' && (
                          <Input type="number" placeholder="Response" size="small" disabled style={{ fontSize: '11px' }} />
                        )}
                        {task.dataType === 'date' && (
                          <DatePicker placeholder="Response" size="small" disabled style={{ width: '100%', fontSize: '11px' }} />
                        )}
                        {(task.dataType === 'media' || task.dataType === 'image') && (
                          <Button type="dashed" size="small" disabled>
                            + Upload {task.dataType === 'media' ? 'Media' : 'Image'}
                          </Button>
                        )}
                      </div>
                      {showsPerSlotRemarks(task.dataType, (task.options || ['']).length) && (
                        <Input
                          value={option}
                          onChange={(e) => {
                            const newOptions = [...(task.options || [''])];
                            newOptions[optionIndex] = e.target.value;
                            onUpdate(task.id, { options: newOptions });
                          }}
                          placeholder={(task.options || ['']).length === 1 && (task.dataType === 'media' || task.dataType === 'image') ? 'Remarks' : `Remarks ${optionIndex + 1}`}
                          size="small"
                          bordered={false}
                          style={{ flex: 1, fontSize: '12px', fontWeight: 500, textAlign: 'left' }}
                        />
                      )}
                      {(task.options || []).length > 1 && (
                        <Button
                          type="text"
                          danger
                          size="small"
                          icon={<FontAwesomeIcon icon={faTrash} />}
                          onClick={() => {
                            const newOptions = (task.options || []).filter((_, i) => i !== optionIndex);
                            onUpdate(task.id, { options: newOptions.length > 0 ? newOptions : [''] });
                          }}
                        />
                      )}
                    </div>
                  ))}
                  {(task.dataType !== 'media' && task.dataType !== 'image')
                    && (task.options || []).length < maxMultiInputSlots(task.dataType) && (
                    <div style={{ marginTop: 4 }}>
                      <Button
                        type="text"
                        onClick={() => {
                          const newOptions = [...(task.options || ['']), ''];
                          onUpdate(task.id, { options: newOptions });
                        }}
                        className="add-option-button"
                      >
                        + Add Another
                      </Button>
                    </div>
                  )}
                  {isMediaAttachmentType(task.dataType) && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                      {(task.options || []).length < maxMultiInputSlots(task.dataType) && (
                        <Button
                          type="text"
                          onClick={() => {
                            const newOptions = [...(task.options || ['']), ''];
                            onUpdate(task.id, { options: newOptions });
                          }}
                          className="add-option-button"
                        >
                          + Add Another
                        </Button>
                      )}
                      <Tooltip title={MEDIA_SLOT_LIMIT_INFO}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 11,
                            color: isMediaUploadRestricted(task.dataType, task.options) ? '#E23151' : '#8c8c8c',
                            cursor: 'help'
                          }}
                        >
                          <FontAwesomeIcon icon={faInfoCircle} />
                          {isMediaUploadRestricted(task.dataType, task.options)
                            ? `Limited to ${(task.options || []).length} uploads`
                            : 'Unlimited uploads unless you add slots'}
                        </span>
                      </Tooltip>
                    </div>
                  )}
                </Space>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SortableCreateWorkTaskItem;
