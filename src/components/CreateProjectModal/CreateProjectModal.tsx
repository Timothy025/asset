import React, { useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  Typography,
  Space,
  Divider,
  message
} from 'antd';
import { PlusOutlined, CloseOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Option } = Select;
const { Text, Title } = Typography;

interface CreateProjectModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (projectData: any) => void;
  defaultProgram?: string;
}

interface ChargerData {
  id: string;
  cpid: string;
  serialNumber: string;
  chargerType: string;
  make: string;
  model: string;
}

const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  visible,
  onClose,
  onSave,
  defaultProgram
}) => {
  const [form] = Form.useForm();
  const [chargers, setChargers] = useState<ChargerData[]>([
    {
      id: '1',
      cpid: '',
      serialNumber: '',
      chargerType: '',
      make: '',
      model: ''
    }
  ]);

  const handleAddCharger = () => {
    const newCharger: ChargerData = {
      id: Date.now().toString(),
      cpid: '',
      serialNumber: '',
      chargerType: '',
      make: '',
      model: ''
    };
    setChargers([...chargers, newCharger]);
  };

  const handleRemoveCharger = (id: string) => {
    if (chargers.length > 1) {
      setChargers(chargers.filter(charger => charger.id !== id));
    }
  };

  const handleChargerChange = (id: string, field: keyof ChargerData, value: string) => {
    setChargers(chargers.map(charger =>
      charger.id === id ? { ...charger, [field]: value } : charger
    ));
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const projectData = {
        ...values,
        chargers,
        startDate: values.startDate?.format('YYYY-MM-DD')
      };
      onSave(projectData);
      message.success('Project created successfully!');
      onClose();
      form.resetFields();
      setChargers([{
        id: '1',
        cpid: '',
        serialNumber: '',
        chargerType: '',
        make: '',
        model: ''
      }]);
    } catch (error) {
      message.error('Please fill in all required fields');
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setChargers([{
      id: '1',
      cpid: '',
      serialNumber: '',
      chargerType: '',
      make: '',
      model: ''
    }]);
    onClose();
  };

  // Do not prefill any dropdowns

  return (
    <Modal
      title={
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '16px',
          fontWeight: '600'
        }}>
          <PlusOutlined style={{ color: '#E23151', fontSize: '14px' }} />
          Create New Project
        </div>
      }
      open={visible}
      onCancel={handleCancel}
      footer={null}
      width={900}
      style={{ top: 20 }}
      bodyStyle={{ padding: '8px' }}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{}}
      >
        {/* Project Information */}
        <div style={{ marginBottom: '8px' }}>
          <div style={{
            backgroundColor: '#fafafa',
            padding: '6px',
            borderRadius: '6px',
            border: '1px solid #f0f0f0',
            marginBottom: '8px'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <Form.Item
                label={<span>Station <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="station"
                rules={[{ required: true, message: 'Please select station' }]}
                style={{ marginBottom: '8px' }}
              >
                <Select
                  showSearch
                  placeholder="Select station"
                  optionFilterProp="children"
                  filterOption={(input, option) => {
                    const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                    return label.toLowerCase().includes(input.toLowerCase());
                  }}
                >
                  <Option value="McDonald's Wein">McDonald's Wein</Option>
                  <Option value="McDonald's Vienna">McDonald's Vienna</Option>
                  <Option value="McDonald's Salzburg">McDonald's Salzburg</Option>
                </Select>
              </Form.Item>

              <Form.Item
                label={<span>Project Template <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="projectTemplate"
                rules={[{ required: true, message: 'Please select project template' }]}
                style={{ marginBottom: '8px' }}
              >
                <Select
                  showSearch
                  placeholder="Select template"
                  optionFilterProp="children"
                  filterOption={(input, option) => {
                    const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                    return label.toLowerCase().includes(input.toLowerCase());
                  }}
                >
                  <Option value="Standard Installation">Standard Installation</Option>
                  <Option value="Quick Setup">Quick Setup</Option>
                  <Option value="Custom Project">Custom Project</Option>
                </Select>
              </Form.Item>

              <Form.Item
                label={<span>Program <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="program"
                rules={[{ required: true, message: 'Please select program' }]}
                style={{ marginBottom: '8px' }}
              >
                <Select
                  showSearch
                  placeholder="Select program"
                  optionFilterProp="children"
                  filterOption={(input, option) => {
                    const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                    return label.toLowerCase().includes(input.toLowerCase());
                  }}
                >
                  <Option value="Metro Expansion">Metro Expansion</Option>
                  <Option value="Bus Stand Upgrades">Bus Stand Upgrades</Option>
                  <Option value="Industrial Upgrades">Industrial Upgrades</Option>
                </Select>
              </Form.Item>



              <Form.Item
                label={<span>Assign team lead</span>}
                name="teamLead"
                style={{ marginBottom: '8px' }}
              >
                <Select
                  showSearch
                  placeholder="Select team lead"
                  optionFilterProp="children"
                  filterOption={(input, option) => {
                    const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                    return label.toLowerCase().includes(input.toLowerCase());
                  }}
                >
                  <Option value="Sarah Johnson">Sarah Johnson</Option>
                  <Option value="Mike Chen">Mike Chen</Option>
                  <Option value="Emma Davis">Emma Davis</Option>
                  <Option value="David Wilson">David Wilson</Option>
                  <Option value="Lisa Rodriguez">Lisa Rodriguez</Option>
                  <Option value="Alex Thompson">Alex Thompson</Option>
                  <Option value="Maria Garcia">Maria Garcia</Option>
                  <Option value="John Smith">John Smith</Option>
                  <Option value="Anna Lee">Anna Lee</Option>
                  <Option value="Robert Brown">Robert Brown</Option>
                  <Option value="Jessica Kim">Jessica Kim</Option>
                  <Option value="Tim">Tim</Option>
                </Select>
              </Form.Item>
            </div>
          </div>
        </div>

        {/* Charger Details */}
        <div style={{ marginBottom: '8px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '4px'
          }}>
            <Text strong style={{ fontSize: '14px', color: '#262626' }}>
              Charger Details
            </Text>
            <Button
              type="text"
              icon={<PlusOutlined />}
              onClick={handleAddCharger}
              size="small"
              style={{
                color: '#E23151',
                padding: '0',
                height: 'auto',
                border: 'none',
                boxShadow: 'none'
              }}
            >
              Add Charger
            </Button>
          </div>

          <div style={{
            backgroundColor: '#fafafa',
            padding: '4px',
            borderRadius: '6px',
            border: '1px solid #f0f0f0'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr auto',
              gap: '4px',
              padding: '6px',
              backgroundColor: '#ffffff',
              borderBottom: '1px solid #f0f0f0',
              fontSize: '11px',
              fontWeight: '600',
              color: '#262626',
              borderRadius: '4px'
            }}>
              <div>CPID</div>
              <div>Serial Number</div>
              <div>Charger Type</div>
              <div>Make</div>
              <div>Model</div>
              <div>Actions</div>
            </div>

            {chargers.map((charger, index) => (
              <div key={charger.id} style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr auto',
                gap: '4px',
                padding: '6px',
                borderBottom: index < chargers.length - 1 ? '1px solid #f0f0f0' : 'none',
                alignItems: 'center',
                backgroundColor: '#ffffff',
                borderRadius: '4px',
                marginBottom: '2px'
              }}>
                <Input
                  value={charger.cpid}
                  onChange={(e) => handleChargerChange(charger.id, 'cpid', e.target.value)}
                  placeholder="Enter CPID"
                  size="small"
                />

                <Select
                  value={charger.serialNumber}
                  onChange={(value) => handleChargerChange(charger.id, 'serialNumber', value)}
                  placeholder="Select serial number"
                  size="small"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) => {
                    const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                    return label.toLowerCase().includes(input.toLowerCase());
                  }}
                >
                  <Option value="ASD-0232D">ASD-0232D</Option>
                  <Option value="ASD-0233D">ASD-0233D</Option>
                  <Option value="ASD-0234D">ASD-0234D</Option>
                  <Option value="ASD-0235D">ASD-0235D</Option>
                </Select>

                <Select
                  value={charger.chargerType}
                  onChange={(value) => handleChargerChange(charger.id, 'chargerType', value)}
                  placeholder="Select type"
                  size="small"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) => {
                    const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                    return label.toLowerCase().includes(input.toLowerCase());
                  }}
                >
                  <Option value="AC">AC</Option>
                  <Option value="DC">DC</Option>
                </Select>

                <Select
                  value={charger.make}
                  onChange={(value) => handleChargerChange(charger.id, 'make', value)}
                  placeholder="Select make"
                  size="small"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) => {
                    const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                    return label.toLowerCase().includes(input.toLowerCase());
                  }}
                >
                  <Option value="ABB">ABB</Option>
                  <Option value="Siemens">Siemens</Option>
                  <Option value="Tesla">Tesla</Option>
                </Select>

                <Select
                  value={charger.model}
                  onChange={(value) => handleChargerChange(charger.id, 'model', value)}
                  placeholder="Select model"
                  size="small"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) => {
                    const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                    return label.toLowerCase().includes(input.toLowerCase());
                  }}
                >
                  <Option value="Tera 7">Tera 7</Option>
                  <Option value="Tera">Tera</Option>
                  <Option value="Terra">Terra</Option>
                </Select>

                <Button
                  type="text"
                  danger
                  size="small"
                  onClick={() => handleRemoveCharger(charger.id)}
                  disabled={chargers.length === 1}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Date Fields */}
        <div style={{ marginBottom: '8px' }}>
          <div style={{
            backgroundColor: '#fafafa',
            padding: '6px',
            borderRadius: '6px',
            border: '1px solid #f0f0f0'
          }}>
            <Form.Item
              label="Start date"
              name="startDate"
            >
              <DatePicker
                placeholder="Start date"
                style={{ width: '100%' }}
              />
            </Form.Item>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '8px',
          marginTop: '8px'
        }}>
          <Button onClick={handleCancel}>
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={handleSave}
            style={{
              backgroundColor: '#E23151',
              borderColor: '#E23151',
              borderRadius: '4px',
              color: '#ffffff'
            }}
          >
            Save Project
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default CreateProjectModal;
