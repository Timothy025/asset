import React, { useMemo, useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Breadcrumb, Card, Descriptions, DatePicker, Select, Table, Tag, Typography, Button, Modal, Form, Input, Space, Popconfirm, message } from 'antd';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import dayjs from 'dayjs';
import { inventoryStore } from '../../utils/inventoryStore';

const { Title } = Typography;

interface WorkOrder {
  id: string;
  workOrderId: string;
  type: 'Maintenance' | 'Preventive' | 'Replacement';
  date: string;
  technician: string;
  description: string;
  status: 'Completed' | 'In Progress' | 'Scheduled' | 'Cancelled';
  cpid?: string;
}

interface LifecycleEvent {
  type: 'Installed' | 'Uninstalled' | 'Serviced' | 'Moved to Inventory';
  timestamp: string;
  cpid?: string;
  title?: string;
  description?: string;
}

const ClientOperatedSerial: React.FC = () => {
  const { serialNumber } = useParams<{ serialNumber: string }>();
  const originalSerialNumber = useMemo(() => {
    return inventoryStore.getOriginalSN(serialNumber || '');
  }, [serialNumber]);

  // Minimal mock data (replace when API is wired)
  const clientName = 'Acme Logistics Pvt Ltd';
  const operatedBy = 'Client';
  const amcDate = '2026-01-15';
  const chargerCondition = 'Good';
  const soldBy = 'R-One Energy Systems';
  const cpid = 'CPID001';

  const [lifecycleRange, setLifecycleRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [lifecycleType, setLifecycleType] = useState<string>('All Activities');
  const [chartDateRange, setChartDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [isAssignSpareModalOpen, setIsAssignSpareModalOpen] = useState(false);
  const [isUnassignSpareModalOpen, setIsUnassignSpareModalOpen] = useState(false);
  const [selectedSpareForUnassign, setSelectedSpareForUnassign] = useState<any>(null);
  const [assignSpareForm] = Form.useForm();
  const [unassignSpareForm] = Form.useForm();
  const watchedUnassignSpareLocation = Form.useWatch('spareLocation', unassignSpareForm);

  const [customFields, setCustomFields] = useState<any[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('masterDataCustomFields');
    if (stored) {
      try {
        setCustomFields(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse custom fields', e);
      }
    }
  }, []);

  const serialCustomFields = useMemo(() => {
    return customFields.filter(f => f.category === 'charging-stations' || f.category === 'charger-details');
  }, [customFields]);

  const workOrders: WorkOrder[] = [
    { id: 'w1', workOrderId: 'WO-10231', type: 'Preventive', date: '2024-07-10', technician: 'Anand M', description: 'Quarterly PM', status: 'Completed', cpid },
    { id: 'w2', workOrderId: 'WO-10295', type: 'Maintenance', date: '2024-09-02', technician: 'Priya K', description: 'Replaced connector lock', status: 'Completed', cpid }
  ];

  const staticLifecycleEvents: LifecycleEvent[] = [
    { type: 'Installed', timestamp: '2023-06-12', cpid, title: 'Charger installed' },
    { type: 'Serviced', timestamp: '2024-07-10', cpid, title: 'Quarterly service completed' },
    { type: 'Uninstalled', timestamp: '2025-01-05', cpid, title: 'Moved to new site', description: 'Relocated as per client request' }
  ];

  const lifecycleEvents = useMemo(() => {
    const customEvents = inventoryStore.getLifecycleEvents(originalSerialNumber);
    const parsedCustom = customEvents.map(e => ({
      type: e.type as any,
      timestamp: e.timestamp,
      cpid: e.cpid || cpid,
      title: e.title,
      description: e.description
    }));
    return [...parsedCustom, ...staticLifecycleEvents];
  }, [originalSerialNumber, cpid]);

  // Mock spare parts data
  const sparePartsData = [
    {
      key: '1',
      partId: 'SP001',
      name: 'DC Connector Type 2',
      quantity: 2,
      assignmentDate: '2024-01-15',
      status: 'Installed'
    },
    {
      key: '2',
      partId: 'SP002',
      name: 'Power Module 250kW',
      quantity: 1,
      assignmentDate: '2024-01-10',
      status: 'Installed'
    },
    {
      key: '3',
      partId: 'SP003',
      name: 'Cooling System Fan',
      quantity: 3,
      assignmentDate: '2024-01-12',
      status: 'Installed'
    }
  ];

  // Available spares for assignment with rich details
  const availableSpares = [
    { partNumber: 'SP001-01', partName: 'DC Connector Type 2', category: 'Connectors', partner: 'ABB Ltd', currentStock: 15, location: 'A-12-3', batch: 'B-2024-01' },
    { partNumber: 'SP002-01', partName: 'AC Wallbox Controller', category: 'Controllers', partner: 'Siemens', currentStock: 8, location: 'B-03-7', batch: 'B-2024-02' },
    { partNumber: 'SP003-01', partName: 'Power Module 50kW', category: 'Power Modules', partner: 'Delta', currentStock: 4, location: 'C-09-2', batch: 'B-2024-03' },
    { partNumber: 'SP004-01', partName: 'Communication Board', category: 'Communication', partner: 'Phoenix Contact', currentStock: 6, location: 'D-05-1', batch: 'B-2024-04' },
    { partNumber: 'SP005-01', partName: 'Display Screen 7"', category: 'Display Components', partner: 'TechCorp', currentStock: 9, location: 'E-08-4', batch: 'B-2024-05' }
  ];

  const handleAssignSpare = () => {
    setIsAssignSpareModalOpen(true);
  };

  const handleAssignSpareSubmit = (values: any) => {
    console.log('Assign spare part:', values);
    message.success('Spare part assigned successfully');
    setIsAssignSpareModalOpen(false);
    assignSpareForm.resetFields();
  };

  const handleUnassignSpare = (partId: string) => {
    const record = sparePartsData.find(spare => spare.partId === partId);
    if (record) {
      setSelectedSpareForUnassign(record);
      setIsUnassignSpareModalOpen(true);
      // Pre-populate form with existing data
      unassignSpareForm.setFieldsValue({
        partNumber: record.partId,
        currentLocation: record.name || 'Current Location',
        unassignmentReason: ''
      });
    }
  };

  const handleUnassignSpareSubmit = (values: any) => {
    console.log('Unassign spare:', values);
    message.success('Spare part unassigned successfully!');
    setIsUnassignSpareModalOpen(false);
    unassignSpareForm.resetFields();
    setSelectedSpareForUnassign(null);
  };

  // Mock chart data for serial number performance
  const chartData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();

    return months.map((month, index) => ({
      month,
      uptime: Math.floor(Math.random() * 20) + 80, // 80-100% uptime
      sessions: Math.floor(Math.random() * 50) + 20, // 20-70 sessions
      energy: Math.floor(Math.random() * 1000) + 500, // 500-1500 kWh
      year: currentYear
    }));
  }, []);

  const filteredChartData = useMemo(() => {
    if (!chartDateRange) return chartData;

    return chartData.filter(item => {
      const itemDate = dayjs(`${item.year}-${chartData.indexOf(item) + 1}-01`);
      return itemDate.isAfter(chartDateRange[0].startOf('month')) &&
        itemDate.isBefore(chartDateRange[1].endOf('month'));
    });
  }, [chartData, chartDateRange]);

  const chartConfig = {
    data: filteredChartData,
    margin: { top: 20, right: 30, left: 20, bottom: 5 },
    layout: 'horizontal' as const,
  };

  const filteredLifecycle = useMemo(() => {
    return lifecycleEvents
      .filter(e => lifecycleType === 'All Activities' || e.type === (lifecycleType as any))
      .filter(e => {
        if (!lifecycleRange) return true;
        const d = dayjs(e.timestamp);
        return (!lifecycleRange[0] || d.isAfter(lifecycleRange[0].startOf('day') as any)) &&
          (!lifecycleRange[1] || d.isBefore(lifecycleRange[1].endOf('day') as any));
      })
      .sort((a, b) => dayjs(b.timestamp).valueOf() - dayjs(a.timestamp).valueOf());
  }, [lifecycleEvents, lifecycleRange, lifecycleType]);

  const colorFor = (type: string) => {
    if (type === 'Installed') return '#52c41a';
    if (type === 'Serviced') return '#1890ff';
    if (type === 'Uninstalled' || type === 'Moved to Inventory') return '#f5222d';
    return '#999';
  };

  return (
    <div style={{ padding: 16 }}>
      <div className="page-header" style={{ marginBottom: 16 }}>
        <Breadcrumb items={[{ title: 'Clients' }, { title: clientName }, { title: `Serial ${serialNumber}` }]} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          <Title level={2} style={{ margin: 0 }}>Serial Number {serialNumber}</Title>
        </div>
      </div>

      {/* Date Picker and Chart Section */}
      <Card title="Performance Analytics" size="small" style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <DatePicker.RangePicker
            value={chartDateRange as any}
            onChange={(dates) => setChartDateRange(dates as any)}
            allowEmpty={[true, true]}
            placeholder={['Start Date', 'End Date']}
            style={{ width: 300 }}
          />
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={filteredChartData}
            layout="horizontal"
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              type="number"
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
            />
            <YAxis
              type="category"
              dataKey="month"
              width={60}
            />
            <Tooltip
              formatter={(value: number) => [`${value}%`, 'Uptime']}
              labelFormatter={(label) => `Month: ${label}`}
            />
            <Bar
              dataKey="uptime"
              fill="#1890ff"
              radius={[0, 4, 4, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card title="General Information" size="small" style={{ marginBottom: 16 }}>
        <Descriptions column={2} size="small" labelStyle={{ fontSize: 12, color: '#8c8c8c' }} contentStyle={{ fontSize: 12, fontWeight: 500, color: '#262626' }}>
          <Descriptions.Item label="Client Name">{clientName}</Descriptions.Item>
          <Descriptions.Item label="Operated By">{operatedBy}</Descriptions.Item>
          <Descriptions.Item label="AMC Date">{dayjs(amcDate).format('D MMM YYYY')}</Descriptions.Item>
          <Descriptions.Item label="Charger Condition">{chargerCondition}</Descriptions.Item>
          <Descriptions.Item label="Sold By">{soldBy}</Descriptions.Item>
          <Descriptions.Item label="Voltage Rating">500V DC</Descriptions.Item>
          <Descriptions.Item label="Current Rating">300A</Descriptions.Item>
          <Descriptions.Item label="CPID">{cpid}</Descriptions.Item>
          {serialCustomFields.map(field => (
            <Descriptions.Item key={field.id} label={field.title}>
              {field.value || '-'}
            </Descriptions.Item>
          ))}
        </Descriptions>
      </Card>

      <Card title="Work and Services" size="small" style={{ marginBottom: 16 }}>
        <Table
          columns={[
            {
              title: 'Serial Number', key: 'serialNumber', width: 160,
              render: () => (
                <Typography.Link
                  href={`/client-operated/${originalSerialNumber}`}
                  style={{ padding: 0, height: 'auto', color: '#E23151', fontFamily: 'IBM Plex Mono' }}
                >
                  {originalSerialNumber}
                </Typography.Link>
              )
            },
            {
              title: 'Work Order ID', dataIndex: 'workOrderId', key: 'workOrderId', width: 140,
              render: (text: string) => <span style={{ fontWeight: 500, color: '#E23151' }}>{text}</span>
            },
            {
              title: 'Type', dataIndex: 'type', key: 'type', width: 120,
              filters: [{ text: 'Maintenance', value: 'Maintenance' }, { text: 'Preventive', value: 'Preventive' }, { text: 'Replacement', value: 'Replacement' }],
              onFilter: (v: any, r: WorkOrder) => r.type === v,
              render: (t: WorkOrder['type']) => <Tag color={t === 'Maintenance' ? 'blue' : t === 'Preventive' ? 'purple' : 'orange'}>{t}</Tag>
            },
            { title: 'Date', dataIndex: 'date', key: 'date', width: 120, render: (d: string) => dayjs(d).format('D MMM YYYY') },
            { title: 'Technician', dataIndex: 'technician', key: 'technician', width: 150 },
            { title: 'Description', dataIndex: 'description', key: 'description', ellipsis: true },
            {
              title: 'Status', dataIndex: 'status', key: 'status', width: 120,
              filters: [{ text: 'Completed', value: 'Completed' }, { text: 'In Progress', value: 'In Progress' }, { text: 'Scheduled', value: 'Scheduled' }, { text: 'Cancelled', value: 'Cancelled' }],
              onFilter: (v: any, r: WorkOrder) => r.status === v,
              render: (s: WorkOrder['status']) => <Tag color={s === 'Completed' ? 'green' : s === 'In Progress' ? 'blue' : s === 'Scheduled' ? 'orange' : 'red'}>{s}</Tag>
            }
          ]}
          dataSource={workOrders}
          rowKey="id"
          size="small"
          pagination={{ pageSize: 10, showSizeChanger: true, showQuickJumper: true }}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      <Card title="Spare Parts" size="small" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
          <Button
            type="primary"
            icon={<FontAwesomeIcon icon={faPlus} />}
            onClick={handleAssignSpare}
            style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
          >
            Assign Spare Part
          </Button>
        </div>
        <Table
          columns={[
            {
              title: 'Part ID',
              dataIndex: 'partId',
              key: 'partId',
            },
            {
              title: 'Name',
              dataIndex: 'name',
              key: 'name',
            },
            {
              title: 'Quantity',
              dataIndex: 'quantity',
              key: 'quantity',
            },
            {
              title: 'Assignment Date',
              dataIndex: 'assignmentDate',
              key: 'assignmentDate',
            },
            {
              title: 'Status',
              dataIndex: 'status',
              key: 'status',
              render: (status: string) => (
                <Tag color={status === 'Installed' ? 'green' : 'blue'}>
                  {status}
                </Tag>
              ),
            },
            {
              title: 'Actions',
              key: 'actions',
              render: (record: any) => (
                <Space>
                  <Button
                    type="link"
                    size="small"
                    danger
                    onClick={() => handleUnassignSpare(record.partId)}
                  >
                    Unassign
                  </Button>
                </Space>
              ),
            },
          ]}
          dataSource={sparePartsData}
          rowKey="key"
          size="small"
          pagination={{ pageSize: 10, showSizeChanger: true, showQuickJumper: true }}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      <Card title="Charger Lifecycle" size="small">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
          <DatePicker.RangePicker value={lifecycleRange as any} onChange={(v) => setLifecycleRange(v as any)} allowEmpty={[true, true]} />
          <Select
            value={lifecycleType}
            style={{ width: 180 }}
            onChange={setLifecycleType}
            options={[
              { value: 'All Activities', label: 'All Activities' },
              { value: 'Installed', label: 'Installed' },
              { value: 'Uninstalled', label: 'Uninstalled' },
              { value: 'Serviced', label: 'Serviced' },
              { value: 'Moved to Inventory', label: 'Moved to Inventory' }
            ]}
          />
        </div>

        <div>
          {filteredLifecycle.map((e, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: colorFor(e.type), display: 'inline-block', marginTop: 6 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700 }}>{e.title || e.type}</div>
                {e.description && <div style={{ color: '#555', marginTop: 4 }}>{e.description}</div>}
                <div style={{ color: '#777', marginTop: 6, fontSize: 12 }}>Serial {serialNumber}{e.cpid ? ` (CPID: ${e.cpid})` : ''}</div>
              </div>
              <div style={{ color: '#999', fontSize: 12, whiteSpace: 'nowrap' }}>{dayjs(e.timestamp).format('D MMM YYYY')}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Assign Spare Part Modal */}
      <Modal
        title="Assign Spare Part"
        open={isAssignSpareModalOpen}
        onCancel={() => {
          setIsAssignSpareModalOpen(false);
          assignSpareForm.resetFields();
        }}
        footer={null}
        width={600}
        destroyOnHidden
      >
        <Form
          form={assignSpareForm}
          layout="vertical"
          onFinish={handleAssignSpareSubmit}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="selectedPartNumbers"
            label="Part Number(s)"
            rules={[{ required: true, message: 'Please select at least one part number' }]}
          >
            <Select
              mode="multiple"
              placeholder="Search and select part numbers from spare inventory"
              showSearch
              optionFilterProp="label"
              maxTagCount="responsive"
              options={availableSpares.map(s => ({ value: s.partNumber, label: s.partNumber }))}
              optionRender={(option) => {
                const spare = availableSpares.find(s => s.partNumber === option.data.value)
                if (!spare) return option.label
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.3 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 600, color: '#E23151' }}>{spare.partNumber}</span>
                      <span style={{ fontSize: 12, color: '#666' }}>Stock: {spare.currentStock}</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#333' }}>{spare.partName}</div>
                    <div style={{ fontSize: 11, color: '#777' }}>
                      {spare.category} • {spare.partner} • Loc {spare.location} • Batch {spare.batch}
                    </div>
                  </div>
                )
              }}
            />
          </Form.Item>

          <Form.Item
            name="reason"
            label="Assignment Reason (Optional)"
          >
            <Input.TextArea
              placeholder="Enter reason for assignment"
              rows={3}
            />
          </Form.Item>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button onClick={() => {
              setIsAssignSpareModalOpen(false);
              assignSpareForm.resetFields();
            }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151'
              }}
            >
              Assign Parts
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Unassign Spare Modal */}
      <Modal
        title="Unassign Spare Part"
        open={isUnassignSpareModalOpen}
        onCancel={() => {
          setIsUnassignSpareModalOpen(false);
          unassignSpareForm.resetFields();
          setSelectedSpareForUnassign(null);
        }}
        footer={null}
        width={600}
        destroyOnHidden
      >
        <Form
          form={unassignSpareForm}
          layout="vertical"
          onFinish={handleUnassignSpareSubmit}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="partNumber"
            label="Part Number"
            rules={[{ required: true, message: 'Part number is required' }]}
          >
            <Input disabled placeholder={selectedSpareForUnassign?.partId} />
          </Form.Item>

          <Form.Item
            name="chargerCondition"
            label="Spare Condition"
            rules={[{ required: true, message: 'Please select spare condition' }]}
            initialValue="operational"
          >
            <Select
              placeholder="Select spare condition"
              options={[
                { value: 'operational', label: 'Operational' },
                { value: 'damaged', label: 'Damaged' }
              ]}
            />
          </Form.Item>

          <Form.Item
            name="spareLocation"
            label="Spare Location"
            rules={[{ required: true, message: 'Please select spare location' }]}
            initialValue="spare_inventory"
          >
            <Select
              placeholder="Select spare location"
              options={[
                { value: 'spare_inventory', label: 'Spare Inventory' },
                { value: 'archive', label: 'Archive' }
              ]}
            />
          </Form.Item>

          {watchedUnassignSpareLocation && (
            <Form.Item
              name="warehouseLocation"
              label="Warehouse Location"
              rules={[{ required: true, message: 'Please select warehouse location' }]}
            >
              <Select
                placeholder="Select warehouse location"
                options={[
                  { value: 'main', label: 'Main Warehouse' },
                  { value: 'service', label: 'Service Center' },
                  { value: 'a12', label: 'Warehouse A - Shelf 12' },
                  { value: 'b05', label: 'Warehouse B - Shelf 5' },
                  { value: 'c03', label: 'Warehouse C - Shelf 3' }
                ]}
                showSearch
                filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
              />
            </Form.Item>
          )}

          <Form.Item
            name="unassignmentReason"
            label="Unassignment Reason (Optional)"
          >
            <Input.TextArea
              placeholder="Enter reason for unassignment"
              rows={3}
            />
          </Form.Item>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button onClick={() => {
              setIsUnassignSpareModalOpen(false);
              unassignSpareForm.resetFields();
              setSelectedSpareForUnassign(null);
            }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151'
              }}
            >
              Unassign Part
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default ClientOperatedSerial;


