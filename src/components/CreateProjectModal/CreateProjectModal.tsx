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
  Switch,
  Checkbox
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faTrash } from '@fortawesome/free-solid-svg-icons';
import './CreateProjectModal.css';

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
  client?: string;
  capacity?: string;
  power?: string;
  ownership?: string;
}

const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  visible,
  onClose,
  onSave,
  defaultProgram
}) => {
  const [form] = Form.useForm();
  const [isClientCharger, setIsClientCharger] = useState(false);
  const [assignLater, setAssignLater] = useState(false);
  const [chargers, setChargers] = useState<ChargerData[]>([
    {
      id: '1',
      cpid: '',
      serialNumber: '',
      chargerType: '',
      make: '',
      model: '',
      power: ''
    }
  ]);
  const [customerOptions] = useState([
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
      power: '',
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
        chargers: assignLater ? [] : chargers,
        startDate: values.startDate?.format('YYYY-MM-DD'),
        signatureDate: values.signatureDate?.format('YYYY-MM-DD'),
        isClientCharger,
        assignLater
      };
      onSave(projectData);
      message.success('Project created successfully!');
      onClose();
      form.resetFields();
      setIsClientCharger(false);
      setAssignLater(false);
      setChargers([{
        id: '1',
        cpid: '',
        serialNumber: '',
        chargerType: '',
        make: '',
        model: '',
        power: ''
      }]);
    } catch (error) {
      message.error('Please fill in all required fields');
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setIsClientCharger(false);
    setAssignLater(false);
    setChargers([{
      id: '1',
      cpid: '',
      serialNumber: '',
      chargerType: '',
      make: '',
      model: '',
      power: ''
    }]);
    onClose();
  };


  // eslint-disable-next-line @typescript-eslint/no-unused-vars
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

  //   // const stationDirectory = stationOptions.reduce<Record<string, string>>((acc, s) => {
  //   acc[s.name] = s.address;
  //   return acc;
  // }, {});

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
        className="create-project-modal"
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
        styles={{ body: { padding: '8px' } }}
      >
        <div style={{ marginBottom: '12px' }}>
          <Checkbox
            checked={assignLater}
            onChange={e => setAssignLater(e.target.checked)}
          >
            I will assign charger details later
          </Checkbox>
        </div>
        <Form
          form={form}
          layout="vertical"
          initialValues={{}}
          requiredMark={false}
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
          {!assignLater && (
            <div style={{ marginBottom: '8px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px'
              }}>
                <Text strong style={{ fontSize: '18px', color: '#262626' }}>
                  Charger Details
                </Text>
                <Button
                  type="text"
                  onClick={handleAddCharger}
                  size="small"
                  style={{
                    color: '#E23151',
                    fontWeight: '500',
                    fontSize: '14px'
                  }}
                >
                  <FontAwesomeIcon icon={faPlus} style={{ marginRight: '6px' }} />
                  Add Charger
                </Button>
              </div>

              <div style={{
                backgroundColor: '#ffffff',
                borderRadius: '6px',
                border: '1px solid #f0f0f0',
                overflow: 'hidden'
              }}>
                {/* Table Header */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 0.8fr 0.8fr 1fr 0.8fr 1.2fr 60px',
                  backgroundColor: '#fafafa',
                  borderBottom: '1px solid #f0f0f0',
                  padding: '8px 12px'
                }}>
                  <div style={{ fontWeight: '600', fontSize: '12px', color: '#595959', borderRight: '1px solid #f0f0f0' }}>CPID</div>
                  <div style={{ fontWeight: '600', fontSize: '12px', color: '#595959', borderRight: '1px solid #f0f0f0', paddingLeft: '8px' }}>Charger Type</div>
                  <div style={{ fontWeight: '600', fontSize: '12px', color: '#595959', borderRight: '1px solid #f0f0f0', paddingLeft: '8px' }}>Make</div>
                  <div style={{ fontWeight: '600', fontSize: '12px', color: '#595959', borderRight: '1px solid #f0f0f0', paddingLeft: '8px' }}>Model</div>
                  <div style={{ fontWeight: '600', fontSize: '12px', color: '#595959', borderRight: '1px solid #f0f0f0', paddingLeft: '8px' }}>Power</div>
                  <div style={{ fontWeight: '600', fontSize: '12px', color: '#595959', borderRight: '1px solid #f0f0f0', paddingLeft: '8px' }}>Serial Number</div>
                  <div style={{ fontWeight: '600', fontSize: '12px', color: '#595959', textAlign: 'center' }}>Actions</div>
                </div>

                {/* Table Body */}
                <div style={{ padding: '4px' }}>
                  {chargers.map((charger, index) => (
                    <div key={charger.id} style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 0.8fr 0.8fr 1fr 0.8fr 1.2fr 60px',
                      gap: '8px',
                      padding: '8px',
                      alignItems: 'center',
                      borderBottom: index < chargers.length - 1 ? '1px solid #f0f0f0' : 'none'
                    }}>
                      <Input
                        value={charger.cpid}
                        onChange={(e) => handleChargerChange(charger.id, 'cpid', e.target.value)}
                        placeholder="Enter CPID"
                        size="middle"
                        style={{ borderRadius: '6px' }}
                      />
                      <Select
                        value={charger.chargerType || undefined}
                        onChange={(val) => handleChargerChange(charger.id, 'chargerType', val)}
                        placeholder=""
                        size="middle"
                        style={{ width: '100%' }}
                      >
                        <Option value="AC">AC</Option>
                        <Option value="DC">DC</Option>
                      </Select>
                      <Select
                        value={charger.make || undefined}
                        onChange={(val) => handleChargerChange(charger.id, 'make', val)}
                        placeholder=""
                        size="middle"
                        style={{ width: '100%' }}
                      >
                        <Option value="ABB">ABB</Option>
                        <Option value="Siemens">Siemens</Option>
                        <Option value="Tesla">Tesla</Option>
                        <Option value="Company">Company</Option>
                      </Select>
                      <Select
                        value={charger.model || undefined}
                        onChange={(val) => handleChargerChange(charger.id, 'model', val)}
                        placeholder=""
                        size="middle"
                        style={{ width: '100%' }}
                      >
                        <Option value="Terra 44">Terra 44</Option>
                        <Option value="Tera 7">Tera 7</Option>
                        <Option value="Wall Connector">Wall Connector</Option>
                      </Select>
                      <Input
                        value={charger.power}
                        onChange={(e) => handleChargerChange(charger.id, 'power', e.target.value)}
                        placeholder="Power"
                        size="middle"
                        style={{ borderRadius: '6px' }}
                      />
                      <Select
                        value={charger.serialNumber || undefined}
                        onChange={(val) => handleChargerChange(charger.id, 'serialNumber', val)}
                        placeholder=""
                        size="middle"
                        style={{ width: '100%' }}
                      >
                        <Option value="HFHEI124232">HFHEI124232</Option>
                        <Option value="ASD-0232D">ASD-0232D</Option>
                      </Select>
                      <div style={{ textAlign: 'center' }}>
                        <Button
                          type="text"
                          danger
                          icon={<FontAwesomeIcon icon={faTrash} />}
                          onClick={() => handleRemoveCharger(charger.id)}
                          style={{ opacity: 0.2 }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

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
                  label="Signature date (Optional)"
                  name="signatureDate"
                >
                  <DatePicker
                    placeholder="Signature date"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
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
          </div>

          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px',
            marginTop: '8px'
          }}>
            <Button onClick={handleCancel} style={{ borderRadius: '6px' }}>
              Cancel
            </Button>
            <Button
              type="primary"
              onClick={handleSave}
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                borderRadius: '6px',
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
