import re

with open('src/pages/MasterData/PolicyTab.tsx', 'r') as f:
    content = f.read()

# Add getAlignedConditions helper
helper = """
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
"""
content = content.replace("export interface PolicyTabHandle", helper + "\nexport interface PolicyTabHandle")

# Replace conditions: [] and conditions: normalizeConditions(...)
content = re.sub(r'conditions:\s*\[\]', 'conditions: getAlignedConditions([])', content)
content = re.sub(r'conditions:\s*normalizeConditions\(([^)]+)\)', r'conditions: getAlignedConditions(\1)', content)

# Update PolicyScopeFields component
old_policy_scope = """    {showNarrowFurther && (
    <div className="policy-editor-section">
      <div className="policy-editor-section-title">
        Narrow it further
      </div>
      <div className="policy-rule-block">
        <Form.List name="conditions">
          {(fields, { add, remove }) => {
            const usedFields = (conditionsWatch || [])
              .map((condition) => condition?.field)
              .filter(Boolean)

            return (
              <>
                {fields.map((field, index) => (
                  <div className="policy-rule-row" key={field.key}>
                    <span className="policy-rule-and">{index === 0 ? 'When' : 'AND'}</span>
                    <Form.Item
                      name={[field.name, 'field']}
                      rules={[{ required: true, message: 'Select field' }]}
                      style={{ marginBottom: 0, width: 150 }}
                    >
                      <Select
                        placeholder="Field"
                        options={POLICY_NARROW_FIELDS.map((option) => ({
                          ...option,
                          disabled: usedFields.includes(option.value)
                            && form.getFieldValue(['conditions', field.name, 'field']) !== option.value
                        }))}
                        onChange={() => {
                          form.setFieldValue(['conditions', field.name, 'values'], [])
                        }}
                      />
                    </Form.Item>
                    <Form.Item
                      name={[field.name, 'operator']}
                      initialValue="is"
                      hidden
                    >
                      <Input />
                    </Form.Item>
                    <span className="policy-rule-operator">is</span>
                    <Form.Item
                      noStyle
                      shouldUpdate={(prev, next) =>
                        prev?.conditions?.[field.name]?.field !== next?.conditions?.[field.name]?.field
                      }
                    >
                      {() => {
                        const selectedField = form.getFieldValue(['conditions', field.name, 'field'])
                        return (
                          <Form.Item
                            name={[field.name, 'values']}
                            rules={[{ required: true, type: 'array', min: 1, message: 'Select value' }]}
                            style={{ marginBottom: 0, flex: 1 }}
                            getValueFromEvent={(selected: string[]) => {
                              // Choosing All clears other values; choosing a specific value clears All.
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
                              options={getNarrowFieldValues(selectedField, chargerCatalog)}
                            />
                          </Form.Item>
                        )
                      }}
                    </Form.Item>
                    <Button
                      type="text"
                      danger
                      icon={<FontAwesomeIcon icon={faXmark} />}
                      onClick={() => remove(field.name)}
                    />
                  </div>
                ))}
                <Button
                  type="dashed"
                  onClick={() => add({ operator: 'is', values: [] })}
                  icon={<FontAwesomeIcon icon={faPlus} />}
                  disabled={usedFields.length >= POLICY_NARROW_FIELDS.length}
                >
                  Add AND condition
                </Button>
              </>
            )
          }}
        </Form.List>
      </div>
    </div>
    )}"""

new_policy_scope = """    {showNarrowFurther && (
    <div className="policy-editor-section">
      <div className="policy-editor-section-title">
        Narrow it further
      </div>
      <div className="policy-rule-block">
        {POLICY_NARROW_FIELDS.map((option, index) => (
          <div className="policy-rule-row" key={option.value}>
            <span className="policy-rule-and" style={{ width: 45, display: 'inline-block' }}>{index === 0 ? 'When' : 'AND'}</span>
            
            <Form.Item
              name={['conditions', index, 'field']}
              initialValue={option.value}
              hidden
            >
              <Input />
            </Form.Item>
            
            <span className="policy-rule-field-label" style={{ width: 140, display: 'inline-block', paddingLeft: 8 }}>
              {option.label}
            </span>

            <Form.Item
              name={['conditions', index, 'operator']}
              initialValue="is"
              hidden
            >
              <Input />
            </Form.Item>
            <span className="policy-rule-operator" style={{ marginRight: 12 }}>is</span>
            
            <Form.Item
              name={['conditions', index, 'values']}
              style={{ marginBottom: 0, flex: 1 }}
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
                options={getNarrowFieldValues(option.value, chargerCatalog)}
              />
            </Form.Item>
          </div>
        ))}
      </div>
    </div>
    )}"""

content = content.replace(old_policy_scope, new_policy_scope)

with open('src/pages/MasterData/PolicyTab.tsx', 'w') as f:
    f.write(content)
