import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { 
  Breadcrumb, 
  Button, 
  Input, 
  Select, 
  message, 
  Card,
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
  Checkbox,
  Popconfirm,
  Table,
  Tabs
} from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { 
  faHome, 
  faPlus, 
  faTrash, 
  faSave, 
  faChevronDown,
  faChevronUp,
  faGripVertical,
  faEdit,
  faFlag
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
import './TemplateBuilderPage.css'

dayjs.extend(isoWeek)

const { Title, Text } = Typography
const { Panel } = Collapse
const { TabPane } = Tabs

type ProjectStage = 'executive-project' | 'permitting' | 'installation-planning' | 'in-installation' | 'operational'

interface ChecklistItem {
  id: string
  description: string
  dataType: 'text' | 'multiple_choice' | 'image' | 'number' | 'date' | 'checkbox' | 'radio' | 'textarea' | 'dropdown'
  required?: boolean
  options?: string[]
}

interface SubStage {
  id: string
  title: string
  assignees: string[]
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
  isMilestoneChecklist?: boolean
}

interface Stage {
  id: string
  stageKey: ProjectStage
  stageLabel: string
  dateRange: [Dayjs | null, Dayjs | null] | null
  subStages: SubStage[]
}

interface KPITargetItem {
  id: string
  name: string
  targetDays?: number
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

interface MilestoneItem {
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
}

const TemplateBuilderPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [activeTab, setActiveTab] = useState<string>('template')
  
  // Stage configuration
  const stageOrder: ProjectStage[] = ['executive-project', 'permitting', 'installation-planning', 'in-installation', 'operational']
  const stageLabels: Record<ProjectStage, string> = {
    'executive-project': 'Executive Project',
    'permitting': 'Permitting',
    'installation-planning': 'Installation Planning',
    'in-installation': 'In Installation',
    'operational': 'Operational'
  }

  const getStageColor = (stage: ProjectStage): string => {
    const colors = {
      'executive-project': '#1890ff',
      'permitting': '#52c41a',
      'installation-planning': '#faad14',
      'in-installation': '#722ed1',
      'operational': '#13c2c2'
    }
    return colors[stage]
  }

  const getStageDateRange = (stage: ProjectStage): [Dayjs, Dayjs] => {
    const ranges: Record<ProjectStage, [string, string]> = {
      'executive-project': ['2024-01-15', '2024-02-28'],
      'permitting': ['2024-03-01', '2024-05-15'],
      'installation-planning': ['2024-05-16', '2024-08-31'],
      'in-installation': ['2024-07-01', '2024-11-30'],
      'operational': ['2024-12-01', '2024-12-31']
    }
    const range = ranges[stage]
    if (!range) {
      // Fallback for unknown stages - return a default date range
      return [dayjs('2024-01-01'), dayjs('2024-12-31')]
    }
    const [start, end] = range
    return [dayjs(start), dayjs(end)]
  }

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
          // Preserve milestone flag, or set it for first checklist in executive-project and permitting stages as mock data
          isMilestoneChecklist: subStage.isMilestoneChecklist !== undefined 
            ? subStage.isMilestoneChecklist 
            : (stage.stageKey === 'executive-project' && subIndex === 0) || (stage.stageKey === 'permitting' && subIndex === 0)
        }))
      }))
    }
    
    // Default: initialize with stages and some mock checklists with milestones
    return stageOrder.map((stageKey, stageIndex) => {
      const [startDate, endDate] = getStageDateRange(stageKey)
      const subStages: SubStage[] = []
      
      // Add mock checklists for demonstration
      if (stageKey === 'executive-project') {
        // Add a milestone checklist
        subStages.push({
          id: `substage_milestone_${stageKey}_1`,
          title: 'Project Charter Development',
          assignees: [],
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
  // Track which checklist is selected for each KPI target
  const [kpiTargetChecklistMap, setKpiTargetChecklistMap] = useState<Record<string, string>>({})
  // Track which checklist is selected for each milestone
  const [milestoneChecklistMap, setMilestoneChecklistMap] = useState<Record<string, string>>({})
  const [activeChecklistId, setActiveChecklistId] = useState<string | null>(null)
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null)
  const [expandedChecklists, setExpandedChecklists] = useState<string[]>([])
  const [expandedStages, setExpandedStages] = useState<string[]>([])
  const [hasInitializedExpansion, setHasInitializedExpansion] = useState<boolean>(false)
  // Edit mode: respect isEditMode from state if provided, otherwise false by default when viewing existing template, true when creating new
  const [isEditMode, setIsEditMode] = useState<boolean>(
    location.state?.isEditMode !== undefined 
      ? location.state.isEditMode 
      : !location.state?.templateData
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
        stages
      }))
      // Silent auto-save - no message to avoid spam while typing
    }

    const timeoutId = setTimeout(autoSave, 2000)
    return () => clearTimeout(timeoutId)
  }, [tempTitle, stages])

  // Set stage colors on collapse items
  useEffect(() => {
    const collapseItems = document.querySelectorAll('.template-stages-collapse .ant-collapse-item')
    collapseItems.forEach((item, index) => {
      if (index < stages.length) {
        const stageColor = getStageColor(stages[index].stageKey)
        ;(item as HTMLElement).style.setProperty('--stage-color', stageColor)
      }
    })
  }, [stages])

  // Expand all checklists and stages by default on initial load or when stages change
  useEffect(() => {
    // Get all subStage IDs from all stages
    const allChecklistIds = stages.flatMap(stage => 
      stage.subStages.map(subStage => subStage.id)
    )
    const allStageIds = stages.map(stage => stage.id)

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
      dateRange: null,
      items: []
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

  const handleUpdateStage = (stageId: string, updates: Partial<Stage>) => {
    setStages(prev =>
      prev.map(stage =>
        stage.id === stageId ? { ...stage, ...updates } : stage
      )
    )
  }

  // Calculate project duration in days
  const calculateProjectDuration = (): number | null => {
    const validStages = stages.filter(stage => 
      stage.dateRange && 
      stage.dateRange[0] && 
      stage.dateRange[1]
    )
    
    if (validStages.length === 0) return null
    
    const startDates = validStages.map(stage => stage.dateRange![0]!)
    const endDates = validStages.map(stage => stage.dateRange![1]!)
    
    // Find earliest start date
    let earliestStart = startDates[0]
    for (const date of startDates) {
      if (date.isBefore(earliestStart)) {
        earliestStart = date
      }
    }
    
    // Find latest end date
    let latestEnd = endDates[0]
    for (const date of endDates) {
      if (date.isAfter(latestEnd)) {
        latestEnd = date
      }
    }
    
    if (!earliestStart || !latestEnd) return null
    
    return latestEnd.diff(earliestStart, 'day') + 1 // +1 to include both start and end days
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

  const handleSaveTemplate = () => {
    // Keep TemplateData in state using Dayjs-based stages
    const finalTemplateData: TemplateData = {
      ...templateData,
      templateTitle: tempTitle,
      stages,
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
    { value: 'text', label: 'Text' },
    { value: 'multiple_choice', label: 'Multiple Choice' },
    { value: 'image', label: 'Image' },
    { value: 'number', label: 'Number' },
    { value: 'date', label: 'Date' },
    { value: 'checkbox', label: 'Checkbox' },
    { value: 'radio', label: 'Radio' },
    { value: 'dropdown', label: 'Dropdown' },
    { value: 'textarea', label: 'Long Text' }
  ]

  const getDataTypeLabel = (dataType: string): string => {
    const option = getDataTypeOptions().find(opt => opt.value === dataType)
    return option ? option.label : dataType.charAt(0).toUpperCase() + dataType.slice(1).replace(/_/g, ' ')
  }

  const getDataTypeColor = (dataType: string): string => {
    const colorMap: Record<string, string> = {
      'text': 'blue',
      'textarea': 'cyan',
      'multiple_choice': 'purple',
      'radio': 'purple',
      'checkbox': 'purple',
      'dropdown': 'purple',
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

  // Sortable Task Item Component
  const SortableTaskItem = React.memo(function SortableTaskItem({
    stageId,
    subStageId,
    item,
    editMode,
    renderChecklistItem
  }: {
    stageId: string
    subStageId: string
    item: ChecklistItem
    editMode: boolean
    renderChecklistItem: (stageId: string, subStageId: string, item: ChecklistItem, editMode: boolean) => React.ReactNode
  }) {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging
    } = useSortable({
      id: `${stageId}-checklist-${subStageId}-item-${item.id}`,
    })

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    }

    return (
      <div ref={setNodeRef} style={style} {...attributes}>
        <div className="checklist-task-item" style={{ position: 'relative' }}>
          {editMode && (
            <div
              {...listeners}
              style={{
                cursor: 'grab',
                position: 'absolute',
                left: '4px',
                top: '50%',
                transform: 'translateY(-50%)',
                padding: '4px',
                color: '#999',
                zIndex: 1
              }}
            >
              <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: '12px' }} />
            </div>
          )}
          <div style={{ marginLeft: editMode ? '24px' : '0' }}>
            {renderChecklistItem(stageId, subStageId, item, editMode)}
          </div>
        </div>
      </div>
    )
  })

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
  const NumberInput = React.memo(({ 
    value, 
    placeholder, 
    onSave,
    style
  }: { 
    value: number | undefined
    placeholder: string
    onSave: (newValue: number | null) => void
    style?: React.CSSProperties
  }) => {
    const [localValue, setLocalValue] = useState<number | null>(value ?? null)
    
    useEffect(() => {
      setLocalValue(value ?? null)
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
      <InputNumber
        value={localValue ?? undefined}
        onChange={(val) => setLocalValue(typeof val === 'number' ? val : null)}
        onBlur={handleBlur}
        onPressEnter={handlePressEnter}
        placeholder={placeholder}
        size="small"
        style={style}
        onClick={(e) => e.stopPropagation()}
      />
    )
  })

  const renderChecklistItem = (stageId: string, subStageId: string, item: ChecklistItem, editMode: boolean) => {
    return (
      <div
        key={item.id}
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
            <div style={{ fontSize: '13px', fontWeight: 500, padding: '4px 0' }}>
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
              <div style={{ padding: '4px 0' }}>
                {(item.options || []).map((option, idx) => (
                  <div key={idx} style={{ fontSize: '12px', marginBottom: '4px' }}>
                    • {option || 'Empty option'}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        
        {/* Preview-only inputs for text and textarea data types */}
        {(item.dataType === 'text' || item.dataType === 'textarea') && (
          <div className="task-options-container">
            {item.dataType === 'textarea' ? (
              <Input.TextArea
                placeholder="User will type a longer answer here"
                rows={3}
                style={{ fontSize: '12px', minHeight: '60px' }}
                bordered={false}
                disabled
              />
            ) : (
              <Input
                placeholder="User will type an answer here"
                style={{ fontSize: '12px' }}
                bordered={false}
                disabled
              />
            )}
          </div>
        )}
        
        {/* Preview-only input for number data type */}
        {item.dataType === 'number' && (
          <div className="task-options-container">
            <Input
              type="number"
              placeholder="User will enter a number"
              style={{ fontSize: '12px' }}
              bordered={false}
              disabled
            />
          </div>
        )}
        
        {/* Preview-only date picker for date data type */}
        {item.dataType === 'date' && (
          <div className="task-options-container">
            <DatePicker
              placeholder="User will select a date"
              style={{ width: '100%', fontSize: '12px' }}
              size="small"
              disabled
            />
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

  // KPI Target state
  const [isKpiTargetModalOpen, setIsKpiTargetModalOpen] = useState(false)
  const [isKpiTargetEndDateModalOpen, setIsKpiTargetEndDateModalOpen] = useState(false)
  const [isKpiTargetStartRuleModalOpen, setIsKpiTargetStartRuleModalOpen] = useState(false)
  const [isKpiTargetStartReferenceModalOpen, setIsKpiTargetStartReferenceModalOpen] = useState(false)
  const [isKpiTargetCompletionTargetModalOpen, setIsKpiTargetCompletionTargetModalOpen] = useState(false)
  const [isKpiTargetNameModalOpen, setIsKpiTargetNameModalOpen] = useState(false)
  const [isChecklistKpiTargetModalOpen, setIsChecklistKpiTargetModalOpen] = useState(false)
  const [editingChecklistForKpiTarget, setEditingChecklistForKpiTarget] = useState<{ stageId: string; subStageId: string } | null>(null)
  const [selectedChecklistKpiTargetId, setSelectedChecklistKpiTargetId] = useState<string | null>(null)
  const [editingKpiTarget, setEditingKpiTarget] = useState<KPITargetItem | null>(null)
  const [kpiTargetNameInput, setKpiTargetNameInput] = useState('')
  const [kpiTargetDateType, setKpiTargetDateType] = useState<'start-date' | 'signature-date' | 'checklist-start-date' | 'milestone-start-date' | 'milestone-end-date'>('signature-date')
  const [kpiTargetStartDateSource, setKpiTargetStartDateSource] = useState<'actual' | 'planned'>('actual')
  const [kpiTargetReferenceDateType, setKpiTargetReferenceDateType] = useState<'signature' | 'start-date' | 'end-date' | 'milestone-start-date' | 'milestone-end-date' | 'checklist-start-date' | 'checklist-end-date' | 'stage-start-date' | 'stage-end-date'>('signature')
  const [kpiTargetReferenceDateSource, setKpiTargetReferenceDateSource] = useState<'actual' | 'planned' | null>(null)
  const [kpiTargetReferenceChecklistId, setKpiTargetReferenceChecklistId] = useState<string | null>(null)
  const [kpiTargetReferenceStageKey, setKpiTargetReferenceStageKey] = useState<ProjectStage | null>(null)
  const [kpiTargetReferenceMilestoneId, setKpiTargetReferenceMilestoneId] = useState<string | null>(null)
  const [kpiTargetOffsetDirection, setKpiTargetOffsetDirection] = useState<'after' | 'before' | null>('after')
  const [kpiTargetOffsetDays, setKpiTargetOffsetDays] = useState<number | null>(150)
  const [kpiTargetEndRuleDirection, setKpiTargetEndRuleDirection] = useState<'after' | 'before' | null>('after')
  const [kpiTargetEndRuleDays, setKpiTargetEndRuleDays] = useState<number | null>(150)
  const [kpiTargetEndRuleUnit, setKpiTargetEndRuleUnit] = useState<'days' | 'weeks' | 'months'>('days')
  const [kpiTargetEndDateMode, setKpiTargetEndDateMode] = useState<'duration' | 'date-reference'>('duration')
  const [kpiTargetEndReferenceDateType, setKpiTargetEndReferenceDateType] = useState<'signature' | 'start-date' | 'end-date' | 'milestone-start-date' | 'milestone-end-date' | 'checklist-start-date' | 'checklist-end-date' | 'stage-start-date' | 'stage-end-date'>('start-date')
  const [kpiTargetEndReferenceDateSource, setKpiTargetEndReferenceDateSource] = useState<'actual' | 'planned' | null>('actual')
  const [kpiTargetEndReferenceChecklistId, setKpiTargetEndReferenceChecklistId] = useState<string | null>(null)
  const [kpiTargetEndReferenceStageKey, setKpiTargetEndReferenceStageKey] = useState<ProjectStage | null>(null)
  const [kpiTargetEndReferenceMilestoneId, setKpiTargetEndReferenceMilestoneId] = useState<string | null>(null)
  const [kpiTargetEndMode, setKpiTargetEndMode] = useState<'duration' | 'completion'>('duration')
  const [kpiTargetLinkedStageKeys, setKpiTargetLinkedStageKeys] = useState<ProjectStage[]>([])
  const [kpiTargetLinkedChecklistIds, setKpiTargetLinkedChecklistIds] = useState<string[]>([])
  const [kpiTargetCompletionTargetType, setKpiTargetCompletionTargetType] = useState<'checklist' | 'stage' | 'project'>('stage')
  const [kpiTargetCompletionTrigger, setKpiTargetCompletionTrigger] = useState<'start-date' | 'end-date'>('end-date')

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
  const [milestoneEndMode, setMilestoneEndMode] = useState<'duration' | 'completion'>('duration')
  const [milestoneLinkedStageKeys, setMilestoneLinkedStageKeys] = useState<ProjectStage[]>([])
  const [milestoneLinkedChecklistIds, setMilestoneLinkedChecklistIds] = useState<string[]>([])
  const [completionTargetType, setCompletionTargetType] = useState<'checklist' | 'stage' | 'project'>('stage')
  const [completionTrigger, setCompletionTrigger] = useState<'start-date' | 'end-date'>('end-date')

  const handleAddMilestoneClick = () => {
    // Only allow adding milestones in edit mode
    if (!isEditMode) return
    setEditingMilestone(null)
    setMilestoneNameInput('')
    setMilestoneDateType('signature-date')
    setMilestoneStartDateSource('actual')
    setMilestoneReferenceDateType('signature')
    setMilestoneReferenceDateSource(null)
    setMilestoneReferenceChecklistId(null)
    setMilestoneReferenceStageKey(null)
    setMilestoneOffsetDirection(null)
    setMilestoneOffsetDays(null)
    setMilestoneEndRuleDirection('after')
    setMilestoneEndRuleDays(150)
    setMilestoneEndRuleUnit('days')
    setMilestoneEndDateMode('duration')
    setMilestoneEndReferenceDateType('start-date')
    setMilestoneEndReferenceDateSource('actual')
    setMilestoneEndReferenceChecklistId(null)
    setMilestoneEndReferenceStageKey(null)
    setMilestoneEndMode('duration')
    setMilestoneLinkedStageKeys([])
    setMilestoneLinkedChecklistIds([])
    setCompletionTargetType('stage')
    setCompletionTrigger('end-date')
    setIsMilestoneModalOpen(true)
  }

  const handleEditMilestoneClick = (milestone: MilestoneItem) => {
    setEditingMilestone(milestone)
    setMilestoneNameInput(milestone.name)
    setMilestoneDateType(milestone.dateType || 'signature-date')
    setMilestoneStartDateSource(milestone.startDateSource || 'actual')
    
    // Infer reference date type from existing milestone data
    if (milestone.dateType === 'signature-date') {
      setMilestoneReferenceDateType('signature')
      setMilestoneReferenceDateSource(null)
    } else if (milestone.dateType === 'checklist-start-date') {
      setMilestoneReferenceDateType('checklist-start-date')
      setMilestoneReferenceDateSource(milestone.startDateSource || 'actual')
      setMilestoneReferenceChecklistId(milestone.linkedChecklistItemIds?.[0] || null)
    } else {
      setMilestoneReferenceDateType('start-date')
      setMilestoneReferenceDateSource(milestone.startDateSource || 'actual')
    }
    setMilestoneReferenceStageKey(milestone.linkedStageKeys?.[0] || null)
    
    setMilestoneOffsetDirection(milestone.offsetDirection || null)
    setMilestoneOffsetDays(
      typeof milestone.offsetDays === 'number' ? milestone.offsetDays : null
    )
    
    // Initialize end date state (defaults for now, can be extended when milestone data structure includes end date info)
    setMilestoneEndRuleDirection('after')
    setMilestoneEndRuleDays(150)
    setMilestoneEndRuleUnit('days')
    setMilestoneEndDateMode('duration')
    setMilestoneEndReferenceDateType('start-date')
    setMilestoneEndReferenceDateSource('actual')
    setMilestoneEndReferenceChecklistId(null)
    setMilestoneEndReferenceStageKey(null)
    
    setMilestoneEndMode(
      typeof milestone.offsetDays === 'number' ? 'duration' : 'completion'
    )
    setMilestoneLinkedStageKeys(milestone.linkedStageKeys || [])
    setMilestoneLinkedChecklistIds(milestone.linkedChecklistItemIds || [])
    // Infer completion target type
    if (milestone.completionTargetType) {
      setCompletionTargetType(milestone.completionTargetType)
    } else if (milestone.linkedChecklistItemIds && milestone.linkedChecklistItemIds.length > 0) {
      setCompletionTargetType('checklist')
    } else if (milestone.linkedStageKeys && milestone.linkedStageKeys.length > 0) {
      setCompletionTargetType('stage')
    } else {
      setCompletionTargetType('project')
    }
    setCompletionTrigger(milestone.completionTrigger || 'end-date')
    setIsMilestoneModalOpen(true)
  }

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

  const handleDeleteMilestone = (milestoneId: string) => {
    setMilestones(prev => prev.filter(milestone => milestone.id !== milestoneId))
  }

  // KPI Target handlers (similar to milestone handlers)
  const handleAddKpiTargetClick = () => {
    if (!isEditMode) return
    setIsKpiTargetModalOpen(true)
    setEditingKpiTarget(null)
    setKpiTargetNameInput('')
    setKpiTargetDateType('signature-date')
    setKpiTargetStartDateSource('actual')
    setKpiTargetReferenceDateType('signature')
    setKpiTargetReferenceDateSource(null)
    setKpiTargetReferenceChecklistId(null)
    setKpiTargetReferenceStageKey(null)
    setKpiTargetOffsetDirection(null)
    setKpiTargetOffsetDays(null)
    setKpiTargetEndRuleDirection('after')
    setKpiTargetEndRuleDays(150)
    setKpiTargetEndRuleUnit('days')
    setKpiTargetEndDateMode('duration')
    setKpiTargetEndReferenceDateType('start-date')
    setKpiTargetEndReferenceDateSource('actual')
    setKpiTargetEndReferenceChecklistId(null)
    setKpiTargetEndReferenceStageKey(null)
    setKpiTargetEndMode('duration')
    setKpiTargetLinkedStageKeys([])
    setKpiTargetLinkedChecklistIds([])
    setKpiTargetCompletionTargetType('stage')
    setKpiTargetCompletionTrigger('end-date')
  }

  const handleEditKpiTargetClick = (kpiTarget: KPITargetItem) => {
    setEditingKpiTarget(kpiTarget)
    setKpiTargetNameInput(kpiTarget.name)
    setKpiTargetDateType(kpiTarget.dateType || 'signature-date')
    setKpiTargetStartDateSource(kpiTarget.startDateSource || 'actual')
    
    if (kpiTarget.dateType === 'signature-date') {
      setKpiTargetReferenceDateType('signature')
      setKpiTargetReferenceDateSource(null)
    } else if (kpiTarget.dateType === 'checklist-start-date') {
      setKpiTargetReferenceDateType('checklist-start-date')
      setKpiTargetReferenceDateSource(kpiTarget.startDateSource || 'actual')
      setKpiTargetReferenceChecklistId(kpiTarget.linkedChecklistItemIds?.[0] || null)
    } else {
      setKpiTargetReferenceDateType('start-date')
      setKpiTargetReferenceDateSource(kpiTarget.startDateSource || 'actual')
    }
    setKpiTargetReferenceStageKey(kpiTarget.linkedStageKeys?.[0] || null)
    setKpiTargetOffsetDirection(kpiTarget.offsetDirection || null)
    setKpiTargetOffsetDays(typeof kpiTarget.offsetDays === 'number' ? kpiTarget.offsetDays : null)
    setKpiTargetEndRuleDirection('after')
    setKpiTargetEndRuleDays(150)
    setKpiTargetEndRuleUnit('days')
    setKpiTargetEndDateMode('duration')
    setKpiTargetEndReferenceDateType('start-date')
    setKpiTargetEndReferenceDateSource('actual')
    setKpiTargetEndReferenceChecklistId(null)
    setKpiTargetEndReferenceStageKey(null)
    setKpiTargetEndMode(typeof kpiTarget.offsetDays === 'number' ? 'duration' : 'completion')
    setKpiTargetLinkedStageKeys(kpiTarget.linkedStageKeys || [])
    setKpiTargetLinkedChecklistIds(kpiTarget.linkedChecklistItemIds || [])
    
    if (kpiTarget.completionTargetType) {
      setKpiTargetCompletionTargetType(kpiTarget.completionTargetType)
    } else if (kpiTarget.linkedChecklistItemIds && kpiTarget.linkedChecklistItemIds.length > 0) {
      setKpiTargetCompletionTargetType('checklist')
    } else if (kpiTarget.linkedStageKeys && kpiTarget.linkedStageKeys.length > 0) {
      setKpiTargetCompletionTargetType('stage')
    } else {
      setKpiTargetCompletionTargetType('project')
    }
    setKpiTargetCompletionTrigger(kpiTarget.completionTrigger || 'end-date')
    setIsKpiTargetModalOpen(true)
  }

  const handleSaveKpiTarget = () => {
    const name = kpiTargetNameInput.trim()
    if (!name) {
      message.error('Please enter a KPI target name')
      return
    }

    const offsetDirectionToSave = kpiTargetEndMode === 'duration' ? kpiTargetOffsetDirection || undefined : undefined
    const offsetDaysToSave = kpiTargetEndMode === 'duration' ? kpiTargetOffsetDays || undefined : undefined

    if (editingKpiTarget) {
      setKpiTargets(prev =>
        prev.map(k =>
          k.id === editingKpiTarget.id
            ? {
                ...k,
                name,
                targetDays: k.targetDays, // Preserve existing targetDays
                dateType: kpiTargetDateType,
                startDateSource: kpiTargetDateType === 'start-date' ? kpiTargetStartDateSource : undefined,
                offsetDirection: offsetDirectionToSave,
                offsetDays: offsetDaysToSave,
                linkedStageKeys: kpiTargetLinkedStageKeys.length ? kpiTargetLinkedStageKeys : undefined,
                linkedChecklistItemIds: kpiTargetLinkedChecklistIds.length ? kpiTargetLinkedChecklistIds : undefined,
                completionTargetType: kpiTargetCompletionTargetType,
                completionTrigger: kpiTargetCompletionTrigger
              }
            : k
        )
      )
    } else {
      setKpiTargets(prev => [
        ...prev,
        {
          id: `kpi_target_${Date.now()}`,
          name,
          dateType: kpiTargetDateType,
          startDateSource: kpiTargetDateType === 'start-date' ? kpiTargetStartDateSource : undefined,
          offsetDirection: offsetDirectionToSave,
          offsetDays: offsetDaysToSave,
          linkedStageKeys: kpiTargetLinkedStageKeys.length ? kpiTargetLinkedStageKeys : undefined,
          linkedChecklistItemIds: kpiTargetLinkedChecklistIds.length ? kpiTargetLinkedChecklistIds : undefined,
          completionTargetType: kpiTargetCompletionTargetType,
          completionTrigger: kpiTargetCompletionTrigger
        }
      ])
    }

    setIsKpiTargetModalOpen(false)
    setEditingKpiTarget(null)
    setKpiTargetNameInput('')
    setKpiTargetDateType('start-date')
    setKpiTargetStartDateSource('actual')
    setKpiTargetOffsetDirection(null)
    setKpiTargetOffsetDays(null)
    setKpiTargetLinkedStageKeys([])
    setKpiTargetLinkedChecklistIds([])
  }

  const handleDeleteKpiTarget = (kpiTargetId: string) => {
    setKpiTargets(prev => prev.filter(kpiTarget => kpiTarget.id !== kpiTargetId))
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
        assignees: []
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
      const targetStage = stages.find(s => s.id === targetStageId)
      const targetChecklist = targetStage?.subStages.find(s => s.id === targetChecklistId)
      
      if (targetChecklist) {
        setStages(prev =>
          prev.map(stage => {
            if (stage.id === activeParsed.stageId) {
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
            }
            if (stage.id === targetStageId) {
              // Add to target checklist
              return {
                ...stage,
                subStages: stage.subStages.map(sub =>
                  sub.id === targetChecklistId
                    ? {
                        ...sub,
                        items: [...sub.items, sourceTask]
                      }
                    : sub
                )
              }
            }
            return stage
          })
        )
      }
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

  // Sortable Checklist Item Component
  const SortableChecklistItem = React.memo(function SortableChecklistItem({
    stageId,
    subStage,
    onUpdateSubStage,
    onAddChecklistItem,
    onDeleteSubStage,
    renderChecklistItem,
    isExpanded,
    onToggleExpand,
    isEditMode,
    milestones,
    checklistsInStage
  }: {
    stageId: string
    subStage: SubStage
    onUpdateSubStage: (stageId: string, subStageId: string, updates: Partial<SubStage>) => void
    onAddChecklistItem: (stageId: string, subStageId: string) => void
    onDeleteSubStage: (stageId: string, subStageId: string) => void
    renderChecklistItem: (stageId: string, subStageId: string, item: ChecklistItem, editMode: boolean) => React.ReactNode
    isExpanded: boolean
    onToggleExpand: (checklistId: string, expanded: boolean) => void
    isEditMode: boolean
    milestones: MilestoneItem[]
    checklistsInStage: SubStage[]
  }) {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging
    } = useSortable({
      id: `${stageId}-checklist-${subStage.id}`,
    })

    // Local state for input to prevent focus loss
    const [localTitle, setLocalTitle] = useState(subStage.title)
    
    // Sync local state when subStage.title changes externally
    useEffect(() => {
      setLocalTitle(subStage.title)
    }, [subStage.title])

    // Save handler - called on blur or Enter key
    const handleSave = () => {
      if (localTitle !== subStage.title && localTitle.trim() !== '') {
        onUpdateSubStage(stageId, subStage.id, { title: localTitle })
      } else if (localTitle.trim() === '') {
        // Reset to original if empty
        setLocalTitle(subStage.title)
      }
    }

    // Memoize the activeKey to prevent unnecessary re-renders
    const activeKey = useMemo(() => {
      return isExpanded ? [subStage.id] : []
    }, [isExpanded, subStage.id])

    // Memoize the onChange handler
    const handleCollapseChange = useCallback((keys: string | string[]) => {
      if (Array.isArray(keys)) {
        onToggleExpand(subStage.id, keys.includes(subStage.id))
      }
    }, [subStage.id, onToggleExpand])

    // Format milestone text for display
    const formatStartDate = (subStage: SubStage): string => {
      if (subStage.startDateType === 'signature-date' && subStage.startDateDays != null) {
        return `${subStage.startDateDays} day${subStage.startDateDays !== 1 ? 's' : ''} from signature date`
      }
      return ''
    }

    const formatEndDate = (subStage: SubStage): string => {
      if (subStage.endDateType) {
        if (subStage.endDateType === 'signature-date') {
          return 'Signature Date'
        } else if (subStage.endDateType === 'project-specific-day') {
          const direction = subStage.endDateDirection === 'before' ? 'Before' : subStage.endDateDirection === 'after' ? 'After' : 'Exactly'
          const source = subStage.endDateSource === 'planned' ? 'Planned' : 'Actual'
          if (subStage.endDateDirection === 'exactly') {
            return `Project ${source} Exactly`
          } else {
            const days = subStage.endDateDays || 0
            return `Project ${source} ${direction} ${days} day${days !== 1 ? 's' : ''}`
          }
        } else if (subStage.endDateType === 'checklist-specific-day') {
          const direction = subStage.endDateDirection === 'before' ? 'Before' : subStage.endDateDirection === 'after' ? 'After' : 'Exactly'
          if (subStage.endDateDirection === 'exactly') {
            return 'Checklist Exactly'
          } else {
            const days = subStage.endDateDays || 0
            return `Checklist ${direction} ${days} day${days !== 1 ? 's' : ''}`
          }
        }
      } else if (subStage.endDateDays) {
        // If only duration is set (no endDateType), show duration
        return `${subStage.endDateDays} day${subStage.endDateDays !== 1 ? 's' : ''}`
      }
      return ''
    }

    const formatMilestoneText = (subStage: SubStage): string => {
      const parts: string[] = []
      
      const endText = formatEndDate(subStage)
      if (endText) {
        parts.push(`End: ${endText}`)
      }
      
      return parts.join(' | ') || 'Milestone'
    }

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    }

    return (
      <div 
        ref={setNodeRef} 
        style={style} 
        {...attributes}
        className={subStage.linkedMilestoneId ? 'milestone-checklist-wrapper' : ''}
      >
        <Collapse
          ghost
          className="checklist-collapse"
          activeKey={activeKey}
          onChange={handleCollapseChange}
          expandIconPosition="end"
          expandIcon={({ isActive }) => (
            <FontAwesomeIcon 
              icon={faChevronDown} 
              style={{ 
                transform: isActive ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.3s',
                fontSize: '12px'
              }} 
            />
          )}
        >
          <Collapse.Panel
            key={subStage.id}
            className={`checklist-panel ${subStage.linkedMilestoneId ? 'milestone-checklist' : ''}`}
            header={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 8 }}>
                <div className="checklist-header-wrapper" style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {isEditMode && (
                    <div
                      {...listeners}
                      style={{
                        cursor: 'grab',
                        display: 'inline-flex',
                        alignItems: 'center',
                        marginRight: '0',
                        padding: '4px',
                        color: '#999',
                        flexShrink: 0
                      }}
                    >
                      <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: '12px' }} />
                    </div>
                  )}
                  {isEditMode ? (
                    <>
                      <Tooltip title={(subStage.isMilestoneChecklist || subStage.linkedMilestoneId) ? formatMilestoneText(subStage) || "Milestone Checklist" : "Click to select milestone"}>
                        {subStage.linkedMilestoneId ? (
                          <Popconfirm
                            title="Are you sure you want to remove the milestone from this checklist?"
                            okText="Yes"
                            cancelText="No"
                            onConfirm={(e?: React.MouseEvent) => {
                              e?.stopPropagation()
                              handleUpdateSubStage(stageId, subStage.id, { linkedMilestoneId: undefined })
                              message.success('Milestone removed from checklist')
                            }}
                            onCancel={(e?: React.MouseEvent) => {
                              e?.stopPropagation()
                            }}
                          >
                            <Button
                              type="text"
                              size="small"
                              icon={<FontAwesomeIcon icon={faFlag} />}
                              onClick={(e) => {
                                e.stopPropagation()
                              }}
                              style={{
                                padding: '0 7px',
                                height: '24px',
                                color: '#722ed1',
                                background: 'rgba(114, 46, 209, 0.06)',
                                border: 'none',
                                borderRadius: '4px',
                                transition: 'all 0.2s',
                                flexShrink: 0,
                                fontWeight: 500
                              }}
                              className="milestone-flag-button"
                            />
                          </Popconfirm>
                        ) : (
                          <Button
                            type="text"
                            size="small"
                            icon={<FontAwesomeIcon icon={faFlag} />}
                            onClick={(e) => {
                              e.stopPropagation()
                              setEditingChecklistForMilestone({ stageId, subStageId: subStage.id })
                              setSelectedChecklistMilestoneId(subStage.linkedMilestoneId || null)
                              setIsChecklistMilestoneModalOpen(true)
                            }}
                            style={{
                              padding: '0 7px',
                              height: '24px',
                              color: '#595959',
                              background: 'rgba(0, 0, 0, 0.06)',
                              border: 'none',
                              borderRadius: '4px',
                              transition: 'all 0.2s',
                              flexShrink: 0,
                              fontWeight: 500
                            }}
                            className="milestone-flag-button"
                          />
                        )}
                      </Tooltip>
                    <Input
                      value={localTitle}
                      onChange={(e) => {
                        e.stopPropagation()
                        setLocalTitle(e.target.value)
                      }}
                      onBlur={handleSave}
                      onPressEnter={handleSave}
                      placeholder="Checklist title"
                      className="checklist-title-input"
                      onClick={(e) => e.stopPropagation()}
                      onFocus={(e) => e.stopPropagation()}
                      autoComplete="off"
                      style={{ flex: 1, minWidth: 0 }}
                    />
                    </>
                  ) : (
                    <>
                      {subStage.linkedMilestoneId && (
                        <Tooltip title={formatMilestoneText(subStage) || "Milestone Checklist"}>
                          <FontAwesomeIcon 
                            icon={faFlag} 
                            style={{ 
                              fontSize: '12px', 
                              color: '#722ed1',
                              flexShrink: 0
                            }} 
                          />
                        </Tooltip>
                      )}
                    <div style={{ fontSize: '14px', fontWeight: 500, padding: '4px 0' }}>
                      {subStage.title || 'Untitled checklist'}
                    </div>
                    </>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexShrink: 0 }}>
                  {isEditMode ? (
                    <>
                      {/* Start: n days from signature date */}
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
                        <Text style={{ fontSize: '12px', color: '#262626' }}>start :</Text>
                        <NumberInput
                          value={subStage.startDateDays}
                          onSave={(value) => {
                            const updates: Partial<SubStage> = {
                              startDateType: value != null ? 'signature-date' : undefined,
                              startDateDays: value ?? undefined
                            }
                            onUpdateSubStage(stageId, subStage.id, updates)
                          }}
                          placeholder="enter no of days"
                          style={{ width: 140 }}
                        />
                        <Text style={{ fontSize: '12px', color: '#262626' }}>days from signature date</Text>
                      </div>
                      
                      {/* Duration */}
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
                        <Text style={{ fontSize: '12px', color: '#262626' }}>Duration</Text>
                        <NumberInput
                          value={subStage.endDateDays}
                          onSave={(value) => {
                            onUpdateSubStage(stageId, subStage.id, { endDateDays: value ?? undefined })
                          }}
                          placeholder="enter no of days"
                          style={{ width: 140 }}
                        />
              </div>
                          </>
                  ) : (
                    (subStage.startDateType || subStage.endDateDays || subStage.endDateType || subStage.linkedMilestoneId) && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {subStage.startDateType && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Text type="secondary" style={{ fontSize: 12, fontWeight: 500 }}>
                              Start:
                            </Text>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {formatStartDate(subStage)}
                            </Text>
                      </div>
                        )}
                        {subStage.linkedMilestoneId && (
                          <FontAwesomeIcon
                            icon={faFlag}
                            style={{ fontSize: '12px', color: '#722ed1' }}
                      />
                        )}
                    </div>
                    )
                  )}
                </div>
              </div>
            }
            extra={
              isEditMode && (
                <Space size="small" onClick={(e) => e.stopPropagation()}>
                  <Button
                    type="text"
                    icon={<FontAwesomeIcon icon={faTrash} />}
                    onClick={() => onDeleteSubStage(stageId, subStage.id)}
                    size="small"
                    className="delete-checklist-button"
                  />
                </Space>
              )
            }
          >
            <Card
              className="checklist-card"
              bodyStyle={{ padding: '10px' }}
            >
              {/* Checklist Tasks */}
              <div className="checklist-tasks-container">
                <SortableContext
                  items={subStage.items.map(item => `${stageId}-checklist-${subStage.id}-item-${item.id}`)}
                  strategy={verticalListSortingStrategy}
                >
                  {subStage.items.map((item) => (
                    <SortableTaskItem
                      key={item.id}
                      stageId={stageId}
                      subStageId={subStage.id}
                      item={item}
                      editMode={isEditMode}
                      renderChecklistItem={renderChecklistItem}
                    />
                  ))}
                </SortableContext>
                
                {subStage.items.length === 0 && (
                  <div className="empty-checklist-message">
                    No tasks yet. Click "Add Task" below to add a task to this checklist.
                  </div>
                )}

                {isEditMode && (
                  <div style={{ marginTop: 8 }}>
                    <Button
                      type="dashed"
                      block
                      onClick={() => onAddChecklistItem(stageId, subStage.id)}
                      className="add-task-button"
                    >
                      + Add Task
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          </Collapse.Panel>
        </Collapse>
      </div>
    )
  }, (prevProps, nextProps) => {
    // Return true if props are equal (skip re-render), false if different (should re-render)
    // Only re-render if these specific props change
    const propsEqual = (
      prevProps.stageId === nextProps.stageId &&
      prevProps.subStage.id === nextProps.subStage.id &&
      prevProps.subStage.title === nextProps.subStage.title &&
      prevProps.isExpanded === nextProps.isExpanded &&
      prevProps.subStage.items.length === nextProps.subStage.items.length
    )
    return propsEqual
  })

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
    const allStageIds = stages.map(stage => stage.id)
    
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
    const allStageIds = stages.map(stage => stage.id)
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
        {/* KPI Target Definition and Milestone Definition Section - Accordion */}
        <Collapse
          ghost
          className="template-stages-collapse"
          expandIconPosition="end"
          expandIcon={({ isActive }) => (
            <FontAwesomeIcon 
              icon={faChevronDown} 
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
            <div style={{ display: 'flex', flexDirection: 'row', gap: 24, alignItems: 'flex-start' }}>
              {/* KPI Target Definition Table */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <Title level={5} style={{ margin: '0 0 12px 0', color: '#262626', fontSize: '14px', fontWeight: 600 }}>
                  KPI Target Definition
                </Title>
                <div style={{ border: '1px solid rgba(0, 0, 0, 0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                  <Table
                    dataSource={kpiTargets}
                    rowKey="id"
                    pagination={false}
                    size="small"
                    bordered={false}
                    scroll={{ x: 'max-content' }}
                    columns={[
                {
                  title: '#',
                  key: 'sno',
                  width: 60,
                  render: (_: any, __: any, index: number) => (
                    <Text style={{ fontSize: '12px', color: '#262626' }}>
                      {index + 1}
                    </Text>
                  )
                },
                {
                  title: 'KPI Target Name',
                  key: 'name',
                  dataIndex: 'name',
                  render: (text: string) => (
                    <Text style={{ fontSize: '13px', color: '#262626', fontWeight: 500 }}>
                      {text}
                    </Text>
                  )
                },
                {
                  title: 'Target Days',
                  key: 'targetDays',
                  width: 150,
                  render: (_: any, record: KPITargetItem) => {
                    if (!isEditMode) {
                      return (
                        <Text style={{ fontSize: '13px', color: '#262626' }}>
                          {record.targetDays != null ? record.targetDays : '-'}
                        </Text>
                      )
                    }
                    
                    return (
                      <InputNumber
                        min={0}
                        placeholder="Enter days"
                        value={record.targetDays ?? undefined}
                        onChange={(value) => {
                          setKpiTargets(prev =>
                            prev.map(kpiTarget =>
                              kpiTarget.id === record.id
                                ? { ...kpiTarget, targetDays: typeof value === 'number' ? value : undefined }
                                : kpiTarget
                            )
                          )
                        }}
                        style={{ width: '100%' }}
                        size="small"
                      />
                    )
                  }
                }
              ]}
                  />
                </div>
              </div>

              {/* Milestone Definition Table */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <Title level={5} style={{ margin: '0 0 12px 0', color: '#262626', fontSize: '14px', fontWeight: 600 }}>
                  Milestone Definition
                </Title>
                <div style={{ border: '1px solid rgba(0, 0, 0, 0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                  <Table
                    dataSource={milestones}
                    rowKey="id"
                    pagination={false}
                    size="small"
                    bordered={false}
                    scroll={{ x: 'max-content' }}
                    columns={[
                {
                  title: '#',
                  key: 'sno',
                  width: 60,
                  render: (_: any, __: any, index: number) => (
                    <Text style={{ fontSize: '12px', color: '#262626' }}>
                      {index + 1}
                    </Text>
                  )
                },
                {
                  title: 'Milestone Name',
                  key: 'name',
                  dataIndex: 'name',
                  render: (text: string) => (
                    <Text style={{ fontSize: '13px', color: '#262626', fontWeight: 500 }}>
                      {text}
                    </Text>
                  )
                },
                {
                  title: 'Checklist',
                  key: 'checklist',
                  width: 300,
                  render: (_: any, record: MilestoneItem) => {
                    // Get all checklists from all stages
                    const allChecklists = stages.flatMap(stage =>
                      stage.subStages.map(subStage => ({
                        id: subStage.id,
                        title: subStage.title || 'Untitled checklist',
                        stageLabel: stage.stageLabel,
                        stageId: stage.id
                      }))
                    )
                    
                    if (!isEditMode) {
                      // Show selected checklist name in view mode
                      const selectedChecklistId = milestoneChecklistMap[record.id]
                      const selectedChecklist = allChecklists.find(c => c.id === selectedChecklistId)
                      return selectedChecklist ? (
                        <Text style={{ fontSize: '13px', color: '#262626' }}>
                          {selectedChecklist.stageLabel} - {selectedChecklist.title}
                        </Text>
                      ) : (
                        <Text type="secondary" style={{ fontSize: '13px' }}>-</Text>
                      )
                    }
                    
                    return (
                      <Select
                        placeholder="Select checklist"
                        value={milestoneChecklistMap[record.id] || undefined}
                        onChange={(value) => {
                          // Only allow one checklist per milestone
                          // If selecting a checklist, unlink it from other milestones first
                          if (value) {
                            setMilestoneChecklistMap(prev => {
                              const newMap = { ...prev }
                              // Remove this checklist from other milestones
                              Object.keys(newMap).forEach(milestoneId => {
                                if (newMap[milestoneId] === value && milestoneId !== record.id) {
                                  delete newMap[milestoneId]
                                }
                              })
                              // Set for current milestone
                              newMap[record.id] = value
                              return newMap
                            })
                          } else {
                            setMilestoneChecklistMap(prev => {
                              const newMap = { ...prev }
                              delete newMap[record.id]
                              return newMap
                            })
                          }
                        }}
                        style={{ width: '100%' }}
                        size="small"
                        allowClear
                        showSearch
                        disabled={!isEditMode}
                        filterOption={(input, option) =>
                          String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                      >
                        {allChecklists.map(checklist => (
                          <Select.Option
                            key={checklist.id}
                            value={checklist.id}
                            label={`${checklist.stageLabel} - ${checklist.title}`}
                          >
                            {checklist.stageLabel} - {checklist.title}
                          </Select.Option>
                        ))}
                      </Select>
                    )
                  }
                }
              ]}
                  />
                </div>
              </div>
            </div>
          </Panel>
        </Collapse>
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
          icon={faChevronDown} 
          style={{ 
            transform: isActive ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.3s'
          }} 
        />
      )}
    >
      {stages.map((stage) => {
              const stageColor = getStageColor(stage.stageKey)
        return (
          <Panel
            key={stage.id}
                  id={stage.id}
                  className={`template-stage-panel stage-${stage.stageKey}`}
                  style={{ 
                    '--stage-color': stageColor 
                  } as React.CSSProperties}
            header={
              <div className="stage-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <Title level={4} className="stage-title" style={{ color: getStageColor(stage.stageKey), margin: 0 }}>
                  {stage.stageLabel}
                </Title>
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
                    <SortableChecklistItem
                      key={subStage.id}
                      stageId={stage.id}
                      subStage={subStage}
                      onUpdateSubStage={handleUpdateSubStage}
                      onAddChecklistItem={handleAddChecklistItem}
                      onDeleteSubStage={handleDeleteSubStage}
                      renderChecklistItem={(stageId, subStageId, item) => renderChecklistItem(stageId, subStageId, item, isEditMode)}
                      isExpanded={expandedChecklists.includes(subStage.id)}
                      onToggleExpand={handleToggleExpand}
                      isEditMode={isEditMode}
                      milestones={milestones}
                      checklistsInStage={stage.subStages}
                    />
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
      })}
    </Collapse>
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

  // Helper function to generate declarative sentence for milestone (without name)
  const getMilestoneSentence = (milestone: MilestoneItem): string => {
    // Start rule: exactly / before n days / after n days
    let startRule = 'exactly'
    if (milestone.offsetDirection && milestone.offsetDays != null) {
      const days = milestone.offsetDays
      const directionLabel = milestone.offsetDirection === 'after' ? 'after' : 'before'
      startRule = `${directionLabel} ${days} day${days === 1 ? '' : 's'}`
    }
    
    // Start reference date
    let startReference = 'on project signature date'
    const sourceLabel = milestone.startDateSource === 'planned' ? 'planned' : 'actual'
    if (milestone.dateType === 'signature-date') {
      startReference = 'on project signature date'
    } else if (milestone.dateType === 'start-date') {
      startReference = `on project ${sourceLabel} start date`
    } else if (milestone.dateType === 'milestone-start-date') {
      startReference = `on milestone ${sourceLabel} start date`
    } else if (milestone.dateType === 'milestone-end-date') {
      startReference = `on milestone ${sourceLabel} end date`
    } else if (milestone.dateType === 'checklist-start-date') {
      startReference = `on checklist ${sourceLabel} start date`
    } else if (milestone.dateType === 'checklist-end-date') {
      startReference = `on checklist ${sourceLabel} end date`
    } else if (milestone.dateType === 'stage-start-date') {
      startReference = `on stage ${sourceLabel} start date`
    } else if (milestone.dateType === 'stage-end-date') {
      startReference = `on stage ${sourceLabel} end date`
    }
    
    // End date rule - for now, default to "exactly from start" since duration might not be stored
    let endRule = 'exactly from start'
    
    // Completion target
    let completionTarget = 'site survey (stage/checklist)'
    if (milestone.completionTargetType === 'project') {
      completionTarget = 'project (project)'
    } else if (milestone.linkedChecklistItemIds && milestone.linkedChecklistItemIds.length > 0) {
      completionTarget = 'checklist (checklist)'
    } else if (milestone.linkedStageKeys && milestone.linkedStageKeys.length > 0) {
      const stage = stageOrder.find(key => milestone.linkedStageKeys?.includes(key))
      completionTarget = `${stage ? stageLabels[stage] : 'stage'} (stage)`
    }
    
    return `Milestone starts ${startRule} ${startReference} and ends ${endRule}. The milestone is considered to be completed when ${completionTarget} is completed.`
  }

  const renderMilestoneTemplateContent = () => {
    // Generate timeline weeks (8 weeks) - matching GanttView exactly
    const weeks = []
    const currentDate = new Date()
    const firstMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
    const secondMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)

    // Add Pre Kick Off column before Week 1
    weeks.push({
      week: 'Pre Kick Off',
      month: firstMonth.toLocaleDateString('en-US', { month: 'long' })
    })

    for (let i = 1; i <= 8; i++) {
      const month = i <= 4 ? firstMonth : secondMonth
      const monthName = month.toLocaleDateString('en-US', { month: 'long' })
      weeks.push({
        week: `Week ${i}`,
        month: monthName
      })
    }
    const timelineWeeks = weeks

    // Status colors matching GanttView
    const statusColors: Record<string, string> = {
      'unassigned': '#C2C2C2',
      'accepted': '#DAF1D5',
      'working': '#D0E4FF',
      'under-review': '#FAF1CE',
      'completed': '#1890ff'
    }

    // Get task status - matching GanttView logic
    const getTaskStatus = (item: any): string => {
      // Distribute tasks across different statuses based on ID
      const itemId = parseInt(item.id?.split('-').pop() || '0')
      if (itemId % 5 === 0) return 'unassigned'
      if (itemId % 5 === 1) return 'accepted'
      if (itemId % 5 === 2) return 'working'
      if (itemId % 5 === 3) return 'under-review'
      return 'completed'
    }

    // Calculate stage progress - matching GanttView
    const getStageProgress = (stage: Stage): number => {
      const allItems = stage.subStages.flatMap(ss => ss.items)
      if (allItems.length === 0) return 0
      // For templates, show 0% progress (no completion tracking in templates)
      return 0
    }

    // Get baseline bar style for different row types - varying start positions
    // Timeline has 9 columns: Pre Kick Off (index 0) + Week 1-8 (index 1-8)
    const getBaselineBarStyle = (rowType: 'stage' | 'checklist' | 'task', rowIndex: number, itemId?: string) => {
      // Ensure rowIndex is a valid number
      const safeRowIndex = isNaN(rowIndex) || rowIndex < 0 ? 0 : rowIndex
      
      // Use row index to calculate varied positions
      if (rowType === 'stage') {
        // Stages span wider but start at different points
        const stageStarts = [1, 2, 3, 4, 2]
        const stageDurations = [6, 5, 4, 4, 5]
        const idx = safeRowIndex % stageStarts.length
        const start = stageStarts[idx]
        const duration = stageDurations[idx]
        const end = Math.min(start + duration - 1, 8)
        
        const left = (start / 9) * 100
        const width = ((end - start + 1) / 9) * 100
        return { left: `${left}%`, width: `${width}%`, startsInPreKickOff: false }
      } else if (rowType === 'checklist') {
        // Checklists: use item ID for varied positioning
        const id = parseInt(itemId?.split('-').pop() || '0') || 0
        const seed = (id + safeRowIndex) % 8
        // Allow some checklists to start at Pre Kick Off (week 0)
        const startsInPreKickOff = seed % 5 === 0
        const start = startsInPreKickOff ? 0 : (seed % 6) + 1  // 0 = Pre Kick Off, 1-6 = Weeks
        const duration = (seed % 3) + 2  // Duration 2-4 weeks
        const end = Math.min(start + duration - 1, 8)
        
        const left = (start / 9) * 100
        const width = ((end - start + 1) / 9) * 100
        return { left: `${left}%`, width: `${width}%`, startsInPreKickOff }
      } else {
        // Tasks: use item ID for varied positioning
        const id = parseInt(itemId?.split('-').pop() || '0') || 0
        const seed = (id * 3 + safeRowIndex * 2) % 10
        // Allow some tasks to start at Pre Kick Off (week 0)
        const startsInPreKickOff = seed % 5 === 0
        const start = startsInPreKickOff ? 0 : (seed % 7) + 1  // 0 = Pre Kick Off, 1-7 = Weeks
        const duration = (seed % 2) + 1  // Duration 1-2 weeks
        const end = Math.min(start + duration - 1, 8)
        
        const left = (start / 9) * 100
        const width = ((end - start + 1) / 9) * 100
        return { left: `${left}%`, width: `${width}%`, startsInPreKickOff }
      }
    }

    // Build timeline data: stages, checklists, and tasks - matching GanttView structure
    const data: Array<{
      type: 'stage' | 'checklist' | 'task'
      id: string
      title: string
      stage?: Stage
      subStage?: SubStage
      item?: any
      progress?: number
      stageIndex?: number
    }> = []

    stageOrder.forEach((stageKey, stageIndex) => {
      const stage = stages.find(s => s.stageKey === stageKey)
      if (!stage) return

      // Add stage row
      const stageProgress = getStageProgress(stage)
      data.push({
        type: 'stage',
        id: `stage-${stage.id}`,
        title: stage.stageLabel,
        stage,
        progress: stageProgress,
        stageIndex
      })

      // Add checklist and task rows under this stage
      stage.subStages.forEach(subStage => {
        // Checklist row
        data.push({
          type: 'checklist',
          id: `checklist-${subStage.id}`,
          title: subStage.title || stage.stageLabel,
          stage,
          subStage,
          stageIndex
        })

        // Task/Item rows under this checklist
        subStage.items.forEach(item => {
          data.push({
            type: 'task',
            id: `task-${subStage.id}-${item.id}`,
            title: item.description || 'Untitled Task',
            stage,
            subStage,
            item,
            stageIndex
          })
        })
      })
    })

    const timelineData = data

    if (timelineData.length === 0) {
      return (
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <Text type="secondary">No stages or checklists configured in this template.</Text>
        </div>
      )
    }

    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header with Legend - matching GanttView */}
        <div style={{
          marginBottom: '16px',
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: '6px',
          flexWrap: 'wrap'
        }}>
          {/* Legend */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            marginRight: 'auto'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 16, height: 8, backgroundColor: '#096dd9', borderRadius: 2 }} />
              <Text style={{ fontSize: '12px' }}>Stage Progress</Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 16, height: 8, backgroundColor: '#C2C2C2', borderRadius: 2 }} />
              <Text style={{ fontSize: '12px' }}>Unassigned</Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 16, height: 8, backgroundColor: '#DAF1D5', borderRadius: 2 }} />
              <Text style={{ fontSize: '12px' }}>Assigned</Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 16, height: 8, backgroundColor: '#D0E4FF', borderRadius: 2 }} />
              <Text style={{ fontSize: '12px' }}>Working</Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 16, height: 8, backgroundColor: '#FAF1CE', borderRadius: 2 }} />
              <Text style={{ fontSize: '12px' }}>Under Review</Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 16, height: 8, backgroundColor: '#1890ff', borderRadius: 2 }} />
              <Text style={{ fontSize: '12px' }}>Completed</Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 16, height: 8, backgroundColor: '#bfbfbf', borderRadius: 2 }} />
              <Text style={{ fontSize: '12px' }}>Baseline</Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 16, height: 8, backgroundColor: '#fa8c16', borderRadius: 2 }} />
              <Text style={{ fontSize: '12px' }}>Rebaselined</Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 16, height: 8, backgroundColor: '#722ed1', borderRadius: 2 }} />
              <Text style={{ fontSize: '12px' }}>Milestone</Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                backgroundColor: '#E23151',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                fontWeight: 'bold'
              }}>S</div>
              <Text style={{ fontSize: '12px' }}>Signature Date</Text>
            </div>
          </div>
        </div>

        {/* Gantt Chart Container - matching GanttView exactly */}
        <div style={{ flex: 1, display: 'flex', overflow: 'auto' }}>
          {/* Left Panel - Stages with Tasks - matching GanttView */}
          <div style={{
            width: 300,
            borderRight: '1px solid #f0f0f0',
            backgroundColor: 'white',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* Stages Header */}
            <div style={{
              padding: '12px 16px',
              borderBottom: '1px solid #f0f0f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '60px'
            }}>
              <Text strong style={{ fontSize: '14px' }}>Stages</Text>
            </div>

            {/* Stages and Tasks - Flat Structure - matching GanttView */}
            <div style={{ flex: 1, overflow: 'hidden' }}>
              {timelineData.map((item, index) => (
                <div key={item.id} style={{
                  height: 40,
                  borderBottom: '1px solid #f0f0f0',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 16px',
                  backgroundColor: item.type === 'stage' ? '#fafafa' : 'white'
                }}>
                  {item.type === 'stage' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                      <div style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: getStageColor(item.stage!.stageKey)
                      }} />
                      <Text strong style={{ fontSize: '13px', flex: 1 }}>
                        {item.title}
            </Text>
                      <Text style={{ fontSize: '11px', color: '#666' }}>
                        {(() => {
                          const allItems = item.stage!.subStages.flatMap(ss => ss.items)
                          return `0/${allItems.length}`
                        })()}
            </Text>
          </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', paddingLeft: '20px' }}>
                      <div style={{
                        width: 6,
                        height: 6,
                        borderRadius: '2px',
                        backgroundColor: item.type === 'checklist' ? '#1890ff' : statusColors[getTaskStatus(item.item!)]
                      }} />
                      <Text style={{ fontSize: '12px', flex: 1 }}>
                        {item.title}
                      </Text>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel - Timeline - matching GanttView */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: '800px' }}>
            {/* Timeline Header */}
            <div style={{
              display: 'flex',
              borderBottom: '1px solid #f0f0f0',
              backgroundColor: 'white',
              height: '60px'
            }}>
              {/* Timeline weeks */}
              <div style={{ flex: 1, display: 'flex' }}>
                {timelineWeeks.map((weekData, index) => (
                  <div key={index} style={{
                    flex: 1,
                    padding: '12px 8px',
                    textAlign: 'center',
                    borderRight: index < timelineWeeks.length - 1 ? '1px solid #f0f0f0' : 'none',
                    backgroundColor: 'white',
                    position: 'relative'
                  }}>
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <Text style={{ fontSize: '12px', fontWeight: 'bold', color: '#262626', display: 'block' }}>
                        {weekData.week}
                      </Text>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Gantt Chart Content - matching GanttView */}
            <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
              {/* Timeline grid */}
              <div style={{ position: 'relative', height: `${timelineData.length * 40}px`, minHeight: '100%' }}>
                {/* Grid lines */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  display: 'flex'
                }}>
                  {timelineWeeks.map((weekData, index) => (
                    <div key={index} style={{
                      flex: 1,
                      borderRight: index < timelineWeeks.length - 1 ? '1px solid #f0f0f0' : 'none',
                      backgroundColor: 'white'
                    }} />
                  ))}
                </div>

                {/* Timeline bars - baseline only */}
                {timelineData.map((item, index) => {
                  // Track stage index for proper positioning
                  let stageIndex = 0
                  for (let i = 0; i < index; i++) {
                    if (timelineData[i].type === 'stage') stageIndex++
                  }
                  
                  const barStyle = getBaselineBarStyle(
                    item.type, 
                    item.type === 'stage' ? stageIndex : index,
                    item.type === 'task' ? item.item?.id : item.subStage?.id
                  )
                  
                  // Check if this is a milestone checklist or task in a milestone checklist
                  const isMilestone = !!item.subStage?.linkedMilestoneId

    return (
                    <div key={item.id} style={{
                      position: 'absolute',
                      top: index * 40,
                      left: 0,
                      right: 0,
                      height: 40,
                      display: 'flex',
                      alignItems: 'center'
                    }}>
                      {/* Signature Date indicator for items starting in Pre Kick Off */}
                      {barStyle.startsInPreKickOff && item.type !== 'stage' && (
                        <Tooltip title="Starts from Signature Date">
                          <div style={{
                            position: 'absolute',
                            left: barStyle.left,
                            top: 2,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '2px',
                            fontSize: '10px',
                            color: '#E23151',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            zIndex: 5
                          }}>
                            <span style={{
                              width: '18px',
                              height: '18px',
                              borderRadius: '50%',
                              backgroundColor: '#E23151',
                              color: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '11px',
                              fontWeight: 'bold'
                            }}>S</span>
                          </div>
                        </Tooltip>
                      )}
                      {/* Baseline bar only */}
                      <div style={{
                        position: 'absolute',
                        left: barStyle.left,
                        width: barStyle.width,
                        height: item.type === 'stage' ? 16 : 12,
                        backgroundColor: isMilestone ? '#722ed1' : '#bfbfbf', // Purple for milestone checklists
                        borderRadius: item.type === 'stage' ? 4 : 2,
                        cursor: 'pointer'
                      }} />
      </div>
    )
                })}


                {/* Horizontal grid lines - matching GanttView */}
                {timelineData.map((_, index) => (
                  <div key={index} style={{
                    position: 'absolute',
                    top: (index + 1) * 40,
                    left: 0,
                    right: 0,
                    height: 1,
                    backgroundColor: '#f0f0f0'
                  }} />
                ))}

              </div>
            </div>
          </div>
        </div>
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
                  {isEditMode && <Text type="secondary">(Click title to edit)</Text>}
                </div>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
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

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', marginTop: '-4px' }}>
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              size="small"
              style={{ margin: 0, flex: 1 }}
            >
              <TabPane tab="Template" key="template">
                <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '4px 0' }}>
                  <Button 
                    type="link"
                    onClick={handleToggleExpandCollapseAll}
                    size="small"
                    icon={<FontAwesomeIcon icon={areAllExpanded ? faChevronUp : faChevronDown} style={{ fontSize: '10px' }} />}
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
          </div>

      {/* KPI Target Modal */}
      <Modal
        title={editingKpiTarget ? 'Edit KPI Target' : 'Add KPI Target'}
        open={isKpiTargetModalOpen}
        centered
        width={820}
        onCancel={() => {
          setIsKpiTargetModalOpen(false)
          setEditingKpiTarget(null)
          setKpiTargetNameInput('')
        }}
        onOk={handleSaveKpiTarget}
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
            {/* KPI Target name */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsKpiTargetNameModalOpen(true)}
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
              {kpiTargetNameInput || 'KPI Target name'}
            </Button>
            {' KPI target starts '}
            {/* Start rule: exactly / before n days / after n days */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsKpiTargetStartRuleModalOpen(true)}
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
                if (!kpiTargetOffsetDirection || kpiTargetOffsetDays == null) return 'exactly'
                const days = kpiTargetOffsetDays
                const directionLabel =
                  kpiTargetOffsetDirection === 'after' ? 'after' : 'before'
                return `${directionLabel} ${days} day${days === 1 ? '' : 's'}`
              })()}
            </Button>
            {' '}
            {/* Start reference date: hierarchical dropdown */}
            <Button
              type="link"
              size="small"
              onClick={() => setIsKpiTargetStartReferenceModalOpen(true)}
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
                if (kpiTargetReferenceDateType === 'signature') {
                  return 'on project signature date'
                }
                
                const sourceLabel = kpiTargetReferenceDateSource === 'planned' ? 'planned' : 'actual'
                
                if (kpiTargetReferenceDateType === 'start-date') {
                  return `on project ${sourceLabel} start date`
                }
                
                if (kpiTargetReferenceDateType === 'end-date') {
                  return `on project ${sourceLabel} end date`
                }
                
                if (kpiTargetReferenceDateType === 'checklist-start-date' || kpiTargetReferenceDateType === 'checklist-end-date') {
                  const dateType = kpiTargetReferenceDateType === 'checklist-start-date' ? 'start' : 'end'
                  if (kpiTargetReferenceChecklistId) {
                    const foundStage = stages.find(stage =>
                      stage.subStages.some(sub => sub.id === kpiTargetReferenceChecklistId)
                    )
                    const foundSub = foundStage?.subStages.find(
                      sub => sub.id === kpiTargetReferenceChecklistId
                    )
                    return `on ${foundSub?.title || 'checklist'} ${sourceLabel} ${dateType} date`
                  }
                  return `on checklist ${sourceLabel} ${dateType} date`
                }
                
                if (kpiTargetReferenceDateType === 'stage-start-date' || kpiTargetReferenceDateType === 'stage-end-date') {
                  const dateType = kpiTargetReferenceDateType === 'stage-start-date' ? 'start' : 'end'
                  if (kpiTargetReferenceStageKey) {
                    const stage = stages.find(s => s.stageKey === kpiTargetReferenceStageKey)
                    return `on ${stage?.stageLabel || 'stage'} ${sourceLabel} ${dateType} date`
                  }
                  return `on stage ${sourceLabel} ${dateType} date`
                }
                
                // Fallback to old logic
                if (kpiTargetDateType === 'signature-date') {
                  return 'on project signature date'
                }
                if (kpiTargetStartDateSource === 'planned') {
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
              onClick={() => setIsKpiTargetEndDateModalOpen(true)}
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
                if (kpiTargetEndDateMode === 'duration') {
                  if (!kpiTargetEndRuleDirection || kpiTargetEndRuleDays == null) return 'exactly from start'
                  const value = kpiTargetEndRuleDays
                  const directionLabel =
                    kpiTargetEndRuleDirection === 'after' ? 'after' : 'before'
                  const unitLabel = kpiTargetEndRuleUnit === 'days' 
                    ? `day${value === 1 ? '' : 's'}`
                    : kpiTargetEndRuleUnit === 'weeks'
                    ? `week${value === 1 ? '' : 's'}`
                    : `month${value === 1 ? '' : 's'}`
                  return `${directionLabel} ${value} ${unitLabel} from start`
                } else {
                  if (!kpiTargetEndRuleDirection || kpiTargetEndRuleDays == null) {
                    if (kpiTargetEndReferenceDateType === 'signature') {
                      return 'exactly on project signature date'
                    }
                    const sourceLabel = kpiTargetEndReferenceDateSource === 'planned' ? 'planned' : 'actual'
                    if (kpiTargetEndReferenceDateType === 'start-date') {
                      return `exactly on project ${sourceLabel} start date`
                    }
                    if (kpiTargetEndReferenceDateType === 'end-date') {
                      return `exactly on project ${sourceLabel} end date`
                    }
                    return 'exactly on date'
                  }
                  const days = kpiTargetEndRuleDays
                  const directionLabel =
                    kpiTargetEndRuleDirection === 'after' ? 'after' : 'before'
                  if (kpiTargetEndReferenceDateType === 'signature') {
                    return `${directionLabel} ${days} day${days === 1 ? '' : 's'} on project signature date`
                  }
                  const sourceLabel = kpiTargetEndReferenceDateSource === 'planned' ? 'planned' : 'actual'
                  if (kpiTargetEndReferenceDateType === 'start-date') {
                    return `${directionLabel} ${days} day${days === 1 ? '' : 's'} on project ${sourceLabel} start date`
                  }
                  if (kpiTargetEndReferenceDateType === 'end-date') {
                    return `${directionLabel} ${days} day${days === 1 ? '' : 's'} on project ${sourceLabel} end date`
                  }
                  return `${directionLabel} ${days} day${days === 1 ? '' : 's'} on date`
                }
              })()}
            </Button>
            {'.'}
            <div style={{ marginTop: 12 }}>
              {'The KPI target is considered to be completed when '}
            <Button
              type="link"
              size="small"
              onClick={() => setIsKpiTargetCompletionTargetModalOpen(true)}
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
                const completionChecklistId = kpiTargetLinkedChecklistIds[0]
                const completionStageKey = kpiTargetLinkedStageKeys[0]
                
                if (kpiTargetCompletionTargetType === 'project') {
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
            // Only allow one milestone per checklist
            // If selecting a milestone, unlink it from other checklists first
            if (selectedChecklistMilestoneId) {
              // Unlink from other checklists in all stages
              setStages(prev =>
                prev.map(stage => ({
                  ...stage,
                  subStages: stage.subStages.map(sub =>
                    sub.id !== editingChecklistForMilestone.subStageId && sub.linkedMilestoneId === selectedChecklistMilestoneId
                      ? { ...sub, linkedMilestoneId: undefined }
                      : sub
                  )
                }))
              )
            }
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
            // Get all checklists that currently have a milestone assigned
            const assignedMilestoneIds = new Set<string>()
            stages.forEach(stage => {
              stage.subStages.forEach(subStage => {
                // Skip the current checklist being edited
                if (editingChecklistForMilestone && 
                    subStage.id === editingChecklistForMilestone.subStageId) {
                  return
                }
                if (subStage.linkedMilestoneId) {
                  assignedMilestoneIds.add(subStage.linkedMilestoneId)
                }
              })
            })
            
            // Get the current milestone for this checklist (if any)
            const currentChecklist = editingChecklistForMilestone 
              ? stages
                  .find(s => s.id === editingChecklistForMilestone.stageId)
                  ?.subStages.find(sub => sub.id === editingChecklistForMilestone.subStageId)
              : null
            const currentMilestoneId = currentChecklist?.linkedMilestoneId
            
            // Filter milestones: show only unassigned ones OR the one currently assigned to this checklist
            const availableMilestones = milestones.filter(milestone => 
              !assignedMilestoneIds.has(milestone.id) || milestone.id === currentMilestoneId
            )
            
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
    </div>
  )
}

export default TemplateBuilderPage
