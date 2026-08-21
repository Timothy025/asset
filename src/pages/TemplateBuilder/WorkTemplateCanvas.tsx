import React, { useMemo, useState, useRef, createContext, useContext } from 'react'
import {
  Button,
  Checkbox,
  Col,
  Input,
  Row,
  Segmented,
  Select,
  Space,
  Tag,
  Tooltip,
  Typography,
  Radio,
  Popover,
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
  faCopy,
  faFont,
  faGripVertical,
  faHashtag,
  faLayerGroup,
  faLink,
  faListUl,
  faObjectGroup,
  faPlus,
  faMinus,
  faToggleOn,
  faTrash,
  faEye,
  faEllipsisV,
  faArrowLeft,
  faArrowRight,
  faClone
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
  FieldCondition,
  BooleanBranch,
  cloneWithNewIds,
  createEmptyCondition,
  createFromPalette,
  findBranchParent,
  findFieldParent,
  findItemById,
  getLogicConditions,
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
import { WorkChecklistItem } from '../../utils/templateChecklistGroups'
import WorkChecklistTaskItem from '../../components/WorkChecklistTaskItem/WorkChecklistTaskItem'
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
    updates.choiceStyle = 'radio'
    updates.selectionType = 'single'
    updates.options = ['Yes', 'No']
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

const collectAllFields = (items: WorkTemplateItem[]): WorkTemplateItem[] => {
  const out: WorkTemplateItem[] = []
  const walk = (list: WorkTemplateItem[]) => {
    list.forEach((item) => {
      if (item.itemKind === 'field' || (item.dataType && item.dataType !== 'none' && item.itemKind !== 'section')) {
        out.push(item)
      }
      walk(item.fields || [])
      walk(item.subTasks || [])
      walk(item.children || [])
      walk(item.yesItems || [])
      walk(item.noItems || [])
    })
  }
  walk(items)
  return out
}

const LOGIC_MODE_OPTIONS = [
  { label: 'Always', value: 'always' },
  { label: 'When', value: 'when' },
  { label: 'Never', value: 'never' }
] as const

const FieldSettingsPanel: React.FC<{ item: WorkTemplateItem }> = ({ item }) => {
  const { rootTasks, onUpdate, onDelete, onDuplicate, setSelectedId } = useBuilderUi()
  const otherFields = collectAllFields(rootTasks).filter((field) => field.id !== item.id)

  const isChoiceLike =
    item.dataType === 'boolean' ||
    ['radio', 'dropdown', 'checkbox', 'multiple_choice'].includes(item.dataType)

  const kindLabel =
    item.itemKind === 'section'
      ? 'Section'
      : item.itemKind === 'task'
        ? 'Task'
        : item.itemKind === 'subtask'
          ? 'Sub-task'
          : isChoiceLike
            ? 'Choice'
            : getDataTypeLabel(item.dataType)

  const selectionType = item.selectionType || (item.dataType === 'checkbox' || item.dataType === 'multiple_choice' ? 'multiple' : 'single')
  const choiceStyle =
    item.choiceStyle ||
    (item.dataType === 'dropdown' ? 'dropdown' : item.dataType === 'boolean' || item.dataType === 'radio' ? 'radio' : 'radio')
  const choiceLayout = item.choiceLayout || 'side_by_side'
  const visibility = item.visibility === 'roles' ? 'always' : item.visibility || 'always'
  const requireMode =
    item.requireMode === 'roles' ? (item.required ? 'always' : 'never') : item.requireMode || (item.required ? 'always' : 'never')
  const readOnlyMode = item.readOnlyMode === 'roles' ? 'never' : item.readOnlyMode || 'never'
  const choiceOptions =
    item.dataType === 'boolean' ? (item.options?.length ? item.options : ['Yes', 'No']) : item.options || ['']

  const applyChoiceStyle = (style: 'dropdown' | 'radio' | 'cards') => {
    const updates: Partial<WorkTemplateItem> = { choiceStyle: style }
    if (style === 'dropdown') updates.dataType = 'dropdown'
    else if (selectionType === 'multiple') updates.dataType = 'checkbox'
    else if (item.dataType === 'boolean') updates.dataType = 'boolean'
    else updates.dataType = 'radio'
    onUpdate(item.id, updates)
  }

  const applySelectionType = (type: 'single' | 'multiple') => {
    const updates: Partial<WorkTemplateItem> = { selectionType: type, isMultiple: type === 'multiple' }
    if (type === 'multiple') {
      updates.dataType = 'checkbox'
      if (choiceStyle === 'dropdown') updates.choiceStyle = 'radio'
    } else if (item.dataType !== 'boolean') {
      updates.dataType = choiceStyle === 'dropdown' ? 'dropdown' : 'radio'
    }
    onUpdate(item.id, updates)
  }

  const renderWhenControls = (mode: string, kind: 'show' | 'require' | 'readOnly') => {
    if (mode !== 'when') return null

    const listKey =
      kind === 'show'
        ? 'showWhenConditions'
        : kind === 'require'
          ? 'requireWhenConditions'
          : 'readOnlyWhenConditions'
    const conditions = getLogicConditions(item, kind)

    const persistConditions = (next: FieldCondition[]) => {
      const first = next[0]
      const updates: Partial<WorkTemplateItem> = { [listKey]: next }
      if (kind === 'show') {
        updates.showWhenFieldId = first?.fieldId
        updates.showWhenEquals = first?.value
      } else if (kind === 'require') {
        updates.requireWhenFieldId = first?.fieldId
        updates.requireWhenEquals = first?.value
      } else {
        updates.readOnlyWhenFieldId = first?.fieldId
        updates.readOnlyWhenEquals = first?.value
      }
      onUpdate(item.id, updates)
    }

    const updateCondition = (conditionId: string, patch: Partial<FieldCondition>) => {
      persistConditions(
        conditions.map((condition) =>
          condition.id === conditionId ? { ...condition, ...patch } : condition
        )
      )
    }

    const getAnswerControl = (source?: WorkTemplateItem) => {
      if (!source) {
        return {
          mode: 'select' as const,
          options: [] as Array<{ value: string; label: string }>,
          placeholder: 'Select a field first'
        }
      }

      const dataType = source.dataType || 'none'

      if (dataType === 'boolean') {
        return {
          mode: 'select' as const,
          options: [
            { value: 'yes', label: 'Yes' },
            { value: 'no', label: 'No' }
          ],
          placeholder: 'Select answer'
        }
      }

      if (['radio', 'dropdown', 'checkbox', 'multiple_choice'].includes(dataType)) {
        const configured = (source.options || []).map((option) => option.trim()).filter(Boolean)
        const fallback =
          dataType === 'radio'
            ? ['Pass', 'Fail']
            : dataType === 'multiple_choice'
              ? ['Choice 1', 'Choice 2']
              : ['Option 1', 'Option 2']
        const answers = configured.length > 0 ? configured : fallback
        return {
          mode: 'select' as const,
          options: answers.map((option) => ({ value: option, label: option })),
          placeholder: 'Select answer'
        }
      }

      if (dataType === 'none') {
        return {
          mode: 'select' as const,
          options: [
            { value: 'checked', label: 'Completed' },
            { value: 'unchecked', label: 'Not completed' }
          ],
          placeholder: 'Select answer'
        }
      }

      const placeholders: Record<string, string> = {
        text: 'Enter text answer',
        textarea: 'Enter text answer',
        number: 'Enter number',
        date: 'Enter date (YYYY-MM-DD)',
        email: 'Enter email',
        image: 'Has photo / empty',
        three_phase_voltage: 'Enter voltage value'
      }

      return {
        mode: 'input' as const,
        options: [],
        placeholder: placeholders[dataType] || 'Enter answer value'
      }
    }

    return (
      <div className="work-when-conditions">
        {conditions.map((condition) => {
          const source = otherFields.find((field) => field.id === condition.fieldId)
          const answerControl = getAnswerControl(source)

          return (
            <div key={condition.id} className="work-when-condition-row">
              <Select
                size="small"
                className="work-when-field"
                style={{ width: '100%' }}
                placeholder="Field"
                value={condition.fieldId}
                options={otherFields.map((field) => ({
                  value: field.id,
                  label: `${field.description || 'Untitled'} (${getDataTypeLabel(field.dataType)})`
                }))}
                onChange={(value) => updateCondition(condition.id, { fieldId: value, value: undefined })}
              />
              <Select
                size="small"
                className="work-when-operator"
                style={{ width: '100%' }}
                value={condition.operator || 'is'}
                options={[
                  { value: 'is', label: 'is' },
                  { value: 'is_not', label: 'is not' }
                ]}
                onChange={(value) =>
                  updateCondition(condition.id, { operator: value as FieldCondition['operator'] })
                }
              />
              {answerControl.mode === 'select' ? (
                <Select
                  size="small"
                  className="work-when-value"
                  style={{ width: '100%' }}
                  placeholder={answerControl.placeholder}
                  value={condition.value}
                  options={answerControl.options}
                  disabled={!condition.fieldId}
                  onChange={(value) => updateCondition(condition.id, { value })}
                />
              ) : (
                <Input
                  size="small"
                  className="work-when-value"
                  style={{ width: '100%' }}
                  placeholder={answerControl.placeholder}
                  value={condition.value || ''}
                  disabled={!condition.fieldId}
                  onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
                />
              )}
              <div className="work-when-actions">
                <button
                  type="button"
                  className="work-when-add-and"
                  title="Add AND condition"
                  onClick={() => persistConditions([...conditions, createEmptyCondition()])}
                >
                  <FontAwesomeIcon icon={faPlus} />
                  <span>AND</span>
                </button>
                <button
                  type="button"
                  className="work-when-delete"
                  title="Remove condition"
                  disabled={conditions.length <= 1}
                  onClick={() => {
                    if (conditions.length <= 1) return
                    persistConditions(conditions.filter((row) => row.id !== condition.id))
                  }}
                >
                  <FontAwesomeIcon icon={faTrash} />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="work-field-settings">
      <div className="work-field-settings-title">Field Settings - {kindLabel}</div>

      {(item.itemKind === 'field' || item.itemKind === 'task' || item.itemKind === 'subtask') && !isChoiceLike && (
        <div className="work-field-settings-group">
          <div className="work-field-settings-label">Data Type</div>
          <DataTypeSelect
            value={item.dataType}
            width="100%"
            onChange={(dataType) => applyDataTypeChange(onUpdate, item, dataType)}
          />
        </div>
      )}

      {isChoiceLike && (
        <>
          {item.dataType !== 'boolean' && (
            <>
          <div className="work-field-settings-group">
            <div className="work-field-settings-label">Selection Type</div>
            <Segmented
              block
              size="small"
              value={selectionType}
              options={[
                { label: 'Single', value: 'single' },
                { label: 'Multiple', value: 'multiple' }
              ]}
              onChange={(value) => applySelectionType(value as 'single' | 'multiple')}
            />
          </div>

          <div className="work-field-settings-group">
            <div className="work-field-settings-label">Style</div>
            <Segmented
              block
              size="small"
              value={choiceStyle}
              options={[
                { label: 'Drop Down', value: 'dropdown' },
                { label: 'Radio Buttons', value: 'radio' },
                { label: 'Cards', value: 'cards' }
              ]}
              onChange={(value) => applyChoiceStyle(value as 'dropdown' | 'radio' | 'cards')}
            />
          </div>

          <div className="work-field-settings-group">
            <div className="work-field-settings-label">Layout</div>
            <Select
              size="small"
              style={{ width: '100%' }}
              value={choiceLayout}
              options={[
                { value: 'side_by_side', label: 'Side by Side' },
                { value: 'one_column', label: 'One Column' },
                { value: 'two_column', label: 'Two Columns' }
              ]}
              onChange={(value) => onUpdate(item.id, { choiceLayout: value })}
            />
          </div>
            </>
          )}

          <div className="work-field-settings-group">
            <div className="work-field-settings-label">Choices</div>
            {item.dataType === 'boolean' ? (
              <Radio.Group disabled value="yes">
                <Space size={16}>
                  <Radio value="yes">Yes</Radio>
                  <Radio value="no">No</Radio>
                </Space>
              </Radio.Group>
            ) : (
            <Space direction="vertical" style={{ width: '100%' }} size={6}>
              {choiceOptions.map((option, optionIndex) => (
                <div key={`${item.id}-choice-${optionIndex}`} className="work-field-settings-choice-edit">
                  <FontAwesomeIcon icon={faGripVertical} className="work-field-settings-choice-grip" />
                  {selectionType === 'multiple' || choiceStyle === 'dropdown' ? (
                    <Checkbox disabled />
                  ) : (
                    <Radio disabled />
                  )}
                  <Input
                    size="small"
                    value={option}
                    onChange={(e) => {
                      const next = [...choiceOptions]
                      next[optionIndex] = e.target.value
                      onUpdate(item.id, { options: next })
                    }}
                  />
                  {choiceOptions.length > 1 && (
                    <Button
                      type="text"
                      size="small"
                      icon={<FontAwesomeIcon icon={faTrash} />}
                      onClick={() =>
                        onUpdate(item.id, {
                          options: choiceOptions.filter((_, idx) => idx !== optionIndex)
                        })
                      }
                    />
                  )}
                </div>
              ))}
              <Button
                type="link"
                size="small"
                style={{ padding: 0, color: '#0d9488' }}
                icon={<FontAwesomeIcon icon={faPlus} />}
                onClick={() =>
                  onUpdate(item.id, {
                    options: [...choiceOptions, `Choice ${choiceOptions.length + 1}`]
                  })
                }
              >
                Add Choice
              </Button>
              <Checkbox
                checked={Boolean(item.allowFillIn)}
                onChange={(e) => onUpdate(item.id, { allowFillIn: e.target.checked })}
              >
                Allow Fill In
              </Checkbox>
            </Space>
            )}
          </div>
        </>
      )}

      <div className="work-field-settings-group">
        <div className="work-field-settings-label">Show This Field</div>
        <Segmented
          block
          size="small"
          value={visibility}
          options={[...LOGIC_MODE_OPTIONS]}
          onChange={(value) =>
            onUpdate(item.id, {
              visibility: value as WorkTemplateItem['visibility'],
              ...(value === 'when' && !item.showWhenConditions?.length
                ? { showWhenConditions: [createEmptyCondition()] }
                : {})
            })
          }
        />
        {renderWhenControls(visibility, 'show')}
      </div>

      <div className="work-field-settings-group">
        <div className="work-field-settings-label">Require This Field</div>
        <Segmented
          block
          size="small"
          value={requireMode}
          options={[...LOGIC_MODE_OPTIONS]}
          onChange={(value) =>
            onUpdate(item.id, {
              requireMode: value as WorkTemplateItem['requireMode'],
              required: value === 'always',
              ...(value === 'when' && !item.requireWhenConditions?.length
                ? { requireWhenConditions: [createEmptyCondition()] }
                : {})
            })
          }
        />
        {renderWhenControls(requireMode, 'require')}
      </div>

      <div className="work-field-settings-group">
        <div className="work-field-settings-label">Field Read-Only</div>
        <Segmented
          block
          size="small"
          value={readOnlyMode}
          options={[...LOGIC_MODE_OPTIONS]}
          onChange={(value) =>
            onUpdate(item.id, {
              readOnlyMode: value as WorkTemplateItem['readOnlyMode'],
              ...(value === 'when' && !item.readOnlyWhenConditions?.length
                ? { readOnlyWhenConditions: [createEmptyCondition()] }
                : {})
            })
          }
        />
        {renderWhenControls(readOnlyMode, 'readOnly')}
      </div>

      <div className="work-field-settings-group">
        <Checkbox
          checked={Boolean(item.protectField)}
          onChange={(e) => onUpdate(item.id, { protectField: e.target.checked })}
        >
          Protect field?
        </Checkbox>
      </div>

      <Space style={{ marginTop: 4 }}>
        <Button size="small" icon={<FontAwesomeIcon icon={faCopy} />} onClick={() => onDuplicate(item)}>
          Duplicate
        </Button>
        <Button
          size="small"
          danger
          icon={<FontAwesomeIcon icon={faTrash} />}
          onClick={() => {
            onDelete(item.id)
            setSelectedId(null)
          }}
        >
          Delete
        </Button>
      </Space>
    </div>
  )
}



/** Clickable "+ Add field" button at the bottom of a task/section/branch */
const InlineAddButton: React.FC<{
  onAdd: (type: WorkPaletteType) => void
  label?: string
}> = ({ onAdd, label = '+ Add field' }) => {
  const [open, setOpen] = useState(false)

  const paletteOptions: Array<{ type: WorkPaletteType; label: string }> = [
    ...WORK_PALETTE_LAYOUT,
    ...WORK_PALETTE_FIELDS
  ]

  const content = (
    <div style={{ width: 200 }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Add field</div>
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
          onClick={() => {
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
    <Popover open={open} onOpenChange={setOpen} content={content} trigger="click" placement="bottomLeft">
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

type BranchAddKind = 'task' | 'section' | 'datatype'

const BRANCH_ADD_OPTIONS: Array<{ value: BranchAddKind; label: string }> = [
  { value: 'task', label: 'Task' },
  { value: 'section', label: 'Section' },
  { value: 'datatype', label: 'Datatype' }
]

const NEW_TASK_VALUE = '__new_task__'
const NEW_SECTION_VALUE = '__new_section__'

const collectSections = (items: WorkTemplateItem[]): WorkTemplateItem[] =>
  items.flatMap((item) =>
    item.itemKind === 'section'
      ? [item, ...collectSections(item.children || [])]
      : []
  )

const cloneForBranch = (source: WorkTemplateItem): WorkTemplateItem => {
  const cloned = cloneWithNewIds(source)
  cloned.description = source.description || cloned.description.replace(/\s*\(Copy\)$/, '')
  return cloned
}

const BooleanBranchPanel: React.FC<{
  fieldId: string
  branch: BooleanBranch
  items: WorkTemplateItem[]
  rootTasks: WorkTemplateItem[]
  isEditMode: boolean
  isDraggingAnything: boolean
  onUpdate: (id: string, updates: Partial<WorkTemplateItem>) => void
  onDelete: (id: string) => void
  onAddItem: (item: WorkTemplateItem) => void
}> = ({
  fieldId,
  branch,
  items,
  rootTasks,
  isEditMode,
  isDraggingAnything,
  onUpdate,
  onDelete,
  onAddItem
}) => {
  const [addKind, setAddKind] = useState<BranchAddKind | undefined>(undefined)
  const [pickedId, setPickedId] = useState<string | undefined>(undefined)

  const label = branch === 'yes' ? 'If Yes → show (Optional)' : 'If No → show (Optional)'

  const existingTasks = useMemo(
    () =>
      collectTasks(rootTasks)
        .filter((task) => task.id !== fieldId)
        .map((task) => ({ value: task.id, label: task.description || 'Untitled task' })),
    [rootTasks, fieldId]
  )

  const existingSections = useMemo(
    () =>
      collectSections(rootTasks)
        .filter((section) => section.id !== fieldId)
        .map((section) => ({ value: section.id, label: section.description || 'Untitled section' })),
    [rootTasks, fieldId]
  )

  const taskPickOptions = useMemo(
    () => [{ value: NEW_TASK_VALUE, label: 'New task' }, ...existingTasks],
    [existingTasks]
  )

  const sectionPickOptions = useMemo(
    () =>
      existingSections.length === 0
        ? [{ value: NEW_SECTION_VALUE, label: 'New section' }]
        : [{ value: NEW_SECTION_VALUE, label: 'New section' }, ...existingSections],
    [existingSections]
  )

  const resetPickers = () => {
    setAddKind(undefined)
    setPickedId(undefined)
  }

  const addTaskChoice = (value: string) => {
    if (value === NEW_TASK_VALUE) {
      onAddItem(createFromPalette('task'))
    } else {
      const source = findItemById(rootTasks, value)
      if (source) onAddItem(cloneForBranch(source))
    }
    resetPickers()
  }

  const addSectionChoice = (value: string) => {
    if (value === NEW_SECTION_VALUE || existingSections.length === 0) {
      onAddItem(createFromPalette('section'))
    } else {
      const source = findItemById(rootTasks, value)
      if (source) onAddItem(cloneForBranch(source))
    }
    resetPickers()
  }

  const handleKindChange = (value: BranchAddKind | undefined) => {
    setPickedId(undefined)
    if (!value) {
      setAddKind(undefined)
      return
    }
    if (value === 'datatype') {
      setAddKind('datatype')
      return
    }
    if (value === 'section' && existingSections.length === 0) {
      onAddItem(createFromPalette('section'))
      resetPickers()
      return
    }
    if (value === 'task' && existingTasks.length === 0) {
      onAddItem(createFromPalette('task'))
      resetPickers()
      return
    }
    setAddKind(value)
  }

  return (
    <div className={`work-boolean-branch work-boolean-branch--${branch}`}>
      <div className="work-boolean-branch-label">{label}</div>
      {isEditMode && (
        <div className="work-boolean-branch-controls">
          <Select
            size="small"
            placeholder="Add Task, Section, or Datatype"
            style={{ width: '100%' }}
            value={addKind}
            allowClear
            options={BRANCH_ADD_OPTIONS}
            onChange={(value) => handleKindChange(value as BranchAddKind | undefined)}
          />
          {addKind === 'task' && (
            <Select
              size="small"
              placeholder="Choose existing task or new task"
              style={{ width: '100%', marginTop: 6 }}
              value={pickedId}
              options={taskPickOptions}
              onChange={(value) => {
                setPickedId(value)
                addTaskChoice(value)
              }}
            />
          )}
          {addKind === 'section' && (
            <Select
              size="small"
              placeholder="Choose existing section or new section"
              style={{ width: '100%', marginTop: 6 }}
              value={pickedId}
              options={sectionPickOptions}
              onChange={(value) => {
                setPickedId(value)
                addSectionChoice(value)
              }}
            />
          )}
        </div>
      )}
      <SortableContext items={items.map((child) => `field:${child.id}`)} strategy={verticalListSortingStrategy}>
        {items.map((child) => (
          <SortableFieldRow
            key={child.id}
            item={child}
            rootTasks={rootTasks}
            isEditMode={isEditMode}
            isDraggingAnything={isDraggingAnything}
            onUpdate={onUpdate}
            onDelete={onDelete}
          />
        ))}
        {isEditMode && addKind === 'datatype' && (
          <InsertSlot
            id={`insert-branch:${fieldId}:${branch}:${items.length}`}
            data={{ kind: 'insert-branch', fieldId, branch, index: items.length, accept: 'datatype' }}
            compact={false}
            isDragging={isDraggingAnything}
            label="Drop a datatype here"
          />
        )}
      </SortableContext>
      {isEditMode && addKind === 'datatype' && (
        <Text type="secondary" style={{ fontSize: 11, display: 'block', marginTop: 4 }}>
          Drag Yes/No, Text, Photo, or other field types from the right
        </Text>
      )}
      {!isEditMode && items.length === 0 && (
        <Text type="secondary" style={{ fontSize: 12 }}>No follow-up</Text>
      )}
    </div>
  )
}

const FieldPreview: React.FC<{ item: WorkTemplateItem }> = ({ item }) => {
  if (item.dataType === 'boolean') {
    return (
      <Radio.Group disabled>
        <Space size={16}>
          <Radio value="yes">Yes</Radio>
          <Radio value="no">No</Radio>
        </Space>
      </Radio.Group>
    )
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
  rootTasks: WorkTemplateItem[]
  isEditMode: boolean
  isDraggingAnything?: boolean
  onUpdate: (id: string, updates: Partial<WorkTemplateItem>) => void
  onDelete: (id: string) => void
}> = ({ item, rootTasks, isEditMode, isDraggingAnything = false, onUpdate, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `field:${item.id}`,
    data: { kind: 'field', itemId: item.id },
    disabled: !isEditMode
  })
  const { selectedId, setSelectedId } = useBuilderUi()
  const selected = selectedId === item.id

  const yesItems = item.yesItems || []
  const noItems = item.noItems || []
  const isBoolean = item.dataType === 'boolean'

  const addToBranch = (branch: BooleanBranch, created: WorkTemplateItem) => {
    const key = branch === 'yes' ? 'yesItems' : 'noItems'
    onUpdate(item.id, { [key]: [...(item[key] || []), created] })
  }

  return (
    <div
      ref={setNodeRef}
      className={`work-field-row${isDragging ? ' is-dragging' : ''}${selected ? ' is-selected' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={(e) => {
        if (!isEditMode) return
        e.stopPropagation()
        setSelectedId(item.id)
      }}
    >
      <div className="work-field-row-main">
        {isEditMode && (
          <div
            className="work-task-grip"
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
          >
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
          {item.required ? <span style={{ color: colors.primary.main }}>*</span> : null}
          <Tag color={getDataTypeColor(item.dataType)} style={{ margin: 0, border: 'none', fontSize: 11 }}>
            {getDataTypeLabel(item.dataType === 'boolean' ? 'boolean' : item.dataType)}
          </Tag>
        </div>
      </div>
      {isEditMode && (
        <div className="work-field-control-preview" onClick={(e) => e.stopPropagation()}>
          {isBoolean && (
            <Radio.Group disabled>
              <Space size={16}>
                <Radio value="yes">Yes</Radio>
                <Radio value="no">No</Radio>
              </Space>
            </Radio.Group>
          )}
          {(item.dataType === 'radio' || item.dataType === 'checkbox' || item.dataType === 'multiple_choice') && (
            <Space direction="vertical" size={4}>
              {(item.options || []).map((option) => (
                <div key={option} style={{ fontSize: 13 }}>
                  {item.dataType === 'radio' ? '○' : '☐'} {option}
                </div>
              ))}
            </Space>
          )}
          {item.dataType === 'dropdown' && (
            <Select size="small" disabled placeholder="Select an option" style={{ width: '100%', maxWidth: 280 }} />
          )}
          {(item.dataType === 'text' || item.dataType === 'number') && (
            <Input size="small" disabled placeholder="Response" style={{ maxWidth: 280 }} />
          )}
          {item.dataType === 'textarea' && (
            <Input.TextArea rows={2} disabled placeholder="Long answer" style={{ maxWidth: 420 }} />
          )}
          {item.dataType === 'date' && (
            <Input size="small" disabled placeholder="Date" style={{ maxWidth: 180 }} />
          )}
          {item.dataType === 'image' && (
            <Button size="small" disabled type="dashed">+ Upload Image</Button>
          )}
        </div>
      )}
      {isBoolean && (
        <div className="work-boolean-branches">
          <BooleanBranchPanel
            fieldId={item.id}
            branch="yes"
            items={yesItems}
            rootTasks={rootTasks}
            isEditMode={isEditMode}
            isDraggingAnything={isDraggingAnything}
            onUpdate={onUpdate}
            onDelete={onDelete}
            onAddItem={(created) => addToBranch('yes', created)}
          />
          <BooleanBranchPanel
            fieldId={item.id}
            branch="no"
            items={noItems}
            rootTasks={rootTasks}
            isEditMode={isEditMode}
            isDraggingAnything={isDraggingAnything}
            onUpdate={onUpdate}
            onDelete={onDelete}
            onAddItem={(created) => addToBranch('no', created)}
          />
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
  rootTasks: WorkTemplateItem[]
  isEditMode: boolean
  isDraggingAnything: boolean
  onUpdate: (id: string, updates: Partial<WorkTemplateItem>) => void
  onDelete: (id: string) => void
  onDuplicate: (item: WorkTemplateItem) => void
}> = ({ item, number, rootTasks, isEditMode, isDraggingAnything, onUpdate, onDelete, onDuplicate }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `subtask:${item.id}`,
    data: { kind: 'subtask', itemId: item.id, taskId: item.id },
    disabled: !isEditMode
  })
  const fields = item.fields || []
  const { selectedId, setSelectedId } = useBuilderUi()
  const selected = selectedId === item.id

  return (
    <div
      ref={setNodeRef}
      className={`work-subtask-card${isDragging ? ' is-dragging' : ''}${selected ? ' is-selected' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={(e) => {
        if (!isEditMode) return
        e.stopPropagation()
        setSelectedId(item.id)
      }}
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
        <div className="work-field-control-preview" style={{ marginLeft: 26 }} onClick={(e) => e.stopPropagation()}>
          <Radio.Group disabled>
            <Space size={16}>
              <Radio value="yes">Yes</Radio>
              <Radio value="no">No</Radio>
            </Space>
          </Radio.Group>
        </div>
      )}
      {item.dataType === 'boolean' && (
        <div className="work-boolean-branches" style={{ marginLeft: 26 }}>
          <BooleanBranchPanel
            fieldId={item.id}
            branch="yes"
            items={item.yesItems || []}
            rootTasks={rootTasks}
            isEditMode={isEditMode}
            isDraggingAnything={isDraggingAnything}
            onUpdate={onUpdate}
            onDelete={onDelete}
            onAddItem={(created) =>
              onUpdate(item.id, { yesItems: [...(item.yesItems || []), created] })
            }
          />
          <BooleanBranchPanel
            fieldId={item.id}
            branch="no"
            items={item.noItems || []}
            rootTasks={rootTasks}
            isEditMode={isEditMode}
            isDraggingAnything={isDraggingAnything}
            onUpdate={onUpdate}
            onDelete={onDelete}
            onAddItem={(created) =>
              onUpdate(item.id, { noItems: [...(item.noItems || []), created] })
            }
          />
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
              rootTasks={rootTasks}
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
  const { selectedId, setSelectedId } = useBuilderUi()
  const selected = selectedId === item.id

  return (
    <div
      ref={setNodeRef}
      className={`work-task-card${isDragging ? ' is-dragging' : ''}${selected ? ' is-selected' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={(e) => {
        if (!isEditMode) return
        e.stopPropagation()
        setSelectedId(item.id)
      }}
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
        <div className="work-field-control-preview" style={{ marginLeft: 26 }} onClick={(e) => e.stopPropagation()}>
          <Radio.Group disabled>
            <Space size={16}>
              <Radio value="yes">Yes</Radio>
              <Radio value="no">No</Radio>
            </Space>
          </Radio.Group>
        </div>
      )}
      {item.dataType === 'boolean' && (
        <div className="work-boolean-branches" style={{ marginLeft: 26 }}>
          <BooleanBranchPanel
            fieldId={item.id}
            branch="yes"
            items={item.yesItems || []}
            rootTasks={tasks}
            isEditMode={isEditMode}
            isDraggingAnything={isDraggingAnything}
            onUpdate={onUpdate}
            onDelete={onDelete}
            onAddItem={(created) =>
              onUpdate(item.id, { yesItems: [...(item.yesItems || []), created] })
            }
          />
          <BooleanBranchPanel
            fieldId={item.id}
            branch="no"
            items={item.noItems || []}
            rootTasks={tasks}
            isEditMode={isEditMode}
            isDraggingAnything={isDraggingAnything}
            onUpdate={onUpdate}
            onDelete={onDelete}
            onAddItem={(created) =>
              onUpdate(item.id, { noItems: [...(item.noItems || []), created] })
            }
          />
        </div>
      )}

      <div className="work-nested-block">
        <SortableContext items={fields.map((field) => `field:${field.id}`)} strategy={verticalListSortingStrategy}>
          {/* Hidden insert slot for DnD — compact so zero height */}
          {isEditMode && (
            <InsertSlot
              id={`insert-field:${item.id}:0`}
              data={{ kind: 'insert-field', containerId: item.id, index: 0 }}
              compact
              isDragging={isDraggingAnything}
              label="Drop Yes/No, Photo, or Number here"
            />
          )}
          {fields.length > 0 && (
            <div className="work-fields-grid">
              {fields.map((field) => (
                <SortableFieldRow
                  key={field.id}
                  item={field}
                  rootTasks={tasks}
                  isEditMode={isEditMode}
                  isDraggingAnything={isDraggingAnything}
                  onUpdate={onUpdate}
                  onDelete={onDelete}
                />
              ))}
            </div>
          )}
          {isEditMode && fields.map((field, index) => (
            <InsertSlot
              key={`ins-${field.id}`}
              id={`insert-field:${item.id}:${index + 1}`}
              data={{ kind: 'insert-field', containerId: item.id, index: index + 1 }}
              compact
              isDragging={isDraggingAnything}
            />
          ))}
        </SortableContext>
        {isEditMode && (
          <InlineAddButton
            label="+ Add field"
            onAdd={(type) => {
              const created = createFromPalette(type)
              if (type === 'section' || type === 'task' || type === 'subtask') {
                onUpdate(item.id, { subTasks: [...(item.subTasks || []), created] })
              } else {
                onUpdate(item.id, { fields: [...(item.fields || []), created] })
              }
            }}
          />
        )}
      </div>

      {(subTasks.length > 0 || isEditMode) && (
        <div className="work-nested-block">
          <SortableContext items={subTasks.map((subTask) => `subtask:${subTask.id}`)} strategy={verticalListSortingStrategy}>
            {isEditMode && (
              <InsertSlot
                id={`insert-subtask:${item.id}:0`}
                data={{ kind: 'insert-subtask', taskId: item.id, index: 0 }}
                compact
                isDragging={isDraggingAnything}
                label="Insert sub-task"
              />
            )}
            {subTasks.map((subTask, index) => (
              <React.Fragment key={subTask.id}>
                <SortableSubTaskCard
                  item={subTask}
                  number={numbers.get(subTask.id)}
                  rootTasks={tasks}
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
                    label="Insert sub-task"
                  />
                )}
              </React.Fragment>
            ))}
          </SortableContext>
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
  const { selectedId, setSelectedId } = useBuilderUi()
  const selected = selectedId === item.id

  return (
    <div
      ref={setNodeRef}
      className={`work-section-card${isDragging ? ' is-dragging' : ''}${selected ? ' is-selected' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={(e) => {
        if (!isEditMode) return
        e.stopPropagation()
        setSelectedId(item.id)
      }}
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
      {isEditMode && (
        <InlineAddButton
          label="+ Add task to section"
          onAdd={(type) => {
            const created = createFromPalette(type === 'section' ? 'task' : type)
            onUpdate(item.id, { children: [...(item.children || []), created] })
          }}
        />
      )}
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
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [rightPanel, setRightPanel] = useState<'add' | 'settings'>('add')
  const [clipboard, setClipboard] = useState<WorkTemplateItem | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  // Older templates were stored as a flat list of items. migrateWorkTasks is
  // idempotent, so already-nested templates pass through unchanged.
  const tasks = useMemo(() => migrateWorkTasks(incomingTasks), [incomingTasks])
  const taskIds = useMemo(() => tasks.map((task) => `task:${task.id}`), [tasks])
  const numbers = useMemo(() => buildTaskNumbers(tasks), [tasks])
  const selectedItem = selectedId ? findItemById(tasks, selectedId) : undefined

  React.useEffect(() => {
    if (selectedId && selectedItem) setRightPanel('settings')
  }, [selectedId, selectedItem])

  React.useEffect(() => {
    if (selectedId && !findItemById(tasks, selectedId)) setSelectedId(null)
  }, [tasks, selectedId])

  const handleUpdate = (id: string, updates: Partial<WorkTemplateItem>) => {
    onChange(updateItemById(tasks, id, updates))
  }

  const handleDelete = (id: string) => {
    onChange(removeItemById(tasks, id))
  }

  const handleDuplicate = (item: WorkTemplateItem) => {
    const clone = cloneWithNewIds(item)
    const branchParent = findBranchParent(tasks, item.id)
    if (branchParent) {
      onChange(
        insertBranchItem(tasks, branchParent.fieldId, branchParent.branch, branchParent.index, clone)
      )
      return
    }
    const fieldParent = findFieldParent(tasks, item.id)
    if (fieldParent) {
      onChange(insertFieldInContainer(tasks, fieldParent.containerId, fieldParent.index, clone))
      return
    }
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
    const created = createFromPalette(type)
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
      setSelectedId: (id) => {
        setSelectedId(id)
        if (id) setRightPanel('settings')
      },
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
          // Branches only accept datatypes via drag-and-drop; use the dropdown for Task/Section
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

    if (activeData.kind === 'subtask' && (overData.kind === 'insert-subtask' || overData.kind === 'task')) {
      const moved = findItemById(tasks, String(activeData.itemId))
      if (!moved) return
      const without = removeItemById(tasks, moved.id)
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
            {isEditMode && (
              <InlineAddButton
                label="+ Add field to form"
                onAdd={(type) => {
                  const created = createFromPalette(type)
                  onChange(insertTaskAt(tasks, tasks.length, created))
                }}
              />
            )}
          </FormDropArea>

          {isEditMode && (
            <aside className="work-template-palette" onClick={(e) => e.stopPropagation()}>
              <Segmented
                block
                size="small"
                value={rightPanel}
                style={{ marginBottom: 12 }}
                options={[
                  { label: 'Add field', value: 'add' },
                  { label: 'Settings', value: 'settings' }
                ]}
                onChange={(value) => setRightPanel(value as 'add' | 'settings')}
              />
              {rightPanel === 'settings' ? (
                selectedItem ? (
                  <FieldSettingsPanel item={selectedItem} />
                ) : (
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Click any field, task, or section on the canvas to open its Field Settings here.
                  </Text>
                )
              ) : (
                <>
                  <div className="work-template-palette-title">Add field</div>
                  <div className="work-template-palette-section">Layout</div>
                  <div className="work-palette-grid">
                    {WORK_PALETTE_LAYOUT.map((item) => (
                      <PaletteItem key={item.type} type={item.type} label={item.label} />
                    ))}
                  </div>
                  <div className="work-template-palette-section">Input</div>
                  <div className="work-palette-grid">
                    {WORK_PALETTE_FIELDS.map((item) => (
                      <PaletteItem key={item.type} type={item.type} label={item.label} />
                    ))}
                  </div>
                  {clipboard && (
                    <div style={{ marginTop: 12, padding: '8px', background: '#f0fdf4', borderRadius: 6, border: '1px solid #86efac' }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#16a34a', marginBottom: 4 }}>Clipboard</div>
                      <div style={{ fontSize: 12, color: '#334155' }}>{clipboard.description || 'Copied item'}</div>
                    </div>
                  )}
                </>
              )}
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
  linkedTaskId: item.linkedTaskId,
  visibility: item.visibility,
  showWhenFieldId: item.showWhenFieldId,
  showWhenEquals: item.showWhenEquals,
  showWhenConditions: item.showWhenConditions,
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
        />
      ))}
    </div>
  )
}
