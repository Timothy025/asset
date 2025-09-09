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
  ThunderboltOutlined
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
  ownedBy?: string;
  operatedBy?: string;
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
  const [editingData, setEditingData] = useState<Partial<ChargerData>>({});
  const [takeLiveDates, setTakeLiveDates] = useState<Record<string, string>>({});
  const [editingOwnedBy, setEditingOwnedBy] = useState<string>('');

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





  const columns: ColumnsType<ChargerData> = [
    {
      title: 'Operated by',
      dataIndex: 'operatedBy',
      key: 'operatedBy',
      width: 120,
      render: (text: string, record: ChargerData) => {
        if (editingOwnedBy === record.key) {
          return (
            <Select
              value={editingData.operatedBy || text || ''}
              onChange={(value) => setEditingData({ ...editingData, operatedBy: value })}
              style={{ width: '100%' }}
              size="small"
              placeholder="Select operator"
              onBlur={() => {
                // Save on blur
                if (editingData.operatedBy && editingData.operatedBy !== text) {
                  const newData = data.map(item => {
                    if (item.key === record.key) {
                      return { ...item, operatedBy: editingData.operatedBy };
                    }
                    return item;
                  });
                  onDataChange?.(newData);
                }
                setEditingOwnedBy('');
                setEditingData({});
              }}
              autoFocus
            >
              <Select.Option value="Company">Company</Select.Option>
              <Select.Option value="Client">Client</Select.Option>
            </Select>
          );
        }
        return (
          <div
            onClick={() => setEditingOwnedBy(record.key)}
            style={{ 
              fontSize: '12px', 
              color: '#262626',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: '4px',
              border: '1px solid transparent',
              minHeight: '24px',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            {text || 'Select operator'}
          </div>
        );
      }
    },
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
      render: (text: string, record: ChargerData) => (
        <span style={{ fontSize: '12px', color: '#262626' }}>
          {text}
        </span>
      )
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
      render: (text: string, record: ChargerData) => (
        <span style={{ fontSize: '12px', color: '#262626' }}>
          {text}
        </span>
      )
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
      render: (text: string, record: ChargerData) => (
        <span style={{ fontSize: '12px', color: '#262626' }}>
          {text}
        </span>
      )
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
      render: (text: string, record: ChargerData) => (
        <span style={{ fontSize: '12px' }}>{text}</span>
      )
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
      render: (text: number, record: ChargerData) => (
        <span style={{ fontSize: '12px', color: '#262626', fontWeight: '500' }}>
          {text} kW
        </span>
      )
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
      render: (text: string, record: ChargerData) => (
        <span style={{ 
          fontSize: '12px', 
          color: '#262626',
          whiteSpace: 'nowrap',
          overflow: 'visible'
        }}>
          {text}
        </span>
      )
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
      render: (numberOfConnectors: number, record: ChargerData) => (
        <span style={{ fontSize: '12px', color: '#262626', fontWeight: '500' }}>
          {numberOfConnectors}
        </span>
      )
    },
    {
      title: 'Owned By',
      dataIndex: 'ownedBy',
      key: 'ownedBy',
      width: 120,
      render: (text: string, record: ChargerData) => {
        if (editingOwnedBy === record.key) {
          return (
            <Select
              value={editingData.ownedBy || text || ''}
              onChange={(value) => setEditingData({ ...editingData, ownedBy: value })}
              style={{ width: '100%' }}
              size="small"
              placeholder="Select owner"
              onBlur={() => {
                // Save on blur
                if (editingData.ownedBy && editingData.ownedBy !== text) {
                  const newData = data.map(item => {
                    if (item.key === record.key) {
                      return { ...item, ownedBy: editingData.ownedBy };
                    }
                    return item;
                  });
                  onDataChange?.(newData);
                }
                setEditingOwnedBy('');
                setEditingData({});
              }}
              autoFocus
            >
              <Select.Option value="Company">Company</Select.Option>
              <Select.Option value="Customer">Customer</Select.Option>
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
            style={{ width: '100%' }}
            size="small"
            placeholder="Select owner"
            onBlur={() => {
              setEditingOwnedBy('');
              setEditingData({});
            }}
            autoFocus
          >
            <Select.Option value="Company">Company</Select.Option>
            <Select.Option value="Customer">Customer</Select.Option>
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
    item.type.toLowerCase().includes(searchText.toLowerCase()) ||
    (item.ownedBy && item.ownedBy.toLowerCase().includes(searchText.toLowerCase()))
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
