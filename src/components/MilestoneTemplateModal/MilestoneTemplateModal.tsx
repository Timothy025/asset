import React, { useMemo, useState } from 'react'
import {
  Modal,
  Typography,
  Input,
  Radio,
  Select,
  Divider,
  Space,
  Collapse,
  Checkbox,
  Tag,
  Row,
  Col,
  Tooltip
} from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCalendar } from '@fortawesome/free-solid-svg-icons'
import dayjs from 'dayjs'
import { colors } from '../../styles/theme'

const { Text } = Typography
const { Panel } = Collapse

export type ProjectStage =
  | 'executive-project'
  | 'permitting'
  | 'installation-planning'
  | 'in-installation'
  | 'operational'

export interface MilestoneTemplateMilestone {
  id: string
  name: string
  dateType?: 'start-date' | 'signature-date' | 'checklist-start-date'
  startDateSource?: 'actual' | 'planned'
  offsetDirection?: 'after' | 'before'
  offsetDays?: number
  linkedStageKeys?: ProjectStage[]
  linkedSubStageIds?: string[]
}

export interface MilestoneTemplateModalProps {
  open: boolean
  templateName: string
  milestones: MilestoneTemplateMilestone[]
  onCancel: () => void
  onSave: (payload: { name: string; milestones: MilestoneTemplateMilestone[] }) => void
}

interface MockStage {
  key: ProjectStage
  label: string
  subStages: {
    id: string
    title: string
  }[]
}

const mockStages: MockStage[] = [
  {
    key: 'executive-project',
    label: 'Executive Project',
    subStages: [
      { id: 'substage_executive-charter', title: 'Project Charter Development' }
    ]
  },
  {
    key: 'permitting',
    label: 'Permitting',
    subStages: [
      { id: 'substage_permitting-main', title: 'Permits & Approvals' }
    ]
  },
  {
    key: 'installation-planning',
    label: 'Installation Planning',
    subStages: [
      { id: 'substage_planning-schedule', title: 'Installation Schedule & Resources' }
    ]
  },
  {
    key: 'in-installation',
    label: 'In Installation',
    subStages: [
      { id: 'substage_installation-field', title: 'Field Installation Checklist' }
    ]
  },
  {
    key: 'operational',
    label: 'Operational',
    subStages: [
      { id: 'substage_operational-handover', title: 'Handover & Go-Live' }
    ]
  }
]

const mockPlannedStart = dayjs('2024-01-15')
const mockPlannedEnd = dayjs('2024-12-31')
const mockActualStart = dayjs('2024-02-01')
const mockActualEnd = dayjs('2024-12-20')

function MilestoneTemplateModal (props: MilestoneTemplateModalProps) {
  const { open, templateName, milestones, onCancel, onSave } = props

  const [nameInput, setNameInput] = useState<string>(templateName)
  const [rows, setRows] = useState<MilestoneTemplateMilestone[]>(
    milestones.length
      ? milestones
      : [
          {
            id: `mt-${Date.now()}-1`,
            name: ''
          }
        ]
  )
  const [scopeLevel, setScopeLevel] = useState<'project' | 'checklist'>('project')

  const stageByKey = useMemo(() => {
    const map: Record<ProjectStage, MockStage> = {
      'executive-project': mockStages[0],
      permitting: mockStages[1],
      'installation-planning': mockStages[2],
      'in-installation': mockStages[3],
      operational: mockStages[4]
    }
    return map
  }, [])

  const handleRowChange = (id: string, partial: Partial<MilestoneTemplateMilestone>) => {
    setRows(prev =>
      prev.map(row => (row.id === id ? { ...row, ...partial } : row))
    )
  }

  const handleToggleStage = (milestoneId: string, stageKey: ProjectStage) => {
    setRows(prev =>
      prev.map(row => {
        if (row.id !== milestoneId) return row
        const current = row.linkedStageKeys || []
        const exists = current.includes(stageKey)
        const next = exists
          ? current.filter(key => key !== stageKey)
          : [...current, stageKey]
        return { ...row, linkedStageKeys: next }
      })
    )
  }

  const handleToggleSubStage = (milestoneId: string, subStageId: string) => {
    setRows(prev =>
      prev.map(row => {
        if (row.id !== milestoneId) return row
        const current = row.linkedSubStageIds || []
        const exists = current.includes(subStageId)
        const next = exists
          ? current.filter(id => id !== subStageId)
          : [...current, subStageId]
        return { ...row, linkedSubStageIds: next }
      })
    )
  }

  const getExampleDateText = (row: MilestoneTemplateMilestone) => {
    if (row.dateType !== 'start-date') return null
    if (!row.startDateSource || !row.offsetDirection || typeof row.offsetDays !== 'number') {
      return null
    }

    const ref =
      row.startDateSource === 'planned' ? mockPlannedStart : mockActualStart
    const days = row.offsetDays || 0
    const adjusted =
      row.offsetDirection === 'after'
        ? ref.add(days, 'day')
        : ref.subtract(days, 'day')

    const sourceLabel =
      row.startDateSource === 'planned' ? 'Planned Start Date' : 'Actual Start Date'
    const directionLabel =
      row.offsetDirection === 'after' ? 'after' : 'before'

    return `${sourceLabel} ${directionLabel} ${days} day${days === 1 ? '' : 's'} → ${adjusted.format(
      'YYYY-MM-DD'
    )}`
  }

  const handleAddRow = () => {
    setRows(prev => [
      ...prev,
      {
        id: `mt-${Date.now()}-${prev.length + 1}`,
        name: ''
      }
    ])
  }

  const handleRemoveRow = (rowId: string) => {
    setRows(prev => {
      if (prev.length === 1) {
        return prev.map(row =>
          row.id === rowId ? { ...row, name: '' } : row
        )
      }
      return prev.filter(row => row.id !== rowId)
    })
  }

  const handleOk = () => {
    const trimmedName = nameInput.trim()
    if (!trimmedName) return

    const cleanedRows = rows
      .map(row => ({
        ...row,
        name: (row.name || '').trim()
      }))
      .filter(row => row.name)

    if (!cleanedRows.length) return

    onSave({
      name: trimmedName,
      milestones: cleanedRows
    })
  }

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      onOk={handleOk}
      width={840}
      title={templateName ? 'Edit Milestone Template' : 'Create Milestone Template'}
      okText="Save"
      okButtonProps={{
        style: {
          backgroundColor: colors.primary.main,
          borderColor: colors.primary.main
        }
      }}
      destroyOnClose
    >
      <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text strong style={{ fontSize: 12 }}>
            Milestone Template Name
          </Text>
          <Input
            value={nameInput}
            placeholder="Enter unique milestone template name"
            onChange={event => setNameInput(event.target.value)}
            style={{ marginTop: 4, marginBottom: 12 }}
          />

          <Text strong style={{ fontSize: 12 }}>
            Scope
          </Text>
          <Radio.Group
            value={scopeLevel}
            onChange={event => setScopeLevel(event.target.value)}
            style={{ display: 'block', marginTop: 4, marginBottom: 12 }}
          >
            <Radio value="project" style={{ fontSize: 12 }}>
              Project level milestone
            </Radio>
            <Radio value="checklist" style={{ fontSize: 12 }}>
              Checklist level milestone
            </Radio>
          </Radio.Group>

          <Divider style={{ margin: '8px 0' }} />

          <Text strong style={{ fontSize: 12 }}>
            Milestones
          </Text>
          <div style={{ fontSize: 11, color: '#999', marginBottom: 4 }}>
            Keep names short and action oriented. Configure date rules and links on the right.
          </div>

          <div style={{ maxHeight: 320, overflowY: 'auto', paddingRight: 4 }}>
            {rows.map(row => (
              <Row
                key={row.id}
                gutter={8}
                align="middle"
                style={{ marginBottom: 6 }}
              >
                <Col flex="auto">
                  <Input
                    size="small"
                    placeholder="Milestone name"
                    value={row.name}
                    onChange={event =>
                      handleRowChange(row.id, { name: event.target.value })
                    }
                  />
                </Col>
                <Col>
                  <Tooltip title="Remove milestone">
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(row.id)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: '#E23151',
                        cursor: 'pointer',
                        padding: 0,
                        fontSize: 12
                      }}
                    >
                      Remove
                    </button>
                  </Tooltip>
                </Col>
              </Row>
            ))}
            <div>
              <button
                type="button"
                onClick={handleAddRow}
                style={{
                  border: '1px dashed #d9d9d9',
                  borderRadius: 4,
                  padding: '4px 8px',
                  fontSize: 12,
                  marginTop: 4,
                  cursor: 'pointer',
                  background: '#fafafa',
                  width: '100%',
                  textAlign: 'center',
                  color: '#E23151'
                }}
              >
                + Add Milestone
              </button>
            </div>
          </div>
        </div>

        <div style={{ width: 360 }}>
          <Text strong style={{ fontSize: 12 }}>
            Project Dates (sample)
          </Text>
          <div
            style={{
              marginTop: 4,
              marginBottom: 8,
              padding: 8,
              borderRadius: 6,
              border: '1px solid #f0f0f0',
              backgroundColor: '#fafafa'
            }}
          >
            <Space direction="vertical" size={4}>
              <Space size={6}>
                <FontAwesomeIcon
                  icon={faCalendar}
                  style={{ color: '#999', fontSize: 11 }}
                />
                <Text style={{ fontSize: 11 }}>
                  Planned: {mockPlannedStart.format('YYYY-MM-DD')} →{' '}
                  {mockPlannedEnd.format('YYYY-MM-DD')}
                </Text>
              </Space>
              <Space size={6}>
                <FontAwesomeIcon
                  icon={faCalendar}
                  style={{ color: '#999', fontSize: 11 }}
                />
                <Text style={{ fontSize: 11 }}>
                  Actual: {mockActualStart.format('YYYY-MM-DD')} →{' '}
                  {mockActualEnd.format('YYYY-MM-DD')}
                </Text>
              </Space>
              <Text type="secondary" style={{ fontSize: 10 }}>
                Sample dates for configuration. Actual projects will use real dates.
              </Text>
            </Space>
          </div>

          <Divider style={{ margin: '8px 0' }} />

          <Text strong style={{ fontSize: 12 }}>
            Date rules & links
          </Text>
          <div style={{ fontSize: 11, color: '#999', marginBottom: 4 }}>
            Select a milestone on the left and configure its date type, offsets, and links here.
          </div>

          <Collapse
            bordered={false}
            defaultActiveKey={['date', 'link']}
            style={{ background: 'transparent' }}
          >
            <Panel header="Date configuration" key="date">
              {rows.length === 0 && (
                <Text type="secondary" style={{ fontSize: 11 }}>
                  Add at least one milestone to configure dates.
                </Text>
              )}

              {rows.map(row => (
                <div
                  key={row.id}
                  style={{
                    borderBottom: '1px solid #f5f5f5',
                    paddingBottom: 8,
                    marginBottom: 8
                  }}
                >
                  <Text strong style={{ fontSize: 11, display: 'block' }}>
                    {row.name || 'Untitled milestone'}
                  </Text>

                  <div style={{ marginTop: 4 }}>
                    <Text style={{ fontSize: 11 }}>Milestone date type</Text>
                    <Select
                      size="small"
                      value={row.dateType || 'start-date'}
                      onChange={value =>
                        handleRowChange(row.id, { dateType: value })
                      }
                      style={{ width: '100%', marginTop: 2 }}
                    >
                      <Select.Option value="start-date">
                        Start Date
                      </Select.Option>
                      <Select.Option value="signature-date">
                        Signature Date
                      </Select.Option>
                      <Select.Option value="checklist-start-date">
                        Checklist Start Date
                      </Select.Option>
                    </Select>
                  </div>

                  {row.dateType === 'start-date' && (
                    <div style={{ marginTop: 6 }}>
                      <Text style={{ fontSize: 11 }}>Reference</Text>
                      <Select
                        size="small"
                        value={row.startDateSource || 'planned'}
                        onChange={value =>
                          handleRowChange(row.id, { startDateSource: value })
                        }
                        style={{ width: '100%', marginTop: 2, marginBottom: 4 }}
                      >
                        <Select.Option value="planned">
                          Planned Start Date
                        </Select.Option>
                        <Select.Option value="actual">
                          Actual Start Date
                        </Select.Option>
                      </Select>

                      <Text style={{ fontSize: 11 }}>Offset</Text>
                      <Radio.Group
                        value={row.offsetDirection}
                        onChange={event =>
                          handleRowChange(row.id, {
                            offsetDirection: event.target.value
                          })
                        }
                        style={{ display: 'block', marginTop: 2 }}
                      >
                        <Radio value="after" style={{ fontSize: 11 }}>
                          Start after
                        </Radio>
                        <Radio value="before" style={{ fontSize: 11 }}>
                          Start before
                        </Radio>
                      </Radio.Group>

                      {row.offsetDirection && (
                        <Input
                          size="small"
                          type="number"
                          min={0}
                          placeholder="Number of days"
                          value={
                            typeof row.offsetDays === 'number'
                              ? row.offsetDays
                              : ''
                          }
                          onChange={event => {
                            const value = event.target.value
                            handleRowChange(row.id, {
                              offsetDays:
                                value === '' ? undefined : Number(value)
                            })
                          }}
                          style={{ marginTop: 4 }}
                        />
                      )}
                    </div>
                  )}

                  {row.dateType !== 'start-date' && (
                    <div style={{ marginTop: 6, fontSize: 11, color: '#999' }}>
                      Uses the first matching date from linked stages or checklists.
                    </div>
                  )}

                  {getExampleDateText(row) && (
                    <div
                      style={{
                        marginTop: 6,
                        padding: 6,
                        borderRadius: 4,
                        backgroundColor: '#fafafa'
                      }}
                    >
                      <Text style={{ fontSize: 11 }}>
                        {getExampleDateText(row)}
                      </Text>
                    </div>
                  )}
                </div>
              ))}
            </Panel>

            <Panel header="Link stages & checklists" key="link">
              {rows.length === 0 && (
                <Text type="secondary" style={{ fontSize: 11 }}>
                  Add at least one milestone to configure links.
                </Text>
              )}

              {rows.map(row => (
                <div
                  key={row.id}
                  style={{
                    borderBottom: '1px solid #f5f5f5',
                    paddingBottom: 8,
                    marginBottom: 8
                  }}
                >
                  <Text strong style={{ fontSize: 11, display: 'block' }}>
                    {row.name || 'Untitled milestone'}
                  </Text>

                  <Collapse
                    bordered={false}
                    defaultActiveKey={['stages']}
                    style={{ background: 'transparent', marginTop: 4 }}
                  >
                    <Panel header="Stages" key="stages">
                      {mockStages.map(stage => (
                        <div key={stage.key} style={{ marginBottom: 4 }}>
                          <Checkbox
                            checked={
                              row.linkedStageKeys?.includes(stage.key) || false
                            }
                            onChange={() =>
                              handleToggleStage(row.id, stage.key)
                            }
                            style={{ fontSize: 11 }}
                          >
                            {stage.label}
                          </Checkbox>
                        </div>
                      ))}
                    </Panel>
                    <Panel header="Checklist groups" key="checklists">
                      {mockStages.map(stage => (
                        <div key={stage.key} style={{ marginBottom: 4 }}>
                          <div style={{ marginBottom: 2 }}>
                            <Tag color="blue" style={{ fontSize: 10 }}>
                              {stage.label}
                            </Tag>
                          </div>
                          {stage.subStages.map(subStage => (
                            <div key={subStage.id} style={{ marginBottom: 2 }}>
                              <Checkbox
                                checked={
                                  row.linkedSubStageIds?.includes(
                                    subStage.id
                                  ) || false
                                }
                                onChange={() =>
                                  handleToggleSubStage(row.id, subStage.id)
                                }
                                style={{ fontSize: 11 }}
                              >
                                {subStage.title}
                              </Checkbox>
                            </div>
                          ))}
                        </div>
                      ))}
                    </Panel>
                  </Collapse>
                </div>
              ))}

              <div style={{ fontSize: 11, color: '#999', marginTop: 4 }}>
                You can link milestones to one or more stages and checklist groups.
                Actual projects will map these to real checklists.
              </div>
            </Panel>
          </Collapse>
        </div>
      </div>
    </Modal>
  )
}

export default MilestoneTemplateModal

