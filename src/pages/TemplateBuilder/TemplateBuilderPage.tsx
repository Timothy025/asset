import React, { useState, useEffect, useLayoutEffect, useCallback, useMemo, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Breadcrumb,
  Button,
  Input,
  Select,
  message,
  Space,
  Typography,
  Tag,
  Collapse,
  DatePicker,
  Row,
  Col,
  Modal,
  Radio,
  InputNumber,
  Tooltip,
  Table,
  Tabs,
  Alert,
  Segmented,
  ConfigProvider,
  Divider
} from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faHome,
  faPlus,
  faTrash,
  faSave,
  faCaretDown,
  faCaretUp,
  faCaretRight,
  faEdit,
  faRotateLeft,
  faCircleCheck,
  faBan,
  faCopy,
  faGripVertical
} from '@fortawesome/free-solid-svg-icons'
import { colors } from '../../styles/theme'
import dayjs, { Dayjs } from 'dayjs'
import isoWeek from 'dayjs/plugin/isoWeek'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  useDroppable
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import DragPreview from '../../components/DragPreview/DragPreview'
import { Gantt } from 'iris-gantt'
import 'iris-gantt/gantt.css'
import './TemplateBuilderPage.css'
import SortableChecklistItem from './SortableChecklistItem'

dayjs.extend(isoWeek)

const { Title, Text } = Typography
const { Panel } = Collapse
const { TabPane } = Tabs

type ProjectStage = 'technical-site-survey' | 'preliminary-quotation' | 'executive-design' | 'quotation' | 'permitting' | 'installation-planning' | 'installation' | 'grid-connection-waiting' | 'commissioning'

/** Schedule trigger for email data type: when to send (template-only, no actual date/time) */
export type EmailScheduleType = 'project-end' | 'checklist-end' | 'stage-end' | 'custom-date-time'

export interface ChecklistItem {
  id: string
  description: string
  dataType: 'text' | 'multiple_choice' | 'image' | 'number' | 'date' | 'checkbox' | 'radio' | 'textarea' | 'dropdown' | 'none' | 'three_phase_voltage' | 'email' | 'rating'
  required?: boolean
  options?: string[]
  /** Email data type: which email (template key or label) */
  emailChoice?: string
  /** Email data type: when to send – project end, checklist end, stage end, or custom date/time */
  emailScheduleType?: EmailScheduleType
  isMultiple?: boolean
}

export const AVAILABLE_USERS = [
  'Sarah Johnson',
  'Mike Chen',
  'Emma Davis',
  'David Wilson',
  'Lisa Rodriguez',
  'Alex Thompson',
  'Maria Garcia',
  'John Smith',
  'Anna Lee',
  'Robert Brown',
  'Jennifer White',
  'Dr. Michael Chang',
  'Nurse Sarah Park',
  'Carlos Mendez',
  'Sophie Turner',
  'Ryan Adams',
  'Tom Anderson',
  'Jessica Kim',
  'Amanda Foster',
  'Daniel Lee',
  'Rachel Green',
  'Kevin Martinez',
  'Lisa Wang',
  'Mark Johnson',
  'Patricia Davis',
  'Steve Wilson',
  'Karen Brown'
];

export interface SubStage {
  id: string
  title: string
  assignees: string[]
  approvers: string[]
  partner?: string
  defaultAssignee?: string
  dateRange: [Dayjs | null, Dayjs | null] | null
  items: ChecklistItem[]
  milestoneStartDateId?: string
  milestoneEndDateId?: string
  linkedMilestoneId?: string
  startDateType?: 'signature-date' | 'project-date'
  startDateDirection?: 'exactly' | 'before' | 'after' // kept for backwards compatibility if needed
  startDateDays?: number
  startDateSource?: 'planned' | 'actual'
  startChecklistId?: string
  endDateType?: 'signature-date' | 'project-specific-day' | 'checklist-specific-day'
  endDateDirection?: 'exactly' | 'before' | 'after'
  endDateDays?: number
  endDateSource?: 'planned' | 'actual'
  endChecklistId?: string
  duration?: number // Added for Gantt editing
  dependencies?: { targetId: string; type: string; lag?: number }[]
  isMilestoneChecklist?: boolean
}

interface Stage {
  id: string
  stageKey: ProjectStage
  stageLabel: string
  dateRange: [Dayjs | null, Dayjs | null] | null
  subStages: SubStage[]
  notApplicable?: boolean
}

interface KPITargetItem {
  id: string
  name: string
  targetDays?: number
  dateType?: 'start-date' | 'signature-date' | 'project-end-date' | 'checklist-start-date' | 'milestone-start-date' | 'milestone-end-date' | 'actual-project-start-date' | 'planned-project-start-date' | 'actual-project-end-date' | 'planned-project-end-date'
  endDateType?: 'signature-date' | 'project-end-date' | 'actual-project-start-date' | 'planned-project-start-date' | 'actual-project-end-date' | 'planned-project-end-date'
  startCustomDateFieldId?: string
  endCustomDateFieldId?: string
  startDateSource?: 'actual' | 'planned'
  offsetDirection?: 'after' | 'before'
  offsetDays?: number
  linkedStageKeys?: ProjectStage[]
  linkedChecklistItemIds?: string[] // Deprecated - use startChecklistId and endChecklistId instead
  startChecklistId?: string // For start milestone checklist
  endChecklistId?: string // For end milestone checklist
  linkedMilestoneId?: string
  completionTargetType?: 'checklist' | 'stage' | 'project'
  completionTrigger?: 'start-date' | 'end-date'
}

export interface MilestoneItem {
  id: string
  name: string
  dateType?: 'start-date' | 'signature-date' | 'checklist-start-date' | 'milestone-start-date' | 'milestone-end-date'
  startDateSource?: 'actual' | 'planned'
  offsetDirection?: 'after' | 'before'
  offsetDays?: number
  linkedStageKeys?: ProjectStage[]
  linkedChecklistItemIds?: string[]
  linkedMilestoneId?: string
  completionTargetType?: 'checklist' | 'stage' | 'project'
  completionTrigger?: 'start-date' | 'end-date'
}

interface TemplateData {
  templateId: string
  templateTitle: string
  templateType: 'Installation' | 'Service' | 'Preventive'
  stages?: Stage[]
  checklistGroups?: any[] // Legacy support
  kpiTargets?: KPITargetItem[]
  milestones?: MilestoneItem[]
  tasks?: ChecklistItem[]
}

type KpiDefinitionRowType = 'start' | 'end'
type KpiReferenceMode = 'date' | 'checklist'
type CustomDateReferenceValue = `custom-date-field:${string}`
type KpiDateReferenceType = 'signature-date' | 'project-end-date' | 'actual-project-start-date' | 'planned-project-start-date' | 'actual-project-end-date' | 'planned-project-end-date' | CustomDateReferenceValue

interface ChecklistReferenceOption {
  id: string
  title: string
  stageLabel: string
  label: string
}

interface DateFieldReferenceOption {
  id: string
  label: string
}

interface MasterDataCustomField {
  id: string
  title?: string
  datatype?: string
  dataType?: string
}

const KPI_MASTER_DATA: Record<string, { startMilestoneName: string; endMilestoneName: string }> = {
  'kpi_time_to_ground': {
    startMilestoneName: 'Project Start',
    endMilestoneName: 'Permits approved'
  },
  'kpi_time_to_market': {
    startMilestoneName: 'Project Start',
    endMilestoneName: 'Go-live'
  },
  'kpi_awaiting_connection': {
    startMilestoneName: 'Installation completed',
    endMilestoneName: 'Go-live'
  }
}

const KPI_DATE_REFERENCE_OPTIONS: Array<{ value: KpiDateReferenceType; label: string }> = [
  { value: 'signature-date', label: 'Signature Date' },
  { value: 'planned-project-start-date', label: 'Planned Project Start Date' },
  { value: 'actual-project-start-date', label: 'Actual Project Start Date' },
  { value: 'planned-project-end-date', label: 'Planned Project End Date' },
  { value: 'actual-project-end-date', label: 'Actual Project End Date' }
]

const CUSTOM_DATE_REFERENCE_PREFIX = 'custom-date-field:'
const MASTER_DATA_CUSTOM_FIELDS_STORAGE_KEY = 'masterDataCustomFields'

const getCustomDateReferenceValue = (id: string): CustomDateReferenceValue =>
  `${CUSTOM_DATE_REFERENCE_PREFIX}${id}`

const getCustomDateReferenceId = (dateType: KpiDateReferenceType): string | undefined =>
  dateType.startsWith(CUSTOM_DATE_REFERENCE_PREFIX)
    ? dateType.slice(CUSTOM_DATE_REFERENCE_PREFIX.length)
    : undefined

const loadMasterDataCustomFields = (): MasterDataCustomField[] => {
  if (typeof window === 'undefined') return []

  try {
    const storedCustomFields = window.localStorage.getItem(MASTER_DATA_CUSTOM_FIELDS_STORAGE_KEY)
    if (!storedCustomFields) return []

    const parsedCustomFields = JSON.parse(storedCustomFields)
    return Array.isArray(parsedCustomFields) ? parsedCustomFields : []
  } catch (error) {
    console.error('Failed to load master data custom fields:', error)
    return []
  }
}

const THREE_PHASE_VOLTAGE_FIELDS = ['L-N', 'L-E', 'L-L', 'N-E'] as const

const stageOrder: ProjectStage[] = [
  'technical-site-survey',
  'preliminary-quotation',
  'executive-design',
  'quotation',
  'permitting',
  'installation-planning',
  'installation',
  'grid-connection-waiting',
  'commissioning'
]

const stageLabels: Record<ProjectStage, string> = {
  'technical-site-survey': 'Technical Site Survey',
  'preliminary-quotation': 'Preliminary Quotation',
  'executive-design': 'Executive Design',
  'quotation': 'Quotation',
  'permitting': 'Permitting',
  'installation-planning': 'Installation Planning',
  'installation': 'Installation',
  'grid-connection-waiting': 'Grid Connection Waiting',
  'commissioning': 'Commissioning'
}

const getStageColor = (stage: ProjectStage): string => {
  const stageColors = {
    'technical-site-survey': '#1890ff',
    'preliminary-quotation': '#52c41a',
    'executive-design': '#faad14',
    'quotation': '#722ed1',
    'permitting': '#13c2c2',
    'installation-planning': '#ff4d4f',
    'installation': '#f5222d',
    'grid-connection-waiting': '#fa8c16',
    'commissioning': '#2f54eb'
  }
  return stageColors[stage] || '#000000'
}

const getStageDateRange = (stage: ProjectStage): [Dayjs, Dayjs] => {
  const ranges: Record<ProjectStage, [string, string]> = {
    'technical-site-survey': ['2024-01-15', '2024-02-15'],
    'preliminary-quotation': ['2024-02-16', '2024-02-28'],
    'executive-design': ['2024-03-01', '2024-03-31'],
    'quotation': ['2024-04-01', '2024-04-15'],
    'permitting': ['2024-04-16', '2024-05-31'],
    'installation-planning': ['2024-06-01', '2024-06-15'],
    'installation': ['2024-06-16', '2024-08-31'],
    'grid-connection-waiting': ['2024-09-01', '2024-10-31'],
    'commissioning': ['2024-11-01', '2024-12-31']
  }
  const range = ranges[stage]
  if (!range) {
    return [dayjs('2024-01-01'), dayjs('2024-12-31')]
  }
  const [start, end] = range
  return [dayjs(start), dayjs(end)]
}

const TemplateBuilderPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [activeTab, setActiveTab] = useState<string>('template')



  // Get template data from navigation state or use default
  const getInitialStages = (): Stage[] => {
    if (location.state?.templateData?.stages) {
      return location.state.templateData.stages.map((stage: Stage) => ({
        ...stage,
        dateRange: stage.dateRange
          ? [dayjs(stage.dateRange[0]), dayjs(stage.dateRange[1])] as [Dayjs, Dayjs]
          : getStageDateRange(stage.stageKey),
        subStages: stage.subStages.map((subStage: SubStage, subIndex: number) => ({
          ...subStage,
          dateRange: subStage.dateRange
            ? [dayjs(subStage.dateRange[0]), dayjs(subStage.dateRange[1])] as [Dayjs, Dayjs]
            : null,
          // Preserve milestone flag, or set it for first checklist in early stages as mock data
          isMilestoneChecklist: subStage.isMilestoneChecklist !== undefined
            ? subStage.isMilestoneChecklist
            : (stage.stageKey === 'technical-site-survey' && subIndex === 0) || (stage.stageKey === 'permitting' && subIndex === 0)
        }))
      }))
    }

    // Default: initialize with stages and some mock checklists with milestones
    return stageOrder.map((stageKey, stageIndex) => {
      const [startDate, endDate] = getStageDateRange(stageKey)
      const subStages: SubStage[] = []

      // Add mock checklists for demonstration
      if (stageKey === 'technical-site-survey') {
        // Add a milestone checklist
        subStages.push({
          id: `substage_milestone_${stageKey}_1`,
          title: 'Project Charter Development',
          assignees: [],
          approvers: [],
          dateRange: null,
          items: [
            { id: 'item_1', description: 'Create comprehensive project charter with scope, timeline, and budget', dataType: 'text', required: false },
            { id: 'item_2', description: 'Identify and analyze all project stakeholders', dataType: 'text', required: false }
          ],
          isMilestoneChecklist: true // Mark as milestone
        })
      } else if (stageKey === 'permitting') {
        // Add a milestone checklist
        subStages.push({
          id: `substage_milestone_${stageKey}_1`,
          title: 'Permits & Approvals',
          assignees: [],
          approvers: [],
          dateRange: null,
          items: [
            { id: 'item_3', description: 'Submit permit applications to all required authorities', dataType: 'text', required: false },
            { id: 'item_4', description: 'Track approval status for all open permits', dataType: 'text', required: false }
          ],
          isMilestoneChecklist: true // Mark as milestone
        })
      } else if (stageKey === 'installation-planning') {
        // Add a regular (non-milestone) checklist for comparison
        subStages.push({
          id: `substage_regular_${stageKey}_1`,
          title: 'Installation Schedule & Resources',
          assignees: [],
          approvers: [],
          dateRange: null,
          items: [
            { id: 'item_5', description: 'Plan installation schedule', dataType: 'text', required: false }
          ],
          isMilestoneChecklist: false // Regular checklist
        })
      }

      return {
        id: `stage_${stageKey}_${Date.now()}`,
        stageKey,
        stageLabel: stageLabels[stageKey],
        dateRange: [startDate, endDate] as [Dayjs, Dayjs],
        subStages
      }
    })
  }

  const initialTemplateData: TemplateData = location.state?.templateData || {
    templateId: 'TMP001',
    templateTitle: 'New Template',
    templateType: 'Installation',
    stages: [],
    kpiTargets: [],
    milestones: []
  }

  const [templateData, setTemplateData] = useState<TemplateData>(initialTemplateData)
  const isTaskOnlyTemplate = templateData.templateType === 'Service' || templateData.templateType === 'Preventive'

  const [flatTasks, setFlatTasks] = useState<ChecklistItem[]>(() => {
    if (location.state?.templateData?.tasks && location.state.templateData.tasks.length > 0) {
      return location.state.templateData.tasks
    }
    if (location.state?.templateData?.stages && location.state.templateData.stages.length > 0) {
      const items = location.state.templateData.stages.flatMap((stage: Stage) =>
        stage.subStages.flatMap((sub: SubStage) => sub.items)
      )
      if (items.length > 0) return items
    }
    if (templateData.templateType === 'Service') {
      return [
        { id: 'task-1', description: 'Inspect AC/DC input power cable and terminals', dataType: 'three_phase_voltage', required: true },
        { id: 'task-2', description: 'Charger cabinet visual damage report', dataType: 'textarea', required: false },
        { id: 'task-3', description: 'Firmware & software version check', dataType: 'text', required: true },
        { id: 'task-4', description: 'Emergency stop push-button test', dataType: 'radio', required: true, options: ['Pass', 'Fail'] },
        { id: 'task-5', description: 'Servicing Completion Date', dataType: 'date', required: true },
        { id: 'task-6', description: 'Upload component photos / site proof', dataType: 'image', required: false },
        { id: 'task-7', description: 'Select Service Rating', dataType: 'dropdown', required: false, options: ['Excellent', 'Good', 'Average', 'Poor'] }
      ]
    } else {
      return [
        { id: 'task-1', description: 'Check main input voltage readings', dataType: 'three_phase_voltage', required: true },
        { id: 'task-2', description: 'Clean air filters & ventilation fans', dataType: 'radio', required: true, options: ['Done', 'Not Needed', 'Replaced'] },
        { id: 'task-3', description: 'Torque check for all electrical connectors', dataType: 'number', required: false },
        { id: 'task-4', description: 'Routine Maintenance Remarks', dataType: 'textarea', required: false },
        { id: 'task-5', description: 'Maintenance Evidence Photos', dataType: 'image', required: false },
        { id: 'task-6', description: 'Overall PM Status', dataType: 'multiple_choice', required: true, options: ['Safety Checked', 'Cleaned', 'Calibrated'] }
      ]
    }
  })

  const handleAddServiceTask = () => {
    const newTask: ChecklistItem = {
      id: `task_${Date.now()}`,
      description: 'New Task',
      dataType: 'text',
      required: false
    }
    setFlatTasks(prev => [...prev, newTask])
  }

  const handleUpdateServiceTask = (id: string, updates: Partial<ChecklistItem>) => {
    setFlatTasks(prev => prev.map(task => {
      if (task.id === id) {
        const updated = { ...task, ...updates }
        if ((updates.dataType === 'multiple_choice' || updates.dataType === 'radio' || updates.dataType === 'dropdown') && (!updated.options || updated.options.length === 0)) {
          updated.options = ['Option 1', 'Option 2']
        }
        return updated
      }
      return task
    }))
  }

  const handleDeleteServiceTask = (id: string) => {
    setFlatTasks(prev => prev.filter(task => task.id !== id))
  }

  const handleMoveServiceTask = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return
    if (direction === 'down' && index === flatTasks.length - 1) return
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    const copy = [...flatTasks]
    const temp = copy[index]
    copy[index] = copy[targetIndex]
    copy[targetIndex] = temp
    setFlatTasks(copy)
  }

  const handleFlatTaskDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      const oldIndex = flatTasks.findIndex(task => task.id === active.id)
      const newIndex = flatTasks.findIndex(task => task.id === over.id)
      if (oldIndex !== -1 && newIndex !== -1) {
        setFlatTasks(prev => arrayMove(prev, oldIndex, newIndex))
      }
    }
  }

  const handleDuplicateServiceTask = (task: ChecklistItem) => {
    const duplicated: ChecklistItem = {
      ...task,
      id: `task_${Date.now()}`,
      description: task.description ? `${task.description} (Copy)` : 'Copy'
    }
    setFlatTasks(prev => {
      const idx = prev.findIndex(t => t.id === task.id)
      if (idx !== -1) {
        const copy = [...prev]
        copy.splice(idx + 1, 0, duplicated)
        return copy
      }
      return [...prev, duplicated]
    })
  }

  const handleAddServiceTaskOption = (taskId: string) => {
    setFlatTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        const opts = task.options || []
        return { ...task, options: [...opts, `Option ${opts.length + 1}`] }
      }
      return task
    }))
  }

  const handleUpdateServiceTaskOption = (taskId: string, optIndex: number, val: string) => {
    setFlatTasks(prev => prev.map(task => {
      if (task.id === taskId && task.options) {
        const newOpts = [...task.options]
        newOpts[optIndex] = val
        return { ...task, options: newOpts }
      }
      return task
    }))
  }

  const handleDeleteServiceTaskOption = (taskId: string, optIndex: number) => {
    setFlatTasks(prev => prev.map(task => {
      if (task.id === taskId && task.options) {
        return { ...task, options: task.options.filter((_, idx) => idx !== optIndex) }
      }
      return task
    }))
  }

  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [tempTitle, setTempTitle] = useState(templateData.templateTitle)
  const [stages, setStages] = useState<Stage[]>(getInitialStages())
  const getInitialKpiTargets = (): KPITargetItem[] => {
    if (location.state?.templateData?.kpiTargets) {
      return location.state.templateData.kpiTargets as KPITargetItem[]
    }



    // Default KPI targets
    return [
      {
        id: 'kpi_time_to_ground',
        name: 'Time to ground',
        targetDays: undefined
      },
      {
        id: 'kpi_time_to_market',
        name: 'Time to market',
        targetDays: undefined
      },
      {
        id: 'kpi_awaiting_connection',
        name: 'Awaiting connection',
        targetDays: undefined
      }
    ]
  }

  const [kpiTargets, setKpiTargets] = useState<KPITargetItem[]>(getInitialKpiTargets())
  const [milestones, setMilestones] = useState<MilestoneItem[]>(
    (location.state?.templateData?.milestones as MilestoneItem[] | undefined) || []
  )
  const [activeChecklistId, setActiveChecklistId] = useState<string | null>(null)
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null)
  const [expandedChecklists, setExpandedChecklists] = useState<string[]>([])
  const [expandedStages, setExpandedStages] = useState<string[]>([])
  const [masterDataCustomFields, setMasterDataCustomFields] = useState<MasterDataCustomField[]>(loadMasterDataCustomFields)
  const [hasInitializedExpansion, setHasInitializedExpansion] = useState<boolean>(false)
  // Edit mode: respect isEditMode from state if provided, otherwise false by default when viewing existing template, true when creating new
  const [isEditMode, setIsEditMode] = useState<boolean>(
    location.state?.isEditMode !== undefined
      ? location.state.isEditMode
      : !location.state?.templateData
  )
  // Track checklists with duration validation errors
  const [checklistsWithDurationError, setChecklistsWithDurationError] = useState<Set<string>>(new Set())
  const [viewScale, setViewScale] = useState<'day' | 'week' | 'month'>('day')
  const templateGanttRef = useRef<HTMLDivElement | null>(null)
  const templateGanttBaseDate = useMemo(() => dayjs().startOf('week'), [])

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === MASTER_DATA_CUSTOM_FIELDS_STORAGE_KEY) {
        setMasterDataCustomFields(loadMasterDataCustomFields())
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  useLayoutEffect(() => {
    if (activeTab !== 'timeline') return

    const ganttContainer = templateGanttRef.current
    if (!ganttContainer) return

    let frameId = 0
    let fallbackFrameId = 0
    let timeoutId = 0

    const getTimelineCellLabel = (index: number) => {
      if (viewScale === 'week') {
        return `Week ${index + 1}`
      }

      return String(index + 1).padStart(2, '0')
    }

    const syncTemplateGanttScaleLabels = () => {
      const timelineCells = ganttContainer.querySelectorAll<HTMLElement>(
        '.gantt-timeline-header .gantt-timeline-scale-day .gantt-timeline-cell'
      )

      if (timelineCells.length === 0) return false

      timelineCells.forEach((cell, index) => {
        const nextLabel = getTimelineCellLabel(index)
        if (cell.textContent !== nextLabel) {
          cell.textContent = nextLabel
        }
      })

      return true
    }

    const scheduleScaleLabelSync = () => {
      window.cancelAnimationFrame(frameId)
      window.cancelAnimationFrame(fallbackFrameId)
      window.clearTimeout(timeoutId)

      frameId = window.requestAnimationFrame(() => {
        const didSync = syncTemplateGanttScaleLabels()

        if (!didSync) {
          fallbackFrameId = window.requestAnimationFrame(syncTemplateGanttScaleLabels)
        }
      })

      timeoutId = window.setTimeout(syncTemplateGanttScaleLabels, 50)
    }

    scheduleScaleLabelSync()

    const observer = new MutationObserver(() => {
      scheduleScaleLabelSync()
    })

    observer.observe(ganttContainer, {
      childList: true,
      subtree: true
    })

    return () => {
      observer.disconnect()
      window.cancelAnimationFrame(frameId)
      window.cancelAnimationFrame(fallbackFrameId)
      window.clearTimeout(timeoutId)
    }
  }, [activeTab, viewScale, stages])

  const checklistReferenceOptions = useMemo<ChecklistReferenceOption[]>(
    () =>
      stages.flatMap(stage =>
        stage.subStages.map(subStage => {
          const title = subStage.title || 'Untitled checklist'
          return {
            id: subStage.id,
            title,
            stageLabel: stage.stageLabel,
            label: `${stage.stageLabel} - ${title}`
          }
        })
      ),
    [stages]
  )

  const dateFieldReferenceOptions = useMemo<DateFieldReferenceOption[]>(
    () => {
      const optionsById = new Map<string, DateFieldReferenceOption>()

      masterDataCustomFields.forEach(field => {
        const fieldType = field.datatype || field.dataType
        const fieldTitle = field.title?.trim()

        if (fieldType !== 'date' || !fieldTitle) return

        optionsById.set(field.id, {
          id: field.id,
          label: fieldTitle
        })
      })

      return Array.from(optionsById.values())
    },
    [masterDataCustomFields]
  )

  const getKpiChecklistValue = useCallback(
    (kpi: KPITargetItem, rowType: KpiDefinitionRowType) =>
      rowType === 'start'
        ? kpi.startChecklistId || kpi.linkedChecklistItemIds?.[0]
        : kpi.endChecklistId || kpi.linkedChecklistItemIds?.[0],
    []
  )

  const getKpiDateReferenceValue = useCallback(
    (kpi: KPITargetItem, rowType: KpiDefinitionRowType): KpiDateReferenceType => {
      const customDateFieldId = rowType === 'start'
        ? kpi.startCustomDateFieldId
        : kpi.endCustomDateFieldId

      if (customDateFieldId) {
        return getCustomDateReferenceValue(customDateFieldId)
      }

      if (rowType === 'start') {
        return kpi.dateType === 'project-end-date' ? 'project-end-date' : 'signature-date'
      }

      return kpi.endDateType === 'signature-date' ? 'signature-date' : 'project-end-date'
    },
    []
  )

  const getKpiDateReferenceLabel = useCallback(
    (dateType: KpiDateReferenceType) => {
      const customDateFieldId = getCustomDateReferenceId(dateType)

      if (customDateFieldId) {
        return dateFieldReferenceOptions.find(option => option.id === customDateFieldId)?.label || 'Custom date field'
      }

      const option = KPI_DATE_REFERENCE_OPTIONS.find(option => option.value === dateType)
      if (option) return option.label
      if (dateType === 'project-end-date') return 'Project End Date'
      
      return 'Signature Date'
    },
    [dateFieldReferenceOptions]
  )

  const getKpiReferenceMode = useCallback(
    (kpi: KPITargetItem, rowType: KpiDefinitionRowType): KpiReferenceMode => {
      const checklistValue = getKpiChecklistValue(kpi, rowType)

      if (rowType === 'start') {
        if (kpi.dateType === 'checklist-start-date' || checklistValue) {
          return 'checklist'
        }
        return 'date'
      }

      if (kpi.completionTargetType === 'checklist' || checklistValue) {
        return 'checklist'
      }
      return 'date'
    },
    [getKpiChecklistValue]
  )

  const getKpiReferenceLabel = useCallback(
    (kpi: KPITargetItem, rowType: KpiDefinitionRowType) => {
      if (getKpiReferenceMode(kpi, rowType) === 'date') {
        return getKpiDateReferenceLabel(getKpiDateReferenceValue(kpi, rowType))
      }

      const checklistValue = getKpiChecklistValue(kpi, rowType)
      if (!checklistValue) return undefined

      return checklistReferenceOptions.find(option => option.id === checklistValue)?.label
    },
    [
      checklistReferenceOptions,
      getKpiDateReferenceLabel,
      getKpiDateReferenceValue,
      getKpiChecklistValue,
      getKpiReferenceMode
    ]
  )

  const updateKpiReferenceMode = useCallback(
    (kpiId: string, rowType: KpiDefinitionRowType, nextMode: KpiReferenceMode) => {
      setKpiTargets(prev =>
        prev.map(kpi => {
          if (kpi.id !== kpiId) return kpi

          if (nextMode === 'date') {
            const nextDateReference = getKpiDateReferenceValue(kpi, rowType)
            const customDateFieldId = getCustomDateReferenceId(nextDateReference)

            if (rowType === 'start') {
              return {
                ...kpi,
                dateType: customDateFieldId ? 'signature-date' : nextDateReference as 'signature-date' | 'project-end-date',
                startCustomDateFieldId: customDateFieldId,
                startDateSource: undefined,
                startChecklistId: undefined,
                linkedChecklistItemIds: undefined
              }
            }

            return {
              ...kpi,
              completionTargetType: 'project',
              endDateType: customDateFieldId ? 'project-end-date' : nextDateReference as 'signature-date' | 'project-end-date',
              endCustomDateFieldId: customDateFieldId,
              endChecklistId: undefined,
              linkedChecklistItemIds: undefined
            }
          }

          if (rowType === 'start') {
            return {
              ...kpi,
              dateType: 'checklist-start-date',
              startDateSource: 'actual',
              startCustomDateFieldId: undefined,
              linkedChecklistItemIds: undefined
            }
          }

          return {
            ...kpi,
            completionTargetType: 'checklist',
            endCustomDateFieldId: undefined,
            linkedChecklistItemIds: undefined
          }
        })
      )
    },
    [getKpiDateReferenceValue]
  )

  const updateKpiChecklistReference = useCallback(
    (kpiId: string, rowType: KpiDefinitionRowType, checklistId?: string) => {
      setKpiTargets(prev =>
        prev.map(kpi => {
          if (kpi.id !== kpiId) return kpi

          if (rowType === 'start') {
            return {
              ...kpi,
              dateType: 'checklist-start-date',
              startDateSource: checklistId ? 'actual' : undefined,
              startChecklistId: checklistId,
              startCustomDateFieldId: undefined,
              linkedChecklistItemIds: undefined
            }
          }

          return {
            ...kpi,
            completionTargetType: 'checklist',
            endChecklistId: checklistId,
            endCustomDateFieldId: undefined,
            linkedChecklistItemIds: undefined
          }
        })
      )
    },
    []
  )

  const updateKpiDateReference = useCallback(
    (kpiId: string, rowType: KpiDefinitionRowType, dateType: KpiDateReferenceType) => {
      setKpiTargets(prev =>
        prev.map(kpi => {
          if (kpi.id !== kpiId) return kpi

          const customDateFieldId = getCustomDateReferenceId(dateType)

          if (rowType === 'start') {
            return {
              ...kpi,
              dateType: customDateFieldId ? 'signature-date' : dateType as any,
              startCustomDateFieldId: customDateFieldId,
              startDateSource: undefined,
              startChecklistId: undefined,
              linkedChecklistItemIds: undefined
            }
          }

          return {
            ...kpi,
            completionTargetType: 'project',
            endDateType: customDateFieldId ? 'project-end-date' : dateType as any,
            endCustomDateFieldId: customDateFieldId,
            endChecklistId: undefined,
            linkedChecklistItemIds: undefined
          }
        })
      )
    },
    []
  )

  const getKpiReferenceDay = useCallback(
    (
      kpi: KPITargetItem,
      rowType: KpiDefinitionRowType,
      checklistEndDays: Map<string, number>,
      projectTotalDays: number
    ) => {
      if (getKpiReferenceMode(kpi, rowType) === 'checklist') {
        const checklistId = getKpiChecklistValue(kpi, rowType)
        return checklistId ? checklistEndDays.get(checklistId) || 0 : 0
      }

      const dateReferenceValue = getKpiDateReferenceValue(kpi, rowType)
      const customDateFieldId = getCustomDateReferenceId(dateReferenceValue)

      if (customDateFieldId) {
        return 0
      }

      const isEndDate = dateReferenceValue === 'project-end-date' || 
                       dateReferenceValue === 'planned-project-end-date' || 
                       dateReferenceValue === 'actual-project-end-date'
      
      return isEndDate ? projectTotalDays : 0
    },
    [getKpiChecklistValue, getKpiDateReferenceValue, getKpiReferenceMode]
  )


  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // Auto-save functionality
  useEffect(() => {
    const autoSave = () => {
      setTemplateData(prev => ({
        ...prev,
        templateTitle: tempTitle,
        stages,
        kpiTargets,
        milestones
      }))
      // Silent auto-save - no message to avoid spam while typing
    }

    const timeoutId = setTimeout(autoSave, 2000)
    return () => clearTimeout(timeoutId)
  }, [tempTitle, stages, kpiTargets, milestones])

  // Set stage colors on collapse items
  useEffect(() => {
    const collapseItems = document.querySelectorAll('.template-stages-collapse .ant-collapse-item')
    collapseItems.forEach((item, index) => {
      if (index < stages.length) {
        const stageColor = getStageColor(stages[index].stageKey)
          ; (item as HTMLElement).style.setProperty('--stage-color', stageColor)
      }
    })
  }, [stages])

  // Expand all checklists and stages by default on initial load or when stages change
  useEffect(() => {
    // Get all subStage IDs from all stages
    const allChecklistIds = stages.flatMap(stage =>
      stage.subStages.map(subStage => subStage.id)
    )
    const allStageIds = stages.filter(stage => !stage.notApplicable).map(stage => stage.id)

    // Only auto-expand once on initial load
    if (allChecklistIds.length > 0 && !hasInitializedExpansion) {
      setExpandedChecklists(allChecklistIds)
      setExpandedStages(allStageIds)
      setHasInitializedExpansion(true)
    } else if (allChecklistIds.length > 0 && hasInitializedExpansion) {
      // If stages changed (new checklists added), expand only the new ones
      // Use functional update to avoid stale closure
      setExpandedChecklists(prev => {
        const newChecklistIds = allChecklistIds.filter(id => !prev.includes(id))
        if (newChecklistIds.length > 0) {
          return [...prev, ...newChecklistIds]
        }
        return prev
      })
      // Also update stages if new ones were added
      setExpandedStages(prev => {
        const newStageIds = allStageIds.filter(id => !prev.includes(id))
        if (newStageIds.length > 0) {
          return [...prev, ...newStageIds]
        }
        return prev
      })
    }
  }, [stages, hasInitializedExpansion])

  const handleTitleSave = () => {
    setTemplateData(prev => ({
      ...prev,
      templateTitle: tempTitle
    }))
    setIsEditingTitle(false)
    message.success('Template title saved')
  }

  const handleTitleCancel = () => {
    setTempTitle(templateData.templateTitle)
    setIsEditingTitle(false)
  }

  const handleAddSubStage = (stageId: string) => {
    const newSubStage: SubStage = {
      id: `substage_${Date.now()}`,
      title: '',
      assignees: [],
      approvers: [],
      dateRange: null,
      items: [],
      startDateDays: 0
    }

    setStages(prev =>
      prev.map(stage =>
        stage.id === stageId
          ? { ...stage, subStages: [...stage.subStages, newSubStage] }
          : stage
      )
    )
    // Expand the newly added checklist
    setExpandedChecklists(prev => [...prev, newSubStage.id])
  }

  const handleDeleteSubStage = (stageId: string, subStageId: string) => {
    setStages(prev =>
      prev.map(stage =>
        stage.id === stageId
          ? { ...stage, subStages: stage.subStages.filter(sub => sub.id !== subStageId) }
          : stage
      )
    )
    message.success('Sub-stage deleted')
  }

  const handleDuplicateSubStage = (stageId: string, subStage: SubStage) => {
    const newSubStage: SubStage = {
      ...subStage,
      id: `substage_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: `${subStage.title} (Copy)`,
      items: subStage.items.map(item => ({ ...item, id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}` }))
    }
    setStages(prev => prev.map(s => {
      if (s.id === stageId) {
        const index = s.subStages.findIndex(sub => sub.id === subStage.id)
        const nextSubStages = [...s.subStages]
        nextSubStages.splice(index + 1, 0, newSubStage)
        return { ...s, subStages: nextSubStages }
      }
      return s
    }))
    message.success(`Checklist "${subStage.title}" duplicated successfully`)
  }

  const handleDuplicateChecklistItem = (stageId: string, subStageId: string, item: ChecklistItem) => {
    const newItem: ChecklistItem = {
      ...item,
      id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      description: `${item.description} (Copy)`
    }
    setStages(prev => prev.map(s => {
      if (s.id === stageId) {
        return {
          ...s,
          subStages: s.subStages.map(sub => {
            if (sub.id === subStageId) {
              const index = sub.items.findIndex(i => i.id === item.id)
              const nextItems = [...sub.items]
              nextItems.splice(index + 1, 0, newItem)
              return { ...sub, items: nextItems }
            }
            return sub
          })
        }
      }
      return s
    }))
    message.success('Task duplicated')
  }

  const handleUpdateSubStage = (stageId: string, subStageId: string, updates: Partial<SubStage>) => {
    setStages(prev =>
      prev.map(stage =>
        stage.id === stageId
          ? {
            ...stage,
            subStages: stage.subStages.map(sub =>
              sub.id === subStageId ? { ...sub, ...updates } : sub
            )
          }
          : stage
      )
    )
  }

  const handleAddChecklistItem = (stageId: string, subStageId: string) => {
    const newItem: ChecklistItem = {
      id: `item_${Date.now()}`,
      description: '',
      dataType: 'text',
      required: false
    }

    setStages(prev =>
      prev.map(stage =>
        stage.id === stageId
          ? {
            ...stage,
            subStages: stage.subStages.map(sub =>
              sub.id === subStageId
                ? { ...sub, items: [...sub.items, newItem] }
                : sub
            )
          }
          : stage
      )
    )
  }

  const handleDeleteChecklistItem = (stageId: string, subStageId: string, itemId: string) => {
    setStages(prev =>
      prev.map(stage =>
        stage.id === stageId
          ? {
            ...stage,
            subStages: stage.subStages.map(sub =>
              sub.id === subStageId
                ? { ...sub, items: sub.items.filter(item => item.id !== itemId) }
                : sub
            )
          }
          : stage
      )
    )
  }

  const handleUpdateChecklistItem = (
    stageId: string,
    subStageId: string,
    itemId: string,
    updates: Partial<ChecklistItem>
  ) => {
    setStages(prev =>
      prev.map(stage =>
        stage.id === stageId
          ? {
            ...stage,
            subStages: stage.subStages.map(sub =>
              sub.id === subStageId
                ? {
                  ...sub,
                  items: sub.items.map(item => {
                    if (item.id === itemId) {
                      // If dataType is being changed to multiple_choice, radio, checkbox, or dropdown, initialize options
                      if ((updates.dataType === 'multiple_choice' || updates.dataType === 'radio' || updates.dataType === 'checkbox' || updates.dataType === 'dropdown') && !item.options) {
                        return { ...item, ...updates, options: [''] }
                      }
                      // If dataType is being changed away from multiple_choice, radio, checkbox, or dropdown, remove options
                      if (updates.dataType &&
                        updates.dataType !== 'multiple_choice' &&
                        updates.dataType !== 'radio' &&
                        updates.dataType !== 'checkbox' &&
                        updates.dataType !== 'dropdown' &&
                        (item.dataType === 'multiple_choice' || item.dataType === 'radio' || item.dataType === 'checkbox' || item.dataType === 'dropdown')) {
                        const { options, ...rest } = item
                        return { ...rest, ...updates }
                      }
                      // If dataType is being changed to email, keep email fields; when changing away from email, clear email-specific fields
                      if (updates.dataType && updates.dataType !== 'email' && item.dataType === 'email') {
                        const { emailChoice, emailScheduleType, ...rest } = item
                        return { ...rest, ...updates }
                      }
                      return { ...item, ...updates }
                    }
                    return item
                  })
                }
                : sub
            )
          }
          : stage
      )
    )
  }

  const handleDuplicateFullTemplate = () => {
    message.success(`Template "${templateData.templateTitle}" duplicated successfully`)
  }

  const handleSaveTemplate = () => {
    // Validation 1: Check if at least one milestone or KPI is linked to the template
    const hasLinkedMilestones = stages.some(stage =>
      stage.subStages.some(sub => sub.linkedMilestoneId)
    )
    const hasLinkedKPIs = kpiTargets.length > 0

    if (!hasLinkedMilestones && !hasLinkedKPIs) {
      message.error('No Milestone/KPI is linked to the template')
      return
    }

    // Validation 2: Check if all milestones are linked with checklists
    const unlinkedMilestones = milestones.filter(milestone => {
      // Check if any checklist is linked to this milestone
      const hasLinkedChecklist = stages.some(stage =>
        stage.subStages.some(sub => sub.linkedMilestoneId === milestone.id)
      )
      return !hasLinkedChecklist
    })

    if (unlinkedMilestones.length > 0) {
      // Error is displayed as a warning banner in the KPI/Milestone section
      return
    }

    // Validation 3: Check if checklists with dependencies have duration set
    const checklistsWithoutDuration: Array<{ stageId: string; subStageId: string; subStageTitle: string }> = []

    stages.forEach(stage => {
      stage.subStages.forEach(subStage => {
        // Check if this checklist has dependencies but no duration
        if (subStage.dependencies && subStage.dependencies.length > 0 && !subStage.duration) {
          checklistsWithoutDuration.push({
            stageId: stage.id,
            subStageId: subStage.id,
            subStageTitle: subStage.title || 'Untitled checklist'
          })
        }
      })
    })

    if (checklistsWithoutDuration.length > 0) {
      // Set error state for highlighting
      const errorIds = new Set(checklistsWithoutDuration.map(c => c.subStageId))
      setChecklistsWithDurationError(errorIds)

      // Show error message
      message.error('Duration is not set for the configured checklist.')

      // Navigate to the first checklist with error
      const firstError = checklistsWithoutDuration[0]

      // Switch to template tab
      // setActiveTab('template') // Assuming setActiveTab exists

      // Expand the stage containing the error
      setExpandedStages(prev => {
        if (!prev.includes(firstError.stageId)) {
          return [...prev, firstError.stageId]
        }
        return prev
      })

      // Expand the checklist with error
      setExpandedChecklists(prev => {
        if (!prev.includes(firstError.subStageId)) {
          return [...prev, firstError.subStageId]
        }
        return prev
      })

      // Scroll to the checklist after a short delay to allow expansion
      setTimeout(() => {
        const element = document.getElementById(`checklist-${firstError.subStageId}`)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      }, 300)

      return
    }

    // Clear any previous duration errors
    setChecklistsWithDurationError(new Set())

    if (isTaskOnlyTemplate) {
      const finalTemplateData: TemplateData = {
        ...templateData,
        templateTitle: tempTitle,
        stages: [],
        milestones: [],
        kpiTargets: [],
        tasks: flatTasks
      }
      console.log('Saving task-only template:', finalTemplateData)
      message.success('Template saved successfully')
      setTemplateData(finalTemplateData)
      setIsEditMode(false)
      return
    }

    // Keep TemplateData in state using Dayjs-based stages
    const finalTemplateData: TemplateData = {
      ...templateData,
      templateTitle: tempTitle,
      stages,
      kpiTargets,
      milestones
    }

    // If needed for API payload later, we can serialize dates separately
    const serializedPayload = {
      ...finalTemplateData,
      stages: finalTemplateData.stages?.map(stage => ({
        ...stage,
        dateRange: stage.dateRange
          ? [stage.dateRange[0]?.format('YYYY-MM-DD'), stage.dateRange[1]?.format('YYYY-MM-DD')]
          : null,
        subStages: stage.subStages.map(sub => ({
          ...sub,
          dateRange: sub.dateRange
            ? [sub.dateRange[0]?.format('YYYY-MM-DD'), sub.dateRange[1]?.format('YYYY-MM-DD')]
            : null
        }))
      }))
    }

    console.log('Saving template:', serializedPayload)
    message.success('Template saved successfully')

    // Update local state and switch to preview (read-only) mode
    setTemplateData(finalTemplateData)
    setIsEditMode(false)
  }

  const getDataTypeOptions = () => [
    { value: 'text', label: 'Short text' },
    { value: 'textarea', label: 'Long text' },
    { value: 'number', label: 'Number' },
    { value: 'date', label: 'Date' },
    { value: 'image', label: 'Media' },
    { value: 'multiple_choice', label: 'Multiple Choice' },
    { value: 'radio', label: 'Radio button' },
    { value: 'dropdown', label: 'Dropdown' },
    { value: 'none', label: 'None' },
    { value: 'three_phase_voltage', label: '3 phase voltage' }
  ]

  const getDataTypeLabel = (dataType: string): string => {
    const option = getDataTypeOptions().find(opt => opt.value === dataType)
    return option ? option.label : dataType.charAt(0).toUpperCase() + dataType.slice(1).replace(/_/g, ' ')
  }

  const getDataTypeColor = (dataType: string): string => {
    const colorMap: Record<string, string> = {
      'text': 'blue',
      'textarea': 'cyan',
      'email': 'cyan',
      'multiple_choice': 'purple',
      'radio': 'purple',
      'checkbox': 'purple',
      'dropdown': 'purple',
      'none': 'default',
      'three_phase_voltage': 'geekblue',
      'image': 'green',
      'number': 'orange',
      'date': 'magenta'
    }
    return colorMap[dataType] || 'default'
  }

  const getTemplateTypeColor = (type: string) => {
    const colors = {
      'Installation': 'blue',
      'Service': 'green',
      'Preventive': 'orange'
    }
    return colors[type as keyof typeof colors] || 'default'
  }


  // Option Input Component with local state
  const OptionInput = React.memo(({
    value,
    optionIndex,
    placeholder,
    onSave
  }: {
    value: string
    optionIndex: number
    placeholder: string
    onSave: (newValue: string) => void
  }) => {
    const [localValue, setLocalValue] = useState(value)

    useEffect(() => {
      setLocalValue(value)
    }, [value])

    const handleBlur = () => {
      if (localValue !== value) {
        onSave(localValue)
      }
    }

    const handlePressEnter = () => {
      if (localValue !== value) {
        onSave(localValue)
      }
    }

    return (
      <Input
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        onBlur={handleBlur}
        onPressEnter={handlePressEnter}
        placeholder={placeholder}
        size="small"
        bordered={false}
        style={{ flex: 1, fontSize: '12px' }}
      />
    )
  })

  // Number Input Component with local state for auto-save on blur/enter

  const renderChecklistItem = (stageId: string, subStageId: string, item: ChecklistItem, editMode: boolean) => {
    return (
      <div
        key={item.id}
        style={{ marginBottom: 16 }}
      >
        <Row gutter={[6, 6]} align="middle">
          <Col flex="1">
            {editMode ? (
              <Input
                placeholder="Enter task description"
                defaultValue={item.description || ''}
                onBlur={(e) => {
                  const newValue = e.target.value
                  if (newValue !== item.description) {
                    handleUpdateChecklistItem(stageId, subStageId, item.id, { description: newValue })
                  }
                }}
                onPressEnter={(e) => {
                  const newValue = e.currentTarget.value
                  if (newValue !== item.description) {
                    handleUpdateChecklistItem(stageId, subStageId, item.id, { description: newValue })
                  }
                }}
                style={{ fontSize: '13px', fontWeight: 500 }}
                bordered={false}
              />
            ) : (
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#333', padding: '4px 0' }}>
                {item.description || 'No description'}
              </div>
            )}
          </Col>

          <Col style={{ width: '160px' }}>
            {editMode ? (
              <Select
                placeholder="Data Type"
                style={{ width: '100%' }}
                value={item.dataType}
                onChange={(value) => handleUpdateChecklistItem(stageId, subStageId, item.id, { dataType: value })}
                size="small"
              >
                {getDataTypeOptions().map(opt => (
                  <Select.Option key={opt.value} value={opt.value}>{opt.label}</Select.Option>
                ))}
              </Select>
            ) : (
              <Tag
                color={getDataTypeColor(item.dataType)}
                style={{
                  fontSize: '11px',
                  fontWeight: 500,
                  padding: '2px 8px',
                  borderRadius: '4px',
                  border: 'none',
                  margin: 0
                }}
              >
                {getDataTypeLabel(item.dataType) || '-'}
              </Tag>
            )}
          </Col>

          {editMode && (
            <Col>
              <Space size="small">
                <Tooltip title="Duplicate">
                  <Button
                    type="text"
                    icon={<FontAwesomeIcon icon={faCopy} />}
                    onClick={() => handleDuplicateChecklistItem(stageId, subStageId, item)}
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
                  onClick={() => handleDeleteChecklistItem(stageId, subStageId, item.id)}
                  size="small"
                  style={{
                    color: '#E23151',
                    border: 'none',
                    boxShadow: 'none'
                  }}
                />
              </Space>
            </Col>
          )}
        </Row>

        {/* Show options input fields for multiple_choice data type */}
        {item.dataType === 'multiple_choice' && (
          <div className="task-options-container">
            {editMode ? (
              <Space direction="vertical" style={{ width: '100%' }} size={4}>
                {(item.options || ['']).map((option, optionIndex) => (
                  <div key={optionIndex} className="task-option-item">
                    <input type="radio" disabled className="task-option-indicator" />
                    <Input
                      value={option}
                      onChange={(e) => {
                        const newOptions = [...(item.options || [''])]
                        newOptions[optionIndex] = e.target.value
                        handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions })
                      }}
                      placeholder="Option text"
                      size="small"
                      bordered={false}
                      style={{ flex: 1, fontSize: '12px' }}
                    />
                    {(item.options || []).length > 1 && (
                      <Button
                        type="text"
                        danger
                        size="small"
                        icon={<FontAwesomeIcon icon={faTrash} />}
                        onClick={() => {
                          const newOptions = (item.options || []).filter((_, i) => i !== optionIndex)
                          handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions.length > 0 ? newOptions : [''] })
                        }}
                      />
                    )}
                  </div>
                ))}
                <Button
                  type="text"
                  onClick={() => {
                    const newOptions = [...(item.options || ['']), '']
                    handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions })
                  }}
                  className="add-option-button"
                >
                  + Add Option
                </Button>
              </Space>
            ) : (
              <div style={{ padding: '4px 0', marginTop: 4 }}>
                {(item.options || []).map((option, idx) => (
                  <div key={idx} style={{ fontSize: '12px', color: '#333', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: 12, height: 12, border: '1px solid #d9d9d9', borderRadius: item.dataType === 'radio' ? '50%' : '2px', backgroundColor: '#fff' }} />
                    <span>{option || 'Empty option'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Preview-only inputs for text and textarea data types */}
        {item.dataType === 'textarea' && (
          <div className="task-options-container" style={{ marginTop: 8 }}>
            <div style={{ 
              width: '100%', 
              backgroundColor: '#F5F5F5', 
              borderRadius: 4, 
              padding: '8px 12px', 
              fontSize: '12px', 
              color: '#bfbfbf',
              minHeight: '60px',
              position: 'relative'
            }}>
              User will type a longer answer here
              <div style={{ position: 'absolute', bottom: 4, right: 4, width: 0, height: 0, borderStyle: 'solid', borderWidth: '0 0 6px 6px', borderColor: 'transparent transparent #d9d9d9 transparent' }} />
            </div>
          </div>
        )}

        {(item.dataType === 'text' || item.dataType === 'number' || item.dataType === 'date') && (
          <div className="task-options-container">
            {editMode ? (
              <Space direction="vertical" style={{ width: '100%' }} size={4}>
                {(item.options || ['']).map((option, optionIndex) => (
                  <div key={optionIndex} className="task-option-item" style={{ display: 'flex', gap: '8px' }}>
                    <div style={{ flex: 3 }}>
                      {item.dataType === 'text' && (
                        <Input placeholder="Response" size="small" disabled style={{ fontSize: '11px' }} />
                      )}
                      {item.dataType === 'number' && (
                        <Input type="number" placeholder="Response" size="small" disabled style={{ fontSize: '11px' }} />
                      )}
                      {item.dataType === 'date' && (
                        <DatePicker placeholder="Response" size="small" disabled style={{ width: '100%', fontSize: '11px' }} />
                      )}
                    </div>
                    {(item.options || []).length > 1 && (
                      <Input
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...(item.options || [''])]
                          newOptions[optionIndex] = e.target.value
                          handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions })
                        }}
                        placeholder={`Remarks ${optionIndex + 1}`}
                        size="small"
                        bordered={false}
                        style={{ flex: 1, fontSize: '12px', fontWeight: 500, textAlign: 'left' }}
                      />
                    )}
                    {(item.options || []).length > 1 && (
                      <Button
                        type="text"
                        danger
                        size="small"
                        icon={<FontAwesomeIcon icon={faTrash} />}
                        onClick={() => {
                          const newOptions = (item.options || []).filter((_, i) => i !== optionIndex)
                          handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions.length > 0 ? newOptions : [''] })
                        }}
                      />
                    )}
                  </div>
                ))}
                {(item.options || []).length < 4 && (
                  <div style={{ marginTop: 4 }}>
                    <Button
                      type="text"
                      block
                      onClick={() => {
                        const newOptions = [...(item.options || ['']), '']
                        handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions })
                      }}
                      className="add-task-button"
                    >
                      + Add Another
                    </Button>
                  </div>
                )}
              </Space>
            ) : (
              <div style={{ padding: '4px 0', marginTop: 4 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ 
                    width: '100%', 
                    backgroundColor: '#F5F5F5', 
                    borderRadius: 4, 
                    padding: '8px 12px', 
                    fontSize: '12px', 
                    color: '#bfbfbf' 
                  }}>
                    Response
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {item.dataType === 'three_phase_voltage' && (
          <div className="task-options-container">
            <div className="three-phase-voltage-row">
              {THREE_PHASE_VOLTAGE_FIELDS.map((fieldLabel) => (
                <div key={fieldLabel} className="three-phase-voltage-field">
                  <span className="three-phase-voltage-label">{fieldLabel}</span>
                  <div className="three-phase-voltage-value">
                    <Input
                      type="number"
                      placeholder="Enter value"
                      size="small"
                      disabled
                      style={{ fontSize: '11px' }}
                    />
                    <Select
                      value="V"
                      size="small"
                      disabled
                      style={{ width: 56 }}
                      className="three-phase-voltage-unit"
                      options={[{ value: 'V', label: 'V' }]}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Email data type: choose email + schedule (project end, checklist end, stage end, custom date/time) */}
        {item.dataType === 'email' && (
          <div className="task-options-container task-options-container-email">
            {editMode ? (
              <Row gutter={12} align="middle">
                <Col flex="1 1 0" style={{ minWidth: 0 }}>
                  <Select
                    placeholder="Choose email"
                    allowClear
                    variant="filled"
                    className="task-options-container-select"
                    style={{ width: '100%', fontSize: '12px' }}
                    size="small"
                    value={item.emailChoice || undefined}
                    onChange={(value) => handleUpdateChecklistItem(stageId, subStageId, item.id, { emailChoice: value ?? undefined })}
                    options={[
                      { value: 'notification', label: 'Notification' },
                      { value: 'reminder', label: 'Reminder' },
                      { value: 'follow-up', label: 'Follow-up' }
                    ]}
                  />
                </Col>
                <Col flex="1 1 0" style={{ minWidth: 0 }}>
                  <Select
                    placeholder="Schedule"
                    variant="filled"
                    className="task-options-container-select"
                    style={{ width: '100%', fontSize: '12px' }}
                    size="small"
                    value={item.emailScheduleType ?? undefined}
                    onChange={(value) => handleUpdateChecklistItem(stageId, subStageId, item.id, { emailScheduleType: value ?? undefined })}
                    options={[
                      { value: 'project-end', label: 'Project end' },
                      { value: 'checklist-end', label: 'Checklist end' },
                      { value: 'stage-end', label: 'Stage end' },
                      { value: 'custom-date-time', label: 'Custom date and time' }
                    ]}
                  />
                </Col>
              </Row>
            ) : (
              <>
                <Input
                  type="email"
                  placeholder="User will enter an email"
                  variant="filled"
                  className="task-options-container-input"
                  style={{ fontSize: '12px' }}
                  disabled
                />
                {(item.emailChoice || item.emailScheduleType) && (
                  <div style={{ fontSize: '11px', color: 'rgba(0,0,0,0.45)', marginTop: 6 }}>
                    {item.emailChoice && <span>Email: {item.emailChoice}</span>}
                    {item.emailChoice && item.emailScheduleType && ' · '}
                    {item.emailScheduleType && (
                      <span>
                        Schedule: {item.emailScheduleType === 'project-end' ? 'Project end' : item.emailScheduleType === 'checklist-end' ? 'Checklist end' : item.emailScheduleType === 'stage-end' ? 'Stage end' : 'Custom date and time'}
                      </span>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}


        {/* Show checkbox options for checkbox data type */}
        {item.dataType === 'checkbox' && (
          <div className="task-options-container">
            {editMode ? (
              <Space direction="vertical" style={{ width: '100%' }} size={4}>
                {(item.options || ['']).map((option, optionIndex) => (
                  <div key={optionIndex} className="task-option-item">
                    <input type="checkbox" disabled className="task-option-indicator" />
                    <OptionInput
                      value={option}
                      optionIndex={optionIndex}
                      placeholder="Checkbox option text"
                      onSave={(newValue) => {
                        const newOptions = [...(item.options || [''])]
                        newOptions[optionIndex] = newValue
                        handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions })
                      }}
                    />
                    {(item.options || []).length > 1 && (
                      <Button
                        type="text"
                        danger
                        size="small"
                        icon={<FontAwesomeIcon icon={faTrash} />}
                        onClick={() => {
                          const newOptions = (item.options || []).filter((_, i) => i !== optionIndex)
                          handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions.length > 0 ? newOptions : [''] })
                        }}
                      />
                    )}
                  </div>
                ))}
                <Button
                  type="text"
                  onClick={() => {
                    const newOptions = [...(item.options || ['']), '']
                    handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions })
                  }}
                  className="add-option-button"
                >
                  + Add Item
                </Button>
              </Space>
            ) : (
              <div style={{ padding: '4px 0' }}>
                {(item.options || []).map((option, idx) => (
                  <div key={idx} style={{ fontSize: '12px', marginBottom: '4px' }}>
                    ☐ {option || 'Empty option'}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Show radio options for radio data type */}
        {item.dataType === 'radio' && (
          <div className="task-options-container">
            {editMode ? (
              <Space direction="vertical" style={{ width: '100%' }} size={4}>
                {(item.options || ['']).map((option, optionIndex) => (
                  <div key={optionIndex} className="task-option-item">
                    <input type="radio" disabled className="task-option-indicator" />
                    <OptionInput
                      value={option}
                      optionIndex={optionIndex}
                      placeholder="Option text"
                      onSave={(newValue) => {
                        const newOptions = [...(item.options || [''])]
                        newOptions[optionIndex] = newValue
                        handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions })
                      }}
                    />
                    {(item.options || []).length > 1 && (
                      <Button
                        type="text"
                        danger
                        size="small"
                        icon={<FontAwesomeIcon icon={faTrash} />}
                        onClick={() => {
                          const newOptions = (item.options || []).filter((_, i) => i !== optionIndex)
                          handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions.length > 0 ? newOptions : [''] })
                        }}
                      />
                    )}
                  </div>
                ))}
                <Button
                  type="text"
                  onClick={() => {
                    const newOptions = [...(item.options || ['']), '']
                    handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions })
                  }}
                  className="add-option-button"
                >
                  + Add Option
                </Button>
              </Space>
            ) : (
              <div style={{ padding: '4px 0' }}>
                {(item.options || []).map((option, idx) => (
                  <div key={idx} style={{ fontSize: '12px', marginBottom: '4px' }}>
                    ○ {option || 'Empty option'}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Show dropdown options for dropdown data type */}
        {item.dataType === 'dropdown' && (
          <div className="task-options-container">
            {editMode ? (
              <Space direction="vertical" style={{ width: '100%' }} size={4}>
                {(item.options || ['']).map((option, optionIndex) => (
                  <div key={optionIndex} className="task-option-item">
                    <OptionInput
                      value={option}
                      optionIndex={optionIndex}
                      placeholder="Option text"
                      onSave={(newValue) => {
                        const newOptions = [...(item.options || [''])]
                        newOptions[optionIndex] = newValue
                        handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions })
                      }}
                    />
                    {(item.options || []).length > 1 && (
                      <Button
                        type="text"
                        danger
                        size="small"
                        icon={<FontAwesomeIcon icon={faTrash} />}
                        onClick={() => {
                          const newOptions = (item.options || []).filter((_, i) => i !== optionIndex)
                          handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions.length > 0 ? newOptions : [''] })
                        }}
                      />
                    )}
                  </div>
                ))}
                <Button
                  type="text"
                  onClick={() => {
                    const newOptions = [...(item.options || ['']), '']
                    handleUpdateChecklistItem(stageId, subStageId, item.id, { options: newOptions })
                  }}
                  className="add-option-button"
                >
                  + Add Option
                </Button>
              </Space>
            ) : (
              <div style={{ padding: '4px 0' }}>
                <Select
                  placeholder="Select an option"
                  style={{ width: '100%', fontSize: '12px' }}
                  size="small"
                  disabled
                >
                  {(item.options || []).map((option, idx) => (
                    <Select.Option key={idx} value={option}>
                      {option || 'Empty option'}
                    </Select.Option>
                  ))}
                </Select>
              </div>
            )}
          </div>
        )}

        {/* Preview-only image upload button for image data type */}
        {item.dataType === 'image' && (
          <div className="task-options-container">
            <Button type="dashed" size="small" style={{ width: '100%' }} disabled>
              + Upload Image
            </Button>
          </div>
        )}
      </div>
    )
  }

  // Milestone state
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false)
  const [isEndDateModalOpen, setIsEndDateModalOpen] = useState(false)
  const [isStartRuleModalOpen, setIsStartRuleModalOpen] = useState(false)
  const [isStartReferenceModalOpen, setIsStartReferenceModalOpen] = useState(false)
  const [isCompletionTargetModalOpen, setIsCompletionTargetModalOpen] = useState(false)
  const [isMilestoneNameModalOpen, setIsMilestoneNameModalOpen] = useState(false)
  const [isChecklistMilestoneModalOpen, setIsChecklistMilestoneModalOpen] = useState(false)
  const [editingChecklistForMilestone, setEditingChecklistForMilestone] = useState<{ stageId: string; subStageId: string } | null>(null)
  const [selectedChecklistMilestoneId, setSelectedChecklistMilestoneId] = useState<string | null>(null)
  const [editingMilestone, setEditingMilestone] = useState<MilestoneItem | null>(null)
  const [milestoneNameInput, setMilestoneNameInput] = useState('')
  const [milestoneDateType, setMilestoneDateType] = useState<'start-date' | 'signature-date' | 'checklist-start-date' | 'milestone-start-date' | 'milestone-end-date'>('signature-date')
  const [milestoneStartDateSource, setMilestoneStartDateSource] = useState<'actual' | 'planned'>('actual')
  const [milestoneReferenceDateType, setMilestoneReferenceDateType] = useState<'signature' | 'start-date' | 'end-date' | 'milestone-start-date' | 'milestone-end-date' | 'checklist-start-date' | 'checklist-end-date' | 'stage-start-date' | 'stage-end-date'>('signature')
  const [milestoneReferenceDateSource, setMilestoneReferenceDateSource] = useState<'actual' | 'planned' | null>(null)
  const [milestoneReferenceChecklistId, setMilestoneReferenceChecklistId] = useState<string | null>(null)
  const [milestoneReferenceStageKey, setMilestoneReferenceStageKey] = useState<ProjectStage | null>(null)
  const [milestoneReferenceMilestoneId, setMilestoneReferenceMilestoneId] = useState<string | null>(null)
  const [milestoneOffsetDirection, setMilestoneOffsetDirection] = useState<'after' | 'before' | null>('after')
  const [milestoneOffsetDays, setMilestoneOffsetDays] = useState<number | null>(150)
  const [milestoneEndRuleDirection, setMilestoneEndRuleDirection] = useState<'after' | 'before' | null>('after')
  const [milestoneEndRuleDays, setMilestoneEndRuleDays] = useState<number | null>(150)
  const [milestoneEndRuleUnit, setMilestoneEndRuleUnit] = useState<'days' | 'weeks' | 'months'>('days')
  const [milestoneEndDateMode, setMilestoneEndDateMode] = useState<'duration' | 'date-reference'>('duration')
  const [milestoneEndReferenceDateType, setMilestoneEndReferenceDateType] = useState<'signature' | 'start-date' | 'end-date' | 'milestone-start-date' | 'milestone-end-date' | 'checklist-start-date' | 'checklist-end-date' | 'stage-start-date' | 'stage-end-date'>('start-date')
  const [milestoneEndReferenceDateSource, setMilestoneEndReferenceDateSource] = useState<'actual' | 'planned' | null>('actual')
  const [milestoneEndReferenceChecklistId, setMilestoneEndReferenceChecklistId] = useState<string | null>(null)
  const [milestoneEndReferenceStageKey, setMilestoneEndReferenceStageKey] = useState<ProjectStage | null>(null)
  const [milestoneEndReferenceMilestoneId, setMilestoneEndReferenceMilestoneId] = useState<string | null>(null)
  const [milestoneEndMode] = useState<'duration' | 'completion'>('duration')
  const [milestoneLinkedStageKeys, setMilestoneLinkedStageKeys] = useState<ProjectStage[]>([])
  const [milestoneLinkedChecklistIds, setMilestoneLinkedChecklistIds] = useState<string[]>([])
  const [completionTargetType, setCompletionTargetType] = useState<'checklist' | 'stage' | 'project'>('stage')
  const [completionTrigger, setCompletionTrigger] = useState<'start-date' | 'end-date'>('end-date')

  const handleSaveMilestone = () => {
    const name = milestoneNameInput.trim()
    if (!name) {
      message.error('Please enter a milestone name')
      return
    }

    const offsetDirectionToSave =
      milestoneEndMode === 'duration' ? milestoneOffsetDirection || undefined : undefined
    const offsetDaysToSave =
      milestoneEndMode === 'duration' ? milestoneOffsetDays || undefined : undefined

    if (editingMilestone) {
      setMilestones(prev =>
        prev.map(m =>
          m.id === editingMilestone.id
            ? {
              ...m,
              name,
              dateType: milestoneDateType,
              startDateSource: milestoneDateType === 'start-date' ? milestoneStartDateSource : undefined,
              offsetDirection: offsetDirectionToSave,
              offsetDays: offsetDaysToSave,
              linkedStageKeys: milestoneLinkedStageKeys.length ? milestoneLinkedStageKeys : undefined,
              linkedChecklistItemIds: milestoneLinkedChecklistIds.length ? milestoneLinkedChecklistIds : undefined,
              completionTargetType,
              completionTrigger
            }
            : m
        )
      )
    } else {
      setMilestones(prev => [
        ...prev,
        {
          id: `milestone_${Date.now()}`,
          name,
          dateType: milestoneDateType,
          startDateSource: milestoneDateType === 'start-date' ? milestoneStartDateSource : undefined,
          offsetDirection: offsetDirectionToSave,
          offsetDays: offsetDaysToSave,
          linkedStageKeys: milestoneLinkedStageKeys.length ? milestoneLinkedStageKeys : undefined,
          linkedChecklistItemIds: milestoneLinkedChecklistIds.length ? milestoneLinkedChecklistIds : undefined,
          completionTargetType,
          completionTrigger
        }
      ])
    }

    setIsMilestoneModalOpen(false)
    setEditingMilestone(null)
    setMilestoneNameInput('')
    setMilestoneDateType('start-date')
    setMilestoneStartDateSource('actual')
    setMilestoneOffsetDirection(null)
    setMilestoneOffsetDays(null)
    setMilestoneLinkedStageKeys([])
    setMilestoneLinkedChecklistIds([])
  }



  const handleChecklistDragStart = (event: DragStartEvent) => {
    const activeId = event.active.id as string
    // Check if it's a task/item (contains -item-)
    if (activeId.includes('-item-')) {
      setActiveTaskId(activeId)
    } else {
      setActiveChecklistId(activeId)
      // Collapse all checklists when dragging starts
      setExpandedChecklists([])
    }
  }

  const handleChecklistDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    const activeId = active.id as string

    // Handle task/item drag
    if (activeId.includes('-item-')) {
      handleTaskDragEnd(event)
      return
    }

    setActiveChecklistId(null)

    if (!over) return

    const overId = over.id as string

    // Check if dragging over a stage (stage ID directly)
    const overStage = stages.find(s => s.id === overId)
    if (overStage) {
      // Parse active checklist ID
      const activeParts = activeId.split('-checklist-')
      if (activeParts.length === 2) {
        const sourceStageId = activeParts[0]
        const checklistId = activeParts[1]

        const sourceStage = stages.find(s => s.id === sourceStageId)
        const checklist = sourceStage?.subStages.find(s => s.id === checklistId)

        if (checklist && sourceStageId !== overStage.id) {
          // Moving between stages - add to end of target stage
          setStages(prev =>
            prev.map(stage => {
              if (stage.id === sourceStageId) {
                return {
                  ...stage,
                  subStages: stage.subStages.filter(sub => sub.id !== checklistId)
                }
              }
              if (stage.id === overStage.id) {
                return {
                  ...stage,
                  subStages: [...stage.subStages, checklist]
                }
              }
              return stage
            })
          )
          return
        }
      }
    }

    // Parse checklist ID format: "stageId-checklistId"
    const parseChecklistId = (id: string) => {
      const parts = id.split('-checklist-')
      return { stageId: parts[0], checklistId: parts[1] || id }
    }

    const activeParsed = parseChecklistId(activeId)
    const overParsed = parseChecklistId(overId)

    // Find the checklist being dragged
    const activeStage = stages.find(s => s.id === activeParsed.stageId)
    const activeChecklist = activeStage?.subStages.find(s => s.id === activeParsed.checklistId)

    if (!activeChecklist) return

    // Moving within the same stage
    if (activeParsed.stageId === overParsed.stageId) {
      const stage = stages.find(s => s.id === activeParsed.stageId)
      if (!stage) return

      const oldIndex = stage.subStages.findIndex(sub => sub.id === activeParsed.checklistId)
      const newIndex = stage.subStages.findIndex(sub => sub.id === overParsed.checklistId)

      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        setStages(prev =>
          prev.map(s =>
            s.id === activeParsed.stageId
              ? {
                ...s,
                subStages: arrayMove(s.subStages, oldIndex, newIndex)
              }
              : s
          )
        )
      }
    } else {
      // Moving between different stages
      const sourceStage = stages.find(s => s.id === activeParsed.stageId)
      const targetStage = stages.find(s => s.id === overParsed.stageId)

      if (sourceStage && targetStage) {
        const targetIndex = targetStage.subStages.findIndex(sub => sub.id === overParsed.checklistId)

        setStages(prev =>
          prev.map(stage => {
            if (stage.id === activeParsed.stageId) {
              // Remove from source
              return {
                ...stage,
                subStages: stage.subStages.filter(sub => sub.id !== activeParsed.checklistId)
              }
            }
            if (stage.id === overParsed.stageId) {
              // Insert into target at the position of the over item
              const newSubStages = [...stage.subStages]
              const insertIndex = targetIndex >= 0 ? targetIndex : stage.subStages.length
              newSubStages.splice(insertIndex, 0, activeChecklist)
              return {
                ...stage,
                subStages: newSubStages
              }
            }
            return stage
          })
        )
      }
    }
  }

  // Handle task/item drag end
  const handleTaskDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveTaskId(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    // Parse task ID format: "stageId-checklistId-itemId"
    const parseTaskId = (id: string) => {
      if (id.includes('-item-')) {
        const parts = id.split('-item-')
        const stageChecklistParts = parts[0].split('-checklist-')
        return {
          stageId: stageChecklistParts[0],
          checklistId: stageChecklistParts[1],
          itemId: parts[1]
        }
      }
      return null
    }

    const activeParsed = parseTaskId(activeId)
    if (!activeParsed) return

    // Find the task being dragged
    const sourceStage = stages.find(s => s.id === activeParsed.stageId)
    const sourceChecklist = sourceStage?.subStages.find(s => s.id === activeParsed.checklistId)
    const sourceTask = sourceChecklist?.items.find(i => i.id === activeParsed.itemId)

    if (!sourceTask || !sourceStage || !sourceChecklist) return

    // Check if dropping on a stage (create new checklist)
    const overStage = stages.find(s => s.id === overId)
    if (overStage && overStage.id !== activeParsed.stageId) {
      // Create a new checklist in the target stage with this task
      const newChecklist: SubStage = {
        id: `substage_${Date.now()}`,
        title: 'New Checklist',
        items: [sourceTask],
        dateRange: null as [Dayjs | null, Dayjs | null] | null,
        assignees: [],
        approvers: []
      }

      setStages(prev =>
        prev.map(stage => {
          if (stage.id === activeParsed.stageId) {
            // Remove task from source checklist
            return {
              ...stage,
              subStages: stage.subStages.map(sub =>
                sub.id === activeParsed.checklistId
                  ? {
                    ...sub,
                    items: sub.items.filter(item => item.id !== activeParsed.itemId)
                  }
                  : sub
              )
            }
          }
          if (stage.id === overStage.id) {
            // Add new checklist to target stage
            return {
              ...stage,
              subStages: [...stage.subStages, newChecklist]
            }
          }
          return stage
        })
      )
      return
    }

    // Check if dropping on a checklist
    const overParsed = parseTaskId(overId)
    if (overParsed) {
      // Moving to another checklist
      const targetStage = stages.find(s => s.id === overParsed.stageId)
      const targetChecklist = targetStage?.subStages.find(s => s.id === overParsed.checklistId)

      if (targetChecklist) {
        // Find target task index
        const targetTaskIndex = targetChecklist.items.findIndex(i => i.id === overParsed.itemId)

        setStages(prev =>
          prev.map(stage => {
            if (stage.id === activeParsed.stageId && stage.id === overParsed.stageId) {
              // Same stage - reorder within or between checklists
              return {
                ...stage,
                subStages: stage.subStages.map(sub => {
                  if (sub.id === activeParsed.checklistId && sub.id === overParsed.checklistId) {
                    // Same checklist - reorder items
                    const oldIndex = sub.items.findIndex(i => i.id === activeParsed.itemId)
                    const newIndex = targetTaskIndex >= 0 ? targetTaskIndex : sub.items.length - 1
                    if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
                      return {
                        ...sub,
                        items: arrayMove(sub.items, oldIndex, newIndex)
                      }
                    }
                    return sub
                  }
                  if (sub.id === activeParsed.checklistId) {
                    // Remove from source checklist
                    return {
                      ...sub,
                      items: sub.items.filter(item => item.id !== activeParsed.itemId)
                    }
                  }
                  if (sub.id === overParsed.checklistId) {
                    // Add to target checklist
                    const insertIndex = targetTaskIndex >= 0 ? targetTaskIndex : sub.items.length
                    const newItems = [...sub.items]
                    newItems.splice(insertIndex, 0, sourceTask)
                    return {
                      ...sub,
                      items: newItems
                    }
                  }
                  return sub
                })
              }
            } else if (stage.id === activeParsed.stageId) {
              // Remove from source
              return {
                ...stage,
                subStages: stage.subStages.map(sub =>
                  sub.id === activeParsed.checklistId
                    ? {
                      ...sub,
                      items: sub.items.filter(item => item.id !== activeParsed.itemId)
                    }
                    : sub
                )
              }
            } else if (stage.id === overParsed.stageId) {
              // Add to target
              return {
                ...stage,
                subStages: stage.subStages.map(sub => {
                  if (sub.id === overParsed.checklistId) {
                    const insertIndex = targetTaskIndex >= 0 ? targetTaskIndex : sub.items.length
                    const newItems = [...sub.items]
                    newItems.splice(insertIndex, 0, sourceTask)
                    return {
                      ...sub,
                      items: newItems
                    }
                  }
                  return sub
                })
              }
            }
            return stage
          })
        )
        return
      }
    }

    // Check if dropping on a checklist (by checklist ID)
    const checklistParts = overId.split('-checklist-')
    if (checklistParts.length === 2) {
      const targetStageId = checklistParts[0]
      const targetChecklistId = checklistParts[1]

      setStages(prev => prev.map(stage => {
        if (stage.id === activeParsed.stageId && stage.id === targetStageId) {
          // Same stage - move between checklists
          return {
            ...stage,
            subStages: stage.subStages.map(sub => {
              if (sub.id === activeParsed.checklistId) {
                return {
                  ...sub,
                  items: sub.items.filter(item => item.id !== activeParsed.itemId)
                }
              }
              if (sub.id === targetChecklistId) {
                return {
                  ...sub,
                  items: [...sub.items, sourceTask]
                }
              }
              return sub
            })
          }
        } else if (stage.id === activeParsed.stageId) {
          // Remove from source stage
          return {
            ...stage,
            subStages: stage.subStages.map(sub =>
              sub.id === activeParsed.checklistId
                ? { ...sub, items: sub.items.filter(item => item.id !== activeParsed.itemId) }
                : sub
            )
          }
        } else if (stage.id === targetStageId) {
          // Add to target stage
          return {
            ...stage,
            subStages: stage.subStages.map(sub =>
              sub.id === targetChecklistId
                ? { ...sub, items: [...sub.items, sourceTask] }
                : sub
            )
          }
        }
        return stage
      }))
      return
    }
  }

  // Droppable Stage Content Component
  const DroppableStageContent: React.FC<{
    stageId: string
    children: React.ReactNode
  }> = ({ stageId, children }) => {
    const { setNodeRef, isOver } = useDroppable({
      id: stageId,
    })

    return (
      <div
        ref={setNodeRef}
        style={{
          minHeight: isOver ? '50px' : 'auto',
          backgroundColor: isOver ? 'rgba(226, 49, 81, 0.05)' : 'transparent',
          borderRadius: '6px',
          transition: 'background-color 0.2s'
        }}
      >
        {children}
      </div>
    )
  }

  // Calculate all tasks for dependencies
  const allTasks = useMemo(() => {
    const tasks: Array<{ id: string, text: string, index: number }> = [];
    let taskIdx = 2; // Start from 2 as Project is 1
    stages.forEach(stage => {
      stage.subStages.forEach(sub => {
        tasks.push({
          id: sub.id,
          text: sub.title || 'Untitled checklist',
          index: taskIdx++
        });
      });
    });
    return tasks;
  }, [stages]);

  // Memoize the toggle expand handler to prevent unnecessary re-renders
  const handleToggleExpand = useCallback((checklistId: string, expanded: boolean) => {
    if (expanded) {
      setExpandedChecklists(prev => [...prev.filter(id => id !== checklistId), checklistId])
    } else {
      setExpandedChecklists(prev => prev.filter(id => id !== checklistId))
    }
  }, [])

  // Toggle expand/collapse all stages and checklists
  const handleToggleExpandCollapseAll = useCallback(() => {
    const allChecklistIds = stages.flatMap(stage =>
      stage.subStages.map(subStage => subStage.id)
    )
    const allStageIds = stages.filter(stage => !stage.notApplicable).map(stage => stage.id)

    const allChecklistsExpanded = allChecklistIds.length > 0 &&
      allChecklistIds.every(id => expandedChecklists.includes(id))
    const allStagesExpanded = allStageIds.length > 0 &&
      allStageIds.every(id => expandedStages.includes(id))
    const allExpanded = allChecklistsExpanded && allStagesExpanded

    if (allExpanded) {
      // Collapse all stages and checklists
      setExpandedChecklists([])
      setExpandedStages([])
    } else {
      // Expand all stages and checklists
      setExpandedChecklists(allChecklistIds)
      setExpandedStages(allStageIds)
    }
  }, [stages, expandedChecklists, expandedStages])

  // Check if all checklists and stages are expanded
  const areAllExpanded = useMemo(() => {
    const allChecklistIds = stages.flatMap(stage =>
      stage.subStages.map(subStage => subStage.id)
    )
    const allStageIds = stages.filter(stage => !stage.notApplicable).map(stage => stage.id)
    const allChecklistsExpanded = allChecklistIds.length > 0 &&
      allChecklistIds.every(id => expandedChecklists.includes(id))
    const allStagesExpanded = allStageIds.length > 0 &&
      allStageIds.every(id => expandedStages.includes(id))
    return allChecklistsExpanded && allStagesExpanded
  }, [stages, expandedChecklists, expandedStages])

  const renderProjectTemplateContent = () => {
    // Collect all checklist IDs for the sortable context
    const allChecklistIds = stages.flatMap(stage =>
      stage.subStages.map(sub => `${stage.id}-checklist-${sub.id}`)
    )
    // Collect all task/item IDs for the sortable context
    const allTaskIds = stages.flatMap(stage =>
      stage.subStages.flatMap(sub =>
        sub.items.map(item => `${stage.id}-checklist-${sub.id}-item-${item.id}`)
      )
    )
    const allStageIds = stages.map(s => s.id)

    return (
      <DndContext
        sensors={isEditMode ? sensors : []}
        collisionDetection={closestCenter}
        onDragStart={isEditMode ? handleChecklistDragStart : undefined}
        onDragEnd={isEditMode ? handleChecklistDragEnd : undefined}
      >
        <SortableContext
          items={[...allStageIds, ...allChecklistIds, ...allTaskIds]}
          strategy={verticalListSortingStrategy}
        >
          {/* Warning banner for no KPI/Milestone linked */}
          {isEditMode && (() => {
            const hasLinkedMilestones = stages.some(stage =>
              stage.subStages.some(sub => sub.linkedMilestoneId)
            )
            const hasLinkedKPIs = kpiTargets.length > 0

            if (!hasLinkedMilestones && !hasLinkedKPIs) {
              return (
                <Alert
                  message="Pending: No milestone / KPI is linked to the template"
                  type="warning"
                  showIcon
                  style={{ marginBottom: 16 }}
                />
              )
            }
            return null
          })()}

          {/* Warning banner for rules configured but no project start date used */}
          {isEditMode && (() => {
            // Check if any checklist has rules configured (start date type, end date type, or dependencies)
            const hasAnyRulesConfigured = stages.some(stage =>
              stage.subStages.some(sub =>
                sub.startDateType || sub.endDateType || (sub.dependencies && sub.dependencies.length > 0)
              )
            )

            // Check if any checklist uses project start date
            const hasProjectStartDateUsed = stages.some(stage =>
              stage.subStages.some(sub => sub.startDateType === 'project-date')
            )

            if (hasAnyRulesConfigured && !hasProjectStartDateUsed) {
              return (
                <Alert
                  message="Pending: At least one checklist should be linked with project start date when rules for checklist is configured"
                  type="warning"
                  showIcon
                  style={{ marginBottom: 16 }}
                />
              )
            }
            return null
          })()}

          {/* Warning banner for unlinked milestones */}
          {milestones.length > 0 && (() => {
            const unlinkedMilestones = milestones.filter(milestone => {
              const hasLinkedChecklist = stages.some(stage =>
                stage.subStages.some(sub => sub.linkedMilestoneId === milestone.id)
              )
              return !hasLinkedChecklist
            })

            // Check if user has started configuring checklists (i.e., has added any checklists)
            const hasAnyChecklists = stages.some(stage => stage.subStages.length > 0)

            // Show warning validation when user has started configuring checklists ("Once user starts to enter to configure the checklists")
            // and there are still unlinked milestones
            if (unlinkedMilestones.length > 0 && hasAnyChecklists) {
              return (
                <Alert
                  message="Pending: All milestone is not linked with checklist"
                  type="warning"
                  showIcon
                  style={{ marginBottom: 16 }}
                />
              )
            }
            return null
          })()}

          {/* KPI Target Definition and Milestone Definition Section - Accordion */}
          {true && (
            <Collapse
              ghost
              className="template-stages-collapse"
              expandIconPosition="end"
              expandIcon={({ isActive }) => (
                <FontAwesomeIcon
                  icon={faCaretDown}
                  style={{
                    transform: isActive ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s'
                  }}
                />
              )}
              style={{ marginBottom: 16 }}
            >
              <Panel
                key="kpi-milestone-definition"
                header={
                  <Title level={4} className="stage-title" style={{ margin: 0, color: '#262626' }}>
                    KPI Target Definition & Milestone Definition
                  </Title>
                }
                className="template-stage-panel"
              >


                <div style={{ border: '1px solid rgba(0, 0, 0, 0.06)', borderRadius: '4px', overflow: 'hidden', width: '100%' }}>
                  <Table
                    dataSource={kpiTargets.map((kpi, index) => {
                      const masterKpi = KPI_MASTER_DATA[kpi.id as keyof typeof KPI_MASTER_DATA];
                      return {
                        key: kpi.id,
                        id: kpi.id,
                        name: kpi.name,
                        type: 'kpi',
                        targetDays: kpi.targetDays,
                        index: index + 1,
                        original: kpi,
                        children: [
                          {
                            key: `${kpi.id}-start`,
                            id: `${kpi.id}-start`,
                            name: masterKpi?.startMilestoneName || 'Start Milestone',
                            type: 'start',
                            parentId: kpi.id,
                            original: kpi
                          },
                          {
                            key: `${kpi.id}-end`,
                            id: `${kpi.id}-end`,
                            name: masterKpi?.endMilestoneName || 'End Milestone',
                            type: 'end',
                            parentId: kpi.id,
                            original: kpi
                          }
                        ]
                      };
                    })}
                    rowKey="key"
                    pagination={false}
                    size="small"
                    bordered={false}
                    defaultExpandAllRows={true}
                    indentSize={24}
                    tableLayout="fixed"

                    columns={[
                      {
                        title: '#',
                        key: 'sno',
                        width: 50,
                        render: (_: any, record: any) => {
                          if (record.type === 'kpi') {
                            return <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>{record.index}</Text>;
                          }
                          return null;
                        }
                      },
                      {
                        title: 'KPI Name',
                        key: 'name',
                        dataIndex: 'name',
                        width: 190,
                        render: (text: string, record: any) => {
                          if (record.type === 'kpi') {
                            return <Text strong>{text}</Text>
                          }
                          return null;
                        }
                      },
                      {
                        title: 'Milestones',
                        key: 'milestones',
                        width: 220,
                        render: (_: any, record: any) => {
                          if (record.type === 'start' || record.type === 'end') {
                            const prefix = record.type === 'start' ? 'Start - ' : 'End - ';
                            return <Text type="secondary" style={{ paddingLeft: 8 }}>{prefix}{record.name}</Text>;
                          }
                          return null;
                        }
                      },
                      {
                        title: 'Reference Type',
                        key: 'referenceType',
                        width: 170,
                        render: (_: any, record: any) => {
                          if (record.type === 'kpi') return null

                          const rowType = record.type as KpiDefinitionRowType
                          const kpi = record.original as KPITargetItem
                          const referenceMode = getKpiReferenceMode(kpi, rowType)

                          if (!isEditMode) {
                            return (
                              <Text style={{ fontSize: 13 }}>
                                {referenceMode === 'checklist' ? 'Checklist' : 'Date'}
                              </Text>
                            )
                          }

                          return (
                            <Radio.Group
                              size="small"
                              value={referenceMode}
                              onChange={event =>
                                updateKpiReferenceMode(
                                  kpi.id,
                                  rowType,
                                  event.target.value as KpiReferenceMode
                                )
                              }
                              style={{ display: 'flex', width: '100%' }}
                            >
                              <Radio.Button value="checklist" style={{ flex: 1, textAlign: 'center' }}>
                                Checklist
                              </Radio.Button>
                              <Radio.Button value="date" style={{ flex: 1, textAlign: 'center' }}>
                                Date
                              </Radio.Button>
                            </Radio.Group>
                          )
                        }
                      },
                      {
                        title: 'Reference Value',
                        key: 'referenceValue',
                        width: 220,
                        render: (_: any, record: any) => {
                          if (record.type === 'kpi') return null

                          const rowType = record.type as KpiDefinitionRowType
                          const kpi = record.original as KPITargetItem
                          const referenceMode = getKpiReferenceMode(kpi, rowType)
                          const checklistValue = getKpiChecklistValue(kpi, rowType)
                          const dateValue = getKpiDateReferenceValue(kpi, rowType)
                          const referenceLabel = getKpiReferenceLabel(kpi, rowType)

                          if (!isEditMode) {
                            return referenceLabel
                              ? <Text style={{ fontSize: 13 }}>{referenceLabel}</Text>
                              : <Text type="secondary">-</Text>
                          }

                          if (referenceMode === 'checklist') {
                            return (
                              <Select
                                placeholder="Select checklist"
                                value={checklistValue}
                                onChange={value =>
                                  updateKpiChecklistReference(
                                    kpi.id,
                                    rowType,
                                    value || undefined
                                  )
                                }
                                style={{ width: '100%' }}
                                size="small"
                                allowClear
                                showSearch
                                filterOption={(input, option) =>
                                  String(option?.label ?? '')
                                    .toLowerCase()
                                    .includes(input.toLowerCase())
                                }
                              >
                                {checklistReferenceOptions.map(option => (
                                  <Select.Option
                                    key={option.id}
                                    value={option.id}
                                    label={option.label}
                                  >
                                    {option.label}
                                  </Select.Option>
                                ))}
                              </Select>
                            )
                          }

                          return (
                            <Select
                              placeholder="Select date"
                              value={dateValue}
                              onChange={value =>
                                updateKpiDateReference(
                                  kpi.id,
                                  rowType,
                                  value as KpiDateReferenceType
                                )
                              }
                              style={{ width: '100%' }}
                              size="small"
                              showSearch
                              optionFilterProp="label"
                            >
                              {KPI_DATE_REFERENCE_OPTIONS.map(option => (
                                <Select.Option
                                  key={option.value}
                                  value={option.value}
                                  label={option.label}
                                >
                                  {option.label}
                                </Select.Option>
                              ))}
                              {dateFieldReferenceOptions.map(option => (
                                <Select.Option
                                  key={option.id}
                                  value={getCustomDateReferenceValue(option.id)}
                                  label={option.label}
                                >
                                  {option.label}
                                </Select.Option>
                              ))}
                            </Select>
                          )
                        }
                      },
                      {
                        title: 'Target Days',
                        key: 'targetDays',
                        width: 120,
                        render: (_: any, record: any) => {
                          if (record.type === 'kpi') {
                            // Calculate expected target days logic
                            const kpi = record.original;
                            let cumulativeDays = 0;
                            const checklistEndDays = new Map<string, number>();

                            stages.forEach(stage => {
                              stage.subStages.forEach(sub => {
                                const duration = sub.endDateDays || 0;
                                cumulativeDays += duration;
                                checklistEndDays.set(sub.id, cumulativeDays);
                              })
                            });

                            const projectTotalDays = cumulativeDays;
                            const startDay = getKpiReferenceDay(kpi, 'start', checklistEndDays, projectTotalDays)
                            const endDay = getKpiReferenceDay(kpi, 'end', checklistEndDays, projectTotalDays)

                            const calculatedDays = Math.max(0, endDay - startDay);
                            const isModified = record.targetDays !== calculatedDays;

                            if (isEditMode) {
                              return (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <InputNumber
                                    min={0}
                                    value={record.targetDays}
                                    onChange={(val) => {
                                      setKpiTargets(prev =>
                                        prev.map(k => k.id === record.id ? { ...k, targetDays: typeof val === 'number' ? val : undefined } : k)
                                      )
                                    }}
                                    size="small"
                                    style={{ width: '100%', backgroundColor: '#FAFAFA', border: '1px solid #D9D9D9', borderRadius: '4px' }}
                                  />
                                  {isModified && (
                                    <Tooltip title={`Reset to calculated: ${calculatedDays} days`}>
                                      <Button
                                        type="text"
                                        size="small"
                                        onClick={() => {
                                          setKpiTargets(prev => prev.map(k => k.id === record.id ? { ...k, targetDays: calculatedDays } : k))
                                        }}
                                        style={{ padding: 0, minWidth: 24, height: 24, color: '#8c8c8c' }}
                                      >
                                        <FontAwesomeIcon icon={faRotateLeft} />
                                      </Button>
                                    </Tooltip>
                                  )}
                                </div>
                              );
                            } else {
                              return (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <Text>{record.targetDays ?? '-'}</Text>
                                  {isModified && (
                                    <Tooltip title={`Default calculation: ${calculatedDays} days`}>
                                      <FontAwesomeIcon icon={faRotateLeft} style={{ fontSize: 10, color: '#bfbfbf' }} />
                                    </Tooltip>
                                  )}
                                </div>
                              );
                            }
                          }
                          return null
                        }
                      },
                    ]}
                    expandable={{
                      expandIconColumnIndex: 0,
                      expandIcon: ({ expanded, onExpand, record }) => {
                        // Only show icon if there are children (implicit in antd table tree data, but good to be safe)
                        // In this case, KPIs always have children (Start/End milestones)
                        if (!record.children || record.children.length === 0) return null;

                        return (
                          <FontAwesomeIcon
                            icon={expanded ? faCaretDown : faCaretRight}
                            onClick={e => onExpand(record, e as any)}
                            style={{
                              cursor: 'pointer',
                              fontSize: '12px',
                              marginRight: 8,
                              width: 12,
                              transition: 'transform 0.3s'
                            }}
                          />
                        );
                      }
                    }}
                  />
                  {isEditMode && (
                    <div style={{ padding: '12px 16px', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #f0f0f0' }}>
                      <Button
                        type="primary"
                        onClick={() => {
                          let cumulativeDays = 0
                          const checklistEndDays = new Map<string, number>()

                          stages.forEach(stage => {
                            stage.subStages.forEach(sub => {
                              const duration = sub.endDateDays || 0
                              cumulativeDays += duration
                              checklistEndDays.set(sub.id, cumulativeDays)
                            })
                          })

                          const projectTotalDays = cumulativeDays

                          setKpiTargets(prev => prev.map(kpi => {
                            const startDay = getKpiReferenceDay(kpi, 'start', checklistEndDays, projectTotalDays)
                            const endDay = getKpiReferenceDay(kpi, 'end', checklistEndDays, projectTotalDays)
                            const newTarget = Math.max(0, endDay - startDay)
                            return { ...kpi, targetDays: newTarget }
                          }))
                          message.success('Target days calculated successfully')
                        }}
                      >
                        Calculate Target Days
                      </Button>
                    </div>
                  )}
                </div>
              </Panel>
            </Collapse>
          )}
          {(() => {            const renderStage = (stage: Stage) => {
              const stageColor = getStageColor(stage.stageKey)
              return (
                <Panel
                  key={stage.id}
                  id={stage.id}
                  className={`template-stage-panel stage-${stage.stageKey} ${stage.notApplicable ? 'stage-not-applicable' : ''}`}
                  style={{
                    '--stage-color': stage.notApplicable ? '#8c8c8c' : stageColor,
                    opacity: stage.notApplicable ? 0.7 : 1,
                    transition: 'all 0.3s ease'
                  } as React.CSSProperties}
                  header={
                    <div className="stage-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <Title level={4} className="stage-title" style={{ color: stage.notApplicable ? '#8c8c8c' : stageColor, margin: 0 }}>
                        {stage.stageLabel}
                      </Title>
                      <Space size="small">
                        <Tooltip title={stage.notApplicable ? "Mark as applicable" : "Mark as not applicable"}>
                          <Button
                            type="text"
                            icon={<FontAwesomeIcon icon={stage.notApplicable ? faCircleCheck : faBan} />}
                            onClick={(e) => {
                              e.stopPropagation();
                              const newNotApplicable = !stage.notApplicable;
                              setStages(prevStages => prevStages.map(s => s.id === stage.id ? { ...s, notApplicable: newNotApplicable } : s));
                              if (newNotApplicable) {
                                setExpandedStages(prev => prev.filter(key => key !== stage.id));
                              } else {
                                setExpandedStages(prev => Array.from(new Set([...prev, stage.id])));
                              }
                            }}
                            size="small"
                            style={{
                              color: stage.notApplicable ? '#1890ff' : '#E23151',
                              marginLeft: '8px'
                            }}
                          />
                        </Tooltip>
                      </Space>
                    </div>
                  }
                >
                  <DroppableStageContent stageId={stage.id}>
                    <div style={{ '--stage-color': stageColor } as React.CSSProperties}>
                      {stage.subStages.length === 0 && (
                        <div className="empty-stage-message">
                          No checklists yet. Click "Add Checklist" below to create a new checklist.
                        </div>
                      )}
                      <SortableContext
                        items={stage.subStages.map(sub => `${stage.id}-checklist-${sub.id}`)}
                        strategy={verticalListSortingStrategy}
                      >
                        {stage.subStages.map((subStage) => (
                          <div key={subStage.id} id={`checklist-${subStage.id}`}>
                            <SortableChecklistItem
                              stageId={stage.id}
                              subStage={subStage}
                              onUpdateSubStage={handleUpdateSubStage}
                              onAddChecklistItem={handleAddChecklistItem}
                              onDeleteSubStage={handleDeleteSubStage}
                              onDuplicateSubStage={handleDuplicateSubStage}
                              renderChecklistItem={renderChecklistItem}
                              isExpanded={expandedChecklists.includes(subStage.id)}
                              onToggleExpand={handleToggleExpand}
                              isEditMode={isEditMode}
                              milestones={milestones}
                              allTasks={allTasks}
                              setEditingChecklistForMilestone={setEditingChecklistForMilestone}
                              setSelectedChecklistMilestoneId={setSelectedChecklistMilestoneId}
                              setIsChecklistMilestoneModalOpen={setIsChecklistMilestoneModalOpen}
                              hasDurationError={checklistsWithDurationError.has(subStage.id)}
                            />
                          </div>
                        ))}
                      </SortableContext>

                      {isEditMode && (
                        <div style={{ marginTop: 8 }}>
                          <Button
                            type="dashed"
                            block
                            icon={<FontAwesomeIcon icon={faPlus} />}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleAddSubStage(stage.id)
                            }}
                            className="add-checklist-button"
                          >
                            Add Checklist
                          </Button>
                        </div>
                      )}
                    </div>
                  </DroppableStageContent>
                </Panel>
              )
            }

            return (
              <Collapse
                activeKey={expandedStages}
                onChange={(keys) => {
                  if (Array.isArray(keys)) {
                    setExpandedStages(keys as string[])
                  } else {
                    setExpandedStages(keys ? [keys as string] : [])
                  }
                }}
                ghost
                className="template-stages-collapse"
                expandIconPosition="end"
                expandIcon={({ isActive }) => (
                  <FontAwesomeIcon
                    icon={faCaretDown}
                    style={{
                      transform: isActive ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.3s'
                    }}
                  />
                )}
              >
                {stages.map(renderStage)}
              </Collapse>
            )
          })()}
        </SortableContext>
        <DragOverlay>
          {activeChecklistId ? (() => {
            // Parse checklist ID to find the checklist
            const parts = activeChecklistId.split('-checklist-')
            if (parts.length === 2) {
              const stageId = parts[0]
              const checklistId = parts[1]
              const stage = stages.find(s => s.id === stageId)
              const checklist = stage?.subStages.find(s => s.id === checklistId)
              const checklistName = checklist?.title || 'Untitled checklist'

              return <DragPreview title={checklistName} />
            }
            return null
          })() : activeTaskId ? (() => {
            // Parse task ID to find the task
            const parts = activeTaskId.split('-item-')
            if (parts.length === 2) {
              const stageChecklistParts = parts[0].split('-checklist-')
              if (stageChecklistParts.length === 2) {
                const stageId = stageChecklistParts[0]
                const checklistId = stageChecklistParts[1]
                const itemId = parts[1]
                const stage = stages.find(s => s.id === stageId)
                const checklist = stage?.subStages.find(s => s.id === checklistId)
                const task = checklist?.items.find(i => i.id === itemId)
                const taskName = task?.description || 'Untitled task'

                return <DragPreview title={taskName} />
              }
            }
            return null
          })() : null}
        </DragOverlay>
      </DndContext>
    )
  }




  const renderMilestoneTemplateContent = () => {
    // 1. Data Transformation for Template (Baseline Only)
    const irisTasks: any[] = []

    // Fixed 8-week project window for templates
    // Baseline date for relative offsets
    const baseDate = templateGanttBaseDate
    const projectStart = baseDate.toDate()
    const projectEnd = baseDate.add(8, 'week').toDate()
    const getTaskStartLabel = (taskStart: Date): string => {
      const taskStartDate = dayjs(taskStart)
      const dayOffset = taskStartDate.diff(baseDate, 'day')

      if (viewScale === 'week') {
        return `Week ${Math.floor(dayOffset / 7) + 1}`
      }

      if (viewScale === 'month') {
        return String(taskStartDate.diff(baseDate.startOf('month'), 'month') + 1).padStart(2, '0')
      }

      return String(dayOffset + 1).padStart(2, '0')
    }

    stages.forEach(stage => {
      const stageId = `stage-${stage.id}`

      // Add Stage row
      irisTasks.push({
        id: stageId,
        text: stage.stageLabel,
        start: baseDate.toDate(),
        end: baseDate.add(6, 'week').toDate(), // Dummy span for stage
        type: 'project',
        color: '#BFBFBF', // Gray for baseline
        open: true
      })

      // Add SubStages (Checklists) as tasks
      stage.subStages.forEach(subStage => {
        const subId = `sub-${subStage.id}`

        // New and legacy checklists should start at the first timeline slot unless explicitly moved.
        const startOffsetDays = subStage.startDateDays ?? 0

        const taskStart = baseDate.add(startOffsetDays, 'day').toDate()
        const duration = subStage.duration || 7;
        const taskEnd = baseDate.add(startOffsetDays + duration, 'day').toDate() // Approximate end based on duration

        irisTasks.push({
          id: subId,
          text: subStage.title || 'Untitled Checklist',
          start: taskStart,
          end: taskEnd,
          duration: duration,
          type: 'task',
          parent: stageId,
          color: '#BFBFBF'
        })
      })
    })

    // Generate Links from dependencies
    const irisLinks: any[] = [];
    stages.forEach(stage => {
      stage.subStages.forEach(sub => {
        if (sub.dependencies) {
          sub.dependencies.forEach((dep, idx) => {
            irisLinks.push({
              id: `link-${sub.id}-${idx}`,
              source: `sub-${sub.id}`,
              target: `sub-${dep.targetId}`,
              type: dep.type === 'FS' ? '0' : dep.type === 'SS' ? '1' : dep.type === 'FF' ? '2' : '3'
            });
          });
        }
      });
    });

    // 2. Gantt Configuration
    const config = {
      scales: viewScale === 'month' ? [
        { unit: 'year' as const, step: 1, format: 'YYYY' },
        { unit: 'month' as const, step: 1, format: 'MM' } // Numeric month structure '01', '02', etc.
      ] : viewScale === 'week' ? [
        { unit: 'month' as const, step: 1, format: 'MMM YYYY' },
        {
          unit: 'week' as const,
          step: 1,
          // iris-gantt expects a string token format here and calls `.replace()` internally.
          format: 'Week D MMM'
        }
      ] : [
        { unit: 'month' as const, step: 1, format: 'MMM YYYY' },
        { unit: 'day' as const, step: 1, format: 'D' }
      ],
      relativeDayNumbering: viewScale === 'day',
      showMonthHeading: false,
      showRangeHeading: false,
      columns: [
        {
          name: 'w_id',
          label: '#',
          width: 40,
          align: 'center' as const,
          template: (task: any): string => (irisTasks.indexOf(task) + 1).toString()
        },
        {
          name: 'text',
          label: 'Name',
          width: 200,
          tree: true
        },
        {
          name: 'depends',
          label: 'Depends on',
          width: 80,
          align: 'center' as const,
          template: (task: any): any => {
            if (task.type === 'project') return '';

            // Find dependencies for this task
            if (!task.id.startsWith('sub-')) return '';
            const subId = task.id.replace('sub-', '');

            let substage = null;
            for (const s of stages) {
              substage = s.subStages.find(sub => sub.id === subId);
              if (substage) break;
            }

            if (!substage || !substage.dependencies || substage.dependencies.length === 0) return '';

            return (
              <div className="gantt-dependency-tags">
                {substage.dependencies.map((dep, i) => {
                  const targetIdx = irisTasks.findIndex(t => t.id === `sub-${dep.targetId}`) + 1;
                  return <span key={i} className="gantt-dep-pill">{targetIdx}{dep.type}</span>;
                })}
              </div>
            );
          }
        },
        {
          name: 'duration',
          label: 'Duration',
          width: 80,
          align: 'center' as const,
          template: (task: any): any => {
            const days = task.duration || 7;
            return (
              <div className="gantt-duration-pill">{days} days</div>
            );
          }
        },
        {
          name: 'start_date',
          label: viewScale === 'week' ? 'Start (Week)' : viewScale === 'month' ? 'Start (Month)' : 'Start (Day)',
          width: 80,
          align: 'center' as const,
          template: (task: any): string => {
            if (task.type === 'project') return '';
            return getTaskStartLabel(task.start)
          }
        }
      ],
      readonly: false,
      start: projectStart,
      end: projectEnd,
      rowHeight: 46,
      taskHeight: 24,
      scaleHeight: 30,
      gridWidth: 480 as any,
      showVerticalBorders: true,
      showHorizontalBorders: true,
      showTodayLine: false,
      showProjectStartLine: false,
      baselines: true,
      onTaskUpdate: (updatedTask: any) => {
        const { id, start, duration } = updatedTask;
        if (!id.startsWith('sub-')) return;

        const subStageId = id.replace('sub-', '');

        setStages(prevStages => {
          return prevStages.map(stage => ({
            ...stage,
            subStages: stage.subStages.map(sub => {
              if (sub.id === subStageId) {
                // Calculate new offsets relative to baseDate
                const newStart = dayjs(start);
                const diffDays = newStart.diff(baseDate, 'day');

                return {
                  ...sub,
                  startDateDays: diffDays,
                  duration: duration
                };
              }
              return sub;
            })
          }));
        });
      }
    }

    const handleLinkCreate = (link: any) => {
      const { source, target, type } = link;
      if (!source.startsWith('sub-') || !target.startsWith('sub-')) return;

      const sourceId = source.replace('sub-', '');
      const targetId = target.replace('sub-', '');

      const typeMap: Record<string, string> = { '0': 'FS', '1': 'SS', '2': 'FF', '3': 'SF' };
      const mappedType = typeMap[type] || 'FS';

      setStages(prevStages => {
        return prevStages.map(stage => {
          const subIndex = stage.subStages.findIndex(s => s.id === sourceId);
          if (subIndex === -1) return stage;

          const updatedSubStages = [...stage.subStages];
          const sourceSub = updatedSubStages[subIndex];

          if (sourceSub.dependencies?.some(d => d.targetId === targetId)) return stage;

          updatedSubStages[subIndex] = {
            ...sourceSub,
            dependencies: [
              ...(sourceSub.dependencies || []),
              { targetId, type: mappedType }
            ]
          };

          return {
            ...stage,
            subStages: updatedSubStages
          };
        });
      });
    };

    const handleLinkDelete = (linkId: string) => {
      if (!linkId.startsWith('link-')) return;
      const lastDash = linkId.lastIndexOf('-');
      if (lastDash === -1) return;

      const subId = linkId.substring(5, lastDash);
      const indexStr = linkId.substring(lastDash + 1);
      const depIndex = parseInt(indexStr, 10);

      if (isNaN(depIndex)) return;

      setStages(prevStages => {
        return prevStages.map(stage => {
          const subIndex = stage.subStages.findIndex(s => s.id === subId);
          if (subIndex === -1) return stage;

          const updatedSubStages = [...stage.subStages];
          const sourceSub = updatedSubStages[subIndex];

          if (!sourceSub.dependencies || !sourceSub.dependencies[depIndex]) return stage;

          const newDeps = [...sourceSub.dependencies];
          newDeps.splice(depIndex, 1);

          updatedSubStages[subIndex] = {
            ...sourceSub,
            dependencies: newDeps
          };

          return { ...stage, subStages: updatedSubStages };
        });
      });
    };

    return (
      <div
        ref={templateGanttRef}
        className="template-gantt-container"
        style={{ height: '600px', width: '100%', maxWidth: '100%', overflow: 'hidden', background: '#fff', display: 'flex', flexDirection: 'column' }}
      >
        <div className="gantt-toolbar-target" style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end', padding: '0 16px' }}>
          <ConfigProvider
            theme={{
              token: {
                colorPrimary: '#E23151',
              },
              components: {
                Segmented: {
                  itemSelectedColor: '#E23151',
                  itemSelectedBg: '#fff1f0',
                  trackBg: '#f5f5f5',
                },
              },
            }}
          >
            <Segmented
              options={['Day', 'Week', 'Month']}
              value={viewScale === 'day' ? 'Day' : viewScale === 'week' ? 'Week' : 'Month'}
              onChange={value => setViewScale(value.toString().toLowerCase() as any)}
            />
          </ConfigProvider>
        </div>
        <style>
          {`
            /* Hide the default "Iris Gantt" header */
            .template-gantt-container .gantt-page-header,
            .template-gantt-container .gantt-page-title,
            .template-gantt-container .wx-header-panel,
            .template-gantt-container .wx-header {
               display: none !important;
            }
             /* Ensure column headers are still visible if they were hidden by the generic selector */
            .template-gantt-container .wx-grid-header {
               display: block !important;
            }
             /* Show a single visible timeline header row in template mode */
             .template-gantt-container .gantt-timeline-scale-month,
             .template-gantt-container .gantt-timeline-scale-range {
                display: none !important;
             }

             /* Synchronize Both Headers (Grid and Timeline) */
             .template-gantt-container .gantt-grid-header,
             .template-gantt-container .gantt-timeline-header,
             .template-gantt-container .gantt-timeline-scale-day {
                height: 30px !important;
                min-height: 30px !important;
                background-color: #fafafa !important;
                border-bottom: 1px solid #f0f0f0 !important;
             }

             .template-gantt-container .gantt-timeline-header {
                overflow: hidden !important;
             }

             .template-gantt-container .gantt-grid-header-cell,
             .template-gantt-container .gantt-timeline-cell {
                height: 30px !important;
                font-size: 11px !important;
                padding: 0 8px !important;
                color: #64748b !important;
                font-weight: 600 !important;
                display: flex !important;
                align-items: center !important;
                border-bottom: none !important;
             }
          `}
        </style>
        <div style={{ flex: 1, border: '1px solid #f0f0f0', borderRadius: '8px', overflow: 'auto', minWidth: 0 }}>
          <div style={{ minWidth: '100%', height: '100%' }}>
            <Gantt
              tasks={irisTasks}
              links={irisLinks}
              config={config as any}
              // Direct props for 1.5.6+
              // @ts-ignore
              showMonthHeading={false}
              // @ts-ignore
              showRangeHeading={false}
              // @ts-ignore
              relativeDayNumbering={viewScale === 'day'}
              // @ts-ignore
              onLinkCreate={handleLinkCreate}
              // @ts-ignore
              onLinkDelete={handleLinkDelete}
            />
          </div>
        </div>
      </div>
    )
  }

  const SortableTaskOnlyItem: React.FC<{
    task: ChecklistItem
    index: number
    isEditMode: boolean
    onUpdate: (id: string, updates: Partial<ChecklistItem>) => void
    onDelete: (id: string) => void
    onDuplicate: (task: ChecklistItem) => void
    onAddOption: (id: string) => void
    onUpdateOption: (id: string, optIdx: number, val: string) => void
    onDeleteOption: (id: string, optIdx: number) => void
    getDataTypeOptions: () => Array<{ value: string; label: string }>
    getDataTypeColor: (type: string) => string
    getDataTypeLabel: (type: string) => string
  }> = React.memo(({
    task,
    index,
    isEditMode,
    onUpdate,
    onDelete,
    onDuplicate,
    onAddOption,
    onUpdateOption,
    onDeleteOption,
    getDataTypeOptions,
    getDataTypeColor,
    getDataTypeLabel
  }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
      id: task.id
    })

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1
    }

    const isOptionType = task.dataType === 'multiple_choice' || task.dataType === 'radio' || task.dataType === 'dropdown' || task.dataType === 'checkbox'

    return (
      <div ref={setNodeRef} style={style} {...attributes}>
        <div className="checklist-task-item" style={{ position: 'relative', marginBottom: 12, padding: '12px 16px', background: '#fff', borderRadius: 8, border: '1px solid #f0f0f0' }}>
          {isEditMode && (
            <div
              {...listeners}
              style={{
                cursor: 'grab',
                position: 'absolute',
                left: '8px',
                top: '18px',
                padding: '4px',
                color: '#999',
                zIndex: 1
              }}
            >
              <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: '13px' }} />
            </div>
          )}
          <div style={{ marginLeft: isEditMode ? '24px' : '0' }}>
            {/* Task Row - matching exact Installation checklist item design */}
            <Row gutter={[6, 6]} align="middle">
              <Col flex="1">
                {isEditMode ? (
                  <Input
                    placeholder="Enter task description"
                    value={task.description || ''}
                    onChange={(e) => onUpdate(task.id, { description: e.target.value })}
                    style={{ fontSize: '13px', fontWeight: 500 }}
                    bordered={false}
                  />
                ) : (
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#333', padding: '4px 0' }}>
                    {task.description || 'No description'}
                  </div>
                )}
              </Col>

              <Col style={{ width: '160px' }}>
                {isEditMode ? (
                  <Select
                    placeholder="Data Type"
                    style={{ width: '100%' }}
                    value={task.dataType}
                    onChange={(value) => onUpdate(task.id, { dataType: value })}
                    size="small"
                  >
                    {getDataTypeOptions().map(opt => (
                      <Select.Option key={opt.value} value={opt.value}>{opt.label}</Select.Option>
                    ))}
                  </Select>
                ) : (
                  <Tag
                    color={getDataTypeColor(task.dataType)}
                    style={{
                      fontSize: '11px',
                      fontWeight: 500,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      border: 'none',
                      margin: 0
                    }}
                  >
                    {getDataTypeLabel(task.dataType) || '-'}
                  </Tag>
                )}
              </Col>

              {isEditMode && (
                <Col>
                  <Space size="small">
                    <Tooltip title="Duplicate Task">
                      <Button
                        type="text"
                        icon={<FontAwesomeIcon icon={faCopy} />}
                        onClick={() => onDuplicate(task)}
                        size="small"
                        style={{ color: '#000000', border: 'none', boxShadow: 'none' }}
                      />
                    </Tooltip>
                    <Button
                      type="text"
                      icon={<FontAwesomeIcon icon={faTrash} />}
                      onClick={() => onDelete(task.id)}
                      size="small"
                      style={{ color: '#E23151', border: 'none', boxShadow: 'none' }}
                    />
                  </Space>
                </Col>
              )}
            </Row>

            {/* Choice options container */}
            {isOptionType && (
              <div className="task-options-container" style={{ marginTop: 8, paddingLeft: 8 }}>
                {isEditMode ? (
                  <Space direction="vertical" style={{ width: '100%' }} size={4}>
                    {(task.options || ['Option 1', 'Option 2']).map((option, optIdx) => (
                      <div key={optIdx} className="task-option-item" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input type={task.dataType === 'checkbox' ? 'checkbox' : 'radio'} disabled className="task-option-indicator" />
                        <Input
                          value={option}
                          onChange={(e) => onUpdateOption(task.id, optIdx, e.target.value)}
                          placeholder="Option text"
                          size="small"
                          bordered={false}
                          style={{ flex: 1, fontSize: '12px' }}
                        />
                        {(task.options || []).length > 1 && (
                          <Button
                            type="text"
                            size="small"
                            icon={<FontAwesomeIcon icon={faTrash} />}
                            onClick={() => onDeleteOption(task.id, optIdx)}
                            style={{ color: '#ff4d4f', fontSize: 11 }}
                          />
                        )}
                      </div>
                    ))}
                    <Button
                      type="link"
                      size="small"
                      icon={<FontAwesomeIcon icon={faPlus} />}
                      onClick={() => onAddOption(task.id)}
                      style={{ padding: 0, fontSize: 12, height: 'auto', color: colors.primary.main }}
                    >
                      Add Option
                    </Button>
                  </Space>
                ) : (
                  <Space direction="vertical" size={4} style={{ marginTop: 8 }}>
                    {(task.options || []).map((opt, idx) => (
                      <div key={idx} style={{ fontSize: 12, color: '#333', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 12, height: 12, border: '1px solid #d9d9d9', borderRadius: task.dataType === 'radio' ? '50%' : '2px', backgroundColor: '#fff' }} />
                        <span>{opt}</span>
                      </div>
                    ))}
                  </Space>
                )}
              </div>
            )}

            {/* Field Preview */}
            <div style={{ marginTop: 8 }}>
              {task.dataType === 'textarea' && (
                <div className="task-options-container">
                  <div style={{ 
                    width: '100%', 
                    backgroundColor: '#F5F5F5', 
                    borderRadius: 4, 
                    padding: '8px 12px', 
                    fontSize: '12px', 
                    color: '#bfbfbf',
                    minHeight: '60px',
                    position: 'relative'
                  }}>
                    User will type a longer answer here
                    <div style={{ position: 'absolute', bottom: 4, right: 4, width: 0, height: 0, borderStyle: 'solid', borderWidth: '0 0 6px 6px', borderColor: 'transparent transparent #d9d9d9 transparent' }} />
                  </div>
                </div>
              )}
              
              {(task.dataType === 'text' || task.dataType === 'number' || task.dataType === 'date') && (
                <div className="task-options-container">
                  <div style={{ 
                    width: '100%', 
                    backgroundColor: '#F5F5F5', 
                    borderRadius: 4, 
                    padding: '8px 12px', 
                    fontSize: '12px', 
                    color: '#bfbfbf' 
                  }}>
                    Response
                  </div>
                </div>
              )}
              {task.dataType === 'image' && (
                <div style={{ padding: '6px 14px', border: '1px dashed #d9d9d9', borderRadius: 4, display: 'inline-block', background: '#fafafa' }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>📷 Upload Media / Image File</Text>
                </div>
              )}
              {task.dataType === 'none' && <Text type="secondary" style={{ fontSize: 12, fontStyle: 'italic' }}>No input field required</Text>}
              {task.dataType === 'three_phase_voltage' && (
                <div className="task-options-container" style={{ marginTop: 8 }}>
                  <div className="three-phase-voltage-row">
                    {THREE_PHASE_VOLTAGE_FIELDS.map((fieldLabel) => (
                      <div key={fieldLabel} className="three-phase-voltage-field">
                        <span className="three-phase-voltage-label">{fieldLabel}</span>
                        <div className="three-phase-voltage-value">
                          <Input
                            type="number"
                            placeholder="Enter value"
                            size="small"
                            disabled
                            style={{ fontSize: '11px' }}
                          />
                          <Select
                            value="V"
                            size="small"
                            disabled
                            style={{ width: 56 }}
                            className="three-phase-voltage-unit"
                            options={[{ value: 'V', label: 'V' }]}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  })

  const renderTaskOnlyTemplateContent = () => {
    const taskIds = flatTasks.map(t => t.id)

    return (
      <div style={{ marginTop: 12 }}>
        {flatTasks.length === 0 ? (
          <div style={{ padding: 32, textAlign: 'center', background: '#fafafa', borderRadius: 6, border: '1px dashed #d9d9d9' }}>
            <Text type="secondary">No tasks configured for this template yet. Click "Add Task" to get started.</Text>
          </div>
        ) : (
          <DndContext
            sensors={isEditMode ? sensors : []}
            collisionDetection={closestCenter}
            onDragEnd={isEditMode ? handleFlatTaskDragEnd : undefined}
          >
            <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
              {flatTasks.map((task, index) => (
                <SortableTaskOnlyItem
                  key={task.id}
                  task={task}
                  index={index}
                  isEditMode={isEditMode}
                  onUpdate={handleUpdateServiceTask}
                  onDelete={handleDeleteServiceTask}
                  onDuplicate={handleDuplicateServiceTask}
                  onAddOption={handleAddServiceTaskOption}
                  onUpdateOption={handleUpdateServiceTaskOption}
                  onDeleteOption={handleDeleteServiceTaskOption}
                  getDataTypeOptions={getDataTypeOptions}
                  getDataTypeColor={getDataTypeColor}
                  getDataTypeLabel={getDataTypeLabel}
                />
              ))}
            </SortableContext>
          </DndContext>
        )}
      </div>
    )
  }

  return (
    <div className="template-builder-page">
      <div className="page-header">
        <Breadcrumb
          items={[
            {
              title: <Button
                type="text"
                icon={<FontAwesomeIcon icon={faHome} style={{ color: '#666666' }} />}
                onClick={() => navigate('/')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              />
            },
            {
              title: <span
                onClick={() => navigate('/master-data')}
                style={{ cursor: 'pointer', color: colors.primary.main }}
              >
                Master Data
              </span>
            },
            { title: 'Template Builder' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div className="template-title-section">
              {isEditingTitle ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Input
                    value={tempTitle}
                    onChange={(e) => setTempTitle(e.target.value)}
                    onPressEnter={handleTitleSave}
                    onBlur={handleTitleSave}
                    autoFocus
                    style={{ fontSize: '24px', fontWeight: 600 }}
                  />
                  <Button
                    type="primary"
                    size="small"
                    icon={<FontAwesomeIcon icon={faSave} />}
                    onClick={handleTitleSave}
                    style={{
                      backgroundColor: colors.primary.main,
                      borderColor: colors.primary.main
                    }}
                  >
                    Save
                  </Button>
                  <Button size="small" onClick={handleTitleCancel}>
                    Cancel
                  </Button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <h1
                    style={{ margin: 0, cursor: isEditMode ? 'pointer' : 'default' }}
                    onClick={() => isEditMode && setIsEditingTitle(true)}
                  >
                    {templateData.templateTitle}
                  </h1>
                  <Tag color={getTemplateTypeColor(templateData.templateType)}>
                    {templateData.templateType}
                  </Tag>
                  <Tooltip title="Duplicate Template">
                    <Button
                      type="text"
                      icon={<FontAwesomeIcon icon={faCopy} />}
                      onClick={handleDuplicateFullTemplate}
                      style={{ color: '#000000', padding: '4px 8px', height: 'auto' }}
                    />
                  </Tooltip>
                  {isEditMode && <Text type="secondary">(Click title to edit)</Text>}
                </div>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {isEditMode && isTaskOnlyTemplate && (
              <Button
                type="primary"
                icon={<FontAwesomeIcon icon={faPlus} />}
                onClick={handleAddServiceTask}
                style={{ backgroundColor: colors.primary.main, borderColor: colors.primary.main }}
              >
                Add Task
              </Button>
            )}
            {/* Checklist actions */}
            {!isEditMode && location.state?.templateData ? (
              <Button
                onClick={() => setIsEditMode(true)}
                type="primary"
                icon={<FontAwesomeIcon icon={faEdit} />}
                style={{
                  backgroundColor: colors.primary.main,
                  borderColor: colors.primary.main
                }}
              >
                Edit Template
              </Button>
            ) : (
              <Button
                onClick={handleSaveTemplate}
                type="primary"
                icon={<FontAwesomeIcon icon={faSave} />}
                style={{
                  backgroundColor: colors.primary.main,
                  borderColor: colors.primary.main
                }}
              >
                Save Template
              </Button>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', marginTop: '-4px', width: '100%', minWidth: 0 }}>
        {isTaskOnlyTemplate ? (
          <div style={{ width: '100%' }}>
            {renderTaskOnlyTemplateContent()}
          </div>
        ) : (
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            size="small"
            style={{ margin: 0, flex: 1, minWidth: 0, width: '100%' }}
          >
            <TabPane tab="Template" key="template">
              <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '4px 0' }}>
                <Button
                  type="link"
                  onClick={handleToggleExpandCollapseAll}
                  size="small"
                  icon={<FontAwesomeIcon icon={areAllExpanded ? faCaretUp : faCaretDown} style={{ fontSize: '10px' }} />}
                  style={{
                    padding: '0',
                    height: 'auto',
                    fontSize: '11px',
                    color: colors.primary.main
                  }}
                >
                  {areAllExpanded ? 'Collapse All' : 'Expand All'}
                </Button>
              </div>
              {renderProjectTemplateContent()}
            </TabPane>
            <TabPane tab="Timeline" key="timeline">
              {renderMilestoneTemplateContent()}
            </TabPane>
          </Tabs>
        )}
      </div>

      <Modal
        title={editingMilestone ? 'Edit Milestone' : 'Add Milestone'}
        open={isMilestoneModalOpen}
        centered
        width={820}
        onCancel={() => {
          setIsMilestoneModalOpen(false)
          setEditingMilestone(null)
          setMilestoneNameInput('')
        }}
        onOk={handleSaveMilestone}
        okText="Save"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        destroyOnClose
      >
        <div style={{ marginTop: 8 }}>
          <Typography.Paragraph style={{ fontSize: 16, lineHeight: 1.9, marginBottom: 0 }}>
            {/* Milestone name */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsMilestoneNameModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {milestoneNameInput || 'Milestone name'}
            </Button>
            {' milestone starts '}
            {/* Start rule: exactly / before n days / after n days */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsStartRuleModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (!milestoneOffsetDirection || milestoneOffsetDays == null) return 'exactly'
                const days = milestoneOffsetDays
                const directionLabel =
                  milestoneOffsetDirection === 'after' ? 'after' : 'before'
                return `${directionLabel} ${days} day${days === 1 ? '' : 's'}`
              })()}
            </Button>
            {' '}
            {/* Start reference date: hierarchical dropdown */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsStartReferenceModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (milestoneReferenceDateType === 'signature') {
                  return 'on project signature date'
                }

                const sourceLabel = milestoneReferenceDateSource === 'planned' ? 'planned' : 'actual'

                if (milestoneReferenceDateType === 'start-date') {
                  return `on project ${sourceLabel} start date`
                }

                if (milestoneReferenceDateType === 'end-date') {
                  return `on project ${sourceLabel} end date`
                }

                if (milestoneReferenceDateType === 'checklist-start-date' || milestoneReferenceDateType === 'checklist-end-date') {
                  const dateType = milestoneReferenceDateType === 'checklist-start-date' ? 'start' : 'end'
                  if (milestoneReferenceChecklistId) {
                    const foundStage = stages.find(stage =>
                      stage.subStages.some(sub => sub.id === milestoneReferenceChecklistId)
                    )
                    const foundSub = foundStage?.subStages.find(
                      sub => sub.id === milestoneReferenceChecklistId
                    )
                    return `on ${foundSub?.title || 'checklist'} ${sourceLabel} ${dateType} date`
                  }
                  return `on checklist ${sourceLabel} ${dateType} date`
                }

                if (milestoneReferenceDateType === 'stage-start-date' || milestoneReferenceDateType === 'stage-end-date') {
                  const dateType = milestoneReferenceDateType === 'stage-start-date' ? 'start' : 'end'
                  if (milestoneReferenceStageKey) {
                    const stage = stages.find(s => s.stageKey === milestoneReferenceStageKey)
                    return `on ${stage?.stageLabel || 'stage'} ${sourceLabel} ${dateType} date`
                  }
                  return `on stage ${sourceLabel} ${dateType} date`
                }

                // Fallback to old logic
                if (milestoneDateType === 'signature-date') {
                  return 'on project signature date'
                }
                if (milestoneStartDateSource === 'planned') {
                  return 'on project planned start date'
                }
                return 'on project actual start date'
              })()}
            </Button>
            {' and ends '}
            {/* End date configuration - opens modal */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsEndDateModalOpen(true)}
              style={{
                padding: '0 6px',
                height: 'auto',
                fontSize: 16,
                color: colors.primary.main,
                fontWeight: 500,
                backgroundColor: '#f5f5f5',
                borderRadius: 4
              }}
            >
              {(() => {
                if (milestoneEndDateMode === 'duration') {
                  if (!milestoneEndRuleDirection || milestoneEndRuleDays == null) return 'exactly from start'
                  const value = milestoneEndRuleDays
                  const directionLabel =
                    milestoneEndRuleDirection === 'after' ? 'after' : 'before'
                  const unitLabel = milestoneEndRuleUnit === 'days'
                    ? `day${value === 1 ? '' : 's'}`
                    : milestoneEndRuleUnit === 'weeks'
                      ? `week${value === 1 ? '' : 's'}`
                      : `month${value === 1 ? '' : 's'}`
                  return `${directionLabel} ${value} ${unitLabel} from start`
                } else {
                  if (!milestoneEndRuleDirection || milestoneEndRuleDays == null) {
                    if (milestoneEndReferenceDateType === 'signature') {
                      return 'exactly on project signature date'
                    }
                    const sourceLabel = milestoneEndReferenceDateSource === 'planned' ? 'planned' : 'actual'
                    if (milestoneEndReferenceDateType === 'start-date') {
                      return `exactly on project ${sourceLabel} start date`
                    }
                    if (milestoneEndReferenceDateType === 'end-date') {
                      return `exactly on project ${sourceLabel} end date`
                    }
                    return 'exactly on date'
                  }
                  const days = milestoneEndRuleDays
                  const directionLabel =
                    milestoneEndRuleDirection === 'after' ? 'after' : 'before'
                  if (milestoneEndReferenceDateType === 'signature') {
                    return `${directionLabel} ${days} day${days === 1 ? '' : 's'} on project signature date`
                  }
                  const sourceLabel = milestoneEndReferenceDateSource === 'planned' ? 'planned' : 'actual'
                  if (milestoneEndReferenceDateType === 'start-date') {
                    return `${directionLabel} ${days} day${days === 1 ? '' : 's'} on project ${sourceLabel} start date`
                  }
                  if (milestoneEndReferenceDateType === 'end-date') {
                    return `${directionLabel} ${days} day${days === 1 ? '' : 's'} on project ${sourceLabel} end date`
                  }
                  return `${directionLabel} ${days} day${days === 1 ? '' : 's'} on date`
                }
              })()}
            </Button>
            {'.'}
            <div style={{ marginTop: 12 }}>
              {'The milestone is considered to be completed when '}
              <Button
                type="link"
                size="small"
                onClick={() => setIsCompletionTargetModalOpen(true)}
                style={{
                  padding: '0 6px',
                  height: 'auto',
                  fontSize: 16,
                  color: colors.primary.main,
                  fontWeight: 500,
                  backgroundColor: '#f5f5f5',
                  borderRadius: 4
                }}
              >
                {(() => {
                  const completionChecklistId = milestoneLinkedChecklistIds[0]
                  const completionStageKey = milestoneLinkedStageKeys[0]

                  if (completionTargetType === 'project') {
                    return 'project (project)'
                  }

                  if (completionChecklistId) {
                    const foundStage = stages.find(stage =>
                      stage.subStages.some(sub => sub.id === completionChecklistId)
                    )
                    const foundSub = foundStage?.subStages.find(
                      sub => sub.id === completionChecklistId
                    )
                    return `${foundSub?.title || 'checklist group'} (checklist)`
                  }

                  if (completionStageKey) {
                    const stage = stages.find(s => s.stageKey === completionStageKey)
                    return `${stage?.stageLabel || 'stage'} (stage)`
                  }

                  return 'site survey (stage/checklist)'
                })()}
              </Button>
              {' is completed.'}
            </div>
          </Typography.Paragraph>
        </div>
      </Modal>

      {/* End Date Configuration Modal */}
      <Modal
        title="Configure End Date"
        open={isEndDateModalOpen}
        onCancel={() => setIsEndDateModalOpen(false)}
        onOk={() => setIsEndDateModalOpen(false)}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={600}
        destroyOnClose
      >
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Mode selector */}
          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              How should the end date be determined?
            </Text>
            <Radio.Group
              value={milestoneEndDateMode}
              onChange={event => {
                const mode = event.target.value as 'duration' | 'date-reference'
                setMilestoneEndDateMode(mode)
                if (mode === 'duration') {
                  // Ensure direction is set for duration mode
                  if (!milestoneEndRuleDirection && milestoneEndRuleDays != null) {
                    setMilestoneEndRuleDirection('after')
                  } else if (!milestoneEndRuleDirection) {
                    setMilestoneEndRuleDirection('after')
                    setMilestoneEndRuleDays(150)
                  }
                  setMilestoneEndRuleUnit('days')
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <Radio value="duration" style={{ fontSize: 14 }}>
                Duration from start date
              </Radio>
              <Radio value="date-reference" style={{ fontSize: 14 }}>
                Based on project/checklist/stage date
              </Radio>
            </Radio.Group>
          </div>

          {milestoneEndDateMode === 'duration' ? (
            <>
              {/* Duration mode: just number + unit */}
              <div>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  How many?
                </Text>
                <InputNumber
                  min={0}
                  placeholder="Number"
                  value={milestoneEndRuleDays ?? undefined}
                  onChange={value => {
                    setMilestoneEndRuleDays(typeof value === 'number' ? value : null)
                    if (typeof value === 'number' && !milestoneEndRuleDirection) {
                      setMilestoneEndRuleDirection('after')
                    }
                  }}
                  style={{ width: '100%', marginBottom: 16 }}
                />
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  Unit
                </Text>
                <Radio.Group
                  value={milestoneEndRuleUnit}
                  onChange={event => setMilestoneEndRuleUnit(event.target.value)}
                  style={{ display: 'flex', gap: 16 }}
                >
                  <Radio value="days" style={{ fontSize: 14 }}>
                    Days
                  </Radio>
                  <Radio value="weeks" style={{ fontSize: 14 }}>
                    Weeks
                  </Radio>
                  <Radio value="months" style={{ fontSize: 14 }}>
                    Months
                  </Radio>
                </Radio.Group>
              </div>
            </>
          ) : (
            <>
              {/* Date-reference mode: rule + reference date */}
              <div>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  When should the milestone end?
                </Text>
                <Radio.Group
                  value={
                    !milestoneEndRuleDirection || milestoneEndRuleDays == null
                      ? 'exactly'
                      : milestoneEndRuleDirection
                  }
                  onChange={event => {
                    const nextRule = event.target.value as 'exactly' | 'before' | 'after'
                    if (nextRule === 'exactly') {
                      setMilestoneEndRuleDirection(null)
                      setMilestoneEndRuleDays(null)
                    } else {
                      setMilestoneEndRuleDirection(nextRule)
                      if (milestoneEndRuleDays == null) setMilestoneEndRuleDays(150)
                    }
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                >
                  <Radio value="exactly" style={{ fontSize: 14 }}>
                    Exactly
                  </Radio>
                  <Radio value="before" style={{ fontSize: 14 }}>
                    Before
                  </Radio>
                  <Radio value="after" style={{ fontSize: 14 }}>
                    After
                  </Radio>
                </Radio.Group>
                {milestoneEndRuleDirection && (
                  <div style={{ marginTop: 16 }}>
                    <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                      How many days?
                    </Text>
                    <InputNumber
                      min={0}
                      placeholder="Days"
                      value={milestoneEndRuleDays ?? undefined}
                      onChange={value =>
                        setMilestoneEndRuleDays(typeof value === 'number' ? value : null)
                      }
                      style={{ width: '100%' }}
                    />
                  </div>
                )}
              </div>

              <div>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  Which date should this be based on?
                </Text>
                <Select
                  showSearch
                  placeholder="Select date type"
                  value={
                    milestoneEndReferenceDateType === 'signature'
                      ? 'signature'
                      : milestoneEndReferenceDateType === 'start-date'
                        ? `start-date-${milestoneEndReferenceDateSource || 'actual'}`
                        : milestoneEndReferenceDateType === 'end-date'
                          ? `end-date-${milestoneEndReferenceDateSource || 'actual'}`
                          : milestoneEndReferenceDateType === 'milestone-start-date'
                            ? `milestone-start-date-${milestoneEndReferenceDateSource || 'actual'}`
                            : milestoneEndReferenceDateType === 'milestone-end-date'
                              ? `milestone-end-date-${milestoneEndReferenceDateSource || 'actual'}`
                              : milestoneEndReferenceDateType === 'checklist-start-date'
                                ? `checklist-start-date-${milestoneEndReferenceDateSource || 'actual'}`
                                : milestoneEndReferenceDateType === 'checklist-end-date'
                                  ? `checklist-end-date-${milestoneEndReferenceDateSource || 'actual'}`
                                  : milestoneEndReferenceDateType === 'stage-start-date'
                                    ? `stage-start-date-${milestoneEndReferenceDateSource || 'actual'}`
                                    : milestoneEndReferenceDateType === 'stage-end-date'
                                      ? `stage-end-date-${milestoneEndReferenceDateSource || 'actual'}`
                                      : undefined
                  }
                  onChange={value => {
                    if (value === 'signature') {
                      setMilestoneEndReferenceDateType('signature')
                      setMilestoneEndReferenceDateSource(null)
                      setMilestoneEndReferenceChecklistId(null)
                      setMilestoneEndReferenceStageKey(null)
                    } else {
                      if (!value) return;
                      const parts = value.split('-')
                      const source = parts[parts.length - 1]
                      const dateSource = source === 'planned' ? 'planned' : 'actual'
                      const typePart = parts.slice(0, -1).join('-')

                      if (typePart === 'start-date') {
                        setMilestoneEndReferenceDateType('start-date')
                        setMilestoneEndReferenceDateSource(dateSource)
                        setMilestoneEndReferenceChecklistId(null)
                        setMilestoneEndReferenceStageKey(null)
                      } else if (typePart === 'end-date') {
                        setMilestoneEndReferenceDateType('end-date')
                        setMilestoneEndReferenceDateSource(dateSource)
                        setMilestoneEndReferenceChecklistId(null)
                        setMilestoneEndReferenceStageKey(null)
                      } else if (typePart === 'milestone-start-date') {
                        setMilestoneEndReferenceDateType('milestone-start-date')
                        setMilestoneEndReferenceDateSource(dateSource)
                        setMilestoneEndReferenceChecklistId(null)
                        setMilestoneEndReferenceStageKey(null)
                        setMilestoneEndReferenceMilestoneId(null)
                      } else if (typePart === 'milestone-end-date') {
                        setMilestoneEndReferenceDateType('milestone-end-date')
                        setMilestoneEndReferenceDateSource(dateSource)
                        setMilestoneEndReferenceChecklistId(null)
                        setMilestoneEndReferenceStageKey(null)
                        setMilestoneEndReferenceMilestoneId(null)
                      } else if (typePart === 'checklist-start-date') {
                        setMilestoneEndReferenceDateType('checklist-start-date')
                        setMilestoneEndReferenceDateSource(dateSource)
                        setMilestoneEndReferenceStageKey(null)
                      } else if (typePart === 'checklist-end-date') {
                        setMilestoneEndReferenceDateType('checklist-end-date')
                        setMilestoneEndReferenceDateSource(dateSource)
                        setMilestoneEndReferenceStageKey(null)
                      } else if (typePart === 'stage-start-date') {
                        setMilestoneEndReferenceDateType('stage-start-date')
                        setMilestoneEndReferenceDateSource(dateSource)
                        setMilestoneEndReferenceChecklistId(null)
                      } else if (typePart === 'stage-end-date') {
                        setMilestoneEndReferenceDateType('stage-end-date')
                        setMilestoneEndReferenceDateSource(dateSource)
                        setMilestoneEndReferenceChecklistId(null)
                      }
                    }
                  }}
                  style={{ width: '100%' }}
                  optionFilterProp="label"
                >
                  <Select.Option value="signature" label="Project signature date">
                    Project signature date
                  </Select.Option>
                  <Select.OptGroup label="Project start date">
                    <Select.Option value="start-date-planned" label="Project start date - Planned">
                      Project start date - Planned
                    </Select.Option>
                    <Select.Option value="start-date-actual" label="Project start date - Actual">
                      Project start date - Actual
                    </Select.Option>
                  </Select.OptGroup>
                  <Select.OptGroup label="Project end date">
                    <Select.Option value="end-date-planned" label="Project end date - Planned">
                      Project end date - Planned
                    </Select.Option>
                    <Select.Option value="end-date-actual" label="Project end date - Actual">
                      Project end date - Actual
                    </Select.Option>
                  </Select.OptGroup>
                  <Select.OptGroup label="Milestone start date">
                    <Select.Option value="milestone-start-date-planned" label="Milestone start date - Planned">
                      Milestone start date - Planned
                    </Select.Option>
                    <Select.Option value="milestone-start-date-actual" label="Milestone start date - Actual">
                      Milestone start date - Actual
                    </Select.Option>
                  </Select.OptGroup>
                  <Select.OptGroup label="Milestone end date">
                    <Select.Option value="milestone-end-date-planned" label="Milestone end date - Planned">
                      Milestone end date - Planned
                    </Select.Option>
                    <Select.Option value="milestone-end-date-actual" label="Milestone end date - Actual">
                      Milestone end date - Actual
                    </Select.Option>
                  </Select.OptGroup>
                  <Select.OptGroup label="Checklist start date">
                    <Select.Option value="checklist-start-date-planned" label="Checklist start date - Planned">
                      Checklist start date - Planned
                    </Select.Option>
                    <Select.Option value="checklist-start-date-actual" label="Checklist start date - Actual">
                      Checklist start date - Actual
                    </Select.Option>
                  </Select.OptGroup>
                  <Select.OptGroup label="Checklist end date">
                    <Select.Option value="checklist-end-date-planned" label="Checklist end date - Planned">
                      Checklist end date - Planned
                    </Select.Option>
                    <Select.Option value="checklist-end-date-actual" label="Checklist end date - Actual">
                      Checklist end date - Actual
                    </Select.Option>
                  </Select.OptGroup>
                  <Select.OptGroup label="Stage start date">
                    <Select.Option value="stage-start-date-planned" label="Stage start date - Planned">
                      Stage start date - Planned
                    </Select.Option>
                    <Select.Option value="stage-start-date-actual" label="Stage start date - Actual">
                      Stage start date - Actual
                    </Select.Option>
                  </Select.OptGroup>
                  <Select.OptGroup label="Stage end date">
                    <Select.Option value="stage-end-date-planned" label="Stage end date - Planned">
                      Stage end date - Planned
                    </Select.Option>
                    <Select.Option value="stage-end-date-actual" label="Stage end date - Actual">
                      Stage end date - Actual
                    </Select.Option>
                  </Select.OptGroup>
                </Select>

                {/* Dependent dropdown for checklist selection */}
                {(milestoneEndReferenceDateType === 'checklist-start-date' || milestoneEndReferenceDateType === 'checklist-end-date') && (
                  <div style={{ marginTop: 16 }}>
                    <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                      Which checklist?
                    </Text>
                    <Select
                      showSearch
                      placeholder="Select checklist"
                      value={milestoneEndReferenceChecklistId || undefined}
                      onChange={value => {
                        setMilestoneEndReferenceChecklistId(value)
                      }}
                      style={{ width: '100%' }}
                      optionFilterProp="label"
                    >
                      {stages.map(stage => (
                        <Select.OptGroup key={stage.id} label={stage.stageLabel}>
                          {stage.subStages.map(subStage => (
                            <Select.Option
                              key={subStage.id}
                              value={subStage.id}
                              label={`${stage.stageLabel} - ${subStage.title || 'Untitled checklist group'}`}
                            >
                              {subStage.title || 'Untitled checklist group'}
                            </Select.Option>
                          ))}
                        </Select.OptGroup>
                      ))}
                    </Select>
                  </div>
                )}

                {/* Dependent dropdown for stage selection */}
                {(milestoneEndReferenceDateType === 'stage-start-date' || milestoneEndReferenceDateType === 'stage-end-date') && (
                  <div style={{ marginTop: 16 }}>
                    <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                      Which stage?
                    </Text>
                    <Select
                      showSearch
                      placeholder="Select stage"
                      value={milestoneEndReferenceStageKey || undefined}
                      onChange={value => {
                        setMilestoneEndReferenceStageKey(value as ProjectStage)
                      }}
                      style={{ width: '100%' }}
                      optionFilterProp="label"
                    >
                      {stages.map(stage => (
                        <Select.Option
                          key={stage.stageKey}
                          value={stage.stageKey}
                          label={stage.stageLabel}
                        >
                          {stage.stageLabel}
                        </Select.Option>
                      ))}
                    </Select>
                  </div>
                )}

                {/* Dependent dropdown for milestone selection */}
                {(milestoneEndReferenceDateType === 'milestone-start-date' || milestoneEndReferenceDateType === 'milestone-end-date') && (
                  <div style={{ marginTop: 16 }}>
                    <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                      Which milestone?
                    </Text>
                    <Select
                      showSearch
                      placeholder="Select milestone"
                      value={milestoneEndReferenceMilestoneId || undefined}
                      onChange={value => {
                        setMilestoneEndReferenceMilestoneId(value)
                      }}
                      style={{ width: '100%' }}
                      optionFilterProp="label"
                    >
                      {milestones
                        .filter(m => m.id !== editingMilestone?.id)
                        .map(milestone => (
                          <Select.Option
                            key={milestone.id}
                            value={milestone.id}
                            label={milestone.name}
                          >
                            {milestone.name}
                          </Select.Option>
                        ))}
                    </Select>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Milestone Name Modal */}
      <Modal
        title="Milestone Name"
        open={isMilestoneNameModalOpen}
        onCancel={() => setIsMilestoneNameModalOpen(false)}
        onOk={() => setIsMilestoneNameModalOpen(false)}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={400}
        destroyOnClose
      >
        <div style={{ marginTop: 8 }}>
          <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
            Enter milestone name
          </Text>
          <Input
            placeholder="Milestone name"
            value={milestoneNameInput}
            onChange={event => setMilestoneNameInput(event.target.value)}
            style={{ width: '100%' }}
            autoFocus
          />
        </div>
      </Modal>

      {/* Start Rule Modal */}
      <Modal
        title="Start Rule"
        open={isStartRuleModalOpen}
        onCancel={() => setIsStartRuleModalOpen(false)}
        onOk={() => setIsStartRuleModalOpen(false)}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={400}
        destroyOnClose
      >
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              When should the milestone start?
            </Text>
            <Radio.Group
              value={
                !milestoneOffsetDirection || milestoneOffsetDays == null
                  ? 'exactly'
                  : milestoneOffsetDirection
              }
              onChange={event => {
                const nextRule = event.target.value as 'exactly' | 'before' | 'after'
                if (nextRule === 'exactly') {
                  setMilestoneOffsetDirection(null)
                  setMilestoneOffsetDays(null)
                } else {
                  setMilestoneOffsetDirection(nextRule)
                  if (milestoneOffsetDays == null) setMilestoneOffsetDays(150)
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <Radio value="exactly" style={{ fontSize: 14 }}>
                Exactly
              </Radio>
              <Radio value="before" style={{ fontSize: 14 }}>
                Before
              </Radio>
              <Radio value="after" style={{ fontSize: 14 }}>
                After
              </Radio>
            </Radio.Group>
            {milestoneOffsetDirection && (
              <div style={{ marginTop: 16 }}>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  How many days?
                </Text>
                <InputNumber
                  min={0}
                  placeholder="Days"
                  value={milestoneOffsetDays ?? undefined}
                  onChange={value =>
                    setMilestoneOffsetDays(typeof value === 'number' ? value : null)
                  }
                  style={{ width: '100%' }}
                />
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Start Reference Date Modal */}
      <Modal
        title="Start Reference Date"
        open={isStartReferenceModalOpen}
        onCancel={() => setIsStartReferenceModalOpen(false)}
        onOk={() => setIsStartReferenceModalOpen(false)}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={500}
        destroyOnClose
      >
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              Which date should this be based on?
            </Text>
            <Select
              showSearch
              placeholder="Select date type"
              value={
                milestoneReferenceDateType === 'signature'
                  ? 'signature'
                  : milestoneReferenceDateType === 'start-date'
                    ? `start-date-${milestoneReferenceDateSource || 'actual'}`
                    : milestoneReferenceDateType === 'end-date'
                      ? `end-date-${milestoneReferenceDateSource || 'actual'}`
                      : milestoneReferenceDateType === 'milestone-start-date'
                        ? `milestone-start-date-${milestoneReferenceDateSource || 'actual'}`
                        : milestoneReferenceDateType === 'milestone-end-date'
                          ? `milestone-end-date-${milestoneReferenceDateSource || 'actual'}`
                          : milestoneReferenceDateType === 'checklist-start-date'
                            ? `checklist-start-date-${milestoneReferenceDateSource || 'actual'}`
                            : milestoneReferenceDateType === 'checklist-end-date'
                              ? `checklist-end-date-${milestoneReferenceDateSource || 'actual'}`
                              : milestoneReferenceDateType === 'stage-start-date'
                                ? `stage-start-date-${milestoneReferenceDateSource || 'actual'}`
                                : milestoneReferenceDateType === 'stage-end-date'
                                  ? `stage-end-date-${milestoneReferenceDateSource || 'actual'}`
                                  : undefined
              }
              onChange={value => {
                if (value === 'signature') {
                  setMilestoneReferenceDateType('signature')
                  setMilestoneReferenceDateSource(null)
                  setMilestoneReferenceChecklistId(null)
                  setMilestoneReferenceStageKey(null)
                  setMilestoneDateType('signature-date')
                  setMilestoneStartDateSource('actual')
                } else {
                  if (!value) return;
                  const parts = value.split('-')
                  const source = parts[parts.length - 1]
                  const dateSource = source === 'planned' ? 'planned' : 'actual'
                  const typePart = parts.slice(0, -1).join('-')

                  if (typePart === 'start-date') {
                    setMilestoneReferenceDateType('start-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceChecklistId(null)
                    setMilestoneReferenceStageKey(null)
                    setMilestoneDateType('start-date')
                    setMilestoneStartDateSource(dateSource)
                  } else if (typePart === 'end-date') {
                    setMilestoneReferenceDateType('end-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceChecklistId(null)
                    setMilestoneReferenceStageKey(null)
                    setMilestoneDateType('start-date')
                    setMilestoneStartDateSource(dateSource)
                  } else if (typePart === 'milestone-start-date') {
                    setMilestoneReferenceDateType('milestone-start-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceChecklistId(null)
                    setMilestoneReferenceStageKey(null)
                    setMilestoneReferenceMilestoneId(null)
                    setMilestoneDateType('milestone-start-date')
                    setMilestoneStartDateSource(dateSource)
                  } else if (typePart === 'milestone-end-date') {
                    setMilestoneReferenceDateType('milestone-end-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceChecklistId(null)
                    setMilestoneReferenceStageKey(null)
                    setMilestoneReferenceMilestoneId(null)
                    setMilestoneDateType('milestone-end-date')
                    setMilestoneStartDateSource(dateSource)
                  } else if (typePart === 'checklist-start-date') {
                    setMilestoneReferenceDateType('checklist-start-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceStageKey(null)
                    setMilestoneDateType('checklist-start-date')
                    setMilestoneStartDateSource(dateSource)
                  } else if (typePart === 'checklist-end-date') {
                    setMilestoneReferenceDateType('checklist-end-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceStageKey(null)
                    setMilestoneDateType('checklist-start-date')
                    setMilestoneStartDateSource(dateSource)
                  } else if (typePart === 'stage-start-date') {
                    setMilestoneReferenceDateType('stage-start-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceChecklistId(null)
                    setMilestoneDateType('start-date')
                    setMilestoneStartDateSource(dateSource)
                  } else if (typePart === 'stage-end-date') {
                    setMilestoneReferenceDateType('stage-end-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceChecklistId(null)
                    setMilestoneDateType('start-date')
                    setMilestoneStartDateSource(dateSource)
                  }
                }
              }}
              style={{ width: '100%' }}
              optionFilterProp="label"
            >
              <Select.Option value="signature" label="Project signature date">
                Project signature date
              </Select.Option>
              <Select.OptGroup label="Project start date">
                <Select.Option value="start-date-planned" label="Project start date - Planned">
                  Project start date - Planned
                </Select.Option>
                <Select.Option value="start-date-actual" label="Project start date - Actual">
                  Project start date - Actual
                </Select.Option>
              </Select.OptGroup>
              <Select.OptGroup label="Project end date">
                <Select.Option value="end-date-planned" label="Project end date - Planned">
                  Project end date - Planned
                </Select.Option>
                <Select.Option value="end-date-actual" label="Project end date - Actual">
                  Project end date - Actual
                </Select.Option>
              </Select.OptGroup>
              <Select.OptGroup label="Milestone start date">
                <Select.Option value="milestone-start-date-planned" label="Milestone start date - Planned">
                  Milestone start date - Planned
                </Select.Option>
                <Select.Option value="milestone-start-date-actual" label="Milestone start date - Actual">
                  Milestone start date - Actual
                </Select.Option>
              </Select.OptGroup>
              <Select.OptGroup label="Milestone end date">
                <Select.Option value="milestone-end-date-planned" label="Milestone end date - Planned">
                  Milestone end date - Planned
                </Select.Option>
                <Select.Option value="milestone-end-date-actual" label="Milestone end date - Actual">
                  Milestone end date - Actual
                </Select.Option>
              </Select.OptGroup>
              <Select.OptGroup label="Checklist start date">
                <Select.Option value="checklist-start-date-planned" label="Checklist start date - Planned">
                  Checklist start date - Planned
                </Select.Option>
                <Select.Option value="checklist-start-date-actual" label="Checklist start date - Actual">
                  Checklist start date - Actual
                </Select.Option>
              </Select.OptGroup>
              <Select.OptGroup label="Checklist end date">
                <Select.Option value="checklist-end-date-planned" label="Checklist end date - Planned">
                  Checklist end date - Planned
                </Select.Option>
                <Select.Option value="checklist-end-date-actual" label="Checklist end date - Actual">
                  Checklist end date - Actual
                </Select.Option>
              </Select.OptGroup>
              <Select.OptGroup label="Stage start date">
                <Select.Option value="stage-start-date-planned" label="Stage start date - Planned">
                  Stage start date - Planned
                </Select.Option>
                <Select.Option value="stage-start-date-actual" label="Stage start date - Actual">
                  Stage start date - Actual
                </Select.Option>
              </Select.OptGroup>
              <Select.OptGroup label="Stage end date">
                <Select.Option value="stage-end-date-planned" label="Stage end date - Planned">
                  Stage end date - Planned
                </Select.Option>
                <Select.Option value="stage-end-date-actual" label="Stage end date - Actual">
                  Stage end date - Actual
                </Select.Option>
              </Select.OptGroup>
            </Select>

            {/* Dependent dropdown for checklist selection */}
            {(milestoneReferenceDateType === 'checklist-start-date' || milestoneReferenceDateType === 'checklist-end-date') && (
              <div style={{ marginTop: 16 }}>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  Which checklist?
                </Text>
                <Select
                  showSearch
                  placeholder="Select checklist"
                  value={milestoneReferenceChecklistId || undefined}
                  onChange={value => {
                    setMilestoneReferenceChecklistId(value)
                  }}
                  style={{ width: '100%' }}
                  optionFilterProp="label"
                >
                  {stages.map(stage => (
                    <Select.OptGroup key={stage.id} label={stage.stageLabel}>
                      {stage.subStages.map(subStage => (
                        <Select.Option
                          key={subStage.id}
                          value={subStage.id}
                          label={`${stage.stageLabel} - ${subStage.title || 'Untitled checklist group'}`}
                        >
                          {subStage.title || 'Untitled checklist group'}
                        </Select.Option>
                      ))}
                    </Select.OptGroup>
                  ))}
                </Select>
              </div>
            )}

            {/* Dependent dropdown for stage selection */}
            {(milestoneReferenceDateType === 'stage-start-date' || milestoneReferenceDateType === 'stage-end-date') && (
              <div style={{ marginTop: 16 }}>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  Which stage?
                </Text>
                <Select
                  showSearch
                  placeholder="Select stage"
                  value={milestoneReferenceStageKey || undefined}
                  onChange={value => {
                    setMilestoneReferenceStageKey(value as ProjectStage)
                  }}
                  style={{ width: '100%' }}
                  optionFilterProp="label"
                >
                  {stages.map(stage => (
                    <Select.Option
                      key={stage.stageKey}
                      value={stage.stageKey}
                      label={stage.stageLabel}
                    >
                      {stage.stageLabel}
                    </Select.Option>
                  ))}
                </Select>
              </div>
            )}

            {/* Dependent dropdown for milestone selection */}
            {(milestoneReferenceDateType === 'milestone-start-date' || milestoneReferenceDateType === 'milestone-end-date') && (
              <div style={{ marginTop: 16 }}>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  Which milestone?
                </Text>
                <Select
                  showSearch
                  placeholder="Select milestone"
                  value={milestoneReferenceMilestoneId || undefined}
                  onChange={value => {
                    setMilestoneReferenceMilestoneId(value)
                  }}
                  style={{ width: '100%' }}
                  optionFilterProp="label"
                >
                  {milestones
                    .filter(m => m.id !== editingMilestone?.id)
                    .map(milestone => (
                      <Select.Option
                        key={milestone.id}
                        value={milestone.id}
                        label={milestone.name}
                      >
                        {milestone.name}
                      </Select.Option>
                    ))}
                </Select>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Completion Target Modal */}
      <Modal
        title="Completion Target"
        open={isCompletionTargetModalOpen}
        onCancel={() => setIsCompletionTargetModalOpen(false)}
        onOk={() => setIsCompletionTargetModalOpen(false)}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={500}
        destroyOnClose
      >
        <div style={{ marginTop: 8 }}>
          <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 12 }}>
            What marks the milestone as completed?
          </Text>

          <div style={{ marginBottom: 16 }}>
            <Radio.Group
              value={completionTargetType}
              onChange={e => {
                setCompletionTargetType(e.target.value)
                setMilestoneLinkedChecklistIds([])
                setMilestoneLinkedStageKeys([])
              }}
              style={{ width: '100%' }}
            >
              <Radio value="checklist" style={{ fontSize: 14, marginBottom: 8 }}>
                Checklist
              </Radio>
              <Radio value="stage" style={{ fontSize: 14, marginBottom: 8 }}>
                Stage
              </Radio>
              <Radio value="project" style={{ fontSize: 14 }}>
                Project
              </Radio>
            </Radio.Group>
          </div>

          {completionTargetType === 'checklist' && (
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                Which checklist?
              </Text>
              <Select
                showSearch
                placeholder="Select checklist"
                style={{ width: '100%' }}
                value={milestoneLinkedChecklistIds[0] || undefined}
                onChange={value => {
                  setMilestoneLinkedChecklistIds([value])
                  setMilestoneLinkedStageKeys([])
                }}
                optionFilterProp="label"
              >
                {stages.map(stage => (
                  <Select.OptGroup key={stage.id} label={stage.stageLabel}>
                    {stage.subStages.map(subStage => (
                      <Select.Option
                        key={subStage.id}
                        value={subStage.id}
                        label={`${stage.stageLabel} - ${subStage.title || 'Untitled checklist group'}`}
                      >
                        {subStage.title || 'Untitled checklist group'}
                      </Select.Option>
                    ))}
                  </Select.OptGroup>
                ))}
              </Select>
            </div>
          )}

          {completionTargetType === 'stage' && (
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                Which stage?
              </Text>
              <Select
                showSearch
                placeholder="Select stage"
                style={{ width: '100%' }}
                value={milestoneLinkedStageKeys[0] || undefined}
                onChange={value => {
                  setMilestoneLinkedStageKeys([value as ProjectStage])
                  setMilestoneLinkedChecklistIds([])
                }}
                optionFilterProp="label"
              >
                {stages.map(stage => (
                  <Select.Option
                    key={stage.id}
                    value={stage.stageKey}
                    label={stage.stageLabel}
                  >
                    {stage.stageLabel}
                  </Select.Option>
                ))}
              </Select>
            </div>
          )}

          {(completionTargetType === 'project' ||
            (completionTargetType === 'checklist' && milestoneLinkedChecklistIds.length > 0) ||
            (completionTargetType === 'stage' && milestoneLinkedStageKeys.length > 0)) && (
              <div>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  Completion trigger
                </Text>
                <Radio.Group
                  value={completionTrigger}
                  onChange={e => setCompletionTrigger(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <Radio value="start-date" style={{ fontSize: 14, marginBottom: 8 }}>
                    Actual start date
                  </Radio>
                  <Radio value="end-date" style={{ fontSize: 14 }}>
                    Actual end date
                  </Radio>
                </Radio.Group>
              </div>
            )}

          {completionTargetType === 'checklist' && milestoneLinkedChecklistIds[0] && (
            <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #f0f0f0', paddingTop: 16 }}>
              <Button
                type="primary"
                onClick={() => {
                  const checklistId = milestoneLinkedChecklistIds[0]
                  let targetChecklist = null
                  for (const stage of stages) {
                    const sub = stage.subStages.find(s => s.id === checklistId)
                    if (sub) {
                      targetChecklist = sub
                      break
                    }
                  }

                  if (targetChecklist && targetChecklist.endDateDays) {
                    setMilestoneOffsetDays(targetChecklist.endDateDays)
                    setMilestoneOffsetDirection('after')
                    message.success(`Set target days to ${targetChecklist.endDateDays}`)
                  } else {
                    message.warning("Selected checklist doesn't have a duration set.")
                  }
                }}
              >
                Calculate Target Days
              </Button>
            </div>
          )}
        </div>
      </Modal>

      {/* Checklist Milestone Selection Modal */}
      <Modal
        title="Select Milestone"
        open={isChecklistMilestoneModalOpen}
        onCancel={() => {
          setIsChecklistMilestoneModalOpen(false)
          setEditingChecklistForMilestone(null)
          setSelectedChecklistMilestoneId(null)
        }}
        onOk={() => {
          if (editingChecklistForMilestone) {
            // Allow same milestone to be assigned to multiple checklists
            handleUpdateSubStage(
              editingChecklistForMilestone.stageId,
              editingChecklistForMilestone.subStageId,
              { linkedMilestoneId: selectedChecklistMilestoneId || undefined }
            )
            message.success('Milestone selected for this checklist')
          }
          setIsChecklistMilestoneModalOpen(false)
          setEditingChecklistForMilestone(null)
          setSelectedChecklistMilestoneId(null)
        }}
        okText="Save"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={500}
        destroyOnClose
      >
        <div style={{ marginTop: 16 }}>
          <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
            Select Milestone
          </Text>
          {(() => {

            // Show all milestones - allow same milestone to be assigned to multiple checklists
            const availableMilestones = milestones

            return (
              <>
                <Select
                  placeholder="Select milestone"
                  value={selectedChecklistMilestoneId || undefined}
                  onChange={(value) => setSelectedChecklistMilestoneId(value)}
                  style={{ width: '100%' }}
                  showSearch
                  allowClear
                  filterOption={(input, option) =>
                    String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {availableMilestones.map(milestone => (
                    <Select.Option
                      key={milestone.id}
                      value={milestone.id}
                      label={milestone.name}
                    >
                      {milestone.name}
                    </Select.Option>
                  ))}
                </Select>
                {availableMilestones.length === 0 && (
                  <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 8 }}>
                    {milestones.length === 0
                      ? 'No milestones available. Please create milestones first.'
                      : 'All milestones are already assigned to other checklists.'}
                  </Text>
                )}
              </>
            )
          })()}
        </div>
      </Modal>
    </div >
  )
}

export default TemplateBuilderPage
