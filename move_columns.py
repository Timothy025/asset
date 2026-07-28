import sys

with open('src/pages/Inventory/Inventory.tsx', 'r') as f:
    lines = f.readlines()

# Warranty starts at 2220, AMC ends at 2312. Wait, let's find the exact indices.
# Find "title: 'Warranty'," in networkChargersColumns
start_idx = -1
end_idx = -1
for i, line in enumerate(lines):
    if "title: 'Warranty'," in line and i > 2000 and i < 2400:
        # The block starts at `    {\n` right before it.
        start_idx = i - 1
        break

for i in range(start_idx, len(lines)):
    # Find the closing `    },` for AMC.
    if "title: 'AMC'," in lines[i] and i > 2000 and i < 2400:
        # Now find the closing `    },`
        for j in range(i, len(lines)):
            if lines[j] == "    },\n":
                end_idx = j
                break
        break

if start_idx != -1 and end_idx != -1:
    block_to_move = lines[start_idx:end_idx+1]
    
    # Remove block
    del lines[start_idx:end_idx+1]
    
    # Find Status in networkChargersColumns
    status_idx = -1
    for i, line in enumerate(lines):
        if "title: 'Status'," in line and i > 2000 and i < 2200:
            status_idx = i - 1
            break
            
    if status_idx != -1:
        # Insert block
        lines = lines[:status_idx] + block_to_move + lines[status_idx:]
        
        with open('src/pages/Inventory/Inventory.tsx', 'w') as f:
            f.writelines(lines)
        print(f"Moved lines {start_idx} to {end_idx} to index {status_idx}")
    else:
        print("Could not find Status index")
else:
    print(f"Could not find Warranty/AMC block: start={start_idx} end={end_idx}")

