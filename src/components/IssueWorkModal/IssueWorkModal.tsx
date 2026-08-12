import React, { useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  message,
  Row,
  Col,
  Switch,
  Radio,
  Upload,
  Typography
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash, faCalendar, faPlus } from '@fortawesome/free-solid-svg-icons';
import { InboxOutlined } from '@ant-design/icons';
import './IssueWorkModal.css';

const { TextArea } = Input;
const { Option } = Select;
const { Text } = Typography;
const { RangePicker } = DatePicker;
const { Dragger } = Upload;

interface IssueWorkModalProps {
  visible: boolean;
  onClose: () => void;
  onOk: (data: any) => void;
  initialData?: {
    id: string;
    serialNumber: string;
    workTitle: string;
    stationName: string;
    location: string;
    cpId: string;
    priority: number;
    maintenanceDue?: string;
  };
}

const IssueWorkModal: React.FC<IssueWorkModalProps> = ({
  visible,
  onClose,
  onOk,
  initialData
}) => {
  const [form] = Form.useForm();

  const handleOk = () => {
    form.validateFields().then(values => {
      const formData = {
        ...values,
        originalData: initialData
      };
      onOk(formData);
      message.success('Work issued successfully!');
      form.resetFields();
      onClose();
    }).catch(error => {
      console.error('Validation failed:', error);
    });
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  // Set initial values when modal opens
  React.useEffect(() => {
    if (visible && initialData) {
      form.setFieldsValue({
        operationType: true,
        title: initialData.workTitle || 'Preventive Maintenance',
        description: `Preventive Maintenance for charger ${initialData.cpId}`,
        chargingStation: `${initialData.stationName} | ${initialData.location}`,
        chargePoint: initialData.cpId,
        priority: initialData.priority === 1 ? 'Highest' :
                 initialData.priority === 2 ? 'High' :
                 initialData.priority === 3 ? 'Medium' : 'Low',
        serviceType: 'internal'
      });
    }
  }, [visible, initialData, form]);

  return (
    <Modal
      title="Create/Edit Preventive Maintenance Work"
      open={visible}
      onCancel={handleCancel}
      width={700}
      className="issue-work-modal"
      style={{ top: 20 }}
      centered={false}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Cancel
        </Button>,
        <Button
          key="ok"
          type="primary"
          onClick={handleOk}
          style={{
            backgroundColor: '#E23151',
            borderColor: '#E23151'
          }}
        >
          OK
        </Button>
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        className="issue-work-form"
      >
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
          <Text style={{ marginRight: 8 }}>Charger Operation Type</Text>
          <Form.Item name="operationType" valuePropName="checked" noStyle>
            <Switch size="small" checkedChildren="Network" unCheckedChildren="Local" />
          </Form.Item>
        </div>

        <Form.Item
          label="Title"
          name="title"
          rules={[{ required: true, message: 'Please enter a title' }]}
        >
          <Input
            placeholder="Enter work title"
            maxLength={100}
            showCount
          />
        </Form.Item>

        <Form.Item
          label="Description"
          name="description"
          rules={[{ required: true, message: 'Please enter a description' }]}
        >
          <TextArea
            placeholder="Enter work description"
            rows={3}
            maxLength={250}
            showCount
          />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Charging Station"
              name="chargingStation"
              rules={[{ required: true, message: 'Please select a charging station' }]}
            >
              <Input
                placeholder="Select charging station"
                readOnly
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Charge Point"
              name="chargePoint"
              rules={[{ required: true, message: 'Please enter charge point ID' }]}
            >
              <Input
                placeholder="Enter charge point ID"
                readOnly
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label="Priority"
          name="priority"
          rules={[{ required: true, message: 'Please select priority' }]}
        >
          <Select placeholder="Select priority">
            <Option value="Highest">Highest</Option>
            <Option value="High">High</Option>
            <Option value="Medium">Medium</Option>
            <Option value="Low">Low</Option>
          </Select>
        </Form.Item>

        <Form.Item
          label="Date Range"
          name="dateRange"
          rules={[{ required: true, message: 'Please select date range' }]}
        >
          <RangePicker
            style={{ width: '100%' }}
            suffixIcon={<FontAwesomeIcon icon={faCalendar} />}
            placeholder={['Start date', 'End date']}
          />
        </Form.Item>

        <Form.Item
          label="Choose template"
          name="template"
          rules={[{ required: true, message: 'Please select a template' }]}
        >
          <Select placeholder="Select template">
            <Option value="routine_maintenance">Routine Maintenance Check</Option>
            <Option value="preventive_maintenance">Preventive Maintenance Checklist</Option>
            <Option value="safety_inspection">Safety Inspection</Option>
          </Select>
        </Form.Item>

        <Form.Item
          label="Service Type"
          name="serviceType"
          rules={[{ required: true, message: 'Please select service type' }]}
        >
          <Radio.Group>
            <Radio value="internal">Internal</Radio>
            <Radio value="external">External</Radio>
          </Radio.Group>
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Team Lead"
              name="teamLead"
              rules={[{ required: true, message: 'Please select team lead' }]}
            >
              <Select placeholder="Choose lead">
                <Option value="lead1">Lead 1</Option>
                <Option value="lead2">Lead 2</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Team Members"
              name="teamMembers"
              rules={[{ required: true, message: 'Please select team members' }]}
            >
              <Select
                mode="multiple"
                placeholder="Choose team members"
                maxTagCount="responsive"
              >
                <Option value="member1">Member 1</Option>
                <Option value="member2">Member 2</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <div style={{ marginTop: 8 }}>
          <Text style={{ marginBottom: 8, display: 'block' }}>Attachments</Text>
          <Dragger
            name="file"
            multiple={true}
            action="https://run.mocky.io/v3/435e224c-44fb-4773-9faf-380c5e6a2188"
            onChange={(info) => {
              const { status } = info.file;
              if (status !== 'uploading') {
                console.log(info.file, info.fileList);
              }
              if (status === 'done') {
                message.success(`${info.file.name} file uploaded successfully.`);
              } else if (status === 'error') {
                message.error(`${info.file.name} file upload failed.`);
              }
            }}
            style={{ padding: '24px 0' }}
          >
            <p className="ant-upload-drag-icon" style={{ color: '#E23151' }}>
              <InboxOutlined style={{ fontSize: '48px', color: '#E23151' }} />
            </p>
            <p className="ant-upload-text">Click or drag file to this area to upload</p>
            <p className="ant-upload-hint">
              Images, doc, docx, pdf, xls, xlsx, txt, csv files are allowed. Upload less than 10 files
            </p>
          </Dragger>
        </div>
      </Form>
    </Modal>
  );
};

export default IssueWorkModal;
