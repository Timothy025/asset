import os
import re

files_to_modify = [
    'src/pages/ChargingStations/ChargingStationDetail.tsx',
    'src/pages/ChargingStations/NewChargingStationDetail.tsx'
]

for filepath in files_to_modify:
    if not os.path.exists(filepath):
        continue

    with open(filepath, 'r') as f:
        content = f.read()

    # 1. Add faExpand to imports if not there
    if 'faExpand' not in content:
        # Find faEdit or similar to inject faExpand
        content = content.replace("faEdit,", "faEdit, faExpand,")

    # 2. Extract Contact Information and Station Information sections to copy them into the modal
    # We find Contact Info start
    contact_info_start = content.find("{/* Contact Information Section */}")
    
    # We find end of Station Info section inside the Card.
    # It's right before `{/* Custom Fields Section */}` if it was there, but now we have:
    # </div>
    # </div>
    # </Card>
    # The button we added earlier was here. Let's find it.
    button_html = """                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#8c8c8c', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Station Information
                    </div>
                    <Button type="link" onClick={() => setIsMoreDetailsModalOpen(true)} style={{ padding: 0, fontSize: '11px', fontWeight: 600 }}>
                      More Details
                    </Button>
                  </div>"""
    
    # We want to replace the button_html with the simple heading:
    simple_heading = """                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#8c8c8c', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Station Information
                  </div>"""
    
    # But wait, before we replace it, let's extract the block we want to copy.
    # The block starts at `contact_info_start` and ends at the closing div of the station info section.
    # Let's find `</Card>` after `contact_info_start`
    card_end = content.find("</Card>", contact_info_start)
    # The content we want to copy is everything inside the flex column inside the card
    flex_col_start = content.rfind("<div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>", 0, contact_info_start)
    if flex_col_start != -1:
        # We want everything between flex_col_start and card_end, excluding the outer flex column tags.
        # Actually, let's just find the end of Station Information block by looking for the last </div> before card_end
        last_div = content.rfind("</div>", contact_info_start, card_end)
        last_div = content.rfind("</div>", contact_info_start, last_div) # going up...
        # Safer way: grab everything from contact_info_start up to the last </div> before </Card>
        # Let's just do a regex or string search
        block_to_copy = content[contact_info_start:card_end]
        # We need to strip the closing </div></div> of the card body if they are there.
        # We know the card body has `flex: 1` div. So there are 2 closing divs before `</Card>`.
        div1 = block_to_copy.rfind("</div>")
        if div1 != -1:
            div2 = block_to_copy.rfind("</div>", 0, div1)
            if div2 != -1:
                block_to_copy = block_to_copy[:div2] # Cut off the closing divs
        
        # Now remove the More Details button from the copied block so it doesn't appear in the Modal
        block_to_copy = block_to_copy.replace(button_html, simple_heading)
    else:
        print(f"Could not find flex col start in {filepath}")
        block_to_copy = ""

    # 3. Modify the Card title to include the extra button
    card_title_str = 'title="Station Details"'
    card_title_replacement = 'title="Station Details"\n              extra={<Button type="link" onClick={() => setIsMoreDetailsModalOpen(true)} style={{ padding: 0 }}><FontAwesomeIcon icon={faExpand} /></Button>}'
    content = content.replace(card_title_str, card_title_replacement, 1)

    # 4. Remove the button from the Station Information heading in the original code
    content = content.replace(button_html, simple_heading)

    # 5. Insert block_to_copy into the Modal
    # The Modal currently has:
    # <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
    #   {/* Custom Fields Section */}
    
    modal_body_start = content.find("<div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>")
    if modal_body_start != -1:
        custom_fields_start = content.find("{/* Custom Fields Section */}", modal_body_start)
        if custom_fields_start != -1:
            # Insert block_to_copy right before custom_fields_start
            content = content[:custom_fields_start] + block_to_copy + "\n          " + content[custom_fields_start:]
    
    with open(filepath, 'w') as f:
        f.write(content)
    print(f"Updated {filepath}")
