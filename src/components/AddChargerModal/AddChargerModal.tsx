import React, { useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  Button,
  message,
  Space,
  DatePicker
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

const { Option } = Select;

interface AddChargerModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (chargerData: any) => void;
}

interface ChargerData {
  make: string;
  model: string;
  chargerType: string;
  serialNumber: string;
  ownedBy: string;
  operatesBy: string;
  warrantyType: 'warranty' | 'amc' | 'out-of-warranty';
  warrantyExpiration?: string;
}

const AddChargerModal: React.FC<AddChargerModalProps> = ({
  visible,
  onClose,
  onAdd
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Make-Model mapping for auto-population
  const makeModelMapping = {
    'ABB': ['Terra 75', 'Terra 100', 'Terra 125', 'Terra 175'],
    'BrightBlu': ['Jolt 28', 'Jolt 33', 'Jolt 40', 'Jolt 45', 'Jolt 58'],
    'ChargePoint': ['CT4000', 'CT5000', 'CT6000'],
    'EVBox': ['Pulsar Plus', 'BusinessLine', 'Elvi'],
    'Siemens': ['VersiCharge', 'Sicharge'],
    'Tesla': ['Supercharger V3', 'Wall Connector'],
    'Wallbox': ['Pulsar Plus', 'Quasar']
  };

  // Handle make selection to auto-populate models
  const handleMakeChange = (make: string) => {
    form.setFieldsValue({ model: undefined }); // Reset model when make changes
  };

  const handleAdd = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();
      const chargerData: ChargerData = {
        make: values.make,
        model: values.model,
        chargerType: values.chargerType,
        serialNumber: values.serialNumber,
        ownedBy: values.ownedBy,
        operatesBy: values.operatesBy,
        warrantyType: values.warrantyType,
        warrantyExpiration: values.warrantyExpiration
      };
      
      onAdd(chargerData);
      message.success('Charger added successfully!');
      form.resetFields();
      onClose();
    } catch (error) {
      console.error('Validation failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title="Add New Charger"
      open={visible}
      onCancel={handleCancel}
      maskClosable={true}
      footer={null}
      width={700}
      destroyOnHidden
      closeIcon={<FontAwesomeIcon icon={faXmark} />}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          warrantyType: 'warranty'
        }}
      >
        {/* Basic Information Section */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ 
            fontSize: '16px', 
            fontWeight: '600', 
            marginBottom: '16px',
            color: '#262626'
          }}>
            Basic Information
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item
              name="make"
              label="Make"
              rules={[{ required: true, message: 'Please select make' }]}
            >
              <Select 
                placeholder="Select make"
                onChange={handleMakeChange}
              >
                <Option value="ABB">ABB</Option>
                <Option value="BrightBlu">BrightBlu</Option>
                <Option value="ChargePoint">ChargePoint</Option>
                <Option value="EVBox">EVBox</Option>
                <Option value="Siemens">Siemens</Option>
                <Option value="Tesla">Tesla</Option>
                <Option value="Wallbox">Wallbox</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="model"
              label="Model"
              rules={[{ required: true, message: 'Please select model' }]}
            >
              <Select 
                placeholder="Select model"
                disabled={!form.getFieldValue('make')}
              >
                {form.getFieldValue('make') && makeModelMapping[form.getFieldValue('make') as keyof typeof makeModelMapping]?.map(model => (
                  <Option key={model} value={model}>{model}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="chargerType"
              label="Type of Charger"
              rules={[{ required: true, message: 'Please select charger type' }]}
            >
              <Select placeholder="Select charger type">
                <Option value="AC">AC</Option>
                <Option value="DC">DC</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="serialNumber"
              label="Serial Number"
              rules={[{ required: true, message: 'Please enter serial number' }]}
            >
              <Input placeholder="Enter serial number" />
            </Form.Item>

            <Form.Item
              name="ownedBy"
              label="Owned By"
              rules={[{ required: true, message: 'Please select ownership' }]}
            >
              <Select placeholder="Select ownership">
                <Option value="Company">Company</Option>
                <Option value="Client">Client</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="operatesBy"
              label="Operates By"
              rules={[{ required: true, message: 'Please select who operates this charger' }]}
            >
              <Select placeholder="Select who operates this charger">
                <Option value="Company">Company</Option>
                <Option value="Client">Client</Option>
              </Select>
            </Form.Item>
          </div>
        </div>

        {/* Warranty Section */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ 
            fontSize: '16px', 
            fontWeight: '600', 
            marginBottom: '16px',
            color: '#262626'
          }}>
            Warranty Information
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item
              name="warrantyType"
              label="Warranty Type"
              rules={[{ required: true, message: 'Please select warranty type' }]}
            >
              <Select placeholder="Select warranty type">
                <Option value="warranty">Warranty</Option>
                <Option value="amc">AMC</Option>
                <Option value="out-of-warranty">Out of Warranty</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="warrantyExpiration"
              label="Warranty Expiration"
              rules={[
                {
                  required: true,
                  message: 'Please select warranty expiration date'
                }
              ]}
            >
              <DatePicker
                style={{ width: '100%' }}
                placeholder="Select expiration date"
                format="YYYY-MM-DD"
              />
            </Form.Item>
          </div>
        </div>

        {/* Action Button */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'flex-end',
          borderTop: '1px solid #f0f0f0',
          paddingTop: '16px'
        }}>
          <Space>
            <Button onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              type="primary"
              onClick={handleAdd}
              loading={loading}
              style={{ 
                backgroundColor: '#E23151', 
                borderColor: '#E23151',
                color: 'white'
              }}
            >
              Add Charger
            </Button>
          </Space>
        </div>
      </Form>
    </Modal>
  );
};

export default AddChargerModal;
