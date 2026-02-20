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

interface PartnerContact {
    contactPersonName: string;
    countryCode: string;
    contactNumber: string;
    email: string;
    reference?: string;
}

interface PartnerData {
    key: string;
    partnerId: string;
    partnerName: string;
    partnerType: string;
    description?: string;
    contacts: PartnerContact[];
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
    ratings: {
        time: number;
        cost: number;
        quality: number;
    };
}

const PartnersPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchText, setSearchText] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingPartner, setEditingPartner] = useState<PartnerData | null>(null);
    const [partnerContacts, setPartnerContacts] = useState<PartnerContact[]>([
        { contactPersonName: '', countryCode: '+91', contactNumber: '', email: '', reference: '' }
    ]);
    const [partnerTypes] = useState<string[]>(['DSO', 'Spare', 'Equipment', 'Service', 'Logistics']);
    const [partnerSearchValue, setPartnerSearchValue] = useState('');
    const [form] = Form.useForm();

    const [partners, setPartners] = useState<PartnerData[]>([
        {
            key: '1',
            partnerId: 'SUP001',
            partnerName: 'ABB India Pvt Ltd',
            partnerType: 'Equipment',
            description: 'Premier partner for EV charging hardware',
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
            ratings: { time: 85, cost: 78, quality: 92 }
        },
        {
            key: '2',
            partnerId: 'SUP002',
            partnerName: 'BrightBlu Charging Solutions',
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
            ratings: { time: 45, cost: 90, quality: 75 }
        },
        {
            key: '3',
            partnerId: 'SUP003',
            partnerName: 'Rapid Logistics',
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
            ratings: { time: 95, cost: 65, quality: 88 }
        }
    ]);

    const handleSavePartner = (values: any) => {
        const filteredContacts = partnerContacts.filter(c => c.contactPersonName.trim() || c.contactNumber.trim());

        if (filteredContacts.length === 0) {
            message.error('Please add at least one contact person');
            return;
        }

        if (editingPartner) {
            const updatedPartners = partners.map(p =>
                p.key === editingPartner.key
                    ? {
                        ...p,
                        ...values,
                        contacts: filteredContacts,
                        phone: `${filteredContacts[0].countryCode} ${filteredContacts[0].contactNumber}`,
                        email: filteredContacts[0].email || ''
                    }
                    : p
            );
            setPartners(updatedPartners);
            message.success('Partner updated successfully');
        } else {
            const newPartner: PartnerData = {
                key: String(Date.now()),
                partnerId: `SUP00${partners.length + 1}`,
                partnerName: values.partnerName,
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
                ratings: { time: 0, cost: 0, quality: 0 },
                lastOrderDate: new Date().toISOString().split('T')[0],
                totalOrders: 0,
                paymentTerms: 'Net 30'
            };
            setPartners([newPartner, ...partners]);
            message.success('Partner added successfully');
        }

        setIsAddModalOpen(false);
        setEditingPartner(null);
        form.resetFields();
        setPartnerContacts([{ contactPersonName: '', countryCode: '+91', contactNumber: '', email: '', reference: '' }]);
    };

    const getRatingColor = (value: number) => {
        if (value >= 80) return '#52c41a'; // Green
        if (value >= 50) return '#faad14'; // Amber
        return '#f5222d'; // Red
    };

    const columns: ColumnsType<PartnerData> = [
        {
            title: 'Partner Name',
            dataIndex: 'partnerName',
            key: 'partnerName',
            width: 200,
            sorter: (a, b) => a.partnerName.localeCompare(b.partnerName),
            render: (text) => (
                <div style={{ fontWeight: 600 }}>{text}</div>
            )
        },
        {
            title: 'Partner Type',
            dataIndex: 'partnerType',
            key: 'partnerType',
            width: 150,
            filters: partnerTypes.map(type => ({ text: type, value: type })),
            onFilter: (value: React.Key | boolean, record: PartnerData) => record.partnerType === value,
            render: (type: string) => <Tag color="blue">{type}</Tag>
        },
        {
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            width: 250,
            render: (text: string) => (
                <Tooltip title={text}>
                    <div style={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: 250
                    }}>
                        {text || '-'}
                    </div>
                </Tooltip>
            )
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
                                    {contact.reference && (
                                        <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                                            <Text strong style={{ fontSize: 13, color: '#262626', minWidth: 50 }}>Ref:</Text>
                                            <Text style={{ fontSize: 13, color: '#1a1a1a' }}>{contact.reference}</Text>
                                        </div>
                                    )}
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
            title: <div style={{ textAlign: 'center' }}>Rating</div>,
            key: 'rating',
            align: 'center',
            children: [
                {
                    title: 'Time',
                    dataIndex: ['ratings', 'time'],
                    key: 'time',
                    width: 70,
                    align: 'center',
                    sorter: (a, b) => a.ratings.time - b.ratings.time,
                    render: (value: number) => (
                        <div style={{ textAlign: 'center', width: '100%' }}>
                            <Tag color={getRatingColor(value)} style={{ margin: 0 }}>{value}%</Tag>
                        </div>
                    )
                },
                {
                    title: 'Cost',
                    dataIndex: ['ratings', 'cost'],
                    key: 'cost',
                    width: 70,
                    align: 'center',
                    sorter: (a, b) => a.ratings.cost - b.ratings.cost,
                    render: (value: number) => (
                        <div style={{ textAlign: 'center', width: '100%' }}>
                            <Tag color={getRatingColor(value)} style={{ margin: 0 }}>{value}%</Tag>
                        </div>
                    )
                },
                {
                    title: 'Quality',
                    dataIndex: ['ratings', 'quality'],
                    key: 'quality',
                    width: 70,
                    align: 'center',
                    sorter: (a, b) => a.ratings.quality - b.ratings.quality,
                    render: (value: number) => (
                        <div style={{ textAlign: 'center', width: '100%' }}>
                            <Tag color={getRatingColor(value)} style={{ margin: 0 }}>{value}%</Tag>
                        </div>
                    )
                },
                {
                    title: 'Overall',
                    key: 'overall',
                    width: 80,
                    align: 'center',
                    sorter: (a, b) => {
                        const aOverall = Math.round((a.ratings.time + a.ratings.cost + a.ratings.quality) / 3);
                        const bOverall = Math.round((b.ratings.time + b.ratings.cost + b.ratings.quality) / 3);
                        return aOverall - bOverall;
                    },
                    render: (_, record) => {
                        const overall = Math.round((record.ratings.time + record.ratings.cost + record.ratings.quality) / 3);
                        return (
                            <div style={{ textAlign: 'center', width: '100%' }}>
                                <Tag color={getRatingColor(overall)} style={{ margin: 0 }}>{overall}%</Tag>
                            </div>
                        );
                    }
                }
            ]
        },
        {
            title: 'Average',
            key: 'overallRating',
            width: 150,
            align: 'center',
            sorter: (a, b) => {
                const getAvg = (r: typeof a.ratings) => (r.time + r.cost + r.quality) / 3;
                return getAvg(a.ratings) - getAvg(b.ratings);
            },
            render: (_, record) => {
                const { time, cost, quality } = record.ratings;
                const average = Math.round((time + cost + quality) / 3);
                return (
                    <div style={{ fontWeight: 600, color: getRatingColor(average), textAlign: 'center', width: '100%' }}>
                        {average}%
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
            render: (_, record) => (
                <Space>
                    <Tooltip title="Edit">
                        <Button
                            type="text"
                            icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#000000' }} />}
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation();
                                setEditingPartner(record);
                                form.setFieldsValue(record);
                                setPartnerContacts(record.contacts);
                                setIsAddModalOpen(true);
                            }}
                        />
                    </Tooltip>
                </Space>
            )
        }
    ];

    const filteredPartners = useMemo(() => {
        if (!searchText) return partners;
        const searchLower = searchText.toLowerCase();
        return partners.filter(s =>
            s.partnerName.toLowerCase().includes(searchLower) ||
            s.partnerType.toLowerCase().includes(searchLower) ||
            s.email.toLowerCase().includes(searchLower) ||
            s.contacts.some(c => c.contactPersonName.toLowerCase().includes(searchLower))
        );
    }, [searchText, partners]);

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
                        { title: 'Partners' }
                    ]}
                    style={{ color: '#666666' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <h1>Partners</h1>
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
                            placeholder="Search partners..."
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
                            Add Partner
                        </Button>
                    </div>
                </div>
            </div>

            <div className="page-content">
                <Table
                    columns={columns}
                    dataSource={filteredPartners}
                    rowKey="key"
                    pagination={{
                        total: filteredPartners.length,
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
                        onClick: () => navigate(`/partners/${record.key}`),
                        style: { cursor: 'pointer' }
                    })}
                />
            </div>

            <Modal
                title={editingPartner ? "Edit Partner" : "Add New Partner"}
                open={isAddModalOpen}
                onCancel={() => {
                    setIsAddModalOpen(false);
                    setEditingPartner(null);
                    form.resetFields();
                    setPartnerContacts([{ contactPersonName: '', countryCode: '+91', contactNumber: '', email: '', reference: '' }]);
                }}
                footer={null}
                width={700}
                destroyOnClose
            >
                <Form form={form} layout="vertical" onFinish={handleSavePartner} style={{ marginTop: 24 }}>
                    <div style={{ maxHeight: 'calc(100vh - 300px)', overflowY: 'auto', overflowX: 'hidden', padding: '0 8px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '16px' }}>
                            <Form.Item name="partnerName" label="Partner Name" rules={[{ required: true }]}>
                                <Input placeholder="Enter partner name" />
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

                        {editingPartner && (
                            <Form.Item name="status" label="Status" rules={[{ required: true }]}>
                                <Select>
                                    <Select.Option value="Active">Active</Select.Option>
                                    <Select.Option value="Inactive">Inactive</Select.Option>
                                    <Select.Option value="Suspended">Suspended</Select.Option>
                                </Select>
                            </Form.Item>
                        )}

                        <Form.Item name="description" label="Description">
                            <Input placeholder="Enter description" />
                        </Form.Item>


                        <div style={{ padding: 12, backgroundColor: '#f9f9f9', borderRadius: 8, border: '1px dashed #d9d9d9', marginBottom: 16 }}>
                            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8, color: '#666' }}>Address Details</div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <Form.Item name="mainAddress" style={{ marginBottom: 8 }}><Input placeholder="Street Address" /></Form.Item>
                                <Form.Item name="city" style={{ marginBottom: 8 }}><Input placeholder="City" /></Form.Item>
                                <Form.Item name="state" style={{ marginBottom: 0 }}><Input placeholder="State" /></Form.Item>
                                <Form.Item name="country" style={{ marginBottom: 0 }}><Input placeholder="Country" /></Form.Item>
                            </div>
                        </div>

                        <Form.Item name="gstNumber" label="TAX Number">
                            <Input placeholder="Enter TAX number" />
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

                        <div style={{ marginBottom: 24 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <Text strong style={{ fontSize: '13px' }}>Contact Persons <span style={{ color: '#ff4d4f' }}>*</span></Text>
                                <Button
                                    type="dashed"
                                    onClick={() => setPartnerContacts([...partnerContacts, { contactPersonName: '', countryCode: '+91', contactNumber: '', email: '', reference: '' }])}
                                    icon={<FontAwesomeIcon icon={faPlus} />}
                                    size="small"
                                >
                                    Add Contact
                                </Button>
                            </div>

                            <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 12, backgroundColor: '#fafafa' }}>
                                {partnerContacts.map((contact, index) => (
                                    <div key={index} style={{ marginBottom: index === partnerContacts.length - 1 ? 0 : 12, paddingBottom: index === partnerContacts.length - 1 ? 0 : 12, borderBottom: index === partnerContacts.length - 1 ? 'none' : '1px solid #f0f0f0' }}>
                                        <div style={{ display: 'flex', gap: 12 }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 8 }}>
                                                    <Input
                                                        placeholder="Name"
                                                        value={contact.contactPersonName}
                                                        onChange={e => {
                                                            const newContacts = [...partnerContacts];
                                                            newContacts[index].contactPersonName = e.target.value;
                                                            setPartnerContacts(newContacts);
                                                        }}
                                                    />
                                                    <Input
                                                        placeholder="Reference (e.g. Sales Mgr)"
                                                        value={contact.reference}
                                                        onChange={e => {
                                                            const newContacts = [...partnerContacts];
                                                            newContacts[index].reference = e.target.value;
                                                            setPartnerContacts(newContacts);
                                                        }}
                                                    />
                                                </div>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 8 }}>
                                                    <div style={{ display: 'flex', gap: 8 }}>
                                                        <Select
                                                            value={contact.countryCode}
                                                            onChange={val => {
                                                                const newContacts = [...partnerContacts];
                                                                newContacts[index].countryCode = val;
                                                                setPartnerContacts(newContacts);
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
                                                                const newContacts = [...partnerContacts];
                                                                newContacts[index].contactNumber = e.target.value;
                                                                setPartnerContacts(newContacts);
                                                            }}
                                                        />
                                                    </div>
                                                    <Input
                                                        placeholder="Email"
                                                        value={contact.email}
                                                        onChange={e => {
                                                            const newContacts = [...partnerContacts];
                                                            newContacts[index].email = e.target.value;
                                                            setPartnerContacts(newContacts);
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                            {partnerContacts.length > 1 && (
                                                <Button type="text" danger icon={<FontAwesomeIcon icon={faTrash} />} onClick={() => setPartnerContacts(partnerContacts.filter((_, i) => i !== index))} />
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
                        <Button onClick={() => {
                            setIsAddModalOpen(false);
                            setEditingPartner(null);
                        }}>Cancel</Button>
                        <Button type="primary" htmlType="submit" style={{ backgroundColor: colors.primary.main, borderColor: colors.primary.main }}>
                            {editingPartner ? "Update Partner" : "Add Partner"}
                        </Button>
                    </div>
                </Form>
            </Modal>
        </div>
    );
};

export default PartnersPage;
