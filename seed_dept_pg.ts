import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

dotenv.config({ path: '.env.local' });
dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const count = await prisma.department.count();
  console.log('Depts in DB:', count);
  if (count === 0) {
    const dept = await prisma.department.create({
      data: {
        name: 'Cardiology',
        type: 'Medical',
        description: 'Heart stuff'
      }
    });
    console.log('Created dept:', dept.id);
  } else {
    const depts = await prisma.department.findMany();
    console.log('Existing depts:', depts);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
