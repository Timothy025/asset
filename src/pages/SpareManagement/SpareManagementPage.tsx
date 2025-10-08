import React, { useState, useEffect, useMemo } from 'react'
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
  DatePicker, 
  Typography,
  Badge,
  Form,
  Checkbox,
  Tooltip,
  Radio,
  Tabs
} from 'antd'
import type { SortOrder, Key } from 'antd/es/table/interface'
import {
  HomeOutlined,
  DownloadOutlined,
  SettingOutlined,
  WarningOutlined,
  PlusOutlined,
  EyeOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SearchOutlined,
  MoreOutlined,
  EditOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import './SpareManagementPage.css'

import { primaryButtonStyle } from '../../styles/theme'

const { Title, Text } = Typography
const { RangePicker } = DatePicker

interface SparePart {
  key: string
  partNumber: string
  partName: string
  category: string
  supplier: string
  currentStock: number
  minStock: number
  maxStock: number
  unitCost: number
  totalValue: number
  location: string
  status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Maintenance Required' | 'In Transit' | 'Allocated' | 'Installed' | 'Damaged'
  lastUpdated: string
  nextDelivery?: string
  criticality: 'High' | 'Medium' | 'Low'
  compatibleChargers: string[]
  batch: string
  movementHistory: MovementRecord[]
  currentLocation: LocationInfo
  allocatedTo?: string
  installationDate?: string
  replacementDate?: string
  replacedBy?: string
  reason?: string
}

interface MovementRecord {
  id: string
  timestamp: string
  fromLocation: string
  toLocation: string
  reason: 'Received' | 'Moved' | 'Allocated' | 'Installed' | 'Replaced' | 'Returned' | 'Maintenance'
  quantity: number
  operator: string
  notes?: string
}

interface LocationInfo {
  zone: string
  shelf: string
  bin: string
  status: 'Available' | 'Occupied' | 'Reserved' | 'Maintenance'
  lastScanned: string
}

function SpareManagementPage() {
  const navigate = useNavigate()
  const [searchValue, setSearchValue] = useState('')
  const [tableFilters, setTableFilters] = useState<{
    category?: string | string[]
    supplier?: string | string[]
    status?: string | string[]
    criticality?: string | string[]
  }>({})

  // Modal states
  const [isAddSpareModalOpen, setIsAddSpareModalOpen] = useState(false)
  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false)
  const [isReplaceModalOpen, setIsReplaceModalOpen] = useState(false)
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [addSpareForm] = Form.useForm()
  const [moveForm] = Form.useForm()
  const [replaceForm] = Form.useForm()
  const [editForm] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedPart, setSelectedPart] = useState<SparePart | null>(null)
  const [moveReason, setMoveReason] = useState<string>('')
  const [showDamageWarning, setShowDamageWarning] = useState(false)
  
  // Add spare part modal states
  const [itemsList, setItemsList] = useState<any[]>([])
  const [editingItem, setEditingItem] = useState<any>(null)
  const [isEditingItem, setIsEditingItem] = useState(false)
  const [isAddingNewItem, setIsAddingNewItem] = useState(false)
  
  // Edit item modal states
  const [isEditItemModalOpen, setIsEditItemModalOpen] = useState(false)
  const [selectedItemForEdit, setSelectedItemForEdit] = useState<any>(null)
  const [editItemForm] = Form.useForm()

  // Tab state
  const [activeTab, setActiveTab] = useState('active')

  // Watch charger type in Assign Part modal to toggle fields
  const chargerType = Form.useWatch('chargerType', moveForm)

  // Auto-sequencing for item numbers
  const generateItemNumber = (index: number) => {
    const baseNumber = 1000 + index
    return `ITM${String(baseNumber).padStart(4, '0')}`
  }

  // Add item to list
  const addItemToList = (itemData: any) => {
    console.log('Adding item to list:', itemData) // Debug log
    const newItem = {
      ...itemData,
      id: Date.now().toString(),
      itemNumber: generateItemNumber(itemsList.length),
      key: Date.now().toString()
    }
    setItemsList([...itemsList, newItem])
    addSpareForm.resetFields(['category', 'itemName', 'minQuantity', 'totalQuantity', 'sizeValue', 'sizeUnit', 'warrantyExpiry'])
    message.success('Item added successfully!')
  }

  // Edit item in list
  const editItemInList = (itemData: any) => {
    console.log('Editing item in list:', itemData) // Debug log
    const updatedItems = itemsList.map(item => 
      item.id === editingItem.id ? { ...item, ...itemData } : item
    )
    setItemsList(updatedItems)
    setEditingItem(null)
    setIsEditingItem(false)
    addSpareForm.resetFields(['category', 'itemName', 'minQuantity', 'totalQuantity', 'sizeValue', 'sizeUnit', 'warrantyExpiry'])
    message.success('Item updated successfully!')
  }

  // Remove item from list
  const removeItemFromList = (itemId: string) => {
    setItemsList(itemsList.filter(item => item.id !== itemId))
    message.success('Item removed successfully!')
  }

  // Open edit item modal
  const openEditItemModal = (item: any) => {
    setSelectedItemForEdit(item)
    setIsEditItemModalOpen(true)
    editItemForm.setFieldsValue({
      itemNumber: item.itemNumber,
      category: item.category,
      itemName: item.itemName,
      minQuantity: item.minQuantity,
      totalQuantity: item.totalQuantity,
      sizeValue: item.sizeValue,
      sizeUnit: item.sizeUnit,
      warrantyExpiry: item.warrantyExpiry ? dayjs(item.warrantyExpiry) : null
    })
  }

  // Handle edit item form submission
  const handleEditItemSubmit = async (values: any) => {
    setLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      if (values.markAsDamaged) {
        message.success('Item marked as damaged and removed from stock!')
        // Remove item from list
        setItemsList(itemsList.filter(item => item.id !== selectedItemForEdit.id))
      } else {
        // Update item in list
        const updatedItems = itemsList.map(item => 
          item.id === selectedItemForEdit.id ? { ...item, ...values } : item
        )
        setItemsList(updatedItems)
        message.success('Item updated successfully!')
      }
      
      setIsEditItemModalOpen(false)
      editItemForm.resetFields()
      setShowDamageWarning(false)
    } catch (error) {
      message.error('Failed to update item')
    } finally {
      setLoading(false)
    }
  }

  // Supplier options for dropdown
  const supplierOptions = [
    { value: 'abb', label: 'ABB Ltd' },
    { value: 'siemens', label: 'Siemens AG' },
    { value: 'delta', label: 'Delta Electronics' },
    { value: 'noctua', label: 'Noctua' },
    { value: 'tesla', label: 'Tesla Inc' },
    { value: 'phoenix', label: 'Phoenix Contact' },
    { value: 'samsung', label: 'Samsung Electronics' },
    { value: 'schneider', label: 'Schneider Electric' }
  ]

  // Category options for dropdown
  const categoryOptions = [
    { value: 'connectors', label: 'Connectors' },
    { value: 'controllers', label: 'Controllers' },
    { value: 'power_modules', label: 'Power Modules' },
    { value: 'cooling_systems', label: 'Cooling Systems' },
    { value: 'communication', label: 'Communication' },
    { value: 'cables', label: 'Cables' },
    { value: 'displays', label: 'Displays' },
    { value: 'safety_systems', label: 'Safety Systems' }
  ]

  // Item options mapped to categories to pre-populate category on selection
  const itemOptions = [
    { value: 'DC Connector Type 2', label: 'DC Connector Type 2', category: 'connectors' },
    { value: 'AC Wallbox Controller', label: 'AC Wallbox Controller', category: 'controllers' },
    { value: 'Power Module 50kW', label: 'Power Module 50kW', category: 'power_modules' },
    { value: 'Cooling Fan 120mm', label: 'Cooling Fan 120mm', category: 'cooling_systems' },
    { value: 'Communication Board', label: 'Communication Board', category: 'communication' },
    { value: 'Cable Assembly 3m', label: 'Cable Assembly 3m', category: 'cables' },
    { value: 'Display Panel', label: 'Display Panel', category: 'displays' },
  ]

  // Size unit options based on category
  const getSizeUnitOptions = (category: string) => {
    switch (category) {
      case 'connectors':
      case 'cables':
        return [
          { value: 'mts', label: 'Mts' },
          { value: 'nos', label: 'Nos' },
          { value: 'units', label: 'Units' }
        ]
      case 'power_modules':
      case 'controllers':
        return [
          { value: 'set', label: 'Set' },
          { value: 'nos', label: 'Nos' },
          { value: 'units', label: 'Units' }
        ]
      case 'cooling_systems':
        return [
          { value: 'set', label: 'Set' },
          { value: 'nos', label: 'Nos' },
          { value: 'units', label: 'Units' }
        ]
      case 'displays':
        return [
          { value: 'set', label: 'Set' },
          { value: 'nos', label: 'Nos' },
          { value: 'units', label: 'Units' }
        ]
      default:
        return [
          { value: 'set', label: 'Set' },
          { value: 'nos', label: 'Nos' },
          { value: 'mts', label: 'Mts' },
          { value: 'units', label: 'Units' }
        ]
    }
  }

  // Handle form submission
  const handleAddSpareSubmit = async (values: any) => {
    setLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      message.success('Spare part added successfully!')
      setIsAddSpareModalOpen(false)
      addSpareForm.resetFields()
    } catch (error) {
      message.error('Failed to add spare part')
    } finally {
      setLoading(false)
    }
  }

  // Handle part movement
  const handleMovePart = async (values: any) => {
    setLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      if (values.reason === 'Replacement') {
        message.success('Part replacement recorded successfully!')
      } else {
        message.success('Part assigned successfully!')
      }
      
      setIsMoveModalOpen(false)
      moveForm.resetFields()
      setMoveReason('')
    } catch (error) {
      message.error('Failed to process request')
    } finally {
      setLoading(false)
    }
  }

  // Handle part replacement
  const handleReplacePart = async (values: any) => {
    setLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      message.success('Part replacement recorded successfully!')
      setIsReplaceModalOpen(false)
      replaceForm.resetFields()
    } catch (error) {
      message.error('Failed to record replacement')
    } finally {
      setLoading(false)
    }
  }


  // Open replacement modal
  const openReplaceModal = (part: SparePart) => {
    setSelectedPart(part)
    setIsReplaceModalOpen(true)
  }

  // Open history modal
  const openHistoryModal = (part: SparePart) => {
    setSelectedPart(part)
    setIsHistoryModalOpen(true)
  }



  // Handle edit form submission
  const handleEditSubmit = async (values: any) => {
    setLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      if (values.markAsDamaged) {
        message.success('Item marked as damaged and removed from stock!')
      } else {
        message.success('Part updated successfully!')
      }
      
      setIsEditModalOpen(false)
      editForm.resetFields()
      setShowDamageWarning(false)
    } catch (error) {
      message.error('Failed to process request')
    } finally {
      setLoading(false)
    }
  }

  // Open edit modal
  const openEditModal = (part: SparePart) => {
    setSelectedPart(part)
    setIsEditModalOpen(true)
    // Pre-populate form with current values
    editForm.setFieldsValue({
      partNumber: part.partNumber,
      partName: part.partName,
      category: part.category,
      supplier: part.supplier,
      currentStock: part.currentStock,
      location: part.location,
      batch: part.batch
    })
  }

  // Mock data for spare items
  const sparePartsData: SparePart[] = [
    {
      key: '1',
      partNumber: 'SP001',
      partName: 'DC Connector Type 2',
      category: 'Connectors',
      supplier: 'ABB Ltd',
      currentStock: 15,
      minStock: 10,
      maxStock: 50,
      unitCost: 250.00,
      totalValue: 3750.00,
      location: 'Warehouse A - Shelf 12',
      status: 'In Stock',
      lastUpdated: '2024-08-15',
      nextDelivery: '2024-08-25',
      criticality: 'High',
      compatibleChargers: ['CPID001', 'CPID002', 'CPID003'],
      batch: 'BATCH-001-2024',
      movementHistory: [
        {
          id: '1',
          timestamp: '2024-08-15T10:30:00',
          fromLocation: 'Receiving Dock',
          toLocation: 'Warehouse A - Shelf 12',
          reason: 'Received',
          quantity: 15,
          operator: 'John Smith',
          notes: 'Initial stock received'
        }
      ],
      currentLocation: {
        zone: 'A',
        shelf: '12',
        bin: '3',
        status: 'Available',
        lastScanned: '2024-08-15T10:30:00'
      }
    },
    {
      key: '2',
      partNumber: 'SP002',
      partName: 'AC Wallbox Controller',
      category: 'Controllers',
      supplier: 'Siemens AG',
      currentStock: 3,
      minStock: 5,
      maxStock: 20,
      unitCost: 450.00,
      totalValue: 1350.00,
      location: 'Warehouse B - Shelf 5',
      status: 'Low Stock',
      lastUpdated: '2024-08-14',
      nextDelivery: '2024-08-20',
      criticality: 'High',
      compatibleChargers: ['CPID004', 'CPID005'],
      batch: 'BATCH-002-2024',
      movementHistory: [
        {
          id: '2',
          timestamp: '2024-08-14T14:20:00',
          fromLocation: 'Receiving Dock',
          toLocation: 'Warehouse B - Shelf 5',
          reason: 'Received',
          quantity: 3,
          operator: 'Jane Doe',
          notes: 'Stock received and allocated'
        }
      ],
      currentLocation: {
        zone: 'B',
        shelf: '5',
        bin: '1',
        status: 'Available',
        lastScanned: '2024-08-14T14:20:00'
      }
    },
    {
      key: '3',
      partNumber: 'SP003',
      partName: 'Power Module 50kW',
      category: 'Power Modules',
      supplier: 'Delta Electronics',
      currentStock: 0,
      minStock: 2,
      maxStock: 10,
      unitCost: 1200.00,
      totalValue: 0.00,
      location: 'Warehouse A - Shelf 8',
      status: 'Out of Stock',
      lastUpdated: '2024-08-10',
      nextDelivery: '2024-08-30',
      criticality: 'High',
      compatibleChargers: ['CPID006', 'CPID007', 'CPID008'],
      batch: 'BATCH-003-2024',
      movementHistory: [
        {
          id: '3',
          timestamp: '2024-08-10T09:15:00',
          fromLocation: 'Warehouse A - Shelf 8',
          toLocation: 'Installation Site',
          reason: 'Installed',
          quantity: 2,
          operator: 'Mike Johnson',
          notes: 'Installed in charging station'
        }
      ],
      currentLocation: {
        zone: 'A',
        shelf: '8',
        bin: '2',
        status: 'Occupied',
        lastScanned: '2024-08-10T09:15:00'
      }
    },
    {
      key: '4',
      partNumber: 'SP004',
      partName: 'Cooling Fan 120mm',
      category: 'Cooling Systems',
      supplier: 'Noctua',
      currentStock: 25,
      minStock: 15,
      maxStock: 40,
      unitCost: 35.00,
      totalValue: 875.00,
      location: 'Warehouse C - Shelf 3',
      status: 'In Stock',
      lastUpdated: '2024-08-16',
      criticality: 'Medium',
      compatibleChargers: ['CPID009', 'CPID010'],
      batch: 'BATCH-004-2024',
      movementHistory: [
        {
          id: '4',
          timestamp: '2024-08-16T11:45:00',
          fromLocation: 'Receiving Dock',
          toLocation: 'Warehouse C - Shelf 3',
          reason: 'Received',
          quantity: 25,
          operator: 'Sarah Wilson',
          notes: 'Bulk stock received'
        }
      ],
      currentLocation: {
        zone: 'C',
        shelf: '3',
        bin: '1',
        status: 'Available',
        lastScanned: '2024-08-16T11:45:00'
      }
    },
    {
      key: '5',
      partNumber: 'SP005',
      partName: 'Communication Board',
      category: 'Communication',
      supplier: 'Tesla Inc',
      currentStock: 8,
      minStock: 5,
      maxStock: 15,
      unitCost: 180.00,
      totalValue: 1440.00,
      location: 'Warehouse A - Shelf 15',
      status: 'In Stock',
      lastUpdated: '2024-08-15',
      criticality: 'Medium',
      compatibleChargers: ['CPID011', 'CPID012'],
      batch: 'BATCH-005-2024',
      movementHistory: [
        {
          id: '5',
          timestamp: '2024-08-15T16:30:00',
          fromLocation: 'Receiving Dock',
          toLocation: 'Warehouse A - Shelf 15',
          reason: 'Received',
          quantity: 8,
          operator: 'David Brown',
          notes: 'Communication boards received'
        }
      ],
      currentLocation: {
        zone: 'A',
        shelf: '15',
        bin: '4',
        status: 'Available',
        lastScanned: '2024-08-15T16:30:00'
      }
    },
    {
      key: '6',
      partNumber: 'SP006',
      partName: 'Cable Assembly 3m',
      category: 'Cables',
      supplier: 'Phoenix Contact',
      currentStock: 12,
      minStock: 8,
      maxStock: 25,
      unitCost: 75.00,
      totalValue: 900.00,
      location: 'Warehouse B - Shelf 7',
      status: 'In Stock',
      lastUpdated: '2024-08-14',
      criticality: 'Low',
      compatibleChargers: ['CPID013', 'CPID014', 'CPID015'],
      batch: 'BATCH-006-2024',
      movementHistory: [
        {
          id: '6',
          timestamp: '2024-08-14T13:20:00',
          fromLocation: 'Receiving Dock',
          toLocation: 'Warehouse B - Shelf 7',
          reason: 'Received',
          quantity: 12,
          operator: 'Lisa Garcia',
          notes: 'Cable assemblies received'
        }
      ],
      currentLocation: {
        zone: 'B',
        shelf: '7',
        bin: '2',
        status: 'Available',
        lastScanned: '2024-08-14T13:20:00'
      }
    },
    {
      key: '7',
      partNumber: 'SP007',
      partName: 'Display Panel 7"',
      category: 'Displays',
      supplier: 'Samsung Electronics',
      currentStock: 2,
      minStock: 3,
      maxStock: 12,
      unitCost: 95.00,
      totalValue: 190.00,
      location: 'Warehouse C - Shelf 9',
      status: 'Low Stock',
      lastUpdated: '2024-08-13',
      nextDelivery: '2024-08-22',
      criticality: 'Medium',
      compatibleChargers: ['CPID016', 'CPID017'],
      batch: 'BATCH-007-2024',
      movementHistory: [
        {
          id: '7',
          timestamp: '2024-08-13T15:10:00',
          fromLocation: 'Receiving Dock',
          toLocation: 'Warehouse C - Shelf 9',
          reason: 'Received',
          quantity: 2,
          operator: 'Tom Anderson',
          notes: 'Display panels received'
        }
      ],
      currentLocation: {
        zone: 'C',
        shelf: '9',
        bin: '1',
        status: 'Available',
        lastScanned: '2024-08-13T15:10:00'
      }
    },
    {
      key: '8',
      partNumber: 'SP008',
      partName: 'Safety Relay Module',
      category: 'Safety Systems',
      supplier: 'Schneider Electric',
      currentStock: 6,
      minStock: 4,
      maxStock: 15,
      unitCost: 120.00,
      totalValue: 720.00,
      location: 'Warehouse A - Shelf 11',
      status: 'In Stock',
      lastUpdated: '2024-08-16',
      criticality: 'High',
      compatibleChargers: ['CPID018', 'CPID019', 'CPID020'],
      batch: 'BATCH-008-2024',
      movementHistory: [
        {
          id: '8',
          timestamp: '2024-08-16T12:00:00',
          fromLocation: 'Receiving Dock',
          toLocation: 'Warehouse A - Shelf 11',
          reason: 'Received',
          quantity: 6,
          operator: 'Alex Rodriguez',
          notes: 'Safety modules received'
        }
      ],
      currentLocation: {
        zone: 'A',
        shelf: '11',
        bin: '3',
        status: 'Available',
        lastScanned: '2024-08-16T12:00:00'
      }
    }
  ]

  // Mock archived data
  const archivedSpareItemsData: SparePart[] = [
    {
      key: 'archived-1',
      partNumber: 'SP-ARCH-001',
      partName: 'Legacy AC Connector',
      category: 'Connectors',
      supplier: 'Legacy Electronics',
      currentStock: 0,
      minStock: 0,
      maxStock: 0,
      unitCost: 150.00,
      totalValue: 0,
      location: 'Archived Storage',
      status: 'Damaged',
      lastUpdated: '2024-01-15T10:30:00',
      criticality: 'Low',
      compatibleChargers: ['LEGACY-001', 'LEGACY-002'],
      batch: 'BATCH-ARCH-001',
      movementHistory: [
        {
          id: '1',
          timestamp: '2024-01-15T10:30:00',
          fromLocation: 'Warehouse A',
          toLocation: 'Archived Storage',
          reason: 'Replaced',
          quantity: 1,
          operator: 'System Admin',
          notes: 'Obsolete - Replaced by newer model'
        }
      ],
      currentLocation: {
        zone: 'ARCH',
        shelf: 'A1',
        bin: '001',
        status: 'Occupied',
        lastScanned: '2024-01-15T10:30:00'
      },
      reason: 'Obsolete - Replaced by newer model'
    },
    {
      key: 'archived-2',
      partNumber: 'SP-ARCH-002',
      partName: 'Old DC Cable',
      category: 'Cables',
      supplier: 'Old Tech Corp',
      currentStock: 0,
      minStock: 0,
      maxStock: 0,
      unitCost: 200.00,
      totalValue: 0,
      location: 'Archived Storage',
      status: 'Damaged',
      lastUpdated: '2024-02-20T14:45:00',
      criticality: 'Low',
      compatibleChargers: ['OLD-001'],
      batch: 'BATCH-ARCH-002',
      movementHistory: [
        {
          id: '2',
          timestamp: '2024-02-20T14:45:00',
          fromLocation: 'Warehouse B',
          toLocation: 'Archived Storage',
          reason: 'Replaced',
          quantity: 1,
          operator: 'Inventory Manager',
          notes: 'End of life - No longer supported'
        }
      ],
      currentLocation: {
        zone: 'ARCH',
        shelf: 'A2',
        bin: '002',
        status: 'Occupied',
        lastScanned: '2024-02-20T14:45:00'
      },
      reason: 'End of life - No longer supported'
    },
    {
      key: 'archived-3',
      partNumber: 'SP-ARCH-003',
      partName: 'Vintage Charging Module',
      category: 'Modules',
      supplier: 'Vintage Electronics',
      currentStock: 0,
      minStock: 0,
      maxStock: 0,
      unitCost: 500.00,
      totalValue: 0,
      location: 'Archived Storage',
      status: 'Damaged',
      lastUpdated: '2024-03-10T09:15:00',
      criticality: 'Medium',
      compatibleChargers: ['VINTAGE-001', 'VINTAGE-002'],
      batch: 'BATCH-ARCH-003',
      movementHistory: [
        {
          id: '3',
          timestamp: '2024-03-10T09:15:00',
          fromLocation: 'Warehouse C',
          toLocation: 'Archived Storage',
          reason: 'Replaced',
          quantity: 1,
          operator: 'Technical Lead',
          notes: 'Discontinued product line'
        }
      ],
      currentLocation: {
        zone: 'ARCH',
        shelf: 'B1',
        bin: '003',
        status: 'Occupied',
        lastScanned: '2024-03-10T09:15:00'
      },
      reason: 'Discontinued product line'
    }
  ]

  // Filter data based on search and filters
  const filteredData = useMemo(() => {
    let filtered = activeTab === 'active' ? sparePartsData : archivedSpareItemsData

    // Search filter
    if (searchValue) {
      filtered = filtered.filter(item =>
        item.partNumber.toLowerCase().includes(searchValue.toLowerCase()) ||
        item.partName.toLowerCase().includes(searchValue.toLowerCase()) ||
        item.category.toLowerCase().includes(searchValue.toLowerCase()) ||
        item.supplier.toLowerCase().includes(searchValue.toLowerCase()) ||
        item.location.toLowerCase().includes(searchValue.toLowerCase())
      )
    }

    return filtered
  }, [activeTab, sparePartsData, archivedSpareItemsData, searchValue])

  // Options derived from existing data
  const partNumberOptions = useMemo(() => {
    const set = new Set(sparePartsData.map(s => s.partNumber))
    return Array.from(set).map(v => ({ value: v, label: v }))
  }, [sparePartsData])

  const locationOptions = useMemo(() => {
    const set = new Set(sparePartsData.map(s => s.location))
    return Array.from(set).map(v => ({ value: v, label: v }))
  }, [sparePartsData])

  const batchOptions = useMemo(() => {
    const set = new Set(sparePartsData.map(s => s.batch))
    return Array.from(set).map(v => ({ value: v, label: v }))
  }, [sparePartsData])


  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In Stock':
        return 'green'
      case 'Low Stock':
        return 'orange'
      case 'Out of Stock':
        return 'red'
      case 'Maintenance Required':
        return 'purple'
      case 'In Transit':
        return 'blue'
      case 'Allocated':
        return 'cyan'
      case 'Installed':
        return 'lime'
      case 'Damaged':
        return 'red'
      default:
        return 'default'
    }
  }

  const getCriticalityColor = (criticality: string) => {
    switch (criticality) {
      case 'High':
        return '#ff4d4f'
      case 'Medium':
        return '#faad14'
      case 'Low':
        return '#52c41a'
      default:
        return '#d9d9d9'
    }
  }

  const getCriticalityTag = (criticality: string) => {
    const color = getCriticalityColor(criticality)
    return (
      <Tag
        style={{
          color: color,
          borderColor: color,
          backgroundColor: criticality === 'High' ? '#fff2f0' : criticality === 'Medium' ? '#fffbe6' : '#f6ffed'
        }}
      >
        {criticality}
      </Tag>
    )
  }


  const columns = [
    {
      title: 'Item',
      dataIndex: 'partName',
      key: 'item',
      width: 180,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => a.partName.localeCompare(b.partName),
      render: (text: string) => (
        <div style={{ fontWeight: 500 }}>{text}</div>
      ),
    },
    {
      title: 'Part Number',
      dataIndex: 'partNumber',
      key: 'partNumber',
      width: 160,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => a.partNumber.localeCompare(b.partNumber),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search part number"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<SearchOutlined />}
              size="small"
              style={{ width: 90 }}
            >
              Search
            </Button>
            <Button
              onClick={() => {
                clearFilters()
                confirm()
              }}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </div>
        </div>
      ),
      onFilter: (value: boolean | Key, record: SparePart) =>
        record.partNumber.toLowerCase().includes(String(value).toLowerCase()),
      render: (text: string, record: SparePart) => {
        const totalQty = Math.max(1, record.currentStock || 1)
        const partNumbers = Array.from({ length: totalQty }, (_, i) => totalQty > 1 ? `${record.partNumber}-${String(i + 1).padStart(2, '0')}` : record.partNumber)
        const firstNumber = partNumbers[0]
        const remaining = partNumbers.slice(1)
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ fontWeight: 500, color: '#E23151' }}>{firstNumber}</div>
            {remaining.length > 0 && (
              <Tooltip
                title={
                  <div>
                    <div style={{ marginBottom: 4 }}>{`+${remaining.length} more`}</div>
                    <div style={{ maxWidth: 280, whiteSpace: 'normal' }}>
                      {remaining.join(', ')}
                    </div>
                  </div>
                }
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: '#f0f0f0',
                    color: '#8c8c8c',
                    fontSize: 11,
                    lineHeight: '16px',
                    cursor: 'pointer',
                    border: '1px solid #d9d9d9'
                  }}
                >
                  i
                </span>
              </Tooltip>
            )}
          </div>
        )
      },
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => a.category.localeCompare(b.category),
      filters: [
        { text: 'Connectors', value: 'Connectors' },
        { text: 'Controllers', value: 'Controllers' },
        { text: 'Power Modules', value: 'Power Modules' },
        { text: 'Cooling Systems', value: 'Cooling Systems' },
        { text: 'Communication', value: 'Communication' },
        { text: 'Cables', value: 'Cables' },
        { text: 'Displays', value: 'Displays' },
        { text: 'Safety Systems', value: 'Safety Systems' },
      ],
      onFilter: (value: boolean | Key, record: SparePart) => record.category === value,
    },
    {
      title: 'Stock',
      dataIndex: 'currentStock',
      key: 'stock',
      width: 80,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => a.currentStock - b.currentStock,
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Min stock level"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<SearchOutlined />}
              size="small"
              style={{ width: 90 }}
            >
              Filter
            </Button>
            <Button
              onClick={() => {
                clearFilters()
                confirm()
              }}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </div>
        </div>
      ),
      onFilter: (value: boolean | Key, record: SparePart) => record.currentStock >= parseInt(String(value)),
      render: (stock: number, record: SparePart) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontWeight: 500 }}>{stock}</span>
          {stock < record.minStock && (
            <Tooltip title="Stock is less than minimum quantity">
              <WarningOutlined style={{ color: '#ff4d4f' }} />
            </Tooltip>
          )}
        </div>
      ),
    },
    {
      title: 'Min Quantity',
      dataIndex: 'minStock',
      key: 'minStock',
      width: 100,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => a.minStock - b.minStock,
      render: (minStock: number) => (
        <div style={{ fontWeight: 500 }}>{minStock}</div>
      ),
    },
    {
      title: 'Supplier',
      dataIndex: 'supplier',
      key: 'supplier',
      width: 150,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => a.supplier.localeCompare(b.supplier),
      filters: [
        { text: 'ABB Ltd', value: 'ABB Ltd' },
        { text: 'Siemens AG', value: 'Siemens AG' },
        { text: 'Delta Electronics', value: 'Delta Electronics' },
        { text: 'Noctua', value: 'Noctua' },
        { text: 'Tesla Inc', value: 'Tesla Inc' },
        { text: 'Phoenix Contact', value: 'Phoenix Contact' },
        { text: 'Samsung Electronics', value: 'Samsung Electronics' },
        { text: 'Schneider Electric', value: 'Schneider Electric' },
      ],
      onFilter: (value: boolean | Key, record: SparePart) => record.supplier === value,
    },
    {
      title: 'Warehouse',
      dataIndex: 'location',
      key: 'warehouse',
      width: 150,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => a.location.localeCompare(b.location),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search location"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<SearchOutlined />}
              size="small"
              style={{ width: 90 }}
            >
              Search
            </Button>
            <Button
              onClick={() => {
                clearFilters()
                confirm()
              }}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </div>
        </div>
      ),
      onFilter: (value: boolean | Key, record: SparePart) =>
        record.location.toLowerCase().includes(String(value).toLowerCase()),
    },
    {
      title: 'Batch',
      dataIndex: 'batch',
      key: 'batch',
      width: 120,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => a.batch.localeCompare(b.batch),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search batch"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<SearchOutlined />}
              size="small"
              style={{ width: 90 }}
            >
              Search
            </Button>
            <Button
              onClick={() => {
                clearFilters()
                confirm()
              }}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </div>
        </div>
      ),
      onFilter: (value: boolean | Key, record: SparePart) =>
        record.batch.toLowerCase().includes(String(value).toLowerCase()),
    },
    {
      title: 'Last Updated',
      dataIndex: 'lastUpdated',
      key: 'lastUpdated',
      width: 120,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => dayjs(a.lastUpdated).unix() - dayjs(b.lastUpdated).unix(),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <DatePicker
            placeholder="Filter by date"
            value={selectedKeys[0] ? dayjs(selectedKeys[0]) : null}
            onChange={(date) => setSelectedKeys(date ? [date.format('YYYY-MM-DD')] : [])}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<SearchOutlined />}
              size="small"
              style={{ width: 90 }}
            >
              Filter
            </Button>
            <Button
              onClick={() => {
                clearFilters()
                confirm()
              }}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </div>
        </div>
      ),
      onFilter: (value: boolean | Key, record: SparePart) => 
        dayjs(record.lastUpdated).format('YYYY-MM-DD') === String(value),
      render: (date: string) => dayjs(date).format('DD MMM YYYY'),
    },
    {
      title: 'Activity',
      key: 'activity',
      width: 120,
      render: (text: string, record: SparePart) => (
        <Button 
          type="link" 
          size="small"
          onClick={() => openHistoryModal(record)}
          style={{ color: '#E23151', padding: 0 }}
        >
          View History
        </Button>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 200,
      render: (text: string, record: SparePart) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
          <Button 
            type="text" 
            icon={<EditOutlined style={{ color: '#E23151' }} />} 
            size="small"
            onClick={() => openEditModal(record)}
            title="Edit Part"
          />
        </div>
      ),
    },
  ]

  // Archive columns - without Stock and Min Quantity, with Reason column
  const archiveColumns = [
    {
      title: 'Item',
      dataIndex: 'partName',
      key: 'item',
      width: 180,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => a.partName.localeCompare(b.partName),
      render: (text: string) => (
        <div style={{ fontWeight: 500 }}>{text}</div>
      ),
    },
    {
      title: 'Part Number',
      dataIndex: 'partNumber',
      key: 'partNumber',
      width: 120,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => a.partNumber.localeCompare(b.partNumber),
      render: (text: string) => (
        <span style={{ color: '#E23151', fontWeight: 500 }}>{text}</span>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => a.category.localeCompare(b.category),
      filters: [
        { text: 'Connectors', value: 'Connectors' },
        { text: 'Controllers', value: 'Controllers' },
        { text: 'Power Modules', value: 'Power Modules' },
        { text: 'Cooling Systems', value: 'Cooling Systems' },
        { text: 'Communication', value: 'Communication' },
        { text: 'Cables', value: 'Cables' },
        { text: 'Displays', value: 'Displays' },
        { text: 'Safety Systems', value: 'Safety Systems' }
      ],
      onFilter: (value: boolean | Key, record: SparePart) => record.category === value,
    },
    {
      title: 'Supplier',
      dataIndex: 'supplier',
      key: 'supplier',
      width: 150,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => a.supplier.localeCompare(b.supplier),
      filters: [
        { text: 'ABB Ltd', value: 'ABB Ltd' },
        { text: 'Delta Electronics', value: 'Delta Electronics' },
        { text: 'Phoenix Contact', value: 'Phoenix Contact' },
        { text: 'Siemens', value: 'Siemens' },
        { text: 'Schneider Electric', value: 'Schneider Electric' },
        { text: 'Tesla', value: 'Tesla' },
        { text: 'Legacy Electronics', value: 'Legacy Electronics' },
        { text: 'Old Tech Corp', value: 'Old Tech Corp' },
        { text: 'Vintage Electronics', value: 'Vintage Electronics' }
      ],
      onFilter: (value: boolean | Key, record: SparePart) => record.supplier === value,
    },
    {
      title: 'Warehouse',
      dataIndex: 'location',
      key: 'warehouse',
      width: 150,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => a.location.localeCompare(b.location),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search warehouse"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<SearchOutlined />}
              size="small"
              style={{ width: 90 }}
            >
              Filter
            </Button>
            <Button
              onClick={() => {
                clearFilters()
                confirm()
              }}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </div>
        </div>
      ),
      onFilter: (value: boolean | Key, record: SparePart) => 
        record.location.toLowerCase().includes(String(value).toLowerCase()),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      ellipsis: true,
      filters: [
        { text: 'In Stock', value: 'In Stock' },
        { text: 'Low Stock', value: 'Low Stock' },
        { text: 'Out of Stock', value: 'Out of Stock' },
        { text: 'Maintenance Required', value: 'Maintenance Required' },
        { text: 'In Transit', value: 'In Transit' },
        { text: 'Allocated', value: 'Allocated' },
        { text: 'Installed', value: 'Installed' },
        { text: 'Damaged', value: 'Damaged' }
      ],
      onFilter: (value: boolean | Key, record: SparePart) => record.status === value,
      render: (status: string) => {
        const getStatusColor = (status: string) => {
          switch (status) {
            case 'In Stock':
              return 'green'
            case 'Low Stock':
              return 'orange'
            case 'Out of Stock':
              return 'red'
            case 'Maintenance Required':
              return 'purple'
            case 'In Transit':
              return 'blue'
            case 'Allocated':
              return 'cyan'
            case 'Installed':
              return 'green'
            case 'Damaged':
              return 'red'
            default:
              return 'default'
          }
        }
        return <Tag color={getStatusColor(status)}>{status}</Tag>
      },
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      key: 'reason',
      width: 200,
      ellipsis: true,
      render: (text: string) => (
        <div style={{ fontWeight: 500, color: '#666' }}>{text}</div>
      ),
    },
    {
      title: 'Last Updated',
      dataIndex: 'lastUpdated',
      key: 'lastUpdated',
      width: 120,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => dayjs(a.lastUpdated).unix() - dayjs(b.lastUpdated).unix(),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <DatePicker
            placeholder="Filter by date"
            value={selectedKeys[0] ? dayjs(selectedKeys[0]) : null}
            onChange={(date) => setSelectedKeys(date ? [date.format('YYYY-MM-DD')] : [])}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<SearchOutlined />}
              size="small"
              style={{ width: 90 }}
            >
              Filter
            </Button>
            <Button
              onClick={() => {
                clearFilters()
                confirm()
              }}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </div>
        </div>
      ),
      onFilter: (value: boolean | Key, record: SparePart) => 
        dayjs(record.lastUpdated).format('YYYY-MM-DD') === String(value),
      render: (date: string) => dayjs(date).format('DD MMM YYYY'),
    },
    {
      title: 'Activity',
      key: 'activity',
      width: 120,
      render: (text: string, record: SparePart) => (
        <Button 
          type="link" 
          size="small"
          onClick={() => openHistoryModal(record)}
          style={{ color: '#E23151', padding: 0 }}
        >
          View History
        </Button>
      ),
    }
  ]

  return (
    <div className="spare-management-page">
      <div className="page-header">
        <Breadcrumb 
          items={[
            { 
              title: <Button 
                type="text" 
                icon={<HomeOutlined style={{ color: '#666666' }} />} 
                onClick={() => navigate('/')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              />
            },
            { title: 'Spare Management' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h1>Spare Management</h1>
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
              placeholder="Search for items, suppliers, locations..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              style={{
                width: 300
              }}
              size="small"
              allowClear
            />
          </div>
          
          <div style={{ display: 'flex', gap: 12 }}>
            <Button
              type="primary"
              size="large"
              icon={<PlusOutlined />}
              onClick={() => setIsAddSpareModalOpen(true)}
              style={{
                height: 40,
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 14,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '0 16px'
              }}
            >
              Add Spare Part
            </Button>
            <Button
              type="default"
              size="large"
              icon={<EditOutlined />}
              onClick={() => {
                setSelectedPart(null) // Reset selected part for global assignment
                setIsMoveModalOpen(true)
              }}
              style={{
                height: 40,
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 14,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '0 16px',
                borderColor: '#E23151',
                color: '#E23151'
              }}
            >
              Assign Charger
            </Button>
          </div>
        </div>
      </div>


      <div className="page-content">
        <div className="table-section">
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: 'active',
                label: 'Active Spare Items',
                children: (
                  <Table
                    columns={columns}
                    dataSource={filteredData}
                    pagination={{
                      total: filteredData.length,
                      pageSize: 15,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                      size: 'small',
                      showLessItems: true,
                    }}
                    scroll={{ x: 'max-content' }}
                    size="small"
                    bordered={false}
                    showHeader={true}
                    tableLayout="fixed"
                  />
                )
              },
              {
                key: 'archive',
                label: 'Archived Spare Items',
                children: (
                  <Table
                    columns={archiveColumns}
                    dataSource={filteredData}
                    pagination={{
                      total: filteredData.length,
                      pageSize: 15,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                      size: 'small',
                      showLessItems: true,
                    }}
                    scroll={{ x: 'max-content' }}
                    size="small"
                    bordered={false}
                    showHeader={true}
                    tableLayout="fixed"
                  />
                )
              }
            ]}
          />
        </div>
      </div>

      {/* Add Spare Part Modal */}
      <Modal
        title="Add Spare Part"
        open={isAddSpareModalOpen}
        onCancel={() => {
          setIsAddSpareModalOpen(false)
          addSpareForm.resetFields()
          setSelectedCategory('')
          setItemsList([])
          setEditingItem(null)
          setIsEditingItem(false)
          setIsAddingNewItem(false)
        }}
        footer={null}
        width={1800}
        destroyOnClose
      >
        <Form
          form={addSpareForm}
          layout="vertical"
          onFinish={isEditingItem ? editItemInList : addItemToList}
          onFinishFailed={(errorInfo) => {
            console.log('Form validation failed:', errorInfo)
            message.error('Please fill in all required fields')
          }}
          style={{ marginTop: 16 }}
        >
          {/* Header Fields - Invoice, Purchase Date, Batch, Warehouse */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
            <Form.Item
              name="invoiceNumber"
              label="Invoice Number"
            >
              <Input placeholder="Enter invoice number" />
            </Form.Item>

            <Form.Item
              name="purchaseDate"
              label="Purchase Date"
            >
              <DatePicker
                style={{ width: '100%' }}
                placeholder="Select purchase date"
                format="YYYY-MM-DD"
              />
            </Form.Item>

            <Form.Item
              name="batchNumber"
              label="Batch Number"
            >
              <Input placeholder="Enter batch number" />
            </Form.Item>

            <Form.Item
              name="supplier"
              label="Supplier"
              rules={[{ required: true, message: 'Please select supplier' }]}
            >
              <Select
                placeholder="Select supplier"
                showSearch
                filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                options={[
                  { value: 'ABB Ltd', label: 'ABB Ltd' },
                  { value: 'Delta Electronics', label: 'Delta Electronics' },
                  { value: 'Phoenix Contact', label: 'Phoenix Contact' },
                  { value: 'Siemens', label: 'Siemens' },
                  { value: 'Schneider Electric', label: 'Schneider Electric' },
                  { value: 'Tesla', label: 'Tesla' },
                  { value: 'Other', label: 'Other' }
                ]}
              />
            </Form.Item>

            <Form.Item
              name="warehouse"
              label="Warehouse"
            >
              <Select
                placeholder="Select warehouse"
                showSearch
                filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                options={locationOptions}
              />
            </Form.Item>
          </div>

          {/* Items Table Section */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h4 style={{ margin: 0 }}>Items</h4>
              <Button 
                type="primary" 
                icon={<PlusOutlined />}
                onClick={() => {
                  const newItem = {
                    id: `new-${Date.now()}`,
                    itemNumber: '',
                    category: '',
                    itemName: '',
                    minQuantity: 0,
                    totalQuantity: 0,
                    sizeValue: 0,
                    sizeUnit: '',
                    warrantyExpiry: null,
                    isNew: true,
                    isEditing: true
                  }
                  setItemsList([newItem, ...itemsList])
                  setIsAddingNewItem(true)
                }}
                style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
              >
                Add Item
              </Button>
            </div>

            {/* Items Table */}
            <Table
              dataSource={itemsList}
              columns={[
                {
                  title: 'Item Number',
                  dataIndex: 'itemNumber',
                  key: 'itemNumber',
                  width: 120,
                  render: (text, record) => {
                    if (record.isNew && record.isEditing) {
                      return <span style={{ color: '#999' }}>Auto-generated</span>
                    }
                    return text || '-'
                  }
                },
                {
                  title: 'Category',
                  dataIndex: 'category',
                  key: 'category',
                  width: 120,
                  render: (text, record) => {
                    if (record.isNew && record.isEditing) {
                      return (
                        <Select
                          placeholder="Select category"
                          value={text}
                          onChange={(value) => {
                            const updatedItems = itemsList.map(item => 
                              item.id === record.id ? { ...item, category: value } : item
                            )
                            setItemsList(updatedItems)
                          }}
                          style={{ width: '100%' }}
                          options={categoryOptions}
                        />
                      )
                    }
                    return text || '-'
                  }
                },
                {
                  title: 'Item Name',
                  dataIndex: 'itemName',
                  key: 'itemName',
                  width: 150,
                  render: (text, record) => {
                    if (record.isNew && record.isEditing) {
                      return (
                        <Select
                          placeholder="Select item name"
                          value={text}
                          onChange={(value) => {
                            const updatedItems = itemsList.map(item => 
                              item.id === record.id ? { ...item, itemName: value } : item
                            )
                            setItemsList(updatedItems)
                            
                            // Auto-save when all required fields are filled
                            const updatedItem = { ...record, itemName: value }
                            if (updatedItem.category && updatedItem.itemName && updatedItem.minQuantity && updatedItem.totalQuantity) {
                              const finalItem = {
                                ...updatedItem,
                                itemNumber: generateItemNumber(itemsList.filter(item => !item.isNew).length),
                                isNew: false,
                                isEditing: false
                              }
                              const finalItems = itemsList.map(item => 
                                item.id === record.id ? finalItem : item
                              )
                              setItemsList(finalItems)
                              setIsAddingNewItem(false)
                              message.success('Item added successfully!')
                            }
                          }}
                          style={{ width: '100%' }}
                          showSearch
                          filterOption={(input, option) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                          }
                          options={itemOptions}
                        />
                      )
                    }
                    return text || '-'
                  }
                },
                {
                  title: 'Min Quantity',
                  dataIndex: 'minQuantity',
                  key: 'minQuantity',
                  width: 100,
                  render: (text, record) => {
                    if (record.isNew && record.isEditing) {
                      return (
                        <InputNumber
                          placeholder="Min qty"
                          value={text}
                          onChange={(value) => {
                            const updatedItems = itemsList.map(item => 
                              item.id === record.id ? { ...item, minQuantity: value || 0 } : item
                            )
                            setItemsList(updatedItems)
                          }}
                          style={{ width: '100%' }}
                          min={0}
                        />
                      )
                    }
                    return text || '-'
                  }
                },
                {
                  title: 'Total Quantity',
                  dataIndex: 'totalQuantity',
                  key: 'totalQuantity',
                  width: 120,
                  render: (text, record) => {
                    if (record.isNew && record.isEditing) {
                      return (
                        <InputNumber
                          placeholder="Total qty"
                          value={text}
                          onChange={(value) => {
                            const updatedItems = itemsList.map(item => 
                              item.id === record.id ? { ...item, totalQuantity: value || 0 } : item
                            )
                            setItemsList(updatedItems)
                          }}
                          style={{ width: '100%' }}
                          min={1}
                        />
                      )
                    }
                    return text || '-'
                  }
                },
                {
                  title: 'Size',
                  key: 'size',
                  width: 100,
                  render: (_, record) => {
                    if (record.isNew && record.isEditing) {
                      return (
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <InputNumber
                            placeholder="Value"
                            value={record.sizeValue}
                            onChange={(value) => {
                              const updatedItems = itemsList.map(item => 
                                item.id === record.id ? { ...item, sizeValue: value || 0 } : item
                              )
                              setItemsList(updatedItems)
                            }}
                            style={{ width: '60%' }}
                            min={0}
                          />
                          <Select
                            placeholder="Unit"
                            value={record.sizeUnit}
                            onChange={(value) => {
                              const updatedItems = itemsList.map(item => 
                                item.id === record.id ? { ...item, sizeUnit: value } : item
                              )
                              setItemsList(updatedItems)
                            }}
                            style={{ width: '40%' }}
                            options={getSizeUnitOptions(record.category)}
                          />
                        </div>
                      )
                    }
                    return `${record.sizeValue || 0} ${record.sizeUnit || ''}`
                  }
                },
                {
                  title: 'Warranty Expiry',
                  dataIndex: 'warrantyExpiry',
                  key: 'warrantyExpiry',
                  width: 120,
                  render: (date, record) => {
                    if (record.isNew && record.isEditing) {
                      return (
                        <DatePicker
                          placeholder="Select date"
                          value={date ? dayjs(date) : null}
                          onChange={(date) => {
                            const updatedItems = itemsList.map(item => 
                              item.id === record.id ? { ...item, warrantyExpiry: date ? date.format('YYYY-MM-DD') : null } : item
                            )
                            setItemsList(updatedItems)
                          }}
                          style={{ width: '100%' }}
                          format="YYYY-MM-DD"
                        />
                      )
                    }
                    return date ? dayjs(date).format('DD/MM/YYYY') : '-'
                  }
                },
                {
                  title: 'Actions',
                  key: 'actions',
                  width: 100,
                  render: (_, record) => {
                    if (record.isNew && record.isEditing) {
                      return (
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <Button 
                            type="link" 
                            size="small"
                            onClick={() => {
                              removeItemFromList(record.id)
                              setIsAddingNewItem(false)
                            }}
                            icon={<CloseCircleOutlined />}
                            style={{ padding: 0, color: '#ff4d4f' }}
                          />
                        </div>
                      )
                    }
                    return (
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <Button 
                          type="link" 
                          size="small"
                          onClick={() => openEditItemModal(record)}
                          style={{ padding: 0, color: '#E23151' }}
                        >
                          Edit
                        </Button>
                        <Button 
                          type="link" 
                          size="small"
                          onClick={() => removeItemFromList(record.id)}
                          style={{ padding: 0, color: '#ff4d4f' }}
                        >
                          Remove
                        </Button>
                      </div>
                    )
                  }
                }
              ]}
              pagination={false}
              size="small"
              scroll={{ x: 800 }}
            />
          </div>


          {/* Save All Button */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'flex-end', 
            gap: '12px', 
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button 
              onClick={() => {
                setIsAddSpareModalOpen(false)
                addSpareForm.resetFields()
                setSelectedCategory('')
                setItemsList([])
                setEditingItem(null)
                setIsEditingItem(false)
              }}
            >
              Cancel
            </Button>
            <Button 
              type="primary" 
              onClick={handleAddSpareSubmit}
              loading={loading}
              disabled={itemsList.length === 0}
              style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
            >
              Save All Items
            </Button>
          </div>

        </Form>
      </Modal>

      {/* Assign Part Modal */}
      <Modal
        title="Assign Charger"
        open={isMoveModalOpen}
        onCancel={() => {
          setIsMoveModalOpen(false)
          moveForm.resetFields()
          setMoveReason('')
        }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={moveForm}
          layout="vertical"
          onFinish={handleMovePart}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="partNumber"
            label="Search Part Number"
            rules={[{ required: true, message: 'Please search and select a part number' }]}
          >
            <Select
              placeholder="Search and select part number"
              showSearch
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              onChange={(value) => {
                // Find the selected part and auto-populate location
                const part = sparePartsData.find(p => p.partNumber === value)
                if (part) {
                  const location = part.currentLocation 
                    ? `${part.currentLocation.zone}-${part.currentLocation.shelf}-${part.currentLocation.bin}` 
                    : part.location
                  moveForm.setFieldsValue({ fromLocation: location })
                }
              }}
              options={sparePartsData.map(part => ({
                value: part.partNumber,
                label: `${part.partNumber} - ${part.partName} (Stock: ${part.currentStock})`
              }))}
            />
          </Form.Item>

          <Form.Item
            name="fromLocation"
            label="Warehouse"
            initialValue={selectedPart?.currentLocation ? `${selectedPart.currentLocation.zone}-${selectedPart.currentLocation.shelf}-${selectedPart.currentLocation.bin}` : selectedPart?.location}
          >
            <Input disabled />
          </Form.Item>

          <Form.Item
            name="chargerType"
            label="Charger Type"
            initialValue="network"
            rules={[{ required: true, message: 'Please select a charger type' }]}
          >
            <Radio.Group
              onChange={(e) => {
                const value = e.target.value
                if (value === 'network') {
                  moveForm.setFieldsValue({ customer: undefined })
                } else {
                  moveForm.setFieldsValue({ station: undefined, cpid: undefined })
                }
              }}
            >
              <Radio.Button value="network">Network Charger</Radio.Button>
              <Radio.Button value="client">Client Charger</Radio.Button>
            </Radio.Group>
          </Form.Item>


          {chargerType !== 'client' ? (
            <>
              <Form.Item
                name="station"
                label="Select Station"
                rules={[{ required: true, message: 'Please select a station' }]}
              >
                <Select
                  placeholder="Select charging station"
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  onChange={(value) => {
                    // Reset CPID when station changes
                    moveForm.setFieldsValue({ cpid: undefined })
                  }}
                  options={[
                    { value: 'ST001', label: 'Station A - Downtown Mall' },
                    { value: 'ST002', label: 'Station B - City Center' },
                    { value: 'ST003', label: 'Station C - Airport Terminal' },
                    { value: 'ST004', label: 'Station D - Shopping Plaza' },
                    { value: 'ST005', label: 'Station E - Business District' },
                    { value: 'ST006', label: 'Station F - Residential Area' },
                    { value: 'ST007', label: 'Station G - Highway Rest Stop' },
                    { value: 'ST008', label: 'Station H - University Campus' }
                  ]}
                />
              </Form.Item>

              <Form.Item
                name="cpid"
                label="Select Charge Point"
                rules={[]}
              >
                <Select
                  placeholder="Select charge point ID"
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={[
                    { value: 'CPID001', label: 'CPID001 - Connector Type 2' },
                    { value: 'CPID002', label: 'CPID002 - Connector Type 2' },
                    { value: 'CPID003', label: 'CPID003 - Connector Type 2' },
                    { value: 'CPID004', label: 'CPID004 - AC Wallbox' },
                    { value: 'CPID005', label: 'CPID005 - AC Wallbox' },
                    { value: 'CPID006', label: 'CPID006 - DC Fast Charger' },
                    { value: 'CPID007', label: 'CPID007 - DC Fast Charger' },
                    { value: 'CPID008', label: 'CPID008 - DC Fast Charger' },
                    { value: 'CPID009', label: 'CPID009 - Cooling System' },
                    { value: 'CPID010', label: 'CPID010 - Cooling System' },
                    { value: 'CPID011', label: 'CPID011 - Communication Board' },
                    { value: 'CPID012', label: 'CPID012 - Communication Board' },
                    { value: 'CPID013', label: 'CPID013 - Cable Assembly' },
                    { value: 'CPID014', label: 'CPID014 - Cable Assembly' },
                    { value: 'CPID015', label: 'CPID015 - Cable Assembly' },
                    { value: 'CPID016', label: 'CPID016 - Display Panel' },
                    { value: 'CPID017', label: 'CPID017 - Display Panel' },
                    { value: 'CPID018', label: 'CPID018 - Safety Relay' },
                    { value: 'CPID019', label: 'CPID019 - Safety Relay' },
                    { value: 'CPID020', label: 'CPID020 - Safety Relay' }
                  ]}
                />
              </Form.Item>
            </>
          ) : (
            <Form.Item
              name="customer"
              label="Select Customer"
              rules={[{ required: true, message: 'Please select a customer' }]}
            >
              <Select
                placeholder="Select customer"
                showSearch
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                options={[
                  { value: 'CUST001', label: 'Customer A - Acme Corp' },
                  { value: 'CUST002', label: 'Customer B - Globex' },
                  { value: 'CUST003', label: 'Customer C - Initech' },
                  { value: 'CUST004', label: 'Customer D - Umbrella' },
                ]}
              />
            </Form.Item>
          )}

          <Form.Item
            name="dateOfAssigning"
            label="Date of Assigning"
            rules={[{ required: true, message: 'Please select date of assigning' }]}
          >
            <DatePicker
              style={{ width: '100%' }}
              placeholder="Select date of assigning"
              format="YYYY-MM-DD"
            />
          </Form.Item>

          <Form.Item
            name="reason"
            label="Assignment Reason (optional)"
            rules={[]}
          >
            <Select 
              placeholder="Select assignment reason"
              onChange={(value) => setMoveReason(value)}
            >
              <Select.Option value="Installation">Installation</Select.Option>
              <Select.Option value="Replacement">Replacement</Select.Option>
              <Select.Option value="Maintenance">Maintenance</Select.Option>
              <Select.Option value="Upgrade">Upgrade</Select.Option>
              <Select.Option value="Preventive">Preventive Maintenance</Select.Option>
            </Select>
          </Form.Item>

          {(moveReason === 'Replacement' || moveReason === 'Installation' || moveReason === 'Maintenance' || moveReason === 'Upgrade' || moveReason === 'Preventive') && (
            <>
              <Form.Item
                name="technician"
                label="Assigned To"
                rules={[{ required: true, message: 'Please enter technician name' }]}
              >
                <Input placeholder="Enter technician name" />
              </Form.Item>

              <Form.Item
                name="assignmentDate"
                label="Assignment Date"
                rules={[{ required: true, message: 'Please select assignment date' }]}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  placeholder="Select assignment date"
                  format="YYYY-MM-DD"
                />
              </Form.Item>

              {moveReason === 'Replacement' && (
                <>
                  <Form.Item
                    name="replacedBy"
                    label="Replaced By (Part Number)"
                    rules={[{ required: true, message: 'Please enter replacement part number' }]}
                  >
                    <Input placeholder="Enter replacement part number" />
                  </Form.Item>

                  <Form.Item
                    name="replacementReason"
                    label="Replacement Reason"
                    rules={[{ required: true, message: 'Please select replacement reason' }]}
                  >
                    <Select placeholder="Select replacement reason">
                      <Select.Option value="Faulty">Faulty</Select.Option>
                      <Select.Option value="Worn Out">Worn Out</Select.Option>
                      <Select.Option value="Upgrade">Upgrade</Select.Option>
                      <Select.Option value="Preventive">Preventive Maintenance</Select.Option>
                    </Select>
                  </Form.Item>
                </>
              )}
            </>
          )}



          <div style={{ 
            display: 'flex', 
            justifyContent: 'flex-end', 
            gap: '12px', 
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button onClick={() => setIsMoveModalOpen(false)}>
              Cancel
            </Button>
                   <Button
                     type="primary"
                     htmlType="submit"
                     loading={loading}
                     style={{
                       backgroundColor: '#E23151',
                       borderColor: '#E23151'
                     }}
                   >
                     {moveReason === 'Replacement' ? 'Record Replacement' : 'Assign Part'}
                   </Button>
          </div>
        </Form>
      </Modal>

      {/* Replace Part Modal */}
      <Modal
        title={`Record Replacement - ${selectedPart?.partNumber}`}
        open={isReplaceModalOpen}
        onCancel={() => {
          setIsReplaceModalOpen(false)
          replaceForm.resetFields()
        }}
        footer={null}
        width={500}
        destroyOnClose
      >
        <Form
          form={replaceForm}
          layout="vertical"
          onFinish={handleReplacePart}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="replacedBy"
            label="Replaced By (Part Number)"
            rules={[{ required: true, message: 'Please enter replacement part number' }]}
          >
            <Input placeholder="Enter replacement part number" />
          </Form.Item>

          <Form.Item
            name="replacementDate"
            label="Replacement Date"
            rules={[{ required: true, message: 'Please select replacement date' }]}
          >
            <DatePicker
              style={{ width: '100%' }}
              placeholder="Select replacement date"
              format="YYYY-MM-DD"
            />
          </Form.Item>

          <Form.Item
            name="reason"
            label="Replacement Reason"
            rules={[{ required: true, message: 'Please select reason' }]}
          >
            <Select placeholder="Select reason">
              <Select.Option value="Faulty">Faulty</Select.Option>
              <Select.Option value="Worn Out">Worn Out</Select.Option>
              <Select.Option value="Upgrade">Upgrade</Select.Option>
              <Select.Option value="Preventive">Preventive Maintenance</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="operator"
            label="Replaced By"
            rules={[{ required: true, message: 'Please enter technician name' }]}
          >
            <Input placeholder="Enter technician name" />
          </Form.Item>

          <Form.Item
            name="notes"
            label="Notes"
          >
            <Input.TextArea placeholder="Replacement notes (optional)" rows={3} />
          </Form.Item>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'flex-end', 
            gap: '12px', 
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button onClick={() => setIsReplaceModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              type="primary" 
              htmlType="submit"
              loading={loading}
              style={{
                backgroundColor: '#ff4d4f',
                borderColor: '#ff4d4f'
              }}
            >
              Record Replacement
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Movement History Modal */}
      <Modal
        title={`Movement History`}
        open={isHistoryModalOpen}
        onCancel={() => setIsHistoryModalOpen(false)}
        footer={null}
        width={1400}
        destroyOnClose
      >
        {/* Spare assignment/unassignment history */}
        <div style={{ marginTop: 16 }}>
          {(() => {
            const historyData = (selectedPart ? [
              // Mocked examples to demonstrate schema; replace with API data when available
              {
                key: 'hist-1',
                partNumber: selectedPart.partNumber,
                date: '2024-08-12T09:10:00',
                station: 'Station A - Downtown Mall',
                cpid: 'CPID001',
                status: 'Assigned',
                damageReason: '-',
                reason: 'Installation',
                activity: 'Installation',
                warehouse: 'Main Warehouse'
              },
              {
                key: 'hist-2',
                partNumber: selectedPart.partNumber,
                date: '2024-08-18T15:30:00',
                station: 'Station A - Downtown Mall',
                cpid: 'CPID001',
                status: 'Damage Removal',
                damageReason: 'Electrical Fault',
                reason: 'Replacement',
                activity: 'Maintenance',
                warehouse: 'Service Center'
              },
              {
                key: 'hist-3',
                partNumber: selectedPart.partNumber,
                date: '2024-08-19T11:20:00',
                station: 'Warehouse A',
                cpid: '-',
                status: 'Unassigned',
                damageReason: '-',
                reason: 'Returned to stock',
                activity: 'Return',
                warehouse: 'Main Warehouse'
              }
            ] : []) as Array<{
              key: string
              partNumber: string
              date: string
              station: string
              cpid: string
              status: 'Assigned' | 'Damage Removal' | 'Unassigned'
              damageReason: string
              reason: string
              activity: string
              warehouse: string
            }>;

            const statusColor: Record<string, string> = {
              'Assigned': '#52c41a',
              'Unassigned': '#8c8c8c',
              'Damage Removal': '#fa8c16'
            };

            return (
              <Table
                columns={[
                  {
                    title: 'Part Number',
                    dataIndex: 'partNumber',
                    key: 'partNumber',
                    width: 150,
                    fixed: 'left',
                    render: (text: string) => (
                      <div style={{ 
                        color: '#E23151', 
                        fontWeight: 500,
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {text}
                      </div>
                    )
                  },
                  {
                    title: 'Date',
                    dataIndex: 'date',
                    key: 'date',
                    width: 220,
                    sorter: (a: any, b: any) => dayjs(a.date).unix() - dayjs(b.date).unix(),
                    render: (date: string) => (
                      <div style={{
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {dayjs(date).format('DD MMM YYYY HH:mm')}
                      </div>
                    )
                  },
                  {
                    title: 'Station',
                    dataIndex: 'station',
                    key: 'station',
                    width: 250,
                    render: (text: string) => (
                      <div style={{
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {text}
                      </div>
                    )
                  },
                  {
                    title: 'CPID',
                    dataIndex: 'cpid',
                    key: 'cpid',
                    width: 120,
                    render: (text: string) => (
                      <div style={{
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {text}
                      </div>
                    )
                  },
                  {
                    title: 'Status',
                    dataIndex: 'status',
                    key: 'status',
                    width: 150,
                    filters: [
                      { text: 'Assigned', value: 'Assigned' },
                      { text: 'Unassigned', value: 'Unassigned' },
                      { text: 'Damage Removal', value: 'Damage Removal' },
                    ],
                    onFilter: (value: any, record: any) => record.status === value,
                    render: (status: string) => (
                      <div style={{
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        <Tag style={{
                          color: statusColor[status] || '#8c8c8c',
                          borderColor: statusColor[status] || '#d9d9d9',
                          background: status === 'Assigned' ? '#f6ffed' : status === 'Damage Removal' ? '#fff7e6' : '#f5f5f5',
                          margin: 0
                        }}>
                          {status}
                        </Tag>
                      </div>
                    )
                  },
                  {
                    title: 'Damage Reason',
                    dataIndex: 'damageReason',
                    key: 'damageReason',
                    width: 180,
                    render: (text: string) => (
                      <div style={{
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {text && text !== '-' ? text : '-'}
                      </div>
                    )
                  },
                  {
                    title: 'Activity',
                    dataIndex: 'activity',
                    key: 'activity',
                    width: 150,
                    filters: [
                      { text: 'Installation', value: 'Installation' },
                      { text: 'Maintenance', value: 'Maintenance' },
                      { text: 'Return', value: 'Return' },
                    ],
                    onFilter: (value: any, record: any) => record.activity === value,
                    render: (activity: string) => (
                      <div style={{
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        <Tag color="blue" style={{ margin: 0 }}>{activity}</Tag>
                      </div>
                    )
                  },
                  {
                    title: 'Warehouse',
                    dataIndex: 'warehouse',
                    key: 'warehouse',
                    width: 150,
                    filters: [
                      { text: 'Main Warehouse', value: 'Main Warehouse' },
                      { text: 'Service Center', value: 'Service Center' },
                    ],
                    onFilter: (value: any, record: any) => record.warehouse === value,
                    render: (text: string) => (
                      <div style={{
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {text}
                      </div>
                    )
                  },
                  {
                    title: 'Reason',
                    dataIndex: 'reason',
                    key: 'reason',
                    width: 200,
                    render: (text: string) => (
                      <div style={{
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {text}
                      </div>
                    )
                  }
                ]}
                dataSource={historyData}
                pagination={false}
                size="small"
                // Sum of column widths: 150 + 220 + 250 + 120 + 150 + 180 + 150 + 150 + 200 = 1570
                scroll={{ y: 500, x: 1570 }}
                tableLayout="fixed"
                style={{ 
                  width: '100%',
                  tableLayout: 'fixed'
                }}
                className="movement-history-table"
                components={{
                  header: {
                    cell: (props: any) => (
                      <th 
                        {...props} 
                        style={{ 
                          ...props.style, 
                          height: '32px',
                          padding: '8px 16px',
                          verticalAlign: 'middle',
                          textAlign: 'left',
                          fontWeight: 600,
                          backgroundColor: '#fafafa',
                          borderBottom: '1px solid #f0f0f0'
                        }}
                      />
                    )
                  },
                  body: {
                    cell: (props: any) => (
                      <td 
                        {...props} 
                        style={{ 
                          ...props.style, 
                          height: '32px',
                          padding: '8px 16px',
                          verticalAlign: 'middle'
                        }}
                      />
                    )
                  }
                }}
              />
            );
          })()}
        </div>
      </Modal>


      {/* Edit Part Modal */}
      <Modal
        title={`Edit Spare`}
        open={isEditModalOpen}
        onCancel={() => {
          setIsEditModalOpen(false)
          editForm.resetFields()
          setShowDamageWarning(false)
        }}
        footer={null}
        width={800}
        destroyOnClose
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleEditSubmit}
          style={{ marginTop: 16 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item
              name="partNumber"
              label="Part Number"
              rules={[{ required: true, message: 'Please enter part number' }]}
            >
              <Select
                placeholder="Select part number"
                showSearch
                filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                options={partNumberOptions}
                allowClear
              />
            </Form.Item>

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
              <Select placeholder="Select category">
                {categoryOptions.map(option => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="supplier"
              label="Supplier"
              rules={[{ required: true, message: 'Please select supplier' }]}
            >
              <Select placeholder="Select supplier">
                {supplierOptions.map(option => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            {/* Current Stock removed as requested */}

            <Form.Item
              name="location"
              label="Warehouse"
              rules={[{ required: true, message: 'Please enter warehouse' }]}
            >
              <Select
                placeholder="Select warehouse"
                showSearch
                filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                options={locationOptions}
                allowClear
              />
            </Form.Item>


            <Form.Item
              name="batch"
              label="Batch Number"
              rules={[{ required: true, message: 'Please enter batch number' }]}
            >
              <Select
                placeholder="Select batch number"
                showSearch
                filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                options={batchOptions}
                allowClear
              />
            </Form.Item>
          </div>

          {/* Mark as Damaged Section */}
          <div style={{ 
            marginTop: '24px',
            padding: '16px',
            background: '#fff2e8',
            border: '1px solid #ffd591',
            borderRadius: '8px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <WarningOutlined style={{ color: '#fa8c16' }} />
              <Text strong style={{ color: '#d46b08' }}>Mark as Damaged</Text>
            </div>
            
            <Form.Item name="markAsDamaged" valuePropName="checked">
              <Checkbox 
                onChange={(e: any) => setShowDamageWarning(e.target.checked)}
                style={{ color: '#d46b08' }}
              >
                Mark this part as damaged and remove from stock
              </Checkbox>
            </Form.Item>

            {showDamageWarning && (
              <div style={{ 
                background: '#fafafa',
                border: '1px solid #d9d9d9',
                borderRadius: '6px',
                padding: '16px',
                marginTop: '16px'
              }}>
                <Text strong style={{ color: '#cf1322', marginBottom: '16px', display: 'block' }}>
                  Damage Details:
                </Text>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <Form.Item
                    name="damageReason"
                    label="Damage Reason"
                    rules={[{ required: true, message: 'Please select damage reason' }]}
                  >
                    <Select placeholder="Select damage reason">
                      <Select.Option value="Physical Damage">Physical Damage</Select.Option>
                      <Select.Option value="Water Damage">Water Damage</Select.Option>
                      <Select.Option value="Electrical Fault">Electrical Fault</Select.Option>
                      <Select.Option value="Manufacturing Defect">Manufacturing Defect</Select.Option>
                      <Select.Option value="Shipping Damage">Shipping Damage</Select.Option>
                      <Select.Option value="Expired">Expired</Select.Option>
                      <Select.Option value="Other">Other</Select.Option>
                    </Select>
                  </Form.Item>

                  <Form.Item
                    name="damageDate"
                    label="Damage Date"
                    rules={[{ required: true, message: 'Please select damage date' }]}
                  >
                    <DatePicker
                      style={{ width: '100%' }}
                      placeholder="Select damage date"
                      format="YYYY-MM-DD"
                    />
                  </Form.Item>

                  {/* Damaged Quantity removed as requested */}
                  {/* Reported By removed as requested */}

                  
                </div>

                <Form.Item
                  name="damageDescription"
                  label="Damage Description"
                  rules={[]}
                  style={{ marginTop: '12px' }}
                >
                  <Input.TextArea
                    placeholder="Describe the damage in detail"
                    rows={3}
                  />
                </Form.Item>
              </div>
            )}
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
              setIsEditModalOpen(false)
              editForm.resetFields()
              setShowDamageWarning(false)
            }}>
              Cancel
            </Button>
            <Button 
              type="primary" 
              htmlType="submit"
              loading={loading}
              style={{
                backgroundColor: showDamageWarning ? '#fa8c16' : '#E23151',
                borderColor: showDamageWarning ? '#fa8c16' : '#E23151'
              }}
            >
              {showDamageWarning ? 'Mark as Damaged' : 'Update Part'}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Edit Item Modal */}
      <Modal
        title={`Edit Item - ${selectedItemForEdit?.itemNumber || ''}`}
        open={isEditItemModalOpen}
        onCancel={() => {
          setIsEditItemModalOpen(false)
          editItemForm.resetFields()
          setShowDamageWarning(false)
        }}
        footer={null}
        width={800}
        destroyOnClose
      >
        <Form
          form={editItemForm}
          layout="vertical"
          onFinish={handleEditItemSubmit}
          style={{ marginTop: 16 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item
              name="itemNumber"
              label="Item Number"
              rules={[{ required: true, message: 'Item number is required' }]}
            >
              <Input disabled />
            </Form.Item>

            <Form.Item
              name="category"
              label="Category"
              rules={[{ required: true, message: 'Please select category' }]}
            >
              <Select placeholder="Select category" options={categoryOptions} />
            </Form.Item>

            <Form.Item
              name="itemName"
              label="Item Name"
              rules={[{ required: true, message: 'Please select item name' }]}
            >
              <Select
                placeholder="Select item name"
                showSearch
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                options={itemOptions}
              />
            </Form.Item>

            <Form.Item
              name="minQuantity"
              label="Min Quantity"
              rules={[{ required: true, message: 'Please enter min quantity' }]}
            >
              <InputNumber
                placeholder="Enter min quantity"
                style={{ width: '100%' }}
                min={0}
              />
            </Form.Item>

            <Form.Item
              name="totalQuantity"
              label="Total Quantity"
              rules={[{ required: true, message: 'Please enter total quantity' }]}
            >
              <InputNumber
                placeholder="Enter total quantity"
                style={{ width: '100%' }}
                min={1}
              />
            </Form.Item>

            <Form.Item
              name="sizeValue"
              label="Size Value"
              rules={[{ required: true, message: 'Please enter size value' }]}
            >
              <InputNumber
                placeholder="Enter size value"
                style={{ width: '100%' }}
                min={0}
              />
            </Form.Item>

            <Form.Item
              name="sizeUnit"
              label="Size Unit"
              rules={[{ required: true, message: 'Please select size unit' }]}
            >
              <Select
                placeholder="Select size unit"
                options={getSizeUnitOptions(editItemForm.getFieldValue('category'))}
              />
            </Form.Item>

            <Form.Item
              name="warrantyExpiry"
              label="Warranty Expiry"
              rules={[{ required: true, message: 'Please select warranty expiry date' }]}
            >
              <DatePicker
                style={{ width: '100%' }}
                placeholder="Select warranty expiry date"
                format="YYYY-MM-DD"
              />
            </Form.Item>
          </div>

          {/* Mark as Damaged Section */}
          <div style={{ 
            marginTop: '24px',
            padding: '16px',
            background: '#fff2e8',
            border: '1px solid #ffd591',
            borderRadius: '8px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <WarningOutlined style={{ color: '#fa8c16' }} />
              <Text strong style={{ color: '#d46b08' }}>Mark as Damaged</Text>
            </div>
            
            <Form.Item name="markAsDamaged" valuePropName="checked">
              <Checkbox 
                onChange={(e: any) => setShowDamageWarning(e.target.checked)}
                style={{ color: '#d46b08' }}
              >
                Mark this item as damaged and remove from stock
              </Checkbox>
            </Form.Item>

            {showDamageWarning && (
              <div style={{ 
                background: '#fafafa',
                border: '1px solid #d9d9d9',
                borderRadius: '6px',
                padding: '16px',
                marginTop: '16px'
              }}>
                <Text strong style={{ color: '#cf1322', marginBottom: '16px', display: 'block' }}>
                  Damage Details:
                </Text>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <Form.Item
                    name="damageReason"
                    label="Damage Reason"
                    rules={[{ required: true, message: 'Please select damage reason' }]}
                  >
                    <Select placeholder="Select damage reason">
                      <Select.Option value="Physical Damage">Physical Damage</Select.Option>
                      <Select.Option value="Water Damage">Water Damage</Select.Option>
                      <Select.Option value="Electrical Fault">Electrical Fault</Select.Option>
                      <Select.Option value="Manufacturing Defect">Manufacturing Defect</Select.Option>
                      <Select.Option value="Shipping Damage">Shipping Damage</Select.Option>
                      <Select.Option value="Expired">Expired</Select.Option>
                      <Select.Option value="Other">Other</Select.Option>
                    </Select>
                  </Form.Item>

                  <Form.Item
                    name="damageDate"
                    label="Damage Date"
                    rules={[{ required: true, message: 'Please select damage date' }]}
                  >
                    <DatePicker
                      style={{ width: '100%' }}
                      placeholder="Select damage date"
                      format="YYYY-MM-DD"
                    />
                  </Form.Item>
                </div>

                <Form.Item
                  name="damageDescription"
                  label="Damage Description"
                  rules={[]}
                  style={{ marginTop: '12px' }}
                >
                  <Input.TextArea
                    placeholder="Describe the damage in detail"
                    rows={3}
                  />
                </Form.Item>
              </div>
            )}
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
              setIsEditItemModalOpen(false)
              editItemForm.resetFields()
              setShowDamageWarning(false)
            }}>
              Cancel
            </Button>
            <Button 
              type="primary" 
              htmlType="submit"
              loading={loading}
              style={{
                backgroundColor: showDamageWarning ? '#fa8c16' : '#E23151',
                borderColor: showDamageWarning ? '#fa8c16' : '#E23151'
              }}
            >
              {showDamageWarning ? 'Mark as Damaged' : 'Update Item'}
            </Button>
          </div>
        </Form>
      </Modal>

    </div>
  )
}

export default SpareManagementPage
