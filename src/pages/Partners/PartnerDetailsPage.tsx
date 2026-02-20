import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Typography,
    Button,
    Table,
    Tag,
    Breadcrumb,
    Card,
    Row,
    Col,
    Modal,
    Form,
    Input,
    Select,
    message
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faHome,
    faEnvelope,
    faPhone,
    faUser,
    faPlus,
    faPaperclip
} from '@fortawesome/free-solid-svg-icons';
import { colors } from '../../styles/theme';
import '../MasterData/MasterDataPage.css';

const { Text, Title } = Typography;

interface ProjectRating {
    time: number;
    cost: number;
    quality: number;
    comments: string;
}

interface ProjectData {
    key: string;
    projectName: string;
    location: string;
    completionDate: string;
    ratings: ProjectRating;
}

interface PartnerContact {
    contactPersonName: string;
    countryCode: string;
    contactNumber: string;
    email: string;
    reference: string;
}

const PartnerDetailsPage: React.FC = () => {
    const { partnerId } = useParams<{ partnerId: string }>();
    const navigate = useNavigate();
    const [isAddContactModalOpen, setIsAddContactModalOpen] = useState(false);
    const [form] = Form.useForm();

    const partnerInfo = {
        name: partnerId === '1' ? 'ABB Italia SpA' : partnerId === '2' ? 'Enel X Way' : 'Logistica Rapida',
        type: partnerId === '3' ? 'Logistics' : 'Equipment',
        gstNumber: 'IT12345678901',
        status: 'Active',
        description: 'Quality hardware and installation partner with extensive experience in EV infrastructure.',
        mainAddress: 'Via Luigi Illica',
        city: 'Milano',
        state: 'Lombardia',
        country: 'Italy',
        contacts: [
            { contactPersonName: 'Mario Rossi', countryCode: '+39', contactNumber: '3201234567', email: 'mario.rossi@it.abb.com', reference: 'Sales Manager' },
            { contactPersonName: 'Luigi Bianchi', countryCode: '+39', contactNumber: '3319876543', email: 'luigi.bianchi@it.abb.com', reference: 'Technical Lead' },
            { contactPersonName: 'Giulia Ferrari', countryCode: '+39', contactNumber: '3405566778', email: 'giulia.ferrari@it.abb.com', reference: 'Accounts' }
        ] // Initial data
    };

    const [partnerContacts, setPartnerContacts] = useState<PartnerContact[]>(partnerInfo.contacts);

    const handleCloseModal = () => {
        setIsAddContactModalOpen(false);
        form.resetFields();
    };

    const handleSaveContact = (values: any) => {
        setPartnerContacts([...partnerContacts, {
            contactPersonName: values.contactPersonName,
            countryCode: values.countryCode,
            contactNumber: values.contactNumber,
            email: values.email,
            reference: values.reference || ''
        }]);
        message.success('Contact added successfully');
        handleCloseModal();
    };


    // Mock projects data
    const projects: ProjectData[] = [
        {
            key: '1',
            projectName: 'Downtown EV Hub Phase 1',
            location: 'Milano',
            completionDate: '2023-12-15',
            ratings: { time: 85, cost: 78, quality: 92, comments: "Excellent work on installation." }
        },
        {
            key: '2',
            projectName: 'Airport Fast Charging Station',
            location: 'Roma',
            completionDate: '2024-01-20',
            ratings: { time: 45, cost: 90, quality: 75, comments: "Delays in delivery." }
        },
        {
            key: '3',
            projectName: 'Highway Corridor - A4',
            location: 'Autostrada',
            completionDate: '2023-11-10',
            ratings: { time: 95, cost: 65, quality: 88, comments: "High quality but over budget." }
        }
    ];

    const getRatingColor = (value: number) => {
        if (value >= 90) return '#52c41a'; // Green
        if (value >= 61) return '#faad14'; // Amber
        return '#f5222d'; // Red
    };

    const columns: ColumnsType<ProjectData> = [
        {
            title: 'Project Name',
            dataIndex: 'projectName',
            key: 'projectName',
            render: (text) => <Text strong>{text}</Text>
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
                    title: 'Comments',
                    dataIndex: ['ratings', 'comments'],
                    key: 'comments',
                    width: 450,
                    render: (text: string) => (
                        <div style={{ paddingLeft: 8 }}>
                            <Text ellipsis={{ tooltip: text }} style={{ maxWidth: 430 }}>{text}</Text>
                        </div>
                    )
                }
            ]
        },
        {
            title: 'Overall Average',
            key: 'overallRating',
            width: 150,
            align: 'center',
            sorter: (a, b) => {
                const getAvg = (r: ProjectRating) => (r.time + r.cost + r.quality) / 3;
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
        }
    ];

    const getContactInitials = (name: string) =>
        name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word.charAt(0).toUpperCase())
            .join('') || 'NA';

    return (
        <div className="master-data-page">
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
                        {
                            title: <span onClick={() => navigate('/partners')} style={{ cursor: 'pointer' }}>Partners</span>
                        },
                        { title: partnerInfo.name }
                    ]}
                    style={{ color: '#666666', marginBottom: 16 }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Title level={1} style={{ margin: 0 }}>{partnerInfo.name}</Title>
                        <Tag color="green" style={{ fontSize: '12px', padding: '2px 8px' }}>{partnerInfo.status}</Tag>
                    </div>
                </div>
            </div>

            <div className="page-content">
                <Row gutter={[16, 16]}>
                    <Col xs={24} lg={18}>
                        <Card
                            title="Partner Details"
                            size="small"
                            bodyStyle={{ padding: '10px 12px' }}
                            style={{ width: '100%', height: '100%' }}
                        >
                            <div style={{ overflowX: 'auto' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 2fr 2fr', gap: '8px 16px', alignItems: 'start', minWidth: 980 }}>
                                    <div>
                                        <Text style={{ fontSize: 11, color: '#8c8c8c', textTransform: 'uppercase', letterSpacing: 0.4 }}>Partner Type</Text>
                                        <div style={{ fontSize: 13, fontWeight: 600, color: '#1f1f1f' }}>{partnerInfo.type}</div>
                                    </div>
                                    <div>
                                        <Text style={{ fontSize: 11, color: '#8c8c8c', textTransform: 'uppercase', letterSpacing: 0.4 }}>TAX Number</Text>
                                        <div style={{ fontSize: 13, color: '#1f1f1f' }}>{partnerInfo.gstNumber}</div>
                                    </div>
                                    <div>
                                        <Text style={{ fontSize: 11, color: '#8c8c8c', textTransform: 'uppercase', letterSpacing: 0.4 }}>Status</Text>
                                        <div style={{ fontSize: 13, color: '#1f1f1f' }}>{partnerInfo.status}</div>
                                    </div>
                                    <div>
                                        <Text style={{ fontSize: 11, color: '#8c8c8c', textTransform: 'uppercase', letterSpacing: 0.4 }}>Address</Text>
                                        <div style={{ fontSize: 13, color: '#1f1f1f' }}>
                                            {partnerInfo.mainAddress}, {partnerInfo.city}, {partnerInfo.state}, {partnerInfo.country}
                                        </div>
                                    </div>
                                    <div>
                                        <Text style={{ fontSize: 11, color: '#8c8c8c', textTransform: 'uppercase', letterSpacing: 0.4 }}>Description</Text>
                                        <div style={{ fontSize: 13, color: '#595959', lineHeight: 1.4 }}>
                                            {partnerInfo.description}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </Col>
                    <Col xs={24} lg={6}>
                        <Card
                            title="Attachments"
                            size="small"
                            bodyStyle={{ padding: '10px 12px' }}
                            style={{ width: '100%', height: '100%' }}
                        >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 6 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <FontAwesomeIcon icon={faPaperclip} style={{ color: colors.primary.main }} />
                                        <Text style={{ fontSize: 13, color: '#1f1f1f' }}>Contract.pdf</Text>
                                    </div>
                                    <Text style={{ fontSize: 12, color: '#bfbfbf' }}>2.4 MB</Text>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 6 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <FontAwesomeIcon icon={faPaperclip} style={{ color: colors.primary.main }} />
                                        <Text style={{ fontSize: 13, color: '#1f1f1f' }}>NDA_Signed.pdf</Text>
                                    </div>
                                    <Text style={{ fontSize: 12, color: '#bfbfbf' }}>1.1 MB</Text>
                                </div>
                                <Button type="dashed" style={{ marginTop: 8 }} icon={<FontAwesomeIcon icon={faPlus} />}>Add Attachment</Button>
                            </div>
                        </Card>
                    </Col>
                </Row>

                <Row gutter={[16, 16]} style={{ marginTop: 4 }}>
                    <Col xs={24}>
                        <Card
                            title={
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>Contact Persons</span>
                                    <Button
                                        type="primary"
                                        size="small"
                                        icon={<FontAwesomeIcon icon={faPlus} />}
                                        style={{ backgroundColor: colors.primary.main, borderColor: colors.primary.main, fontSize: 13 }}
                                        onClick={() => setIsAddContactModalOpen(true)}
                                    >
                                        Add Contact
                                    </Button>
                                </div>
                            }
                            size="small"
                            bodyStyle={{ padding: '12px' }}
                            style={{ width: '100%' }}
                        >
                            <div style={{ overflowX: 'auto', paddingBottom: 4 }}>
                                <div style={{ display: 'flex', gap: 12, minWidth: 'max-content', padding: '2px 2px 6px 2px' }}>
                                    {partnerContacts.map((contact, index) => (
                                        <div
                                            key={`${contact.email}-${index}`}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 10,
                                                minWidth: 290,
                                                maxWidth: 420,
                                                flexShrink: 0,
                                                border: '1px solid rgba(226, 49, 81, 0.16)',
                                                background: 'linear-gradient(135deg, #ffffff 0%, #fff8fa 100%)',
                                                borderRadius: 16,
                                                padding: '10px 14px',
                                                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)'
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: 34,
                                                    height: 34,
                                                    borderRadius: '50%',
                                                    backgroundColor: 'rgba(226, 49, 81, 0.16)',
                                                    color: colors.primary.main,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: 12,
                                                    fontWeight: 700
                                                }}
                                            >
                                                {getContactInitials(contact.contactPersonName)}
                                            </div>

                                            <div
                                                style={{
                                                    minWidth: 0,
                                                    flex: 1,
                                                    display: 'grid',
                                                    gridTemplateColumns: 'minmax(120px, 1fr) minmax(150px, 1.1fr)',
                                                    columnGap: 10,
                                                    alignItems: 'start'
                                                }}
                                            >
                                                <div style={{ minWidth: 0 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                        <FontAwesomeIcon icon={faUser} style={{ fontSize: 11, color: colors.primary.main }} />
                                                        <Text
                                                            strong
                                                            style={{
                                                                fontSize: 13,
                                                                color: '#1f1f1f',
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis',
                                                                whiteSpace: 'nowrap'
                                                            }}
                                                        >
                                                            {contact.contactPersonName}
                                                        </Text>
                                                    </div>
                                                    <div
                                                        style={{
                                                            marginTop: 4,
                                                            fontSize: 10,
                                                            color: '#6b7280',
                                                            backgroundColor: '#f3f4f6',
                                                            border: '1px solid #e5e7eb',
                                                            borderRadius: 999,
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            padding: '2px 8px',
                                                            lineHeight: 1.2
                                                        }}
                                                    >
                                                        {contact.reference || 'Contact Person'}
                                                    </div>
                                                </div>

                                                <div style={{ minWidth: 0 }}>
                                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 7 }}>
                                                        <span
                                                            style={{
                                                                width: 18,
                                                                height: 18,
                                                                borderRadius: '50%',
                                                                backgroundColor: '#f4f4f5',
                                                                border: '1px solid #e5e7eb',
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                marginTop: 1,
                                                                flexShrink: 0
                                                            }}
                                                        >
                                                            <FontAwesomeIcon icon={faEnvelope} style={{ fontSize: 9, color: '#6b7280' }} />
                                                        </span>
                                                        <a
                                                            href={`mailto:${contact.email}`}
                                                            style={{
                                                                color: '#4b5563',
                                                                fontSize: 11,
                                                                whiteSpace: 'normal',
                                                                overflowWrap: 'anywhere',
                                                                lineHeight: 1.3
                                                            }}
                                                            title={contact.email}
                                                        >
                                                            {contact.email}
                                                        </a>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 7, marginTop: 4 }}>
                                                        <span
                                                            style={{
                                                                width: 18,
                                                                height: 18,
                                                                borderRadius: '50%',
                                                                backgroundColor: '#f4f4f5',
                                                                border: '1px solid #e5e7eb',
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                marginTop: 1,
                                                                flexShrink: 0
                                                            }}
                                                        >
                                                            <FontAwesomeIcon icon={faPhone} style={{ fontSize: 9, color: '#6b7280' }} />
                                                        </span>
                                                        <a
                                                            href={`tel:${contact.countryCode}${contact.contactNumber}`}
                                                            style={{ color: '#4b5563', fontSize: 11, whiteSpace: 'normal', lineHeight: 1.3 }}
                                                            title={`${contact.countryCode}-${contact.contactNumber}`}
                                                        >
                                                            {contact.countryCode}-{contact.contactNumber}
                                                        </a>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </Card>
                    </Col>
                </Row>

                <div style={{ marginTop: 20 }}>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#8c8c8c', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Projects History
                    </div>
                    <Table
                        columns={columns}
                        dataSource={projects}
                        pagination={false}
                        size="small"
                        bordered
                    />
                </div>
            </div>
            {/* Add Contact Modal */}
            <Modal
                title={<div style={{ fontSize: 18, fontWeight: 600 }}>Add New Contact</div>}
                open={isAddContactModalOpen}
                onCancel={handleCloseModal}
                footer={null}
                width={500}
                destroyOnClose
            >
                <Form form={form} layout="vertical" onFinish={handleSaveContact} style={{ marginTop: 24 }} initialValues={{ countryCode: '+39' }}>
                    <Form.Item name="contactPersonName" label="Name" rules={[{ required: true, message: 'Please enter name' }]}>
                        <Input placeholder="Enter name" />
                    </Form.Item>
                    <Form.Item name="reference" label="Reference (e.g. Sales Mgr)">
                        <Input placeholder="Enter reference role" />
                    </Form.Item>
                    <Row gutter={12}>
                        <Col span={8}>
                            <Form.Item name="countryCode" label="Code" rules={[{ required: true }]}>
                                <Select>
                                    <Select.Option value="+39">🇮🇹 +39</Select.Option>
                                    <Select.Option value="+91">🇮🇳 +91</Select.Option>
                                    <Select.Option value="+1">🇺🇸 +1</Select.Option>
                                    <Select.Option value="+44">🇬🇧 +44</Select.Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={16}>
                            <Form.Item name="contactNumber" label="Phone Number" rules={[{ required: true, message: 'Please enter phone number' }]}>
                                <Input placeholder="Enter number" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Please enter valid email' }]}>
                        <Input placeholder="Enter email" />
                    </Form.Item>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
                        <Button onClick={handleCloseModal}>Cancel</Button>
                        <Button type="primary" htmlType="submit" style={{ backgroundColor: colors.primary.main, borderColor: colors.primary.main }}>
                            Add Contact
                        </Button>
                    </div>
                </Form>
            </Modal>
        </div>
    );
};

export default PartnerDetailsPage;
