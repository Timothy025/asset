import React, { useMemo, useState } from 'react'
import {
  Button,
  Checkbox,
  Col,
  Input,
  Row,
  Select,
  Space,
  Tag,
  Tooltip,
  Typography,
  Radio
} from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faAlignLeft,
  faBolt,
  faCalendar,
  faCamera,
  faCaretDown,
  faCheckSquare,
  faCircleCheck,
  faCopy,
  faFont,
  faGripVertical,
  faHashtag,
  faLayerGroup,
  faLink,
  faListUl,
  faObjectGroup,
  faPlus,
  faToggleOn,
  faTrash
} from '@fortawesome/free-solid-svg-icons'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  closestCenter,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection
} from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { colors } from '../../styles/theme'
import { getDataTypeColor, getDataTypeLabel, getDataTypeOptions } from '../../utils/checklistDataTypes'
import {
  WORK_PALETTE_FIELDS,
  WORK_PALETTE_LAYOUT,
  WorkPaletteType,
  WorkTemplateItem,
  BooleanBranch,
  cloneWithNewIds,
  createFromPalette,
  findBranchParent,
  findFieldParent,
  findItemById,
  insertBranchItem,
  insertFieldInContainer,
  insertSubTaskInTask,
  insertTaskAt,
  insertTaskInSection,
  migrateWorkTasks,
  moveTaskToIndex,
  removeItemById,
  updateItemById
} from '../../utils/workTemplateModel'
import './WorkTemplateCanvas.css'

const { Text } = Typography

const PALETTE_ICONS: Record<WorkPaletteType, typeof faListUl> = {
  section: faObjectGroup,
  task: faListUl,
  subtask: faLayerGroup,
  boolean: faToggleOn,
  text: faFont,
  textarea: faAlignLeft,
  number: faHashtag,
  date: faCalendar,
  image: faCamera,
  radio: faCircleCheck,
  dropdown: faCaretDown,
  checkbox: faCheckSquare,
  three_phase_voltage: faBolt
}

const PALETTE_LABELS: Record<WorkPaletteType, string> = {
  section: 'Section',
  task: 'Task',
  subtask: 'Sub-task',
  boolean: 'Yes / No',
  text: 'Short text',
  textarea: 'Long text',
  number: 'Number',
  date: 'Date',
  image: 'Photo',
  radio: 'Pass / Fail',
  dropdown: 'Dropdown',
  checkbox: 'Checkbox',
  three_phase_voltage: '3-phase voltage'
}

/** Work templates: no email control */
const WORK_DATA_TYPE_OPTIONS = getDataTypeOptions().filter((opt) => opt.value !== 'email')

const applyDataTypeChange = (
  onUpdate: (id: string, updates: Partial<WorkTemplateItem>) => void,
  item: WorkTemplateItem,
  dataType: WorkTemplateItem['dataType']
) => {
  const updates: Partial<WorkTemplateItem> = { dataType }
  const choiceTypes = ['multiple_choice', 'radio', 'dropdown', 'checkbox']
  if (choiceTypes.includes(dataType) && (!item.options || item.options.length === 0)) {
    updates.options = dataType === 'radio' ? ['Pass', 'Fail'] : ['Option 1', 'Option 2']
  }
  if (!choiceTypes.includes(dataType) && choiceTypes.includes(item.dataType)) {
    updates.options = undefined
  }
  if (dataType === 'boolean') {
    updates.yesItems = item.yesItems || []
    updates.noItems = item.noItems || []
  }
  if (dataType !== 'boolean' && item.dataType === 'boolean') {
    updates.yesItems = undefined
    updates.noItems = undefined
  }
  onUpdate(item.id, updates)
}

const DataTypeSelect: React.FC<{
  value: string
  onChange: (value: WorkTemplateItem['dataType']) => void
  width?: number
}> = ({ value, onChange, width = 140 }) => (
  <Select
    size="small"
    value={value || 'none'}
    style={{ width, flexShrink: 0 }}
    options={WORK_DATA_TYPE_OPTIONS}
    onChange={(next) => onChange(next as WorkTemplateItem['dataType'])}
    popupMatchSelectWidth={false}
  />
)

const collisionDetection: CollisionDetection = (args) => {
  const pointerHits = pointerWithin(args)
  if (pointerHits.length > 0) return pointerHits
  return closestCenter(args)
}

const isFieldPaletteType = (type?: WorkPaletteType) =>
  Boolean(type && type !== 'task' && type !== 'subtask' && type !== 'section')

const collectTasks = (items: WorkTemplateItem[]): WorkTemplateItem[] =>
  items.flatMap((item) => (item.itemKind === 'section' ? collectTasks(item.children || []) : [item]))

const buildTaskNumbers = (items: WorkTemplateItem[]): Map<string, string> => {
  const numbers = new Map<string, string>()
  let taskCount = 0
  const walk = (list: WorkTemplateItem[]) => {
    list.forEach((item) => {
      if (item.itemKind === 'section') {
        walk(item.children || [])
        return
      }
      taskCount += 1
      numbers.set(item.id, String(taskCount))
      ;(item.subTasks || []).forEach((subTask, index) => {
        numbers.set(subTask.id, `${taskCount}.${index + 1}`)
      })
    })
  }
  walk(items)
  return numbers
}

const TaskNumber: React.FC<{ value?: string }> = ({ value }) =>
  value ? <span className="work-task-number">{value}.</span> : null

interface WorkTemplateCanvasProps {
  tasks: WorkTemplateItem[]
  isEditMode: boolean
  onChange: (tasks: WorkTemplateItem[]) => void
}

const HeadingEditInput: React.FC<{
  value: string
  placeholder: string
  editMode: boolean
  fontSize?: string
  fontWeight?: number
  onCommit: (value: string) => void
}> = ({ value, placeholder, editMode, fontSize = '13px', fontWeight = 500, onCommit }) => {
  const [isEditing, setIsEditing] = useState(false)

  React.useEffect(() => {
    if (!editMode) setIsEditing(false)
  }, [editMode])

  const finish = (next: string) => {
    if (next !== value) onCommit(next)
    setIsEditing(false)
  }

  if (!editMode || !isEditing) {
    return (
      <div
        className={`work-task-title${editMode ? ' is-editable' : ''}`}
        style={{ flex: 1, fontSize, fontWeight }}
        onClick={() => editMode && setIsEditing(true)}
      >
        {value || <span className="work-task-title-placeholder">{placeholder}</span>}
      </div>
    )
  }

  return (
    <Input
      className="work-heading-input"
      defaultValue={value}
      placeholder={placeholder}
      variant="borderless"
      autoFocus
      style={{ flex: 1, fontSize, fontWeight }}
      onFocus={(e) => e.target.select()}
      onBlur={(e) => finish(e.target.value)}
      onPressEnter={(e) => finish(e.currentTarget.value)}
    />
  )
}

const PaletteItem: React.FC<{ type: WorkPaletteType; label: string; disabled?: boolean }> = ({
  type,
  label,
  disabled
}) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette:${type}`,
    data: { fromPalette: true, paletteType: type },
    disabled
  })

  return (
    <button
      type="button"
      ref={setNodeRef}
      className={`work-template-palette-item${isDragging ? ' is-dragging' : ''}`}
      {...attributes}
      {...listeners}
    >
      <FontAwesomeIcon icon={PALETTE_ICONS[type]} className="palette-icon" />
      <span>{label}</span>
    </button>
  )
}

const InsertSlot: React.FC<{
  id: string
  data: Record<string, unknown>
  label?: string
  compact?: boolean
  isDragging: boolean
}> = ({ id, data, label = 'Insert here', compact, isDragging }) => {
  const { setNodeRef, isOver } = useDroppable({ id, data })
  const className = [
    'work-insert-slot',
    compact ? 'compact' : '',
    isOver ? 'is-over' : '',
    isDragging ? 'is-dragging' : ''
  ].filter(Boolean).join(' ')

  return (
    <div ref={setNodeRef} className={className}>
      <FontAwesomeIcon icon={faPlus} style={{ fontSize: 10 }} />
      <span>{label}</span>
    </div>
  )
}

const FieldPreview: React.FC<{ item: WorkTemplateItem }> = ({ item }) => {
  if (item.dataType === 'boolean') {
    return <Text type="secondary" style={{ fontSize: 12 }}>Yes / No</Text>
  }
  if (item.dataType === 'radio' || item.dataType === 'dropdown' || item.dataType === 'checkbox' || item.dataType === 'multiple_choice') {
    return (
      <div>
        {(item.options || []).map((option) => (
          <div key={option} style={{ fontSize: 12, color: '#595959', marginBottom: 4 }}>{option}</div>
        ))}
      </div>
    )
  }
  if (item.dataType === 'textarea') {
    return <div className="work-field-preview" style={{ background: '#F5F5F5', borderRadius: 4, padding: '8px 12px', fontSize: 12, color: '#bfbfbf' }}>Long answer</div>
  }
  if (item.dataType === 'image') {
    return <Text type="secondary" style={{ fontSize: 12 }}>Photo upload</Text>
  }
  if (item.dataType === 'three_phase_voltage') {
    return <Text type="secondary" style={{ fontSize: 12 }}>L-N, L-E, L-L, N-E</Text>
  }
  return <Text type="secondary" style={{ fontSize: 12 }}>{getDataTypeLabel(item.dataType)}</Text>
}

const FormDropArea: React.FC<{ taskCount: number; framed?: boolean; children: React.ReactNode }> = ({
  taskCount,
  framed,
  children
}) => {
  const { setNodeRef } = useDroppable({
    id: 'work-form-drop',
    data: { kind: 'insert-task', index: taskCount }
  })
  return (
    <div ref={setNodeRef} className={`work-template-form ${framed ? 'is-framed' : 'is-plain'}`}>
      {children}
    </div>
  )
}

const PreviewTaskRow: React.FC<{ item: WorkTemplateItem; title?: string; number?: string }> = ({ item, title, number }) => {
  const description = title || item.description
  const dataType = item.dataType || 'none'

  return (
    <div className="work-preview-task">
      <Row gutter={[6, 6]} align="middle">
        <Col flex="1">
          <div style={{ fontSize: 13, fontWeight: 600, color: '#333', padding: '4px 0', display: 'flex', gap: 8 }}>
            <TaskNumber value={number} />
            <span>
              {description || 'No description'}
              {item.required ? <span style={{ color: colors.primary.main, marginLeft: 4 }}>*</span> : null}
            </span>
          </div>
        </Col>
        <Col style={{ width: 160 }}>
          <Tag
            color={getDataTypeColor(dataType)}
            style={{ fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 4, border: 'none', margin: 0 }}
          >
            {getDataTypeLabel(dataType) || '-'}
          </Tag>
        </Col>
      </Row>
      {dataType !== 'none' && (
        <div className="task-options-container" style={{ marginTop: 8 }}>
          {dataType === 'boolean' && (
            <Radio.Group value="yes">
              <Space size={16}>
                <Radio value="yes" style={{ fontSize: 13 }}>Yes</Radio>
                <Radio value="no" style={{ fontSize: 13 }}>No</Radio>
              </Space>
            </Radio.Group>
          )}
          {(dataType === 'radio' || dataType === 'checkbox' || dataType === 'multiple_choice') && (
            <div>
              {(item.options || []).map((option) => (
                <div key={option} style={{ fontSize: 12, color: '#333', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{
                    width: 12,
                    height: 12,
                    border: '1px solid #d9d9d9',
                    borderRadius: dataType === 'radio' ? '50%' : 2,
                    background: '#fff'
                  }} />
                  <span>{option || 'Empty option'}</span>
                </div>
              ))}
            </div>
          )}
          {dataType === 'dropdown' && (
            <Input placeholder="Select an option" size="small" disabled />
          )}
          {dataType === 'textarea' && (
            <div style={{
              width: '100%',
              backgroundColor: '#F5F5F5',
              borderRadius: 4,
              padding: '8px 12px',
              fontSize: 12,
              color: '#bfbfbf',
              minHeight: 60
            }}>
              User will type a longer answer here
            </div>
          )}
          {(dataType === 'text' || dataType === 'number') && (
            <Input placeholder="Response" size="small" disabled />
          )}
          {dataType === 'date' && (
            <Input placeholder="Response" size="small" disabled />
          )}
          {dataType === 'image' && (
            <Button type="dashed" size="small" disabled>+ Upload Image</Button>
          )}
          {dataType === 'three_phase_voltage' && (
            <Text type="secondary" style={{ fontSize: 12 }}>L-N, L-E, L-L, N-E</Text>
          )}
        </div>
      )}
    </div>
  )
}

const PreviewTaskBlock: React.FC<{ item: WorkTemplateItem; numbers: Map<string, string> }> = ({ item, numbers }) => {
  const fields = item.fields || []
  const subTasks = item.subTasks || []
  const showAsSingleRow = fields.length <= 1 && subTasks.length === 0
  const number = numbers.get(item.id)

  if (showAsSingleRow) {
    const field = fields[0]
    return (
      <PreviewTaskRow
        item={field ? { ...field, required: field.required ?? item.required } : item}
        title={item.description}
        number={number}
      />
    )
  }

  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#333', padding: '4px 0 8px', display: 'flex', gap: 8 }}>
        <TaskNumber value={number} />
        <span>{item.description}</span>
      </div>
      {fields.map((field) => (
        <PreviewTaskRow key={field.id} item={field} />
      ))}
      {subTasks.map((subTask) => (
        <div key={subTask.id} style={{ marginLeft: 16 }}>
          <PreviewTaskBlock item={subTask} numbers={numbers} />
        </div>
      ))}
    </div>
  )
}

const WorkPreviewList: React.FC<{ tasks: WorkTemplateItem[] }> = ({ tasks }) => {
  const numbers = buildTaskNumbers(tasks)
  if (tasks.length === 0) {
    return <div className="work-template-empty">No tasks configured for this template yet.</div>
  }

  return (
    <div>
      {tasks.map((item) => {
        if (item.itemKind === 'section') {
          return (
            <div key={item.id} className="work-section-card work-section-card--preview">
              <div className="work-section-label">Section</div>
              <div className="work-task-title" style={{ fontSize: 16, marginBottom: 8 }}>{item.description}</div>
              {(item.children || []).map((child) => (
                <PreviewTaskBlock key={child.id} item={child} numbers={numbers} />
              ))}
            </div>
          )
        }
        return <PreviewTaskBlock key={item.id} item={item} numbers={numbers} />
      })}
    </div>
  )
}

const SortableFieldRow: React.FC<{
  item: WorkTemplateItem
  isEditMode: boolean
  isDraggingAnything?: boolean
  onUpdate: (id: string, updates: Partial<WorkTemplateItem>) => void
  onDelete: (id: string) => void
}> = ({ item, isEditMode, isDraggingAnything = false, onUpdate, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `field:${item.id}`,
    data: { kind: 'field', itemId: item.id },
    disabled: !isEditMode
  })

  const yesItems = item.yesItems || []
  const noItems = item.noItems || []
  const isBoolean = item.dataType === 'boolean'

  const renderBranch = (branch: BooleanBranch, items: WorkTemplateItem[]) => (
    <div className={`work-boolean-branch work-boolean-branch--${branch}`}>
      <div className="work-boolean-branch-label">
        If {branch === 'yes' ? 'Yes' : 'No'} → show (Optional)
      </div>
      <SortableContext items={items.map((child) => `field:${child.id}`)} strategy={verticalListSortingStrategy}>
        {isEditMode && (
          <InsertSlot
            id={`insert-branch:${item.id}:${branch}:0`}
            data={{ kind: 'insert-branch', fieldId: item.id, branch, index: 0 }}
            compact={items.length > 0}
            isDragging={isDraggingAnything}
            label="Drop an optional question or sub-task here"
          />
        )}
        {items.map((child, index) => (
          <React.Fragment key={child.id}>
            <SortableFieldRow
              item={child}
              isEditMode={isEditMode}
              isDraggingAnything={isDraggingAnything}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
            {isEditMode && (
              <InsertSlot
                id={`insert-branch:${item.id}:${branch}:${index + 1}`}
                data={{ kind: 'insert-branch', fieldId: item.id, branch, index: index + 1 }}
                compact
                isDragging={isDraggingAnything}
              />
            )}
          </React.Fragment>
        ))}
      </SortableContext>
      {!isEditMode && items.length === 0 && (
        <Text type="secondary" style={{ fontSize: 12 }}>No follow-up</Text>
      )}
    </div>
  )

  return (
    <div
      ref={setNodeRef}
      className={`work-field-row${isDragging ? ' is-dragging' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <div className="work-field-row-main">
        {isEditMode && (
          <div className="work-task-grip" {...attributes} {...listeners}>
            <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: 12 }} />
          </div>
        )}
        <div className="work-field-row-body">
          <HeadingEditInput
            value={item.description}
            placeholder="Field label"
            editMode={isEditMode}
            onCommit={(description) => onUpdate(item.id, { description })}
          />
          {item.required && !isEditMode ? <span style={{ color: colors.primary.main }}>*</span> : null}
          {isEditMode ? (
            <DataTypeSelect
              value={item.dataType}
              onChange={(dataType) => applyDataTypeChange(onUpdate, item, dataType)}
            />
          ) : (
            <Tag color={getDataTypeColor(item.dataType)} style={{ margin: 0, border: 'none', fontSize: 11 }}>
              {item.itemKind === 'subtask' && item.dataType === 'none'
                ? 'Sub-task'
                : getDataTypeLabel(item.dataType === 'boolean' ? 'boolean' : item.dataType)}
            </Tag>
          )}
          {isEditMode && (
            <>
              <Checkbox
                checked={Boolean(item.required)}
                onChange={(e) => onUpdate(item.id, { required: e.target.checked })}
              >
                Required
              </Checkbox>
              <Button
                type="text"
                size="small"
                icon={<FontAwesomeIcon icon={faTrash} />}
                onClick={() => onDelete(item.id)}
                style={{ color: colors.primary.main }}
              />
            </>
          )}
        </div>
      </div>
      {['radio', 'dropdown', 'checkbox', 'multiple_choice'].includes(item.dataType) && isEditMode && (
        <div style={{ marginTop: 8, marginLeft: isEditMode ? 26 : 0 }}>
          <Space direction="vertical" style={{ width: '100%' }} size={4}>
            {(item.options || ['']).map((option, optionIndex) => (
              <div key={`${item.id}-opt-${optionIndex}`} style={{ display: 'flex', gap: 8 }}>
                <Input
                  size="small"
                  value={option}
                  onChange={(e) => {
                    const next = [...(item.options || [])]
                    next[optionIndex] = e.target.value
                    onUpdate(item.id, { options: next })
                  }}
                />
                {(item.options || []).length > 1 && (
                  <Button
                    type="text"
                    size="small"
                    icon={<FontAwesomeIcon icon={faTrash} />}
                    onClick={() => onUpdate(item.id, { options: (item.options || []).filter((_, idx) => idx !== optionIndex) })}
                  />
                )}
              </div>
            ))}
            <Button
              type="text"
              size="small"
              onClick={() => onUpdate(item.id, { options: [...(item.options || []), `Option ${(item.options || []).length + 1}`] })}
            >
              + Add option
            </Button>
          </Space>
        </div>
      )}
      {isBoolean && (
        <div className="work-boolean-branches">
          {renderBranch('yes', yesItems)}
          {renderBranch('no', noItems)}
        </div>
      )}
      {!isEditMode && !isBoolean && (
        <div className="work-field-preview">
          <FieldPreview item={item} />
        </div>
      )}
      {!isEditMode && isBoolean && (
        <div className="work-field-preview">
          <FieldPreview item={item} />
        </div>
      )}
    </div>
  )
}

const SortableSubTaskCard: React.FC<{
  item: WorkTemplateItem
  number?: string
  isEditMode: boolean
  isDraggingAnything: boolean
  onUpdate: (id: string, updates: Partial<WorkTemplateItem>) => void
  onDelete: (id: string) => void
  onDuplicate: (item: WorkTemplateItem) => void
}> = ({ item, number, isEditMode, isDraggingAnything, onUpdate, onDelete, onDuplicate }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `subtask:${item.id}`,
    data: { kind: 'subtask', itemId: item.id, taskId: item.id },
    disabled: !isEditMode
  })
  const fields = item.fields || []

  return (
    <div
      ref={setNodeRef}
      className={`work-subtask-card${isDragging ? ' is-dragging' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <div className="work-task-header">
        {isEditMode && (
          <div className="work-task-grip" {...attributes} {...listeners}>
            <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: 12 }} />
          </div>
        )}
        <TaskNumber value={number} />
        <HeadingEditInput
          value={item.description}
          placeholder="Sub-task name"
          editMode={isEditMode}
          fontWeight={600}
          onCommit={(description) => onUpdate(item.id, { description })}
        />
        {isEditMode ? (
          <DataTypeSelect
            value={item.dataType}
            onChange={(dataType) => applyDataTypeChange(onUpdate, item, dataType)}
          />
        ) : item.dataType && item.dataType !== 'none' ? (
          <Tag color={getDataTypeColor(item.dataType)} style={{ margin: 0, border: 'none', fontSize: 11 }}>
            {getDataTypeLabel(item.dataType)}
          </Tag>
        ) : null}
        {isEditMode && (
          <Space size={4}>
            <Tooltip title="Duplicate">
              <Button type="text" size="small" icon={<FontAwesomeIcon icon={faCopy} />} onClick={() => onDuplicate(item)} />
            </Tooltip>
            <Button type="text" size="small" icon={<FontAwesomeIcon icon={faTrash} />} onClick={() => onDelete(item.id)} style={{ color: colors.primary.main }} />
          </Space>
        )}
      </div>
      {['radio', 'dropdown', 'checkbox', 'multiple_choice'].includes(item.dataType) && isEditMode && (
        <div style={{ marginTop: 8, marginLeft: 26 }}>
          <Space direction="vertical" style={{ width: '100%' }} size={4}>
            {(item.options || ['']).map((option, optionIndex) => (
              <div key={`${item.id}-opt-${optionIndex}`} style={{ display: 'flex', gap: 8 }}>
                <Input
                  size="small"
                  value={option}
                  onChange={(e) => {
                    const next = [...(item.options || [])]
                    next[optionIndex] = e.target.value
                    onUpdate(item.id, { options: next })
                  }}
                />
                {(item.options || []).length > 1 && (
                  <Button
                    type="text"
                    size="small"
                    icon={<FontAwesomeIcon icon={faTrash} />}
                    onClick={() => onUpdate(item.id, { options: (item.options || []).filter((_, idx) => idx !== optionIndex) })}
                  />
                )}
              </div>
            ))}
            <Button
              type="text"
              size="small"
              onClick={() => onUpdate(item.id, { options: [...(item.options || []), `Option ${(item.options || []).length + 1}`] })}
            >
              + Add option
            </Button>
          </Space>
        </div>
      )}
      {item.dataType === 'boolean' && (
        <div className="work-boolean-branches" style={{ marginLeft: 26 }}>
          {(['yes', 'no'] as BooleanBranch[]).map((branch) => {
            const items = branch === 'yes' ? item.yesItems || [] : item.noItems || []
            return (
              <div key={branch} className={`work-boolean-branch work-boolean-branch--${branch}`}>
                <div className="work-boolean-branch-label">If {branch === 'yes' ? 'Yes' : 'No'} → show (Optional)</div>
                <SortableContext items={items.map((child) => `field:${child.id}`)} strategy={verticalListSortingStrategy}>
                  {isEditMode && (
                    <InsertSlot
                      id={`insert-branch:${item.id}:${branch}:0`}
                      data={{ kind: 'insert-branch', fieldId: item.id, branch, index: 0 }}
                      compact={items.length > 0}
                      isDragging={isDraggingAnything}
                      label="Drop a question or sub-task here"
                    />
                  )}
                  {items.map((child, index) => (
                    <React.Fragment key={child.id}>
                      <SortableFieldRow
                        item={child}
                        isEditMode={isEditMode}
                        isDraggingAnything={isDraggingAnything}
                        onUpdate={onUpdate}
                        onDelete={onDelete}
                      />
                      {isEditMode && (
                        <InsertSlot
                          id={`insert-branch:${item.id}:${branch}:${index + 1}`}
                          data={{ kind: 'insert-branch', fieldId: item.id, branch, index: index + 1 }}
                          compact
                          isDragging={isDraggingAnything}
                        />
                      )}
                    </React.Fragment>
                  ))}
                </SortableContext>
              </div>
            )
          })}
        </div>
      )}
      <SortableContext items={fields.map((field) => `field:${field.id}`)} strategy={verticalListSortingStrategy}>
        {isEditMode && (
          <InsertSlot
            id={`insert-field:${item.id}:0`}
            data={{ kind: 'insert-field', containerId: item.id, index: 0 }}
            compact={fields.length > 0}
            isDragging={isDraggingAnything}
            label="Drop Yes/No, Photo, or Number here"
          />
        )}
        {fields.map((field, index) => (
          <React.Fragment key={field.id}>
            <SortableFieldRow
              item={field}
              isEditMode={isEditMode}
              isDraggingAnything={isDraggingAnything}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
            {isEditMode && (
              <InsertSlot
                id={`insert-field:${item.id}:${index + 1}`}
                data={{ kind: 'insert-field', containerId: item.id, index: index + 1 }}
                compact
                isDragging={isDraggingAnything}
              />
            )}
          </React.Fragment>
        ))}
      </SortableContext>
    </div>
  )
}

const SortableTaskCard: React.FC<{
  item: WorkTemplateItem
  numbers: Map<string, string>
  tasks: WorkTemplateItem[]
  isEditMode: boolean
  isDraggingAnything: boolean
  onUpdate: (id: string, updates: Partial<WorkTemplateItem>) => void
  onDelete: (id: string) => void
  onDuplicate: (item: WorkTemplateItem) => void
}> = ({ item, numbers, tasks, isEditMode, isDraggingAnything, onUpdate, onDelete, onDuplicate }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `task:${item.id}`,
    data: { kind: 'task', itemId: item.id },
    disabled: !isEditMode
  })
  const fields = item.fields || []
  const subTasks = item.subTasks || []
  const linkOptions = collectTasks(tasks)
    .filter((task) => task.id !== item.id)
    .map((task) => ({ value: task.id, label: task.description || 'Untitled task' }))

  return (
    <div
      ref={setNodeRef}
      className={`work-task-card${isDragging ? ' is-dragging' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <div className="work-task-header">
        {isEditMode && (
          <div className="work-task-grip" {...attributes} {...listeners}>
            <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: 13 }} />
          </div>
        )}
        <TaskNumber value={numbers.get(item.id)} />
        <HeadingEditInput
          value={item.description}
          placeholder="Task name"
          editMode={isEditMode}
          fontWeight={600}
          onCommit={(description) => onUpdate(item.id, { description })}
        />
        {isEditMode ? (
          <DataTypeSelect
            value={item.dataType}
            onChange={(dataType) => applyDataTypeChange(onUpdate, item, dataType)}
          />
        ) : item.dataType && item.dataType !== 'none' ? (
          <Tag color={getDataTypeColor(item.dataType)} style={{ margin: 0, border: 'none', fontSize: 11 }}>
            {getDataTypeLabel(item.dataType)}
          </Tag>
        ) : null}
        {isEditMode && (
          <Space size={4}>
            <Tooltip title="Duplicate">
              <Button type="text" size="small" icon={<FontAwesomeIcon icon={faCopy} />} onClick={() => onDuplicate(item)} />
            </Tooltip>
            <Button type="text" size="small" icon={<FontAwesomeIcon icon={faTrash} />} onClick={() => onDelete(item.id)} style={{ color: colors.primary.main }} />
          </Space>
        )}
      </div>
      {['radio', 'dropdown', 'checkbox', 'multiple_choice'].includes(item.dataType) && isEditMode && (
        <div style={{ marginTop: 8, marginLeft: 26 }}>
          <Space direction="vertical" style={{ width: '100%' }} size={4}>
            {(item.options || ['']).map((option, optionIndex) => (
              <div key={`${item.id}-opt-${optionIndex}`} style={{ display: 'flex', gap: 8 }}>
                <Input
                  size="small"
                  value={option}
                  onChange={(e) => {
                    const next = [...(item.options || [])]
                    next[optionIndex] = e.target.value
                    onUpdate(item.id, { options: next })
                  }}
                />
                {(item.options || []).length > 1 && (
                  <Button
                    type="text"
                    size="small"
                    icon={<FontAwesomeIcon icon={faTrash} />}
                    onClick={() => onUpdate(item.id, { options: (item.options || []).filter((_, idx) => idx !== optionIndex) })}
                  />
                )}
              </div>
            ))}
            <Button
              type="text"
              size="small"
              onClick={() => onUpdate(item.id, { options: [...(item.options || []), `Option ${(item.options || []).length + 1}`] })}
            >
              + Add option
            </Button>
          </Space>
        </div>
      )}
      {item.dataType === 'boolean' && (
        <div className="work-boolean-branches" style={{ marginLeft: 26 }}>
          {(['yes', 'no'] as BooleanBranch[]).map((branch) => {
            const branchItems = branch === 'yes' ? item.yesItems || [] : item.noItems || []
            return (
              <div key={branch} className={`work-boolean-branch work-boolean-branch--${branch}`}>
                <div className="work-boolean-branch-label">If {branch === 'yes' ? 'Yes' : 'No'} → show (Optional)</div>
                <SortableContext items={branchItems.map((child) => `field:${child.id}`)} strategy={verticalListSortingStrategy}>
                  {isEditMode && (
                    <InsertSlot
                      id={`insert-branch:${item.id}:${branch}:0`}
                      data={{ kind: 'insert-branch', fieldId: item.id, branch, index: 0 }}
                      compact={branchItems.length > 0}
                      isDragging={isDraggingAnything}
                      label="Drop a question or sub-task here"
                    />
                  )}
                  {branchItems.map((child, index) => (
                    <React.Fragment key={child.id}>
                      <SortableFieldRow
                        item={child}
                        isEditMode={isEditMode}
                        isDraggingAnything={isDraggingAnything}
                        onUpdate={onUpdate}
                        onDelete={onDelete}
                      />
                      {isEditMode && (
                        <InsertSlot
                          id={`insert-branch:${item.id}:${branch}:${index + 1}`}
                          data={{ kind: 'insert-branch', fieldId: item.id, branch, index: index + 1 }}
                          compact
                          isDragging={isDraggingAnything}
                        />
                      )}
                    </React.Fragment>
                  ))}
                </SortableContext>
              </div>
            )
          })}
        </div>
      )}

      <div className="work-nested-block">
        <SortableContext items={fields.map((field) => `field:${field.id}`)} strategy={verticalListSortingStrategy}>
          {isEditMode && (
            <InsertSlot
              id={`insert-field:${item.id}:0`}
              data={{ kind: 'insert-field', containerId: item.id, index: 0 }}
              compact={fields.length > 0}
              isDragging={isDraggingAnything}
              label="Drop Yes/No, Photo, or Number here"
            />
          )}
          {fields.map((field, index) => (
            <React.Fragment key={field.id}>
              <SortableFieldRow
                item={field}
                isEditMode={isEditMode}
                isDraggingAnything={isDraggingAnything}
                onUpdate={onUpdate}
                onDelete={onDelete}
              />
              {isEditMode && (
                <InsertSlot
                  id={`insert-field:${item.id}:${index + 1}`}
                  data={{ kind: 'insert-field', containerId: item.id, index: index + 1 }}
                  compact
                  isDragging={isDraggingAnything}
                />
              )}
            </React.Fragment>
          ))}
        </SortableContext>
      </div>

      <div className="work-nested-block">
        <SortableContext items={subTasks.map((subTask) => `subtask:${subTask.id}`)} strategy={verticalListSortingStrategy}>
          {isEditMode && (
            <InsertSlot
              id={`insert-subtask:${item.id}:0`}
              data={{ kind: 'insert-subtask', taskId: item.id, index: 0 }}
              compact={subTasks.length > 0}
              isDragging={isDraggingAnything}
              label="Drop a sub-task here"
            />
          )}
          {subTasks.map((subTask, index) => (
            <React.Fragment key={subTask.id}>
              <SortableSubTaskCard
                item={subTask}
                number={numbers.get(subTask.id)}
                isEditMode={isEditMode}
                isDraggingAnything={isDraggingAnything}
                onUpdate={onUpdate}
                onDelete={onDelete}
                onDuplicate={onDuplicate}
              />
              {isEditMode && (
                <InsertSlot
                  id={`insert-subtask:${item.id}:${index + 1}`}
                  data={{ kind: 'insert-subtask', taskId: item.id, index: index + 1 }}
                  compact
                  isDragging={isDraggingAnything}
                  label="Drop a sub-task here"
                />
              )}
            </React.Fragment>
          ))}
        </SortableContext>
      </div>
    </div>
  )
}

const SortableSectionCard: React.FC<{
  item: WorkTemplateItem
  numbers: Map<string, string>
  rootTasks: WorkTemplateItem[]
  isEditMode: boolean
  isDraggingAnything: boolean
  onUpdate: (id: string, updates: Partial<WorkTemplateItem>) => void
  onDelete: (id: string) => void
  onDuplicate: (item: WorkTemplateItem) => void
}> = ({ item, numbers, rootTasks, isEditMode, isDraggingAnything, onUpdate, onDelete, onDuplicate }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `task:${item.id}`,
    data: { kind: 'section', itemId: item.id },
    disabled: !isEditMode
  })
  const children = item.children || []

  return (
    <div
      ref={setNodeRef}
      className={`work-section-card${isDragging ? ' is-dragging' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <div className="work-section-label">Section</div>
      <div className="work-task-header">
        {isEditMode && (
          <div className="work-task-grip" {...attributes} {...listeners}>
            <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: 13 }} />
          </div>
        )}
        <HeadingEditInput
          value={item.description}
          placeholder="Section name"
          editMode={isEditMode}
          fontSize="16px"
          fontWeight={600}
          onCommit={(description) => onUpdate(item.id, { description })}
        />
        {isEditMode && (
          <Space size={4}>
            <Tooltip title="Duplicate">
              <Button type="text" size="small" icon={<FontAwesomeIcon icon={faCopy} />} onClick={() => onDuplicate(item)} />
            </Tooltip>
            <Button type="text" size="small" icon={<FontAwesomeIcon icon={faTrash} />} onClick={() => onDelete(item.id)} style={{ color: colors.primary.main }} />
          </Space>
        )}
      </div>
      <SortableContext items={children.map((child) => `task:${child.id}`)} strategy={verticalListSortingStrategy}>
        {isEditMode && (
          <InsertSlot
            id={`insert-section-task:${item.id}:0`}
            data={{ kind: 'insert-section-task', sectionId: item.id, index: 0 }}
            compact={children.length > 0}
            isDragging={isDraggingAnything}
            label="Drop a Task here"
          />
        )}
        {children.map((child, index) => (
          <React.Fragment key={child.id}>
            <SortableTaskCard
              item={child}
              numbers={numbers}
              tasks={rootTasks}
              isEditMode={isEditMode}
              isDraggingAnything={isDraggingAnything}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onDuplicate={onDuplicate}
            />
            {isEditMode && (
              <InsertSlot
                id={`insert-section-task:${item.id}:${index + 1}`}
                data={{ kind: 'insert-section-task', sectionId: item.id, index: index + 1 }}
                compact
                isDragging={isDraggingAnything}
                label="Drop a Task here"
              />
            )}
          </React.Fragment>
        ))}
      </SortableContext>
    </div>
  )
}

const WorkTemplateCanvas: React.FC<WorkTemplateCanvasProps> = ({
  tasks: incomingTasks,
  isEditMode,
  onChange
}) => {
  const [activeType, setActiveType] = useState<WorkPaletteType | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  // Older templates were stored as a flat list of items. migrateWorkTasks is
  // idempotent, so already-nested templates pass through unchanged.
  const tasks = useMemo(() => migrateWorkTasks(incomingTasks), [incomingTasks])
  const taskIds = useMemo(() => tasks.map((task) => `task:${task.id}`), [tasks])
  const numbers = useMemo(() => buildTaskNumbers(tasks), [tasks])

  const handleUpdate = (id: string, updates: Partial<WorkTemplateItem>) => {
    onChange(updateItemById(tasks, id, updates))
  }

  const handleDelete = (id: string) => {
    onChange(removeItemById(tasks, id))
  }

  const handleDuplicate = (item: WorkTemplateItem) => {
    const clone = cloneWithNewIds(item)
    if (item.itemKind === 'subtask') {
      const parentTask = tasks
        .flatMap((task) => [task, ...(task.children || [])])
        .find((task) => (task.subTasks || []).some((subTask) => subTask.id === item.id))
      if (parentTask) {
        const index = (parentTask.subTasks || []).findIndex((subTask) => subTask.id === item.id) + 1
        onChange(insertSubTaskInTask(tasks, parentTask.id, index, clone))
        return
      }
    }
    const parentSection = tasks.find((task) => (task.children || []).some((child) => child.id === item.id))
    if (parentSection && item.itemKind !== 'section') {
      const index = (parentSection.children || []).findIndex((child) => child.id === item.id) + 1
      onChange(insertTaskInSection(tasks, parentSection.id, index, clone))
      return
    }
    const index = tasks.findIndex((task) => task.id === item.id)
    onChange(insertTaskAt(tasks, index === -1 ? tasks.length : index + 1, clone))
  }

  const handleDragStart = (event: DragStartEvent) => {
    const paletteType = event.active.data.current?.paletteType as WorkPaletteType | undefined
    setActiveType(paletteType || null)
    setIsDragging(true)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveType(null)
    setIsDragging(false)
    if (!over) return

    const overData = over.data.current || {}
    const activeData = active.data.current || {}
    const paletteType = activeData.paletteType as WorkPaletteType | undefined
    const fromPalette = Boolean(activeData.fromPalette)

    if (fromPalette && paletteType) {
      const created = createFromPalette(paletteType)

      if (paletteType === 'section') {
        if (overData.kind === 'insert-task') {
          onChange(insertTaskAt(tasks, Number(overData.index) || 0, created))
          return
        }
        if (overData.kind === 'task' || overData.kind === 'section') {
          const index = tasks.findIndex((task) => task.id === overData.itemId)
          onChange(insertTaskAt(tasks, index === -1 ? tasks.length : index + 1, created))
        }
        return
      }

      if (paletteType === 'task') {
        if (overData.kind === 'insert-section-task') {
          onChange(insertTaskInSection(tasks, String(overData.sectionId), Number(overData.index) || 0, created))
          return
        }
        if (overData.kind === 'section') {
          const section = findItemById(tasks, String(overData.itemId))
          onChange(insertTaskInSection(tasks, String(overData.itemId), section?.children?.length || 0, created))
          return
        }
        if (overData.kind === 'insert-task') {
          onChange(insertTaskAt(tasks, Number(overData.index) || 0, created))
          return
        }
        if (overData.kind === 'task') {
          const index = tasks.findIndex((task) => task.id === overData.itemId)
          if (index !== -1) {
            onChange(insertTaskAt(tasks, index + 1, created))
            return
          }
          const parentSection = tasks.find((task) => (task.children || []).some((child) => child.id === overData.itemId))
          if (parentSection) {
            const childIndex = (parentSection.children || []).findIndex((child) => child.id === overData.itemId)
            onChange(insertTaskInSection(tasks, parentSection.id, childIndex + 1, created))
          }
        }
        return
      }

      if (paletteType === 'subtask') {
        if (overData.kind === 'insert-branch') {
          onChange(
            insertBranchItem(
              tasks,
              String(overData.fieldId),
              overData.branch as BooleanBranch,
              Number(overData.index) || 0,
              created
            )
          )
          return
        }
        if (overData.kind === 'insert-subtask') {
          onChange(insertSubTaskInTask(tasks, String(overData.taskId), Number(overData.index) || 0, created))
          return
        }
        if (overData.kind === 'task') {
          const parent = findItemById(tasks, String(overData.itemId))
          onChange(insertSubTaskInTask(tasks, String(overData.itemId), parent?.subTasks?.length || 0, created))
        }
        return
      }

      if (isFieldPaletteType(paletteType)) {
        if (overData.kind === 'insert-branch') {
          onChange(
            insertBranchItem(
              tasks,
              String(overData.fieldId),
              overData.branch as BooleanBranch,
              Number(overData.index) || 0,
              created
            )
          )
          return
        }
        if (overData.kind === 'insert-field') {
          onChange(insertFieldInContainer(tasks, String(overData.containerId), Number(overData.index) || 0, created))
          return
        }
        if (overData.kind === 'field') {
          const branchParent = findBranchParent(tasks, String(overData.itemId))
          if (branchParent) {
            onChange(
              insertBranchItem(tasks, branchParent.fieldId, branchParent.branch, branchParent.index, created)
            )
            return
          }
          const parent = findFieldParent(tasks, String(overData.itemId))
          if (parent) {
            onChange(insertFieldInContainer(tasks, parent.containerId, parent.index, created))
          }
          return
        }
        if (overData.kind === 'task' || overData.kind === 'subtask') {
          const container = findItemById(tasks, String(overData.itemId))
          onChange(insertFieldInContainer(tasks, String(overData.itemId), container?.fields?.length || 0, created))
          return
        }
        if (overData.kind === 'insert-task') {
          const wrapper = createFromPalette('task')
          wrapper.fields = [created]
          onChange(insertTaskAt(tasks, Number(overData.index) || 0, wrapper))
          return
        }
        if (overData.kind === 'insert-section-task' || overData.kind === 'section') {
          const wrapper = createFromPalette('task')
          wrapper.fields = [created]
          const sectionId = overData.kind === 'section' ? String(overData.itemId) : String(overData.sectionId)
          const section = findItemById(tasks, sectionId)
          const index = overData.kind === 'insert-section-task' ? Number(overData.index) || 0 : section?.children?.length || 0
          onChange(insertTaskInSection(tasks, sectionId, index, wrapper))
        }
      }
      return
    }

    if (activeData.kind === 'task' && (overData.kind === 'insert-task' || overData.kind === 'task' || overData.kind === 'insert-section-task' || overData.kind === 'section')) {
      const moved = findItemById(tasks, String(activeData.itemId))
      if (!moved || moved.itemKind === 'section') {
        if (moved?.itemKind === 'section' && (overData.kind === 'insert-task' || overData.kind === 'section' || overData.kind === 'task')) {
          const toIndex = overData.kind === 'insert-task'
            ? Number(overData.index) || 0
            : tasks.findIndex((task) => task.id === overData.itemId)
          onChange(moveTaskToIndex(tasks, String(activeData.itemId), toIndex < 0 ? tasks.length : toIndex))
        }
        return
      }
      if (overData.kind === 'insert-section-task' || overData.kind === 'section') {
        const without = removeItemById(tasks, moved.id)
        const sectionId = overData.kind === 'section' ? String(overData.itemId) : String(overData.sectionId)
        const section = findItemById(without, sectionId)
        const index = overData.kind === 'insert-section-task' ? Number(overData.index) || 0 : section?.children?.length || 0
        onChange(insertTaskInSection(without, sectionId, index, moved))
        return
      }
      const toIndex = overData.kind === 'insert-task'
        ? Number(overData.index) || 0
        : tasks.findIndex((task) => task.id === overData.itemId)
      if (toIndex === -1 && overData.kind === 'task') {
        const parentSection = tasks.find((task) => (task.children || []).some((child) => child.id === overData.itemId))
        if (parentSection) {
          const without = removeItemById(tasks, moved.id)
          const childIndex = (parentSection.children || []).findIndex((child) => child.id === overData.itemId)
          onChange(insertTaskInSection(without, parentSection.id, childIndex + 1, moved))
          return
        }
      }
      const without = removeItemById(tasks, moved.id)
      onChange(insertTaskAt(without, toIndex < 0 ? without.length : Math.min(toIndex, without.length), moved))
      return
    }

    if (activeData.kind === 'section' && (overData.kind === 'insert-task' || overData.kind === 'section' || overData.kind === 'task')) {
      const toIndex = overData.kind === 'insert-task'
        ? Number(overData.index) || 0
        : tasks.findIndex((task) => task.id === overData.itemId)
      onChange(moveTaskToIndex(tasks, String(activeData.itemId), toIndex < 0 ? tasks.length : toIndex))
      return
    }

    if (activeData.kind === 'field') {
      const moved = findItemById(tasks, String(activeData.itemId))
      if (!moved) return
      const without = removeItemById(tasks, moved.id)
      if (overData.kind === 'insert-branch') {
        onChange(
          insertBranchItem(
            without,
            String(overData.fieldId),
            overData.branch as BooleanBranch,
            Number(overData.index) || 0,
            moved
          )
        )
        return
      }
      if (overData.kind === 'insert-field') {
        onChange(insertFieldInContainer(without, String(overData.containerId), Number(overData.index) || 0, moved))
        return
      }
      if (overData.kind === 'field') {
        const branchParent = findBranchParent(without, String(overData.itemId))
        if (branchParent) {
          onChange(
            insertBranchItem(without, branchParent.fieldId, branchParent.branch, branchParent.index, moved)
          )
          return
        }
        const parent = findFieldParent(without, String(overData.itemId))
        if (parent) {
          onChange(insertFieldInContainer(without, parent.containerId, parent.index, moved))
        }
        return
      }
      if (overData.kind === 'task' || overData.kind === 'subtask') {
        const container = findItemById(without, String(overData.itemId))
        onChange(insertFieldInContainer(without, String(overData.itemId), container?.fields?.length || 0, moved))
      }
      return
    }

    if (activeData.kind === 'subtask' && (overData.kind === 'insert-subtask' || overData.kind === 'task' || overData.kind === 'insert-branch')) {
      const moved = findItemById(tasks, String(activeData.itemId))
      if (!moved) return
      const without = removeItemById(tasks, moved.id)
      if (overData.kind === 'insert-branch') {
        onChange(
          insertBranchItem(
            without,
            String(overData.fieldId),
            overData.branch as BooleanBranch,
            Number(overData.index) || 0,
            moved
          )
        )
        return
      }
      if (overData.kind === 'insert-subtask') {
        onChange(insertSubTaskInTask(without, String(overData.taskId), Number(overData.index) || 0, moved))
        return
      }
      const parent = findItemById(without, String(overData.itemId))
      onChange(insertSubTaskInTask(without, String(overData.itemId), parent?.subTasks?.length || 0, moved))
    }
  }

  if (!isEditMode) {
    return (
      <div className="work-template-canvas">
        <div className="work-template-form is-plain">
          <WorkPreviewList tasks={tasks} />
        </div>
      </div>
    )
  }

  return (
    <DndContext
      sensors={isEditMode ? sensors : []}
      collisionDetection={collisionDetection}
      onDragStart={isEditMode ? handleDragStart : undefined}
      onDragEnd={isEditMode ? handleDragEnd : undefined}
      onDragCancel={() => {
        setActiveType(null)
        setIsDragging(false)
      }}
    >
      <div className="work-template-canvas">
        <FormDropArea taskCount={tasks.length} framed={false}>
          <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
            {isEditMode && (
              <InsertSlot
                id="insert-task:0"
                data={{ kind: 'insert-task', index: 0 }}
                compact={tasks.length > 0}
                isDragging={isDragging}
                label={tasks.length === 0 ? 'Drag Section or Task from the right, then drop Yes/No, Photo, or Number inside a task.' : 'Insert here'}
              />
            )}
            {tasks.length === 0 && !isEditMode && (
              <div className="work-template-empty">No tasks configured for this template yet.</div>
            )}
            {tasks.map((task, index) => (
              <React.Fragment key={task.id}>
                {task.itemKind === 'section' ? (
                  <SortableSectionCard
                    item={task}
                    numbers={numbers}
                    rootTasks={tasks}
                    isEditMode={isEditMode}
                    isDraggingAnything={isDragging}
                    onUpdate={handleUpdate}
                    onDelete={handleDelete}
                    onDuplicate={handleDuplicate}
                  />
                ) : (
                  <SortableTaskCard
                    item={task}
                    numbers={numbers}
                    tasks={tasks}
                    isEditMode={isEditMode}
                    isDraggingAnything={isDragging}
                    onUpdate={handleUpdate}
                    onDelete={handleDelete}
                    onDuplicate={handleDuplicate}
                  />
                )}
                {isEditMode && (
                  <InsertSlot
                    id={`insert-task:${index + 1}`}
                    data={{ kind: 'insert-task', index: index + 1 }}
                    compact
                    isDragging={isDragging}
                  />
                )}
              </React.Fragment>
            ))}
          </SortableContext>
        </FormDropArea>

        {isEditMode && (
          <aside className="work-template-palette">
            <div className="work-template-palette-title">Add field</div>
            <div className="work-template-palette-section">Layout</div>
            {WORK_PALETTE_LAYOUT.map((item) => (
              <PaletteItem key={item.type} type={item.type} label={item.label} />
            ))}
            <div className="work-template-palette-section">Input</div>
            {WORK_PALETTE_FIELDS.map((item) => (
              <PaletteItem key={item.type} type={item.type} label={item.label} />
            ))}
          </aside>
        )}
      </div>

      <DragOverlay>
        {activeType ? (
          <div className="work-drag-overlay">
            <FontAwesomeIcon icon={PALETTE_ICONS[activeType]} />
            {PALETTE_LABELS[activeType]}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

export default WorkTemplateCanvas
