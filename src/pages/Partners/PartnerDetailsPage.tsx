import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Typography,
    Button,
    Table,
    Tag,
    Breadcrumb,
    Card,
    Row,
    Col
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faHome,
    faEnvelope,
    faPhone,
    faUser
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

    // Mock partner data
    const partnerInfo = {
        name: partnerId === '1' ? 'ABB India Pvt Ltd' : partnerId === '2' ? 'BrightBlu Charging Solutions' : 'Rapid Logistics',
        type: partnerId === '3' ? 'Logistics' : 'Equipment',
        gstNumber: '29ABCDE1234F1Z5',
        status: 'Active',
        description: 'Quality hardware and installation partner with extensive experience in EV infrastructure.',
        mainAddress: '123 Business Hub, Industrial Area',
        city: 'Bangalore',
        state: 'Karnataka',
        country: 'India',
        contacts: [
            { contactPersonName: 'Sanjay Kumar', countryCode: '+91', contactNumber: '9876543210', email: 'sanjay.kumar@in.abb.com', reference: 'Sales Manager' },
            { contactPersonName: 'Emma Thompson', countryCode: '+44', contactNumber: '20-7946-0958', email: 'emma.t@abb.com', reference: 'Technical Lead' },
            { contactPersonName: 'David Williams', countryCode: '+44', contactNumber: '20-7946-0959', email: 'david.w@abb.com', reference: 'Accounts' }
        ]
    };

    // Mock projects data
    const projects: ProjectData[] = [
        {
            key: '1',
            projectName: 'Downtown EV Hub Phase 1',
            location: 'Bangalore',
            completionDate: '2023-12-15',
            ratings: { time: 85, cost: 78, quality: 92, comments: "Excellent work on installation." }
        },
        {
            key: '2',
            projectName: 'Airport Fast Charging Station',
            location: 'Mumbai',
            completionDate: '2024-01-20',
            ratings: { time: 45, cost: 90, quality: 75, comments: "Delays in delivery." }
        },
        {
            key: '3',
            projectName: 'Highway Corridor - NH44',
            location: 'National Highway',
            completionDate: '2023-11-10',
            ratings: { time: 95, cost: 65, quality: 88, comments: "High quality but over budget." }
        }
    ];

    const getRatingColor = (value: number) => {
        if (value >= 80) return '#52c41a'; // Green
        if (value >= 50) return '#faad14'; // Amber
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
            title: 'Average',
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
                    <Col xs={24}>
                        <Card
                            title="Partner Details"
                            size="small"
                            bodyStyle={{ padding: '10px 12px' }}
                            style={{ width: '100%' }}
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
                </Row>

                <Row gutter={[16, 16]} style={{ marginTop: 4 }}>
                    <Col xs={24}>
                        <Card
                            title="Contact Persons"
                            size="small"
                            bodyStyle={{ padding: '12px' }}
                            style={{ width: '100%' }}
                        >
                            <div style={{ overflowX: 'auto', paddingBottom: 4 }}>
                                <div style={{ display: 'flex', gap: 12, minWidth: 'max-content', padding: '2px 2px 6px 2px' }}>
                                    {partnerInfo.contacts.map((contact, index) => (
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
        </div>
    );
};

export default PartnerDetailsPage;
