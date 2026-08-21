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
  onItemPatch?: (itemId: string, patch: Partial<WorkChecklistItem>) => void
}

const WorkChecklistTaskItem: React.FC<WorkChecklistTaskItemProps> = ({
  item,
  onCheckedChange,
  onValueChange,
  onItemPatch
}) => {
  const dataType = item.dataType || 'none'
  const hasChildren = Boolean(
    item.fields?.length ||
    item.subTasks?.length ||
    item.children?.length ||
    item.yesItems?.length ||
    item.noItems?.length
  )
  const showCompletionCheckbox = dataType === 'none'

  if (hasChildren) {
    return (
      <div className="checklist-task-item" style={{ padding: '12px 0' }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: '#333', marginBottom: 8 }}>
          {item.description || 'No description'}
          {item.required && <span style={{ color: '#ff4d4f', marginLeft: 4 }}>*</span>}
        </div>
        {dataType === 'boolean' && (
          <div className="task-options-container" style={{ marginBottom: 8 }}>
            <Radio.Group
              value={item.value}
              onChange={(e) => onValueChange(e.target.value)}
            >
              <Space size={16}>
                <Radio value="yes">Yes</Radio>
                <Radio value="no">No</Radio>
              </Space>
            </Radio.Group>
            {item.value === 'yes' && (item.yesItems || []).length > 0 && (
              <div style={{ marginTop: 10, marginLeft: 8, paddingLeft: 10, borderLeft: '2px solid #86efac' }}>
                {(item.yesItems || []).map((followUp) => (
                  <div key={followUp.id} style={{ marginBottom: 8 }}>
                    <WorkChecklistTaskItem
                      item={followUp}
                      onCheckedChange={(checked) => onItemPatch?.(followUp.id, { checked })}
                      onValueChange={(value) => onItemPatch?.(followUp.id, { value })}
                      onItemPatch={onItemPatch}
                    />
                  </div>
                ))}
              </div>
            )}
            {item.value === 'no' && (item.noItems || []).length > 0 && (
              <div style={{ marginTop: 10, marginLeft: 8, paddingLeft: 10, borderLeft: '2px solid #fca5a5' }}>
                {(item.noItems || []).map((followUp) => (
                  <div key={followUp.id} style={{ marginBottom: 8 }}>
                    <WorkChecklistTaskItem
                      item={followUp}
                      onCheckedChange={(checked) => onItemPatch?.(followUp.id, { checked })}
                      onValueChange={(value) => onItemPatch?.(followUp.id, { value })}
                      onItemPatch={onItemPatch}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {(item.fields || []).map((field) => (
          <div key={field.id} style={{ marginLeft: 8, marginBottom: 8 }}>
            <WorkChecklistTaskItem
              item={field}
              onCheckedChange={(checked) => onItemPatch?.(field.id, { checked })}
              onValueChange={(value) => onItemPatch?.(field.id, { value })}
              onItemPatch={onItemPatch}
            />
          </div>
        ))}
        {(item.subTasks || []).map((subTask) => (
          <div key={subTask.id} style={{ marginLeft: 16, marginTop: 8, padding: 8, background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: 8 }}>
            <WorkChecklistTaskItem
              item={subTask}
              onCheckedChange={(checked) => onItemPatch?.(subTask.id, { checked })}
              onValueChange={(value) => onItemPatch?.(subTask.id, { value })}
              onItemPatch={onItemPatch}
            />
          </div>
        ))}
        {(item.children || []).map((child) => (
          <div key={child.id} style={{ marginLeft: 8, marginTop: 8 }}>
            <WorkChecklistTaskItem
              item={child}
              onCheckedChange={(checked) => onItemPatch?.(child.id, { checked })}
              onValueChange={(value) => onItemPatch?.(child.id, { value })}
              onItemPatch={onItemPatch}
            />
          </div>
        ))}
      </div>
    )
  }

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

      {dataType === 'boolean' && (
        <div className="task-options-container" style={{ marginTop: 8 }}>
          <Radio.Group
            value={item.value}
            onChange={(e) => onValueChange(e.target.value)}
          >
            <Space size={16}>
              <Radio value="yes">Yes</Radio>
              <Radio value="no">No</Radio>
            </Space>
          </Radio.Group>
          {item.value === 'yes' && (item.yesItems || []).length > 0 && (
            <div style={{ marginTop: 10, marginLeft: 8, paddingLeft: 10, borderLeft: '2px solid #86efac' }}>
              {(item.yesItems || []).map((followUp) => (
                <div key={followUp.id} style={{ marginBottom: 8 }}>
                  <WorkChecklistTaskItem
                    item={followUp}
                    onCheckedChange={(checked) => onItemPatch?.(followUp.id, { checked })}
                    onValueChange={(value) => onItemPatch?.(followUp.id, { value })}
                    onItemPatch={onItemPatch}
                  />
                </div>
              ))}
            </div>
          )}
          {item.value === 'no' && (item.noItems || []).length > 0 && (
            <div style={{ marginTop: 10, marginLeft: 8, paddingLeft: 10, borderLeft: '2px solid #fca5a5' }}>
              {(item.noItems || []).map((followUp) => (
                <div key={followUp.id} style={{ marginBottom: 8 }}>
                  <WorkChecklistTaskItem
                    item={followUp}
                    onCheckedChange={(checked) => onItemPatch?.(followUp.id, { checked })}
                    onValueChange={(value) => onItemPatch?.(followUp.id, { value })}
                    onItemPatch={onItemPatch}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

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
