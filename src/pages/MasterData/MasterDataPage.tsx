import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Breadcrumb, 
  Button, 
  Input, 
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
  Typography
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  HomeOutlined,
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined
} from '@ant-design/icons'
import './MasterDataPage.css'

const { Text } = Typography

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

interface SparePart {
  key: string
  partNumber: string
  partName: string
  category: string
  supplier: string
  stock: number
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

const MasterDataPage: React.FC = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<string>('spares')
  const [searchValue, setSearchValue] = useState<string>('')
  const [isAddSupplierModalOpen, setIsAddSupplierModalOpen] = useState(false)
  const [isAddSpareModalOpen, setIsAddSpareModalOpen] = useState(false)
  const [addSupplierForm] = Form.useForm()
  const [addSpareForm] = Form.useForm()
  
  // Mock data
  const suppliersData: Supplier[] = [
    {
      key: '1',
      supplierId: 'SUP001',
      supplierName: 'TechCorp Solutions',
      contactPerson: 'John Smith',
      email: 'john@techcorp.com',
      phone: '+1-555-0123',
      address: '123 Tech Street',
      city: 'San Francisco',
      country: 'USA',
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
      address: '456 Industrial Ave',
      city: 'Chicago',
      country: 'USA',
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
      address: '789 Electric Blvd',
      city: 'Austin',
      country: 'USA',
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
      partNumber: 'SP001',
      partName: 'Charging Cable Type 2',
      category: 'Cables',
      supplier: 'TechCorp Solutions',
      stock: 45,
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
      partNumber: 'SP002',
      partName: 'Power Module 22kW',
      category: 'Power Components',
      supplier: 'Global Parts Ltd',
      stock: 12,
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
      partNumber: 'SP003',
      partName: 'Display Screen 7"',
      category: 'Display Components',
      supplier: 'TechCorp Solutions',
      stock: 0,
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
      partNumber: 'SP004',
      partName: 'Connector Type 2 Male',
      category: 'Connectors',
      supplier: 'Global Parts Ltd',
      stock: 78,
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
      partNumber: 'SP005',
      partName: 'Control Board Main',
      category: 'Control Components',
      supplier: 'ElectroMax Inc',
      stock: 8,
      location: 'Warehouse B',
      status: 'Low Stock',
      criticality: 'Critical',
      lastUpdated: '2024-01-12',
      unitCost: 125.00,
      totalValue: 1000.00,
      batch: 'B005',
      compatibleChargers: ['CP005', 'CP006'],
      nextDelivery: '2024-01-30'
    }
  ]

  // Filtered data
  const filteredSuppliers = useMemo(() => {
    if (!searchValue) return suppliersData
    return suppliersData.filter(supplier =>
      supplier.supplierName.toLowerCase().includes(searchValue.toLowerCase()) ||
      supplier.contactPerson.toLowerCase().includes(searchValue.toLowerCase()) ||
      supplier.email.toLowerCase().includes(searchValue.toLowerCase()) ||
      supplier.city.toLowerCase().includes(searchValue.toLowerCase())
    )
  }, [searchValue])

  const filteredSpareParts = useMemo(() => {
    if (!searchValue) return sparePartsData
    return sparePartsData.filter(part =>
      part.partName.toLowerCase().includes(searchValue.toLowerCase()) ||
      part.category.toLowerCase().includes(searchValue.toLowerCase()) ||
      part.supplier.toLowerCase().includes(searchValue.toLowerCase()) ||
      part.partNumber.toLowerCase().includes(searchValue.toLowerCase())
    )
  }, [searchValue])

  // Spare Parts columns
  const sparePartColumns: ColumnsType<SparePart> = [
    {
      title: 'Part Name',
      dataIndex: 'partName',
      key: 'partName',
      sorter: (a, b) => a.partName.localeCompare(b.partName),
      render: (text: string) => (
        <Text style={{ fontWeight: 500, color: '#E23151' }}>
          {text}
        </Text>
      )
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      sorter: (a, b) => a.category.localeCompare(b.category)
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
              icon={<EditOutlined style={{ color: '#E23151' }} />}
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
                icon={<DeleteOutlined style={{ color: '#ff4d4f' }} />}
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
      title: 'Supplier ID',
      dataIndex: 'supplierId',
      key: 'supplierId',
      width: 100,
      sorter: (a, b) => a.supplierId.localeCompare(b.supplierId)
    },
    {
      title: 'Supplier Name',
      dataIndex: 'supplierName',
      key: 'supplierName',
      sorter: (a, b) => a.supplierName.localeCompare(b.supplierName),
      render: (text: string, record: Supplier) => (
        <div>
          <div style={{ fontWeight: 500, color: '#E23151' }}>{text}</div>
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
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Edit">
          <Button 
            type="text" 
            icon={<EditOutlined style={{ color: '#E23151' }} />} 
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
                icon={<DeleteOutlined style={{ color: '#ff4d4f' }} />}
            size="small"
              />
            </Tooltip>
          </Popconfirm>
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
    console.log('Add spare part:', values)
    message.success('Spare part added successfully')
    setIsAddSpareModalOpen(false)
    addSpareForm.resetFields()
  }

  const getAddButtonText = () => {
    return activeTab === 'suppliers' ? 'Add Supplier' : 'Add Spare Part'
  }

  const handleAddClick = () => {
    if (activeTab === 'suppliers') {
        setIsAddSupplierModalOpen(true)
    } else {
      setIsAddSpareModalOpen(true)
    }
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
            <h1>Master Data</h1>
          
          {/* Search Bar */}
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center', margin: '0 24px' }}>
            <Input
              placeholder="Search master data..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              style={{ width: 300 }}
              size="small"
              prefix={<SearchOutlined style={{ color: '#999' }} />}
              allowClear
            />
          </div>
          
            <Button
              type="primary"
              size="large"
              icon={<PlusOutlined />}
              onClick={handleAddClick}
              style={{
                height: 40,
                borderRadius: 6,
                fontWeight: 600,
              fontSize: 14
              }}
            >
              {getAddButtonText()}
            </Button>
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
            <Button type="primary" htmlType="submit">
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
        width={600}
        destroyOnClose
      >
        <Form
          form={addSpareForm}
          layout="vertical"
          onFinish={handleAddSparePart}
          style={{ marginTop: 16 }}
        >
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
              <Select.Option value="Cables">Cables</Select.Option>
              <Select.Option value="Power Components">Power Components</Select.Option>
              <Select.Option value="Display Components">Display Components</Select.Option>
              <Select.Option value="Connectors">Connectors</Select.Option>
              <Select.Option value="Control Components">Control Components</Select.Option>
              <Select.Option value="Safety Systems">Safety Systems</Select.Option>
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
              setIsAddSpareModalOpen(false)
              addSpareForm.resetFields()
            }}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit">
              Add Spare Part
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  )
}

export default MasterDataPage
