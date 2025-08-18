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
}

interface ChargerData {
  id: string;
  cpidType: string;
  cpid: string;
  chargerType: string;
  make: string;
  model: string;
  serialNumber: string;
}

const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  visible,
  onClose,
  onSave
}) => {
  const [form] = Form.useForm();
  const [chargers, setChargers] = useState<ChargerData[]>([
    {
      id: '1',
      cpidType: 'Ned-DC',
      cpid: 'NED-30012',
      chargerType: 'AC',
      make: 'ABB',
      model: 'Tera 7',
      serialNumber: 'ASD-0232D'
    },
    {
      id: '2',
      cpidType: 'NedCommo',
      cpid: 'NED-50012',
      chargerType: 'DC',
      make: 'ABB',
      model: 'Tera',
      serialNumber: 'ASD-0232D'
    }
  ]);

  const handleAddCharger = () => {
    const newCharger: ChargerData = {
      id: Date.now().toString(),
      cpidType: '',
      cpid: '',
      chargerType: '',
      make: '',
      model: '',
      serialNumber: ''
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
        startDate: values.startDate?.format('YYYY-MM-DD'),
        endDate: values.endDate?.format('YYYY-MM-DD')
      };
      onSave(projectData);
      message.success('Project created successfully!');
      onClose();
      form.resetFields();
      setChargers([{
        id: '1',
        cpidType: 'Ned-DC',
        cpid: 'NED-30012',
        chargerType: 'AC',
        make: 'ABB',
        model: 'Tera 7',
        serialNumber: 'ASD-0232D'
      }]);
    } catch (error) {
      message.error('Please fill in all required fields');
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setChargers([{
      id: '1',
      cpidType: 'Ned-DC',
      cpid: 'NED-30012',
      chargerType: 'AC',
      make: 'ABB',
      model: 'Tera 7',
      serialNumber: 'ASD-0232D'
    }]);
    onClose();
  };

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
      bodyStyle={{ padding: '16px' }}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          stationType: 'Company Owned',
          station: 'McDonald\'s Wein',
          projectPriority: 'Highest',
          teamLead: 'Tim'
        }}
      >
        {/* Project Information */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ 
            backgroundColor: '#fafafa', 
            padding: '8px', 
            borderRadius: '6px',
            border: '1px solid #f0f0f0',
            marginBottom: '12px'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Form.Item
              label={<span>Station Type <span style={{ color: '#ff4d4f' }}>*</span></span>}
              name="stationType"
              rules={[{ required: true, message: 'Please select station type' }]}
            >
              <Select placeholder="Select station type">
                <Option value="Company Owned">Company Owned</Option>
                <Option value="Franchise Owned">Franchise Owned</Option>
                <Option value="Partnership">Partnership</Option>
              </Select>
            </Form.Item>

            <Form.Item
              label={<span>Station <span style={{ color: '#ff4d4f' }}>*</span></span>}
              name="station"
              rules={[{ required: true, message: 'Please select station' }]}
            >
              <Select placeholder="Select station">
                <Option value="McDonald's Wein">McDonald's Wein</Option>
                <Option value="McDonald's Vienna">McDonald's Vienna</Option>
                <Option value="McDonald's Salzburg">McDonald's Salzburg</Option>
              </Select>
            </Form.Item>

            <Form.Item
              label={<span>Project Template <span style={{ color: '#ff4d4f' }}>*</span></span>}
              name="projectTemplate"
              rules={[{ required: true, message: 'Please select project template' }]}
            >
              <Select placeholder="Select template">
                <Option value="Standard Installation">Standard Installation</Option>
                <Option value="Quick Setup">Quick Setup</Option>
                <Option value="Custom Project">Custom Project</Option>
              </Select>
            </Form.Item>

            <Form.Item
              label="Project Priority"
              name="projectPriority"
            >
              <Select placeholder="Select priority">
                <Option value="Highest">Highest</Option>
                <Option value="High">High</Option>
                <Option value="Medium">Medium</Option>
                <Option value="Low">Low</Option>
              </Select>
            </Form.Item>

            <Form.Item
              label={<span>Assign team lead <span style={{ color: '#ff4d4f' }}>*</span></span>}
              name="teamLead"
              rules={[{ required: true, message: 'Please enter team lead' }]}
            >
              <Input placeholder="Enter team lead name" />
            </Form.Item>
          </div>
          </div>
        </div>

        {/* Charger Details */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '8px'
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
            padding: '6px', 
            borderRadius: '6px',
            border: '1px solid #f0f0f0'
          }}>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr 1fr auto',
              gap: '6px',
              padding: '8px',
              backgroundColor: '#ffffff',
              borderBottom: '1px solid #f0f0f0',
              fontSize: '11px',
              fontWeight: '600',
              color: '#262626',
              borderRadius: '4px'
            }}>
              <div>CPID Type</div>
              <div>CPID</div>
              <div>Charger Type</div>
              <div>Make</div>
              <div>Model</div>
              <div>Serial Number</div>
              <div>Actions</div>
            </div>

            {chargers.map((charger, index) => (
              <div key={charger.id} style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr 1fr auto',
                gap: '6px',
                padding: '8px',
                borderBottom: index < chargers.length - 1 ? '1px solid #f0f0f0' : 'none',
                alignItems: 'center',
                backgroundColor: '#ffffff',
                borderRadius: '4px',
                marginBottom: '4px'
              }}>
                <Select
                  value={charger.cpidType}
                  onChange={(value) => handleChargerChange(charger.id, 'cpidType', value)}
                  placeholder="Select type"
                  size="small"
                >
                  <Option value="Ned-DC">Ned-DC</Option>
                  <Option value="NedCommo">NedCommo</Option>
                </Select>

                <Input
                  value={charger.cpid}
                  onChange={(e) => handleChargerChange(charger.id, 'cpid', e.target.value)}
                  placeholder="Enter CPID"
                  size="small"
                />

                <Select
                  value={charger.chargerType}
                  onChange={(value) => handleChargerChange(charger.id, 'chargerType', value)}
                  placeholder="Select type"
                  size="small"
                >
                  <Option value="AC">AC</Option>
                  <Option value="DC">DC</Option>
                </Select>

                <Select
                  value={charger.make}
                  onChange={(value) => handleChargerChange(charger.id, 'make', value)}
                  placeholder="Select make"
                  size="small"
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
                >
                  <Option value="Tera 7">Tera 7</Option>
                  <Option value="Tera">Tera</Option>
                  <Option value="Terra">Terra</Option>
                </Select>

                <Input
                  value={charger.serialNumber}
                  onChange={(e) => handleChargerChange(charger.id, 'serialNumber', e.target.value)}
                  placeholder="Enter serial number"
                  size="small"
                />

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
        <div style={{ marginBottom: '16px' }}>
          <div style={{ 
            backgroundColor: '#fafafa', 
            padding: '8px', 
            borderRadius: '6px',
            border: '1px solid #f0f0f0'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Form.Item
              label="Start date"
              name="startDate"
            >
              <DatePicker 
                placeholder="Start date" 
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item
              label="End date"
              name="endDate"
            >
              <DatePicker 
                placeholder="End date" 
                style={{ width: '100%' }}
              />
            </Form.Item>
          </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          gap: '8px',
          marginTop: '16px'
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
