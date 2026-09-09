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
import { UploadOutlined, DeleteOutlined } from '@ant-design/icons'
import {
  getDataTypeColor,
  getDataTypeLabel,
  THREE_PHASE_VOLTAGE_FIELDS,
  isMediaAttachmentType,
  isMediaUploadRestricted,
  mediaUploadSlotLimit,
  showsPerSlotRemarks
} from '../../utils/checklistDataTypes'
import { WorkChecklistItem } from '../../utils/templateChecklistGroups'
import { conditionsMatch, getYesNoOptionValues, isYesNoField } from '../../utils/workTemplateModel'

const { TextArea } = Input
const { Option } = Select

interface WorkChecklistTaskItemProps {
  item: WorkChecklistItem
  onCheckedChange: (checked: boolean) => void
  onValueChange: (value: unknown) => void
  onItemPatch?: (itemId: string, patch: Partial<WorkChecklistItem>) => void
  resolveAnswer?: (fieldId: string) => unknown
  optionReveal?: { targetIds: Set<string>; revealedIds: Set<string> }
  isPreviewMode?: boolean
}

const WorkChecklistTaskItem: React.FC<WorkChecklistTaskItemProps> = ({
  item,
  onCheckedChange,
  onValueChange,
  onItemPatch,
  resolveAnswer,
  optionReveal,
  isPreviewMode
}) => {
  const dataType = item.dataType || 'none'
  const showCompletionCheckbox = dataType === 'none'
  const yesNoField = isYesNoField(item)
  const { yes: yesValue, no: noValue } = getYesNoOptionValues(item)
  const isReadOnly = Boolean(item.isReadOnly || item.readOnlyMode === 'always')
  const lockedText = String(item.value ?? item.defaultValue ?? '')
  const isParagraphText = isReadOnly && (dataType === 'text' || dataType === 'textarea')

  if (item.visibility === 'never') return null
  if (optionReveal?.targetIds.has(item.id) && !optionReveal.revealedIds.has(item.id)) return null
  if (item.visibility === 'when') {
    const visible = conditionsMatch(
      item.showWhenConditions,
      resolveAnswer,
      item.showWhenFieldId,
      item.showWhenEquals
    )
    if (!visible) return null
  }

  const renderYesNoControl = () => (
    <div className="task-options-container" style={{ marginBottom: 8 }}>
      <Radio.Group value={item.value} onChange={(e) => onValueChange(e.target.value)}>
        <Space size={16}>
          <Radio value={yesValue}>{yesValue}</Radio>
          <Radio value={noValue}>{noValue}</Radio>
        </Space>
      </Radio.Group>
    </div>
  )

  if (item.children?.length) {
    return (
      <div className="checklist-task-item checklist-work-nest checklist-work-nest--document" style={{ padding: '12px 0' }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: '#333', marginBottom: 8 }}>
          {item.description || 'No description'}
          {item.required && <span style={{ color: '#ff4d4f', marginLeft: 4 }}>*</span>}
        </div>
        {item.children.map((child) => (
          <div key={child.id} style={{ marginLeft: 8, marginTop: 8 }}>
            <WorkChecklistTaskItem
              item={child}
              onCheckedChange={(checked) => onItemPatch?.(child.id, { checked })}
              onValueChange={(value) => onItemPatch?.(child.id, { value })}
              onItemPatch={onItemPatch}
              resolveAnswer={resolveAnswer}
              optionReveal={optionReveal}
            />
          </div>
        ))}
      </div>
    )
  }

  const isYesNoRadio = dataType === 'radio' && ['yes', 'no'].every((opt) => (item.options || []).map((o) => String(o).toLowerCase()).includes(opt))
  const instructionNone = dataType === 'radio' && item.options?.length === 1 && String(item.options[0]).toLowerCase() === 'none'
  const isAnswered = item.value !== undefined && item.value !== ''

  return (
    <div
      key={item.id}
      id={`checklist-item-${item.id}`}
      className={`checklist-work-task${showCompletionCheckbox ? '' : ' checklist-work-task--no-check'}${isYesNoRadio ? ' checklist-work-task--row' : ''}${instructionNone ? ' checklist-work-task--instruction' : ''}${isAnswered && isYesNoRadio ? ' checklist-work-task--answered' : ''}`}
    >
      {showCompletionCheckbox && (
        <div className="checklist-work-task-check">
          <Checkbox
            checked={item.checked}
            onChange={(e) => onCheckedChange(e.target.checked)}
          />
        </div>
      )}

      <div className="checklist-work-task-main">
        <div className="checklist-work-task-header">
          <div className="checklist-work-task-title">
            <span className="checklist-work-task-heading" style={{ color: '#262626' }}>
              {item.description || 'No description'}
              {item.required && <span style={{ color: '#ff4d4f', marginLeft: 4 }}>*</span>}
            </span>
          </div>
          
          {(yesNoField) && (
            <div className="checklist-work-task-header-actions">
              {renderYesNoControl()}
            </div>
          )}
        </div>

        <div className="checklist-work-task-body">

      {dataType === 'textarea' && (
        isParagraphText ? (
          lockedText.trim() ? (
            <p className="work-readonly-paragraph" style={{ marginTop: 8 }}>
              {lockedText}
            </p>
          ) : null
        ) : (
          <div className="task-options-container" style={{ marginTop: 8 }}>
            <TextArea
              rows={3}
              placeholder="Enter your remarks..."
              value={item.value as string | undefined}
              onChange={(e) => onValueChange(e.target.value)}
            />
          </div>
        )
      )}

      {(dataType === 'text' || dataType === 'number' || dataType === 'date') && (
        isParagraphText ? (
          <div className="task-options-container" style={{ marginTop: 8 }}>
            <Space direction="vertical" style={{ width: '100%' }} size={4}>
              {(item.options?.length ? item.options : ['']).map((option, optionIndex) => {
                const text =
                  lockedText.split('\n')[optionIndex] ||
                  (item.options?.length && item.options.length > 1 ? '' : lockedText)
                if (!String(text).trim()) return null
                return (
                  <div key={`${item.id}-para-${optionIndex}`}>
                    {(item.options?.length || 0) > 1 && (
                      <div style={{ fontSize: 12, color: '#8c8c8c' }}>{option || `Remarks ${optionIndex + 1}`}</div>
                    )}
                    <p className="work-readonly-paragraph">{text}</p>
                  </div>
                )
              })}
            </Space>
          </div>
        ) : (
          <div className="task-options-container">
          <Space direction="vertical" style={{ width: '100%' }} size={6}>
            {(item.options?.length ? item.options : ['']).map((option, optionIndex) => (
              <div
                key={`${item.id}-resp-${optionIndex}`}
                style={{ display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <div style={{ flex: 3 }}>
                  {dataType === 'date' ? (
                    <DatePicker
                      style={{ width: '100%' }}
                      size="small"
                      placeholder="Response"
                      onChange={(_date, dateString) => {
                        if ((item.options?.length || 0) <= 1) {
                          onValueChange(dateString)
                          return
                        }
                        const current = Array.isArray(item.value) ? [...item.value] : []
                        current[optionIndex] = dateString
                        onValueChange(current)
                      }}
                    />
                  ) : (
                    <Input
                      type={dataType === 'number' ? 'number' : 'text'}
                      placeholder="Response"
                      size="small"
                      readOnly={isReadOnly}
                      disabled={isReadOnly}
                      value={
                        isReadOnly
                          ? (lockedText.split('\n')[optionIndex] || lockedText)
                          : (item.options?.length || 0) > 1
                            ? (Array.isArray(item.value) ? item.value[optionIndex] : undefined)
                            : (item.value as string | number | undefined)
                      }
                      onChange={(e) => {
                        if ((item.options?.length || 0) <= 1) {
                          onValueChange(e.target.value)
                          return
                        }
                        const current = Array.isArray(item.value) ? [...item.value] : []
                        current[optionIndex] = e.target.value
                        onValueChange(current)
                      }}
                    />
                  )}
                </div>
                {(item.options?.length || 0) > 1 ? (
                  <Input
                    value={option}
                    size="small"
                    readOnly
                    placeholder={`Remarks ${optionIndex + 1}`}
                    style={{ flex: 1 }}
                  />
                ) : null}
              </div>
            ))}
          </Space>
          </div>
        )
      )}

      {isMediaAttachmentType(dataType) && (() => {
        const matchCount = (() => {
          const m = (item.description || '').match(/upload\s+(\d+)\s+(photo|image|file|media)/i)
          return m ? parseInt(m[1], 10) : 0
        })()
        const defaultRemarks = matchCount > 1
          ? Array.from({ length: matchCount }, (_, i) => `Photo ${i + 1}`)
          : ['']
        const remarks = item.options?.length && (item.options.length > 1 || item.options[0])
          ? [...item.options]
          : defaultRemarks
        const maxSlots = mediaUploadSlotLimit(dataType, remarks)
        const rawValues = Array.isArray(item.value)
          ? item.value.map((v) => String(v ?? ''))
          : item.value != null && item.value !== ''
            ? [String(item.value)]
            : []
        const slotCount = Math.max(remarks.length, rawValues.length, matchCount, 1)
        const slots = Array.from({ length: slotCount }, (_, index) => ({
          remark: remarks[index] ?? `Remarks ${index + 1}`,
          src: rawValues[index] ?? ''
        }))
        const canAddMore = !isReadOnly && slots.length < maxSlots

        const setSlotMedia = (index: number, src: string) => {
          const nextValues = slots.map((slot) => slot.src)
          nextValues[index] = src
          onValueChange(nextValues)
        }

        const setSlotRemark = (index: number, remark: string) => {
          const nextRemarks = slots.map((slot) => slot.remark)
          nextRemarks[index] = remark
          onItemPatch?.(item.id, { options: nextRemarks })
        }

        const addMediaSlot = () => {
          onItemPatch?.(item.id, {
            options: [...slots.map((slot) => slot.remark), `Remarks ${slots.length + 1}`],
            value: [...slots.map((slot) => slot.src), '']
          })
        }

        const removeMediaSlot = (index: number) => {
          if (slots.length <= 1) return
          const nextRemarks = slots.filter((_, i) => i !== index).map((slot) => slot.remark)
          const nextValues = slots.filter((_, i) => i !== index).map((slot) => slot.src)
          onItemPatch?.(item.id, { options: nextRemarks })
          onValueChange(nextValues)
        }

        return (
          <div
            className="task-options-container checklist-media-gallery"
            style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'flex-start' }}
          >
              {slots.map((slot, optionIndex) => {
                const isThumb =
                  slot.src.startsWith('data:image') ||
                  /\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(slot.src) ||
                  slot.src.startsWith('/images/')
                const fileLabel = slot.src.startsWith('data:')
                  ? (slot.remark || `Attachment ${optionIndex + 1}`)
                  : slot.src.split(/[/\\]/).pop() || slot.src
                return (
                  <div
                    key={`${item.id}-media-${optionIndex}`}
                    className="checklist-media-tile"
                    style={{ display: 'flex', flexDirection: 'column', gap: 6, width: 128 }}
                  >
                    <div>
                      {isReadOnly && slot.src ? (
                        isThumb ? (
                          <img
                            src={slot.src}
                            alt=""
                            style={{ width: 128, height: 96, borderRadius: 6, objectFit: 'cover', border: '1px solid #e2e8f0', display: 'block' }}
                          />
                        ) : (
                          <span style={{ fontSize: 12 }}>{fileLabel}</span>
                        )
                      ) : (
                        <Upload
                          accept={dataType === 'image' ? 'image/*' : 'image/*,video/*,.pdf,.doc,.docx'}
                          showUploadList={false}
                          disabled={isReadOnly}
                          beforeUpload={(file) => {
                            if (file.type.startsWith('image/')) {
                              const reader = new FileReader()
                              reader.onload = () => setSlotMedia(optionIndex, String(reader.result || ''))
                              reader.readAsDataURL(file)
                            } else {
                              setSlotMedia(optionIndex, file.name)
                            }
                            return false
                          }}
                        >
                          {isThumb && slot.src ? (
                            <img
                              src={slot.src}
                              alt=""
                              style={{ width: 128, height: 96, borderRadius: 6, objectFit: 'cover', border: '1px solid #e2e8f0', display: 'block', cursor: 'pointer' }}
                            />
                          ) : slot.src ? (
                            <span style={{ fontSize: 12, cursor: 'pointer' }}>{fileLabel}</span>
                          ) : (
                            <Button type="dashed" size="small" icon={<UploadOutlined />} disabled={isReadOnly} style={{ width: 128, height: 96 }}>
                              + Upload
                            </Button>
                          )}
                        </Upload>
                      )}
                    </div>
                    {showsPerSlotRemarks(dataType, slots.length) && (
                      <Input
                        value={slot.remark}
                        size="small"
                        readOnly={isReadOnly}
                        disabled={isReadOnly}
                        placeholder={slots.length > 1 ? `Remarks ${optionIndex + 1}` : 'Remarks'}
                        onChange={(e) => setSlotRemark(optionIndex, e.target.value)}
                      />
                    )}
                    {slots.length > 1 && !isReadOnly && !isPreviewMode && (
                      <Button
                        type="text"
                        danger
                        size="small"
                        icon={<DeleteOutlined />}
                        style={{ fontSize: 11, padding: 0, height: 20, alignSelf: 'flex-end' }}
                        onClick={() => removeMediaSlot(optionIndex)}
                      />
                    )}
                  </div>
                )
              })}
              {canAddMore ? (
                <Button type="text" size="small" className="add-option-button" onClick={addMediaSlot} style={{ alignSelf: 'center' }}>
                  + Add Another
                </Button>
              ) : null}
          </div>
        )
      })()}

      {dataType === 'radio' && !yesNoField && item.options && (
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
        </div>
      </div>
    </div>
  )
}

export default WorkChecklistTaskItem
