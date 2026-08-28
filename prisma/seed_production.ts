import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

import { prisma } from "../server/db";

async function main() {
  console.log('Seeding initial production data...');

  const org = await prisma.organization.upsert({
    where: { id: 'default-org' },
    update: {},
    create: {
      id: 'default-org',
      name: 'CareFlow General Hospital',
      email: 'admin@careflow.com',
      phone: '+1 (555) 000-0000',
    }
  });

  const existingAdmin = await prisma.user.findUnique({ where: { email: 'admin@example.com' } });
  
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    await prisma.user.create({
      data: {
        organizationId: org.id,
        email: 'admin@example.com',
        firstName: 'System',
        lastName: 'Admin',
        passwordHash,
        role: 'SuperAdmin'
      }
    });
    console.log('Created default Super Admin');
  } else {
    await prisma.user.update({
      where: { email: 'admin@example.com' },
      data: { organizationId: org.id }
    });
  }

  console.log('Production seeding completed successfully.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
