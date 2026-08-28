import fs from 'fs';

const files = [
  {
    path: 'src/pages/Appointments.tsx',
    api: 'getAppointments',
    type: 'Appointment',
    stateVar: 'appointmentsData',
    mockRegex: new RegExp('\\\\/\\\\/ Sample Data\\\\r?\\\\nconst appointmentsData: Appointment\\\\[\\\\] = \\\\[[\\\\s\\\\S]*?\\\\];'),
    mapping: `(d: any) => ({
        id: d.id,
        appointmentId: d.appointmentId || d.id,
        patientName: d.patient?.firstName + ' ' + d.patient?.lastName || 'Unknown',
        patientId: d.patient?.patientId || 'PT-XXX',
        doctorName: d.doctor?.firstName ? 'Dr. ' + d.doctor.firstName + ' ' + d.doctor.lastName : 'Unknown',
        department: d.department?.name || 'Unknown',
        date: new Date(d.dateTime).toLocaleDateString(),
        time: new Date(d.dateTime).toLocaleTimeString(),
        type: d.type || 'Consultation',
        status: d.status || 'Scheduled',
        notes: d.notes || 'No notes',
        isFollowUp: false,
        followUpDate: null
    })`
  },
  {
    path: 'src/pages/Departments.tsx',
    api: 'getDepartments',
    type: 'Department',
    stateVar: 'departmentsData',
    mockRegex: new RegExp('\\\\/\\\\/ Sample Data\\\\r?\\\\nconst departmentsData: Department\\\\[\\\\] = \\\\[[\\\\s\\\\S]*?\\\\];'),
    mapping: `(d: any) => ({
        id: d.id,
        name: d.name,
        headId: d.head?.doctorId || 'Unknown',
        headName: d.head?.firstName ? 'Dr. ' + d.head.firstName + ' ' + d.head.lastName : 'Unknown',
        doctorsCount: d.doctors?.length || 0,
        staffCount: 0,
        patientsToday: 0,
        status: d.status || 'Active',
        description: d.description || 'No description',
        contactPhone: d.phone || 'N/A',
        contactEmail: d.email || 'N/A',
        location: d.location || 'N/A'
    })`
  },
  {
    path: 'src/pages/MedicalRecords.tsx',
    api: 'getMedicalRecords',
    type: 'MedicalRecord',
    stateVar: 'recordsData',
    mockRegex: new RegExp('\\\\/\\\\/ Sample Data\\\\r?\\\\nconst recordsData: MedicalRecord\\\\[\\\\] = \\\\[[\\\\s\\\\S]*?\\\\];'),
    mapping: `(d: any) => ({
        id: d.id,
        recordId: d.recordId || d.id,
        patientName: d.patient?.firstName ? d.patient.firstName + ' ' + d.patient.lastName : 'Unknown',
        patientId: d.patient?.patientId || 'PT-XXX',
        doctorName: d.doctor?.firstName ? 'Dr. ' + d.doctor.firstName + ' ' + d.doctor.lastName : 'Unknown',
        department: d.doctor?.department?.name || 'Unknown',
        date: new Date(d.createdAt).toLocaleDateString(),
        type: d.type || 'General',
        diagnosis: d.diagnosis || 'Pending',
        status: 'Finalized',
        notes: d.notes || 'N/A',
        attachments: 0,
        tags: []
    })`
  },
  {
    path: 'src/pages/Prescriptions.tsx',
    api: 'getPrescriptions',
    type: 'Prescription',
    stateVar: 'prescriptionsData',
    mockRegex: new RegExp('\\\\/\\\\/ Sample Data\\\\r?\\\\nconst prescriptionsData: Prescription\\\\[\\\\] = \\\\[[\\\\s\\\\S]*?\\\\];'),
    mapping: `(d: any) => ({
        id: d.id,
        prescriptionId: d.prescriptionId || d.id,
        patientName: d.patient?.firstName ? d.patient.firstName + ' ' + d.patient.lastName : 'Unknown',
        patientId: d.patient?.patientId || 'PT-XXX',
        doctorName: d.doctor?.firstName ? 'Dr. ' + d.doctor.firstName + ' ' + d.doctor.lastName : 'Unknown',
        date: new Date(d.createdAt).toLocaleDateString(),
        validUntil: 'Unknown',
        status: d.status || 'Active',
        notes: d.notes || 'N/A',
        medicines: d.medicines?.map((m: any) => ({
          name: m.medicineName,
          dosage: m.dosage,
          frequency: m.frequency,
          duration: m.duration,
          instructions: m.instructions
        })) || []
    })`
  }
];

for (const file of files) {
  if (!fs.existsSync(file.path)) {
    console.log('Skipping missing file', file.path);
    continue;
  }
  let content = fs.readFileSync(file.path, 'utf8');
  
  if (content.includes('import { useState, useEffect }')) {
     console.log('Already processed', file.path);
     continue;
  }
  
  // Replace useState import
  content = content.replace("import { useState } from 'react';", "import { useState, useEffect } from 'react';");
  
  // Add API import
  content = content.replace("import { Card", `import { ${file.api} } from '../lib/api';\\nimport { Card`);
  
  // Strip mock data
  content = content.replace(file.mockRegex, '');
  
  // Inject useEffect and state
  const exportIdx = content.indexOf('export function ');
  const constIdx = content.indexOf('const [', exportIdx);
  if (exportIdx !== -1 && constIdx !== -1) {
    const componentMatch = content.slice(exportIdx, constIdx + 'const ['.length);
    const injection = `
  const [${file.stateVar}, set${file.stateVar[0].toUpperCase() + file.stateVar.slice(1)}] = useState<${file.type}[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    ${file.api}().then(data => {
      set${file.stateVar[0].toUpperCase() + file.stateVar.slice(1)}(data.map(${file.mapping}));
      setIsLoading(false);
    }).catch(console.error);
  }, []);

  const [`;
    
    content = content.replace(componentMatch, componentMatch.replace('const [', injection));
  }
  
  fs.writeFileSync(file.path, content);
  console.log('Processed', file.path);
}
