import React, { useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  Typography,
  message
} from 'antd';
import { PlusOutlined, CloseOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { colors } from '../../styles/theme';

const { Option } = Select;
const { Text } = Typography;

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
  customer: string;
}

const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  visible,
  onClose,
  onSave,
  defaultProgram
}) => {
  const [form] = Form.useForm();
  const [customerForm] = Form.useForm();
  const [chargers, setChargers] = useState<ChargerData[]>([
    {
      id: '1',
      cpid: '',
      serialNumber: '',
      chargerType: '',
      make: '',
      model: '',
      customer: ''
    }
  ]);
  const [isAddCustomerModalOpen, setIsAddCustomerModalOpen] = useState(false);
  const [customerOptions, setCustomerOptions] = useState([
    'TechCorp Solutions',
    'PowerGrid Distributors', 
    'Mike Chen',
    'Lisa Rodriguez'
  ]);

  const handleAddCharger = () => {
    const newCharger: ChargerData = {
      id: Date.now().toString(),
      cpid: '',
      serialNumber: '',
      chargerType: '',
      make: '',
      model: '',
      customer: ''
    };
    setChargers([...chargers, newCharger]);
  };

  const handleRemoveCharger = (id: string) => {
    setChargers(chargers.filter(charger => charger.id !== id));
  };

  const handleChargerChange = (id: string, field: keyof ChargerData, value: string) => {
    if (field === 'customer' && value === 'add-customer') {
      setIsAddCustomerModalOpen(true);
      return;
    }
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
        model: '',
        customer: ''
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
      model: '',
      customer: ''
    }]);
    onClose();
  };

  const handleAddCustomer = async () => {
    try {
      const values = await customerForm.validateFields();
      const newCustomerName = values.customerName;
      
      // Add new client to the options
      setCustomerOptions(prev => [...prev, newCustomerName]);
      
              // Set the newly created client as selected in the main form
      form.setFieldsValue({ customer: newCustomerName });
      
              // Close the client modal and reset the form
      setIsAddCustomerModalOpen(false);
      customerForm.resetFields();
      
              message.success(`Client "${newCustomerName}" added successfully!`);
    } catch (error) {
      message.error('Please fill in all required fields');
    }
  };

  const stationOptions = [
    { name: 'Downtown Station', address: '123 Main St, Downtown, Springfield' },
    { name: 'Mall Station', address: '45 Market Ave, Central Mall, Springfield' },
    { name: 'Airport Station', address: '1 Terminal Rd, Intl Airport, Springfield' },
    { name: 'University Station', address: '500 Campus Dr, University District, Springfield' },
    { name: 'Business Park Station', address: '890 Corporate Blvd, Business District, Springfield' },
    { name: 'Transit Hub Station', address: '200 Transit Way, Central Hub, Springfield' },
    { name: 'Residential Complex Station', address: '15 Oak Street, Suburban Hills, Springfield' },
    { name: 'Logistics Center Station', address: '500 Warehouse Rd, Industrial Zone, Springfield' },
    { name: 'Community Center Station', address: '75 Community Dr, Eastside, Springfield' },
    { name: 'Shopping Center Station', address: '300 Retail Plaza, West End, Springfield' },
    { name: 'City Center Station', address: '100 Main Plaza, City Center, Springfield' },
    { name: 'Neighborhood Station', address: '25 Pine Avenue, Northside, Springfield' },
    { name: 'Distribution Center Station', address: '750 Logistics Dr, South Industrial, Springfield' },
    { name: 'Local Station', address: '42 Maple Street, Westside, Springfield' },
    { name: 'Government Complex Station', address: '400 Government Ave, Civic Center, Springfield' },
  ];

  const stationDirectory = stationOptions.reduce<Record<string, string>>((acc, s) => {
    acc[s.name] = s.address;
    return acc;
  }, {});

  // Combined charger options for multi-select
  const chargerOptions = [
            // Add Client option - moved to top
    { label: '+ Add Customer', value: 'add-customer', category: 'Customer' },
    
            // Complete charger configurations with make, model, serial, client, and type
    { 
      label: 'ABB Terra 44', 
      value: 'ABB_Terra44_AC', 
      category: 'Charger',
      make: 'ABB',
      model: 'Terra 44',
      serial: 'HFHEI124232',
      customer: 'Mike Dauls',
      type: 'AC',
      ownership: 'Customer Owned'
    },
    { 
      label: 'ABB Tera 7', 
      value: 'ABB_Tera7_DC', 
      category: 'Charger',
      make: 'ABB',
      model: 'Tera 7',
      serial: 'ASD-0232D',
      customer: 'TechCorp Solutions',
      type: 'DC',
      ownership: 'Customer Owned'
    },
    { 
      label: 'Siemens Tera', 
      value: 'Siemens_Tera_AC', 
      category: 'Charger',
      make: 'Siemens',
      model: 'Tera',
      serial: 'ASD-0233D',
      customer: 'PowerGrid Distributors',
      type: 'AC',
      ownership: 'Customer Owned'
    },
    { 
      label: 'Tesla Terra', 
      value: 'Tesla_Terra_DC', 
      category: 'Charger',
      make: 'Tesla',
      model: 'Terra',
      serial: 'ASD-0234D',
      customer: 'Metro Transit Authority',
      type: 'DC',
      ownership: 'Customer Owned'
    },
    { 
      label: 'ABB Tera', 
      value: 'ABB_Tera_AC', 
      category: 'Charger',
      make: 'ABB',
      model: 'Tera',
      serial: 'ASD-0235D',
      customer: 'UrbanCharge Networks',
      type: 'AC',
      ownership: 'Customer Owned'
    },
    { 
      label: 'Company Terra 50', 
      value: 'Company_Terra50_DC', 
      category: 'Charger',
      make: 'Company',
      model: 'Terra 50',
      serial: 'COMP-001',
      customer: 'Company',
      type: 'DC',
      ownership: 'Company Owned'
    },
    { 
      label: 'Company Tera 30', 
      value: 'Company_Tera30_AC', 
      category: 'Charger',
      make: 'Company',
      model: 'Tera 30',
      serial: 'COMP-002',
      customer: 'Company',
      type: 'AC',
      ownership: 'Company Owned'
    }
  ];

  // Do not prefill any dropdowns

  return (
    <>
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
              gridTemplateColumns: '1fr 200px 200px auto',
              gap: '4px',
              padding: '6px',
              backgroundColor: '#ffffff',
              borderBottom: '1px solid #f0f0f0',
              fontSize: '11px',
              fontWeight: '600',
              color: '#262626',
              borderRadius: '4px'
            }}>
              <div style={{ textAlign: 'left' }}>Charger</div>
              <div style={{ textAlign: 'left' }}>Owned by</div>
              <div style={{ textAlign: 'left' }}>CPID</div>
              <div style={{ textAlign: 'left' }}>Actions</div>
            </div>

            {chargers.map((charger, index) => (
              <div key={charger.id} style={{
                display: 'grid',
                gridTemplateColumns: '1fr 200px 215px auto',
                gap: '4px',
                padding: '6px',
                borderBottom: index < chargers.length - 1 ? '1px solid #f0f0f0' : 'none',
                alignItems: 'center',
                backgroundColor: '#ffffff',
                borderRadius: '4px',
                marginBottom: '2px'
              }}>
                <Select
                  mode="multiple"
                  value={[
                    charger.chargerType,
                    charger.make,
                    charger.model,
                    charger.serialNumber,
                    charger.customer
                  ].filter(Boolean)}
                  onChange={(values) => {
                    // Check if add-client was selected
                    if (values.includes('add-customer')) {
                      setIsAddCustomerModalOpen(true);
                      return;
                    }
                    
                    // Handle complete charger configurations
                    const chargerValue = values.find(v => v.toString().includes('_')) || '';
                    let chargerType = '';
                    let make = '';
                    let model = '';
                    let serialNumber = '';
                    let customer = '';
                    
                    if (chargerValue) {
                      const parts = chargerValue.toString().split('_');
                      if (parts.length >= 3) {
                        make = parts[0];
                        model = parts[1];
                        chargerType = parts[2];
                        
                        // Find the corresponding charger option to get serial and client
                        const chargerOption = chargerOptions.find(opt => opt.value === chargerValue);
                        if (chargerOption) {
                          serialNumber = chargerOption.serial || '';
                          customer = chargerOption.customer || '';
                        }
                      }
                    }
                    
                    // Update charger with new values
                    setChargers(chargers.map(c =>
                      c.id === charger.id ? {
                        ...c,
                        chargerType,
                        make,
                        model,
                        serialNumber,
                        customer
                      } : c
                    ));
                  }}
                  placeholder="Search all charger options..."
                  size="small"
                  showSearch
                  optionFilterProp="label"
                  filterOption={(input, option) => {
                    const label = option?.label?.toString() || '';
                    return label.toLowerCase().includes(input.toLowerCase());
                  }}
                  style={{ 
                    width: '100%',
                    textAlign: 'left'
                  }}
                >
                  {chargerOptions.map(option => {
                    // Special handling for add-client option
                    if (option.value === 'add-customer') {
                      return (
                        <Option key={option.value} value={option.value} label={option.label}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: colors.primary.main, fontWeight: '500' }}>{option.label}</span>
                            <span style={{ fontSize: '10px', color: '#8c8c8c' }}>{option.category}</span>
                          </div>
                        </Option>
                      );
                    }

                    // For all other options, create structured layout based on category
                    return (
                      <Option key={option.value} value={option.value} label={option.label}>
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'flex-start',
                          width: '100%',
                          minHeight: '40px'
                        }}>
                          <div style={{ flex: 1 }}>
                            {/* Main display - different for each category */}
                            {option.category === 'Charger' && (
                              <div style={{ 
                                fontSize: '14px', 
                                fontWeight: '600', 
                                color: '#262626',
                                marginBottom: '2px'
                              }}>
                                {option.label}
                              </div>
                            )}
                            
                            {option.category === 'Customer' && (
                              <div style={{ 
                                fontSize: '14px', 
                                fontWeight: '600', 
                                color: '#262626',
                                marginBottom: '2px'
                              }}>
                                {option.label}
                              </div>
                            )}
                            
                            {/* Secondary info line */}
                            <div style={{ fontSize: '11px', color: '#666' }}>
                              {option.category === 'Charger' && (
                                <div>{option.serial}, {option.customer}</div>
                              )}
                              {option.category === 'Customer' && (
                                <div>Customer</div>
                              )}
                            </div>
                          </div>
                          
                          {/* Right corner badges for charger type and ownership */}
                          <div style={{
                            display: 'flex',
                            flexDirection: 'row',
                            gap: '4px',
                            marginLeft: '8px',
                            alignItems: 'center'
                          }}>
                            {/* Charger Type Badge */}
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
                              {option.category === 'Charger' ? option.type : option.category}
                            </div>
                            
                            {/* Ownership Badge */}
                            {option.category === 'Charger' && (
                              <div style={{
                                fontSize: '10px',
                                color: option.ownership === 'Company Owned' ? '#52c41a' : '#fa8c16',
                                fontWeight: '600',
                                backgroundColor: option.ownership === 'Company Owned' ? '#f6ffed' : '#fff7e6',
                                padding: '2px 6px',
                                borderRadius: '3px',
                                border: `1px solid ${option.ownership === 'Company Owned' ? '#b7eb8f' : '#ffd591'}`,
                                textAlign: 'center',
                                minWidth: '32px'
                              }}>
                                {option.ownership === 'Company Owned' ? 'Company' : 'Customer'}
                              </div>
                            )}
                          </div>
                        </div>
                      </Option>
                    );
                  })}
                </Select>

                <Select
                  value={charger.customer || ''}
                  onChange={(value) => handleChargerChange(charger.id, 'customer', value)}
                  placeholder="Select owner"
                  size="small"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) => {
                    const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                    return label.toLowerCase().includes(input.toLowerCase());
                  }}
                  style={{ 
                    width: '100%',
                    textAlign: 'left'
                  }}
                >
                  <Option value="Company">Company</Option>
                  <Option value="TechCorp Solutions">TechCorp Solutions</Option>
                  <Option value="PowerGrid Distributors">PowerGrid Distributors</Option>
                  <Option value="Metro Transit Authority">Metro Transit Authority</Option>
                  <Option value="UrbanCharge Networks">UrbanCharge Networks</Option>
                  <Option value="SmartCity Infrastructure">SmartCity Infrastructure</Option>
                  <Option value="Green Energy Corp">Green Energy Corp</Option>
                  <Option value="EV Solutions Ltd">EV Solutions Ltd</Option>
                  <Option value="ChargePoint Partners">ChargePoint Partners</Option>
                  <Option value="Electro Mobility">Electro Mobility</Option>
                  <Option value="Sustainable Transport">Sustainable Transport</Option>
                  <Option value="Mike Dauls">Mike Dauls</Option>
                  <Option value="Sarah Johnson">Sarah Johnson</Option>
                  <Option value="David Chen">David Chen</Option>
                  <Option value="Emily Rodriguez">Emily Rodriguez</Option>
                  <Option value="Michael Thompson">Michael Thompson</Option>
                </Select>

                <Input
                  value={charger.cpid}
                  onChange={(e) => handleChargerChange(charger.id, 'cpid', e.target.value)}
                  placeholder="Enter CPID"
                  size="small"
                  style={{ 
                    width: '100%',
                    textAlign: 'left'
                  }}
                />

                <Button
                  type="text"
                  danger
                  size="small"
                  onClick={() => handleRemoveCharger(charger.id)}
                  icon={<DeleteOutlined />}
                  style={{ 
                    padding: '4px 8px',
                    textAlign: 'left'
                  }}
                />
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

            {/* Add Client Modal */}
    <Modal
              title="Add New Client"
      open={isAddCustomerModalOpen}
      onOk={handleAddCustomer}
      onCancel={() => setIsAddCustomerModalOpen(false)}
      okText="Add"
      okButtonProps={{ 
        type: 'primary', 
        style: { 
          color: '#fff', 
          backgroundColor: colors.primary.main, 
          borderColor: colors.primary.main 
        } 
      }}
    >
      <Form form={customerForm} layout="vertical">
        <Form.Item 
          name="customerName" 
          label="Client Name" 
          rules={[{ required: true, message: 'Please enter client name' }]}
        >
          <Input placeholder="Enter client name" />
        </Form.Item>
        <Form.Item 
          name="contactPerson" 
          label="Contact Person" 
          rules={[{ required: true, message: 'Please enter contact person' }]}
        >
          <Input placeholder="Enter contact person" />
        </Form.Item>
        <Form.Item 
          name="mailId" 
          label="Mail ID" 
          rules={[{ required: true, type: 'email', message: 'Please enter valid email' }]}
        >
          <Input placeholder="Enter email" />
        </Form.Item>
        <Form.Item 
          name="phoneNumber" 
          label="Phone Number" 
          rules={[{ required: true, message: 'Please enter phone number' }]}
        >
          <Input placeholder="Enter phone number" />
        </Form.Item>
      </Form>
    </Modal>
    </>
  );
};

export default CreateProjectModal;
