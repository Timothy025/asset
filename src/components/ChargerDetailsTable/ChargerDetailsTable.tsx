import React, { useState } from 'react';
import { 
  Table, 
  Button, 
  Input, 
  Select, 
  Space, 
  Tag,
  Tooltip,
  message,
  DatePicker
} from 'antd';
import './ChargerDetailsTable.css';
import {
  SearchOutlined,
  ThunderboltOutlined,
  DeleteOutlined,
  SaveOutlined,
  EditOutlined,
  CloseOutlined,
  CheckOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Search } = Input;

export interface ChargerData {
  key: string;
  cpid: string;
  make: string;
  model: string;
  type: string;
  power: number;
  serialNumber: string;
  numberOfConnectors: number;
  isNew?: boolean;
}

interface ChargerDetailsTableProps {
  data: ChargerData[];
  onDataChange?: (data: ChargerData[]) => void;
  selectedRowKeys?: React.Key[];
  onSelectionChange?: (selectedKeys: React.Key[]) => void;
  isLiveMode?: boolean;
  liveDate?: string;
}

const ChargerDetailsTable: React.FC<ChargerDetailsTableProps> = ({
  data,
  onDataChange,
  selectedRowKeys = [],
  onSelectionChange,
  isLiveMode = false,
  liveDate
}) => {
  const [searchText, setSearchText] = useState('');
  const [editingKey, setEditingKey] = useState<string>('');
  const [editingData, setEditingData] = useState<Partial<ChargerData>>({});
  const [takeLiveDates, setTakeLiveDates] = useState<Record<string, string>>({});

  // Mock data for dropdowns
  const makeOptions = [
    { value: 'ABB', label: 'ABB' },
    { value: 'Delta', label: 'Delta' },
    { value: 'Exicom', label: 'Exicom' },
    { value: 'Ador', label: 'Ador' },
    { value: 'Siemens', label: 'Siemens' },
    { value: 'Kempower', label: 'Kempower' }
  ];

  const modelOptions = [
    { value: 'ModelA', label: 'ModelA' },
    { value: 'ModelZ', label: 'ModelZ' },
    { value: 'ModelY', label: 'ModelY' },
    { value: 'ModelC', label: 'ModelC' },
    { value: 'ModelX', label: 'ModelX' },
    { value: 'ModelB', label: 'ModelB' },
    { value: 'Tera 7', label: 'Tera 7' }
  ];

  const typeOptions = [
    { value: 'AC', label: 'AC' },
    { value: 'DC', label: 'DC' }
  ];

  const cpidOptions = [
    { value: 'NED-30012', label: 'NED-30012' },
    { value: 'Ned-AC', label: 'Ned-AC' }
  ];



  const handleSave = (key: string) => {
    const newData = data.map(item => {
      if (item.key === key) {
        return { ...item, ...editingData, isNew: false };
      }
      return item;
    });

    onDataChange?.(newData);
    setEditingKey('');
    setEditingData({});
    message.success('Charger saved successfully');
  };

  const handleUnassign = (key: string) => {
    const newData = data.filter(item => item.key !== key);
    onDataChange?.(newData);
    message.success('Charger unassigned successfully');
  };

  const handleCancel = () => {
    const newData = data.filter(item => !item.isNew);
    onDataChange?.(newData);
    setEditingKey('');
    setEditingData({});
  };

  const handleEdit = (record: ChargerData) => {
    setEditingKey(record.key);
    setEditingData(record);
  };

  const isEditing = (record: ChargerData) => record.key === editingKey;

  const columns: ColumnsType<ChargerData> = [
    {
      title: 'CPID',
      dataIndex: 'cpid',
      key: 'cpid',
      width: 100,
      sorter: (a, b) => {
        // Don't sort new charger rows
        if (a.isNew || b.isNew) return 0;
        return a.cpid.localeCompare(b.cpid);
      },
      sortDirections: ['ascend', 'descend'] as any[],
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Select
              value={editingData.cpid || text}
              onChange={(value) => setEditingData({ ...editingData, cpid: value })}
              style={{ width: '100%' }}
              size="small"
              placeholder="Select CPID"
            >
              {cpidOptions.map(option => (
                <Select.Option key={option.value} value={option.value}>
                  {option.label}
                </Select.Option>
              ))}
            </Select>
          );
        }
        return (
          <span style={{ fontSize: '12px', color: '#262626' }}>
            {text}
          </span>
        );
      }
    },
    {
      title: 'Make',
      dataIndex: 'make',
      key: 'make',
      width: 90,
      sorter: (a, b) => {
        // Don't sort new charger rows
        if (a.isNew || b.isNew) return 0;
        return a.make.localeCompare(b.make);
      },
      sortDirections: ['ascend', 'descend'] as any[],
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Select
              value={editingData.make || text}
              onChange={(value) => setEditingData({ ...editingData, make: value })}
              style={{ width: '100%' }}
              size="small"
              placeholder="Select Make"
            >
              {makeOptions.map(option => (
                <Select.Option key={option.value} value={option.value}>
                  {option.label}
                </Select.Option>
              ))}
            </Select>
          );
        }
        return (
          <span style={{ fontSize: '12px', color: '#262626' }}>
            {text}
          </span>
        );
      }
    },
    {
      title: 'Model',
      dataIndex: 'model',
      key: 'model',
      width: 90,
      sorter: (a, b) => {
        // Don't sort new charger rows
        if (a.isNew || b.isNew) return 0;
        return a.model.localeCompare(b.model);
      },
      sortDirections: ['ascend', 'descend'] as any[],
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Select
              value={editingData.model || text}
              onChange={(value) => setEditingData({ ...editingData, model: value })}
              style={{ width: '100%' }}
              size="small"
              placeholder="Select Model"
            >
              {modelOptions.map(option => (
                <Select.Option key={option.value} value={option.value}>
                  {option.label}
                </Select.Option>
              ))}
            </Select>
          );
        }
        return (
          <span style={{ fontSize: '12px', color: '#262626' }}>
            {text}
          </span>
        );
      }
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 70,
      sorter: (a, b) => {
        // Don't sort new charger rows
        if (a.isNew || b.isNew) return 0;
        return a.type.localeCompare(b.type);
      },
      sortDirections: ['ascend', 'descend'] as any[],
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Select
              value={editingData.type || text}
              onChange={(value) => setEditingData({ ...editingData, type: value })}
              style={{ width: '100%' }}
              size="small"
              placeholder="Type"
            >
              {typeOptions.map(option => (
                <Select.Option key={option.value} value={option.value}>
                  {option.label}
                </Select.Option>
              ))}
            </Select>
          );
        }
        return (
          <Tag
            color={text === 'DC' ? 'blue' : 'green'}
            style={{
              fontSize: '11px',
              fontWeight: '500',
              borderRadius: '4px',
              border: 'none'
            }}
          >
            {text}
          </Tag>
        );
      }
    },
    {
      title: 'Power (kW)',
      dataIndex: 'power',
      key: 'power',
      width: 90,
      sorter: (a, b) => {
        // Don't sort new charger rows
        if (a.isNew || b.isNew) return 0;
        return a.power - b.power;
      },
      sortDirections: ['ascend', 'descend'] as any[],
      render: (text: number, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Input
              value={editingData.power || text}
              onChange={(e) => setEditingData({ ...editingData, power: parseInt(e.target.value) || 0 })}
              size="small"
              type="number"
              placeholder="Power"
              style={{ fontSize: '13px' }}
            />
          );
        }
        return (
          <span style={{ fontSize: '12px', color: '#262626', fontWeight: '500' }}>
            {text} kW
          </span>
        );
      }
    },
    {
      title: 'Serial Number',
      dataIndex: 'serialNumber',
      key: 'serialNumber',
      width: 150,
      sorter: (a, b) => {
        // Don't sort new charger rows
        if (a.isNew || b.isNew) return 0;
        return a.serialNumber.localeCompare(b.serialNumber);
      },
      sortDirections: ['ascend', 'descend'] as any[],
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
                  return (
          <Input
            value={editingData.serialNumber || text}
            onChange={(e) => {
              const value = e.target.value.toUpperCase();
              // Allow only 3 letters + hyphen + 5 numbers format
              const regex = /^[A-Z]{0,3}-?\d{0,5}$/;
              if (value === '' || regex.test(value)) {
                setEditingData({ ...editingData, serialNumber: value });
              }
            }}
            size="small"
            placeholder="ABC-12345"
            style={{ fontSize: '13px' }}
            maxLength={9}
          />
        );
        }
        return (
          <span style={{ 
            fontSize: '12px', 
            color: '#262626',
            whiteSpace: 'nowrap',
            overflow: 'visible'
          }}>
            {text}
          </span>
        );
      }
    },
    {
      title: 'No. of Connectors',
      dataIndex: 'numberOfConnectors',
      key: 'numberOfConnectors',
      width: 120,
      sorter: (a, b) => {
        // Don't sort new charger rows
        if (a.isNew || b.isNew) return 0;
        return a.numberOfConnectors - b.numberOfConnectors;
      },
      sortDirections: ['ascend', 'descend'] as any[],
      render: (numberOfConnectors: number, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Input
              value={editingData.numberOfConnectors || numberOfConnectors}
              onChange={(e) => setEditingData({ ...editingData, numberOfConnectors: parseInt(e.target.value) || 0 })}
              size="small"
              type="number"
              placeholder="Count"
              style={{ fontSize: '13px' }}
            />
          );
        }
        return (
          <span style={{ fontSize: '12px', color: '#262626', fontWeight: '500' }}>
            {numberOfConnectors}
          </span>
        );
      }
    },
    {
      title: 'Live From',
      key: 'takeLiveDate',
      width: 150,
      render: (text: any, record: ChargerData) => {
        if (isLiveMode) {
          return (
            <span style={{ fontSize: '12px', color: '#262626' }}>
              {liveDate || 'N/A'}
            </span>
          );
        }
        return (
          <DatePicker
            value={takeLiveDates[record.key] ? dayjs(takeLiveDates[record.key]) : null}
            onChange={(date, dateString) => {
              setTakeLiveDates(prev => ({
                ...prev,
                [record.key]: dateString as string
              }));
            }}
            style={{ 
              width: '100%',
              fontSize: '12px'
            }}
            format="YYYY-MM-DD"
            placeholder="Select date"
            size="small"
            bordered={false}
          />
        );
      }
    },
    ...(isLiveMode ? [{
      title: 'Avg Energy Sold',
      key: 'avgEnergySold',
      width: 120,
      render: (text: any, record: ChargerData) => (
        <span style={{ fontSize: '12px', color: '#262626', fontWeight: '500' }}>
          {Math.floor(Math.random() * 100) + 50} kWh
        </span>
      )
    }] : [])
  ];

  const filteredData = data.filter(item =>
    item.make.toLowerCase().includes(searchText.toLowerCase()) ||
    item.model.toLowerCase().includes(searchText.toLowerCase()) ||
    item.type.toLowerCase().includes(searchText.toLowerCase())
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



      {/* Table */}
      <Table
        columns={columns}
        dataSource={filteredData}
        pagination={false}
        size="small"
        style={{ 
          borderRadius: 4,
          width: '100%'
        }}
        rowClassName={(record) =>
          record.isNew ? 'new-charger-row' : 'existing-charger-row'
        }
        className="charger-details-table"
        rowSelection={isLiveMode ? undefined : {
          selectedRowKeys,
          onChange: (selectedKeys) => {
            onSelectionChange?.(selectedKeys);
          },
          getCheckboxProps: (record) => ({
            disabled: record.isNew || false,
          }),
        }}
        components={{
          body: {
            row: (props: any) => (
              <tr {...props} style={{ height: '32px' }} />
            )
          }
        }}
      />

    </div>
  );
};

export default ChargerDetailsTable;
