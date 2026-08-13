with open('src/components/ChecklistModal/ChecklistModal.tsx', 'r') as f:
    content = f.read()

# 1. Remove isNACard button
s1 = """              {!readOnly && (
                <div style={{ flexShrink: 0 }}>
                  {isNACard ? (
                    <Button
                      type="link"
                      size="small"
                      onClick={() => handleChecklistItemNotApplicable(item.id, false)}
                      style={{ fontSize: '11px', padding: '0 4px', color: '#1677ff' }}
                    >
                      Mark as applicable
                    </Button>
                  ) : (
                    <Tooltip title="Mark as Not Applicable">
                      <Button
                        type="text"
                        size="small"
                        icon={<FontAwesomeIcon icon={faBan} />}
                        onClick={() => handleChecklistItemNotApplicable(item.id, true)}
                        style={{
                          color: '#ff4d4f',
                          fontSize: '11px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '0 4px'
                        }}
                      >
                        Not Applicable
                      </Button>
                    </Tooltip>
                  )}
                </div>
              )}"""
if s1 in content:
    content = content.replace(s1, "")
else:
    print("Warning: s1 not found")

# 2. Remove header Not Applicable
# We must replace it with <></> to avoid empty () in the parent condition
s2 = """                <Space size="small">
                  {task && (onMarkNotApplicable || onMarkApplicable) && (
                    <Button
                      type="text"
                      size="small"
                      icon={<FontAwesomeIcon icon={isChecklistNotApplicable ? faCheckCircle : faBan} />}
                      onClick={() => {
                        if (task && isChecklistNotApplicable && onMarkApplicable) {
                          onMarkApplicable(task);
                        } else if (task && onMarkNotApplicable) {
                          onMarkNotApplicable(task);
                        }
                      }}
                      style={{
                        color: isChecklistNotApplicable ? '#1677ff' : '#E23151',
                        fontSize: '13px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      {isChecklistNotApplicable ? 'Mark as applicable' : 'Not Applicable'}
                    </Button>
                  )}
                </Space>"""
if s2 in content:
    content = content.replace(s2, "<></>")
else:
    print("Warning: s2 not found")

# 3. Extract Task Info and remove from left panel
start_marker = "              {/* Task Info */}\n"
end_marker = "              {/* Checklist Section */}\n"
start_idx = content.find(start_marker)
end_idx = content.find(end_marker)

if start_idx != -1 and end_idx != -1:
    task_info_block = content[start_idx:end_idx]
    content = content.replace(task_info_block, "")
else:
    print("Warning: Task Info block not found")
    task_info_block = "<div>Task info not found</div>"

# 4. Replace timeline tab button
s4 = """                      <Button
                        type="text"
                        size="small"
                        onClick={() => setActiveTab('timeline')}
                        style={{
                          fontSize: '13px',
                          fontWeight: 500,
                          color: activeTab === 'timeline' ? '#172b4d' : '#6b778c',
                          padding: '8px 0',
                          borderBottom: activeTab === 'timeline' ? '2px solid #E23151' : 'none',
                          borderRadius: '0'
                        }}
                      >
                        Activity ({currentComments.length})
                      </Button>"""
s4_replacement = """                      <Button
                        type="text"
                        size="small"
                        onClick={() => setActiveTab('details')}
                        style={{
                          fontSize: '13px',
                          fontWeight: 500,
                          color: activeTab === 'details' ? '#172b4d' : '#6b778c',
                          padding: '8px 0',
                          borderBottom: activeTab === 'details' ? '2px solid #E23151' : 'none',
                          borderRadius: '0'
                        }}
                      >
                        Details
                      </Button>"""
if s4 in content:
    content = content.replace(s4, s4_replacement)
else:
    print("Warning: s4 not found")

# 5. Replace timeline content block
s5 = """                  {activeTab === 'timeline' && (
                    <div style={{
                      textAlign: 'center',
                      padding: '30px 20px',
                      color: '#6b778c',
                      backgroundColor: '#f4f5f7',
                      borderRadius: '6px',
                      margin: '6px 0'
                    }}>
                      <FontAwesomeIcon icon={faHistory} style={{ fontSize: '24px', marginBottom: '8px', color: '#c1c7d0' }} />
                      <div style={{ fontSize: '14px', color: '#6b778c' }}>
                        No timeline activities found
                      </div>
                      <div style={{ fontSize: '12px', color: '#97a0af', marginTop: '4px' }}>
                        Timeline updates will appear here
                      </div>
                    </div>
                  )}"""
s5_replacement = f"""                  {{activeTab === 'details' && (
                    <div style={{{{ padding: '16px' }}}}>
{task_info_block}
                    </div>
                  )}}"""
if s5 in content:
    content = content.replace(s5, s5_replacement)
else:
    print("Warning: s5 not found")

with open('src/components/ChecklistModal/ChecklistModal.tsx', 'w') as f:
    f.write(content)

print("Done exact string replacement!")
