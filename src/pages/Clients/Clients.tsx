import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Row, Col, Typography, Button, Table, Tag, Space, Input, Select, Breadcrumb, Modal, Form, message, Tooltip, AutoComplete } from 'antd';
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
import type { ColumnsType } from 'antd/es/table';
import type { Key } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus, faEdit, faTrash, faHome, faCircleInfo } from '@fortawesome/free-solid-svg-icons'
import { useNavigate } from 'react-router-dom';
import { colors } from '../../styles/theme';
import './Clients.css';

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

interface ClientData {
    key: string;
    clientName: string;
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
    gst: string;
    address: string;
    status: 'active' | 'inactive';
    companyOperatedChargers: number;
    clientOperatedChargers: number;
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

const Clients: React.FC = () => {
    const navigate = useNavigate();
    const [searchText, setSearchText] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<ClientData | null>(null);

    const [form] = Form.useForm();
    const [editForm] = Form.useForm();

    const [selectedCountry, setSelectedCountry] = useState<string>('USA');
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
        
        const activeForm = isEditModalOpen ? editForm : form;
        activeForm.setFieldsValue({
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
        const activeForm = isEditModalOpen ? editForm : form;
        activeForm.setFieldsValue({ state: undefined });
    };

    // Mock data for customers
    const [clientData, setClientData] = useState<ClientData[]>([
        {
            key: '1',
            clientName: 'TechCorp Solutions',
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
            companyOperatedChargers: 10,
            clientOperatedChargers: 0,
            contactPerson: 'John Smith',
            mailId: 'john.smith@techcorp.com',
            phoneNumber: '+1-555-0123',
            gst: '29ABCDE1234F1Z5',
            address: '123 Main Street, Downtown District, Springfield, IL 62701',
            status: 'active',
        },
        {
            key: '2',
            clientName: 'PowerGrid Distributors',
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
            companyOperatedChargers: 10,
            clientOperatedChargers: 0,
            contactPerson: 'Sarah Johnson',
            mailId: 'sarah.j@powergrid.com',
            phoneNumber: '+1-555-0456',
            gst: '07FGHIJ5678K2L9',
            address: '45 Market Avenue, Central Mall Complex, Springfield, IL 62702',
            status: 'active',
        },
        {
            key: '3',
            clientName: 'Mike Chen',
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
            companyOperatedChargers: 0,
            clientOperatedChargers: 5,
            contactPerson: 'Mike Chen',
            mailId: 'mike.chen@email.com',
            phoneNumber: '+1-555-0789',
            gst: '12MNOPQ3456R7S8',
            address: '1 Terminal Road, International Airport, Springfield, IL 62703',
            status: 'active',
        },
        {
            key: '4',
            clientName: 'Lisa Rodriguez',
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
            companyOperatedChargers: 0,
            clientOperatedChargers: 8,
            contactPerson: 'Lisa Rodriguez',
            mailId: 'lisa.r@email.com',
            phoneNumber: '+1-555-0321',
            gst: '34TUVWX7890Y1Z2',
            address: '500 Campus Drive, University District, Springfield, IL 62704',
            status: 'inactive',
        },
        {
            key: '5',
            clientName: 'GreenEnergy Corp',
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
            companyOperatedChargers: 10,
            clientOperatedChargers: 0,
            contactPerson: 'David Wilson',
            mailId: 'david.wilson@greenenergy.com',
            phoneNumber: '+1-555-0987',
            gst: '56ABCDE1234F5G6',
            address: '890 Corporate Boulevard, Business District, Springfield, IL 62705',
            status: 'active',
        },
        {
            key: '6',
            clientName: 'Metro Transit Authority',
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
            companyOperatedChargers: 10,
            clientOperatedChargers: 0,
            contactPerson: 'Jennifer Lee',
            mailId: 'j.lee@metrotransit.gov',
            phoneNumber: '+1-555-0234',
            gst: '78HIJKL5678M9N0',
            address: '200 Transit Way, Central Hub, Springfield, IL 62706',
            status: 'active',
        },
        {
            key: '7',
            clientName: 'Robert Martinez',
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
            companyOperatedChargers: 0,
            clientOperatedChargers: 4,
            contactPerson: 'Robert Martinez',
            mailId: 'robert.martinez@email.com',
            phoneNumber: '+1-555-0567',
            gst: '90OPQRS9012T3U4',
            address: '15 Oak Street, Suburban Hills, Springfield, IL 62707',
            status: 'active',
        },
        {
            key: '8',
            clientName: 'FleetCharge Solutions',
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
            companyOperatedChargers: 10,
            clientOperatedChargers: 0,
            contactPerson: 'Amanda Thompson',
            mailId: 'amanda.t@fleetcharge.com',
            phoneNumber: '+1-555-0890',
            gst: '12VWXYZ3456A7B8',
            address: '500 Warehouse Road, Industrial Zone, Springfield, IL 62708',
            status: 'active',
        },
        {
            key: '9',
            clientName: 'Emily Davis',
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
            companyOperatedChargers: 0,
            clientOperatedChargers: 6,
            contactPerson: 'Emily Davis',
            mailId: 'emily.davis@email.com',
            phoneNumber: '+1-555-0345',
            gst: '34CDEFG7890H1I2',
            address: '75 Community Drive, Eastside, Springfield, IL 62709',
            status: 'inactive',
        },
        {
            key: '10',
            clientName: 'RetailMax Corporation',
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
            companyOperatedChargers: 10,
            clientOperatedChargers: 0,
            contactPerson: 'Michael Brown',
            mailId: 'michael.brown@retailmax.com',
            phoneNumber: '+1-555-0678',
            gst: '56JKLMN1234O5P6',
            address: '300 Retail Plaza, West End, Springfield, IL 62710',
            status: 'active',
        },
        {
            key: '11',
            clientName: 'UrbanCharge Networks',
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
            companyOperatedChargers: 10,
            clientOperatedChargers: 0,
            contactPerson: 'Susan Garcia',
            mailId: 'susan.garcia@urbancharge.com',
            phoneNumber: '+1-555-0123',
            gst: '78QRSTU5678V9W0',
            address: '100 Main Plaza, City Center, Springfield, IL 62711',
            status: 'active',
        },
        {
            key: '12',
            clientName: 'James Wilson',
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
            companyOperatedChargers: 0,
            clientOperatedChargers: 3,
            contactPerson: 'James Wilson',
            mailId: 'james.wilson@email.com',
            phoneNumber: '+1-555-0456',
            gst: '90XYZAB9012C3D4',
            address: '25 Pine Avenue, Northside, Springfield, IL 62712',
            status: 'inactive',
        },
        {
            key: '13',
            clientName: 'EcoFleet Logistics',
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
            companyOperatedChargers: 10,
            clientOperatedChargers: 0,
            contactPerson: 'Kevin Anderson',
            mailId: 'kevin.anderson@ecofleet.com',
            phoneNumber: '+1-555-0789',
            gst: '12EFGHI3456J7K8',
            address: '750 Logistics Drive, South Industrial, Springfield, IL 62713',
            status: 'active',
        },
        {
            key: '14',
            clientName: 'Maria Gonzalez',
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
            companyOperatedChargers: 0,
            clientOperatedChargers: 2,
            contactPerson: 'Maria Gonzalez',
            mailId: 'maria.gonzalez@email.com',
            phoneNumber: '+1-555-0321',
            gst: '34LMNOP7890Q1R2',
            address: '42 Maple Street, Westside, Springfield, IL 62714',
            status: 'inactive',
        },
        {
            key: '15',
            clientName: 'SmartCity Infrastructure',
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
            companyOperatedChargers: 10,
            clientOperatedChargers: 0,
            contactPerson: 'Rachel Taylor',
            mailId: 'rachel.taylor@smartcity.gov',
            phoneNumber: '+1-555-0987',
            gst: '56STUVW1234X5Y6',
            address: '400 Government Avenue, Civic Center, Springfield, IL 62715',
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

    const handleAddClient = async () => {
        try {
            const values = await form.validateFields();
            const addressParts = [
                values.mainAddress,
                values.area,
                values.city,
                values.state,
                values.country,
                values.pincode
            ].filter(Boolean);
            const combinedAddress = addressParts.join(', ');

            const newClient: ClientData = {
                key: String(clientData.length + 1),
                clientName: values.clientName,
                ownedBy: 'Company',
                operateBy: 'Company',
                warrantyAmc: '3 Years',
                maintainedBy: 'Internal Team',
                stations: [],
                stationAddresses: [],
                chargers: [],
                noOfChargers: 0,
                companyOperatedChargers: 0,
                clientOperatedChargers: 0,
                contactPerson: values.contactPerson,
                mailId: values.mailId,
                phoneNumber: values.phoneNumber,
                gst: values.gst || 'TEMP1234567890',
                address: combinedAddress,
                status: 'active',
            };
            setClientData([newClient, ...clientData]);
            message.success('Client added');
            form.resetFields();
            setIsAddModalOpen(false);
        } catch (e) {
            // validation errors are handled by antd
        }
    };

    const handleEditClient = (client: ClientData) => {
        setEditingClient(client);
        
        const parts = client.address ? client.address.split(',').map(p => p.trim()) : [];
        const mainAddress = parts[0] || '';
        const area = parts[1] || '';
        const city = parts[2] || '';
        const state = parts[3] || '';
        const country = parts[4] || '';
        const pincode = parts[5] || '';

        if (country) {
            const mappedCountry = mapCountryName(country);
            if (mappedCountry) {
                if (!countriesList.includes(mappedCountry)) {
                    setCountriesList(prev => [...prev, mappedCountry]);
                }
                if (state) {
                    setCustomStatesByCountry(prev => ({
                        ...prev,
                        [mappedCountry]: Array.from(new Set([...(prev[mappedCountry] || []), state]))
                    }));
                }
                setSelectedCountry(mappedCountry);
            }
        } else {
            setSelectedCountry('USA');
        }

        editForm.setFieldsValue({
            clientName: client.clientName,
            contactPerson: client.contactPerson,
            mailId: client.mailId,
            phoneNumber: client.phoneNumber,
            gst: client.gst,
            mainAddress,
            area,
            city,
            state,
            country: country ? mapCountryName(country) : undefined,
            pincode,
            status: client.status
        });
        setIsEditModalOpen(true);
    };

    const handleUpdateClient = async () => {
        try {
            const values = await editForm.validateFields();
            if (editingClient) {
                const addressParts = [
                    values.mainAddress,
                    values.area,
                    values.city,
                    values.state,
                    values.country,
                    values.pincode
                ].filter(Boolean);
                const combinedAddress = addressParts.join(', ');

                const updatedClientData = clientData.map(client => 
                    client.key === editingClient.key 
                        ? { ...client, ...values, address: combinedAddress }
                        : client
                );
                setClientData(updatedClientData);
                message.success('Client updated successfully');
                editForm.resetFields();
                setIsEditModalOpen(false);
                setEditingClient(null);
            }
        } catch (e) {
            // validation errors are handled by antd
        }
    };

    const handleCancelEdit = () => {
        editForm.resetFields();
        setIsEditModalOpen(false);
        setEditingClient(null);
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



    const columns: ColumnsType<ClientData> = [
        {
            title: 'Client Name',
            dataIndex: 'clientName',
            key: 'clientName',
            sorter: (a: ClientData, b: ClientData) => a.clientName.localeCompare(b.clientName),
        },

        {
            title: '# Company Operated Chargers',
            dataIndex: 'companyOperatedChargers',
            key: 'companyOperatedChargers',
            sorter: (a: ClientData, b: ClientData) => a.companyOperatedChargers - b.companyOperatedChargers,
            render: (companyOperatedChargers: number, record: ClientData) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <div style={{ fontWeight: '500', fontSize: '14px' }}>
                        {companyOperatedChargers}
                    </div>
                    {companyOperatedChargers > 0 && (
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
                                            Company Operated Charger Details
                                        </div>
                                        {record.chargers && record.chargers.length > 0 ? (
                                            record.chargers.flatMap((charger) => (
                                                Array.from({ length: charger.count }).map((_, unitIndex) => (
                                                    <div key={`${charger.make}-${charger.model}-${charger.type}-${charger.capacity}-${unitIndex}`} style={{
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
                                                            <div><strong>Sold By:</strong> Company</div>
                                                        </div>
                                                    </div>
                                                ))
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
                                                    No company operated chargers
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
                                            Total: {companyOperatedChargers} company operated chargers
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
                    )}
                </div>
            ),
        },
        {
            title: '# Client Operated Chargers',
            dataIndex: 'clientOperatedChargers',
            key: 'clientOperatedChargers',
            sorter: (a: ClientData, b: ClientData) => a.clientOperatedChargers - b.clientOperatedChargers,
            render: (clientOperatedChargers: number, record: ClientData) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <div style={{ fontWeight: '500', fontSize: '14px' }}>
                        {clientOperatedChargers}
                    </div>
                    {clientOperatedChargers > 0 && (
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
                                            Client Operated Charger Details
                                        </div>
                                        {record.chargers && record.chargers.length > 0 ? (
                                            record.chargers.flatMap((charger) => (
                                                Array.from({ length: charger.count }).map((_, unitIndex) => (
                                                    <div key={`${charger.make}-${charger.model}-${charger.type}-${charger.capacity}-${unitIndex}`} style={{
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
                                                            <div><strong>Sold By:</strong> 3rd party</div>
                                                        </div>
                                                    </div>
                                                ))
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
                                                    No client operated chargers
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
                                            Total: {clientOperatedChargers} client operated chargers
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
                    )}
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
            title: 'GST',
            dataIndex: 'gst',
            key: 'gst',
        },
        {
            title: 'Address',
            dataIndex: 'address',
            key: 'address',
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_: unknown, record: ClientData) => (
                <Space size="small">
                    <Button 
                        type="text" 
                        icon={<FontAwesomeIcon icon={faEdit} />} 
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleEditClient(record);
                        }}
                    />
                </Space>
            ),
        },
    ];

    const filteredData = clientData.filter(client => {
        const query = searchText.toLowerCase();
        return (
            client.clientName.toLowerCase().includes(query) ||
            client.contactPerson.toLowerCase().includes(query) ||
            client.stations.some(station => station.toLowerCase().includes(query)) ||
            client.stationAddresses.some(address => address.toLowerCase().includes(query)) ||
            client.mailId.toLowerCase().includes(query) ||
            client.companyOperatedChargers.toString().includes(query) ||
            client.clientOperatedChargers.toString().includes(query)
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
                                icon={<FontAwesomeIcon icon={faHome} style={{ color: '#666666' }} />}
                                onClick={() => navigate('/')}
                                style={{ padding: 0, height: 'auto', color: '#666666' }}
                            />
                        },
                        { title: 'Clients' }
                    ]}
                    style={{ color: '#666666' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <h1>Client Management</h1>
                    </div>

                    {/* Search Bar - Center aligned */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        flex: 1,
                        margin: '0 24px'
                    }}>
                        <CommonSearchInput
                            placeholder="Search for clients, contacts, etc."
                            value={searchText}
                            onChange={setSearchText}
                            maxWidth={400}
                        />
                    </div>

                    {/* Action Buttons - Right aligned */}
                    <div style={{ display: 'flex', gap: 12 }}>
                        <Button type="primary" icon={<FontAwesomeIcon icon={faPlus} />} onClick={() => setIsAddModalOpen(true)}>
                            Add New Client
                        </Button>
                    </div>
                </div>
            </div>

            <div className="page-content">
                {/* Search Results Indicator */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ fontSize: 14, color: '#666' }}>
                            {(() => {
                                const totalClients = clientData.length
                                const filteredCount = filteredData.length
                                const hasFilter = searchText

                                if (hasFilter && filteredCount !== totalClients) {
                                    return `${filteredCount} out of ${totalClients} result${totalClients !== 1 ? 's' : ''}`
                                } else {
                                    return `${filteredCount} result${filteredCount !== 1 ? 's' : ''}`
                                }
                            })()}
                        </div>

                        {/* Filter Tags */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            {searchText && (
                                <Tag
                                    key="search-filter"
                                    closable
                                    onClose={() => setSearchText('')}
                                    className="filter-tag"
                                >
                                    <span style={{ fontWeight: 600 }}>Search:</span> {searchText}
                                </Tag>
                            )}
                            {searchText && (
                                <Tag
                                    key="clear-all-filters"
                                    closable
                                    onClose={() => setSearchText('')}
                                    className="filter-tag"
                                    style={{
                                        color: '#E23151',
                                        borderColor: '#E23151',
                                        backgroundColor: 'rgba(226, 49, 81, 0.15)'
                                    }}
                                >
                                    <span style={{ fontWeight: 600, color: '#E23151' }}>Clear All Filters</span>
                                </Tag>
                            )}
                        </div>
                    </div>
                </div>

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
                                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} clients`,
                            }}
                            onRow={(record) => ({
                                onClick: () => navigate(`/clients/${record.key}`),
                                style: { cursor: 'pointer' }
                            })}
                        />
                    </Col>
                </Row>
                <Modal
                    title="Add New Client"
                    open={isAddModalOpen}
                    onOk={handleAddClient}
                    onCancel={() => {
                        setIsAddModalOpen(false);
                        form.resetFields();
                    }}
                    okText="Add"
                    okButtonProps={{ type: 'primary', style: { color: '#fff', backgroundColor: colors.primary.main, borderColor: colors.primary.main } }}
                >
                    <Form form={form} layout="vertical">
                        <Form.Item name="clientName" label="Client Name" rules={[{ required: true, message: 'Please enter client name' }]}>
                            <Input placeholder="Enter client name" />
                        </Form.Item>
                        <Form.Item name="contactPerson" label="Contact Person" rules={[{ required: true, message: 'Please enter contact person' }]}>
                            <Input placeholder="Enter contact person" />
                        </Form.Item>
                        <Form.Item name="mailId" label="Email ID" rules={[{ required: true, type: 'email', message: 'Please enter valid email' }]}>
                            <Input placeholder="Enter email" />
                        </Form.Item>
                        <Form.Item name="phoneNumber" label="Phone Number" rules={[{ required: true, message: 'Please enter phone number' }]}>
                            <Input placeholder="Enter phone number" />
                        </Form.Item>
                        <Form.Item name="gst" label="GST Number" rules={[{ required: true, message: 'Please enter GST number' }]}>
                            <Input placeholder="Enter GST number" />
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
                    </Form>
                </Modal>

                {/* Edit Client Modal */}
                <Modal
                    title="Edit Client"
                    open={isEditModalOpen}
                    onOk={handleUpdateClient}
                    onCancel={handleCancelEdit}
                    okText="Update"
                    width={600}
                    okButtonProps={{ type: 'primary', style: { color: '#fff', backgroundColor: colors.primary.main, borderColor: colors.primary.main } }}
                >
                    <Form form={editForm} layout="vertical">
                        <Form.Item name="clientName" label="Client Name" rules={[{ required: true, message: 'Please enter client name' }]}>
                            <Input placeholder="Enter client name" />
                        </Form.Item>
                        <Form.Item name="contactPerson" label="Contact Person" rules={[{ required: true, message: 'Please enter contact person' }]}>
                            <Input placeholder="Enter contact person" />
                        </Form.Item>
                        <Form.Item name="mailId" label="Email ID" rules={[{ required: true, type: 'email', message: 'Please enter valid email' }]}>
                            <Input placeholder="Enter email" />
                        </Form.Item>
                        <Form.Item name="phoneNumber" label="Phone Number" rules={[{ required: true, message: 'Please enter phone number' }]}>
                            <Input placeholder="Enter phone number" />
                        </Form.Item>
                        <Form.Item name="gst" label="GST Number" rules={[{ required: true, message: 'Please enter GST number' }]}>
                            <Input placeholder="Enter GST number" />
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
                        <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Please select status' }]}>
                            <Select placeholder="Select status">
                                <Option value="active">Active</Option>
                                <Option value="inactive">Inactive</Option>
                            </Select>
                        </Form.Item>
                    </Form>
                </Modal>
            </div>
        </div>
    );
};

export default Clients;
