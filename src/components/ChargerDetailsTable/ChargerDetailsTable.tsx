import React, { useState } from 'react';
import { 
  Table, 
  Button, 
  Input, 
  Select, 
  Space, 
  Tag,
  Tooltip,
  message
} from 'antd';
import './ChargerDetailsTable.css';
import {
  PlusOutlined,
  SearchOutlined,
  ThunderboltOutlined,
  DeleteOutlined,
  SaveOutlined,
  EditOutlined,
  CloseOutlined,
  CheckOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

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
}

const ChargerDetailsTable: React.FC<ChargerDetailsTableProps> = ({
  data,
  onDataChange
}) => {
  const [searchText, setSearchText] = useState('');
  const [editingKey, setEditingKey] = useState<string>('');
  const [editingData, setEditingData] = useState<Partial<ChargerData>>({});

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

  const handleAddCharger = () => {
    const newCharger: ChargerData = {
      key: `new-${Date.now()}`,
      cpid: 'Ned-AC',
      make: 'ABB',
      model: 'Tera 7',
      type: 'AC',
      power: 120,
      serialNumber: 'ASD-02321',
      numberOfConnectors: 2,
      isNew: true
    };

    const newData = [...data, newCharger];
    onDataChange?.(newData);
    setEditingKey(newCharger.key);
    setEditingData(newCharger);
  };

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
      title: 'Actions',
      key: 'actions',
      width: 120,
      fixed: 'right' as const,
      render: (_, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Space size="small">
              <Button
                type="primary"
                icon={<CheckOutlined />}
                onClick={() => handleSave(record.key)}
                size="small"
                style={{
                  backgroundColor: '#52c41a',
                  borderColor: '#52c41a',
                  borderRadius: '6px',
                  fontSize: '11px',
                  height: '28px',
                  padding: '0 8px'
                }}
              />
              <Button
                type="default"
                icon={<CloseOutlined />}
                onClick={handleCancel}
                size="small"
                style={{
                  borderRadius: '6px',
                  fontSize: '11px',
                  height: '28px',
                  padding: '0 8px'
                }}
              />
            </Space>
          );
        }
        return (
          <Button
            type="link"
            onClick={() => handleUnassign(record.key)}
            size="small"
            style={{
              color: '#E23151',
              fontSize: '12px',
              padding: '0',
              height: 'auto',
              border: 'none',
              textDecoration: 'underline'
            }}
          >
            Unassign
          </Button>
        );
      }
    }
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
      {/* Controls */}
      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '12px',
        padding: '0'
      }}>
        <Button
          type="text"
          icon={<PlusOutlined />}
          onClick={handleAddCharger}
          size="small"
          style={{
            color: '#E23151',
            fontSize: '12px',
            height: '20px',
            padding: '0 8px',
            margin: '-4px'
          }}
        >
          Add Charger
        </Button>
      </div>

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
