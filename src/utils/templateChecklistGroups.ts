import { buildMockTemplateData, MockTemplate } from '../data/mockTemplateData'

export interface WorkChecklistItem {
  id: string
  description: string
  dataType?: string
  itemKind?: string
  answer?: unknown
  value?: unknown
  options?: string[]
  optionLinkedTaskIds?: string[]
  required?: boolean
  completed?: boolean
  checked?: boolean
  fields?: WorkChecklistItem[]
  subTasks?: WorkChecklistItem[]
  children?: WorkChecklistItem[]
  linkedTaskId?: string
  yesItems?: WorkChecklistItem[]
  noItems?: WorkChecklistItem[]
  helpText?: string
  defaultValue?: string
  isReadOnly?: boolean
  visibility?: 'always' | 'when' | 'roles' | 'never'
  showWhenFieldId?: string
  showWhenEquals?: string
  showWhenRoles?: string[]
  showWhenConditions?: Array<{
    id: string
    fieldId?: string
    operator?: 'is' | 'is_not'
    value?: string
  }>
  requireMode?: 'always' | 'when' | 'roles' | 'never'
  readOnlyMode?: 'always' | 'when' | 'roles' | 'never'
  showCustomError?: 'when' | 'never'
  customErrorText?: string
  protectField?: boolean
  allowFillIn?: boolean
  selectionType?: 'single' | 'multiple'
  choiceStyle?: 'dropdown' | 'radio' | 'cards'
  choiceLayout?: 'side_by_side' | 'one_column' | 'two_column'
}

export interface WorkChecklistGroup {
  id: string
  title: string
  stageLabel?: string
  items: WorkChecklistItem[]
}

const MASTER_TEMPLATES: MockTemplate[] = [
  {
    key: '9',
    templateId: 'TMP010',
    templateTitle: 'Monthly PM for EV Infra',
    templateType: 'Work',
    noOfChecklistGroups: 48,
    status: 'Active',
    createdDate: '2026-08-26',
    lastModified: '2026-08-26',
    createdBy: 'Sarah Johnson'
  },
  {
    key: '10',
    templateId: 'TMP011',
    templateTitle: 'Monthly PM for EV Charger',
    templateType: 'Work',
    noOfChecklistGroups: 14,
    status: 'Active',
    createdDate: '2026-08-26',
    lastModified: '2026-08-26',
    createdBy: 'Sarah Johnson'
  },
  {
    key: '11',
    templateId: 'TMP012',
    templateTitle: 'Half yearly PM for HT Yard',
    templateType: 'Work',
    noOfChecklistGroups: 22,
    status: 'Active',
    createdDate: '2026-08-26',
    lastModified: '2026-08-26',
    createdBy: 'Sarah Johnson'
  },
  {
    key: '1',
    templateId: 'TMP002',
    templateTitle: 'New Station Multi Station',
    templateType: 'Installation',
    noOfChecklistGroups: 5,
    status: 'Active',
    createdDate: '2024-01-16',
    lastModified: '2024-01-18',
    createdBy: 'Sarah Johnson'
  },
  {
    key: '2',
    templateId: 'TMP003',
    templateTitle: 'Old Station Single Station',
    templateType: 'Work',
    noOfChecklistGroups: 12,
    status: 'Active',
    createdDate: '2024-01-17',
    lastModified: '2024-01-19',
    createdBy: 'Mike Wilson'
  },
  {
    key: '7',
    templateId: 'TMP008',
    templateTitle: 'Executive Project – Standard Installation',
    templateType: 'Installation',
    noOfChecklistGroups: 10,
    status: 'Active',
    createdDate: '2024-02-02',
    lastModified: '2024-02-06',
    createdBy: 'Andrea Meuschke'
  }
]

const TEMPLATE_ALIASES: Record<string, string> = {
  'Standard Service Template': 'Old Station Single Station',
  'Preventive Maintenance Template': 'Monthly PM for EV Infra',
  'Routine Maintenance Template': 'Monthly PM for EV Infra',
  'Preventive Maintenance for EV Infra': 'Monthly PM for EV Infra',
  'Preventive Maintenance for HT Yard': 'Half yearly PM for HT Yard',
  'Preventive Maintenance for EV Charger': 'Monthly PM for EV Charger'
}

const normalizeWorkChecklistItem = (item: {
  id: string
  description: string
  dataType?: string
  itemKind?: string
  required?: boolean
  options?: string[]
  optionLinkedTaskIds?: string[]
  completed?: boolean
  checked?: boolean
  value?: unknown
  fields?: WorkChecklistItem[]
  subTasks?: WorkChecklistItem[]
  children?: WorkChecklistItem[]
  linkedTaskId?: string
  defaultValue?: string
  isReadOnly?: boolean
  readOnlyMode?: 'always' | 'when' | 'roles' | 'never'
  visibility?: 'always' | 'when' | 'roles' | 'never'
  showWhenFieldId?: string
  showWhenEquals?: string
  showWhenConditions?: WorkChecklistItem['showWhenConditions']
}): WorkChecklistItem => ({
  id: item.id,
  description: item.description,
  dataType: item.dataType || (item.itemKind === 'checklist' || item.itemKind === 'section' ? 'none' : 'boolean'),
  itemKind: item.itemKind,
  required: item.required,
  options: item.options,
  optionLinkedTaskIds: item.optionLinkedTaskIds,
  completed: item.completed,
  checked: item.checked ?? item.completed ?? false,
  defaultValue: item.defaultValue,
  isReadOnly: item.isReadOnly,
  readOnlyMode: item.isReadOnly ? 'always' : item.readOnlyMode,
  visibility: item.visibility,
  showWhenFieldId: item.showWhenFieldId,
  showWhenEquals: item.showWhenEquals,
  showWhenConditions: item.showWhenConditions,
  value: item.value ?? (item.isReadOnly ? item.defaultValue : undefined),
  fields: item.fields?.map(normalizeWorkChecklistItem),
  subTasks: item.subTasks?.map(normalizeWorkChecklistItem),
  children: item.children?.map(normalizeWorkChecklistItem),
  linkedTaskId: item.linkedTaskId
})

export const templateDataToChecklistGroups = (templateData: {
  templateTitle: string
  templateType: 'Installation' | 'Work'
  stages?: Array<{
    id: string
    stageLabel: string
    subStages: Array<{
      id: string
      title: string
      items: Array<{
        id: string
        description: string
        dataType?: string
        required?: boolean
        options?: string[]
      }>
    }>
  }>
  tasks?: Array<{
    id: string
    description: string
    dataType?: string
    required?: boolean
    options?: string[]
    optionLinkedTaskIds?: string[]
    itemKind?: string
    fields?: WorkChecklistItem[]
    subTasks?: WorkChecklistItem[]
    children?: Array<WorkChecklistItem & {
      visibility?: 'always' | 'when' | 'roles' | 'never'
      showWhenFieldId?: string
      showWhenEquals?: string
      showWhenConditions?: WorkChecklistItem['showWhenConditions']
    }>
    linkedTaskId?: string
    defaultValue?: string
    isReadOnly?: boolean
    visibility?: 'always' | 'when' | 'roles' | 'never'
    showWhenFieldId?: string
    showWhenEquals?: string
    showWhenConditions?: WorkChecklistItem['showWhenConditions']
  }>
}): WorkChecklistGroup[] => {
  if (Array.isArray(templateData.stages) && templateData.stages.length > 0) {
    return templateData.stages.flatMap((stage) =>
      stage.subStages.map((subStage) => ({
        id: subStage.id,
        title: subStage.title,
        stageLabel: stage.stageLabel,
        items: subStage.items.map(normalizeWorkChecklistItem)
      }))
    )
  }

  if (Array.isArray(templateData.tasks) && templateData.tasks.length > 0) {
    // If the task list uses itemKind: 'section' to group items, convert each section to a group
    const hasSections = templateData.tasks.some((t) => t.itemKind === 'section')
    if (hasSections) {
      return templateData.tasks
        .filter((t) => t.itemKind === 'section')
        .map((sec) => ({
          id: sec.id,
          title: sec.description,
          items: (sec.children || []).map(normalizeWorkChecklistItem)
        }))
    }
    return [{
      id: `${templateData.templateTitle}-group`,
      title: templateData.templateTitle,
      items: templateData.tasks.map(normalizeWorkChecklistItem)
    }]
  }

  return []
}

const findMasterTemplate = (templateRef: string): MockTemplate | undefined => {
  const normalizedRef = String(templateRef || '').trim()
  if (!normalizedRef) return undefined

  const aliasTitle = TEMPLATE_ALIASES[normalizedRef]
  if (aliasTitle) {
    const aliasMatch = MASTER_TEMPLATES.find((template) => template.templateTitle === aliasTitle)
    if (aliasMatch) return aliasMatch
  }

  return MASTER_TEMPLATES.find((template) =>
    template.templateId === normalizedRef ||
    template.templateTitle === normalizedRef ||
    template.templateTitle.toLowerCase() === normalizedRef.toLowerCase() ||
    normalizedRef.toLowerCase().includes(template.templateTitle.toLowerCase()) ||
    template.templateTitle.toLowerCase().includes(normalizedRef.toLowerCase())
  )
}

export const getChecklistGroupsForWorkTemplate = (
  templateRef: string,
  existingChecklist?: WorkChecklistItem[],
  existingGroups?: WorkChecklistGroup[]
): WorkChecklistGroup[] => {
  if (Array.isArray(existingGroups) && existingGroups.length > 0) {
    return existingGroups.map((group) => ({
      ...group,
      items: group.items.map(normalizeWorkChecklistItem)
    }))
  }

  const masterTemplate = findMasterTemplate(templateRef)
  if (masterTemplate) {
    const templateData = buildMockTemplateData(masterTemplate)
    const groups = templateDataToChecklistGroups(templateData)
    if (groups.length > 0) return groups
  }

  if (Array.isArray(existingChecklist) && existingChecklist.length > 0) {
    return [{
      id: 'saved-checklist-group',
      title: templateRef || 'Tasks',
      items: existingChecklist.map(normalizeWorkChecklistItem)
    }]
  }

  const fallbackTemplate = findMasterTemplate('Standard Service Template')
  if (fallbackTemplate) {
    return templateDataToChecklistGroups(buildMockTemplateData(fallbackTemplate))
  }

  return []
}
