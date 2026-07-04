import { PrismaClient } from '@prisma/client';

import { seedDevUsers } from './seeds/dev/users.seed';
import { seedRolesAndPermissions } from './seeds/roles.seed';
import { seedSettings } from './seeds/settings.seed';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('Seeding database...');

  await seedRolesAndPermissions(prisma);
  console.log('Roles and permissions seeded');

  await seedSettings(prisma);
  console.log('Settings seeded');

  await seedDevUsers(prisma);
  console.log('Development users seeded');

  console.log('Database seed completed');
}

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
