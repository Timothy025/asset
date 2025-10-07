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
  EditOutlined,
  DatabaseOutlined,
  ToolOutlined,
  UserOutlined,
  ShopOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import './MasterDataPage.css'

import { primaryButtonStyle } from '../../styles/theme'

const { Title, Text } = Typography
const { RangePicker } = DatePicker
const { TabPane } = Tabs

// Master Data Interfaces
interface Supplier {
  key: string
  supplierId: string
  supplierName: string
  contactPerson: string
  email: string
  phone: string
  address: string
  city: string
  country: string
  status: 'Active' | 'Inactive' | 'Suspended'
  rating: number
  lastOrderDate: string
  totalOrders: number
  paymentTerms: string
  notes?: string
}

interface Category {
  key: string
  categoryId: string
  categoryName: string
  description: string
  parentCategory?: string
  status: 'Active' | 'Inactive'
  createdDate: string
  lastModified: string
  itemCount: number
  specifications: string[]
}

interface PartSpecification {
  key: string
  specId: string
  specName: string
  specType: 'Text' | 'Number' | 'Boolean' | 'Select' | 'Date'
  required: boolean
  options?: string[]
  defaultValue?: string
  description: string
  categoryId: string
  status: 'Active' | 'Inactive'
}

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
}

function MasterDataPage() {
  const navigate = useNavigate()
  const [searchValue, setSearchValue] = useState('')
  const [activeTab, setActiveTab] = useState('suppliers')
  const [loading, setLoading] = useState(false)

  // Modal states
  const [isAddSupplierModalOpen, setIsAddSupplierModalOpen] = useState(false)
  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false)
  const [isAddSpecModalOpen, setIsAddSpecModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  
  // Forms
  const [addSupplierForm] = Form.useForm()
  const [addCategoryForm] = Form.useForm()
  const [addSpecForm] = Form.useForm()
  const [editForm] = Form.useForm()
  
  const [selectedItem, setSelectedItem] = useState<any>(null)

  // Mock data for suppliers
  const suppliersData: Supplier[] = [
    {
      key: '1',
      supplierId: 'SUP001',
      supplierName: 'ABB Ltd',
      contactPerson: 'John Smith',
      email: 'john.smith@abb.com',
      phone: '+1-555-0123',
      address: '123 Industrial Ave',
      city: 'Zurich',
      country: 'Switzerland',
      status: 'Active',
      rating: 4.8,
      lastOrderDate: '2024-08-15',
      totalOrders: 45,
      paymentTerms: 'Net 30',
      notes: 'Primary supplier for connectors'
    },
    {
      key: '2',
      supplierId: 'SUP002',
      supplierName: 'Siemens AG',
      contactPerson: 'Maria Garcia',
      email: 'maria.garcia@siemens.com',
      phone: '+49-89-636-00',
      address: 'Werner-von-Siemens-Straße 1',
      city: 'Munich',
      country: 'Germany',
      status: 'Active',
      rating: 4.6,
      lastOrderDate: '2024-08-10',
      totalOrders: 32,
      paymentTerms: 'Net 45',
      notes: 'Reliable for controllers'
    },
    {
      key: '3',
      supplierId: 'SUP003',
      supplierName: 'Delta Electronics',
      contactPerson: 'David Chen',
      email: 'david.chen@delta.com.tw',
      phone: '+886-2-8797-2088',
      address: 'No. 186, Ruey Kuang Road',
      city: 'Taipei',
      country: 'Taiwan',
      status: 'Active',
      rating: 4.4,
      lastOrderDate: '2024-08-08',
      totalOrders: 28,
      paymentTerms: 'Net 30',
      notes: 'Power modules specialist'
    }
  ]

  // Mock data for categories
  const categoriesData: Category[] = [
    {
      key: '1',
      categoryId: 'CAT001',
      categoryName: 'Connectors',
      description: 'DC and AC connectors for charging stations',
      status: 'Active',
      createdDate: '2024-01-15',
      lastModified: '2024-08-15',
      itemCount: 25,
      specifications: ['Voltage Rating', 'Current Rating', 'IP Rating', 'Material']
    },
    {
      key: '2',
      categoryId: 'CAT002',
      categoryName: 'Controllers',
      description: 'Control units and management systems',
      status: 'Active',
      createdDate: '2024-01-15',
      lastModified: '2024-08-10',
      itemCount: 18,
      specifications: ['Processor Type', 'Memory', 'Communication Protocol', 'Operating Temperature']
    },
    {
      key: '3',
      categoryId: 'CAT003',
      categoryName: 'Power Modules',
      description: 'Power conversion and distribution modules',
      status: 'Active',
      createdDate: '2024-01-15',
      lastModified: '2024-08-12',
      itemCount: 12,
      specifications: ['Power Rating', 'Efficiency', 'Input Voltage', 'Output Voltage']
    }
  ]

  // Mock data for specifications
  const specificationsData: PartSpecification[] = [
    {
      key: '1',
      specId: 'SPEC001',
      specName: 'Voltage Rating',
      specType: 'Number',
      required: true,
      description: 'Maximum operating voltage in volts',
      categoryId: 'CAT001',
      status: 'Active'
    },
    {
      key: '2',
      specId: 'SPEC002',
      specName: 'Current Rating',
      specType: 'Number',
      required: true,
      description: 'Maximum operating current in amperes',
      categoryId: 'CAT001',
      status: 'Active'
    },
    {
      key: '3',
      specId: 'SPEC003',
      specName: 'IP Rating',
      specType: 'Select',
      required: true,
      options: ['IP54', 'IP65', 'IP67', 'IP68'],
      description: 'Ingress protection rating',
      categoryId: 'CAT001',
      status: 'Active'
    }
  ]

  // Mock data for spare parts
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
      batch: 'BATCH-001-2024'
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
      batch: 'BATCH-002-2024'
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
      batch: 'BATCH-003-2024'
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
      batch: 'BATCH-004-2024'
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
      batch: 'BATCH-005-2024'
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
      batch: 'BATCH-006-2024'
    }
  ]

  // Handle form submissions
  const handleAddSupplier = async (values: any) => {
    setLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      message.success('Supplier added successfully!')
      setIsAddSupplierModalOpen(false)
      addSupplierForm.resetFields()
    } catch (error) {
      message.error('Failed to add supplier')
    } finally {
      setLoading(false)
    }
  }

  const handleAddCategory = async (values: any) => {
    setLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      message.success('Category added successfully!')
      setIsAddCategoryModalOpen(false)
      addCategoryForm.resetFields()
    } catch (error) {
      message.error('Failed to add category')
    } finally {
      setLoading(false)
    }
  }

  const handleAddSpec = async (values: any) => {
    setLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      message.success('Specification added successfully!')
      setIsAddSpecModalOpen(false)
      addSpecForm.resetFields()
    } catch (error) {
      message.error('Failed to add specification')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = async (values: any) => {
    setLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      message.success('Item updated successfully!')
      setIsEditModalOpen(false)
      editForm.resetFields()
    } catch (error) {
      message.error('Failed to update item')
    } finally {
      setLoading(false)
    }
  }

  const openEditModal = (item: any, type: string) => {
    setSelectedItem({ ...item, type })
    setIsEditModalOpen(true)
    editForm.setFieldsValue(item)
  }

  // Filter data based on search
  const filteredSuppliers = useMemo(() => {
    if (!searchValue) return suppliersData
    return suppliersData.filter(item =>
      item.supplierName.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.contactPerson.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.email.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.city.toLowerCase().includes(searchValue.toLowerCase())
    )
  }, [suppliersData, searchValue])

  const filteredCategories = useMemo(() => {
    if (!searchValue) return categoriesData
    return categoriesData.filter(item =>
      item.categoryName.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.description.toLowerCase().includes(searchValue.toLowerCase())
    )
  }, [categoriesData, searchValue])

  const filteredSpecifications = useMemo(() => {
    if (!searchValue) return specificationsData
    return specificationsData.filter(item =>
      item.specName.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.description.toLowerCase().includes(searchValue.toLowerCase())
    )
  }, [specificationsData, searchValue])

  const filteredSpareParts = useMemo(() => {
    if (!searchValue) return sparePartsData
    return sparePartsData.filter(item =>
      item.partNumber.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.partName.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.category.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.supplier.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.location.toLowerCase().includes(searchValue.toLowerCase())
    )
  }, [sparePartsData, searchValue])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
      case 'In Stock':
        return 'green'
      case 'Inactive':
      case 'Out of Stock':
      case 'Damaged':
        return 'red'
      case 'Suspended':
      case 'Low Stock':
      case 'Maintenance Required':
        return 'orange'
      case 'In Transit':
        return 'blue'
      case 'Allocated':
      case 'Installed':
        return 'purple'
      default:
        return 'default'
    }
  }

  // Supplier columns
  const supplierColumns = [
    {
      title: 'Supplier ID',
      dataIndex: 'supplierId',
      key: 'supplierId',
      width: 100,
      sorter: (a: Supplier, b: Supplier) => a.supplierId.localeCompare(b.supplierId),
    },
    {
      title: 'Supplier Name',
      dataIndex: 'supplierName',
      key: 'supplierName',
      width: 200,
      sorter: (a: Supplier, b: Supplier) => a.supplierName.localeCompare(b.supplierName),
      render: (text: string, record: Supplier) => (
        <div>
          <div style={{ fontWeight: 500, color: '#E23151' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.contactPerson}</div>
        </div>
      ),
    },
    {
      title: 'Contact',
      dataIndex: 'email',
      key: 'email',
      width: 200,
      render: (text: string, record: Supplier) => (
        <div>
          <div style={{ fontSize: '13px' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.phone}</div>
        </div>
      ),
    },
    {
      title: 'Location',
      dataIndex: 'city',
      key: 'city',
      width: 150,
      render: (text: string, record: Supplier) => (
        <div>
          <div style={{ fontSize: '13px' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.country}</div>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{status}</Tag>
      ),
    },
    {
      title: 'Rating',
      dataIndex: 'rating',
      key: 'rating',
      width: 100,
      sorter: (a: Supplier, b: Supplier) => a.rating - b.rating,
      render: (rating: number) => (
        <div style={{ fontWeight: 500 }}>{rating}/5.0</div>
      ),
    },
    {
      title: 'Last Order',
      dataIndex: 'lastOrderDate',
      key: 'lastOrderDate',
      width: 120,
      sorter: (a: Supplier, b: Supplier) => dayjs(a.lastOrderDate).unix() - dayjs(b.lastOrderDate).unix(),
      render: (date: string) => dayjs(date).format('DD MMM YYYY'),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (text: string, record: Supplier) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Button 
            type="text" 
            icon={<EditOutlined style={{ color: '#E23151' }} />} 
            size="small"
            onClick={() => openEditModal(record, 'supplier')}
            title="Edit Supplier"
          />
        </div>
      ),
    },
  ]

  // Category columns
  const categoryColumns = [
    {
      title: 'Category ID',
      dataIndex: 'categoryId',
      key: 'categoryId',
      width: 100,
      sorter: (a: Category, b: Category) => a.categoryId.localeCompare(b.categoryId),
    },
    {
      title: 'Category Name',
      dataIndex: 'categoryName',
      key: 'categoryName',
      width: 200,
      sorter: (a: Category, b: Category) => a.categoryName.localeCompare(b.categoryName),
      render: (text: string, record: Category) => (
        <div>
          <div style={{ fontWeight: 500, color: '#E23151' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.description}</div>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{status}</Tag>
      ),
    },
    {
      title: 'Items',
      dataIndex: 'itemCount',
      key: 'itemCount',
      width: 80,
      sorter: (a: Category, b: Category) => a.itemCount - b.itemCount,
      render: (count: number) => (
        <div style={{ fontWeight: 500 }}>{count}</div>
      ),
    },
    {
      title: 'Specifications',
      dataIndex: 'specifications',
      key: 'specifications',
      width: 200,
      render: (specs: string[]) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {specs.slice(0, 3).map((spec, index) => (
            <Tag key={index}>{spec}</Tag>
          ))}
          {specs.length > 3 && <Tag>+{specs.length - 3}</Tag>}
        </div>
      ),
    },
    {
      title: 'Last Modified',
      dataIndex: 'lastModified',
      key: 'lastModified',
      width: 120,
      sorter: (a: Category, b: Category) => dayjs(a.lastModified).unix() - dayjs(b.lastModified).unix(),
      render: (date: string) => dayjs(date).format('DD MMM YYYY'),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (text: string, record: Category) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Button 
            type="text" 
            icon={<EditOutlined style={{ color: '#E23151' }} />} 
            size="small"
            onClick={() => openEditModal(record, 'category')}
            title="Edit Category"
          />
        </div>
      ),
    },
  ]

  // Specification columns
  const specColumns = [
    {
      title: 'Spec ID',
      dataIndex: 'specId',
      key: 'specId',
      width: 100,
      sorter: (a: PartSpecification, b: PartSpecification) => a.specId.localeCompare(b.specId),
    },
    {
      title: 'Specification Name',
      dataIndex: 'specName',
      key: 'specName',
      width: 200,
      sorter: (a: PartSpecification, b: PartSpecification) => a.specName.localeCompare(b.specName),
      render: (text: string, record: PartSpecification) => (
        <div>
          <div style={{ fontWeight: 500, color: '#E23151' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.description}</div>
        </div>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'specType',
      key: 'specType',
      width: 100,
      render: (type: string) => (
        <Tag color="blue">{type}</Tag>
      ),
    },
    {
      title: 'Required',
      dataIndex: 'required',
      key: 'required',
      width: 80,
      render: (required: boolean) => (
        <Tag color={required ? 'red' : 'green'}>
          {required ? 'Yes' : 'No'}
        </Tag>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'categoryId',
      key: 'categoryId',
      width: 120,
      render: (categoryId: string) => {
        const category = categoriesData.find(cat => cat.categoryId === categoryId)
        return <span>{category?.categoryName || categoryId}</span>
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{status}</Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (text: string, record: PartSpecification) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Button 
            type="text" 
            icon={<EditOutlined style={{ color: '#E23151' }} />} 
            size="small"
            onClick={() => openEditModal(record, 'specification')}
            title="Edit Specification"
          />
        </div>
      ),
    },
  ]

  // SparePart columns
  const sparePartColumns = [
    {
      title: 'Part Number',
      dataIndex: 'partNumber',
      key: 'partNumber',
      width: 120,
      sorter: (a: SparePart, b: SparePart) => a.partNumber.localeCompare(b.partNumber),
    },
    {
      title: 'Part Name',
      dataIndex: 'partName',
      key: 'partName',
      width: 200,
      sorter: (a: SparePart, b: SparePart) => a.partName.localeCompare(b.partName),
      render: (text: string, record: SparePart) => (
        <div>
          <div style={{ fontWeight: 500, color: '#E23151' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.category}</div>
        </div>
      ),
    },
    {
      title: 'Supplier',
      dataIndex: 'supplier',
      key: 'supplier',
      width: 150,
      sorter: (a: SparePart, b: SparePart) => a.supplier.localeCompare(b.supplier),
    },
    {
      title: 'Stock',
      dataIndex: 'currentStock',
      key: 'currentStock',
      width: 100,
      sorter: (a: SparePart, b: SparePart) => a.currentStock - b.currentStock,
      render: (stock: number, record: SparePart) => (
        <div>
          <div style={{ fontWeight: 500 }}>{stock}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            Min: {record.minStock} | Max: {record.maxStock}
          </div>
        </div>
      ),
    },
    {
      title: 'Unit Cost',
      dataIndex: 'unitCost',
      key: 'unitCost',
      width: 100,
      sorter: (a: SparePart, b: SparePart) => a.unitCost - b.unitCost,
      render: (cost: number) => (
        <div style={{ fontWeight: 500 }}>${cost.toFixed(2)}</div>
      ),
    },
    {
      title: 'Total Value',
      dataIndex: 'totalValue',
      key: 'totalValue',
      width: 120,
      sorter: (a: SparePart, b: SparePart) => a.totalValue - b.totalValue,
      render: (value: number) => (
        <div style={{ fontWeight: 500 }}>${value.toFixed(2)}</div>
      ),
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
      width: 150,
      render: (location: string) => (
        <div style={{ fontSize: '13px' }}>{location}</div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{status}</Tag>
      ),
    },
    {
      title: 'Criticality',
      dataIndex: 'criticality',
      key: 'criticality',
      width: 100,
      render: (criticality: string) => {
        const color = criticality === 'High' ? 'red' : criticality === 'Medium' ? 'orange' : 'green'
        return <Tag color={color}>{criticality}</Tag>
      },
    },
    {
      title: 'Last Updated',
      dataIndex: 'lastUpdated',
      key: 'lastUpdated',
      width: 120,
      sorter: (a: SparePart, b: SparePart) => dayjs(a.lastUpdated).unix() - dayjs(b.lastUpdated).unix(),
      render: (date: string) => dayjs(date).format('DD MMM YYYY'),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (text: string, record: SparePart) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Button 
            type="text" 
            icon={<EditOutlined style={{ color: '#E23151' }} />} 
            size="small"
            onClick={() => openEditModal(record, 'sparepart')}
            title="Edit Spare Part"
          />
        </div>
      ),
    },
  ]

  const getCurrentData = () => {
    switch (activeTab) {
      case 'suppliers':
        return filteredSuppliers
      case 'categories':
        return filteredCategories
      case 'specifications':
        return filteredSpecifications
      case 'spareparts':
        return filteredSpareParts
      default:
        return []
    }
  }

  const getCurrentColumns = () => {
    switch (activeTab) {
      case 'suppliers':
        return supplierColumns
      case 'categories':
        return categoryColumns
      case 'specifications':
        return specColumns
      case 'spareparts':
        return sparePartColumns
      default:
        return []
    }
  }

  const getAddButtonText = () => {
    switch (activeTab) {
      case 'suppliers':
        return 'Add Supplier'
      case 'categories':
        return 'Add Category'
      case 'specifications':
        return 'Add Specification'
      case 'spareparts':
        return 'Add Spare Part'
      default:
        return 'Add Item'
    }
  }

  const getAddModalTitle = () => {
    switch (activeTab) {
      case 'suppliers':
        return 'Add Supplier'
      case 'categories':
        return 'Add Category'
      case 'specifications':
        return 'Add Specification'
      case 'spareparts':
        return 'Add Spare Part'
      default:
        return 'Add Item'
    }
  }

  const handleAddClick = () => {
    switch (activeTab) {
      case 'suppliers':
        setIsAddSupplierModalOpen(true)
        break
      case 'categories':
        setIsAddCategoryModalOpen(true)
        break
      case 'specifications':
        setIsAddSpecModalOpen(true)
        break
      case 'spareparts':
        setIsAddSupplierModalOpen(true) // Using supplier modal for now, can be customized later
        break
    }
  }

  return (
    <div className="master-data-page">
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
            { title: 'Master Data' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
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
              onClick={handleAddClick}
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
              {getAddButtonText()}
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
                key: 'suppliers',
                label: (
                  <span>
                    <ShopOutlined />
                    Suppliers
                  </span>
                ),
                children: (
                  <Table
                    columns={supplierColumns}
                    dataSource={filteredSuppliers}
                    pagination={{
                      total: filteredSuppliers.length,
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
                key: 'categories',
                label: (
                  <span>
                    <ToolOutlined />
                    Categories
                  </span>
                ),
                children: (
                  <Table
                    columns={categoryColumns}
                    dataSource={filteredCategories}
                    pagination={{
                      total: filteredCategories.length,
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
                key: 'specifications',
                label: (
                  <span>
                    <DatabaseOutlined />
                    Specifications
                  </span>
                ),
                children: (
                  <Table
                    columns={specColumns}
                    dataSource={filteredSpecifications}
                    pagination={{
                      total: filteredSpecifications.length,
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
                key: 'spareparts',
                label: (
                  <span>
                    <ToolOutlined />
                    Spare Parts
                  </span>
                ),
                children: (
                  <Table
                    columns={sparePartColumns}
                    dataSource={filteredSpareParts}
                    pagination={{
                      total: filteredSpareParts.length,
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
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item
              name="supplierName"
              label="Supplier Name"
              rules={[{ required: true, message: 'Please enter supplier name' }]}
            >
              <Input placeholder="Enter supplier name" />
            </Form.Item>

            <Form.Item
              name="contactPerson"
              label="Contact Person"
              rules={[{ required: true, message: 'Please enter contact person' }]}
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
            >
              <Input placeholder="Enter email address" />
            </Form.Item>

            <Form.Item
              name="phone"
              label="Phone"
              rules={[{ required: true, message: 'Please enter phone number' }]}
            >
              <Input placeholder="Enter phone number" />
            </Form.Item>

            <Form.Item
              name="address"
              label="Address"
              rules={[{ required: true, message: 'Please enter address' }]}
            >
              <Input placeholder="Enter address" />
            </Form.Item>

            <Form.Item
              name="city"
              label="City"
              rules={[{ required: true, message: 'Please enter city' }]}
            >
              <Input placeholder="Enter city" />
            </Form.Item>

            <Form.Item
              name="country"
              label="Country"
              rules={[{ required: true, message: 'Please enter country' }]}
            >
              <Input placeholder="Enter country" />
            </Form.Item>

            <Form.Item
              name="paymentTerms"
              label="Payment Terms"
              rules={[{ required: true, message: 'Please enter payment terms' }]}
            >
              <Select placeholder="Select payment terms">
                <Select.Option value="Net 15">Net 15</Select.Option>
                <Select.Option value="Net 30">Net 30</Select.Option>
                <Select.Option value="Net 45">Net 45</Select.Option>
                <Select.Option value="Net 60">Net 60</Select.Option>
                <Select.Option value="COD">COD</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="notes"
              label="Notes"
            >
              <Input.TextArea placeholder="Additional notes (optional)" rows={3} />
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
            <Button 
              onClick={() => {
                setIsAddSupplierModalOpen(false)
                addSupplierForm.resetFields()
              }}
            >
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
              Add Supplier
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Add Category Modal */}
      <Modal
        title="Add Category"
        open={isAddCategoryModalOpen}
        onCancel={() => {
          setIsAddCategoryModalOpen(false)
          addCategoryForm.resetFields()
        }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={addCategoryForm}
          layout="vertical"
          onFinish={handleAddCategory}
          style={{ marginTop: 16 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item
              name="categoryName"
              label="Category Name"
              rules={[{ required: true, message: 'Please enter category name' }]}
            >
              <Input placeholder="Enter category name" />
            </Form.Item>

            <Form.Item
              name="parentCategory"
              label="Parent Category"
            >
              <Select placeholder="Select parent category (optional)">
                <Select.Option value="electronics">Electronics</Select.Option>
                <Select.Option value="mechanical">Mechanical</Select.Option>
                <Select.Option value="electrical">Electrical</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="description"
              label="Description"
              rules={[{ required: true, message: 'Please enter description' }]}
              style={{ gridColumn: '1 / -1' }}
            >
              <Input.TextArea placeholder="Enter category description" rows={3} />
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
            <Button 
              onClick={() => {
                setIsAddCategoryModalOpen(false)
                addCategoryForm.resetFields()
              }}
            >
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
              Add Category
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Add Specification Modal */}
      <Modal
        title="Add Specification"
        open={isAddSpecModalOpen}
        onCancel={() => {
          setIsAddSpecModalOpen(false)
          addSpecForm.resetFields()
        }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={addSpecForm}
          layout="vertical"
          onFinish={handleAddSpec}
          style={{ marginTop: 16 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item
              name="specName"
              label="Specification Name"
              rules={[{ required: true, message: 'Please enter specification name' }]}
            >
              <Input placeholder="Enter specification name" />
            </Form.Item>

            <Form.Item
              name="specType"
              label="Type"
              rules={[{ required: true, message: 'Please select type' }]}
            >
              <Select placeholder="Select type">
                <Select.Option value="Text">Text</Select.Option>
                <Select.Option value="Number">Number</Select.Option>
                <Select.Option value="Boolean">Boolean</Select.Option>
                <Select.Option value="Select">Select</Select.Option>
                <Select.Option value="Date">Date</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="categoryId"
              label="Category"
              rules={[{ required: true, message: 'Please select category' }]}
            >
              <Select placeholder="Select category">
                {categoriesData.map(category => (
                  <Select.Option key={category.categoryId} value={category.categoryId}>
                    {category.categoryName}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="required"
              label="Required"
              valuePropName="checked"
            >
              <Checkbox>This specification is required</Checkbox>
            </Form.Item>

            <Form.Item
              name="description"
              label="Description"
              rules={[{ required: true, message: 'Please enter description' }]}
              style={{ gridColumn: '1 / -1' }}
            >
              <Input.TextArea placeholder="Enter specification description" rows={3} />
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
            <Button 
              onClick={() => {
                setIsAddSpecModalOpen(false)
                addSpecForm.resetFields()
              }}
            >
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
              Add Specification
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        title={`Edit ${selectedItem?.type || 'Item'}`}
        open={isEditModalOpen}
        onCancel={() => {
          setIsEditModalOpen(false)
          editForm.resetFields()
        }}
        footer={null}
        width={800}
        destroyOnClose
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleEdit}
          style={{ marginTop: 16 }}
        >
          {/* Dynamic form fields based on selected item type */}
          {selectedItem?.type === 'supplier' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <Form.Item
                name="supplierName"
                label="Supplier Name"
                rules={[{ required: true, message: 'Please enter supplier name' }]}
              >
                <Input placeholder="Enter supplier name" />
              </Form.Item>

              <Form.Item
                name="contactPerson"
                label="Contact Person"
                rules={[{ required: true, message: 'Please enter contact person' }]}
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
              >
                <Input placeholder="Enter email address" />
              </Form.Item>

              <Form.Item
                name="phone"
                label="Phone"
                rules={[{ required: true, message: 'Please enter phone number' }]}
              >
                <Input placeholder="Enter phone number" />
              </Form.Item>

              <Form.Item
                name="status"
                label="Status"
                rules={[{ required: true, message: 'Please select status' }]}
              >
                <Select placeholder="Select status">
                  <Select.Option value="Active">Active</Select.Option>
                  <Select.Option value="Inactive">Inactive</Select.Option>
                  <Select.Option value="Suspended">Suspended</Select.Option>
                </Select>
              </Form.Item>
            </div>
          )}

          {selectedItem?.type === 'category' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <Form.Item
                name="categoryName"
                label="Category Name"
                rules={[{ required: true, message: 'Please enter category name' }]}
              >
                <Input placeholder="Enter category name" />
              </Form.Item>

              <Form.Item
                name="status"
                label="Status"
                rules={[{ required: true, message: 'Please select status' }]}
              >
                <Select placeholder="Select status">
                  <Select.Option value="Active">Active</Select.Option>
                  <Select.Option value="Inactive">Inactive</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="description"
                label="Description"
                rules={[{ required: true, message: 'Please enter description' }]}
                style={{ gridColumn: '1 / -1' }}
              >
                <Input.TextArea placeholder="Enter category description" rows={3} />
              </Form.Item>
            </div>
          )}

          {selectedItem?.type === 'specification' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <Form.Item
                name="specName"
                label="Specification Name"
                rules={[{ required: true, message: 'Please enter specification name' }]}
              >
                <Input placeholder="Enter specification name" />
              </Form.Item>

              <Form.Item
                name="specType"
                label="Type"
                rules={[{ required: true, message: 'Please select type' }]}
              >
                <Select placeholder="Select type">
                  <Select.Option value="Text">Text</Select.Option>
                  <Select.Option value="Number">Number</Select.Option>
                  <Select.Option value="Boolean">Boolean</Select.Option>
                  <Select.Option value="Select">Select</Select.Option>
                  <Select.Option value="Date">Date</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="status"
                label="Status"
                rules={[{ required: true, message: 'Please select status' }]}
              >
                <Select placeholder="Select status">
                  <Select.Option value="Active">Active</Select.Option>
                  <Select.Option value="Inactive">Inactive</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="required"
                label="Required"
                valuePropName="checked"
              >
                <Checkbox>This specification is required</Checkbox>
              </Form.Item>

              <Form.Item
                name="description"
                label="Description"
                rules={[{ required: true, message: 'Please enter description' }]}
                style={{ gridColumn: '1 / -1' }}
              >
                <Input.TextArea placeholder="Enter specification description" rows={3} />
              </Form.Item>
            </div>
          )}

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
                setIsEditModalOpen(false)
                editForm.resetFields()
              }}
            >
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
              Update {selectedItem?.type || 'Item'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  )
}

export default MasterDataPage
