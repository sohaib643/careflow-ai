import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.appointment.deleteMany({ where: { patient: { patientId: 'PT-APP-TEST' } } });
  await prisma.patient.deleteMany({ where: { patientId: 'PT-APP-TEST' } });
  await prisma.doctor.deleteMany({ where: { doctorId: 'DOC-SEED-99' } });
  console.log('Cleanup finished.');
}
main().finally(() => prisma.$disconnect());
