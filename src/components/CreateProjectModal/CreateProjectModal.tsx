import React, { useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  Typography,
  message,
  Switch
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faXmark, faTrash } from '@fortawesome/free-solid-svg-icons';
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
  client: string;
  capacity: string;
  ownership: string;
}

const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  visible,
  onClose,
  onSave,
  defaultProgram
}) => {
  const [form] = Form.useForm();
  const [isClientCharger, setIsClientCharger] = useState(false);
  const [chargers, setChargers] = useState<ChargerData[]>([
    {
      id: '1',
      cpid: '',
      serialNumber: '',
      chargerType: '',
      make: '',
      model: '',
      client: '',
      capacity: '',
      ownership: ''
    }
  ]);
  const [customerOptions, setCustomerOptions] = useState([
    'TechCorp Solutions',
    'PowerGrid Distributors', 
    'Mike Chen',
    'Lisa Rodriguez'
  ]);

  const milestoneTemplateOptions = [
    'Standard Installation Milestones',
    'Express Installation Milestones',
    'Custom Project Milestones'
  ];

  const handleAddCharger = () => {
    const newCharger: ChargerData = {
      id: Date.now().toString(),
      cpid: '',
      serialNumber: '',
      chargerType: '',
      make: '',
      model: '',
      client: '',
      capacity: '',
      ownership: ''
    };
    setChargers([...chargers, newCharger]);
  };

  const handleRemoveCharger = (id: string) => {
    setChargers(chargers.filter(charger => charger.id !== id));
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
        endDate: values.endDate?.format('YYYY-MM-DD'),
        isClientCharger
      };
      onSave(projectData);
      message.success('Project created successfully!');
      onClose();
      form.resetFields();
      setIsClientCharger(false);
      setChargers([{
        id: '1',
        cpid: '',
        serialNumber: '',
        chargerType: '',
        make: '',
        model: '',
        client: '',
        capacity: '',
        ownership: ''
      }]);
    } catch (error) {
      message.error('Please fill in all required fields');
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setIsClientCharger(false);
        setChargers([{
        id: '1',
        cpid: '',
        serialNumber: '',
        chargerType: '',
        make: '',
        model: '',
        client: '',
        capacity: '',
        ownership: ''
      }]);
    onClose();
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
            // Complete charger configurations with make, model, serial, client, and type
    { 
      label: 'ABB Terra 44', 
      value: 'ABB_Terra44_DC', 
      category: 'Charger',
      make: 'ABB',
      model: 'Terra 44',
      serial: 'HFHEI124232',
      client: 'Mike Dauls',
      type: 'DC',
      capacity: '44 kW',
      ownership: 'Mike Dauls'
    },
    { 
      label: 'ABB Tera 7', 
      value: 'ABB_Tera7_AC', 
      category: 'Charger',
      make: 'ABB',
      model: 'Tera 7',
      serial: 'ASD-0232D',
      client: 'TechCorp Solutions',
      type: 'AC',
      capacity: '7 kW',
      ownership: 'Company'
    },
    { 
      label: 'Siemens Tera', 
      value: 'Siemens_Tera_AC', 
      category: 'Charger',
      make: 'Siemens',
      model: 'Tera',
      serial: 'ASD-0233D',
      client: 'PowerGrid Distributors',
      type: 'AC',
      capacity: '22 kW',
      ownership: 'PowerGrid Distributors'
    },
    { 
      label: 'Tesla Terra', 
      value: 'Tesla_Terra_DC', 
      category: 'Charger',
      make: 'Tesla',
      model: 'Terra',
      serial: 'ASD-0234D',
      client: 'Metro Transit Authority',
      type: 'DC',
      capacity: '150 kW',
      ownership: 'Company'
    },
    { 
      label: 'ABB Tera', 
      value: 'ABB_Tera_AC', 
      category: 'Charger',
      make: 'ABB',
      model: 'Tera',
      serial: 'ASD-0235D',
      client: 'UrbanCharge Networks',
      type: 'AC',
      capacity: '11 kW',
      ownership: 'UrbanCharge Networks'
    },
    { 
      label: 'Company Terra 50', 
      value: 'Company_Terra50_DC', 
      category: 'Charger',
      make: 'Company',
      model: 'Terra 50',
      serial: 'COMP-001',
      client: 'Company',
      type: 'DC',
      capacity: '50 kW',
      ownership: 'Company'
    },
    { 
      label: 'Company Tera 30', 
      value: 'Company_Tera30_DC', 
      category: 'Charger',
      make: 'Company',
      model: 'Tera 30',
      serial: 'COMP-002',
      client: 'Company',
      type: 'DC',
      capacity: '30 kW',
      ownership: 'Company'
    },
    { 
      label: 'ABB Terra 3', 
      value: 'ABB_Terra3_AC', 
      category: 'Charger',
      make: 'ABB',
      model: 'Terra 3',
      serial: 'ABB-003',
      client: 'Lisa Rodriguez',
      type: 'AC',
      capacity: '3 kW',
      ownership: 'Lisa Rodriguez'
    },
    { 
      label: 'Siemens Tera 15', 
      value: 'Siemens_Tera15_AC', 
      category: 'Charger',
      make: 'Siemens',
      model: 'Tera 15',
      serial: 'SIE-015',
      client: 'Green Energy Corp',
      type: 'AC',
      capacity: '15 kW',
      ownership: 'Green Energy Corp'
    },
    { 
      label: 'Tesla Wall Connector', 
      value: 'Tesla_WallConnector_AC', 
      category: 'Charger',
      make: 'Tesla',
      model: 'Wall Connector',
      serial: 'TES-022',
      client: 'Company',
      type: 'AC',
      capacity: '22 kW',
      ownership: 'Company'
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
          justifyContent: 'space-between',
          fontSize: '16px',
          fontWeight: '600',
          paddingRight: '40px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FontAwesomeIcon icon={faPlus} style={{ color: '#E23151', fontSize: '14px' }} />
            Create New Project
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '14px', color: '#666' }}>Client Operated</span>
            <Switch
              checked={isClientCharger}
              onChange={setIsClientCharger}
              size="small"
            />
          </div>
        </div>
      }
      open={visible}
      onCancel={handleCancel}
      maskClosable={true}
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
            <div style={{ display: 'grid', gridTemplateColumns: isClientCharger ? '1fr 1fr' : '1fr 1fr 1fr', gap: '8px' }}>
              {!isClientCharger && (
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
              )}

              {isClientCharger && (
                <Form.Item
                  label={<span>Client Name <span style={{ color: '#ff4d4f' }}>*</span></span>}
                  name="clientName"
                  rules={[{ required: true, message: 'Please select client name' }]}
                  style={{ marginBottom: '8px' }}
                >
                  <Select
                    showSearch
                    placeholder="Select client name"
                    optionFilterProp="children"
                    filterOption={(input, option) => {
                      const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                      return label.toLowerCase().includes(input.toLowerCase());
                    }}
                  >
                    {customerOptions.map(customer => (
                      <Option key={customer} value={customer}>{customer}</Option>
                    ))}
                  </Select>
                </Form.Item>
              )}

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
                label={<span>Milestone Template <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="milestoneTemplate"
                rules={[{ required: true, message: 'Please select milestone template' }]}
                style={{ marginBottom: '8px' }}
              >
                <Select
                  showSearch
                  placeholder="Select milestone template"
                  optionFilterProp="children"
                  filterOption={(input, option) => {
                    const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                    return label.toLowerCase().includes(input.toLowerCase());
                  }}
                >
                  {milestoneTemplateOptions.map(template => (
                    <Option key={template} value={template}>
                      {template}
                    </Option>
                  ))}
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
              icon={<FontAwesomeIcon icon={faPlus} />}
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
              gridTemplateColumns: isClientCharger ? '1fr auto' : '1fr 300px auto',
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
              {!isClientCharger && <div style={{ textAlign: 'left' }}>CPID</div>}
              <div style={{ textAlign: 'left' }}>Actions</div>
            </div>

            {chargers.map((charger, index) => (
              <div key={charger.id} style={{
                display: 'grid',
                gridTemplateColumns: isClientCharger ? '1fr auto' : '1fr 300px auto',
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
                  value={charger.chargerType ? [`${charger.make}_${charger.model}_${charger.chargerType}`] : []}
                  tagRender={(props) => {
                    const { label, value } = props;
                    // Check if this is the main charger value (contains underscore)
                    if (value && value.toString().includes('_')) {
                      const chargerOption = chargerOptions.find(opt => opt.value === value);
                      if (chargerOption) {
                        return (
                          <span style={{ 
                            display: 'inline',
                            marginRight: '8px',
                            color: '#262626'
                          }}>
                            {chargerOption.make} {chargerOption.model} {chargerOption.type}
                          </span>
                        );
                      }
                    }
                    // For individual property values, don't render them as tags
                    return <span style={{ display: 'none' }}></span>;
                  }}
                  onChange={(values) => {
                    // Handle complete charger configurations
                    const chargerValue = values.find(v => v.toString().includes('_')) || '';
                    let chargerType = '';
                    let make = '';
                    let model = '';
                    let serialNumber = '';
                    let customer = '';
                    let capacity = '';
                    let ownership = '';
                    
                    if (chargerValue) {
                      const parts = chargerValue.toString().split('_');
                      if (parts.length >= 3) {
                        make = parts[0];
                        model = parts[1];
                        chargerType = parts[2];
                        
                        // Find the corresponding charger option to get serial, client, capacity, and ownership
                        const chargerOption = chargerOptions.find(opt => opt.value === chargerValue);
                        if (chargerOption) {
                          serialNumber = chargerOption.serial || '';
                          customer = chargerOption.client || '';
                          capacity = chargerOption.capacity || '';
                          ownership = chargerOption.ownership || '';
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
                        client: customer,
                        capacity,
                        ownership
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
                    // For all options, create structured layout based on category
                    return (
                      <Option key={option.value} value={option.value} label={`${option.make} ${option.model} ${option.type}`}>
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'flex-start',
                          width: '100%',
                          minHeight: '40px'
                        }}>
                          <div style={{ flex: 1 }}>
                            {/* Main display - different for each category */}
                            <div style={{ 
                              fontSize: '14px', 
                              fontWeight: '600', 
                              color: '#262626',
                              marginBottom: '2px'
                            }}>
                              {option.label}
                            </div>
                            
                            {/* Secondary info line */}
                            <div style={{ fontSize: '11px', color: '#666' }}>
                              <div>{option.serial}, {option.capacity}, {option.ownership}</div>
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
                            

                          </div>
                        </div>
                      </Option>
                    );
                  })}
                </Select>



                {!isClientCharger && (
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
                )}

                <Button
                  type="text"
                  danger
                  size="small"
                  onClick={() => handleRemoveCharger(charger.id)}
                  icon={<FontAwesomeIcon icon={faTrash} />}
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
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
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

    </>
  );
};

export default CreateProjectModal;
