import React, { useMemo, useState } from 'react'
import { Input, Checkbox, Collapse } from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSearch } from '@fortawesome/free-solid-svg-icons'

const { Panel } = Collapse

type CheckboxValueType = string | number

export interface SearchableFilterOption {
  label: string
  value: string
}

export interface SearchableFilterGroup {
  label: string
  options: SearchableFilterOption[]
}

export interface SearchableFilterProps {
  value: string[]
  onChange: (next: string[]) => void
  groups: SearchableFilterGroup[]
  placeholder?: string
  style?: React.CSSProperties
}

export function SearchableFilter({
  value,
  onChange,
  groups,
  placeholder = 'Search in filters',
  style
}: SearchableFilterProps) {
  const [searchText, setSearchText] = useState('')

  const filteredGroups = useMemo(() => {
    const normalized = searchText.trim().toLowerCase()
    if (!normalized) return groups

    return groups
      .map(group => {
        const options = group.options.filter(option =>
          option.label.toLowerCase().includes(normalized)
        )

        if (!options.length) return null
        return { ...group, options }
      })
      .filter((group): group is SearchableFilterGroup => Boolean(group))
  }, [groups, searchText])

  const visibleValues = useMemo(
    () => filteredGroups.flatMap(group => group.options.map(option => option.value)),
    [filteredGroups]
  )

  const isAllVisibleSelected =
    visibleValues.length > 0 && visibleValues.every(optionValue => value.includes(optionValue))

  function handleToggleAll(checked: boolean) {
    if (!checked) {
      const remaining = value.filter(optionValue => !visibleValues.includes(optionValue))
      onChange(remaining)
      return
    }

    const merged = Array.from(new Set([...value, ...visibleValues]))
    onChange(merged)
  }

  function handleGroupChange(groupValues: CheckboxValueType[], groupVisibleValues: string[]) {
    const groupSet = new Set(groupValues as string[])
    const otherValues = value.filter(optionValue => !groupVisibleValues.includes(optionValue))
    const next = Array.from(new Set([...otherValues, ...Array.from(groupSet)]))
    onChange(next)
  }

  function renderHighlightedLabel(label: string) {
    const query = searchText.trim()
    if (!query) return label

    const index = label.toLowerCase().indexOf(query.toLowerCase())
    if (index === -1) return label

    const before = label.slice(0, index)
    const match = label.slice(index, index + query.length)
    const after = label.slice(index + query.length)

    return (
      <span>
        {before}
        <span style={{ backgroundColor: '#ffe58f' }}>{match}</span>
        {after}
      </span>
    )
  }

  return (
    <div
      style={{
        width: 260,
        padding: 12,
        borderRadius: 8,
        border: '1px solid #f0f0f0',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        ...style
      }}
    >
      <Input
        allowClear
        placeholder={placeholder}
        value={searchText}
        onChange={event => setSearchText(event.target.value)}
        prefix={<FontAwesomeIcon icon={faSearch} style={{ color: '#bfbfbf' }} />}
        style={{
          borderRadius: 18,
          borderColor: searchText ? '#ff4d4f' : '#d9d9d9',
          height: 32
        }}
      />

      <Checkbox
        indeterminate={
          !isAllVisibleSelected && value.some(optionValue => visibleValues.includes(optionValue))
        }
        checked={isAllVisibleSelected}
        onChange={event => handleToggleAll(event.target.checked)}
      >
        Select all items
      </Checkbox>

      <div style={{ maxHeight: 260, overflowY: 'auto', paddingRight: 4 }}>
        <Collapse
          defaultActiveKey={filteredGroups.map(group => group.label)}
          bordered={false}
        >
          {filteredGroups.map(group => {
            const groupVisibleValues = group.options.map(option => option.value)

            const allInGroupSelected = groupVisibleValues.every(optionValue =>
              value.includes(optionValue)
            )

            const someInGroupSelected =
              !allInGroupSelected &&
              groupVisibleValues.some(optionValue => value.includes(optionValue))

            return (
              <Panel
                key={group.label}
                header={
                  <Checkbox
                    indeterminate={someInGroupSelected}
                    checked={allInGroupSelected}
                    onChange={event => {
                      const groupValues = event.target.checked ? groupVisibleValues : []
                      handleGroupChange(groupValues, groupVisibleValues)
                    }}
                    onClick={event => event.stopPropagation()}
                  >
                    {group.label}
                  </Checkbox>
                }
              >
                <Checkbox.Group
                  value={value.filter(optionValue =>
                    groupVisibleValues.includes(optionValue)
                  )}
                  onChange={groupValues => handleGroupChange(groupValues, groupVisibleValues)}
                  style={{ display: 'flex', flexDirection: 'column', gap: 4 }}
                >
                  {group.options.map(option => (
                    <Checkbox key={option.value} value={option.value}>
                      {renderHighlightedLabel(option.label)}
                    </Checkbox>
                  ))}
                </Checkbox.Group>
              </Panel>
            )
          })}
        </Collapse>
      </div>
    </div>
  )
}


