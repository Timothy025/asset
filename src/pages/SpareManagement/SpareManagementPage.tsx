import React, { useState, useEffect, useMemo, useRef } from 'react'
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
  Form,
  Checkbox,
  Tooltip,
  Radio,
  Tabs,
  Upload,
  AutoComplete,
  Popover
} from 'antd'
import type { Key } from 'antd/es/table/interface'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faTriangleExclamation, faPlus, faEye, faCircleInfo, faCircleCheck, faCircleXmark, faSearch, faEllipsisVertical, faEdit, faTrash, faUpload, faFile, faImage, faVideo, faFileExport, faDownload, faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { WarningOutlined, RightOutlined, EditOutlined, DeleteOutlined, HomeOutlined, UploadOutlined, PictureOutlined } from '@ant-design/icons';
import dayjs from 'dayjs'
import './SpareManagementPage.css'
import AttachmentGallery from '../../components/AttachmentGallery'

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
  status: 'New' | 'Assigned' | 'Unassigned' | 'Operational' | 'Damaged'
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
  invoiceNumber?: string
  purchaseDate?: string
  sizeValue?: number
  sizeUnit?: string
  attachments?: string[]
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
  const [isUnassignModalOpen, setIsUnassignModalOpen] = useState(false)
  const [addSpareForm] = Form.useForm()
  const [moveForm] = Form.useForm()
  const [replaceForm] = Form.useForm()
  const [editForm] = Form.useForm()
  const [unassignForm] = Form.useForm()
  const selectedPartNumbersForAssign = Form.useWatch('partNumbers', moveForm)
  const [loading, setLoading] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedPart, setSelectedPart] = useState<SparePart | null>(null)
  const [showDamageWarning, setShowDamageWarning] = useState(false)
  const [selectedPartNumbers, setSelectedPartNumbers] = useState<string[]>([])
  const [attachmentFileList, setAttachmentFileList] = useState<any[]>([])
  
  // Watch part number changes in edit form
  const watchedPartNumbers = Form.useWatch('partNumber', editForm)
  
  // Update selected part numbers when form value changes
  useEffect(() => {
    if (watchedPartNumbers && Array.isArray(watchedPartNumbers)) {
      setSelectedPartNumbers(watchedPartNumbers)
    } else {
      setSelectedPartNumbers([])
    }
  }, [watchedPartNumbers])
  
  // Add spare part modal states
  const [partsList, setPartsList] = useState<any[]>([])
  const [editingPart, setEditingPart] = useState<any>(null)
  const [isEditingPart, setIsEditingPart] = useState(false)
  const [isAddingNewPart, setIsAddingNewPart] = useState(false)
  
  // Edit part modal states
  const [isEditPartModalOpen, setIsEditPartModalOpen] = useState(false)
  const [selectedPartForEdit, setSelectedPartForEdit] = useState<any>(null)
  const [editPartForm] = Form.useForm()

  // Tab state
  const [activeTab, setActiveTab] = useState('all')
  
  // Export Stock date picker state
  const [isExportStockModalOpen, setIsExportStockModalOpen] = useState(false)
  const [exportDateRange, setExportDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null)
  const [tempExportDateRange, setTempExportDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null)
  
  // Auto-filter state for navigation from Stock tab
  const [autoFilters, setAutoFilters] = useState<{
    partName?: string
    status?: string[]
  }>({})
  
  // Handle navigation from Stock tab to All tab with auto-filters
  const handleNavigateToAllTab = (partName: string) => {
    setAutoFilters({
      partName: partName,
      status: ['New', 'Operational']
    })
    setActiveTab('all')
  }
  
  // Clear auto-filters when tab changes or user manually filters
  const clearAutoFilters = () => {
    setAutoFilters({})
  }
  
  // Part details modal state
  const [isPartDetailsModalOpen, setIsPartDetailsModalOpen] = useState(false)
  const [selectedGroupedPart, setSelectedGroupedPart] = useState<any>(null)
  // Removed attachment modal usage

  // Keep attachments section height aligned with left info card height
  const leftInfoRef = useRef<HTMLDivElement | null>(null)
  const attachmentCarouselRef = useRef<HTMLDivElement | null>(null)
  const [attachmentsMaxHeight, setAttachmentsMaxHeight] = useState<number>(0)

  useEffect(() => {
    const measureHeights = () => {
      const h = leftInfoRef.current?.offsetHeight || 0
      if (h && h !== attachmentsMaxHeight) setAttachmentsMaxHeight(h)
    }
    // measure after content changes
    setTimeout(measureHeights, 0)
    // handle window resize
    window.addEventListener('resize', measureHeights)
    return () => window.removeEventListener('resize', measureHeights)
  }, [selectedGroupedPart, attachmentsMaxHeight])

  // Watch move reason for conditional fields
  const moveReason = Form.useWatch('reason', moveForm)
  
  // Watch charger type for conditional fields
  const chargerType = Form.useWatch('chargerType', moveForm)

  // Auto-sequencing for part numbers
  const generatePartNumber = (index: number) => {
    const baseNumber = 1000 + index
    return `ITM${String(baseNumber).padStart(4, '0')}`
  }

  // Add part to list
  const addPartToList = (partData: any) => {
    console.log('Adding part to list:', partData) // Debug log
    const newPart = {
      ...partData,
      id: Date.now().toString(),
      partNumber: partData.partNumber || [],
      key: Date.now().toString()
    }
    setPartsList([...partsList, newPart])
    addSpareForm.resetFields(['category', 'partName', 'totalQuantity', 'sizeValue', 'sizeUnit', 'warrantyExpiry'])
    message.success('Part added successfully!')
  }

  // Edit part in list
  const editPartInList = (partData: any) => {
    console.log('Editing part in list:', partData) // Debug log
    const updatedParts = partsList.map(part => 
      part.id === editingPart.id ? { ...part, ...partData } : part
    )
    setPartsList(updatedParts)
    setEditingPart(null)
    setIsEditingPart(false)
    addSpareForm.resetFields(['category', 'partName', 'totalQuantity', 'sizeValue', 'sizeUnit', 'warrantyExpiry'])
    message.success('Part updated successfully!')
  }

  // Remove part from list
  const removePartFromList = (partId: string) => {
    setPartsList(partsList.filter(part => part.id !== partId))
    message.success('Part removed successfully!')
  }

  // Open edit part modal
  const openEditPartModal = (part: any) => {
    setSelectedPartForEdit(part)
    setIsEditPartModalOpen(true)
    editPartForm.setFieldsValue({
      partNumber: part.partNumber,
      category: part.category,
      partName: part.partName,
      totalQuantity: part.totalQuantity,
      sizeValue: part.sizeValue,
      sizeUnit: part.sizeUnit,
      warrantyExpiry: part.warrantyExpiry ? dayjs(part.warrantyExpiry) : null
    })
  }

  // Function to group identical parts
  const groupIdenticalParts = (parts: SparePart[]) => {
    const grouped = parts.reduce((acc, part) => {
      const key = `${part.partName}-${part.category}`
      if (!acc[key]) {
        acc[key] = {
          key: key,
          partNumber: part.partNumber,
          partName: part.partName,
          category: part.category,
          supplier: part.supplier,
          currentStock: 0,
          minStock: part.minStock,
          maxStock: part.maxStock,
          unitCost: part.unitCost,
          totalValue: 0,
          location: part.location,
          status: part.status,
          lastUpdated: part.lastUpdated,
          nextDelivery: part.nextDelivery,
          criticality: part.criticality,
          compatibleChargers: part.compatibleChargers,
          sizeValue: part.sizeValue,
          sizeUnit: part.sizeUnit,
          detailedParts: []
        }
      }
      acc[key].currentStock += part.currentStock
      acc[key].totalValue += part.totalValue
      acc[key].detailedParts.push(part)
      return acc
    }, {} as Record<string, any>)

    return Object.values(grouped)
  }

  // Function to open part details modal
  const openPartDetailsModal = (groupedPart: any) => {
    // Inject mock attachments if none present
    const defaultAttachments = [
      {
        id: '1',
        name: 'invoice.pdf',
        type: 'document' as const,
        url: '/attachments/invoice-2024-001.pdf',
        size: '856 KB',
        uploadedBy: 'Accounts Team',
        uploadedAt: '2024-08-12T09:10:00Z'
      },
      {
        id: '2',
        name: 'receipt.pdf',
        type: 'document' as const,
        url: '/attachments/receipt-2024-001.pdf',
        size: '342 KB',
        uploadedBy: 'Accounts Team',
        uploadedAt: '2024-08-12T10:15:00Z'
      },
      {
        id: '3',
        name: 'invoice.pdf',
        type: 'document' as const,
        url: '/attachments/invoice-2024-002.pdf',
        size: '1.1 MB',
        uploadedBy: 'Accounts Team',
        uploadedAt: '2024-08-13T09:20:00Z'
      },
      {
        id: '4',
        name: 'receipt.pdf',
        type: 'document' as const,
        url: '/attachments/receipt-2024-002.pdf',
        size: '456 KB',
        uploadedBy: 'Accounts Team',
        uploadedAt: '2024-08-13T11:30:00Z'
      },
      {
        id: '5',
        name: 'invoice.pdf',
        type: 'document' as const,
        url: '/attachments/invoice-2024-003.pdf',
        size: '892 KB',
        uploadedBy: 'Accounts Team',
        uploadedAt: '2024-08-14T14:45:00Z'
      },
      {
        id: '6',
        name: 'receipt.pdf',
        type: 'document' as const,
        url: '/attachments/receipt-2024-003.pdf',
        size: '378 KB',
        uploadedBy: 'Accounts Team',
        uploadedAt: '2024-08-14T15:20:00Z'
      },
      {
        id: '7',
        name: 'Installation_Photo.jpg',
        type: 'image' as const,
        url: '/attachments/installation-photo.jpg',
        size: '1.2 MB',
        uploadedBy: 'Field Engineer',
        uploadedAt: '2024-08-13T11:22:00Z',
        thumbnail: '/attachments/installation-photo-thumb.jpg'
      },
      {
        id: '8',
        name: 'Spec_Sheet.docx',
        type: 'document' as const,
        url: '/attachments/spec-sheet.docx',
        size: '342 KB',
        uploadedBy: 'Supplier',
        uploadedAt: '2024-08-10T15:45:00Z'
      },
      {
        id: '9',
        name: 'Warranty_Certificate.pdf',
        type: 'document' as const,
        url: '/attachments/warranty-cert.pdf',
        size: '567 KB',
        uploadedBy: 'Supplier',
        uploadedAt: '2024-08-11T09:30:00Z'
      },
      {
        id: '10',
        name: 'Quality_Report.pdf',
        type: 'document' as const,
        url: '/attachments/quality-report.pdf',
        size: '723 KB',
        uploadedBy: 'Quality Team',
        uploadedAt: '2024-08-15T10:00:00Z'
      }
    ]

    const enriched = {
      ...groupedPart,
      attachments: groupedPart.attachments && groupedPart.attachments.length > 0
        ? groupedPart.attachments
        : defaultAttachments
    }

    setSelectedGroupedPart(enriched)
    setIsPartDetailsModalOpen(true)
  }

  // Handle edit part form submission
  const handleEditPartSubmit = async (values: any) => {
    setLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      if (values.markAsDamaged) {
        message.success('Part marked as damaged and removed from stock!')
        // Remove part from list
        setPartsList(partsList.filter(part => part.id !== selectedPartForEdit.id))
      } else {
        // Update part in list
        const updatedParts = partsList.map(part => 
          part.id === selectedPartForEdit.id ? { ...part, ...values } : part
        )
        setPartsList(updatedParts)
        message.success('Part updated successfully!')
      }
      
      setIsEditPartModalOpen(false)
      editPartForm.resetFields()
      setShowDamageWarning(false)
    } catch (error) {
      message.error('Failed to update part')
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

  // Part options mapped to categories to pre-populate category on selection
  const partOptions = [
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
      
      // Get current live CPID (this would come from the serial number context in real implementation)
      const currentLiveCPID = 'CPID001' // This should be dynamically determined from the serial number page context
      
      // Process each selected part number
      const selectedParts = values.partNumbers || []
      const assignmentData = {
        partNumbers: selectedParts,
        dateOfAssigning: values.dateOfAssigning,
        reason: values.reason || 'General Assignment',
        assignedToCPID: currentLiveCPID,
        serialNumber: selectedPart?.partNumber || 'Current Serial', // This should come from the serial number page context
        timestamp: new Date().toISOString()
      }
      
      console.log('Assigning parts:', assignmentData)
      
      // Show success message with details
      const partCount = selectedParts.length
      const partList = selectedParts.join(', ')
      message.success(`${partCount} part(s) assigned successfully to ${currentLiveCPID}! Parts: ${partList}`)
      
      setIsMoveModalOpen(false)
      moveForm.resetFields()
    } catch (error) {
      message.error('Failed to assign parts')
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
    setShowDamageWarning(false)
    
    // Mock attachment data for parts with attachments
    const mockAttachments = part.invoiceNumber ? [
      {
        uid: '1',
        name: `Invoice_${part.invoiceNumber}.pdf`,
        status: 'done',
        url: `/attachments/invoice-${part.invoiceNumber}.pdf`,
        size: 856000
      },
      {
        uid: '2',
        name: `Spec_${part.partNumber}.docx`,
        status: 'done',
        url: `/attachments/spec-${part.partNumber}.docx`,
        size: 342000
      }
    ] : []
    
    // Set attachment file list
    setAttachmentFileList(mockAttachments)
    
    // Pre-populate form with current values
    editForm.setFieldsValue({
      partNumber: [part.partNumber], // Changed to array for multiple select
      partName: part.partName,
      category: part.category,
      supplier: part.supplier,
      batchNumber: part.batch,
      minStock: part.minStock,
      sizeValue: part.sizeValue,
      sizeUnit: part.sizeUnit,
      // Set default values for new fields if not available
      invoiceNumber: part.invoiceNumber || '',
      purchaseDate: part.purchaseDate ? dayjs(part.purchaseDate) : null,
      warehouse: part.location
    })
  }

  const openUnassignModal = (part: SparePart) => {
    setSelectedPart(part)
    setIsUnassignModalOpen(true)
    unassignForm.setFieldsValue({
      partNumber: part.partNumber,
      partName: part.partName,
      currentLocation: part.location
    })
  }

  const handleUnassign = async () => {
    try {
      setLoading(true)
      const values = await unassignForm.validateFields()
      
      // Here you would typically make an API call to unassign the part
      console.log('Unassigning part:', values)
      
      message.success('Part unassigned successfully')
      setIsUnassignModalOpen(false)
      unassignForm.resetFields()
      
      // Refresh the data or update the part status
      // You might want to update the part status to 'In Stock' or similar
      
    } catch (error) {
      message.error('Failed to unassign part')
    } finally {
      setLoading(false)
    }
  }

  // Handle delete part
  const handleDeletePart = (part: SparePart) => {
    Modal.confirm({
      title: 'Delete Spare Part',
      content: `Are you sure you want to delete "${part.partName}" (${part.partNumber})? This action cannot be undone.`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk() {
        // Simulate API call
        message.success(`Spare part "${part.partName}" deleted successfully!`)
        // In real implementation, you would call an API to delete the part
        // and update the sparePartsData state
      },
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
      status: 'New',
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
      },
      invoiceNumber: 'INV-2024-001',
      purchaseDate: '2024-08-10',
      sizeValue: 50,
      sizeUnit: 'kW'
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
      status: 'Unassigned',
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
      },
      invoiceNumber: 'INV-2024-002',
      purchaseDate: '2024-08-08',
      sizeValue: 7,
      sizeUnit: 'kW'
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
      status: 'Damaged',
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
      },
      invoiceNumber: 'INV-2024-003',
      purchaseDate: '2024-08-05'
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
      status: 'New',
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
      },
      invoiceNumber: 'INV-2024-004',
      purchaseDate: '2024-08-12',
      sizeValue: 120,
      sizeUnit: 'mm'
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
      status: 'New',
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
      },
      invoiceNumber: 'INV-2024-005',
      purchaseDate: '2024-08-11'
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
      status: 'New',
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
      },
      invoiceNumber: 'INV-2024-006',
      purchaseDate: '2024-08-09',
      sizeValue: 3,
      sizeUnit: 'm'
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
      status: 'Unassigned',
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
      },
      invoiceNumber: 'INV-2024-007',
      purchaseDate: '2024-08-07'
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
      status: 'New',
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
      },
      invoiceNumber: 'INV-2024-008',
      purchaseDate: '2024-08-13'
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
    if (activeTab === 'all') {
      // Combine both spare parts and archived data
      let allData = [...sparePartsData, ...archivedSpareItemsData]
      
      // Apply auto-filters first
      if (autoFilters.partName) {
        allData = allData.filter(part =>
          part.partName.toLowerCase().includes(autoFilters.partName!.toLowerCase())
        )
      }
      
      if (autoFilters.status && autoFilters.status.length > 0) {
        allData = allData.filter(part =>
          autoFilters.status!.includes(part.status)
        )
      }
      
      // Search filter
      if (searchValue) {
        allData = allData.filter(part =>
          part.partNumber.toLowerCase().includes(searchValue.toLowerCase()) ||
          part.partName.toLowerCase().includes(searchValue.toLowerCase()) ||
          part.category.toLowerCase().includes(searchValue.toLowerCase()) ||
          part.supplier.toLowerCase().includes(searchValue.toLowerCase()) ||
          part.location.toLowerCase().includes(searchValue.toLowerCase())
        )
      }
      
      // Group identical parts for all tab
      return groupIdenticalParts(allData)
    } else if (activeTab === 'spare-parts') {
      let filtered = sparePartsData
      
      // Search filter
      if (searchValue) {
        filtered = filtered.filter(part =>
          part.partNumber.toLowerCase().includes(searchValue.toLowerCase()) ||
          part.partName.toLowerCase().includes(searchValue.toLowerCase()) ||
          part.category.toLowerCase().includes(searchValue.toLowerCase()) ||
          part.supplier.toLowerCase().includes(searchValue.toLowerCase()) ||
          part.location.toLowerCase().includes(searchValue.toLowerCase())
        )
      }
      
      // Group identical parts for spare-parts tab
      return groupIdenticalParts(filtered)
    } else {
      let filtered = archivedSpareItemsData
      
      // Search filter for archived items
      if (searchValue) {
        filtered = filtered.filter(part =>
          part.partNumber.toLowerCase().includes(searchValue.toLowerCase()) ||
          part.partName.toLowerCase().includes(searchValue.toLowerCase()) ||
          part.category.toLowerCase().includes(searchValue.toLowerCase()) ||
          part.supplier.toLowerCase().includes(searchValue.toLowerCase()) ||
          part.location.toLowerCase().includes(searchValue.toLowerCase())
        )
      }
      
      return filtered
    }
  }, [activeTab, sparePartsData, archivedSpareItemsData, searchValue, autoFilters])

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
      case 'New':
        return 'blue'
      case 'Assigned':
        return 'green'
      case 'Unassigned':
        return 'orange'
      case 'Operational':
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
      title: 'Part',
      dataIndex: 'partName',
      key: 'part',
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
              icon={<FontAwesomeIcon icon={faSearch} />}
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
            <div style={{ fontWeight: 500 }}>{firstNumber}</div>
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
              icon={<FontAwesomeIcon icon={faSearch} />}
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
              icon={<FontAwesomeIcon icon={faSearch} />}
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
              icon={<FontAwesomeIcon icon={faSearch} />}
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
              icon={<FontAwesomeIcon icon={faSearch} />}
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
      title: 'Invoice Number',
      dataIndex: 'invoiceNumber',
      key: 'invoiceNumber',
      width: 140,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => (a.invoiceNumber || '').localeCompare(b.invoiceNumber || ''),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search invoice number"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<FontAwesomeIcon icon={faSearch} />}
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
        (record.invoiceNumber || '').toLowerCase().includes(String(value).toLowerCase()),
      render: (text: string) => text || '-',
    },
    {
      title: 'Purchase Date',
      dataIndex: 'purchaseDate',
      key: 'purchaseDate',
      width: 120,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => {
        const dateA = a.purchaseDate ? dayjs(a.purchaseDate).unix() : 0
        const dateB = b.purchaseDate ? dayjs(b.purchaseDate).unix() : 0
        return dateA - dateB
      },
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <DatePicker
            placeholder="Filter by purchase date"
            value={selectedKeys[0] ? dayjs(selectedKeys[0]) : null}
            onChange={(date) => setSelectedKeys(date ? [date.format('YYYY-MM-DD')] : [])}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<FontAwesomeIcon icon={faSearch} />}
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
        record.purchaseDate ? dayjs(record.purchaseDate).format('YYYY-MM-DD') === String(value) : false,
      render: (date: string) => date ? dayjs(date).format('DD MMM YYYY') : '-',
    },
    {
      title: 'Size',
      key: 'size',
      width: 100,
      ellipsis: true,
      sorter: (a: SparePart, b: SparePart) => {
        const sizeA = a.sizeValue || 0
        const sizeB = b.sizeValue || 0
        return sizeA - sizeB
      },
      render: (_: any, record: SparePart) => {
        const sizeValue = record.sizeValue || 0
        const sizeUnit = record.sizeUnit || ''
        return sizeValue > 0 ? `${sizeValue} ${sizeUnit}` : '-'
      },
    },
    {
      title: 'Activity',
      key: 'activity',
      width: 120,
      render: (text: string, record: SparePart) => (
        <Button 
          type="link" 
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            openHistoryModal(record);
          }}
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
        <div 
          style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}
          onClick={(e) => e.stopPropagation()}
        >
          <Button 
            type="text" 
            icon={<EditOutlined style={{ color: '#E23151' }} />} 
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              openEditModal(record);
            }}
            title="Edit Part"
          />
          <Button 
            type="text" 
            icon={<DeleteOutlined style={{ color: '#ff4d4f' }} />} 
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              handleDeletePart(record);
            }}
            title="Delete Part"
          />
        </div>
      ),
    },
  ]

  // Stock tab columns - with navigation to All tab
  const stockColumns = [
    {
      title: 'Part Name',
      dataIndex: 'partName',
      key: 'partName',
      width: 200,
      ellipsis: true,
      sorter: (a: any, b: any) => a.partName.localeCompare(b.partName),
      render: (text: string, record: any) => (
        <Button 
          type="link" 
          onClick={() => handleNavigateToAllTab(text)}
          style={{ padding: 0, fontWeight: 500, color: '#000000' }}
        >
          {text}
        </Button>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      ellipsis: true,
      sorter: (a: any, b: any) => a.category.localeCompare(b.category),
      render: (text: string) => (
        <Tag color="blue">{text}</Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      ellipsis: true,
      sorter: (a: any, b: any) => a.status.localeCompare(b.status),
      render: (status: string) => {
        const color = getStatusColor(status)
        return <Tag color={color}>{status}</Tag>
      },
    },
    {
      title: 'Current Stock',
      dataIndex: 'currentStock',
      key: 'currentStock',
      width: 100,
      ellipsis: true,
      sorter: (a: any, b: any) => a.currentStock - b.currentStock,
      render: (stock: number, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontWeight: 500 }}>{stock}</span>
          {record.detailedParts && record.detailedParts.length > 1 && (
            <Tooltip title={`${record.detailedParts.length} instances`}>
              <Tag color="blue" style={{ fontSize: '10px', padding: '0 4px' }}>
                {record.detailedParts.length}
              </Tag>
            </Tooltip>
          )}
          {stock < record.minStock && (
            <Tooltip title="Stock is less than minimum quantity">
              <WarningOutlined style={{ color: '#ff4d4f' }} />
            </Tooltip>
          )}
        </div>
      ),
    },
    {
      title: 'Last Updated',
      dataIndex: 'lastUpdated',
      key: 'lastUpdated',
      width: 120,
      ellipsis: true,
      sorter: (a: any, b: any) => dayjs(a.lastUpdated).unix() - dayjs(b.lastUpdated).unix(),
      render: (date: string) => dayjs(date).format('DD MMM YYYY'),
    },
    {
      title: 'Activity',
      key: 'activity',
      width: 120,
      render: (text: string, record: any) => (
        <Button 
          type="link" 
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            openHistoryModal(record.detailedParts[0]);
          }}
          style={{ color: '#E23151', padding: 0 }}
        >
          View History
        </Button>
      ),
    }
  ]

  // All tab columns - with filters and details modal
  const sparePartsColumns = [
    {
      title: 'Part Name',
      dataIndex: 'partName',
      key: 'partName',
      width: 200,
      ellipsis: true,
      sorter: (a: any, b: any) => a.partName.localeCompare(b.partName),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search part name"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => confirm()}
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
      onFilter: (value: any, record: any) =>
        record.partName.toLowerCase().includes(value.toLowerCase()),
      render: (text: string, record: any) => (
        <Button 
          type="link" 
          onClick={() => openPartDetailsModal(record)}
          style={{ padding: 0, fontWeight: 500, color: '#000000' }}
        >
          {text}
        </Button>
      ),
    },
    {
      title: 'Part Number',
      dataIndex: 'partNumber',
      key: 'partNumber',
      width: 150,
      ellipsis: true,
      sorter: (a: any, b: any) => a.partNumber.localeCompare(b.partNumber),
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
      onFilter: (value: any, record: any) =>
        record.partNumber.toLowerCase().includes(value.toLowerCase()),
      render: (text: string) => (
        <span style={{ fontWeight: 500 }}>{text}</span>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      ellipsis: true,
      sorter: (a: any, b: any) => a.category.localeCompare(b.category),
      render: (text: string) => (
        <Tag color="blue">{text}</Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      ellipsis: true,
      filters: [
        { text: 'New', value: 'New' },
        { text: 'Assigned', value: 'Assigned' },
        { text: 'Unassigned', value: 'Unassigned' },
        { text: 'Operational', value: 'Operational' },
        { text: 'Damaged', value: 'Damaged' },
      ],
      onFilter: (value: any, record: any) => record.status === value,
      render: (status: string) => {
        const color = getStatusColor(status)
        return <Tag color={color}>{status}</Tag>
      },
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
      width: 120,
      ellipsis: true,
      sorter: (a: any, b: any) => a.location.localeCompare(b.location),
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
      onFilter: (value: any, record: any) =>
        record.location.toLowerCase().includes(value.toLowerCase()),
      render: (text: string) => (
        <span style={{ fontWeight: 500 }}>{text}</span>
      ),
    },
    {
      title: 'Last Updated',
      dataIndex: 'lastUpdated',
      key: 'lastUpdated',
      width: 120,
      ellipsis: true,
      sorter: (a: any, b: any) => dayjs(a.lastUpdated).unix() - dayjs(b.lastUpdated).unix(),
      render: (date: string) => dayjs(date).format('DD MMM YYYY'),
    },
    {
      title: 'Activity',
      key: 'activity',
      width: 120,
      render: (text: string, record: any) => (
        <Button 
          type="link" 
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            openHistoryModal(record.detailedParts[0]);
          }}
          style={{ color: '#E23151', padding: 0 }}
        >
          View History
        </Button>
      ),
    }
  ]

  // Archive columns - without Stock and Min Quantity, with Reason column
  const archiveColumns = [
    {
      title: 'Part',
      dataIndex: 'partName',
      key: 'part',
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
        <span style={{ fontWeight: 500 }}>{text}</span>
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
              icon={<FontAwesomeIcon icon={faSearch} />}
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
      title: 'Updated by',
      key: 'updatedBy',
      dataIndex: ['movementHistory', '0', 'operator'],
      width: 140,
      ellipsis: true,
      render: (_: any, record: any) => {
        const last = (record.movementHistory || []).slice(-1)[0]
        return <div style={{ color: '#595959' }}>{last?.operator || '-'}</div>
      }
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
              icon={<FontAwesomeIcon icon={faSearch} />}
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
    // Updated by column already added above; avoid duplicate
    {
      title: 'Activity',
      key: 'activity',
      width: 120,
      render: (text: string, record: SparePart) => (
        <Button 
          type="link" 
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            openHistoryModal(record);
          }}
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
            { title: 'Spare Parts Management' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h1>Spare Parts Management</h1>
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
              placeholder="Search for parts, suppliers, locations..."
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
              icon={<FontAwesomeIcon icon={faPlus} />}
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
              icon={<FontAwesomeIcon icon={faEdit} />}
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
              Assign Spare
            </Button>
            {activeTab === 'spare-parts' && (
              <Button
                type="default"
                size="large"
                icon={<FontAwesomeIcon icon={faDownload} />}
                onClick={() => {
                  setIsExportStockModalOpen(true)
                  setTempExportDateRange(exportDateRange)
                }}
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
                Export Stock
              </Button>
            )}
          </div>
        </div>
      </div>


      <div className="page-content">
        <div className="table-section">
          <Tabs
            activeKey={activeTab}
            onChange={(key) => {
              setActiveTab(key)
              clearAutoFilters()
            }}
            items={[
              {
                key: 'all',
                label: 'All',
                children: (
                  <Table
                    columns={sparePartsColumns}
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
                    onRow={(record) => ({
                      onClick: (event: React.MouseEvent) => {
                        // Check if the click target is within the Actions column
                        const target = event.target as HTMLElement;
                        const actionsCell = target.closest('td[data-column-key="actions"]');
                        
                        // If clicked on Actions column, don't open details modal
                        if (actionsCell) {
                          return;
                        }
                        
                        // Otherwise, open the part details modal
                        openPartDetailsModal(record);
                      },
                      style: { cursor: 'pointer' }
                    })}
                  />
                )
              },
              {
                key: 'spare-parts',
                label: 'Stock',
                children: (
                  <Table
                    columns={stockColumns}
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
                    onRow={(record) => ({
                      onClick: (event: React.MouseEvent) => {
                        // Check if the click target is within the Actions column
                        const target = event.target as HTMLElement;
                        const actionsCell = target.closest('td[data-column-key="actions"]');
                        
                        // If clicked on Actions column, don't open details modal
                        if (actionsCell) {
                          return;
                        }
                        
                        // Otherwise, open the part details modal
                        openPartDetailsModal(record);
                      },
                      style: { cursor: 'pointer' }
                    })}
                  />
                )
              },
                {
                  key: 'archive',
                  label: 'Archive',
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
                    onRow={(record) => ({
                      onClick: (event: React.MouseEvent) => {
                        // Check if the click target is within the Activity column
                        const target = event.target as HTMLElement;
                        const activityCell = target.closest('td[data-column-key="activity"]');
                        
                        // If clicked on Activity column, don't open details modal
                        if (activityCell) {
                          return;
                        }
                        
                        // Otherwise, open the part details modal
                        openPartDetailsModal(record);
                      },
                      style: { cursor: 'pointer' }
                    })}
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
            setPartsList([])
            setEditingPart(null)
            setIsEditingPart(false)
            setIsAddingNewPart(false)
        }}
        footer={null}
        width={1800}
        destroyOnClose
      >
        <Form
          form={addSpareForm}
          layout="vertical"
          onFinish={isEditingPart ? editPartInList : addPartToList}
          onFinishFailed={(errorInfo) => {
            console.log('Form validation failed:', errorInfo)
            message.error('Please fill in all required fields')
          }}
          style={{ marginTop: 16 }}
        >
          {/* Header Fields - Invoice, Purchase Date, Batch, Supplier, Warehouse, Attachments */}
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
              rules={[]}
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

            <Form.Item
              name="attachments"
              label="Attachments"
            >
              <Upload
                name="files"
                multiple
                action="/api/upload"
                showUploadList={{
                  showPreviewIcon: true,
                  showRemoveIcon: true,
                  showDownloadIcon: true
                }}
                style={{ width: '100%' }}
                beforeUpload={(file) => {
                  const isLt10M = file.size / 1024 / 1024 < 10;
                  if (!isLt10M) {
                    message.error('File must be smaller than 10MB!');
                    return Upload.LIST_IGNORE;
                  }
                  return true;
                }}
                onChange={(info) => {
                  const { status } = info.file;
                  if (status === 'done') {
                    message.success(`${info.file.name} uploaded`);
                  } else if (status === 'error') {
                    message.error(`${info.file.name} upload failed`);
                  }
                }}
              >
                <Button block size="middle" icon={<FontAwesomeIcon icon={faUpload} />}>Add Attachment</Button>
              </Upload>
            </Form.Item>
            
          </div>

          {/* Parts Table Section */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h4 style={{ margin: 0 }}>Parts</h4>
              <Button 
                type="primary" 
                icon={<FontAwesomeIcon icon={faPlus} />}
                onClick={() => {
                  const newPart = {
                    id: `new-${Date.now()}`,
                    partNumber: [],
                    category: '',
                    partName: '',
                    totalQuantity: 0,
                    sizeValue: 0,
                    sizeUnit: '',
                    warrantyExpiry: null,
                    isNew: true,
                    isEditing: true
                  }
                  setPartsList([newPart, ...partsList])
                  setIsAddingNewPart(true)
                }}
                style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
              >
                Add Part
              </Button>
            </div>

            {/* Parts Table */}
            <Table
              dataSource={partsList}
              columns={[
                {
                  title: 'Part Number',
                  dataIndex: 'partNumber',
                  key: 'partNumber',
                  width: 200,
                  render: (text, record) => {
                    if (record.isNew && record.isEditing) {
                      // Auto-generate part number series based on total quantity
                      const totalQty = record.totalQuantity || 1
                      const baseNumber = 1000 + partsList.indexOf(record)
                      const partNumbers = Array.from({ length: totalQty }, (_, i) => 
                        `ITM${String(baseNumber + i).padStart(4, '0')}`
                      )
                      
                      // Update the part number in the record
                      if (!Array.isArray(record.partNumber) || record.partNumber.length !== partNumbers.length) {
                        const updatedParts = partsList.map(part => 
                          part.id === record.id ? { ...part, partNumber: partNumbers } : part
                        )
                        setPartsList(updatedParts)
                      }
                      
                      return (
                        <div style={{ 
                          padding: '8px 12px', 
                          backgroundColor: '#f5f5f5', 
                          borderRadius: '4px',
                          border: '1px solid #d9d9d9',
                          fontSize: '12px',
                          lineHeight: '1.4'
                        }}>
                          {partNumbers[0]}
                        </div>
                      )
                    }
                    return Array.isArray(text) ? text.join(', ') : (text || '-')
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
                             const updatedParts = partsList.map(part => 
                               part.id === record.id ? { ...part, category: value } : part
                             )
                             setPartsList(updatedParts)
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
                  title: 'Part Name',
                  dataIndex: 'partName',
                  key: 'partName',
                  width: 150,
                  render: (text, record) => {
                    if (record.isNew && record.isEditing) {
                      return (
                        <Select
                          placeholder="Select part name"
                          value={text}
                          onChange={(value) => {
                            const updatedParts = partsList.map(part => 
                              part.id === record.id ? { ...part, partName: value } : part
                            )
                            setPartsList(updatedParts)
                            
                            // Auto-save when all required fields are filled
                            const updatedPart = { ...record, partName: value }
                            if (updatedPart.category && updatedPart.partName && updatedPart.totalQuantity && updatedPart.partNumber && updatedPart.partNumber.length > 0) {
                              const finalPart = {
                                ...updatedPart,
                                isNew: false,
                                isEditing: false
                              }
                              const finalParts = partsList.map(part => 
                                part.id === record.id ? finalPart : part
                              )
                              setPartsList(finalParts)
                              setIsAddingNewPart(false)
                              message.success('Part added successfully!')
                            }
                          }}
                          style={{ width: '100%' }}
                          showSearch
                          filterOption={(input, option) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                          }
                          options={partOptions}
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
                             const updatedParts = partsList.map(part => 
                               part.id === record.id ? { ...part, totalQuantity: value || 0 } : part
                             )
                             setPartsList(updatedParts)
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
                               const updatedParts = partsList.map(part => 
                                 part.id === record.id ? { ...part, sizeValue: value || 0 } : part
                               )
                               setPartsList(updatedParts)
                             }}
                            style={{ width: '60%' }}
                            min={0}
                          />
                          <Select
                            placeholder="Unit"
                            value={record.sizeUnit}
                             onChange={(value) => {
                               const updatedParts = partsList.map(part => 
                                 part.id === record.id ? { ...part, sizeUnit: value } : part
                               )
                               setPartsList(updatedParts)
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
                             const updatedParts = partsList.map(part => 
                               part.id === record.id ? { ...part, warrantyExpiry: date ? date.format('YYYY-MM-DD') : null } : part
                             )
                             setPartsList(updatedParts)
                           }}
                          style={{ width: '100%' }}
                          format="YYYY-MM-DD"
                        />
                      )
                    }
                    return date ? dayjs(date).format('DD MMM YYYY') : '-'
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
                              removePartFromList(record.id)
                              setIsAddingNewPart(false)
                            }}
                            icon={<FontAwesomeIcon icon={faCircleXmark} />}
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
                          onClick={() => openEditPartModal(record)}
                          style={{ padding: 0, color: '#E23151' }}
                        >
                          Edit
                        </Button>
                        <Button 
                          type="link" 
                          size="small"
                          onClick={() => removePartFromList(record.id)}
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
                 setPartsList([])
                 setEditingPart(null)
                 setIsEditingPart(false)
              }}
            >
              Cancel
            </Button>
            <Button 
              type="primary" 
              onClick={handleAddSpareSubmit}
              loading={loading}
              disabled={partsList.length === 0}
              style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
            >
              Save All Parts
            </Button>
          </div>

        </Form>
      </Modal>

      {/* Assign Part Modal */}
      <Modal
        title="Assign Spare Part"
        open={isMoveModalOpen}
        onCancel={() => {
          setIsMoveModalOpen(false)
          moveForm.resetFields()
        }}
        footer={null}
        width={500}
        destroyOnClose
      >
        <Form
          form={moveForm}
          layout="vertical"
          onFinish={handleMovePart}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="partNumbers"
            label="Part Number"
            rules={[{ required: true, message: 'Please select at least one part number' }]}
            extra={
              selectedPartNumbersForAssign && selectedPartNumbersForAssign.length > 0 ? (() => {
                const lowStockParts = selectedPartNumbersForAssign.filter((partNumber: string) => {
                  const spare = sparePartsData.find(s => s.partNumber === partNumber)
                  return spare && spare.currentStock <= spare.minStock
                })

                if (lowStockParts.length === 0) return undefined

                return (
                  <div style={{
                    marginTop: 8,
                    padding: '8px 12px',
                    backgroundColor: '#fff7e6',
                    border: '1px solid #ffd591',
                    borderRadius: 4,
                    color: '#d46b08',
                    fontSize: 13,
                    lineHeight: '1.5'
                  }}>
                    Warning - Stock of the selected item "{lowStockParts.map((partNumber: string) => {
                      const spare = sparePartsData.find(s => s.partNumber === partNumber)
                      return spare?.partName || partNumber
                    }).join(', ')}" is lesser than minimum quantity.
                  </div>
                )
              })() : undefined
            }
          >
            <Select
              mode="multiple"
              placeholder="Search and select part numbers"
              showSearch
              optionFilterProp="label"
              maxTagCount="responsive"
              options={sparePartsData
                .filter(part => part.status === 'New' || part.status === 'Unassigned')
                .map(part => ({
                  value: part.partNumber,
                  label: part.partNumber
                }))}
              optionRender={(option) => {
                const spare = sparePartsData.find(s => s.partNumber === option.data.value)
                if (!spare) return option.label
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.3 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 600, color: '#E23151' }}>{option.data.value}</span>
                      <span style={{ fontSize: 12, color: '#666' }}>Stock: {spare.currentStock}</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#333' }}>{spare.partName}</div>
                    <div style={{ fontSize: 11, color: '#777' }}>
                      {spare.category} • {spare.supplier} • Loc {spare.location} • Batch {spare.batch}
                    </div>
                  </div>
                )
              }}
            />
          </Form.Item>


          <Form.Item
            name="chargerType"
            label="Charger Type"
            rules={[{ required: true, message: 'Please select charger type' }]}
            initialValue="network"
          >
            <Radio.Group optionType="button" buttonStyle="solid">
              <Radio.Button value="network">Network Charger</Radio.Button>
              <Radio.Button value="client">Client Charger</Radio.Button>
            </Radio.Group>
          </Form.Item>

          {chargerType === 'network' && (
            <>
              <Form.Item
                name="station"
                label="Select Station"
                rules={[{ required: true, message: 'Please select station' }]}
              >
                <Select placeholder="Select station" showSearch>
                  <Select.Option value="downtown">Downtown Station</Select.Option>
                  <Select.Option value="business-park">Business Park Station</Select.Option>
                  <Select.Option value="airport">Airport Station</Select.Option>
                  <Select.Option value="mall">Shopping Mall Station</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="chargePoint"
                label="Select charge point (optional)"
              >
                <Select placeholder="Select charge point (optional)" showSearch allowClear>
                  <Select.Option value="CP001">CP001</Select.Option>
                  <Select.Option value="CP002">CP002</Select.Option>
                  <Select.Option value="CP003">CP003</Select.Option>
                  <Select.Option value="CP004">CP004</Select.Option>
                </Select>
              </Form.Item>
            </>
          )}

          {chargerType === 'client' && (
            <>
              <Form.Item
                name="customer"
                label="Select Customer"
                rules={[{ required: true, message: 'Please select customer' }]}
              >
                <Select placeholder="Select customer" showSearch>
                  <Select.Option value="acme">Acme Logistics Pvt Ltd</Select.Option>
                  <Select.Option value="globex">Globex Corporation</Select.Option>
                  <Select.Option value="initech">Initech Energy</Select.Option>
                  <Select.Option value="techcorp">TechCorp Solutions</Select.Option>
                  <Select.Option value="greenenergy">Green Energy Co</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="serialNumber"
                label="Serial Number"
                rules={[{ required: true, message: 'Please enter serial number' }]}
              >
                <Input placeholder="Enter serial number" />
              </Form.Item>
            </>
          )}

          <Form.Item
            name="dateOfAssigning"
            label="* Date of Assigning"
            rules={[{ required: true, message: 'Please select date of assigning' }]}
          >
            <DatePicker
              style={{ width: '100%' }}
              placeholder="Select date of assigning"
              format="DD MMM YYYY"
            />
          </Form.Item>

          <Form.Item
            name="reason"
            label="Assignment Reason (optional)"
            rules={[]}
          >
            <Select 
              placeholder="Select assignment reason"
            >
              <Select.Option value="Installation">Installation</Select.Option>
              <Select.Option value="Replacement">Replacement</Select.Option>
              <Select.Option value="Maintenance">Maintenance</Select.Option>
              <Select.Option value="Upgrade">Upgrade</Select.Option>
              <Select.Option value="Preventive">Preventive Maintenance</Select.Option>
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
              Assign Part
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
                    render: (text: string) => (
                      <div style={{
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontWeight: 500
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
                    title: 'Updated by',
                    dataIndex: 'operator',
                    key: 'operator',
                    width: 150,
                    render: (text: string) => (
                      <div style={{
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {text || '-'}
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
                // Sum of column widths: 150 + 220 + 250 + 120 + 150 + 150 + 150 + 150 + 200 = 1540
                scroll={{ y: 500, x: 1540 }}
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
          setAttachmentFileList([])
        }}
        footer={null}
        width={1800}
        destroyOnClose
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleEditSubmit}
          style={{ marginTop: 16 }}
        >

          {/* Header Fields - Invoice, Purchase Date, Batch, Supplier, Warehouse */}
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
              rules={[]}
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
            <Form.Item
              name="attachments"
              label="Attachments"
            >
              <Upload
                name="files"
                multiple
                action="/api/upload"
                fileList={attachmentFileList}
                showUploadList={{
                  showPreviewIcon: true,
                  showRemoveIcon: true,
                  showDownloadIcon: true
                }}
                style={{ width: '100%' }}
                beforeUpload={(file) => {
                  const isLt10M = file.size / 1024 / 1024 < 10;
                  if (!isLt10M) {
                    message.error('File must be smaller than 10MB!');
                    return Upload.LIST_IGNORE;
                  }
                  return true;
                }}
                onChange={(info) => {
                  const { status } = info.file;
                  if (status === 'done') {
                    message.success(`${info.file.name} uploaded`);
                  } else if (status === 'error') {
                    message.error(`${info.file.name} upload failed`);
                  }
                  // Update file list state
                  setAttachmentFileList(info.fileList)
                  // Update form field with current file list
                  editForm.setFieldsValue({ attachments: info.fileList })
                }}
                onRemove={(file) => {
                  const newList = attachmentFileList.filter((f: any) => f.uid !== file.uid)
                  setAttachmentFileList(newList)
                  editForm.setFieldsValue({ attachments: newList })
                  return true
                }}
              >
                <Button block size="middle" icon={<FontAwesomeIcon icon={faUpload} />}>Add Attachment</Button>
              </Upload>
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
              <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#fa8c16' }} />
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
                    label="Damage Reason (Optional)"
                    rules={[]}
                  >
                    <AutoComplete
                      placeholder="Enter or select damage reason"
                      options={[
                        { value: 'Physical Damage' },
                        { value: 'Water Damage' },
                        { value: 'Electrical Fault' },
                        { value: 'Manufacturing Defect' },
                        { value: 'Shipping Damage' },
                        { value: 'Expired' },
                        { value: 'Other' }
                      ]}
                      filterOption={(inputValue, option) =>
                        (option?.value ?? '').toUpperCase().includes(inputValue.toUpperCase())
                      }
                      allowClear
                    />
                  </Form.Item>

                  {/* Damage Date removed as requested */}

                  {/* Damaged Quantity removed as requested */}
                  {/* Reported By removed as requested */}

                  
                </div>

                {/* Damage Description removed as requested */}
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

      {/* Edit Part Modal */}
      <Modal
        title={`Edit Part - ${selectedPartForEdit?.partNumber || ''}`}
        open={isEditPartModalOpen}
        onCancel={() => {
          setIsEditPartModalOpen(false)
          editPartForm.resetFields()
          setShowDamageWarning(false)
        }}
        footer={null}
        width={800}
        destroyOnClose
      >
        <Form
          form={editPartForm}
          layout="vertical"
          onFinish={handleEditPartSubmit}
          style={{ marginTop: 16 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item
              name="partNumber"
              label="Part Number"
              rules={[{ required: true, message: 'Part number is required' }]}
            >
              <Input disabled />
            </Form.Item>

            <Form.Item
              name="category"
              label="Category"
              rules={[]}
            >
              <Select placeholder="Select category" options={categoryOptions} />
            </Form.Item>

            <Form.Item
              name="partName"
              label="Part Name"
              rules={[]}
            >
              <Select
                placeholder="Select part name"
                showSearch
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                options={partOptions}
              />
            </Form.Item>


            <Form.Item
              name="totalQuantity"
              label="Total Quantity (Optional)"
              rules={[]}
            >
              <InputNumber
                placeholder="Enter total quantity"
                style={{ width: '100%' }}
                min={1}
              />
            </Form.Item>

            <Form.Item
              name="sizeValue"
              label="Size Value (Optional)"
              rules={[]}
            >
              <InputNumber
                placeholder="Enter size value"
                style={{ width: '100%' }}
                min={0}
              />
            </Form.Item>

            <Form.Item
              name="sizeUnit"
              label="Size Unit (Optional)"
              rules={[]}
            >
              <Select
                placeholder="Select size unit"
                options={getSizeUnitOptions(editPartForm.getFieldValue('category'))}
              />
            </Form.Item>

            <Form.Item
              name="warrantyExpiry"
              label="Warranty Expiry (Optional)"
              rules={[]}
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
              <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#fa8c16' }} />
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
                  >
                    <AutoComplete
                      placeholder="Enter or select damage reason"
                      style={{ width: '100%' }}
                      options={[
                        { value: 'Physical damage' },
                        { value: 'Water damage' },
                        { value: 'Electrical failure' },
                        { value: 'Mechanical wear' },
                        { value: 'Corrosion' },
                        { value: 'Impact damage' },
                        { value: 'Overheating' },
                        { value: 'Manufacturing defect' },
                        { value: 'Installation error' },
                        { value: 'Environmental factors' },
                        { value: 'Age-related deterioration' },
                        { value: 'Vandalism' },
                        { value: 'Accident' },
                        { value: 'Other' }
                      ]}
                      filterOption={(inputValue, option) =>
                        option!.value.toUpperCase().indexOf(inputValue.toUpperCase()) !== -1
                      }
                    />
                  </Form.Item>

                  <Form.Item
                    name="damageDate"
                    label="Damage Date (Optional)"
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
                  label="Damage Description (Optional)"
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
              setIsEditPartModalOpen(false)
              editPartForm.resetFields()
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

      {/* Part Details Modal */}
      <Modal
        title={`Part Details - ${selectedGroupedPart?.partName || ''}`}
        open={isPartDetailsModalOpen}
        onCancel={() => {
          setIsPartDetailsModalOpen(false)
          setSelectedGroupedPart(null)
        }}
        footer={null}
        width={1400}
        destroyOnClose
        style={{ overflow: 'hidden' }}
      >
        {selectedGroupedPart && (
          <div style={{ overflow: 'hidden', maxWidth: '100%' }}>
            <div style={{ marginBottom: '24px' }}>
              {/* Single Section: Left details, right attachments */}
              <div ref={leftInfoRef} style={{ padding: '16px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                  {/* Left details */}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h3 style={{ margin: 0, marginBottom: '8px' }}>{selectedGroupedPart.partName}</h3>
                    <p style={{ margin: 0, color: '#666' }}>
                      <strong>Category:</strong> {selectedGroupedPart.category} | 
                      <strong> Total Stock:</strong> {selectedGroupedPart.currentStock}
                    </p>
                  </div>

                  {/* Right attachments - Gallery */}
                  <div style={{ 
                    flex: '0 0 auto',
                    minWidth: 0,
                    maxWidth: '60%',
                    width: '60%',
                    overflow: 'visible',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center'
                  }}>
                    {selectedGroupedPart.attachments && selectedGroupedPart.attachments.length > 0 ? (
                      <>
                        {/* Left Arrow */}
                        <Button
                          type="text"
                          icon={<FontAwesomeIcon icon={faChevronLeft} />}
                          onClick={() => {
                            const container = attachmentCarouselRef.current?.querySelector('[class*="AttachmentGalleryScroll"]') as HTMLElement;
                            if (container) {
                              container.scrollBy({ left: -200, behavior: 'smooth' });
                            }
                          }}
                          style={{
                            flexShrink: 0,
                            width: '32px',
                            height: '32px',
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: '#f5f5f5',
                            border: '1px solid #E23151',
                            borderRadius: '4px',
                            color: '#E23151',
                            marginRight: '8px'
                          }}
                        />
                        <div style={{ 
                          flex: 1,
                          overflow: 'hidden',
                          position: 'relative'
                        }} ref={attachmentCarouselRef}>
                          <AttachmentGallery
                            attachments={selectedGroupedPart.attachments.map((att: any) => ({
                              id: att.id || att.name,
                              url: att.url || '#',
                              fileName: att.name,
                              name: att.name,
                              fileType: att.type || 'document',
                              fileSize: parseFloat(att.size?.replace(/[^\d.]/g, '') || '0') * (att.size?.includes('MB') ? 1024 * 1024 : att.size?.includes('KB') ? 1024 : 1),
                              createdAt: att.uploadedAt,
                              updatedBy: att.uploadedBy || 'System',
                            }))}
                            title=""
                            emptyMessage=""
                            simpleMode={true}
                            showDetails={false}
                            wrap={false}
                          />
                        </div>
                        {/* Right Arrow - Outside the frame */}
                        <Button
                          type="text"
                          icon={<RightOutlined />}
                          onClick={() => {
                            const container = attachmentCarouselRef.current?.querySelector('[class*="AttachmentGalleryScroll"]') as HTMLElement;
                            if (container) {
                              container.scrollBy({ left: 200, behavior: 'smooth' });
                            }
                          }}
                          style={{
                            flexShrink: 0,
                            width: '32px',
                            height: '32px',
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: '#f5f5f5',
                            border: '1px solid #E23151',
                            borderRadius: '4px',
                            color: '#E23151',
                            marginLeft: '8px'
                          }}
                        />
                      </>
                    ) : (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#8c8c8c' }}>
                        <UploadOutlined style={{ fontSize: '16px', color: '#bfbfbf' }} />
                        <span style={{ fontSize: '12px' }}>No attachments</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            <Table
              dataSource={selectedGroupedPart.currentStock === 15 ? 
                // When stock is 15, create 15 individual rows
                Array.from({ length: 15 }, (_, index) => ({
                  ...selectedGroupedPart.detailedParts[0], // Use first part as template
                  key: `${selectedGroupedPart.key}-${index}`,
                  partNumber: `${selectedGroupedPart.detailedParts[0].partNumber}-${String(index + 1).padStart(3, '0')}`,
                  currentStock: 1,
                  unitNumber: index + 1
                })) :
                // Normal display for other stock levels
                selectedGroupedPart.detailedParts
              }
              columns={[
                {
                  title: 'Part Number',
                  dataIndex: 'partNumber',
                  key: 'partNumber',
                  width: 120,
                  render: (text: string) => (
                    <div style={{ fontWeight: 500 }}>{text}</div>
                  ),
                },
                {
                  title: 'Supplier',
                  dataIndex: 'supplier',
                  key: 'supplier',
                  width: 150,
                },
                {
                  title: 'Warehouse',
                  dataIndex: 'location',
                  key: 'location',
                  width: 150,
                },
                {
                  title: 'Batch',
                  dataIndex: 'batch',
                  key: 'batch',
                  width: 120,
                },
                {
                  title: 'Invoice Number',
                  dataIndex: 'invoiceNumber',
                  key: 'invoiceNumber',
                  width: 140,
                  render: (text: string) => text || '-',
                },
                {
                  title: 'Purchase Date',
                  dataIndex: 'purchaseDate',
                  key: 'purchaseDate',
                  width: 120,
                  render: (date: string) => date ? dayjs(date).format('DD MMM YYYY') : '-',
                },
                {
                  title: 'Size',
                  key: 'size',
                  width: 100,
                  render: (_: any, record: SparePart) => {
                    const sizeValue = record.sizeValue || 0
                    const sizeUnit = record.sizeUnit || ''
                    return sizeValue > 0 ? `${sizeValue} ${sizeUnit}` : '-'
                  },
                },
                {
                  title: 'Updated by',
                  key: 'updatedBy',
                  width: 140,
                  render: (_: any, record: any) => {
                    const lastMovement = Array.isArray(record.movementHistory) && record.movementHistory.length > 0
                      ? record.movementHistory[record.movementHistory.length - 1]
                      : null;
                    return (
                      <div style={{ fontWeight: 500, color: '#666' }}>
                        {lastMovement?.operator || '-'}
                      </div>
                    );
                  }
                },
                // Attachment column removed; attachment control moved to modal header
                {
                  title: 'Actions',
                  key: 'actions',
                  width: 120,
                  render: (text: string, record: SparePart) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Button 
                        type="text" 
                        icon={<EditOutlined style={{ color: '#E23151' }} />} 
                        size="small"
                        onClick={() => openEditModal(record)}
                        title="Edit Part"
                      />
                      <Button 
                        type="text" 
                        icon={<DeleteOutlined style={{ color: '#ff4d4f' }} />} 
                        size="small"
                        onClick={() => handleDeletePart(record)}
                        title="Delete Part"
                      />
                    </div>
                  ),
                },
              ]}
              pagination={false}
              size="small"
              scroll={{ x: 1000 }}
              rowKey="key"
            />
          </div>
        )}
      </Modal>

      {/* Part Attachments Modal */}
      {/* Attachment modal removed per requirement */}

      {/* Unassign Part Modal */}
      <Modal
        title="Unassign Spare Part"
        open={isUnassignModalOpen}
        onCancel={() => {
          setIsUnassignModalOpen(false)
          unassignForm.resetFields()
        }}
        footer={[
          <Button key="cancel" onClick={() => {
            setIsUnassignModalOpen(false)
            unassignForm.resetFields()
          }}>
            Cancel
          </Button>,
          <Button 
            key="unassign" 
            type="primary" 
            loading={loading}
            onClick={handleUnassign}
            style={primaryButtonStyle}
          >
            Unassign Part
          </Button>
        ]}
        width={600}
        destroyOnClose
      >
        <Form
          form={unassignForm}
          layout="vertical"
          requiredMark={false}
        >
          <Form.Item
            name="partNumber"
            label="Part Number"
          >
            <Input disabled />
          </Form.Item>

          <Form.Item
            name="partName"
            label="Part Name"
          >
            <Input disabled />
          </Form.Item>

          <Form.Item
            name="currentLocation"
            label="Current Location"
          >
            <Input disabled />
          </Form.Item>

          <Form.Item
            name="newLocation"
            label="New Location"
            rules={[{ required: true, message: 'Please select new location' }]}
          >
            <Select placeholder="Select new location">
              <Select.Option value="warehouse-a">Warehouse A</Select.Option>
              <Select.Option value="warehouse-b">Warehouse B</Select.Option>
              <Select.Option value="warehouse-c">Warehouse C</Select.Option>
              <Select.Option value="service-center">Service Center</Select.Option>
              <Select.Option value="main-warehouse">Main Warehouse</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="reason"
            label="Unassignment Reason"
            rules={[{ required: true, message: 'Please enter unassignment reason' }]}
          >
            <Input.TextArea 
              placeholder="Enter reason for unassignment"
              rows={3}
            />
          </Form.Item>

          <Form.Item
            name="notes"
            label="Additional Notes (Optional)"
          >
            <Input.TextArea 
              placeholder="Enter any additional notes"
              rows={2}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Export Stock Modal */}
      <Modal
        open={isExportStockModalOpen}
        title={<span style={{ fontWeight: 700, fontSize: 20 }}>Export Stock</span>}
        onCancel={() => {
          setIsExportStockModalOpen(false)
          setTempExportDateRange(null)
        }}
        footer={[
          <Button
            key="cancel"
            onClick={() => {
              setIsExportStockModalOpen(false)
              setTempExportDateRange(null)
            }}
          >
            Cancel
          </Button>,
          <Button
            key="ok"
            type="primary"
            onClick={() => {
              if (tempExportDateRange && tempExportDateRange[0] && tempExportDateRange[1]) {
                setExportDateRange(tempExportDateRange)
                console.log('Export date range selected:', tempExportDateRange[0].format('YYYY-MM-DD'), 'to', tempExportDateRange[1].format('YYYY-MM-DD'))
                // Here you can add the export logic
                message.success(`Exporting stock data from ${tempExportDateRange[0].format('YYYY-MM-DD')} to ${tempExportDateRange[1].format('YYYY-MM-DD')}`)
                setIsExportStockModalOpen(false)
              } else {
                message.warning('Please select both start and end dates')
              }
            }}
            style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
          >
            OK
          </Button>
        ]}
        width={480}
        zIndex={1005}
        maskStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
        destroyOnClose={false}
        centered={true}
      >
        <div style={{ padding: '0' }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8, color: '#222' }}>Start date & end date</div>
            <RangePicker
              value={tempExportDateRange}
              onChange={(dates) => {
                setTempExportDateRange(dates)
                // Don't auto-close when both dates are selected - let user click OK
              }}
            style={{
              width: '100%',
              height: 40,
              border: '1.5px solid #d72660',
              borderRadius: 8,
              background: '#fff',
              color: '#222',
              padding: '4px 12px',
              fontWeight: 600
            }}
            placeholder={['Start date', 'End date'] as any}
            format="YYYY-MM-DD"
            size="large"
          />
        </div>
      </Modal>

    </div>
  )
}

export default SpareManagementPage
