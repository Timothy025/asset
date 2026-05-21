import React, { useState, useMemo, useRef, useEffect } from 'react';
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
    Upload,
    Row,
    Col,
    AutoComplete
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
    pincode?: string;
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

const countryData: Record<string, { code: string, states: string[] }> = {
  'India': { code: '+91', states: ['Maharashtra', 'Karnataka', 'Tamil Nadu', 'Delhi', 'Gujarat', 'Uttar Pradesh', 'West Bengal', 'Rajasthan'] },
  'Austria': { code: '+43', states: ['Vienna', 'Salzburg', 'Tyrol', 'Styria', 'Upper Austria', 'Lower Austria', 'Carinthia'] },
  'Italy': { code: '+39', states: ['Lazio', 'Lombardy', 'Tuscany', 'Veneto', 'Campania', 'Piedmont', 'Sicily'] },
  'Germany': { code: '+49', states: ['Berlin', 'Bavaria', 'Hamburg', 'Hesse', 'Saxony', 'North Rhine-Westphalia'] },
  'USA': { code: '+1', states: ['California', 'New York', 'Texas', 'Florida', 'Illinois', 'Washington'] },
  'United Kingdom': { code: '+44', states: ['England', 'Scotland', 'Wales', 'Northern Ireland'] },
  'France': { code: '+33', states: ['Île-de-France', 'Provence-Alpes-Côte d\'Azur', 'Auvergne-Rhône-Alpes', 'Occitanie'] },
};

const mapCountryName = (country: string): string => {
  if (!country) return '';
  const c = country.toLowerCase().trim();
  if (c === 'united states' || c === 'united states of america' || c === 'us' || c === 'usa') {
    return 'USA';
  }
  if (c === 'united kingdom' || c === 'uk' || c === 'gb' || c === 'great britain') {
    return 'United Kingdom';
  }
  // Try to find case-insensitive match in countryData
  const matchedKey = Object.keys(countryData).find(key => key.toLowerCase() === c);
  if (matchedKey) return matchedKey;
  
  return country; // Fallback
};

const PartnersPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchText, setSearchText] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingPartner, setEditingPartner] = useState<PartnerData | null>(null);
    const [partnerContacts, setPartnerContacts] = useState<PartnerContact[]>([
        { contactPersonName: '', countryCode: '+39', contactNumber: '', email: '', reference: '' }
    ]);
    const [partnerTypes] = useState<string[]>(['DSO', 'Contractor', 'Sub Contractor', 'Municipality']);
    const [partnerSearchValue, setPartnerSearchValue] = useState('');
    const [form] = Form.useForm();
    const [selectedCountry, setSelectedCountry] = useState<string>('Italy');
    const [countriesList, setCountriesList] = useState<string[]>(Object.keys(countryData));
    const [customStatesByCountry, setCustomStatesByCountry] = useState<Record<string, string[]>>({});
    const [cityOptions, setCityOptions] = useState<{ value: string; label: string; city: string; state: string; country: string }[]>([]);
    const [isSearchingCity, setIsSearchingCity] = useState(false);
    const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const currentStates = useMemo(() => {
        const defaultStates = countryData[selectedCountry]?.states || [];
        const customStates = customStatesByCountry[selectedCountry] || [];
        return Array.from(new Set([...defaultStates, ...customStates]));
    }, [selectedCountry, customStatesByCountry]);

    useEffect(() => {
        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
        };
    }, []);

    const handleCitySearch = (value: string) => {
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        if (!value || value.trim().length < 2) {
            setCityOptions([]);
            return;
        }

        searchTimeoutRef.current = setTimeout(async () => {
            setIsSearchingCity(true);
            try {
                const response = await fetch(
                    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}&featuretype=settlement&addressdetails=1&limit=8`
                );
                const data = await response.json();
                if (Array.isArray(data)) {
                    const options = data.map((item: any) => {
                        const city = item.address.city || item.address.town || item.address.village || item.address.municipality || '';
                        const state = item.address.state || item.address.region || '';
                        const country = item.address.country || '';
                        const label = [city, state, country].filter(Boolean).join(', ');
                        return {
                            value: city,
                            label: label,
                            city,
                            state,
                            country
                        };
                    }).filter(opt => opt.city);
                    setCityOptions(options);
                }
            } catch (error) {
                console.error('Error fetching cities:', error);
            } finally {
                setIsSearchingCity(false);
            }
        }, 250);
    };

    const handleCitySelect = (value: string, option: any) => {
        const mappedCountry = mapCountryName(option.country);
        
        if (mappedCountry && !countriesList.includes(mappedCountry)) {
            setCountriesList(prev => [...prev, mappedCountry]);
        }
        
        if (option.state) {
            setCustomStatesByCountry(prev => ({
                ...prev,
                [mappedCountry]: Array.from(new Set([...(prev[mappedCountry] || []), option.state]))
            }));
        }

        setSelectedCountry(mappedCountry);
        
        form.setFieldsValue({
            city: option.city,
            state: option.state,
            country: mappedCountry
        });
    };

    const handleCountryChange = (country: string) => {
        if (country && !countriesList.includes(country)) {
            setCountriesList(prev => [...prev, country]);
        }
        setSelectedCountry(country);
        form.setFieldsValue({ state: undefined });
    };

    const [partners, setPartners] = useState<PartnerData[]>([
        {
            key: '1',
            partnerId: 'SUP001',
            partnerName: 'ABB Italia SpA',
            partnerType: 'Contractor',
            description: 'Premier partner for EV charging hardware',
            contacts: [
                { contactPersonName: 'Mario Rossi', countryCode: '+39', contactNumber: '3201234567', email: 'mario.rossi@it.abb.com' },
                { contactPersonName: 'Luigi Bianchi', countryCode: '+39', contactNumber: '3319876543', email: 'luigi.bianchi@it.abb.com' }
            ],
            email: 'mario.rossi@it.abb.com',
            phone: '+39 3201234567',
            mainAddress: 'Via Luigi Illica',
            city: 'Milano',
            state: 'Lombardia',
            country: 'Italy',
            gstNumber: 'IT12345678901',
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
            partnerName: 'Enel X Way',
            partnerType: 'Contractor',
            description: 'Local manufacturer of AC chargers',
            contacts: [
                { contactPersonName: 'Giulia Ferrari', countryCode: '+39', contactNumber: '3331122334', email: 'giulia.ferrari@enelx.com' },
                { contactPersonName: 'Alessandro Russo', countryCode: '+39', contactNumber: '3405566778', email: 'alessandro.russo@enelx.com' }
            ],
            email: 'giulia.ferrari@enelx.com',
            phone: '+39 3331122334',
            mainAddress: 'Viale Tor di Quinto',
            city: 'Roma',
            state: 'Lazio',
            country: 'Italy',
            gstNumber: 'IT09876543210',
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
            partnerName: 'Logistica Rapida',
            partnerType: 'Sub Contractor',
            description: 'Installation and equipment transport partner',
            contacts: [
                { contactPersonName: 'Marco Colombo', countryCode: '+39', contactNumber: '3512233445', email: 'marco.colombo@logisticarapida.it' },
                { contactPersonName: 'Francesca Romano', countryCode: '+39', contactNumber: '3284455667', email: 'francesca.romano@logisticarapida.it' }
            ],
            email: 'marco.colombo@logisticarapida.it',
            phone: '+39 3512233445',
            mainAddress: 'Via Roma 100',
            city: 'Torino',
            state: 'Piemonte',
            country: 'Italy',
            gstNumber: 'IT11223344556',
            status: 'Active',
            rating: 4.5,
            lastOrderDate: '2024-02-12',
            totalOrders: 65,
            paymentTerms: 'Net 45',
            ratings: { time: 95, cost: 65, quality: 88 }
        },
        {
            key: '4',
            partnerId: 'SUP004',
            partnerName: 'E-Distribuzione',
            partnerType: 'DSO',
            description: 'Major Distribution System Operator in Italy',
            contacts: [
                { contactPersonName: 'Antonio Esposito', countryCode: '+39', contactNumber: '3351122334', email: 'antonio.esposito@e-distribuzione.com' },
                { contactPersonName: 'Valentina Ricci', countryCode: '+39', contactNumber: '3209988776', email: 'valentina.ricci@e-distribuzione.com' }
            ],
            email: 'antonio.esposito@e-distribuzione.com',
            phone: '+39 3351122334',
            mainAddress: 'Via Ombrone 2',
            city: 'Roma',
            state: 'Lazio',
            country: 'Italy',
            gstNumber: 'IT05779711000',
            status: 'Active',
            rating: 4.1,
            lastOrderDate: '2024-02-18',
            totalOrders: 110,
            paymentTerms: 'Net 60',
            ratings: { time: 80, cost: 85, quality: 90 }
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
                pincode: values.pincode,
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
        setPartnerContacts([{ contactPersonName: '', countryCode: '+39', contactNumber: '', email: '', reference: '' }]);
    };

    const getRatingColor = (value: number) => {
        if (value >= 90) return '#52c41a'; // Green
        if (value >= 61) return '#faad14'; // Amber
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
            title: 'Location',
            key: 'location',
            render: (_, record) => (
                <div style={{ fontSize: '13px' }}>
                    {record.city}, {record.country}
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

            ]
        },
        {
            title: 'Overall Average',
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
                                 
                                 if (record.country) {
                                     const mappedCountry = mapCountryName(record.country);
                                     if (mappedCountry) {
                                         if (!countriesList.includes(mappedCountry)) {
                                             setCountriesList(prev => [...prev, mappedCountry]);
                                         }
                                         if (record.state) {
                                             setCustomStatesByCountry(prev => ({
                                                 ...prev,
                                                 [mappedCountry]: Array.from(new Set([...(prev[mappedCountry] || []), record.state!]))
                                             }));
                                         }
                                         setSelectedCountry(mappedCountry);
                                     }
                                 }
                                 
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



                        <Form.Item name="description" label="Description">
                            <Input placeholder="Enter description" />
                        </Form.Item>


                        {/* Address Section */}
                        <div style={{ marginBottom: 16 }}>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                                <h4 style={{ margin: 0, fontWeight: 600 }}>Address</h4>
                            </div>
                            
                            <Form.Item
                                name="mainAddress"
                                rules={[{ required: true, message: 'Please enter Address Line 1' }]}
                                style={{ marginBottom: 12 }}
                            >
                                <Input placeholder="Address Line 1" />
                            </Form.Item>
                            
                            <Row gutter={12}>
                                <Col span={12}>
                                    <Form.Item
                                        name="area"
                                        rules={[{ required: true, message: 'Please enter Address Line 2' }]}
                                        style={{ marginBottom: 12 }}
                                    >
                                        <Input placeholder="Address Line 2" />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item
                                        name="city"
                                        rules={[{ required: true, message: 'Please enter city' }]}
                                        style={{ marginBottom: 12 }}
                                    >
                                        <AutoComplete
                                            style={{ width: '100%' }}
                                            placeholder="City"
                                            options={cityOptions}
                                            onSearch={handleCitySearch}
                                            onSelect={handleCitySelect}
                                        />
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Row gutter={12}>
                                <Col span={12}>
                                    <Form.Item
                                        name="state"
                                        rules={[{ required: true, message: 'Please enter state' }]}
                                        style={{ marginBottom: 12 }}
                                    >
                                        <Select placeholder="State/Province" showSearch>
                                            {currentStates.map(state => (
                                                <Select.Option key={state} value={state}>{state}</Select.Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item
                                        name="country"
                                        rules={[{ required: true, message: 'Please enter country' }]}
                                        style={{ marginBottom: 12 }}
                                    >
                                        <Select 
                                            placeholder="Country" 
                                            showSearch
                                            onChange={handleCountryChange}
                                        >
                                            {countriesList.map(country => (
                                                <Select.Option key={country} value={country}>{country}</Select.Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Form.Item
                                name="pincode"
                                rules={[{ required: true, message: 'Please enter Pin Code' }]}
                                style={{ marginBottom: 12 }}
                            >
                                <Input placeholder="Pin Code" />
                            </Form.Item>
                        </div>

                        <Form.Item name="gstNumber" label="Tax Number">
                            <Input placeholder="Enter GST/VAT number" />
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

                        {editingPartner && (
                            <Form.Item name="status" label="Status" rules={[{ required: true }]}>
                                <Select>
                                    <Select.Option value="Active">Active</Select.Option>
                                    <Select.Option value="Inactive">Inactive</Select.Option>
                                </Select>
                            </Form.Item>
                        )}

                        <div style={{ marginBottom: 24 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <Text strong style={{ fontSize: '13px' }}>Contact Persons <span style={{ color: '#ff4d4f' }}>*</span></Text>
                                <Button
                                    type="dashed"
                                    onClick={() => setPartnerContacts([...partnerContacts, { contactPersonName: '', countryCode: '+39', contactNumber: '', email: '', reference: '' }])}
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
                                                    <Input
                                                        placeholder="Enter number"
                                                        value={contact.contactNumber}
                                                        onChange={e => {
                                                            const newContacts = [...partnerContacts];
                                                            newContacts[index].contactNumber = e.target.value;
                                                            setPartnerContacts(newContacts);
                                                        }}
                                                        addonBefore={
                                                            <Select
                                                                value={contact.countryCode}
                                                                onChange={val => {
                                                                    const newContacts = [...partnerContacts];
                                                                    newContacts[index].countryCode = val;
                                                                    setPartnerContacts(newContacts);
                                                                }}
                                                                style={{ width: 100 }}
                                                            >
                                                                <Select.Option value="+39">🇮🇹 +39</Select.Option>
                                                                <Select.Option value="+91">🇮🇳 +91</Select.Option>
                                                                <Select.Option value="+1">🇺🇸 +1</Select.Option>
                                                                <Select.Option value="+44">🇬🇧 +44</Select.Option>
                                                            </Select>
                                                        }
                                                    />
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
