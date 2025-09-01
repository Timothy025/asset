import React, { useState } from 'react';
import { Row, Col, Typography, Button, Table, Tag, Space, Input, Select, Breadcrumb, Modal, Form, message, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { Key } from 'react';
import { PlusOutlined, EditOutlined, DeleteOutlined, HomeOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { colors } from '../../styles/theme';
import './Customers.css';

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;

interface ChargerInfo {
    make: string;
    model: string;
    type: 'AC' | 'DC';
    capacity: string;
    count: number;
}

interface CustomerData {
    key: string;
    customerName: string;
    ownedBy: string;
    operateBy: string;
    warrantyAmc: string;
    maintainedBy: string;
    stations: string[];
    stationAddresses: string[];
    chargers: ChargerInfo[];
    noOfChargers: number;
    contactPerson: string;
    mailId: string;
    phoneNumber: string;
    status: 'active' | 'inactive';
}

const Customers: React.FC = () => {
    const navigate = useNavigate();
    const [searchText, setSearchText] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedCustomerType, setSelectedCustomerType] = useState<string>('');
    const [form] = Form.useForm();

    // Mock data for customers
    const [customerData, setCustomerData] = useState<CustomerData[]>([
        {
            key: '1',
            customerName: 'TechCorp Solutions',
            ownedBy: 'Company',
            operateBy: 'Company',
            warrantyAmc: '3 Years',
            maintainedBy: 'Internal Team',
            stations: ['Downtown Station', 'Business Park Station', 'Airport Station'],
            stationAddresses: ['123 Main St, Downtown, Springfield', '890 Corporate Blvd, Business District, Springfield', '1 Terminal Rd, Intl Airport, Springfield'],
            chargers: [
                { make: 'Tesla', model: 'Supercharger V3', type: 'DC', capacity: '250kW', count: 6 },
                { make: 'ABB', model: 'Terra 184', type: 'DC', capacity: '180kW', count: 4 }
            ],
            noOfChargers: 10,
            contactPerson: 'John Smith',
            mailId: 'john.smith@techcorp.com',
            phoneNumber: '+1-555-0123',
            status: 'active',
        },
        {
            key: '2',
            customerName: 'PowerGrid Distributors',
            ownedBy: 'Customer',
            operateBy: 'Company',
            warrantyAmc: '5 Years',
            maintainedBy: 'PowerGrid Team',
            stations: ['Mall Station', 'Shopping Center Station', 'University Station'],
            stationAddresses: ['45 Market Ave, Central Mall, Springfield', '300 Retail Plaza, West End, Springfield', '500 Campus Dr, University District, Springfield'],
            chargers: [
                { make: 'ChargePoint', model: 'Express 250', type: 'DC', capacity: '250kW', count: 8 },
                { make: 'Siemens', model: 'VersiCharge', type: 'AC', capacity: '22kW', count: 2 }
            ],
            noOfChargers: 10,
            contactPerson: 'Sarah Johnson',
            mailId: 'sarah.j@powergrid.com',
            phoneNumber: '+1-555-0456',
            status: 'active',
        },
        {
            key: '3',
            customerName: 'Mike Chen',
            ownedBy: 'Customer',
            operateBy: 'Customer',
            warrantyAmc: '2 Years',
            maintainedBy: 'Self',
            stations: ['Airport Station'],
            stationAddresses: ['1 Terminal Rd, Intl Airport, Springfield'],
            chargers: [
                { make: 'Tesla', model: 'Supercharger V2', type: 'DC', capacity: '150kW', count: 5 }
            ],
            noOfChargers: 5,
            contactPerson: 'Mike Chen',
            mailId: 'mike.chen@email.com',
            phoneNumber: '+1-555-0789',
            status: 'active',
        },
        {
            key: '4',
            customerName: 'Lisa Rodriguez',
            ownedBy: 'Customer',
            operateBy: 'Customer',
            warrantyAmc: '1 Year',
            maintainedBy: 'Self',
            stations: ['University Station'],
            stationAddresses: ['500 Campus Dr, University District, Springfield'],
            chargers: [
                { make: 'EVBox', model: 'Ionity', type: 'DC', capacity: '350kW', count: 4 },
                { make: 'ABB', model: 'Terra 184', type: 'DC', capacity: '180kW', count: 4 }
            ],
            noOfChargers: 8,
            contactPerson: 'Lisa Rodriguez',
            mailId: 'lisa.r@email.com',
            phoneNumber: '+1-555-0321',
            status: 'inactive',
        },
        {
            key: '5',
            customerName: 'GreenEnergy Corp',
            ownedBy: 'Company',
            operateBy: 'Company',
            warrantyAmc: '4 Years',
            maintainedBy: 'Internal Team',
            stations: ['Business Park Station'],
            stationAddresses: ['890 Corporate Blvd, Business District, Springfield'],
            chargers: [
                { make: 'Electrify America', model: 'Ultra-Fast', type: 'DC', capacity: '350kW', count: 6 },
                { make: 'ChargePoint', model: 'Express 250', type: 'DC', capacity: '250kW', count: 4 }
            ],
            noOfChargers: 10,
            contactPerson: 'David Wilson',
            mailId: 'david.wilson@greenenergy.com',
            phoneNumber: '+1-555-0987',
            status: 'active',
        },
        {
            key: '6',
            customerName: 'Metro Transit Authority',
            ownedBy: 'Customer',
            operateBy: 'Company',
            warrantyAmc: '3 Years',
            maintainedBy: 'Metro Team',
            stations: ['Transit Hub Station', 'City Center Station', 'Government Complex Station', 'Neighborhood Station'],
            stationAddresses: ['200 Transit Way, Central Hub, Springfield', '100 Main Plaza, City Center, Springfield', '400 Government Ave, Civic Center, Springfield', '25 Pine Avenue, Northside, Springfield'],
            chargers: [
                { make: 'Siemens', model: 'VersiCharge', type: 'AC', capacity: '22kW', count: 4 },
                { make: 'ABB', model: 'Terra 184', type: 'DC', capacity: '180kW', count: 3 },
                { make: 'ChargePoint', model: 'Express 250', type: 'DC', capacity: '250kW', count: 3 }
            ],
            noOfChargers: 10,
            contactPerson: 'Jennifer Lee',
            mailId: 'j.lee@metrotransit.gov',
            phoneNumber: '+1-555-0234',
            status: 'active',
        },
        {
            key: '7',
            customerName: 'Robert Martinez',
            ownedBy: 'Customer',
            operateBy: 'Customer',
            warrantyAmc: '2 Years',
            maintainedBy: 'Self',
            stations: ['Residential Complex Station'],
            stationAddresses: ['15 Oak Street, Suburban Hills, Springfield'],
            chargers: [
                { make: 'Tesla', model: 'Wall Connector', type: 'AC', capacity: '11.5kW', count: 4 }
            ],
            noOfChargers: 4,
            contactPerson: 'Robert Martinez',
            mailId: 'robert.martinez@email.com',
            phoneNumber: '+1-555-0567',
            status: 'active',
        },
        {
            key: '8',
            customerName: 'FleetCharge Solutions',
            ownedBy: 'Company',
            operateBy: 'Company',
            warrantyAmc: '4 Years',
            maintainedBy: 'Internal Team',
            stations: ['Logistics Center Station'],
            stationAddresses: ['500 Warehouse Rd, Industrial Zone, Springfield'],
            chargers: [
                { make: 'ABB', model: 'Terra 184', type: 'DC', capacity: '180kW', count: 6 },
                { make: 'Siemens', model: 'VersiCharge', type: 'AC', capacity: '22kW', count: 4 }
            ],
            noOfChargers: 10,
            contactPerson: 'Amanda Thompson',
            mailId: 'amanda.t@fleetcharge.com',
            phoneNumber: '+1-555-0890',
            status: 'active',
        },
        {
            key: '9',
            customerName: 'Emily Davis',
            ownedBy: 'Customer',
            operateBy: 'Customer',
            warrantyAmc: '1 Year',
            maintainedBy: 'Self',
            stations: ['Community Center Station'],
            stationAddresses: ['75 Community Dr, Eastside, Springfield'],
            chargers: [
                { make: 'ChargePoint', model: 'Express 250', type: 'DC', capacity: '250kW', count: 4 },
                { make: 'EVBox', model: 'Ionity', type: 'DC', capacity: '350kW', count: 2 }
            ],
            noOfChargers: 6,
            contactPerson: 'Emily Davis',
            mailId: 'emily.davis@email.com',
            phoneNumber: '+1-555-0345',
            status: 'inactive',
        },
        {
            key: '10',
            customerName: 'RetailMax Corporation',
            ownedBy: 'Customer',
            operateBy: 'Company',
            warrantyAmc: '3 Years',
            maintainedBy: 'RetailMax Team',
            stations: ['Shopping Center Station'],
            stationAddresses: ['300 Retail Plaza, West End, Springfield'],
            chargers: [
                { make: 'Electrify America', model: 'Ultra-Fast', type: 'DC', capacity: '350kW', count: 6 },
                { make: 'ChargePoint', model: 'Express 250', type: 'DC', capacity: '250kW', count: 4 }
            ],
            noOfChargers: 10,
            contactPerson: 'Michael Brown',
            mailId: 'michael.brown@retailmax.com',
            phoneNumber: '+1-555-0678',
            status: 'active',
        },
        {
            key: '11',
            customerName: 'UrbanCharge Networks',
            ownedBy: 'Company',
            operateBy: 'Company',
            warrantyAmc: '5 Years',
            maintainedBy: 'Internal Team',
            stations: ['City Center Station', 'Downtown Station', 'Mall Station', 'Airport Station', 'Business Park Station'],
            stationAddresses: ['100 Main Plaza, City Center, Springfield', '123 Main St, Downtown, Springfield', '45 Market Ave, Central Mall, Springfield', '1 Terminal Rd, Intl Airport, Springfield', '890 Corporate Blvd, Business District, Springfield'],
            chargers: [
                { make: 'Tesla', model: 'Supercharger V3', type: 'DC', capacity: '250kW', count: 4 },
                { make: 'ABB', model: 'Terra 184', type: 'DC', capacity: '180kW', count: 3 },
                { make: 'ChargePoint', model: 'Express 250', type: 'DC', capacity: '250kW', count: 2 },
                { make: 'Siemens', model: 'VersiCharge', type: 'AC', capacity: '22kW', count: 1 }
            ],
            noOfChargers: 10,
            contactPerson: 'Susan Garcia',
            mailId: 'susan.garcia@urbancharge.com',
            phoneNumber: '+1-555-0123',
            status: 'active',
        },
        {
            key: '12',
            customerName: 'James Wilson',
            ownedBy: 'Customer',
            operateBy: 'Customer',
            warrantyAmc: '1 Year',
            maintainedBy: 'Self',
            stations: ['Neighborhood Station'],
            stationAddresses: ['25 Pine Avenue, Northside, Springfield'],
            chargers: [
                { make: 'Tesla', model: 'Wall Connector', type: 'AC', capacity: '11.5kW', count: 3 }
            ],
            noOfChargers: 3,
            contactPerson: 'James Wilson',
            mailId: 'james.wilson@email.com',
            phoneNumber: '+1-555-0456',
            status: 'inactive',
        },
        {
            key: '13',
            customerName: 'EcoFleet Logistics',
            ownedBy: 'Customer',
            operateBy: 'Company',
            warrantyAmc: '3 Years',
            maintainedBy: 'EcoFleet Team',
            stations: ['Distribution Center Station'],
            stationAddresses: ['750 Logistics Dr, South Industrial, Springfield'],
            chargers: [
                { make: 'ABB', model: 'Terra 184', type: 'DC', capacity: '180kW', count: 5 },
                { make: 'Siemens', model: 'VersiCharge', type: 'AC', capacity: '22kW', count: 3 },
                { make: 'ChargePoint', model: 'Express 250', type: 'DC', capacity: '250kW', count: 2 }
            ],
            noOfChargers: 10,
            contactPerson: 'Kevin Anderson',
            mailId: 'kevin.anderson@ecofleet.com',
            phoneNumber: '+1-555-0789',
            status: 'active',
        },
        {
            key: '14',
            customerName: 'Maria Gonzalez',
            ownedBy: 'Customer',
            operateBy: 'Customer',
            warrantyAmc: '1 Year',
            maintainedBy: 'Self',
            stations: ['Local Station'],
            stationAddresses: ['42 Maple Street, Westside, Springfield'],
            chargers: [
                { make: 'Tesla', model: 'Wall Connector', type: 'AC', capacity: '11.5kW', count: 2 }
            ],
            noOfChargers: 2,
            contactPerson: 'Maria Gonzalez',
            mailId: 'maria.gonzalez@email.com',
            phoneNumber: '+1-555-0321',
            status: 'inactive',
        },
        {
            key: '15',
            customerName: 'SmartCity Infrastructure',
            ownedBy: 'Company',
            operateBy: 'Company',
            warrantyAmc: '5 Years',
            maintainedBy: 'Internal Team',
            stations: ['Government Complex Station', 'Transit Hub Station', 'University Station', 'Community Center Station'],
            stationAddresses: ['400 Government Ave, Civic Center, Springfield', '200 Transit Way, Central Hub, Springfield', '500 Campus Dr, University District, Springfield', '75 Community Dr, Eastside, Springfield'],
            chargers: [
                { make: 'Siemens', model: 'VersiCharge', type: 'AC', capacity: '22kW', count: 5 },
                { make: 'ABB', model: 'Terra 184', type: 'DC', capacity: '180kW', count: 3 },
                { make: 'ChargePoint', model: 'Express 250', type: 'DC', capacity: '250kW', count: 2 }
            ],
            noOfChargers: 10,
            contactPerson: 'Rachel Taylor',
            mailId: 'rachel.taylor@smartcity.gov',
            phoneNumber: '+1-555-0987',
            status: 'active',
        },
    ]);

    const stationOptions = [
        { name: 'Downtown Station', address: '123 Main St, Downtown, Springfield' },
        { name: 'Mall Station', address: '45 Market Ave, Central Mall, Springfield' },
        { name: 'Airport Station', address: '1 Terminal Rd, Intl Airport, Springfield' },
        { name: 'University Station', address: '500 Campus Dr, University District, Springfield' },
        { name: 'Business Park Station', address: '890 Corporate Blvd, Business District, Springfield' },
        { name: 'Transit Hub Station', address: '200 Transit Way, Central Hub, Springfield' },
        { name: 'Residential Complex Station', address: '15 Oak Street, Suburban Hills, Springfield' },
        { name: 'Logistics Center Station', address: '500 Warehouse Rd, Industrial Zone, Springfield' },
        { name: 'Community Center Station', address: '75 Community Dr, Eastside, Springfield' },
        { name: 'Shopping Center Station', address: '300 Retail Plaza, West End, Springfield' },
        { name: 'City Center Station', address: '100 Main Plaza, City Center, Springfield' },
        { name: 'Neighborhood Station', address: '25 Pine Avenue, Northside, Springfield' },
        { name: 'Distribution Center Station', address: '750 Logistics Dr, South Industrial, Springfield' },
        { name: 'Local Station', address: '42 Maple Street, Westside, Springfield' },
        { name: 'Government Complex Station', address: '400 Government Ave, Civic Center, Springfield' },
    ];

    const stationDirectory = stationOptions.reduce<Record<string, string>>((acc, s) => {
        acc[s.name] = s.address;
        return acc;
    }, {});

    const handleAddCustomer = async () => {
        try {
            const values = await form.validateFields();
            const newCustomer: CustomerData = {
                key: String(customerData.length + 1),
                customerName: values.customerName,
                ownedBy: values.ownedBy ?? 'Company',
                operateBy: values.operateBy ?? 'Company',
                warrantyAmc: values.warrantyAmc ?? '3 Years',
                maintainedBy: values.maintainedBy ?? 'Internal Team',
                stations: [],
                stationAddresses: [],
                chargers: [],
                noOfChargers: 0,
                contactPerson: values.contactPerson,
                mailId: values.mailId,
                phoneNumber: values.phoneNumber,
                status: values.status ?? 'active',
            };
            setCustomerData([newCustomer, ...customerData]);
            message.success('Customer added');
            form.resetFields();
            setSelectedCustomerType('');
            setIsAddModalOpen(false);
        } catch (e) {
            // validation errors are handled by antd
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active':
                return 'green';
            case 'inactive':
                return 'red';
            default:
                return 'default';
        }
    };



    const columns: ColumnsType<CustomerData> = [
        {
            title: 'Customer Name',
            dataIndex: 'customerName',
            key: 'customerName',
            sorter: (a: CustomerData, b: CustomerData) => a.customerName.localeCompare(b.customerName),
        },
        {
            title: 'Owned By',
            dataIndex: 'ownedBy',
            key: 'ownedBy',
            render: (ownedBy: string) => (
                <span style={{ fontSize: '13px', color: '#333' }}>{ownedBy}</span>
            ),
            filters: [
                { text: 'Company', value: 'Company' },
                { text: 'Customer', value: 'Customer' },
            ],
            onFilter: (value: boolean | Key, record: CustomerData) => record.ownedBy === value,
        },
        {
            title: 'Operate By',
            dataIndex: 'operateBy',
            key: 'operateBy',
            render: (operateBy: string) => (
                <span style={{ fontSize: '13px', color: '#333' }}>{operateBy}</span>
            ),
            filters: [
                { text: 'Company', value: 'Company' },
                { text: 'Customer', value: 'Customer' },
            ],
            onFilter: (value: boolean | Key, record: CustomerData) => record.operateBy === value,
        },
        {
            title: 'Warranty/AMC',
            dataIndex: 'warrantyAmc',
            key: 'warrantyAmc',
            render: (warrantyAmc: string) => (
                <span style={{ fontSize: '13px', color: '#333' }}>{warrantyAmc}</span>
            ),
        },
        {
            title: 'Maintained By',
            dataIndex: 'maintainedBy',
            key: 'maintainedBy',
            render: (maintainedBy: string) => (
                <span style={{ fontSize: '13px', color: '#333' }}>{maintainedBy}</span>
            ),
        },
        {
            title: 'Stations',
            dataIndex: 'stations',
            key: 'stations',
            render: (stations: string[], record: CustomerData) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <div style={{ fontWeight: '500', fontSize: '14px' }}>
                        {stations?.length || 0}
                    </div>
                    <Tooltip
                        title={
                            <div style={{ maxWidth: '320px' }}>
                                <div style={{ 
                                    color: '#666', 
                                    fontSize: '13px',
                                    padding: '8px',
                                    backgroundColor: '#f8f9fa',
                                    borderRadius: '4px',
                                    border: '1px solid #e9ecef'
                                }}>
                                    <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333', fontSize: '13px' }}>
                                        Station Details
                                    </div>
                                    {stations && stations.length > 0 ? (
                                        stations.map((station, index) => (
                                            <div key={index} style={{
                                                marginBottom: '4px',
                                                padding: '4px',
                                                backgroundColor: 'white',
                                                borderRadius: '3px',
                                                border: '1px solid #e9ecef'
                                            }}>
                                                <div style={{ fontSize: '13px', lineHeight: '1.3' }}>
                                                    <div><strong>Station:</strong> {station}</div>
                                                    <div><strong>Address:</strong> {record.stationAddresses?.[index] || 'N/A'}</div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div style={{
                                            marginBottom: '4px',
                                            padding: '4px',
                                            backgroundColor: 'white',
                                            borderRadius: '3px',
                                            border: '1px solid #e9ecef'
                                        }}>
                                            <div style={{ fontSize: '13px', lineHeight: '1.3' }}>
                                                No stations assigned
                                            </div>
                                        </div>
                                    )}
                                    <div style={{
                                        marginTop: '6px',
                                        paddingTop: '4px',
                                        borderTop: '1px solid #e9ecef',
                                        fontWeight: 'bold',
                                        color: '#333',
                                        fontSize: '13px'
                                    }}>
                                        Total: {stations?.length || 0} stations
                                    </div>
                                </div>
                            </div>
                        }
                        placement="right"
                        overlayStyle={{ maxWidth: '320px' }}
                    >
                        <span 
                            style={{ 
                                display: 'inline-block',
                                width: '14px',
                                height: '14px',
                                borderRadius: '50%', 
                                border: '1px solid #d9d9d9',
                                backgroundColor: '#f5f5f5',
                                fontSize: '9px',
                                color: '#666666',
                                cursor: 'pointer',
                                textAlign: 'center',
                                lineHeight: '14px',
                                flexShrink: 0
                            }}
                        >
                            i
                        </span>
                    </Tooltip>
                </div>
            ),
            sorter: (a: CustomerData, b: CustomerData) => (a.stations?.length || 0) - (b.stations?.length || 0),
        },
        {
            title: 'No of Chargers',
            dataIndex: 'chargers',
            key: 'noOfChargers',
            sorter: (a: CustomerData, b: CustomerData) => a.noOfChargers - b.noOfChargers,
            render: (chargers: ChargerInfo[], record: CustomerData) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <div style={{ fontWeight: '500', fontSize: '14px' }}>
                        {record.noOfChargers}
                    </div>
                    <Tooltip
                        title={
                            <div style={{ maxWidth: '320px' }}>
                                <div style={{ 
                                    color: '#666', 
                                    fontSize: '13px',
                                    padding: '8px',
                                    backgroundColor: '#f8f9fa',
                                    borderRadius: '4px',
                                    border: '1px solid #e9ecef'
                                }}>
                                    <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333', fontSize: '13px' }}>
                                        Charger Configuration
                                    </div>
                                    {chargers && chargers.length > 0 ? (
                                        chargers.map((charger, index) => (
                                            <div key={index} style={{
                                                marginBottom: '4px',
                                                padding: '4px',
                                                backgroundColor: 'white',
                                                borderRadius: '3px',
                                                border: '1px solid #e9ecef'
                                            }}>
                                                <div style={{ fontSize: '13px', lineHeight: '1.3' }}>
                                                    <div><strong>Make:</strong> {charger.make || 'N/A'}</div>
                                                    <div><strong>Model:</strong> {charger.model || 'N/A'}</div>
                                                    <div><strong>Type:</strong> {charger.type}</div>
                                                    <div><strong>Capacity:</strong> {charger.capacity}</div>
                                                    <div><strong>Count:</strong> {charger.count}</div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div style={{
                                            marginBottom: '4px',
                                            padding: '4px',
                                            backgroundColor: 'white',
                                            borderRadius: '3px',
                                            border: '1px solid #e9ecef'
                                        }}>
                                            <div style={{ fontSize: '13px', lineHeight: '1.3' }}>
                                                No chargers assigned
                                            </div>
                                        </div>
                                    )}
                                    <div style={{
                                        marginTop: '6px',
                                        paddingTop: '4px',
                                        borderTop: '1px solid #e9ecef',
                                        fontWeight: 'bold',
                                        color: '#333',
                                        fontSize: '13px'
                                    }}>
                                        Total: {record.noOfChargers} chargers
                                    </div>
                                </div>
                            </div>
                        }
                        placement="right"
                        overlayStyle={{ maxWidth: '320px' }}
                    >
                        <span 
                            style={{ 
                                display: 'inline-block',
                                width: '14px',
                                height: '14px',
                                borderRadius: '50%', 
                                border: '1px solid #d9d9d9',
                                backgroundColor: '#f5f5f5',
                                fontSize: '9px',
                                color: '#666666',
                                cursor: 'pointer',
                                textAlign: 'center',
                                lineHeight: '14px',
                                flexShrink: 0
                            }}
                        >
                            i
                        </span>
                    </Tooltip>
                </div>
            ),
        },
        {
            title: 'Contact Person',
            dataIndex: 'contactPerson',
            key: 'contactPerson',
        },
        {
            title: 'Mail ID',
            dataIndex: 'mailId',
            key: 'mailId',
        },
        {
            title: 'Phone Number',
            dataIndex: 'phoneNumber',
            key: 'phoneNumber',
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <Tag color={getStatusColor(status)}>
                    {status.toUpperCase()}
                </Tag>
            ),
            filters: [
                { text: 'Active', value: 'active' },
                { text: 'Inactive', value: 'inactive' },
            ],
            onFilter: (value: boolean | Key, record: CustomerData) => record.status === value,
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_: unknown, record: CustomerData) => (
                <Space size="small">
                    <Button type="text" icon={<EditOutlined />} size="small" />
                    <Button type="text" icon={<DeleteOutlined />} size="small" danger />
                </Space>
            ),
        },
    ];

    const filteredData = customerData.filter(customer => {
        const query = searchText.toLowerCase();
        return (
            customer.customerName.toLowerCase().includes(query) ||
            customer.contactPerson.toLowerCase().includes(query) ||
            customer.stations.some(station => station.toLowerCase().includes(query)) ||
            customer.stationAddresses.some(address => address.toLowerCase().includes(query)) ||
            customer.mailId.toLowerCase().includes(query)
        );
    });



    return (
        <div className="customers-page">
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
                        { title: 'Customers' }
                    ]}
                    style={{ color: '#666666' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <h1>Customer Management</h1>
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
                            placeholder="Search for customers, contacts, etc."
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            style={{
                                width: 400
                            }}
                        />
                    </div>
                    
                    {/* Action Buttons - Right aligned */}
                    <div style={{ display: 'flex', gap: 12 }}>
                        <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsAddModalOpen(true)}>
                            Add New Customer
                        </Button>
                    </div>
                </div>
            </div>

            <div className="page-content">

                {/* Partners Table */}
                <Row style={{ marginTop: 16 }}>
                    <Col span={24}>
                            <Table
                                columns={columns}
                                dataSource={filteredData}
                                rowKey="key"
                                pagination={{
                                    pageSize: 10,
                                    showSizeChanger: true,
                                    showQuickJumper: true,
                                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} customers`,
                                }}
                            />
                    </Col>
                </Row>
                <Modal
                    title="Add New Customer"
                    open={isAddModalOpen}
                    onOk={handleAddCustomer}
                    onCancel={() => {
                        setIsAddModalOpen(false);
                        setSelectedCustomerType('');
                        form.resetFields();
                    }}
                    okText="Add"
                    okButtonProps={{ type: 'primary', style: { color: '#fff', backgroundColor: colors.primary.main, borderColor: colors.primary.main } }}
                >
                    <Form form={form} layout="vertical">
                        <Form.Item name="customerName" label="Customer Name" rules={[{ required: true, message: 'Please enter customer name' }]}>
                            <Input placeholder="Enter customer name" />
                        </Form.Item>
                        <Form.Item name="ownedBy" label="Owned By">
                            <Select placeholder="Select ownership">
                                <Option value="Company">Company</Option>
                                <Option value="Customer">Customer</Option>
                            </Select>
                        </Form.Item>
                        <Form.Item name="operateBy" label="Operate By">
                            <Select placeholder="Select operation">
                                <Option value="Company">Company</Option>
                                <Option value="Customer">Customer</Option>
                            </Select>
                        </Form.Item>
                        <Form.Item name="warrantyAmc" label="Warranty/AMC">
                            <Select placeholder="Select warranty period">
                                <Option value="1 Year">1 Year</Option>
                                <Option value="2 Years">2 Years</Option>
                                <Option value="3 Years">3 Years</Option>
                                <Option value="4 Years">4 Years</Option>
                                <Option value="5 Years">5 Years</Option>
                            </Select>
                        </Form.Item>
                        <Form.Item name="maintainedBy" label="Maintained By">
                            <Input placeholder="Enter maintenance team" />
                        </Form.Item>
                        
                        <Form.Item name="contactPerson" label="Contact Person" rules={[{ required: true, message: 'Please enter contact person' }]}>
                            <Input placeholder="Enter contact person" />
                        </Form.Item>
                        <Form.Item name="mailId" label="Mail ID" rules={[{ required: true, type: 'email', message: 'Please enter valid email' }]}>
                            <Input placeholder="Enter email" />
                        </Form.Item>
                        <Form.Item name="phoneNumber" label="Phone Number" rules={[{ required: true, message: 'Please enter phone number' }]}>
                            <Input placeholder="Enter phone number" />
                        </Form.Item>
                        
                    </Form>
                </Modal>
            </div>
        </div>
    );
};

export default Customers;
