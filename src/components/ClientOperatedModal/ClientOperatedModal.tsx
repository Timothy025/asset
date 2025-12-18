import React, { useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  Button,
  message
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

const { Option } = Select;

interface ClientOperatedModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (chargerData: any) => void;
}

interface ChargerOption {
  label: string;
  value: string;
  category: string;
  make: string;
  model: string;
  serial: string;
  type: string;
  warrantyPeriod: number; // in months
  isOutOfWarranty?: boolean;
}

const ClientOperatedModal: React.FC<ClientOperatedModalProps> = ({
  visible,
  onClose,
  onAdd
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [selectedCharger, setSelectedCharger] = useState<ChargerOption | null>(null);

  // Charger options for client-operated chargers with warranty information
  const chargerOptions: ChargerOption[] = [
    { 
      label: 'Client ABB Terra 75', 
      value: 'Client_ABB_Terra75_DC', 
      category: 'Charger',
      make: 'ABB',
      model: 'Terra 75',
      serial: 'CLIENT-ABB-001',
      type: 'DC',
      warrantyPeriod: 24,
      isOutOfWarranty: false
    },
    { 
      label: 'Client BrightBlu Jolt 28', 
      value: 'Client_BrightBlu_Jolt28_AC', 
      category: 'Charger',
      make: 'BrightBlu',
      model: 'Jolt 28',
      serial: 'CLIENT-BB-001',
      type: 'AC',
      warrantyPeriod: 36,
      isOutOfWarranty: true
    },
    { 
      label: 'Client ChargePoint CT4000', 
      value: 'Client_ChargePoint_CT4000_AC', 
      category: 'Charger',
      make: 'ChargePoint',
      model: 'CT4000',
      serial: 'CLIENT-CP-001',
      type: 'AC',
      warrantyPeriod: 24,
      isOutOfWarranty: false
    },
    { 
      label: 'Client EVBox Pulsar Plus', 
      value: 'Client_EVBox_PulsarPlus_AC', 
      category: 'Charger',
      make: 'EVBox',
      model: 'Pulsar Plus',
      serial: 'CLIENT-EV-001',
      type: 'AC',
      warrantyPeriod: 36,
      isOutOfWarranty: true
    },
    { 
      label: 'Client Siemens VersiCharge', 
      value: 'Client_Siemens_VersiCharge_AC', 
      category: 'Charger',
      make: 'Siemens',
      model: 'VersiCharge',
      serial: 'CLIENT-SI-001',
      type: 'AC',
      warrantyPeriod: 24,
      isOutOfWarranty: false
    },
    { 
      label: 'Client Tesla Wall Connector', 
      value: 'Client_Tesla_WallConnector_AC', 
      category: 'Charger',
      make: 'Tesla',
      model: 'Wall Connector',
      serial: 'CLIENT-TS-001',
      type: 'AC',
      warrantyPeriod: 48,
      isOutOfWarranty: false
    },
    { 
      label: 'Client Wallbox Pulsar Plus', 
      value: 'Client_Wallbox_PulsarPlus_AC', 
      category: 'Charger',
      make: 'Wallbox',
      model: 'Pulsar Plus',
      serial: 'CLIENT-WB-001',
      type: 'AC',
      warrantyPeriod: 24,
      isOutOfWarranty: true
    }
  ];

  // Handle charger selection change
  const handleChargerChange = (value: string) => {
    const selectedCharger = chargerOptions.find(opt => opt.value === value);
    setSelectedCharger(selectedCharger || null);
    
    if (selectedCharger) {
      // Auto-fill warranty expiration based on commissioning date
      const commissioningDate = form.getFieldValue('commissioningDate');
      if (commissioningDate) {
        const warrantyExpiration = commissioningDate.add(selectedCharger.warrantyPeriod, 'month');
        form.setFieldsValue({ warrantyExpiration });
      }
    }
  };


  const handleAdd = async () => {
    try {
      const values = await form.validateFields();
      
      if (!values.chargerSelection) {
        message.error('Please select a charger');
        return;
      }

      // Show confirmation modal
      Modal.confirm({
        title: 'Confirm Charger Addition',
        content: 'This charger will be added to the Network Inventory',
        okText: 'Proceed to Add',
        cancelText: 'Cancel',
        okButtonProps: {
          style: {
            backgroundColor: '#E23151',
            borderColor: '#E23151',
            color: 'white'
          }
        },
        onOk: async () => {
          try {
            setLoading(true);
            
            // Process the selected charger
            const charger = chargerOptions.find(opt => opt.value === values.chargerSelection);
            const chargerData = {
              make: charger?.make || '',
              model: charger?.model || '',
              type: charger?.type || '',
              serialNumber: values.serialNumber,
              ownership: 'Client',
              operations: 'Client'
            };

            onAdd(chargerData);
            message.success('Charger added successfully');
            form.resetFields();
            setSelectedCharger(null);
            onClose();
          } catch (error) {
            console.error('Error adding charger:', error);
          } finally {
            setLoading(false);
          }
        }
      });
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };


  const handleCancel = () => {
    form.resetFields();
    setSelectedCharger(null);
    onClose();
  };

  return (
    <>
      <style>
        {`
          .custom-plain-text-tag {
            background: transparent !important;
            border: none !important;
            color: #000 !important;
            font-size: 14px !important;
            font-weight: normal !important;
            padding: 0 !important;
            margin: 0 4px 0 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            display: inline !important;
            line-height: normal !important;
            height: auto !important;
            min-height: auto !important;
          }
          .ant-select-selection-item {
            background: transparent !important;
            border: none !important;
            color: #000 !important;
            font-size: 14px !important;
            font-weight: normal !important;
            padding: 0 !important;
            margin: 0 4px 0 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            display: inline !important;
            line-height: normal !important;
            height: auto !important;
            min-height: auto !important;
          }
          .ant-select-selection-search-input {
            font-size: 14px !important;
            font-weight: normal !important;
          }
          .ant-select-selection-placeholder {
            font-size: 14px !important;
            font-weight: normal !important;
          }
        `}
      </style>
    <Modal
      title={
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '16px',
          fontWeight: '600'
        }}>
          Add Client Operated Charger
        </div>
      }
      open={visible}
      onCancel={handleCancel}
      maskClosable={true}
      footer={null}
      width={500}
      destroyOnClose
      closeIcon={<FontAwesomeIcon icon={faXmark} />}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{}}
      >
        <div style={{ padding: '8px 0' }}>
          <Form.Item
            name="chargerSelection"
            label="Charger"
            rules={[{ required: true, message: 'Please select a charger' }]}
            style={{ marginBottom: '12px' }}
          >
            <Select
              placeholder="Select charger"
              showSearch
              optionFilterProp="children"
              onChange={handleChargerChange}
              filterOption={(input, option) => {
                const label = option?.label?.toString() || '';
                return label.toLowerCase().includes(input.toLowerCase());
              }}
              style={{ width: '100%' }}
            >
              {chargerOptions.map(option => (
                <Option key={option.value} value={option.value} label={`${option.make} ${option.model} ${option.type}`}>
                  {option.make} {option.model} ({option.type})
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="serialNumber"
            label="Serial Number"
            rules={[{ required: true, message: 'Please enter serial number' }]}
            style={{ marginBottom: '16px' }}
          >
            <Input placeholder="Enter serial number" />
          </Form.Item>


          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px',
            borderTop: '1px solid #f0f0f0',
            paddingTop: '12px',
            marginTop: '8px'
          }}>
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
          </div>
        </div>
      </Form>
    </Modal>
    </>
  );
};

export default ClientOperatedModal;
