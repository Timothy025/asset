import React, { useState, useEffect, useMemo } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  Radio,
  Button,
  Table,
  Tag,
  Space,
  Popconfirm,
  message,
  Tooltip,
  Row,
  Col,
  ConfigProvider
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faEdit,
  faTrash,
  faSearch,
  faSliders,
  faInfoCircle
} from '@fortawesome/free-solid-svg-icons';
import { WORK_MOCK_TEMPLATES } from '../../data/mockTemplateData';
import useLocalStorage from '../../hooks/useLocalStorage';
import './PMPolicyManagementModal.css';

const { Option } = Select;

export interface PMPolicy {
  id: string;
  name: string;
  frequency: string;
  templateId: string;
  templateTitle: string;
  targetType: 'Station' | 'Asset';
  assetType?: 'Chargers' | 'Spares';
  spareTypes?: string[];
  chargerCategory?: 'AC' | 'DC' | 'All';
  oems?: string[];
  createdAt: string;
}

export const INITIAL_PM_POLICIES: PMPolicy[] = [
  {
    id: 'POL-001',
    name: 'Quarterly AC Station General PM',
    frequency: 'Quarterly',
    templateId: 'work-template-1',
    templateTitle: 'Standard AC Charger PM Checklist',
    targetType: 'Station',
    createdAt: '2026-01-15'
  },
  {
    id: 'POL-002',
    name: 'Bi-Annual DC Fast Charger OEM Maintenance',
    frequency: 'Bi-Annually',
    templateId: 'work-template-2',
    templateTitle: 'DC Fast Charger PM Routine',
    targetType: 'Asset',
    assetType: 'Chargers',
    chargerCategory: 'DC',
    oems: ['ABB', 'Delta', 'Tritium'],
    createdAt: '2026-02-01'
  },
  {
    id: 'POL-003',
    name: 'Monthly Spare Parts & Cable Inspection',
    frequency: 'Monthly',
    templateId: 'work-template-3',
    templateTitle: 'Transformer & Switchgear Check',
    targetType: 'Asset',
    assetType: 'Spares',
    spareTypes: ['Cable Assemblies', 'Power Modules', 'Connectors & Guns'],
    createdAt: '2026-02-10'
  }
];

const SPARE_OPTIONS = [
  'All Spares',
  'Cable Assemblies',
  'Power Modules',
  'Connectors & Guns',
  'Controllers & PCBA',
  'Air & Dust Filters',
  'Surge Protection Devices (SPD)',
  'Circuit Breakers & Contactors',
  'Cooling Fans & Liquid Heat Exchangers',
  'Metering & Sensors'
];

const OEM_OPTIONS = [
  'All OEMs',
  'ABB',
  'Delta',
  'Tritium',
  'Schneider Electric',
  'Kempower',
  'Alpitronic',
  'Phihong',
  'Tellus'
];

const FREQUENCY_OPTIONS = [
  'Monthly',
  'Every 2 Months',
  'Quarterly',
  'Bi-Annually',
  'Annually'
];

interface PMPolicyManagementModalProps {
  visible: boolean;
  onClose: () => void;
}

const PMPolicyManagementModal: React.FC<PMPolicyManagementModalProps> = ({
  visible,
  onClose
}) => {
  const [policies, setPolicies] = useLocalStorage<PMPolicy[]>(
    'pm_policies_v1',
    INITIAL_PM_POLICIES
  );
  const [searchText, setSearchText] = useState('');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<PMPolicy | null>(null);

  const [form] = Form.useForm();
  const targetTypeWatch = Form.useWatch('targetType', form);
  const assetTypeWatch = Form.useWatch('assetType', form);

  // Filtered policies list for search
  const filteredPolicies = useMemo(() => {
    if (!searchText) return policies;
    const lower = searchText.toLowerCase();
    return policies.filter(
      (p) =>
        p.name.toLowerCase().includes(lower) ||
        p.frequency.toLowerCase().includes(lower) ||
        p.templateTitle.toLowerCase().includes(lower) ||
        p.targetType.toLowerCase().includes(lower) ||
        (p.assetType && p.assetType.toLowerCase().includes(lower))
    );
  }, [policies, searchText]);

  // Open Create Policy Form
  const handleCreateNew = () => {
    setEditingPolicy(null);
    form.resetFields();
    form.setFieldsValue({
      targetType: 'Station',
      assetType: 'Chargers',
      chargerCategory: 'All',
      oems: ['All OEMs'],
      spareTypes: ['All Spares'],
      frequency: 'Quarterly',
      templateId: WORK_MOCK_TEMPLATES[0]?.templateId || 'work-template-1'
    });
    setIsEditorOpen(true);
  };

  // Open Edit Policy Form
  const handleEdit = (policy: PMPolicy) => {
    setEditingPolicy(policy);
    form.resetFields();
    form.setFieldsValue({
      name: policy.name,
      frequency: policy.frequency,
      templateId: policy.templateId,
      targetType: policy.targetType,
      assetType: policy.assetType || 'Chargers',
      chargerCategory: policy.chargerCategory || 'All',
      oems: policy.oems || ['All OEMs'],
      spareTypes: policy.spareTypes || ['All Spares']
    });
    setIsEditorOpen(true);
  };

  // Delete Policy
  const handleDelete = (id: string) => {
    setPolicies((prev) => prev.filter((p) => p.id !== id));
    message.success('PM Policy deleted successfully');
  };

  // Save Policy Form
  const handleFormSubmit = () => {
    form
      .validateFields()
      .then((values) => {
        const selectedTemplate = WORK_MOCK_TEMPLATES.find(
          (t) => t.templateId === values.templateId
        );
        const templateTitle =
          selectedTemplate?.templateTitle || 'Preventive Maintenance Checklist';

        if (editingPolicy) {
          // Update existing policy
          setPolicies((prev) =>
            prev.map((p) =>
              p.id === editingPolicy.id
                ? {
                    ...p,
                    name: values.name,
                    frequency: values.frequency,
                    templateId: values.templateId,
                    templateTitle,
                    targetType: values.targetType,
                    assetType: values.targetType === 'Asset' ? values.assetType : undefined,
                    spareTypes:
                      values.targetType === 'Asset' && values.assetType === 'Spares'
                        ? values.spareTypes
                        : undefined,
                    chargerCategory:
                      values.targetType === 'Asset' && values.assetType === 'Chargers'
                        ? values.chargerCategory
                        : undefined,
                    oems:
                      values.targetType === 'Asset' && values.assetType === 'Chargers'
                        ? values.oems
                        : undefined
                  }
                : p
            )
          );
          message.success('PM Policy updated successfully');
        } else {
          // Create new policy
          const newPolicy: PMPolicy = {
            id: `POL-${String(Date.now()).slice(-4)}`,
            name: values.name,
            frequency: values.frequency,
            templateId: values.templateId,
            templateTitle,
            targetType: values.targetType,
            assetType: values.targetType === 'Asset' ? values.assetType : undefined,
            spareTypes:
              values.targetType === 'Asset' && values.assetType === 'Spares'
                ? values.spareTypes
                : undefined,
            chargerCategory:
              values.targetType === 'Asset' && values.assetType === 'Chargers'
                ? values.chargerCategory
                : undefined,
            oems:
              values.targetType === 'Asset' && values.assetType === 'Chargers'
                ? values.oems
                : undefined,
            createdAt: new Date().toISOString().split('T')[0]
          };
          setPolicies((prev) => [newPolicy, ...prev]);
          message.success('PM Policy created successfully');
        }

        setIsEditorOpen(false);
        setEditingPolicy(null);
      })
      .catch((err) => {
        console.error('Validation Error:', err);
      });
  };

  const columns = [
    {
      title: 'Policy Name',
      dataIndex: 'name',
      key: 'name',
      width: 220,
      render: (text: string) => (
        <span style={{ fontWeight: 600, color: '#111827' }}>{text}</span>
      )
    },
    {
      title: 'Frequency',
      dataIndex: 'frequency',
      key: 'frequency',
      width: 120,
      render: (freq: string) => (
        <Tag color="blue" style={{ borderRadius: 4, fontWeight: 500 }}>
          {freq}
        </Tag>
      )
    },
    {
      title: 'Template',
      dataIndex: 'templateTitle',
      key: 'templateTitle',
      width: 200,
      ellipsis: true,
      render: (title: string) => (
        <span style={{ fontSize: '13px', color: '#4b5563' }}>{title}</span>
      )
    },
    {
      title: 'Type & Scope',
      key: 'scope',
      width: 220,
      render: (_: any, record: PMPolicy) => {
        if (record.targetType === 'Station') {
          return <Tag color="purple" style={{ borderRadius: 4, fontWeight: 500 }}>Station</Tag>;
        }
        if (record.assetType === 'Spares') {
          const sparesStr = (record.spareTypes || ['All Spares']).join(', ');
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Tag color="cyan" style={{ borderRadius: 4, fontWeight: 500, margin: 0 }}>Asset: Spares</Tag>
              <Tooltip title={<div><strong>Spare List:</strong><br />{sparesStr}</div>} placement="top">
                <FontAwesomeIcon
                  icon={faInfoCircle}
                  style={{ color: '#13c2c2', cursor: 'pointer', fontSize: 14 }}
                />
              </Tooltip>
            </div>
          );
        }
        const categoryStr = record.chargerCategory || 'All';
        const oemsStr = (record.oems || ['All OEMs']).join(', ');
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Tag color="orange" style={{ borderRadius: 4, fontWeight: 500, margin: 0 }}>Asset: Chargers ({categoryStr})</Tag>
            <Tooltip title={<div><strong>OEMs List:</strong><br />{oemsStr}</div>} placement="top">
              <FontAwesomeIcon
                icon={faInfoCircle}
                style={{ color: '#fa8c16', cursor: 'pointer', fontSize: 14 }}
              />
            </Tooltip>
          </div>
        );
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      fixed: 'right' as const,
      render: (_: any, record: PMPolicy) => (
        <Space size="small">
          <Tooltip title="Edit Policy">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} />}
              onClick={() => handleEdit(record)}
              style={{ color: '#000000' }}
            />
          </Tooltip>
          <Popconfirm
            title="Delete Policy"
            description="Are you sure you want to delete this PM policy?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Delete Policy">
              <Button
                type="text"
                danger
                icon={<FontAwesomeIcon icon={faTrash} />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#E23151',
          borderRadius: 4
        },
        components: {
          Radio: {
            buttonCheckedBg: '#fff1f0',
            buttonColor: '#374151'
          }
        }
      }}
    >
      {/* Main PM Policy Management Modal */}
      <Modal
        className="pm-policy-modal"
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FontAwesomeIcon icon={faSliders} style={{ color: '#E23151' }} />
            <span>Preventive Maintenance Policy Management</span>
          </div>
        }
        open={visible}
        onCancel={onClose}
        width={1000}
        footer={null}
        centered
        destroyOnHidden
      >
        <div style={{ padding: '8px 0' }}>
          {/* Header Controls */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16
            }}
          >
            <Input
              placeholder="Search policies..."
              prefix={<FontAwesomeIcon icon={faSearch} style={{ color: '#bfbfbf' }} />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 320 }}
              allowClear
            />
            <Button
              type="primary"
              icon={<FontAwesomeIcon icon={faPlus} />}
              onClick={handleCreateNew}
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                fontWeight: 500
              }}
            >
              Add PM Policy
            </Button>
          </div>

          {/* Table */}
          <Table
            className="pm-policy-table"
            columns={columns}
            dataSource={filteredPolicies}
            rowKey="id"
            pagination={{ pageSize: 5, showSizeChanger: true }}
            size="middle"
          />
        </div>
      </Modal>

      {/* Nested Create / Edit Form Modal */}
      <Modal
        className="pm-policy-editor-modal"
        title={editingPolicy ? 'Edit PM Policy' : 'Create New PM Policy'}
        open={isEditorOpen}
        onCancel={() => {
          setIsEditorOpen(false);
          setEditingPolicy(null);
        }}
        onOk={handleFormSubmit}
        okText={editingPolicy ? 'Update Policy' : 'Create Policy'}
        okButtonProps={{
          style: { backgroundColor: '#E23151', borderColor: '#E23151' }
        }}
        width={640}
        centered
        destroyOnHidden
      >
        <Form
          form={form}
          className="pm-policy-editor-form"
          layout="vertical"
          style={{ marginTop: 0 }}
          requiredMark={false}
        >
          <Form.Item
            label={<span>Policy Name <span style={{ color: '#ff4d4f' }}>*</span></span>}
            name="name"
            rules={[{ required: true, message: 'Please enter policy name' }]}
          >
            <Input placeholder="e.g. Quarterly AC Charger Inspection Policy" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span>Frequency <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="frequency"
                rules={[{ required: true, message: 'Please select frequency' }]}
              >
                <Select placeholder="Select frequency">
                  {FREQUENCY_OPTIONS.map((freq) => (
                    <Option key={freq} value={freq}>
                      {freq}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span>Work Template <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="templateId"
                rules={[{ required: true, message: 'Please select a template' }]}
              >
                <Select placeholder="Select work template">
                  {WORK_MOCK_TEMPLATES.map((tmpl) => (
                    <Option key={tmpl.templateId} value={tmpl.templateId}>
                      {tmpl.templateTitle}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label={<span>Target Type <span style={{ color: '#ff4d4f' }}>*</span></span>}
            name="targetType"
            rules={[{ required: true, message: 'Please select target type' }]}
          >
            <Radio.Group buttonStyle="solid">
              <Radio.Button value="Station">Station</Radio.Button>
              <Radio.Button value="Asset">Asset</Radio.Button>
            </Radio.Group>
          </Form.Item>

          {targetTypeWatch === 'Asset' && (
            <div className="pm-policy-asset-card">
              <Form.Item
                label={<span>Asset Sub-Type <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="assetType"
                rules={[{ required: true, message: 'Please select asset sub-type' }]}
              >
                <Radio.Group buttonStyle="solid">
                  <Radio.Button value="Chargers">Chargers</Radio.Button>
                  <Radio.Button value="Spares">Spares</Radio.Button>
                </Radio.Group>
              </Form.Item>

              {assetTypeWatch === 'Chargers' && (
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      label={<span>Charger Category <span style={{ color: '#ff4d4f' }}>*</span></span>}
                      name="chargerCategory"
                      rules={[{ required: true, message: 'Select category' }]}
                    >
                      <Radio.Group>
                        <Radio value="All">All</Radio>
                        <Radio value="AC">AC</Radio>
                        <Radio value="DC">DC</Radio>
                      </Radio.Group>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      label={<span>OEMs / Brands <span style={{ color: '#ff4d4f' }}>*</span></span>}
                      name="oems"
                      rules={[{ required: true, message: 'Select OEMs' }]}
                    >
                      <Select
                        mode="multiple"
                        placeholder="Select OEMs"
                        maxTagCount="responsive"
                      >
                        {OEM_OPTIONS.map((oem) => (
                          <Option key={oem} value={oem}>
                            {oem}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
              )}

              {assetTypeWatch === 'Spares' && (
                <Form.Item
                  label={<span>Spares Listed <span style={{ color: '#ff4d4f' }}>*</span></span>}
                  name="spareTypes"
                  rules={[{ required: true, message: 'Select spare types' }]}
                >
                  <Select
                    mode="multiple"
                    placeholder="Select spare types"
                    maxTagCount="responsive"
                  >
                    {SPARE_OPTIONS.map((spare) => (
                      <Option key={spare} value={spare}>
                        {spare}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              )}
            </div>
          )}
        </Form>
      </Modal>
    </ConfigProvider>
  );
};

export default PMPolicyManagementModal;
