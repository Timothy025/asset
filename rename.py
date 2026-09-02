import os
import re

directories_to_skip = {'.git', 'node_modules', 'dist', '.gemini', '.vite'}
extensions_to_include = {'.ts', '.tsx', '.js', '.jsx', '.css', '.md', '.json', '.html'}

replacements = [
    (re.compile(r'Work Management'), 'Reactive Maintenance'),
    (re.compile(r'WorkManagement'), 'ReactiveMaintenance'),
    (re.compile(r'work_management'), 'reactive_maintenance'),
    (re.compile(r'work-management'), 'reactive-maintenance')
]

for root, dirs, files in os.walk('.'):
    dirs[:] = [d for d in dirs if d not in directories_to_skip]
    for file in files:
        if not any(file.endswith(ext) for ext in extensions_to_include):
            continue
        if 'COMMIT_CHANGES' in file: # skip commit log to preserve history
            continue
        filepath = os.path.join(root, file)
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            
            new_content = content
            for pattern, replacement in replacements:
                new_content = pattern.sub(replacement, new_content)
                
            if new_content != content:
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                print(f"Updated {filepath}")
        except Exception as e:
            print(f"Failed to process {filepath}: {e}")
