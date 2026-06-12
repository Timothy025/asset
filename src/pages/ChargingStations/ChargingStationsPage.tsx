import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Breadcrumb, Button, Input, Tabs, Table, Tag, message, Select, Tooltip, Dropdown, Checkbox, Modal } from 'antd'
import type { SortOrder } from 'antd/es/table/interface'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faPlus, faSearch, faList, faTh, faColumns, faTrash } from '@fortawesome/free-solid-svg-icons';
import './ChargingStationsPage.css'
import { RightOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { primaryButtonStyle } from '../../styles/theme'
import useLocalStorage from '../../hooks/useLocalStorage';
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput'
import { t } from '../../utils/i18n'

interface MasterDataCustomField {
    id: string;
    title: string;
    datatype: 'text' | 'number' | 'textarea' | 'date' | 'select' | 'image' | 'video' | 'document' | 'checkbox' | 'radio';
    mandatory: boolean;
    options?: string[];
    value?: any;
    sectionId?: string;
    sectionName?: string;
    category?: 'project-details' | 'charging-stations' | 'charger-details';
}

type ColumnConfigOption = {
    key: string;
    label: string;
    children?: Array<{
        key: string;
        label: string;
    }>;
};

const DEFAULT_VISIBLE_COLUMN_KEYS = [
  'sNo',
  'stationName',
  'address',
  'siteCapacity',
  'ownership',
  'operations',
  'action'
];

const COLUMN_CONFIG_OPTIONS = [
  { key: 'sNo', label: 'S.No' },
  { key: 'stationName', label: 'Charging Station' },
  { key: 'address', label: 'Address' },
  { key: 'siteCapacity', label: 'Site Capacity' },
  { key: 'proposedCharger', label: 'Proposed Charger' },
  { key: 'projectStatus', label: 'Status' },
  { key: 'ownership', label: 'Ownership' },
  { key: 'operations', label: 'Operations' },
  { key: 'codiceOperation', label: 'Codice Operation' },
  { key: 'landlordType', label: 'Landlord Type' },
  { key: 'pnrr', label: 'PNRR' },
  { key: 'landlord', label: 'Landlord' },
  { key: 'contattoLandlord', label: 'Contatto Landlord' },
  { key: 'mailLandlord', label: 'Mail Landlord' },
  { key: 'contactPerson', label: 'Contact Person' },
  { key: 'contact', label: 'Contact' },
  { key: 'action', label: 'Action' },
];

const MASTER_DATA_CUSTOM_FIELDS_STORAGE_KEY = 'masterDataCustomFields';

function ChargingStationsPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('active')
  const [searchValue, setSearchValue] = useState('')
  const [visibleColumnKeys, setVisibleColumnKeys] = useLocalStorage<string[]>(
    'charging-stations-visible-columns',
    DEFAULT_VISIBLE_COLUMN_KEYS
  );

  const [stationDetailCustomFields, setStationDetailCustomFields] = useState<MasterDataCustomField[]>([]);
  const [expandedColumnGroup, setExpandedColumnGroup] = useState<string | null>(null);

  const DEFAULT_STATION_CUSTOM_FIELDS: MasterDataCustomField[] = useMemo(() => [
    { id: 'field-21', title: 'Serial Number', datatype: 'text', mandatory: true, category: 'charging-stations' },
    { id: 'field-22', title: 'Manufacturer', datatype: 'text', mandatory: true, category: 'charging-stations' },
    { id: 'field-23', title: 'Model', datatype: 'text', mandatory: true, category: 'charging-stations' },
    { id: 'field-24', title: 'Power Rating', datatype: 'number', mandatory: false, category: 'charging-stations' },
    { id: 'field-25', title: 'Installation Date', datatype: 'date', mandatory: false, category: 'charging-stations' },
  ], []);

  const loadCustomFields = useCallback(() => {
    try {
      const stored = localStorage.getItem(MASTER_DATA_CUSTOM_FIELDS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as MasterDataCustomField[];
        const filtered = parsed.filter(field => field.category === 'charging-stations');
        setStationDetailCustomFields(filtered.length > 0 ? filtered : DEFAULT_STATION_CUSTOM_FIELDS);
      } else {
        setStationDetailCustomFields(DEFAULT_STATION_CUSTOM_FIELDS);
      }
    } catch (error) {
      console.error('Error loading custom fields:', error);
      setStationDetailCustomFields(DEFAULT_STATION_CUSTOM_FIELDS);
    }
  }, [DEFAULT_STATION_CUSTOM_FIELDS]);

  useEffect(() => {
    loadCustomFields();
    
    // Add listener for storage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === MASTER_DATA_CUSTOM_FIELDS_STORAGE_KEY) {
        loadCustomFields();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', loadCustomFields);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', loadCustomFields);
    };
  }, [loadCustomFields]);

  const customFieldColumns = useMemo(() => {
    return stationDetailCustomFields.map(field => ({
      title: field.title,
      dataIndex: ['customFields', field.id],
      key: field.id,
      width: 150,
      render: (_: any, record: any) => {
        const value = record.customFields?.[field.id] !== undefined ? record.customFields[field.id] : field.value;
        if (value === undefined || value === null || value === '') {
          return <span style={{ color: '#8c8c8c' }}>-</span>;
        }
        if (field.datatype === 'date') {
          return <span>{dayjs(value).format('D MMM YYYY')}</span>;
        }
        if (Array.isArray(value)) {
          return <span>{value.join(', ')}</span>;
        }
        if (typeof value === 'boolean') {
          return <span>{value ? 'Yes' : 'No'}</span>;
        }
        return <span>{String(value)}</span>;
      }
    }));
  }, [stationDetailCustomFields]);

  const availableColumnOptions = useMemo<ColumnConfigOption[]>(() => {
    const customFieldsGroup: ColumnConfigOption = {
      key: 'custom-fields',
      label: 'Custom Fields',
      children: stationDetailCustomFields.map(f => ({
        key: f.id,
        label: f.title
      }))
    };

    return [...COLUMN_CONFIG_OPTIONS, customFieldsGroup];
  }, [stationDetailCustomFields]);

  const handleColumnOptionToggle = useCallback((option: ColumnConfigOption, checked: boolean) => {
    setVisibleColumnKeys((prevKeys) => {
      const nextKeys = new Set(prevKeys);
      const childKeys = option.children?.map(c => c.key) || [];
      
      if (checked) {
        nextKeys.add(option.key);
        childKeys.forEach(k => nextKeys.add(k));
      } else {
        nextKeys.delete(option.key);
        childKeys.forEach(k => nextKeys.delete(k));
      }
      
      return Array.from(nextKeys);
    });
  }, [setVisibleColumnKeys]);

  const handleNestedColumnToggle = useCallback((parent: ColumnConfigOption, childKey: string, checked: boolean) => {
    setVisibleColumnKeys((prevKeys) => {
      const nextKeys = new Set(prevKeys);
      
      if (checked) {
        nextKeys.add(childKey);
        // Also ensure parent is "marked" as visible if we want it to be considered active
        nextKeys.add(parent.key);
      } else {
        nextKeys.delete(childKey);
        // If no children left, remove parent key too
        const siblingKeys = parent.children?.map(c => c.key) || [];
        const anyRemaining = siblingKeys.some(k => k !== childKey && nextKeys.has(k));
        if (!anyRemaining) {
          nextKeys.delete(parent.key);
        }
      }
      
      return Array.from(nextKeys);
    });
  }, [setVisibleColumnKeys]);

  // Mock data for charging stations
  const chargingStationsData = [
    {
      key: '1',
      sNo: 1,
      stationName: 'Station with attachments',
      address: '123 Main Street, Downtown Area',
      status: 'active',
      siteCapacity: '12',
      ownership: 'Company',
      operations: 'Company',
      pincode: '12345',
      area: 'Downtown Area',
      city: 'City',
      state: 'State',
      country: 'United States',
      coordinates: '40.7128, -74.0060',
      codiceOperation: 'OP-12345',
      landlordType: 'Company',
      pnrr: 'PNRR-2024-001',
      landlord: 'ABC Properties Ltd',
      contattoLandlord: '+1 (555) 987-6543',
      mailLandlord: 'contact@abcproperties.com'
    },
    {
      key: '2',
      sNo: 2,
      stationName: 'Goa | Azora by Ayatana',
      address: 'Azora by Ayatana, Goa, India',
      status: 'active',
      siteCapacity: '8',
      ownership: 'Private',
      operations: 'Partner',
      pincode: '403001',
      area: 'Panjim',
      city: 'Goa',
      state: 'Goa',
      country: 'India',
      coordinates: '15.4909, 73.8278',
      codiceOperation: 'OP-56789',
      landlordType: 'Individual',
      pnrr: 'N/A',
      landlord: 'Ayatana Hospitality',
      contattoLandlord: '+91 9876543210',
      mailLandlord: 'info@azora.com'
    },
    {
      key: '3',
      sNo: 3,
      stationName: 'Test 28-07',
      address: 'Test Location, Test City',
      status: 'active',
      siteCapacity: '4',
      ownership: 'Company',
      operations: 'Company',
      pincode: '110001',
      area: 'Test Area',
      city: 'Test City',
      state: 'Delhi',
      country: 'India',
      coordinates: '28.6139, 77.2090',
      codiceOperation: 'OP-99999',
      landlordType: 'Company',
      pnrr: 'N/A',
      landlord: 'Test Landlord',
      contattoLandlord: '+91 1111122222',
      mailLandlord: 'test@landlord.com'
    },
    {
      key: '4',
      sNo: 4,
      stationName: 'Ayyappaa Weigh Bridge | Pollachi',
      address: 'Ayyappaa Weigh Bridge, Pollachi, Tamil Nadu',
      status: 'active',
      siteCapacity: '6',
      ownership: 'Company Owned',
      operations: 'Company',
      pincode: '642001',
      area: 'Pollachi North',
      city: 'Pollachi',
      state: 'Tamil Nadu',
      country: 'India',
      coordinates: '10.6620, 77.0065',
      codiceOperation: 'OP-11223',
      landlordType: 'Business',
      pnrr: 'N/A',
      landlord: 'Ayyappaa Weigh Bridge',
      contattoLandlord: '+91 94433 12345',
      mailLandlord: 'admin@ayyappaa.com'
    },
    {
      key: '5',
      sNo: 5,
      stationName: 'Arunachalam Mahal | pollachi',
      address: 'Arunachalam Mahal, Pollachi, Tamil Nadu',
      status: 'active',
      siteCapacity: '5',
      ownership: 'Company Owned',
      operations: 'Company',
      pincode: '642002',
      area: 'Pollachi South',
      city: 'Pollachi',
      state: 'Tamil Nadu',
      country: 'India',
      coordinates: '10.6600, 77.0100',
      codiceOperation: 'OP-44556',
      landlordType: 'Business',
      pnrr: 'N/A',
      landlord: 'Arunachalam Mahal',
      contattoLandlord: '+91 94433 67890',
      mailLandlord: 'info@arunachalam.com'
    },
    {
      key: '6',
      sNo: 6,
      stationName: 'Pantaloons | Tirupur',
      address: 'Pantaloons Store, Tirupur, Tamil Nadu',
      status: 'active',
      siteCapacity: '10',
      ownership: 'Company Owned',
      operations: 'Company',
      pincode: '641601',
      area: 'Avinashi Road',
      city: 'Tirupur',
      state: 'Tamil Nadu',
      country: 'India',
      coordinates: '11.1085, 77.3411',
      codiceOperation: 'OP-77889',
      landlordType: 'Corporate',
      pnrr: 'N/A',
      landlord: 'Aditya Birla Fashion',
      contattoLandlord: '+91 22 1234 5678',
      mailLandlord: 'admin@pantaloons.com'
    },
    {
      key: '7',
      sNo: 7,
      stationName: 'Kollam | Pooyappally Service Co-Operative Bank Ltd',
      address: 'Pooyappally Service Co-Operative Bank, Kollam, Kerala',
      status: 'active',
      siteCapacity: '4',
      ownership: 'Partner Owned',
      operations: 'Partner',
      pincode: '691510',
      area: 'Pooyappally',
      city: 'Kollam',
      state: 'Kerala',
      country: 'India',
      coordinates: '8.9880, 76.8140',
      codiceOperation: 'OP-22334',
      landlordType: 'Bank',
      pnrr: 'N/A',
      landlord: 'Pooyappally Bank',
      contattoLandlord: '+91 474 2462233',
      mailLandlord: 'pooyappallybank@gmail.com'
    },
    {
      key: '8',
      sNo: 8,
      stationName: 'Koyambadu | SAF Games Village Apartment',
      address: 'SAF Games Village Apartment, Koyambadu, Chennai',
      status: 'active',
      siteCapacity: '20',
      ownership: 'Company Owned',
      operations: 'Company',
      pincode: '600107',
      area: 'Koyambadu',
      city: 'Chennai',
      state: 'Tamil Nadu',
      country: 'India',
      coordinates: '13.0691, 80.1914',
      codiceOperation: 'OP-55667',
      landlordType: 'Association',
      pnrr: 'N/A',
      landlord: 'SAF Games Owners Association',
      contattoLandlord: '+91 44 2475 1234',
      mailLandlord: 'safvillage@gmail.com'
    },
    {
      key: '9',
      sNo: 9,
      stationName: 'Vikravandi | Arutperun Jothi EV charging',
      address: 'Arutperun Jothi EV Station, Vikravandi, Tamil Nadu',
      status: 'active',
      siteCapacity: '8',
      ownership: 'Franchise',
      operations: 'Franchise',
      pincode: '605652',
      area: 'Vikravandi Highway',
      city: 'Vikravandi',
      state: 'Tamil Nadu',
      country: 'India',
      coordinates: '12.0300, 79.5500',
      codiceOperation: 'OP-88990',
      landlordType: 'Individual',
      pnrr: 'N/A',
      landlord: 'Arutperun Jothi',
      contattoLandlord: '+91 94444 55555',
      mailLandlord: 'jothiev@gmail.com'
    },
    {
      key: '10',
      sNo: 10,
      stationName: 'Coimbatore | Radisson Blu Hotel',
      address: 'Radisson Blu Hotel, Coimbatore, Tamil Nadu',
      status: 'active',
      siteCapacity: '6',
      ownership: 'Company Owned',
      operations: 'Company',
      pincode: '641018',
      area: 'Avinashi Road',
      city: 'Coimbatore',
      state: 'Tamil Nadu',
      country: 'India',
      coordinates: '11.0200, 77.0100',
      codiceOperation: 'OP-11111',
      landlordType: 'Hotel',
      pnrr: 'N/A',
      landlord: 'Radisson Blu',
      contattoLandlord: '+91 422 2226000',
      mailLandlord: 'reservations@rbcoimbatore.com'
    },
    {
      key: '11',
      sNo: 1,
      stationName: 'Hotel Malar | Kanadukathan | Karaikudi',
      address: 'Hotel Malar, Kanadukathan, Karaikudi',
      agreementType: 'Company Owned',
      proposedCharger: 'Exicom | Gen 1.5 60 U',
      contactPerson: 'zeon charging',
      contact: 'zeoncharging@gmail.com, 9789616161',
      projectStatus: 'New',
      status: 'new',
      siteCapacity: '4',
      ownership: 'Company Owned',
      operations: 'Company',
      pincode: '630103',
      area: 'Kanadukathan',
      city: 'Karaikudi',
      state: 'Tamil Nadu',
      country: 'India',
      coordinates: '10.1700, 78.7800',
      codiceOperation: 'OP-22222',
      landlordType: 'Hotel',
      pnrr: 'N/A',
      landlord: 'Hotel Malar',
      contattoLandlord: '+91 4565 273222',
      mailLandlord: 'malar@hotel.com'
    },
    {
      key: '12',
      sNo: 2,
      stationName: 'Hilite Business Park | Calicut',
      address: 'Hilite Business Park, Calicut',
      agreementType: 'Company Owned',
      proposedCharger: 'Exicom | Gen 1.5 60 U',
      contactPerson: 'zeon charging',
      contact: 'zeoncharging@gmail.com, 9789616161',
      projectStatus: 'Project in progress',
      status: 'new',
      siteCapacity: '15',
      ownership: 'Company Owned',
      operations: 'Company',
      pincode: '673014',
      area: 'Palazhi',
      city: 'Calicut',
      state: 'Kerala',
      country: 'India',
      coordinates: '11.2300, 75.8300',
      codiceOperation: 'OP-33333',
      landlordType: 'Business Park',
      pnrr: 'N/A',
      landlord: 'Hilite Group',
      contattoLandlord: '+91 495 4012345',
      mailLandlord: 'info@hilite.com'
    },
    {
      key: '13',
      sNo: 3,
      stationName: 'Issacs Hotel Regency | Sultanbathery',
      address: 'Issacs Hotel Regency, Sultanbathery',
      agreementType: 'Company Owned',
      proposedCharger: 'ABB | Terra54HV',
      contactPerson: 'zeon charging',
      contact: 'zeoncharging@gmail.com, 9789616161',
      projectStatus: 'New',
      status: 'new',
      siteCapacity: '6',
      ownership: 'Company Owned',
      operations: 'Company',
      pincode: '673592',
      area: 'Sultanbathery',
      city: 'Wayanad',
      state: 'Kerala',
      country: 'India',
      coordinates: '11.6600, 76.2600',
      codiceOperation: 'OP-44444',
      landlordType: 'Hotel',
      pnrr: 'N/A',
      landlord: 'Issacs Hotel',
      contattoLandlord: '+91 4936 220001',
      mailLandlord: 'issacs@hotel.com'
    },
    {
      key: '14',
      sNo: 4,
      stationName: 'ISSAC Mall | Sultanbathery',
      address: 'ISSAC Mall, Sultanbathery',
      agreementType: 'Company Owned',
      proposedCharger: 'Exicom | Gen 1.5 60 U',
      contactPerson: 'zeon charging',
      contact: 'zeoncharging@gmail.com, 9789616161',
      projectStatus: 'Project in progress',
      status: 'new',
      siteCapacity: '8',
      ownership: 'Company Owned',
      operations: 'Company',
      pincode: '673592',
      area: 'Sultanbathery',
      city: 'Wayanad',
      state: 'Kerala',
      country: 'India',
      coordinates: '11.6650, 76.2650',
      codiceOperation: 'OP-55555',
      landlordType: 'Mall',
      pnrr: 'N/A',
      landlord: 'ISSAC Mall',
      contattoLandlord: '+91 4936 220002',
      mailLandlord: 'mall@issac.com'
    },
    {
      key: '15',
      sNo: 5,
      stationName: 'SHREE ANNAPOORNESHWARI E V CHARGING STATION / MSR INTERNATIONAL HOTEL MYSORE',
      address: 'MSR International Hotel, Mysore',
      agreementType: 'Franchise',
      proposedCharger: 'Exicom | 120 Gen 1.5',
      contactPerson: 'A',
      contact: 'revannamspwd@gmail.com, 9900159021',
      projectStatus: 'New',
      status: 'new',
      siteCapacity: '6',
      ownership: 'Franchise',
      operations: 'Franchise',
      pincode: '570001',
      area: 'Mysore Central',
      city: 'Mysore',
      state: 'Karnataka',
      country: 'India',
      coordinates: '12.2958, 76.6394',
      codiceOperation: 'OP-66666',
      landlordType: 'Hotel',
      pnrr: 'N/A',
      landlord: 'MSR International',
      contattoLandlord: '+91 821 1234567',
      mailLandlord: 'msr@hotel.com'
    },
    {
      key: '16',
      sNo: 6,
      stationName: 'SHREE ANNAPOORNESHWARI E V CHARGING STATION / MSR INTERNATIONAL HOTEL MYSORE',
      address: 'MSR International Hotel, Mysore',
      agreementType: 'Franchise',
      proposedCharger: 'Exicom | 120 Gen 1.5',
      contactPerson: 'A',
      contact: 'revannamspwd@gmail.com, 9900159021',
      projectStatus: 'Project in progress',
      status: 'new',
      siteCapacity: '6',
      ownership: 'Franchise',
      operations: 'Franchise',
      pincode: '570001',
      area: 'Mysore Central',
      city: 'Mysore',
      state: 'Karnataka',
      country: 'India',
      coordinates: '12.2958, 76.6394',
      codiceOperation: 'OP-77777',
      landlordType: 'Hotel',
      pnrr: 'N/A',
      landlord: 'MSR International',
      contattoLandlord: '+91 821 1234567',
      mailLandlord: 'msr@hotel.com'
    },
    {
      key: '17',
      sNo: 7,
      stationName: 'Parivar Residency | Mangalore',
      address: 'Parivar Residency, Mangalore',
      agreementType: 'Franchise',
      proposedCharger: 'Exicom | 120 Gen 1.5',
      contactPerson: 'zeon charging',
      contact: 'charge@zeoncharging.com, 9789616161',
      projectStatus: 'New',
      status: 'new',
      siteCapacity: '4',
      ownership: 'Franchise',
      operations: 'Franchise',
      pincode: '575001',
      area: 'Mangalore Central',
      city: 'Mangalore',
      state: 'Karnataka',
      country: 'India',
      coordinates: '12.9141, 74.8560',
      codiceOperation: 'OP-88888',
      landlordType: 'Residency',
      pnrr: 'N/A',
      landlord: 'Parivar Residency',
      contattoLandlord: '+91 824 1234567',
      mailLandlord: 'parivar@mangalore.com'
    },
    {
      key: '18',
      sNo: 8,
      stationName: 'Carnival city | Thirunelveli',
      address: 'Carnival city, Thirunelveli',
      agreementType: 'Company Owned',
      proposedCharger: 'Exicom | 120 Gen 1.5',
      contactPerson: 'zeon charging',
      contact: 'charge@zeoncharging.com, 9789616161',
      projectStatus: 'Project in progress',
      status: 'new',
      siteCapacity: '10',
      ownership: 'Company Owned',
      operations: 'Company',
      pincode: '627001',
      area: 'Thirunelveli Highway',
      city: 'Thirunelveli',
      state: 'Tamil Nadu',
      country: 'India',
      coordinates: '8.7139, 77.7567',
      codiceOperation: 'OP-99991',
      landlordType: 'Entertainment',
      pnrr: 'N/A',
      landlord: 'Carnival Group',
      contattoLandlord: '+91 462 1234567',
      mailLandlord: 'info@carnival city.com'
    }
  ]

  // Filter data based on active tab and search
  const filteredData = useMemo(() => {
    let filtered = chargingStationsData

    // Filter by tab
    if (activeTab === 'active') {
      filtered = filtered.filter(station => station.status === 'active')
    } else if (activeTab === 'new') {
      filtered = filtered.filter(station => station.status === 'new')
    }

    // Filter by search
    if (searchValue) {
      const searchLower = searchValue.toLowerCase()
      filtered = filtered.filter(station =>
        station.stationName.toLowerCase().includes(searchLower) ||
        station.address.toLowerCase().includes(searchLower) ||
        (station.proposedCharger && station.proposedCharger.toLowerCase().includes(searchLower)) ||
        (station.contactPerson && station.contactPerson.toLowerCase().includes(searchLower)) ||
        (station.contact && station.contact.toLowerCase().includes(searchLower)) ||
        (station.projectStatus && station.projectStatus.toLowerCase().includes(searchLower))
      )
    }

    return filtered
  }, [activeTab, searchValue])

  // Handle search
  const handleSearch = (value: string) => {
    setSearchValue(value)
  }

  // Handle add station navigation
  const handleAddStation = () => {
    navigate('/charging-stations/add')
  }

  // Table columns for Active Stations
  const activeColumns = [
    {
      title: 'S.No',
      dataIndex: 'sNo',
      key: 'sNo',
      width: 80,
      sorter: (a: any, b: any) => a.sNo - b.sNo,
    },
    {
      title: 'Charging station',
      dataIndex: 'stationName',
      key: 'stationName',
      sorter: (a: any, b: any) => a.stationName.localeCompare(b.stationName),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.stationName).map(item => item.stationName))).map(name => ({
        text: name!,
        value: name!
      })),
      filterSearch: true,
      onFilter: (value: any, record: any) => record.stationName === value,
      render: (text: string, record: any) => (
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault()
            navigate(`/charging-stations/${record.key}`)
          }}
          style={{
            color: '#E23151',
            textDecoration: 'none',
            fontWeight: 500
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.textDecoration = 'underline'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.textDecoration = 'none'
          }}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
      sorter: (a: any, b: any) => a.address.localeCompare(b.address),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.address).map(item => item.address))).map(address => ({
        text: address!,
        value: address!
      })),
      filterSearch: true,
      onFilter: (value: any, record: any) => record.address === value,
    },
    {
      title: 'Site Capacity',
      dataIndex: 'siteCapacity',
      key: 'siteCapacity',
      sorter: (a: any, b: any) => a.siteCapacity.localeCompare(b.siteCapacity),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.siteCapacity).map(item => item.siteCapacity))).map(val => ({
        text: val!,
        value: val!
      })),
      onFilter: (value: any, record: any) => record.siteCapacity === value,
    },
    {
      title: 'Ownership',
      dataIndex: 'ownership',
      key: 'ownership',
      sorter: (a: any, b: any) => a.ownership.localeCompare(b.ownership),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.ownership).map(item => item.ownership))).map(val => ({
        text: val!,
        value: val!
      })),
      onFilter: (value: any, record: any) => record.ownership === value,
    },
    {
      title: 'Operations',
      dataIndex: 'operations',
      key: 'operations',
      sorter: (a: any, b: any) => a.operations.localeCompare(b.operations),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.operations).map(item => item.operations))).map(val => ({
        text: val!,
        value: val!
      })),
      onFilter: (value: any, record: any) => record.operations === value,
      render: (text: string) => (
        <Tag 
          style={{ 
            backgroundColor: '#f5f5f5', 
            color: '#666666', 
            border: '1px solid #d9d9d9',
            borderRadius: '4px',
            fontWeight: 500
          }}
        >
          {text}
        </Tag>
      )
    },
    {
      title: 'Codice Operation',
      dataIndex: 'codiceOperation',
      key: 'codiceOperation',
      sorter: (a: any, b: any) => a.codiceOperation.localeCompare(b.codiceOperation),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.codiceOperation).map(item => item.codiceOperation))).map(val => ({
        text: val!,
        value: val!
      })),
      filterSearch: true,
      onFilter: (value: any, record: any) => record.codiceOperation === value,
    },
    {
      title: 'Landlord Type',
      dataIndex: 'landlordType',
      key: 'landlordType',
      sorter: (a: any, b: any) => a.landlordType.localeCompare(b.landlordType),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.landlordType).map(item => item.landlordType))).map(val => ({
        text: val!,
        value: val!
      })),
      onFilter: (value: any, record: any) => record.landlordType === value,
    },
    {
      title: 'PNRR',
      dataIndex: 'pnrr',
      key: 'pnrr',
      sorter: (a: any, b: any) => a.pnrr.localeCompare(b.pnrr),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.pnrr).map(item => item.pnrr))).map(val => ({
        text: val!,
        value: val!
      })),
      onFilter: (value: any, record: any) => record.pnrr === value,
    },
    {
      title: 'Landlord',
      dataIndex: 'landlord',
      key: 'landlord',
      sorter: (a: any, b: any) => a.landlord.localeCompare(b.landlord),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.landlord).map(item => item.landlord))).map(val => ({
        text: val!,
        value: val!
      })),
      filterSearch: true,
      onFilter: (value: any, record: any) => record.landlord === value,
    },
    {
      title: 'Contatto Landlord',
      dataIndex: 'contattoLandlord',
      key: 'contattoLandlord',
      sorter: (a: any, b: any) => a.contattoLandlord.localeCompare(b.contattoLandlord),
    },
    {
      title: 'Mail Landlord',
      dataIndex: 'mailLandlord',
      key: 'mailLandlord',
      sorter: (a: any, b: any) => a.mailLandlord.localeCompare(b.mailLandlord),
    },
    ...customFieldColumns,
  ]

  // Table columns for New Stations
  const newColumns = [
    {
      title: 'S.No',
      dataIndex: 'sNo',
      key: 'sNo',
      width: 80,
      sorter: (a: any, b: any) => a.sNo - b.sNo,
    },
    {
      title: 'Charging station',
      dataIndex: 'stationName',
      key: 'stationName',
      sorter: (a: any, b: any) => a.stationName.localeCompare(b.stationName),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.stationName).map(item => item.stationName))).map(name => ({
        text: name!,
        value: name!
      })),
      filterSearch: true,
      onFilter: (value: any, record: any) => record.stationName === value,
      render: (text: string, record: any) => (
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault()
            navigate(`/charging-stations/new/${record.key}`)
          }}
          style={{
            color: '#E23151',
            textDecoration: 'none',
            fontWeight: 500
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.textDecoration = 'underline'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.textDecoration = 'none'
          }}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'Proposed Charger',
      dataIndex: 'proposedCharger',
      key: 'proposedCharger',
      sorter: (a: any, b: any) => (a.proposedCharger || '').localeCompare(b.proposedCharger || ''),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.proposedCharger).map(item => item.proposedCharger))).map(val => ({
        text: val!,
        value: val!
      })),
      filterSearch: true,
      onFilter: (value: any, record: any) => record.proposedCharger === value,
    },
    {
      title: 'Status',
      dataIndex: 'projectStatus',
      key: 'projectStatus',
      filters: Array.from(new Set(chargingStationsData.filter(i => i.projectStatus).map(item => item.projectStatus))).map(val => ({
        text: val!,
        value: val!
      })),
      onFilter: (value: any, record: any) => record.projectStatus === value,
      render: (text: string) => (
        <span
          style={{
            color: text === 'New' ? '#52c41a' : '#faad14',
            fontWeight: 500,
            padding: '2px 8px',
            borderRadius: '4px',
            backgroundColor: text === 'New' ? '#f6ffed' : '#fffbe6',
            border: text === 'New' ? '1px solid #b7eb8f' : '1px solid #ffe58f'
          }}
        >
          {text}
        </span>
      ),
    },
    {
      title: 'Contact Person',
      dataIndex: 'contactPerson',
      key: 'contactPerson',
      sorter: (a: any, b: any) => (a.contactPerson || '').localeCompare(b.contactPerson || ''),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.contactPerson).map(item => item.contactPerson))).map(val => ({
        text: val!,
        value: val!
      })),
      filterSearch: true,
      onFilter: (value: any, record: any) => record.contactPerson === value,
    },
    {
      title: 'Contact',
      dataIndex: 'contact',
      key: 'contact',
      sorter: (a: any, b: any) => (a.contact || '').localeCompare(b.contact || ''),
    },
    {
      title: 'Site Capacity',
      dataIndex: 'siteCapacity',
      key: 'siteCapacity',
      sorter: (a: any, b: any) => a.siteCapacity.localeCompare(b.siteCapacity),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.siteCapacity).map(item => item.siteCapacity))).map(val => ({
        text: val!,
        value: val!
      })),
      onFilter: (value: any, record: any) => record.siteCapacity === value,
    },
    {
      title: 'Ownership',
      dataIndex: 'ownership',
      key: 'ownership',
      sorter: (a: any, b: any) => a.ownership.localeCompare(b.ownership),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.ownership).map(item => item.ownership))).map(val => ({
        text: val!,
        value: val!
      })),
      onFilter: (value: any, record: any) => record.ownership === value,
    },
    {
      title: 'Operations',
      dataIndex: 'operations',
      key: 'operations',
      sorter: (a: any, b: any) => a.operations.localeCompare(b.operations),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.operations).map(item => item.operations))).map(val => ({
        text: val!,
        value: val!
      })),
      onFilter: (value: any, record: any) => record.operations === value,
      render: (text: string) => (
        <Tag 
          style={{ 
            backgroundColor: '#f5f5f5', 
            color: '#666666', 
            border: '1px solid #d9d9d9',
            borderRadius: '4px',
            fontWeight: 500
          }}
        >
          {text}
        </Tag>
      )
    },
    {
      title: 'Codice Operation',
      dataIndex: 'codiceOperation',
      key: 'codiceOperation',
      sorter: (a: any, b: any) => a.codiceOperation.localeCompare(b.codiceOperation),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.codiceOperation).map(item => item.codiceOperation))).map(val => ({
        text: val!,
        value: val!
      })),
      filterSearch: true,
      onFilter: (value: any, record: any) => record.codiceOperation === value,
    },
    {
      title: 'Landlord Type',
      dataIndex: 'landlordType',
      key: 'landlordType',
      sorter: (a: any, b: any) => a.landlordType.localeCompare(b.landlordType),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.landlordType).map(item => item.landlordType))).map(val => ({
        text: val!,
        value: val!
      })),
      onFilter: (value: any, record: any) => record.landlordType === value,
    },
    {
      title: 'PNRR',
      dataIndex: 'pnrr',
      key: 'pnrr',
      sorter: (a: any, b: any) => a.pnrr.localeCompare(b.pnrr),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.pnrr).map(item => item.pnrr))).map(val => ({
        text: val!,
        value: val!
      })),
      onFilter: (value: any, record: any) => record.pnrr === value,
    },
    {
      title: 'Landlord',
      dataIndex: 'landlord',
      key: 'landlord',
      sorter: (a: any, b: any) => a.landlord.localeCompare(b.landlord),
      filters: Array.from(new Set(chargingStationsData.filter(i => i.landlord).map(item => item.landlord))).map(val => ({
        text: val!,
        value: val!
      })),
      filterSearch: true,
      onFilter: (value: any, record: any) => record.landlord === value,
    },
    {
      title: 'Contatto Landlord',
      dataIndex: 'contattoLandlord',
      key: 'contattoLandlord',
      sorter: (a: any, b: any) => a.contattoLandlord.localeCompare(b.contattoLandlord),
    },
    {
      title: 'Mail Landlord',
      dataIndex: 'mailLandlord',
      key: 'mailLandlord',
      sorter: (a: any, b: any) => a.mailLandlord.localeCompare(b.mailLandlord),
    },
    ...customFieldColumns,
    {
      title: 'Action',
      key: 'action',
      render: (text: any, record: any) => (
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <Button
            type="primary"
            size="small"
            style={{
              background: '#E23151',
              borderColor: '#E23151',
              color: '#fff',
              height: 28,
              fontSize: 12,
              padding: '0 12px'
            }}
            onClick={() => message.info(`Create project for ${record.stationName}`)}
          >
            Create Project
          </Button>
          <Tooltip title="Delete Station">
            <Button 
              type="text" 
              danger
              icon={<FontAwesomeIcon icon={faTrash} />}
              onClick={() => {
                Modal.confirm({
                  title: 'Delete Station',
                  content: `Are you sure you want to delete ${record.stationName}?`,
                  okText: 'Yes',
                  okType: 'danger',
                  cancelText: 'No',
                  onOk() {
                    message.success(`Station ${record.stationName} deleted successfully`);
                  },
                });
              }}
              style={{ padding: '0 4px', height: 28 }}
            />
          </Tooltip>
        </div>
      ),
    },
  ]

  // Get columns based on active tab and visibility
  const columns = useMemo(() => {
    const rawColumns = activeTab === 'new' ? newColumns : activeColumns;
    return rawColumns.filter(col => 
      col.key && visibleColumnKeys.includes(col.key as string)
    );
  }, [activeTab, visibleColumnKeys, activeColumns, newColumns]);

  // Tab items
  const tabItems = [
    {
      key: 'active',
      label: 'Active Stations',
    },
    {
      key: 'new',
      label: 'New Stations',
    },
  ]

  return (
    <div className="charging-stations-page">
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
            { title: 'Charging stations' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h1>Charging stations</h1>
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
              placeholder="Search for stations"
              value={searchValue}
              onChange={handleSearch}
              maxWidth={400}
            />
          </div>
          
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Dropdown
              trigger={['click']}
              dropdownRender={() => (
                <div style={{ 
                  backgroundColor: '#fff', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  minWidth: '220px',
                  maxHeight: '450px',
                  overflowY: 'auto'
                }}>
                  <div style={{ 
                    fontWeight: 600, 
                    fontSize: '14px',
                    marginBottom: '10px', 
                    paddingBottom: '6px', 
                    borderBottom: '1px solid #f0f0f0',
                    color: '#262626'
                  }}>
                    Customize Columns
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {availableColumnOptions.map(option => {
                      // Check if column exists in either active or new columns to show it
                      // For parent nodes, we check if any child is available
                      const isAvailable = !option.children
                        ? (activeTab === 'new' 
                            ? newColumns.some(c => c.key === option.key)
                            : activeColumns.some(c => c.key === option.key))
                        : true; // Groups are always available if they have children
                      
                      if (!isAvailable) return null;

                      if (!option.children) {
                        return (
                          <div key={option.key} style={{ display: 'flex', alignItems: 'center', minHeight: 32 }}>
                            <Checkbox
                              checked={visibleColumnKeys.includes(option.key)}
                              onChange={(e) => handleColumnOptionToggle(option, e.target.checked)}
                            >
                              <span style={{ fontSize: '13px' }}>{option.label}</span>
                            </Checkbox>
                          </div>
                        );
                      }

                      const childKeys = option.children.map(c => c.key);
                      const selectedCount = childKeys.filter(k => visibleColumnKeys.includes(k)).length;
                      const isChecked = selectedCount === childKeys.length && childKeys.length > 0;
                      const isIndeterminate = selectedCount > 0 && selectedCount < childKeys.length;
                      const isExpanded = expandedColumnGroup === option.key;
                      const hasChildren = option.children.length > 0;

                      return (
                        <div key={option.key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 32 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <Checkbox 
                                checked={isChecked}
                                indeterminate={isIndeterminate}
                                disabled={!hasChildren}
                                onChange={(e) => handleColumnOptionToggle(option, e.target.checked)}
                              />
                              <span style={{ fontSize: '13px', fontWeight: 500, color: hasChildren ? '#262626' : '#8c8c8c' }}>{option.label}</span>
                              {!hasChildren && <span style={{ fontSize: '11px', color: '#bfbfbf', fontStyle: 'italic' }}>(No fields defined)</span>}
                            </div>
                            {hasChildren && (
                              <Button 
                                type="text" 
                                size="small" 
                                icon={<RightOutlined rotate={isExpanded ? 90 : 0} style={{ fontSize: 11 }} />}
                                onClick={() => setExpandedColumnGroup(isExpanded ? null : option.key)}
                                style={{ width: 20, height: 20, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                              />
                            )}
                          </div>
                          {hasChildren && isExpanded && (
                            <div style={{ marginLeft: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
                              {option.children.map(child => (
                                <Checkbox
                                  key={child.key}
                                  checked={visibleColumnKeys.includes(child.key)}
                                  onChange={(e) => handleNestedColumnToggle(option, child.key, e.target.checked)}
                                >
                                  <span style={{ fontSize: '13px' }}>{child.label}</span>
                                </Checkbox>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ 
                    marginTop: '12px', 
                    paddingTop: '8px',
                    borderTop: '1px solid #f0f0f0',
                    textAlign: 'right' 
                  }}>
                    <Button 
                      type="link" 
                      size="small" 
                      onClick={() => setVisibleColumnKeys(DEFAULT_VISIBLE_COLUMN_KEYS)}
                      style={{ padding: 0, fontSize: '12px' }}
                    >
                      Reset to Default
                    </Button>
                  </div>
                </div>
              )}
            >
              <Button
                size="large"
                icon={<FontAwesomeIcon icon={faColumns} />}
                style={{
                  borderColor: '#E23151',
                  color: '#E23151',
                  height: 40,
                  width: 40,
                  borderRadius: 4,
                  fontWeight: 600,
                  borderWidth: '1.5px',
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              />
            </Dropdown>
            <Button 
              type="primary" 
              size="large" 
              style={primaryButtonStyle} 
              icon={<FontAwesomeIcon icon={faPlus} />}
              onClick={handleAddStation}
            >
              Add charging station
            </Button>
          </div>
        </div>
      </div>

      <div className="page-content">
        <div style={{ marginTop: 8 }}>
          <Tabs
            defaultActiveKey={activeTab}
            activeKey={activeTab}
            onChange={setActiveTab}
            style={{ marginLeft: 8, marginRight: 8 }}
            items={tabItems}
          />
        </div>
        
        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="key"
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showQuickJumper: true,
            style: { padding: '16px 24px 16px 0' },
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
          }}
          scroll={{ x: 'max-content' }}
          style={{ borderRadius: 4, overflow: 'hidden' }}
          locale={{
            emptyText: (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                No matching records found
              </div>
            )
          }}
        />
      </div>
    </div>
  )
}

export default ChargingStationsPage
