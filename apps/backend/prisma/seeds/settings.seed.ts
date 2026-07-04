import type { PrismaClient } from '@prisma/client';

const DEFAULT_SETTINGS: ReadonlyArray<{
  key: string;
  value: string;
  category: string;
  description: string;
}> = [
  {
    key: 'institute.name',
    value: 'Jaryan Cultural Institute',
    category: 'general',
    description: 'Institute display name',
  },
  {
    key: 'institute.email',
    value: 'info@jaryan.local',
    category: 'general',
    description: 'Institute contact email',
  },
  {
    key: 'i18n.default_locale',
    value: 'fa',
    category: 'localization',
    description: 'Default public and dashboard locale',
  },
  {
    key: 'i18n.enabled_locales',
    value: 'fa,en,ar',
    category: 'localization',
    description: 'Enabled locales',
  },
  {
    key: 'financial.currency',
    value: 'IRR',
    category: 'financial',
    description: 'Default currency code',
  },
  {
    key: 'financial.approval_threshold',
    value: '10000000',
    category: 'financial',
    description: 'Amount requiring approval',
  },
  {
    key: 'security.session_timeout',
    value: '900',
    category: 'security',
    description: 'Session timeout in seconds',
  },
];

export async function seedSettings(prisma: PrismaClient): Promise<void> {
  for (const setting of DEFAULT_SETTINGS) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {
        value: setting.value,
        category: setting.category,
        description: setting.description,
      },
      create: setting,
    });
  }
}
