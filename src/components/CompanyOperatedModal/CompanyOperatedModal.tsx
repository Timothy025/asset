import React, { useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  Button,
  message,
  Space,
  DatePicker,
  Dropdown,
  Menu,
  Upload
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark, faChevronDown, faUpload } from '@fortawesome/free-solid-svg-icons';

const { Option } = Select;

interface CompanyOperatedModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (chargerData: any) => void;
}



const CompanyOperatedModal: React.FC<CompanyOperatedModalProps> = ({
  visible,
  onClose,
  onAdd
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Charger options similar to create project modal
  const chargerOptions = [
    { 
      label: 'ABB Terra 75', 
      value: 'ABB_Terra75_DC', 
      category: 'Charger',
      make: 'ABB',
      model: 'Terra 75',
      serial: 'ABB-001',
      type: 'DC'
    },
    { 
      label: 'ABB Terra 100', 
      value: 'ABB_Terra100_DC', 
      category: 'Charger',
      make: 'ABB',
      model: 'Terra 100',
      serial: 'ABB-002',
      type: 'DC'
    },
    { 
      label: 'BrightBlu Jolt 28', 
      value: 'BrightBlu_Jolt28_AC', 
      category: 'Charger',
      make: 'BrightBlu',
      model: 'Jolt 28',
      serial: 'BB-001',
      type: 'AC'
    },
    { 
      label: 'BrightBlu Jolt 33', 
      value: 'BrightBlu_Jolt33_AC', 
      category: 'Charger',
      make: 'BrightBlu',
      model: 'Jolt 33',
      serial: 'BB-002',
      type: 'AC'
    },
    { 
      label: 'ChargePoint CT4000', 
      value: 'ChargePoint_CT4000_AC', 
      category: 'Charger',
      make: 'ChargePoint',
      model: 'CT4000',
      serial: 'CP-001',
      type: 'AC'
    },
    { 
      label: 'EVBox Pulsar Plus', 
      value: 'EVBox_PulsarPlus_AC', 
      category: 'Charger',
      make: 'EVBox',
      model: 'Pulsar Plus',
      serial: 'EV-001',
      type: 'AC'
    },
    { 
      label: 'Siemens VersiCharge', 
      value: 'Siemens_VersiCharge_AC', 
      category: 'Charger',
      make: 'Siemens',
      model: 'VersiCharge',
      serial: 'SI-001',
      type: 'AC'
    },
    { 
      label: 'Tesla Supercharger V3', 
      value: 'Tesla_SuperchargerV3_DC', 
      category: 'Charger',
      make: 'Tesla',
      model: 'Supercharger V3',
      serial: 'TS-001',
      type: 'DC'
    },
    { 
      label: 'Wallbox Pulsar Plus', 
      value: 'Wallbox_PulsarPlus_AC', 
      category: 'Charger',
      make: 'Wallbox',
      model: 'Pulsar Plus',
      serial: 'WB-001',
      type: 'AC'
    }
  ];

  // Station options
  const stationOptions = [
    'McDonald\'s Wein',
    'McDonald\'s Vienna', 
    'McDonald\'s Salzburg',
    'McDonald\'s Graz',
    'McDonald\'s Linz',
    'McDonald\'s Innsbruck',
    'McDonald\'s Klagenfurt',
    'McDonald\'s Bregenz'
  ];

  const handleAdd = async () => {
    try {
      const values = await form.validateFields();
      
      // Extract charger details from selection
      const selectedCharger = chargerOptions.find(opt => opt.value === values.chargerSelection);
      
      if (!selectedCharger) {
        message.error('Please select a valid charger');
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
            
            const chargerData = {
              make: selectedCharger.make,
              model: selectedCharger.model,
              type: selectedCharger.type,
              serialNumber: values.serialNumber,
              invoiceNumber: values.invoiceNumber,
              invoiceAttachment: values.invoiceAttachment,
              station: values.station,
              cpId: values.cpId,
              ownership: 'Company',
              operations: 'Company'
            };

            onAdd(chargerData);
            message.success('Charger added successfully');
            form.resetFields();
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

  const handleTakeLive = async () => {
    try {
      const values = await form.validateFields();
      
      // Extract charger details from selection
      const selectedCharger = chargerOptions.find(opt => opt.value === values.chargerSelection);
      
      if (!selectedCharger) {
        message.error('Please select a valid charger');
        return;
      }

      let selectedDate = '';
      Modal.confirm({
        title: 'Take Charger Live',
        content: (
          <div>
            <p>Select the date to take the charger live:</p>
            <DatePicker
              style={{ width: '100%', marginTop: '10px' }}
              placeholder="Select live date"
              format="YYYY-MM-DD"
              onChange={(date, dateString) => {
                selectedDate = dateString as string;
              }}
            />
          </div>
        ),
        okText: 'Take Live',
        cancelText: 'Cancel',
        icon: null,
        okButtonProps: {
          style: {
            backgroundColor: '#E23151',
            borderColor: '#E23151',
            color: 'white'
          }
        },
        onOk: () => {
          if (!selectedDate) {
            message.error('Please select a date');
            return Promise.reject(new Error('No date selected'));
          }
          
          const chargerData = {
            make: selectedCharger.make,
            model: selectedCharger.model,
            type: selectedCharger.type,
            serialNumber: values.serialNumber,
            invoiceNumber: values.invoiceNumber,
            invoiceAttachment: values.invoiceAttachment,
            station: values.station,
            cpId: values.cpId,
            ownership: 'Company',
            operations: 'Company',
            liveDate: selectedDate,
            status: 'Operational'
          };

          onAdd(chargerData);
          message.success(`Charger taken live successfully on ${selectedDate}`);
          form.resetFields();
          onClose();
        }
      });
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handleCancel = () => {
    form.resetFields();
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
          Add Company Operated Charger
        </div>
      }
      open={visible}
      onCancel={handleCancel}
      maskClosable={true}
      footer={null}
      width={700}
      destroyOnClose
      closeIcon={<FontAwesomeIcon icon={faXmark} />}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{}}
      >
        {/* Charger Selection */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{
            fontSize: '16px',
            fontWeight: '600',
            marginBottom: '16px',
            color: '#262626'
          }}>
            Charger Selection
          </div>

          <Form.Item
            name="chargerSelection"
            label="Charger"
            rules={[{ required: true, message: 'Please select a charger' }]}
          >
            <Select
              placeholder="Search and select charger..."
              showSearch
              optionFilterProp="label"
              filterOption={(input, option) => {
                const label = option?.label?.toString() || '';
                return label.toLowerCase().includes(input.toLowerCase());
              }}
              style={{ width: '100%' }}
            >
              {chargerOptions.map(option => (
                <Option key={option.value} value={option.value} label={`${option.make} ${option.model} ${option.type}`}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </div>

        {/* Additional Details */}
        <div style={{ marginBottom: '24px' }}>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item
              name="serialNumber"
              label="Serial Number"
              rules={[{ required: true, message: 'Please enter serial number' }]}
            >
              <Input placeholder="Enter serial number" />
            </Form.Item>

            <Form.Item
              name="station"
              label="Station"
              rules={[{ required: true, message: 'Please select station' }]}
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
                {stationOptions.map(station => (
                  <Option key={station} value={station}>{station}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="invoiceNumber"
              label="Invoice Number"
              rules={[{ required: true, message: 'Please enter invoice number' }]}
            >
              <Input placeholder="Enter invoice number" />
            </Form.Item>

            <Form.Item
              name="invoiceAttachment"
              label="Invoice Attachment (Optional)"
            >
              <Upload
                beforeUpload={() => false}
                maxCount={1}
                listType="text"
              >
                <Button icon={<FontAwesomeIcon icon={faUpload} />}>Upload File</Button>
              </Upload>
            </Form.Item>

            <Form.Item
              name="cpId"
              label="CPID"
            >
              <Input placeholder="Enter CPID" />
            </Form.Item>
          </div>
        </div>

        {/* Action Buttons */}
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
            <Dropdown
              overlay={
                <Menu
                  onClick={({ key }) => {
                    if (key === 'add') {
                      handleAdd();
                    } else if (key === 'addAndTakeLive') {
                      handleTakeLive();
                    }
                  }}
                >
                  <Menu.Item key="add">Add Charger</Menu.Item>
                  <Menu.Item key="addAndTakeLive">Add Charger and Take Live</Menu.Item>
                </Menu>
              }
              trigger={['click']}
            >
              <Button
                type="primary"
                loading={loading}
                style={{
                  backgroundColor: '#E23151',
                  borderColor: '#E23151',
                  color: 'white'
                }}
              >
                Add Charger <FontAwesomeIcon icon={faChevronDown} />
              </Button>
            </Dropdown>
          </Space>
        </div>
      </Form>
    </Modal>
    </>
  );
};

export default CompanyOperatedModal;
