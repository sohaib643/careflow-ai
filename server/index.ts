import express from 'express';
import cors from 'cors';
import { setupAuth, requireAuth, requireRoles } from './auth';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import { fileURLToPath } from 'url';

import pharmacyRoutes from './routes/pharmacy';
import laboratoryRoutes from './routes/laboratory';
import billingRoutes from './routes/billing';
import aiRoutes from './routes/ai';
import nursingRoutes from './routes/nursing';
import emergencyRoutes from './routes/emergency';
import supplierRoutes from './routes/suppliers';
import radiologyRoutes from './routes/radiology';
import expenseRoutes from './routes/expenses';
import insuranceRoutes from './routes/insurance';
import auditLogRoutes from './routes/auditLogs';

import { withTenant } from './middleware/tenant';
import { auditLogger } from './middleware/audit';
import { prisma } from './db';

dotenv.config({ path: '.env.local' });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 10000;

// Global middlewares
app.use(cors());
app.use(express.json());

// API route global middleware
app.use('/api', withTenant(prisma));
app.use('/api', auditLogger(prisma));

// Auth Routes
app.use('/api/auth', setupAuth(prisma));

// New Modules
app.use('/api', pharmacyRoutes);
app.use('/api', laboratoryRoutes);
app.use('/api', billingRoutes);
app.use('/api/ai', aiRoutes);
// Phase 3,4,5,6,9 Modules
app.use('/api/nursing', nursingRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/radiology', radiologyRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/insurance', insuranceRoutes);
app.use('/api/audit-logs', auditLogRoutes);


// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CareFlow AI API is running' });
});

// Helper for generic catch
const handleErr = (res: any) => (err: any) => {
  console.error(err);
  if (err.code === 'P2003') {
    return res.status(400).json({ error: 'Cannot delete this record because it has related records (e.g. appointments, medical records).' });
  }
  res.status(500).json({ error: 'Internal server error' });
};

// Users
app.get('/api/users', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  ((req as any).prisma || prisma).user.findMany().then(r => res.json(r)).catch(handleErr(res));
});

// Patients
app.get('/api/patients', requireAuth, async (req, res) => {
    ((req as any).prisma || prisma).patient.findMany({ include: { appointments: { orderBy: { appointmentDate: 'desc' } } } }).then(r => res.json(r)).catch(handleErr(res));
  });
app.get('/api/patients/:id', requireAuth, async (req, res) => {
  ((req as any).prisma || prisma).patient.findUnique({where: {id: req.params.id}}).then(r => res.json(r)).catch(handleErr(res));
});
app.post('/api/patients', requireAuth, async (req, res): Promise<any> => {
  const data = req.body;
  if (!data.patientId || !data.firstName || !data.lastName || !data.dateOfBirth || !data.gender) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  ((req as any).prisma || prisma).patient.create({data}).then(r => res.json(r)).catch(handleErr(res));
});
app.put('/api/patients/:id', requireAuth, async (req, res) => {
  ((req as any).prisma || prisma).patient.update({where: {id: req.params.id}, data: req.body}).then(r => res.json(r)).catch(handleErr(res));
});
app.delete('/api/patients/:id', requireAuth, async (req, res) => {
  ((req as any).prisma || prisma).patient.delete({where: {id: req.params.id}}).then(r => res.json(r)).catch(handleErr(res));
});

// Doctors
app.get('/api/doctors', requireAuth, async (req, res) => {
  ((req as any).prisma || prisma).doctor.findMany({include: {department: true}}).then(r => res.json(r)).catch(handleErr(res));
});
app.get('/api/doctors/:id', requireAuth, async (req, res) => {
  ((req as any).prisma || prisma).doctor.findUnique({where: {id: req.params.id}, include: {department: true}}).then(r => res.json(r)).catch(handleErr(res));
});
app.post('/api/doctors', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  ((req as any).prisma || prisma).doctor.create({data: req.body}).then(r => res.json(r)).catch(handleErr(res));
});
app.put('/api/doctors/:id', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  ((req as any).prisma || prisma).doctor.update({where: {id: req.params.id}, data: req.body}).then(r => res.json(r)).catch(handleErr(res));
});
app.delete('/api/doctors/:id', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  ((req as any).prisma || prisma).doctor.delete({where: {id: req.params.id}}).then(r => res.json(r)).catch(handleErr(res));
});

// Departments
app.get('/api/departments', requireAuth, async (req, res) => {
  ((req as any).prisma || prisma).department.findMany({ include: { doctors: true, headDoctor: true } }).then(r => res.json(r)).catch(handleErr(res));
});
app.get('/api/departments/:id', requireAuth, async (req, res) => {
  ((req as any).prisma || prisma).department.findUnique({ where: { id: req.params.id }, include: { doctors: true, headDoctor: true } }).then(r => res.json(r)).catch(handleErr(res));
});
app.post('/api/departments', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  ((req as any).prisma || prisma).department.create({ data: req.body }).then(r => res.json(r)).catch(handleErr(res));
});
app.put('/api/departments/:id', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  ((req as any).prisma || prisma).department.update({ where: { id: req.params.id }, data: req.body }).then(r => res.json(r)).catch(handleErr(res));
});
app.delete('/api/departments/:id', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  ((req as any).prisma || prisma).department.delete({ where: { id: req.params.id } }).then(r => res.json(r)).catch(handleErr(res));
});

// Appointments
app.get('/api/appointments', requireAuth, async (req, res) => {
  ((req as any).prisma || prisma).appointment.findMany({include: {patient: true, doctor: true, department: true}}).then(r => res.json(r)).catch(handleErr(res));
});
app.get('/api/appointments/:id', requireAuth, async (req, res) => {
  ((req as any).prisma || prisma).appointment.findUnique({where: {id: req.params.id}, include: {patient: true, doctor: true, department: true}}).then(r => res.json(r)).catch(handleErr(res));
});
app.post('/api/appointments', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  ((req as any).prisma || prisma).appointment.create({data: req.body}).then(r => res.json(r)).catch(handleErr(res));
});
app.put('/api/appointments/:id', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  ((req as any).prisma || prisma).appointment.update({where: {id: req.params.id}, data: req.body}).then(r => res.json(r)).catch(handleErr(res));
});
app.delete('/api/appointments/:id', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  ((req as any).prisma || prisma).appointment.delete({where: {id: req.params.id}}).then(r => res.json(r)).catch(handleErr(res));
});

// Medical Records
app.get('/api/medical-records', requireAuth, async (req, res) => {
  ((req as any).prisma || prisma).medicalRecord.findMany({include: {patient: true, doctor: true, department: true}}).then(r => res.json(r)).catch(handleErr(res));
});
app.get('/api/medical-records/:id', requireAuth, async (req, res) => {
  ((req as any).prisma || prisma).medicalRecord.findUnique({where: {id: req.params.id}, include: {patient: true, doctor: true, department: true}}).then(r => res.json(r)).catch(handleErr(res));
});

app.post('/api/medical-records', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  ((req as any).prisma || prisma).medicalRecord.create({ data: req.body }).then(r => res.json(r)).catch(handleErr(res));
});
app.put('/api/medical-records/:id', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  ((req as any).prisma || prisma).medicalRecord.update({ where: { id: req.params.id }, data: req.body }).then(r => res.json(r)).catch(handleErr(res));
});
app.delete('/api/medical-records/:id', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  ((req as any).prisma || prisma).medicalRecord.delete({ where: { id: req.params.id } }).then(r => res.json(r)).catch(handleErr(res));
});

// Prescriptions
app.get('/api/prescriptions', requireAuth, async (req, res) => {
  ((req as any).prisma || prisma).prescription.findMany({include: {patient: true, doctor: true, medicines: true}}).then(r => res.json(r)).catch(handleErr(res));
});
app.get('/api/prescriptions/:id', requireAuth, async (req, res) => {
  ((req as any).prisma || prisma).prescription.findUnique({where: {id: req.params.id}, include: {patient: true, doctor: true, medicines: true}}).then(r => res.json(r)).catch(handleErr(res));
});

app.post('/api/prescriptions', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  const { medicines, ...prescriptionData } = req.body;
  if (!prescriptionData.prescriptionDate) {
    prescriptionData.prescriptionDate = new Date();
  } else {
    prescriptionData.prescriptionDate = new Date(prescriptionData.prescriptionDate);
  }
  if (prescriptionData.validUntil) {
    prescriptionData.validUntil = new Date(prescriptionData.validUntil);
  }
  
  ((req as any).prisma || prisma).prescription.create({
    data: {
      ...prescriptionData,
      medicines: {
        create: medicines || []
      }
    },
    include: { patient: true, doctor: true, medicines: true }
  }).then(r => res.json(r)).catch(handleErr(res));
});

app.put('/api/prescriptions/:id', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  const { medicines, ...prescriptionData } = req.body;
  if (prescriptionData.prescriptionDate) {
    prescriptionData.prescriptionDate = new Date(prescriptionData.prescriptionDate);
  }
  if (prescriptionData.validUntil) {
    prescriptionData.validUntil = new Date(prescriptionData.validUntil);
  }

  // To update medicines, we typically delete old ones and recreate, or we update them if we have IDs.
  // Deleting and recreating is easiest.
  try {
    await ((req as any).prisma || prisma).prescriptionMedicine.deleteMany({
      where: { prescriptionId: req.params.id }
    });
    
    const updated = await ((req as any).prisma || prisma).prescription.update({
      where: { id: req.params.id },
      data: {
        ...prescriptionData,
        medicines: {
          create: medicines || []
        }
      },
      include: { patient: true, doctor: true, medicines: true }
    });
    res.json(updated);
  } catch(e) {
    handleErr(res)(e);
  }
});

app.delete('/api/prescriptions/:id', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  try {
    await ((req as any).prisma || prisma).prescriptionMedicine.deleteMany({
      where: { prescriptionId: req.params.id }
    });
    const deleted = await ((req as any).prisma || prisma).prescription.delete({
      where: { id: req.params.id }
    });
    res.json(deleted);
  } catch(e) {
    handleErr(res)(e);
  }
});

// Reports
app.get('/api/reports', requireAuth, async (req, res) => {
    ((req as any).prisma || prisma).report.findMany({include: {user: true}}).then(r => res.json(r)).catch(handleErr(res));
});

app.get('/api/reports/analytics', requireAuth, async (req, res) => {
  try {
    const patients = await ((req as any).prisma || prisma).patient.findMany({ select: { createdAt: true } });
    const appointments = await ((req as any).prisma || prisma).appointment.findMany({ include: { doctor: { select: { consultationFee: true } } } });
    const prescriptions = await ((req as any).prisma || prisma).prescription.findMany({ select: { createdAt: true } });

    // Group by month
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();

    const chartData = months.map(month => ({ month, patients: 0, appointments: 0, revenue: 0 }));

    patients.forEach(p => {
      const date = new Date(p.createdAt);
      if (date.getFullYear() === currentYear) {
        chartData[date.getMonth()].patients += 1;
      }
    });

    appointments.forEach(a => {
      const date = new Date(a.createdAt);
      if (date.getFullYear() === currentYear) {
        chartData[date.getMonth()].appointments += 1;
        chartData[date.getMonth()].revenue += (a.doctor?.consultationFee || 0);
      }
    });

    const totalPatients = patients.length;
    const totalAppointments = appointments.length;
    const totalPrescriptions = prescriptions.length;
    const totalRevenue = appointments.reduce((sum, a) => sum + (a.doctor?.consultationFee || 0), 0);

    res.json({
      chartData,
      stats: {
        totalPatients,
        totalAppointments,
        totalPrescriptions,
        totalRevenue
      }
    });
  } catch(e) {
    handleErr(res)(e);
  }
});

app.post('/api/reports', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  try {
    const report = await ((req as any).prisma || prisma).report.create({
      data: {
        name: req.body.name,
        type: req.body.type,
        dateRange: req.body.dateRange,
        generatedBy: req.user?.id, // assuming req.user is set by auth middleware
        status: req.body.status || 'Completed'
      },
      include: { user: true }
    });
    res.json(report);
  } catch(e) {
    handleErr(res)(e);
  }
});

app.delete('/api/reports/:id', requireAuth, requireRoles(['Administrator']), async (req, res) => {
  try {
    const deleted = await ((req as any).prisma || prisma).report.delete({
      where: { id: req.params.id }
    });
    res.json(deleted);
  } catch(e) {
    handleErr(res)(e);
  }
});

app.get('/api/dashboard', requireAuth, async (req, res) => {
  try {
    const totalPatients = await ((req as any).prisma || prisma).patient.count();
    const totalDoctors = await ((req as any).prisma || prisma).doctor.count();
    const totalAppointments = await ((req as any).prisma || prisma).appointment.count();
    const appointmentsWithDoctor = await ((req as any).prisma || prisma).appointment.findMany({ include: { doctor: { select: { consultationFee: true } } } });
    
    let totalRevenue = 0;
    appointmentsWithDoctor.forEach(a => {
      totalRevenue += (a.doctor?.consultationFee || 0);
    });

    const recentAppointments = await ((req as any).prisma || prisma).appointment.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { patient: true, doctor: true }
    });

    const upcomingAppointments = await ((req as any).prisma || prisma).appointment.findMany({
      where: { appointmentDate: { gte: new Date() } },
      take: 5,
      orderBy: { appointmentDate: 'asc' },
      include: { patient: true, doctor: true }
    });

    const doctorsList = await ((req as any).prisma || prisma).doctor.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' }
    });

    // Patient stats
    const patients = await ((req as any).prisma || prisma).patient.findMany({ select: { gender: true, createdAt: true } });
    let male = 0, female = 0, other = 0;
    let newPatients = 0;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    patients.forEach(p => {
      if (p.gender.toLowerCase() === 'male') male++;
      else if (p.gender.toLowerCase() === 'female') female++;
      else other++;

      if (p.createdAt >= thirtyDaysAgo) newPatients++;
    });

    // Chart Data (Mocking week logic for simplicity, but making it return an array of 7 days)
    // We will just group recent appointments into days.
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const chartData = weekDays.map(day => ({ day, completed: 0, upcoming: 0 }));

    appointmentsWithDoctor.forEach(a => {
      const d = new Date(a.appointmentDate);
      const dayIndex = d.getDay();
      if (a.status === 'Completed') {
        chartData[dayIndex].completed++;
      } else {
        chartData[dayIndex].upcoming++;
      }
    });

    // We shift the array so Monday is first
    const chartShifted = chartData.slice(1).concat(chartData.slice(0, 1));

    res.json({
      stats: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        totalRevenue
      },
      recentAppointments: recentAppointments.map(a => ({
        id: a.id,
        patient: a.patient.firstName + ' ' + a.patient.lastName,
        doctor: 'Dr. ' + a.doctor.lastName,
        date: new Date(a.appointmentDate).toLocaleDateString(),
        time: a.startTime,
        type: a.appointmentType,
        status: a.status
      })),
      upcomingAppointments: upcomingAppointments.map(a => ({
        id: a.id,
        patient: a.patient.firstName + ' ' + a.patient.lastName,
        doctor: 'Dr. ' + a.doctor.lastName,
        time: a.startTime,
        type: a.appointmentType
      })),
      doctorsAvailability: doctorsList.map(d => ({
        id: d.id,
        name: 'Dr. ' + d.lastName,
        specialty: d.specialty,
        status: d.status === 'Active' ? 'Available' : 'Busy',
        online: d.status === 'Active'
      })),
      patientDemographics: {
        total: patients.length,
        male,
        female,
        new: newPatients,
        returning: patients.length - newPatients
      },
      chartData: chartShifted
    });

  } catch(e) {
    handleErr(res)(e);
  }
});

// Serve static frontend in production
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, '../dist')));
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`CareFlow AI Backend Server running on port ${PORT}`);
});
