import re

with open('src/components/ChecklistModal/ChecklistModal.tsx', 'r') as f:
    content = f.read()

# 1. Remove isNACard from renderChecklistItem
content = re.sub(
    r'\{!readOnly && \(\s*<div style=\{\{ flexShrink: 0 \}\}>\s*\{isNACard \? \(.*?</Button>\s*\)\}\s*</div>\s*\)\}',
    '',
    content,
    flags=re.DOTALL
)

# 2. Remove header "Not Applicable" button
content = re.sub(
    r'\{task && \(onMarkNotApplicable \|\| onMarkApplicable\) && \(\s*<Button\s*type="text".*?\{isChecklistNotApplicable \? \'Mark as applicable\' : \'Not Applicable\'\}\s*</Button>\s*\)\}',
    '',
    content,
    flags=re.DOTALL
)

# 3. Extract the Task Info block
task_info_match = re.search(
    r'(\s*\{/\* Task Info \*/\}\s*<div style=\{\{ marginBottom: \'16px\', flexShrink: 0 \}\}>\s*<Space size="middle" wrap>.*?</Space>\s*</div>)',
    content,
    flags=re.DOTALL
)

if task_info_match:
    task_info_block = task_info_match.group(1)
    # Remove from left panel
    content = content.replace(task_info_block, '')
    
    # 4. Replace Timeline tab with Details tab
    # Change 'timeline' to 'details' for the tab button
    content = re.sub(
        r'onClick=\{\(\) => setActiveTab\(\'timeline\'\)\}',
        r'onClick={() => setActiveTab(\'details\')}',
        content
    )
    content = re.sub(
        r'activeTab === \'timeline\' \? \'#172b4d\' : \'#6b778c\'',
        r'activeTab === \'details\' ? \'#172b4d\' : \'#6b778c\'',
        content
    )
    content = re.sub(
        r'activeTab === \'timeline\' \? \'2px solid #E23151\' : \'none\'',
        r'activeTab === \'details\' ? \'2px solid #E23151\' : \'none\'',
        content
    )
    content = re.sub(
        r'Activity \(\{currentComments.length\}\)',
        r'Details',
        content
    )
    
    # Change Timeline content to Details content
    timeline_content_match = re.search(
        r'(\s*\{activeTab === \'timeline\' && \(\s*<div style=\{\{ padding: \'0 16px\' \}\}>\s*<Timeline.*?</div>\s*\)\})',
        content,
        flags=re.DOTALL
    )
    if timeline_content_match:
        # Wrap the task info block for the right panel
        new_details_block = f"""
                  {{activeTab === 'details' && (
                    <div style={{{{ padding: '16px 0' }}}}>
                      {task_info_block.strip()}
                    </div>
                  )}}"""
        content = content.replace(timeline_content_match.group(1), new_details_block)
    else:
        print("Timeline content block not found!")
else:
    print("Task info block not found!")

with open('src/components/ChecklistModal/ChecklistModal.tsx', 'w') as f:
    f.write(content)
