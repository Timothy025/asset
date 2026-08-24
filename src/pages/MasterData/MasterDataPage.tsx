import React, { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Breadcrumb,
  Button,
  Input,
  InputNumber,
  Table,
  Tag,
  message,
  Select,
  Modal,
  Form,
  Tabs,
  Collapse,
  Popconfirm,
  Space,
  Tooltip,
  Typography,
  Popover,
  Radio,
  Switch,
  Checkbox,
  Upload,
  Divider,
  AutoComplete,
  Input as AntInput,
  Row,
  Col,
  TreeSelect
} from 'antd'
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
import { buildMockTemplateData } from '../../data/mockTemplateData';
import { FilterFilled, DownOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faPlus, faSearch, faEdit, faTrash, faFlag, faCheck, faXmark, faGripVertical, faCopy, faInfoCircle } from '@fortawesome/free-solid-svg-icons';
import useLocalStorage from '../../hooks/useLocalStorage';
import {
  INITIAL_PM_POLICIES,
  INITIAL_MAINTENANCE_POLICIES,
  PMPolicy,
  MaintenancePolicy,
  POLICY_STORAGE_KEY,
  MAINTENANCE_POLICY_STORAGE_KEY,
  formatPmFrequencyMonths,
  parsePmFrequencyMonths,
  POLICY_WORK_TYPE_OPTIONS,
  POLICY_APPROVER_OPTIONS,
  POLICY_NARROW_FIELDS,
  POLICY_HIERARCHY_TREE,
  formatHierarchyNodeLabel,
  normalizeConditions,
  getHierarchyMeta,
  getPolicyHierarchyKeys,
  findPolicyCollision,
  mergePolicyConditions,
  getNarrowFieldValues
} from '../../utils/policyManagement';
import { colors } from '../../styles/theme'
import dayjs from 'dayjs'
import type { ProjectStage } from '../ProjectDetail/ProjectDetail'
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  closestCenter,
  useDroppable,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import './MasterDataPage.css'

const { TextArea } = Input
const { Text } = Typography
const { Option } = Select

const PM_SPARE_OPTIONS = [
  'All Spares',
  'Cable Assemblies',
  'Power Modules',
  'Connectors & Guns',
  'Controllers & PCBA',
  'Air & Dust Filters',
  'Surge Protection Devices (SPD)',
  'Circuit Breakers & Contactors',
  'Cooling Fans & Liquid Heat Exchangers',
  'Metering & Sensors'
]

const PM_OEM_OPTIONS = [
  'All OEMs',
  'ABB',
  'Delta',
  'Tritium',
  'Schneider Electric',
  'Kempower',
  'Alpitronic',
  'Phihong',
  'Tellus'
]

// MilestoneTemplateMilestone interface (matching Project Detail structure)
export interface MilestoneTemplateMilestone {
  id: string
  name: string
  description?: string
  isPromotedToFC?: boolean
  dateType?: 'start-date' | 'signature-date' | 'checklist-start-date' | 'checklist-end-date' | 'stage-start-date' | 'stage-end-date' | 'milestone-start-date' | 'milestone-end-date'
  startDateSource?: 'actual' | 'planned'
  offsetDirection?: 'after' | 'before'
  offsetDays?: number
  linkedStageKeys?: ProjectStage[]
  linkedSubStageIds?: string[]
  linkedMilestoneId?: string // ID of the milestone being referenced
  duration?: number
  endDate?: string
}

// Master Data Interfaces



interface SparePart {
  key: string
  partNumberSeries: string
  partName: string
  category: string
  partner: string
  stock: number
  minStock: number
  skuUnits: string
  location: string
  status: 'Available' | 'Low Stock' | 'Out of Stock' | 'Discontinued'
  criticality: 'Low' | 'Medium' | 'High' | 'Critical'
  lastUpdated: string
  unitCost: number
  totalValue: number
  batch: string
  compatibleChargers: string[]
  nextDelivery: string
}

interface Template {
  key: string
  templateId: string
  templateTitle: string
  templateType: 'Installation' | 'Work'
  noOfChecklistGroups: number
  status: 'Active' | 'Inactive'
  createdDate: string
  lastModified: string
  createdBy: string
}

interface MilestoneTemplate {
  id: string
  name: string
  milestones: MilestoneTemplateMilestone[]
  linkedProjectCount: number
}

interface CustomField {
  id: string
  title: string
  datatype: 'text' | 'number' | 'date' | 'media' | 'select' | 'multiselect'
  value?: any
  options?: string[] // For select, checkbox, radio
  mandatory?: boolean
  category: 'charging-stations' | 'project-details' | 'charger-details'
  partnerType?: string | string[]
  sectionName?: string
  optionSource?: CustomFieldOptionSource
}

interface ChargerCatalogItem {
  key: string
  oem: string
  model: string
  type: ChargerCurrentType
  powerKw: number
  connectors: number
  connectorTypes: ChargerConnectorType[]
  slaEmail?: string
  slaContactCountryCode?: string
  slaContactNumber?: string
  slaDurationDays?: number
  warrantyDurationMonths?: number
  assetCarePlan?: ChargerAssetCarePlanItem[]
  acOutputCurrent?: number
  acOutputVoltage?: number
  outputVoltageMin?: number
  outputVoltageMax?: number
  acInputCurrent?: number
  acInputVoltage?: number
  skipPreparingStatus?: boolean
  connectorDetails?: ChargerConnectorDetail[]
}

type ChargerCurrentType = 'AC' | 'DC'
type ChargerConnectorType = 'type2' | 'css2' | 'chademo'

interface ChargerAssetCarePlanItem {
  work: string
  frequencyMonths?: number
  templateId?: string
}

interface ChargerConnectorDetail {
  currentType: ChargerCurrentType
  type: ChargerConnectorType
  peakPowerKw?: number
}

type CustomFieldOptionSource =
  | 'manual'
  | 'spares-list'
  | 'partner-list'

const MASTER_DATA_CUSTOM_FIELDS_STORAGE_KEY = 'masterDataCustomFields'
const MASTER_DATA_PROJECT_DETAILS_SECTIONS_STORAGE_KEY = 'masterDataProjectDetailsSections'
const MASTER_DATA_MILESTONE_TEMPLATES_STORAGE_KEY = 'masterDataMilestoneTemplates'
const MASTER_DATA_CHARGER_CATALOG_STORAGE_KEY = 'masterDataChargerCatalog'

const DEFAULT_PROJECT_DETAIL_SECTIONS = [
  'Project details',
  'DSO',
  'Other Details'
] as const

const DEFAULT_CHARGER_CATALOG: ChargerCatalogItem[] = [
  { 
    key: 'charger-1', oem: 'ABB', model: 'TerraDCWallBox24KW', type: 'DC', powerKw: 24, connectors: 2, connectorTypes: ['css2', 'type2'],
    outputVoltageMin: 150, outputVoltageMax: 920,
    assetCarePlan: [
      { work: 'Preventive Maintenance for EV Infra', frequencyMonths: 1, templateId: 'TMP010' }
    ]
  },
  {
    key: 'charger-2', oem: 'ABB', model: 'Terra54', type: 'DC', powerKw: 50, connectors: 2, connectorTypes: ['css2', 'css2'],
    outputVoltageMin: 150, outputVoltageMax: 950,
    assetCarePlan: [
      { work: 'Preventive Maintenance for HT Yard', frequencyMonths: 6, templateId: 'TMP011' }
    ]
  },
  { key: 'charger-3', oem: 'Exicom', model: 'EVDC Harmony 30kW', type: 'DC', powerKw: 33, connectors: 2, connectorTypes: ['css2', 'css2'], outputVoltageMin: 200, outputVoltageMax: 750 },
  { key: 'charger-4', oem: 'Exicom', model: 'EVDC Harmony 60kW.', type: 'DC', powerKw: 60, connectors: 2, connectorTypes: ['css2', 'css2'], outputVoltageMin: 200, outputVoltageMax: 1000 },
  { key: 'charger-5', oem: 'TellusPower', model: 'Green Fast Charger TP', type: 'DC', powerKw: 60, connectors: 2, connectorTypes: ['css2', 'css2'], outputVoltageMin: 200, outputVoltageMax: 1000 },
  { key: 'charger-6', oem: 'ADORDigatron', model: 'Quench 60', type: 'DC', powerKw: 60, connectors: 2, connectorTypes: ['css2', 'css2'], outputVoltageMin: 150, outputVoltageMax: 1000 },
  { key: 'charger-7', oem: 'Chatura Energies', model: '60kW DC', type: 'DC', powerKw: 60, connectors: 2, connectorTypes: ['css2', 'css2'], outputVoltageMin: 200, outputVoltageMax: 800 },
  { key: 'charger-8', oem: 'ABB', model: 'Terra54HV', type: 'DC', powerKw: 50, connectors: 1, connectorTypes: ['css2'], outputVoltageMin: 150, outputVoltageMax: 950 },
  { key: 'charger-9', oem: 'ABB', model: 'TerraACWallbox22KW', type: 'AC', powerKw: 22, connectors: 1, connectorTypes: ['type2'], outputVoltageMin: 230, outputVoltageMax: 400 },
  { key: 'charger-10', oem: 'ABB', model: 'Terra54HVCJG', type: 'DC', powerKw: 50, connectors: 3, connectorTypes: ['css2', 'css2', 'chademo'], outputVoltageMin: 150, outputVoltageMax: 1000 }
]

const getDefaultConnectorTypes = (
  type: ChargerCurrentType,
  connectors: number,
  connectorTypes?: ChargerConnectorType[]
): ChargerConnectorType[] => {
  const sanitizedConnectorTypes = Array.isArray(connectorTypes)
    ? connectorTypes.filter((connectorType): connectorType is ChargerConnectorType =>
      connectorType === 'type2' || connectorType === 'css2' || connectorType === 'chademo'
    )
    : []

  const normalizedConnectors = Math.max(Number(connectors) || 0, 0)
  const fallbackConnectorType = type === 'AC' ? 'type2' : 'css2'

  return Array.from({ length: normalizedConnectors }, (_, index) => {
    if (sanitizedConnectorTypes[index]) return sanitizedConnectorTypes[index]
    if (type === 'DC' && normalizedConnectors >= 3 && index === normalizedConnectors - 1) return 'chademo'
    return fallbackConnectorType
  })
}

const getDefaultAssetCarePlan = (assetCarePlan?: ChargerAssetCarePlanItem[]): ChargerAssetCarePlanItem[] => {
  if (!Array.isArray(assetCarePlan) || assetCarePlan.length === 0) {
    return [{ work: '', frequencyMonths: undefined, templateId: undefined }]
  }

  return assetCarePlan.map((plan) => ({
    work: String(plan?.work || ''),
    frequencyMonths: plan?.frequencyMonths !== undefined && plan?.frequencyMonths !== null
      ? Number(plan.frequencyMonths) || undefined
      : undefined,
    templateId: plan?.templateId ? String(plan.templateId) : undefined
  }))
}

const hasConfiguredAssetCarePlan = (assetCarePlan?: ChargerAssetCarePlanItem[]): boolean => {
  return Array.isArray(assetCarePlan)
    && assetCarePlan.some((plan) => String(plan?.work || '').trim())
}

const mergeChargerCatalogWithDefaults = (storedCatalog: ChargerCatalogItem[]): ChargerCatalogItem[] => {
  const defaultByKey = new Map(DEFAULT_CHARGER_CATALOG.map((charger) => [charger.key, charger]))

  return storedCatalog.map((charger) => {
    const defaultCharger = defaultByKey.get(charger.key)

    if (!hasConfiguredAssetCarePlan(charger.assetCarePlan) && defaultCharger?.assetCarePlan?.length) {
      return normalizeChargerCatalogItem({
        ...charger,
        assetCarePlan: defaultCharger.assetCarePlan
      })
    }

    return normalizeChargerCatalogItem(charger)
  })
}

const getDefaultConnectorDetails = (
  type: ChargerCurrentType,
  connectors: number,
  connectorDetails?: ChargerConnectorDetail[],
  connectorTypes?: ChargerConnectorType[]
): ChargerConnectorDetail[] => {
  const normalizedConnectorTypes = getDefaultConnectorTypes(
    type,
    connectors,
    connectorTypes || connectorDetails?.map(detail => detail?.type).filter(Boolean) as ChargerConnectorType[] | undefined
  )

  return Array.from({ length: connectors }, (_, index) => {
    const existingDetail = Array.isArray(connectorDetails) ? connectorDetails[index] : undefined

    return {
      currentType: existingDetail?.currentType === 'AC' || existingDetail?.currentType === 'DC'
        ? existingDetail.currentType
        : type,
      type: normalizedConnectorTypes[index],
      peakPowerKw: existingDetail?.peakPowerKw !== undefined && existingDetail?.peakPowerKw !== null
        ? Number(existingDetail.peakPowerKw) || undefined
        : undefined
    }
  })
}

const normalizeChargerCatalogItem = (charger: ChargerCatalogItem): ChargerCatalogItem => {
  const normalizedType = charger.type === 'AC' ? 'AC' : 'DC'
  const normalizedConnectors = Math.max(Number(charger.connectors) || 0, 0)
  const normalizedConnectorTypes = getDefaultConnectorTypes(normalizedType, normalizedConnectors, charger.connectorTypes)
  const normalizedConnectorDetails = getDefaultConnectorDetails(
    normalizedType,
    normalizedConnectors,
    charger.connectorDetails,
    normalizedConnectorTypes
  )

  return {
    ...charger,
    type: normalizedType,
    powerKw: Number(charger.powerKw) || 0,
    connectors: normalizedConnectors,
    connectorTypes: normalizedConnectorTypes,
    slaEmail: charger.slaEmail || '',
    slaContactCountryCode: charger.slaContactCountryCode || '+91',
    slaContactNumber: charger.slaContactNumber || '',
    slaDurationDays: charger.slaDurationDays !== undefined && charger.slaDurationDays !== null
      ? Number(charger.slaDurationDays) || undefined
      : undefined,
    warrantyDurationMonths: charger.warrantyDurationMonths !== undefined && charger.warrantyDurationMonths !== null
      ? Number(charger.warrantyDurationMonths) || undefined
      : undefined,
    assetCarePlan: getDefaultAssetCarePlan(charger.assetCarePlan),
    acOutputCurrent: charger.acOutputCurrent !== undefined && charger.acOutputCurrent !== null
      ? Number(charger.acOutputCurrent) || undefined
      : undefined,
    acOutputVoltage: charger.acOutputVoltage !== undefined && charger.acOutputVoltage !== null
      ? Number(charger.acOutputVoltage) || undefined
      : undefined,
    outputVoltageMin: charger.outputVoltageMin !== undefined && charger.outputVoltageMin !== null
      ? Number(charger.outputVoltageMin) || undefined
      : (charger.acOutputVoltage ? Number(charger.acOutputVoltage) : undefined),
    outputVoltageMax: charger.outputVoltageMax !== undefined && charger.outputVoltageMax !== null
      ? Number(charger.outputVoltageMax) || undefined
      : (charger.acOutputVoltage ? Number(charger.acOutputVoltage) : undefined),
    acInputCurrent: charger.acInputCurrent !== undefined && charger.acInputCurrent !== null
      ? Number(charger.acInputCurrent) || undefined
      : undefined,
    acInputVoltage: charger.acInputVoltage !== undefined && charger.acInputVoltage !== null
      ? Number(charger.acInputVoltage) || undefined
      : undefined,
    skipPreparingStatus: Boolean(charger.skipPreparingStatus),
    connectorDetails: normalizedConnectorDetails
  }
}

const CHARGER_TYPE_OPTIONS: Array<{ value: ChargerCurrentType; label: string }> = [
  { value: 'AC', label: 'AC' },
  { value: 'DC', label: 'DC' }
]

const CONNECTOR_CURRENT_TYPE_OPTIONS: Array<{ value: ChargerCurrentType; label: string }> = [
  { value: 'AC', label: 'AC' },
  { value: 'DC', label: 'DC' }
]

const CONNECTOR_TYPE_OPTIONS: Array<{ value: ChargerConnectorType; label: string }> = [
  { value: 'type2', label: 'Type 2' },
  { value: 'css2', label: 'CCS2' },
  { value: 'chademo', label: 'CHAdeMO' }
]

const getDefaultChargerDraft = (type: ChargerCurrentType = 'DC', connectors = 1) => ({
  oem: '',
  model: '',
  type,
  powerKw: undefined,
  connectors,
  connectorTypes: getDefaultConnectorTypes(type, connectors),
  slaEmail: '',
  slaContactCountryCode: '+91',
  slaContactNumber: '',
  slaDurationDays: undefined,
  warrantyDurationMonths: undefined,
  assetCarePlan: getDefaultAssetCarePlan(),
  acOutputCurrent: undefined,
  acOutputVoltage: undefined,
  outputVoltageMin: undefined,
  outputVoltageMax: undefined,
  acInputCurrent: undefined,
  acInputVoltage: undefined,
  skipPreparingStatus: false,
  connectorDetails: getDefaultConnectorDetails(type, connectors)
})

const HIDDEN_PROJECT_DETAIL_SECTIONS = [
  'Chargers',
  'Team Details',
  'Station Details',
  'Charger Details',
  'Attachments'
] as const

const isHiddenProjectDetailSection = (sectionName: string): boolean =>
  HIDDEN_PROJECT_DETAIL_SECTIONS.some(
    hiddenSection => hiddenSection.toLowerCase() === sectionName.trim().toLowerCase()
  )

const getUniqueVisibleProjectDetailSections = (sections: string[]): string[] => {
  const seen = new Set<string>()
  const uniqueSections: string[] = []

  sections.forEach((sectionName) => {
    const normalizedSectionName = getNormalizedProjectDetailSectionName(sectionName)
    if (!normalizedSectionName || isHiddenProjectDetailSection(normalizedSectionName)) return

    const sectionKey = normalizedSectionName.toLowerCase()
    if (seen.has(sectionKey)) return

    seen.add(sectionKey)
    uniqueSections.push(normalizedSectionName)
  })

  return uniqueSections
}

const getNormalizedProjectDetailSectionName = (sectionName: string): string => {
  const normalizedSectionName = sectionName.trim()
  if (!normalizedSectionName) return 'Other Details'

  const matchedDefaultSection = DEFAULT_PROJECT_DETAIL_SECTIONS.find(
    defaultSection => defaultSection.toLowerCase() === normalizedSectionName.toLowerCase()
  )

  return matchedDefaultSection || normalizedSectionName
}

const isDefaultProjectDetailSection = (sectionName: string): boolean =>
  DEFAULT_PROJECT_DETAIL_SECTIONS.some(
    defaultSection => defaultSection.toLowerCase() === getNormalizedProjectDetailSectionName(sectionName).toLowerCase()
  )

const resolveProjectDetailSectionName = (field: CustomField): string => {
  const explicitSection = field.sectionName?.trim()
  if (explicitSection) return getNormalizedProjectDetailSectionName(explicitSection)

  const partnerTypes = Array.isArray(field.partnerType) ? field.partnerType : [field.partnerType || '']
  if (partnerTypes.some(pt => (pt || '').trim().toLowerCase() === 'dso')) {
    return 'DSO'
  }

  return 'Other Details'
}

const LINKED_OPTION_SOURCE_OPTIONS: Array<{ value: CustomFieldOptionSource; label: string }> = [
  { value: 'spares-list', label: 'Spares' },
  { value: 'partner-list', label: 'Partner' }
]

const STATIC_PARTNER_OPTIONS_BY_TYPE: Record<string, string[]> = {
  'dso': ['Wiener Netze', 'Enel Distribuzione', 'A2A Reti Elettriche'],
  'contractor': ['Rapid Logistics', 'EcoInstall Solutions'],
  'sub contractor': ['BrightBlu Charging', 'FastNet Electrical'],
  'municipality': ['City of Milan', 'City of Rome', 'Municipality of Turin']
}

const MASTER_DATA_PARTNERS_SECTION_SEED_STORAGE_KEY = 'masterDataPartnersSectionSeededV1'

const DEFAULT_PARTNERS_SECTION_FIELD_TITLES = [
  'OWNER ENG',
  'OWNER INST',
  'OWNER HSE',
  'OWNER FRAZIONAMENTO (SE DOVUTO)',
  'OWNER NON AGGRAVIO (SE DOVUTO)'
] as const

const DEFAULT_PARTNERS_SECTION_FIELD_OPTIONS = Array.from(
  new Set(Object.values(STATIC_PARTNER_OPTIONS_BY_TYPE).flat())
)

const DEFAULT_PARTNERS_SECTION_FIELDS: CustomField[] = DEFAULT_PARTNERS_SECTION_FIELD_TITLES.map((title, index) => ({
  id: `field-partners-${index + 1}`,
  title,
  datatype: 'select',
  value: undefined,
  options: DEFAULT_PARTNERS_SECTION_FIELD_OPTIONS,
  mandatory: false,
  category: 'project-details',
  sectionName: 'Partners'
}))

const withDefaultPartnersSectionFields = (fields: CustomField[]): CustomField[] => {
  const normalizedValue = (value?: string): string => (value || '').trim().toLowerCase()

  const missingDefaultFields = DEFAULT_PARTNERS_SECTION_FIELDS.filter((defaultField) => {
    return !fields.some((field) =>
      field.category === 'project-details' &&
      normalizedValue(field.sectionName) === normalizedValue(defaultField.sectionName) &&
      normalizedValue(field.title) === normalizedValue(defaultField.title)
    )
  })

  if (missingDefaultFields.length === 0) {
    return fields
  }

  return [
    ...fields,
    ...missingDefaultFields.map(defaultField => ({
      ...defaultField,
      options: defaultField.options ? [...defaultField.options] : undefined
    }))
  ]
}

interface EmailTemplate {
  key: string
  id: string
  name: string
  subject: string
  category: 'Notification' | 'Alert' | 'Report' | 'Welcome' | 'Other'
  lastModified: string
  modifiedBy: string
  status: 'Active' | 'Inactive'
}

interface PartnerType {
  id: string
  name: string
  description: string
}

const DSO_PARTNER_TYPE: PartnerType = {
  id: '1',
  name: 'DSO',
  description: 'Distribution System Operator'
}

const normalizePartnerTypes = (types: PartnerType[]): PartnerType[] => {
  const withoutHse = types.filter((partnerType) => partnerType.name.trim().toLowerCase() !== 'hse')
  const dsoPartner = withoutHse.find((partnerType) => partnerType.name.trim().toLowerCase() === 'dso')
  const otherPartnerTypes = withoutHse.filter((partnerType) => partnerType.name.trim().toLowerCase() !== 'dso')

  return [
    dsoPartner
      ? {
        ...dsoPartner,
        name: 'DSO',
        description: dsoPartner.description || DSO_PARTNER_TYPE.description
      }
      : { ...DSO_PARTNER_TYPE },
    ...otherPartnerTypes
  ]
}

const MasterDataPage: React.FC = () => {
  const navigate = useNavigate()
  const [isAcpWarningOpen, setIsAcpWarningOpen] = useState(false)
  const pendingSaveRef = React.useRef<(() => void) | null>(null)

  // DND setup
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const DroppableSection = ({ id, sectionName, children }: { id: string; sectionName: string; children: React.ReactNode }) => {
    const { setNodeRef, isOver } = useDroppable({
      id,
      data: { sectionName }
    });

    return (
      <div
        ref={setNodeRef}
        style={{
          backgroundColor: isOver ? 'rgba(30, 151, 49, 0.05)' : 'transparent',
          transition: 'background-color 0.2s',
          borderRadius: 8,
          minHeight: 40
        }}
      >
        {children}
      </div>
    );
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    if (activeId !== overId) {
      setCustomFields((prev) => {
        const oldIndex = prev.findIndex((item) => item.id === activeId)
        if (oldIndex === -1) return prev

        const oldField = prev[oldIndex]

        // Check if overId is another field's ID
        const newIndex = prev.findIndex((item) => item.id === overId)
        if (newIndex !== -1) {
          const newField = prev[newIndex]

          // If moving between sections in Project Details
          if (oldField.category === 'project-details' && newField.category === 'project-details') {
            const targetSection = newField.sectionName || resolveProjectDetailSectionName(newField)
            if (oldField.sectionName !== targetSection) {
              const updatedField = { ...oldField, sectionName: targetSection }
              const newFields = [...prev]
              newFields[oldIndex] = updatedField
              return arrayMove(newFields, oldIndex, newIndex)
            }
          }
          return arrayMove(prev, oldIndex, newIndex)
        }

        // Check if overId is a section container ID (e.g., "droppable-section-...")
        if (overId.startsWith('droppable-section-')) {
          const targetSection = overId.replace('droppable-section-', '')
          if (oldField.category === 'project-details') {
            const updatedField = { ...oldField, sectionName: targetSection }
            const newFields = [...prev]
            newFields[oldIndex] = updatedField

            // Optionally move it to the end of that section in the array
            let lastIndexInSection = -1
            for (let i = 0; i < newFields.length; i++) {
              if (newFields[i].category === 'project-details' && resolveProjectDetailSectionName(newFields[i]) === targetSection) {
                lastIndexInSection = i
              }
            }

            if (lastIndexInSection !== -1) {
              return arrayMove(newFields, oldIndex, lastIndexInSection)
            }

            return newFields
          }
        }

        return prev
      })
    }
  }

  const DraggableRow = ({ children, ...props }: any) => {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({
      id: props['data-row-key'],
    })

    const style: React.CSSProperties = {
      ...props.style,
      transform: CSS.Translate.toString(transform),
      transition,
      cursor: isDragging ? 'grabbing' : 'grab',
      ...(isDragging ? { position: 'relative', zIndex: 999 } : {}),
    }

    return (
      <tr 
        {...props} 
        ref={setNodeRef} 
        style={style} 
        {...attributes} 
        {...listeners}
      >
        {children}
      </tr>
    )
  }
  const [searchValue, setSearchValue] = useState<string>('')
  const [activeTab, setActiveTab] = useState<string>('chargers')
  const [rulesSubTab, setRulesSubTab] = useState<string>('milestone')
  const [policySubTab, setPolicySubTab] = useState<string>('preventive-maintenance')
  const [customFieldsSubTab, setCustomFieldsSubTab] = useState<string>('charging-stations')
  
  // Policy State & Handlers
  const [pmPolicies, setPmPolicies] = useLocalStorage<PMPolicy[]>(POLICY_STORAGE_KEY, INITIAL_PM_POLICIES);
  const [isPolicyEditorOpen, setIsPolicyEditorOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<PMPolicy | null>(null);
  const [policyForm] = Form.useForm();
  const policyConditionsWatch = Form.useWatch('conditions', policyForm);
  const [policyCollision, setPolicyCollision] = useState<PMPolicy | null>(null);
  const [policyCollisionChoice, setPolicyCollisionChoice] = useState<'combine' | 'rank-this' | 'rank-existing'>('combine');
  const [pendingPolicyValues, setPendingPolicyValues] = useState<any>(null);

  const filteredPmPolicies = useMemo(() => {
    if (!searchValue) return pmPolicies;
    const term = searchValue.toLowerCase();
    return pmPolicies.filter(p =>
      p.name.toLowerCase().includes(term) ||
      (p.approver1 || '').toLowerCase().includes(term) ||
      (p.approver2 || '').toLowerCase().includes(term) ||
      (p.assignee || '').toLowerCase().includes(term) ||
      (p.hierarchyLabel || '').toLowerCase().includes(term) ||
      (p.appliesTo || []).some(type => type.toLowerCase().includes(term))
    );
  }, [pmPolicies, searchValue]);

  const closePolicyEditor = () => {
    setIsPolicyEditorOpen(false);
    setEditingPolicy(null);
    setPolicyCollision(null);
    setPendingPolicyValues(null);
    setPolicyCollisionChoice('combine');
    policyForm.resetFields();
  };

  const buildPolicyFromForm = (values: any, existing?: PMPolicy | null): PMPolicy => {
    const hierarchyKeys = getPolicyHierarchyKeys({
      hierarchyKey: Array.isArray(values.hierarchyKeys) ? values.hierarchyKeys[0] : values.hierarchyKeys,
      hierarchyKeys: Array.isArray(values.hierarchyKeys) ? values.hierarchyKeys : undefined
    });
    const primary = getHierarchyMeta(hierarchyKeys[0]);
    return {
      id: existing?.id || `POL-${String(Date.now()).slice(-6)}`,
      name: String(values.name || '').trim(),
      appliesTo: values.appliesTo,
      approver1: values.approver1,
      approver2: values.approver2 || undefined,
      assignee: values.assignee,
      hierarchyKey: hierarchyKeys[0] || '',
      hierarchyKeys,
      hierarchyLabel: hierarchyKeys.map((key) => getHierarchyMeta(key).label).join(', '),
      hierarchyLevel: primary.level,
      hierarchyPath: hierarchyKeys.map((key) => getHierarchyMeta(key).path).join(' | '),
      conditions: normalizeConditions(values.conditions),
      status: existing?.isDefault ? 'fallback' : (existing?.status || 'active'),
      isDefault: existing?.isDefault,
      pairRanks: existing?.pairRanks,
      createdAt: existing?.createdAt || dayjs().format('YYYY-MM-DD')
    };
  };

  const persistPolicy = (nextPolicy: PMPolicy, nextListUpdater?: (list: PMPolicy[]) => PMPolicy[]) => {
    if (nextListUpdater) {
      setPmPolicies(nextListUpdater);
    } else if (editingPolicy) {
      setPmPolicies(prev => prev.map(p => (p.id === editingPolicy.id ? nextPolicy : p)));
      message.success('Policy updated successfully');
    } else {
      setPmPolicies(prev => {
        const defaults = prev.filter(p => p.isDefault);
        const rest = prev.filter(p => !p.isDefault);
        return [...defaults, nextPolicy, ...rest];
      });
      message.success('Policy created successfully');
    }
    closePolicyEditor();
  };

  const handleEditPolicy = (policy: PMPolicy) => {
    setEditingPolicy(policy);
    setPolicyCollision(null);
    setPendingPolicyValues(null);
    policyForm.setFieldsValue({
      name: policy.name,
      appliesTo: policy.appliesTo?.length ? policy.appliesTo : ['Preventive Maintenance'],
      approver1: policy.approver1,
      approver2: policy.approver2,
      assignee: policy.assignee,
      hierarchyKeys: getPolicyHierarchyKeys(policy),
      conditions: policy.conditions?.length ? policy.conditions : []
    });
    setIsPolicyEditorOpen(true);
  };

  const handleDeletePolicy = (policy: PMPolicy) => {
    if (policy.isDefault) {
      message.error('The global default policy cannot be deleted');
      return;
    }
    setPmPolicies(prev => prev.filter(p => p.id !== policy.id));
    message.success('Policy deleted successfully');
  };

  const handleDuplicatePolicy = (policy: PMPolicy) => {
    const hierarchyKeys = getPolicyHierarchyKeys(policy);
    const duplicate: PMPolicy = {
      ...policy,
      id: `POL-${String(Date.now()).slice(-6)}`,
      name: `${policy.name} (Copy)`,
      hierarchyKeys,
      hierarchyKey: hierarchyKeys[0] || policy.hierarchyKey,
      isDefault: false,
      status: 'active',
      pairRanks: undefined,
      createdAt: dayjs().format('YYYY-MM-DD')
    };
    setPmPolicies(prev => {
      const defaults = prev.filter(p => p.isDefault);
      const rest = prev.filter(p => !p.isDefault);
      return [...defaults, duplicate, ...rest];
    });
    message.success(`Policy "${policy.name}" duplicated successfully`);
  };

  const handlePolicyFormSubmit = async () => {
    try {
      const values = await policyForm.validateFields();
      const nextPolicy = buildPolicyFromForm(values, editingPolicy);
      const collision = findPolicyCollision(nextPolicy, pmPolicies);
      if (collision) {
        setPendingPolicyValues(values);
        setPolicyCollision(collision);
        setPolicyCollisionChoice('combine');
        return;
      }
      persistPolicy(nextPolicy);
    } catch (e) {
      console.error('Validation error:', e);
    }
  };

  const handleResolvePolicyCollision = () => {
    if (!pendingPolicyValues || !policyCollision) return;
    const nextPolicy = buildPolicyFromForm(pendingPolicyValues, editingPolicy);

    if (policyCollisionChoice === 'combine') {
      policyForm.setFieldsValue({
        conditions: mergePolicyConditions(nextPolicy.conditions, policyCollision.conditions)
      });
      setPolicyCollision(null);
      setPendingPolicyValues(null);
      message.info('Conditions combined. Review the narrowing rules, then save.');
      return;
    }

    const winnerId = policyCollisionChoice === 'rank-this' ? nextPolicy.id : policyCollision.id;
    const rankedPolicy: PMPolicy = {
      ...nextPolicy,
      pairRanks: [
        ...(nextPolicy.pairRanks || []).filter(rank => rank.otherPolicyId !== policyCollision.id),
        { otherPolicyId: policyCollision.id, winnerPolicyId: winnerId }
      ]
    };

    persistPolicy(rankedPolicy, (prev) => {
      const withExistingRank = prev.map(p => {
        if (p.id !== policyCollision.id) return p;
        return {
          ...p,
          pairRanks: [
            ...(p.pairRanks || []).filter(rank => rank.otherPolicyId !== rankedPolicy.id),
            { otherPolicyId: rankedPolicy.id, winnerPolicyId: winnerId }
          ]
        };
      });

      if (editingPolicy) {
        return withExistingRank.map(p => (p.id === editingPolicy.id ? rankedPolicy : p));
      }

      const defaults = withExistingRank.filter(p => p.isDefault);
      const rest = withExistingRank.filter(p => !p.isDefault);
      return [...defaults, rankedPolicy, ...rest];
    });
    message.success(editingPolicy ? 'Policy updated successfully' : 'Policy created successfully');
  };

  const pmPolicyColumns: ColumnsType<PMPolicy> = [
    {
      title: '#',
      key: 'sno',
      width: 50,
      render: (_: any, __: any, index: number) => (
        <Text style={{ fontSize: '12px', color: '#262626' }}>{index + 1}</Text>
      )
    },
    {
      title: 'Policy Name',
      key: 'name',
      dataIndex: 'name',
      render: (text: string) => (
        <Text style={{ fontSize: '13px', color: '#262626', fontWeight: 500 }}>
          {text}
        </Text>
      )
    },
    {
      title: 'Applies to',
      key: 'appliesTo',
      width: 210,
      render: (_: any, record: PMPolicy) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {(record.appliesTo || []).map(type => (
            <Tag key={type} style={{ margin: 0, borderRadius: 4 }}>{type}</Tag>
          ))}
        </div>
      )
    },
    {
      title: 'Hierarchy',
      key: 'hierarchy',
      width: 220,
      render: (_: any, record: PMPolicy) => {
        const keys = getPolicyHierarchyKeys(record);
        if (!keys.length) return <Text type="secondary">—</Text>;
        return (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {keys.map((key) => (
              <Tag key={key} style={{ margin: 0, borderRadius: 4, fontWeight: 500 }}>
                {formatHierarchyNodeLabel(key)}
              </Tag>
            ))}
          </div>
        );
      }
    },
    {
      title: 'Approver 1 / 2',
      key: 'approvers',
      width: 180,
      render: (_: any, record: PMPolicy) => (
        <Text style={{ fontSize: '13px', color: '#374151' }}>
          {record.approver1 || '—'} / {record.approver2 || '—'}
        </Text>
      )
    },
    {
      title: 'Assignee',
      key: 'assignee',
      width: 150,
      render: (_: any, record: PMPolicy) => (
        <Text style={{ fontSize: '13px', color: '#374151' }}>
          {record.assignee || '—'}
        </Text>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 130,
      fixed: 'right',
      render: (_: any, record: PMPolicy) => (
        <Space size="small">
          <Tooltip title="Edit Policy">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} />}
              onClick={() => handleEditPolicy(record)}
              style={{ color: '#000000' }}
            />
          </Tooltip>
          <Tooltip title="Duplicate Policy">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faCopy} />}
              onClick={() => handleDuplicatePolicy(record)}
              style={{ color: '#000000' }}
            />
          </Tooltip>
          {record.isDefault ? (
            <Tooltip title="The global default policy cannot be deleted">
              <Button
                type="text"
                disabled
                icon={<FontAwesomeIcon icon={faTrash} />}
              />
            </Tooltip>
          ) : (
            <Popconfirm
              title="Delete Policy"
              description="Are you sure you want to delete this policy?"
              onConfirm={() => handleDeletePolicy(record)}
              okText="Yes"
              cancelText="No"
              okButtonProps={{ danger: true }}
            >
              <Tooltip title="Delete Policy">
                <Button
                  type="text"
                  danger
                  icon={<FontAwesomeIcon icon={faTrash} />}
                />
              </Tooltip>
            </Popconfirm>
          )}
        </Space>
      )
    }
  ];

  const [maintenancePolicies, setMaintenancePolicies] = useLocalStorage<MaintenancePolicy[]>(
    MAINTENANCE_POLICY_STORAGE_KEY,
    INITIAL_MAINTENANCE_POLICIES
  );
  const [isMaintenanceEditorOpen, setIsMaintenanceEditorOpen] = useState(false);
  const [editingMaintenancePolicy, setEditingMaintenancePolicy] = useState<MaintenancePolicy | null>(null);
  const [maintenanceForm] = Form.useForm();
  const maintenanceTargetTypeWatch = Form.useWatch('targetType', maintenanceForm);
  const maintenanceAssetTypeWatch = Form.useWatch('assetType', maintenanceForm);

  const filteredMaintenancePolicies = useMemo(() => {
    if (!searchValue) return maintenancePolicies;
    const term = searchValue.toLowerCase();
    return maintenancePolicies.filter(p =>
      p.name.toLowerCase().includes(term) ||
      (p.templateTitle || '').toLowerCase().includes(term) ||
      (p.targetType || '').toLowerCase().includes(term) ||
      (p.assetType && p.assetType.toLowerCase().includes(term))
    );
  }, [maintenancePolicies, searchValue]);

  const closeMaintenanceEditor = () => {
    setIsMaintenanceEditorOpen(false);
    setEditingMaintenancePolicy(null);
    maintenanceForm.resetFields();
  };

  const handleEditMaintenancePolicy = (policy: MaintenancePolicy) => {
    setEditingMaintenancePolicy(policy);
    maintenanceForm.setFieldsValue({
      name: policy.name,
      frequency: parsePmFrequencyMonths(policy.frequency as number | string),
      templateId: policy.templateId,
      targetType: policy.targetType,
      assetType: policy.assetType || 'Chargers',
      chargerCategory: policy.chargerCategory || 'All',
      oems: policy.oems,
      spareTypes: policy.spareTypes || ['All Spares']
    });
    setIsMaintenanceEditorOpen(true);
  };

  const handleDeleteMaintenancePolicy = (id: string) => {
    setMaintenancePolicies(prev => prev.filter(p => p.id !== id));
    message.success('PM Policy deleted successfully');
  };

  const handleMaintenanceFormSubmit = async () => {
    try {
      const values = await maintenanceForm.validateFields();
      const selectedTemplate = templatesData.find(t => t.templateId === values.templateId);
      const templateTitle = selectedTemplate ? selectedTemplate.templateTitle : 'Standard PM Checklist';

      if (editingMaintenancePolicy) {
        setMaintenancePolicies(prev => prev.map(p => {
          if (p.id === editingMaintenancePolicy.id) {
            return {
              ...p,
              name: values.name,
              frequency: Number(values.frequency),
              templateId: values.templateId,
              templateTitle,
              targetType: values.targetType,
              assetType: values.targetType === 'Asset' ? values.assetType : undefined,
              chargerCategory: values.assetType === 'Chargers' ? values.chargerCategory : undefined,
              oems: values.assetType === 'Chargers' && values.oems?.length ? values.oems : undefined,
              spareTypes: values.assetType === 'Spares' ? values.spareTypes : undefined
            };
          }
          return p;
        }));
        message.success('PM Policy updated successfully');
      } else {
        const newPolicy: MaintenancePolicy = {
          id: `POL-00${maintenancePolicies.length + 1}`,
          name: values.name,
          frequency: Number(values.frequency),
          templateId: values.templateId,
          templateTitle,
          targetType: values.targetType,
          assetType: values.targetType === 'Asset' ? values.assetType : undefined,
          chargerCategory: values.assetType === 'Chargers' ? values.chargerCategory : undefined,
          oems: values.assetType === 'Chargers' && values.oems?.length ? values.oems : undefined,
          spareTypes: values.assetType === 'Spares' ? values.spareTypes : undefined,
          createdAt: dayjs().format('YYYY-MM-DD')
        };
        setMaintenancePolicies(prev => [newPolicy, ...prev]);
        message.success('New PM Policy created successfully');
      }

      closeMaintenanceEditor();
    } catch (e) {
      console.error('Validation error:', e);
    }
  };

  const maintenancePolicyColumns: ColumnsType<MaintenancePolicy> = [
    {
      title: '#',
      key: 'sno',
      width: 60,
      render: (_: any, __: any, index: number) => (
        <Text style={{ fontSize: '12px', color: '#262626' }}>{index + 1}</Text>
      )
    },
    {
      title: 'Policy Name',
      key: 'name',
      dataIndex: 'name',
      render: (text: string) => (
        <Text style={{ fontSize: '13px', color: '#262626', fontWeight: 500 }}>
          {text}
        </Text>
      )
    },
    {
      title: 'Type & Scope',
      key: 'scope',
      width: 240,
      render: (_: any, record: MaintenancePolicy) => {
        if (record.targetType === 'Station') {
          return <Tag color="purple" style={{ borderRadius: 4, fontWeight: 500 }}>Station</Tag>;
        }
        if (record.assetType === 'Spares') {
          const sparesStr = (record.spareTypes || ['All Spares']).join(', ');
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Tag color="cyan" style={{ borderRadius: 4, fontWeight: 500, margin: 0 }}>Asset: Spares</Tag>
              <Tooltip title={<div><strong>Spare List:</strong><br />{sparesStr}</div>} placement="top">
                <FontAwesomeIcon
                  icon={faInfoCircle}
                  style={{ color: '#13c2c2', cursor: 'pointer', fontSize: 14 }}
                />
              </Tooltip>
            </div>
          );
        }
        const categoryStr = record.chargerCategory || 'All';
        const oemsStr = (record.oems || ['All OEMs']).join(', ');
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Tag color="orange" style={{ borderRadius: 4, fontWeight: 500, margin: 0 }}>Asset: Chargers ({categoryStr})</Tag>
            <Tooltip title={<div><strong>OEMs List:</strong><br />{oemsStr}</div>} placement="top">
              <FontAwesomeIcon
                icon={faInfoCircle}
                style={{ color: '#fa8c16', cursor: 'pointer', fontSize: 14 }}
              />
            </Tooltip>
          </div>
        );
      }
    },
    {
      title: 'Frequency',
      key: 'frequency',
      dataIndex: 'frequency',
      width: 140,
      render: (value: number | string) => (
        <Tag color="blue" style={{ borderRadius: 4, fontWeight: 500 }}>
          {formatPmFrequencyMonths(value)}
        </Tag>
      )
    },
    {
      title: 'Work Template',
      key: 'templateTitle',
      dataIndex: 'templateTitle',
      render: (text: string) => (
        <Text style={{ fontSize: '13px', color: '#374151' }}>{text}</Text>
      )
    },
    {
      title: 'Created Date',
      key: 'createdAt',
      dataIndex: 'createdAt',
      width: 120,
      render: (text: string) => (
        <Text style={{ fontSize: '12px', color: '#6b7280' }}>{text || '2026-01-15'}</Text>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      fixed: 'right',
      render: (_: any, record: MaintenancePolicy) => (
        <Space size="small">
          <Tooltip title="Edit Policy">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} />}
              onClick={() => handleEditMaintenancePolicy(record)}
              style={{ color: '#000000' }}
            />
          </Tooltip>
          <Popconfirm
            title="Delete Policy"
            description="Are you sure you want to delete this PM policy?"
            onConfirm={() => handleDeleteMaintenancePolicy(record.id)}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Delete Policy">
              <Button
                type="text"
                danger
                icon={<FontAwesomeIcon icon={faTrash} />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  const [projectDetailsActiveKeys, setProjectDetailsActiveKeys] = useState<string[]>([])
  const [partnerTypes, setPartnerTypes] = useState<PartnerType[]>(() => normalizePartnerTypes([
    { id: '1', name: 'DSO', description: 'Distribution System Operator' },
    { id: '2', name: 'Contractor', description: 'Main Contractor' },
    { id: '3', name: 'Sub Contractor', description: 'Secondary Contractor' },
    { id: '4', name: 'Municipality', description: 'Local Government Body' }
  ]))
  const normalizedPartnerTypes = useMemo(() => normalizePartnerTypes(partnerTypes), [partnerTypes])
  const [isAddPartnerTypeModalOpen, setIsAddPartnerTypeModalOpen] = useState(false)
  const [editingPartnerType, setEditingPartnerType] = useState<PartnerType | null>(null)
  const [partnerTypeForm] = Form.useForm()
  const [isAddSpareModalOpen, setIsAddSpareModalOpen] = useState(false)
  const [isChargerModalOpen, setIsChargerModalOpen] = useState(false)
  const [isAddTemplateModalOpen, setIsAddTemplateModalOpen] = useState(false)
  const [isMilestoneTemplateModalOpen, setIsMilestoneTemplateModalOpen] = useState(false)
  const [editingCharger, setEditingCharger] = useState<ChargerCatalogItem | null>(null)
  const [chargerCatalog, setChargerCatalog] = useState<ChargerCatalogItem[]>(
    DEFAULT_CHARGER_CATALOG.map(normalizeChargerCatalogItem)
  )
  const [hasLoadedChargerCatalog, setHasLoadedChargerCatalog] = useState(false)
  const [kpiData, setKpiData] = useState<Array<{ key: string; name: string; startMilestoneId?: string; endMilestoneId?: string }>>([
    { key: '1', name: 'Time to ground', startMilestoneId: 'mt-1-m1', endMilestoneId: 'mt-1-m2' },
    { key: '2', name: 'Awaiting connection', startMilestoneId: 'mt-1-m3', endMilestoneId: 'mt-1-m4' },
    { key: '3', name: 'Time to market', startMilestoneId: 'mt-1-m2', endMilestoneId: 'mt-1-m2' }
  ])

  // Ensure "Time to ground" is always present - restore if missing
  useEffect(() => {
    const hasTimeToGround = kpiData.some(kpi => kpi.name === 'Time to ground' && kpi.key === '1')
    if (!hasTimeToGround) {
      const timeToGround = { key: '1', name: 'Time to ground', startMilestoneId: 'mt-1-m1', endMilestoneId: 'mt-1-m2' }
      setKpiData(prev => {
        const withoutKey1 = prev.filter(kpi => kpi.key !== '1')
        return [timeToGround, ...withoutKey1]
      })
    } else {
      // Ensure "Time to ground" is always first in the array
      const timeToGroundIndex = kpiData.findIndex(kpi => kpi.key === '1')
      if (timeToGroundIndex > 0) {
        setKpiData(prev => {
          const timeToGround = prev.find(kpi => kpi.key === '1')
          const withoutKey1 = prev.filter(kpi => kpi.key !== '1')
          return timeToGround ? [timeToGround, ...withoutKey1] : prev
        })
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kpiData.length]) // Only check when length changes to avoid infinite loop

  // Keep DSO available and pinned first in Partner Type list.
  useEffect(() => {
    setPartnerTypes((prev) => {
      const normalized = normalizePartnerTypes(prev)
      const isSame =
        normalized.length === prev.length &&
        normalized.every((partnerType, index) => (
          partnerType.id === prev[index]?.id &&
          partnerType.name === prev[index]?.name &&
          partnerType.description === prev[index]?.description
        ))
      return isSame ? prev : normalized
    })
  }, [])

  const [isAddKpiModalOpen, setIsAddKpiModalOpen] = useState(false)
  const [editingKpi, setEditingKpi] = useState<{ key: string; name: string; startMilestoneId?: string; endMilestoneId?: string } | null>(null)
  const [kpiNameInput, setKpiNameInput] = useState('')
  const [selectedStartMilestoneId, setSelectedStartMilestoneId] = useState<string | undefined>(undefined)
  const [selectedEndMilestoneId, setSelectedEndMilestoneId] = useState<string | undefined>(undefined)
  const [addSpareForm] = Form.useForm()
  const [chargerForm] = Form.useForm()
  const [addTemplateForm] = Form.useForm()
  const [editingMilestoneTemplate, setEditingMilestoneTemplate] = useState<MilestoneTemplate | null>(null)
  const [customFields, setCustomFields] = useState<CustomField[]>(withDefaultPartnersSectionFields([
    // Project Details fields
    { id: 'field-pd-1', title: 'FOC', datatype: 'date', value: '2024-05-20', mandatory: false, category: 'project-details', sectionName: 'Project details' },
    { id: 'field-pd-2', title: 'COD', datatype: 'date', value: '2024-05-20', mandatory: false, category: 'project-details', sectionName: 'Project details' },
    { id: 'field-1', title: 'BD - INFORMAZIONI BASE', datatype: 'text', value: '', mandatory: false, category: 'project-details' },
    { id: 'field-2', title: 'DATA DI FIRMA', datatype: 'date', value: '2024-05-20', mandatory: true, category: 'project-details' },
    { id: 'field-3', title: 'Landlord', datatype: 'text', value: '', mandatory: false, category: 'project-details' },
    { id: 'field-4', title: 'STELLANTIS', datatype: 'select', value: undefined, options: ['SI', 'NO'], mandatory: false, category: 'project-details' },
    { id: 'field-5', title: 'ID Hubspot', datatype: 'number', value: undefined, mandatory: false, category: 'project-details' },
    { id: 'field-6', title: 'PLANIMETRIA', datatype: 'media', value: null, mandatory: true, category: 'project-details' },
    { id: 'field-7', title: 'CONVENZIONE', datatype: 'media', value: null, mandatory: false, category: 'project-details' },
    { id: 'field-8', title: 'PROGETTO ELETTRICO', datatype: 'media', value: null, mandatory: false, category: 'project-details' },
    { id: 'field-9', title: 'DICO', datatype: 'select', value: undefined, options: ['SI', 'NO'], mandatory: false, category: 'project-details', partnerType: 'DSO' },
    { id: 'field-10', title: 'Visura Catastale', datatype: 'media', value: null, mandatory: false, category: 'project-details' },
    { id: 'field-11', title: "PROPRIETA' PARCHEGGIO", datatype: 'select', value: undefined, options: ['PUBBLICO', 'PRIVATO'], mandatory: false, category: 'project-details', partnerType: 'Spare' },
    { id: 'field-12', title: 'CPI', datatype: 'select', value: undefined, options: ['SI', 'NO'], mandatory: false, category: 'project-details' },
    { id: 'field-13', title: 'POD', datatype: 'select', value: undefined, options: ['SHARED', 'DEDICATED'], mandatory: false, category: 'project-details', partnerType: 'DSO' },
    { id: 'field-14', title: 'STATUS PROGETTO', datatype: 'text', value: '', mandatory: true, category: 'project-details' },
    { id: 'field-15', title: 'ASSEGNAZIONE', datatype: 'text', value: '', mandatory: false, category: 'project-details' },
    { id: 'field-16', title: 'PM', datatype: 'text', value: '', mandatory: false, category: 'project-details' },
    { id: 'field-17', title: 'STATUS', datatype: 'text', value: '', mandatory: false, category: 'project-details' },
    { id: 'field-18', title: 'PROPOSTA KO', datatype: 'text', value: '', mandatory: false, category: 'project-details' },
    { id: 'field-19', title: 'DATA KO', datatype: 'date', value: null, mandatory: false, category: 'project-details' },
    { id: 'field-20', title: 'MOTIVAZIONE KO', datatype: 'text', value: '', mandatory: false, category: 'project-details' },
    // Charging Stations fields
    { id: 'field-21', title: 'Serial Number', datatype: 'text', value: '', mandatory: true, category: 'charging-stations' },
    { id: 'field-22', title: 'Manufacturer', datatype: 'text', value: '', mandatory: true, category: 'charging-stations' },
    { id: 'field-23', title: 'Model', datatype: 'text', value: '', mandatory: true, category: 'charging-stations' },
    { id: 'field-24', title: 'Power Rating', datatype: 'number', value: undefined, mandatory: false, category: 'charging-stations' },
    { id: 'field-25', title: 'Installation Date', datatype: 'date', value: null, mandatory: false, category: 'charging-stations' },
    // Charger Details fields
    { id: 'field-cd-1', title: 'ETA', datatype: 'date', value: null, mandatory: false, category: 'charger-details' },
    { id: 'field-cd-2', title: 'Destination warehouse', datatype: 'select', options: ['Main Warehouse - Downtown', 'North Distribution Center', 'South Storage Facility'], value: undefined, mandatory: false, category: 'charger-details' },
    { id: 'field-cd-3', title: 'Accessories', datatype: 'select', value: undefined, options: ['Cable', 'RFID Card', 'Pedestal'], mandatory: false, category: 'charger-details' },
    { id: 'field-cd-4', title: 'Installation date', datatype: 'date', value: null, mandatory: false, category: 'charger-details' },
    { id: 'field-cd-5', title: 'Codice comessa operation', datatype: 'text', value: '', mandatory: false, category: 'charger-details' },
  ]))
  const [isAddCustomFieldModalOpen, setIsAddCustomFieldModalOpen] = useState(false)
  const [editingCustomField, setEditingCustomField] = useState<CustomField | null>(null)
  const [customFieldForm] = Form.useForm()
  const [showMasterDataLinkSelector, setShowMasterDataLinkSelector] = useState(false)
  const [lockedProjectDetailsSection, setLockedProjectDetailsSection] = useState<string | null>(null)
  const [manualProjectDetailSections, setManualProjectDetailSections] = useState<string[]>([])
  const [isAddProjectDetailsSectionModalOpen, setIsAddProjectDetailsSectionModalOpen] = useState(false)
  const [editingProjectDetailsSectionName, setEditingProjectDetailsSectionName] = useState<string | null>(null)
  const [projectDetailsSectionNameDraft, setProjectDetailsSectionNameDraft] = useState('')
  const [addProjectDetailsSectionForm] = Form.useForm()
  const watchedChargerType = Form.useWatch('type', chargerForm) as ChargerCurrentType | undefined
  const watchedConnectorCount = Form.useWatch('connectors', chargerForm) as number | undefined

  useEffect(() => {
    try {
      const storedChargerCatalog = localStorage.getItem(MASTER_DATA_CHARGER_CATALOG_STORAGE_KEY)
      if (storedChargerCatalog) {
        const parsedChargerCatalog = JSON.parse(storedChargerCatalog)
        if (Array.isArray(parsedChargerCatalog) && parsedChargerCatalog.length > 0) {
          setChargerCatalog(mergeChargerCatalogWithDefaults(parsedChargerCatalog as ChargerCatalogItem[]))
        }
      }
    } catch (error) {
      console.error('Failed to load charger catalog from localStorage:', error)
    } finally {
      setHasLoadedChargerCatalog(true)
    }
  }, [])

  useEffect(() => {
    if (!hasLoadedChargerCatalog) return

    try {
      localStorage.setItem(MASTER_DATA_CHARGER_CATALOG_STORAGE_KEY, JSON.stringify(chargerCatalog))
    } catch (error) {
      console.error('Failed to save charger catalog to localStorage:', error)
    }
  }, [chargerCatalog, hasLoadedChargerCatalog])

  useEffect(() => {
    if (!isChargerModalOpen) return

    const normalizedType: ChargerCurrentType = watchedChargerType === 'AC' ? 'AC' : 'DC'
    const normalizedConnectors = Math.max(Number(watchedConnectorCount) || 0, 1)
    const currentConnectorDetails = chargerForm.getFieldValue('connectorDetails') as ChargerConnectorDetail[] | undefined
    const nextConnectorDetails = getDefaultConnectorDetails(
      normalizedType,
      normalizedConnectors,
      currentConnectorDetails
    )

    if (JSON.stringify(currentConnectorDetails || []) !== JSON.stringify(nextConnectorDetails)) {
      chargerForm.setFieldValue('connectorDetails', nextConnectorDetails)
    }
  }, [chargerForm, isChargerModalOpen, watchedChargerType, watchedConnectorCount])

  useEffect(() => {
    try {
      const storedCustomFields = localStorage.getItem(MASTER_DATA_CUSTOM_FIELDS_STORAGE_KEY)
      if (!storedCustomFields) return
      const parsedCustomFields = JSON.parse(storedCustomFields)
      if (Array.isArray(parsedCustomFields) && parsedCustomFields.length > 0) {
        const isPartnersSectionSeeded = localStorage.getItem(MASTER_DATA_PARTNERS_SECTION_SEED_STORAGE_KEY) === '1'
        const mergedCustomFields = isPartnersSectionSeeded
          ? (parsedCustomFields as CustomField[])
          : withDefaultPartnersSectionFields(parsedCustomFields as CustomField[])

        setCustomFields(mergedCustomFields)

        if (!isPartnersSectionSeeded) {
          localStorage.setItem(MASTER_DATA_PARTNERS_SECTION_SEED_STORAGE_KEY, '1')
        }
      }
    } catch (error) {
      console.error('Failed to load custom fields from localStorage:', error)
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(MASTER_DATA_CUSTOM_FIELDS_STORAGE_KEY, JSON.stringify(customFields))
    } catch (error) {
      console.error('Failed to save custom fields to localStorage:', error)
    }
  }, [customFields])

  useEffect(() => {
    try {
      const storedProjectDetailSections = localStorage.getItem(MASTER_DATA_PROJECT_DETAILS_SECTIONS_STORAGE_KEY)
      if (!storedProjectDetailSections) return

      const parsedProjectDetailSections = JSON.parse(storedProjectDetailSections)
      if (!Array.isArray(parsedProjectDetailSections)) return

      const normalizedSections = getUniqueVisibleProjectDetailSections(
        parsedProjectDetailSections
          .map((sectionName) => String(sectionName || '').trim())
          .filter((sectionName) => sectionName !== '')
      )

      setManualProjectDetailSections(normalizedSections)
    } catch (error) {
      console.error('Failed to load project detail sections from localStorage:', error)
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(MASTER_DATA_PROJECT_DETAILS_SECTIONS_STORAGE_KEY, JSON.stringify(manualProjectDetailSections))
    } catch (error) {
      console.error('Failed to save project detail sections to localStorage:', error)
    }
  }, [manualProjectDetailSections])

  // Milestone configuration state (matching Project Detail)
  const [templateNameInput, setTemplateNameInput] = useState<string>('')
  const [templateMilestones, setTemplateMilestones] = useState<MilestoneTemplateMilestone[]>([])
  const [editingMilestoneIndex, setEditingMilestoneIndex] = useState<number | null>(null)

  // Milestone form state
  const [milestoneNameInput, setMilestoneNameInput] = useState('')
  const [milestoneDescriptionInput, setMilestoneDescriptionInput] = useState('')
  // Standalone milestone form state (for milestone tab)
  const [standaloneMilestoneName, setStandaloneMilestoneName] = useState('')
  const [standaloneMilestoneDescription, setStandaloneMilestoneDescription] = useState('')
  const [standaloneMilestoneTemplateId, setStandaloneMilestoneTemplateId] = useState<string | null>(null)
  const [milestoneOffsetDirection, setMilestoneOffsetDirection] = useState<'after' | 'before' | null>(null)
  const [milestoneOffsetDays, setMilestoneOffsetDays] = useState<number | null>(null)
  const [milestoneReferenceDateType, setMilestoneReferenceDateType] = useState<'signature' | 'start-date' | 'end-date' | 'checklist-start-date' | 'checklist-end-date' | 'stage-start-date' | 'stage-end-date' | 'milestone-start-date' | 'milestone-end-date'>('signature')
  const [milestoneReferenceDateSource, setMilestoneReferenceDateSource] = useState<'actual' | 'planned' | null>(null)
  const [milestoneReferenceChecklistId, setMilestoneReferenceChecklistId] = useState<string | null>(null)
  const [milestoneReferenceStageKey, setMilestoneReferenceStageKey] = useState<ProjectStage | null>(null)
  const [milestoneReferenceMilestoneId, setMilestoneReferenceMilestoneId] = useState<string | null>(null)
  const [milestoneEndRuleDirection, setMilestoneEndRuleDirection] = useState<'after' | 'before' | null>('after')
  const [milestoneEndRuleDays, setMilestoneEndRuleDays] = useState<number | null>(150)
  const [milestoneEndRuleUnit, setMilestoneEndRuleUnit] = useState<'days' | 'weeks' | 'months'>('days')
  const [milestoneEndDateMode, setMilestoneEndDateMode] = useState<'duration' | 'date-reference'>('duration')
  const [milestoneLinkedStageKeys, setMilestoneLinkedStageKeys] = useState<ProjectStage[]>([])
  const [milestoneLinkedChecklistIds, setMilestoneLinkedChecklistIds] = useState<string[]>([])
  const [completionTargetType, setCompletionTargetType] = useState<'checklist' | 'stage' | 'project'>('stage')

  // Modal visibility states
  const [isAddMilestoneModalVisible, setIsAddMilestoneModalVisible] = useState(false)
  const [isStandaloneAddMilestoneModalVisible, setIsStandaloneAddMilestoneModalVisible] = useState(false)
  const [isMilestoneNameModalOpen, setIsMilestoneNameModalOpen] = useState(false)
  const [isStartRuleModalOpen, setIsStartRuleModalOpen] = useState(false)
  const [isStartReferenceModalOpen, setIsStartReferenceModalOpen] = useState(false)
  const [isEndDateModalOpen, setIsEndDateModalOpen] = useState(false)
  const [isCompletionTargetModalOpen, setIsCompletionTargetModalOpen] = useState(false)

  // Filter states
  const [categoryFilter, setCategoryFilter] = useState<string>('')
  const [skuFilter, setSkuFilter] = useState<string>('')
  const [createdByFilter, setCreatedByFilter] = useState<string[]>([])


  // Stage labels and order (matching Project Detail)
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

  // Mock stages for checklist selection (similar to MilestoneTemplateModal)
  const mockStages = [
    {
      key: 'technical-site-survey' as ProjectStage,
      label: 'Technical Site Survey',
      subStages: [
        { id: 'substage_site-survey', title: 'Site Survey' }
      ]
    },
    {
      key: 'preliminary-quotation' as ProjectStage,
      label: 'Preliminary Quotation',
      subStages: [
        { id: 'substage_preliminary-quote', title: 'Preliminary Quote' }
      ]
    },
    {
      key: 'executive-design' as ProjectStage,
      label: 'Executive Design',
      subStages: [
        { id: 'substage_executive-charter', title: 'Project Charter Development' }
      ]
    },
    {
      key: 'quotation' as ProjectStage,
      label: 'Quotation',
      subStages: [
        { id: 'substage_quotation', title: 'Quotation' }
      ]
    },
    {
      key: 'permitting' as ProjectStage,
      label: 'Permitting',
      subStages: [
        { id: 'substage_permitting-main', title: 'Permits & Approvals' }
      ]
    },
    {
      key: 'installation-planning' as ProjectStage,
      label: 'Installation Planning',
      subStages: [
        { id: 'substage_planning-schedule', title: 'Installation Schedule & Resources' }
      ]
    },
    {
      key: 'installation' as ProjectStage,
      label: 'Installation',
      subStages: [
        { id: 'substage_installation-field', title: 'Field Installation Checklist' }
      ]
    },
    {
      key: 'grid-connection-waiting' as ProjectStage,
      label: 'Grid Connection Waiting',
      subStages: [
        { id: 'substage_grid-connection', title: 'Grid Connection' }
      ]
    },
    {
      key: 'commissioning' as ProjectStage,
      label: 'Commissioning',
      subStages: [
        { id: 'substage_operational-handover', title: 'Handover & Go-Live' }
      ]
    }
  ]



  // Handle created by filter toggle
  const handleCreatedByToggle = (createdBy: string) => {
    setCreatedByFilter(prev =>
      prev.includes(createdBy)
        ? prev.filter(c => c !== createdBy)
        : [...prev, createdBy]
    )
  }

  const renderTableFilterIcon = (isActive: boolean) => (
    <FilterFilled
      style={{
        color: isActive ? colors.primary.main : '#bfbfbf',
        cursor: 'pointer'
      }}
    />
  )

  // Series generation states
  const [sequenceNumber, setSequenceNumber] = useState<number>(1)
  const [hasLoadedMilestoneTemplates, setHasLoadedMilestoneTemplates] = useState(false)

  const [milestoneTemplates, setMilestoneTemplates] = useState<MilestoneTemplate[]>([
    {
      id: 'mt-1',
      name: 'Standard Installation Milestones',
      milestones: [
        {
          id: 'mt-1-m1',
          name: 'Project Start',
          description: 'Official start date of the project when all initial approvals are in place',
          dateType: 'start-date',
          startDateSource: 'planned',
          offsetDirection: 'after',
          offsetDays: 0,
          linkedStageKeys: ['executive-design'],
          linkedSubStageIds: ['substage_executive-charter']
        },
        {
          id: 'mt-1-m2',
          name: 'Permits approved',
          description: 'All necessary permits and approvals have been obtained from relevant authorities',
          dateType: 'signature-date',
          offsetDirection: 'before',
          offsetDays: 5,
          linkedStageKeys: ['permitting'],
          linkedSubStageIds: ['substage_permitting-main']
        },
        {
          id: 'mt-1-m3',
          name: 'Installation completed',
          description: 'Physical installation of all charging equipment has been finished',
          dateType: 'checklist-start-date',
          linkedStageKeys: ['installation'],
          linkedSubStageIds: ['substage_installation-field']
        },
        {
          id: 'mt-1-m4',
          name: 'Go-live',
          description: 'Charging station is operational and ready for public use',
          dateType: 'checklist-start-date',
          linkedStageKeys: ['commissioning'],
          linkedSubStageIds: ['substage_operational-handover']
        }
      ],
      linkedProjectCount: 0
    },
    {
      id: 'mt-2',
      name: 'Express Installation Milestones',
      milestones: [
        {
          id: 'mt-2-m1',
          name: 'Site readiness confirmed',
          description: 'Site preparation and infrastructure are ready for installation',
          dateType: 'start-date',
          startDateSource: 'planned',
          offsetDirection: 'after',
          offsetDays: 2,
          linkedStageKeys: ['executive-design']
        },
        {
          id: 'mt-2-m2',
          name: 'Charger installed',
          description: 'Charging equipment has been physically installed at the site',
          dateType: 'checklist-start-date',
          linkedStageKeys: ['installation'],
          linkedSubStageIds: ['substage_installation-field']
        },
        {
          id: 'mt-2-m3',
          name: 'Commissioning completed',
          description: 'Final testing and commissioning of the charging station is complete',
          dateType: 'checklist-start-date',
          linkedStageKeys: ['commissioning'],
          linkedSubStageIds: ['substage_operational-handover']
        }
      ],
      linkedProjectCount: 0
    }
  ])

  useEffect(() => {
    try {
      const storedMilestoneTemplates = localStorage.getItem(MASTER_DATA_MILESTONE_TEMPLATES_STORAGE_KEY)
      if (storedMilestoneTemplates) {
        const parsedMilestoneTemplates = JSON.parse(storedMilestoneTemplates)
        if (Array.isArray(parsedMilestoneTemplates) && parsedMilestoneTemplates.length > 0) {
          setMilestoneTemplates(parsedMilestoneTemplates as MilestoneTemplate[])
        }
      }
    } catch (error) {
      console.error('Failed to load milestone templates from localStorage:', error)
    } finally {
      setHasLoadedMilestoneTemplates(true)
    }
  }, [])

  useEffect(() => {
    if (!hasLoadedMilestoneTemplates) return

    try {
      localStorage.setItem(MASTER_DATA_MILESTONE_TEMPLATES_STORAGE_KEY, JSON.stringify(milestoneTemplates))
    } catch (error) {
      console.error('Failed to save milestone templates to localStorage:', error)
    }
  }, [hasLoadedMilestoneTemplates, milestoneTemplates])

  // Mock data



  const emailTemplatesData: EmailTemplate[] = [
    {
      key: '1',
      id: 'et-001',
      name: 'Welcome Email',
      subject: 'Welcome to Iris Suite!',
      category: 'Welcome',
      lastModified: '2024-02-01',
      modifiedBy: 'Sarah Johnson',
      status: 'Active'
    },
    {
      key: '2',
      id: 'et-002',
      name: 'Maintenance Alert',
      subject: 'Scheduled Maintenance Notification',
      category: 'Alert',
      lastModified: '2024-01-28',
      modifiedBy: 'Mike Wilson',
      status: 'Active'
    },
    {
      key: '3',
      id: 'et-003',
      name: 'Monthly Report',
      subject: 'Your Monthly Performance Report',
      category: 'Report',
      lastModified: '2024-01-15',
      modifiedBy: 'Emily Davis',
      status: 'Active'
    },
    {
      key: '4',
      id: 'et-004',
      name: 'Password Reset',
      subject: 'Reset Your Password',
      category: 'Notification',
      lastModified: '2023-12-10',
      modifiedBy: 'System Admin',
      status: 'Active'
    },
    {
      key: '5',
      id: 'et-005',
      name: 'Charger Offline Alert',
      subject: 'URGENT: Charger {{chargerId}} is Offline',
      category: 'Alert',
      lastModified: '2024-02-03',
      modifiedBy: 'David Brown',
      status: 'Inactive'
    }
  ]

  const sparePartsData: SparePart[] = useMemo(() => [
    {
      key: '1',
      partNumberSeries: 'CBL-SERIES-A',
      partName: 'Charging Cable Type 2',
      category: 'Cables',
      partner: 'TechCorp Solutions',
      stock: 45,
      minStock: 20,
      skuUnits: 'mts',
      location: 'Warehouse A',
      status: 'Available',
      criticality: 'High',
      lastUpdated: '2024-01-15',
      unitCost: 25.50,
      totalValue: 1147.50,
      batch: 'B001',
      compatibleChargers: ['CP001', 'CP002', 'CP003'],
      nextDelivery: '2024-02-01'
    },
    {
      key: '2',
      partNumberSeries: 'PWR-SERIES-B',
      partName: 'Power Module 22kW',
      category: 'Power Components',
      partner: 'Global Parts Ltd',
      stock: 12,
      minStock: 15,
      skuUnits: 'Nos',
      location: 'Warehouse B',
      status: 'Low Stock',
      criticality: 'Critical',
      lastUpdated: '2024-01-14',
      unitCost: 450.00,
      totalValue: 5400.00,
      batch: 'B002',
      compatibleChargers: ['CP004', 'CP005'],
      nextDelivery: '2024-01-25'
    },
    {
      key: '3',
      partNumberSeries: 'DSP-SERIES-C',
      partName: 'Display Screen 7"',
      category: 'Display Components',
      partner: 'TechCorp Solutions',
      stock: 0,
      minStock: 5,
      skuUnits: 'Nos',
      location: 'Warehouse A',
      status: 'Out of Stock',
      criticality: 'Medium',
      lastUpdated: '2024-01-10',
      unitCost: 85.00,
      totalValue: 0.00,
      batch: 'B003',
      compatibleChargers: ['CP001', 'CP003', 'CP006'],
      nextDelivery: '2024-02-15'
    },
    {
      key: '4',
      partNumberSeries: 'CON-SERIES-D',
      partName: 'Connector Type 2 Male',
      category: 'Connectors',
      partner: 'Global Parts Ltd',
      stock: 78,
      minStock: 30,
      skuUnits: 'Nos',
      location: 'Warehouse C',
      status: 'Available',
      criticality: 'High',
      lastUpdated: '2024-01-16',
      unitCost: 15.75,
      totalValue: 1228.50,
      batch: 'B004',
      compatibleChargers: ['CP001', 'CP002', 'CP003', 'CP004'],
      nextDelivery: '2024-02-10'
    },
    {
      key: '5',
      partNumberSeries: 'CTL-SERIES-E',
      partName: 'Control Board Main',
      category: 'Control Components',
      partner: 'ElectroMax Inc',
      stock: 8,
      minStock: 10,
      skuUnits: 'boards',
      location: 'Warehouse B',
      status: 'Low Stock',
      criticality: 'Critical',
      lastUpdated: '2024-01-12',
      unitCost: 125.00,
      totalValue: 1000.00,
      batch: 'B005',
      compatibleChargers: ['CP005', 'CP006'],
      nextDelivery: '2024-01-30'
    },
    {
      key: '6',
      partNumberSeries: 'CHG-SERIES-A',
      partName: 'AC/DC Converter Module 22kW',
      category: 'Charging Modules',
      partner: 'ABB Ltd',
      stock: 15,
      minStock: 8,
      skuUnits: 'Nos',
      location: 'Warehouse A',
      status: 'Available',
      criticality: 'Critical',
      lastUpdated: '2024-01-18',
      unitCost: 1200.00,
      totalValue: 18000.00,
      batch: 'B006',
      compatibleChargers: ['CP007', 'CP008', 'CP009'],
      nextDelivery: '2024-02-20'
    },
    {
      key: '7',
      partNumberSeries: 'CHG-SERIES-B',
      partName: 'DC Fast Charging Module 50kW',
      category: 'Charging Modules',
      partner: 'Tesla Energy',
      stock: 8,
      minStock: 5,
      skuUnits: 'Nos',
      location: 'Warehouse C',
      status: 'Available',
      criticality: 'Critical',
      lastUpdated: '2024-01-17',
      unitCost: 3500.00,
      totalValue: 28000.00,
      batch: 'B007',
      compatibleChargers: ['CP010', 'CP011'],
      nextDelivery: '2024-02-15'
    },
    {
      key: '8',
      partNumberSeries: 'COM-SERIES-A',
      partName: 'OCPP Communication Module',
      category: 'Communication Modules',
      partner: 'ChargePoint Technologies',
      stock: 25,
      minStock: 12,
      skuUnits: 'Nos',
      location: 'Warehouse B',
      status: 'Available',
      criticality: 'High',
      lastUpdated: '2024-01-19',
      unitCost: 450.00,
      totalValue: 11250.00,
      batch: 'B008',
      compatibleChargers: ['CP012', 'CP013', 'CP014'],
      nextDelivery: '2024-02-25'
    },
    {
      key: '9',
      partNumberSeries: 'COM-SERIES-B',
      partName: '4G/5G Communication Board',
      category: 'Communication Modules',
      partner: 'Siemens',
      stock: 12,
      minStock: 8,
      skuUnits: 'Nos',
      location: 'Warehouse A',
      status: 'Available',
      criticality: 'High',
      lastUpdated: '2024-01-20',
      unitCost: 280.00,
      totalValue: 3360.00,
      batch: 'B009',
      compatibleChargers: ['CP015', 'CP016'],
      nextDelivery: '2024-02-18'
    },
    {
      key: '10',
      partNumberSeries: 'COOL-SERIES-A',
      partName: 'Cooling Fan 12V DC',
      category: 'Cooling Systems',
      partner: 'Delta Electronics',
      stock: 35,
      minStock: 15,
      skuUnits: 'Nos',
      location: 'Warehouse C',
      status: 'Available',
      criticality: 'Medium',
      lastUpdated: '2024-01-16',
      unitCost: 85.00,
      totalValue: 2975.00,
      batch: 'B010',
      compatibleChargers: ['CP017', 'CP018'],
      nextDelivery: '2024-02-10'
    },
    {
      key: '11',
      partNumberSeries: 'COOL-SERIES-B',
      partName: 'Heat Sink Aluminum 200x150mm',
      category: 'Cooling Systems',
      partner: 'Thermal Solutions Inc',
      stock: 20,
      minStock: 10,
      skuUnits: 'Nos',
      location: 'Warehouse B',
      status: 'Available',
      criticality: 'Medium',
      lastUpdated: '2024-01-21',
      unitCost: 45.00,
      totalValue: 900.00,
      batch: 'B011',
      compatibleChargers: ['CP019', 'CP020'],
      nextDelivery: '2024-02-28'
    },
    {
      key: '12',
      partNumberSeries: 'PROT-SERIES-A',
      partName: 'Ground Fault Circuit Interrupter (GFCI)',
      category: 'Protection Devices',
      partner: 'Schneider Electric',
      stock: 18,
      minStock: 8,
      skuUnits: 'Nos',
      location: 'Warehouse A',
      status: 'Available',
      criticality: 'Critical',
      lastUpdated: '2024-01-22',
      unitCost: 180.00,
      totalValue: 3240.00,
      batch: 'B012',
      compatibleChargers: ['CP021', 'CP022'],
      nextDelivery: '2024-03-05'
    },
    {
      key: '13',
      partNumberSeries: 'PROT-SERIES-B',
      partName: 'Surge Protection Device (SPD)',
      category: 'Protection Devices',
      partner: 'Phoenix Contact',
      stock: 22,
      minStock: 10,
      skuUnits: 'Nos',
      location: 'Warehouse C',
      status: 'Available',
      criticality: 'High',
      lastUpdated: '2024-01-23',
      unitCost: 95.00,
      totalValue: 2090.00,
      batch: 'B013',
      compatibleChargers: ['CP023', 'CP024'],
      nextDelivery: '2024-03-10'
    },
    {
      key: '14',
      partNumberSeries: 'MTR-SERIES-A',
      partName: 'Energy Meter 3-Phase',
      category: 'Metering Components',
      partner: 'Landis+Gyr',
      stock: 14,
      minStock: 8,
      skuUnits: 'Nos',
      location: 'Warehouse B',
      status: 'Available',
      criticality: 'High',
      lastUpdated: '2024-01-24',
      unitCost: 320.00,
      totalValue: 4480.00,
      batch: 'B014',
      compatibleChargers: ['CP025', 'CP026'],
      nextDelivery: '2024-03-15'
    },
    {
      key: '15',
      partNumberSeries: 'ENC-SERIES-A',
      partName: 'Charging Station Enclosure Door',
      category: 'Enclosure Components',
      partner: 'Rittal',
      stock: 8,
      minStock: 5,
      skuUnits: 'Nos',
      location: 'Warehouse A',
      status: 'Low Stock',
      criticality: 'Medium',
      lastUpdated: '2024-01-25',
      unitCost: 450.00,
      totalValue: 3600.00,
      batch: 'B015',
      compatibleChargers: ['CP027', 'CP028'],
      nextDelivery: '2024-03-20'
    },
    {
      key: '16',
      partNumberSeries: 'ENC-SERIES-B',
      partName: 'IP65 Gland Kit for Cable Entry',
      category: 'Enclosure Components',
      partner: 'Phoenix Contact',
      stock: 30,
      minStock: 15,
      skuUnits: 'sets',
      location: 'Warehouse C',
      status: 'Available',
      criticality: 'Medium',
      lastUpdated: '2024-01-26',
      unitCost: 25.00,
      totalValue: 750.00,
      batch: 'B016',
      compatibleChargers: ['CP029', 'CP030'],
      nextDelivery: '2024-03-25'
    }
  ], [])

  const [templatesData, setTemplatesData] = useState<Template[]>([
    {
      key: '9',
      templateId: 'TMP010',
      templateTitle: 'Preventive Maintenance for EV Infra',
      templateType: 'Work',
      noOfChecklistGroups: 10,
      status: 'Active',
      createdDate: '2024-03-01',
      lastModified: '2024-03-01',
      createdBy: 'Sarah Johnson'
    },
    {
      key: '10',
      templateId: 'TMP011',
      templateTitle: 'Preventive Maintenance for HT Yard',
      templateType: 'Work',
      noOfChecklistGroups: 1,
      status: 'Active',
      createdDate: '2024-03-01',
      lastModified: '2024-03-01',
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
      key: '3',
      templateId: 'TMP004',
      templateTitle: 'Old Station Multi Station',
      templateType: 'Work',
      noOfChecklistGroups: 14,
      status: 'Active',
      createdDate: '2024-01-18',
      lastModified: '2024-01-21',
      createdBy: 'Emily Davis'
    },
    {
      key: '4',
      templateId: 'TMP005',
      templateTitle: 'Routine Maintenance Check',
      templateType: 'Work',
      noOfChecklistGroups: 8,
      status: 'Active',
      createdDate: '2024-01-19',
      lastModified: '2024-01-22',
      createdBy: 'David Brown'
    },
    {
      key: '5',
      templateId: 'TMP006',
      templateTitle: 'Emergency Repair Protocol',
      templateType: 'Work',
      noOfChecklistGroups: 6,
      status: 'Active',
      createdDate: '2024-01-20',
      lastModified: '2024-01-23',
      createdBy: 'Lisa Anderson'
    },
    {
      key: '6',
      templateId: 'TMP007',
      templateTitle: 'Executive Project – Standard Installation',
      templateType: 'Installation',
      noOfChecklistGroups: 10,
      status: 'Active',
      createdDate: '2024-02-01',
      lastModified: '2024-02-05',
      createdBy: 'Andrea Meuschke'
    },
    {
      key: '7',
      templateId: 'TMP008',
      templateTitle: 'Permitting & Approvals Checklist',
      templateType: 'Installation',
      noOfChecklistGroups: 7,
      status: 'Active',
      createdDate: '2024-02-02',
      lastModified: '2024-02-06',
      createdBy: 'Sarah Johnson'
    },
    {
      key: '8',
      templateId: 'TMP009',
      templateTitle: 'Commissioning & Go-Live Readiness',
      templateType: 'Work',
      noOfChecklistGroups: 9,
      status: 'Active',
      createdDate: '2024-02-03',
      lastModified: '2024-02-03',
      createdBy: 'Mike Wilson'
    }
  ])

  // Get unique created by values
  const uniqueCreatedByValues = useMemo(() => {
    const unique = new Set(templatesData.map(t => t.createdBy))
    return Array.from(unique).sort()
  }, [templatesData])

  const getTemplateEditorRoute = (template: Template) => '/template-builder'

  // Filtered data



  const filteredEmailTemplates = useMemo(() => {
    if (!searchValue) return emailTemplatesData
    return emailTemplatesData.filter(template =>
      template.name.toLowerCase().includes(searchValue.toLowerCase()) ||
      template.subject.toLowerCase().includes(searchValue.toLowerCase()) ||
      template.category.toLowerCase().includes(searchValue.toLowerCase()) ||
      template.status.toLowerCase().includes(searchValue.toLowerCase())
    )
  }, [searchValue, emailTemplatesData])

  const filteredChargerCatalog = useMemo(() => {
    if (!searchValue) return chargerCatalog

    const normalizedSearchValue = searchValue.trim().toLowerCase()
    return chargerCatalog.filter(charger =>
      charger.oem.toLowerCase().includes(normalizedSearchValue) ||
      charger.model.toLowerCase().includes(normalizedSearchValue) ||
      charger.type.toLowerCase().includes(normalizedSearchValue) ||
      String(charger.powerKw).includes(normalizedSearchValue) ||
      String(charger.connectors).includes(normalizedSearchValue)
    )
  }, [chargerCatalog, searchValue])

  const filteredSpareParts = useMemo(() => {
    let filtered = sparePartsData

    // Apply search filter
    if (searchValue) {
      filtered = filtered.filter(part =>
        part.partName.toLowerCase().includes(searchValue.toLowerCase()) ||
        part.category.toLowerCase().includes(searchValue.toLowerCase()) ||
        part.partner.toLowerCase().includes(searchValue.toLowerCase()) ||
        part.skuUnits.toLowerCase().includes(searchValue.toLowerCase())
      )
    }

    // Apply category filter
    if (categoryFilter) {
      filtered = filtered.filter(part => part.category === categoryFilter)
    }

    // Apply Units filter
    if (skuFilter) {
      filtered = filtered.filter(part => part.skuUnits === skuFilter)
    }

    return filtered
  }, [searchValue, categoryFilter, skuFilter, sparePartsData])

  const filteredTemplates = useMemo(() => {
    let filtered = templatesData

    // Apply search filter
    if (searchValue) {
      filtered = filtered.filter(template =>
        template.templateTitle.toLowerCase().includes(searchValue.toLowerCase()) ||
        template.templateType.toLowerCase().includes(searchValue.toLowerCase()) ||
        template.templateId.toLowerCase().includes(searchValue.toLowerCase())
      )
    }

    // Removed manual template type filtering, handled by Table onFilter

    // Apply created by filter
    if (createdByFilter.length > 0) {
      filtered = filtered.filter(template => createdByFilter.includes(template.createdBy))
    }

    return filtered
  }, [searchValue, createdByFilter, templatesData])

  const workTemplates = useMemo(() => {
    return templatesData.filter(t => t.templateType === 'Work')
  }, [templatesData])

  // Flatten all milestones from all templates into individual milestones
  const allMilestones = useMemo(() => {
    const flattened: Array<MilestoneTemplateMilestone & { templateId: string; templateName: string }> = []
    milestoneTemplates.forEach(template => {
      template.milestones.forEach(milestone => {
        flattened.push({
          ...milestone,
          templateId: template.id,
          templateName: template.name
        })
      })
    })
    return flattened
  }, [milestoneTemplates])

  const filteredMilestones = useMemo(() => {
    if (!searchValue) return allMilestones
    return allMilestones.filter(milestone =>
      milestone.name.toLowerCase().includes(searchValue.toLowerCase())
    )
  }, [searchValue, allMilestones])

  const filteredKpiData = useMemo(() => {
    // Always ensure we have a valid array
    if (!kpiData || kpiData.length === 0) {
      return []
    }

    if (!searchValue) {
      // Ensure we always return an array, and ensure "Time to ground" is first
      const sorted = [...kpiData].sort((a, b) => {
        if (a.key === '1') return -1
        if (b.key === '1') return 1
        return 0
      })
      return sorted
    }
    return kpiData.filter(kpi =>
      kpi.name.toLowerCase().includes(searchValue.toLowerCase())
    )
  }, [searchValue, kpiData])

  // Spare Parts columns
  const chargerCatalogColumns: ColumnsType<ChargerCatalogItem> = [
    {
      title: 'OEM',
      dataIndex: 'oem',
      key: 'oem',
      width: 220,
      sorter: (a, b) => a.oem.localeCompare(b.oem),
      render: (text: string) => <Text style={{ fontWeight: 500 }}>{text}</Text>
    },
    {
      title: 'Model',
      dataIndex: 'model',
      key: 'model',
      width: 280,
      sorter: (a, b) => a.model.localeCompare(b.model),
      render: (text: string) => <Text>{text}</Text>
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 90,
      sorter: (a, b) => a.type.localeCompare(b.type)
    },
    {
      title: 'Power (kW)',
      dataIndex: 'powerKw',
      key: 'powerKw',
      width: 120,
      sorter: (a, b) => a.powerKw - b.powerKw
    },
    {
      title: 'Output Voltage Range',
      key: 'outputVoltageRange',
      width: 170,
      render: (_: unknown, record: ChargerCatalogItem) => {
        if (record.outputVoltageMin !== undefined && record.outputVoltageMax !== undefined) {
          return <Text style={{ fontWeight: 500 }}>{record.outputVoltageMin}V – {record.outputVoltageMax}V</Text>;
        }
        if (record.acOutputVoltage !== undefined && record.acOutputVoltage !== null) {
          return <Text style={{ fontWeight: 500 }}>{record.acOutputVoltage}V</Text>;
        }
        return <Text type="secondary">-</Text>;
      }
    },
    {
      title: 'Connectors',
      dataIndex: 'connectors',
      key: 'connectors',
      width: 180,
      sorter: (a, b) => a.connectors - b.connectors,
      render: (_: number, record: ChargerCatalogItem) => (
        record.connectorTypes.length > 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <Space size={10}>
              {record.connectorTypes.map((connectorType, index) => (
                <img
                  key={`${record.key}-${connectorType}-${index}`}
                  src={`/connectors/${connectorType}.svg`}
                  alt={connectorType}
                  style={{
                    width: 24,
                    height: 25,
                    objectFit: 'contain',
                    display: 'block'
                  }}
                />
              ))}
            </Space>
            <Tag color="blue" style={{ margin: 0, fontSize: '11px', padding: '1px 6px', flexShrink: 0 }}>
              {record.connectors}
            </Tag>
          </div>
        ) : (
          <Text type="secondary">-</Text>
        )
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_: unknown, record: ChargerCatalogItem) => (
        <Space size="small">
          <Tooltip title="Edit">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} />}
              onClick={() => handleEditCharger(record)}
              size="small"
              style={{ color: '#000000' }}
            />
          </Tooltip>
          <Tooltip title="Delete">
            <Popconfirm
              title="Delete this charger?"
              okText="Yes"
              cancelText="No"
              onConfirm={() => handleDeleteCharger(record.key)}
            >
              <Button
                type="text"
                danger
                icon={<FontAwesomeIcon icon={faTrash} />}
                size="small"
                style={{ color: '#E23151' }}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      )
    }
  ]

  const sparePartColumns: ColumnsType<SparePart> = [
    {
      title: 'Part',
      dataIndex: 'partName',
      key: 'partName',
      width: 400,
      ellipsis: true,
      render: (text: string) => (
        <Text style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
          {text}
        </Text>
      )
    },
    {
      title: 'Part Number Series',
      dataIndex: 'partNumberSeries',
      key: 'partNumberSeries',
      width: 150,
      ellipsis: true,
      render: (text: string) => (
        <span style={{ whiteSpace: 'nowrap' }}>{text}</span>
      )
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>Category</span>
          <Popover
            content={
              <div style={{ width: 200 }}>
                <Select
                  placeholder="Filter by Category"
                  value={categoryFilter}
                  onChange={setCategoryFilter}
                  style={{ width: '100%' }}
                  size="small"
                  allowClear
                >
                  <Select.Option value="Cables">Cables</Select.Option>
                  <Select.Option value="Power Components">Power Components</Select.Option>
                  <Select.Option value="Display Components">Display Components</Select.Option>
                  <Select.Option value="Connectors">Connectors</Select.Option>
                  <Select.Option value="Control Components">Control Components</Select.Option>
                  <Select.Option value="Safety Systems">Safety Systems</Select.Option>
                  <Select.Option value="Charging Modules">Charging Modules</Select.Option>
                  <Select.Option value="Communication Modules">Communication Modules</Select.Option>
                  <Select.Option value="Cooling Systems">Cooling Systems</Select.Option>
                  <Select.Option value="Protection Devices">Protection Devices</Select.Option>
                  <Select.Option value="Metering Components">Metering Components</Select.Option>
                  <Select.Option value="Enclosure Components">Enclosure Components</Select.Option>
                </Select>
              </div>
            }
            title="Filter by Category"
            trigger="click"
            placement="bottomRight"
          >
            {renderTableFilterIcon(Boolean(categoryFilter))}
          </Popover>
        </div>
      ),
      dataIndex: 'category',
      key: 'category',
      width: 180,
      ellipsis: true,
      render: (text: string) => (
        <span style={{ whiteSpace: 'nowrap' }}>{text}</span>
      )
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>Stock Keeping Unit</span>
          <Popover
            content={
              <div style={{ width: 150 }}>
                <Select
                  placeholder="Filter by Stock Keeping Unit"
                  value={skuFilter}
                  onChange={setSkuFilter}
                  style={{ width: '100%' }}
                  size="small"
                  allowClear
                >
                  <Select.Option value="Nos">Nos</Select.Option>
                  <Select.Option value="mts">Meters</Select.Option>
                  <Select.Option value="units">Units</Select.Option>
                  <Select.Option value="pieces">Pieces</Select.Option>
                  <Select.Option value="boards">Boards</Select.Option>
                  <Select.Option value="sets">Sets</Select.Option>
                  <Select.Option value="pairs">Pairs</Select.Option>
                  <Select.Option value="kg">Kilograms</Select.Option>
                  <Select.Option value="liters">Liters</Select.Option>
                </Select>
              </div>
            }
            title="Filter by Stock Keeping Unit"
            trigger="click"
            placement="bottomRight"
          >
            {renderTableFilterIcon(Boolean(skuFilter))}
          </Popover>
        </div>
      ),
      dataIndex: 'skuUnits',
      key: 'skuUnits',
      width: 120,
      ellipsis: true,
      render: (text: string) => (
        <Tag color="blue" style={{ whiteSpace: 'nowrap' }}>{text}</Tag>
      )
    },
    {
      title: 'Min Quantity',
      dataIndex: 'minStock',
      key: 'minStock',
      width: 100,
      ellipsis: true,
      render: (minStock: number) => (
        <div style={{ fontWeight: 500 }}>{minStock}</div>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Edit">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />}
              size="small"
            />
          </Tooltip>
          <Popconfirm
            title="Delete this spare part?"
            okText="Yes"
            cancelText="No"
          >
            <Tooltip title="Delete">
              <Button
                type="text"
                icon={<FontAwesomeIcon icon={faTrash} style={{ color: '#ff4d4f' }} />}
                size="small"
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ]

  const emailTemplateColumns: ColumnsType<EmailTemplate> = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (text: string) => <Text style={{ fontWeight: 500 }}>{text}</Text>
    },
    {
      title: 'Subject',
      dataIndex: 'subject',
      key: 'subject',
      ellipsis: true
    },
    {
      title: 'Last Modified',
      dataIndex: 'lastModified',
      key: 'lastModified',
      sorter: (a, b) => dayjs(a.lastModified).unix() - dayjs(b.lastModified).unix(),
      render: (date: string) => <Text>{dayjs(date).format('D MMM YYYY')}</Text>
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Edit Template">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />}
              onClick={() => navigate('/master-data/email-template-editor', { state: { templateId: record.id } })}
              size="small"
            />
          </Tooltip>
          <Tooltip title="Delete Template">
            <Popconfirm
              title="Delete this template?"
              okText="Yes"
              cancelText="No"
              onConfirm={() => message.success('Template deleted')}
            >
              <Button
                type="text"
                danger
                icon={<FontAwesomeIcon icon={faTrash} />}
                size="small"
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      )
    }
  ]




  // Template columns
  const templateColumns: ColumnsType<Template> = [
    {
      title: 'Name',
      dataIndex: 'templateTitle',
      key: 'templateTitle',
      sorter: (a, b) => a.templateTitle.localeCompare(b.templateTitle),
      render: (text: string) => (
        <div style={{ fontWeight: 500, color: '#262626' }}>{text}</div>
      )
    },
    {
      title: 'Template Type',
      dataIndex: 'templateType',
      key: 'templateType',
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => {
        const selectedValues = (selectedKeys as string[]) || [];

        return (
          <div style={{ padding: 8 }}>
            <Checkbox.Group
              value={selectedValues}
              onChange={(checkedValues) => {
                setSelectedKeys(checkedValues);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '4px' }}
            >
              <Checkbox value="Installation">Installation</Checkbox>
              <Checkbox value="Work">Work</Checkbox>
            </Checkbox.Group>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, gap: 8 }}>
              <Button
                type="primary"
                size="small"
                style={{ width: 90 }}
                onClick={() => confirm()}
              >
                OK
              </Button>
              <Button
                size="small"
                style={{ width: 90 }}
                onClick={() => {
                  clearFilters?.();
                  confirm();
                }}
              >
                Reset
              </Button>
            </div>
          </div>
        );
      },
      onFilter: (value: any, record: Template) => record.templateType === value,
      render: (type: string) => {
        const colors = {
          'Installation': 'blue',
          'Work': 'green'
        }
        return <Tag color={colors[type as keyof typeof colors]}>{type}</Tag>
      }
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>Created By</span>
          <Popover
            content={
              <div style={{ width: 200, maxHeight: 300, overflowY: 'auto' }}>
                <div style={{ padding: '4px 0' }}>
                  {uniqueCreatedByValues.map((createdBy) => (
                    <div
                      key={createdBy}
                      style={{
                        padding: '6px 12px',
                        cursor: 'pointer',
                        backgroundColor: createdByFilter.includes(createdBy) ? colors.primary.light : 'transparent',
                        color: createdByFilter.includes(createdBy) ? colors.primary.main : '#262626',
                        borderRadius: '4px',
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                      onClick={() => handleCreatedByToggle(createdBy)}
                    >
                      <span style={{
                        width: '12px',
                        height: '12px',
                        border: '1px solid #d9d9d9',
                        borderRadius: '2px',
                        backgroundColor: createdByFilter.includes(createdBy) ? colors.primary.main : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '8px',
                        color: 'white'
                      }}>
                        {createdByFilter.includes(createdBy) && '✓'}
                      </span>
                      {createdBy}
                    </div>
                  ))}
                  {createdByFilter.length > 0 && (
                    <div
                      style={{
                        padding: '6px 12px',
                        cursor: 'pointer',
                        color: '#ff4d4f',
                        fontSize: '12px',
                        borderTop: '1px solid #f0f0f0',
                        marginTop: '4px'
                      }}
                      onClick={() => setCreatedByFilter([])}
                    >
                      Clear All Filters
                    </div>
                  )}
                </div>
              </div>
            }
            title="Filter by Created By"
            trigger="click"
            placement="bottomRight"
          >
            {renderTableFilterIcon(createdByFilter.length > 0)}
          </Popover>
        </div>
      ),
      dataIndex: 'createdBy',
      key: 'createdBy'
    },
    {
      title: 'Created Date',
      dataIndex: 'createdDate',
      key: 'createdDate',
      render: (date: string) => dayjs(date).format('D MMM YYYY')
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record: Template) => (
        <Space size="small">
          <Tooltip title="Edit Template">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />}
              size="small"
              onClick={(e) => {
                e.stopPropagation()
                console.log('Edit template:', record.templateId)
                navigate(getTemplateEditorRoute(record), {
                  state: {
                    templateData: buildMockTemplateData(record),
                    isEditMode: true,
                    openedAt: Date.now()
                  }
                })
              }}
            />
          </Tooltip>
          <Tooltip title="Duplicate">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faCopy} style={{ color: '#000000' }} />}
              size="small"
              onClick={(e) => {
                e.stopPropagation()
                handleDuplicateTemplate(record)
              }}
            />
          </Tooltip>
          <Tooltip title="Delete Template">
            <Popconfirm
              title="Are you sure you want to delete this template?"
              onConfirm={() => {
                console.log('Delete template:', record.templateId)
                message.success('Template deleted successfully')
              }}
              okText="Yes"
              cancelText="No"
            >
              <Button
                type="text"
                danger
                icon={<FontAwesomeIcon icon={faTrash} />}
                size="small"
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      )
    }
  ]

  const handleMilestoneFCPromotion = (
    templateId: string,
    milestoneId: string,
    milestoneName: string,
    shouldPromote: boolean
  ) => {
    setMilestoneTemplates(prev =>
      prev.map(template => (
        template.id === templateId
          ? {
            ...template,
            milestones: template.milestones.map(milestone => (
              milestone.id === milestoneId
                ? { ...milestone, isPromotedToFC: shouldPromote }
                : milestone
            ))
          }
          : template
      ))
    )

    message.success(
      shouldPromote
        ? `${milestoneName} promoted to FC.`
        : `${milestoneName} removed from FC.`
    )
  }

  const milestoneColumns: ColumnsType<MilestoneTemplateMilestone & { templateId: string; templateName: string }> = [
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
      key: 'milestoneName',
      render: (_: any, record: MilestoneTemplateMilestone) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <Text style={{ fontWeight: 500, color: '#262626', fontSize: '13px' }}>
            {record.name}
          </Text>
          {record.description && (
            <Text style={{ color: '#8c8c8c', fontSize: '12px' }}>
              {record.description}
            </Text>
          )}
        </div>
      )
    },
    {
      title: 'Promote as FC',
      key: 'promoteFc',
      width: 140,
      render: (_: any, record: MilestoneTemplateMilestone & { templateId: string }) => (
        <Button
          type="default"
          danger={!!record.isPromotedToFC}
          size="small"
          icon={<FontAwesomeIcon icon={record.isPromotedToFC ? faXmark : faCheck} />}
          onClick={(e) => {
            e.stopPropagation()
            handleMilestoneFCPromotion(record.templateId, record.id, record.name, !record.isPromotedToFC)
          }}
        >
          {record.isPromotedToFC ? 'Depromote' : 'Promote'}
        </Button>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_: any, record: MilestoneTemplateMilestone & { templateId: string }) => (
        <Space size="small">
          <Tooltip title="Edit Milestone">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />}
              size="small"
              onClick={(e) => {
                e.stopPropagation()
                // TODO: Open edit milestone modal
                message.info('Edit milestone functionality coming soon')
              }}
            />
          </Tooltip>
          <Tooltip title="Delete Milestone">
            <Popconfirm
              title="Are you sure you want to delete this milestone?"
              okText="Yes"
              cancelText="No"
              onConfirm={(e) => {
                e?.stopPropagation()
                // Remove milestone from its template
                setMilestoneTemplates(prev =>
                  prev.map(template => {
                    if (template.id === record.templateId) {
                      return {
                        ...template,
                        milestones: template.milestones.filter(m => m.id !== record.id)
                      }
                    }
                    return template
                  })
                )
                message.success('Milestone deleted successfully.')
              }}
            >
              <Button
                type="text"
                danger
                icon={<FontAwesomeIcon icon={faTrash} />}
                size="small"
                onClick={(e) => e.stopPropagation()}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      )
    }
  ]





  const handleAddSparePart = (values: any) => {
    const sparePartData = {
      ...values,
      sequenceStart: values.sequenceStart
    }

    console.log('Add spare part:', sparePartData)
    message.success('Spare part added successfully')
    setIsAddSpareModalOpen(false)
    addSpareForm.resetFields()
  }

  const handleAddTemplate = (values: any) => {
    const newTemplate: Template = {
      key: String(Date.now()),
      templateId: `TMP${Math.floor(100 + Math.random() * 900)}`,
      templateTitle: values.templateTitle,
      templateType: values.templateType,
      noOfChecklistGroups: values.templateType === 'Installation' ? 5 : 6,
      status: 'Active',
      createdDate: dayjs().format('YYYY-MM-DD'),
      lastModified: dayjs().format('YYYY-MM-DD'),
      createdBy: 'Admin User'
    }
    setTemplatesData(prev => [newTemplate, ...prev])
    message.success('Template created successfully.')
    setIsAddTemplateModalOpen(false)
    addTemplateForm.resetFields()

    navigate(getTemplateEditorRoute(newTemplate), {
      state: { templateData: buildMockTemplateData(newTemplate), isEditMode: true, openedAt: Date.now() }
    })
  }

  // Helper function to generate declarative sentence for milestone (without name)
  const getMilestoneSentence = (milestone: MilestoneTemplateMilestone): string => {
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

    // End date rule
    let endRule = 'exactly from start'
    if (milestone.duration != null) {
      const days = milestone.duration
      endRule = `after ${days} day${days === 1 ? '' : 's'} from start`
    }

    // Completion target
    let completionTarget = 'site survey (stage/checklist)'
    if (milestone.linkedSubStageIds && milestone.linkedSubStageIds.length > 0) {
      completionTarget = 'checklist (checklist)'
    } else if (milestone.linkedStageKeys && milestone.linkedStageKeys.length > 0) {
      const stage = stageOrder.find(key => milestone.linkedStageKeys?.includes(key))
      completionTarget = `${stage ? stageLabels[stage] : 'stage'} (stage)`
    }

    return `Milestone starts ${startRule} ${startReference} and ends ${endRule}. The milestone is considered to be completed when ${completionTarget} is completed.`
  }

  // Reset milestone form state
  const resetMilestoneForm = () => {
    setMilestoneNameInput('')
    setMilestoneDescriptionInput('')
    setMilestoneOffsetDirection(null)
    setMilestoneOffsetDays(null)
    setMilestoneReferenceDateType('signature')
    setMilestoneReferenceDateSource(null)
    setMilestoneReferenceChecklistId(null)
    setMilestoneReferenceStageKey(null)
    setMilestoneReferenceMilestoneId(null)
    setMilestoneEndRuleDirection('after')
    setMilestoneEndRuleDays(150)
    setMilestoneEndRuleUnit('days')
    setMilestoneEndDateMode('duration')
    setMilestoneLinkedStageKeys([])
    setMilestoneLinkedChecklistIds([])
    setCompletionTargetType('stage')
    setEditingMilestoneIndex(null)
  }

  // Initialize template modal when opened
  useEffect(() => {
    if (isMilestoneTemplateModalOpen) {
      if (editingMilestoneTemplate) {
        setTemplateNameInput(editingMilestoneTemplate.name)
        setTemplateMilestones(editingMilestoneTemplate.milestones || [])
      } else {
        setTemplateNameInput('')
        setTemplateMilestones([])
      }
      resetMilestoneForm()
    }
  }, [isMilestoneTemplateModalOpen, editingMilestoneTemplate])

  // Handle adding/editing milestone
  const handleAddMilestoneSave = () => {
    const name = milestoneNameInput.trim()
    if (!name) {
      message.warning('Please enter a milestone name')
      return
    }
    const existingMilestone = editingMilestoneIndex !== null
      ? templateMilestones[editingMilestoneIndex]
      : null

    // Build milestone rules object
    let dateType: string = 'signature-date'
    if (milestoneReferenceDateType === 'signature') {
      dateType = 'signature-date'
    } else if (milestoneReferenceDateType === 'start-date') {
      dateType = 'start-date'
    } else if (milestoneReferenceDateType === 'milestone-start-date') {
      dateType = 'milestone-start-date'
    } else if (milestoneReferenceDateType === 'milestone-end-date') {
      dateType = 'milestone-end-date'
    } else if (milestoneReferenceDateType === 'checklist-start-date') {
      dateType = 'checklist-start-date'
    } else if (milestoneReferenceDateType === 'checklist-end-date') {
      dateType = 'checklist-end-date'
    } else if (milestoneReferenceDateType === 'stage-start-date') {
      dateType = 'stage-start-date'
    } else if (milestoneReferenceDateType === 'stage-end-date') {
      dateType = 'stage-end-date'
    }

    const milestone: MilestoneTemplateMilestone = {
      id: editingMilestoneIndex !== null
        ? templateMilestones[editingMilestoneIndex].id
        : `mt-${Date.now()}-${templateMilestones.length + 1}`,
      name: name,
      description: milestoneDescriptionInput.trim() || undefined,
      isPromotedToFC: existingMilestone?.isPromotedToFC ?? false,
      dateType: dateType as any,
      startDateSource: milestoneReferenceDateSource || 'actual',
      offsetDirection: milestoneOffsetDirection || undefined,
      offsetDays: milestoneOffsetDays || undefined,
      linkedStageKeys: milestoneLinkedStageKeys.length > 0
        ? milestoneLinkedStageKeys
        : (milestoneReferenceStageKey ? [milestoneReferenceStageKey] : undefined),
      linkedSubStageIds: milestoneLinkedChecklistIds.length > 0
        ? milestoneLinkedChecklistIds
        : (milestoneReferenceChecklistId ? [milestoneReferenceChecklistId] : undefined),
      linkedMilestoneId: milestoneReferenceMilestoneId || undefined,
      duration: milestoneEndDateMode === 'duration' && milestoneEndRuleDays != null
        ? (milestoneEndRuleUnit === 'days'
          ? milestoneEndRuleDays
          : milestoneEndRuleUnit === 'weeks'
            ? milestoneEndRuleDays * 7
            : milestoneEndRuleDays * 30)
        : undefined,
    }

    if (editingMilestoneIndex !== null) {
      // Update existing milestone
      const updated = [...templateMilestones]
      updated[editingMilestoneIndex] = milestone
      setTemplateMilestones(updated)
    } else {
      // Add new milestone
      setTemplateMilestones([...templateMilestones, milestone])
    }

    setIsAddMilestoneModalVisible(false)
    resetMilestoneForm()
  }

  // Handle editing milestone
  const handleEditMilestone = (index: number) => {
    const milestone = templateMilestones[index]
    setMilestoneNameInput(milestone.name || '')
    setMilestoneDescriptionInput(milestone.description || '')
    setMilestoneOffsetDirection(milestone.offsetDirection || null)
    setMilestoneOffsetDays(milestone.offsetDays || null)

    if (milestone.dateType === 'signature-date') {
      setMilestoneReferenceDateType('signature')
      setMilestoneReferenceDateSource(null)
    } else if (milestone.dateType === 'start-date') {
      setMilestoneReferenceDateType('start-date')
      setMilestoneReferenceDateSource(milestone.startDateSource || 'actual')
    } else if (milestone.dateType === 'milestone-start-date') {
      setMilestoneReferenceDateType('milestone-start-date')
      setMilestoneReferenceDateSource(milestone.startDateSource || 'actual')
      setMilestoneReferenceMilestoneId((milestone as any).linkedMilestoneId || null)
    } else if (milestone.dateType === 'milestone-end-date') {
      setMilestoneReferenceDateType('milestone-end-date')
      setMilestoneReferenceDateSource(milestone.startDateSource || 'actual')
      setMilestoneReferenceMilestoneId((milestone as any).linkedMilestoneId || null)
    } else if (milestone.dateType === 'checklist-start-date') {
      setMilestoneReferenceDateType('checklist-start-date')
      setMilestoneReferenceDateSource(milestone.startDateSource || 'actual')
      setMilestoneReferenceChecklistId(milestone.linkedSubStageIds?.[0] || null)
    } else if (milestone.dateType === 'checklist-end-date') {
      setMilestoneReferenceDateType('checklist-end-date')
      setMilestoneReferenceDateSource(milestone.startDateSource || 'actual')
      setMilestoneReferenceChecklistId(milestone.linkedSubStageIds?.[0] || null)
    } else if (milestone.dateType === 'stage-start-date') {
      setMilestoneReferenceDateType('stage-start-date')
      setMilestoneReferenceDateSource(milestone.startDateSource || 'actual')
      setMilestoneReferenceStageKey(milestone.linkedStageKeys?.[0] || null)
    } else if (milestone.dateType === 'stage-end-date') {
      setMilestoneReferenceDateType('stage-end-date')
      setMilestoneReferenceDateSource(milestone.startDateSource || 'actual')
      setMilestoneReferenceStageKey(milestone.linkedStageKeys?.[0] || null)
    }

    setMilestoneLinkedStageKeys(milestone.linkedStageKeys || [])
    setMilestoneLinkedChecklistIds(milestone.linkedSubStageIds || [])
    setEditingMilestoneIndex(index)
    setIsAddMilestoneModalVisible(true)
  }

  // Handle deleting milestone
  const handleDeleteMilestone = (index: number) => {
    const updated = templateMilestones.filter((_, i) => i !== index)
    setTemplateMilestones(updated)
  }

  // Handle saving standalone milestone (from milestone tab)
  const handleStandaloneMilestoneSave = () => {
    const name = standaloneMilestoneName.trim()
    if (!name) {
      message.warning('Please enter a milestone name')
      return
    }

    // Use first available template or create a default one if none exists
    let targetTemplateId = standaloneMilestoneTemplateId
    if (!targetTemplateId && milestoneTemplates.length > 0) {
      targetTemplateId = milestoneTemplates[0].id
    }

    if (!targetTemplateId) {
      message.warning('No template available. Please create a milestone template first.')
      return
    }

    const newMilestone: MilestoneTemplateMilestone = {
      id: `mt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: name,
      description: standaloneMilestoneDescription.trim() || undefined,
      isPromotedToFC: false,
      dateType: 'signature-date',
      startDateSource: 'actual'
    }

    // Add milestone to the template
    setMilestoneTemplates(prev =>
      prev.map(template => {
        if (template.id === targetTemplateId) {
          return {
            ...template,
            milestones: [...template.milestones, newMilestone]
          }
        }
        return template
      })
    )

    message.success('Milestone added successfully')
    setIsStandaloneAddMilestoneModalVisible(false)
    setStandaloneMilestoneName('')
    setStandaloneMilestoneDescription('')
  }

  // Handle saving template
  const handleSaveTemplate = () => {
    const trimmedName = templateNameInput.trim()
    if (!trimmedName) {
      message.error('Please enter a template name.')
      return
    }

    if (templateMilestones.length === 0) {
      message.error('Please add at least one milestone.')
      return
    }

    const existingWithSameName = milestoneTemplates.find(
      template => template.name.toLowerCase() === trimmedName.toLowerCase()
    )

    if (
      existingWithSameName &&
      existingWithSameName.id !== editingMilestoneTemplate?.id
    ) {
      message.error('Template name must be unique.')
      return
    }

    if (editingMilestoneTemplate) {
      setMilestoneTemplates(previous =>
        previous.map(template =>
          template.id === editingMilestoneTemplate.id
            ? {
              ...template,
              name: trimmedName,
              milestones: templateMilestones
            }
            : template
        )
      )
      message.success('Milestone template updated successfully.')
    } else {
      const newTemplateId = `mt-${Date.now()}`
      const withIds: MilestoneTemplateMilestone[] = templateMilestones.map(
        (milestone, index) => ({
          ...milestone,
          id: milestone.id || `${newTemplateId}-m${index + 1}`
        })
      )

      setMilestoneTemplates(previous => [
        ...previous,
        {
          id: newTemplateId,
          name: trimmedName,
          milestones: withIds,
          linkedProjectCount: 0
        }
      ])
      message.success('Milestone template created successfully.')
    }

    setIsMilestoneTemplateModalOpen(false)
    setEditingMilestoneTemplate(null)
    setTemplateNameInput('')
    setTemplateMilestones([])
    resetMilestoneForm()
  }

  // Function to generate next series number
  const generateNextSeriesNumber = (category: string) => {
    const categoryPrefixes: { [key: string]: string } = {
      'Cables': 'CBL-SERIES-',
      'Power Components': 'PWR-SERIES-',
      'Display Components': 'DSP-SERIES-',
      'Connectors': 'CON-SERIES-',
      'Control Components': 'CTL-SERIES-',
      'Safety Systems': 'SAF-SERIES-',
      'Charging Modules': 'CHG-SERIES-',
      'Communication Modules': 'COM-SERIES-',
      'Cooling Systems': 'COOL-SERIES-',
      'Protection Devices': 'PROT-SERIES-',
      'Metering Components': 'MTR-SERIES-',
      'Enclosure Components': 'ENC-SERIES-'
    }

    const prefix = categoryPrefixes[category] || 'GEN-SERIES-'

    // Find existing series numbers for this category
    const existingSeries = sparePartsData
      .filter(part => part.partNumberSeries.startsWith(prefix))
      .map(part => {
        const suffix = part.partNumberSeries.replace(prefix, '')
        return suffix
      })
      .filter(suffix => /^[A-Z]$/.test(suffix)) // Only single letters
      .sort()

    // Find next available letter
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    for (let i = 0; i < alphabet.length; i++) {
      const letter = alphabet[i]
      if (!existingSeries.includes(letter)) {
        return prefix + letter
      }
    }

    // If all letters are used, start with numbers
    const existingNumbers = sparePartsData
      .filter(part => part.partNumberSeries.startsWith(prefix))
      .map(part => {
        const suffix = part.partNumberSeries.replace(prefix, '')
        const num = parseInt(suffix)
        return isNaN(num) ? 0 : num
      })
      .filter(num => num > 0)
      .sort((a, b) => a - b)

    let nextNum = 1
    for (const num of existingNumbers) {
      if (num === nextNum) {
        nextNum++
      } else {
        break
      }
    }

    return prefix + nextNum.toString()
  }

  const getAddButtonText = () => {
    if (activeTab === 'chargers') return 'Add Charger'
    if (activeTab === 'templates') return 'Add Template'
    if (activeTab === 'spares') return 'Add Spare Part'
    if (activeTab === 'policy') return 'Create Policy'
    if (activeTab === 'milestone-templates') return 'Add Milestone Template'
    if (activeTab === 'rules') {
      if (rulesSubTab === 'milestone') return 'Add Milestone'
      if (rulesSubTab === 'kpi') return 'Add KPI'
    }
    if (activeTab === 'custom-fields') return 'Add Field'
    if (activeTab === 'partner-type') return 'Add Partner Type'
    if (activeTab === 'email-templates') return 'Create Email Template'
    return 'Add Spare Part'
  }

  const getDataTypeOptions = () => [
    { value: 'text', label: 'Text' },
    { value: 'number', label: 'Number' },
    { value: 'date', label: 'Date' },
    { value: 'media', label: 'Media' },
    { value: 'select', label: 'Dropdown' },
    { value: 'multiselect', label: 'Multi select dropdown' }
  ]

  const projectDetailSectionOptions = useMemo(() => {
    const existingSections = customFields
      .filter(field => field.category === 'project-details' && field.sectionName && field.sectionName.trim() !== '')
      .map(field => field.sectionName!.trim())

    const uniqueSections = getUniqueVisibleProjectDetailSections([
      ...DEFAULT_PROJECT_DETAIL_SECTIONS,
      ...manualProjectDetailSections,
      ...existingSections
    ])

    return uniqueSections.map(section => ({ value: section }))
  }, [customFields, manualProjectDetailSections])

  const projectDetailsSectionData = useMemo(() => {
    const groupedSections = new Map<string, CustomField[]>(
      getUniqueVisibleProjectDetailSections([...DEFAULT_PROJECT_DETAIL_SECTIONS, ...manualProjectDetailSections])
        .map(sectionName => [sectionName, []] as [string, CustomField[]])
    )

    customFields
      .filter(field => field.category === 'project-details')
      .forEach((field) => {
        const sectionName = resolveProjectDetailSectionName(field)
        if (isHiddenProjectDetailSection(sectionName)) return

        if (!groupedSections.has(sectionName)) {
          groupedSections.set(sectionName, [])
        }
        groupedSections.get(sectionName)!.push(field)
      })

    const customSections = Array.from(groupedSections.keys())
      .filter(sectionName => !DEFAULT_PROJECT_DETAIL_SECTIONS.includes(sectionName as typeof DEFAULT_PROJECT_DETAIL_SECTIONS[number]))
      .filter(sectionName => !isHiddenProjectDetailSection(sectionName))
      .sort((a, b) => a.localeCompare(b))

    const orderedSections = [...DEFAULT_PROJECT_DETAIL_SECTIONS, ...customSections]

    return orderedSections.map(sectionName => ({
      sectionName,
      fields: groupedSections.get(sectionName) || []
    }))
  }, [customFields, manualProjectDetailSections])

  const handleDeleteProjectDetailsSectionFields = (sectionName: string) => {
    const normalizedSectionName = getNormalizedProjectDetailSectionName(sectionName)
    const isDefaultSection = isDefaultProjectDetailSection(normalizedSectionName)

    setCustomFields((prev) =>
      prev.filter((field) => {
        if (field.category !== 'project-details') return true
        return resolveProjectDetailSectionName(field) !== normalizedSectionName
      })
    )

    setManualProjectDetailSections((prev) =>
      prev.filter((existingSectionName) =>
        getNormalizedProjectDetailSectionName(existingSectionName).toLowerCase() !== normalizedSectionName.toLowerCase()
      )
    )

    if (!isDefaultSection) {
      setProjectDetailsActiveKeys((prev) =>
        prev.filter((activeKey) => activeKey.toLowerCase() !== normalizedSectionName.toLowerCase())
      )
    }

    if (
      editingCustomField &&
      editingCustomField.category === 'project-details' &&
      resolveProjectDetailSectionName(editingCustomField) === normalizedSectionName
    ) {
      setEditingCustomField(null)
    }

    if (editingProjectDetailsSectionName?.toLowerCase() === normalizedSectionName.toLowerCase()) {
      handleCancelProjectDetailsSectionEdit()
    }

    message.success(isDefaultSection
      ? `Deleted all fields in ${normalizedSectionName}`
      : `Deleted section ${normalizedSectionName}`)
  }

  const handleStartProjectDetailsSectionEdit = (sectionName: string) => {
    const normalizedSectionName = getNormalizedProjectDetailSectionName(sectionName)
    if (isDefaultProjectDetailSection(normalizedSectionName)) {
      message.warning('Default section names cannot be edited')
      return
    }

    setEditingProjectDetailsSectionName(normalizedSectionName)
    setProjectDetailsSectionNameDraft(normalizedSectionName)
  }

  const handleCancelProjectDetailsSectionEdit = () => {
    setEditingProjectDetailsSectionName(null)
    setProjectDetailsSectionNameDraft('')
  }

  const handleSaveProjectDetailsSectionEdit = (sectionName: string) => {
    const normalizedSectionName = getNormalizedProjectDetailSectionName(sectionName)

    if (isDefaultProjectDetailSection(normalizedSectionName)) {
      message.warning('Default section names cannot be edited')
      return
    }

    const draftName = projectDetailsSectionNameDraft.trim()
    if (!draftName) {
      message.error('Please enter a section name')
      return
    }

    const normalizedDraftName = getNormalizedProjectDetailSectionName(draftName)

    if (isHiddenProjectDetailSection(normalizedDraftName)) {
      message.warning(`${normalizedDraftName} section cannot be used here`)
      return
    }

    const sectionAlreadyExists = projectDetailsSectionData.some(
      section =>
        section.sectionName.toLowerCase() === normalizedDraftName.toLowerCase() &&
        section.sectionName.toLowerCase() !== normalizedSectionName.toLowerCase()
    )
    if (sectionAlreadyExists) {
      message.warning('Section already exists')
      return
    }

    if (normalizedDraftName.toLowerCase() === normalizedSectionName.toLowerCase()) {
      handleCancelProjectDetailsSectionEdit()
      return
    }

    setCustomFields((prev) =>
      prev.map((field) => {
        if (field.category !== 'project-details') return field
        return resolveProjectDetailSectionName(field).toLowerCase() === normalizedSectionName.toLowerCase()
          ? { ...field, sectionName: normalizedDraftName }
          : field
      })
    )

    setManualProjectDetailSections((prev) =>
      getUniqueVisibleProjectDetailSections(
        prev.map(existingSection =>
          getNormalizedProjectDetailSectionName(existingSection).toLowerCase() === normalizedSectionName.toLowerCase()
            ? normalizedDraftName
            : existingSection
        )
      )
    )

    setProjectDetailsActiveKeys((prev) =>
      Array.from(new Set(
        prev.map(activeKey =>
          activeKey.toLowerCase() === normalizedSectionName.toLowerCase()
            ? normalizedDraftName
            : activeKey
        )
      ))
    )

    if (lockedProjectDetailsSection?.toLowerCase() === normalizedSectionName.toLowerCase()) {
      setLockedProjectDetailsSection(normalizedDraftName)
    }

    if (
      editingCustomField &&
      editingCustomField.category === 'project-details' &&
      resolveProjectDetailSectionName(editingCustomField).toLowerCase() === normalizedSectionName.toLowerCase()
    ) {
      setEditingCustomField({ ...editingCustomField, sectionName: normalizedDraftName })
    }

    handleCancelProjectDetailsSectionEdit()
    message.success(`Section renamed to ${normalizedDraftName}`)
  }

  const handleOpenAddProjectDetailsSectionModal = () => {
    addProjectDetailsSectionForm.resetFields()
    setIsAddProjectDetailsSectionModalOpen(true)
  }

  const handleSaveProjectDetailsSection = (values: { sectionName: string }) => {
    const rawSectionName = values.sectionName?.trim()
    if (!rawSectionName) {
      message.error('Please enter a section name')
      return
    }

    const normalizedSectionName = getNormalizedProjectDetailSectionName(rawSectionName)
    if (isHiddenProjectDetailSection(normalizedSectionName)) {
      message.warning(`${normalizedSectionName} section cannot be added here`)
      return
    }

    const sectionAlreadyExists = projectDetailsSectionData.some(
      (section) => section.sectionName.toLowerCase() === normalizedSectionName.toLowerCase()
    )
    if (sectionAlreadyExists) {
      message.warning('Section already exists')
      return
    }

    setManualProjectDetailSections((prev) =>
      getUniqueVisibleProjectDetailSections([...prev, normalizedSectionName])
    )
    setProjectDetailsActiveKeys((prev) => (
      prev.includes(normalizedSectionName) ? prev : [...prev, normalizedSectionName]
    ))

    setIsAddProjectDetailsSectionModalOpen(false)
    addProjectDetailsSectionForm.resetFields()
    message.success(`Section ${normalizedSectionName} added`)
  }

  const handleOpenAddProjectDetailsFieldModal = (sectionName: string) => {
    const normalizedSectionName = getNormalizedProjectDetailSectionName(sectionName)
    setEditingCustomField(null)
    setLockedProjectDetailsSection(normalizedSectionName)
    setShowMasterDataLinkSelector(false)
    customFieldForm.resetFields()
    customFieldForm.setFieldsValue({
      title: '',
      category: 'project-details',
      sectionName: normalizedSectionName,
      datatype: 'text',
      mandatory: false,
      optionSource: undefined,
      partnerType: undefined,
      options: []
    })
    setIsAddCustomFieldModalOpen(true)
  }

  const projectDetailsSectionKeys = useMemo(
    () => projectDetailsSectionData.map(section => section.sectionName),
    [projectDetailsSectionData]
  )

  useEffect(() => {
    setProjectDetailsActiveKeys((prev) => {
      if (projectDetailsSectionKeys.length === 0) return []
      if (prev.length === 0) return projectDetailsSectionKeys

      const existingKeys = prev.filter(key => projectDetailsSectionKeys.includes(key))
      const addedKeys = projectDetailsSectionKeys.filter(key => !existingKeys.includes(key))
      return [...existingKeys, ...addedKeys]
    })
  }, [projectDetailsSectionKeys])

  const areAllProjectDetailsSectionsCollapsed =
    projectDetailsSectionKeys.length === 0 ||
    projectDetailsSectionKeys.every((key) => !projectDetailsActiveKeys.includes(key))

  const projectDetailsToggleAllLabel = areAllProjectDetailsSectionsCollapsed ? 'Expand all' : 'Collapse all'

  const handleProjectDetailsToggleAll = () => {
    if (areAllProjectDetailsSectionsCollapsed) {
      setProjectDetailsActiveKeys(projectDetailsSectionKeys)
      return
    }
    setProjectDetailsActiveKeys([])
  }

  const renderCategoryCustomFieldsTable = (category: string) => {
    const dataSource = customFields.filter(f => f.category === category)
    return (
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={dataSource.map(f => f.id)} strategy={verticalListSortingStrategy}>
          <Table
            columns={category === 'charger-details' ? chargingStationsCustomFieldColumns.filter(c => c.key !== 'sectionName') : chargingStationsCustomFieldColumns}
            dataSource={dataSource}
            rowKey="id"
            pagination={false}
            size="small"
            bordered={false}
            components={{
              body: {
                row: DraggableRow,
              },
            }}
            locale={{ emptyText: 'No custom fields added yet. Click "Add Field" to create one.' }}
          />
        </SortableContext>
      </DndContext>
    )
  }

  const getLinkedOptionValues = (source: CustomFieldOptionSource | undefined, selectedPartnerType?: string | string[]): string[] => {
    if (!source || source === 'manual') return []

    if (source === 'spares-list') {
      return Array.from(
        new Set(
          sparePartsData
            .map(part => part.partName?.trim())
            .filter((name): name is string => Boolean(name))
        )
      )
    }

    if (source === 'partner-list') {
      if (!selectedPartnerType || selectedPartnerType.length === 0) return []

      const partnerTypes = Array.isArray(selectedPartnerType) ? selectedPartnerType : [selectedPartnerType]

      const options = partnerTypes.flatMap(pt => {
        const normalizedPartnerType = (pt || '').trim().toLowerCase()
        return STATIC_PARTNER_OPTIONS_BY_TYPE[normalizedPartnerType] || []
      })

      return Array.from(new Set(options))
    }

    return []
  }

  const handleSaveCustomField = (values: any) => {
    const isOptionsDatatype = values.datatype === 'select' || values.datatype === 'multiselect' || values.datatype === 'checkbox' || values.datatype === 'radio'
    const optionSource = isOptionsDatatype ? ((values.optionSource || 'manual') as CustomFieldOptionSource) : undefined
    const isLinkedProjectDetailsSource = isOptionsDatatype && values.category === 'project-details' && optionSource !== 'manual'
    const linkedOptions = isOptionsDatatype ? getLinkedOptionValues(optionSource, values.partnerType) : []
    const manualOptions = !isLinkedProjectDetailsSource && values.options && Array.isArray(values.options)
      ? values.options.filter((opt: string) => opt && opt.trim() !== '')
      : []
    const combinedOptions = isLinkedProjectDetailsSource
      ? linkedOptions
      : Array.from(new Set([...linkedOptions, ...manualOptions]))

    if (isOptionsDatatype && combinedOptions.length === 0) {
      message.error('Please add at least one option or link options from a list')
      return
    }

    if (editingCustomField) {
      // Update existing field
      handleUpdateCustomField(editingCustomField.id, {
        title: values.title,
        datatype: values.datatype,
        mandatory: values.mandatory || false,
        category: values.category,
        sectionName: values.category === 'project-details' ? values.sectionName?.trim() : undefined,
        partnerType: optionSource === 'partner-list' ? values.partnerType : undefined,
        optionSource,
        options: isOptionsDatatype ? combinedOptions : undefined
      })
    } else {
      // Create new field
      const newField: CustomField = {
        id: `field-${Date.now()}`,
        title: values.title,
        datatype: values.datatype,
        value: '',
        mandatory: values.mandatory || false,
        category: values.category,
        sectionName: values.category === 'project-details' ? values.sectionName?.trim() : undefined,
        partnerType: optionSource === 'partner-list' ? values.partnerType : undefined,
        optionSource,
        options: isOptionsDatatype ? combinedOptions : undefined
      }
      setCustomFields([...customFields, newField])
    }
    setIsAddCustomFieldModalOpen(false)
    setEditingCustomField(null)
    setLockedProjectDetailsSection(null)
    setShowMasterDataLinkSelector(false)
    customFieldForm.resetFields()
  }

  const handleEditCustomField = (field: CustomField) => {
    setEditingCustomField(field)
    setLockedProjectDetailsSection(null)
    const formValues: any = {
      title: field.title,
      datatype: field.datatype,
      mandatory: field.mandatory || false,
      category: field.category,
      sectionName: field.category === 'project-details' ? (field.sectionName || 'Other Details') : undefined,
      partnerType: Array.isArray(field.partnerType) ? field.partnerType : (field.partnerType ? [field.partnerType] : []),
      optionSource: field.optionSource && field.optionSource !== 'manual' ? field.optionSource : undefined
    }
    // Only set options if the datatype requires them
    if (field.datatype === 'select' || field.datatype === 'multiselect') {
      formValues.options = field.options && field.options.length > 0 ? field.options : ['']
    }
    customFieldForm.setFieldsValue(formValues)
    setShowMasterDataLinkSelector(Boolean(field.optionSource && field.optionSource !== 'manual'))
    setIsAddCustomFieldModalOpen(true)
  }

  const handleUpdateCustomField = (id: string, updates: Partial<CustomField>) => {
    setCustomFields(prev => prev.map(field => {
      if (field.id === id) {
        const updatedField = { ...field, ...updates }
        // If datatype is being changed to select/checkbox/radio, initialize options if not present
        if (updates.datatype && (updates.datatype === 'select' || updates.datatype === 'multiselect')) {
          if (!updatedField.options || updatedField.options.length === 0) {
            updatedField.options = ['']
          }
          if (!updatedField.optionSource) {
            updatedField.optionSource = 'manual'
          }
        }
        // If datatype is being changed away from select/checkbox/radio, clear options
        if (updates.datatype && updates.datatype !== 'select' && updates.datatype !== 'multiselect') {
          if (field.datatype === 'select' || field.datatype === 'multiselect') {
            updatedField.options = undefined
            updatedField.optionSource = undefined
            updatedField.value = undefined
          }
        }
        return updatedField
      }
      return field
    }))
  }

  const handleEditPartnerType = (record: PartnerType) => {
    setEditingPartnerType(record)
    partnerTypeForm.setFieldsValue(record)
    setIsAddPartnerTypeModalOpen(true)
  }

  const handleDeletePartnerType = (id: string) => {
    const typeToDelete = normalizedPartnerTypes.find((partnerType) => partnerType.id === id)
    if (typeToDelete?.name.trim().toLowerCase() === 'dso') {
      message.warning('DSO partner type cannot be deleted')
      return
    }

    setPartnerTypes(prev => normalizePartnerTypes(prev.filter(p => p.id !== id)))
    message.success('Partner type deleted successfully')
  }

  const handlePartnerTypeSubmit = (values: any) => {
    if (editingPartnerType) {
      setPartnerTypes(prev => normalizePartnerTypes(prev.map(p => p.id === editingPartnerType.id ? { ...p, ...values } : p)))
      message.success('Partner type updated successfully')
    } else {
      const newPartnerType = {
        id: String(Date.now()),
        ...values
      }
      setPartnerTypes(prev => normalizePartnerTypes([...prev, newPartnerType]))
      message.success('Partner type added successfully')
    }
    setIsAddPartnerTypeModalOpen(false)
    setEditingPartnerType(null)
    partnerTypeForm.resetFields()
  }

  const handleDeleteCustomField = (id: string) => {
    setCustomFields(prev => prev.filter(field => field.id !== id))
    if (editingCustomField?.id === id) {
      setEditingCustomField(null)
    }
  }

  const handleCloseChargerModal = () => {
    setIsChargerModalOpen(false)
    setEditingCharger(null)
    chargerForm.resetFields()
  }

  const handleOpenAddChargerModal = () => {
    setEditingCharger(null)
    chargerForm.setFieldsValue(getDefaultChargerDraft('DC', 1))
    setIsChargerModalOpen(true)
  }

  const handleEditCharger = (charger: ChargerCatalogItem) => {
    setEditingCharger(charger)
    chargerForm.setFieldsValue(normalizeChargerCatalogItem(charger))
    setIsChargerModalOpen(true)
  }

  const handleDeleteCharger = (chargerKey: string) => {
    setChargerCatalog(prev => prev.filter(charger => charger.key !== chargerKey))
    if (editingCharger?.key === chargerKey) {
      handleCloseChargerModal()
    }
    message.success('Charger deleted successfully')
  }

  const handleSaveCharger = async () => {
    try {
      const values = await chargerForm.validateFields()
      const normalizedType: ChargerCurrentType = values.type === 'AC' ? 'AC' : 'DC'
      const normalizedConnectors = Math.max(Number(values.connectors) || 0, 1)
      const normalizedConnectorDetails = getDefaultConnectorDetails(
        normalizedType,
        normalizedConnectors,
        values.connectorDetails
      )
      const chargerPayload: Omit<ChargerCatalogItem, 'key'> = {
        oem: values.oem.trim(),
        model: values.model.trim(),
        type: normalizedType,
        powerKw: Number(values.powerKw),
        connectors: normalizedConnectors,
        connectorTypes: normalizedConnectorDetails.map(detail => detail.type),
        slaEmail: String(values.slaEmail || '').trim(),
        slaContactCountryCode: String(values.slaContactCountryCode || '+91').trim() || '+91',
        slaContactNumber: String(values.slaContactNumber || '').trim(),
        slaDurationDays: values.slaDurationDays !== undefined && values.slaDurationDays !== null
          ? Number(values.slaDurationDays)
          : undefined,
        warrantyDurationMonths: values.warrantyDurationMonths !== undefined && values.warrantyDurationMonths !== null
          ? Number(values.warrantyDurationMonths)
          : undefined,
        assetCarePlan: Array.isArray(values.assetCarePlan)
          ? values.assetCarePlan
            .map((plan: ChargerAssetCarePlanItem) => ({
              work: String(plan?.work || '').trim(),
              frequencyMonths: plan?.frequencyMonths !== undefined && plan?.frequencyMonths !== null
                ? Number(plan.frequencyMonths)
                : undefined,
              templateId: plan?.templateId ? String(plan.templateId) : undefined
            }))
            .filter((plan: ChargerAssetCarePlanItem) => plan.work || plan.frequencyMonths !== undefined)
          : [],
        acOutputCurrent: values.acOutputCurrent !== undefined && values.acOutputCurrent !== null
          ? Number(values.acOutputCurrent)
          : undefined,
        outputVoltageMin: values.outputVoltageMin !== undefined && values.outputVoltageMin !== null
          ? Number(values.outputVoltageMin)
          : undefined,
        outputVoltageMax: values.outputVoltageMax !== undefined && values.outputVoltageMax !== null
          ? Number(values.outputVoltageMax)
          : undefined,
        acOutputVoltage: values.outputVoltageMax !== undefined && values.outputVoltageMax !== null
          ? Number(values.outputVoltageMax)
          : (values.acOutputVoltage ? Number(values.acOutputVoltage) : undefined),
        acInputCurrent: values.acInputCurrent !== undefined && values.acInputCurrent !== null
          ? Number(values.acInputCurrent)
          : undefined,
        acInputVoltage: values.acInputVoltage !== undefined && values.acInputVoltage !== null
          ? Number(values.acInputVoltage)
          : undefined,
        skipPreparingStatus: Boolean(values.skipPreparingStatus),
        connectorDetails: normalizedConnectorDetails
      }

      const saveAction = () => {
        if (editingCharger) {
          setChargerCatalog(prev => prev.map(charger =>
            charger.key === editingCharger.key
              ? normalizeChargerCatalogItem({ ...charger, ...chargerPayload })
              : charger
          ))
          message.success('Charger updated successfully')
        } else {
          setChargerCatalog(prev => [
            ...prev,
            normalizeChargerCatalogItem({
              key: `charger-${Date.now()}`,
              ...chargerPayload
            })
          ])
          message.success('Charger added successfully')
        }
        handleCloseChargerModal()
      }

      const assetCarePlanValues = Array.isArray(values.assetCarePlan) ? values.assetCarePlan : []
      const hasAcp = assetCarePlanValues.some((plan: ChargerAssetCarePlanItem) => {
        return (
          plan &&
          ((typeof plan.work === 'string' && plan.work.trim() !== '') ||
            (plan.frequencyMonths !== undefined && plan.frequencyMonths !== null) ||
            Boolean(plan.templateId))
        )
      })

      if (!hasAcp) {
        pendingSaveRef.current = saveAction
        setIsAcpWarningOpen(true)
      } else {
        saveAction()
      }
    } catch (error) {
      console.error('Failed to save charger:', error)
    }
  }

  const handleDuplicateTemplate = (template: Template) => {
    const newTemplate: Template = {
      ...template,
      key: `${Date.now()}`,
      templateId: `${template.templateId}_copy`,
      templateTitle: `${template.templateTitle} (Copy)`,
      createdDate: dayjs().format('YYYY-MM-DD'),
      lastModified: dayjs().format('YYYY-MM-DD'),
    }
    setTemplatesData(prev => [...prev, newTemplate])
    message.success(`Template "${template.templateTitle}" duplicated successfully`)
  }

  const handleAddClick = () => {
    if (activeTab === 'chargers') {
      handleOpenAddChargerModal()
    } else if (activeTab === 'templates') {
      setIsAddTemplateModalOpen(true)
    } else if (activeTab === 'milestone-templates') {
      setEditingMilestoneTemplate(null)
      setIsMilestoneTemplateModalOpen(true)
    } else if (activeTab === 'rules') {
      if (rulesSubTab === 'milestone') {
        setStandaloneMilestoneName('')
        setStandaloneMilestoneDescription('')
        setStandaloneMilestoneTemplateId(milestoneTemplates.length > 0 ? milestoneTemplates[0].id : null)
        setIsStandaloneAddMilestoneModalVisible(true)
      } else if (rulesSubTab === 'kpi') {
        setEditingKpi(null)
        setKpiNameInput('')
        setSelectedStartMilestoneId(undefined)
        setSelectedEndMilestoneId(undefined)
        setIsAddKpiModalOpen(true)
      }
    } else if (activeTab === 'custom-fields') {
      setEditingCustomField(null)
      setLockedProjectDetailsSection(null)
      setShowMasterDataLinkSelector(false)
      customFieldForm.resetFields()
      customFieldForm.setFieldsValue({
        category: customFieldsSubTab,
        mandatory: false,
        datatype: 'text',
        sectionName: customFieldsSubTab === 'project-details' ? 'Other Details' : undefined,
        optionSource: undefined,
        options: []
      })
      setIsAddCustomFieldModalOpen(true)
    } else if (activeTab === 'email-templates') {
      navigate('/master-data/email-template-editor')
    } else if (activeTab === 'partner-type') {
      setEditingPartnerType(null)
      partnerTypeForm.resetFields()
      setIsAddPartnerTypeModalOpen(true)
    } else if (activeTab === 'policy') {
      if (policySubTab === 'preventive-maintenance') {
        setEditingMaintenancePolicy(null)
        maintenanceForm.resetFields()
        setIsMaintenanceEditorOpen(true)
      } else {
        setEditingPolicy(null)
        setPolicyCollision(null)
        setPendingPolicyValues(null)
        policyForm.resetFields()
        policyForm.setFieldsValue({
          appliesTo: ['Preventive Maintenance'],
          conditions: [],
          hierarchyKeys: []
        })
        setIsPolicyEditorOpen(true)
      }
    } else {
      setIsAddSpareModalOpen(true)
    }
  }

  const handleSaveKpi = () => {
    const name = kpiNameInput.trim()
    if (!name) {
      message.error('Please enter a KPI name')
      return
    }

    if (!selectedStartMilestoneId) {
      message.error('Please select a start milestone')
      return
    }

    if (!selectedEndMilestoneId) {
      message.error('Please select an end milestone')
      return
    }

    if (editingKpi) {
      setKpiData(prev =>
        prev.map(kpi =>
          kpi.key === editingKpi.key
            ? { ...kpi, name, startMilestoneId: selectedStartMilestoneId, endMilestoneId: selectedEndMilestoneId }
            : kpi
        )
      )
      message.success('KPI updated successfully')
    } else {
      const newKey = String(Date.now())
      setKpiData(prev => [
        ...prev,
        { key: newKey, name, startMilestoneId: selectedStartMilestoneId, endMilestoneId: selectedEndMilestoneId }
      ])
      message.success('KPI added successfully')
    }

    setIsAddKpiModalOpen(false)
    setEditingKpi(null)
    setKpiNameInput('')
    setSelectedStartMilestoneId(undefined)
    setSelectedEndMilestoneId(undefined)
  }

  const handleEditKpi = (kpi: { key: string; name: string; startMilestoneId?: string; endMilestoneId?: string }) => {
    setEditingKpi(kpi)
    setKpiNameInput(kpi.name)
    setSelectedStartMilestoneId(kpi.startMilestoneId)
    setSelectedEndMilestoneId(kpi.endMilestoneId)
    setIsAddKpiModalOpen(true)
  }

  // Handle category change to auto-generate series number
  const handleCategoryChange = (category: string) => {
    const nextSeries = generateNextSeriesNumber(category)
    addSpareForm.setFieldsValue({
      partNumberSeries: nextSeries,
      partPrefix: getCategoryPrefix(category)
    })
  }

  // Map category to prefix (used for Part Number prefix input)
  const getCategoryPrefix = (category: string): string => {
    const categoryPrefixes: { [key: string]: string } = {
      'Cables': 'CBL',
      'Power Components': 'PWR',
      'Display Components': 'DSP',
      'Connectors': 'CON',
      'Control Components': 'CTL',
      'Safety Systems': 'SAF',
      'Charging Modules': 'CHG',
      'Communication Modules': 'COM',
      'Cooling Systems': 'COOL',
      'Protection Devices': 'PROT',
      'Metering Components': 'MTR',
      'Enclosure Components': 'ENC'
    }
    return categoryPrefixes[category] || ''
  }


  // Handle sequence number change
  const handleSequenceChange = (sequence: number) => {
    setSequenceNumber(sequence)
    // Just update the sequence number, don't set part number
  }

  const projectDetailsColumnCellStyle: React.CSSProperties = {
    fontSize: '13px',
    color: '#262626',
    fontFamily: 'IBM Plex Sans, sans-serif'
  }

  const projectDetailsColumnHeaderStyle: React.CSSProperties = {
    fontSize: '13px',
    fontWeight: 600,
    color: '#262626',
    fontFamily: 'IBM Plex Sans, sans-serif'
  }

  const projectDetailsCustomFieldColumns: ColumnsType<CustomField> = [
    {
      title: '#',
      key: 'sort',
      width: 70,
      onCell: () => ({ style: projectDetailsColumnCellStyle }),
      onHeaderCell: () => ({ style: projectDetailsColumnHeaderStyle }),
      render: (_: any, __: any, index: number) => (
        <div className="draggable-handle-cell">
          <FontAwesomeIcon icon={faGripVertical} className="drag-handle-icon" />
          <Text style={{ ...projectDetailsColumnCellStyle, color: '#8c8c8c' }}>{index + 1}</Text>
        </div>
      )
    },
    {
      title: 'Name',
      key: 'name',
      dataIndex: 'title',
      width: '25%',
      onCell: () => ({ style: projectDetailsColumnCellStyle }),
      onHeaderCell: () => ({ style: projectDetailsColumnHeaderStyle }),
      render: (text: string) => (
        <Text style={projectDetailsColumnCellStyle}>{text || 'Untitled Field'}</Text>
      )
    },
    {
      title: 'Type',
      key: 'type',
      dataIndex: 'datatype',
      width: '25%',
      onCell: () => ({ style: projectDetailsColumnCellStyle }),
      onHeaderCell: () => ({ style: projectDetailsColumnHeaderStyle }),
      sorter: (a: CustomField, b: CustomField) => {
        const aOption = getDataTypeOptions().find(opt => opt.value === a.datatype)
        const bOption = getDataTypeOptions().find(opt => opt.value === b.datatype)
        const aLabel = aOption ? aOption.label : a.datatype
        const bLabel = bOption ? bOption.label : b.datatype
        return aLabel.localeCompare(bLabel)
      },
      filters: getDataTypeOptions().map(opt => ({
        text: opt.label,
        value: opt.value
      })),
      onFilter: (value: boolean | React.Key, record: CustomField) => record.datatype === String(value),
      render: (datatype: string) => {
        const option = getDataTypeOptions().find(opt => opt.value === datatype)
        return (
          <Tag color="blue" style={{ fontSize: '13px', fontFamily: 'IBM Plex Sans, sans-serif' }}>
            {option ? option.label : datatype}
          </Tag>
        )
      }
    },
    {
      title: 'Mandatory',
      key: 'mandatory',
      dataIndex: 'mandatory',
      width: '25%',
      onCell: () => ({ style: projectDetailsColumnCellStyle }),
      onHeaderCell: () => ({ style: projectDetailsColumnHeaderStyle }),
      filters: [
        { text: 'Yes', value: true },
        { text: 'No', value: false }
      ],
      onFilter: (value: boolean | React.Key, record: CustomField) => {
        if (value === true) return record.mandatory === true
        if (value === false) return record.mandatory !== true
        return true
      },
      render: (mandatory: boolean | undefined) => (
        <Text style={{ fontSize: '13px', color: mandatory ? '#52c41a' : '#E23151' }}>
          {mandatory ? 'Yes' : 'No'}
        </Text>
      )
    },
    {
      title: 'Action',
      key: 'action',
      width: '25%',
      onCell: () => ({ style: projectDetailsColumnCellStyle }),
      onHeaderCell: () => ({ style: projectDetailsColumnHeaderStyle }),
      render: (_: any, record: CustomField) => (
        <Space size="small">
          <Tooltip title="Edit Field">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} />}
              onClick={() => handleEditCustomField(record)}
              size="small"
              style={{ color: '#000000' }}
            />
          </Tooltip>
          <Tooltip title="Delete Field">
            <Popconfirm
              title="Are you sure you want to delete this field?"
              okText="Yes"
              cancelText="No"
              onConfirm={() => handleDeleteCustomField(record.id)}
            >
              <Button
                type="text"
                danger
                icon={<FontAwesomeIcon icon={faTrash} />}
                size="small"
                style={{ color: '#E23151' }}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      )
    }
  ]

  const chargingStationsCustomFieldColumns: ColumnsType<CustomField> = [
    {
      title: '#',
      key: 'sort',
      width: 70,
      render: (_: any, __: any, index: number) => (
        <div className="draggable-handle-cell">
          <FontAwesomeIcon icon={faGripVertical} className="drag-handle-icon" />
          <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>{index + 1}</Text>
        </div>
      )
    },
    {
      title: 'Name',
      key: 'name',
      dataIndex: 'title',
      render: (text: string) => (
        <Text style={{ fontSize: '13px' }}>{text || 'Untitled Field'}</Text>
      )
    },
    {
      title: 'Type',
      key: 'type',
      dataIndex: 'datatype',
      sorter: (a: CustomField, b: CustomField) => {
        const aOption = getDataTypeOptions().find(opt => opt.value === a.datatype)
        const bOption = getDataTypeOptions().find(opt => opt.value === b.datatype)
        const aLabel = aOption ? aOption.label : a.datatype
        const bLabel = bOption ? bOption.label : b.datatype
        return aLabel.localeCompare(bLabel)
      },
      filters: getDataTypeOptions().map(opt => ({
        text: opt.label,
        value: opt.value
      })),
      onFilter: (value: boolean | React.Key, record: CustomField) => record.datatype === String(value),
      render: (datatype: string) => {
        const option = getDataTypeOptions().find(opt => opt.value === datatype)
        return (
          <Tag color="blue" style={{ fontSize: '12px' }}>
            {option ? option.label : datatype}
          </Tag>
        )
      }
    },
    {
      title: 'Section',
      key: 'sectionName',
      dataIndex: 'sectionName',
      render: (text: string) => (
        text ? <Tag color="geekblue">{text}</Tag> : <Text type="secondary">-</Text>
      )
    },
    {
      title: 'Mandatory',
      key: 'mandatory',
      dataIndex: 'mandatory',
      filters: [
        { text: 'Yes', value: true },
        { text: 'No', value: false }
      ],
      onFilter: (value: boolean | React.Key, record: CustomField) => {
        if (value === true) return record.mandatory === true
        if (value === false) return record.mandatory !== true
        return true
      },
      render: (mandatory: boolean | undefined) => (
        <Text style={{ fontSize: '13px', color: mandatory ? '#52c41a' : '#E23151' }}>
          {mandatory ? 'Yes' : 'No'}
        </Text>
      )
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, record: CustomField) => (
        <Space size="small">
          <Tooltip title="Edit Field">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} />}
              onClick={() => handleEditCustomField(record)}
              size="small"
              style={{ color: '#000000' }}
            />
          </Tooltip>
          <Tooltip title="Delete Field">
            <Popconfirm
              title="Are you sure you want to delete this field?"
              okText="Yes"
              cancelText="No"
              onConfirm={() => handleDeleteCustomField(record.id)}
            >
              <Button
                type="text"
                danger
                icon={<FontAwesomeIcon icon={faTrash} />}
                size="small"
                style={{ color: '#E23151' }}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      )
    }
  ]


  return (
    <div className="master-data-page">
      {/* Page Header */}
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
            { title: 'Master Data' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <h1>Master Data</h1>
          </div>

          {/* Search Bar - Center aligned */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flex: 1,
            margin: '0 24px'
          }}>
            <CommonSearchInput
              placeholder="Search master data..."
              value={searchValue}
              onChange={setSearchValue}
              maxWidth={400}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <Button
                type="primary"
                icon={<FontAwesomeIcon icon={faPlus} />}
                onClick={handleAddClick}
                style={{
                  backgroundColor: (activeTab === 'rules' || activeTab === 'partner-type') ? '#E23151' : colors.primary.main,
                  borderColor: (activeTab === 'rules' || activeTab === 'partner-type') ? '#E23151' : colors.primary.main
                }}
              >
                {getAddButtonText()}
              </Button>
            </div>
        </div>
      </div>

      {/* Page Content with Tabs */}
      <div className="page-content">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          size="small"
          items={[
            {
              key: 'chargers',
              label: 'Charger',
              children: (
                <Table
                  columns={chargerCatalogColumns}
                  dataSource={filteredChargerCatalog}
                  rowKey="key"
                  pagination={{
                    total: filteredChargerCatalog.length,
                    pageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                    size: 'small',
                    showLessItems: true
                  }}
                  scroll={{ x: 'max-content' }}
                  size="small"
                  bordered={false}
                  showHeader={true}
                  locale={{ emptyText: 'No chargers found' }}
                />
              )
            },
            {
              key: 'templates',
              label: 'Template',
              children: (
                <Table
                  columns={templateColumns}
                  dataSource={filteredTemplates}
                  rowKey="key"
                  pagination={{
                    total: filteredTemplates.length,
                    pageSize: 15,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                    size: 'small',
                    showLessItems: true
                  }}
                  scroll={{ x: 'max-content' }}
                  size="small"
                  bordered={false}
                  showHeader={true}
                  onRow={(record) => ({
                    onClick: () => {
                      navigate(getTemplateEditorRoute(record), {
                        state: {
                          templateData: buildMockTemplateData(record),
                          // Open in preview mode first; user can click "Edit Template" to switch
                          isEditMode: false,
                          openedAt: Date.now()
                        }
                      })
                    },
                    style: { cursor: 'pointer' }
                  })}
                />
              )
            },
            {
              key: 'spares',
              label: 'Spares',
              children: (
                <Table
                  columns={sparePartColumns}
                  dataSource={filteredSpareParts}
                  rowKey="key"
                  pagination={{
                    total: filteredSpareParts.length,
                    pageSize: 15,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                    size: 'small',
                    showLessItems: true
                  }}
                  scroll={{ x: 'max-content' }}
                  size="small"
                  bordered={false}
                  showHeader={true}
                />
              )
            },
            {
              key: 'policy',
              label: 'Policy',
              children: (
                <div style={{ marginTop: '-16px' }}>
                  <Tabs
                    activeKey={policySubTab}
                    onChange={setPolicySubTab}
                    size="small"
                    items={[
                      {
                        key: 'preventive-maintenance',
                        label: 'Preventive Maintenance',
                        children: (
                          <Table
                            columns={maintenancePolicyColumns}
                            dataSource={filteredMaintenancePolicies}
                            rowKey="id"
                            pagination={{
                              total: filteredMaintenancePolicies.length,
                              pageSize: 15,
                              showSizeChanger: true,
                              showQuickJumper: true,
                              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                              size: 'small',
                              showLessItems: true
                            }}
                            scroll={{ x: 'max-content' }}
                            size="small"
                            bordered={false}
                            showHeader={true}
                            locale={{ emptyText: 'No PM policies found' }}
                          />
                        )
                      },
                      {
                        key: 'approver-assignee',
                        label: 'Approver and Assignee',
                        children: (
                          <Table
                            columns={pmPolicyColumns}
                            dataSource={filteredPmPolicies}
                            rowKey="id"
                            pagination={{
                              total: filteredPmPolicies.length,
                              pageSize: 15,
                              showSizeChanger: true,
                              showQuickJumper: true,
                              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                              size: 'small',
                              showLessItems: true
                            }}
                            scroll={{ x: 'max-content' }}
                            size="small"
                            bordered={false}
                            showHeader={true}
                            locale={{ emptyText: 'No policies found' }}
                          />
                        )
                      }
                    ]}
                  />
                </div>
              )
            },

            {
              key: 'rules',
              label: 'Project Metrics',
              children: (
                <div style={{ marginTop: '-16px' }}>
                  <Tabs
                    activeKey={rulesSubTab}
                    onChange={setRulesSubTab}
                    size="small"
                    items={[
                      {
                        key: 'milestone',
                        label: 'Milestone',
                        children: (
                          <Table
                            columns={milestoneColumns}
                            dataSource={filteredMilestones}
                            rowKey="id"
                            pagination={{
                              total: filteredMilestones.length,
                              pageSize: 15,
                              showSizeChanger: true,
                              showQuickJumper: true,
                              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                              size: 'small',
                              showLessItems: true
                            }}
                            scroll={{ x: 'max-content' }}
                            size="small"
                            bordered={false}
                            showHeader={true}
                          />
                        )
                      },
                      {
                        key: 'kpi',
                        label: 'KPI',
                        children: (
                          <Table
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
                                title: 'KPI Name',
                                key: 'name',
                                dataIndex: 'name',
                                render: (text: string) => (
                                  <Text style={{ fontSize: '13px', color: '#262626', fontWeight: 500 }}>
                                    {text}
                                  </Text>
                                )
                              },
                              {
                                title: 'Start Milestone',
                                key: 'startMilestone',
                                width: 200,
                                render: (_: any, record: { key: string; name: string; startMilestoneId?: string; endMilestoneId?: string }) => {
                                  const startMilestone = record.startMilestoneId
                                    ? allMilestones.find(m => m.id === record.startMilestoneId)
                                    : null

                                  if (!startMilestone) {
                                    return <Text type="secondary" style={{ fontSize: '12px' }}>-</Text>
                                  }

                                  return (
                                    <Text style={{ fontSize: '12px', color: '#262626' }}>
                                      {startMilestone.name}
                                    </Text>
                                  )
                                }
                              },
                              {
                                title: 'End Milestone',
                                key: 'endMilestone',
                                width: 200,
                                render: (_: any, record: { key: string; name: string; startMilestoneId?: string; endMilestoneId?: string }) => {
                                  const endMilestone = record.endMilestoneId
                                    ? allMilestones.find(m => m.id === record.endMilestoneId)
                                    : null

                                  if (!endMilestone) {
                                    return <Text type="secondary" style={{ fontSize: '12px' }}>-</Text>
                                  }

                                  return (
                                    <Text style={{ fontSize: '12px', color: '#262626' }}>
                                      {endMilestone.name}
                                    </Text>
                                  )
                                }
                              },
                              {
                                title: 'Actions',
                                key: 'actions',
                                width: 100,
                                render: (_: any, record: { key: string; name: string; startMilestoneId?: string; endMilestoneId?: string }) => (
                                  <Space size="small">
                                    <Tooltip title="Edit KPI">
                                      <Button
                                        type="text"
                                        icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />}
                                        size="small"
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          handleEditKpi(record)
                                        }}
                                      />
                                    </Tooltip>
                                    <Tooltip title="Delete KPI">
                                      <Popconfirm
                                        title="Are you sure you want to delete this KPI?"
                                        okText="Yes"
                                        cancelText="No"
                                        onConfirm={(e) => {
                                          e?.stopPropagation()
                                          // Prevent deleting "Time to ground"
                                          if (record.name === 'Time to ground' && record.key === '1') {
                                            message.warning('Cannot delete "Time to ground" KPI')
                                            return
                                          }
                                          setKpiData(prev => prev.filter(kpi => kpi.key !== record.key))
                                          message.success('KPI deleted successfully.')
                                        }}
                                      >
                                        <Button
                                          type="text"
                                          danger
                                          icon={<FontAwesomeIcon icon={faTrash} />}
                                          size="small"
                                          onClick={(e) => e.stopPropagation()}
                                        />
                                      </Popconfirm>
                                    </Tooltip>
                                  </Space>
                                )
                              }
                            ]}
                            dataSource={filteredKpiData}
                            rowKey={(record) => record.key}
                            pagination={false}
                            size="small"
                            bordered={false}
                            showHeader={true}
                          />
                        )
                      }
                    ]}
                  />
                </div>
              )
            },
            {
              key: 'partner-type',
              label: 'Partner Type',
              children: (
                <Table
                  columns={[
                    {
                      title: 'Partner Type',
                      key: 'name',
                      dataIndex: 'name',
                      render: (text: string) => (
                        <Text style={{ fontSize: '13px', fontWeight: 500 }}>{text}</Text>
                      )
                    },
                    {
                      title: 'Description',
                      key: 'description',
                      dataIndex: 'description',
                      render: (text: string) => (
                        <Text style={{ fontSize: '13px', color: '#666' }}>{text || '-'}</Text>
                      )
                    },
                    {
                      title: 'Action',
                      key: 'action',
                      width: 100,
                      render: (_: any, record: PartnerType) => (
                        <Space size="small">
                          <Tooltip title="Edit">
                            <Button
                              type="text"
                              icon={<FontAwesomeIcon icon={faEdit} />}
                              onClick={() => handleEditPartnerType(record)}
                              size="small"
                              style={{ color: '#000000' }}
                            />
                          </Tooltip>
                          <Tooltip title="Delete">
                            <Popconfirm
                              title="Are you sure you want to delete this partner type?"
                              onConfirm={() => handleDeletePartnerType(record.id)}
                              okText="Yes"
                              cancelText="No"
                            >
                              <Button
                                type="text"
                                danger
                                icon={<FontAwesomeIcon icon={faTrash} />}
                                size="small"
                                style={{ color: '#E23151' }}
                              />
                            </Popconfirm>
                          </Tooltip>
                        </Space>
                      )
                    }
                  ]}
                  dataSource={normalizedPartnerTypes}
                  rowKey="id"
                  pagination={false}
                  size="small"
                  bordered={false}
                />
              )
            },
            {
              key: 'custom-fields',
              label: 'Custom Fields',
              children: (
                <div style={{ marginTop: '-16px' }}>
                  <Tabs
                    activeKey={customFieldsSubTab}
                    onChange={setCustomFieldsSubTab}
                    size="small"
                    items={[
                      {
                        key: 'charging-stations',
                        label: 'Charging Stations',
                        children: renderCategoryCustomFieldsTable('charging-stations')
                      },
                      {
                        key: 'charger-details',
                        label: 'Charger Details',
                        children: renderCategoryCustomFieldsTable('charger-details')
                      },
                      {
                        key: 'project-details',
                        label: 'Project Details',
                        children: (
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                              <Button
                                type="link"
                                size="small"
                                icon={<FontAwesomeIcon icon={faPlus} />}
                                style={{ padding: 0, height: 'auto', color: colors.primary.main }}
                                onClick={handleOpenAddProjectDetailsSectionModal}
                              >
                                Add Section
                              </Button>
                              <Button
                                type="link"
                                size="small"
                                style={{ padding: 0, height: 'auto', color: colors.primary.main }}
                                onClick={handleProjectDetailsToggleAll}
                              >
                                {projectDetailsToggleAllLabel}
                              </Button>
                            </div>
                            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                              <Collapse
                              bordered={false}
                              activeKey={projectDetailsActiveKeys}
                              onChange={(keys) => {
                                const normalizedKeys = Array.isArray(keys) ? keys.map(String) : [String(keys)]
                                setProjectDetailsActiveKeys(normalizedKeys)
                              }}
                              items={projectDetailsSectionData.map((section) => {
                                const isEditingSectionName = editingProjectDetailsSectionName?.toLowerCase() === section.sectionName.toLowerCase()
                                const isDefaultSection = isDefaultProjectDetailSection(section.sectionName)

                                return {
                                  key: section.sectionName,
                                  label: (
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                      {isEditingSectionName ? (
                                        <Space
                                          size={6}
                                          onMouseDown={(event) => event.stopPropagation()}
                                          onClick={(event) => event.stopPropagation()}
                                        >
                                          <Input
                                            size="small"
                                            autoFocus
                                            value={projectDetailsSectionNameDraft}
                                            onChange={(event) => setProjectDetailsSectionNameDraft(event.target.value)}
                                            onPressEnter={() => handleSaveProjectDetailsSectionEdit(section.sectionName)}
                                            onKeyDown={(event) => {
                                              if (event.key === 'Escape') {
                                                handleCancelProjectDetailsSectionEdit()
                                              }
                                            }}
                                            style={{ width: 220 }}
                                          />
                                          <Button
                                            type="text"
                                            size="small"
                                            icon={<FontAwesomeIcon icon={faCheck} style={{ color: '#52c41a' }} />}
                                            onClick={() => handleSaveProjectDetailsSectionEdit(section.sectionName)}
                                          />
                                          <Button
                                            type="text"
                                            size="small"
                                            icon={<FontAwesomeIcon icon={faXmark} style={{ color: '#ff4d4f' }} />}
                                            onClick={handleCancelProjectDetailsSectionEdit}
                                          />
                                        </Space>
                                      ) : (
                                        <span style={{ fontSize: '13px', fontWeight: 600, color: '#262626' }}>
                                          {section.sectionName}
                                        </span>
                                      )}
                                      <Space size={0}>
                                        <Tooltip title={isDefaultSection ? 'Default section names cannot be edited' : 'Edit Section Name'}>
                                          <Button
                                            type="text"
                                            size="small"
                                            icon={<FontAwesomeIcon icon={faEdit} />}
                                            disabled={isDefaultSection}
                                            onMouseDown={(event) => event.stopPropagation()}
                                            onClick={(event) => {
                                              event.stopPropagation()
                                              handleStartProjectDetailsSectionEdit(section.sectionName)
                                            }}
                                            style={{ color: '#000000' }}
                                          />
                                        </Tooltip>
                                        <Popconfirm
                                          title={`Delete all fields in ${section.sectionName}?`}
                                          okText="Yes"
                                          cancelText="No"
                                          onConfirm={() => handleDeleteProjectDetailsSectionFields(section.sectionName)}
                                        >
                                          <Button
                                            type="text"
                                            size="small"
                                            danger
                                            icon={<FontAwesomeIcon icon={faTrash} />}
                                            onMouseDown={(event) => event.stopPropagation()}
                                            onClick={(event) => event.stopPropagation()}
                                            style={{ color: '#E23151' }}
                                          />
                                        </Popconfirm>
                                      </Space>
                                    </div>
                                  ),
                                  children: (
                                    <DroppableSection id={`droppable-section-${section.sectionName}`} sectionName={section.sectionName}>
                                      <SortableContext items={section.fields.map(f => f.id)} strategy={verticalListSortingStrategy}>
                                        <Table
                                          columns={projectDetailsCustomFieldColumns}
                                          dataSource={section.fields}
                                          rowKey="id"
                                          pagination={false}
                                          size="small"
                                          tableLayout="fixed"
                                          bordered={false}
                                          components={{
                                            body: {
                                              row: DraggableRow,
                                            },
                                          }}
                                          locale={{ emptyText: `No custom fields in ${section.sectionName}.` }}
                                          footer={() => (
                                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                              <Button
                                                type="link"
                                                size="small"
                                                icon={<FontAwesomeIcon icon={faPlus} />}
                                                style={{ padding: 0, height: 'auto', color: colors.primary.main }}
                                                onClick={() => handleOpenAddProjectDetailsFieldModal(section.sectionName)}
                                              >
                                                Add Field
                                              </Button>
                                            </div>
                                          )}
                                        />
                                      </SortableContext>
                                    </DroppableSection>
                                  )
                                }
                              })}
                            />
                          </DndContext>
                          </div>
                        )
                      },
                    ]}
                  />
                </div>
              )
            },
            {
              key: 'email-templates',
              label: 'Email Templates',
              children: (
                <Table
                  columns={emailTemplateColumns}
                  dataSource={filteredEmailTemplates}
                  rowKey="id"
                  pagination={{
                    total: filteredEmailTemplates.length,
                    pageSize: 15,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                    size: 'small',
                    showLessItems: true
                  }}
                  scroll={{ x: 'max-content' }}
                  size="small"
                  bordered={false}
                  showHeader={true}
                  locale={{ emptyText: 'No email templates found' }}
                />
              )
            }
          ]}
        />
      </div>

      <Modal
        title={editingCharger ? 'Edit Charger Make/Model' : 'Add New Charger Make/Model'}
        open={isChargerModalOpen}
        onCancel={handleCloseChargerModal}
        onOk={handleSaveCharger}
        okText="OK"
        cancelText="Cancel"
        width={1080}
        className="charger-catalog-modal"
        destroyOnHidden
        cancelButtonProps={{
          style: {
            height: 36,
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 500,
            padding: '0 20px'
          }
        }}
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main,
            height: 36,
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 500,
            padding: '0 24px'
          }
        }}
      >
        <Form
          form={chargerForm}
          layout="vertical"
          size="middle"
          initialValues={getDefaultChargerDraft('DC', 1)}
          className="charger-catalog-form"
        >
          {/* Row 1: Make / OEM | Model Name */}
          <div className="charger-modal-grid charger-modal-grid--two">
            <Form.Item
              name="oem"
              label="Make / OEM"
              rules={[{ required: true, message: 'Please enter OEM name' }]}
            >
              <Input placeholder="Enter OEM Name" />
            </Form.Item>
            <Form.Item
              name="model"
              label="Model Name"
              rules={[{ required: true, message: 'Please enter model name' }]}
            >
              <Input placeholder="Enter Model Name" />
            </Form.Item>
          </div>

          {/* Row 2: SLA mail-id | SLA Contact | SLA duration */}
          <div className="charger-modal-grid charger-modal-grid--three charger-modal-grid--sla">
            <Form.Item name="slaEmail" label="SLA mail-id">
              <Input placeholder="Enter SLA Contact mail-id" />
            </Form.Item>
            <Form.Item label="SLA Contact">
              <Input
                placeholder="Enter SLA Contact"
                addonBefore={
                  <Form.Item name="slaContactCountryCode" noStyle>
                    <Input
                      readOnly
                      style={{ width: 48, textAlign: 'center', border: 'none', background: 'transparent', padding: 0 }}
                    />
                  </Form.Item>
                }
                onChange={(e) => chargerForm.setFieldsValue({ slaContactNumber: e.target.value })}
                value={chargerForm.getFieldValue('slaContactNumber')}
              />
            </Form.Item>
            <Form.Item label="SLA duration">
              <InputNumber min={0} controls={false} placeholder="" addonAfter="days" style={{ width: '100%' }} />
            </Form.Item>
          </div>

          {/* Row 3: Charger Type | Peak Power */}
          <div className="charger-modal-grid charger-modal-grid--two">
            <Form.Item
              name="type"
              label="Charger Type"
              rules={[{ required: true, message: 'Please select charger type' }]}
            >
              <Select placeholder="Select Charger Type">
                {CHARGER_TYPE_OPTIONS.map(option => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="powerKw"
              label="Peak Power"
              rules={[{ required: true, message: 'Please enter peak power' }]}
            >
              <InputNumber min={0} controls={false} placeholder="Enter Peak Power" addonAfter="kW" style={{ width: '100%' }} />
            </Form.Item>
          </div>

          {/* Row 4: Warranty Duration */}
          <div className="charger-modal-grid charger-modal-grid--two">
            <Form.Item
              name="warrantyDurationMonths"
              label="Warranty Duration (in months)"
              rules={[{ required: true, message: 'Please enter warranty duration' }]}
            >
              <InputNumber min={0} controls={false} placeholder="Duration in months" style={{ width: '100%' }} />
            </Form.Item>
          </div>

          {/* Asset Care Plan */}
          <Form.List name="assetCarePlan">
            {(fields, { add, remove }) => (
              <div className="charger-modal-section-card">
                <div className="charger-modal-section-card-header">
                  <Text className="charger-modal-section-card-title">Asset Care Plan</Text>
                  <Button
                    type="link"
                    size="small"
                    icon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
                    onClick={() => add({ work: '', frequencyMonths: undefined, templateId: undefined })}
                    className="charger-modal-link-btn"
                  >
                    Add Work
                  </Button>
                </div>

                <div className="charger-modal-plan">
                  <div className="charger-modal-plan-header">
                    <div>Work</div>
                    <div>Frequency</div>
                    <div>Template</div>
                  </div>

                  {fields.length === 0 && (
                    <div className="charger-modal-plan-empty">
                      <Text type="secondary" style={{ fontSize: 13 }}>No items yet. Click "Add Work" to add one.</Text>
                    </div>
                  )}

                  {fields.map((field) => (
                    <div key={field.key} className="charger-modal-plan-row">
                      <div className="charger-modal-plan-cell">
                        <Form.Item
                          name={[field.name, 'work']}
                          style={{ marginBottom: 0 }}
                        >
                          <Input placeholder="Enter work descriptions" />
                        </Form.Item>
                      </div>
                      <div className="charger-modal-plan-cell">
                        <Form.Item
                          name={[field.name, 'frequencyMonths']}
                          style={{ marginBottom: 0 }}
                        >
                          <InputNumber min={0} controls={false} placeholder="Frequency in months" style={{ width: '100%' }} />
                        </Form.Item>
                      </div>
                      <div className="charger-modal-plan-cell charger-modal-plan-cell--actions">
                        <Form.Item
                          name={[field.name, 'templateId']}
                          style={{ marginBottom: 0, flex: 1 }}
                        >
                          <Select
                            showSearch
                            placeholder="Select Work Template"
                            optionFilterProp="children"
                            filterOption={(input, option) =>
                              (option?.children as unknown as string)
                                ?.toLowerCase()
                                .includes(input.toLowerCase())
                            }
                            allowClear
                          >
                            {workTemplates.map(tpl => (
                              <Select.Option key={tpl.templateId} value={tpl.templateId}>
                                {tpl.templateTitle} ({tpl.templateId})
                              </Select.Option>
                            ))}
                          </Select>
                        </Form.Item>
                        <Button
                          type="text"
                          danger
                          size="small"
                          icon={<FontAwesomeIcon icon={faTrash} style={{ fontSize: 12 }} />}
                          onClick={() => remove(field.name)}
                          style={{ width: 32, height: 32, borderRadius: 6, flexShrink: 0 }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Form.List>

          {/* Row 5: Specs (Output Voltage Range + Currents) */}
          <div className="charger-modal-grid charger-modal-grid--five">
            <Form.Item
              name="outputVoltageMin"
              label="Min Output Voltage (V)"
              rules={[{ required: true, message: 'Required' }]}
            >
              <InputNumber min={0} controls={false} placeholder="Min (e.g. 150)" style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              name="outputVoltageMax"
              label="Max Output Voltage (V)"
              rules={[{ required: true, message: 'Required' }]}
            >
              <InputNumber min={0} controls={false} placeholder="Max (e.g. 1000)" style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              name="acOutputCurrent"
              label="AC Output Current"
              rules={[{ required: true, message: 'Required' }]}
            >
              <InputNumber min={0} controls={false} placeholder="Enter AC Output Current" style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              name="acInputCurrent"
              label="AC Input Current"
              rules={[{ required: true, message: 'Required' }]}
            >
              <InputNumber min={0} controls={false} placeholder="Enter AC Input Current" style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              name="acInputVoltage"
              label="AC Input Voltage (V)"
              rules={[{ required: true, message: 'Required' }]}
            >
              <InputNumber min={0} controls={false} placeholder="Enter (e.g. 380)" style={{ width: '100%' }} />
            </Form.Item>
          </div>

          {/* Row 6: Skip Preparing Status */}
          <Form.Item
            name="skipPreparingStatus"
            label="Will Your Charger Skip Preparing Status?"
            valuePropName="checked"
            className="charger-modal-switch-item"
          >
            <Switch />
          </Form.Item>

          {/* Row 7: Number of Connectors */}
          <Form.Item
            name="connectors"
            label="Number of Connectors"
            rules={[{ required: true, message: 'Please enter number of connectors' }]}
          >
            <InputNumber min={1} max={8} style={{ width: 80 }} />
          </Form.Item>

          {/* Connector Rows */}
          <div className="charger-modal-connector-list">
            {Array.from({ length: Math.max(Number(watchedConnectorCount) || 0, 1) }).map((_, index) => (
              <div
                key={`connector-row-${index}`}
                className="charger-modal-grid charger-modal-grid--connector"
              >
                <Form.Item
                  name={['connectorDetails', index, 'currentType']}
                  label={`Connector ${index + 1} Current Type`}
                  rules={[{ required: true, message: 'Please select current type' }]}
                >
                  <Select placeholder="Select Current Type">
                    {CONNECTOR_CURRENT_TYPE_OPTIONS.map(option => (
                      <Select.Option key={option.value} value={option.value}>
                        {option.label}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
                <Form.Item
                  name={['connectorDetails', index, 'type']}
                  label={`Connector ${index + 1} Type`}
                  rules={[{ required: true, message: 'Please select connector type' }]}
                >
                  <Select placeholder="Select Connector Type">
                    {CONNECTOR_TYPE_OPTIONS.map(option => (
                      <Select.Option key={option.value} value={option.value}>
                        {option.label}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
                <Form.Item
                  name={['connectorDetails', index, 'peakPowerKw']}
                  label={`Connector ${index + 1} Peak Power`}
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <InputNumber min={0} controls={false} placeholder="Enter Peak Power" addonAfter="kW" style={{ width: '100%' }} />
                </Form.Item>
              </div>
            ))}
          </div>
        </Form>
      </Modal>

      {/* Asset Care Plan Warning Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FontAwesomeIcon icon={faFlag} style={{ color: '#faad14', fontSize: 16 }} />
            <span style={{ fontSize: 16, fontWeight: 600 }}>Asset Care Plan Warning</span>
          </div>
        }
        open={isAcpWarningOpen}
        onOk={() => {
          setIsAcpWarningOpen(false)
          if (pendingSaveRef.current) {
            pendingSaveRef.current()
            pendingSaveRef.current = null
          }
        }}
        onCancel={() => {
          setIsAcpWarningOpen(false)
          pendingSaveRef.current = null
        }}
        okText="Confirm"
        cancelText="Cancel"
        okButtonProps={{
          style: {
            height: 32,
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 500,
            padding: '0 16px',
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main,
            color: '#ffffff'
          }
        }}
        cancelButtonProps={{
          style: {
            height: 32,
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 500,
            padding: '0 16px'
          }
        }}
        width={440}
        destroyOnHidden
      >
        <div style={{ padding: '12px 0 8px 0', fontSize: 13, lineHeight: '1.6', color: '#555555' }}>
          Are you sure you want to proceed creating the charger without Asset Care Plan which will not create preventive maintenance record when the charger is taken live?
        </div>
      </Modal>


      {/* Add Spare Part Modal */}
      <Modal
        title="Add Spare Part"
        open={isAddSpareModalOpen}
        onCancel={() => {
          setIsAddSpareModalOpen(false)
          addSpareForm.resetFields()
        }}
        footer={null}
        width={800}
        destroyOnHidden
      >
        <Form
          form={addSpareForm}
          layout="vertical"
          onFinish={handleAddSparePart}
          style={{ marginTop: 16 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item
              name="partName"
              label="Part Name"
              rules={[{ required: true, message: 'Please enter part name' }]}
            >
              <Input placeholder="Enter part name" />
            </Form.Item>

            <Form.Item
              name="category"
              label="Category"
              rules={[{ required: true, message: 'Please select category' }]}
            >
              <Select placeholder="Select category" onChange={handleCategoryChange}>
                <Select.Option value="Cables">Cables</Select.Option>
                <Select.Option value="Power Components">Power Components</Select.Option>
                <Select.Option value="Display Components">Display Components</Select.Option>
                <Select.Option value="Connectors">Connectors</Select.Option>
                <Select.Option value="Control Components">Control Components</Select.Option>
                <Select.Option value="Safety Systems">Safety Systems</Select.Option>
                <Select.Option value="Charging Modules">Charging Modules</Select.Option>
                <Select.Option value="Communication Modules">Communication Modules</Select.Option>
                <Select.Option value="Cooling Systems">Cooling Systems</Select.Option>
                <Select.Option value="Protection Devices">Protection Devices</Select.Option>
                <Select.Option value="Metering Components">Metering Components</Select.Option>
                <Select.Option value="Enclosure Components">Enclosure Components</Select.Option>
              </Select>
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item label="Part Number" required>
              <Input.Group compact>
                <Form.Item name="partPrefix" noStyle>
                  <Input style={{ width: '30%' }} placeholder="Prefix" />
                </Form.Item>
                <Form.Item
                  name="sequenceStart"
                  noStyle
                  rules={[{ required: true, message: 'Please enter sequence start' }]}
                >
                  <InputNumber
                    style={{ width: '70%' }}
                    placeholder="Numeric part number"
                    min={1}
                    max={999}
                    value={sequenceNumber}
                    onChange={(value) => handleSequenceChange(value || 1)}
                  />
                </Form.Item>
              </Input.Group>
            </Form.Item>

            <Form.Item
              name="skuUnits"
              label="Stock Keeping Units"
              rules={[{ required: true, message: 'Please select stock keeping units' }]}
            >
              <Select placeholder="Select stock keeping units">
                <Select.Option value="Nos">Nos</Select.Option>
                <Select.Option value="mts">Meters</Select.Option>
                <Select.Option value="units">Units</Select.Option>
                <Select.Option value="pieces">Pieces</Select.Option>
                <Select.Option value="boards">Boards</Select.Option>
                <Select.Option value="sets">Sets</Select.Option>
                <Select.Option value="pairs">Pairs</Select.Option>
                <Select.Option value="kg">Kilograms</Select.Option>
                <Select.Option value="liters">Liters</Select.Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item
            name="minStock"
            label="Min Quantity"
            rules={[{ required: true, message: 'Please enter minimum quantity' }]}
          >
            <InputNumber
              placeholder="Enter minimum quantity"
              min={0}
              style={{ width: '100%' }}
            />
          </Form.Item>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button onClick={() => {
              setIsAddSpareModalOpen(false)
              addSpareForm.resetFields()
            }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                backgroundColor: colors.primary.main,
                borderColor: colors.primary.main
              }}
            >
              Add Spare Part
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Add Template Modal */}
      <Modal
        title="Create New Template"
        open={isAddTemplateModalOpen}
        onCancel={() => {
          setIsAddTemplateModalOpen(false)
          addTemplateForm.resetFields()
        }}
        footer={null}
        width={600}
        destroyOnHidden
      >
        <Form
          form={addTemplateForm}
          layout="vertical"
          onFinish={handleAddTemplate}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="templateTitle"
            label="Template Title"
            rules={[
              { required: true, message: 'Please enter the template title.' }
            ]}
          >
            <Input placeholder="Enter template title" />
          </Form.Item>

          <Form.Item
            name="templateType"
            label="Template Type"
            rules={[
              { required: true, message: 'Please select the template type.' }
            ]}
          >
            <Select placeholder="Select template type">
              <Select.Option value="Installation">Installation</Select.Option>
              <Select.Option value="Work">Work</Select.Option>

            </Select>
          </Form.Item>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button onClick={() => {
              setIsAddTemplateModalOpen(false)
              addTemplateForm.resetFields()
            }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                backgroundColor: colors.primary.main,
                borderColor: colors.primary.main
              }}
            >
              Create
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Milestone Template Modal */}
      <Modal
        title={editingMilestoneTemplate ? 'Edit Milestone Template' : 'Create Milestone Template'}
        open={isMilestoneTemplateModalOpen}
        onCancel={() => {
          setIsMilestoneTemplateModalOpen(false)
          setEditingMilestoneTemplate(null)
          setTemplateNameInput('')
          setTemplateMilestones([])
          resetMilestoneForm()
        }}
        onOk={handleSaveTemplate}
        okText="Save"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        width={900}
        centered
        destroyOnHidden
      >
        <div style={{ marginTop: 16 }}>
          <div style={{ marginBottom: 24 }}>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              Template Name
            </Text>
            <Input
              value={templateNameInput}
              placeholder="Enter template name"
              onChange={(e) => setTemplateNameInput(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text strong style={{ fontSize: 14 }}>
                Milestones
              </Text>
              <Button
                type="primary"
                size="small"
                onClick={() => {
                  resetMilestoneForm()
                  setIsAddMilestoneModalVisible(true)
                }}
                style={{
                  backgroundColor: colors.primary.main,
                  borderColor: colors.primary.main
                }}
              >
                <FontAwesomeIcon icon={faPlus} style={{ marginRight: 4 }} />
                Add Milestone
              </Button>
            </div>

            {templateMilestones.length === 0 ? (
              <div style={{
                padding: 24,
                textAlign: 'center',
                border: '1px dashed #d9d9d9',
                borderRadius: 4,
                backgroundColor: '#fafafa'
              }}>
                <Text type="secondary">No milestones added yet. Click "Add Milestone" to get started.</Text>
              </div>
            ) : (
              <div>
                {templateMilestones.map((milestone, index) => (
                  <div
                    key={milestone.id}
                    style={{
                      padding: 12,
                      borderBottom: index < templateMilestones.length - 1 ? '1px solid #f0f0f0' : 'none',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <Text strong style={{ fontSize: 12, display: 'block' }}>
                        {milestone.name}
                      </Text>
                    </div>
                    <Space>
                      <Button
                        type="link"
                        size="small"
                        onClick={() => handleEditMilestone(index)}
                        icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />}
                      />
                      <Popconfirm
                        title="Are you sure you want to delete this milestone?"
                        onConfirm={() => handleDeleteMilestone(index)}
                        okText="Yes"
                        cancelText="No"
                      >
                        <Button
                          type="link"
                          size="small"
                          danger
                          icon={<FontAwesomeIcon icon={faTrash} />}
                        />
                      </Popconfirm>
                    </Space>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Add Milestone Modal - Declarative Sentence Style (Matching Project Detail) */}
      <Modal
        title={editingMilestoneIndex !== null ? 'Edit Milestone' : 'Add Milestone'}
        open={isAddMilestoneModalVisible}
        onCancel={() => {
          setIsAddMilestoneModalVisible(false)
          resetMilestoneForm()
        }}
        afterClose={() => {
          resetMilestoneForm()
        }}
        onOk={handleAddMilestoneSave}
        okText="Save"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        width={820}
        centered
        destroyOnHidden
      >
        <div style={{ marginTop: 8 }}>
          <div style={{ marginBottom: 16 }}>
            <div style={{ marginBottom: 8 }}>
              <Typography.Text strong style={{ fontSize: 14, display: 'block', marginBottom: 4 }}>Milestone Name</Typography.Text>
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
            </div>
            <div>
              <Typography.Text strong style={{ fontSize: 14, display: 'block', marginBottom: 4 }}>Description</Typography.Text>
              <TextArea
                value={milestoneDescriptionInput}
                onChange={(e) => setMilestoneDescriptionInput(e.target.value)}
                placeholder="Enter milestone description"
                rows={3}
                style={{ fontSize: 13 }}
              />
            </div>
          </div>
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
            {/* Start reference date */}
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
                  return `on project ${sourceLabel} start`
                }
                if (milestoneReferenceDateType === 'milestone-start-date') {
                  return `on milestone ${sourceLabel} start date`
                }
                if (milestoneReferenceDateType === 'milestone-end-date') {
                  return `on milestone ${sourceLabel} end date`
                }
                if (milestoneReferenceDateType === 'checklist-start-date') {
                  return `on checklist ${sourceLabel} start date`
                }
                if (milestoneReferenceDateType === 'checklist-end-date') {
                  return `on checklist ${sourceLabel} end date`
                }
                if (milestoneReferenceDateType === 'stage-start-date') {
                  return `on stage ${sourceLabel} start date`
                }
                if (milestoneReferenceDateType === 'stage-end-date') {
                  return `on stage ${sourceLabel} end date`
                }
                return 'on project signature date'
              })()}
            </Button>
            {' and ends '}
            {/* End date configuration */}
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
                }
                return 'exactly from start'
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
                  if (completionTargetType === 'project') {
                    return 'project (project)'
                  }
                  if (milestoneLinkedChecklistIds.length > 0) {
                    return 'checklist (checklist)'
                  }
                  if (milestoneLinkedStageKeys.length > 0) {
                    const stage = stageOrder.find(key => milestoneLinkedStageKeys.includes(key))
                    return `${stage ? stageLabels[stage] : 'stage'} (stage)`
                  }
                  return 'site survey (stage/checklist)'
                })()}
              </Button>
              {' is completed.'}
            </div>
          </Typography.Paragraph>
        </div>
      </Modal>

      {/* Milestone Name Modal */}
      <Modal
        title="Milestone Name"
        open={isMilestoneNameModalOpen}
        onCancel={() => setIsMilestoneNameModalOpen(false)}
        onOk={() => {
          setIsMilestoneNameModalOpen(false)
        }}
        okText="Done"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        centered
        width={400}
        destroyOnHidden
      >
        <div style={{ marginTop: 8 }}>
          <Input
            value={milestoneNameInput}
            placeholder="Enter milestone name"
            onChange={(e) => setMilestoneNameInput(e.target.value)}
            onPressEnter={() => {
              setIsMilestoneNameModalOpen(false)
            }}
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
        destroyOnHidden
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
              onChange={(e) => {
                const nextRule = e.target.value as 'exactly' | 'before' | 'after'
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
                  onChange={(value) =>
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
        destroyOnHidden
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
              onChange={(value) => {
                if (value === 'signature') {
                  setMilestoneReferenceDateType('signature')
                  setMilestoneReferenceDateSource(null)
                } else {
                  const parts = value.split('-')
                  const source = parts[parts.length - 1]
                  const dateSource = source === 'planned' ? 'planned' : 'actual'
                  const typePart = parts.slice(0, -1).join('-')

                  if (typePart === 'start-date') {
                    setMilestoneReferenceDateType('start-date')
                    setMilestoneReferenceDateSource(dateSource)
                  } else if (typePart === 'milestone-start-date') {
                    setMilestoneReferenceDateType('milestone-start-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceMilestoneId(null)
                  } else if (typePart === 'milestone-end-date') {
                    setMilestoneReferenceDateType('milestone-end-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceMilestoneId(null)
                  } else if (typePart === 'checklist-start-date') {
                    setMilestoneReferenceDateType('checklist-start-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceChecklistId(null)
                  } else if (typePart === 'checklist-end-date') {
                    setMilestoneReferenceDateType('checklist-end-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceChecklistId(null)
                  } else if (typePart === 'stage-start-date') {
                    setMilestoneReferenceDateType('stage-start-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceStageKey(null)
                  } else if (typePart === 'stage-end-date') {
                    setMilestoneReferenceDateType('stage-end-date')
                    setMilestoneReferenceDateSource(dateSource)
                    setMilestoneReferenceStageKey(null)
                  }
                }
              }}
              style={{ width: '100%' }}
              optionFilterProp="label"
            >
              <Select.Option value="signature" label="Project signature date">
                Project signature date
              </Select.Option>
              <Select.OptGroup label="Project Start">
                <Select.Option value="start-date-planned" label="Project Start - Planned">
                  Project Start - Planned
                </Select.Option>
                <Select.Option value="start-date-actual" label="Project Start - Actual">
                  Project Start - Actual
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
                  {mockStages.map(stage => (
                    <Select.OptGroup key={stage.key} label={stage.label}>
                      {stage.subStages.map(subStage => (
                        <Select.Option
                          key={subStage.id}
                          value={subStage.id}
                          label={`${stage.label} - ${subStage.title}`}
                        >
                          {subStage.title}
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
                  {stageOrder.map(stage => (
                    <Select.Option
                      key={stage}
                      value={stage}
                      label={stageLabels[stage]}
                    >
                      {stageLabels[stage]}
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
                  {templateMilestones
                    .filter((m, idx) => editingMilestoneIndex === null || idx !== editingMilestoneIndex)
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
        destroyOnHidden
      >
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              How should the end date be determined?
            </Text>
            <Radio.Group
              value={milestoneEndDateMode}
              onChange={(e) => {
                const mode = e.target.value as 'duration' | 'date-reference'
                setMilestoneEndDateMode(mode)
                if (mode === 'duration') {
                  if (!milestoneEndRuleDirection) {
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

          {milestoneEndDateMode === 'duration' && (
            <>
              <div>
                <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  How many?
                </Text>
                <InputNumber
                  min={0}
                  placeholder="Number"
                  value={milestoneEndRuleDays ?? undefined}
                  onChange={(value) => {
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
                  onChange={(e) => setMilestoneEndRuleUnit(e.target.value)}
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
          )}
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
        destroyOnHidden
      >
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              What should trigger milestone completion?
            </Text>
            <Radio.Group
              value={completionTargetType}
              onChange={(e) => {
                const type = e.target.value as 'checklist' | 'stage' | 'project'
                setCompletionTargetType(type)
                if (type === 'project') {
                  setMilestoneLinkedStageKeys([])
                  setMilestoneLinkedChecklistIds([])
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <Radio value="project" style={{ fontSize: 14 }}>
                Project completion
              </Radio>
              <Radio value="stage" style={{ fontSize: 14 }}>
                Stage completion
              </Radio>
              <Radio value="checklist" style={{ fontSize: 14 }}>
                Checklist completion
              </Radio>
            </Radio.Group>
          </div>

          {completionTargetType === 'stage' && (
            <div>
              <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                Select stages
              </Text>
              {stageOrder.map(stageKey => (
                <div key={stageKey} style={{ marginBottom: 4 }}>
                  <Checkbox
                    checked={milestoneLinkedStageKeys.includes(stageKey)}
                    onChange={() => {
                      const exists = milestoneLinkedStageKeys.includes(stageKey)
                      if (exists) {
                        setMilestoneLinkedStageKeys(prev => prev.filter(key => key !== stageKey))
                      } else {
                        setMilestoneLinkedStageKeys(prev => [...prev, stageKey])
                      }
                    }}
                    style={{ fontSize: 14 }}
                  >
                    {stageLabels[stageKey]}
                  </Checkbox>
                </div>
              ))}
            </div>
          )}

          {completionTargetType === 'checklist' && (
            <div>
              <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                Select checklists
              </Text>
              {mockStages.map(stage => (
                <div key={stage.key} style={{ marginBottom: 8 }}>
                  <Text strong style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>
                    {stage.label}
                  </Text>
                  {stage.subStages.map(subStage => {
                    const isSelected = milestoneLinkedChecklistIds.includes(subStage.id)
                    const milestoneName = milestoneNameInput || (editingMilestoneIndex !== null && templateMilestones[editingMilestoneIndex]?.name) || 'this milestone'
                    const currentMilestone = editingMilestoneIndex !== null ? templateMilestones[editingMilestoneIndex] : null
                    const tooltipText = isSelected
                      ? (
                        <div>
                          <div style={{ fontWeight: 600, marginBottom: 4 }}>Linked to milestone: {milestoneName}</div>
                          {currentMilestone && (
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {getMilestoneSentence(currentMilestone)}
                            </div>
                          )}
                        </div>
                      )
                      : `Click to link this checklist to ${milestoneName}`
                    return (
                      <div
                        key={subStage.id}
                        style={{
                          marginLeft: 16,
                          marginBottom: 4,
                          borderLeft: isSelected ? '3px solid #722ed1' : 'none',
                          paddingLeft: isSelected ? '8px' : '0',
                          transition: 'all 0.2s',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <Tooltip title={tooltipText}>
                          <FontAwesomeIcon
                            icon={faFlag}
                            className="milestone-flag-icon"
                            style={{
                              fontSize: '12px',
                              color: isSelected ? '#722ed1' : '#595959',
                              background: isSelected ? 'rgba(114, 46, 209, 0.06)' : 'rgba(0, 0, 0, 0.06)',
                              border: 'none',
                              padding: '4px 6px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                            onClick={() => {
                              const exists = milestoneLinkedChecklistIds.includes(subStage.id)
                              if (exists) {
                                setMilestoneLinkedChecklistIds(prev => prev.filter(id => id !== subStage.id))
                              } else {
                                setMilestoneLinkedChecklistIds(prev => [...prev, subStage.id])
                              }
                            }}
                          />
                        </Tooltip>
                        <Checkbox
                          checked={isSelected}
                          onChange={() => {
                            const exists = milestoneLinkedChecklistIds.includes(subStage.id)
                            if (exists) {
                              setMilestoneLinkedChecklistIds(prev => prev.filter(id => id !== subStage.id))
                            } else {
                              setMilestoneLinkedChecklistIds(prev => [...prev, subStage.id])
                            }
                          }}
                          style={{ fontSize: 14, flex: 1 }}
                        >
                          {subStage.title}
                        </Checkbox>
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Add/Edit KPI Modal */}
      <Modal
        title={editingKpi ? 'Edit KPI' : 'Add KPI'}
        open={isAddKpiModalOpen}
        onCancel={() => {
          setIsAddKpiModalOpen(false)
          setEditingKpi(null)
          setKpiNameInput('')
          setSelectedStartMilestoneId(undefined)
          setSelectedEndMilestoneId(undefined)
        }}
        onOk={handleSaveKpi}
        okText="Save"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        width={600}
        destroyOnHidden
      >
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              KPI Name <span style={{ color: '#ff4d4f' }}>*</span>
            </Text>
            <Input
              placeholder="Enter KPI name"
              value={kpiNameInput}
              onChange={(e) => setKpiNameInput(e.target.value)}
              style={{ width: '100%' }}
              autoFocus
            />
          </div>

          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              The KPI starts when this selected milestone ends <span style={{ color: '#ff4d4f' }}>*</span>
            </Text>
            <Select
              placeholder="Select start milestone"
              value={selectedStartMilestoneId}
              onChange={setSelectedStartMilestoneId}
              style={{ width: '100%' }}
              showSearch
              filterOption={(input, option) =>
                String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              optionLabelProp="label"
              allowClear
            >
              {allMilestones.map(milestone => (
                <Select.Option
                  key={milestone.id}
                  value={milestone.id}
                  label={milestone.name}
                >
                  {milestone.name}
                </Select.Option>
              ))}
            </Select>
            {allMilestones.length === 0 && (
              <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 8 }}>
                No milestones available. Please create milestones in the Milestone tab first.
              </Text>
            )}
          </div>

          <div>
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              The KPI ends when this selected milestone ends <span style={{ color: '#ff4d4f' }}>*</span>
            </Text>
            <Select
              placeholder="Select end milestone"
              value={selectedEndMilestoneId}
              onChange={setSelectedEndMilestoneId}
              style={{ width: '100%' }}
              showSearch
              filterOption={(input, option) =>
                String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              optionLabelProp="label"
              allowClear
            >
              {allMilestones.map(milestone => (
                <Select.Option
                  key={milestone.id}
                  value={milestone.id}
                  label={milestone.name}
                >
                  {milestone.name}
                </Select.Option>
              ))}
            </Select>
            {allMilestones.length === 0 && (
              <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 8 }}>
                No milestones available. Please create milestones in the Milestone tab first.
              </Text>
            )}
            {selectedStartMilestoneId && selectedEndMilestoneId && (
              <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 8 }}>
                This KPI measures the duration from the start milestone to the end milestone.
              </Text>
            )}
          </div>
        </div>
      </Modal>

      {/* Standalone Add Milestone Modal (for Milestone tab) */}
      <Modal
        title="Add Milestone"
        open={isStandaloneAddMilestoneModalVisible}
        onCancel={() => {
          setIsStandaloneAddMilestoneModalVisible(false)
          setStandaloneMilestoneName('')
          setStandaloneMilestoneDescription('')
        }}
        onOk={handleStandaloneMilestoneSave}
        okText="Save"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        width={600}
        centered
        destroyOnHidden
      >
        <div style={{ marginTop: 16 }}>
          <div style={{ marginBottom: 16 }}>
            <Typography.Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              Milestone Name <span style={{ color: '#ff4d4f' }}>*</span>
            </Typography.Text>
            <Input
              value={standaloneMilestoneName}
              onChange={(e) => setStandaloneMilestoneName(e.target.value)}
              placeholder="Enter milestone name"
              size="large"
            />
          </div>

          <div>
            <Typography.Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              Description
            </Typography.Text>
            <TextArea
              value={standaloneMilestoneDescription}
              onChange={(e) => setStandaloneMilestoneDescription(e.target.value)}
              placeholder="Enter milestone description"
              rows={4}
              style={{ fontSize: 13 }}
            />
          </div>
        </div>
      </Modal>

      <Modal
        title="Add Section"
        open={isAddProjectDetailsSectionModalOpen}
        onCancel={() => {
          setIsAddProjectDetailsSectionModalOpen(false)
          addProjectDetailsSectionForm.resetFields()
        }}
        onOk={() => addProjectDetailsSectionForm.submit()}
        okText="Add Section"
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
        destroyOnHidden
      >
        <Form
          form={addProjectDetailsSectionForm}
          layout="vertical"
          onFinish={handleSaveProjectDetailsSection}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="sectionName"
            label="Section Name"
            rules={[{ required: true, message: 'Please enter section name' }]}
          >
            <Input placeholder="Enter section name" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Add/Edit Custom Field Modal */}
      <Modal
        title={editingCustomField ? 'Edit Custom Field' : 'Add Custom Field'}
        open={isAddCustomFieldModalOpen}
        onCancel={() => {
          setIsAddCustomFieldModalOpen(false)
          setEditingCustomField(null)
          setLockedProjectDetailsSection(null)
          setShowMasterDataLinkSelector(false)
          customFieldForm.resetFields()
        }}
        footer={null}
        width={680}
        destroyOnHidden
      >
        <Form
          form={customFieldForm}
          layout="vertical"
          onFinish={handleSaveCustomField}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="title"
            label="Field Name"
            rules={[{ required: true, message: 'Please enter field name' }]}
          >
            <Input placeholder="Enter field name" />
          </Form.Item>

          <Form.Item
            name="category"
            label="Category"
            rules={[{ required: true, message: 'Please select category' }]}
          >
            <Select placeholder="Select category" disabled={!!editingCustomField}>
              <Select.Option value="charging-stations">Charging Stations</Select.Option>
              <Select.Option value="project-details">Project Details</Select.Option>
              <Select.Option value="charger-details">Charger Details</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) => prevValues.category !== currentValues.category}
          >
            {({ getFieldValue }) =>
              getFieldValue('category') === 'project-details' && !lockedProjectDetailsSection ? (
                <Form.Item
                  name="sectionName"
                  label="Section"
                  rules={[{ required: true, message: 'Please select or enter a section' }]}
                >
                  <AutoComplete
                    placeholder="Select default section or type a custom section"
                    options={projectDetailSectionOptions}
                    filterOption={(input, option) =>
                      String(option?.value ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                  />
                </Form.Item>
              ) : null
            }
          </Form.Item>

          <Form.Item
            name="datatype"
            label="Data Type"
            rules={[{ required: true, message: 'Please select data type' }]}
          >
            <Select placeholder="Select data type">
              {getDataTypeOptions().map(opt => (
                <Select.Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) =>
              prevValues.category !== currentValues.category ||
              prevValues.datatype !== currentValues.datatype ||
              prevValues.optionSource !== currentValues.optionSource ||
              prevValues.partnerType !== currentValues.partnerType
            }
          >
            {({ getFieldValue }) => {
              const category = getFieldValue('category')
              const datatype = getFieldValue('datatype')
              if (datatype === 'select' || datatype === 'multiselect' || datatype === 'checkbox' || datatype === 'radio') {
                const isProjectDetailsCategory = category === 'project-details'
                const optionSource = (getFieldValue('optionSource') || 'manual') as CustomFieldOptionSource
                const isLinkedToMasterData = isProjectDetailsCategory && optionSource !== 'manual'
                const isExistingDataLinkMode = isProjectDetailsCategory && (showMasterDataLinkSelector || isLinkedToMasterData)

                return (
                  <>
                    {isProjectDetailsCategory && (
                      <div style={{ marginBottom: 12 }}>
                        <Button
                          type="link"
                          style={{ padding: 0, fontSize: 13, height: 'auto', color: colors.primary.main }}
                          onClick={() => {
                            if (isExistingDataLinkMode) {
                              setShowMasterDataLinkSelector(false)
                              customFieldForm.setFieldsValue({
                                optionSource: undefined,
                                partnerType: undefined
                              })
                              return
                            }

                            setShowMasterDataLinkSelector(true)
                          }}
                        >
                          {isExistingDataLinkMode ? 'unlink existing data' : 'link to existing data'}
                        </Button>
                      </div>
                    )}

                    {isExistingDataLinkMode && (
                      <>
                        <Form.Item
                          name="optionSource"
                          label="Existing Data"
                          tooltip="Options will be pulled from the selected existing data source."
                        >
                          <Select
                            options={LINKED_OPTION_SOURCE_OPTIONS}
                            placeholder="Choose master data heading"
                            allowClear
                            onChange={(value) => {
                              if (value !== 'partner-list') {
                                customFieldForm.setFieldsValue({ partnerType: undefined })
                              }
                              if (value) {
                                customFieldForm.setFieldsValue({ options: [] })
                              }
                              if (!value) {
                                setShowMasterDataLinkSelector(false)
                              }
                            }}
                          />
                        </Form.Item>

                        {optionSource === 'partner-list' && (
                          <Form.Item
                            name="partnerType"
                            label="Partner Type"
                            rules={[{ required: true, message: 'Please select partner type' }]}
                          >
                            <Select
                              mode="multiple"
                              placeholder="Select partner type(s)"
                              options={normalizedPartnerTypes.map((partnerType) => ({ label: partnerType.name, value: partnerType.name }))}
                              allowClear
                            />
                          </Form.Item>
                        )}
                      </>
                    )}

                    {!isExistingDataLinkMode && (
                      <Form.Item name="options" label="Options">
                        <Form.List name="options">
                          {(fields, { add, remove }) => (
                            <>
                              {fields.map((field) => (
                                <Space key={field.key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                                  <Form.Item
                                    {...field}
                                    rules={[{ required: true, message: 'Please enter option text' }]}
                                  >
                                    <Input placeholder="Option text" style={{ width: 360 }} />
                                  </Form.Item>
                                  <Button
                                    type="text"
                                    danger
                                    icon={<FontAwesomeIcon icon={faTrash} />}
                                    onClick={() => remove(field.name)}
                                  />
                                </Space>
                              ))}
                              <Button
                                type="dashed"
                                onClick={() => add('')}
                                icon={<FontAwesomeIcon icon={faPlus} />}
                                style={{ width: '100%' }}
                              >
                                Add Option
                              </Button>
                            </>
                          )}
                        </Form.List>
                      </Form.Item>
                    )}
                  </>
                )
              }
              return null
            }}
          </Form.Item>

          <Form.Item
            name="mandatory"
            valuePropName="checked"
            label="Mandatory"
          >
            <Checkbox>This field is mandatory</Checkbox>
          </Form.Item>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button onClick={() => {
              setIsAddCustomFieldModalOpen(false)
              setEditingCustomField(null)
              setLockedProjectDetailsSection(null)
              setShowMasterDataLinkSelector(false)
              customFieldForm.resetFields()
            }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                backgroundColor: colors.primary.main,
                borderColor: colors.primary.main
              }}
            >
              {editingCustomField ? 'Update Field' : 'Add Field'}
            </Button>
          </div>
        </Form>
      </Modal>
      {/* Add Partner Type Modal */}
      <Modal
        title={editingPartnerType ? 'Edit Partner Type' : 'Add Partner Type'}
        open={isAddPartnerTypeModalOpen}
        onCancel={() => {
          setIsAddPartnerTypeModalOpen(false)
          setEditingPartnerType(null)
          partnerTypeForm.resetFields()
        }}
        onOk={() => partnerTypeForm.submit()}
        okText={editingPartnerType ? 'Update' : 'Add'}
        okButtonProps={{
          style: {
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }
        }}
      >
        <Form
          form={partnerTypeForm}
          layout="vertical"
          onFinish={handlePartnerTypeSubmit}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="name"
            label="Partner Type Name"
            rules={[{ required: true, message: 'Please enter partner type name' }]}
          >
            <Input placeholder="e.g. DSO, Contractor, Sub Contractor" />
          </Form.Item>
          <Form.Item
            name="description"
            label="Description"
          >
            <TextArea rows={4} placeholder="Enter description" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Create / Edit Preventive Maintenance Policy Modal */}
      <Modal
        className="pm-policy-editor-modal"
        title={editingMaintenancePolicy ? 'Edit PM Policy' : 'Create New PM Policy'}
        open={isMaintenanceEditorOpen}
        onCancel={closeMaintenanceEditor}
        onOk={handleMaintenanceFormSubmit}
        okText={editingMaintenancePolicy ? 'Update Policy' : 'Create Policy'}
        okButtonProps={{
          style: { backgroundColor: '#E23151', borderColor: '#E23151' }
        }}
        width={640}
        centered
        destroyOnClose
      >
        <Form
          form={maintenanceForm}
          className="pm-policy-editor-form"
          layout="vertical"
          style={{ marginTop: 0 }}
          requiredMark={false}
        >
          <Form.Item
            label={<span>Policy Name <span style={{ color: '#ff4d4f' }}>*</span></span>}
            name="name"
            rules={[{ required: true, message: 'Please enter policy name' }]}
          >
            <Input placeholder="e.g. Bi-Annual DC Fast Charger Maintenance" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span>Maintenance Frequency <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="frequency"
                rules={[
                  { required: true, message: 'Please enter frequency in months' },
                  { type: 'number', min: 1, message: 'Must be at least 1 month' }
                ]}
              >
                <InputNumber
                  min={1}
                  controls={false}
                  placeholder="e.g. 3"
                  addonAfter="months"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span>Assigned Work Template <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="templateId"
                rules={[{ required: true, message: 'Please select work template' }]}
              >
                <Select placeholder="Select template">
                  {templatesData.map(t => (
                    <Option key={t.templateId} value={t.templateId}>{t.templateTitle}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label={<span>Target Type <span style={{ color: '#ff4d4f' }}>*</span></span>}
            name="targetType"
            rules={[{ required: true, message: 'Please select target type' }]}
          >
            <Radio.Group buttonStyle="solid">
              <Radio.Button value="Station">Station</Radio.Button>
              <Radio.Button value="Asset">Asset</Radio.Button>
            </Radio.Group>
          </Form.Item>

          {maintenanceTargetTypeWatch === 'Asset' && (
            <div className="pm-policy-asset-card">
              <Form.Item
                label={<span>Asset Sub-Type <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="assetType"
                rules={[{ required: true, message: 'Please select asset sub-type' }]}
              >
                <Radio.Group buttonStyle="solid">
                  <Radio.Button value="Chargers">Chargers</Radio.Button>
                  <Radio.Button value="Spares">Spares</Radio.Button>
                </Radio.Group>
              </Form.Item>

              {maintenanceAssetTypeWatch === 'Chargers' && (
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      label={<span>Charger Category <span style={{ color: '#ff4d4f' }}>*</span></span>}
                      name="chargerCategory"
                      rules={[{ required: true, message: 'Select category' }]}
                    >
                      <Radio.Group>
                        <Radio value="All">All</Radio>
                        <Radio value="AC">AC</Radio>
                        <Radio value="DC">DC</Radio>
                      </Radio.Group>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      label="OEMs / Brands"
                      name="oems"
                    >
                      <Select
                        mode="multiple"
                        placeholder="Select OEMs"
                        maxTagCount="responsive"
                      >
                        {PM_OEM_OPTIONS.map((oem) => (
                          <Option key={oem} value={oem}>
                            {oem}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
              )}

              {maintenanceAssetTypeWatch === 'Spares' && (
                <Form.Item
                  label={<span>Spares Listed <span style={{ color: '#ff4d4f' }}>*</span></span>}
                  name="spareTypes"
                  rules={[{ required: true, message: 'Select spare types' }]}
                >
                  <Select
                    mode="multiple"
                    placeholder="Select spare types"
                    maxTagCount="responsive"
                  >
                    {PM_SPARE_OPTIONS.map((spare) => (
                      <Option key={spare} value={spare}>
                        {spare}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              )}
            </div>
          )}
        </Form>
      </Modal>

      {/* Create / Edit Policy Modal */}
      <Modal
        className="pm-policy-editor-modal"
        title={editingPolicy ? 'Edit Policy' : 'Create Policy'}
        open={isPolicyEditorOpen}
        onCancel={closePolicyEditor}
        onOk={handlePolicyFormSubmit}
        okText={editingPolicy ? 'Update Policy' : 'Save Policy'}
        okButtonProps={{
          style: { backgroundColor: '#E23151', borderColor: '#E23151' }
        }}
        width={760}
        centered
        destroyOnClose
      >
        <Form
          form={policyForm}
          className="pm-policy-editor-form"
          layout="vertical"
          style={{ marginTop: 0 }}
          requiredMark={false}
          initialValues={{
            appliesTo: ['Preventive Maintenance'],
            conditions: []
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span>Policy Name <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="name"
                rules={[{ required: true, message: 'Please enter policy name' }]}
              >
                <Input placeholder="e.g. Exicom — Tamil Nadu AMC" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span>Applies to <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="appliesTo"
                rules={[{ required: true, type: 'array', min: 1, message: 'Select at least one work type' }]}
              >
                <Select
                  mode="multiple"
                  placeholder="Select work types"
                  maxTagCount="responsive"
                  options={POLICY_WORK_TYPE_OPTIONS}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span>Approver 1 <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="approver1"
                rules={[{ required: true, message: 'Please select Approver 1' }]}
              >
                <Select
                  showSearch
                  placeholder="Search user or team…"
                  optionFilterProp="label"
                  options={POLICY_APPROVER_OPTIONS.map(name => ({ label: name, value: name }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Approver 2 (optional)"
                name="approver2"
              >
                <Select
                  allowClear
                  showSearch
                  placeholder="Search user or team…"
                  optionFilterProp="label"
                  options={POLICY_APPROVER_OPTIONS.map(name => ({ label: name, value: name }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span>Assignee <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="assignee"
                rules={[{ required: true, message: 'Please select an assignee' }]}
              >
                <Select
                  showSearch
                  placeholder="Search user or team…"
                  optionFilterProp="label"
                  options={POLICY_APPROVER_OPTIONS.map(name => ({ label: name, value: name }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <div className="policy-editor-section">
            <Form.Item
              label={<span>Hierarchy <span style={{ color: '#ff4d4f' }}>*</span></span>}
              name="hierarchyKeys"
              rules={[{ required: true, type: 'array', min: 1, message: 'Please select a hierarchy' }]}
            >
              <TreeSelect
                treeData={POLICY_HIERARCHY_TREE}
                treeCheckable
                showCheckedStrategy={TreeSelect.SHOW_PARENT}
                showSearch
                allowClear
                treeNodeFilterProp="title"
                maxTagCount="responsive"
                placeholder="Select Country, Region, State, City, Station or Charge Point…"
                dropdownStyle={{ maxHeight: 350, overflow: 'auto' }}
                style={{ width: '100%' }}
                treeDefaultExpandedKeys={['country_India', 'region_South']}
              />
            </Form.Item>
          </div>

          <div className="policy-editor-section">
            <div className="policy-editor-section-title">Narrow it further (optional)</div>
            <div className="policy-rule-block">
              <Form.List name="conditions">
                {(fields, { add, remove }) => {
                  const usedFields = (policyConditionsWatch || [])
                    .map((condition: { field?: string }) => condition?.field)
                    .filter(Boolean);

                  return (
                    <>
                      {fields.map((field, index) => (
                        <div className="policy-rule-row" key={field.key}>
                          <span className="policy-rule-and">{index === 0 ? 'When' : 'AND'}</span>
                          <Form.Item
                            name={[field.name, 'field']}
                            rules={[{ required: true, message: 'Select field' }]}
                            style={{ marginBottom: 0, width: 150 }}
                          >
                            <Select
                              placeholder="Field"
                              options={POLICY_NARROW_FIELDS.map(option => ({
                                ...option,
                                disabled: usedFields.includes(option.value)
                                  && policyForm.getFieldValue(['conditions', field.name, 'field']) !== option.value
                              }))}
                              onChange={() => {
                                policyForm.setFieldValue(['conditions', field.name, 'values'], [])
                              }}
                            />
                          </Form.Item>
                          <Form.Item
                            name={[field.name, 'operator']}
                            initialValue="is"
                            hidden
                          >
                            <Input />
                          </Form.Item>
                          <span className="policy-rule-operator">is</span>
                          <Form.Item
                            noStyle
                            shouldUpdate={(prev, next) =>
                              prev?.conditions?.[field.name]?.field !== next?.conditions?.[field.name]?.field
                            }
                          >
                            {() => {
                              const selectedField = policyForm.getFieldValue(['conditions', field.name, 'field']);
                              return (
                                <Form.Item
                                  name={[field.name, 'values']}
                                  rules={[{ required: true, type: 'array', min: 1, message: 'Select value' }]}
                                  style={{ marginBottom: 0, flex: 1 }}
                                >
                                  <Select
                                    mode="multiple"
                                    placeholder="Select values"
                                    maxTagCount="responsive"
                                    options={getNarrowFieldValues(selectedField, chargerCatalog)}
                                  />
                                </Form.Item>
                              );
                            }}
                          </Form.Item>
                          <Button
                            type="text"
                            danger
                            icon={<FontAwesomeIcon icon={faXmark} />}
                            onClick={() => remove(field.name)}
                          />
                        </div>
                      ))}
                      <Button
                        type="dashed"
                        onClick={() => add({ operator: 'is', values: [] })}
                        icon={<FontAwesomeIcon icon={faPlus} />}
                        disabled={usedFields.length >= POLICY_NARROW_FIELDS.length}
                      >
                        Add AND condition
                      </Button>
                    </>
                  );
                }}
              </Form.List>
            </div>
          </div>
        </Form>
      </Modal>

      <Modal
        title="This policy conflicts with an existing one"
        open={!!policyCollision}
        onCancel={() => {
          setPolicyCollision(null);
          setPendingPolicyValues(null);
          setPolicyCollisionChoice('combine');
        }}
        onOk={handleResolvePolicyCollision}
        okText="Resolve & save"
        okButtonProps={{
          style: { backgroundColor: '#E23151', borderColor: '#E23151' }
        }}
        cancelText="Cancel"
        width={560}
        centered
      >
        {policyCollision && (
          <div>
            <Text style={{ display: 'block', marginBottom: 12 }}>
              This policy overlaps with <Text strong>“{policyCollision.name}”</Text> for some assets.
              There is no automatic way to decide which should apply.
            </Text>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>Choose how to resolve:</Text>
            <Radio.Group
              value={policyCollisionChoice}
              onChange={(e) => setPolicyCollisionChoice(e.target.value)}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <Radio value="combine">
                Create a combined rule with both sets of conditions, then review before saving
              </Radio>
              <Radio value="rank-this">
                Rank manually — this policy wins over “{policyCollision.name}”
              </Radio>
              <Radio value="rank-existing">
                Rank manually — “{policyCollision.name}” wins over this policy
              </Radio>
            </Radio.Group>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default MasterDataPage
