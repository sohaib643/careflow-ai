# CareFlow AI - Database Schema Architecture

## Core Entities & Relationships

### 1. Users
- `id`: string/uuid (Primary Key)
- `firstName`: string
- `lastName`: string
- `email`: string (Unique, Indexed)
- `phone`: string
- `passwordHash`: string
- `role`: enum ('Administrator', 'Doctor', 'Nurse', 'Receptionist', 'Accountant')
- `departmentId`: string/uuid (Foreign Key -> Departments)
- `status`: enum ('Active', 'Inactive')
- `createdAt`: timestamp
- `updatedAt`: timestamp

### 2. Patients
- `id`: string/uuid (Primary Key)
- `patientId`: string (Unique business ID, e.g., "PT-1001")
- `firstName`: string
- `lastName`: string
- `dateOfBirth`: date
- `gender`: string
- `phone`: string
- `email`: string
- `address`: text
- `bloodGroup`: string
- `emergencyContact`: string
- `emergencyPhone`: string
- `status`: enum ('Active', 'Inactive')
- `createdAt`: timestamp
- `updatedAt`: timestamp

### 3. Doctors
- `id`: string/uuid (Primary Key)
- `doctorId`: string (Unique business ID)
- `firstName`: string
- `lastName`: string
- `specialty`: string
- `departmentId`: string/uuid (Foreign Key -> Departments)
- `phone`: string
- `email`: string
- `experience`: string
- `availability`: string
- `consultationFee`: number
- `status`: enum ('Active', 'On Leave')
- `createdAt`: timestamp
- `updatedAt`: timestamp

### 4. Departments
- `id`: string/uuid (Primary Key)
- `name`: string
- `type`: string
- `description`: text
- `headDoctorId`: string/uuid (Foreign Key -> Doctors)
- `phone`: string
- `location`: string
- `status`: enum ('Active', 'Inactive')
- `createdAt`: timestamp
- `updatedAt`: timestamp

### 5. Appointments
- `id`: string/uuid (Primary Key)
- `patientId`: string/uuid (Foreign Key -> Patients)
- `doctorId`: string/uuid (Foreign Key -> Doctors)
- `departmentId`: string/uuid (Foreign Key -> Departments)
- `appointmentDate`: date
- `startTime`: time
- `endTime`: time
- `appointmentType`: string
- `status`: enum ('Confirmed', 'Pending', 'Completed', 'Cancelled')
- `notes`: text
- `createdAt`: timestamp
- `updatedAt`: timestamp

### 6. Medical Records
- `id`: string/uuid (Primary Key)
- `patientId`: string/uuid (Foreign Key -> Patients)
- `doctorId`: string/uuid (Foreign Key -> Doctors)
- `departmentId`: string/uuid (Foreign Key -> Departments)
- `recordType`: string ('Consultation', 'Diagnosis', 'Prescription', 'Lab Result')
- `diagnosis`: text
- `symptoms`: text
- `clinicalNotes`: text
- `vitals`: jsonb (e.g., bp, heartRate, temp, weight)
- `createdAt`: timestamp
- `updatedAt`: timestamp

### 7. Prescriptions
- `id`: string/uuid (Primary Key)
- `patientId`: string/uuid (Foreign Key -> Patients)
- `doctorId`: string/uuid (Foreign Key -> Doctors)
- `diagnosis`: text
- `prescriptionDate`: date
- `validUntil`: date
- `status`: enum ('Active', 'Completed', 'Cancelled')
- `notes`: text
- `createdAt`: timestamp
- `updatedAt`: timestamp

### 8. Prescription Medicines
- `id`: string/uuid (Primary Key)
- `prescriptionId`: string/uuid (Foreign Key -> Prescriptions)
- `medicineName`: string
- `dosage`: string
- `frequency`: string
- `route`: string
- `duration`: string
- `instructions`: text

### 9. Reports
- `id`: string/uuid (Primary Key)
- `name`: string
- `type`: string
- `dateRange`: string
- `generatedBy`: string/uuid (Foreign Key -> Users)
- `status`: string
- `createdAt`: timestamp

## Relationships
- Patient (1) -> (N) Appointments
- Doctor (1) -> (N) Appointments
- Department (1) -> (N) Doctors
- Patient (1) -> (N) Medical Records
- Doctor (1) -> (N) Medical Records
- Patient (1) -> (N) Prescriptions
- Doctor (1) -> (N) Prescriptions
- Prescription (1) -> (N) Prescription Medicines
- User (N) -> (1) Department
