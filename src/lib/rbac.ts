// Role-Based Access Control (RBAC) Utility

export type Role = 'Administrator' | 'Doctor' | 'Nurse' | 'Receptionist' | 'Accountant';

type Resource = 
  | 'Dashboard' 
  | 'Patients' 
  | 'Doctors' 
  | 'Appointments' 
  | 'Departments' 
  | 'MedicalRecords' 
  | 'Prescriptions' 
  | 'Reports' 
  | 'Analytics' 
  | 'AIAssistant' 
  | 'Settings';

// Define which roles have access to which resources
const rolePermissions: Record<Role, Resource[]> = {
  Administrator: [
    'Dashboard', 'Patients', 'Doctors', 'Appointments', 'Departments', 
    'MedicalRecords', 'Prescriptions', 'Reports', 'Analytics', 'AIAssistant', 'Settings'
  ],
  Doctor: [
    'Dashboard', 'Patients', 'Appointments', 'MedicalRecords', 'Prescriptions', 'Analytics', 'AIAssistant'
  ],
  Nurse: [
    'Dashboard', 'Patients', 'Appointments', 'MedicalRecords'
  ],
  Receptionist: [
    'Dashboard', 'Patients', 'Doctors', 'Appointments'
  ],
  Accountant: [
    'Dashboard', 'Reports', 'Analytics'
  ]
};

/**
 * Checks if a user role has permission to access a specific resource.
 * @param role The user's role
 * @param resource The resource attempting to be accessed
 * @returns boolean
 */
export function hasPermission(role: Role, resource: Resource): boolean {
  if (!role || !rolePermissions[role]) return false;
  return rolePermissions[role].includes(resource);
}
