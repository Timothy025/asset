import re

with open('src/pages/Inventory/Inventory.tsx', 'r') as f:
    content = f.read()

# 1. Change Chargers to Charger
content = content.replace("title: 'Chargers',", "title: 'Charger',")

# 2. Remove Quantity column
quantity_col_pattern = r'\{\s*title:\s*\'Quantity\',[^{}]*?\},'
content = re.sub(quantity_col_pattern, '', content, flags=re.DOTALL)

# 3. Add defaultFilteredValue to Status columns
# We will do this specifically for the static filters, and the dynamic ones.
# First, find "title: 'Status'," and inject defaultFilteredValue if it doesn't exist.
def add_status_default_filter(match):
    block = match.group(0)
    if 'defaultFilteredValue:' not in block:
        if 'statusTreeData' in block:
            # Client chargers
            return block.replace('filters: statusTreeData,', "filters: statusTreeData,\n      defaultFilteredValue: ['Operational', 'Faulted', 'Waiting for Replacement', 'New', 'Requested', 'Rejected'],")
        elif 'chargerRequestsData' in block:
            # Dynamic filter
            return block.replace('map(val => ({ text: val, value: val })),', 
                                 "map(val => ({ text: val, value: val })),\n      defaultFilteredValue: Array.from(new Set(chargerRequestsData.map(item => item.status))).filter((val: any): val is string => Boolean(val) && val !== 'Assigned'),")
        elif "'New'" in block:
            # Warehouse tab
            return block.replace('      ],', "      ],\n      defaultFilteredValue: ['New', 'Operational', 'Faulted', 'Waiting for Replacement'],")
        else:
            # Network tab
            return block.replace('      ],', "      ],\n      defaultFilteredValue: ['Operational', 'Faulted', 'Waiting for Replacement'],")
    return block

# Find each column block that has title: 'Status',
# We match from { title: 'Status' to the closing } of the column (assuming no nested braces except arrays, wait array is brackets)
status_col_pattern = r'\{\s*title:\s*\'Status\'.*?(?=\n\s*\},)'
# Wait, this regex is hard to write reliably. Let's just use string replacements on the specific lines.

# Network tab Status
network_status_filters = """      filters: [
        { text: 'Operational', value: 'Operational' },
        { text: 'Faulted', value: 'Faulted' },
        { text: 'Waiting for Replacement', value: 'Waiting for Replacement' }
      ],"""
network_status_replacement = network_status_filters + "\n      defaultFilteredValue: ['Operational', 'Faulted', 'Waiting for Replacement'],"
content = content.replace(network_status_filters, network_status_replacement)

# Warehouse tab Status
warehouse_status_filters = """      filters: [
        { text: 'New', value: 'New' },
        { text: 'Operational', value: 'Operational' },
        { text: 'Faulted', value: 'Faulted' },
        { text: 'Waiting for Replacement', value: 'Waiting for Replacement' }
      ],"""
warehouse_status_replacement = warehouse_status_filters + "\n      defaultFilteredValue: ['New', 'Operational', 'Faulted', 'Waiting for Replacement'],"
content = content.replace(warehouse_status_filters, warehouse_status_replacement)

# Charger Requests tab Status
request_status_filters = """      filters: Array.from(new Set(chargerRequestsData.map(item => item.status))).filter((val: any): val is string => Boolean(val)).map(val => ({ text: val, value: val })),"""
request_status_replacement = request_status_filters + "\n      defaultFilteredValue: Array.from(new Set(chargerRequestsData.map(item => item.status))).filter((val: any): val is string => Boolean(val) && val !== 'Assigned'),"
content = content.replace(request_status_filters, request_status_replacement)

# Client Chargers tab Status
client_status_filters = """      filters: statusTreeData,
      filterMode: 'tree' as const,
      filterSearch: true,
      filterMultiple: true,"""
client_status_replacement = client_status_filters + "\n      defaultFilteredValue: ['Operational', 'Faulted', 'Waiting for Replacement', 'New', 'Requested', 'Rejected'],"
content = content.replace(client_status_filters, client_status_replacement)


# 4. Project Status default filter
proj_status_filters = """      filters: Array.from(new Set(chargerRequestsData.map(item => item.projectStatus))).filter((val: any): val is string => Boolean(val)).map(val => ({ text: val, value: val })),"""
proj_status_replacement = proj_status_filters + "\n      defaultFilteredValue: Array.from(new Set(chargerRequestsData.map(item => item.projectStatus))).filter((val: any): val is string => Boolean(val) && val !== 'Completed'),"
content = content.replace(proj_status_filters, proj_status_replacement)


# 5. Add filterSearch: true to all filters EXCEPT status and date
# I will do a regex to find all column blocks, check their title, and inject filterSearch: true if applicable.
columns_blocks = re.finditer(r'(\{\s*title:\s*\'([^\']+)\'.*?(?:filters:|filterDropdown:).*?\n\s*\})', content, re.DOTALL)
# Wait, this regex might be tricky if there are nested braces. 
# Since standard AntD filters use `filters: `, I'll just find all lines with `filters: [` or `filters: Array` or `filters: [...` 
# and add `filterSearch: true,` after it.
# BUT we must skip if it's a Status column.
# Let's iterate through lines and track the current title.
lines = content.split('\n')
new_lines = []
current_title = ""
in_column = False
for line in lines:
    title_match = re.search(r'title:\s*\'([^\']+)\'', line)
    if title_match:
        current_title = title_match.group(1)
        
    # We want to add filterSearch: true when we see `filters: ` 
    # except for Status, Project Status, Project Signature Date, etc.
    # Actually the user said "expect status and date column".
    if re.search(r'^\s*filters:\s*', line) or re.search(r'^\s*filterDropdown:\s*', line):
        if 'Status' not in current_title and 'Date' not in current_title and 'ETA' not in current_title and 'AMC' not in current_title:
            # Ensure we don't add it twice if it's already there
            if 'filterSearch' not in line: # wait, filterSearch is usually on its own line
                new_lines.append(line)
                new_lines.append('      filterSearch: true,')
                continue
    new_lines.append(line)
    
with open('src/pages/Inventory/Inventory.tsx', 'w') as f:
    f.write('\n'.join(new_lines))
print("Modifications applied successfully.")
