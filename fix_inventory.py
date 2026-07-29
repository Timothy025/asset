with open('src/pages/Inventory/Inventory.tsx', 'r') as f:
    c = f.read()

# 1. Rename Chargers to Charger
c = c.replace("title: 'Chargers',", "title: 'Charger',")

# 2. Add filterSearch to static non-status columns
replacements = [
    ("filters: [{ text: '1', value: 1 }, { text: '2', value: 2 }],",
     "filters: [{ text: '1', value: 1 }, { text: '2', value: 2 }],\n      filterSearch: true,"),

    ("filters: [{ text: '1', value: 1 }, { text: '2', value: 2 }, { text: '3', value: 3 }],",
     "filters: [{ text: '1', value: 1 }, { text: '2', value: 2 }, { text: '3', value: 3 }],\n      filterSearch: true,"),

    ("filters: [{ text: 'Main Warehouse', value: 'Main Warehouse' }, { text: 'Regional Hub', value: 'Regional Hub' }],",
     "filters: [{ text: 'Main Warehouse', value: 'Main Warehouse' }, { text: 'Regional Hub', value: 'Regional Hub' }],\n      filterSearch: true,"),

    ("""      filters: [
        { text: 'Main Warehouse - Downtown', value: 'Main Warehouse - Downtown' },
        { text: 'North Distribution Center', value: 'North Distribution Center' },
        { text: 'South Storage Facility', value: 'South Storage Facility' },
      ],""",
     """      filters: [
        { text: 'Main Warehouse - Downtown', value: 'Main Warehouse - Downtown' },
        { text: 'North Distribution Center', value: 'North Distribution Center' },
        { text: 'South Storage Facility', value: 'South Storage Facility' },
      ],
      filterSearch: true,"""),

    ("""      filters: [
        { text: 'Cables', value: 'Cables' },
        { text: 'Mounting Kit', value: 'Mounting Kit' },
        { text: 'RFID Cards', value: 'RFID Cards' }
      ],""",
     """      filters: [
        { text: 'Cables', value: 'Cables' },
        { text: 'Mounting Kit', value: 'Mounting Kit' },
        { text: 'RFID Cards', value: 'RFID Cards' }
      ],
      filterSearch: true,"""),

    ("""      filters: [
        { text: 'Company', value: 'Company' },
        { text: 'Client', value: 'Client' }
      ],""",
     """      filters: [
        { text: 'Company', value: 'Company' },
        { text: 'Client', value: 'Client' }
      ],
      filterSearch: true,"""),

    ("""      filters: [
        { text: 'Company', value: 'Company' },
        { text: '3rd party', value: '3rd party' }
      ],""",
     """      filters: [
        { text: 'Company', value: 'Company' },
        { text: '3rd party', value: '3rd party' }
      ],
      filterSearch: true,"""),
]

for old, new in replacements:
    c = c.replace(old, new)

# 3. Handle Status defaults
status_reps = [
    ("""      filters: [
        { text: 'Operational', value: 'Operational' },
        { text: 'Faulted', value: 'Faulted' },
        { text: 'Waiting for Replacement', value: 'Waiting for Replacement' }
      ],""",
     """      filters: [
        { text: 'Operational', value: 'Operational' },
        { text: 'Faulted', value: 'Faulted' },
        { text: 'Waiting for Replacement', value: 'Waiting for Replacement' }
      ],
      defaultFilteredValue: ['Operational', 'Faulted', 'Waiting for Replacement'],"""),

    ("""      filters: [
        { text: 'New', value: 'New' },
        { text: 'Operational', value: 'Operational' },
        { text: 'Faulted', value: 'Faulted' },
        { text: 'Waiting for Replacement', value: 'Waiting for Replacement' }
      ],""",
     """      filters: [
        { text: 'New', value: 'New' },
        { text: 'Operational', value: 'Operational' },
        { text: 'Faulted', value: 'Faulted' },
        { text: 'Waiting for Replacement', value: 'Waiting for Replacement' }
      ],
      defaultFilteredValue: ['New', 'Operational', 'Faulted', 'Waiting for Replacement'],"""),

    ("filters: Array.from(new Set(chargerRequestsData.map(item => item.status))).filter((val: any): val is string => Boolean(val)).map(val => ({ text: val, value: val })),",
     "filters: Array.from(new Set(chargerRequestsData.map(item => item.status))).filter((val: any): val is string => Boolean(val)).map(val => ({ text: val, value: val })),\n      defaultFilteredValue: Array.from(new Set(chargerRequestsData.map(item => item.status))).filter((val: any): val is string => Boolean(val) && val !== 'Assigned'),"),

    ("""      filters: statusTreeData,
      filterMode: 'tree' as const,
      filterSearch: true,
      filterMultiple: true,""",
     """      filters: statusTreeData,
      filterMode: 'tree' as const,
      filterSearch: true,
      filterMultiple: true,
      defaultFilteredValue: ['Operational', 'Faulted', 'Waiting for Replacement', 'New', 'Requested', 'Rejected'],"""),

    ("filters: Array.from(new Set(chargerRequestsData.map(item => item.projectStatus))).filter((val: any): val is string => Boolean(val)).map(val => ({ text: val, value: val })),",
     "filters: Array.from(new Set(chargerRequestsData.map(item => item.projectStatus))).filter((val: any): val is string => Boolean(val)).map(val => ({ text: val, value: val })),\n      defaultFilteredValue: Array.from(new Set(chargerRequestsData.map(item => item.projectStatus))).filter((val: any): val is string => Boolean(val) && val !== 'Completed'),")
]

for old, new in status_reps:
    c = c.replace(old, new)

# 4. Remove Quantity Column safely
quantity_block = """    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      sorter: (a, b) => (a.quantity || 0) - (b.quantity || 0),
    },"""

if quantity_block in c:
    c = c.replace(quantity_block + "\n", "")
else:
    print("WARNING: Quantity block not found precisely!")

with open('src/pages/Inventory/Inventory.tsx', 'w') as f:
    f.write(c)
print("Fix script applied successfully.")
