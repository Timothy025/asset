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
  faCopy,
  faFont,
  faGripVertical,
  faHashtag,
  faLayerGroup,
  faListUl,
  faObjectGroup,
  faPlus,
  faMinus,
  faTrash,
  faEye,
  faEllipsisV,
  faArrowLeft,
  faArrowRight,
  faClone,
  faGear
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
  cloneWithNewIds,
  createEmptyCondition,
  createFlatTaskFromPalette,
  createFromPalette,
  findItemById,
  getLogicConditions,
  insertTaskAt,
  insertTaskInSection,
  isYesNoField,
  migrateWorkTasks,
  moveTaskToIndex,
  removeItemById,
  updateItemById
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
  image: faCamera,
  radio: faCircleCheck,
  dropdown: faCaretDown,
  checkbox: faCheckSquare,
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
  image: 'Photo',
  radio: 'Radio',
  dropdown: 'Dropdown',
  checkbox: 'Checkbox',
  three_phase_voltage: '3-phase voltage'
}

/** Work templates: no email or separate Yes/No type — use Radio with addable options */
const WORK_DATA_TYPE_OPTIONS = [
  { value: 'none', label: 'None' },
  ...getDataTypeOptions().filter(
    (opt) => opt.value !== 'email' && opt.value !== 'boolean' && opt.value !== 'none'
  )
]

const applyDataTypeChange = (
  onUpdate: (id: string, updates: Partial<WorkTemplateItem>) => void,
  item: WorkTemplateItem,
  dataType: WorkTemplateItem['dataType']
) => {
  const updates: Partial<WorkTemplateItem> = { dataType }
  const choiceTypes = ['multiple_choice', 'radio', 'dropdown', 'checkbox']
  const multiResponseTypes = ['text', 'number', 'date']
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
  onUpdate(item.id, updates)
}

const MAX_MULTI_RESPONSES = 4
const isMultiResponseType = (dataType?: string) =>
  dataType === 'text' || dataType === 'number' || dataType === 'date'

/** Text/Number/Date: Response input(s) with optional remark labels (+ Add Another, max 4). */
const MultiResponseEntriesEditor: React.FC<{
  item: WorkTemplateItem
  isEditMode: boolean
  onUpdate: (id: string, updates: Partial<WorkTemplateItem>) => void
  style?: React.CSSProperties
}> = ({ item, isEditMode, onUpdate, style }) => {
  const isTextType = item.dataType === 'text'
  const readOnlyLocked = Boolean(item.isReadOnly && isTextType)
  const values = item.defaultValue
    ? item.defaultValue.split('\n')
    : []
  if (!isMultiResponseType(item.dataType)) return null

  const entries = item.options?.length ? item.options : ['']

  if (!isEditMode) {
    return (
      <div style={style}>
        <Space direction="vertical" style={{ width: '100%' }} size={4}>
          {entries.map((_, index) => (
            <div key={`${item.id}-preview-${index}`} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Input
                placeholder="Response"
                size="small"
                disabled={!readOnlyLocked}
                readOnly={readOnlyLocked}
                value={readOnlyLocked ? values[index] || item.defaultValue : undefined}
                type={item.dataType === 'number' ? 'number' : 'text'}
                style={{ flex: 3 }}
              />
              {entries.length > 1 && (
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

  const updateValueAt = (index: number, value: string) => {
    const next = entries.map((_, i) => values[i] || '')
    next[index] = value
    onUpdate(item.id, { defaultValue: next.join('\n') })
  }

  return (
    <div style={style} onClick={(e) => e.stopPropagation()}>
      <Space direction="vertical" style={{ width: '100%' }} size={4}>
        {entries.map((option, optionIndex) => (
          <div key={`${item.id}-resp-${optionIndex}`} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ flex: 3 }}>
              <Input
                placeholder={readOnlyLocked ? 'Enter template text' : 'Response'}
                size="small"
                disabled={!readOnlyLocked && isEditMode}
                readOnly={!readOnlyLocked}
                value={readOnlyLocked ? values[optionIndex] || '' : undefined}
                onChange={(e) => updateValueAt(optionIndex, e.target.value)}
                type={item.dataType === 'number' ? 'number' : 'text'}
              />
            </div>
            {entries.length > 1 && (
              <Input
                value={option}
                onChange={(e) => {
                  const next = [...entries]
                  next[optionIndex] = e.target.value
                  onUpdate(item.id, { options: next, isMultiple: true })
                }}
                placeholder={`Remarks ${optionIndex + 1}`}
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
        {entries.length < MAX_MULTI_RESPONSES && (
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


const LOGIC_MODE_OPTIONS = [
  { label: 'Always', value: 'always' },
  { label: 'When', value: 'when' },
  { label: 'Never', value: 'never' }
] as const

const canHaveReadOnlyContent = (dataType?: string) =>
  dataType === 'text' || dataType === 'textarea' || dataType === 'image'

const ShowThisFieldSettings: React.FC<{ item: WorkTemplateItem }> = ({ item }) => {
  const { rootTasks, onUpdate } = useBuilderUi()
  const otherFields = collectAllFields(rootTasks).filter((field) => field.id !== item.id)
  const visibility = item.visibility === 'roles' ? 'always' : item.visibility || 'always'

  const renderWhenControls = (mode: string, kind: 'show') => {
    if (mode !== 'when') return null

    const listKey = 'showWhenConditions'
    const conditions = getLogicConditions(item, kind)

    const persistConditions = (next: FieldCondition[]) => {
      const first = next[0]
      const updates: Partial<WorkTemplateItem> = {
        [listKey]: next,
        showWhenFieldId: first?.fieldId,
        showWhenEquals: first?.value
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

      if (['radio', 'dropdown', 'checkbox', 'multiple_choice'].includes(dataType)) {
        const configured = (source.options || []).map((option) => option.trim()).filter(Boolean)
        const answers = configured.length > 0 ? configured : ['Option 1', 'Option 2']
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
    <div className="work-task-show-settings" onClick={(e) => e.stopPropagation()}>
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
      {canHaveReadOnlyContent(item.dataType) && (
        <Checkbox
          style={{ marginTop: 12 }}
          checked={Boolean(item.isReadOnly)}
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
    </div>
  )
}

const FieldSettingsPanel: React.FC<{ item: WorkTemplateItem }> = ({ item }) => {
  const { onUpdate, onDuplicate } = useBuilderUi()

  const isChoiceLike = ['radio', 'dropdown', 'checkbox', 'multiple_choice'].includes(item.dataType)

  const kindLabel =
    item.itemKind === 'section'
      ? 'Checklist'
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
    (item.dataType === 'dropdown' ? 'dropdown' : 'radio')
  const choiceLayout = item.choiceLayout || 'side_by_side'
  const choiceOptions = item.options?.length ? item.options : ['']

  const applyChoiceStyle = (style: 'dropdown' | 'radio' | 'cards') => {
    const updates: Partial<WorkTemplateItem> = { choiceStyle: style }
    if (style === 'dropdown') updates.dataType = 'dropdown'
    else if (selectionType === 'multiple') updates.dataType = 'checkbox'
    else updates.dataType = 'radio'
    onUpdate(item.id, updates)
  }

  const applySelectionType = (type: 'single' | 'multiple') => {
    const updates: Partial<WorkTemplateItem> = { selectionType: type, isMultiple: type === 'multiple' }
    if (type === 'multiple') {
      updates.dataType = 'checkbox'
      if (choiceStyle === 'dropdown') updates.choiceStyle = 'radio'
    } else {
      updates.dataType = choiceStyle === 'dropdown' ? 'dropdown' : 'radio'
    }
    onUpdate(item.id, updates)
  }

  return (
    <div className="work-field-settings">
      <div className="work-field-settings-title">Field Settings - {kindLabel}</div>

      {(item.itemKind === 'field' || item.itemKind === 'task' || item.itemKind === 'subtask') && (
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

          <div className="work-field-settings-group">
            <div className="work-field-settings-label">Choices</div>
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
                style={{ padding: 0, color: colors.primary.main }}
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
          </div>
        </>
      )}

      <div className="work-field-settings-actions">
        <Button
          size="small"
          block
          icon={<FontAwesomeIcon icon={faCopy} />}
          onClick={() => onDuplicate(item)}
        >
          Duplicate
        </Button>
      </div>
    </div>
  )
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

const collectAllFields = (items: WorkTemplateItem[]): WorkTemplateItem[] =>
  collectTasks(items).filter((item) => item.dataType && item.dataType !== 'none')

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
  selectionMode?: boolean
  selectedIds?: string[]
  onToggleSelect?: (id: string) => void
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
          {(dataType === 'radio' || dataType === 'boolean') && (
            <Radio.Group>
              <Space size={16} wrap>
                {(item.options?.length
                  ? item.options
                  : dataType === 'boolean'
                    ? ['Yes', 'No']
                    : ['Option 1', 'Option 2']
                ).map((option) => (
                  <Radio key={option} value={option} style={{ fontSize: 13 }}>{option}</Radio>
                ))}
              </Space>
            </Radio.Group>
          )}
          {(dataType === 'checkbox' || dataType === 'multiple_choice') && (
            <div>
              {(item.options || []).map((option) => (
                <div key={option} style={{ fontSize: 12, color: '#333', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{
                    width: 12,
                    height: 12,
                    border: '1px solid #d9d9d9',
                    borderRadius: 2,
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
            item.isReadOnly ? (
              <div style={{
                width: '100%',
                backgroundColor: '#fff',
                border: '1px solid #d9d9d9',
                borderRadius: 4,
                padding: '8px 12px',
                fontSize: 13,
                color: '#334155',
                minHeight: 60,
                whiteSpace: 'pre-wrap'
              }}>
                {item.defaultValue || 'Read-only text from template'}
              </div>
            ) : (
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
            )
          )}
          {(dataType === 'text' || dataType === 'number' || dataType === 'date') && (
            <MultiResponseEntriesEditor item={item} isEditMode={false} onUpdate={() => undefined} />
          )}
          {dataType === 'image' && (
            item.isReadOnly && item.defaultValue ? (
              <img src={item.defaultValue} alt="" style={{ maxWidth: 180, maxHeight: 120, borderRadius: 6, objectFit: 'cover' }} />
            ) : (
              <Button type="dashed" size="small" disabled>+ Upload Image</Button>
            )
          )}
          {dataType === 'three_phase_voltage' && (
            <Text type="secondary" style={{ fontSize: 12 }}>L-N, L-E, L-L, N-E</Text>
          )}
        </div>
      )}
    </div>
  )
}

const PreviewTaskBlock: React.FC<{ item: WorkTemplateItem; numbers: Map<string, string> }> = ({ item, numbers }) => (
  <PreviewTaskRow item={item} number={numbers.get(item.id)} />
)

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
              <div className="work-section-label">Checklist</div>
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
        ) : item.dataType && item.dataType !== 'none' ? (
          <Tag color={getDataTypeColor(item.dataType)} style={{ margin: 0, border: 'none', fontSize: 11 }}>
            {getDataTypeLabel(item.dataType)}
          </Tag>
        ) : null}
        {isEditMode && !selectionMode && (
          <Space size={4}>
            {selected && (
              <Popover
                trigger="click"
                placement="bottomRight"
                overlayClassName="work-task-settings-popover"
                content={<ShowThisFieldSettings item={item} />}
              >
                <Button
                  type="text"
                  size="small"
                  className="work-task-settings-btn"
                  icon={<FontAwesomeIcon icon={faGear} />}
                  onClick={(e) => e.stopPropagation()}
                >
                  Settings
                </Button>
              </Popover>
            )}
            <Tooltip title="Duplicate">
              <Button type="text" size="small" icon={<FontAwesomeIcon icon={faCopy} />} onClick={() => onDuplicate(item)} />
            </Tooltip>
            <Button type="text" size="small" icon={<FontAwesomeIcon icon={faTrash} />} onClick={() => onDelete(item.id)} style={{ color: colors.primary.main }} />
          </Space>
        )}
      </div>
      {['radio', 'dropdown', 'checkbox', 'multiple_choice', 'boolean'].includes(item.dataType) &&
        isEditMode && !selectionMode && (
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
      {(item.dataType === 'radio' || item.dataType === 'boolean') && (
        <div className="work-field-control-preview" style={{ marginLeft: 26 }} onClick={(e) => e.stopPropagation()}>
          <Radio.Group disabled>
            <Space size={16} wrap>
              {(item.options?.length ? item.options : ['Option 1', 'Option 2']).map((option) => (
                <Radio key={option} value={option}>{option}</Radio>
              ))}
            </Space>
          </Radio.Group>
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
        <div style={{ marginTop: 8, marginLeft: 26 }} onClick={(e) => e.stopPropagation()}>
          <TextArea
            rows={3}
            placeholder={item.isReadOnly ? 'Enter template text' : 'User will type a longer answer here'}
            value={item.isReadOnly ? item.defaultValue : undefined}
            disabled={!item.isReadOnly}
            onChange={(e) => onUpdate(item.id, { defaultValue: e.target.value })}
          />
        </div>
      )}
      {isEditMode && !selectionMode && item.dataType === 'image' && (
        <div style={{ marginTop: 8, marginLeft: 26 }} onClick={(e) => e.stopPropagation()}>
          {item.isReadOnly ? (
            <Upload
              accept="image/*"
              showUploadList={false}
              beforeUpload={(file) => {
                const reader = new FileReader()
                reader.onload = () => onUpdate(item.id, { defaultValue: String(reader.result || '') })
                reader.readAsDataURL(file)
                return false
              }}
            >
              {item.defaultValue ? (
                <img src={item.defaultValue} alt="" style={{ maxWidth: 180, maxHeight: 120, borderRadius: 6, objectFit: 'cover', display: 'block' }} />
              ) : (
                <Button type="dashed" size="small">+ Attach image to template</Button>
              )}
            </Upload>
          ) : (
            <Button type="dashed" size="small" disabled>+ Upload Image</Button>
          )}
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
      <div className="work-section-label">Checklist</div>
      <div className="work-task-header">
        {isEditMode && (
          <div className="work-task-grip" {...attributes} {...listeners}>
            <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: 13 }} />
          </div>
        )}
        <HeadingEditInput
          value={item.description}
          placeholder="Checklist name"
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
        <button
          type="button"
          className="work-inline-add-btn"
          onClick={(e) => {
            e.stopPropagation()
            onUpdate(item.id, { children: [...(item.children || []), createFlatTaskFromPalette('none')] })
          }}
        >
          Add Task
        </button>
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
  const [rightPanel, setRightPanel] = useState<'add' | 'settings'>('add')
  const [clipboard, setClipboard] = useState<WorkTemplateItem | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  // Older templates were stored as a flat list of items. migrateWorkTasks is
  // idempotent, so already-nested templates pass through unchanged.
  const tasks = useMemo(() => migrateWorkTasks(incomingTasks), [incomingTasks])
  const structureMode = useMemo(() => getRootStructureMode(tasks), [tasks])
  const taskIds = useMemo(() => tasks.map((task) => `task:${task.id}`), [tasks])
  const numbers = useMemo(() => buildTaskNumbers(tasks), [tasks])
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
    if (selectedId && selectedItem) setRightPanel('settings')
  }, [selectedId, selectedItem])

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
        return
      }

      if (structureMode === 'checklist' && (overData.kind === 'insert-task' || overData.kind === 'task')) {
        if (overData.kind === 'task' && !tasks.some((t) => t.id === overData.itemId)) {
          const parentSection = tasks.find((task) => (task.children || []).some((child) => child.id === overData.itemId))
          if (parentSection) {
            const childIndex = (parentSection.children || []).findIndex((child) => child.id === overData.itemId)
            onChange(insertTaskInSection(tasks, parentSection.id, childIndex + 1, created))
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

          {isEditMode && !selectionMode && (
            <aside className="work-template-palette" onClick={(e) => e.stopPropagation()}>
              <Segmented
                block
                size="small"
                value={rightPanel}
                style={{ marginBottom: 12 }}
                options={[
                  { label: 'Add task', value: 'add' },
                  { label: 'Settings', value: 'settings' }
                ]}
                onChange={(value) => setRightPanel(value as 'add' | 'settings')}
              />
              {rightPanel === 'settings' ? (
                selectedItem ? (
                  <FieldSettingsPanel item={selectedItem} />
                ) : (
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Click any field, task, or checklist on the canvas to open its Field Settings here.
                  </Text>
                )
              ) : (
                <>
                  <div className="work-template-palette-title">Add task</div>
                  {structureMode !== 'empty' && (
                    <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 10 }}>
                      {structureMode === 'checklist'
                        ? 'Checklist mode: add tasks inside checklists only.'
                        : 'Task mode: checklist is unavailable for this template.'}
                    </Text>
                  )}
                  <div className="work-template-palette-section">Layout</div>
                  <div className="work-palette-grid">
                    {WORK_PALETTE_LAYOUT.map((item) => {
                      const checklistDisabled = item.type === 'section' && structureMode === 'flat'
                      return (
                        <PaletteItem
                          key={item.type}
                          type={item.type}
                          label={item.label}
                          disabled={checklistDisabled}
                          disabledReason={
                            checklistDisabled ? STRUCTURE_MODE_MESSAGES.flatBlocksChecklist : undefined
                          }
                        />
                      )
                    })}
                  </div>
                  <div className="work-template-palette-section">Data type</div>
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
