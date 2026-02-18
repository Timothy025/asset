import React, { useState, useMemo } from 'react';
import {
    Typography,
    Button,
    Table,
    Tag,
    Space,
    Input,
    Select,
    Breadcrumb,
    Modal,
    Form,
    message,
    Tooltip,
    Popconfirm,
    Popover,
    Divider,
    Upload
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faPlus,
    faEdit,
    faHome,
    faSearch,
    faTrash,
    faEnvelope,
    faPhone,
    faArrowUp,
    faArrowDown,
    faUpload
} from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { colors } from '../../styles/theme';
import '../MasterData/MasterDataPage.css';

const { Text } = Typography;

interface SupplierContact {
    contactPersonName: string;
    countryCode: string;
    contactNumber: string;
    email: string;
}

interface SupplierData {
    key: string;
    supplierId: string;
    supplierName: string;
    partnerType: string;
    description?: string;
    contacts: SupplierContact[];
    email: string;
    phone: string;
    mainAddress?: string;
    area?: string;
    city?: string;
    state?: string;
    country?: string;
    gstNumber?: string;
    status: 'Active' | 'Inactive' | 'Suspended';
    rating: number;
    lastOrderDate: string;
    totalOrders: number;
    paymentTerms: string;
    notes?: string;
    analytics?: {
        percentage: number;
        trend: 'up' | 'down';
    };
}

const SuppliersPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchText, setSearchText] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [supplierContacts, setSupplierContacts] = useState<SupplierContact[]>([
        { contactPersonName: '', countryCode: '+91', contactNumber: '', email: '' }
    ]);
    const [partnerTypes] = useState<string[]>(['DSO', 'Spare', 'Equipment', 'Service', 'Logistics']);
    const [partnerSearchValue, setPartnerSearchValue] = useState('');
    const [form] = Form.useForm();

    const [suppliers, setSuppliers] = useState<SupplierData[]>([
        {
            key: '1',
            supplierId: 'SUP001',
            supplierName: 'ABB India Pvt Ltd',
            partnerType: 'Equipment',
            description: 'Premier supplier for EV charging hardware',
            contacts: [
                { contactPersonName: 'Sanjay Kumar', countryCode: '+91', contactNumber: '9876543210', email: 'sanjay.kumar@in.abb.com' },
                { contactPersonName: 'Emma Thompson', countryCode: '+44', contactNumber: '20-7946-0958', email: 'emma.t@abb.com' },
                { contactPersonName: 'David Williams', countryCode: '+44', contactNumber: '20-7946-0959', email: 'david.w@abb.com' }
            ],
            email: 'sanjay.kumar@in.abb.com',
            phone: '+91 98765 43210',
            mainAddress: 'Peenya Industrial Area',
            city: 'Bengaluru',
            state: 'Karnataka',
            country: 'India',
            gstNumber: '29ABCDE1234F1Z5',
            status: 'Active',
            rating: 4.8,
            lastOrderDate: '2024-02-15',
            totalOrders: 45,
            paymentTerms: 'Net 30',
            analytics: { percentage: 12.5, trend: 'up' }
        },
        {
            key: '2',
            supplierId: 'SUP002',
            supplierName: 'BrightBlu Charging Solutions',
            partnerType: 'Equipment',
            description: 'Local manufacturer of AC chargers',
            contacts: [
                { contactPersonName: 'Aditi Sharma', countryCode: '+91', contactNumber: '9988776655', email: 'aditi.s@brightblu.com' },
                { contactPersonName: 'Maria Silva', countryCode: '+55', contactNumber: '11-9876-5432', email: 'maria.s@brightblu.com' }
            ],
            email: 'aditi.s@brightblu.com',
            phone: '+91 99887 776655',
            mainAddress: 'Andheri East',
            city: 'Mumbai',
            state: 'Maharashtra',
            country: 'India',
            gstNumber: '27FGHIJ5678K2L6',
            status: 'Active',
            rating: 4.2,
            lastOrderDate: '2024-02-10',
            totalOrders: 28,
            paymentTerms: 'Net 15',
            analytics: { percentage: 5.2, trend: 'down' }
        },
        {
            key: '3',
            supplierId: 'SUP003',
            supplierName: 'Rapid Logistics',
            partnerType: 'Logistics',
            description: 'Installation and equipment transport partner',
            contacts: [
                { contactPersonName: 'Rajesh Patel', countryCode: '+91', contactNumber: '9123456789', email: 'rajesh@rapidlogistics.in' },
                { contactPersonName: 'Klaus Mueller', countryCode: '+49', contactNumber: '30-1234-5678', email: 'klaus.m@rapid.de' },
                { contactPersonName: 'Hans Schmidt', countryCode: '+49', contactNumber: '30-1234-5679', email: 'hans.s@rapid.de' },
                { contactPersonName: 'Greta Meyer', countryCode: '+49', contactNumber: '30-1234-5680', email: 'greta.m@rapid.de' }
            ],
            email: 'rajesh@rapidlogistics.in',
            phone: '+91 91234 56789',
            mainAddress: 'Pimpri',
            city: 'Pune',
            state: 'Maharashtra',
            country: 'India',
            gstNumber: '27KLMNO9012P3Q7',
            status: 'Active',
            rating: 4.5,
            lastOrderDate: '2024-02-12',
            totalOrders: 65,
            paymentTerms: 'Net 45',
            analytics: { percentage: 8.7, trend: 'up' }
        }
    ]);

    const handleAddSupplier = (values: any) => {
        const filteredContacts = supplierContacts.filter(c => c.contactPersonName.trim() || c.contactNumber.trim());

        if (filteredContacts.length === 0) {
            message.error('Please add at least one contact person');
            return;
        }

        const newSupplier: SupplierData = {
            key: String(Date.now()),
            supplierId: `SUP00${suppliers.length + 1}`,
            supplierName: values.supplierName,
            partnerType: values.partnerType,
            description: values.description,
            contacts: filteredContacts,
            email: filteredContacts[0].email || '',
            phone: `${filteredContacts[0].countryCode} ${filteredContacts[0].contactNumber}`,
            mainAddress: values.mainAddress,
            area: values.area,
            city: values.city,
            state: values.state,
            country: values.country,
            gstNumber: values.gstNumber,
            status: 'Active',
            rating: 0,
            lastOrderDate: new Date().toISOString().split('T')[0],
            totalOrders: 0,
            paymentTerms: 'Net 30'
        };

        setSuppliers([newSupplier, ...suppliers]);
        message.success('Supplier added successfully');
        setIsAddModalOpen(false);
        form.resetFields();
        setSupplierContacts([{ contactPersonName: '', countryCode: '+91', contactNumber: '', email: '' }]);
    };

    const columns: ColumnsType<SupplierData> = [
        {
            title: 'Supplier Name',
            dataIndex: 'supplierName',
            key: 'supplierName',
            sorter: (a, b) => a.supplierName.localeCompare(b.supplierName),
            render: (text) => (
                <div style={{ fontWeight: 600 }}>{text}</div>
            )
        },
        {
            title: 'Partner Type',
            dataIndex: 'partnerType',
            key: 'partnerType',
            width: 150,
            render: (type: string) => <Tag color="blue">{type}</Tag>
        },
        {
            title: 'Contact Person Name',
            key: 'contact',
            width: 280,
            render: (_, record) => {
                const primaryContact = record.contacts[0];
                if (!primaryContact) return '-';

                const popoverContent = (
                    <div style={{ minWidth: 260, padding: '4px' }}>
                        <div style={{ fontWeight: 600, marginBottom: 16, fontSize: 14, color: '#1a1a1a' }}>Contact Person Details</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {record.contacts.map((contact, idx) => (
                                <div key={idx} style={{
                                    padding: '12px',
                                    border: '1px solid #f0f0f0',
                                    borderRadius: 6,
                                    backgroundColor: '#fff',
                                    boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
                                }}>
                                    <div style={{ marginBottom: 6, display: 'flex', gap: 8 }}>
                                        <Text strong style={{ fontSize: 13, color: '#262626', minWidth: 50 }}>Name:</Text>
                                        <Text style={{ fontSize: 13, color: '#1a1a1a' }}>{contact.contactPersonName}</Text>
                                    </div>
                                    <div style={{ marginBottom: 6, display: 'flex', gap: 8 }}>
                                        <Text strong style={{ fontSize: 13, color: '#262626', minWidth: 50 }}>Email:</Text>
                                        <Text style={{ fontSize: 13, color: '#1a1a1a' }}>{contact.email}</Text>
                                    </div>
                                    <div style={{ display: 'flex', gap: 8 }}>
                                        <Text strong style={{ fontSize: 13, color: '#262626', minWidth: 50 }}>Phone:</Text>
                                        <Text style={{ fontSize: 13, color: '#1a1a1a' }}>{contact.countryCode}-{contact.contactNumber}</Text>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid #f0f0f0', color: '#1a1a1a', fontSize: 13, fontWeight: 600 }}>
                            Total: {record.contacts.length} contacts
                        </div>
                    </div>
                );

                return (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', width: '100%' }}>
                        <div>
                            <div style={{ fontWeight: 600, fontSize: 14, color: '#1a1a1a', marginBottom: 2 }}>{primaryContact.contactPersonName}</div>
                            <div style={{ color: colors.primary.main, fontSize: 12, marginBottom: 2, fontWeight: 500 }}>{primaryContact.email}</div>
                            <div style={{ color: '#595959', fontSize: 12 }}>{primaryContact.countryCode}-{primaryContact.contactNumber}</div>
                        </div>
                        {record.contacts.length > 1 && (
                            <Popover content={popoverContent} placement="rightTop" trigger="hover">
                                <Tag style={{
                                    margin: 0,
                                    cursor: 'pointer',
                                    backgroundColor: '#f5f5f5',
                                    border: '1px solid #d9d9d9',
                                    color: '#8c8c8c',
                                    borderRadius: '4px',
                                    padding: '0 6px',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    marginLeft: 12
                                }}>
                                    +{record.contacts.length - 1}
                                </Tag>
                            </Popover>
                        )}
                    </div>
                );
            }
        },
        {
            title: 'Location',
            key: 'location',
            render: (_, record) => (
                <div>
                    <div style={{ fontSize: '13px' }}>{record.city}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{record.country}</div>
                </div>
            )
        },
        {
            title: 'Analytics',
            key: 'analytics',
            width: 120,
            render: (_, record) => {
                if (!record.analytics) return '-';
                const isUp = record.analytics.trend === 'up';
                return (
                    <div style={{
                        color: isUp ? '#3f8600' : '#cf1322',
                        backgroundColor: isUp ? '#f6ffed' : '#fff1f0',
                        border: `1px solid ${isUp ? '#b7eb8f' : '#ffa39e'}`,
                        borderRadius: '4px',
                        padding: '2px 8px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontWeight: 500,
                        fontSize: '13px'
                    }}>
                        <FontAwesomeIcon icon={isUp ? faArrowUp : faArrowDown} style={{ fontSize: '10px' }} />
                        {record.analytics.percentage}%
                    </div>
                );
            }
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                const colorsMap: Record<string, string> = {
                    'Active': 'green',
                    'Inactive': 'red',
                    'Suspended': 'orange'
                };
                return <Tag color={colorsMap[status]}>{status}</Tag>;
            }
        },
        {
            title: 'Actions',
            key: 'actions',
            width: 100,
            render: () => (
                <Space>
                    <Tooltip title="Edit">
                        <Button type="text" icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />} size="small" />
                    </Tooltip>
                    <Popconfirm title="Are you sure you want to delete this supplier?" okText="Yes" cancelText="No">
                        <Button type="text" danger icon={<FontAwesomeIcon icon={faTrash} />} size="small" />
                    </Popconfirm>
                </Space>
            )
        }
    ];

    const filteredSuppliers = useMemo(() => {
        if (!searchText) return suppliers;
        const searchLower = searchText.toLowerCase();
        return suppliers.filter(s =>
            s.supplierName.toLowerCase().includes(searchLower) ||
            s.partnerType.toLowerCase().includes(searchLower) ||
            s.email.toLowerCase().includes(searchLower) ||
            s.contacts.some(c => c.contactPersonName.toLowerCase().includes(searchLower))
        );
    }, [searchText, suppliers]);

    return (
        <div className="master-data-page">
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
                        { title: 'Suppliers' }
                    ]}
                    style={{ color: '#666666' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <h1>Suppliers</h1>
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
                            placeholder="Search suppliers..."
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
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
                            onClick={() => setIsAddModalOpen(true)}
                            style={{
                                backgroundColor: colors.primary.main,
                                borderColor: colors.primary.main
                            }}
                        >
                            Add Supplier
                        </Button>
                    </div>
                </div>
            </div>

            <div className="page-content">
                <Table
                    columns={columns}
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
            </div>

            <Modal
                title="Add New Supplier"
                open={isAddModalOpen}
                onCancel={() => {
                    setIsAddModalOpen(false);
                    form.resetFields();
                    setSupplierContacts([{ contactPersonName: '', countryCode: '+91', contactNumber: '', email: '' }]);
                }}
                footer={null}
                width={700}
                destroyOnClose
            >
                <Form form={form} layout="vertical" onFinish={handleAddSupplier} style={{ marginTop: 24 }}>
                    <div style={{ maxHeight: 'calc(100vh - 300px)', overflowY: 'auto', overflowX: 'hidden', padding: '0 8px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '16px' }}>
                            <Form.Item name="supplierName" label="Supplier Name" rules={[{ required: true }]}>
                                <Input placeholder="Enter supplier name" />
                            </Form.Item>
                            <Form.Item name="partnerType" label="Partner Type" rules={[{ required: true }]}>
                                <Select
                                    showSearch
                                    placeholder="Select type"
                                    options={partnerTypes.map(t => ({ label: t, value: t }))}
                                    onSearch={setPartnerSearchValue}
                                    filterOption={(input, option) =>
                                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                    }
                                />
                            </Form.Item>
                        </div>

                        <Form.Item name="description" label="Description" rules={[{ required: true }]}>
                            <Input placeholder="Enter description" />
                        </Form.Item>

                        <div style={{ marginBottom: 24 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <Text strong style={{ fontSize: '13px' }}>Contact Persons <span style={{ color: '#ff4d4f' }}>*</span></Text>
                                <Button
                                    type="dashed"
                                    onClick={() => setSupplierContacts([...supplierContacts, { contactPersonName: '', countryCode: '+91', contactNumber: '', email: '' }])}
                                    icon={<FontAwesomeIcon icon={faPlus} />}
                                    size="small"
                                >
                                    Add Contact
                                </Button>
                            </div>

                            <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 12, backgroundColor: '#fafafa' }}>
                                {supplierContacts.map((contact, index) => (
                                    <div key={index} style={{ marginBottom: index === supplierContacts.length - 1 ? 0 : 12, paddingBottom: index === supplierContacts.length - 1 ? 0 : 12, borderBottom: index === supplierContacts.length - 1 ? 'none' : '1px solid #f0f0f0' }}>
                                        <div style={{ display: 'flex', gap: 12 }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 8 }}>
                                                    <Input
                                                        placeholder="Name"
                                                        value={contact.contactPersonName}
                                                        onChange={e => {
                                                            const newContacts = [...supplierContacts];
                                                            newContacts[index].contactPersonName = e.target.value;
                                                            setSupplierContacts(newContacts);
                                                        }}
                                                    />
                                                    <div style={{ display: 'flex', gap: 8 }}>
                                                        <Select
                                                            value={contact.countryCode}
                                                            onChange={val => {
                                                                const newContacts = [...supplierContacts];
                                                                newContacts[index].countryCode = val;
                                                                setSupplierContacts(newContacts);
                                                            }}
                                                            style={{ width: 90 }}
                                                        >
                                                            <Select.Option value="+91">🇮🇳 +91</Select.Option>
                                                            <Select.Option value="+1">🇺🇸 +1</Select.Option>
                                                            <Select.Option value="+44">🇬🇧 +44</Select.Option>
                                                        </Select>
                                                        <Input
                                                            placeholder="Number"
                                                            value={contact.contactNumber}
                                                            onChange={e => {
                                                                const newContacts = [...supplierContacts];
                                                                newContacts[index].contactNumber = e.target.value;
                                                                setSupplierContacts(newContacts);
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                                <Input
                                                    placeholder="Email"
                                                    value={contact.email}
                                                    onChange={e => {
                                                        const newContacts = [...supplierContacts];
                                                        newContacts[index].email = e.target.value;
                                                        setSupplierContacts(newContacts);
                                                    }}
                                                />
                                            </div>
                                            {supplierContacts.length > 1 && (
                                                <Button type="text" danger icon={<FontAwesomeIcon icon={faTrash} />} onClick={() => setSupplierContacts(supplierContacts.filter((_, i) => i !== index))} />
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div style={{ padding: 12, backgroundColor: '#f9f9f9', borderRadius: 8, border: '1px dashed #d9d9d9', marginBottom: 16 }}>
                            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8, color: '#666' }}>Address Details (Optional)</div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <Form.Item name="mainAddress" style={{ marginBottom: 8 }}><Input placeholder="Street Address" /></Form.Item>
                                <Form.Item name="city" style={{ marginBottom: 8 }}><Input placeholder="City" /></Form.Item>
                                <Form.Item name="state" style={{ marginBottom: 0 }}><Input placeholder="State" /></Form.Item>
                                <Form.Item name="country" style={{ marginBottom: 0 }}><Input placeholder="Country" /></Form.Item>
                            </div>
                        </div>

                        <Form.Item name="gstNumber" label="GST Number (Optional)" rules={[{ pattern: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, message: 'Invalid format' }]}>
                            <Input placeholder="Enter GST number" />
                        </Form.Item>

                        <div style={{ marginBottom: 16 }}>
                            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4, color: '#1a1a1a' }}>Attachments</div>
                            <Upload.Dragger
                                name="file"
                                multiple={true}
                                style={{ padding: '4px 0', minHeight: '60px' }}
                                action="https://www.mocky.io/v2/5cc8019d300000980a055e76"
                                onChange={(info) => {
                                    const { status } = info.file;
                                    if (status !== 'uploading') {
                                        console.log(info.file, info.fileList);
                                    }
                                    if (status === 'done') {
                                        message.success(`${info.file.name} file uploaded successfully.`);
                                    } else if (status === 'error') {
                                        message.error(`${info.file.name} file upload failed.`);
                                    }
                                }}
                            >
                                <p className="ant-upload-drag-icon" style={{ marginBottom: 2 }}>
                                    <FontAwesomeIcon icon={faUpload} style={{ fontSize: 16, color: colors.primary.main }} />
                                </p>
                                <p className="ant-upload-text" style={{ fontSize: 12, margin: 0 }}>Click or drag file to upload</p>
                            </Upload.Dragger>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
                        <Button onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
                        <Button type="primary" htmlType="submit" style={{ backgroundColor: colors.primary.main, borderColor: colors.primary.main }}>Add Supplier</Button>
                    </div>
                </Form>
            </Modal>
        </div>
    );
};

export default SuppliersPage;
