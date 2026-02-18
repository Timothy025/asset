import React, { useState } from 'react';
import { Typography, Button, Table, Tag, Space, Input, Select, Breadcrumb, Modal, Form, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEdit, faHome, faSearch, faTruck, faEnvelope, faPhone, faMapMarkerAlt } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { colors } from '../../styles/theme';
import './Suppliers.css';

const { Title, Text } = Typography;

interface SupplierData {
    key: string;
    name: string;
    type: 'Equipment' | 'Service' | 'Software' | 'Logistics';
    contactPerson: string;
    email: string;
    phone: string;
    address: string;
    status: 'Active' | 'Inactive';
    lastDelivery?: string;
}

const SuppliersPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchText, setSearchText] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [form] = Form.useForm();

    const [suppliers, setSuppliers] = useState<SupplierData[]>([
        {
            key: '1',
            name: 'ABB India Pvt Ltd',
            type: 'Equipment',
            contactPerson: 'Sanjay Kumar',
            email: 'sanjay.kumar@in.abb.com',
            phone: '+91 98765 43210',
            address: 'Peenya Industrial Area, Bengaluru, Karnataka 560058',
            status: 'Active',
            lastDelivery: '2024-02-15'
        },
        {
            key: '2',
            name: 'BrightBlu Charging Solutions',
            type: 'Equipment',
            contactPerson: 'Aditi Sharma',
            email: 'aditi.s@brightblu.com',
            phone: '+91 99887 76655',
            address: 'Andheri East, Mumbai, Maharashtra 400069',
            status: 'Active',
            lastDelivery: '2024-02-10'
        },
        {
            key: '3',
            name: 'Rapid Logistics',
            type: 'Logistics',
            contactPerson: 'Rajesh Pate',
            email: 'rajesh@rapidlogistics.in',
            phone: '+91 91234 56789',
            address: 'Pimpri, Pune, Maharashtra 411018',
            status: 'Active',
            lastDelivery: '2024-02-12'
        },
        {
            key: '4',
            name: 'EV Maintenance Services',
            type: 'Service',
            contactPerson: 'Vikram Singh',
            email: 'vikram@evms.com',
            phone: '+91 88776 65544',
            address: 'Gurugram, Haryana 122001',
            status: 'Inactive',
            lastDelivery: '2023-11-20'
        }
    ]);

    const handleAddSupplier = async () => {
        try {
            const values = await form.validateFields();
            const newSupplier: SupplierData = {
                key: String(suppliers.length + 1),
                ...values,
                status: 'Active'
            };
            setSuppliers([newSupplier, ...suppliers]);
            message.success('Supplier added successfully');
            setIsAddModalOpen(false);
            form.resetFields();
        } catch (error) {
            console.error('Validation failed:', error);
        }
    };

    const columns: ColumnsType<SupplierData> = [
        {
            title: 'Supplier Name',
            dataIndex: 'name',
            key: 'name',
            sorter: (a, b) => a.name.localeCompare(b.name),
            render: (text) => <span style={{ fontWeight: 600 }}>{text}</span>
        },
        {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            render: (type: string) => {
                const colorMap: Record<string, string> = {
                    'Equipment': 'blue',
                    'Service': 'orange',
                    'Software': 'purple',
                    'Logistics': 'cyan'
                };
                return <Tag color={colorMap[type]}>{type}</Tag>;
            }
        },
        {
            title: 'Contact Person',
            dataIndex: 'contactPerson',
            key: 'contactPerson',
        },
        {
            title: 'Contact Details',
            key: 'contact',
            render: (_, record) => (
                <Space direction="vertical" size={0}>
                    <Text style={{ fontSize: 13 }}><FontAwesomeIcon icon={faEnvelope} style={{ marginRight: 6, fontSize: 10, color: '#8c8c8c' }} />{record.email}</Text>
                    <Text style={{ fontSize: 13 }}><FontAwesomeIcon icon={faPhone} style={{ marginRight: 6, fontSize: 10, color: '#8c8c8c' }} />{record.phone}</Text>
                </Space>
            )
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <Tag color={status === 'Active' ? 'green' : 'red'}>{status}</Tag>
            )
        },
        {
            title: 'Actions',
            key: 'actions',
            width: 100,
            render: () => (
                <Space>
                    <Button type="text" icon={<FontAwesomeIcon icon={faEdit} style={{ color: colors.primary.main }} />} size="small" />
                </Space>
            )
        }
    ];

    const filteredSuppliers = suppliers.filter(s =>
        s.name.toLowerCase().includes(searchText.toLowerCase()) ||
        s.type.toLowerCase().includes(searchText.toLowerCase()) ||
        s.contactPerson.toLowerCase().includes(searchText.toLowerCase())
    );

    return (
        <div className="suppliers-page">
            <div className="page-header">
                <Breadcrumb
                    items={[
                        {
                            title: (
                                <Button
                                    type="text"
                                    icon={<FontAwesomeIcon icon={faHome} style={{ color: '#666666' }} />}
                                    onClick={() => navigate('/')}
                                    style={{ padding: 0, height: 'auto', color: '#666666' }}
                                />
                            )
                        },
                        { title: 'Suppliers' }
                    ]}
                    style={{ marginBottom: 8 }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h1>Suppliers</h1>
                    <Space size="middle">
                        <Input
                            placeholder="Search suppliers..."
                            prefix={<FontAwesomeIcon icon={faSearch} style={{ color: '#bfbfbf' }} />}
                            value={searchText}
                            onChange={e => setSearchText(e.target.value)}
                            style={{ width: 300, borderRadius: 8 }}
                        />
                        <Button
                            type="primary"
                            icon={<FontAwesomeIcon icon={faPlus} />}
                            onClick={() => setIsAddModalOpen(true)}
                            style={{ backgroundColor: colors.primary.main, borderColor: colors.primary.main }}
                        >
                            Add Supplier
                        </Button>
                    </Space>
                </div>
            </div>

            <div className="page-content">
                <Table
                    columns={columns}
                    dataSource={filteredSuppliers}
                    pagination={{ pageSize: 10 }}
                    rowKey="key"
                />
            </div>

            <Modal
                title="Add New Supplier"
                open={isAddModalOpen}
                onOk={handleAddSupplier}
                onCancel={() => setIsAddModalOpen(false)}
                okText="Add Supplier"
                okButtonProps={{ style: { backgroundColor: colors.primary.main, borderColor: colors.primary.main } }}
            >
                <Form form={form} layout="vertical" style={{ marginTop: 24 }}>
                    <Form.Item name="name" label="Supplier Name" rules={[{ required: true }]}>
                        <Input placeholder="Enter supplier name" />
                    </Form.Item>
                    <Form.Item name="type" label="Supplier Type" rules={[{ required: true }]}>
                        <Select placeholder="Select type">
                            <Select.Option value="Equipment">Equipment</Select.Option>
                            <Select.Option value="Service">Service</Select.Option>
                            <Select.Option value="Software">Software</Select.Option>
                            <Select.Option value="Logistics">Logistics</Select.Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name="contactPerson" label="Contact Person" rules={[{ required: true }]}>
                        <Input placeholder="Enter contact person name" />
                    </Form.Item>
                    <Form.Item name="email" label="Email Address" rules={[{ required: true, type: 'email' }]}>
                        <Input placeholder="Enter email" />
                    </Form.Item>
                    <Form.Item name="phone" label="Phone Number" rules={[{ required: true }]}>
                        <Input placeholder="Enter phone number" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default SuppliersPage;
