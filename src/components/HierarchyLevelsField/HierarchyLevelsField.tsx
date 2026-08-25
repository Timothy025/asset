import React from 'react'
import { Cascader } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import {
  HIERARCHY_CASCADER_OPTIONS,
  normalizeHierarchyCascaderValue
} from '../../utils/policyManagement'
import './HierarchyLevelsField.css'

export interface HierarchyLevelsFieldProps {
  value?: string | string[]
  onChange?: (value: string[]) => void
  placeholder?: string
  disabled?: boolean
}

const HierarchyLevelsField: React.FC<HierarchyLevelsFieldProps> = ({
  value,
  onChange,
  placeholder = 'Select Assigned Group',
  disabled
}) => (
  <Cascader
    className="hierarchy-levels-field"
    popupClassName="hierarchy-levels-cascader-dropdown"
    options={HIERARCHY_CASCADER_OPTIONS}
    value={normalizeHierarchyCascaderValue(value)}
    onChange={(path) => onChange?.(Array.isArray(path) ? path.map(String) : [])}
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

export default HierarchyLevelsField
