import { prisma } from './server/db';
async function main() {
  const user = await prisma.user.findFirst();
  console.log('User:', user?.email);
}
main().catch(console.error).finally(() => prisma.$disconnect());
