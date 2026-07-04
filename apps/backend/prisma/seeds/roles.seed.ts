import { PERMISSIONS } from '@jaryan/shared';

import type { PrismaClient } from '@prisma/client';

const PERMISSION_DEFINITIONS: ReadonlyArray<{ name: string; description: string }> = [
  { name: PERMISSIONS.EVENTS_READ, description: 'View events' },
  { name: PERMISSIONS.EVENTS_CREATE, description: 'Create events' },
  { name: PERMISSIONS.EVENTS_UPDATE, description: 'Update events' },
  { name: PERMISSIONS.EVENTS_DELETE, description: 'Delete events' },
  { name: PERMISSIONS.EVENTS_PUBLISH, description: 'Publish events' },
  { name: PERMISSIONS.INVENTORY_READ, description: 'View inventory' },
  { name: PERMISSIONS.INVENTORY_CREATE, description: 'Create assets' },
  { name: PERMISSIONS.INVENTORY_UPDATE, description: 'Update assets' },
  { name: PERMISSIONS.INVENTORY_DELETE, description: 'Delete assets' },
  { name: PERMISSIONS.INVENTORY_MANAGE, description: 'Full inventory management' },
  { name: PERMISSIONS.INVENTORY_EXPORT, description: 'Export inventory reports' },
  { name: PERMISSIONS.ACCOUNTING_VIEW, description: 'View financial records' },
  { name: PERMISSIONS.ACCOUNTING_CREATE, description: 'Create financial records' },
  { name: PERMISSIONS.ACCOUNTING_EDIT, description: 'Edit financial records' },
  { name: PERMISSIONS.ACCOUNTING_DELETE, description: 'Delete financial records' },
  { name: PERMISSIONS.ACCOUNTING_APPROVE, description: 'Approve financial requests' },
  { name: PERMISSIONS.ACCOUNTING_EXPORT, description: 'Export financial reports' },
  { name: PERMISSIONS.MEDIA_UPLOAD, description: 'Upload files' },
  { name: PERMISSIONS.MEDIA_DELETE, description: 'Delete files' },
  { name: PERMISSIONS.USERS_READ, description: 'View users' },
  { name: PERMISSIONS.USERS_CREATE, description: 'Create users' },
  { name: PERMISSIONS.USERS_UPDATE, description: 'Update users' },
  { name: PERMISSIONS.USERS_DELETE, description: 'Deactivate users' },
  { name: PERMISSIONS.USERS_MANAGE_ROLES, description: 'Assign roles and permissions' },
  { name: PERMISSIONS.SETTINGS_READ, description: 'View institute settings' },
  { name: PERMISSIONS.SETTINGS_UPDATE, description: 'Update institute settings' },
  { name: PERMISSIONS.AUDIT_READ, description: 'View audit logs' },
];

const ROLE_DEFINITIONS: ReadonlyArray<{
  name: string;
  description: string;
  permissions: ReadonlyArray<string>;
}> = [
  {
    name: 'SUPER_ADMIN',
    description: 'Full system access',
    permissions: PERMISSION_DEFINITIONS.map((p) => p.name),
  },
  {
    name: 'ADMIN',
    description: 'Institute administration',
    permissions: PERMISSION_DEFINITIONS.map((p) => p.name),
  },
  {
    name: 'ACCOUNTANT',
    description: 'Financial operations',
    permissions: [
      PERMISSIONS.ACCOUNTING_VIEW,
      PERMISSIONS.ACCOUNTING_CREATE,
      PERMISSIONS.ACCOUNTING_EDIT,
      PERMISSIONS.ACCOUNTING_APPROVE,
      PERMISSIONS.ACCOUNTING_EXPORT,
      PERMISSIONS.MEDIA_UPLOAD,
      PERMISSIONS.SETTINGS_READ,
    ],
  },
  {
    name: 'EVENT_MANAGER',
    description: 'Event content management',
    permissions: [
      PERMISSIONS.EVENTS_READ,
      PERMISSIONS.EVENTS_CREATE,
      PERMISSIONS.EVENTS_UPDATE,
      PERMISSIONS.EVENTS_DELETE,
      PERMISSIONS.EVENTS_PUBLISH,
      PERMISSIONS.MEDIA_UPLOAD,
      PERMISSIONS.MEDIA_DELETE,
      PERMISSIONS.SETTINGS_READ,
    ],
  },
  {
    name: 'INVENTORY_MANAGER',
    description: 'Inventory and asset management',
    permissions: [
      PERMISSIONS.INVENTORY_READ,
      PERMISSIONS.INVENTORY_CREATE,
      PERMISSIONS.INVENTORY_UPDATE,
      PERMISSIONS.INVENTORY_DELETE,
      PERMISSIONS.INVENTORY_MANAGE,
      PERMISSIONS.INVENTORY_EXPORT,
      PERMISSIONS.MEDIA_UPLOAD,
      PERMISSIONS.SETTINGS_READ,
    ],
  },
  {
    name: 'USER',
    description: 'Standard user access',
    permissions: [PERMISSIONS.EVENTS_READ, PERMISSIONS.SETTINGS_READ],
  },
];

export async function seedRolesAndPermissions(prisma: PrismaClient): Promise<void> {
  for (const permission of PERMISSION_DEFINITIONS) {
    await prisma.permission.upsert({
      where: { name: permission.name },
      update: { description: permission.description },
      create: permission,
    });
  }

  for (const role of ROLE_DEFINITIONS) {
    const createdRole = await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: { name: role.name, description: role.description },
    });

    for (const permissionName of role.permissions) {
      const permission = await prisma.permission.findUnique({
        where: { name: permissionName },
      });

      if (!permission) continue;

      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: createdRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: createdRole.id,
          permissionId: permission.id,
        },
      });
    }
  }
}

export async function getRoleByName(
  prisma: PrismaClient,
  name: string,
): Promise<{ id: string } | null> {
  return prisma.role.findUnique({ where: { name }, select: { id: true } });
}
