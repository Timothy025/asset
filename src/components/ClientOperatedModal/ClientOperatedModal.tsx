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
  Upload,
  Tooltip,
  Dropdown,
  Menu
} from 'antd';
import { CloseOutlined, PlusOutlined, UploadOutlined, DownOutlined } from '@ant-design/icons';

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
  const [showAMCOption, setShowAMCOption] = useState(false);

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

  // Handle commissioning date change
  const handleCommissioningDateChange = (date: any) => {
    if (selectedCharger && date) {
      const warrantyExpiration = date.add(selectedCharger.warrantyPeriod, 'month');
      form.setFieldsValue({ warrantyExpiration });
    }
  };

  // Handle AMC option click
  const handleAddAMC = () => {
    setShowAMCOption(true);
    form.setFieldsValue({ warrantyType: 'AMC' });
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
              salesInvoiceNumber: values.salesInvoiceNumber,
              salesInvoiceAttachment: values.salesInvoiceAttachment,
              commissioningDate: values.commissioningDate?.format('YYYY-MM-DD'),
              warrantyExpiration: values.warrantyExpiration?.format('YYYY-MM-DD'),
              warrantyType: values.warrantyType || 'Warranty',
              // AMC fields (only if AMC option is shown)
              amcStartDate: values.amcStartDate?.format('YYYY-MM-DD'),
              amcEndDate: values.amcEndDate?.format('YYYY-MM-DD'),
              amcDocumentAttachment: values.amcDocumentAttachment,
              ownership: 'Client',
              operations: 'Client'
            };

            onAdd(chargerData);
            message.success('Charger added successfully');
            form.resetFields();
            setSelectedCharger(null);
            setShowAMCOption(false);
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
      
      if (!values.chargerSelection) {
        message.error('Please select a charger');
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
          
          // Process the selected charger for take live
          const charger = chargerOptions.find(opt => opt.value === values.chargerSelection);
          const chargerData = {
            make: charger?.make || '',
            model: charger?.model || '',
            type: charger?.type || '',
            serialNumber: values.serialNumber,
            salesInvoiceNumber: values.salesInvoiceNumber,
            salesInvoiceAttachment: values.salesInvoiceAttachment,
            commissioningDate: values.commissioningDate?.format('YYYY-MM-DD'),
            warrantyExpiration: values.warrantyExpiration?.format('YYYY-MM-DD'),
            warrantyType: values.warrantyType || 'Warranty',
            // AMC fields (only if AMC option is shown)
            amcStartDate: values.amcStartDate?.format('YYYY-MM-DD'),
            amcEndDate: values.amcEndDate?.format('YYYY-MM-DD'),
            amcDocumentAttachment: values.amcDocumentAttachment,
            ownership: 'Client',
            operations: 'Client',
            liveDate: selectedDate,
            status: 'Operational'
          };

          onAdd(chargerData);
          message.success(`Charger taken live successfully on ${selectedDate}`);
          form.resetFields();
          setSelectedCharger(null);
          setShowAMCOption(false);
          onClose();
        }
      });
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setSelectedCharger(null);
    setShowAMCOption(false);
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
      width={700}
      destroyOnClose
      closeIcon={<CloseOutlined />}
      bodyStyle={{ padding: '16px 24px' }}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{}}
      >
        {/* Charger Selection */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{
            fontSize: '16px',
            fontWeight: '600',
            marginBottom: '12px',
            color: '#262626'
          }}>
            Charger Selection
          </div>

          <Form.Item
            name="chargerSelection"
            label="Charger (Make, Model, Type)"
            rules={[{ required: true, message: 'Please select a charger' }]}
          >
            <Select
              placeholder="Search and select charger..."
              showSearch
              optionFilterProp="label"
              onChange={handleChargerChange}
              filterOption={(input, option) => {
                const label = option?.label?.toString() || '';
                return label.toLowerCase().includes(input.toLowerCase());
              }}
              style={{ width: '100%' }}
            >
              {chargerOptions.map(option => (
                <Option key={option.value} value={option.value} label={option.label}>
                  {option.make} {option.model} ({option.type})
                </Option>
              ))}
            </Select>
          </Form.Item>
        </div>

        {/* Serial Number */}
        <div style={{ marginBottom: '16px' }}>
          <Form.Item
            name="serialNumber"
            label="Serial Number"
            rules={[{ required: true, message: 'Please enter serial number' }]}
          >
            <Input placeholder="Enter serial number" />
          </Form.Item>
        </div>

        {/* Sales Information */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{
            fontSize: '16px',
            fontWeight: '600',
            marginBottom: '12px',
            color: '#262626'
          }}>
            Sales Information
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Form.Item
              name="salesInvoiceNumber"
              label="Sales Invoice Number"
              rules={[{ required: true, message: 'Please enter sales invoice number' }]}
            >
              <Input placeholder="Enter sales invoice number" />
            </Form.Item>

            <Form.Item
              name="salesInvoiceAttachment"
              label="Sales Invoice Attachment (Optional)"
            >
              <Upload
                beforeUpload={() => false}
                maxCount={1}
                listType="text"
              >
                <Button icon={<UploadOutlined />}>Upload File</Button>
              </Upload>
            </Form.Item>
          </div>
        </div>

        {/* Commissioning & Warranty */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{
            fontSize: '16px',
            fontWeight: '600',
            marginBottom: '8px',
            color: '#262626',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            Commissioning & Warranty
            {selectedCharger?.isOutOfWarranty && (
              <>
                <span style={{ 
                  fontSize: '14px', 
                  color: '#ff4d4f', 
                  fontWeight: '500',
                  marginLeft: '8px'
                }}>
                  Out of Warranty
                </span>
                <Tooltip title="Add AMC">
                  <Button
                    type="text"
                    icon={<PlusOutlined />}
                    size="small"
                    onClick={handleAddAMC}
                    style={{ color: '#E23151' }}
                  />
                </Tooltip>
              </>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: selectedCharger?.isOutOfWarranty ? '1fr' : '1fr 1fr', gap: '12px' }}>
            <Form.Item
              name="commissioningDate"
              label="Date of Commissioning"
              rules={[{ required: true, message: 'Please select commissioning date' }]}
            >
              <DatePicker
                style={{ width: '100%' }}
                onChange={handleCommissioningDateChange}
                placeholder="Select commissioning date"
              />
            </Form.Item>

            {!selectedCharger?.isOutOfWarranty && (
              <Form.Item
                name="warrantyExpiration"
                label="Warranty Expiration Date"
                rules={[{ required: true, message: 'Please select warranty expiration date' }]}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  placeholder="Select warranty expiration date"
                />
              </Form.Item>
            )}
          </div>

          {showAMCOption && (
            <div style={{ 
              marginTop: '16px', 
              padding: '16px', 
              backgroundColor: '#f9f9f9', 
              borderRadius: '6px',
              border: '1px solid #e8e8e8'
            }}>
              <div style={{
                fontSize: '14px',
                fontWeight: '600',
                marginBottom: '12px',
                color: '#262626'
              }}>
                AMC Details
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Form.Item
                  name="amcStartDate"
                  label="AMC Start Date"
                  rules={[{ required: true, message: 'Please select AMC start date' }]}
                >
                  <DatePicker
                    style={{ width: '100%' }}
                    placeholder="Select AMC start date"
                  />
                </Form.Item>

                <Form.Item
                  name="amcEndDate"
                  label="AMC End Date"
                  rules={[{ required: true, message: 'Please select AMC end date' }]}
                >
                  <DatePicker
                    style={{ width: '100%' }}
                    placeholder="Select AMC end date"
                  />
                </Form.Item>
              </div>

              <Form.Item
                name="amcDocumentAttachment"
                label="AMC Document Attachment (Optional)"
              >
                <Upload
                  beforeUpload={() => false}
                  maxCount={1}
                  listType="text"
                >
                  <Button icon={<UploadOutlined />}>Upload AMC Document</Button>
                </Upload>
              </Form.Item>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          borderTop: '1px solid #f0f0f0',
          paddingTop: '12px'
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
                Add Charger <DownOutlined />
              </Button>
            </Dropdown>
          </Space>
        </div>
      </Form>
    </Modal>
    </>
  );
};

export default ClientOperatedModal;
