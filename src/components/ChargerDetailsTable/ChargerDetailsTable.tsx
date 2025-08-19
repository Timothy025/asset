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
  SortDescendingOutlined,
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#262626' }}>CPID</span>
          <SortAscendingOutlined style={{ fontSize: '10px', color: '#bfbfbf' }} />
        </div>
      ),
      dataIndex: 'cpid',
      key: 'cpid',
      width: 100,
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
          <span style={{ fontSize: '12px', color: '#262626', fontWeight: '500' }}>
            {text}
          </span>
        );
      }
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#262626' }}>Make</span>
          <SortAscendingOutlined style={{ fontSize: '10px', color: '#bfbfbf' }} />
        </div>
      ),
      dataIndex: 'make',
      key: 'make',
      width: 90,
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
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#262626' }}>Model</span>
          <SortAscendingOutlined style={{ fontSize: '10px', color: '#bfbfbf' }} />
        </div>
      ),
      dataIndex: 'model',
      key: 'model',
      width: 90,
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
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#262626' }}>Type</span>
          <SortAscendingOutlined style={{ fontSize: '10px', color: '#bfbfbf' }} />
        </div>
      ),
      dataIndex: 'type',
      key: 'type',
      width: 70,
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
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#262626' }}>Power (kW)</span>
          <SortAscendingOutlined style={{ fontSize: '10px', color: '#bfbfbf' }} />
        </div>
      ),
      dataIndex: 'power',
      key: 'power',
      width: 90,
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
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#262626' }}>Serial Number</span>
          <SortAscendingOutlined style={{ fontSize: '10px', color: '#bfbfbf' }} />
        </div>
      ),
      dataIndex: 'serialNumber',
      key: 'serialNumber',
      width: 130,
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Input
              value={editingData.serialNumber || text}
              onChange={(e) => setEditingData({ ...editingData, serialNumber: e.target.value })}
              size="small"
              placeholder="Serial Number"
              style={{ fontSize: '13px' }}
            />
          );
        }
        return (
          <span style={{ fontSize: '12px', color: '#595959', fontFamily: 'monospace' }}>
            {text}
          </span>
        );
      }
    },
    {
      title: (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#262626' }}>Connectors</span>
        </div>
      ),
      dataIndex: 'connectors',
      key: 'connectors',
      width: 90,
      render: (connectors: boolean, record: ChargerData) => {
        const connectorType = record.type === 'DC' ? 'css2' : 'type2';
        const connectorImage = `/connectors/${connectorType}.svg`;
        
        return (
          <Tooltip title={`${record.type} Connector - ${connectorType.toUpperCase()}`}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              padding: '4px',
              borderRadius: '6px',
              backgroundColor: connectors ? '#f6ffed' : '#fff2f0',
              border: `1px solid ${connectors ? '#b7eb8f' : '#ffccc7'}`
            }}>
              <img 
                src={connectorImage}
                alt={`${record.type} Connector`}
                style={{ 
                  width: '24px',
                  height: '24px',
                  opacity: connectors ? 1 : 0.5
                }} 
              />
            </div>
          </Tooltip>
        );
      }
    },
    {
      title: <span style={{ fontSize: '12px', fontWeight: '600', color: '#262626' }}>Actions</span>,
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
          fontSize: '13px',
          backgroundColor: '#fff',
          borderRadius: '8px',
          border: '1px solid #f0f0f0',
          marginLeft: '-12px',
          marginRight: '-48px',
          width: 'calc(100% + 60px)'
        }}
        rowClassName={(record) => 
          record.isNew ? 'new-charger-row' : 'existing-charger-row'
        }
        className="charger-details-table"
      />

    </div>
  );
};

export default ChargerDetailsTable;
