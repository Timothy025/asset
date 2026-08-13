import re

filepath = 'src/pages/WorkManagement/WorkManagementPage.tsx'
with open(filepath, 'r') as f:
    content = f.read()

replacements = {
    "Charger Maintenance - Station A": "EV Charger Preventive Maintenance - Station A",
    "Connector Replacement - Station B": "CCS2 Connector Replacement - Station B",
    "Software Update - Station C": "Charger OS Software Update - Station C",
    "Emergency Repair - Station D": "DC Fast Charger Emergency Repair - Station D",
    "Cable Inspection - Station E": "Liquid Cooled Cable Inspection - Station E",
    "Display Screen Calibration": "HMI Touch Screen Calibration",
    "Network Connectivity Check": "OCPP Network Connectivity Check",
    "Ground Fault Testing - Station H": "AC Charger Ground Fault Testing - Station H",
    "Payment System Update": "RFID Payment System Update",
    "Cooling System Maintenance": "Cooling System Fluid Replacement",
    "Charging Port Cleaning": "Type 2 Charging Port Cleaning",
    "Safety Inspection - Station L": "High Voltage Safety Inspection - Station L",
    "Routine Maintenance - Station M": "EVSE Routine Maintenance - Station M",
    "Firmware Update - Station N": "Power Module Firmware Update - Station N",
    "Cable Replacement - Station O": "DC Cable Replacement - Station O",
    "Software Update - Station P": "Controller Board Software Update - Station P",
    "Cable Inspection - Station Q": "Charging Gun Cable Inspection - Station Q",
    "Display Screen Repair - Station R": "LED Display Screen Repair - Station R",
    "Payment System Test - Station S": "Card Reader Payment Test - Station S",
    "Ground Fault Testing - Station T": "Inverter Ground Fault Testing - Station T",
    "Cooling System Maintenance - Station U": "Thermal Management System Maintenance - Station U",
    "Safety Inspection - Station V": "Emergency Shutdown Safety Inspection - Station V",
    "Communication Module Update - Station W": "4G Communication Module Update - Station W",
    "Emergency Stop Test - Station X": "E-Stop Button Test - Station X",
    "Load Testing - Station Y": "Max Power Load Testing - Station Y",
    "Final Inspection - Station Z": "Commissioning Final Inspection - Station Z",
    "Documentation Review - Station AA": "Compliance Documentation Review - Station AA",
    "Safety Compliance Check - Station BB": "Electrical Safety Compliance Check - Station BB",
    "Performance Testing - Station CC": "Charging Speed Performance Testing - Station CC"
}

# We only want to replace titles within serviceWorksData array
start_idx = content.find("const serviceWorksData: ServiceWork[] = [")
end_idx = content.find("];", start_idx)

if start_idx != -1 and end_idx != -1:
    section = content[start_idx:end_idx]
    for old, new in replacements.items():
        # Match exactly title: 'old'
        section = section.replace(f"title: '{old}'", f"title: '{new}'")
    
    content = content[:start_idx] + section + content[end_idx:]
    
    with open(filepath, 'w') as f:
        f.write(content)
    print("Updated titles successfully.")
else:
    print("Could not find serviceWorksData section.")
