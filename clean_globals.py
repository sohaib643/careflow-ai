import re
import os

files = [
    ('Appointments', r'const appointmentsData: Appointment\[\] = \[\s*\{.*?\}\s*\];', 'src/pages/Appointments.tsx'),
    ('Departments', r'const departmentsData: Department\[\] = \[\s*\{.*?\}\s*\];', 'src/pages/Departments.tsx'),
    ('MedicalRecords', r'const recordsData: MedicalRecord\[\] = \[\s*\{.*?\}\s*\];', 'src/pages/MedicalRecords.tsx'),
    ('Prescriptions', r'const prescriptionsData: Prescription\[\] = \[\s*\{.*?\}\s*\];', 'src/pages/Prescriptions.tsx')
]

for name, pattern, path in files:
    if os.path.exists(path):
        with open(path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Use a non-greedy regex to find the array declaration
        new_content = re.sub(r'const (appointmentsData|departmentsData|recordsData|prescriptionsData).*?\];', '', content, flags=re.DOTALL)
        
        with open(path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Cleaned {path}")
