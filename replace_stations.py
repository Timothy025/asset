import re

filepath = 'src/pages/WorkManagement/WorkManagementPage.tsx'

with open(filepath, 'r') as f:
    content = f.read()

names = {
    'A': 'Shell Recharge',
    'B': 'Tesco Extra',
    'C': 'Heathrow T5',
    'D': 'Moto Services',
    'E': 'Westfield',
    'F': 'WeWork',
    'G': 'Greenwich Peninsula',
    'H': 'Park Royal',
    'I': 'Canary Wharf',
    'J': 'Oxford Uni',
    'K': 'St Thomas Hospital',
    'L': 'Wembley Stadium',
    'M': 'Hyde Park',
    'N': 'British Library',
    'O': "King's Cross",
    'P': 'Cambridge Uni',
    'Q': "Guy's Hospital",
    'R': 'Bluewater',
    'S': 'Bank',
    'T': 'Slough Trading Estate',
    'U': "Sainsbury's",
    'V': 'Asda Supercentre',
    'W': 'IKEA',
    'X': 'Marriott Hotel',
    'Y': 'NCP Car Park',
    'Z': 'Waitrose'
}

def replace_station(match):
    letter = match.group(1)
    if letter in names:
        return names[letter]
    return match.group(0)

# Replace "Station X" with the mapped name
new_content = re.sub(r'Station ([A-Z])', replace_station, content)

with open(filepath, 'w') as f:
    f.write(new_content)

print("Updated stations in WorkManagementPage.tsx")
