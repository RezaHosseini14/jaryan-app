import * as argon2 from 'argon2';

import type { PrismaClient } from '@prisma/client';

import { getRoleByName } from '../roles.seed';

const DEV_USERS: ReadonlyArray<{
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roleName: string;
}> = [
  {
    email: 'admin@jaryan.local',
    password: 'Admin123!',
    firstName: 'Super',
    lastName: 'Admin',
    roleName: 'SUPER_ADMIN',
  },
  {
    email: 'manager@jaryan.local',
    password: 'Manager123!',
    firstName: 'Event',
    lastName: 'Manager',
    roleName: 'EVENT_MANAGER',
  },
];

export async function seedDevUsers(prisma: PrismaClient): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    console.log('Skipping dev user seed in production');
    return;
  }

  for (const user of DEV_USERS) {
    const role = await getRoleByName(prisma, user.roleName);

    if (!role) {
      throw new Error(`Role not found: ${user.roleName}`);
    }

    const passwordHash = await argon2.hash(user.password, {
      type: argon2.argon2id,
    });

    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        firstName: user.firstName,
        lastName: user.lastName,
        passwordHash,
        roleId: role.id,
        isActive: true,
      },
      create: {
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        passwordHash,
        roleId: role.id,
        isActive: true,
      },
    });
  }
}
