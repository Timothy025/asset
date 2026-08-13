import os
import re

for root, dirs, files in os.walk('src'):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.jsx'):
            filepath = os.path.join(root, file)
            with open(filepath, 'r') as f:
                content = f.read()
                
            form_matches = re.findall(r'const \[(\w+)\] = Form\.useForm\(\)', content)
            for form_name in form_matches:
                # Check if form={form_name} is in the file
                if f"form={{{form_name}}}" not in content:
                    print(f"{filepath}: Form '{form_name}' is not connected.")
