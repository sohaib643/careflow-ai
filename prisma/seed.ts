import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { prisma } from "../server/db";

async function main() {
  console.log('Clearing old data (safe reset for development)...');
    
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.invoiceItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.nursingNote.deleteMany();
  await prisma.emergencyCase.deleteMany();
  await prisma.radiologyResult.deleteMany();
  await prisma.radiologyOrder.deleteMany();
  await prisma.labResult.deleteMany();
  await prisma.labOrder.deleteMany();
  await prisma.purchaseOrderItem.deleteMany();
  await prisma.purchaseOrder.deleteMany();
  await prisma.inventoryTransaction.deleteMany();
  await prisma.prescriptionMedicine.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.medicalRecord.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.patientInsurance.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.medicine.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.organization.deleteMany();


  console.log('Seeding Demo Data...');
  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Organization
  const org = await prisma.organization.create({
    data: {
      id: 'demo-org-1',
      name: 'CareFlow AI Demo Hospital',
      email: 'contact@careflow.demo',
      phone: '+1 (555) 123-4567',
    }
  });

  // 2. Departments
  const deptsData = ['Emergency', 'Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'General Medicine', 'Surgery', 'Radiology', 'Laboratory', 'Pharmacy', 'ICU', 'Dentistry'];
  const depts = [];
  for (const name of deptsData) {
    depts.push(await prisma.department.create({
      data: {
        organizationId: org.id,
        name,
        type: 'Medical',
        description: `${name} Department`,
      }
    }));
  }

  // 3. Roles and Users (Create login credentials for every major role)
  const roles = [
    'SuperAdmin', 'HospitalAdmin', 'Doctor', 'Nurse', 'Receptionist', 
    'Pharmacist', 'LabTechnician', 'Radiologist', 'Accountant', 'HR', 'Patient'
  ];

  const users = {};
  for (const role of roles) {
    const email = `${role.toLowerCase()}@careflow.demo`;
    users[role] = await prisma.user.create({
      data: {
        organizationId: org.id,
        email,
        firstName: 'Demo',
        lastName: role,
        passwordHash,
        role: role as any,
        departmentId: role === 'Doctor' ? depts[1].id : undefined
      }
    });
  }

  // 4. Doctors (10+)
  const doctors = [];
  for (let i = 1; i <= 12; i++) {
    const docUser = await prisma.user.create({
      data: {
        organizationId: org.id,
        email: `doc${i}@careflow.demo`,
        firstName: `Doctor`,
        lastName: `Num${i}`,
        passwordHash,
        role: 'Doctor',
        departmentId: depts[i % depts.length].id
      }
    });
    doctors.push(await prisma.doctor.create({
      data: {
        organizationId: org.id,
        doctorId: `DOC-2026-${i}`, firstName: "Doctor", lastName: `Num${i}`,
        departmentId: depts[i % depts.length].id,
        specialty: depts[i % depts.length].name,
        
        consultationFee: 150.00 + (i * 10),
      }
    }));
  }

  // 5. Patients (20+)
  const patients = [];
  for (let i = 1; i <= 25; i++) {
    const patUser = await prisma.user.create({
      data: {
        organizationId: org.id,
        email: `patient${i}@careflow.demo`,
        firstName: `Patient`,
        lastName: `Test${i}`,
        passwordHash,
        role: 'Patient',
      }
    });
    patients.push(await prisma.patient.create({
      data: {
        organizationId: org.id,
        patientId: `PAT-2026-${i}`,
        firstName: `Patient`,
        lastName: `Test${i}`,
        dateOfBirth: new Date(1980 + (i % 30), (i % 12), (i % 28) + 1),
        gender: i % 2 === 0 ? 'Female' : 'Male',
        phone: `+155500010${i < 10 ? '0'+i : i}`,
        bloodGroup: 'O+',
              }
    }));
  }

  // Generate some realistic Appointments, Med Records, Prescriptions, etc. for Patient 1
  const p1 = patients[0];
  const d1 = doctors[0];

  const appt = await prisma.appointment.create({
    data: {
      organizationId: org.id,
      patientId: p1.id,
      doctorId: d1.id,
      departmentId: d1.departmentId,
      appointmentDate: new Date(),
      startTime: '10:00', endTime: '10:30',
      status: 'Completed',
      appointmentType: 'Consultation',
      notes: 'General Checkup'
    }
  });

  const record = await prisma.medicalRecord.create({
    data: {
      organizationId: org.id,
      patientId: p1.id,
      doctorId: d1.id,
      departmentId: d1.departmentId,
      recordType: 'Checkup',
      diagnosis: 'Hypertension',
      symptoms: 'Headaches, Dizziness',
      clinicalNotes: 'Advised lifestyle changes and prescribed medication.',
      vitals: { bp: '140/90', hr: 85, temp: 98.6, weight: 80 }
    }
  });

  const prescription = await prisma.prescription.create({
    data: {
      organizationId: org.id,
      patientId: p1.id,
      doctorId: d1.id,
      prescriptionDate: new Date(),
      status: 'Active',
      diagnosis: 'Hypertension',
      medicines: {
        create: [
          { medicineName: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', route: 'Oral', duration: '30 days' }
        ]
      }
    }
  });

  // Emergency Case
  await prisma.emergencyCase.create({
    data: {
      organizationId: org.id,
      patientId: patients[2].id,
      triagePriority: 'High',
      chiefComplaint: 'Chest pain and shortness of breath',
      status: 'Active'
    }
  });

  // Nursing Note
  await prisma.nursingNote.create({
    data: {
      organizationId: org.id,
      patientId: patients[2].id,
      nurseId: users['Nurse'].id,
      noteType: 'Vitals',
      content: 'Patient stabilized. Administered oxygen.',
      vitals: { bp: '160/100', hr: 110, temp: 99.1 }
    }
  });

  console.log('Successfully seeded local DEMO DATA.');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
