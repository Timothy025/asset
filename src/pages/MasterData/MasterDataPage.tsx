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
  Popconfirm,
  Space,
  Tooltip,
  Typography,
  Popover,
  Radio,
  Checkbox
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faPlus, faSearch, faEdit, faTrash, faFilter, faFlag } from '@fortawesome/free-solid-svg-icons';
import { colors } from '../../styles/theme'
import dayjs from 'dayjs'
import './MasterDataPage.css'

const { TextArea } = Input
const { Text } = Typography

// ProjectStage type definition
export type ProjectStage =
  | 'executive-project'
  | 'permitting'
  | 'installation-planning'
  | 'in-installation'
  | 'operational'

// MilestoneTemplateMilestone interface (matching Project Detail structure)
export interface MilestoneTemplateMilestone {
  id: string
  name: string
  description?: string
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
interface Supplier {
  key: string
  supplierId: string
  supplierName: string
  contactPerson: string
  email: string
  phone: string
  mainAddress: string
  area: string
  city: string
  state: string
  country: string
  gstNumber: string
  status: 'Active' | 'Inactive' | 'Suspended'
  rating: number
  lastOrderDate: string
  totalOrders: number
  paymentTerms: string
  notes?: string
}

interface SparePart {
  key: string
  partNumberSeries: string
  partName: string
  category: string
  supplier: string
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
  templateType: 'Installation' | 'Service' | 'Preventive'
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

const MasterDataPage: React.FC = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<string>('templates')
  const [searchValue, setSearchValue] = useState<string>('')
  const [isAddSupplierModalOpen, setIsAddSupplierModalOpen] = useState(false)
  const [isAddSpareModalOpen, setIsAddSpareModalOpen] = useState(false)
  const [isAddTemplateModalOpen, setIsAddTemplateModalOpen] = useState(false)
  const [isMilestoneTemplateModalOpen, setIsMilestoneTemplateModalOpen] = useState(false)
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

  const [isAddKpiModalOpen, setIsAddKpiModalOpen] = useState(false)
  const [editingKpi, setEditingKpi] = useState<{ key: string; name: string; startMilestoneId?: string; endMilestoneId?: string } | null>(null)
  const [kpiNameInput, setKpiNameInput] = useState('')
  const [selectedStartMilestoneId, setSelectedStartMilestoneId] = useState<string | undefined>(undefined)
  const [selectedEndMilestoneId, setSelectedEndMilestoneId] = useState<string | undefined>(undefined)
  const [addSupplierForm] = Form.useForm()
  const [addSpareForm] = Form.useForm()
  const [addTemplateForm] = Form.useForm()
  const [milestoneTemplateForm] = Form.useForm()
  const [editingMilestoneTemplate, setEditingMilestoneTemplate] = useState<MilestoneTemplate | null>(null)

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
  const [templateTypeFilter, setTemplateTypeFilter] = useState<string[]>([])
  const [createdByFilter, setCreatedByFilter] = useState<string[]>([])

  // Stage labels and order (matching Project Detail)
  const stageLabels: Record<ProjectStage, string> = {
    'executive-project': 'Executive Project',
    'permitting': 'Permitting',
    'installation-planning': 'Installation Planning',
    'in-installation': 'In Installation',
    'operational': 'Operational'
  }

  const stageOrder: ProjectStage[] = [
    'executive-project',
    'permitting',
    'installation-planning',
    'in-installation',
    'operational'
  ]

  // Mock stages for checklist selection (similar to MilestoneTemplateModal)
  const mockStages = [
    {
      key: 'executive-project' as ProjectStage,
      label: 'Executive Project',
      subStages: [
        { id: 'substage_executive-charter', title: 'Project Charter Development' }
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
      key: 'in-installation' as ProjectStage,
      label: 'In Installation',
      subStages: [
        { id: 'substage_installation-field', title: 'Field Installation Checklist' }
      ]
    },
    {
      key: 'operational' as ProjectStage,
      label: 'Operational',
      subStages: [
        { id: 'substage_operational-handover', title: 'Handover & Go-Live' }
      ]
    }
  ]

  // Handle template type filter toggle
  const handleTemplateTypeToggle = (type: string) => {
    setTemplateTypeFilter(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    )
  }

  // Handle created by filter toggle
  const handleCreatedByToggle = (createdBy: string) => {
    setCreatedByFilter(prev =>
      prev.includes(createdBy)
        ? prev.filter(c => c !== createdBy)
        : [...prev, createdBy]
    )
  }

  // Series generation states
  const [sequenceNumber, setSequenceNumber] = useState<number>(1)

  const [milestoneTemplates, setMilestoneTemplates] = useState<MilestoneTemplate[]>([
    {
      id: 'mt-1',
      name: 'Standard Installation Milestones',
      milestones: [
        {
          id: 'mt-1-m1',
          name: 'Project Start',
          dateType: 'start-date',
          startDateSource: 'planned',
          offsetDirection: 'after',
          offsetDays: 0,
          linkedStageKeys: ['executive-project'],
          linkedSubStageIds: ['substage_executive-charter']
        },
        {
          id: 'mt-1-m2',
          name: 'Permits approved',
          dateType: 'signature-date',
          offsetDirection: 'before',
          offsetDays: 5,
          linkedStageKeys: ['permitting'],
          linkedSubStageIds: ['substage_permitting-main']
        },
        {
          id: 'mt-1-m3',
          name: 'Installation completed',
          dateType: 'checklist-start-date',
          linkedStageKeys: ['in-installation'],
          linkedSubStageIds: ['substage_installation-field']
        },
        {
          id: 'mt-1-m4',
          name: 'Go-live',
          dateType: 'checklist-start-date',
          linkedStageKeys: ['operational'],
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
          dateType: 'start-date',
          startDateSource: 'planned',
          offsetDirection: 'after',
          offsetDays: 2,
          linkedStageKeys: ['executive-project']
        },
        {
          id: 'mt-2-m2',
          name: 'Charger installed',
          dateType: 'checklist-start-date',
          linkedStageKeys: ['in-installation'],
          linkedSubStageIds: ['substage_installation-field']
        },
        {
          id: 'mt-2-m3',
          name: 'Commissioning completed',
          dateType: 'checklist-start-date',
          linkedStageKeys: ['operational'],
          linkedSubStageIds: ['substage_operational-handover']
        }
      ],
      linkedProjectCount: 0
    }
  ])

  // Mock data
  const suppliersData: Supplier[] = [
    {
      key: '1',
      supplierId: 'SUP001',
      supplierName: 'TechCorp Solutions',
      contactPerson: 'John Smith',
      email: 'john@techcorp.com',
      phone: '+1-555-0123',
      mainAddress: '123 Tech Street',
      area: 'Downtown',
      city: 'San Francisco',
      state: 'California',
      country: 'USA',
      gstNumber: '22ABCDE1234F1Z5',
      status: 'Active',
      rating: 4.5,
      lastOrderDate: '2024-01-15',
      totalOrders: 25,
      paymentTerms: 'Net 30',
      notes: 'Reliable supplier for electronic components'
    },
    {
      key: '2',
      supplierId: 'SUP002',
      supplierName: 'Global Parts Ltd',
      contactPerson: 'Sarah Johnson',
      email: 'sarah@globalparts.com',
      phone: '+1-555-0456',
      mainAddress: '456 Industrial Ave',
      area: 'Industrial District',
      city: 'Chicago',
      state: 'Illinois',
      country: 'USA',
      gstNumber: '22FGHIJ5678K2L6',
      status: 'Active',
      rating: 4.2,
      lastOrderDate: '2024-01-10',
      totalOrders: 18,
      paymentTerms: 'Net 15',
      notes: 'Specializes in mechanical components'
    },
    {
      key: '3',
      supplierId: 'SUP003',
      supplierName: 'ElectroMax Inc',
      contactPerson: 'Mike Chen',
      email: 'mike@electromax.com',
      phone: '+1-555-0789',
      mainAddress: '789 Electric Blvd',
      area: 'Tech Hub',
      city: 'Austin',
      state: 'Texas',
      country: 'USA',
      gstNumber: '22MNOPQ9012R3S7',
      status: 'Inactive',
      rating: 3.8,
      lastOrderDate: '2023-12-20',
      totalOrders: 12,
      paymentTerms: 'COD',
      notes: 'Temporarily suspended due to quality issues'
    }
  ]

  const sparePartsData: SparePart[] = [
    {
      key: '1',
      partNumberSeries: 'CBL-SERIES-A',
      partName: 'Charging Cable Type 2',
      category: 'Cables',
      supplier: 'TechCorp Solutions',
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
      supplier: 'Global Parts Ltd',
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
      supplier: 'TechCorp Solutions',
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
      supplier: 'Global Parts Ltd',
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
      supplier: 'ElectroMax Inc',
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
      supplier: 'ABB Ltd',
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
      supplier: 'Tesla Energy',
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
      supplier: 'ChargePoint Technologies',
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
      supplier: 'Siemens',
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
      supplier: 'Delta Electronics',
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
      supplier: 'Thermal Solutions Inc',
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
      supplier: 'Schneider Electric',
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
      supplier: 'Phoenix Contact',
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
      supplier: 'Landis+Gyr',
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
      supplier: 'Rittal',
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
      supplier: 'Phoenix Contact',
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
  ]

  const templatesData: Template[] = [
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
      templateType: 'Service',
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
      templateType: 'Service',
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
      templateType: 'Preventive',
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
      templateType: 'Service',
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
      templateType: 'Preventive',
      noOfChecklistGroups: 9,
      status: 'Active',
      createdDate: '2024-02-03',
      lastModified: '2024-02-03',
      createdBy: 'Mike Wilson'
    }
  ]

  // Get unique created by values
  const uniqueCreatedByValues = useMemo(() => {
    const unique = new Set(templatesData.map(t => t.createdBy))
    return Array.from(unique).sort()
  }, [templatesData])

  const buildMockTemplateData = (template: Template) => {
    // Mock project template with all 5 stages used in Draft Project
    const baseStages = [
      // Executive Project
      {
        id: 'stage_executive-project',
        stageKey: 'executive-project',
        stageLabel: 'Executive Project',
        dateRange: null,
        subStages: [
          {
            id: 'substage_executive-charter',
            title: 'Project Charter Development',
            assignees: [],
            dateRange: null,
            items: [
              {
                id: 'item_ep_1',
                description: 'Create comprehensive project charter with scope, timeline, and budget',
                dataType: 'text',
                required: true
              },
              {
                id: 'item_ep_2',
                description: 'Identify and analyze all project stakeholders',
                dataType: 'text',
                required: true
              },
              {
                id: 'item_ep_3',
                description: 'Conduct comprehensive risk assessment and mitigation planning',
                dataType: 'text',
                required: false
              },
              {
                id: 'item_ep_4',
                description: 'Define project success criteria and acceptance metrics',
                dataType: 'text',
                required: false
              },
              {
                id: 'item_ep_5',
                description: 'Document key project assumptions and dependencies',
                dataType: 'textarea',
                required: false
              },
              {
                id: 'item_ep_6',
                description: 'Capture sign-off from executive sponsor',
                dataType: 'checkbox',
                required: true,
                options: ['Signed', 'Pending']
              }
            ]
          }
        ]
      },
      // Permitting
      {
        id: 'stage_permitting',
        stageKey: 'permitting',
        stageLabel: 'Permitting',
        dateRange: null,
        subStages: [
          {
            id: 'substage_permitting-main',
            title: 'Permits & Approvals',
            assignees: [],
            dateRange: null,
            items: [
              {
                id: 'item_perm_1',
                description: 'Submit permit applications to all required authorities',
                dataType: 'text',
                required: true
              },
              {
                id: 'item_perm_2',
                description: 'Track approval status for all open permits',
                dataType: 'checkbox',
                required: true,
                options: ['Received', 'Pending', 'Rejected']
              },
              {
                id: 'item_perm_3',
                description: 'Upload signed permit documents',
                dataType: 'image',
                required: false
              },
              {
                id: 'item_perm_4',
                description: 'Record planned permit signature date',
                dataType: 'date',
                required: false
              },
              {
                id: 'item_perm_5',
                description: 'Capture comments from permitting authorities',
                dataType: 'textarea',
                required: false
              }
            ]
          }
        ]
      },
      // Installation Planning
      {
        id: 'stage_installation-planning',
        stageKey: 'installation-planning',
        stageLabel: 'Installation Planning',
        dateRange: null,
        subStages: [
          {
            id: 'substage_planning-schedule',
            title: 'Installation Schedule & Resources',
            assignees: [],
            dateRange: null,
            items: [
              {
                id: 'item_pl_1',
                description: 'Define installation start and end dates',
                dataType: 'date',
                required: true
              },
              {
                id: 'item_pl_2',
                description: 'Assign installation team and site supervisor',
                dataType: 'text',
                required: true
              },
              {
                id: 'item_pl_3',
                description: 'Confirm material delivery dates and logistics',
                dataType: 'text',
                required: false
              },
              {
                id: 'item_pl_4',
                description: 'Estimate total on-site working hours',
                dataType: 'number',
                required: false
              },
              {
                id: 'item_pl_5',
                description: 'List required tools and special equipment',
                dataType: 'textarea',
                required: false
              }
            ]
          }
        ]
      },
      // In Installation
      {
        id: 'stage_in-installation',
        stageKey: 'in-installation',
        stageLabel: 'In Installation',
        dateRange: null,
        subStages: [
          {
            id: 'substage_installation-field',
            title: 'Field Installation Checklist',
            assignees: [],
            dateRange: null,
            items: [
              {
                id: 'item_inst_1',
                description: 'Verify foundation and civil works completed as per drawing',
                dataType: 'checkbox',
                required: true,
                options: ['OK', 'Issue found']
              },
              {
                id: 'item_inst_2',
                description: 'Confirm electrical connections and earthing completed',
                dataType: 'checkbox',
                required: true,
                options: ['OK', 'Issue found']
              },
              {
                id: 'item_inst_3',
                description: 'Capture installation photographs',
                dataType: 'image',
                required: false
              },
              {
                id: 'item_inst_4',
                description: 'Record serial numbers of installed chargers',
                dataType: 'textarea',
                required: false
              },
              {
                id: 'item_inst_5',
                description: 'Check site safety signage and markings',
                dataType: 'checkbox',
                required: false,
                options: ['OK', 'Missing']
              }
            ]
          }
        ]
      },
      // Operational
      {
        id: 'stage_operational',
        stageKey: 'operational',
        stageLabel: 'Operational',
        dateRange: null,
        subStages: [
          {
            id: 'substage_operational-handover',
            title: 'Handover & Go-Live',
            assignees: [],
            dateRange: null,
            items: [
              {
                id: 'item_op_1',
                description: 'Perform final functional testing and validation',
                dataType: 'checkbox',
                required: true,
                options: ['Passed', 'Failed']
              },
              {
                id: 'item_op_2',
                description: 'Conduct client training session',
                dataType: 'text',
                required: false
              },
              {
                id: 'item_op_3',
                description: 'Confirm handover sign-off from client',
                dataType: 'checkbox',
                required: true,
                options: ['Signed', 'Pending']
              },
              {
                id: 'item_op_4',
                description: 'Capture Go-Live date',
                dataType: 'date',
                required: true
              }
            ]
          }
        ]
      }
    ]

    const baseMilestones = [
      {
        id: 'ms-1',
        name: 'Project Start',
        dateType: 'start-date',
        startDateSource: 'planned',
        offsetDirection: 'after',
        offsetDays: 0,
        linkedStageKeys: ['executive-project'],
        linkedChecklistItemIds: ['substage_executive-charter']
      },
      {
        id: 'ms-2',
        name: 'Permits approved',
        dateType: 'signature-date',
        offsetDirection: 'before',
        offsetDays: 5,
        linkedStageKeys: ['permitting'],
        linkedChecklistItemIds: ['substage_permitting-main']
      },
      {
        id: 'ms-3',
        name: 'Installation completed',
        dateType: 'checklist-start-date',
        linkedStageKeys: ['in-installation'],
        linkedChecklistItemIds: ['substage_installation-field']
      },
      {
        id: 'ms-4',
        name: 'Go-live',
        dateType: 'checklist-start-date',
        linkedStageKeys: ['operational'],
        linkedChecklistItemIds: ['substage_operational-handover']
      }
    ]

    return {
      templateId: template.templateId,
      templateTitle: template.templateTitle,
      templateType: template.templateType,
      stages: baseStages,
      milestones: baseMilestones
    }
  }

  // Filtered data
  const filteredSuppliers = useMemo(() => {
    if (!searchValue) return suppliersData
    return suppliersData.filter(supplier =>
      supplier.supplierName.toLowerCase().includes(searchValue.toLowerCase()) ||
      supplier.contactPerson.toLowerCase().includes(searchValue.toLowerCase()) ||
      supplier.email.toLowerCase().includes(searchValue.toLowerCase()) ||
      supplier.city.toLowerCase().includes(searchValue.toLowerCase()) ||
      supplier.gstNumber.toLowerCase().includes(searchValue.toLowerCase())
    )
  }, [searchValue, suppliersData])

  const filteredSpareParts = useMemo(() => {
    let filtered = sparePartsData

    // Apply search filter
    if (searchValue) {
      filtered = filtered.filter(part =>
        part.partName.toLowerCase().includes(searchValue.toLowerCase()) ||
        part.category.toLowerCase().includes(searchValue.toLowerCase()) ||
        part.supplier.toLowerCase().includes(searchValue.toLowerCase()) ||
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

    // Apply template type filter
    if (templateTypeFilter.length > 0) {
      filtered = filtered.filter(template => templateTypeFilter.includes(template.templateType))
    }

    // Apply created by filter
    if (createdByFilter.length > 0) {
      filtered = filtered.filter(template => createdByFilter.includes(template.createdBy))
    }

    return filtered
  }, [searchValue, templateTypeFilter, createdByFilter, templatesData])

  const filteredMilestoneTemplates = useMemo(() => {
    if (!searchValue) return milestoneTemplates
    return milestoneTemplates.filter(template =>
      template.name.toLowerCase().includes(searchValue.toLowerCase())
    )
  }, [searchValue, milestoneTemplates])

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
            <FontAwesomeIcon icon={faFilter}
              style={{
                color: categoryFilter ? '#1890ff' : '#999',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            />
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
            <FontAwesomeIcon icon={faFilter}
              style={{
                color: skuFilter ? '#1890ff' : '#999',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            />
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
              icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#E23151' }} />}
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

  // Supplier columns
  const supplierColumns: ColumnsType<Supplier> = [
    {
      title: 'Supplier Name',
      dataIndex: 'supplierName',
      key: 'supplierName',
      sorter: (a, b) => a.supplierName.localeCompare(b.supplierName),
      render: (text: string, record: Supplier) => (
        <div>
          <div style={{ fontWeight: 500 }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.contactPerson}</div>
        </div>
      )
    },
    {
      title: 'Contact',
      dataIndex: 'email',
      key: 'email',
      render: (text: string, record: Supplier) => (
        <div>
          <div style={{ fontSize: '13px' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.phone}</div>
        </div>
      )
    },
    {
      title: 'Location',
      dataIndex: 'city',
      key: 'city',
      render: (text: string, record: Supplier) => (
        <div>
          <div style={{ fontSize: '13px' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.country}</div>
        </div>
      )
    },
    {
      title: 'GST Number',
      dataIndex: 'gstNumber',
      key: 'gstNumber',
      sorter: (a, b) => a.gstNumber.localeCompare(b.gstNumber),
      render: (text: string) => (
        <div style={{ fontSize: '13px', fontFamily: 'monospace' }}>{text || '-'}</div>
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
              icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#E23151' }} />}
              size="small"
            />
          </Tooltip>
          <Popconfirm
            title="Delete this supplier?"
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
      title: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>Template Type</span>
          <Popover
            content={
              <div style={{ width: 150 }}>
                <div style={{ padding: '4px 0' }}>
                  <div
                    style={{
                      padding: '6px 12px',
                      cursor: 'pointer',
                      backgroundColor: templateTypeFilter.includes('Installation') ? '#e6f7ff' : 'transparent',
                      color: templateTypeFilter.includes('Installation') ? '#1890ff' : '#262626',
                      borderRadius: '4px',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                    onClick={() => handleTemplateTypeToggle('Installation')}
                  >
                    <span style={{
                      width: '12px',
                      height: '12px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '2px',
                      backgroundColor: templateTypeFilter.includes('Installation') ? '#1890ff' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '8px',
                      color: 'white'
                    }}>
                      {templateTypeFilter.includes('Installation') && '✓'}
                    </span>
                    Installation
                  </div>
                  <div
                    style={{
                      padding: '6px 12px',
                      cursor: 'pointer',
                      backgroundColor: templateTypeFilter.includes('Service') ? '#e6f7ff' : 'transparent',
                      color: templateTypeFilter.includes('Service') ? '#1890ff' : '#262626',
                      borderRadius: '4px',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                    onClick={() => handleTemplateTypeToggle('Service')}
                  >
                    <span style={{
                      width: '12px',
                      height: '12px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '2px',
                      backgroundColor: templateTypeFilter.includes('Service') ? '#1890ff' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '8px',
                      color: 'white'
                    }}>
                      {templateTypeFilter.includes('Service') && '✓'}
                    </span>
                    Service
                  </div>
                  <div
                    style={{
                      padding: '6px 12px',
                      cursor: 'pointer',
                      backgroundColor: templateTypeFilter.includes('Preventive') ? '#e6f7ff' : 'transparent',
                      color: templateTypeFilter.includes('Preventive') ? '#1890ff' : '#262626',
                      borderRadius: '4px',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                    onClick={() => handleTemplateTypeToggle('Preventive')}
                  >
                    <span style={{
                      width: '12px',
                      height: '12px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '2px',
                      backgroundColor: templateTypeFilter.includes('Preventive') ? '#1890ff' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '8px',
                      color: 'white'
                    }}>
                      {templateTypeFilter.includes('Preventive') && '✓'}
                    </span>
                    Preventive
                  </div>
                  {templateTypeFilter.length > 0 && (
                    <div
                      style={{
                        padding: '6px 12px',
                        cursor: 'pointer',
                        color: '#ff4d4f',
                        fontSize: '12px',
                        borderTop: '1px solid #f0f0f0',
                        marginTop: '4px'
                      }}
                      onClick={() => setTemplateTypeFilter([])}
                    >
                      Clear All Filters
                    </div>
                  )}
                </div>
              </div>
            }
            title="Filter by Template Type"
            trigger="click"
            placement="bottomRight"
          >
            <FontAwesomeIcon icon={faFilter}
              style={{
                color: templateTypeFilter.length > 0 ? '#1890ff' : '#999',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            />
          </Popover>
        </div>
      ),
      dataIndex: 'templateType',
      key: 'templateType',
      sorter: (a, b) => a.templateType.localeCompare(b.templateType),
      render: (type: string) => {
        const colors = {
          'Installation': 'blue',
          'Service': 'green',
          'Preventive': 'orange'
        }
        return <Tag color={colors[type as keyof typeof colors]}>{type}</Tag>
      }
    },
    {
      title: 'No of Checklist group',
      dataIndex: 'noOfChecklistGroups',
      key: 'noOfChecklistGroups',
      sorter: (a, b) => a.noOfChecklistGroups - b.noOfChecklistGroups,
      align: 'center' as const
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
                        backgroundColor: createdByFilter.includes(createdBy) ? '#e6f7ff' : 'transparent',
                        color: createdByFilter.includes(createdBy) ? '#1890ff' : '#262626',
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
                        backgroundColor: createdByFilter.includes(createdBy) ? '#1890ff' : 'transparent',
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
            <FontAwesomeIcon icon={faFilter}
              style={{
                color: createdByFilter.length > 0 ? '#1890ff' : '#999',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            />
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
      render: (date: string) => dayjs(date).format('DD MMM YYYY')
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record: Template) => (
        <Space size="small">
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
          <Tooltip title="Edit Template">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} />}
              size="small"
              onClick={(e) => {
                e.stopPropagation()
                console.log('Edit template:', record.templateId)
                navigate('/template-builder', {
                  state: {
                    templateData: buildMockTemplateData(record),
                    isEditMode: true
                  }
                })
              }}
            />
          </Tooltip>
        </Space>
      )
    }
  ]

  const milestoneTemplateColumns: ColumnsType<MilestoneTemplate> = [
    {
      title: 'Template Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => (
        <div style={{ fontWeight: 500, color: '#262626' }}>{text}</div>
      )
    },
    {
      title: 'Milestones',
      key: 'milestonesCount',
      render: (_, record) => (
        <span>{record.milestones.length}</span>
      )
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => {
        const canDelete = record.linkedProjectCount === 0

        return (
          <Space size="small">
            <Tooltip title="Edit Milestone Template">
              <Button
                type="text"
                icon={<FontAwesomeIcon icon={faEdit} />}
                size="small"
                onClick={() => {
                  setEditingMilestoneTemplate(record)
                  setIsMilestoneTemplateModalOpen(true)
                }}
              />
            </Tooltip>
            <Tooltip
              title={
                canDelete
                  ? 'Delete Milestone Template'
                  : 'This milestone template is already linked to a project and cannot be deleted.'
              }
            >
              <span>
                <Popconfirm
                  title="Are you sure you want to delete this milestone template?"
                  disabled={!canDelete}
                  okText="Yes"
                  cancelText="No"
                  onConfirm={() => {
                    setMilestoneTemplates(prev =>
                      prev.filter(t => t.id !== record.id)
                    )
                    message.success('Milestone template deleted successfully.')
                  }}
                >
                  <Button
                    type="text"
                    danger
                    icon={<FontAwesomeIcon icon={faTrash} />}
                    size="small"
                    disabled={!canDelete}
                  />
                </Popconfirm>
              </span>
            </Tooltip>
          </Space>
        )
      }
    }
  ]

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
        <Text style={{ fontWeight: 500, color: '#262626', fontSize: '13px' }}>
          {record.name}
        </Text>
      )
    },
    {
      title: 'Description',
      key: 'description',
      render: (_: any, record: MilestoneTemplateMilestone) => (
        <Text style={{ color: '#262626', fontSize: '13px' }}>
          {record.description || '-'}
        </Text>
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
              icon={<FontAwesomeIcon icon={faEdit} />}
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

  const handleAddSupplier = (values: any) => {
    console.log('Add supplier:', values)
    message.success('Supplier added successfully')
    setIsAddSupplierModalOpen(false)
    addSupplierForm.resetFields()
  }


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
    console.log('Add template:', values)
    message.success('Template created successfully.')
    setIsAddTemplateModalOpen(false)
    addTemplateForm.resetFields()
    // Redirect to the Template Builder page with template data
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

    if (!standaloneMilestoneTemplateId) {
      message.warning('Please select a template')
      return
    }

    const newMilestone: MilestoneTemplateMilestone = {
      id: `mt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: name,
      description: standaloneMilestoneDescription.trim() || undefined,
      dateType: 'signature-date',
      startDateSource: 'actual'
    }

    // Add milestone to the selected template
    setMilestoneTemplates(prev =>
      prev.map(template => {
        if (template.id === standaloneMilestoneTemplateId) {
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
    setStandaloneMilestoneTemplateId(milestoneTemplates.length > 0 ? milestoneTemplates[0].id : null)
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

  // Function to generate series number from prefix and sequence
  const generateSeriesFromPrefixAndSequence = (prefix: string, sequence: number) => {
    if (!prefix.trim()) return ''
    return `${prefix.trim()}-${sequence.toString().padStart(3, '0')}`
  }

  const getAddButtonText = () => {
    if (activeTab === 'suppliers') return 'Add Supplier'
    if (activeTab === 'templates') return 'Add Template'
    if (activeTab === 'milestone-templates') return 'Add Milestone Template'
    if (activeTab === 'milestone') return 'Add Milestone'
    if (activeTab === 'kpi') return 'Add KPI'
    return 'Add Spare Part'
  }

  const handleAddClick = () => {
    if (activeTab === 'suppliers') {
      setIsAddSupplierModalOpen(true)
    } else if (activeTab === 'templates') {
      setIsAddTemplateModalOpen(true)
    } else if (activeTab === 'milestone-templates') {
      setEditingMilestoneTemplate(null)
      setIsMilestoneTemplateModalOpen(true)
    } else if (activeTab === 'milestone') {
      setStandaloneMilestoneName('')
      setStandaloneMilestoneDescription('')
      setStandaloneMilestoneTemplateId(milestoneTemplates.length > 0 ? milestoneTemplates[0].id : null)
      setIsStandaloneAddMilestoneModalVisible(true)
    } else if (activeTab === 'kpi') {
      setEditingKpi(null)
      setKpiNameInput('')
      setSelectedStartMilestoneId(undefined)
      setSelectedEndMilestoneId(undefined)
      setIsAddKpiModalOpen(true)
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

  // Clear all filters
  const clearAllFilters = () => {
    setSearchValue('')
    setCategoryFilter('')
    setSkuFilter('')
  }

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
            <Input
              placeholder="Search master data..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              style={{ width: 400 }}
              size="middle"
              prefix={<FontAwesomeIcon icon={faSearch} style={{ color: '#999' }} />}
              allowClear
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <Button
              type="primary"
              icon={<FontAwesomeIcon icon={faPlus} />}
              onClick={handleAddClick}
              style={{
                backgroundColor: activeTab === 'milestone' ? '#E23151' : colors.primary.main,
                borderColor: activeTab === 'milestone' ? '#E23151' : colors.primary.main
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
                      navigate('/template-builder', {
                        state: {
                          templateData: buildMockTemplateData(record),
                          // Open in preview mode first; user can click "Edit Template" to switch
                          isEditMode: false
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
              key: 'suppliers',
              label: 'Suppliers',
              children: (
                <Table
                  columns={supplierColumns}
                  dataSource={filteredSuppliers}
                  rowKey="key"
                  pagination={{
                    total: filteredSuppliers.length,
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
                              icon={<FontAwesomeIcon icon={faEdit} />}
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

      {/* Add Supplier Modal */}
      <Modal
        title="Add Supplier"
        open={isAddSupplierModalOpen}
        onCancel={() => {
          setIsAddSupplierModalOpen(false)
          addSupplierForm.resetFields()
        }}
        footer={null}
        width={800}
        destroyOnClose
      >
        <Form
          form={addSupplierForm}
          layout="vertical"
          onFinish={handleAddSupplier}
          style={{ marginTop: 16 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '8px' }}>
            <Form.Item
              name="supplierName"
              label="Supplier Name"
              rules={[{ required: true, message: 'Please enter supplier name' }]}
              style={{ marginBottom: '8px' }}
            >
              <Input placeholder="Enter supplier name" />
            </Form.Item>

            <Form.Item
              name="contactPerson"
              label="Contact Person"
              rules={[{ required: true, message: 'Please enter contact person' }]}
              style={{ marginBottom: '8px' }}
            >
              <Input placeholder="Enter contact person name" />
            </Form.Item>

            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: 'Please enter email' },
                { type: 'email', message: 'Please enter valid email' }
              ]}
              style={{ marginBottom: '8px' }}
            >
              <Input placeholder="Enter email address" />
            </Form.Item>

            <Form.Item
              name="phone"
              label="Phone"
              rules={[{ required: true, message: 'Please enter phone number' }]}
              style={{ marginBottom: '8px' }}
            >
              <Input placeholder="Enter phone number" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item
              name="mainAddress"
              label="Address"
              rules={[{ required: true, message: 'Please enter address' }]}
            >
              <Input placeholder="Enter address" />
            </Form.Item>

            <Form.Item
              name="area"
              label="Area"
              rules={[{ required: true, message: 'Please enter area' }]}
            >
              <Input placeholder="Area" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item
              name="city"
              label="City"
              rules={[{ required: true, message: 'Please enter city' }]}
            >
              <Input placeholder="City" />
            </Form.Item>

            <Form.Item
              name="state"
              label="State"
              rules={[{ required: true, message: 'Please enter state' }]}
            >
              <Input placeholder="State" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item
              name="country"
              label="Country"
              rules={[{ required: true, message: 'Please enter country' }]}
            >
              <Input placeholder="Country" />
            </Form.Item>

            <Form.Item
              name="gstNumber"
              label="GST Number"
              rules={[
                {
                  pattern: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
                  message: 'Please enter valid GST number format (e.g., 22ABCDE1234F1Z5)'
                }
              ]}
            >
              <Input placeholder="Enter GST number" />
            </Form.Item>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button onClick={() => {
              setIsAddSupplierModalOpen(false)
              addSupplierForm.resetFields()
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
              Add Supplier
            </Button>
          </div>
        </Form>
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
        destroyOnClose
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
        destroyOnClose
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
              <Select.Option value="Service">Service</Select.Option>
              <Select.Option value="Preventive">Preventive</Select.Option>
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
        destroyOnClose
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
                        icon={<FontAwesomeIcon icon={faEdit} />}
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
        destroyOnClose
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
        destroyOnClose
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
        destroyOnClose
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
        destroyOnClose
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
        destroyOnClose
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
                  <div>
                    <div style={{ fontWeight: 500 }}>{milestone.name}</div>
                    {milestone.templateName && (
                      <div style={{ fontSize: '11px', color: '#8c8c8c', marginTop: 2 }}>
                        From: {milestone.templateName}
                      </div>
                    )}
                  </div>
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
                  <div>
                    <div style={{ fontWeight: 500 }}>{milestone.name}</div>
                    {milestone.templateName && (
                      <div style={{ fontSize: '11px', color: '#8c8c8c', marginTop: 2 }}>
                        From: {milestone.templateName}
                      </div>
                    )}
                  </div>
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
        destroyOnClose
      >
        <div style={{ marginTop: 16 }}>
          <div style={{ marginBottom: 16 }}>
            <Typography.Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              Template <span style={{ color: '#ff4d4f' }}>*</span>
            </Typography.Text>
            <Select
              value={standaloneMilestoneTemplateId}
              onChange={(value) => setStandaloneMilestoneTemplateId(value)}
              style={{ width: '100%' }}
              placeholder="Select a template"
              size="large"
            >
              {milestoneTemplates.map(template => (
                <Select.Option key={template.id} value={template.id}>
                  {template.name}
                </Select.Option>
              ))}
            </Select>
            {milestoneTemplates.length === 0 && (
              <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 8 }}>
                No templates available. Please create a milestone template first.
              </Text>
            )}
          </div>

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
    </div>
  )
}

export default MasterDataPage
