import re

with open('task_info_block.txt', 'r') as f:
    task_info_block = f.read()

with open('src/components/ChecklistModal/ChecklistModal.tsx', 'r') as f:
    content = f.read()

# Replace the activeTab === 'timeline' && (...) block with details
pattern = r'(\s*\{activeTab === \'timeline\' && \(\s*<div style=\{\{\s*textAlign: \'center\'.*?</div>\s*\)\})'

match = re.search(pattern, content, flags=re.DOTALL)
if match:
    new_details_block = f"""
                  {{activeTab === 'details' && (
                    <div style={{{{ padding: '16px' }}}}>
                      {task_info_block.strip()}
                    </div>
                  )}}"""
    content = content.replace(match.group(1), new_details_block)
    
    with open('src/components/ChecklistModal/ChecklistModal.tsx', 'w') as f:
        f.write(content)
    print("Successfully replaced the timeline block with details block.")
else:
    print("Could not find the timeline block.")
