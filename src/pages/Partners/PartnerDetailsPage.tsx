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
    Col,
    Space,
    Tabs
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faHome,
    faEnvelope,
    faPhone,
    faMapMarkerAlt,
    faBuilding,
    faTag,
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
                <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                    <Col xs={24} lg={12}>
                        <Card
                            title="Partner Details"
                            size="small"
                            bodyStyle={{ padding: '12px', display: 'flex', flexDirection: 'column' }}
                            style={{ width: '100%', height: '100%' }}
                        >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                                <div>
                                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#8c8c8c', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Overview
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 12px', fontSize: '12px' }}>
                                        <div>
                                            <span style={{ color: '#8c8c8c' }}>Partner Type:</span>
                                            <span style={{ marginLeft: '4px', color: '#262626', fontWeight: 500 }}>{partnerInfo.type}</span>
                                        </div>
                                        <div>
                                            <span style={{ color: '#8c8c8c' }}>TAX / GST:</span>
                                            <span style={{ marginLeft: '4px', color: '#262626' }}>{partnerInfo.gstNumber}</span>
                                        </div>
                                    </div>
                                    <div style={{ marginTop: 8, fontSize: '12px', color: '#595959' }}>
                                        {partnerInfo.description}
                                    </div>
                                </div>

                                <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '10px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#8c8c8c', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Address
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
                                        <div style={{ color: '#262626' }}>
                                            <Space size={6} align="start">
                                                <FontAwesomeIcon icon={faMapMarkerAlt} style={{ fontSize: '12px', color: '#666', marginTop: 2 }} />
                                                <span>{partnerInfo.mainAddress}, {partnerInfo.city}, {partnerInfo.state}, {partnerInfo.country}</span>
                                            </Space>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </Col>
                    <Col xs={24} lg={12}>
                        <Card
                            title="Contact Persons"
                            size="small"
                            bodyStyle={{ padding: '12px', display: 'flex', flexDirection: 'column' }}
                            style={{ width: '100%', height: '100%' }}
                        >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {partnerInfo.contacts.map((contact, index) => (
                                    <div key={index} style={{
                                        paddingBottom: index !== partnerInfo.contacts.length - 1 ? '12px' : 0,
                                        borderBottom: index !== partnerInfo.contacts.length - 1 ? '1px solid #f0f0f0' : 'none'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                            <Space size={8}>
                                                <FontAwesomeIcon icon={faUser} style={{ fontSize: '12px', color: colors.primary.main }} />
                                                <Text strong style={{ fontSize: '13px' }}>{contact.contactPersonName}</Text>
                                            </Space>
                                            <Tag style={{ margin: 0, fontSize: '11px' }}>{contact.reference}</Tag>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', paddingLeft: '20px', fontSize: '12px' }}>
                                            <div style={{ color: '#262626' }}>
                                                <Space size={6}>
                                                    <FontAwesomeIcon icon={faEnvelope} style={{ fontSize: '11px', color: '#666' }} />
                                                    <span>{contact.email}</span>
                                                </Space>
                                            </div>
                                            <div style={{ color: '#262626' }}>
                                                <Space size={6}>
                                                    <FontAwesomeIcon icon={faPhone} style={{ fontSize: '11px', color: '#666' }} />
                                                    <span>{contact.countryCode}-{contact.contactNumber}</span>
                                                </Space>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </Col>
                </Row>

                <div style={{ marginTop: 24 }}>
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
