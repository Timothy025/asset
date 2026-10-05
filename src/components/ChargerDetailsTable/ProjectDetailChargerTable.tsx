import React, { useState } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Space,
  Tooltip,
  message,
  Modal,
  Popover,
  Checkbox,
  Tag,
  DatePicker
} from 'antd';
import dayjs from 'dayjs';
import './ChargerDetailsTable.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faTrash, faEdit, faXmark, faCheck, faPlus, faColumns } from '@fortawesome/free-solid-svg-icons';
import type { ColumnsType } from 'antd/es/table';
import { colors } from '../../styles/theme';
import AddChargerModal from '../AddChargerModal';

export interface ChargerData {
  key: string;
  cpid: string;
  make: string;
  model: string;
  type: string;
  power: number;
  serialNumber: string;
  numberOfConnectors: number;
  customer?: string;
  operatedBy?: string;
  isNew?: boolean;
  requestStatus?: 'requested' | 'approved' | 'not-requested';
  eta?: string;
  destinationWarehouse?: string;
  accessories?: string;
  installationDate?: string;
  codiceComessa?: string;
}

interface ProjectDetailChargerTableProps {
  data: ChargerData[];
  onDataChange?: (data: ChargerData[]) => void;
  disableStatusEdit?: boolean;
}

const ProjectDetailChargerTable: React.FC<ProjectDetailChargerTableProps> = ({
  data,
  onDataChange,
  disableStatusEdit
}) => {
  const [searchText, setSearchText] = useState('');
  const [editingKey, setEditingKey] = useState<string>('');
  const [editingData, setEditingData] = useState<Partial<ChargerData>>({});
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [chargerToDelete, setChargerToDelete] = useState<string>('');
  const [deleteReason, setDeleteReason] = useState<string>('');
  const [deleteDestination, setDeleteDestination] = useState<string>('');
  const [warehouseLocation, setWarehouseLocation] = useState<string>('');
  const [ownershipTransfer, setOwnershipTransfer] = useState<string>('Company');
  const [isAddChargerModalVisible, setIsAddChargerModalVisible] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [visibleColumns, setVisibleColumns] = useState<string[]>([
    'make', 'model', 'type', 'power', 'serialNumber', 'numberOfConnectors', 'customer', 'status', 'cpid',
    'eta', 'destinationWarehouse', 'accessories', 'installationDate', 'codiceComessa'
  ]);
  const [isRequestAssignmentModalVisible, setIsRequestAssignmentModalVisible] = useState(false);
  const [requestAssignmentSelectedUser, setRequestAssignmentSelectedUser] = useState<string | null>(null);
  const [isAssignModalVisible, setIsAssignModalVisible] = useState(false);
  const [assignChargerRecord, setAssignChargerRecord] = useState<ChargerData | null>(null);
  const [assignSerialValue, setAssignSerialValue] = useState('');
  const [isAssignCpidModalVisible, setIsAssignCpidModalVisible] = useState(false);
  const [assignCpidRecord, setAssignCpidRecord] = useState<ChargerData | null>(null);
  const [assignCpidValue, setAssignCpidValue] = useState('');
  const [accessoriesModalVisible, setAccessoriesModalVisible] = useState(false);
  const [accessoriesModalData, setAccessoriesModalData] = useState<string[]>([]);



  const userListForRequest = [
    'Sarah Johnson',
    'Mike Chen',
    'Emma Davis',
    'David Wilson',
    'Lisa Rodriguez',
    'Alex Thompson',
    'Maria Garcia',
    'John Smith',
    'Anna Lee',
    'Robert Brown'
  ];

  const allColumns = [
    { label: 'Make', value: 'make' },
    { label: 'Model', value: 'model' },
    { label: 'Type', value: 'type' },
    { label: 'Power', value: 'power' },
    { label: 'Serial Number', value: 'serialNumber' },
    { label: 'Connectors', value: 'numberOfConnectors' },
    { label: 'Operations', value: 'customer' },
    { label: 'CPID', value: 'cpid' },
    { label: 'Status', value: 'status' },
    { label: 'ETA', value: 'eta' },
    { label: 'Destination Warehouse', value: 'destinationWarehouse' },
    { label: 'Accessories', value: 'accessories' },
    { label: 'Installation Date', value: 'installationDate' },
    { label: 'Codice Comessa', value: 'codiceComessa' }
  ];

  // Mock data for demonstration
  const warehouseLocations = [
    'Main Warehouse - Downtown',
    'North Distribution Center',
    'South Storage Facility',
    'East Regional Hub',
    'West Logistics Center',
    'Central Inventory Hub'
  ];

  const customerNames = [
    'TechCorp Solutions',
    'PowerGrid Distributors',
    'Metro Transit Authority',
    'UrbanCharge Networks',
    'SmartCity Infrastructure',
    'Green Energy Corp',
    'EV Solutions Ltd',
    'ChargePoint Partners',
    'Electro Mobility',
    'Sustainable Transport',
    'Mike Dauls',
    'Sarah Johnson',
    'David Chen',
    'Emily Rodriguez',
    'Michael Thompson'
  ];

  const mockChargerData: ChargerData[] = [
    {
      key: '1',
      cpid: 'ABB_Terra44_AC',
      make: 'ABB',
      model: 'Terra 44',
      type: 'AC',
      power: 22,
      serialNumber: 'HFHEI124232',
      numberOfConnectors: 2,
      customer: 'Company',
      eta: '2026-08-15',
      destinationWarehouse: 'North Distribution Center',
      accessories: 'Cables, Mounting Kit',
      installationDate: '2024-05-12',
      codiceComessa: 'OP-49201-A'
    },
    {
      key: '2',
      cpid: 'ABB_Tera7_DC',
      make: 'ABB',
      model: 'Tera 7',
      type: 'DC',
      power: 50,
      serialNumber: 'ASD-0232D',
      numberOfConnectors: 1,
      customer: 'Company',
      eta: '2026-09-01',
      destinationWarehouse: 'Main Warehouse - Downtown',
      accessories: 'RFID Cards',
      installationDate: '2025-01-20',
      codiceComessa: 'OP-49201-B'
    },



    {
      key: '3',
      cpid: 'Siemens_Tera_AC',
      make: 'Siemens',
      model: 'Tera',
      type: 'AC',
      power: 11,
      serialNumber: 'ASD-0233D',
      numberOfConnectors: 2,
      customer: 'Company'
    },
    {
      key: '4',
      cpid: 'Tesla_Terra_DC',
      make: 'Tesla',
      model: 'Terra',
      type: 'DC',
      power: 150,
      serialNumber: 'ASD-0234D',
      numberOfConnectors: 1,
      customer: 'Company'
    },
    {
      key: '5',
      cpid: 'ABB_Tera_AC',
      make: 'ABB',
      model: 'Tera',
      type: 'AC',
      power: 7,
      serialNumber: 'ASD-0235D',
      numberOfConnectors: 1,
      customer: 'Company'
    },
    {
      key: '6',
      cpid: '',
      make: 'Delta',
      model: 'CityCharger',
      type: 'AC',
      power: 22,
      serialNumber: '',
      numberOfConnectors: 2,
      customer: 'Company',
      requestStatus: 'approved'
    }
  ];

  // Use mock data if no data is provided
  const displayData = data && data.length > 0 ? data : mockChargerData;

  const hasNoSerial = (record: ChargerData) => !record.serialNumber || String(record.serialNumber).trim() === '';
  const chargersWithoutSerialKeys = displayData.filter(hasNoSerial).map(r => r.key);
  const hasChargersWithoutSerial = chargersWithoutSerialKeys.length > 0;
  const selectedWithoutSerial = selectedRowKeys.filter(k => chargersWithoutSerialKeys.includes(k as string));
  const canRequestAssignment = selectedWithoutSerial.length > 0;
  const requestAssignmentLabel = canRequestAssignment
    ? `Request charger assignment (${selectedWithoutSerial.length} selected)`
    : 'Request charger assignment';

  const handleRequestAssignmentClick = () => {
    if (selectedWithoutSerial.length > 0) {
      setRequestAssignmentSelectedUser(null);
      setIsRequestAssignmentModalVisible(true);
    } else {
      message.info('Select one or more chargers without a serial number to request assignment.');
    }
  };

  const handleRequestAssignmentConfirm = () => {
    if (!requestAssignmentSelectedUser) {
      message.warning('Please select a user to send the request to.');
      return;
    }
    message.success(`Charger assignment request sent to ${requestAssignmentSelectedUser} for ${selectedWithoutSerial.length} charger(s).`);

    // Update the status of selected chargers to 'requested'
    const newData = displayData.map(item =>
      selectedWithoutSerial.includes(item.key)
        ? { ...item, requestStatus: 'requested' as const }
        : item
    );
    onDataChange?.(newData);

    setIsRequestAssignmentModalVisible(false);
    setRequestAssignmentSelectedUser(null);
    setSelectedRowKeys(prev => prev.filter(k => !chargersWithoutSerialKeys.includes(k as string)));
  };

  const handleAssignClick = (record: ChargerData) => {
    setAssignChargerRecord(record);
    setAssignSerialValue('');
    setIsAssignModalVisible(true);
  };

  const handleAssignSave = () => {
    if (!assignChargerRecord || !assignSerialValue) {
      message.warning('Please select a serial number.');
      return;
    }
    const newData = displayData.map(item =>
      item.key === assignChargerRecord.key ? { ...item, serialNumber: assignSerialValue, requestStatus: 'approved' as const } : item
    );
    onDataChange?.(newData);
    message.success('Serial number assigned and request approved.');
    setIsAssignModalVisible(false);
    setAssignChargerRecord(null);
    setAssignSerialValue('');
  };

  const handleAssignCancel = () => {
    setIsAssignModalVisible(false);
    setAssignChargerRecord(null);
    setAssignSerialValue('');
  };

  const handleAssignCpidClick = (record: ChargerData) => {
    if (hasNoSerial(record)) {
      message.warning('Assign serial number first, then assign CPID.');
      return;
    }
    setAssignCpidRecord(record);
    setAssignCpidValue(record.cpid || '');
    setIsAssignCpidModalVisible(true);
  };

  const handleAssignCpidSave = () => {
    if (!assignCpidRecord || !assignCpidValue) {
      message.warning('Please enter a CPID.');
      return;
    }
    if (hasNoSerial(assignCpidRecord)) {
      message.warning('Assign serial number first, then assign CPID.');
      return;
    }
    const newData = displayData.map(item =>
      item.key === assignCpidRecord.key ? { ...item, cpid: assignCpidValue } : item
    );
    onDataChange?.(newData);
    message.success('CPID assigned successfully.');
    setIsAssignCpidModalVisible(false);
    setAssignCpidRecord(null);
    setAssignCpidValue('');
  };

  const handleAssignCpidCancel = () => {
    setIsAssignCpidModalVisible(false);
    setAssignCpidRecord(null);
    setAssignCpidValue('');
  };


  // Available serial numbers for a given make/model (from charger options + project 1 models)
  const getSerialOptionsForModel = (make: string, model: string): { value: string; label: string }[] => {
    const fromOptions = chargerOptions
      .filter((opt: any) => opt.category === 'Charger' && opt.make === make && opt.model === model)
      .map((opt: any) => ({ value: opt.serial, label: opt.serial }));
    const unique = Array.from(new Map(fromOptions.map(o => [o.value, o])).values());
    if (unique.length > 0) return unique;
    // Mock available serials for project 1 models (ABB Terra 184, Tesla Supercharger V3, Siemens VersiCharge)
    const mockByModel: Record<string, string[]> = {
      'ABB Terra 184': ['ABB-T184-001', 'ABB-T184-002', 'ABB-T184-003', 'ABB-T184-004'],
      'Tesla Supercharger V3': ['TSC-V3-101', 'TSC-V3-102', 'TSC-V3-103'],
      'Siemens VersiCharge': ['SVC-001', 'SVC-002', 'SVC-003', 'SVC-004', 'SVC-005']
    };
    const key = `${make} ${model}`;
    const serials = mockByModel[key] || [];
    return serials.map(s => ({ value: s, label: s }));
  };

  const handleAddCharger = () => {
    setIsAddChargerModalVisible(true);
  };

  const handleChargerAdded = (chargerData: any) => {
    console.log('New charger data:', chargerData);
    // Here you would typically add the charger to your inventory system
    // For now, we'll just show a success message
    message.success('Charger added successfully!');
    setIsAddChargerModalVisible(false);
  };

  // Mock data for dropdowns (unused - kept for potential future use)
  // const makeOptions = [
  //   { value: 'ABB', label: 'ABB' },
  //   { value: 'Delta', label: 'Delta' },
  //   { value: 'Exicom', label: 'Exicom' },
  //   { value: 'Ador', label: 'Ador' },
  //   { value: 'Siemens', label: 'Siemens' },
  //   { value: 'Kempower', label: 'Kempower' }
  // ];
  //
  // const modelOptions = [
  //   { value: 'ModelA', label: 'ModelA' },
  //   { value: 'ModelZ', label: 'ModelZ' },
  //   { value: 'ModelY', label: 'ModelY' },
  //   { value: 'ModelC', label: 'ModelC' },
  //   { value: 'ModelX', label: 'ModelX' },
  //   { value: 'ModelB', label: 'ModelB' },
  //   { value: 'Tera 7', label: 'Tera 7' }
  // ];
  //
  // const typeOptions = [
  //   { value: 'AC', label: 'AC' },
  //   { value: 'DC', label: 'DC' }
  // ];

  // Combined charger options for multi-select
  const chargerOptions = [
    // Add Charger option - moved to top
    { label: '+ Create Charger', value: 'add-charger', category: 'Action' },

    // Complete charger configurations with make, model, serial, client, and type
    {
      label: 'ABB Terra 44',
      value: 'ABB_Terra44_AC',
      category: 'Charger',
      make: 'ABB',
      model: 'Terra 44',
      serial: 'HFHEI124232',
      customer: 'Mike Dauls',
      type: 'AC',
      ownership: 'Customer Owned'
    },
    {
      label: 'ABB Tera 7',
      value: 'ABB_Tera7_DC',
      category: 'Charger',
      make: 'ABB',
      model: 'Tera 7',
      serial: 'ASD-0232D',
      customer: 'TechCorp Solutions',
      type: 'DC',
      ownership: 'Customer Owned'
    },
    {
      label: 'Siemens Tera',
      value: 'Siemens_Tera_AC',
      category: 'Charger',
      make: 'Siemens',
      model: 'Tera',
      serial: 'ASD-0233D',
      customer: 'PowerGrid Distributors',
      type: 'AC',
      ownership: 'Customer Owned'
    },
    {
      label: 'Tesla Terra',
      value: 'Tesla_Terra_DC',
      category: 'Charger',
      make: 'Tesla',
      model: 'Terra',
      serial: 'ASD-0234D',
      customer: 'Metro Transit Authority',
      type: 'DC',
      ownership: 'Customer Owned'
    },
    {
      label: 'ABB Tera',
      value: 'ABB_Tera_AC',
      category: 'Charger',
      make: 'ABB',
      model: 'Tera',
      serial: 'ASD-0235D',
      customer: 'UrbanCharge Networks',
      type: 'AC',
      ownership: 'Customer Owned'
    },
    {
      label: 'Company Terra 50',
      value: 'Company_Terra50_DC',
      category: 'Charger',
      make: 'Company',
      model: 'Terra 50',
      serial: 'COMP-001',
      customer: 'Company',
      type: 'DC',
      ownership: 'Client'
    },
    {
      label: 'Company Tera 30',
      value: 'Company_Tera30_AC',
      category: 'Charger',
      make: 'Company',
      model: 'Tera 30',
      serial: 'COMP-002',
      customer: 'Company',
      type: 'AC',
      ownership: 'Client'
    }
  ];

  // const cpidOptions = [
  //   { value: 'add-charger', label: '+ Add Charger', disabled: true },
  //   { value: 'NED-30012', label: 'NED-30012' },
  //   { value: 'Ned-AC', label: 'Ned-AC' }
  // ];

  const handleSave = (key: string) => {
    const newData = displayData.map(item => {
      if (item.key === key) {
        return { ...item, ...editingData, isNew: false };
      }
      return item;
    });
    onDataChange?.(newData);
    setEditingKey('');
    setEditingData({});
    message.success('Charger updated successfully');
  };

  const handleCancel = () => {
    setEditingKey('');
    setEditingData({});
  };

  const handleDelete = (key: string) => {
    setChargerToDelete(key);
    setDeleteModalVisible(true);
  };

  const confirmDelete = () => {
    if (!deleteReason) {
      message.error('Please select a reason for deletion');
      return;
    }

    if (!deleteDestination) {
      message.error('Please select a destination');
      return;
    }

    // Validate destination-specific fields
    if (deleteDestination === 'Warehouse' && !warehouseLocation) {
      message.error('Please select a warehouse location');
      return;
    }

    if (deleteDestination === 'Customer Inventory' && !ownershipTransfer) {
      message.error('Please select ownership transfer');
      return;
    }

    const destinationDetails = deleteDestination === 'Warehouse'
      ? `Warehouse: ${warehouseLocation}`
      : deleteDestination === 'Customer Inventory'
        ? `Customer Inventory: ${ownershipTransfer}`
        : deleteDestination;

    const newData = displayData.filter(item => item.key !== chargerToDelete);
    onDataChange?.(newData);
    message.success(`Charger removed successfully. Reason: ${deleteReason}, Destination: ${destinationDetails}`);
    setDeleteModalVisible(false);
    setChargerToDelete('');
    setDeleteReason('');
    setDeleteDestination('');
    setWarehouseLocation('');
    setOwnershipTransfer('Company');
  };

  const cancelDelete = () => {
    setDeleteModalVisible(false);
    setChargerToDelete('');
    setDeleteReason('');
    setDeleteDestination('');
    setWarehouseLocation('');
    setOwnershipTransfer('Company');
  };

  const handleDestinationChange = (destination: string) => {
    setDeleteDestination(destination);
    // Reset related fields when destination changes
    setWarehouseLocation('');
    if (destination === 'Customer Inventory') {
      setOwnershipTransfer('Company');
    }
  };

  const isEditing = (record: ChargerData) => record.key === editingKey;

  const columns: ColumnsType<ChargerData> = [
    ...(false ? [{
      title: 'Charger',
      dataIndex: 'charger',
      key: 'charger',
      width: 300,
      render: (_: unknown, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Select
              mode="multiple"
              value={[
                editingData.cpid,
                editingData.make,
                editingData.model,
                editingData.type
              ].filter(Boolean)}
              tagRender={(props) => {
                const { label, value } = props;
                // Find the charger option to get make, model, and type
                const chargerOption = chargerOptions.find(opt => opt.value === value);
                if (chargerOption && chargerOption.value !== 'add-charger') {
                  return (
                    <span style={{
                      display: 'inline',
                      marginRight: '8px',
                      color: '#262626'
                    }}>
                      {chargerOption.make} {chargerOption.model} {chargerOption.type}
                    </span>
                  );
                }
                return (
                  <span style={{
                    display: 'inline',
                    marginRight: '8px',
                    color: '#262626'
                  }}>
                    {label}
                  </span>
                );
              }}
              onChange={(values) => {
                // Check if add-charger was selected
                if (values.includes('add-charger')) {
                  handleAddCharger();
                  return;
                }

                // Handle complete charger configurations
                const chargerValue = values.find(v => v && v.toString().includes('_')) || '';

                if (chargerValue) {
                  const parts = chargerValue.toString().split('_');
                  if (parts.length >= 3) {
                    // const make = parts[0];
                    // const model = parts[1];
                    // const chargerType = parts[2];

                    // Find the corresponding charger option to get additional data
                    const chargerOption = chargerOptions.find(opt => opt.value === chargerValue);
                    if (chargerOption) {
                      setEditingData({
                        ...editingData,
                        cpid: chargerValue,
                        make: chargerOption.make,
                        model: chargerOption.model,
                        type: chargerOption.type,
                        serialNumber: chargerOption.serial
                      });
                    }
                  }
                }
              }}
              placeholder="Search all charger options..."
              size="small"
              showSearch
              optionFilterProp="label"
              filterOption={(input, option) => {
                const label = option?.label?.toString() || '';
                return label.toLowerCase().includes(input.toLowerCase());
              }}
              style={{
                width: '100%',
                textAlign: 'left'
              }}
            >
              {chargerOptions.map(option => {
                // Special handling for add-charger option
                if (option.value === 'add-charger') {
                  return (
                    <Select.Option key={option.value} value={option.value} label={option.label}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: colors.primary.main, fontWeight: '500' }}>{option.label}</span>
                        <span style={{ fontSize: '10px', color: '#8c8c8c' }}>{option.category}</span>
                      </div>
                    </Select.Option>
                  );
                }

                // For all other options, create structured layout based on category
                return (
                  <Select.Option key={option.value} value={option.value} label={option.value === 'add-charger' ? option.label : `${option.make} ${option.model} ${option.type}`}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      width: '100%',
                      minHeight: '40px'
                    }}>
                      <div style={{ flex: 1 }}>
                        {/* Main display - different for each category */}
                        {option.category === 'Charger' && (
                          <div style={{
                            fontSize: '14px',
                            fontWeight: '600',
                            color: '#262626',
                            marginBottom: '2px'
                          }}>
                            {option.label}
                          </div>
                        )}

                        {/* Secondary info line */}
                        <div style={{ fontSize: '11px', color: '#666' }}>
                          {option.category === 'Charger' && (
                            <div>{option.serial}, {option.customer}</div>
                          )}
                        </div>
                      </div>

                      {/* Right corner badges for charger type and ownership */}
                      <div style={{
                        display: 'flex',
                        flexDirection: 'row',
                        gap: '4px',
                        marginLeft: '8px',
                        alignItems: 'center'
                      }}>
                        {/* Charger Type Badge */}
                        <div style={{
                          fontSize: '10px',
                          color: '#1890ff',
                          fontWeight: '600',
                          backgroundColor: '#e6f7ff',
                          padding: '2px 6px',
                          borderRadius: '3px',
                          border: '1px solid #91d5ff',
                          textAlign: 'center',
                          minWidth: '32px'
                        }}>
                          {option.category === 'Charger' ? option.type : option.category}
                        </div>

                        {/* Ownership Badge */}
                        {option.category === 'Charger' && (
                          <div style={{
                            fontSize: '10px',
                            color: option.ownership === 'Company Owned' ? '#52c41a' : '#fa8c16',
                            fontWeight: '600',
                            backgroundColor: option.ownership === 'Company Owned' ? '#f6ffed' : '#fff7e6',
                            padding: '2px 6px',
                            borderRadius: '3px',
                            border: `1px solid ${option.ownership === 'Company Owned' ? '#b7eb8f' : '#ffd591'}`,
                            textAlign: 'center',
                            minWidth: '32px'
                          }}>
                            {option.ownership === 'Company Owned' ? 'Company' : 'Customer'}
                          </div>
                        )}
                      </div>
                    </div>
                  </Select.Option>
                );
              })}
            </Select>
          );
        }
        return <span style={{ fontSize: '12px' }}>{record.make} {record.model}</span>;
      }
    },
    {
      title: 'Owned by',
      dataIndex: 'customer',
      key: 'customer',
      width: 200,
      render: (_: unknown, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Select
              value={editingData.customer || ''}
              onChange={(value) => setEditingData({ ...editingData, customer: value })}
              placeholder="Select owner"
              size="small"
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) => {
                const label = option?.children?.toString() || '';
                return label.toLowerCase().includes(input.toLowerCase());
              }}
              style={{
                width: '100%',
                textAlign: 'left'
              }}
            >
              <Select.Option value="Company">Company</Select.Option>
              <Select.Option value="TechCorp Solutions">TechCorp Solutions</Select.Option>
              <Select.Option value="PowerGrid Distributors">PowerGrid Distributors</Select.Option>
              <Select.Option value="Metro Transit Authority">Metro Transit Authority</Select.Option>
              <Select.Option value="UrbanCharge Networks">UrbanCharge Networks</Select.Option>
              <Select.Option value="SmartCity Infrastructure">SmartCity Infrastructure</Select.Option>
              <Select.Option value="Green Energy Corp">Green Energy Corp</Select.Option>
              <Select.Option value="EV Solutions Ltd">EV Solutions Ltd</Select.Option>
              <Select.Option value="ChargePoint Partners">ChargePoint Partners</Select.Option>
              <Select.Option value="Electro Mobility">Electro Mobility</Select.Option>
              <Select.Option value="Sustainable Transport">Sustainable Transport</Select.Option>
              <Select.Option value="Mike Dauls">Mike Dauls</Select.Option>
              <Select.Option value="Sarah Johnson">Sarah Johnson</Select.Option>
              <Select.Option value="David Chen">David Chen</Select.Option>
              <Select.Option value="Emily Rodriguez">Emily Rodriguez</Select.Option>
              <Select.Option value="Michael Thompson">Michael Thompson</Select.Option>
            </Select>
          );
        }
        return (
          <Select
            value="Company"
            placeholder="Select owner"
            size="small"
            showSearch
            optionFilterProp="children"
            filterOption={(input, option) => {
              const label = option?.children?.toString() || '';
              return label.toLowerCase().includes(input.toLowerCase());
            }}
            style={{
              width: '100%',
              textAlign: 'left'
            }}
          >
            <Select.Option value="Company">Company</Select.Option>
            <Select.Option value="TechCorp Solutions">TechCorp Solutions</Select.Option>
            <Select.Option value="PowerGrid Distributors">PowerGrid Distributors</Select.Option>
            <Select.Option value="Metro Transit Authority">Metro Transit Authority</Select.Option>
            <Select.Option value="UrbanCharge Networks">UrbanCharge Networks</Select.Option>
            <Select.Option value="SmartCity Infrastructure">SmartCity Infrastructure</Select.Option>
            <Select.Option value="Green Energy Corp">Green Energy Corp</Select.Option>
            <Select.Option value="EV Solutions Ltd">EV Solutions Ltd</Select.Option>
            <Select.Option value="ChargePoint Partners">ChargePoint Partners</Select.Option>
            <Select.Option value="Electro Mobility">Electro Mobility</Select.Option>
            <Select.Option value="Sustainable Transport">Sustainable Transport</Select.Option>
            <Select.Option value="Mike Dauls">Mike Dauls</Select.Option>
            <Select.Option value="Sarah Johnson">Sarah Johnson</Select.Option>
            <Select.Option value="David Chen">David Chen</Select.Option>
            <Select.Option value="Emily Rodriguez">Emily Rodriguez</Select.Option>
            <Select.Option value="Michael Thompson">Michael Thompson</Select.Option>
          </Select>
        );
      }
    },
    {
      title: 'CPID',
      dataIndex: 'cpid',
      key: 'cpid',
      width: 165,
      render: (_: unknown, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Input
              value={editingData.cpid || ''}
              onChange={(e) => setEditingData({ ...editingData, cpid: e.target.value })}
              placeholder="Enter CPID"
              size="small"
              style={{
                width: '100%',
                textAlign: 'left'
              }}
            />
          );
        }
        return <span style={{ fontSize: '11px' }}>{record.cpid || ''}</span>;
      }
    }] : []),
    ...(true ? [
      ...(visibleColumns.includes('make') ? [{
        title: 'Make',
        dataIndex: 'make',
        key: 'make',
        width: 80,
        filters: [
          { text: 'ABB', value: 'ABB' },
          { text: 'Tesla', value: 'Tesla' },
          { text: 'ChargePoint', value: 'ChargePoint' },
          { text: 'EVBox', value: 'EVBox' },
        ],
        onFilter: (value: any, record: ChargerData) => record.make === value,
        filterSearch: true,
        render: (text: string, record: ChargerData) => {
          if (isEditing(record)) {
            return (
              <Input
                value={editingData.make || ''}
                onChange={(e) => setEditingData({ ...editingData, make: e.target.value })}
                size="small"
              />
            );
          }
          return <span style={{ fontSize: '11px' }}>{text}</span>;
        }
      }] : []),
      ...(visibleColumns.includes('model') ? [{
        title: 'Model',
        dataIndex: 'model',
        key: 'model',
        width: 90,
        filters: [
          { text: 'Terra 44', value: 'Terra 44' },
          { text: 'Terra 54', value: 'Terra 54' },
          { text: 'Supercharger', value: 'Supercharger' },
          { text: 'CPE250', value: 'CPE250' },
          { text: 'Elvi', value: 'Elvi' },
        ],
        onFilter: (value: any, record: ChargerData) => record.model === value,
        filterSearch: true,
        render: (text: string, record: ChargerData) => {
          if (isEditing(record)) {
            return (
              <Input
                value={editingData.model || ''}
                onChange={(e) => setEditingData({ ...editingData, model: e.target.value })}
                size="small"
              />
            );
          }
          return <span style={{ fontSize: '11px' }}>{text}</span>;
        }
      }] : []),
      ...(visibleColumns.includes('type') ? [{
        title: 'Type',
        dataIndex: 'type',
        key: 'type',
        width: 60,
        filters: [
          { text: 'AC', value: 'AC' },
          { text: 'DC', value: 'DC' },
        ],
        onFilter: (value: any, record: ChargerData) => record.type === value,
        filterSearch: true,
        render: (text: string, record: ChargerData) => {
          if (isEditing(record)) {
            return (
              <Select
                value={editingData.type || undefined}
                onChange={(value) => setEditingData({ ...editingData, type: value })}
                size="small"
                style={{ width: '100%' }}
                options={[{ value: 'AC', label: 'AC' }, { value: 'DC', label: 'DC' }]}
              />
            );
          }
          return <span style={{ fontSize: '11px' }}>{text}</span>;
        }
      }] : []),
      ...(visibleColumns.includes('power') ? [{
        title: 'Power',
        dataIndex: 'power',
        key: 'power',
        width: 70,
        filters: [
          { text: '44 kW', value: 44 },
          { text: '54 kW', value: 54 },
          { text: '150 kW', value: 150 },
          { text: '250 kW', value: 250 },
        ],
        onFilter: (value: any, record: ChargerData) => record.power === value,
        filterSearch: true,
        render: (text: number, record: ChargerData) => {
          if (isEditing(record)) {
            return (
              <Input
                type="number"
                value={editingData.power || ''}
                onChange={(e) => setEditingData({ ...editingData, power: Number(e.target.value) })}
                size="small"
              />
            );
          }
          return (
            <span style={{ fontSize: '11px' }}>
              {text} kW
            </span>
          );
        }
      }] : []),
      ...(visibleColumns.includes('serialNumber') ? [{
        title: 'Serial Number',
        dataIndex: 'serialNumber',
        key: 'serialNumber',
        width: 140,
        filters: [
          { text: 'Assigned', value: 'assigned' },
          { text: 'Not assigned', value: 'not-assigned' },
          { text: 'ABB001', value: 'ABB001' },
          { text: 'ABB002', value: 'ABB002' },
          { text: 'TESLA001', value: 'TESLA001' },
          { text: 'TESLA002', value: 'TESLA002' },
          { text: 'CP001', value: 'CP001' },
          { text: 'EVB001', value: 'EVB001' },
        ],
        onFilter: (value: any, record: ChargerData) => {
          const sn = record.serialNumber || '';
          if (value === 'assigned') return sn.length > 0;
          if (value === 'not-assigned') return sn.trim() === '';
          return sn.includes(String(value));
        },
        filterSearch: true,
        render: (text: string, record: ChargerData) => {
          if (isEditing(record)) {
            return (
              <Input
                value={editingData.serialNumber || ''}
                onChange={(e) => setEditingData({ ...editingData, serialNumber: e.target.value })}
                size="small"
              />
            );
          }
          const noSerial = hasNoSerial(record);
          const isApproved = record.requestStatus === 'approved';
          if (noSerial && !isApproved) {
            return (
              <Button
                type="link"
                size="small"
                onClick={() => handleAssignClick(record)}
                style={{ fontSize: '11px', padding: 0, height: 'auto', color: colors.primary.main }}
              >
                Assign
              </Button>
            );
          }


          return (
            <a
              href={`/serial-numbers/${text}`}
              style={{
                fontSize: '11px',
                color: '#E23151',
                whiteSpace: 'nowrap',
                textDecoration: 'none',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              {text}
            </a>
          );
        }
      }] : []),
      ...(visibleColumns.includes('numberOfConnectors') ? [{
        title: 'Connectors',
        dataIndex: 'numberOfConnectors',
        key: 'numberOfConnectors',
        width: 65,
        filters: [
          { text: '1', value: 1 },
          { text: '2', value: 2 },
          { text: '4', value: 4 },
        ],
        onFilter: (value: any, record: ChargerData) => record.numberOfConnectors === value,
        filterSearch: true,
        render: (text: number, record: ChargerData) => {
          if (isEditing(record)) {
            return (
              <Input
                type="number"
                value={editingData.numberOfConnectors || ''}
                onChange={(e) => setEditingData({ ...editingData, numberOfConnectors: Number(e.target.value) })}
                size="small"
              />
            );
          }
          return <span style={{ fontSize: '11px' }}>{text}</span>;
        }
      }] : []),
      ...(visibleColumns.includes('customer') ? [{
        title: 'Operations',
        dataIndex: 'customer',
        key: 'customer',
        width: 140,
        filters: [
          { text: 'Company', value: 'Company' },
          { text: 'Client', value: 'Client' },
        ],
        onFilter: (value: any, record: ChargerData) => (record.customer || record.operatedBy || '') === value,
        filterSearch: true,
        render: (text: string, record: ChargerData) => {
          if (isEditing(record)) {
            return (
              <Select
                value={editingData.customer || undefined}
                onChange={(value) => setEditingData({ ...editingData, customer: value })}
                size="small"
                style={{ width: '100%' }}
                options={[{ value: 'Company', label: 'Company' }, { value: 'Client', label: 'Client' }]}
              />
            );
          }
          const ops = record.customer || record.operatedBy || '';
          return <span style={{ fontSize: '11px' }}>{ops}</span>;
        }
      }] : []),
      ...(visibleColumns.includes('cpid') ? [{
        title: 'CPID',
        dataIndex: 'cpid',
        key: 'cpid',
        width: 130,
        filters: [
          { text: 'ABB_001', value: 'ABB_001' },
          { text: 'ABB_002', value: 'ABB_002' },
          { text: 'TESLA_001', value: 'TESLA_001' },
          { text: 'TESLA_002', value: 'TESLA_002' },
          { text: 'CP_001', value: 'CP_001' },
          { text: 'EVB_001', value: 'EVB_001' },
        ],
        onFilter: (value: any, record: ChargerData) => record.cpid.includes(String(value)),
        filterSearch: true,
        render: (text: string, record: ChargerData) => {
          if (isEditing(record)) {
            return (
              <Input
                value={editingData.cpid || ''}
                onChange={(e) => setEditingData({ ...editingData, cpid: e.target.value })}
                size="small"
              />
            );
          }
          const isApproved = record.requestStatus === 'approved';
          const noCpid = !record.cpid || record.cpid.trim() === '';
          const noSerial = hasNoSerial(record);

          if (noSerial) {
            return <span style={{ fontSize: '11px' }} />;
          }

          if (noCpid && isApproved) {
            return (
              <Button
                type="link"
                size="small"
                onClick={() => handleAssignCpidClick(record)}
                style={{ fontSize: '11px', padding: 0, height: 'auto', color: colors.primary.main }}
              >
                Assign
              </Button>
            );
          }
          return <span style={{ fontSize: '11px' }}>{text}</span>;
        }

      }] : []),
      ...(visibleColumns.includes('status') ? [{
        title: 'Status',
        key: 'status',
        width: 70,
        render: (_: unknown, record: ChargerData) => {
          if (isEditing(record) && !disableStatusEdit) {
            return (
              <Select
                value={editingData.requestStatus || 'not-requested'}
                onChange={(value) => setEditingData({ ...editingData, requestStatus: value })}
                size="small"
                style={{ width: '100%' }}
                options={[
                  { value: 'not-requested', label: 'Unasgn' },
                  { value: 'requested', label: 'Req' },
                  { value: 'approved', label: 'Appr' }
                ]}
              />
            );
          }
          const status = record.requestStatus || 'not-requested';
          let color = '#8c8c8c';
          let background = '#f5f5f5';
          let textLabel = 'Unasgn';

          if (status === 'requested') {
            color = '#faad14';
            background = '#fff7e6';
            textLabel = 'Req';
          } else if (status === 'approved') {
            color = '#52c41a';
            background = '#f6ffed';
            textLabel = 'Appr';
          }

          return (
            <Tag color={background} style={{
              color,
              borderColor: color,
              fontSize: '11px',
              borderRadius: '4px',
              fontWeight: 500,
              textTransform: 'uppercase'
            }}>
              {textLabel}
            </Tag>
          );
        }
      }] : []),
      ...(visibleColumns.includes('eta') ? [{
        title: 'ETA',
        dataIndex: 'eta',
        key: 'eta',
        width: 130,
        sorter: (a: ChargerData, b: ChargerData) => new Date(a.eta || '').getTime() - new Date(b.eta || '').getTime(),
        filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
          <div style={{ padding: 8 }}>
            <DatePicker
              value={selectedKeys[0] ? dayjs(selectedKeys[0] as string) : null}
              onChange={(date, dateString) => setSelectedKeys(dateString ? [dateString] : [])}
              style={{ marginBottom: 8, display: 'block' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
              <Button onClick={() => { clearFilters?.(); confirm(); }} size="small" style={{ width: 90 }}>Reset</Button>
            </div>
          </div>
        ),
        onFilter: (value: any, record: ChargerData) => record.eta === value,
        render: (text: string, record: ChargerData) => {
          if (isEditing(record)) {
            return <DatePicker
              value={editingData.eta ? dayjs(editingData.eta) : undefined}
              onChange={(date, dateString) => setEditingData({ ...editingData, eta: typeof dateString === 'string' ? dateString : (dateString ? dateString[0] : '') })}
              size="small"
              style={{ width: '100%' }}
            />;
          }
          return text ? dayjs(text).format('DD MMM YYYY') : '-';
        }
      }] : []),
      ...(visibleColumns.includes('destinationWarehouse') ? [{
        title: 'Destination Warehouse',
        dataIndex: 'destinationWarehouse',
        key: 'destinationWarehouse',
        width: 170,
        sorter: (a: ChargerData, b: ChargerData) => (a.destinationWarehouse || '').localeCompare(b.destinationWarehouse || ''),
        filters: [
          { text: 'Main Warehouse - Downtown', value: 'Main Warehouse - Downtown' },
          { text: 'North Distribution Center', value: 'North Distribution Center' },
          { text: 'South Storage Facility', value: 'South Storage Facility' },
          { text: 'East Regional Hub', value: 'East Regional Hub' },
          { text: 'West Logistics Center', value: 'West Logistics Center' },
          { text: 'Central Inventory Hub', value: 'Central Inventory Hub' }
        ],
        onFilter: (value: any, record: ChargerData) => record.destinationWarehouse === value,
        render: (text: string, record: ChargerData) => {
          if (isEditing(record)) {
            return <Select
              value={editingData.destinationWarehouse || undefined}
              onChange={(value) => setEditingData({ ...editingData, destinationWarehouse: value })}
              size="small"
              style={{ width: '100%' }}
              options={[
                { value: 'Main Warehouse - Downtown', label: 'Main Warehouse - Downtown' },
                { value: 'North Distribution Center', label: 'North Distribution Center' },
                { value: 'South Storage Facility', label: 'South Storage Facility' }
              ]}
              placeholder="Select warehouse"
              allowClear
            />;
          }
          return text || '-';
        }
      }] : []),
      ...(visibleColumns.includes('accessories') ? [{
        title: 'Accessories',
        dataIndex: 'accessories',
        key: 'accessories',
        width: 130,
        sorter: (a: ChargerData, b: ChargerData) => (a.accessories || '').localeCompare(b.accessories || ''),
        filters: [
          { text: 'Cables', value: 'Cables' },
          { text: 'Mounting Kit', value: 'Mounting Kit' },
          { text: 'RFID Cards', value: 'RFID Cards' }
        ],
        onFilter: (value: any, record: ChargerData) => {
          if (!record.accessories) return false;
          return record.accessories.includes(value as string);
        },
        render: (text: string, record: ChargerData) => {
          if (isEditing(record)) {
            return <Select
              mode="multiple"
              maxTagCount={1}
              value={editingData.accessories ? editingData.accessories.split(', ') : []}
              onChange={(values: string[]) => setEditingData({ ...editingData, accessories: values.join(', ') })}
              size="small"
              style={{ width: '100%' }}
              options={[
                { value: 'Cables', label: 'Cables' },
                { value: 'Mounting Kit', label: 'Mounting Kit' },
                { value: 'RFID Cards', label: 'RFID Cards' }
              ]}
              placeholder="Select accessories"
              allowClear
            />;
          }
          if (!text) return <span style={{ fontSize: '13px' }}>-</span>;
          const items = text.split(', ');
          if (items.length <= 1) return <span style={{ fontSize: '13px' }}>{text}</span>;
          const rest = items.slice(1);
          return (
            <span style={{ display: 'flex', alignItems: 'center', width: '100%', overflow: 'hidden', flexWrap: 'nowrap' }}>
              <span style={{ flex: '0 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <span style={{ fontSize: '13px' }}>{items[0]}</span>
              </span>
              <span style={{ flex: '0 0 auto', marginLeft: '4px' }}>
                <Tag style={{ margin: 0, padding: '0 4px', fontSize: '12px', lineHeight: '18px', cursor: 'pointer' }} onClick={() => { setAccessoriesModalData(items); setAccessoriesModalVisible(true); }}>+{rest.length}</Tag>
              </span>
            </span>
          );
        }
      }] : []),
      ...(visibleColumns.includes('installationDate') ? [{
        title: 'Installation Date',
        dataIndex: 'installationDate',
        key: 'installationDate',
        width: 130,
        sorter: (a: ChargerData, b: ChargerData) => new Date(a.installationDate || '').getTime() - new Date(b.installationDate || '').getTime(),
        filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
          <div style={{ padding: 8 }}>
            <DatePicker
              value={selectedKeys[0] ? dayjs(selectedKeys[0] as string) : null}
              onChange={(date, dateString) => setSelectedKeys(dateString ? [dateString] : [])}
              style={{ marginBottom: 8, display: 'block' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
              <Button onClick={() => { clearFilters?.(); confirm(); }} size="small" style={{ width: 90 }}>Reset</Button>
            </div>
          </div>
        ),
        onFilter: (value: any, record: ChargerData) => record.installationDate === value,
        render: (text: string, record: ChargerData) => {
          if (isEditing(record)) {
            return <DatePicker
              value={editingData.installationDate ? dayjs(editingData.installationDate) : undefined}
              onChange={(date, dateString) => setEditingData({ ...editingData, installationDate: typeof dateString === 'string' ? dateString : (dateString ? dateString[0] : '') })}
              size="small"
              style={{ width: '100%' }}
            />;
          }
          return text ? dayjs(text).format('DD MMM YYYY') : '-';
        }
      }] : []),
      ...(visibleColumns.includes('codiceComessa') ? [{
        title: 'Codice Comessa Operation',
        dataIndex: 'codiceComessa',
        key: 'codiceComessa',
        width: 180,
        render: (text: string, record: ChargerData) => {
          if (isEditing(record)) {
            return <Input
              value={editingData.codiceComessa || ''}
              onChange={(e) => setEditingData({ ...editingData, codiceComessa: e.target.value })}
              size="small"
            />;
          }
          return text || '-';
        }
      }] : [])
    ] : []),
    ...(() => {
      try {
        const stored = localStorage.getItem('masterDataCustomFields');
        if (stored) {
          const parsed = JSON.parse(stored);
          const seededIds = ['field-cd-1', 'field-cd-2', 'field-cd-3', 'field-cd-4', 'field-cd-5'];
          const fields = Array.isArray(parsed) ? parsed.filter((f: any) => f.category === 'charger-details' && !seededIds.includes(f.id)) : [];
          return fields.map((field: any) => {
            const props: any = {
              title: field.title,
              key: `custom_${field.id}`,
              width: 150,
              render: (_: any, record: ChargerData) => {
                const customKey = `custom_${field.id}`;
                if (isEditing(record)) {
                  const currentValue = (editingData as any)[customKey];
                  
                  if (field.datatype === 'date') {
                    return <DatePicker
                      value={currentValue ? dayjs(currentValue) : undefined}
                      onChange={(date, dateString) => setEditingData({ ...editingData, [customKey]: typeof dateString === 'string' ? dateString : (dateString ? dateString[0] : '') })}
                      size="small"
                      style={{ width: '100%' }}
                      format="DD MMM YYYY"
                    />;
                  }
                  if (field.datatype === 'select') {
                    return <Select
                      value={currentValue || undefined}
                      onChange={(value) => setEditingData({ ...editingData, [customKey]: value })}
                      size="small"
                      style={{ width: '100%' }}
                      options={(field.options || []).map((opt: string) => ({ value: opt, label: opt }))}
                      allowClear
                    />;
                  }
                  if (field.datatype === 'multi-select') {
                    return <Select
                      mode="multiple"
                      maxTagCount={1}
                      value={currentValue ? currentValue.split(', ') : []}
                      onChange={(values: string[]) => setEditingData({ ...editingData, [customKey]: values.join(', ') })}
                      size="small"
                      style={{ width: '100%' }}
                      options={(field.options || []).map((opt: string) => ({ value: opt, label: opt }))}
                      allowClear
                    />;
                  }
                  if (field.datatype === 'number') {
                    return <Input
                      type="number"
                      value={currentValue || ''}
                      onChange={(e) => setEditingData({ ...editingData, [customKey]: e.target.value })}
                      size="small"
                      style={{ width: '100%' }}
                    />;
                  }
                  return <Input
                    value={currentValue || ''}
                    onChange={(e) => setEditingData({ ...editingData, [customKey]: e.target.value })}
                    size="small"
                    style={{ width: '100%' }}
                  />;
                }

                const seed = record.serialNumber ? record.serialNumber.charCodeAt(record.serialNumber.length - 1) : 0;
                const recordVal = (record as any)[customKey];
                
                if (field.datatype === 'date') {
                  const val = recordVal || `2026-08-${10 + (seed % 15)}`;
                  return dayjs(val).format('DD MMM YYYY');
                }
                if (field.datatype === 'select' && field.options && field.options.length > 0) {
                  return recordVal || field.options[seed % field.options.length];
                }
                if (field.datatype === 'multi-select') {
                  const val = recordVal || '';
                  if (!val) return <span style={{ fontSize: '13px' }}>-</span>;
                  const items = val.split(', ');
                  if (items.length <= 1) return <span style={{ fontSize: '13px' }}>{val}</span>;
                  const rest = items.slice(1);
                  return (
                    <span style={{ display: 'flex', alignItems: 'center', width: '100%', overflow: 'hidden', flexWrap: 'nowrap' }}>
                      <span style={{ flex: '0 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <span style={{ fontSize: '13px' }}>{items[0]}</span>
                      </span>
                      <span style={{ flex: '0 0 auto', marginLeft: '4px' }}>
                        <Popover 
                          overlayInnerStyle={{ border: '1px solid black', padding: 0 }}
                          content={
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {rest.map((r: string, index: number) => (
                              <React.Fragment key={r}>
                                {index > 0 && <div style={{ height: '1px', backgroundColor: '#e8e8e8', width: '100%' }} />}
                                <span style={{ padding: '8px 12px' }}>{r}</span>
                              </React.Fragment>
                            ))}
                          </div>
                        }>
                          <Tag style={{ margin: 0, padding: '0 4px', fontSize: '12px', lineHeight: '18px' }}>+{rest.length}</Tag>
                        </Popover>
                      </span>
                    </span>
                  );
                }
                if (field.datatype === 'text') {
                  return recordVal || `OP-${seed * 123}`;
                }
                if (field.datatype === 'number') {
                  return recordVal || seed * 10;
                }
                return recordVal || '-';
              }
            };
            if (field.datatype === 'date') {
              props.sorter = (a: any, b: any) => {
                const getSeed = (rec: any) => rec.serialNumber ? rec.serialNumber.charCodeAt(rec.serialNumber.length - 1) : 0;
                return new Date(`2026-08-${10 + (getSeed(a) % 15)}`).getTime() - new Date(`2026-08-${10 + (getSeed(b) % 15)}`).getTime();
              };
              props.filterDropdown = ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                <div style={{ padding: 8 }}>
                  <DatePicker.RangePicker
                    value={selectedKeys[0] && selectedKeys[0] !== 'no-date' ? [dayjs(selectedKeys[0][0]), dayjs(selectedKeys[0][1])] : null}
                    onChange={(dates) => setSelectedKeys(dates ? [[dates[0]?.toISOString(), dates[1]?.toISOString()]] : [])}
                    style={{ marginBottom: 8, display: 'flex' }}
                  />
                  <Checkbox 
                    checked={selectedKeys[0] === 'no-date'} 
                    onChange={(e) => setSelectedKeys(e.target.checked ? ['no-date'] : [])}
                    style={{ marginBottom: 8 }}
                  >
                    No date
                  </Checkbox>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
                    <Button onClick={() => { clearFilters?.(); confirm(); }} size="small" style={{ width: 90 }}>Reset</Button>
                  </div>
                </div>
              );
              props.onFilter = (value: any, record: any) => {
                if (value === 'no-date') return false; 
                if (Array.isArray(value) && value.length === 2) {
                  const seed = record.serialNumber ? record.serialNumber.charCodeAt(record.serialNumber.length - 1) : 0;
                  const recordDate = dayjs(`2026-08-${10 + (seed % 15)}`);
                  const start = dayjs(value[0]);
                  const end = dayjs(value[1]);
                  return (recordDate.isAfter(start, 'day') || recordDate.isSame(start, 'day')) && 
                         (recordDate.isBefore(end, 'day') || recordDate.isSame(end, 'day'));
                }
                return true;
              };
            } else if (field.datatype === 'select' && field.options) {
              props.sorter = (a: any, b: any) => {
                const getVal = (rec: any) => {
                  const seed = rec.serialNumber ? rec.serialNumber.charCodeAt(rec.serialNumber.length - 1) : 0;
                  return field.options[seed % field.options.length];
                };
                return (getVal(a) || '').localeCompare(getVal(b) || '');
              };
              props.filters = field.options.map((opt: string) => ({ text: opt, value: opt }));
              props.onFilter = (value: any, record: any) => {
                const seed = record.serialNumber ? record.serialNumber.charCodeAt(record.serialNumber.length - 1) : 0;
                return field.options[seed % field.options.length] === value;
              };
            } else if (field.datatype === 'number') {
              props.sorter = (a: any, b: any) => {
                const getSeed = (rec: any) => rec.serialNumber ? rec.serialNumber.charCodeAt(rec.serialNumber.length - 1) : 0;
                return (getSeed(a) * 10) - (getSeed(b) * 10);
              };
            }
            return props;
          });
        }
      } catch (e) {
        console.error('Failed to load custom fields for columns', e);
      }
      return [];
    })(),
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      fixed: 'right',
      className: 'fixed-actions-column',
      render: (_, record: ChargerData) => {
        const editable = isEditing(record);
        return editable ? (
          <Space size="small">
            <Tooltip title="Save">
              <Button
                type="text"
                icon={<FontAwesomeIcon icon={faCheck} style={{ fontSize: '12px', color: '#52c41a' }} />}
                onClick={() => handleSave(record.key)}
                size="small"
                style={{ padding: '2px 4px' }}
              />
            </Tooltip>
            <Tooltip title="Cancel">
              <Button
                type="text"
                icon={<FontAwesomeIcon icon={faXmark} style={{ fontSize: '12px', color: '#ff4d4f' }} />}
                onClick={handleCancel}
                size="small"
                style={{ padding: '2px 4px' }}
              />
            </Tooltip>
          </Space>
        ) : (
          <Space size="small">
            <Tooltip title="Edit">
              <Button
                type="text"
                icon={<FontAwesomeIcon icon={faEdit} style={{ fontSize: '12px', color: '#1890ff' }} />}
                onClick={() => {
                  setEditingKey(record.key);
                  setEditingData(record);
                }}
                size="small"
                style={{ padding: '2px 4px' }}
              />
            </Tooltip>
            <Tooltip title="Delete">
              <Button
                type="text"
                onClick={() => handleDelete(record.key)}
                size="small"
                icon={<FontAwesomeIcon icon={faTrash} />}
                style={{
                  padding: '2px 4px',
                  color: '#ff4d4f',
                  border: 'none',
                  backgroundColor: 'transparent'
                }}
              />
            </Tooltip>
          </Space>
        );
      }
    }
  ];

  const filteredData = displayData.filter(item =>
    (item.make || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.model || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.type || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.serialNumber || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.cpid || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (item.customer || '').toLowerCase().includes(searchText.toLowerCase())
  ).sort((a, b) => {
    // Always put new chargers at the end
    if (a.isNew && !b.isNew) return 1;
    if (!a.isNew && b.isNew) return -1;
    return 0;
  });

  return (
    <div style={{
      width: '100%',
      margin: '0',
      padding: '0'
    }}>

      {/* Search Bar */}
      <div style={{
        marginBottom: '12px',
        display: 'flex',
        justifyContent: 'flex-end'
      }}>
        <Input
          placeholder="Search chargers by make, model, type, serial number, CPID..."
          prefix={<FontAwesomeIcon icon={faSearch} style={{ color: '#bfbfbf' }} />}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{
            width: '320px',
            height: '28px',
            fontSize: '12px'
          }}
          allowClear
        />
      </div>

      {/* Request assignment (when chargers without serial) + Add Charger */}
      <div style={{
        marginBottom: '4px',
        marginTop: '-4px',
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: '8px'
      }}>
        <Button
          type="default"
          onClick={handleRequestAssignmentClick}
          disabled={!hasChargersWithoutSerial}
          style={{
            fontSize: '12px',
            padding: '4px 12px',
            height: 'auto',
            borderColor: colors.primary.main,
            color: colors.primary.main,
            borderRadius: '6px'
          }}
        >
          {requestAssignmentLabel}
        </Button>
        <Popover
          trigger="click"
          placement="bottomRight"
          content={
            <div style={{ padding: '4px 0' }}>
              <div style={{ fontWeight: 600, padding: '0 8px 4px', borderBottom: '1px solid #f0f0f0', marginBottom: 4, fontSize: '11px' }}>
                Show Columns
              </div>
              <Checkbox.Group
                options={allColumns}
                value={visibleColumns}
                onChange={(checkedValues) => setVisibleColumns(checkedValues as string[])}
                style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '0 8px' }}
              />
            </div>
          }
        >
          <Button
            type="text"
            icon={<FontAwesomeIcon icon={faColumns} />}
            style={{
              fontSize: '11px',
              color: '#595959',
              height: '24px',
              padding: '0 4px'
            }}
          >
            Columns
          </Button>
        </Popover>

        <Button
          type="text"
          icon={<FontAwesomeIcon icon={faPlus} />}
          onClick={handleAddCharger}
          style={{
            fontSize: '11px',
            padding: '0 4px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            color: '#E23151',
            border: 'none',
            backgroundColor: 'transparent',
            boxShadow: 'none'
          }}
        >
          Add Charger
        </Button>
      </div>

      {/* Table */}
      <Table
        rowSelection={hasChargersWithoutSerial ? {
          selectedRowKeys: selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys),
          getCheckboxProps: (record: ChargerData) => ({
            disabled: !hasNoSerial(record)
          }),
          fixed: 'left'
        } : undefined}
        columns={columns}
        dataSource={filteredData}
        pagination={false}
        size="small"
        rowKey="key"
        scroll={{ x: 'max-content' }}
        style={{
          borderRadius: 4,
          width: '100%'
        }}
        rowClassName={(record) => {
          const classes = [];
          if (record.isNew) classes.push('new-charger-row');
          else if (hasNoSerial(record)) classes.push('charger-row-no-serial');
          else classes.push('existing-charger-row');

          if ((!record.cpid || String(record.cpid).trim() === '') && record.requestStatus === 'approved' && !hasNoSerial(record)) {
            classes.push('charger-row-no-cpid');
          }
          return classes.join(' ');
        }}
        className="charger-details-table"
        components={{
          body: {
            row: (props: any) => (
              <tr {...props} style={{ height: '32px' }} />
            )
          }
        }}
      />

            <Modal
        title={`Accessories (${accessoriesModalData.length})`}
        open={accessoriesModalVisible}
        onCancel={() => setAccessoriesModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setAccessoriesModalVisible(false)}>
            Close
          </Button>
        ]}
        width={400}
        bodyStyle={{ padding: 0 }}
      >
        <Table 
          dataSource={accessoriesModalData.map((item, idx) => ({ key: idx, accessory: item }))}
          columns={[{ title: 'Accessory Name', dataIndex: 'accessory', key: 'accessory' }]}
          pagination={false}
          size="small"
          bordered={false}
          scroll={{ y: 300 }}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        title="Delete Charger"
        open={deleteModalVisible}
        onOk={confirmDelete}
        onCancel={cancelDelete}
        maskClosable={true}
        okText="Delete"
        cancelText="Cancel"
        okButtonProps={{
          danger: true,
          style: {
            backgroundColor: '#ff4d4f',
            borderColor: '#ff4d4f'
          }
        }}
      >
        <div style={{ marginBottom: '16px' }}>
          <p>Are you sure you want to delete this charger? This action cannot be undone.</p>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontWeight: '500',
            color: '#262626'
          }}>
            Reason for deletion: *
          </label>
          <Select
            placeholder="Select a reason"
            value={deleteReason}
            onChange={setDeleteReason}
            style={{ width: '100%' }}
            size="small"
          >
            <Select.Option value="Operational">Operational</Select.Option>
            <Select.Option value="Faulted">Faulted</Select.Option>
            <Select.Option value="Waiting for Replacement">Waiting for Replacement</Select.Option>
          </Select>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontWeight: '500',
            color: '#262626'
          }}>
            Destination: *
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer'
            }}>
              <input
                type="radio"
                name="destination"
                value="Warehouse"
                checked={deleteDestination === 'Warehouse'}
                onChange={(e) => handleDestinationChange(e.target.value)}
                style={{ cursor: 'pointer' }}
              />
              <span style={{ fontSize: '14px' }}>Warehouse</span>
            </label>

            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer'
            }}>
              <input
                type="radio"
                name="destination"
                value="Customer Inventory"
                checked={deleteDestination === 'Customer Inventory'}
                onChange={(e) => handleDestinationChange(e.target.value)}
                style={{ cursor: 'pointer' }}
              />
              <span style={{ fontSize: '14px' }}>Customer Inventory</span>
            </label>
          </div>
        </div>

        {/* Conditional Warehouse Location Dropdown */}
        {deleteDestination === 'Warehouse' && (
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: '500',
              color: '#262626'
            }}>
              Warehouse Location: *
            </label>
            <Select
              placeholder="Select warehouse location"
              value={warehouseLocation}
              onChange={setWarehouseLocation}
              style={{ width: '100%' }}
              size="small"
            >
              {warehouseLocations.map(location => (
                <Select.Option key={location} value={location}>
                  {location}
                </Select.Option>
              ))}
            </Select>
          </div>
        )}

        {/* Conditional Ownership Transfer Dropdown */}
        {deleteDestination === 'Customer Inventory' && (
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: '500',
              color: '#262626'
            }}>Choose Client: *
            </label>
            <Select
              placeholder="Select new owner"
              value={ownershipTransfer}
              onChange={setOwnershipTransfer}
              style={{ width: '100%' }}
              size="small"
            >
              <Select.Option value="Company">Company</Select.Option>
              {customerNames.map(customer => (
                <Select.Option key={customer} value={customer}>
                  {customer}
                </Select.Option>
              ))}
            </Select>
          </div>
        )}

        <div style={{
          fontSize: '12px',
          color: '#8c8c8c',
          fontStyle: 'italic'
        }}>
          * Required fields. Please select both a reason and destination before proceeding with deletion.
        </div>
      </Modal>

      {/* Request charger assignment – select user */}
      <Modal
        title="Request charger assignment"
        open={isRequestAssignmentModalVisible}
        onCancel={() => {
          setIsRequestAssignmentModalVisible(false);
          setRequestAssignmentSelectedUser(null);
        }}
        onOk={handleRequestAssignmentConfirm}
        okText="Send request"
        cancelText="Cancel"
        maskClosable={true}
        okButtonProps={{
          style: { backgroundColor: colors.primary.main, borderColor: colors.primary.main, color: '#fff' }
        }}
      >
        <p style={{ marginBottom: 12 }}>
          Send request for {selectedWithoutSerial.length} charger(s) to:
        </p>
        <Select
          placeholder="Select user"
          value={requestAssignmentSelectedUser}
          onChange={setRequestAssignmentSelectedUser}
          style={{ width: '100%' }}
          showSearch
          filterOption={(input, option) =>
            (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())
          }
          options={userListForRequest.map(name => ({ label: name, value: name }))}
        />
      </Modal>

      {/* Assign serial number */}
      <Modal
        title="Assign serial number"
        open={isAssignModalVisible}
        onCancel={handleAssignCancel}
        onOk={handleAssignSave}
        okText="Assign"
        cancelText="Cancel"
        maskClosable={true}
        okButtonProps={{
          style: { backgroundColor: colors.primary.main, borderColor: colors.primary.main, color: '#fff' }
        }}
      >
        {assignChargerRecord && (
          <>
            <p style={{ marginBottom: 8, fontSize: 13, color: '#666' }}>
              {assignChargerRecord.make} {assignChargerRecord.model}
            </p>
            <div style={{ marginBottom: 0 }}>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Serial number</label>
              <Select
                placeholder="Select serial number"
                value={assignSerialValue || undefined}
                onChange={setAssignSerialValue}
                style={{ width: '100%' }}
                showSearch
                filterOption={(input, option) =>
                  (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())
                }
                options={getSerialOptionsForModel(assignChargerRecord.make, assignChargerRecord.model)}
              />
            </div>
          </>
        )}
      </Modal>

      {/* Assign CPID */}
      <Modal
        title="Assign CPID"
        open={isAssignCpidModalVisible}
        onCancel={handleAssignCpidCancel}
        onOk={handleAssignCpidSave}
        okText="Assign"
        cancelText="Cancel"
        maskClosable={true}
        okButtonProps={{
          style: { backgroundColor: colors.primary.main, borderColor: colors.primary.main, color: '#fff' }
        }}
      >
        {assignCpidRecord && (
          <>
            <p style={{ marginBottom: 8, fontSize: 13, color: '#666' }}>
              {assignCpidRecord.make} {assignCpidRecord.model}
            </p>
            <div style={{ marginBottom: 0 }}>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>CPID</label>
              <Input
                placeholder="Enter CPID"
                value={assignCpidValue}
                onChange={(e) => setAssignCpidValue(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
          </>
        )}
      </Modal>


      {/* Add Charger Modal */}
      <AddChargerModal
        visible={isAddChargerModalVisible}
        onClose={() => setIsAddChargerModalVisible(false)}
        onAdd={handleChargerAdded}
      />

    </div>
  );
};

export default ProjectDetailChargerTable;
