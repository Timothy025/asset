import React, { useState, useEffect, useMemo } from 'react';
import {
  Button,
  Input,
  Select,
  Switch,
  Tag,
  Space,
  Typography,
  Card,
  Row,
  Col,
  Segmented,
  Tooltip,
  Popconfirm,
  ConfigProvider,
  Divider,
  Rate,
  DatePicker,
  InputNumber,
  Badge,
  Radio,
  Checkbox
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faTrash,
  faCopy,
  faGripVertical,
  faEdit,
  faEye,
  faSliders,
  faFont,
  faList,
  faHashtag,
  faCalendar,
  faCheckSquare,
  faDotCircle,
  faBolt,
  faEnvelope,
  faCamera,
  faStar,
  faToggleOn,
  faArrowUp,
  faArrowDown,
  faCheckCircle
} from '@fortawesome/free-solid-svg-icons';
import './WorkTemplateCanvas.css';

const { Text, Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export interface CanvasFieldItem {
  id: string;
  description: string;
  dataType:
    | 'text'
    | 'multiple_choice'
    | 'image'
    | 'number'
    | 'date'
    | 'checkbox'
    | 'radio'
    | 'textarea'
    | 'dropdown'
    | 'none'
    | 'three_phase_voltage'
    | 'email'
    | 'rating'
    | 'boolean';
  required?: boolean;
  options?: string[];
  emailChoice?: string;
  emailScheduleType?: 'project-end' | 'checklist-end' | 'stage-end' | 'custom-date-time';
}

const FIELD_PALETTE_ITEMS = [
  { type: 'text', label: 'Short Text', icon: faFont, desc: 'Single-line text field' },
  { type: 'textarea', label: 'Long Text', icon: faEdit, desc: 'Multi-line text area' },
  { type: 'number', label: 'Numeric Input', icon: faHashtag, desc: 'Number field with min/max' },
  { type: 'radio', label: 'Single Choice', icon: faDotCircle, desc: 'Radio button selection' },
  { type: 'dropdown', label: 'Dropdown', icon: faList, desc: 'Select option dropdown' },
  { type: 'checkbox', label: 'Checkbox Group', icon: faCheckSquare, desc: 'Multiple selection checkboxes' },
  { type: 'date', label: 'Date Picker', icon: faCalendar, desc: 'Date selection field' },
  { type: 'three_phase_voltage', label: '3-Phase Voltage', icon: faBolt, desc: 'L1-L2-L3 voltage reading' },
  { type: 'email', label: 'Email Notification', icon: faEnvelope, desc: 'Automated email trigger' },
  { type: 'image', label: 'Attachment', icon: faCamera, desc: 'Photo or document upload' },
  { type: 'rating', label: 'Rating Score', icon: faStar, desc: 'Star rating evaluation' },
  { type: 'boolean', label: 'Yes/No Switch', icon: faToggleOn, desc: 'Boolean toggle switch' },
];

const DEFAULT_SAMPLE_ITEMS: CanvasFieldItem[] = [
  { id: 'field-1', description: 'Inspect AC/DC input power terminals & cable insulation', dataType: 'three_phase_voltage', required: true },
  { id: 'field-2', description: 'Transformer oil level & temperature check', dataType: 'radio', required: true, options: ['Normal', 'Warning', 'Action Required'] },
  { id: 'field-3', description: 'Record earth resistance reading (Ohms)', dataType: 'number', required: false },
  { id: 'field-4', description: 'Upload photos of site cabinet & cabling layout', dataType: 'image', required: true }
];

interface WorkTemplateCanvasProps {
  tasks: any;
  isEditMode: boolean;
  onChange: (tasks: any) => void;
}

const parseTasksInput = (tasksInput: any): CanvasFieldItem[] => {
  if (Array.isArray(tasksInput) && tasksInput.length > 0) {
    return tasksInput.map((item, idx) => ({
      id: item.id || `field-${idx + 1}`,
      description: item.description || item.label || item.title || `Checklist Item ${idx + 1}`,
      dataType: item.dataType || 'text',
      required: item.required ?? false,
      options: item.options || ['Option 1', 'Option 2'],
      emailChoice: item.emailChoice,
      emailScheduleType: item.emailScheduleType
    }));
  }

  if (typeof tasksInput === 'string' && tasksInput.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(tasksInput);
      if (parsed?.form?.children && Array.isArray(parsed.form.children)) {
        return parsed.form.children.map((child: any, idx: number) => ({
          id: child.key || `field-${idx + 1}`,
          description: child.props?.label || child.props?.title || child.name || `Field ${idx + 1}`,
          dataType: child.type === 'Screen' ? 'text' : (child.type?.toLowerCase() || 'text'),
          required: child.props?.required || false,
          options: child.props?.options || ['Option 1', 'Option 2']
        }));
      }
    } catch (e) {
      console.warn('Failed to parse form schema JSON:', e);
    }
  }

  return DEFAULT_SAMPLE_ITEMS;
};

const WorkTemplateCanvas: React.FC<WorkTemplateCanvasProps> = ({
  tasks,
  isEditMode,
  onChange
}) => {
  const [fields, setFields] = useState<CanvasFieldItem[]>(() => parseTasksInput(tasks));
  const [selectedFieldIndex, setSelectedFieldIndex] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'builder' | 'preview'>('builder');
  const [paletteSearch, setPaletteSearch] = useState<string>('');

  // Sync internal state if props change externally
  useEffect(() => {
    const updated = parseTasksInput(tasks);
    setFields(updated);
  }, [tasks]);

  const notifyChange = (updatedFields: CanvasFieldItem[]) => {
    setFields(updatedFields);
    // Call parent onChange with array format
    onChange(updatedFields);
  };

  const selectedField = useMemo(() => {
    return fields[selectedFieldIndex] || fields[0] || null;
  }, [fields, selectedFieldIndex]);

  const filteredPalette = useMemo(() => {
    if (!paletteSearch) return FIELD_PALETTE_ITEMS;
    const term = paletteSearch.toLowerCase();
    return FIELD_PALETTE_ITEMS.filter(
      item => item.label.toLowerCase().includes(term) || item.desc.toLowerCase().includes(term)
    );
  }, [paletteSearch]);

  const handleAddField = (dataType: CanvasFieldItem['dataType'], labelHint?: string) => {
    const newField: CanvasFieldItem = {
      id: `field-${Date.now()}`,
      description: labelHint || `New ${dataType.replace(/_/g, ' ')} check`,
      dataType,
      required: false,
      options: ['Option 1', 'Option 2', 'Option 3']
    };
    const nextFields = [...fields, newField];
    notifyChange(nextFields);
    setSelectedFieldIndex(nextFields.length - 1);
  };

  const handleMoveField = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= fields.length) return;
    const nextFields = [...fields];
    const temp = nextFields[index];
    nextFields[index] = nextFields[targetIndex];
    nextFields[targetIndex] = temp;
    notifyChange(nextFields);
    setSelectedFieldIndex(targetIndex);
  };

  const handleDuplicateField = (index: number) => {
    const source = fields[index];
    if (!source) return;
    const dup: CanvasFieldItem = {
      ...source,
      id: `field-${Date.now()}`,
      description: `${source.description} (Copy)`
    };
    const nextFields = [...fields.slice(0, index + 1), dup, ...fields.slice(index + 1)];
    notifyChange(nextFields);
    setSelectedFieldIndex(index + 1);
  };

  const handleDeleteField = (index: number) => {
    if (fields.length <= 1) {
      return;
    }
    const nextFields = fields.filter((_, i) => i !== index);
    notifyChange(nextFields);
    setSelectedFieldIndex(Math.max(0, index - 1));
  };

  const handleUpdateSelectedField = (updates: Partial<CanvasFieldItem>) => {
    if (selectedFieldIndex < 0 || selectedFieldIndex >= fields.length) return;
    const nextFields = [...fields];
    nextFields[selectedFieldIndex] = {
      ...nextFields[selectedFieldIndex],
      ...updates
    };
    notifyChange(nextFields);
  };

  const handleAddOption = () => {
    if (!selectedField) return;
    const currentOptions = selectedField.options || [];
    const nextOptions = [...currentOptions, `Option ${currentOptions.length + 1}`];
    handleUpdateSelectedField({ options: nextOptions });
  };

  const handleUpdateOption = (optionIndex: number, value: string) => {
    if (!selectedField || !selectedField.options) return;
    const nextOptions = [...selectedField.options];
    nextOptions[optionIndex] = value;
    handleUpdateSelectedField({ options: nextOptions });
  };

  const handleDeleteOption = (optionIndex: number) => {
    if (!selectedField || !selectedField.options) return;
    const nextOptions = selectedField.options.filter((_, i) => i !== optionIndex);
    handleUpdateSelectedField({ options: nextOptions });
  };

  // Render Field Preview inside Form Viewer or Canvas Card
  const renderFieldPreviewControl = (item: CanvasFieldItem, isLiveInput: boolean = false) => {
    switch (item.dataType) {
      case 'textarea':
        return <TextArea rows={3} placeholder={item.description} disabled={!isLiveInput} />;
      case 'number':
        return <InputNumber placeholder="Enter numeric value" style={{ width: '100%' }} disabled={!isLiveInput} />;
      case 'date':
        return <DatePicker style={{ width: '100%' }} disabled={!isLiveInput} />;
      case 'dropdown':
        return (
          <Select placeholder="Select option" style={{ width: '100%' }} disabled={!isLiveInput}>
            {(item.options || ['Option 1', 'Option 2']).map((opt, idx) => (
              <Option key={idx} value={opt}>{opt}</Option>
            ))}
          </Select>
        );
      case 'radio':
        return (
          <Radio.Group disabled={!isLiveInput}>
            {(item.options || ['Option 1', 'Option 2']).map((opt, idx) => (
              <Radio key={idx} value={opt}>{opt}</Radio>
            ))}
          </Radio.Group>
        );
      case 'checkbox':
        return (
          <Checkbox.Group disabled={!isLiveInput}>
            {(item.options || ['Option 1', 'Option 2']).map((opt, idx) => (
              <Checkbox key={idx} value={opt}>{opt}</Checkbox>
            ))}
          </Checkbox.Group>
        );
      case 'three_phase_voltage':
        return (
          <div className="three-phase-voltage-box">
            <div>
              <Text type="secondary" style={{ fontSize: 11 }}>L1 - L2 (V)</Text>
              <InputNumber placeholder="400" style={{ width: '100%' }} disabled={!isLiveInput} />
            </div>
            <div>
              <Text type="secondary" style={{ fontSize: 11 }}>L2 - L3 (V)</Text>
              <InputNumber placeholder="400" style={{ width: '100%' }} disabled={!isLiveInput} />
            </div>
            <div>
              <Text type="secondary" style={{ fontSize: 11 }}>L3 - L1 (V)</Text>
              <InputNumber placeholder="400" style={{ width: '100%' }} disabled={!isLiveInput} />
            </div>
          </div>
        );
      case 'email':
        return (
          <Input
            prefix={<FontAwesomeIcon icon={faEnvelope} style={{ color: '#E23151' }} />}
            placeholder="Enter recipient email for automated alert"
            disabled={!isLiveInput}
          />
        );
      case 'image':
        return (
          <Button icon={<FontAwesomeIcon icon={faCamera} />} style={{ width: '100%' }} disabled={!isLiveInput}>
            Upload Image / Attachment
          </Button>
        );
      case 'rating':
        return <Rate disabled={!isLiveInput} defaultValue={4} />;
      case 'boolean':
        return <Switch checkedChildren="Pass / Yes" unCheckedChildren="Fail / No" disabled={!isLiveInput} />;
      default:
        return <Input placeholder="Short text response" disabled={!isLiveInput} />;
    }
  };

  // View Only Mode
  if (!isEditMode) {
    return (
      <ConfigProvider theme={{ token: { colorPrimary: '#E23151', borderRadius: 4 } }}>
        <div className="work-template-preview-container">
          <div style={{ marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid #f0f0f0' }}>
            <Title level={4} style={{ margin: 0, color: '#111827' }}>Work Template Inspection Form</Title>
            <Text type="secondary" style={{ fontSize: 13 }}>Interactive Form Viewer Mode</Text>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {fields.map((item, idx) => (
              <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <Text strong style={{ fontSize: 13, color: '#374151' }}>
                  {idx + 1}. {item.description} {item.required && <span style={{ color: '#ff4d4f' }}>*</span>}
                </Text>
                {renderFieldPreviewControl(item, true)}
              </div>
            ))}
          </div>
        </div>
      </ConfigProvider>
    );
  }

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#E23151', borderRadius: 4 } }}>
      <div className="work-template-canvas-container">
        {/* Header Toolbar */}
        <div className="work-template-canvas-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FontAwesomeIcon icon={faSliders} style={{ color: '#E23151', fontSize: 16 }} />
            <Text strong style={{ fontSize: 15, color: '#111827' }}>
              Work Template Form Engine
            </Text>
            <Badge count={`${fields.length} Fields`} style={{ backgroundColor: '#E23151', fontWeight: 600 }} />
          </div>

          <Segmented
            options={[
              { label: <span><FontAwesomeIcon icon={faEdit} style={{ marginRight: 6 }} />Form Builder</span>, value: 'builder' },
              { label: <span><FontAwesomeIcon icon={faEye} style={{ marginRight: 6 }} />Live Preview</span>, value: 'preview' }
            ]}
            value={viewMode}
            onChange={(val) => setViewMode(val as 'builder' | 'preview')}
          />
        </div>

        {/* Main Body */}
        <div className="work-template-canvas-body">
          {viewMode === 'preview' ? (
            /* Live Form Preview Mode */
            <div style={{ flex: 1, padding: 24, overflowY: 'auto', backgroundColor: '#f8fafc' }}>
              <div className="work-template-preview-container">
                <div style={{ marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <Title level={4} style={{ margin: 0, color: '#111827' }}>Live Form Inspection Preview</Title>
                    <Text type="secondary" style={{ fontSize: 13 }}>Test live form interactions before saving</Text>
                  </div>
                  <Tag color="green" icon={<FontAwesomeIcon icon={faCheckCircle} style={{ marginRight: 4 }} />}>Live Test Active</Tag>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  {fields.map((item, idx) => (
                    <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <Text strong style={{ fontSize: 13, color: '#374151' }}>
                        {idx + 1}. {item.description} {item.required && <span style={{ color: '#ff4d4f' }}>*</span>}
                      </Text>
                      {renderFieldPreviewControl(item, true)}
                    </div>
                  ))}
                  <Button type="primary" size="large" style={{ marginTop: 12, backgroundColor: '#E23151', borderColor: '#E23151' }}>
                    Submit Inspection Checklist
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            /* Form Builder Mode */
            <>
              {/* Left Component Palette */}
              <div className="work-template-palette">
                <Text strong style={{ fontSize: 13, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Field Components
                </Text>
                <Input
                  placeholder="Search fields..."
                  value={paletteSearch}
                  onChange={e => setPaletteSearch(e.target.value)}
                  size="small"
                  style={{ borderRadius: 4 }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                  {filteredPalette.map((paletteItem) => (
                    <div
                      key={paletteItem.type}
                      className="palette-item-card"
                      onClick={() => handleAddField(paletteItem.type as CanvasFieldItem['dataType'], paletteItem.label)}
                    >
                      <div className="palette-item-icon">
                        <FontAwesomeIcon icon={paletteItem.icon} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>
                          {paletteItem.label}
                        </div>
                        <div style={{ fontSize: 11, color: '#6b7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {paletteItem.desc}
                        </div>
                      </div>
                      <FontAwesomeIcon icon={faPlus} style={{ fontSize: 11, color: '#9ca3af' }} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Center Canvas */}
              <div className="work-template-main-canvas">
                {fields.map((fieldItem, index) => {
                  const isSelected = index === selectedFieldIndex;
                  return (
                    <div
                      key={fieldItem.id}
                      className={`canvas-field-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedFieldIndex(index)}
                    >
                      <div className="canvas-field-card-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <FontAwesomeIcon icon={faGripVertical} style={{ color: '#9ca3af', cursor: 'grab', fontSize: 12 }} />
                          <Text strong style={{ fontSize: 14, color: '#111827' }}>
                            {index + 1}. {fieldItem.description}
                          </Text>
                          {fieldItem.required && (
                            <Tag color="red" style={{ margin: 0, fontSize: 10, borderRadius: 2 }}>Required</Tag>
                          )}
                          <Tag color="blue" style={{ margin: 0, fontSize: 10, borderRadius: 2, textTransform: 'capitalize' }}>
                            {fieldItem.dataType.replace(/_/g, ' ')}
                          </Tag>
                        </div>

                        <div className="canvas-field-card-actions">
                          <Tooltip title="Move Up">
                            <Button
                              type="text"
                              size="small"
                              icon={<FontAwesomeIcon icon={faArrowUp} style={{ fontSize: 11 }} />}
                              disabled={index === 0}
                              onClick={(e) => { e.stopPropagation(); handleMoveField(index, 'up'); }}
                            />
                          </Tooltip>
                          <Tooltip title="Move Down">
                            <Button
                              type="text"
                              size="small"
                              icon={<FontAwesomeIcon icon={faArrowDown} style={{ fontSize: 11 }} />}
                              disabled={index === fields.length - 1}
                              onClick={(e) => { e.stopPropagation(); handleMoveField(index, 'down'); }}
                            />
                          </Tooltip>
                          <Tooltip title="Duplicate">
                            <Button
                              type="text"
                              size="small"
                              icon={<FontAwesomeIcon icon={faCopy} style={{ fontSize: 11 }} />}
                              onClick={(e) => { e.stopPropagation(); handleDuplicateField(index); }}
                            />
                          </Tooltip>
                          <Popconfirm
                            title="Delete this field?"
                            onConfirm={() => handleDeleteField(index)}
                            okText="Yes"
                            cancelText="No"
                          >
                            <Button
                              type="text"
                              danger
                              size="small"
                              icon={<FontAwesomeIcon icon={faTrash} style={{ fontSize: 11 }} />}
                              onClick={(e) => e.stopPropagation()}
                            />
                          </Popconfirm>
                        </div>
                      </div>

                      <div style={{ marginTop: 8 }}>
                        {renderFieldPreviewControl(fieldItem, false)}
                      </div>
                    </div>
                  );
                })}

                <Button
                  type="dashed"
                  icon={<FontAwesomeIcon icon={faPlus} />}
                  onClick={() => handleAddField('text', 'New Check Item')}
                  style={{ width: '100%', height: 40, borderRadius: 6, color: '#E23151', borderColor: '#ffa2b0' }}
                >
                  Add New Form Field
                </Button>
              </div>

              {/* Right Property Inspector Sidebar */}
              <div className="work-template-inspector">
                <div className="inspector-section-title">
                  <FontAwesomeIcon icon={faSliders} style={{ color: '#E23151' }} />
                  <span>Field Properties</span>
                </div>

                {selectedField ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div>
                      <Text style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4, display: 'block' }}>
                        Field Label / Prompt
                      </Text>
                      <TextArea
                        rows={2}
                        value={selectedField.description}
                        onChange={e => handleUpdateSelectedField({ description: e.target.value })}
                      />
                    </div>

                    <div>
                      <Text style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4, display: 'block' }}>
                        Data Type
                      </Text>
                      <Select
                        style={{ width: '100%' }}
                        value={selectedField.dataType}
                        onChange={val => handleUpdateSelectedField({ dataType: val })}
                      >
                        {FIELD_PALETTE_ITEMS.map(p => (
                          <Option key={p.type} value={p.type}>{p.label}</Option>
                        ))}
                      </Select>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>
                        Required Field
                      </Text>
                      <Switch
                        checked={Boolean(selectedField.required)}
                        onChange={checked => handleUpdateSelectedField({ required: checked })}
                      />
                    </div>

                    {['radio', 'dropdown', 'checkbox', 'multiple_choice'].includes(selectedField.dataType) && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Text style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>
                            Options List
                          </Text>
                          <Button
                            type="link"
                            size="small"
                            icon={<FontAwesomeIcon icon={faPlus} />}
                            onClick={handleAddOption}
                            style={{ padding: 0, color: '#E23151' }}
                          >
                            Add Option
                          </Button>
                        </div>
                        {(selectedField.options || []).map((opt, optIdx) => (
                          <div key={optIdx} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Input
                              size="small"
                              value={opt}
                              onChange={e => handleUpdateOption(optIdx, e.target.value)}
                            />
                            <Button
                              type="text"
                              danger
                              size="small"
                              icon={<FontAwesomeIcon icon={faTrash} style={{ fontSize: 10 }} />}
                              onClick={() => handleDeleteOption(optIdx)}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedField.dataType === 'email' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                        <Text style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>
                          Email Schedule Trigger
                        </Text>
                        <Select
                          style={{ width: '100%' }}
                          value={selectedField.emailScheduleType || 'checklist-end'}
                          onChange={val => handleUpdateSelectedField({ emailScheduleType: val })}
                        >
                          <Option value="checklist-end">On Checklist Completion</Option>
                          <Option value="stage-end">On Stage End</Option>
                          <Option value="project-end">On Project End</Option>
                        </Select>
                      </div>
                    )}
                  </div>
                ) : (
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Select a field on the canvas to configure properties.
                  </Text>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </ConfigProvider>
  );
};

export default WorkTemplateCanvas;
