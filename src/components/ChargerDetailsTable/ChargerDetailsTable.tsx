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
import { 
  PlusOutlined, 
  SearchOutlined,
  ThunderboltOutlined,
  DeleteOutlined,
  SaveOutlined,
  SortAscendingOutlined,
  SortDescendingOutlined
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
  connectors: boolean;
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
      serialNumber: 'ASD-0232D',
      connectors: true,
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
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '600' }}>
          CPID
          <SortAscendingOutlined style={{ fontSize: '10px', color: '#d9d9d9' }} />
        </div>
      ),
      dataIndex: 'cpid',
      key: 'cpid',
      width: 90,
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Select
              value={editingData.cpid || text}
              onChange={(value) => setEditingData({ ...editingData, cpid: value })}
              style={{ width: '100%', fontSize: '13px' }}
              size="small"
            >
              {cpidOptions.map(option => (
                <Select.Option key={option.value} value={option.value}>
                  {option.label}
                </Select.Option>
              ))}
            </Select>
          );
        }
        return <span style={{ fontSize: '13px' }}>{text}</span>;
      }
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '600' }}>
          Make
          <SortAscendingOutlined style={{ fontSize: '10px', color: '#d9d9d9' }} />
        </div>
      ),
      dataIndex: 'make',
      key: 'make',
      width: 80,
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Select
              value={editingData.make || text}
              onChange={(value) => setEditingData({ ...editingData, make: value })}
              style={{ width: '100%', fontSize: '13px' }}
              size="small"
            >
              {makeOptions.map(option => (
                <Select.Option key={option.value} value={option.value}>
                  {option.label}
                </Select.Option>
              ))}
            </Select>
          );
        }
        return <span style={{ fontSize: '13px' }}>{text}</span>;
      }
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '600' }}>
          Model
          <SortAscendingOutlined style={{ fontSize: '10px', color: '#d9d9d9' }} />
        </div>
      ),
      dataIndex: 'model',
      key: 'model',
      width: 80,
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Select
              value={editingData.model || text}
              onChange={(value) => setEditingData({ ...editingData, model: value })}
              style={{ width: '100%', fontSize: '13px' }}
              size="small"
            >
              {modelOptions.map(option => (
                <Select.Option key={option.value} value={option.value}>
                  {option.label}
                </Select.Option>
              ))}
            </Select>
          );
        }
        return <span style={{ fontSize: '13px' }}>{text}</span>;
      }
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '600' }}>
          Type
          <SortAscendingOutlined style={{ fontSize: '10px', color: '#d9d9d9' }} />
        </div>
      ),
      dataIndex: 'type',
      key: 'type',
      width: 60,
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Select
              value={editingData.type || text}
              onChange={(value) => setEditingData({ ...editingData, type: value })}
              style={{ width: '100%', fontSize: '13px' }}
              size="small"
            >
              {typeOptions.map(option => (
                <Select.Option key={option.value} value={option.value}>
                  {option.label}
                </Select.Option>
              ))}
            </Select>
          );
        }
        return <span style={{ fontSize: '13px' }}>{text}</span>;
      }
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '600' }}>
          Power (kW)
          <SortAscendingOutlined style={{ fontSize: '10px', color: '#d9d9d9' }} />
        </div>
      ),
      dataIndex: 'power',
      key: 'power',
      width: 80,
      render: (text: number, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Input
              value={editingData.power || text}
              onChange={(e) => setEditingData({ ...editingData, power: parseInt(e.target.value) || 0 })}
              size="small"
              type="number"
              style={{ fontSize: '13px' }}
            />
          );
        }
        return <span style={{ fontSize: '13px' }}>{text}</span>;
      }
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '600' }}>
          Serial Number
          <SortAscendingOutlined style={{ fontSize: '10px', color: '#d9d9d9' }} />
        </div>
      ),
      dataIndex: 'serialNumber',
      key: 'serialNumber',
      width: 120,
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Input
              value={editingData.serialNumber || text}
              onChange={(e) => setEditingData({ ...editingData, serialNumber: e.target.value })}
              size="small"
              style={{ fontSize: '13px' }}
            />
          );
        }
        return <span style={{ fontSize: '13px' }}>{text}</span>;
      }
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '600' }}>
          Connectors
          <SortAscendingOutlined style={{ fontSize: '10px', color: '#d9d9d9' }} />
        </div>
      ),
      dataIndex: 'connectors',
      key: 'connectors',
      width: 80,
      render: (connectors: boolean, record: ChargerData) => {
        const connectorType = record.type === 'DC' ? 'css2' : 'type2';
        const connectorImage = `/connectors/${connectorType}.svg`;
        
        return (
          <Tooltip title={`${record.type} Connector - ${connectorType.toUpperCase()}`}>
            <img 
              src={connectorImage}
              alt={`${record.type} Connector`}
              style={{ 
                width: '22px',
                height: '22px',
                opacity: connectors ? 1 : 0.3
              }} 
            />
          </Tooltip>
        );
      }
    },
    {
      title: <span style={{ fontSize: '12px', fontWeight: '600' }}>Actions</span>,
      key: 'actions',
      width: 100,
      render: (_, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Space size="small">
              <Button
                type="text"
                icon={<SaveOutlined />}
                onClick={() => handleSave(record.key)}
                size="small"
                style={{ color: '#52c41a', fontSize: '11px' }}
              />
              {record.isNew && (
                <Button
                  type="text"
                  icon={<DeleteOutlined />}
                  onClick={handleCancel}
                  size="small"
                  style={{ color: '#ff4d4f', fontSize: '11px' }}
                />
              )}
            </Space>
          );
        }
        return (
          <Button
            type="text"
            onClick={() => handleUnassign(record.key)}
            size="small"
            style={{ 
              color: '#E23151',
              border: '1px solid #E23151',
              borderRadius: '4px',
              fontSize: '10px',
              padding: '2px 8px',
              height: '24px'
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
    item.type.toLowerCase().includes(searchText.toLowerCase()) ||
    item.serialNumber.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <div style={{ width: '100%' }}>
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
          type="default"
          icon={<PlusOutlined />}
          onClick={handleAddCharger}
          size="small"
          style={{
            borderColor: '#E23151',
            color: '#E23151',
            borderRadius: '4px',
            fontSize: '12px',
            height: '28px',
            padding: '0 12px'
          }}
        >
          Add Charger
        </Button>
        <Search
          placeholder="Search for OEM, Model, Type, Power"
          allowClear
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ width: 250 }}
          size="small"
          suffix={<SearchOutlined style={{ fontSize: '12px' }} />}
        />
      </div>

      {/* Table */}
      <Table
        columns={columns}
        dataSource={filteredData}
        pagination={false}
        size="small"
        scroll={{ x: 690 }}
        style={{
          backgroundColor: '#fff',
          borderRadius: '8px',
          border: '1px solid #f0f0f0',
          fontSize: '13px',
          marginLeft: '-12px',
          width: 'calc(100% + 24px)'
        }}
        className="charger-table"
      />
    </div>
  );
};

export default ChargerDetailsTable;
