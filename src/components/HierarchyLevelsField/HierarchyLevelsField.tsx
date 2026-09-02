import React from 'react'
import { Cascader } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import {
  HIERARCHY_CASCADER_OPTIONS,
  normalizeHierarchyCascaderValue,
  POLICY_HIERARCHY_TREE,
  PolicyHierarchyLevel,
  toHierarchyCascaderOptions
} from '../../utils/policyManagement'
import './HierarchyLevelsField.css'

export interface HierarchyLevelsFieldProps {
  value?: string | string[]
  onChange?: (value: string[]) => void
  placeholder?: string
  disabled?: boolean
  maxLevel?: PolicyHierarchyLevel
}

const HIERARCHY_LEVEL_ORDER: PolicyHierarchyLevel[] = [
  'root',
  'country',
  'region',
  'state',
  'city',
  'station',
  'chargePoint'
]

const limitHierarchyLevels = (
  nodes: typeof POLICY_HIERARCHY_TREE,
  maxLevel?: PolicyHierarchyLevel
): typeof POLICY_HIERARCHY_TREE => {
  if (!maxLevel) return nodes
  const maxLevelIndex = HIERARCHY_LEVEL_ORDER.indexOf(maxLevel)
  return nodes.map((node) => ({
    ...node,
    children: HIERARCHY_LEVEL_ORDER.indexOf(node.level) < maxLevelIndex
      ? limitHierarchyLevels(node.children || [], maxLevel)
      : undefined
  }))
}

const HierarchyLevelsField: React.FC<HierarchyLevelsFieldProps> = ({
  value,
  onChange,
  placeholder = 'Select Assigned Group',
  disabled,
  maxLevel
}) => {
  const options = maxLevel
    ? toHierarchyCascaderOptions(limitHierarchyLevels(POLICY_HIERARCHY_TREE, maxLevel))
    : HIERARCHY_CASCADER_OPTIONS

  return (
    <Cascader
      className="hierarchy-levels-field"
      popupClassName="hierarchy-levels-cascader-dropdown"
      options={options}
      multiple
      maxTagCount="responsive"
      value={(Array.isArray(value) ? value : value ? [value] : []).map(v => normalizeHierarchyCascaderValue(v)).filter(Boolean) as string[][]}
      onChange={(paths) => {
        if (!paths) return onChange?.([]);
        const nextKeys = (paths as string[][]).map(p => p[p.length - 1]).filter(Boolean);
        onChange?.(nextKeys);
      }}
      changeOnSelect
      showSearch={{
        filter: (inputValue, path) =>
          path.some((option) => String(option.label).toLowerCase().includes(inputValue.toLowerCase()))
      }}
      allowClear
      suffixIcon={<SearchOutlined />}
      placeholder={placeholder}
      displayRender={(labels) => labels.join(' > ')}
      getPopupContainer={() => document.body}
      disabled={disabled}
      style={{ width: '100%' }}
    />
  )
}

export default HierarchyLevelsField
