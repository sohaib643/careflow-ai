const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE}${endpoint}`;
  
  const token = localStorage.getItem('careflow_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as any || {}),
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error((errorData && errorData.error) || `API Error: ${response.statusText}`);
  }

  return response.json();
}

// Patients
export const getPatients = () => fetchApi('/patients');
export const getPatient = (id: string) => fetchApi(`/patients/${id}`);
export const createPatient = (data: any) => fetchApi('/patients', { method: 'POST', body: JSON.stringify(data) });
export const updatePatient = (id: string, data: any) => fetchApi(`/patients/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deletePatient = (id: string) => fetchApi(`/patients/${id}`, { method: 'DELETE' });

// Doctors
export const getDoctors = () => fetchApi('/doctors');
export const getDoctor = (id: string) => fetchApi(`/doctors/${id}`);

// Departments
export const getDepartments = () => fetchApi('/departments');
export const getDepartment = (id: string) => fetchApi(`/departments/${id}`);
export const createDepartment = (data: any) => fetchApi('/departments', { method: 'POST', body: JSON.stringify(data) });
export const updateDepartment = (id: string, data: any) => fetchApi(`/departments/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteDepartment = (id: string) => fetchApi(`/departments/${id}`, { method: 'DELETE' });

// Appointments
export const getAppointments = () => fetchApi('/appointments');
export const getAppointment = (id: string) => fetchApi(`/appointments/${id}`);
export const createAppointment = (data: any) => fetchApi('/appointments', { method: 'POST', body: JSON.stringify(data) });
export const updateAppointment = (id: string, data: any) => fetchApi(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteAppointment = (id: string) => fetchApi(`/appointments/${id}`, { method: 'DELETE' });

// Medical Records


// Prescriptions


// Reports


export const createDoctor = (data: any) => fetchApi('/doctors', { method: 'POST', body: JSON.stringify(data) });
export const updateDoctor = (id: string, data: any) => fetchApi('/doctors/' + id, { method: 'PUT', body: JSON.stringify(data) });
export const deleteDoctor = (id: string) => fetchApi('/doctors/' + id, { method: 'DELETE' });



export const getMedicalRecords = () => fetchApi('/medical-records');
export const getMedicalRecord = (id: string) => fetchApi(`/medical-records/${id}`);
export const createMedicalRecord = (data: any) => fetchApi('/medical-records', { method: 'POST', body: JSON.stringify(data) });
export const updateMedicalRecord = (id: string, data: any) => fetchApi(`/medical-records/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteMedicalRecord = (id: string) => fetchApi(`/medical-records/${id}`, { method: 'DELETE' });

export const getPrescriptions = () => fetchApi('/prescriptions');
export const getPrescription = (id: string) => fetchApi(`/prescriptions/${id}`);
export const createPrescription = (data: any) => fetchApi('/prescriptions', { method: 'POST', body: JSON.stringify(data) });
export const updatePrescription = (id: string, data: any) => fetchApi(`/prescriptions/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deletePrescription = (id: string) => fetchApi(`/prescriptions/${id}`, { method: 'DELETE' });

export const getReports = () => fetchApi('/reports');
export const getReportAnalytics = () => fetchApi('/reports/analytics');
export const createReport = (data: any) => fetchApi('/reports', { method: 'POST', body: JSON.stringify(data) });
export const deleteReport = (id: string) => fetchApi(`/reports/${id}`, { method: 'DELETE' });

export const getDashboard = () => fetchApi('/dashboard');
