import React, { useMemo, useState, useRef, createContext, useContext } from 'react'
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
  Radio,
  Popover,
  Upload,
  message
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
  faClone,
  faFont,
  faGripVertical,
  faHashtag,
  faLayerGroup,
  faListUl,
  faObjectGroup,
  faPlus,
  faMinus,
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
import {
  getDataTypeColor,
  getDataTypeLabel,
  getDataTypeOptions,
  isMediaAttachmentType,
  maxMultiInputSlots,
  showsPerSlotRemarks
} from '../../utils/checklistDataTypes'
import {
  WORK_PALETTE_FIELDS,
  WORK_PALETTE_LAYOUT,
  WorkPaletteType,
  WorkTemplateItem,
  cloneWithNewIds,
  createFlatTaskFromPalette,
  createFromPalette,
  findItemById,
  getOptionRevealState,
  insertTaskAt,
  insertTaskInSection,
  isOptionLinkType,
  isYesNoField,
  migrateWorkTasks,
  moveTaskToIndex,
  padOptionLinks,
  removeItemById,
  updateItemById,
  buildTaskNumbers
} from '../../utils/workTemplateModel'
import { WorkChecklistItem } from '../../utils/templateChecklistGroups'
import WorkChecklistTaskItem from '../../components/WorkChecklistTaskItem/WorkChecklistTaskItem'
import './WorkTemplateCanvas.css'

const { Text } = Typography
const { TextArea } = Input

const PALETTE_ICONS: Record<WorkPaletteType, typeof faListUl> = {
  section: faObjectGroup,
  task: faListUl,
  subtask: faLayerGroup,
  boolean: faCircleCheck,
  none: faMinus,
  text: faFont,
  textarea: faAlignLeft,
  number: faHashtag,
  date: faCalendar,
  media: faCamera,
  radio: faCircleCheck,
  multiple_choice: faCheckSquare,
  dropdown: faCaretDown,
  three_phase_voltage: faBolt
}

const PALETTE_LABELS: Record<WorkPaletteType, string> = {
  section: 'Checklist',
  task: 'Task',
  subtask: 'Sub-task',
  boolean: 'Radio',
  none: 'None',
  text: 'Short text',
  textarea: 'Long text',
  number: 'Number',
  date: 'Date',
  media: 'Media',
  radio: 'Radio',
  multiple_choice: 'Multiple Choice',
  dropdown: 'Dropdown',
  three_phase_voltage: '3-phase voltage'
}

/** Work templates: no email, Yes/No, or checkbox — Multiple Choice covers multi-select */
const WORK_DATA_TYPE_OPTIONS = [
  { value: 'none', label: 'None' },
  ...getDataTypeOptions().filter(
    (opt) =>
      opt.value !== 'email' &&
      opt.value !== 'boolean' &&
      opt.value !== 'none' &&
      opt.value !== 'checkbox'
  )
]

const canHaveReadOnlyContent = (dataType?: string) =>
  dataType === 'text' || dataType === 'textarea' || dataType === 'media'

const isParagraphTextField = (item: Pick<WorkTemplateItem, 'dataType' | 'isReadOnly'>) =>
  Boolean(item.isReadOnly && (item.dataType === 'text' || item.dataType === 'textarea'))

const ReadOnlyParagraph: React.FC<{ text?: string }> = ({ text }) => {
  const value = String(text ?? '')
  if (!value.trim()) return null
  return <p className="work-readonly-paragraph">{value}</p>
}

const applyDataTypeChange = (
  onUpdate: (id: string, updates: Partial<WorkTemplateItem>) => void,
  item: WorkTemplateItem,
  dataType: WorkTemplateItem['dataType']
) => {
  const updates: Partial<WorkTemplateItem> = { dataType }
  const choiceTypes = ['multiple_choice', 'radio', 'dropdown', 'checkbox']
  const multiResponseTypes = ['text', 'number', 'date', 'media', 'image']
  if (choiceTypes.includes(dataType) && (!item.options || item.options.length === 0)) {
    updates.options = ['Option 1', 'Option 2']
    updates.isMultiple = undefined
  }
  if (multiResponseTypes.includes(dataType)) {
    // Response + remarks rows (options store remark labels)
    if (choiceTypes.includes(item.dataType) || !item.options?.length) {
      updates.options = ['']
    }
    updates.isMultiple = (updates.options || item.options || []).length > 1
  }
  if (
    !choiceTypes.includes(dataType) &&
    !multiResponseTypes.includes(dataType) &&
    (choiceTypes.includes(item.dataType) || multiResponseTypes.includes(item.dataType))
  ) {
    updates.options = undefined
    updates.isMultiple = undefined
  }
  if (!isOptionLinkType(dataType) && isOptionLinkType(item.dataType)) {
    updates.optionLinkedTaskIds = undefined
  }
  // Legacy boolean → editable radio
  if (dataType === 'boolean') {
    updates.dataType = 'radio'
    updates.choiceStyle = 'radio'
    updates.selectionType = 'single'
    updates.options = item.options?.length ? item.options : ['Option 1', 'Option 2']
  }
  if (dataType === 'radio') {
    updates.choiceStyle = 'radio'
    updates.selectionType = 'single'
  }
  if (dataType === 'checkbox') {
    updates.dataType = 'multiple_choice'
    updates.selectionType = 'multiple'
    updates.isMultiple = true
    if (!item.options?.length) updates.options = ['Option 1', 'Option 2']
  }
  if (dataType === 'multiple_choice') {
    updates.selectionType = 'multiple'
    updates.isMultiple = true
  }
  if (!canHaveReadOnlyContent(updates.dataType || dataType) && item.isReadOnly) {
    updates.isReadOnly = false
    updates.readOnlyMode = 'never'
  }
  onUpdate(item.id, updates)
}

const isMultiResponseType = (dataType?: string) =>
  dataType === 'text' || dataType === 'number' || dataType === 'date' || isMediaAttachmentType(dataType)

/** Text/Number/Date/Media: response or upload slot(s) with optional remark labels (+ Add Another). */
const MultiResponseEntriesEditor: React.FC<{
  item: WorkTemplateItem
  isEditMode: boolean
  onUpdate: (id: string, updates: Partial<WorkTemplateItem>) => void
  style?: React.CSSProperties
}> = ({ item, isEditMode, onUpdate, style }) => {
  const isTextType = item.dataType === 'text'
  const isMediaType = isMediaAttachmentType(item.dataType)
  const readOnlyLocked = Boolean(item.isReadOnly && (isTextType || isMediaType))
  const values = item.defaultValue
    ? item.defaultValue.split('\n')
    : []
  if (!isMultiResponseType(item.dataType)) return null

  const entries = item.options?.length ? item.options : ['']
  const maxSlots = maxMultiInputSlots(item.dataType)
  const showRemarks = showsPerSlotRemarks(item.dataType, entries.length)
  const uploadLabel = item.dataType === 'image' ? 'image' : 'media'
  const uploadAccept = item.dataType === 'image' ? 'image/*' : 'image/*,video/*,.pdf,.doc,.docx'

  const slotPreview = (index: number) =>
    values[index] || (entries.length === 1 ? item.defaultValue : '') || ''

  const updateValueAt = (index: number, value: string) => {
    const next = entries.map((_, i) => values[i] || '')
    next[index] = value
    onUpdate(item.id, { defaultValue: next.join('\n') })
  }

  const renderMediaControl = (index: number, interactive: boolean) => {
    const src = slotPreview(index)
    const isImage = typeof src === 'string' && (src.startsWith('data:image') || /\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(src))
    if (interactive) {
      return (
        <Upload
          accept={uploadAccept}
          showUploadList={false}
          beforeUpload={(file) => {
            const reader = new FileReader()
            reader.onload = () => updateValueAt(index, String(reader.result || ''))
            reader.readAsDataURL(file)
            return false
          }}
        >
          {isImage ? (
            <img
              src={src}
              alt=""
              style={{ maxWidth: 180, maxHeight: 120, borderRadius: 6, objectFit: 'cover', display: 'block' }}
            />
          ) : (
            <Button type="dashed" size="small">
              + {readOnlyLocked ? `Attach ${uploadLabel} to template` : `Upload ${uploadLabel}`}
            </Button>
          )}
        </Upload>
      )
    }
    return (
      <Button type="dashed" size="small" disabled>
        + Upload {uploadLabel}
      </Button>
    )
  }

  if (!isEditMode) {
    if (readOnlyLocked) {
      return (
        <div style={style}>
          <Space direction="vertical" style={{ width: '100%' }} size={4}>
            {entries.map((_, index) => {
              const text = slotPreview(index)
              if (isMediaType) {
                const src = String(text || '')
                if (!src.trim() && entries.length === 1) return null
                return (
                  <div key={`${item.id}-preview-${index}`} className="work-choice-option-row">
                    {src.trim() && (src.startsWith('data:image') || /\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(src)) ? (
                      <img src={src} alt="" style={{ maxWidth: 180, maxHeight: 120, borderRadius: 6, objectFit: 'cover' }} />
                    ) : (
                      renderMediaControl(index, false)
                    )}
                    {showRemarks && (
                      <Text type="secondary" style={{ flex: 1, fontSize: 12 }}>
                        {entries[index] || `Remarks ${index + 1}`}
                      </Text>
                    )}
                  </div>
                )
              }
              if (!String(text).trim()) return null
              return (
                <div key={`${item.id}-preview-${index}`}>
                  {entries.length > 1 && (
                    <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
                      {entries[index] || `Remarks ${index + 1}`}
                    </Text>
                  )}
                  <ReadOnlyParagraph text={text} />
                </div>
              )
            })}
          </Space>
        </div>
      )
    }
    return (
      <div style={style}>
        <Space direction="vertical" style={{ width: '100%' }} size={4}>
          {entries.map((_, index) => (
            <div key={`${item.id}-preview-${index}`} className="work-choice-option-row">
              {isMediaType ? (
                renderMediaControl(index, false)
              ) : (
                <Input
                  placeholder="Response"
                  size="small"
                  disabled
                  type={item.dataType === 'number' ? 'number' : 'text'}
                  style={{ flex: 3 }}
                />
              )}
              {showRemarks && (
                <Text type="secondary" style={{ flex: 1, fontSize: 12 }}>
                  {entries[index] || `Remarks ${index + 1}`}
                </Text>
              )}
            </div>
          ))}
        </Space>
      </div>
    )
  }

  return (
    <div style={style} onClick={(e) => e.stopPropagation()}>
      <Space direction="vertical" style={{ width: '100%' }} size={4}>
        {entries.map((option, optionIndex) => (
          <div key={`${item.id}-resp-${optionIndex}`} className="work-choice-option-row">
            <div style={{ flex: 3, minWidth: 0 }}>
              {isMediaType ? (
                renderMediaControl(optionIndex, readOnlyLocked)
              ) : (
                <Input
                  placeholder={readOnlyLocked ? 'Enter template text' : 'Response'}
                  size="small"
                  disabled={!readOnlyLocked && isEditMode}
                  readOnly={!readOnlyLocked}
                  value={readOnlyLocked ? values[optionIndex] || '' : undefined}
                  onChange={(e) => updateValueAt(optionIndex, e.target.value)}
                  type={item.dataType === 'number' ? 'number' : 'text'}
                />
              )}
            </div>
            {showRemarks && (
              <Input
                value={option}
                onChange={(e) => {
                  const next = [...entries]
                  next[optionIndex] = e.target.value
                  onUpdate(item.id, { options: next, isMultiple: entries.length > 1 || Boolean(e.target.value) })
                }}
                placeholder={entries.length === 1 && isMediaType ? 'Remarks' : `Remarks ${optionIndex + 1}`}
                size="small"
                style={{ flex: 1 }}
              />
            )}
            {entries.length > 1 && (
              <Button
                type="text"
                danger
                size="small"
                icon={<FontAwesomeIcon icon={faTrash} />}
                onClick={() => {
                  const next = entries.filter((_, i) => i !== optionIndex)
                  onUpdate(item.id, {
                    options: next.length > 0 ? next : [''],
                    isMultiple: next.length > 1
                  })
                }}
              />
            )}
          </div>
        ))}
        {entries.length < maxSlots && (
          <Button
            type="text"
            size="small"
            onClick={() =>
              onUpdate(item.id, {
                options: [...entries, ''],
                isMultiple: true
              })
            }
          >
            + Add Another
          </Button>
        )}
      </Space>
    </div>
  )
}

const DataTypeSelect: React.FC<{
  value: string
  onChange: (value: WorkTemplateItem['dataType']) => void
  width?: number | string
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

type BuilderUiContextValue = {
  selectedId: string | null
  setSelectedId: (id: string | null) => void
  rootTasks: WorkTemplateItem[]
  onUpdate: (id: string, updates: Partial<WorkTemplateItem>) => void
  onDelete: (id: string) => void
  onDuplicate: (item: WorkTemplateItem) => void
  clipboard: WorkTemplateItem | null
  onCut: (item: WorkTemplateItem) => void
  onCopy: (item: WorkTemplateItem) => void
  onPaste: (afterId: string) => void
  onAddAfter: (afterId: string, type: WorkPaletteType) => void
  onShrink: (id: string) => void
  onGrow: (id: string) => void
}

const BuilderUiContext = createContext<BuilderUiContextValue | null>(null)

const useBuilderUi = () => {
  const ctx = useContext(BuilderUiContext)
  if (!ctx) throw new Error('useBuilderUi requires BuilderUiContext')
  return ctx
}



/** Clickable "+ Add task" button at the bottom of a task/section/branch */
const InlineAddButton: React.FC<{
  onAdd: (type: WorkPaletteType) => void
  label?: string
  allowedTypes?: WorkPaletteType[]
}> = ({ onAdd, label = '+ Add task', allowedTypes }) => {
  const [open, setOpen] = useState(false)

  const paletteOptions: Array<{ type: WorkPaletteType; label: string }> = [
    ...WORK_PALETTE_LAYOUT,
    ...WORK_PALETTE_FIELDS
  ].filter((opt) => !allowedTypes || allowedTypes.includes(opt.type))

  if (paletteOptions.length === 0) return null

  if (paletteOptions.length === 1 && paletteOptions[0].type === 'section') {
    return (
      <button
        type="button"
        className="work-inline-add-btn"
        onClick={(e) => {
          e.stopPropagation()
          onAdd('section')
        }}
      >
        {label}
      </button>
    )
  }

  const content = (
    <div style={{ width: 200 }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Add task</div>
      {paletteOptions.map((opt) => (
        <div
          key={opt.type}
          style={{
            padding: '6px 8px',
            cursor: 'pointer',
            borderRadius: 4,
            fontSize: 13,
            color: '#334155',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = '#f1f5f9' }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'transparent' }}
          onClick={(e) => {
            e.stopPropagation()
            onAdd(opt.type)
            setOpen(false)
          }}
        >
          <FontAwesomeIcon icon={PALETTE_ICONS[opt.type]} style={{ color: '#64748b', width: 14 }} />
          {opt.label}
        </div>
      ))}
    </div>
  )

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      content={content}
      trigger="click"
      placement="bottomLeft"
      destroyTooltipOnHide
      getPopupContainer={() => document.body}
      overlayStyle={{ zIndex: 1200 }}
    >
      <button
        type="button"
        className="work-inline-add-btn"
        onClick={(e) => e.stopPropagation()}
      >
        {label}
      </button>
    </Popover>
  )
}

const collisionDetection: CollisionDetection = (args) => {
  const pointerHits = pointerWithin(args)
  if (pointerHits.length > 0) return pointerHits
  return closestCenter(args)
}

const isFieldPaletteType = (type?: WorkPaletteType) =>
  Boolean(type && type !== 'task' && type !== 'subtask' && type !== 'section' && type !== 'none')

/** Root structure is exclusive: checklist-based OR flat tasks — never both. */
export type RootStructureMode = 'empty' | 'checklist' | 'flat'

export const getRootStructureMode = (items: WorkTemplateItem[]): RootStructureMode => {
  const hasChecklist = items.some((item) => item.itemKind === 'section')
  const hasFlatTask = items.some((item) => item.itemKind !== 'section')
  if (hasChecklist) return 'checklist'
  if (hasFlatTask) return 'flat'
  return 'empty'
}

const STRUCTURE_MODE_MESSAGES = {
  checklistBlocksTask:
    'This template uses checklists. Add another checklist, then add tasks inside it.',
  flatBlocksChecklist:
    'This template uses standalone tasks. Remove those tasks first if you want to use checklists.'
} as const

const collectTasks = (items: WorkTemplateItem[]): WorkTemplateItem[] =>
  items.flatMap((item) => (item.itemKind === 'section' ? collectTasks(item.children || []) : [item]))

const numberedTaskSelectOptions = (
  tasks: WorkTemplateItem[],
  numbers: Map<string, string>,
  excludeId: string
) =>
  collectTasks(tasks)
    .filter((task) => task.id !== excludeId)
    .map((task) => ({
      value: task.id,
      label: numbers.get(task.id)
        ? `${numbers.get(task.id)}. ${task.description || 'Untitled task'}`
        : task.description || 'Untitled task'
    }))

const TaskNumber: React.FC<{ value?: string }> = ({ value }) =>
  value ? <span className="work-task-number">{value}.</span> : null

interface WorkTemplateCanvasProps {
  tasks: WorkTemplateItem[]
  isEditMode: boolean
  onChange: (tasks: WorkTemplateItem[]) => void
  selectionMode?: boolean
  selectedIds?: string[]
  onToggleSelect?: (id: string) => void
}

const ExpandAllControl: React.FC<{ visible: boolean; allExpanded: boolean; onToggle: () => void }> = ({
  visible,
  allExpanded,
  onToggle
}) => {
  if (!visible) return null
  return (
    <div className="work-section-expand-bar">
      <button type="button" className="work-section-expand-all" onClick={onToggle}>
        {allExpanded ? 'Collapse All' : 'Expand All'}
      </button>
    </div>
  )
}

const useSectionExpand = (tasks: WorkTemplateItem[]) => {
  const sectionIds = useMemo(
    () => tasks.filter((task) => task.itemKind === 'section').map((task) => task.id),
    [tasks]
  )
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set())

  const expandedIds = useMemo(() => {
    const next = new Set<string>()
    sectionIds.forEach((id) => {
      if (!collapsedIds.has(id)) next.add(id)
    })
    return next
  }, [sectionIds, collapsedIds])

  const allExpanded = sectionIds.length > 0 && sectionIds.every((id) => !collapsedIds.has(id))

  const toggleSection = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    setCollapsedIds(allExpanded ? new Set(sectionIds) : new Set())
  }

  const expandSection = (id: string) => {
    setCollapsedIds((prev) => {
      if (!prev.has(id)) return prev
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }

  return { sectionIds, expandedIds, allExpanded, toggleSection, toggleAll, expandSection }
}

const HeadingEditInput: React.FC<{
  value: string
  placeholder: string
  editMode: boolean
  fontSize?: string
  fontWeight?: number
  className?: string
  onCommit: (value: string) => void
}> = ({ value, placeholder, editMode, fontSize = '13px', fontWeight = 500, className, onCommit }) => {
  const [isEditing, setIsEditing] = useState(false)
  const editorRef = useRef<HTMLSpanElement>(null)
  const skipCommitRef = useRef(false)
  const valueRef = useRef(value)
  valueRef.current = value

  React.useEffect(() => {
    if (!editMode) setIsEditing(false)
  }, [editMode])

  const finish = (next: string) => {
    const normalized = next.replace(/\u00a0/g, ' ').trim()
    if (normalized !== valueRef.current) onCommit(normalized)
    setIsEditing(false)
  }

  React.useLayoutEffect(() => {
    const el = editorRef.current
    if (!isEditing || !el) return
    el.textContent = valueRef.current
    el.focus({ preventScroll: true })
    const selection = window.getSelection()
    const range = document.createRange()
    range.selectNodeContents(el)
    selection?.removeAllRanges()
    selection?.addRange(range)
  }, [isEditing])

  const displayValue = value.replace(/\u00a0/g, ' ').trim()

  return (
    <div
      className={`work-task-title${editMode ? ' is-editable' : ''}${isEditing ? ' is-editing' : ''}${className ? ` ${className}` : ''}`}
      style={{ fontSize, fontWeight }}
      onClick={() => {
        if (!editMode || isEditing) return
        setIsEditing(true)
      }}
    >
      {editMode && isEditing ? (
        <span
          ref={editorRef}
          className="work-inline-edit"
          role="textbox"
          aria-multiline="true"
          aria-label={placeholder}
          contentEditable
          suppressContentEditableWarning
          spellCheck={false}
          onMouseDown={(e) => e.stopPropagation()}
          onBlur={() => {
            if (skipCommitRef.current) {
              skipCommitRef.current = false
              setIsEditing(false)
              return
            }
            finish(editorRef.current?.innerText ?? '')
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              skipCommitRef.current = true
              finish(e.currentTarget.innerText)
            } else if (e.key === 'Escape') {
              e.preventDefault()
              skipCommitRef.current = true
              e.currentTarget.textContent = valueRef.current
              setIsEditing(false)
            }
          }}
        />
      ) : (
        displayValue || <span className="work-task-title-placeholder">{placeholder}</span>
      )}
    </div>
  )
}

const PaletteItem: React.FC<{ type: WorkPaletteType; label: string; disabled?: boolean; disabledReason?: string }> = ({
  type,
  label,
  disabled,
  disabledReason
}) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette:${type}`,
    data: { fromPalette: true, paletteType: type },
    disabled
  })

  const button = (
    <button
      type="button"
      ref={setNodeRef}
      className={`work-template-palette-item${isDragging ? ' is-dragging' : ''}${disabled ? ' is-disabled' : ''}`}
      disabled={disabled}
      style={disabled ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
      {...(disabled ? {} : { ...attributes, ...listeners })}
    >
      <FontAwesomeIcon icon={PALETTE_ICONS[type]} className="palette-icon" />
      <span>{label}</span>
    </button>
  )

  if (disabled && disabledReason) {
    return <Tooltip title={disabledReason}>{button}</Tooltip>
  }
  return button
}

const InsertSlot: React.FC<{
  id: string
  data: Record<string, unknown>
  label?: string
  compact?: boolean
  isDragging: boolean
  acceptHint?: string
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

const FormDropArea: React.FC<{
  taskCount: number
  framed?: boolean
  disabled?: boolean
  children: React.ReactNode
}> = ({ taskCount, framed, disabled, children }) => {
  const { setNodeRef } = useDroppable({
    id: 'work-form-drop',
    data: { kind: 'insert-task', index: taskCount },
    disabled
  })
  return (
    <div ref={setNodeRef} className={`work-template-form ${framed ? 'is-framed' : 'is-plain'}`}>
      {children}
    </div>
  )
}

const PreviewTaskRow: React.FC<{
  item: WorkTemplateItem
  title?: string
  number?: string
  answer?: unknown
  onAnswer?: (value: unknown) => void
}> = ({ item, title, number, answer, onAnswer }) => {
  const description = title || item.description
  const dataType = item.dataType || 'none'
  const choiceOptions = item.options?.length
    ? item.options
    : dataType === 'boolean'
      ? ['Yes', 'No']
      : ['Option 1', 'Option 2']

  const isParagraphPreview = dataType === 'none' || dataType === 'text' || dataType === 'textarea'
  if (isParagraphPreview) {
    const bodyText = isParagraphTextField(item) ? item.defaultValue : undefined
    const showBody = Boolean(bodyText && bodyText.trim() && bodyText.trim() !== (description || '').trim())
    return (
      <div className="work-preview-task">
        <Row gutter={[6, 6]} align="middle">
          <Col flex="1">
            <div style={{ fontSize: 13, fontWeight: 600, color: '#333', padding: '4px 0', display: 'flex', gap: 8 }}>
              <TaskNumber value={number} />
              <span style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
                {description || 'No description'}
                {item.required ? <span style={{ color: colors.primary.main, marginLeft: 4 }}>*</span> : null}
              </span>
            </div>
          </Col>
          <Col style={{ width: 160 }}>
            <Tag
              color={isParagraphTextField(item) ? getDataTypeColor('none') : getDataTypeColor(dataType)}
              style={{ fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 4, border: 'none', margin: 0 }}
            >
              {isParagraphTextField(item) ? 'Paragraph' : (getDataTypeLabel(dataType) || '-')}
            </Tag>
          </Col>
        </Row>
        {showBody ? (
          <div className="task-options-container" style={{ marginTop: 8 }}>
            <ReadOnlyParagraph text={bodyText} />
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <div className="work-preview-task">
      <Row gutter={[6, 6]} align="middle">
        <Col flex="1">
          <div style={{ fontSize: 13, fontWeight: 600, color: '#333', padding: '4px 0', display: 'flex', gap: 8 }}>
            <TaskNumber value={number} />
            <span style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
              {description || 'No description'}
              {item.required ? <span style={{ color: colors.primary.main, marginLeft: 4 }}>*</span> : null}
            </span>
          </div>
        </Col>
        <Col style={{ width: 160 }}>
          <Tag
            color={isParagraphTextField(item) ? getDataTypeColor('none') : getDataTypeColor(dataType)}
            style={{ fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 4, border: 'none', margin: 0 }}
          >
            {isParagraphTextField(item) ? 'Paragraph' : (getDataTypeLabel(dataType) || '-')}
          </Tag>
        </Col>
      </Row>
      <div className="task-options-container" style={{ marginTop: 8 }} onClick={(e) => e.stopPropagation()}>
          {(dataType === 'radio' || dataType === 'boolean') && (
            <Radio.Group
              value={typeof answer === 'string' ? answer : undefined}
              onChange={(e) => onAnswer?.(e.target.value)}
            >
              <Space size={16} wrap>
                {choiceOptions.map((option) => (
                  <Radio key={option} value={option} style={{ fontSize: 13 }}>{option}</Radio>
                ))}
              </Space>
            </Radio.Group>
          )}
          {(dataType === 'checkbox' || dataType === 'multiple_choice') && (
            <Checkbox.Group
              value={Array.isArray(answer) ? answer : []}
              onChange={(values) => onAnswer?.(values)}
            >
              <Space direction="vertical" size={6}>
                {(item.options || []).map((option) => (
                  <Checkbox key={option} value={option} style={{ fontSize: 13 }}>
                    {option || 'Empty option'}
                  </Checkbox>
                ))}
              </Space>
            </Checkbox.Group>
          )}
          {dataType === 'dropdown' && (
            <Input placeholder="Select an option" size="small" disabled />
          )}
          {(dataType === 'number' || dataType === 'date' || isMediaAttachmentType(dataType)) && (
            <MultiResponseEntriesEditor item={item} isEditMode={false} onUpdate={() => undefined} />
          )}
          {dataType === 'three_phase_voltage' && (
            <Text type="secondary" style={{ fontSize: 12 }}>L-N, L-E, L-L, N-E</Text>
          )}
        </div>
    </div>
  )
}

const PreviewTaskBlock: React.FC<{
  item: WorkTemplateItem
  numbers: Map<string, string>
  answer?: unknown
  onAnswer?: (value: unknown) => void
}> = ({ item, numbers, answer, onAnswer }) => (
  <PreviewTaskRow
    item={item}
    number={numbers.get(item.id)}
    answer={answer}
    onAnswer={onAnswer}
  />
)

const WorkPreviewList: React.FC<{ tasks: WorkTemplateItem[] }> = ({ tasks }) => {
  const numbers = buildTaskNumbers(tasks)
  const [answers, setAnswers] = useState<Record<string, unknown>>({})
  const { sectionIds, expandedIds, allExpanded, toggleSection, toggleAll } = useSectionExpand(tasks)
  const optionReveal = useMemo(
    () => getOptionRevealState(tasks, (id) => answers[id]),
    [tasks, answers]
  )

  const setAnswer = (id: string, value: unknown) => {
    setAnswers((prev) => ({ ...prev, [id]: value }))
  }

  const renderTask = (item: WorkTemplateItem) => {
    if (optionReveal.targetIds.has(item.id) && !optionReveal.revealedIds.has(item.id)) return null
    return (
      <PreviewTaskBlock
        key={item.id}
        item={item}
        numbers={numbers}
        answer={answers[item.id]}
        onAnswer={(value) => setAnswer(item.id, value)}
      />
    )
  }

  if (tasks.length === 0) {
    return <div className="work-template-empty">No tasks configured for this template yet.</div>
  }

  return (
    <div>
      <ExpandAllControl
        visible={sectionIds.length > 0}
        allExpanded={allExpanded}
        onToggle={toggleAll}
      />
      {tasks.map((item) => {
        if (item.itemKind === 'section') {
          const isExpanded = expandedIds.has(item.id)
          const childCount = item.children?.length || 0
          return (
            <div
              key={item.id}
              className={`work-section-card work-section-card--preview${isExpanded ? '' : ' is-collapsed'}`}
            >
              <div
                className="work-section-header"
                onClick={() => toggleSection(item.id)}
              >
                <div className="work-task-title" style={{ fontSize: 16, flex: 1 }}>{item.description}</div>
                <span className="work-section-count">
                  ({childCount} {childCount === 1 ? 'task' : 'tasks'})
                </span>
                <FontAwesomeIcon
                  icon={faCaretDown}
                  className={`work-section-caret${isExpanded ? ' is-expanded' : ''}`}
                />
              </div>
              {isExpanded ? (item.children || []).map((child) => renderTask(child)) : null}
            </div>
          )
        }
        return renderTask(item)
      })}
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
  selectionMode?: boolean
  isSelected?: boolean
  onToggleSelect?: (id: string) => void
}> = ({
  item,
  numbers,
  tasks,
  isEditMode,
  isDraggingAnything,
  onUpdate,
  onDelete,
  onDuplicate,
  selectionMode,
  isSelected,
  onToggleSelect
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `task:${item.id}`,
    data: { kind: 'task', itemId: item.id },
    disabled: !isEditMode || selectionMode
  })
  const { selectedId, setSelectedId } = useBuilderUi()
  const selected = selectedId === item.id

  return (
    <div
      ref={setNodeRef}
      className={`work-task-card${isDragging ? ' is-dragging' : ''}${selected && !selectionMode ? ' is-selected' : ''}${selectionMode && isSelected ? ' is-bulk-selected' : ''}${selectionMode ? ' is-selection-mode' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={(e) => {
        if (!isEditMode) return
        e.stopPropagation()
        if (selectionMode) {
          onToggleSelect?.(item.id)
          return
        }
        setSelectedId(item.id)
      }}
    >
      <div className="work-task-header">
        {selectionMode && (
          <Checkbox
            checked={isSelected}
            onClick={(e) => e.stopPropagation()}
            onChange={() => onToggleSelect?.(item.id)}
          />
        )}
        {isEditMode && !selectionMode && (
          <div className="work-task-grip" {...attributes} {...listeners}>
            <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: 13 }} />
          </div>
        )}
        <TaskNumber value={numbers.get(item.id)} />
        <HeadingEditInput
          value={item.description}
          placeholder="Task name"
          editMode={isEditMode && !selectionMode}
          fontWeight={600}
          onCommit={(description) => onUpdate(item.id, { description })}
        />
        {isEditMode && !selectionMode ? (
          <DataTypeSelect
            value={item.dataType}
            onChange={(dataType) => applyDataTypeChange(onUpdate, item, dataType)}
          />
        ) : (
          <Tag color={getDataTypeColor(item.dataType || 'none')} style={{ margin: 0, border: 'none', fontSize: 11 }}>
            {getDataTypeLabel(item.dataType || 'none')}
          </Tag>
        )}
        {isEditMode && !selectionMode && (
          <Space size={4}>
            <Checkbox
              className="work-task-flag-check"
              checked={Boolean(item.required)}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) =>
                onUpdate(item.id, {
                  required: e.target.checked,
                  requireMode: e.target.checked ? 'always' : 'never'
                })
              }
            >
              Required
            </Checkbox>
            {canHaveReadOnlyContent(item.dataType) && (
              <Checkbox
                className="work-task-flag-check"
                checked={Boolean(item.isReadOnly)}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) =>
                  onUpdate(item.id, {
                    isReadOnly: e.target.checked,
                    readOnlyMode: e.target.checked ? 'always' : 'never'
                  })
                }
              >
                Read only
              </Checkbox>
            )}
            <Tooltip title="Duplicate">
              <Button type="text" size="small" icon={<FontAwesomeIcon icon={faClone} />} onClick={() => onDuplicate(item)} />
            </Tooltip>
            <Button type="text" size="small" icon={<FontAwesomeIcon icon={faTrash} />} onClick={() => onDelete(item.id)} style={{ color: colors.primary.main }} />
          </Space>
        )}
      </div>
      {['radio', 'dropdown', 'checkbox', 'multiple_choice', 'boolean'].includes(item.dataType) &&
        isEditMode && !selectionMode && (
        <div style={{ marginTop: 8, marginLeft: 26 }} onClick={(e) => e.stopPropagation()}>
          <Space direction="vertical" style={{ width: '100%' }} size={4}>
            {(item.options || ['']).map((option, optionIndex) => {
              const linkedTaskId = padOptionLinks(item.options, item.optionLinkedTaskIds)[optionIndex]
              return (
                <div key={`${item.id}-opt-${optionIndex}`} className="work-choice-option-row">
                  <input
                    type={item.dataType === 'multiple_choice' || item.dataType === 'checkbox' ? 'checkbox' : 'radio'}
                    disabled
                    className="work-choice-option-indicator"
                  />
                  <HeadingEditInput
                    value={option}
                    placeholder="Option text"
                    editMode
                    fontSize="13px"
                    fontWeight={500}
                    className="work-choice-option-label"
                    onCommit={(text) => {
                      const next = [...(item.options || [])]
                      next[optionIndex] = text
                      onUpdate(item.id, { options: next })
                    }}
                  />
                  {isOptionLinkType(item.dataType) && (
                    <Select
                      size="small"
                      allowClear
                      showSearch
                      optionFilterProp="label"
                      placeholder="Link to task"
                      className="work-option-link-select"
                      value={linkedTaskId || undefined}
                      options={numberedTaskSelectOptions(tasks, numbers, item.id)}
                      onChange={(taskId) => {
                        const next = padOptionLinks(item.options, item.optionLinkedTaskIds)
                        next[optionIndex] = taskId || ''
                        onUpdate(item.id, { optionLinkedTaskIds: next })
                      }}
                      getPopupContainer={() => document.body}
                    />
                  )}
                  {(item.options || []).length > 1 && (
                    <Button
                      type="text"
                      size="small"
                      icon={<FontAwesomeIcon icon={faTrash} />}
                      onClick={() => {
                        const nextOptions = (item.options || []).filter((_, idx) => idx !== optionIndex)
                        const nextLinks = (item.optionLinkedTaskIds || []).filter((_, idx) => idx !== optionIndex)
                        onUpdate(item.id, {
                          options: nextOptions,
                          optionLinkedTaskIds: isOptionLinkType(item.dataType)
                            ? padOptionLinks(nextOptions, nextLinks)
                            : item.optionLinkedTaskIds
                        })
                      }}
                    />
                  )}
                </div>
              )
            })}
            <Button
              type="text"
              size="small"
              onClick={() => {
                const nextOptions = [...(item.options || []), `Option ${(item.options || []).length + 1}`]
                onUpdate(item.id, {
                  options: nextOptions,
                  optionLinkedTaskIds: isOptionLinkType(item.dataType)
                    ? padOptionLinks(nextOptions, item.optionLinkedTaskIds)
                    : item.optionLinkedTaskIds
                })
              }}
            >
              + Add option
            </Button>
          </Space>
        </div>
      )}
      {isEditMode && !selectionMode && isMultiResponseType(item.dataType) && (
        <MultiResponseEntriesEditor
          item={item}
          isEditMode={isEditMode}
          onUpdate={onUpdate}
          style={{ marginTop: 8, marginLeft: 26 }}
        />
      )}
      {isEditMode && !selectionMode && item.dataType === 'textarea' && (
        <div
          className={`work-long-text-field work-task-indented-field${item.isReadOnly ? '' : ' is-placeholder'}`}
          style={{ marginTop: 8 }}
          onClick={(e) => e.stopPropagation()}
        >
          <TextArea
            className="work-long-text-input"
            autoSize={{ minRows: 1, maxRows: 8 }}
            style={{ width: '100%' }}
            placeholder={item.isReadOnly ? 'Enter template text' : 'User will type a longer answer here'}
            value={item.isReadOnly ? item.defaultValue : undefined}
            disabled={!item.isReadOnly}
            onChange={(e) => onUpdate(item.id, { defaultValue: e.target.value })}
          />
        </div>
      )}
    </div>
  )
}

const SortableSectionCard: React.FC<{
  item: WorkTemplateItem
  numbers: Map<string, string>
  rootTasks: WorkTemplateItem[]
  isEditMode: boolean
  isDraggingAnything: boolean
  isExpanded: boolean
  onToggleExpand: () => void
  onUpdate: (id: string, updates: Partial<WorkTemplateItem>) => void
  onDelete: (id: string) => void
  onDuplicate: (item: WorkTemplateItem) => void
}> = ({ item, numbers, rootTasks, isEditMode, isDraggingAnything, isExpanded, onToggleExpand, onUpdate, onDelete, onDuplicate }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `task:${item.id}`,
    data: { kind: 'section', itemId: item.id },
    disabled: !isEditMode
  })
  const children = item.children || []
  const { selectedId, setSelectedId } = useBuilderUi()
  const selected = selectedId === item.id

  return (
    <div
      ref={setNodeRef}
      className={`work-section-card${isDragging ? ' is-dragging' : ''}${selected ? ' is-selected' : ''}${isExpanded ? '' : ' is-collapsed'}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={(e) => {
        if (!isEditMode) return
        e.stopPropagation()
        setSelectedId(item.id)
      }}
    >
      <div
        className="work-section-header"
        onClick={(e) => {
          e.stopPropagation()
          onToggleExpand()
        }}
      >
        {isEditMode && (
          <div
            className="work-task-grip"
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
          >
            <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: 13 }} />
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }} onClick={(e) => e.stopPropagation()}>
          <HeadingEditInput
            value={item.description}
            placeholder="Checklist name"
            editMode={isEditMode}
            fontSize="16px"
            fontWeight={600}
            onCommit={(description) => onUpdate(item.id, { description })}
          />
        </div>
        <span className="work-section-count">
          ({children.length} {children.length === 1 ? 'task' : 'tasks'})
        </span>
        {isEditMode && (
          <Space size={4} onClick={(e) => e.stopPropagation()}>
            <Tooltip title="Duplicate">
              <Button type="text" size="small" icon={<FontAwesomeIcon icon={faClone} />} onClick={() => onDuplicate(item)} />
            </Tooltip>
            <Button type="text" size="small" icon={<FontAwesomeIcon icon={faTrash} />} onClick={() => onDelete(item.id)} style={{ color: colors.primary.main }} />
          </Space>
        )}
        <FontAwesomeIcon
          icon={faCaretDown}
          className={`work-section-caret${isExpanded ? ' is-expanded' : ''}`}
        />
      </div>
      {isExpanded && (
        <>
          <SortableContext items={children.map((child) => `task:${child.id}`)} strategy={verticalListSortingStrategy}>
            {children.map((child, index) => (
              <React.Fragment key={child.id}>
                {isEditMode && (
                  <InsertSlot
                    id={`insert-section-task:${item.id}:${index}`}
                    data={{ kind: 'insert-section-task', sectionId: item.id, index }}
                    compact
                    isDragging={isDraggingAnything}
                    label="Drop a Task here"
                  />
                )}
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
              </React.Fragment>
            ))}
            {isEditMode && children.length > 0 && (
              <InsertSlot
                id={`insert-section-task:${item.id}:${children.length}`}
                data={{ kind: 'insert-section-task', sectionId: item.id, index: children.length }}
                compact
                isDragging={isDraggingAnything}
                label="Drop a Task here"
              />
            )}
          </SortableContext>
          {isEditMode && (
            <div onClick={(e) => e.stopPropagation()}>
              <InlineAddButton
                label="Add task"
                allowedTypes={WORK_PALETTE_FIELDS.map((field) => field.type)}
                onAdd={(type) => {
                  onUpdate(item.id, {
                    children: [...(item.children || []), createFlatTaskFromPalette(type)]
                  })
                }}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}

const WorkTemplateCanvas: React.FC<WorkTemplateCanvasProps> = ({
  tasks: incomingTasks,
  isEditMode,
  onChange,
  selectionMode = false,
  selectedIds = [],
  onToggleSelect
}) => {
  const [activeType, setActiveType] = useState<WorkPaletteType | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [clipboard, setClipboard] = useState<WorkTemplateItem | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  // Older templates were stored as a flat list of items. migrateWorkTasks is
  // idempotent, so already-nested templates pass through unchanged.
  const tasks = useMemo(() => migrateWorkTasks(incomingTasks), [incomingTasks])
  const structureMode = useMemo(() => getRootStructureMode(tasks), [tasks])
  const taskIds = useMemo(() => tasks.map((task) => `task:${task.id}`), [tasks])
  const numbers = useMemo(() => buildTaskNumbers(tasks), [tasks])
  const { sectionIds, expandedIds, allExpanded, toggleSection, toggleAll, expandSection } = useSectionExpand(tasks)
  const selectedItem = selectedId ? findItemById(tasks, selectedId) : undefined

  React.useEffect(() => {
    // Persist flattened structure so nested field shells don't keep reappearing
    const flattened = migrateWorkTasks(incomingTasks)
    const changed =
      flattened.length !== incomingTasks.length ||
      flattened.some((task, index) => {
        const prev = incomingTasks[index]
        return (
          !prev ||
          task.id !== prev.id ||
          task.dataType !== prev.dataType ||
          (prev.fields?.length || 0) > 0 ||
          (prev.subTasks?.length || 0) > 0
        )
      })
    if (changed) onChange(flattened)
    // Only re-run when incoming task tree identity/content shifts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incomingTasks])


  React.useEffect(() => {
    if (selectedId && !findItemById(tasks, selectedId)) setSelectedId(null)
  }, [tasks, selectedId])

  React.useEffect(() => {
    if (selectionMode) setSelectedId(null)
  }, [selectionMode])

  const handleUpdate = (id: string, updates: Partial<WorkTemplateItem>) => {
    onChange(updateItemById(tasks, id, updates))
  }

  const handleDelete = (id: string) => {
    onChange(removeItemById(tasks, id))
  }

  const handleDuplicate = (item: WorkTemplateItem) => {
    const clone = cloneWithNewIds(item)
    const parentSection = tasks.find((task) => (task.children || []).some((child) => child.id === item.id))
    if (parentSection && item.itemKind !== 'section') {
      const index = (parentSection.children || []).findIndex((child) => child.id === item.id) + 1
      onChange(insertTaskInSection(tasks, parentSection.id, index, clone))
      expandSection(parentSection.id)
      return
    }
    const index = tasks.findIndex((task) => task.id === item.id)
    onChange(insertTaskAt(tasks, index === -1 ? tasks.length : index + 1, clone))
  }

  const handleCut = (item: WorkTemplateItem) => {
    setClipboard(cloneWithNewIds(item))
    onChange(removeItemById(tasks, item.id))
    message.success('Cut to clipboard')
  }

  const handleCopy = (item: WorkTemplateItem) => {
    setClipboard(cloneWithNewIds(item))
    message.success('Copied to clipboard')
  }

  const handlePaste = (afterId: string) => {
    if (!clipboard) return
    const clone = cloneWithNewIds(clipboard)
    const index = tasks.findIndex((task) => task.id === afterId)
    if (index !== -1) {
      onChange(insertTaskAt(tasks, index + 1, clone))
    } else {
      onChange(insertTaskAt(tasks, tasks.length, clone))
    }
    message.success('Pasted from clipboard')
  }

  const handleAddAfter = (afterId: string, type: WorkPaletteType) => {
    if (type === 'section' && structureMode === 'flat') {
      message.warning(STRUCTURE_MODE_MESSAGES.flatBlocksChecklist)
      return
    }
    if (type !== 'section' && structureMode === 'checklist' && tasks.some((t) => t.id === afterId)) {
      message.warning(STRUCTURE_MODE_MESSAGES.checklistBlocksTask)
      return
    }
    const created = createFlatTaskFromPalette(type)
    const index = tasks.findIndex((task) => task.id === afterId)
    if (index !== -1) {
      onChange(insertTaskAt(tasks, index + 1, created))
    } else {
      onChange(insertTaskAt(tasks, tasks.length, created))
    }
  }

  const handleShrink = (_id: string) => {
    // Column shrink - placeholder for future grid layout support
  }

  const handleGrow = (_id: string) => {
    // Column grow - placeholder for future grid layout support
  }

  const builderUiValue = useMemo<BuilderUiContextValue>(
    () => ({
      selectedId,
      setSelectedId,
      rootTasks: tasks,
      onUpdate: handleUpdate,
      onDelete: handleDelete,
      onDuplicate: handleDuplicate,
      clipboard,
      onCut: handleCut,
      onCopy: handleCopy,
      onPaste: handlePaste,
      onAddAfter: handleAddAfter,
      onShrink: handleShrink,
      onGrow: handleGrow
    }),
    [selectedId, tasks]
  )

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
      if (paletteType === 'subtask') return

      if (paletteType === 'section') {
        const created = createFromPalette('section')
        if (structureMode === 'flat') {
          message.warning(STRUCTURE_MODE_MESSAGES.flatBlocksChecklist)
          return
        }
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

      const created = createFlatTaskFromPalette(paletteType)

      if (overData.kind === 'insert-section-task' || overData.kind === 'section') {
        const sectionId = overData.kind === 'section' ? String(overData.itemId) : String(overData.sectionId)
        const section = findItemById(tasks, sectionId)
        const index = overData.kind === 'insert-section-task' ? Number(overData.index) || 0 : section?.children?.length || 0
        onChange(insertTaskInSection(tasks, sectionId, index, created))
        expandSection(sectionId)
        return
      }

      if (structureMode === 'checklist' && (overData.kind === 'insert-task' || overData.kind === 'task')) {
        if (overData.kind === 'task' && !tasks.some((t) => t.id === overData.itemId)) {
          const parentSection = tasks.find((task) => (task.children || []).some((child) => child.id === overData.itemId))
          if (parentSection) {
            const childIndex = (parentSection.children || []).findIndex((child) => child.id === overData.itemId)
            onChange(insertTaskInSection(tasks, parentSection.id, childIndex + 1, created))
            expandSection(parentSection.id)
            return
          }
        }
        message.warning(STRUCTURE_MODE_MESSAGES.checklistBlocksTask)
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
          expandSection(parentSection.id)
        }
      }
      return
    }

    if (activeData.kind === 'task' && (overData.kind === 'insert-task' || overData.kind === 'task' || overData.kind === 'insert-section-task' || overData.kind === 'section')) {
      const moved = findItemById(tasks, String(activeData.itemId))
      if (!moved || moved.itemKind === 'section') {
        if (moved?.itemKind === 'section' && (overData.kind === 'insert-task' || overData.kind === 'section' || overData.kind === 'task')) {
          if (structureMode === 'flat') {
            message.warning(STRUCTURE_MODE_MESSAGES.flatBlocksChecklist)
            return
          }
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
        expandSection(sectionId)
        return
      }
      // Moving a task to form root while in checklist mode is not allowed
      if (structureMode === 'checklist' && (overData.kind === 'insert-task' || tasks.some((t) => t.id === overData.itemId))) {
        message.warning(STRUCTURE_MODE_MESSAGES.checklistBlocksTask)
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
          expandSection(parentSection.id)
          return
        }
      }
      const without = removeItemById(tasks, moved.id)
      onChange(insertTaskAt(without, toIndex < 0 ? without.length : Math.min(toIndex, without.length), moved))
      return
    }

    if (activeData.kind === 'section' && (overData.kind === 'insert-task' || overData.kind === 'section' || overData.kind === 'task')) {
      if (structureMode === 'flat') {
        message.warning(STRUCTURE_MODE_MESSAGES.flatBlocksChecklist)
        return
      }
      const toIndex = overData.kind === 'insert-task'
        ? Number(overData.index) || 0
        : tasks.findIndex((task) => task.id === overData.itemId)
      onChange(moveTaskToIndex(tasks, String(activeData.itemId), toIndex < 0 ? tasks.length : toIndex))
      return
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

  const blockRootDatatypeInserts =
    structureMode === 'checklist' && isDragging && activeType !== null && activeType !== 'section'
  const rootInsertDragActive =
    structureMode === 'checklist' ? isDragging && activeType === 'section' : isDragging

  return (
    <BuilderUiContext.Provider value={builderUiValue}>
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
        <div className="work-template-canvas" onClick={() => setSelectedId(null)}>
          <div className="work-template-form-column">
            <ExpandAllControl
              visible={sectionIds.length > 0}
              allExpanded={allExpanded}
              onToggle={toggleAll}
            />
            <FormDropArea taskCount={tasks.length} framed={false} disabled={blockRootDatatypeInserts}>
            <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
              {isEditMode && !selectionMode && !blockRootDatatypeInserts && tasks.length > 0 && (
                <InsertSlot
                  id="insert-task:0"
                  data={{ kind: 'insert-task', index: 0 }}
                  compact
                  isDragging={rootInsertDragActive}
                  label={structureMode === 'checklist' ? 'Drop checklist here' : 'Insert here'}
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
                      isExpanded={expandedIds.has(task.id)}
                      onToggleExpand={() => toggleSection(task.id)}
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
                      selectionMode={selectionMode}
                      isSelected={selectedIds.includes(task.id)}
                      onToggleSelect={onToggleSelect}
                    />
                  )}
                  {isEditMode && !selectionMode && structureMode !== 'checklist' && (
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
            {isEditMode && !selectionMode && (
              <InlineAddButton
                label={structureMode === 'checklist' ? 'Add Checklist' : 'Add task'}
                allowedTypes={
                  structureMode === 'checklist'
                    ? ['section']
                    : structureMode === 'flat'
                      ? WORK_PALETTE_FIELDS.map((f) => f.type)
                      : undefined
                }
                onAdd={(type) => {
                  if (type === 'section') {
                    if (structureMode === 'flat') {
                      message.warning(STRUCTURE_MODE_MESSAGES.flatBlocksChecklist)
                      return
                    }
                    onChange(insertTaskAt(tasks, tasks.length, createFromPalette('section')))
                    return
                  }
                  if (structureMode === 'checklist') {
                    message.warning(STRUCTURE_MODE_MESSAGES.checklistBlocksTask)
                    return
                  }
                  onChange(insertTaskAt(tasks, tasks.length, createFlatTaskFromPalette(type)))
                }}
              />
            )}
          </FormDropArea>
          </div>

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
    </BuilderUiContext.Provider>
  )
}

export default WorkTemplateCanvas

const toChecklistItem = (item: WorkTemplateItem): WorkChecklistItem => ({
  id: item.id,
  description: item.description,
  dataType: item.dataType,
  required: item.required,
  options: item.options,
  optionLinkedTaskIds: item.optionLinkedTaskIds,
  linkedTaskId: item.linkedTaskId,
  visibility: item.visibility,
  showWhenFieldId: item.showWhenFieldId,
  showWhenEquals: item.showWhenEquals,
  showWhenConditions: item.showWhenConditions,
  defaultValue: item.defaultValue,
  isReadOnly: item.isReadOnly,
  readOnlyMode: item.isReadOnly ? 'always' : item.readOnlyMode,
  value: item.isReadOnly ? item.defaultValue : undefined,
  fields: item.fields?.map(toChecklistItem),
  subTasks: item.subTasks?.map(toChecklistItem),
  children: item.children?.map(toChecklistItem),
  yesItems: item.yesItems?.map(toChecklistItem),
  noItems: item.noItems?.map(toChecklistItem)
})

const patchChecklistTree = (
  items: WorkChecklistItem[],
  id: string,
  patch: Partial<WorkChecklistItem>
): WorkChecklistItem[] =>
  items.map((item) => {
    if (item.id === id) return { ...item, ...patch }
    return {
      ...item,
      fields: item.fields ? patchChecklistTree(item.fields, id, patch) : item.fields,
      subTasks: item.subTasks ? patchChecklistTree(item.subTasks, id, patch) : item.subTasks,
      children: item.children ? patchChecklistTree(item.children, id, patch) : item.children,
      yesItems: item.yesItems ? patchChecklistTree(item.yesItems, id, patch) : item.yesItems,
      noItems: item.noItems ? patchChecklistTree(item.noItems, id, patch) : item.noItems
    }
  })

/** Fillable end-user style preview (Cognito-like), without leaving the builder UI. */
export const WorkTemplatePreview: React.FC<{ tasks: WorkTemplateItem[] }> = ({ tasks }) => {
  const [items, setItems] = useState<WorkChecklistItem[]>(() => tasks.map(toChecklistItem))

  React.useEffect(() => {
    setItems(tasks.map(toChecklistItem))
  }, [tasks])

  const answerById = useMemo(() => {
    const map = new Map<string, unknown>()
    const walk = (list: WorkChecklistItem[]) => {
      list.forEach((item) => {
        map.set(item.id, item.value)
        walk(item.fields || [])
        walk(item.subTasks || [])
        walk(item.children || [])
        walk(item.yesItems || [])
        walk(item.noItems || [])
      })
    }
    walk(items)
    return map
  }, [items])

  const optionReveal = useMemo(
    () => getOptionRevealState(items, (id) => answerById.get(id)),
    [items, answerById]
  )

  const patchItem = (itemId: string, patch: Partial<WorkChecklistItem>) => {
    setItems((prev) => patchChecklistTree(prev, itemId, patch))
  }

  if (items.length === 0) {
    return <div className="work-template-empty">No tasks configured for this template yet.</div>
  }

  return (
    <div className="work-template-preview-fill">
      {items.map((item) => (
        <WorkChecklistTaskItem
          key={item.id}
          item={item}
          onCheckedChange={(checked) => patchItem(item.id, { checked })}
          onValueChange={(value) => patchItem(item.id, { value })}
          onItemPatch={patchItem}
          resolveAnswer={(fieldId) => answerById.get(fieldId)}
          optionReveal={optionReveal}
        />
      ))}
    </div>
  )
}
