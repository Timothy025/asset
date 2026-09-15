import React, { useEffect, useImperativeHandle, useMemo, useState, forwardRef } from 'react'

import {
  Button,
  Col,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Popconfirm,
  Radio,
  Row,
  Select,
  Space,
  Table,
  Tree,
  Tabs,
  Tag,
  Tooltip,
  Typography,
  Segmented
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { FormInstance } from 'antd/es/form'
import { SearchOutlined, InfoCircleOutlined, EyeOutlined } from '@ant-design/icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEdit, faPlus, faCircleCheck, faTrash, faXmark, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons'
import dayjs from 'dayjs'
import useLocalStorage from '../../hooks/useLocalStorage'
import HierarchyLevelsField from '../../components/HierarchyLevelsField/HierarchyLevelsField'
import PolicyPreviewModal from '../../components/PolicyPreviewModal/PolicyPreviewModal'
import { WORK_MOCK_TEMPLATES } from '../../data/mockTemplateData'
import {
  buildHierarchyFields,
  compactHierarchyKeys,
  findPolicyCollision,
  formatHierarchyBreadcrumb,
  formatHierarchyNodeLabel,
  formatPmFrequencyMonths,
  getNarrowFieldValues,
  getPolicyAssignees,
  getPolicyHierarchyKeys,
  getPolicyNarrowValues,
  INITIAL_MAINTENANCE_POLICIES,
  INITIAL_PM_POLICIES,
  MAINTENANCE_POLICY_STORAGE_KEY,
  MaintenancePolicy,
  mergePolicyConditions,
  normalizeConditions,
  parsePmFrequencyMonths,
  PMPolicy,
  POLICY_APPROVER_OPTIONS,
  POLICY_NARROW_FIELDS,
  POLICY_STORAGE_KEY,
  POLICY_WORK_TYPE_OPTIONS,
  POLICY_HIERARCHY_TREE
} from '../../utils/policyManagement'
import './PolicyTab.css'

const { Text } = Typography
const { Option } = Select




const CustomTreeFilterDropdown = ({ setSelectedKeys, selectedKeys, confirm, clearFilters, treeData, placeholder }: any) => {
  const [searchText, setSearchText] = useState('');

  const filteredTreeData = useMemo(() => {
    const formatNodes = (nodes: any[], isSearch: boolean): any[] => {
      return nodes.map(node => {
        const title = node.title || node.label || node.text;
        const key = node.key || node.value;
        const match = !isSearch || String(title).toLowerCase().includes(searchText.toLowerCase());
        
        let processedNode = { ...node, title, key };

        if (node.children) {
          const processedChildren = formatNodes(node.children, isSearch);
          if (match || processedChildren.length > 0) {
            return { ...processedNode, children: processedChildren };
          }
        } else if (match) {
          return processedNode;
        }
        return null;
      }).filter(Boolean);
    };

    return formatNodes(treeData, !!searchText);
  }, [searchText, treeData]);

  return (
    <div style={{ padding: 8, width: 250 }}>
      <Input
        placeholder={placeholder}
        value={searchText}
        onChange={e => setSearchText(e.target.value)}
        style={{ marginBottom: 8, display: 'block' }}
        onPressEnter={() => confirm()}
      />
      <div style={{ maxHeight: 250, overflow: 'auto', marginBottom: 8 }}>
        <Tree
          checkable
          treeData={filteredTreeData}
          checkedKeys={selectedKeys}
          onCheck={(checkedKeysValue: any) => {
            const keys = Array.isArray(checkedKeysValue) ? checkedKeysValue : checkedKeysValue.checked;
            setSelectedKeys(keys);
          }}
          selectable={false}
        />
      </div>
      <Space style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button onClick={() => clearFilters && clearFilters()} size="small" style={{ width: 90 }}>
          Reset
        </Button>
        <Button
          type="primary"
          onClick={() => confirm()}
          size="small"
          style={{ width: 90 }}
        >
          OK
        </Button>
      </Space>
    </div>
  );
};

const getTreeFilter = (treeData: any[], placeholder: string, filterFn: (value: any, record: any) => boolean) => ({
  filterDropdown: (props: any) => (
    <CustomTreeFilterDropdown
      {...props}
      treeData={treeData}
      placeholder={placeholder}
    />
  ),
  onFilter: filterFn,
})

const getCheckboxFilter = (options: { text: string; value: string }[], dataIndex: string, filterFn: (value: any, record: any) => boolean) => ({
  filters: options,
  onFilter: filterFn,
})


const getCustomTextFilter = (getValue: (record: any) => string, placeholder: string = 'Search') => ({
  filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
    <div style={{ padding: 8 }}>
      <Input
        placeholder={placeholder}
        value={selectedKeys[0]}
        onChange={e => setSelectedKeys(e.target.value ? [e.target.value] : [])}
        onPressEnter={() => confirm()}
        style={{ width: 188, marginBottom: 8, display: 'block' }}
      />
      <Space>
        <Button
          type="primary"
          onClick={() => confirm()}
          icon={<SearchOutlined />}
          size="small"
          style={{ width: 90 }}
        >
          Search
        </Button>
        <Button onClick={() => clearFilters && clearFilters()} size="small" style={{ width: 90 }}>
          Reset
        </Button>
      </Space>
    </div>
  ),
  onFilter: (value: any, record: any) => {
    const val = getValue(record);
    return (val || '').toString().toLowerCase().includes((value as string).toLowerCase());
  },
})

const getTextFilter = (dataIndex: keyof PMPolicy | keyof MaintenancePolicy | string[]) => ({
  filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
    <div style={{ padding: 8 }}>
      <Input
        placeholder={`Search`}
        value={selectedKeys[0]}
        onChange={e => setSelectedKeys(e.target.value ? [e.target.value] : [])}
        onPressEnter={() => confirm()}
        style={{ width: 188, marginBottom: 8, display: 'block' }}
      />
      <Space>
        <Button
          type="primary"
          onClick={() => confirm()}
          icon={<SearchOutlined />}
          size="small"
          style={{ width: 90 }}
        >
          Search
        </Button>
        <Button onClick={() => clearFilters && clearFilters()} size="small" style={{ width: 90 }}>
          Reset
        </Button>
      </Space>
    </div>
  ),
  onFilter: (value: any, record: any) => {
    const val = Array.isArray(dataIndex) ? dataIndex.reduce((obj, key) => obj?.[key], record) : record[dataIndex];
    return (val || '').toString().toLowerCase().includes((value as string).toLowerCase());
  },
});

const CHARGER_CATALOG_STORAGE_KEY = 'masterDataChargerCatalog'

const renderPolicyTags = (
  values: string[],
  options?: { fontWeight?: number; maxVisible?: number }
) => {
  if (!values.length) return <Text type="secondary">—</Text>

  const maxVisible = options?.maxVisible
  const displayValues = maxVisible != null ? values.slice(0, Math.max(maxVisible, 0)) : values
  const remainingValues = maxVisible != null ? values.slice(Math.max(maxVisible, 0)) : []
  const isSingleRow = maxVisible != null

  // Single-row overflow (Make): match Installation assignees tags + +N hover tooltip
  if (isSingleRow) {
    return (
      <span className="policy-tags-single-row">
        {displayValues.map((value, index) => (
          <Tag
            key={value}
            className={index === 0 ? 'policy-lead-tag' : 'policy-assignee-tag'}
            style={{
              margin: 0,
              fontSize: 13,
              padding: '2px 6px',
              height: 20,
              lineHeight: '16px',
              backgroundColor: index === 0 ? '#1890ff' : '#e6f7ff',
              color: index === 0 ? '#ffffff' : '#1890ff',
              border: index === 0 ? '1px solid #1890ff' : '1px solid #91d5ff',
              flexShrink: 0,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: index === 0 ? 90 : 80,
              fontWeight: options?.fontWeight
            }}
          >
            {value}
          </Tag>
        ))}
        {remainingValues.length > 0 && (
          <Tooltip
            title={
              <div>
                {remainingValues.map((value) => (
                  <div key={value} style={{ fontSize: 12, marginBottom: 2, color: '#fff' }}>
                    {value}
                  </div>
                ))}
              </div>
            }
            placement="top"
          >
            <Tag
              className="policy-more-tag"
              style={{
                margin: 0,
                fontSize: 13,
                padding: '2px 6px',
                height: 20,
                lineHeight: '16px',
                cursor: 'pointer',
                backgroundColor: '#f0f0f0',
                color: '#666666',
                border: '1px solid #d9d9d9',
                flexShrink: 0,
                whiteSpace: 'nowrap'
              }}
            >
              +{remainingValues.length}
            </Tag>
          </Tooltip>
        )}
      </span>
    )
  }

  return (
    <span className="policy-tags-wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
      {displayValues.map((value) => (
        <Tag key={value} style={{ margin: 0, borderRadius: 4, fontWeight: options?.fontWeight }}>
          {value}
        </Tag>
      ))}
    </span>
  )
}

const POLICY_TEMPLATE_OPTIONS = [
  ...WORK_MOCK_TEMPLATES.map((template) => ({
    templateId: template.templateId,
    templateTitle: template.templateTitle
  })),
  { templateId: 'TMP002', templateTitle: 'New Station Multi Station' },
  { templateId: 'TMP007', templateTitle: 'Executive Project – Standard Installation' },
  { templateId: 'TMP008', templateTitle: 'Permitting & Approvals Checklist' },
  { templateId: 'work-template-1', templateTitle: 'Standard AC Charger PM Checklist' },
  { templateId: 'work-template-2', templateTitle: 'DC Fast Charger PM Routine' },
  { templateId: 'work-template-3', templateTitle: 'Transformer & Switchgear Check' }
]

const getPolicyTemplates = (record: MaintenancePolicy) => {
  if (Array.isArray(record.assetCarePlan) && record.assetCarePlan.length > 0) {
    return record.assetCarePlan.map((plan, idx) => {
      const found = POLICY_TEMPLATE_OPTIONS.find((t) => t.templateId === plan.templateId)
      const title = found?.templateTitle || (plan as any).templateTitle || plan.work || record.templateTitle || `Template ${idx + 1}`
      return {
        title,
        work: plan.work || title,
        frequency: plan.frequencyMonths ?? record.frequency,
        templateId: plan.templateId || record.templateId
      }
    })
  }
  if (record.templateTitle) {
    return [{
      title: record.templateTitle,
      work: record.name || record.policyName || record.templateTitle,
      frequency: record.frequency,
      templateId: record.templateId
    }]
  }
  return []
}

const getPolicyWorks = (record: MaintenancePolicy) => {
  if (Array.isArray(record.assetCarePlan) && record.assetCarePlan.length > 0) {
    return record.assetCarePlan.map((plan, idx) => {
      const found = POLICY_TEMPLATE_OPTIONS.find((t) => t.templateId === plan.templateId)
      return {
        name: plan.work || (plan as any).name || found?.templateTitle || `Work ${idx + 1}`,
        templateTitle: found?.templateTitle || (plan as any).templateTitle || record.templateTitle,
        frequency: plan.frequencyMonths ?? record.frequency,
        templateId: plan.templateId || record.templateId
      }
    })
  }
  if (Array.isArray(record.workNames) && record.workNames.length > 0) {
    return record.workNames.map((name) => ({
      name,
      templateTitle: record.templateTitle,
      frequency: record.frequency,
      templateId: record.templateId
    }))
  }
  if (record.name) {
    return [{
      name: record.name,
      templateTitle: record.templateTitle,
      frequency: record.frequency,
      templateId: record.templateId
    }]
  }
  return []
}

const renderPolicyHoverCard = (policyNames: string[] | string) => {
  const list = Array.isArray(policyNames) ? policyNames.filter(Boolean) : (policyNames ? [policyNames] : [])
  if (list.length === 0) return null

  if (list.length === 1) {
    return (
      <div
        style={{
          padding: '6px 10px',
          fontSize: '12px',
          fontWeight: 600,
          color: '#1f2937',
          maxWidth: '320px',
          textAlign: 'left',
          lineHeight: '1.4'
        }}
      >
        {list[0]}
      </div>
    )
  }

  return (
    <div style={{ minWidth: '180px', maxWidth: '320px', padding: '8px 10px', textAlign: 'left' }}>
      <div
        style={{
          fontSize: '11px',
          fontWeight: 600,
          color: '#6b7280',
          textTransform: 'uppercase',
          marginBottom: '6px',
          letterSpacing: '0.4px'
        }}
      >
        Applied Policies ({list.length})
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {list.map((polName, idx) => (
          <div
            key={idx}
            style={{
              fontSize: '12px',
              fontWeight: 500,
              color: '#1f2937',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '4px',
              padding: '4px 8px',
              lineHeight: '1.4'
            }}
          >
            {polName}
          </div>
        ))}
      </div>
    </div>
  )
}

const renderWorkHoverCard = (works: Array<{ name: string; templateTitle?: string; frequency?: number | string }>) => (
  <div style={{ minWidth: '260px', maxWidth: '340px' }}>
    <div
      style={{
        color: '#666',
        fontSize: '13px',
        padding: '8px',
        backgroundColor: '#f8f9fa',
        borderRadius: '4px',
        border: '1px solid #e9ecef'
      }}
    >
      <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333', fontSize: '13px' }}>
        Works Configuration
      </div>
      {works.map((work, index) => (
        <div
          key={index}
          style={{
            marginBottom: '4px',
            padding: '6px 8px',
            backgroundColor: 'white',
            borderRadius: '3px',
            border: '1px solid #e9ecef'
          }}
        >
          <div style={{ fontSize: '12px', lineHeight: '1.4', color: '#475569' }}>
            <div>
              <strong style={{ color: '#1e293b' }}>Work {index + 1}:</strong>{' '}
              <span style={{ color: '#1e293b', fontWeight: 500 }}>{work.name}</span>
            </div>
            {work.templateTitle && (
              <div style={{ marginTop: '2px' }}>
                <strong style={{ color: '#1e293b' }}>Template:</strong> {work.templateTitle}
              </div>
            )}
            {work.frequency !== undefined && (
              <div style={{ marginTop: '2px' }}>
                <strong style={{ color: '#1e293b' }}>Frequency:</strong> {formatPmFrequencyMonths(work.frequency)}
              </div>
            )}
          </div>
        </div>
      ))}
      <div
        style={{
          marginTop: '6px',
          paddingTop: '4px',
          borderTop: '1px solid #e9ecef',
          fontWeight: 'bold',
          color: '#333',
          fontSize: '12px'
        }}
      >
        Total: {works.length} {works.length === 1 ? 'work' : 'works'}
      </div>
    </div>
  </div>
)

const renderInstallationInfoIcon = () => (
  <span
    style={{
      display: 'inline-block',
      width: '14px',
      height: '14px',
      borderRadius: '50%',
      border: '1px solid #d9d9d9',
      backgroundColor: '#f5f5f5',
      fontSize: '9px',
      color: '#666666',
      cursor: 'pointer',
      textAlign: 'center',
      lineHeight: '14px',
      fontWeight: 'bold',
      flexShrink: 0
    }}
  >
    i
  </span>
)


const PolicyHierarchyField: React.FC<{
  value?: string[]
  onChange?: (value: string[]) => void
}> = ({ value, onChange }) => (
  <HierarchyLevelsField
    value={value}
    onChange={(keys) => {
      onChange?.(keys.length > 0 ? compactHierarchyKeys(keys) : [])
    }}
    maxLevel="state"
  />
)

const PolicyDetailsModal: React.FC<{
  policy: any | null
  open: boolean
  onClose: () => void
  isApproverMode?: boolean
  initialTab?: 'Preventive Maintenance' | 'Reactive Maintenance'
}> = ({ policy, open, onClose, isApproverMode, initialTab = 'Preventive Maintenance' }) => {
  const [detailTab, setDetailTab] = useState<'Preventive Maintenance' | 'Reactive Maintenance'>(initialTab)

  useEffect(() => {
    if (open && initialTab) {
      setDetailTab(initialTab)
    }
  }, [open, initialTab])

  if (!policy) return null

  const works = (policy.works && policy.works.length > 0)
    ? policy.works
    : getPolicyWorks(policy)

  const isApprover = policy.isApproverPolicy || isApproverMode

  const formatAssigneesList = (val: any) => {
    const list = getPolicyAssignees(val)
    if (!list.length) return <Text type="secondary" style={{ fontSize: 12.5 }}>—</Text>
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {list.map((name: string, i: number) => (
          <Tag key={i} color="default" style={{ margin: 0, fontSize: 12, borderRadius: 4 }}>
            {name}
          </Tag>
        ))}
      </div>
    )
  }

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 600, color: '#0f172a', fontSize: 15 }}>
            Policy Details — {policy.name || policy.policyName}
          </span>
          {isApprover && (
            <Tag color="blue" style={{ fontSize: 11, padding: '1px 6px', borderRadius: 4 }}>
              Approver & Assignee Policy
            </Tag>
          )}
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          Close
        </Button>
      ]}
      width={700}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 12 }}>
        {/* Scope Summary */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: policy.workType === 'Station' ? '1fr' : '1.4fr 1fr 1fr',
          gap: 12,
          padding: '10px 14px',
          backgroundColor: '#f8fafc',
          borderRadius: 8,
          border: '1px solid #e2e8f0',
          fontSize: 12.5
        }}>
          <div>
            <div style={{ color: '#64748b', fontSize: 11, fontWeight: 500, textTransform: 'uppercase', marginBottom: 2 }}>
              Hierarchy Scope
            </div>
            <div style={{ color: '#0f172a', fontWeight: 600 }}>{policy.hierarchyPath || policy.hierarchyLabel || '—'}</div>
          </div>
          {policy.workType !== 'Station' && (
            <>
              <div>
                <div style={{ color: '#64748b', fontSize: 11, fontWeight: 500, textTransform: 'uppercase', marginBottom: 2 }}>
                  Charger Type
                </div>
                <div style={{ color: '#0f172a', fontWeight: 600 }}>{policy.chargerType || 'All'}</div>
              </div>
              <div>
                <div style={{ color: '#64748b', fontSize: 11, fontWeight: 500, textTransform: 'uppercase', marginBottom: 2 }}>
                  OEM / Make
                </div>
                <div style={{ color: '#0f172a', fontWeight: 600 }}>{policy.oem || 'All'}</div>
              </div>
            </>
          )}
        </div>

        {isApprover ? (
          <>
            {/* Approver Policy: Toggle between Preventive Maintenance and Reactive Maintenance */}
            <div style={{ marginTop: 2 }}>
              <Segmented
                value={detailTab}
                onChange={(val) => setDetailTab(val as any)}
                block
                options={[
                  {
                    label: (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '4px 0' }}>
                        <span>🛡️</span>
                        <span style={{ fontWeight: 600 }}>Preventive Maintenance</span>
                      </div>
                    ),
                    value: 'Preventive Maintenance'
                  },
                  {
                    label: (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '4px 0' }}>
                        <span>⚡</span>
                        <span style={{ fontWeight: 600 }}>Reactive Maintenance</span>
                      </div>
                    ),
                    value: 'Reactive Maintenance'
                  }
                ]}
              />
            </div>

            {detailTab === 'Preventive Maintenance' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* PM Approvers Card */}
                <div style={{
                  border: '1px solid #bfdbfe',
                  backgroundColor: '#eff6ff',
                  borderRadius: 8,
                  padding: '12px 14px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                    <span style={{ fontWeight: 600, color: '#1e3a8a', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span>🛡️</span> Approver & Assignee Details (Preventive)
                    </span>
                    <span style={{ fontSize: 11.5, color: '#3b82f6' }}>
                      PM checklist sign-off chain
                    </span>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: '10px 16px',
                    fontSize: 12.5
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ color: '#64748b', fontSize: 11.5 }}>Primary Approver:</span>
                      <div>
                        {policy.approver1 ? (
                          <Tag color="blue" style={{ margin: 0, fontWeight: 500 }}>{policy.approver1}</Tag>
                        ) : <Text type="secondary">—</Text>}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ color: '#64748b', fontSize: 11.5 }}>Secondary Approver:</span>
                      <div>
                        {policy.approver2 ? (
                          <Tag color="cyan" style={{ margin: 0, fontWeight: 500 }}>{policy.approver2}</Tag>
                        ) : <Text type="secondary">—</Text>}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ color: '#64748b', fontSize: 11.5 }}>Team Lead:</span>
                      <div>
                        {policy.leadAssignee ? (
                          <Tag color="geekblue" style={{ margin: 0, fontWeight: 500 }}>{policy.leadAssignee}</Tag>
                        ) : <Text type="secondary">—</Text>}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ color: '#64748b', fontSize: 11.5 }}>Assignees:</span>
                      <div>
                        {formatAssigneesList(policy.assignee)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* PM Work Details Card */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ color: '#1e293b', fontSize: 12.5, fontWeight: 600 }}>
                      Work Details Related to PM Approver & Assignee ({works.length})
                    </span>
                    <span style={{ color: '#64748b', fontSize: 11.5 }}>
                      Governed by Primary Approver sign-off
                    </span>
                  </div>
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: 6, overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', textAlign: 'left' }}>
                          <th style={{ padding: '8px 12px', fontWeight: 600 }}>Work Name</th>
                          <th style={{ padding: '8px 12px', fontWeight: 600, width: '130px' }}>Frequency</th>
                          <th style={{ padding: '8px 12px', fontWeight: 600 }}>Work Template</th>
                          <th style={{ padding: '8px 12px', fontWeight: 600 }}>Workflow Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {works.map((w: any, idx: number) => (
                          <tr
                            key={idx}
                            style={{
                              borderBottom: idx < works.length - 1 ? '1px solid #f1f5f9' : 'none',
                              backgroundColor: idx % 2 === 1 ? '#fafafa' : '#ffffff'
                            }}
                          >
                            <td style={{ padding: '8px 12px', color: '#1e293b', fontWeight: 500 }}>
                              {w.name || `Work ${idx + 1}`}
                            </td>
                            <td style={{ padding: '8px 12px', color: '#475569' }}>
                              {w.frequency !== undefined
                                ? formatPmFrequencyMonths(w.frequency)
                                : `Every ${policy.frequency || 3} months`}
                            </td>
                            <td style={{ padding: '8px 12px', color: '#475569' }}>
                              {w.templateTitle || policy.templateTitle || '—'}
                            </td>
                            <td style={{ padding: '8px 12px', color: '#0284c7', fontSize: 11.5 }}>
                              Checklist verification & sign-off
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Reactive Approvers Card */}
                <div style={{
                  border: '1px solid #fed7aa',
                  backgroundColor: '#fff7ed',
                  borderRadius: 8,
                  padding: '12px 14px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                    <span style={{ fontWeight: 600, color: '#9a3412', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span>⚡</span> Approver & Assignee Details (Reactive)
                    </span>
                    <span style={{ fontSize: 11.5, color: '#ea580c' }}>
                      Breakdown & incident dispatch chain
                    </span>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: '10px 16px',
                    fontSize: 12.5
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ color: '#64748b', fontSize: 11.5 }}>Primary Approver:</span>
                      <div>
                        {policy.reactiveApprover1 ? (
                          <Tag color="volcano" style={{ margin: 0, fontWeight: 500 }}>{policy.reactiveApprover1}</Tag>
                        ) : <Text type="secondary">—</Text>}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ color: '#64748b', fontSize: 11.5 }}>Secondary Approver:</span>
                      <div>
                        {policy.reactiveApprover2 ? (
                          <Tag color="orange" style={{ margin: 0, fontWeight: 500 }}>{policy.reactiveApprover2}</Tag>
                        ) : <Text type="secondary">—</Text>}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ color: '#64748b', fontSize: 11.5 }}>Team Lead:</span>
                      <div>
                        {policy.reactiveLeadAssignee ? (
                          <Tag color="gold" style={{ margin: 0, fontWeight: 500 }}>{policy.reactiveLeadAssignee}</Tag>
                        ) : <Text type="secondary">—</Text>}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ color: '#64748b', fontSize: 11.5 }}>Assignees:</span>
                      <div>
                        {formatAssigneesList(policy.reactiveAssignee)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Reactive Work Details Card */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ color: '#1e293b', fontSize: 12.5, fontWeight: 600 }}>
                      Work Details Related to Reactive Approver & Assignee ({(policy.reactiveWorkScopes || []).length})
                    </span>
                    <span style={{ color: '#64748b', fontSize: 11.5 }}>
                      Governed by Reactive Approver authorization
                    </span>
                  </div>
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: 6, overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', textAlign: 'left' }}>
                          <th style={{ padding: '8px 12px', fontWeight: 600 }}>Work Scope / Incident</th>
                          <th style={{ padding: '8px 12px', fontWeight: 600, width: '100px' }}>Priority</th>
                          <th style={{ padding: '8px 12px', fontWeight: 600, width: '140px' }}>Target SLA</th>
                          <th style={{ padding: '8px 12px', fontWeight: 600 }}>Approval & Dispatch Workflow</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(policy.reactiveWorkScopes || []).map((rw: any, idx: number) => {
                          const pColor = rw.priority === 'Critical' ? 'red' : rw.priority === 'High' ? 'orange' : 'blue'
                          return (
                            <tr
                              key={idx}
                              style={{
                                borderBottom: idx < (policy.reactiveWorkScopes || []).length - 1 ? '1px solid #f1f5f9' : 'none',
                                backgroundColor: idx % 2 === 1 ? '#fafafa' : '#ffffff'
                              }}
                            >
                              <td style={{ padding: '8px 12px', color: '#1e293b', fontWeight: 500 }}>
                                {rw.scope || `Incident Scope ${idx + 1}`}
                              </td>
                              <td style={{ padding: '8px 12px' }}>
                                <Tag color={pColor} style={{ margin: 0, fontSize: 11.5, borderRadius: 4 }}>
                                  {rw.priority}
                                </Tag>
                              </td>
                              <td style={{ padding: '8px 12px', color: '#475569', fontWeight: 500 }}>
                                {rw.sla}
                              </td>
                              <td style={{ padding: '8px 12px', color: '#64748b', fontSize: 11.5 }}>
                                {rw.workflow || 'Primary Approver authorizes urgent dispatch'}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Non-approver (PM Policy) Details Modal - Keeps the clean view without approvers */
          <div style={{ marginTop: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ color: '#334155', fontSize: 12.5, fontWeight: 600 }}>
                Configured Works ({works.length})
              </span>
            </div>
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 6, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', textAlign: 'left' }}>
                    <th style={{ padding: '8px 12px', fontWeight: 600 }}>Work Name</th>
                    <th style={{ padding: '8px 12px', fontWeight: 600, width: '130px' }}>Frequency</th>
                    <th style={{ padding: '8px 12px', fontWeight: 600 }}>Work Template</th>
                  </tr>
                </thead>
                <tbody>
                  {works.map((w: any, idx: number) => (
                    <tr
                      key={idx}
                      style={{
                        borderBottom: idx < works.length - 1 ? '1px solid #f1f5f9' : 'none',
                        backgroundColor: idx % 2 === 1 ? '#fafafa' : '#ffffff'
                      }}
                    >
                      <td style={{ padding: '8px 12px', color: '#1e293b', fontWeight: 500 }}>
                        {w.name || `Work ${idx + 1}`}
                      </td>
                      <td style={{ padding: '8px 12px', color: '#475569' }}>
                        {w.frequency !== undefined
                          ? formatPmFrequencyMonths(w.frequency)
                          : `Every ${policy.frequency || 3} months`}
                      </td>
                      <td style={{ padding: '8px 12px', color: '#475569' }}>
                        {w.templateTitle || policy.templateTitle || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

const CoveragePreviewPanel: React.FC<{
  hierarchyKeys?: string[];
  conditions?: Array<{ field?: string, values?: string[] }>;
  existingPolicies?: Array<any>;
  workType?: MaintenancePolicy['workType'];
  mode?: 'pm' | 'approver';
  currentWorkTypeTab?: 'Preventive Maintenance' | 'Reactive Maintenance';
  onTabChange?: (tab: 'Preventive Maintenance' | 'Reactive Maintenance') => void;
}> = ({
  hierarchyKeys,
  conditions,
  existingPolicies = [],
  workType,
  mode = 'pm',
  currentWorkTypeTab,
  onTabChange
}) => {
  const [viewingPolicy, setViewingPolicy] = useState<any | null>(null);
  const [previewWorkType, setPreviewWorkType] = useState<'Preventive Maintenance' | 'Reactive Maintenance'>(
    currentWorkTypeTab || 'Preventive Maintenance'
  );

  useEffect(() => {
    if (currentWorkTypeTab) {
      setPreviewWorkType(currentWorkTypeTab);
    }
  }, [currentWorkTypeTab]);

  // 1. Only show when all required fields for the scope are filled
  if (!hierarchyKeys || hierarchyKeys.length === 0) {
    return null;
  }

  const isStationWork = workType === 'Station';

  const chargerTypeCondition = conditions?.find(c => c.field === 'chargerType');
  const oemCondition = conditions?.find(c => c.field === 'oem');

  const selectedTypes = chargerTypeCondition?.values || [];
  const selectedOems = oemCondition?.values || [];

  if (!isStationWork) {
    // For Charger work type, all fields (Hierarchy, Charger Type, and Make) must be filled
    if (selectedTypes.length === 0 || selectedOems.length === 0) {
      return null;
    }
  }

  const rawHierarchy = hierarchyKeys.map(k => formatHierarchyBreadcrumb(k)).filter(Boolean).join(', ').replace(/\s*→\s*/g, ' > ');
  const shortHierarchy = rawHierarchy.split('>').pop()?.trim() || 'Selected Scope';

  // Helper to find existing policy objects or provide realistic fallbacks for inspection
  const findPolicyObj = (
    type: string,
    oem: string,
    fallbackName: string,
    fallbackTemplate: string,
    fallbackFrequency = 3,
    targetWorkType = 'Charger',
    fallbackWorks?: Array<{ name: string; templateTitle?: string; frequency?: number | string }>
  ) => {
    const found = existingPolicies.find((p: any) => {
      const pConditions = p.conditions || [];
      const typeCond = pConditions.find((c: any) => c.field === 'chargerType');
      const oemCond = pConditions.find((c: any) => c.field === 'oem');

      const matchesWorkType = targetWorkType === 'Station'
        ? (p.workType === 'Station')
        : (p.workType !== 'Station');

      const matchesType = type === 'All'
        ? (!typeCond || !typeCond.values?.length || typeCond.values.includes('All'))
        : (typeCond?.values?.includes(type));

      const matchesOem = oem === 'All'
        ? (!oemCond || !oemCond.values?.length || oemCond.values.includes('All'))
        : (oemCond?.values?.includes(oem));

      return matchesWorkType && matchesType && matchesOem;
    });

    const works = found
      ? getPolicyWorks(found)
      : (fallbackWorks && fallbackWorks.length > 0
          ? fallbackWorks
          : [
              {
                name: fallbackTemplate || fallbackName,
                templateTitle: fallbackTemplate,
                frequency: fallbackFrequency
              }
            ]);

    const isApproverMode = mode === 'approver';

    return {
      id: found?.id || 'POL-PREV',
      name: found ? (found.policyName || found.name) : fallbackName,
      hierarchyPath: found?.hierarchyPath || found?.hierarchyLabel || rawHierarchy,
      templateTitle: found?.templateTitle || fallbackTemplate,
      frequency: found?.frequency || fallbackFrequency,
      workType: targetWorkType,
      chargerType: type,
      oem: oem,
      works,
      assetCarePlan: found?.assetCarePlan,
      workNames: found?.workNames,
      isApproverPolicy: isApproverMode,
      appliesTo: found?.appliesTo || ['Preventive Maintenance', 'Reactive Maintenance'],
      approver1: found?.approver1 || 'Emily Davis',
      approver2: found?.approver2 || 'David Kim',
      leadAssignee: found?.leadAssignee || 'Dr. Michael Chang',
      assignee: found?.assignee || ['Nurse Sarah Park', 'Mike Chen'],
      reactiveApprover1: found?.reactiveApprover1 || 'Sarah Connor',
      reactiveApprover2: found?.reactiveApprover2 || 'Alex Vance',
      reactiveLeadAssignee: found?.reactiveLeadAssignee || 'Gordon Freeman',
      reactiveAssignee: found?.reactiveAssignee || ['Elena Fisher', 'Nathan Drake'],
      reactiveWorkScopes: found?.reactiveWorkScopes || [
        { scope: 'Emergency Charger Breakdown & Safety Tripping', priority: 'Critical', sla: '2 Hours Response', workflow: 'Immediate ticket dispatch upon critical station fault alarm' },
        { scope: 'Gun, Cable & Connector Hardware Replacement', priority: 'High', sla: '4 Hours Response', workflow: 'Physical inspection & component swap by on-field technician' },
        { scope: 'Power Module & Inverter Failure', priority: 'Critical', sla: '3 Hours Response', workflow: 'OEM power stack diagnostic & module replacement' },
        { scope: 'OCPP Network & Controller Communication Fault', priority: 'Medium', sla: '8 Hours Response', workflow: 'Modem, SIM & controller reset / firmware reload' }
      ]
    };
  };

  let outcomeHeadline = '';
  let outcomeCount = '';
  let subExplanations: React.ReactNode[] = [];
  let tieBreakBanner: React.ReactNode = null;

  if (isStationWork) {
    // ── Station Work Type Resolution ──
    const polIndiaStation = findPolicyObj('All', 'All', 'Quarterly AC Station General PM', 'Standard AC Charger PM Checklist', 3, 'Station', [
      { name: 'AC Station Routine Inspection', templateTitle: 'Standard AC Charger PM Checklist', frequency: 3 },
      { name: 'Earth Pit & Surge Protection Check', templateTitle: 'Transformer & Switchgear Check', frequency: 3 }
    ]);
    const polTamilNaduStation = findPolicyObj('All', 'All', 'Monthly Spare Parts & Cable Inspection', 'Transformer & Switchgear Check', 1, 'Station', [
      { name: 'Monthly Spare Parts & Cable Inspection', templateTitle: 'Transformer & Switchgear Check', frequency: 1 },
      { name: 'Station Enclosure & Earthing Audit', templateTitle: 'Standard AC Charger PM Checklist', frequency: 3 }
    ]);
    const polCoimbatoreStation = findPolicyObj('All', 'All', 'Updated Frequency Example PM', 'Standard AC Charger PM Checklist', 6, 'Station', [
      { name: 'Updated Frequency Example PM', templateTitle: 'Standard AC Charger PM Checklist', frequency: 6 },
      { name: 'Semi-Annual Cable Integrity Test', templateTitle: 'Transformer & Switchgear Check', frequency: 6 }
    ]);

    const isStateLevel = rawHierarchy.includes('Tamil Nadu') && !rawHierarchy.includes('Coimbatore');
    const isCityLevel = rawHierarchy.includes('Coimbatore');

    if (isCityLevel) {
      outcomeHeadline = `Applies to all stations in ${shortHierarchy}.`;
      outcomeCount = '4 stations';
      subExplanations = [
        <span key="sub-1">
          Switches from{' '}
          <a
            className="overlap-policy-link"
            onClick={(e) => { e.preventDefault(); setViewingPolicy(polTamilNaduStation); }}
          >
            {polTamilNaduStation.name}
          </a>{' '}
          (more specific), while remaining stations stay on{' '}
          <a
            className="overlap-policy-link"
            onClick={(e) => { e.preventDefault(); setViewingPolicy(polTamilNaduStation); }}
          >
            {polTamilNaduStation.name}
          </a>.
        </span>
      ];
    } else if (isStateLevel) {
      outcomeHeadline = `Applies to all stations in ${shortHierarchy}, except Coimbatore.`;
      outcomeCount = '14 stations';
      subExplanations = [
        <span key="sub-1">
          Coimbatore stations stay on{' '}
          <a
            className="overlap-policy-link"
            onClick={(e) => { e.preventDefault(); setViewingPolicy(polCoimbatoreStation); }}
          >
            {polCoimbatoreStation.name}
          </a>{' '}
          (more specific).
        </span>
      ];
    } else {
      outcomeHeadline = `Applies to all stations in ${shortHierarchy}, except Tamil Nadu.`;
      outcomeCount = '28 stations';
      subExplanations = [
        <span key="sub-1">
          Tamil Nadu stations stay on{' '}
          <a
            className="overlap-policy-link"
            onClick={(e) => { e.preventDefault(); setViewingPolicy(polTamilNaduStation); }}
          >
            {polTamilNaduStation.name}
          </a>{' '}
          (more specific).
        </span>
      ];
    }
  } else {
    // ── Charger Work Type Resolution ──
    const activeTypes = selectedTypes.filter(t => t !== 'All');
    const isSingleType = activeTypes.length === 1;
    const currentType = activeTypes[0] || 'All';
    const typeLabel = activeTypes.length > 0 ? activeTypes.join(' / ') : 'All';
    const isAllTypes = selectedTypes.length === 0 || selectedTypes.includes('All') || activeTypes.length === 0;

    const activeOems = selectedOems.filter(o => o !== 'All');
    const isAllOems = selectedOems.length === 0 || selectedOems.includes('All') || activeOems.length === 0;
    const hasExicom = activeOems.includes('Exicom');
    const specificOemsLabel = activeOems.length > 0 ? activeOems.join(', ') : 'All';

    const polExicomAMC = findPolicyObj(
      'All',
      'Exicom',
      'Exicom — Tamil Nadu AMC',
      'Exicom OEM Routine Check',
      3,
      'Charger',
      [
        { name: 'Exicom OEM Routine Check', templateTitle: 'Exicom OEM Routine Check', frequency: 3 },
        { name: 'Power Module & Thermal Inspection', templateTitle: 'DC Fast Charger PM Routine', frequency: 6 }
      ]
    );
    const polDCGeneral = findPolicyObj(
      'DC',
      'All',
      'DC Fast Charger General PM',
      'DC Fast Charger PM Routine',
      6,
      'Charger',
      [
        { name: 'DC Fast Charger PM Routine', templateTitle: 'DC Fast Charger PM Routine', frequency: 6 },
        { name: 'Standard AC Charger PM Checklist', templateTitle: 'Standard AC Charger PM Checklist', frequency: 6 },
        { name: 'Cooling System & Filter Cleaning', templateTitle: 'Standard AC Charger PM Checklist', frequency: 6 }
      ]
    );
    const polACGeneral = findPolicyObj(
      'AC',
      'All',
      'AC Charger Fleet Maintenance',
      'Standard AC Charger PM Checklist',
      3,
      'Charger',
      [
        { name: 'Monthly PM for EV Infra', templateTitle: 'Monthly PM for EV Infra', frequency: 1 },
        { name: 'Transformer & Switchgear Check', templateTitle: 'Transformer & Switchgear Check', frequency: 1 }
      ]
    );

    const isApproverMode = mode === 'approver';
    const forTypeSuffix = isApproverMode
      ? ` for ${previewWorkType === 'Reactive Maintenance' ? 'Reactive Maintenance' : 'Preventive Maintenance'}`
      : '';

    if (isSingleType && hasExicom) {
      // Narrower Policy on specific charger type + Exicom (e.g. AC, DC, HPC)
      const count = currentType === 'AC' ? 24 : currentType === 'DC' ? 18 : 12;
      outcomeHeadline = `Applies to all Exicom ${currentType} chargers in ${shortHierarchy}${forTypeSuffix}.`;
      outcomeCount = `${count} chargers`;
      subExplanations = [
        <span key="sub-1">
          Switches from{' '}
          <a
            className="overlap-policy-link"
            onClick={(e) => { e.preventDefault(); setViewingPolicy(polExicomAMC); }}
          >
            {polExicomAMC.name}
          </a>{' '}
          (more specific), while other Exicom chargers stay on{' '}
          <a
            className="overlap-policy-link"
            onClick={(e) => { e.preventDefault(); setViewingPolicy(polExicomAMC); }}
          >
            {polExicomAMC.name}
          </a>.
        </span>
      ];
    } else if (activeOems.length > 0 && !hasExicom) {
      // Narrower policy on other specific OEMs (e.g. ABB, Delta)
      const multiplier = currentType === 'DC' ? 14 : currentType === 'HPC' ? 10 : 16;
      const chargerCount = activeOems.length * multiplier;
      const parentPol = currentType === 'DC' || currentType === 'HPC' ? polDCGeneral : polACGeneral;
      outcomeHeadline = `Applies to all ${specificOemsLabel} ${!isAllTypes ? typeLabel + ' ' : ''}chargers in ${shortHierarchy}${forTypeSuffix}.`;
      outcomeCount = `${chargerCount} chargers`;
      subExplanations = [
        <span key="sub-1">
          Switches from{' '}
          <a
            className="overlap-policy-link"
            onClick={(e) => { e.preventDefault(); setViewingPolicy(parentPol); }}
          >
            {parentPol.name}
          </a>{' '}
          (more specific), while remaining chargers stay on{' '}
          <a
            className="overlap-policy-link"
            onClick={(e) => { e.preventDefault(); setViewingPolicy(parentPol); }}
          >
            {parentPol.name}
          </a>.
        </span>
      ];
    } else if (isSingleType && isAllOems) {
      // Specific charger type (AC, DC, HPC) + All makes
      const isAc = currentType === 'AC';
      const count = isAc ? 36 : currentType === 'DC' ? 42 : 24;

      outcomeHeadline = `Applies to all ${currentType} chargers in ${shortHierarchy}${forTypeSuffix}, except Exicom ${currentType} chargers.`;
      outcomeCount = `${count} chargers`;
      subExplanations = [
        <span key="sub-1">
          Exicom {currentType} chargers stay on{' '}
          <a
            className="overlap-policy-link"
            onClick={(e) => { e.preventDefault(); setViewingPolicy(polExicomAMC); }}
          >
            {polExicomAMC.name}
          </a>{' '}
          (more specific).
        </span>
      ];
      if (isAc) {
        tieBreakBanner = (
          <div className="overlap-tie-break-banner">
            <span>⚖️</span>
            <span>
              <strong>Tie-break:</strong> Make-specific policy (<a className="overlap-policy-link" onClick={(e) => { e.preventDefault(); setViewingPolicy(polExicomAMC); }}>{polExicomAMC.name}</a>) takes precedence over charger type.
            </span>
          </div>
        );
      }
    } else {
      // Broader Policy (e.g. Tamil Nadu -> All types -> All makes)
      outcomeHeadline = `Applies to all chargers in ${shortHierarchy}${forTypeSuffix}, except Exicom AC chargers.`;
      outcomeCount = '78 chargers';
      subExplanations = [
        <span key="sub-1">
          Exicom AC chargers stay on{' '}
          <a
            className="overlap-policy-link"
            onClick={(e) => { e.preventDefault(); setViewingPolicy(polExicomAMC); }}
          >
            {polExicomAMC.name}
          </a>{' '}
          (more specific).
        </span>
      ];
    }
  }

  return (
    <>
      <div className="overlap-resolution-card">
        {/* Header */}
        <div className="overlap-resolution-header">
          <div className="overlap-resolution-title">
            <InfoCircleOutlined style={{ color: '#E23151', fontSize: 14 }} />
            <span>Which policy will apply?</span>
          </div>
          <div className="overlap-resolution-helper">
            When policies overlap, the more specific policy applies.
          </div>
        </div>

        {/* Toggle between Preventive Maintenance and Reactive Maintenance for Approver preview */}
        {mode === 'approver' && (
          <div style={{ marginTop: 10, marginBottom: 12 }}>
            <Segmented
              size="small"
              value={previewWorkType}
              onChange={(val) => {
                const next = val as 'Preventive Maintenance' | 'Reactive Maintenance';
                setPreviewWorkType(next);
                if (onTabChange) onTabChange(next);
              }}
              block
              options={[
                {
                  label: (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 500 }}>
                      <span>🛡️</span> Preventive Maintenance
                    </span>
                  ),
                  value: 'Preventive Maintenance'
                },
                {
                  label: (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 500 }}>
                      <span>⚡</span> Reactive Maintenance
                    </span>
                  ),
                  value: 'Reactive Maintenance'
                }
              ]}
            />
          </div>
        )}

        {/* Primary outcome headline & secondary count */}
        <div className="overlap-outcome-text">
          <span className="overlap-outcome-headline">{outcomeHeadline}</span>
          <span className="overlap-outcome-count">({outcomeCount})</span>
        </div>

        {/* Explanations */}
        {subExplanations.map((exp, idx) => (
          <div key={idx} className="overlap-sub-explanation">
            {exp}
          </div>
        ))}

        {/* Tie-break callout if applicable */}
        {tieBreakBanner}
      </div>

      {/* Non-disruptive Policy Details Modal */}
      <PolicyDetailsModal
        policy={viewingPolicy}
        open={!!viewingPolicy}
        onClose={() => setViewingPolicy(null)}
        isApproverMode={mode === 'approver'}
        initialTab={previewWorkType}
      />
    </>
  );
};

const PolicyScopeFields: React.FC<{
  form: FormInstance
  conditionsWatch: Array<{ field?: string }> | undefined
  chargerCatalog: Array<{ oem?: string; model?: string; type?: string }>
  workType?: MaintenancePolicy['workType']
}> = ({ form, conditionsWatch, chargerCatalog, workType }) => {
  const showNarrowFurther = workType !== 'Station'

  return (
    <>
    <div className="policy-editor-section">
      <Form.Item
        label={<span>Hierarchy Levels <span style={{ color: '#ff4d4f' }}>*</span></span>}
        name="hierarchyKeys"
        rules={[{ required: true, type: 'array', min: 1, message: 'Please select assigned group' }]}
      >
        <PolicyHierarchyField />
      </Form.Item>
    </div>

    {showNarrowFurther && (
    <div className="policy-editor-section">
      <div className="policy-editor-section-title">
        Narrow it further
      </div>
      <div className="policy-rule-block" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'nowrap' }}>
        {POLICY_NARROW_FIELDS.map((option, index) => {
          const isMake = option.value === 'oem'
          return (
            <div
              className="policy-rule-row"
              key={option.value}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                marginBottom: 0,
                flex: isMake ? 1 : '0 0 auto'
              }}
            >
              <span
                className="policy-rule-and"
                style={{
                  display: 'inline-block',
                  paddingTop: 0,
                  flexShrink: 0,
                  width: 'auto',
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: '#64748b'
                }}
              >
                {index === 0 ? 'When' : 'AND'}
              </span>
              
              <Form.Item
                name={['conditions', index, 'field']}
                initialValue={option.value}
                hidden
              >
                <Input />
              </Form.Item>
              
              <span
                className="policy-rule-field-label"
                style={{
                  display: 'inline-block',
                  paddingTop: 0,
                  flexShrink: 0,
                  width: 'auto',
                  fontSize: 13,
                  fontWeight: 500,
                  color: '#1e293b'
                }}
              >
                {option.label}
              </span>

              <Form.Item
                name={['conditions', index, 'operator']}
                initialValue="is"
                hidden
              >
                <Input />
              </Form.Item>
              <span
                className="policy-rule-operator"
                style={{
                  paddingTop: 0,
                  flexShrink: 0,
                  fontSize: 13,
                  fontWeight: 500,
                  color: '#64748b'
                }}
              >
                is
              </span>
              
              <div style={{ flex: isMake ? 1 : 'none', width: isMake ? undefined : 135 }}>
                <Form.Item
                  name={['conditions', index, 'values']}
                  style={{ marginBottom: 0 }}
                  getValueFromEvent={(selected: string[]) => {
                    if (selected.includes('All') && selected[selected.length - 1] === 'All') {
                      return ['All']
                    }
                    return selected.filter((value) => value !== 'All')
                  }}
                >
                  <Select
                    mode="multiple"
                    placeholder="Select values"
                    maxTagCount="responsive"
                    style={{ width: '100%' }}
                    options={getNarrowFieldValues(option.value, chargerCatalog)}
                  />
                </Form.Item>
              </div>
            </div>
          )
        })}
      </div>
    </div>
    )}
  </>
  )
}


const getAlignedConditions = (conditions?: any[]) => {
  return POLICY_NARROW_FIELDS.map((field) => {
    const existing = normalizeConditions(conditions).find(c => c.field === field.value);
    return {
      field: field.value,
      operator: 'is' as const,
      values: existing ? existing.values : []
    }
  })
}

export interface PolicyTabHandle {
  createPolicy: () => void
  openPreview: () => void
  hasWarning?: boolean
}

interface PolicyTabProps {
  searchValue: string
  onWarningStatusChange?: (hasWarning: boolean) => void
}

const PolicyTab = forwardRef<PolicyTabHandle, PolicyTabProps>(function PolicyTab({ searchValue, onWarningStatusChange }, ref) {
  const [policySubTab, setPolicySubTab] = useState('preventive-maintenance')
  const [chargerCatalog, setChargerCatalog] = useState<Array<{ oem?: string; model?: string; type?: string }>>([])
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false)
  const [previewFilterGaps, setPreviewFilterGaps] = useState(false)
  const [hidePmWarning, setHidePmWarning] = useState(false)
  const [hideApproverWarning, setHideApproverWarning] = useState(false)

  const [pmPolicies, setPmPolicies] = useLocalStorage<PMPolicy[]>(POLICY_STORAGE_KEY, INITIAL_PM_POLICIES)
  const [isPolicyEditorOpen, setIsPolicyEditorOpen] = useState(false)
  const [editingPolicy, setEditingPolicy] = useState<PMPolicy | null>(null)
  const [policyForm] = Form.useForm()
  const policyConditionsWatch = Form.useWatch('conditions', policyForm)
  const [policyCollision, setPolicyCollision] = useState<PMPolicy | null>(null)
  const [policyCollisionChoice, setPolicyCollisionChoice] = useState<'combine' | 'rank-this' | 'rank-existing'>('combine')
  const [pendingPolicyValues, setPendingPolicyValues] = useState<any>(null)
  const [editorApproverTab, setEditorApproverTab] = useState<'Preventive Maintenance' | 'Reactive Maintenance'>('Preventive Maintenance')
  const [tableApproverView, setTableApproverView] = useState<'Preventive Maintenance' | 'Reactive Maintenance'>('Preventive Maintenance')
  const [tablePolicyDetails, setTablePolicyDetails] = useState<PMPolicy | null>(null)

  const [maintenancePolicies, setMaintenancePolicies] = useLocalStorage<MaintenancePolicy[]>(
    MAINTENANCE_POLICY_STORAGE_KEY,
    INITIAL_MAINTENANCE_POLICIES
  )
  const [isMaintenanceEditorOpen, setIsMaintenanceEditorOpen] = useState(false)
  const [editingMaintenancePolicy, setEditingMaintenancePolicy] = useState<MaintenancePolicy | null>(null)
  const [maintenanceForm] = Form.useForm()
  const maintenanceConditionsWatch = Form.useWatch('conditions', maintenanceForm)
  const maintenanceWorkTypeWatch = Form.useWatch('workType', maintenanceForm)
  const maintenanceHierarchyWatch = Form.useWatch('hierarchyKeys', maintenanceForm)
  const policyHierarchyWatch = Form.useWatch('hierarchyKeys', policyForm)

  // Check if there are PM coverage gaps (Kerala state, Kempower/Delta OEMs)
  const hasPmGaps = useMemo(() => {
    const hasKeralaCoverage = maintenancePolicies.some(p =>
      p.hierarchyKeys?.some(k => k.includes('Kerala') || k.includes('state_Kerala')) ||
      p.conditions?.some(c => c.values?.some(v => typeof v === 'string' && v.includes('Kerala')))
    )
    const hasDeltaCoverage = maintenancePolicies.some(p =>
      p.conditions?.some(c => c.field === 'oem' && (c.values.includes('Delta') || c.values.includes('All')))
    )
    const hasKempowerCoverage = maintenancePolicies.some(p =>
      p.conditions?.some(c => c.field === 'oem' && (c.values.includes('Kempower') || c.values.includes('All')))
    )
    return !(hasKeralaCoverage && hasDeltaCoverage && hasKempowerCoverage)
  }, [maintenancePolicies])

  // Check if there are Approver coverage gaps (West Bengal / Delta OEM)
  const hasApproverGaps = useMemo(() => {
    const hasEastDeltaCoverage = pmPolicies.some(p =>
      p.name?.toLowerCase().includes('delta east') ||
      p.name?.toLowerCase().includes('east territory') ||
      p.name?.toLowerCase().includes('west bengal') ||
      (p.conditions?.some(c => c.field === 'oem' && c.values.includes('Delta')) &&
       p.hierarchyKeys?.some(k => k.toLowerCase().includes('east') || k.toLowerCase().includes('west_bengal')))
    )
    return !hasEastDeltaCoverage
  }, [pmPolicies])

  // Active coverage gaps status (true when gaps exist, independent of in-page warning banner dismissal)
  const hasCoverageGaps = useMemo(() => {
    return hasPmGaps || hasApproverGaps
  }, [hasPmGaps, hasApproverGaps])

  useEffect(() => {
    onWarningStatusChange?.(hasCoverageGaps)
  }, [hasCoverageGaps, onWarningStatusChange])

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CHARGER_CATALOG_STORAGE_KEY)
      if (stored) {
        setChargerCatalog(JSON.parse(stored))
      }
    } catch {
      setChargerCatalog([])
    }
  }, [])

  useEffect(() => {
    try {
      const legacyKeys = [
        'approver-policies-v1',
        'approver-policies-v2',
        'approver-policies-v3',
        'approver-policies-v4',
        'approver-policies-v5',
        'approver-policies-v6',
        'approver-policies-v7',
        'approver-policies-v8'
      ]
      legacyKeys.forEach((key) => {
        window.localStorage.removeItem(key)
      })
    } catch {
      // ignore
    }

    if (!pmPolicies || pmPolicies.length === 0) {
      setPmPolicies(INITIAL_PM_POLICIES)
      return
    }

    const needsMigration =
      pmPolicies.some((p) => !p.leadAssignee || typeof p.assignee === 'string' || p.leadAssignee === 'James Carter' || !p.approver2) ||
      pmPolicies.length < INITIAL_PM_POLICIES.length

    if (needsMigration) {
      setPmPolicies(INITIAL_PM_POLICIES)
    }

    if (!maintenancePolicies || maintenancePolicies.length === 0) {
      setMaintenancePolicies(INITIAL_MAINTENANCE_POLICIES)
    } else {
      const needsMaintenanceMigration =
        maintenancePolicies.some((p) =>
          (p.id === 'POL-001' || p.id === 'POL-005' || p.id === 'POL-002') &&
          (!p.workNames || p.workNames.length === 0)
        )
      if (needsMaintenanceMigration) {
        setMaintenancePolicies(INITIAL_MAINTENANCE_POLICIES)
      }
    }
  }, [pmPolicies, setPmPolicies, maintenancePolicies, setMaintenancePolicies])

  const filteredPmPolicies = useMemo(() => {
    if (!searchValue) return pmPolicies
    const term = searchValue.toLowerCase()
    return pmPolicies.filter((policy) =>
      (policy.policyName || '').toLowerCase().includes(term) ||
      policy.name.toLowerCase().includes(term) ||
      (policy.approver1 || '').toLowerCase().includes(term) ||
      (policy.approver2 || '').toLowerCase().includes(term) ||
      (policy.leadAssignee || '').toLowerCase().includes(term) ||
      getPolicyAssignees(policy.assignee).some((name) => name.toLowerCase().includes(term)) ||
      (policy.reactiveApprover1 || '').toLowerCase().includes(term) ||
      (policy.reactiveApprover2 || '').toLowerCase().includes(term) ||
      (policy.reactiveLeadAssignee || '').toLowerCase().includes(term) ||
      getPolicyAssignees(policy.reactiveAssignee).some((name) => name.toLowerCase().includes(term)) ||
      (policy.hierarchyLabel || '').toLowerCase().includes(term) ||
      (policy.appliesTo || []).some((type) => type.toLowerCase().includes(term)) ||
      getPolicyNarrowValues(policy, 'chargerType').some((value) => value.toLowerCase().includes(term)) ||
      getPolicyNarrowValues(policy, 'oem').some((value) => value.toLowerCase().includes(term))
    )
  }, [pmPolicies, searchValue])

  const filteredMaintenancePolicies = useMemo(() => {
    if (!searchValue) return maintenancePolicies
    const term = searchValue.toLowerCase()
    return maintenancePolicies.filter((policy) =>
      (policy.policyName || '').toLowerCase().includes(term) ||
      policy.name.toLowerCase().includes(term) ||
      getPolicyWorks(policy).some((w) => w.name.toLowerCase().includes(term)) ||
      (policy.templateTitle || '').toLowerCase().includes(term) ||
      (policy.hierarchyLabel || '').toLowerCase().includes(term) ||
      (policy.workType || '').toLowerCase().includes(term) ||
      getPolicyNarrowValues(policy, 'chargerType').some((value) => value.toLowerCase().includes(term)) ||
      getPolicyNarrowValues(policy, 'oem').some((value) => value.toLowerCase().includes(term)) ||
      (policy.conditions || []).some((condition) =>
        condition.field.toLowerCase().includes(term) ||
        condition.values.some((value) => value.toLowerCase().includes(term))
      )
    )
  }, [maintenancePolicies, searchValue])

  const closePolicyEditor = () => {
    setIsPolicyEditorOpen(false)
    setEditingPolicy(null)
    setPolicyCollision(null)
    setPendingPolicyValues(null)
    setPolicyCollisionChoice('combine')
    setEditorApproverTab('Preventive Maintenance')
    policyForm.resetFields()
  }

  const closeMaintenanceEditor = () => {
    setIsMaintenanceEditorOpen(false)
    setEditingMaintenancePolicy(null)
    maintenanceForm.resetFields()
  }

  const buildPolicyFromForm = (values: any, existing?: PMPolicy | null): PMPolicy => {
    const hierarchy = buildHierarchyFields(values.hierarchyKeys)
    return {
      id: existing?.id || `POL-${String(Date.now()).slice(-6)}`,
      name: String(values.name || '').trim(),
      appliesTo: values.appliesTo,
      approver1: values.approver1 || undefined,
      approver2: values.approver2 || undefined,
      leadAssignee: values.leadAssignee || undefined,
      assignee: getPolicyAssignees(values.assignee),
      reactiveApprover1: values.reactiveApprover1 || undefined,
      reactiveApprover2: values.reactiveApprover2 || undefined,
      reactiveLeadAssignee: values.reactiveLeadAssignee || undefined,
      reactiveAssignee: getPolicyAssignees(values.reactiveAssignee),
      works: existing?.works || [
        { name: `${values.name || 'Equipment'} Routine PM Check`, templateTitle: 'Standard AC Charger PM Checklist', frequency: 3 },
        { name: 'Electrical & Earthing Safety Audit', templateTitle: 'Transformer & Switchgear Check', frequency: 6 }
      ],
      reactiveWorkScopes: existing?.reactiveWorkScopes || [
        { scope: 'Emergency Charger Breakdown & Safety Tripping', priority: 'Critical', sla: '2 Hours Response', workflow: 'Immediate ticket dispatch upon critical station fault alarm' },
        { scope: 'Gun, Cable & Connector Hardware Replacement', priority: 'High', sla: '4 Hours Response', workflow: 'Physical inspection & component swap by on-field technician' },
        { scope: 'Power Module & Inverter Failure', priority: 'Critical', sla: '3 Hours Response', workflow: 'OEM power stack diagnostic & module replacement' },
        { scope: 'OCPP Network & Controller Communication Fault', priority: 'Medium', sla: '8 Hours Response', workflow: 'Modem, SIM & controller reset / firmware reload' }
      ],
      ...hierarchy,
      conditions: getAlignedConditions(values.conditions),
      status: existing?.isDefault ? 'fallback' : (existing?.status || 'active'),
      isDefault: existing?.isDefault,
      pairRanks: existing?.pairRanks,
      createdAt: existing?.createdAt || dayjs().format('YYYY-MM-DD')
    }
  }

  const persistPolicy = (nextPolicy: PMPolicy, nextListUpdater?: (list: PMPolicy[]) => PMPolicy[]) => {
    if (nextListUpdater) {
      setPmPolicies(nextListUpdater)
    } else if (editingPolicy) {
      setPmPolicies((prev) => prev.map((policy) => (policy.id === editingPolicy.id ? nextPolicy : policy)))
      message.success('Policy updated successfully')
    } else {
      setPmPolicies((prev) => {
        const defaults = prev.filter((policy) => policy.isDefault)
        const rest = prev.filter((policy) => !policy.isDefault)
        return [...defaults, nextPolicy, ...rest]
      })
      message.success('Policy created successfully')
    }
    closePolicyEditor()
  }

  const handleEditPolicy = (policy: PMPolicy) => {
    setEditingPolicy(policy)
    setPolicyCollision(null)
    setPendingPolicyValues(null)
    setEditorApproverTab('Preventive Maintenance')
    policyForm.setFieldsValue({
      name: policy.name,
      appliesTo: policy.appliesTo?.length ? policy.appliesTo : ['Preventive Maintenance', 'Reactive Maintenance'],
      approver1: policy.approver1,
      approver2: policy.approver2,
      leadAssignee: policy.leadAssignee,
      assignee: getPolicyAssignees(policy.assignee),
      reactiveApprover1: policy.reactiveApprover1 || policy.approver1,
      reactiveApprover2: policy.reactiveApprover2 || policy.approver2,
      reactiveLeadAssignee: policy.reactiveLeadAssignee || policy.leadAssignee,
      reactiveAssignee: getPolicyAssignees(policy.reactiveAssignee || policy.assignee),
      hierarchyKeys: getPolicyHierarchyKeys(policy),
      conditions: getAlignedConditions(policy.conditions)
    })
    setIsPolicyEditorOpen(true)
  }

  const handleDeletePolicy = (policy: PMPolicy) => {
    if (policy.isDefault) {
      message.error('The global default policy cannot be deleted')
      return
    }
    setPmPolicies((prev) => prev.filter((item) => item.id !== policy.id))
    message.success('Policy deleted successfully')
  }

  const handleDuplicatePolicy = (policy: PMPolicy) => {
    const hierarchyKeys = getPolicyHierarchyKeys(policy)
    const duplicate: PMPolicy = {
      ...policy,
      id: `POL-${String(Date.now()).slice(-6)}`,
      name: `${policy.name} (Copy)`,
      hierarchyKeys,
      hierarchyKey: hierarchyKeys[0] || policy.hierarchyKey,
      isDefault: false,
      status: 'active',
      pairRanks: undefined,
      conditions: getAlignedConditions(policy.conditions),
      createdAt: dayjs().format('YYYY-MM-DD')
    }
    setPmPolicies((prev) => {
      const defaults = prev.filter((item) => item.isDefault)
      const rest = prev.filter((item) => !item.isDefault)
      return [...defaults, duplicate, ...rest]
    })
    message.success(`Policy "${policy.name}" duplicated successfully`)
  }

  const handlePolicyFormSubmit = async () => {
    try {
      const values = await policyForm.validateFields()
      const nextPolicy = buildPolicyFromForm(values, editingPolicy)
      const collision = findPolicyCollision(nextPolicy, pmPolicies)
      if (collision) {
        setPendingPolicyValues(values)
        setPolicyCollision(collision)
        setPolicyCollisionChoice('combine')
        return
      }
      persistPolicy(nextPolicy)
    } catch (error) {
      console.error('Validation error:', error)
    }
  }

  const handleResolvePolicyCollision = () => {
    if (!pendingPolicyValues || !policyCollision) return
    const nextPolicy = buildPolicyFromForm(pendingPolicyValues, editingPolicy)

    if (policyCollisionChoice === 'combine') {
      policyForm.setFieldsValue({
        conditions: mergePolicyConditions(nextPolicy.conditions, policyCollision.conditions)
      })
      setPolicyCollision(null)
      setPendingPolicyValues(null)
      message.info('Conditions combined. Review the narrowing rules, then save.')
      return
    }

    const winnerId = policyCollisionChoice === 'rank-this' ? nextPolicy.id : policyCollision.id
    const rankedPolicy: PMPolicy = {
      ...nextPolicy,
      pairRanks: [
        ...(nextPolicy.pairRanks || []).filter((rank) => rank.otherPolicyId !== policyCollision.id),
        { otherPolicyId: policyCollision.id, winnerPolicyId: winnerId }
      ]
    }

    persistPolicy(rankedPolicy, (prev) => {
      const withExistingRank = prev.map((policy) => {
        if (policy.id !== policyCollision.id) return policy
        return {
          ...policy,
          pairRanks: [
            ...(policy.pairRanks || []).filter((rank) => rank.otherPolicyId !== rankedPolicy.id),
            { otherPolicyId: rankedPolicy.id, winnerPolicyId: winnerId }
          ]
        }
      })

      if (editingPolicy) {
        return withExistingRank.map((policy) => (policy.id === editingPolicy.id ? rankedPolicy : policy))
      }

      const defaults = withExistingRank.filter((policy) => policy.isDefault)
      const rest = withExistingRank.filter((policy) => !policy.isDefault)
      return [...defaults, rankedPolicy, ...rest]
    })
    message.success(editingPolicy ? 'Policy updated successfully' : 'Policy created successfully')
  }

  const handleEditMaintenancePolicy = (policy: MaintenancePolicy) => {
    setEditingMaintenancePolicy(policy)
    const initialCarePlan = Array.isArray(policy.assetCarePlan) && policy.assetCarePlan.length > 0
      ? policy.assetCarePlan
      : Array.isArray(policy.workNames) && policy.workNames.length > 0
        ? policy.workNames.map((w) => ({
            work: w,
            frequencyMonths: parsePmFrequencyMonths(policy.frequency as number | string) || 1,
            templateId: policy.templateId
          }))
        : [{
            work: policy.name,
            frequencyMonths: parsePmFrequencyMonths(policy.frequency as number | string) || 1,
            templateId: policy.templateId
          }]

    maintenanceForm.setFieldsValue({
      policyName: policy.policyName || policy.name,
      name: policy.name,
      frequency: parsePmFrequencyMonths(policy.frequency as number | string),
      templateId: policy.templateId,
      assetCarePlan: initialCarePlan,
      workType: policy.workType || 'Station',
      hierarchyKeys: getPolicyHierarchyKeys({
        hierarchyKey: policy.hierarchyKey || '',
        hierarchyKeys: policy.hierarchyKeys
      }),
      conditions: getAlignedConditions(policy.conditions)
    })
    setIsMaintenanceEditorOpen(true)
  }

  const handleDeleteMaintenancePolicy = (id: string) => {
    setMaintenancePolicies((prev) => prev.filter((policy) => policy.id !== id))
    message.success('PM Policy deleted successfully')
  }

  const handleDuplicateMaintenancePolicy = (policy: MaintenancePolicy) => {
    const duplicate: MaintenancePolicy = {
      ...policy,
      id: `POL-${String(Date.now()).slice(-6)}`,
      name: `${policy.name} (Copy)`,
      policyName: policy.policyName ? `${policy.policyName} (Copy)` : undefined,
      workNames: policy.workNames ? [...policy.workNames] : (policy.name ? [`${policy.name} (Copy)`] : []),
      assetCarePlan: policy.assetCarePlan ? policy.assetCarePlan.map((p) => ({ ...p, work: `${p.work} (Copy)` })) : undefined,
      conditions: getAlignedConditions(policy.conditions),
      createdAt: dayjs().format('YYYY-MM-DD')
    }
    setMaintenancePolicies((prev) => [duplicate, ...prev])
    message.success(`PM Policy "${policy.name}" duplicated successfully`)
  }

  const handleMaintenanceFormSubmit = async () => {
    try {
      const values = await maintenanceForm.validateFields()
      const hierarchy = buildHierarchyFields(values.hierarchyKeys)
      const conditions = values.workType === 'Station'
        ? []
        : normalizeConditions(values.conditions)

      // Support multiple works defined in Asset Care Plan
      const carePlanItems: Array<{ work: string; frequencyMonths: number; templateId: string }> =
        Array.isArray(values.assetCarePlan) && values.assetCarePlan.length > 0
          ? values.assetCarePlan.filter((item: any) => item && (item.work || item.templateId))
          : values.name
            ? [{ work: values.name, frequencyMonths: Number(values.frequency) || 1, templateId: values.templateId }]
            : []

      if (carePlanItems.length === 0) {
        message.error('Please add at least one work to the policy')
        return
      }

      if (editingMaintenancePolicy) {
        const primaryItem = carePlanItems[0]
        const selectedTemplate = POLICY_TEMPLATE_OPTIONS.find((template) => template.templateId === primaryItem.templateId)
        const templateTitle = selectedTemplate ? selectedTemplate.templateTitle : 'Standard PM Checklist'

        setMaintenancePolicies((prev) => prev.map((policy) => {
          if (policy.id === editingMaintenancePolicy.id) {
            return {
              ...policy,
              policyName: values.policyName || primaryItem.work,
              name: primaryItem.work,
              workNames: carePlanItems.map((item) => item.work).filter(Boolean),
              frequency: Number(primaryItem.frequencyMonths) || 1,
              templateId: primaryItem.templateId,
              templateTitle,
              workType: values.workType || 'Station',
              ...hierarchy,
              conditions,
              assetCarePlan: carePlanItems,
              targetType: undefined,
              assetType: undefined,
              chargerCategory: undefined,
              oems: undefined,
              spareTypes: undefined
            }
          }
          return policy
        }))
      } else {
        const primaryItem = carePlanItems[0]
        const selectedTemplate = POLICY_TEMPLATE_OPTIONS.find((template) => template.templateId === primaryItem.templateId)
        const templateTitle = selectedTemplate ? selectedTemplate.templateTitle : 'Standard PM Checklist'
        const newPolicy: MaintenancePolicy = {
          id: `POL-${String(Date.now()).slice(-6)}`,
          policyName: values.policyName || primaryItem.work || 'PM Policy',
          name: primaryItem.work || values.policyName || 'PM Policy',
          workNames: carePlanItems.map((item) => item.work).filter(Boolean),
          frequency: Number(primaryItem.frequencyMonths) || 1,
          templateId: primaryItem.templateId,
          templateTitle,
          workType: values.workType || 'Station',
          ...hierarchy,
          conditions,
          assetCarePlan: carePlanItems,
          createdAt: dayjs().format('YYYY-MM-DD')
        }

        setMaintenancePolicies((prev) => [newPolicy, ...prev])
        message.success('New PM Policy created successfully')
      }

      closeMaintenanceEditor()
    } catch (error) {
      console.error('Validation error:', error)
    }
  }

  const handleCreatePolicy = () => {
    if (policySubTab === 'preventive-maintenance') {
      setEditingMaintenancePolicy(null)
      maintenanceForm.resetFields()
      maintenanceForm.setFieldsValue({
        policyName: '',
        conditions: getAlignedConditions([]),
        hierarchyKeys: [],
        workType: 'Station',
        assetCarePlan: [{ work: '', frequencyMonths: undefined, templateId: undefined }]
      })
      setIsMaintenanceEditorOpen(true)
      return
    }

    setEditingPolicy(null)
    setPolicyCollision(null)
    setPendingPolicyValues(null)
    setEditorApproverTab('Preventive Maintenance')
    policyForm.resetFields()
    policyForm.setFieldsValue({
      appliesTo: ['Preventive Maintenance', 'Reactive Maintenance'],
      conditions: getAlignedConditions([]),
      hierarchyKeys: [],
      assignee: [],
      reactiveAssignee: []
    })
    setIsPolicyEditorOpen(true)
  }

  useImperativeHandle(ref, () => ({
    createPolicy: handleCreatePolicy,
    openPreview: () => {
      setPreviewFilterGaps(false)
      setIsPreviewModalOpen(true)
    },
    hasWarning: hasCoverageGaps
  }), [policySubTab, hasCoverageGaps])

  const pmPolicyColumns: ColumnsType<PMPolicy> = [
    {
      title: '#',
      key: 'sno',
      width: 50,
      render: (_: unknown, __: PMPolicy, index: number) => (
        <Text style={{ fontSize: '12px', color: '#262626' }}>{index + 1}</Text>
      )
    },
    {
      title: 'Policy Name',
      key: 'name',
      dataIndex: 'name',
      width: 200,
      sorter: (a: PMPolicy, b: PMPolicy) => (a.policyName || a.name || '').localeCompare(b.policyName || b.name || ''),
      ...getCustomTextFilter((record: PMPolicy) => record.policyName || record.name || '', 'Search Policy Name'),
      render: (text: string, record: PMPolicy) => {
        const policyName = record.policyName || text || record.name || ''

        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', maxWidth: '100%' }}>
            <Text
              style={{ fontSize: '13px', color: '#1890ff', fontWeight: 500, cursor: 'pointer' }}
              onClick={() => setTablePolicyDetails(record)}
            >
              {policyName}
            </Text>
            <Tooltip title="View Policy Details">
              <InfoCircleOutlined
                style={{ color: '#1890ff', fontSize: 13, cursor: 'pointer' }}
                onClick={() => setTablePolicyDetails(record)}
              />
            </Tooltip>
          </span>
        )
      }
    },
    {
      title: 'Applies to',
      key: 'appliesToGroup',
      align: 'center',
      className: 'policy-applies-to-parent',
      width: 670,
      onHeaderCell: () => ({
        style: {
          textAlign: 'center' as const,
          width: 670,
          minWidth: 670
        }
      }),
      children: [
        {
          title: 'Work Type',
          key: 'appliesTo',
          width: 200,
          className: 'policy-applies-to-child',
          sorter: (a: PMPolicy, b: PMPolicy) => (a.appliesTo || []).join(', ').localeCompare((b.appliesTo || []).join(', ')),
          filters: [
            { text: 'Preventive Maintenance', value: 'Preventive Maintenance' },
            { text: 'Reactive Maintenance', value: 'Reactive Maintenance' },
            { text: 'Both', value: 'Both' }
          ],
          onFilter: (value: any, record: PMPolicy) => {
            const applies = record.appliesTo || []
            if (value === 'Both') {
              return applies.includes('Preventive Maintenance') && applies.includes('Reactive Maintenance')
            }
            return applies.includes(value as any)
          },
          render: (_: unknown, record: PMPolicy) => renderPolicyTags(record.appliesTo || [])
        },
        {
          title: 'Hierarchy',
          key: 'hierarchy',
          width: 200,
          className: 'policy-applies-to-child',
          ...getTreeFilter(
            POLICY_HIERARCHY_TREE,
            'Search Hierarchy',
            (value: any, record: PMPolicy) => {
              const keys = getPolicyHierarchyKeys(record)
              return keys.some(k => k === value || k.startsWith(String(value)) || String(value).startsWith(k))
            }
          ),
          render: (_: unknown, record: PMPolicy) => {
            const paths = getPolicyHierarchyKeys(record)
              .map((key) => formatHierarchyBreadcrumb(key))
              .filter(Boolean)
            if (!paths.length) return <Text type="secondary">—</Text>
            return (
              <div>
                {paths.map((path) => (
                  <Text key={path} style={{ display: 'block', fontSize: '13px', color: '#374151' }}>
                    {path}
                  </Text>
                ))}
              </div>
            )
          }
        },
        {
          title: 'Charger type',
          key: 'chargerType',
          width: 130,
          className: 'policy-applies-to-child',
          filters: [
            { text: 'All', value: 'All' },
            { text: 'AC', value: 'AC' },
            { text: 'DC', value: 'DC' },
            { text: 'HPC', value: 'HPC' }
          ],
          onFilter: (value: any, record: PMPolicy) => {
            const types = getPolicyNarrowValues(record, 'chargerType')
            if (value === 'All') {
              return types.length === 0 || types.includes('All') || (types.includes('AC') && types.includes('DC'))
            }
            return types.includes(value as string)
          },
          render: (_: unknown, record: PMPolicy) => renderPolicyTags(getPolicyNarrowValues(record, 'chargerType'))
        },
        {
          title: 'Make',
          key: 'make',
          width: 140,
          className: 'policy-applies-to-child',
          ...getTreeFilter(
            [
              { title: 'All', value: 'All', key: 'All' },
              ...Array.from(
                new Set([
                  ...chargerCatalog.map(item => item.oem).filter(Boolean),
                  'ABB',
                  'Exicom',
                  'TellusPower',
                  'ADORDigatron',
                  'Chatura Energies',
                  'Delta',
                  'Tritium',
                  'Schneider Electric',
                  'Kempower',
                  'Alpitronic'
                ])
              ).map(oem => ({ title: oem, value: oem, key: oem }))
            ],
            'Search Make',
            (value: any, record: PMPolicy) => {
              const oems = getPolicyNarrowValues(record, 'oem')
              if (value === 'All') {
                return oems.length === 0 || oems.includes('All') || oems.includes('All OEMs')
              }
              return oems.includes(value as string)
            }
          ),
          render: (_: unknown, record: PMPolicy) =>
            renderPolicyTags(getPolicyNarrowValues(record, 'oem'), { maxVisible: 1 })
        }
      ]
    },
    {
      title: (
        <span>
          Primary / Secondary Approver{' '}
          <Tag color={tableApproverView === 'Preventive Maintenance' ? 'blue' : 'volcano'} style={{ fontSize: 10, lineHeight: '16px', padding: '0 4px', margin: 0 }}>
            {tableApproverView === 'Preventive Maintenance' ? 'PM' : 'Reactive'}
          </Tag>
        </span>
      ),
      key: 'approvers',
      width: 250,
      sorter: (a: PMPolicy, b: PMPolicy) => {
        const a1 = tableApproverView === 'Reactive Maintenance' ? (a.reactiveApprover1 || a.approver1 || '') : (a.approver1 || '')
        const b1 = tableApproverView === 'Reactive Maintenance' ? (b.reactiveApprover1 || b.approver1 || '') : (b.approver1 || '')
        return a1.localeCompare(b1)
      },
      filters: Array.from(
        new Set([
          ...pmPolicies.flatMap(p => [p.approver1, p.approver2, p.reactiveApprover1, p.reactiveApprover2]).filter(Boolean) as string[],
          ...POLICY_APPROVER_OPTIONS
        ])
      ).sort().map(name => ({ text: name, value: name })),
      filterSearch: true,
      onFilter: (value: any, record: PMPolicy) => {
        if (tableApproverView === 'Reactive Maintenance') {
          return record.reactiveApprover1 === value || record.reactiveApprover2 === value || record.approver1 === value || record.approver2 === value
        }
        return record.approver1 === value || record.approver2 === value
      },
      render: (_: unknown, record: PMPolicy) => {
        const isReactive = tableApproverView === 'Reactive Maintenance'
        const primary = isReactive ? (record.reactiveApprover1 || record.approver1) : record.approver1
        const secondary = isReactive ? (record.reactiveApprover2 || record.approver2) : record.approver2

        if (!primary && !secondary) {
          return <Text type="secondary">—</Text>
        }

        const primaryBg = isReactive ? '#d4380d' : '#1890ff'
        const secondaryBg = isReactive ? '#fff2e8' : '#e6f7ff'
        const secondaryColor = isReactive ? '#d4380d' : '#1890ff'
        const secondaryBorder = isReactive ? '#ffbb96' : '#91d5ff'

        return (
          <span style={{ display: 'flex', flexWrap: 'nowrap', gap: '4px', alignItems: 'center', overflow: 'hidden' }}>
            {primary && (
              <Tooltip title={`Primary (${isReactive ? 'Reactive' : 'PM'}): ${primary}`} placement="top">
                <Tag
                  className="policy-lead-tag"
                  style={{
                    margin: 0,
                    fontSize: '13px',
                    padding: '2px 6px',
                    height: '20px',
                    lineHeight: '16px',
                    backgroundColor: primaryBg,
                    color: '#ffffff',
                    border: `1px solid ${primaryBg}`,
                    borderRadius: '4px',
                    whiteSpace: 'nowrap',
                    maxWidth: '105px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {primary}
                </Tag>
              </Tooltip>
            )}
            {secondary && (
              <Tooltip title={`Secondary (${isReactive ? 'Reactive' : 'PM'}): ${secondary}`} placement="top">
                <Tag
                  className="policy-assignee-tag"
                  style={{
                    margin: 0,
                    fontSize: '13px',
                    padding: '2px 6px',
                    height: '20px',
                    lineHeight: '16px',
                    backgroundColor: secondaryBg,
                    color: secondaryColor,
                    border: `1px solid ${secondaryBorder}`,
                    borderRadius: '4px',
                    whiteSpace: 'nowrap',
                    maxWidth: '105px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {secondary}
                </Tag>
              </Tooltip>
            )}
          </span>
        )
      }
    },
    {
      title: 'Team Lead',
      dataIndex: 'leadAssignee',
      key: 'leadAssignee',
      width: 150,
      ellipsis: { showTitle: false },
      sorter: (a: PMPolicy, b: PMPolicy) => {
        const isReactive = tableApproverView === 'Reactive Maintenance'
        const leadA = (isReactive ? (a.reactiveLeadAssignee || a.leadAssignee) : a.leadAssignee) || ''
        const leadB = (isReactive ? (b.reactiveLeadAssignee || b.leadAssignee) : b.leadAssignee) || ''
        return leadA.localeCompare(leadB)
      },
      filters: Array.from(
        new Set(
          pmPolicies.map(p => {
            return p.leadAssignee || p.reactiveLeadAssignee || ''
          }).filter(Boolean)
        )
      ).sort().map(name => ({ text: name, value: name })),
      filterSearch: true,
      onFilter: (value: any, record: PMPolicy) => {
        const isReactive = tableApproverView === 'Reactive Maintenance'
        const lead = isReactive ? (record.reactiveLeadAssignee || record.leadAssignee || '') : (record.leadAssignee || '')
        return lead === value
      },
      render: (_: unknown, record: PMPolicy) => {
        const isReactive = tableApproverView === 'Reactive Maintenance'
        const lead = isReactive ? (record.reactiveLeadAssignee || record.leadAssignee) : record.leadAssignee
        if (!lead) return <Text type="secondary">—</Text>

        const bg = isReactive ? '#fa8c16' : '#1890ff'
        return (
          <Tag
            className="policy-lead-tag"
            style={{
              margin: 0,
              fontSize: '13px',
              padding: '2px 6px',
              height: '20px',
              lineHeight: '16px',
              backgroundColor: bg,
              color: '#ffffff',
              border: `1px solid ${bg}`,
              borderRadius: '4px',
              whiteSpace: 'nowrap',
              maxWidth: '120px',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {lead}
          </Tag>
        )
      }
    },
    {
      title: 'Assignee',
      dataIndex: 'assignee',
      key: 'assignee',
      width: 250,
      ellipsis: { showTitle: false },
      render: (_: unknown, record: PMPolicy) => {
        const isReactive = tableApproverView === 'Reactive Maintenance'
        const rawAssignees = isReactive ? (record.reactiveAssignee || record.assignee) : record.assignee
        const lead = isReactive ? (record.reactiveLeadAssignee || record.leadAssignee) : record.leadAssignee
        const allAssignees = getPolicyAssignees(rawAssignees)
        let assignees = allAssignees
        if (lead) {
          assignees = allAssignees.filter(a => a !== lead)
        } else if (allAssignees.length > 1) {
          assignees = allAssignees.slice(1)
        } else if (allAssignees.length === 1 && !lead) {
          assignees = []
        }

        if (!assignees.length) return <Text type="secondary">—</Text>

        const displayAssignees = assignees.slice(0, 2)
        const remainingCount = assignees.length - displayAssignees.length
        const bg = isReactive ? '#fff7e6' : '#e6f7ff'
        const color = isReactive ? '#d46b08' : '#1890ff'
        const border = isReactive ? '#ffd591' : '#91d5ff'

        return (
          <span style={{ display: 'flex', flexWrap: 'nowrap', gap: '4px', alignItems: 'center', overflow: 'hidden' }}>
            {displayAssignees.map((name, index) => (
              <Tag
                key={index}
                className="policy-assignee-tag"
                style={{
                  margin: 0,
                  fontSize: '13px',
                  padding: '2px 6px',
                  height: '20px',
                  lineHeight: '16px',
                  backgroundColor: bg,
                  color: color,
                  border: `1px solid ${border}`,
                  borderRadius: '4px',
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '85px'
                }}
              >
                {name}
              </Tag>
            ))}
            {remainingCount > 0 && (
              <Tooltip
                title={
                  <div>
                    {assignees.slice(2).map((name, index) => (
                      <div key={index} style={{ fontSize: '12px', marginBottom: '2px' }}>
                        {name}
                      </div>
                    ))}
                  </div>
                }
                placement="top"
              >
                <Tag
                  className="policy-more-tag"
                  style={{
                    margin: 0,
                    fontSize: '13px',
                    padding: '2px 6px',
                    height: '20px',
                    lineHeight: '16px',
                    cursor: 'pointer',
                    backgroundColor: '#f0f0f0',
                    color: '#666666',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    flexShrink: 0,
                    whiteSpace: 'nowrap'
                  }}
                >
                  +{remainingCount}
                </Tag>
              </Tooltip>
            )}
          </span>
        )
      }
    },
    {
      title: 'Created At',
      key: 'createdAt',
      dataIndex: 'createdAt',
      width: 130,
      sorter: (a: PMPolicy, b: PMPolicy) => (a.createdAt || '').localeCompare(b.createdAt || ''),
      render: (text: string) => {
        const val = text || '2026-01-15'
        return (
          <Text style={{ fontSize: '13px', color: '#374151' }}>
            {dayjs(val).isValid() ? dayjs(val).format('D MMM YYYY') : val}
          </Text>
        )
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 110,
      fixed: 'right',
      render: (_: unknown, record: PMPolicy) => (
        <Space size="small">
          <Tooltip title="View Policy Details">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => setTablePolicyDetails(record)}
              style={{ color: '#0284c7' }}
            />
          </Tooltip>
          <Tooltip title="Edit Policy">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} />}
              onClick={() => handleEditPolicy(record)}
              style={{ color: '#000000' }}
            />
          </Tooltip>
          {record.isDefault ? (
            <Tooltip title="The global default policy cannot be deleted">
              <Button type="text" disabled icon={<FontAwesomeIcon icon={faTrash} />} />
            </Tooltip>
          ) : (
            <Popconfirm
              title="Delete Policy"
              description="Are you sure you want to delete this policy?"
              onConfirm={() => handleDeletePolicy(record)}
              okText="Yes"
              cancelText="No"
              okButtonProps={{ danger: true }}
            >
              <Tooltip title="Delete Policy">
                <Button type="text" danger icon={<FontAwesomeIcon icon={faTrash} />} />
              </Tooltip>
            </Popconfirm>
          )}
        </Space>
      )
    }
  ]

  const maintenancePolicyColumns: ColumnsType<MaintenancePolicy> = [
    {
      title: '#',
      key: 'sno',
      width: 60,
      render: (_: unknown, __: MaintenancePolicy, index: number) => (
        <Text style={{ fontSize: '12px', color: '#262626' }}>{index + 1}</Text>
      )
    },
    {
      title: 'Policy Name',
      key: 'policyName',
      dataIndex: 'policyName',
      width: 220,
      sorter: (a: MaintenancePolicy, b: MaintenancePolicy) =>
        (a.policyName || a.name || '').localeCompare(b.policyName || b.name || ''),
      ...getCustomTextFilter((record: MaintenancePolicy) => record.policyName || record.name || '', 'Search Policy Name'),
      render: (text: string, record: MaintenancePolicy) => {
        const policyName = text || record.policyName || record.name || ''

        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', maxWidth: '100%' }}>
            <Text style={{ fontSize: '13px', color: '#262626', fontWeight: 600 }}>
              {policyName}
            </Text>
          </span>
        )
      }
    },
    {
      title: 'Work Name',
      key: 'name',
      dataIndex: 'name',
      width: 220,
      sorter: (a: MaintenancePolicy, b: MaintenancePolicy) => {
        const nameA = getPolicyWorks(a)[0]?.name || a.name || ''
        const nameB = getPolicyWorks(b)[0]?.name || b.name || ''
        return nameA.localeCompare(nameB)
      },
      ...getCustomTextFilter(
        (record: MaintenancePolicy) => {
          const works = getPolicyWorks(record)
          return works.map((w) => w.name).join(' ') + ' ' + (record.name || '')
        },
        'Search Work Name'
      ),
      render: (_: string, record: MaintenancePolicy) => {
        const works = getPolicyWorks(record)
        if (!works.length) {
          return <Text type="secondary">—</Text>
        }

        const firstWork = works[0]
        const remainingCount = works.length - 1
        const hoverContent = renderWorkHoverCard(works)

        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', maxWidth: '100%', flexWrap: 'nowrap' }}>
            <Text
              style={{
                fontSize: '13px',
                color: '#262626',
                fontWeight: 500,
                maxWidth: remainingCount > 0 ? '145px' : '200px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
              title={firstWork.name}
            >
              {firstWork.name}
            </Text>

            {remainingCount > 0 && (
              <Tooltip
                title={hoverContent}
                placement="topLeft"
                color="#ffffff"
                overlayInnerStyle={{
                  padding: 0,
                  backgroundColor: '#ffffff',
                  borderRadius: '6px',
                  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)'
                }}
              >
                <Tag
                  style={{
                    margin: 0,
                    fontSize: '11px',
                    padding: '0 5px',
                    height: '18px',
                    lineHeight: '16px',
                    backgroundColor: '#f5f5f5',
                    color: '#666666',
                    border: '1px solid #d9d9d9',
                    borderRadius: '3px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    flexShrink: 0
                  }}
                >
                  +{remainingCount}
                </Tag>
              </Tooltip>
            )}
          </span>
        )
      }
    },
    {
      title: 'Applies to',
      key: 'appliesToGroup',
      align: 'center',
      className: 'policy-applies-to-parent',
      width: 670,
      onHeaderCell: () => ({
        style: {
          textAlign: 'center' as const,
          width: 670,
          minWidth: 670
        }
      }),
      children: [
        {
          title: 'Work Type',
          key: 'workType',
          width: 130,
          className: 'policy-applies-to-child',
          sorter: (a: MaintenancePolicy, b: MaintenancePolicy) => {
            const wtA = a.workType || ((a.conditions || []).length ? 'Charger' : 'Station')
            const wtB = b.workType || ((b.conditions || []).length ? 'Charger' : 'Station')
            return wtA.localeCompare(wtB)
          },
          filters: [
            { text: 'Station', value: 'Station' },
            { text: 'Charger', value: 'Charger' }
          ],
          onFilter: (value: any, record: MaintenancePolicy) => {
            const wt = record.workType || ((record.conditions || []).length ? 'Charger' : 'Station')
            return wt === value
          },
          render: (_: unknown, record: MaintenancePolicy) => {
            const workType = record.workType
              || ((record.conditions || []).length ? 'Charger' : 'Station')
            return renderPolicyTags([workType])
          }
        },
        {
          title: 'Hierarchy',
          key: 'hierarchy',
          width: 200,
          className: 'policy-applies-to-child',
          ...getTreeFilter(
            POLICY_HIERARCHY_TREE,
            'Search Hierarchy',
            (value: any, record: MaintenancePolicy) => getPolicyHierarchyKeys({ hierarchyKey: record.hierarchyKey || '', hierarchyKeys: record.hierarchyKeys }).some(k => k === value || k.startsWith(String(value)))
          ),
          render: (_: unknown, record: MaintenancePolicy) => {
            const paths = getPolicyHierarchyKeys({
              hierarchyKey: record.hierarchyKey || '',
              hierarchyKeys: record.hierarchyKeys
            })
              .map((key) => formatHierarchyBreadcrumb(key))
              .filter(Boolean)
            if (!paths.length) return <Text type="secondary">—</Text>
            return (
              <div>
                {paths.map((path) => (
                  <Text key={path} style={{ display: 'block', fontSize: '13px', color: '#374151' }}>
                    {path}
                  </Text>
                ))}
              </div>
            )
          }
        },
        {
          title: 'Charger type',
          key: 'chargerType',
          width: 130,
          className: 'policy-applies-to-child',
          filters: [
            { text: 'All', value: 'All' },
            { text: 'AC', value: 'AC' },
            { text: 'DC', value: 'DC' },
            { text: 'HPC', value: 'HPC' }
          ],
          onFilter: (value: any, record: MaintenancePolicy) => {
            const types = getPolicyNarrowValues(record as any, 'chargerType')
            if (value === 'All') {
              return types.length === 0 || types.includes('All') || (types.includes('AC') && types.includes('DC'))
            }
            return types.includes(value as string)
          },
          render: (_: unknown, record: MaintenancePolicy) =>
            renderPolicyTags(getPolicyNarrowValues(record as any, 'chargerType'))
        },
        {
          title: 'Make',
          key: 'make',
          width: 140,
          className: 'policy-applies-to-child',
          ...getTreeFilter(
            [
              { title: 'All', value: 'All', key: 'All' },
              ...Array.from(
                new Set([
                  ...chargerCatalog.map(item => item.oem).filter(Boolean),
                  'ABB',
                  'Exicom',
                  'TellusPower',
                  'ADORDigatron',
                  'Chatura Energies',
                  'Delta',
                  'Tritium',
                  'Schneider Electric',
                  'Kempower',
                  'Alpitronic'
                ])
              ).map(oem => ({ title: oem, value: oem, key: oem }))
            ],
            'Search Make',
            (value: any, record: MaintenancePolicy) => {
              const oems = getPolicyNarrowValues(record as any, 'oem')
              if (value === 'All') {
                return oems.length === 0 || oems.includes('All') || oems.includes('All OEMs')
              }
              return oems.includes(value as string)
            }
          ),
          render: (_: unknown, record: MaintenancePolicy) =>
            renderPolicyTags(getPolicyNarrowValues(record as any, 'oem'), { maxVisible: 1 })
        }
      ]
    },

    {
      title: 'Created Date',
      key: 'createdAt',
      dataIndex: 'createdAt',
      width: 130,
      sorter: (a: MaintenancePolicy, b: MaintenancePolicy) => (a.createdAt || '').localeCompare(b.createdAt || ''),
      render: (text: string) => {
        const val = text || '2026-01-15'
        return (
          <Text style={{ fontSize: '13px', color: '#374151' }}>
            {dayjs(val).isValid() ? dayjs(val).format('D MMM YYYY') : val}
          </Text>
        )
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 90,
      fixed: 'right',
      render: (_: unknown, record: MaintenancePolicy) => (
        <Space size="small">
          <Tooltip title="Edit Policy">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} />}
              onClick={() => handleEditMaintenancePolicy(record)}
              style={{ color: '#000000' }}
            />
          </Tooltip>
          <Popconfirm
            title="Delete Policy"
            description="Are you sure you want to delete this PM policy?"
            onConfirm={() => handleDeleteMaintenancePolicy(record.id)}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Delete Policy">
              <Button type="text" danger icon={<FontAwesomeIcon icon={faTrash} />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div className="master-data-policy-tab">
      <Tabs
        className="master-data-policy-subtabs"
        activeKey={policySubTab}
        onChange={setPolicySubTab}
        size="small"
        items={[
          {
            key: 'preventive-maintenance',
            label: 'Preventive Maintenance',
            children: (
              <>
                {!hidePmWarning && (
                  <div className="policy-table-gap-warning">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#d46b08', fontSize: 16 }} />
                      <div>
                        <span className="gap-warning-title">Coverage Gap Warning:</span>{' '}
                        <span className="gap-warning-desc">
                          <strong>1 State</strong> (Kerala) and{' '}
                          <strong>2 Charger OEMs</strong> (Kempower, Delta) are currently not covered under any active policy.
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Button
                        size="small"
                        onClick={() => {
                          setPreviewFilterGaps(true)
                          setIsPreviewModalOpen(true)
                        }}
                        style={{
                          borderColor: '#d46b08',
                          color: '#d46b08',
                          backgroundColor: '#ffffff',
                          fontSize: '12px',
                          borderRadius: '4px',
                          height: '24px',
                          padding: '0 10px',
                          fontWeight: 500,
                          display: 'inline-flex',
                          alignItems: 'center'
                        }}
                      >
                        View
                      </Button>
                      <Button
                        size="small"
                        onClick={() => setHidePmWarning(true)}
                        icon={<FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />}
                        style={{
                          borderColor: '#d9d9d9',
                          color: '#595959',
                          fontSize: '12px',
                          borderRadius: '4px',
                          height: '24px',
                          padding: '0 8px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
                <Table
                  className="policy-nested-table"
                  columns={maintenancePolicyColumns}
                  dataSource={filteredMaintenancePolicies}
                  rowKey="id"
                  pagination={{
                    total: filteredMaintenancePolicies.length,
                    pageSize: 15,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                    size: 'small',
                    showLessItems: true
                  }}
                  scroll={{ x: 'max-content' }}
                  size="small"
                  bordered={false}
                  showHeader
                  locale={{ emptyText: 'No PM policies found' }}
                />
              </>
            )
          },
          {
            key: 'approver-assignee',
            label: 'Approver and Assignee',
            children: (
              <>
                {!hideApproverWarning && (
                  <div className="policy-table-gap-warning">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#d46b08', fontSize: 16 }} />
                      <div>
                        <span className="gap-warning-title">Coverage Gap Warning:</span>{' '}
                        <span className="gap-warning-desc">
                          <strong>1 State</strong> (West Bengal) has unassigned workflow approvers.
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Button
                        size="small"
                        onClick={() => {
                          setPreviewFilterGaps(true)
                          setIsPreviewModalOpen(true)
                        }}
                        style={{
                          borderColor: '#d46b08',
                          color: '#d46b08',
                          backgroundColor: '#ffffff',
                          fontSize: '12px',
                          borderRadius: '4px',
                          height: '24px',
                          padding: '0 10px',
                          fontWeight: 500,
                          display: 'inline-flex',
                          alignItems: 'center'
                        }}
                      >
                        View
                      </Button>
                      <Button
                        size="small"
                        onClick={() => setHideApproverWarning(true)}
                        icon={<FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />}
                        style={{
                          borderColor: '#d9d9d9',
                          color: '#595959',
                          fontSize: '12px',
                          borderRadius: '4px',
                          height: '24px',
                          padding: '0 8px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 13, fontWeight: 500, color: '#475569' }}>
                      Showing Workflow Team For:
                    </span>
                    <Segmented
                      size="small"
                      value={tableApproverView}
                      onChange={(val) => setTableApproverView(val as any)}
                      options={[
                        {
                          label: (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 500 }}>
                              <span>🛡️</span> Preventive Maintenance
                            </span>
                          ),
                          value: 'Preventive Maintenance'
                        },
                        {
                          label: (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 500 }}>
                              <span>⚡</span> Reactive Maintenance
                            </span>
                          ),
                          value: 'Reactive Maintenance'
                        }
                      ]}
                    />
                  </div>
                  <span style={{ fontSize: 12, color: '#64748b' }}>
                    Click any policy name or ℹ️ to inspect full Approver & Work details
                  </span>
                </div>
                <Table
                  className="policy-nested-table"
                  columns={pmPolicyColumns}
                  dataSource={filteredPmPolicies}
                  rowKey="id"
                  pagination={{
                    total: filteredPmPolicies.length,
                    pageSize: 15,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                    size: 'small',
                    showLessItems: true
                  }}
                  scroll={{ x: 'max-content' }}
                  size="small"
                  bordered={false}
                  showHeader
                  locale={{ emptyText: 'No policies found' }}
                />
              </>
            )
          }
        ]}
      />

      <Modal
        className="pm-policy-editor-modal"
        title={editingMaintenancePolicy ? 'Edit PM Policy' : 'Create New PM Policy'}
        open={isMaintenanceEditorOpen}
        onCancel={closeMaintenanceEditor}
        onOk={handleMaintenanceFormSubmit}
        okText={editingMaintenancePolicy ? 'Update Policy' : 'Create Policy'}
        okButtonProps={{
          style: { backgroundColor: '#E23151', borderColor: '#E23151' }
        }}
        width={760}
        centered
        destroyOnClose
        styles={{
          content: { padding: 24 },
          header: { padding: 0, marginBottom: 16, borderBottom: 'none' },
          body: { padding: 0 },
          footer: { padding: 0, marginTop: 24, borderTop: 'none' }
        }}
      >
        <Form
          form={maintenanceForm}
          className="pm-policy-editor-form"
          layout="vertical"
          style={{ marginTop: 0 }}
          requiredMark={false}
          initialValues={{
            workType: 'Station',
            conditions: getAlignedConditions([]),
            hierarchyKeys: [],
            assetCarePlan: [{ work: '', frequencyMonths: undefined, templateId: undefined }]
          }}
        >
          {/* Policy Name */}
          <Form.Item
            label={<span>Policy Name <span style={{ color: '#ff4d4f' }}>*</span></span>}
            name="policyName"
            rules={[{ required: true, message: 'Please enter a policy name' }]}
            style={{ marginBottom: 16 }}
          >
            <Input placeholder="e.g. India Fleet PM Policy" />
          </Form.Item>

          {/* Asset Care Plan - Link Multiple Works */}
          <Form.List name="assetCarePlan">
            {(fields, { add, remove }) => (
              <div className="charger-modal-section-card" style={{ marginTop: 0, marginBottom: 16 }}>
                <div className="charger-modal-section-card-header">
                  <Text className="charger-modal-section-card-title">Add work to policy</Text>
                  <Button
                    type="link"
                    size="small"
                    icon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
                    onClick={() => add({ work: '', frequencyMonths: undefined, templateId: undefined })}
                    className="charger-modal-link-btn"
                  >
                    Add Work
                  </Button>
                </div>

                <div className="charger-modal-plan">
                  <div className="charger-modal-plan-header">
                    <div>Work</div>
                    <div>Frequency</div>
                    <div>Template</div>
                  </div>

                  {fields.length === 0 && (
                    <div className="charger-modal-plan-empty">
                      <Text type="secondary" style={{ fontSize: 13 }}>No items yet. Click "Add Work" to add one.</Text>
                    </div>
                  )}

                  {fields.map((field) => (
                    <div key={field.key} className="charger-modal-plan-row">
                      <div className="charger-modal-plan-cell">
                        <Form.Item
                          name={[field.name, 'work']}
                          rules={[{ required: true, message: 'Enter work descriptions' }]}
                          style={{ marginBottom: 0 }}
                        >
                          <Input placeholder="Enter work descriptions" />
                        </Form.Item>
                      </div>
                      <div className="charger-modal-plan-cell">
                        <Form.Item
                          name={[field.name, 'frequencyMonths']}
                          rules={[
                            { required: true, message: 'Frequency in months' },
                            { type: 'number', min: 1, message: 'Must be at least 1 month' }
                          ]}
                          style={{ marginBottom: 0 }}
                        >
                          <InputNumber min={1} controls={false} placeholder="Frequency in months" style={{ width: '100%' }} />
                        </Form.Item>
                      </div>
                      <div className="charger-modal-plan-cell charger-modal-plan-cell--actions">
                        <Form.Item
                          name={[field.name, 'templateId']}
                          rules={[{ required: true, message: 'Select Work Template' }]}
                          style={{ marginBottom: 0, flex: 1 }}
                        >
                          <Select
                            showSearch
                            placeholder="Select Work Template"
                            optionFilterProp="children"
                            filterOption={(input, option) =>
                              (option?.children as unknown as string)
                                ?.toLowerCase()
                                .includes(input.toLowerCase())
                            }
                            allowClear
                          >
                            {POLICY_TEMPLATE_OPTIONS.map((template) => (
                              <Option key={template.templateId} value={template.templateId}>{template.templateTitle}</Option>
                            ))}
                          </Select>
                        </Form.Item>
                        {fields.length > 1 && (
                          <Button
                            type="text"
                            danger
                            size="small"
                            icon={<FontAwesomeIcon icon={faTrash} style={{ fontSize: 12 }} />}
                            onClick={() => remove(field.name)}
                            style={{ width: 32, height: 32, borderRadius: 6, flexShrink: 0 }}
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Form.List>

          <Form.Item
            label={<span>Work Type <span style={{ color: '#ff4d4f' }}>*</span></span>}
            name="workType"
            rules={[{ required: true, message: 'Please select a work type' }]}
          >
            <Radio.Group
              onChange={(event) => {
                if (event.target.value === 'Station') {
                  maintenanceForm.setFieldsValue({ conditions: getAlignedConditions([]) })
                }
              }}
            >
              <Radio value="Station">Station</Radio>
              <Radio value="Charger">Charger</Radio>
            </Radio.Group>
          </Form.Item>

          <PolicyScopeFields
            form={maintenanceForm}
            conditionsWatch={maintenanceConditionsWatch}
            chargerCatalog={chargerCatalog}
            workType={maintenanceWorkTypeWatch ?? editingMaintenancePolicy?.workType ?? 'Station'}
          />
          <CoveragePreviewPanel
            hierarchyKeys={maintenanceHierarchyWatch}
            conditions={maintenanceConditionsWatch}
            existingPolicies={maintenancePolicies}
            workType={maintenanceWorkTypeWatch ?? editingMaintenancePolicy?.workType ?? 'Station'}
          />
        </Form>
      </Modal>

      <Modal
        className="pm-policy-editor-modal"
        title={editingPolicy ? 'Edit Policy' : 'Create Policy'}
        open={isPolicyEditorOpen}
        onCancel={closePolicyEditor}
        onOk={handlePolicyFormSubmit}
        okText={editingPolicy ? 'Update Policy' : 'Save Policy'}
        okButtonProps={{
          style: { backgroundColor: '#E23151', borderColor: '#E23151' }
        }}
        width={760}
        centered
        destroyOnClose
        styles={{
          content: { padding: 24 },
          header: { padding: 0, marginBottom: 16, borderBottom: 'none' },
          body: { padding: 0 },
          footer: { padding: 0, marginTop: 24, borderTop: 'none' }
        }}
      >
        <Form
          form={policyForm}
          className="pm-policy-editor-form"
          layout="vertical"
          style={{ marginTop: 0 }}
          requiredMark={false}
          initialValues={{
            appliesTo: ['Preventive Maintenance'],
            conditions: getAlignedConditions([]),
            assignee: []
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span>Policy Name <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="name"
                rules={[{ required: true, message: 'Please enter policy name' }]}
              >
                <Input placeholder="e.g. Exicom — Tamil Nadu AMC" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span>Applies to <span style={{ color: '#ff4d4f' }}>*</span></span>}
                name="appliesTo"
                rules={[{ required: true, type: 'array', min: 1, message: 'Select at least one work type' }]}
              >
                <Select
                  mode="multiple"
                  placeholder="Select work types"
                  maxTagCount="responsive"
                  options={POLICY_WORK_TYPE_OPTIONS}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* Work Type Approver & Assignee Toggle */}
          <div style={{
            marginTop: 4,
            marginBottom: 16,
            padding: '14px 16px',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 8
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>
                  Approvers & Assignees Configuration
                </span>
                <Tag color={editorApproverTab === 'Preventive Maintenance' ? 'blue' : 'orange'} style={{ margin: 0, fontSize: 11, borderRadius: 4 }}>
                  {editorApproverTab === 'Preventive Maintenance' ? '🛡️ Preventive Team' : '⚡ Reactive Team'}
                </Tag>
              </div>
              <span style={{ fontSize: 12, color: '#64748b' }}>
                Configured separately for each maintenance type
              </span>
            </div>

            <Segmented
              value={editorApproverTab}
              onChange={(val) => setEditorApproverTab(val as any)}
              block
              options={[
                {
                  label: (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '4px 0' }}>
                      <span>🛡️</span>
                      <span style={{ fontWeight: 500 }}>Preventive Maintenance</span>
                    </div>
                  ),
                  value: 'Preventive Maintenance'
                },
                {
                  label: (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '4px 0' }}>
                      <span>⚡</span>
                      <span style={{ fontWeight: 500 }}>Reactive Maintenance</span>
                    </div>
                  ),
                  value: 'Reactive Maintenance'
                }
              ]}
            />

            {/* PM Approvers Container */}
            <div style={{ display: editorApproverTab === 'Preventive Maintenance' ? 'block' : 'none', marginTop: 14 }}>
              <div style={{ fontSize: 12, color: '#0369a1', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#0284c7', display: 'inline-block' }}></span>
                Approvers and field technicians assigned to routine PM works & checklists
              </div>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="Primary Approver (Preventive)"
                    name="approver1"
                  >
                    <Select
                      showSearch
                      allowClear
                      placeholder="Search person…"
                      optionFilterProp="label"
                      options={POLICY_APPROVER_OPTIONS.map((name) => ({ label: name, value: name }))}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Secondary Approver (Preventive)" name="approver2">
                    <Select
                      allowClear
                      showSearch
                      placeholder="Search person…"
                      optionFilterProp="label"
                      options={POLICY_APPROVER_OPTIONS.map((name) => ({ label: name, value: name }))}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="Team Lead (Preventive)" name="leadAssignee">
                    <Select
                      allowClear
                      showSearch
                      placeholder="Search person…"
                      optionFilterProp="label"
                      options={POLICY_APPROVER_OPTIONS.map((name) => ({ label: name, value: name }))}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="Assignee (Preventive)"
                    name="assignee"
                  >
                    <Select
                      mode="multiple"
                      showSearch
                      allowClear
                      placeholder="Search person…"
                      optionFilterProp="label"
                      options={POLICY_APPROVER_OPTIONS.map((name) => ({ label: name, value: name }))}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </div>

            {/* Reactive Approvers Container */}
            <div style={{ display: editorApproverTab === 'Reactive Maintenance' ? 'block' : 'none', marginTop: 14 }}>
              <div style={{ fontSize: 12, color: '#c2410c', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#ea580c', display: 'inline-block' }}></span>
                Approvers and rapid-response technicians assigned to breakdown & reactive tickets
              </div>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="Primary Approver (Reactive)"
                    name="reactiveApprover1"
                  >
                    <Select
                      showSearch
                      allowClear
                      placeholder="Search person…"
                      optionFilterProp="label"
                      options={POLICY_APPROVER_OPTIONS.map((name) => ({ label: name, value: name }))}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Secondary Approver (Reactive)" name="reactiveApprover2">
                    <Select
                      allowClear
                      showSearch
                      placeholder="Search person…"
                      optionFilterProp="label"
                      options={POLICY_APPROVER_OPTIONS.map((name) => ({ label: name, value: name }))}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="Team Lead (Reactive)" name="reactiveLeadAssignee">
                    <Select
                      allowClear
                      showSearch
                      placeholder="Search person…"
                      optionFilterProp="label"
                      options={POLICY_APPROVER_OPTIONS.map((name) => ({ label: name, value: name }))}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="Assignee (Reactive)"
                    name="reactiveAssignee"
                  >
                    <Select
                      mode="multiple"
                      showSearch
                      allowClear
                      placeholder="Search person…"
                      optionFilterProp="label"
                      options={POLICY_APPROVER_OPTIONS.map((name) => ({ label: name, value: name }))}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </div>
          </div>

          <PolicyScopeFields
            form={policyForm}
            conditionsWatch={policyConditionsWatch}
            chargerCatalog={chargerCatalog}
          />
          <CoveragePreviewPanel
            hierarchyKeys={policyHierarchyWatch}
            conditions={policyConditionsWatch}
            existingPolicies={pmPolicies}
            workType="Charger"
            mode="approver"
            currentWorkTypeTab={editorApproverTab}
            onTabChange={setEditorApproverTab}
          />
        </Form>
      </Modal>

      <Modal
        title="This policy conflicts with an existing one"
        open={!!policyCollision}
        onCancel={() => {
          setPolicyCollision(null)
          setPendingPolicyValues(null)
          setPolicyCollisionChoice('combine')
        }}
        onOk={handleResolvePolicyCollision}
        okText="Resolve & save"
        okButtonProps={{
          style: { backgroundColor: '#E23151', borderColor: '#E23151' }
        }}
        cancelText="Cancel"
        width={560}
        centered
      >
        {policyCollision && (
          <div>
            <Text style={{ display: 'block', marginBottom: 12 }}>
              This policy overlaps with <Text strong>“{policyCollision.name}”</Text> for some assets.
              There is no automatic way to decide which should apply.
            </Text>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>Choose how to resolve:</Text>
            <Radio.Group
              value={policyCollisionChoice}
              onChange={(e) => setPolicyCollisionChoice(e.target.value)}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <Radio value="combine">
                Create a combined rule with both sets of conditions, then review before saving
              </Radio>
              <Radio value="rank-this">
                Rank manually — this policy wins over “{policyCollision.name}”
              </Radio>
              <Radio value="rank-existing">
                Rank manually — “{policyCollision.name}” wins over this policy
              </Radio>
            </Radio.Group>
          </div>
        )}
      </Modal>

      <PolicyPreviewModal
        open={isPreviewModalOpen}
        onClose={() => {
          setIsPreviewModalOpen(false)
          setPreviewFilterGaps(false)
        }}
        activeSubTab={policySubTab as any}
        maintenancePolicies={maintenancePolicies}
        pmPolicies={pmPolicies}
        initialFilterGapsOnly={previewFilterGaps}
        onTakeAction={(context) => {
          setIsPreviewModalOpen(false)
          setPreviewFilterGaps(false)

          const view = context?.view || policySubTab
          const level = context?.level || 'charger'

          if (view === 'approver-assignee') {
            setPolicySubTab('approver-assignee')
            setEditingPolicy(null)
            setPolicyCollision(null)
            setPendingPolicyValues(null)
            policyForm.resetFields()
            policyForm.setFieldsValue({
              name: 'Delta West Bengal Workflow Approver Policy',
              appliesTo: ['Preventive Maintenance'],
              hierarchyKeys: ['state_West_Bengal'],
              approver1: 'Emily Davis',
              approver2: 'David Kim',
              leadAssignee: 'M. Rivera',
              assignee: ['James Carter', 'Marcus Hale'],
              conditions: getAlignedConditions([])
            })
            setIsPolicyEditorOpen(true)
            message.info('Policy editor opened with suggested fields to cover unassigned state')
          } else {
            setPolicySubTab('preventive-maintenance')
            setEditingMaintenancePolicy(null)
            maintenanceForm.resetFields()

            if (level === 'station') {
              const prefilledCarePlan = [
                { work: 'Monthly Station Electrical & Safety Inspection', frequencyMonths: 1, templateId: 'TMP010' },
                { work: 'Quarterly Station Infrastructure Audit', frequencyMonths: 3, templateId: 'TMP011' }
              ]
              maintenanceForm.setFieldsValue({
                policyName: 'Kerala Station PM Policy',
                name: 'Kerala Station PM Policy',
                workType: 'Station',
                hierarchyKeys: ['state_Kerala'],
                conditions: getAlignedConditions([]),
                assetCarePlan: prefilledCarePlan
              })
              setIsMaintenanceEditorOpen(true)
              message.info('PM policy editor opened with fields pre-filled for uncovered state')
            } else {
              let oemValues = ['Delta', 'Kempower']
              let typeValues = ['AC', 'DC']
              let policyName = 'Delta & Kempower Charger Fleet PM Policy'

              if (context?.oemId?.includes('delta') || context?.chargerTypeId?.includes('ac')) {
                oemValues = ['Delta']
                typeValues = ['AC']
                policyName = 'Delta AC Wallbox Fleet PM Policy'
              } else if (context?.oemId?.includes('kempower') || context?.chargerTypeId?.includes('dc')) {
                oemValues = ['Kempower']
                typeValues = ['DC']
                policyName = 'Kempower DC Supercharge Fleet PM Policy'
              }

              const prefilledCarePlan = [
                {
                  work: typeValues.includes('AC') ? 'Monthly AC Wallbox Inspection' : 'Bi-Annual DC Fast Charger OEM Maintenance',
                  frequencyMonths: typeValues.includes('AC') ? 1 : 6,
                  templateId: typeValues.includes('AC') ? 'work-template-1' : 'work-template-2'
                }
              ]

              const prefilledConditions = [
                { field: 'chargerType', operator: 'is', values: typeValues },
                { field: 'oem', operator: 'is', values: oemValues }
              ]

              maintenanceForm.setFieldsValue({
                policyName,
                name: policyName,
                workType: 'Charger',
                hierarchyKeys: ['state_Tamil_Nadu'],
                conditions: getAlignedConditions(prefilledConditions),
                assetCarePlan: prefilledCarePlan
              })
              setIsMaintenanceEditorOpen(true)
              message.info('PM policy editor opened with fields pre-filled for uncovered chargers')
            }
          }
        }}
      />

      {/* Table-level Policy Details Modal for inspecting Approver & Assignee policies */}
      <PolicyDetailsModal
        policy={tablePolicyDetails ? {
          ...tablePolicyDetails,
          isApproverPolicy: true,
          works: tablePolicyDetails.works || [
            { name: `${tablePolicyDetails.name || 'Charger'} Routine PM Inspection`, templateTitle: 'Standard AC Charger PM Checklist', frequency: 3 },
            { name: 'Electrical & Earthing Safety Audit', templateTitle: 'Transformer & Switchgear Check', frequency: 6 }
          ],
          reactiveWorkScopes: tablePolicyDetails.reactiveWorkScopes || [
            { scope: 'Emergency Charger Breakdown & Safety Tripping', priority: 'Critical', sla: '2 Hours Response', workflow: 'Immediate ticket dispatch upon critical station fault alarm' },
            { scope: 'Gun, Cable & Connector Hardware Replacement', priority: 'High', sla: '4 Hours Response', workflow: 'Physical inspection & component swap by on-field technician' },
            { scope: 'Power Module & Inverter Failure', priority: 'Critical', sla: '3 Hours Response', workflow: 'OEM power stack diagnostic & module replacement' },
            { scope: 'OCPP Network & Controller Communication Fault', priority: 'Medium', sla: '8 Hours Response', workflow: 'Modem, SIM & controller reset / firmware reload' }
          ]
        } : null}
        open={!!tablePolicyDetails}
        onClose={() => setTablePolicyDetails(null)}
        isApproverMode={true}
        initialTab={tableApproverView}
      />
    </div>
  )
})

export default PolicyTab
