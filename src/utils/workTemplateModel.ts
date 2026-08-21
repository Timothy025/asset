export type WorkItemKind = 'task' | 'field' | 'subtask' | 'section'

export type WorkDataType =
  | 'text'
  | 'multiple_choice'
  | 'image'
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
  | 'task'
  | 'subtask'
  | 'boolean'
  | 'text'
  | 'textarea'
  | 'number'
  | 'date'
  | 'image'
  | 'radio'
  | 'dropdown'
  | 'checkbox'
  | 'three_phase_voltage'

export const WORK_PALETTE_LAYOUT: Array<{ type: WorkPaletteType; label: string }> = [
  { type: 'section', label: 'Section' },
  { type: 'task', label: 'Task' }
]

export const WORK_PALETTE_FIELDS: Array<{ type: WorkPaletteType; label: string }> = [
  { type: 'boolean', label: 'Yes / No' },
  { type: 'text', label: 'Short text' },
  { type: 'textarea', label: 'Long text' },
  { type: 'number', label: 'Number' },
  { type: 'date', label: 'Date' },
  { type: 'image', label: 'Photo' },
  { type: 'radio', label: 'Pass / Fail' },
  { type: 'dropdown', label: 'Dropdown' },
  { type: 'checkbox', label: 'Checkbox' },
  { type: 'three_phase_voltage', label: '3-phase voltage' }
]

const FIELD_LABELS: Record<string, string> = {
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
    id: newWorkItemId('field'),
    description: FIELD_LABELS[type] || 'Field',
    dataType: type,
    required: false,
    itemKind: 'field'
  }

  if (type === 'radio') {
    item.options = ['Pass', 'Fail']
  }
  if (type === 'dropdown' || type === 'checkbox') {
    item.options = ['Option 1', 'Option 2']
  }
  if (type === 'boolean') {
    item.yesItems = []
    item.noItems = []
    item.choiceStyle = 'radio'
    item.selectionType = 'single'
    item.options = ['Yes', 'No']
  }

  return item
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

const migrateField = (field: WorkTemplateItem): WorkTemplateItem => ({
  ...field,
  itemKind: field.itemKind || 'field',
  yesItems: field.dataType === 'boolean' || field.yesItems
    ? (field.yesItems || []).map(migrateField)
    : field.yesItems,
  noItems: field.dataType === 'boolean' || field.noItems
    ? (field.noItems || []).map(migrateField)
    : field.noItems,
  fields: field.fields?.map(migrateField),
  subTasks: field.subTasks?.map((subTask) => ({
    ...subTask,
    itemKind: 'subtask' as const,
    fields: (subTask.fields || []).map(migrateField)
  }))
})

export const migrateWorkTasks = (tasks: WorkTemplateItem[] = []): WorkTemplateItem[] =>
  tasks.map((task) => {
    if (task.itemKind === 'section') {
      return {
        ...task,
        itemKind: 'section',
        dataType: 'none',
        children: migrateWorkTasks(task.children || [])
      }
    }
    if (task.itemKind === 'task' || task.fields || task.subTasks || task.children) {
      return {
        ...task,
        itemKind: 'task',
        dataType: task.dataType || 'none',
        fields: (task.fields || []).map(migrateField),
        subTasks: (task.subTasks || []).map((subTask) => ({
          ...subTask,
          itemKind: 'subtask' as const,
          fields: (subTask.fields || []).map(migrateField)
        })),
        children: task.children ? migrateWorkTasks(task.children) : task.children
      }
    }

    const hasOwnField = Boolean(task.dataType && task.dataType !== 'none')
    return {
      id: task.id,
      description: task.description,
      dataType: 'none',
      required: task.required,
      itemKind: 'task',
      linkedTaskId: task.linkedTaskId,
      fields: hasOwnField
        ? [migrateField({ ...task, id: `${task.id}_field`, itemKind: 'field' })]
        : [],
      subTasks: []
    }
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
        next.options = updates.dataType === 'radio' ? ['Pass', 'Fail'] : ['Option 1', 'Option 2']
      }
      if (updates.dataType === 'boolean') {
        next.yesItems = next.yesItems || []
        next.noItems = next.noItems || []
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
      linkedTaskId: item.linkedTaskId === id ? undefined : item.linkedTaskId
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
    // Item itself may be a boolean field (e.g. nested in a branch list)
    if (task.dataType === 'boolean') {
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
  const flattenField = (field: WorkTemplateItem): WorkTemplateItem[] => {
    const output: WorkTemplateItem[] = [
      {
        ...field,
        yesItems: field.yesItems,
        noItems: field.noItems
      }
    ]
    return output
  }

  const output: WorkTemplateItem[] = []
  tasks.forEach((task) => {
    if (task.itemKind === 'section') {
      output.push({
        id: task.id,
        description: task.description,
        dataType: 'none',
        required: task.required
      })
      output.push(...flattenWorkTasksForRuntime(task.children || []))
      return
    }
    const hasChildren = Boolean(task.fields?.length || task.subTasks?.length)
    if (hasChildren) {
      output.push({
        id: task.id,
        description: task.description,
        dataType: 'none',
        required: task.required,
        linkedTaskId: task.linkedTaskId
      })
      ;(task.fields || []).forEach((field) => output.push(...flattenField(field)))
      if (task.subTasks?.length) {
        output.push(...flattenWorkTasksForRuntime(task.subTasks))
      }
      return
    }
    output.push(task)
  })
  return output
}
