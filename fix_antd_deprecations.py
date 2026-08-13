import os
import re

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    original_content = content
    
    # Replace bodyStyle={{...}} with styles={{ body: {...} }}
    # This is tricky because of nested braces. 
    # A simple regex for bodyStyle={{...}} where ... doesn't contain }} 
    # Actually, bodyStyle can just be replaced string-wise in most cases.
    # Let's use a regex that matches bodyStyle={{ ... }} safely
    # If we have bodyStyle={{ padding: '12px' }}, it becomes styles={{ body: { padding: '12px' } }}
    content = re.sub(r'bodyStyle=\{\{([^}]+)\}\}', r'styles={{ body: {\1} }}', content)
    
    # Replace destroyOnClose with destroyOnHidden
    content = content.replace("destroyOnClose={true}", "destroyOnHidden={true}")
    content = content.replace("destroyOnClose", "destroyOnHidden")

    if content != original_content:
        with open(filepath, 'w') as f:
            f.write(content)
        print(f"Updated {filepath}")

for root, dirs, files in os.walk('src'):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.jsx'):
            process_file(os.path.join(root, file))
