export type WorkItemKind = 'task' | 'field' | 'subtask' | 'section' | 'checklist'

export type WorkDataType =
  | 'text'
  | 'multiple_choice'
  | 'image'
  | 'media'
  | 'number'
  | 'date'
  | 'checkbox'
  | 'radio'
  | 'textarea'
  | 'dropdown'
  | 'none'
  | 'three_phase_voltage'
  | 'email'
  | 'rating'
  | 'boolean'

export type CognitoLogicMode = 'always' | 'when' | 'roles' | 'never'

export type FieldConditionOperator = 'is' | 'is_not'

export interface FieldCondition {
  id: string
  fieldId?: string
  operator?: FieldConditionOperator
  value?: string
}

export interface WorkTemplateItem {
  id: string
  description: string
  dataType: WorkDataType
  required?: boolean
  options?: string[]
  /** Parallel to `options`: each choice can reveal another numbered task when selected. */
  optionLinkedTaskIds?: string[]
  emailChoice?: string
  emailScheduleType?: string
  isMultiple?: boolean
  itemKind?: WorkItemKind
  fields?: WorkTemplateItem[]
  subTasks?: WorkTemplateItem[]
  children?: WorkTemplateItem[]
  linkedTaskId?: string
  yesItems?: WorkTemplateItem[]
  noItems?: WorkTemplateItem[]
  /** Cognito Field Settings */
  selectionType?: 'single' | 'multiple'
  choiceStyle?: 'dropdown' | 'radio' | 'cards'
  choiceLayout?: 'side_by_side' | 'one_column' | 'two_column'
  allowFillIn?: boolean
  defaultValue?: string
  helpText?: string
  isReadOnly?: boolean
  visibility?: CognitoLogicMode
  showWhenFieldId?: string
  showWhenEquals?: string
  showWhenRoles?: string[]
  showWhenConditions?: FieldCondition[]
  requireMode?: CognitoLogicMode
  requireWhenFieldId?: string
  requireWhenEquals?: string
  requireWhenRoles?: string[]
  requireWhenConditions?: FieldCondition[]
  readOnlyMode?: CognitoLogicMode
  readOnlyWhenFieldId?: string
  readOnlyWhenEquals?: string
  readOnlyWhenRoles?: string[]
  readOnlyWhenConditions?: FieldCondition[]
  showCustomError?: 'when' | 'never'
  customErrorText?: string
  protectField?: boolean
}

export const newConditionId = () => `cond_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`

export const createEmptyCondition = (): FieldCondition => ({
  id: newConditionId(),
  operator: 'is'
})

export const isOptionChoiceType = (dataType?: string) =>
  dataType === 'radio' || dataType === 'checkbox' || dataType === 'multiple_choice'

/** Radio / multiple choice can optionally reveal another numbered task per option. */
export const isOptionLinkType = (dataType?: string) =>
  dataType === 'radio' || dataType === 'multiple_choice'

const walkWorkItems = (
  items: Array<{ children?: unknown[]; fields?: unknown[]; subTasks?: unknown[] }>,
  visit: (item: any) => void
) => {
  items.forEach((item) => {
    visit(item)
    walkWorkItems((item.children || []) as any[], visit)
    walkWorkItems((item.fields || []) as any[], visit)
    walkWorkItems((item.subTasks || []) as any[], visit)
  })
}

export const optionIsSelected = (answer: unknown, option: string) => {
  if (Array.isArray(answer)) return answer.map(String).includes(option)
  return String(answer ?? '') === option
}

export const padOptionLinks = (options: string[] = [], links: string[] = []) =>
  options.map((_, index) => links[index] || '')

export const getOptionRevealState = (
  items: Array<{
    id: string
    options?: string[]
    optionLinkedTaskIds?: string[]
    children?: any[]
    fields?: any[]
    subTasks?: any[]
  }>,
  getAnswer: (id: string) => unknown
) => {
  const links: Array<{ sourceId: string; option?: string; targetId: string }> = []
  walkWorkItems(items, (item) => {
    const options = item.options || []
    ;(item.optionLinkedTaskIds || []).forEach((taskId: string, index: number) => {
      if (!taskId) return
      links.push({ sourceId: item.id, option: options[index], targetId: taskId })
    })
  })
  const targetIds = new Set(links.map((link) => link.targetId))
  const revealedIds = new Set<string>()
  let changed = true
  while (changed) {
    changed = false
    links.forEach(({ sourceId, option, targetId }) => {
      const sourceVisible = !targetIds.has(sourceId) || revealedIds.has(sourceId)
      if (!sourceVisible || !option || revealedIds.has(targetId)) return
      if (optionIsSelected(getAnswer(sourceId), option)) {
        revealedIds.add(targetId)
        changed = true
      }
    })
  }
  return { targetIds, revealedIds }
}

/**
 * Sequential numbers for real questions.
 * Checklist templates restart at 1 inside every section (including option-linked follow-ups).
 * Flat templates keep a single sequence and skip option-linked follow-ups.
 */
export const buildTaskNumbers = (
  items: Array<{
    id: string
    itemKind?: string
    children?: any[]
    options?: string[]
    optionLinkedTaskIds?: string[]
    fields?: any[]
    subTasks?: any[]
  }> = []
): Map<string, string> => {
  const { targetIds } = getOptionRevealState(items, () => undefined)
  const numbers = new Map<string, string>()
  const hasSections = items.some((item) => item.itemKind === 'section')

  const numberSectionChildren = (children: typeof items) => {
    let taskCount = 0
    children.forEach((item) => {
      if (item.itemKind === 'section') {
        numberSectionChildren((item.children || []) as typeof items)
        return
      }
      if (item.itemKind === 'checklist') {
        taskCount += 1
        numbers.set(item.id, String(taskCount))
        // Tasks inside a checklist are not numbered at section level
        return
      }
      taskCount += 1
      numbers.set(item.id, String(taskCount))
    })
  }

  if (!hasSections) {
    let taskCount = 0
    items.forEach((item) => {
      if (targetIds.has(item.id)) return
      taskCount += 1
      numbers.set(item.id, String(taskCount))
    })
    return numbers
  }

  let flattenedSectionCount = 0
  items.forEach((item) => {
    if (item.itemKind === 'section') {
      const children = (item.children || []) as typeof items
      if (children.length > 0) {
        numberSectionChildren(children)
      } else {
        flattenedSectionCount = 0
      }
      return
    }
    flattenedSectionCount += 1
    numbers.set(item.id, String(flattenedSectionCount))
  })
  return numbers
}

/** Normalize legacy single-condition fields into a conditions array. */
export const getLogicConditions = (
  item: WorkTemplateItem,
  kind: 'show' | 'require' | 'readOnly'
): FieldCondition[] => {
  const listKey =
    kind === 'show' ? 'showWhenConditions' : kind === 'require' ? 'requireWhenConditions' : 'readOnlyWhenConditions'
  const existing = item[listKey]
  if (existing && existing.length > 0) return existing

  const fieldId =
    kind === 'show' ? item.showWhenFieldId : kind === 'require' ? item.requireWhenFieldId : item.readOnlyWhenFieldId
  const value =
    kind === 'show' ? item.showWhenEquals : kind === 'require' ? item.requireWhenEquals : item.readOnlyWhenEquals
  if (fieldId || value) {
    return [{ id: `${item.id}_${kind}_legacy`, fieldId, operator: 'is', value }]
  }
  return [{ id: `${item.id}_${kind}_0`, operator: 'is' }]
}

export const conditionsMatch = (
  conditions: FieldCondition[] | undefined,
  resolveAnswer?: (fieldId: string) => unknown,
  legacyFieldId?: string,
  legacyEquals?: string
): boolean => {
  const list =
    conditions && conditions.length > 0
      ? conditions
      : legacyFieldId || legacyEquals
        ? [{ id: 'legacy', fieldId: legacyFieldId, operator: 'is' as const, value: legacyEquals }]
        : []
  if (list.length === 0) return true
  return list.every((condition) => {
    if (!condition.fieldId) return false
    const raw = resolveAnswer?.(condition.fieldId)
    const expected = String(condition.value ?? '')
    const matchesExpected = (actual: string) =>
      condition.operator === 'is_not' ? actual !== expected : actual === expected

    if (Array.isArray(raw)) {
      const hit = raw.map(String).includes(expected)
      return condition.operator === 'is_not' ? !hit : hit
    }
    if (typeof raw === 'boolean') {
      const actual = raw ? 'checked' : 'unchecked'
      return matchesExpected(actual)
    }
    return matchesExpected(String(raw ?? ''))
  })
}

export type BooleanBranch = 'yes' | 'no'

const mapNested = (
  item: WorkTemplateItem,
  mapFn: (items: WorkTemplateItem[]) => WorkTemplateItem[]
): WorkTemplateItem => ({
  ...item,
  fields: item.fields ? mapFn(item.fields) : item.fields,
  subTasks: item.subTasks ? mapFn(item.subTasks) : item.subTasks,
  children: item.children ? mapFn(item.children) : item.children,
  yesItems: item.yesItems ? mapFn(item.yesItems) : item.yesItems,
  noItems: item.noItems ? mapFn(item.noItems) : item.noItems
})

const walkNested = (
  item: WorkTemplateItem,
  visit: (items: WorkTemplateItem[]) => WorkTemplateItem | undefined
): WorkTemplateItem | undefined =>
  visit(item.fields || []) ||
  visit(item.subTasks || []) ||
  visit(item.children || []) ||
  visit(item.yesItems || []) ||
  visit(item.noItems || [])


export type WorkPaletteType =
  | 'section'
  | 'checklist'
  | 'task'
  | 'subtask'
  | 'boolean'
  | 'none'
  | 'text'
  | 'textarea'
  | 'number'
  | 'date'
  | 'media'
  | 'radio'
  | 'multiple_choice'
  | 'dropdown'
  | 'three_phase_voltage'

export const WORK_PALETTE_LAYOUT: Array<{ type: WorkPaletteType; label: string }> = [
  { type: 'section', label: 'Section' },
  { type: 'checklist', label: 'Checklist' }
]

export const WORK_PALETTE_FIELDS: Array<{ type: WorkPaletteType; label: string }> = [
  { type: 'none', label: 'None' },
  { type: 'text', label: 'Short text' },
  { type: 'textarea', label: 'Long text' },
  { type: 'number', label: 'Number' },
  { type: 'date', label: 'Date' },
  { type: 'media', label: 'Media' },
  { type: 'radio', label: 'Radio' },
  { type: 'multiple_choice', label: 'Multiple Choice' },
  { type: 'dropdown', label: 'Dropdown' },
  { type: 'three_phase_voltage', label: '3-phase voltage' }
]

const FIELD_LABELS: Record<string, string> = {
  boolean: 'Yes / No',
  none: 'None',
  text: 'Short text',
  textarea: 'Long text',
  number: 'Number',
  date: 'Date',
  image: 'Photo',
  media: 'Media',
  radio: 'Radio',
  multiple_choice: 'Multiple Choice',
  dropdown: 'Dropdown',
  three_phase_voltage: '3-phase voltage'
}

/** Yes/No is stored as radio with Yes/No options (not a separate boolean input type). */
export const isYesNoField = (item: {
  dataType?: string
  options?: string[]
}): boolean => {
  if (item.dataType === 'boolean') return true
  if (item.dataType !== 'radio') return false
  const normalized = (item.options || []).map((option) => option.trim().toLowerCase())
  return normalized.includes('yes') && normalized.includes('no')
}

export const getYesNoOptionValues = (item: {
  options?: string[]
}): { yes: string; no: string } => {
  const options = item.options || []
  const yes = options.find((option) => option.trim().toLowerCase() === 'yes') || 'Yes'
  const no = options.find((option) => option.trim().toLowerCase() === 'no') || 'No'
  return { yes, no }
}

export const newWorkItemId = (prefix = 'item') =>
  `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`

export const createFromPalette = (type: WorkPaletteType): WorkTemplateItem => {
  if (type === 'section') {
    return {
      id: newWorkItemId('section'),
      description: 'New Section',
      dataType: 'none',
      required: false,
      itemKind: 'section',
      children: []
    }
  }

  if (type === 'checklist') {
    return {
      id: newWorkItemId('checklist'),
      description: 'New Checklist',
      dataType: 'none',
      required: false,
      itemKind: 'checklist',
      children: []
    }
  }

  if (type === 'task') {
    return {
      id: newWorkItemId('task'),
      description: 'New Task',
      dataType: 'none',
      required: false,
      itemKind: 'task',
      fields: [],
      subTasks: []
    }
  }

  if (type === 'subtask') {
    return {
      id: newWorkItemId('subtask'),
      description: 'New Sub-task',
      dataType: 'none',
      required: false,
      itemKind: 'subtask',
      fields: []
    }
  }

  const item: WorkTemplateItem = {
    id: newWorkItemId('task'),
    description: FIELD_LABELS[type] || 'Field',
    dataType: type as WorkDataType,
    required: false,
    itemKind: 'task',
    fields: [],
    subTasks: []
  }

  if (type === 'radio') {
    item.options = ['Option 1', 'Option 2']
    item.choiceStyle = 'radio'
    item.selectionType = 'single'
  }
  if (type === 'multiple_choice') {
    item.options = ['Option 1', 'Option 2']
    item.selectionType = 'multiple'
    item.isMultiple = true
  }
  if (type === 'dropdown') {
    item.options = ['Option 1', 'Option 2']
  }
  if (type === 'text' || type === 'number' || type === 'date' || type === 'media') {
    item.options = ['']
    item.isMultiple = false
  }
  // Legacy palette type — create editable radio (not fixed Yes/No)
  if (type === 'boolean') {
    item.dataType = 'radio'
    item.description = 'Radio'
    item.options = ['Option 1', 'Option 2']
    item.choiceStyle = 'radio'
    item.selectionType = 'single'
  }

  return item
}

/** Create a root-level task with the data type on the task itself (no nested fields). */
export const createFlatTaskFromPalette = (type: WorkPaletteType): WorkTemplateItem => {
  if (type === 'section' || type === 'checklist') return createFromPalette(type)
  if (type === 'task' || type === 'none' || type === 'subtask') {
    return createFromPalette(type === 'none' || type === 'subtask' ? 'task' : type)
  }
  return createFromPalette(type)
}

export const cloneWithNewIds = (item: WorkTemplateItem): WorkTemplateItem => ({
  ...item,
  id: newWorkItemId(item.itemKind || 'item'),
  description: item.description ? `${item.description} (Copy)` : 'Copy',
  fields: item.fields?.map((field) => ({ ...cloneWithNewIds(field), description: field.description })),
  subTasks: item.subTasks?.map((subTask) => ({ ...cloneWithNewIds(subTask), description: subTask.description })),
  children: item.children?.map((child) => ({ ...cloneWithNewIds(child), description: child.description })),
  yesItems: item.yesItems?.map((child) => ({ ...cloneWithNewIds(child), description: child.description })),
  noItems: item.noItems?.map((child) => ({ ...cloneWithNewIds(child), description: child.description }))
})

const migrateField = (field: WorkTemplateItem): WorkTemplateItem => {
  const migrated: WorkTemplateItem = {
    ...field,
    itemKind: field.itemKind || 'field',
    fields: field.fields?.map(migrateField),
    subTasks: field.subTasks?.map((subTask) => ({
      ...subTask,
      itemKind: 'subtask' as const,
      fields: (subTask.fields || []).map(migrateField)
    }))
  }

  // Legacy boolean → radio Yes/No
  if (field.dataType === 'boolean') {
    migrated.dataType = 'radio'
    migrated.options = field.options?.length ? field.options : ['Yes', 'No']
    migrated.choiceStyle = field.choiceStyle || 'radio'
    migrated.selectionType = field.selectionType || 'single'
    migrated.yesItems = (field.yesItems || []).map(migrateField)
    migrated.noItems = (field.noItems || []).map(migrateField)
    return migrated
  }

  if (isYesNoField(migrated) || field.yesItems || field.noItems) {
    migrated.yesItems = (field.yesItems || []).map(migrateField)
    migrated.noItems = (field.noItems || []).map(migrateField)
  }

  return migrated
}

/** Normalize a flat legacy checklist item so its data type stays on the task (visible in the builder). */
const migrateFlatLegacyTask = (task: WorkTemplateItem): WorkTemplateItem => {
  let dataType: WorkDataType = task.dataType || 'none'
  let options = task.options

  // Legacy boolean → editable radio Yes/No (keep explicit `none` as None)
  if (dataType === 'boolean') {
    dataType = 'radio'
    options = options?.length ? options : ['Yes', 'No']
  }
  if (dataType === 'checkbox') {
    dataType = 'multiple_choice'
  }

  const migrated: WorkTemplateItem = {
    id: task.id,
    description: task.description,
    dataType,
    required: task.required,
    options,
    optionLinkedTaskIds: task.optionLinkedTaskIds,
    itemKind: 'task',
    linkedTaskId: task.linkedTaskId,
    fields: [],
    subTasks: [],
    helpText: task.helpText,
    defaultValue: task.defaultValue,
    isReadOnly: task.isReadOnly,
    visibility: task.visibility,
    showWhenFieldId: task.showWhenFieldId,
    showWhenEquals: task.showWhenEquals,
    showWhenConditions: task.showWhenConditions,
    requireMode: task.requireMode,
    requireWhenFieldId: task.requireWhenFieldId,
    requireWhenEquals: task.requireWhenEquals,
    requireWhenConditions: task.requireWhenConditions,
    readOnlyMode: task.isReadOnly ? 'always' : task.readOnlyMode
  }

  if (dataType === 'radio') {
    migrated.choiceStyle = task.choiceStyle || 'radio'
    migrated.selectionType = task.selectionType || 'single'
  }

  return migrated
}

/**
 * Older migrator moved a flat item's dataType onto a nested `*_field` child and left the
 * task as `none`. Hoist that single artifact field back onto the task so master-data
 * templates show the real type again.
 */
const hoistLegacyWrappedField = (task: WorkTemplateItem): WorkTemplateItem | null => {
  const fields = task.fields || []
  if ((task.dataType && task.dataType !== 'none') || fields.length !== 1) return null
  if ((task.subTasks || []).length > 0) return null

  const only = fields[0]
  const isLegacyWrap =
    only.itemKind === 'field' &&
    only.id === `${task.id}_field` &&
    Boolean(only.dataType && only.dataType !== 'none')
  if (!isLegacyWrap) return null

  return migrateFlatLegacyTask({
    ...task,
    dataType: only.dataType,
    options: only.options?.length ? only.options : task.options,
    optionLinkedTaskIds: only.optionLinkedTaskIds || task.optionLinkedTaskIds,
    yesItems: only.yesItems || task.yesItems,
    noItems: only.noItems || task.noItems,
    choiceStyle: only.choiceStyle || task.choiceStyle,
    selectionType: only.selectionType || task.selectionType,
    fields: undefined,
    subTasks: undefined
  })
}

export const migrateWorkTasks = (tasks: WorkTemplateItem[] = []): WorkTemplateItem[] =>
  tasks.flatMap((task) => {
    if (task.itemKind === 'section' || task.itemKind === 'checklist') {
      return [{
        ...task,
        itemKind: task.itemKind,
        dataType: 'none' as const,
        children: migrateWorkTasks(task.children || [])
      }]
    }

    const hoisted = hoistLegacyWrappedField(task)
    if (hoisted) return [hoisted]

    // Flatten nested fields into sibling tasks (no nesting)
    const nestedFields = task.fields || []
    const nestedSubs = task.subTasks || []
    if (nestedFields.length > 0 || nestedSubs.length > 0) {
      const parentHasOwnType = Boolean(task.dataType && task.dataType !== 'none')
      const flattened: WorkTemplateItem[] = []

      if (parentHasOwnType || nestedFields.length === 0) {
        flattened.push(migrateFlatLegacyTask({ ...task, fields: undefined, subTasks: undefined }))
      } else if (nestedFields.length === 1 && nestedSubs.length === 0) {
        const field = nestedFields[0]
        flattened.push(
          migrateFlatLegacyTask({
            ...task,
            description: task.description && task.description !== 'New Task'
              ? task.description
              : field.description,
            dataType: field.dataType,
            options: field.options?.length ? field.options : task.options,
            optionLinkedTaskIds: field.optionLinkedTaskIds || task.optionLinkedTaskIds,
            choiceStyle: field.choiceStyle || task.choiceStyle,
            selectionType: field.selectionType || task.selectionType,
            isMultiple: field.isMultiple ?? task.isMultiple
          })
        )
        return flattened
      } else {
        // Parent was an empty shell — promote each nested field to its own task
        nestedFields.forEach((field) => {
          flattened.push(
            migrateFlatLegacyTask({
              id: field.id,
              description: field.description,
              dataType: field.dataType,
              required: field.required,
              options: field.options,
              optionLinkedTaskIds: field.optionLinkedTaskIds,
              choiceStyle: field.choiceStyle,
              selectionType: field.selectionType,
              isMultiple: field.isMultiple,
              linkedTaskId: task.linkedTaskId
            })
          )
        })
      }

      nestedSubs.forEach((sub) => {
        flattened.push(
          ...migrateWorkTasks([{
            ...sub,
            itemKind: 'task',
            fields: sub.fields,
            subTasks: undefined
          }])
        )
      })
      return flattened
    }

    return [migrateFlatLegacyTask(task)]
  })

export const updateItemById = (
  items: WorkTemplateItem[],
  id: string,
  updates: Partial<WorkTemplateItem>
): WorkTemplateItem[] =>
  items.map((item) => {
    if (item.id === id) {
      const next = { ...item, ...updates }
      if (
        (updates.dataType === 'multiple_choice' ||
          updates.dataType === 'radio' ||
          updates.dataType === 'dropdown' ||
          updates.dataType === 'checkbox') &&
        (!next.options || next.options.length === 0)
      ) {
        next.options = ['Option 1', 'Option 2']
        next.optionLinkedTaskIds = padOptionLinks(next.options, next.optionLinkedTaskIds)
      }
      if (updates.dataType && !isOptionLinkType(updates.dataType) && isOptionLinkType(item.dataType)) {
        next.optionLinkedTaskIds = undefined
      }
      if (updates.dataType === 'boolean') {
        next.dataType = 'radio'
        next.options = next.options?.length ? next.options : ['Option 1', 'Option 2']
        next.choiceStyle = next.choiceStyle || 'radio'
        next.selectionType = next.selectionType || 'single'
      }
      if (updates.dataType === 'checkbox') {
        next.dataType = 'multiple_choice'
        next.options = next.options?.length ? next.options : ['Option 1', 'Option 2']
        next.selectionType = 'multiple'
        next.isMultiple = true
      }
      return next
    }
    return mapNested(item, (nested) => updateItemById(nested, id, updates))
  })

export const removeItemById = (items: WorkTemplateItem[], id: string): WorkTemplateItem[] =>
  items
    .filter((item) => item.id !== id)
    .map((item) => ({
      ...mapNested(item, (nested) => removeItemById(nested, id)),
      linkedTaskId: item.linkedTaskId === id ? undefined : item.linkedTaskId,
      optionLinkedTaskIds: item.optionLinkedTaskIds?.map((linkedId) => (linkedId === id ? '' : linkedId))
    }))

export type BranchParent = {
  fieldId: string
  branch: BooleanBranch
  index: number
}

export const findBranchParent = (
  tasks: WorkTemplateItem[],
  itemId: string
): BranchParent | null => {
  const searchFields = (fields: WorkTemplateItem[]): BranchParent | null => {
    for (const field of fields) {
      const yesIndex = (field.yesItems || []).findIndex((item) => item.id === itemId)
      if (yesIndex !== -1) return { fieldId: field.id, branch: 'yes', index: yesIndex + 1 }
      const noIndex = (field.noItems || []).findIndex((item) => item.id === itemId)
      if (noIndex !== -1) return { fieldId: field.id, branch: 'no', index: noIndex + 1 }
      const nestedYes = searchFields(field.yesItems || [])
      if (nestedYes) return nestedYes
      const nestedNo = searchFields(field.noItems || [])
      if (nestedNo) return nestedNo
    }
    return null
  }

  for (const task of tasks) {
    // Item itself may be a Yes/No (radio) field
    if (isYesNoField(task) || task.dataType === 'boolean') {
      const yesIndex = (task.yesItems || []).findIndex((item) => item.id === itemId)
      if (yesIndex !== -1) return { fieldId: task.id, branch: 'yes', index: yesIndex + 1 }
      const noIndex = (task.noItems || []).findIndex((item) => item.id === itemId)
      if (noIndex !== -1) return { fieldId: task.id, branch: 'no', index: noIndex + 1 }
      const nestedYes = searchFields(task.yesItems || [])
      if (nestedYes) return nestedYes
      const nestedNo = searchFields(task.noItems || [])
      if (nestedNo) return nestedNo
    }

    const inFields = searchFields(task.fields || [])
    if (inFields) return inFields

    for (const subTask of task.subTasks || []) {
      const found = searchFields(subTask.fields || [])
      if (found) return found
    }
    const inChildren = findBranchParent(task.children || [], itemId)
    if (inChildren) return inChildren
  }
  return null
}

export const findFieldParent = (
  tasks: WorkTemplateItem[],
  fieldId: string
): { containerId: string; index: number } | null => {
  for (const task of tasks) {
    const fieldIndex = (task.fields || []).findIndex((field) => field.id === fieldId)
    if (fieldIndex !== -1) return { containerId: task.id, index: fieldIndex + 1 }
    for (const subTask of task.subTasks || []) {
      const subFieldIndex = (subTask.fields || []).findIndex((field) => field.id === fieldId)
      if (subFieldIndex !== -1) return { containerId: subTask.id, index: subFieldIndex + 1 }
    }
    for (const field of task.fields || []) {
      const inYes = findFieldParent(field.yesItems || [], fieldId)
      if (inYes) return inYes
      const inNo = findFieldParent(field.noItems || [], fieldId)
      if (inNo) return inNo
    }
    for (const nestedTask of task.children || []) {
      const nested = findFieldParent([nestedTask], fieldId)
      if (nested) return nested
    }
  }
  return null
}

export const findItemById = (items: WorkTemplateItem[], id: string): WorkTemplateItem | undefined => {
  for (const item of items) {
    if (item.id === id) return item
    const nested = walkNested(item, (list) => findItemById(list, id))
    if (nested) return nested
  }
  return undefined
}

export const insertAt = <T,>(list: T[], index: number, item: T): T[] => {
  const next = [...list]
  const safeIndex = Math.max(0, Math.min(index, next.length))
  next.splice(safeIndex, 0, item)
  return next
}

export const insertTaskAt = (tasks: WorkTemplateItem[], index: number, item: WorkTemplateItem): WorkTemplateItem[] =>
  insertAt(tasks, index, item)

export const insertFieldInContainer = (
  tasks: WorkTemplateItem[],
  containerId: string,
  index: number,
  item: WorkTemplateItem
): WorkTemplateItem[] =>
  tasks.map((task) => {
    if (task.id === containerId) {
      return { ...task, fields: insertAt(task.fields || [], index, item) }
    }
    return mapNested(task, (nested) => insertFieldInContainer(nested, containerId, index, item))
  })

export const insertBranchItem = (
  tasks: WorkTemplateItem[],
  fieldId: string,
  branch: BooleanBranch,
  index: number,
  item: WorkTemplateItem
): WorkTemplateItem[] =>
  tasks.map((task) => {
    if (task.id === fieldId) {
      const key = branch === 'yes' ? 'yesItems' : 'noItems'
      return { ...task, [key]: insertAt(task[key] || [], index, item) }
    }
    return mapNested(task, (nested) => insertBranchItem(nested, fieldId, branch, index, item))
  })

export const insertSubTaskInTask = (
  tasks: WorkTemplateItem[],
  taskId: string,
  index: number,
  item: WorkTemplateItem
): WorkTemplateItem[] =>
  tasks.map((task) => {
    if (task.id === taskId) {
      return { ...task, subTasks: insertAt(task.subTasks || [], index, item) }
    }
    return {
      ...task,
      children: task.children ? insertSubTaskInTask(task.children, taskId, index, item) : task.children
    }
  })

export const moveTaskToIndex = (tasks: WorkTemplateItem[], taskId: string, toIndex: number): WorkTemplateItem[] => {
  const fromIndex = tasks.findIndex((task) => task.id === taskId)
  if (fromIndex === -1) return tasks
  const item = tasks[fromIndex]
  const without = tasks.filter((task) => task.id !== taskId)
  let nextIndex = toIndex
  if (fromIndex < toIndex) nextIndex -= 1
  return insertAt(without, nextIndex, item)
}

export const insertTaskInSection = (
  tasks: WorkTemplateItem[],
  sectionId: string,
  index: number,
  item: WorkTemplateItem
): WorkTemplateItem[] =>
  tasks.map((task) => {
    if (task.id === sectionId) {
      return { ...task, children: insertAt(task.children || [], index, item) }
    }
    return {
      ...task,
      children: task.children ? insertTaskInSection(task.children, sectionId, index, item) : task.children
    }
  })

export const flattenWorkTasksForRuntime = (tasks: WorkTemplateItem[] = []): WorkTemplateItem[] => {
  const output: WorkTemplateItem[] = []
  tasks.forEach((task) => {
    if (task.itemKind === 'section' || task.itemKind === 'checklist') {
      output.push({
        id: task.id,
        description: task.description,
        dataType: 'none',
        required: task.required,
        itemKind: task.itemKind
      })
      output.push(...flattenWorkTasksForRuntime(task.children || []))
      return
    }
    output.push(task)
  })
  return output
}
