import re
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

    # 1. Add state variable
    state_str = "  const [isUnassignSpareModalOpen, setIsUnassignSpareModalOpen] = useState(false);\n  const [isMoreDetailsModalOpen, setIsMoreDetailsModalOpen] = useState(false);"
    content = content.replace("  const [isUnassignSpareModalOpen, setIsUnassignSpareModalOpen] = useState(false);", state_str)

    # 2. Extract the sections
    start_remove = content.find("{/* Other Details Section */}")
    if start_remove == -1:
        print(f"Could not find Other Details Section in {filepath}")
        continue

    # We need to find the closing div of the flex column that holds these sections.
    # The structure is:
    # <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
    #   {/* Contact Information Section */} ...
    #   {/* Station Information Section */} ...
    #   {/* Other Details Section */} ...
    # </div>
    # So the block to remove ends right before the closing </div> of that flex container.
    
    # Actually, we can just find the end by looking for:
    end_remove_marker = "            </Card>"
    end_remove = content.find(end_remove_marker, start_remove)
    
    # We want to keep the final </div> which closes the flex column.
    # Let's just find the last </div> before </Card>.
    last_div = content.rfind("</div>", start_remove, end_remove)
    end_remove = last_div
    
    block_to_move = content[start_remove:end_remove]

    block_to_move = block_to_move.replace("Other Details Section", "Custom Fields Section")
    block_to_move = block_to_move.replace("Other Details", "Custom Fields")

    button_html = """
                <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '10px', marginTop: '10px', display: 'flex', justifyContent: 'flex-end' }}>
                  <Button type="link" onClick={() => setIsMoreDetailsModalOpen(true)} style={{ padding: 0 }}>
                    More Details
                  </Button>
                </div>
"""

    content = content[:start_remove] + button_html + content[end_remove:]

    modal_html = f"""
      <Modal
        title="More Details"
        open={{isMoreDetailsModalOpen}}
        onCancel={{() => setIsMoreDetailsModalOpen(false)}}
        footer={{null}}
        width={{800}}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {block_to_move}
        </div>
      </Modal>
"""

    insert_pos = content.rfind("</Content>")
    content = content[:insert_pos] + modal_html + content[insert_pos:]

    with open(filepath, 'w') as f:
        f.write(content)
    print(f"Updated {filepath}")
