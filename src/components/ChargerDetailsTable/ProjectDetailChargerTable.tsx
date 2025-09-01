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
  SearchOutlined,
  ThunderboltOutlined,
  DeleteOutlined,
  SaveOutlined,
  EditOutlined,
  CloseOutlined,
  CheckOutlined,
  PlusOutlined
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

interface ProjectDetailChargerTableProps {
  data: ChargerData[];
  onDataChange?: (data: ChargerData[]) => void;
}

const ProjectDetailChargerTable: React.FC<ProjectDetailChargerTableProps> = ({
  data,
  onDataChange
}) => {
  const [searchText, setSearchText] = useState('');
  const [editingKey, setEditingKey] = useState<string>('');
  const [editingData, setEditingData] = useState<Partial<ChargerData>>({});

  const handleAddCharger = () => {
    const newCharger: ChargerData = {
      key: `new-${Date.now()}`,
      cpid: '',
      make: '',
      model: '',
      type: '',
      power: 0,
      serialNumber: '',
      numberOfConnectors: 0,
      isNew: true
    };
    onDataChange?.([...data, newCharger]);
    setEditingKey(newCharger.key);
    setEditingData(newCharger);
  };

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
    { value: 'add-charger', label: '+ Add Charger', disabled: true },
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
    message.success('Charger updated successfully');
  };

  const handleCancel = () => {
    setEditingKey('');
    setEditingData({});
  };

  const handleDelete = (key: string) => {
    const newData = data.filter(item => item.key !== key);
    onDataChange?.(newData);
    message.success('Charger removed successfully');
  };

  const isEditing = (record: ChargerData) => record.key === editingKey;

  const columns: ColumnsType<ChargerData> = [
    {
      title: 'CPID',
      dataIndex: 'cpid',
      key: 'cpid',
      width: 120,
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Select
              value={editingData.cpid || text}
              onChange={(value) => {
                if (value === 'add-charger') {
                  handleAddCharger();
                } else {
                  setEditingData({ ...editingData, cpid: value });
                }
              }}
              style={{ width: '100%', fontSize: '12px' }}
              size="small"
              placeholder="Select CPID"
              options={cpidOptions}
            />
          );
        }
        return <span style={{ fontSize: '12px' }}>{text}</span>;
      }
    },
    {
      title: 'Make',
      dataIndex: 'make',
      key: 'make',
      width: 100,
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Select
              value={editingData.make || text}
              onChange={(value) => setEditingData({ ...editingData, make: value })}
              style={{ width: '100%', fontSize: '12px' }}
              size="small"
              placeholder="Select Make"
              options={makeOptions}
            />
          );
        }
        return <span style={{ fontSize: '12px' }}>{text}</span>;
      }
    },
    {
      title: 'Model',
      dataIndex: 'model',
      key: 'model',
      width: 100,
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Select
              value={editingData.model || text}
              onChange={(value) => setEditingData({ ...editingData, model: value })}
              style={{ width: '100%', fontSize: '12px' }}
              size="small"
              placeholder="Select Model"
              options={modelOptions}
            />
          );
        }
        return <span style={{ fontSize: '12px' }}>{text}</span>;
      }
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 80,
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Select
              value={editingData.type || text}
              onChange={(value) => setEditingData({ ...editingData, type: value })}
              style={{ width: '100%', fontSize: '12px' }}
              size="small"
              placeholder="Select Type"
              options={typeOptions}
            />
          );
        }
        return <span style={{ fontSize: '12px' }}>{text}</span>;
      }
    },
    {
      title: 'Power',
      dataIndex: 'power',
      key: 'power',
      width: 80,
      render: (text: number, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Input
              value={editingData.power || text}
              onChange={(e) => setEditingData({ ...editingData, power: Number(e.target.value) })}
              style={{ width: '100%', fontSize: '12px' }}
              size="small"
              placeholder="Power"
              type="number"
            />
          );
        }
        return (
          <span style={{ fontSize: '12px' }}>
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
      render: (text: string, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Input
              value={editingData.serialNumber || text}
              onChange={(e) => {
                const value = e.target.value.toUpperCase();
                if (/^[A-Z]{0,3}-?\d{0,5}$/.test(value)) {
                  setEditingData({ ...editingData, serialNumber: value });
                }
              }}
              style={{ width: '100%', fontSize: '12px' }}
              size="small"
              placeholder="ABC-12345"
              maxLength={9}
            />
          );
        }
        return <span style={{ fontSize: '12px', whiteSpace: 'nowrap' }}>{text}</span>;
      }
    },
    {
      title: 'Connectors',
      dataIndex: 'numberOfConnectors',
      key: 'numberOfConnectors',
      width: 100,
      render: (text: number, record: ChargerData) => {
        if (isEditing(record)) {
          return (
            <Input
              value={editingData.numberOfConnectors || text}
              onChange={(e) => setEditingData({ ...editingData, numberOfConnectors: Number(e.target.value) })}
              style={{ width: '100%', fontSize: '12px' }}
              size="small"
              placeholder="Count"
              type="number"
            />
          );
        }
        return <span style={{ fontSize: '12px' }}>{text}</span>;
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_, record: ChargerData) => {
        const editable = isEditing(record);
        return editable ? (
          <Space size="small">
            <Tooltip title="Save">
              <Button
                type="text"
                icon={<CheckOutlined style={{ fontSize: '12px', color: '#52c41a' }} />}
                onClick={() => handleSave(record.key)}
                size="small"
                style={{ padding: '2px 4px' }}
              />
            </Tooltip>
            <Tooltip title="Cancel">
              <Button
                type="text"
                icon={<CloseOutlined style={{ fontSize: '12px', color: '#ff4d4f' }} />}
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
                icon={<EditOutlined style={{ fontSize: '12px', color: '#1890ff' }} />}
                onClick={() => {
                  setEditingKey(record.key);
                  setEditingData(record);
                }}
                size="small"
                style={{ padding: '2px 4px' }}
              />
            </Tooltip>
            <Tooltip title="Unassign">
              <Button
                type="text"
                onClick={() => handleDelete(record.key)}
                size="small"
                style={{ 
                  padding: '2px 4px',
                  color: '#ff4d4f',
                  fontSize: '11px',
                  border: 'none',
                  backgroundColor: 'transparent'
                }}
              >
                Unassign
              </Button>
            </Tooltip>
          </Space>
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

      {/* Add Charger Button */}
      <div style={{ 
        marginBottom: '0px',
        marginTop: '-8px',
        display: 'flex',
        justifyContent: 'flex-end'
      }}>
        <Button
          type="text"
          icon={<PlusOutlined />}
          onClick={handleAddCharger}
          style={{
            fontSize: '12px',
            padding: '4px 8px',
            height: 'auto',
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

export default ProjectDetailChargerTable;
