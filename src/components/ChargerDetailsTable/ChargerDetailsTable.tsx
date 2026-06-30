import React, { useState } from 'react';
import { 
  Table,
  DatePicker,
  Checkbox,
  Button
} from 'antd';
import './ChargerDetailsTable.css';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

export interface ChargerData {
  includePM?: boolean;
  key: string;
  cpid: string;
  make: string;
  model: string;
  type: string;
  power: number;
  serialNumber: string;
  numberOfConnectors: number;
  operatedBy?: string;
  isNew?: boolean;
  requestStatus?: 'requested' | 'approved' | 'not-requested';
}

interface ChargerDetailsTableProps {
  showPreventiveMaintenance?: boolean;
  data: ChargerData[];
  onDataChange?: (data: ChargerData[]) => void;
  selectedRowKeys?: React.Key[];
  onSelectionChange?: (selectedKeys: React.Key[]) => void;
  isLiveMode?: boolean;
  hideRowSelection?: boolean;
  columnMode?: 'default' | 'completion';
  liveDates?: Record<string, string>;
  onLiveDatesChange?: (liveDates: Record<string, string>) => void;
  liveDate?: string;
}

const ChargerDetailsTable: React.FC<ChargerDetailsTableProps> = ({
  data,
  onDataChange,
  selectedRowKeys = [],
  onSelectionChange,
  isLiveMode = false,
  hideRowSelection = false,
  columnMode = 'default',
  showPreventiveMaintenance = false,
  liveDates,
  onLiveDatesChange,
  liveDate
}) => {
  const [searchText] = useState('');
  const [internalTakeLiveDates, setInternalTakeLiveDates] = useState<Record<string, string>>({});
  const takeLiveDates = liveDates ?? internalTakeLiveDates;

  const setTakeLiveDates = (updater: React.SetStateAction<Record<string, string>>) => {
    const nextValue =
      typeof updater === 'function'
        ? (updater as (prevState: Record<string, string>) => Record<string, string>)(takeLiveDates)
        : updater;

    if (liveDates === undefined) {
      setInternalTakeLiveDates(nextValue);
    }
    onLiveDatesChange?.(nextValue);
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
  //
  // const cpidOptions = [
  //   { value: 'NED-30012', label: 'NED-30012' },
  //   { value: 'Ned-AC', label: 'Ned-AC' }
  // ];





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
        <a
          href={`/serial-numbers/${text}`}
          style={{
            fontSize: '12px',
            color: '#E23151',
            whiteSpace: 'nowrap',
            overflow: 'visible',
            textDecoration: 'none',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
          onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
        >
          {text}
        </a>
      )
    },
    {
      title: 'No. of Connectors',
      dataIndex: 'numberOfConnectors',
      key: 'numberOfConnectors',
      width: 80,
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
    
    ...(showPreventiveMaintenance ? [{
      title: 'Include PM',
      key: 'includePM',
      width: 100,
      render: (text: any, record: ChargerData) => (
        <Button
          size="small"
          type="link"
          style={{ color: '#E23151' }}
          onClick={() => {
            if (onDataChange) {
              const newData = data.map(item => 
                item.key === record.key ? { ...item, includePM: !item.includePM } : item
              );
              onDataChange(newData);
            }
          }}
        >
          {record.includePM ? 'Exclude' : 'Include'}
        </Button>
      )
    }] : []),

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

  const displayedColumns =
    columnMode === 'completion'
      ? columns.filter((column) => ['cpid', 'serialNumber', 'takeLiveDate'].includes(String(column.key)))
      : columns;

  return (
    <div style={{
      width: '100%',
      margin: '0',
      padding: '0'
    }}>



      {/* Table */}
      <Table
        columns={displayedColumns}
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
        rowSelection={isLiveMode || hideRowSelection ? undefined : {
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
