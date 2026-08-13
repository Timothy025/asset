filepath = 'src/pages/WorkManagement/WorkManagementPage.tsx'

with open(filepath, 'r') as f:
    content = f.read()

# Fix unescaped single quotes inside single-quoted strings
content = content.replace("King's Cross", "King\\'s Cross")
content = content.replace("Guy's Hospital", "Guy\\'s Hospital")
content = content.replace("Sainsbury's", "Sainsbury\\'s")

with open(filepath, 'w') as f:
    f.write(content)

print("Fixed quotes")
