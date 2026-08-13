import os

files_to_modify = [
    'src/pages/ChargingStations/ChargingStationDetail.tsx',
    'src/pages/ChargingStations/NewChargingStationDetail.tsx'
]

for filepath in files_to_modify:
    if not os.path.exists(filepath):
        continue
        
    with open(filepath, 'r') as f:
        content = f.read()

    # Find where the Modal was incorrectly placed
    modal_start = content.find("      <Modal\n        title=\"More Details\"")
    if modal_start != -1:
        # Remove the incorrectly placed modal
        content = content[:modal_start]

    # Find the correct place to insert the Modal
    # We want to insert it right before the last closing </div> that is inside the component
    # The component usually ends with:
    #       </div>
    #     </div>
    #   );
    # }
    # 
    # export default ...

    # So we look for "  );\n}"
    end_of_component = content.rfind("  );\n}")
    
    if end_of_component == -1:
        end_of_component = content.rfind("    </div>\n  );\n}")

    # Let's just find the last </div> before "export default"
    export_idx = content.rfind("export default")
    last_div_idx = content.rfind("</div>", 0, export_idx)

    # We also need the block_to_move to put inside the Modal
    # But wait, it's already extracted in the previous script? No, we removed it from the main code.
    # Let's extract it from the broken modal.
    with open(filepath, 'r') as f:
        orig = f.read()
    broken_modal_start = orig.find("      <Modal\n        title=\"More Details\"")
    
    if broken_modal_start != -1:
        # It's at the bottom
        modal_content = orig[broken_modal_start:]
        # Fix the style={{}} syntax error
        modal_content = modal_content.replace("<div style={ display: 'flex', flexDirection: 'column', gap: '16px' }>", "<div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>")
        
        # Remove it from the end
        content = orig[:broken_modal_start]
        
        # Insert it at last_div_idx
        # Wait, if last_div_idx is the closing tag of the main container, we should insert it right before that.
        content = content[:last_div_idx] + modal_content + "\n" + content[last_div_idx:]

    with open(filepath, 'w') as f:
        f.write(content)
    print(f"Fixed {filepath}")
