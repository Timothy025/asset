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
  Tooltip
} from 'antd';
import { CloseOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';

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
  const handleChargerChange = (values: string[]) => {
    // For multi-select, we'll use the first selected charger for warranty calculations
    const firstCharger = chargerOptions.find(opt => opt.value === values[0]);
    setSelectedCharger(firstCharger || null);
    
    if (firstCharger) {
      // Auto-fill warranty expiration based on commissioning date
      const commissioningDate = form.getFieldValue('commissioningDate');
      if (commissioningDate) {
        const warrantyExpiration = commissioningDate.add(firstCharger.warrantyPeriod, 'month');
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
      
      if (!values.chargerSelection || values.chargerSelection.length === 0) {
        message.error('Please select at least one charger');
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
            
            // Process each selected charger
            const selectedChargers = values.chargerSelection.map((chargerValue: string) => {
              const charger = chargerOptions.find(opt => opt.value === chargerValue);
              return {
                make: charger?.make || '',
                model: charger?.model || '',
                type: charger?.type || '',
                serialNumber: values.salesInvoiceNumber,
                salesInvoiceNumber: values.salesInvoiceNumber,
                salesInvoiceAttachment: values.salesInvoiceAttachment,
                commissioningDate: values.commissioningDate?.format('YYYY-MM-DD'),
                warrantyExpiration: values.warrantyExpiration?.format('YYYY-MM-DD'),
                warrantyType: values.warrantyType || 'Warranty',
                ownership: 'Client',
                operations: 'Client'
              };
            });

            // For now, we'll add the first charger (you can modify this logic as needed)
            onAdd(selectedChargers[0]);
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
              mode="multiple"
              placeholder="Search and select charger..."
              showSearch
              optionFilterProp="label"
              maxTagCount={10}
              onChange={handleChargerChange}
              tagRender={(props) => {
                const { label } = props;
                return (
                  <span 
                    className="custom-plain-text-tag"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#000',
                      fontSize: '14px',
                      fontWeight: 'normal',
                      padding: '0',
                      margin: '0 4px 0 0',
                      borderRadius: '0',
                      boxShadow: 'none',
                      display: 'inline',
                      lineHeight: 'normal',
                      height: 'auto',
                      minHeight: 'auto'
                    }}
                  >
                    {label}
                  </span>
                );
              }}
              filterOption={(input, option) => {
                const label = option?.label?.toString() || '';
                return label.toLowerCase().includes(input.toLowerCase());
              }}
              style={{ width: '100%' }}
            >
              {chargerOptions.map(option => (
                <Option key={option.value} value={option.value} label={option.label}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'flex-start',
                    width: '100%',
                    minHeight: '40px'
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ 
                        fontSize: '14px', 
                        fontWeight: '600', 
                        color: '#262626',
                        marginBottom: '2px'
                      }}>
                        {option.make} {option.model} ({option.type})
                      </div>
                      <div style={{ fontSize: '11px', color: '#666' }}>
                        Serial: {option.serial}
                      </div>
                    </div>
                    
                    <div style={{
                      fontSize: '10px',
                      color: '#1890ff',
                      fontWeight: '600',
                      backgroundColor: '#e6f7ff',
                      padding: '2px 6px',
                      borderRadius: '3px',
                      border: '1px solid #91d5ff',
                      textAlign: 'center',
                      minWidth: '32px'
                    }}>
                      {option.type}
                    </div>
                  </div>
                </Option>
              ))}
            </Select>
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
              <Tooltip title="Add AMC">
                <Button
                  type="text"
                  icon={<PlusOutlined />}
                  size="small"
                  onClick={handleAddAMC}
                  style={{ color: '#E23151' }}
                />
              </Tooltip>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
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
          </div>

          {showAMCOption && (
            <Form.Item
              name="warrantyType"
              label="Warranty Type"
              initialValue="AMC"
            >
              <Select placeholder="Select warranty type">
                <Option value="Warranty">Warranty</Option>
                <Option value="AMC">AMC</Option>
                <Option value="Out of Warranty">Out of Warranty</Option>
              </Select>
            </Form.Item>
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
    </>
  );
};

export default ClientOperatedModal;
