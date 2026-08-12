import React from 'react'
import {
  Row,
  Col,
  Tag,
  Input,
  Select,
  Checkbox,
  Radio,
  DatePicker,
  Upload,
  Button,
  Space
} from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import {
  getDataTypeColor,
  getDataTypeLabel,
  THREE_PHASE_VOLTAGE_FIELDS
} from '../../utils/checklistDataTypes'
import { WorkChecklistItem } from '../../utils/templateChecklistGroups'

const { TextArea } = Input
const { Option } = Select

interface WorkChecklistTaskItemProps {
  item: WorkChecklistItem
  onCheckedChange: (checked: boolean) => void
  onValueChange: (value: unknown) => void
}

const WorkChecklistTaskItem: React.FC<WorkChecklistTaskItemProps> = ({
  item,
  onCheckedChange,
  onValueChange
}) => {
  const dataType = item.dataType || 'none'
  const showCompletionCheckbox = dataType === 'none' || dataType === 'boolean'

  return (
    <div className="checklist-task-item">
      <Row gutter={[6, 6]} align="middle">
        <Col flex="1">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            {showCompletionCheckbox && (
              <Checkbox
                checked={item.checked}
                onChange={(e) => onCheckedChange(e.target.checked)}
                style={{ marginTop: 4 }}
              />
            )}
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#333', padding: '4px 0' }}>
              {item.description || 'No description'}
              {item.required && <span style={{ color: '#ff4d4f', marginLeft: 4 }}>*</span>}
            </div>
          </div>
        </Col>
        <Col style={{ width: '160px' }}>
          <Tag
            color={getDataTypeColor(dataType)}
            style={{
              fontSize: '11px',
              fontWeight: 500,
              padding: '2px 8px',
              borderRadius: '4px',
              border: 'none',
              margin: 0
            }}
          >
            {getDataTypeLabel(dataType)}
          </Tag>
        </Col>
      </Row>

      {dataType === 'textarea' && (
        <div className="task-options-container" style={{ marginTop: 8 }}>
          <TextArea
            rows={3}
            placeholder="Enter your remarks..."
            value={item.value as string | undefined}
            onChange={(e) => onValueChange(e.target.value)}
          />
        </div>
      )}

      {(dataType === 'text' || dataType === 'number') && (
        <div className="task-options-container">
          <Input
            type={dataType === 'number' ? 'number' : 'text'}
            placeholder="Response"
            size="small"
            value={item.value as string | number | undefined}
            onChange={(e) => onValueChange(e.target.value)}
          />
        </div>
      )}

      {dataType === 'date' && (
        <div className="task-options-container">
          <DatePicker
            style={{ width: '100%' }}
            size="small"
            onChange={(_date, dateString) => onValueChange(dateString)}
          />
        </div>
      )}

      {dataType === 'radio' && item.options && (
        <div className="task-options-container">
          <Radio.Group
            value={item.value}
            onChange={(e) => onValueChange(e.target.value)}
          >
            <Space direction="vertical" size={4}>
              {item.options.map((option) => (
                <Radio key={option} value={option}>{option}</Radio>
              ))}
            </Space>
          </Radio.Group>
        </div>
      )}

      {dataType === 'dropdown' && item.options && (
        <div className="task-options-container">
          <Select
            placeholder="Select an option"
            style={{ width: '100%' }}
            size="small"
            value={item.value}
            onChange={(val) => onValueChange(val)}
          >
            {item.options.map((option) => (
              <Option key={option} value={option}>{option}</Option>
            ))}
          </Select>
        </div>
      )}

      {dataType === 'multiple_choice' && item.options && (
        <div className="task-options-container">
          <Checkbox.Group
            value={item.value as string[] | undefined}
            onChange={(values) => onValueChange(values)}
          >
            <Space direction="vertical" size={4}>
              {item.options.map((option) => (
                <Checkbox key={option} value={option}>{option}</Checkbox>
              ))}
            </Space>
          </Checkbox.Group>
        </div>
      )}

      {dataType === 'three_phase_voltage' && (
        <div className="task-options-container">
          <div className="three-phase-voltage-row">
            {THREE_PHASE_VOLTAGE_FIELDS.map((fieldLabel) => (
              <div key={fieldLabel} className="three-phase-voltage-field">
                <span className="three-phase-voltage-label">{fieldLabel}</span>
                <div className="three-phase-voltage-value">
                  <Input
                    type="number"
                    placeholder="Enter value"
                    size="small"
                    style={{ fontSize: '11px' }}
                    value={(item.value as Record<string, string> | undefined)?.[fieldLabel]}
                    onChange={(e) => {
                      const currentVal = (item.value as Record<string, string> | undefined) || {}
                      onValueChange({ ...currentVal, [fieldLabel]: e.target.value })
                    }}
                  />
                  <Select
                    value="V"
                    size="small"
                    disabled
                    style={{ width: 56 }}
                    className="three-phase-voltage-unit"
                    options={[{ value: 'V', label: 'V' }]}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {dataType === 'image' && (
        <div className="task-options-container">
          <Upload>
            <Button type="dashed" size="small" style={{ width: '100%' }} icon={<UploadOutlined />}>
              + Upload Image
            </Button>
          </Upload>
        </div>
      )}
    </div>
  )
}

export default WorkChecklistTaskItem
