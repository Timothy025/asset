import re

with open('src/pages/Inventory/Inventory.tsx', 'r') as f:
    content = f.read()

# 1. Change "Chargers" to "Charger"
content = content.replace("title: 'Chargers',", "title: 'Charger',")

# 2. Add filterSearch: true to all filters except Status and Date.
# The custom field date is not using standard `filters: [` anyway, it uses filterDropdown.
# We will match `filters: [` or `filters: Array` and add `filterSearch: true,` after it, 
# EXCEPT if the column is 'Status' or 'Project Status' or 'Warranty' etc? Wait, the user said "except status and date column".
# Let's find all occurrences of `filters: ` and inject `filterSearch: true,` right below it.
# We will then remove it from Status columns if it gets added, but actually wait, `filterSearch: true` is ALREADY in clientChargersColumns Status.
# And maybe adding filterSearch to Status is fine? The user said "All filters expect status and date column needs to be searchable filters".
# So they explicitly DO NOT want filterSearch on Status and Date.
