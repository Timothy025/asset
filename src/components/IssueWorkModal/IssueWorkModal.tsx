import React, { useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  Space,
  Typography,
  Divider,
  message,
  Row,
  Col
} from 'antd';
import dayjs from 'dayjs';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash, faCalendar, faPlus } from '@fortawesome/free-solid-svg-icons';
import './IssueWorkModal.css';

const { TextArea } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

interface IssueWorkModalProps {
  visible: boolean;
  onClose: () => void;
  onOk: (data: any) => void;
  initialData?: {
    id: string;
    serialNumber: string;
    workTitle: string;
    stationName: string;
    location: string;
    cpId: string;
    priority: number;
    maintenanceDue?: string;
  };
}

interface ChecklistItem {
  id: string;
  text: string;
}

const IssueWorkModal: React.FC<IssueWorkModalProps> = ({
  visible,
  onClose,
  onOk,
  initialData
}) => {
  const [form] = Form.useForm();

  const scheduledDates = React.useMemo(() => {
    if (!initialData?.maintenanceDue) return [];
    const baseDate = dayjs(initialData.maintenanceDue);
    return [
      baseDate.format('YYYY-MM-DD'),
      baseDate.add(1, 'month').format('YYYY-MM-DD'),
      baseDate.add(2, 'month').format('YYYY-MM-DD'),
      baseDate.add(3, 'month').format('YYYY-MM-DD'),
    ];
  }, [initialData?.maintenanceDue]);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([
    { id: '1', text: 'Environment' },
    { id: '2', text: 'Painting' },
    { id: '3', text: 'Fixing nuts and bolts' },
    { id: '4', text: 'Filter cleaning' },
    { id: '5', text: 'Tightness of the input cable termination' },
    { id: '6', text: 'Emergency button functioning' },
    { id: '7', text: 'Gun cable termination inside the charger' },
    { id: '8', text: 'Gun holder damage' },
    { id: '9', text: 'Gun cable check' },
    { id: '10', text: 'Input voltages' },
    { id: '11', text: 'Input RCBO functioning' },
    { id: '12', text: 'Display visibility' },
    { id: '13', text: 'Stickers - QR code' },
    { id: '14', text: 'DB panel' },
    { id: '15', text: 'Met the electrical maintenance staff' },
    { id: '16', text: 'CCTV' }
  ]);

  const handleRemoveChecklistItem = (id: string) => {
    setChecklistItems(prev => prev.filter(item => item.id !== id));
  };

  const handleAddChecklistItem = () => {
    const newId = (checklistItems.length + 1).toString();
    setChecklistItems(prev => [...prev, { id: newId, text: 'New checklist item' }]);
  };

  const handleOk = () => {
    form.validateFields().then(values => {
      const formData = {
        ...values,
        checklist: checklistItems,
        originalData: initialData
      };
      onOk(formData);
      message.success('Work issued successfully!');
      form.resetFields();
      onClose();
    }).catch(error => {
      console.error('Validation failed:', error);
    });
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  // Set initial values when modal opens
  React.useEffect(() => {
    if (visible && initialData) {
      form.setFieldsValue({
        title: initialData.workTitle || 'Preventive Maintenance',
        description: `Preventive Maintenance for charger ${initialData.cpId}`,
        chargingStation: `${initialData.stationName} | ${initialData.location}`,
        chargePoint: initialData.cpId,
        priority: initialData.priority === 1 ? 'Highest' :
                 initialData.priority === 2 ? 'High' :
                 initialData.priority === 3 ? 'Medium' : 'Low',
        startDate: initialData.maintenanceDue ? initialData.maintenanceDue : null
      });
    }
  }, [visible, initialData]);

  return (
    <Modal
      title="Create/Edit Preventive Maintenance Work"
      open={visible}
      onCancel={handleCancel}
      width={700}
      className="issue-work-modal"
      style={{ top: 20 }}
      centered={false}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Cancel
        </Button>,
        <Button
          key="ok"
          type="primary"
          onClick={handleOk}
          style={{
            backgroundColor: '#E23151',
            borderColor: '#E23151'
          }}
        >
          OK
        </Button>
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        className="issue-work-form"
      >
        <Form.Item
          label="Title"
          name="title"
          rules={[{ required: true, message: 'Please enter a title' }]}
        >
          <Input
            placeholder="Enter work title"
            maxLength={100}
            showCount
          />
        </Form.Item>

        <Form.Item
          label="Description"
          name="description"
          rules={[{ required: true, message: 'Please enter a description' }]}
        >
          <TextArea
            placeholder="Enter work description"
            rows={3}
            maxLength={250}
            showCount
          />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Charging Station"
              name="chargingStation"
              rules={[{ required: true, message: 'Please select a charging station' }]}
            >
              <Input
                placeholder="Select charging station"
                readOnly
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Charge Point"
              name="chargePoint"
              rules={[{ required: true, message: 'Please enter charge point ID' }]}
            >
              <Input
                placeholder="Enter charge point ID"
                readOnly
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label="Priority"
          name="priority"
          rules={[{ required: true, message: 'Please select priority' }]}
        >
          <Select placeholder="Select priority">
            <Option value="Highest">Highest</Option>
            <Option value="High">High</Option>
            <Option value="Medium">Medium</Option>
            <Option value="Low">Low</Option>
          </Select>
        </Form.Item>

        {initialData?.maintenanceDue ? (
          <Form.Item
            label="Scheduled Work Date"
            name="startDate"
            rules={[{ required: true, message: 'Please select scheduled work date' }]}
          >
            <Select placeholder="Select scheduled work date" style={{ width: '100%' }}>
              {scheduledDates.map(date => (
                <Option key={date} value={date}>
                  {dayjs(date).format('D MMM YYYY')}{date === initialData.maintenanceDue ? ' (Respective Scheduled Date)' : ''}
                </Option>
              ))}
            </Select>
          </Form.Item>
        ) : (
          <Form.Item
            label="Date Range"
            name="startDate"
            rules={[{ required: true, message: 'Please select start date' }]}
          >
            <DatePicker
              placeholder="Start date"
              style={{ width: '100%' }}
              suffixIcon={<FontAwesomeIcon icon={faCalendar} />}
            />
          </Form.Item>
        )}

        <Divider />

        <div className="checklist-section">
          <Title level={5} style={{ marginBottom: 12, fontSize: '14px' }}>Checklist</Title>
          <div className="checklist-items">
            {checklistItems.map((item) => (
              <div key={item.id} className="checklist-item">
                <Text style={{ fontSize: '13px' }}>{item.text}</Text>
                <Button
                  type="text"
                  icon={<FontAwesomeIcon icon={faTrash} />}
                  onClick={() => handleRemoveChecklistItem(item.id)}
                  className="remove-checklist-btn"
                  size="small"
                />
              </div>
            ))}
          </div>
          <Button
            type="dashed"
            icon={<FontAwesomeIcon icon={faPlus} />}
            onClick={handleAddChecklistItem}
            style={{
              width: '100%',
              marginTop: 8,
              height: '32px',
              fontSize: '12px'
            }}
          >
            Add Checklist Item
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default IssueWorkModal;
